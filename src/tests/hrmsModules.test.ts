import 'dotenv/config';
import type { Express } from 'express';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { LoginRole } from '../core/constants/roles';
import { connectMongo, disconnectMongo } from '../core/database';
import { runMigrations } from '../core/database/migrate';
import { seedDatabase } from '../core/database/seed';
import { createApp } from '../core/server';
import endpoints from '../modules/endpoints';
import registerModels from '../modules/models';

describe('WorkDoo HRMS Full M1-M13 E2E Suite', () => {
    let app: Express;
    let mongod: MongoMemoryServer | null = null;
    let adminToken = '';
    let finToken = '';
    let mgrToken = '';
    let empToken = '';
    let emp003Id = '';

    beforeAll(async () => {
        if (process.env.TEST_USE_ENV_MONGO !== 'true') {
            mongod = await MongoMemoryServer.create();
            process.env.MONGODB_URI = mongod.getUri('work-do-hrms-e2e');
        }

        registerModels();
        await connectMongo();
        await runMigrations();
        await seedDatabase();
        app = createApp(endpoints);

        const [adminRes, finRes, mgrRes, empRes] = await Promise.all([
            request(app).post('/api/v1/auth/login').send({ identifier: 'admin@workdoo.com', password: 'admin123' }),
            request(app).post('/api/v1/auth/login').send({ identifier: 'EMP016', password: 'workdoo123' }),
            request(app).post('/api/v1/auth/login').send({ identifier: 'EMP001', password: 'workdoo123' }),
            request(app).post('/api/v1/auth/login').send({ identifier: 'EMP003', password: 'workdoo123' }),
        ]);

        adminToken = adminRes.body.data.accessToken;
        finToken = finRes.body.data.accessToken;
        mgrToken = mgrRes.body.data.accessToken;
        empToken = empRes.body.data.accessToken;

        const profileRes = await request(app)
            .get('/api/v1/me/profile')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        emp003Id = profileRes.body.data._id;
    }, 120_000);

    afterAll(async () => {
        await disconnectMongo();
        if (mongod) {
            await mongod.stop();
        }
    }, 15_000);

    it('M1-M2: settings, departments, employee onboarding, profile update, and xlsx export', async () => {
        const settingsRes = await request(app)
            .get('/api/v1/settings')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(settingsRes.body.data.company.currency).toBeTruthy();

        const deptName = 'AI Research';
        await request(app)
            .post('/api/v1/lists/departments')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: deptName })
            .expect(201);

        await request(app)
            .post('/api/v1/lists/departments')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: deptName })
            .expect(409);

        const nextCodeRes = await request(app)
            .get('/api/v1/employees/next-code')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(nextCodeRes.body.data.nextCode).toMatch(/^EMP\d+$/);

        const onboardRes = await request(app)
            .post('/api/v1/employees/onboard')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                firstName: 'Test',
                lastName: 'Onboardee',
                workEmail: 'test.onboardee@workdoo.com',
                department: deptName,
                designation: 'Software Engineer',
                joiningDate: '2026-01-15',
                password: 'Password@123',
                loginRole: LoginRole.EMPLOYEE,
            })
            .expect(201);
        const newEmpId = onboardRes.body.data._id;
        expect(onboardRes.body.data.employeeCode).toBe(nextCodeRes.body.data.nextCode);

        await request(app)
            .get(`/api/v1/employees/${newEmpId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);

        await request(app)
            .patch('/api/v1/me/profile')
            .set('Authorization', `Bearer ${empToken}`)
            .send({ workPhone: '+91-9999900001' })
            .expect(200);

        const exportRes = await request(app)
            .get('/api/v1/employees/export')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(exportRes.body).toBeTruthy();
    });

    it('M3-M4: holidays, clock-in/out, correction approval, leave request/decision & xlsx export', async () => {
        const holRes = await request(app)
            .post('/api/v1/holidays')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Foundation Day', holidayDate: '2026-09-15', type: 'OPTIONAL', isPublished: true })
            .expect(201);
        expect(holRes.body.data.name).toBe('Foundation Day');

        await request(app).post('/api/v1/attendance/clock-in').set('Authorization', `Bearer ${empToken}`).expect(200);
        await request(app).post('/api/v1/attendance/clock-out').set('Authorization', `Bearer ${empToken}`).expect(200);

        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
        const corrRes = await request(app)
            .post('/api/v1/attendance/corrections')
            .set('Authorization', `Bearer ${empToken}`)
            .send({
                attendanceDate: yesterday,
                issueType: 'BOTH',
                requestedClockIn: '10:00',
                requestedClockOut: '18:30',
                reason: 'Forgot badge swipe',
            })
            .expect(201);

        await request(app)
            .post(`/api/v1/attendance/corrections/${corrRes.body.data._id}/decision`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ decision: 'APPROVED' })
            .expect(200);

        const myLeaveBefore = await request(app)
            .get('/api/v1/leave/my?year=2026')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        const casualBal = myLeaveBefore.body.data.balances.find(
            (b: { leaveType?: { code?: string } }) => b.leaveType?.code === 'casual',
        );
        expect(casualBal).toBeDefined();

        const applyRes = await request(app)
            .post('/api/v1/leave/my/requests')
            .set('Authorization', `Bearer ${empToken}`)
            .send({
                leaveTypeId: String(casualBal.leaveTypeId),
                durationType: 'FULL_DAY',
                startDate: '2026-07-08',
                endDate: '2026-07-08',
                reason: 'Personal errand',
            })
            .expect(201);

        await request(app)
            .post(`/api/v1/leave/requests/${applyRes.body.data._id}/decision`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ decision: 'APPROVED' })
            .expect(200);

        const myLeaveAfter = await request(app)
            .get('/api/v1/leave/my?year=2026')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        const casualAfter = myLeaveAfter.body.data.balances.find(
            (b: { leaveType?: { code?: string } }) => b.leaveType?.code === 'casual',
        );
        expect(casualAfter.taken).toBeGreaterThanOrEqual(casualBal.taken + 1);

        await request(app)
            .get('/api/v1/leave/balances/export?year=2026')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
    });

    it('M5-M7: feedback, documents ack, assets lifecycle, letters PDF, expenses 2-step & advances', async () => {
        const fbRes = await request(app)
            .post('/api/v1/feedback')
            .set('Authorization', `Bearer ${mgrToken}`)
            .send({
                recipientEmployeeId: emp003Id,
                type: 'PRAISE',
                visibility: 'PUBLIC',
                badge: 'Team Player',
                message: 'Great delivery on Sprint 4!',
                tags: ['delivery'],
            })
            .expect(201);

        const likeRes = await request(app)
            .post(`/api/v1/feedback/${fbRes.body.data._id}/like`)
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        expect(likeRes.body.data.likeCount).toBe(1);

        const docRes = await request(app)
            .post('/api/v1/documents')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                title: 'Security Policy v2',
                category: 'POLICY',
                description: 'Annual security guidelines',
                content: 'Follow MFA and password policies.',
                targetRole: 'ALL',
                requiresAcknowledgement: true,
                isPublished: true,
            })
            .expect(201);

        await request(app)
            .post(`/api/v1/documents/${docRes.body.data._id}/acknowledge`)
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);

        const acksRes = await request(app)
            .get(`/api/v1/documents/${docRes.body.data._id}/acknowledgements`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(acksRes.body.data.acknowledged.length).toBeGreaterThanOrEqual(1);

        const assetRes = await request(app)
            .post('/api/v1/assets')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ name: 'Dell UltraSharp 27', category: 'MONITOR', brand: 'Dell', serialNumber: 'SN-DEL-099' })
            .expect(201);

        await request(app)
            .post(`/api/v1/assets/${assetRes.body.data._id}/assign`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ employeeId: emp003Id })
            .expect(200);

        const myAssetsRes = await request(app)
            .get('/api/v1/assets/my')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        expect(
            myAssetsRes.body.data.assignedAssets.some(
                (a: { _id: string }) => String(a._id) === String(assetRes.body.data._id),
            ),
        ).toBe(true);

        await request(app)
            .post(`/api/v1/assets/${assetRes.body.data._id}/return`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ condition: 'GOOD' })
            .expect(200);

        const letterRes = await request(app)
            .post('/api/v1/letters')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                employeeId: emp003Id,
                type: 'BONAFIDE',
                title: 'Bonafide Employment Letter',
                subject: 'Employment Verification',
                bodyContent: 'This is to certify that the employee is a full-time permanent employee of WorkDoo.',
                signatoryName: 'Emily Taylor',
                signatoryTitle: 'Head of People',
            })
            .expect(201);

        const letterPdfRes = await request(app)
            .get(`/api/v1/letters/${letterRes.body.data._id}/pdf`)
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        expect(Buffer.from(letterPdfRes.body).toString('utf8', 0, 5)).toBe('%PDF-');

        const claimRes = await request(app)
            .post('/api/v1/expenses/claims')
            .set('Authorization', `Bearer ${empToken}`)
            .send({
                title: 'Client Visit',
                currency: 'INR',
                bills: [{ billDate: '2026-06-10', category: 'TRAVEL', description: 'Cab fare', amount: 850 }],
            })
            .expect(201);

        await request(app)
            .post(`/api/v1/expenses/claims/${claimRes.body.data._id}/decision`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ action: 'MANAGER_APPROVE' })
            .expect(200);

        await request(app)
            .post(`/api/v1/expenses/claims/${claimRes.body.data._id}/decision`)
            .set('Authorization', `Bearer ${finToken}`)
            .send({ action: 'FINANCE_APPROVE' })
            .expect(200);

        const paidRes = await request(app)
            .post(`/api/v1/expenses/claims/${claimRes.body.data._id}/decision`)
            .set('Authorization', `Bearer ${finToken}`)
            .send({ action: 'MARK_PAID', paymentReference: 'UTR-TEST-001' })
            .expect(200);
        expect(paidRes.body.data.status).toBe('PAID');

        const advRes = await request(app)
            .post('/api/v1/expenses/advances')
            .set('Authorization', `Bearer ${empToken}`)
            .send({ amount: 15000, currency: 'INR', reason: 'Medical emergency', repaymentMonths: 3 })
            .expect(201);

        const advDec = await request(app)
            .post(`/api/v1/expenses/advances/${advRes.body.data._id}/decision`)
            .set('Authorization', `Bearer ${finToken}`)
            .send({ decision: 'APPROVED', reviewNote: 'Approved for next run' })
            .expect(200);
        expect(advDec.body.data.status).toBe('APPROVED');
    });

    it('M8: payroll compensation, run draft->lock->pay, bank CSV, my payslips PDF & country packs', async () => {
        await request(app)
            .post('/api/v1/payroll/compensation')
            .set('Authorization', `Bearer ${finToken}`)
            .send({ employeeId: emp003Id, annualCtc: 1200000, taxRegimeId: 'new_regime' })
            .expect(200);

        const runRes = await request(app)
            .post('/api/v1/payroll/runs')
            .set('Authorization', `Bearer ${finToken}`)
            .send({ year: 2026, month: 5 })
            .expect(201);
        const runId = runRes.body.data._id;

        await request(app)
            .post(`/api/v1/payroll/runs/${runId}/one-off`)
            .set('Authorization', `Bearer ${finToken}`)
            .send({ employeeId: emp003Id, title: 'Spot Bonus', kind: 'BONUS', amount: 5000 })
            .expect(200);

        await request(app)
            .post(`/api/v1/payroll/runs/${runId}/lock`)
            .set('Authorization', `Bearer ${finToken}`)
            .expect(200);

        await request(app)
            .post(`/api/v1/payroll/runs/${runId}/pay`)
            .set('Authorization', `Bearer ${finToken}`)
            .expect(200);

        const csvRes = await request(app)
            .get(`/api/v1/payroll/runs/${runId}/bank-csv`)
            .set('Authorization', `Bearer ${finToken}`)
            .expect(200);
        expect(csvRes.text).toContain('EMP003');

        const slipsRes = await request(app)
            .get('/api/v1/payroll/payslips/my')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        expect(slipsRes.body.data.length).toBeGreaterThanOrEqual(1);

        const pdfRes = await request(app)
            .get(`/api/v1/payroll/runs/${runId}/payslip/${emp003Id}/pdf`)
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        expect(Buffer.from(pdfRes.body).toString('utf8', 0, 5)).toBe('%PDF-');

        const packRes = await request(app)
            .get('/api/v1/payroll/country-packs/US')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(packRes.body.data.currency).toBe('USD');
    });

    it('M9-M11: hiring public apply + pipeline, performance goals/reviews, exit clearance & F&F PDF', async () => {
        const openingRes = await request(app)
            .post('/api/v1/hiring/openings')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                title: 'Staff Backend Engineer',
                department: 'Engineering',
                location: 'Remote',
                employmentType: 'FULL_TIME',
                workMode: 'REMOTE',
                description: 'Build distributed HRMS microservices in Node.js and TypeScript.',
                requirements: 'Node.js, TypeScript, MongoDB',
                status: 'OPEN',
                isPublic: true,
            })
            .expect(201);
        const jobId = openingRes.body.data._id;

        const candRes = await request(app)
            .post(`/api/v1/careers/openings/${jobId}/apply`)
            .send({
                fullName: 'Ada Lovelace',
                email: 'ada@example.com',
                phone: '555-0199',
                notes: 'Node.js and TypeScript backend architect',
            })
            .expect(201);
        const candId = candRes.body.data._id;

        await request(app)
            .post(`/api/v1/hiring/candidates/${candId}/stage`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ stage: 'INTERVIEW', notes: 'Strong backend background' })
            .expect(200);

        await request(app)
            .post(`/api/v1/hiring/candidates/${candId}/interviews`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                roundName: 'System Design',
                scheduledAt: '2026-06-20T11:00',
                interviewerName: 'Raj Sharma',
                rating: 5,
                feedback: 'Clear architectural thinking',
            })
            .expect(200);

        const goalRes = await request(app)
            .post('/api/v1/performance/goals')
            .set('Authorization', `Bearer ${empToken}`)
            .send({ title: 'Reduce API p95 latency', metricTarget: '< 120ms', dueDate: '2026-09-30' })
            .expect(201);

        await request(app)
            .post(`/api/v1/performance/goals/${goalRes.body.data._id}/check-in`)
            .set('Authorization', `Bearer ${empToken}`)
            .send({ note: 'Indexed Mongo collections', progressPercent: 60 })
            .expect(200);

        const cycleRes = await request(app)
            .post('/api/v1/performance/cycles')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                name: 'H1 2026 Appraisal',
                periodLabel: '2026-H1',
                selfReviewDeadline: '2026-06-30',
                managerReviewDeadline: '2026-07-15',
            })
            .expect(201);

        await request(app)
            .post(`/api/v1/performance/cycles/${cycleRes.body.data._id}/launch`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);

        const reviewsRes = await request(app)
            .get('/api/v1/performance/reviews')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        const myReview = reviewsRes.body.data.find(
            (r: { cycleId: string; employeeId: string }) =>
                String(r.cycleId) === String(cycleRes.body.data._id) && String(r.employeeId) === String(emp003Id),
        );
        expect(myReview).toBeDefined();

        await request(app)
            .post(`/api/v1/performance/reviews/${myReview._id}/self`)
            .set('Authorization', `Bearer ${empToken}`)
            .send({ summary: 'Shipped key features ahead of schedule.', rating: 4 })
            .expect(200);

        await request(app)
            .post(`/api/v1/performance/reviews/${myReview._id}/manager`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ summary: 'Consistent high output.', rating: 5 })
            .expect(200);

        await request(app)
            .post(`/api/v1/performance/reviews/${myReview._id}/calibrate`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ rating: 5 })
            .expect(200);

        const releasedRes = await request(app)
            .post(`/api/v1/performance/reviews/${myReview._id}/release`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(releasedRes.body.data.stage).toBe('RELEASED');

        const exitRes = await request(app)
            .post('/api/v1/exits/resign')
            .set('Authorization', `Bearer ${empToken}`)
            .send({ reason: 'Relocating to another city', proposedLwd: '2026-08-31' })
            .expect(201);
        const exitId = exitRes.body.data._id;

        await request(app)
            .post(`/api/v1/exits/${exitId}/approve`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ lastWorkingDay: '2026-08-31' })
            .expect(200);

        await request(app)
            .post(`/api/v1/exits/${exitId}/clearance`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ itemIndex: 0, cleared: true })
            .expect(200);

        await request(app)
            .post(`/api/v1/exits/${exitId}/settlement`)
            .set('Authorization', `Bearer ${finToken}`)
            .send({
                unpaidSalaryDays: 10,
                leaveEncashmentDays: 4,
                bonusOrReimbursement: 2000,
                noticeShortfallRecovery: 0,
                assetRecovery: 0,
                deactivateEmployee: false,
            })
            .expect(200);

        const settlePdfRes = await request(app)
            .get(`/api/v1/exits/${exitId}/settlement-pdf`)
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);
        expect(Buffer.from(settlePdfRes.body).toString('utf8', 0, 5)).toBe('%PDF-');
    });

    it('M12-M13: portal summaries, search, BYOK AI config masking, scoped assistant, screening & insights', async () => {
        const searchRes = await request(app)
            .get('/api/v1/portal/search?q=EMP001')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(searchRes.body.data.employees.length).toBeGreaterThanOrEqual(1);

        await request(app)
            .get('/api/v1/portal/employee-summary')
            .set('Authorization', `Bearer ${empToken}`)
            .expect(200);

        await request(app)
            .put('/api/v1/ai/config')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                enabled: true,
                provider: 'BUILTIN_RULE_ENGINE',
                modelName: 'workdoo-rule-engine-v1',
                apiKey: 'sk-test-secret-12345',
            })
            .expect(200);

        const cfgRes = await request(app)
            .get('/api/v1/ai/config')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(cfgRes.body.data.hasApiKey).toBe(true);
        expect(JSON.stringify(cfgRes.body.data)).not.toContain('sk-test-secret-12345');

        await request(app).get('/api/v1/ai/config').set('Authorization', `Bearer ${empToken}`).expect(403);

        const assistRes = await request(app)
            .post('/api/v1/ai/assistant')
            .set('Authorization', `Bearer ${empToken}`)
            .send({ prompt: 'What is my leave balance and upcoming holidays?' })
            .expect(200);
        expect(assistRes.body.data.answer).toBeTruthy();

        const candsRes = await request(app)
            .get('/api/v1/hiring/candidates')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        const screenRes = await request(app)
            .post('/api/v1/ai/screen-candidate')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ candidateId: String(candsRes.body.data[0]._id) })
            .expect(200);
        expect(screenRes.body.data.fitScore).toBeGreaterThanOrEqual(0);

        const insightsRes = await request(app)
            .get('/api/v1/ai/insights')
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        expect(Array.isArray(insightsRes.body.data.insights)).toBe(true);
    });
});
