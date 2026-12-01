"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.runMigrations = runMigrations;
require("dotenv/config");
const mongoose_1 = __importDefault(require("mongoose"));
const logger_1 = require("../logger");
const index_1 = require("./index");
const _001_initial_indexes_1 = require("./migrations/001-initial-indexes");
const MIGRATIONS = [_001_initial_indexes_1.migration001InitialIndexes];
async function runMigrations() {
    const db = mongoose_1.default.connection.db;
    if (!db) {
        throw new Error('MongoDB connection not initialized');
    }
    const migrationsCol = db.collection('migrations');
    const applied = await migrationsCol.find().toArray();
    const appliedIds = new Set(applied.map((m) => m.id));
    const newlyApplied = [];
    for (const migration of MIGRATIONS) {
        if (appliedIds.has(migration.id)) {
            continue;
        }
        logger_1.logger.info('Migrations', `Applying ${migration.id}: ${migration.description}`);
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
        await (0, index_1.connectMongo)();
        const applied = await runMigrations();
        logger_1.logger.info('Migrations', applied.length > 0
            ? `Applied ${applied.length} migration(s): ${applied.join(', ')}`
            : 'All migrations already up to date.');
        await (0, index_1.disconnectMongo)();
    })().catch((err) => {
        logger_1.logger.error('Migrations', 'Migration failed', err);
        process.exit(1);
    });
}
//# sourceMappingURL=migrate.js.map