import mongoose from 'mongoose';
import type { MongoMigration } from '../migrate';

export const migration001InitialIndexes: MongoMigration = {
    id: '001-initial-indexes',
    description: 'Create core unique and query indexes on users and audit_logs',
    async up(db: mongoose.mongo.Db): Promise<void> {
        await db.collection('users').createIndex({ email: 1 }, { unique: true });
        await db.collection('users').createIndex(
            { employeeCode: 1 },
            {
                unique: true,
                partialFilterExpression: { employeeCode: { $type: 'string' } },
            },
        );
        await db.collection('audit_logs').createIndex({ occurredAt: -1 });
        await db.collection('audit_logs').createIndex({ area: 1, occurredAt: -1 });
    },
};
