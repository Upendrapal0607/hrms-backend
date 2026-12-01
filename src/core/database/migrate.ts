import 'dotenv/config';
import mongoose from 'mongoose';
import { logger } from '../logger';
import { connectMongo, disconnectMongo } from './index';
import { migration001InitialIndexes } from './migrations/001-initial-indexes';

export interface MongoMigration {
    id: string;
    description: string;
    up: (db: mongoose.mongo.Db) => Promise<void>;
}

const MIGRATIONS: MongoMigration[] = [migration001InitialIndexes];

export async function runMigrations(): Promise<string[]> {
    const db = mongoose.connection.db;
    if (!db) {
        throw new Error('MongoDB connection not initialized');
    }

    const migrationsCol = db.collection<{ id: string; description: string; appliedAt: Date }>('migrations');
    const applied = await migrationsCol.find().toArray();
    const appliedIds = new Set(applied.map((m) => m.id));

    const newlyApplied: string[] = [];
    for (const migration of MIGRATIONS) {
        if (appliedIds.has(migration.id)) {
            continue;
        }
        logger.info('Migrations', `Applying ${migration.id}: ${migration.description}`);
        await migration.up(db);
        await migrationsCol.insertOne({
            id: migration.id,
            description: migration.description,
            appliedAt: new Date(),
        });
        newlyApplied.push(migration.id);
    }

    return newlyApplied;
}

if (require.main === module) {
    (async () => {
        await connectMongo();
        const applied = await runMigrations();
        logger.info(
            'Migrations',
            applied.length > 0
                ? `Applied ${applied.length} migration(s): ${applied.join(', ')}`
                : 'All migrations already up to date.',
        );
        await disconnectMongo();
    })().catch((err) => {
        logger.error('Migrations', 'Migration failed', err);
        process.exit(1);
    });
}
