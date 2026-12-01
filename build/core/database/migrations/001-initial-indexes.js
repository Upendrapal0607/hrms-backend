"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.migration001InitialIndexes = void 0;
exports.migration001InitialIndexes = {
    id: '001-initial-indexes',
    description: 'Create core unique and query indexes on users and audit_logs',
    async up(db) {
        await db.collection('users').createIndex({ email: 1 }, { unique: true });
        await db.collection('users').createIndex({ employeeCode: 1 }, {
            unique: true,
            partialFilterExpression: { employeeCode: { $type: 'string' } },
        });
        await db.collection('audit_logs').createIndex({ occurredAt: -1 });
        await db.collection('audit_logs').createIndex({ area: 1, occurredAt: -1 });
    },
};
//# sourceMappingURL=001-initial-indexes.js.map