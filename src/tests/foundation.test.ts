import 'dotenv/config';
import type { Express } from 'express';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { connectMongo, disconnectMongo } from '../core/database';
import { runMigrations } from '../core/database/migrate';
import { seedDatabase } from '../core/database/seed';
import { createApp } from '../core/server';
import endpoints from '../modules/endpoints';
import registerModels from '../modules/models';

describe('WorkDoo Phase 2 Foundation (webapp-node style + MongoDB)', () => {
    let app: Express;
    let mongod: MongoMemoryServer | null = null;

    beforeAll(async () => {
        if (process.env.TEST_USE_ENV_MONGO !== 'true') {
            mongod = await MongoMemoryServer.create();
            process.env.MONGODB_URI = mongod.getUri('work-do-test');
        }

        registerModels();
        await connectMongo();
        await runMigrations();
        await seedDatabase();
        app = createApp(endpoints);
    }, 120_000);

    afterAll(async () => {
        await disconnectMongo();
        if (mongod) {
            await mongod.stop();
        }
    }, 15_000);

    it('GET /api/v1/health returns ok with connected MongoDB', async () => {
        const res = await request(app).get('/api/v1/health').expect(200);
        expect(res.body.data.status).toBe('ok');
        expect(res.body.data.database.type).toBe('mongodb');
        expect(res.body.data.database.status).toBe('connected');
    });

    it('POST /api/v1/auth/login validates input and rejects bad credentials', async () => {
        await request(app).post('/api/v1/auth/login').send({ identifier: '', password: '' }).expect(400);

        await request(app)
            .post('/api/v1/auth/login')
            .send({ identifier: 'admin@workdoo.com', password: 'wrong' })
            .expect(401);
    });

    it('enforces RBAC across SYSTEM_ADMIN, FINANCE, Manager EMPLOYEE, and non-Manager EMPLOYEE', async () => {
        const adminLogin = await request(app)
            .post('/api/v1/auth/login')
            .send({ identifier: 'admin@workdoo.com', password: 'admin123' })
            .expect(200);
        const adminToken = adminLogin.body.data.accessToken;
        expect(adminLogin.body.data.user.defaultRoute).toBe('/hr/admin');

        const adminSummary = await request(app)
            .get('/api/v1/portal/admin-summary')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(adminSummary.body.data.capabilities.canAccessSettings).toBe(true);

        const finLogin = await request(app)
            .post('/api/v1/auth/login')
            .send({ identifier: 'EMP016', password: 'workdoo123' })
            .expect(200);
        const finToken = finLogin.body.data.accessToken;

        const finSummary = await request(app)
            .get('/api/v1/portal/admin-summary')
            .set('Authorization', `Bearer ${finToken}`)
            .expect(200);
        expect(finSummary.body.data.restrictedFinanceView).toBe(true);
        expect(finSummary.body.data.capabilities.canAccessSettings).toBe(false);

        await request(app).get('/api/v1/portal/settings-check').set('Authorization', `Bearer ${finToken}`).expect(403);
        await request(app).get('/api/v1/audit-logs').set('Authorization', `Bearer ${finToken}`).expect(403);

        const mgrLogin = await request(app)
            .post('/api/v1/auth/login')
            .send({ identifier: 'EMP001', password: 'workdoo123' })
            .expect(200);
        const mgrToken = mgrLogin.body.data.accessToken;

        await request(app).get('/api/v1/portal/admin-summary').set('Authorization', `Bearer ${mgrToken}`).expect(403);
        await request(app).get('/api/v1/portal/team-summary').set('Authorization', `Bearer ${mgrToken}`).expect(200);

        const empLogin = await request(app)
            .post('/api/v1/auth/login')
            .send({ identifier: 'EMP003', password: 'workdoo123' })
            .expect(200);
        const empToken = empLogin.body.data.accessToken;

        await request(app).get('/api/v1/portal/team-summary').set('Authorization', `Bearer ${empToken}`).expect(403);

        const refreshRes = await request(app)
            .post('/api/v1/auth/refresh')
            .send({ refreshToken: empLogin.body.data.refreshToken })
            .expect(200);
        expect(refreshRes.body.data.accessToken).toBeTruthy();

        const auditRes = await request(app)
            .get('/api/v1/audit-logs')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(auditRes.body.data.length).toBeGreaterThanOrEqual(4);
    }, 20_000);
});
