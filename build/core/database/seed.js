"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
require("dotenv/config");
const models_1 = __importDefault(require("../../modules/models"));
const constants_1 = require("../../modules/user/constants");
const password_1 = require("../../utils/password");
const roles_1 = require("../constants/roles");
const logger_1 = require("../logger");
const index_1 = require("./index");
const migrate_1 = require("./migrate");
const DEFAULT_SEED_ACCOUNTS = [
    {
        email: 'admin@workdoo.com',
        employeeCode: null,
        fullName: 'System Admin',
        department: null,
        designation: 'System Administrator',
        password: process.env.SEED_ADMIN_PASSWORD || 'admin123',
        loginRole: roles_1.LoginRole.SYSTEM_ADMIN,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: false,
    },
    {
        email: 'emily.taylor@workdoo.com',
        employeeCode: 'EMP004',
        fullName: 'Emily Taylor',
        department: 'HR',
        designation: 'HR Manager',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.OWNER,
        isManager: true,
        isHiringManager: true,
        hasEmployeeProfile: true,
    },
    {
        email: 'hannah.baker@workdoo.com',
        employeeCode: 'EMP018',
        fullName: 'Hannah Baker',
        department: 'HR',
        designation: 'HR Manager',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.HR,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
    {
        email: 'olivia.turner@workdoo.com',
        employeeCode: 'EMP016',
        fullName: 'Olivia Turner',
        department: 'Finance',
        designation: 'Finance Analyst',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.FINANCE,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
    {
        email: 'alexander.wright@workdoo.com',
        employeeCode: 'EMP001',
        fullName: 'Alexander Wright',
        department: 'Engineering',
        designation: 'Senior Engineer',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.EMPLOYEE,
        isManager: true,
        isHiringManager: true,
        hasEmployeeProfile: true,
    },
    {
        email: 'oliver.smith@workdoo.com',
        employeeCode: 'EMP003',
        fullName: 'Oliver Smith',
        department: 'Engineering',
        designation: 'Software Engineer',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.EMPLOYEE,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
];
async function seedDatabase() {
    (0, models_1.default)();
    const UserModel = (0, index_1.getModel)(constants_1.MODEL);
    let createdCount = 0;
    for (const acct of DEFAULT_SEED_ACCOUNTS) {
        const existing = await UserModel.findOne({ email: acct.email.toLowerCase() });
        if (existing) {
            continue;
        }
        await UserModel.create({
            email: acct.email.toLowerCase(),
            employeeCode: acct.employeeCode,
            fullName: acct.fullName,
            department: acct.department,
            designation: acct.designation,
            passwordHash: await (0, password_1.hashPassword)(acct.password),
            loginRole: acct.loginRole,
            isActive: true,
            isManager: acct.isManager,
            isHiringManager: acct.isHiringManager,
            hasEmployeeProfile: acct.hasEmployeeProfile,
        });
        createdCount += 1;
    }
    return createdCount;
}
if (require.main === module) {
    (async () => {
        await (0, index_1.connectMongo)();
        await (0, migrate_1.runMigrations)();
        const inserted = await seedDatabase();
        logger_1.logger.info('Seed', `Completed. Inserted ${inserted} new user account(s).`);
        await (0, index_1.disconnectMongo)();
    })().catch((err) => {
        logger_1.logger.error('Seed', 'Failed', err);
        process.exit(1);
    });
}
//# sourceMappingURL=seed.js.map