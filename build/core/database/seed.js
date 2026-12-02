"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedDatabase = seedDatabase;
require("dotenv/config");
const service_1 = require("../../modules/asset/service");
const service_2 = require("../../modules/document/service");
const constants_1 = require("../../modules/employee/constants");
const service_3 = require("../../modules/employee/service");
const service_4 = require("../../modules/feedback/service");
const service_5 = require("../../modules/hiring/service");
const service_6 = require("../../modules/holiday/service");
const service_7 = require("../../modules/leave/service");
const models_1 = __importDefault(require("../../modules/models"));
const service_8 = require("../../modules/payroll/service");
const service_9 = require("../../modules/performance/service");
const service_10 = require("../../modules/settings/service");
const constants_2 = require("../../modules/user/constants");
const password_1 = require("../../utils/password");
const roles_1 = require("../constants/roles");
const logger_1 = require("../logger");
const index_1 = require("./index");
const migrate_1 = require("./migrate");
const DEFAULT_SEED_ACCOUNTS = [
    {
        email: 'admin@workdoo.com',
        employeeCode: null,
        firstName: 'System',
        lastName: 'Admin',
        fullName: 'System Admin',
        department: null,
        designation: 'System Administrator',
        joiningDate: '2022-01-01',
        managerCode: null,
        password: process.env.SEED_ADMIN_PASSWORD || 'admin123',
        loginRole: roles_1.LoginRole.SYSTEM_ADMIN,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: false,
    },
    {
        email: 'emily.taylor@workdoo.com',
        employeeCode: 'EMP004',
        firstName: 'Emily',
        lastName: 'Taylor',
        fullName: 'Emily Taylor',
        department: 'HR',
        designation: 'HR Manager',
        joiningDate: '2022-02-15',
        managerCode: null,
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.OWNER,
        isManager: true,
        isHiringManager: true,
        hasEmployeeProfile: true,
    },
    {
        email: 'hannah.baker@workdoo.com',
        employeeCode: 'EMP018',
        firstName: 'Hannah',
        lastName: 'Baker',
        fullName: 'Hannah Baker',
        department: 'HR',
        designation: 'HR Manager',
        joiningDate: '2023-03-01',
        managerCode: 'EMP004',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.HR,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
    {
        email: 'olivia.turner@workdoo.com',
        employeeCode: 'EMP016',
        firstName: 'Olivia',
        lastName: 'Turner',
        fullName: 'Olivia Turner',
        department: 'Finance',
        designation: 'Finance Analyst',
        joiningDate: '2023-05-10',
        managerCode: 'EMP004',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.FINANCE,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
    {
        email: 'alexander.wright@workdoo.com',
        employeeCode: 'EMP001',
        firstName: 'Alexander',
        lastName: 'Wright',
        fullName: 'Alexander Wright',
        department: 'Engineering',
        designation: 'Senior Engineer',
        joiningDate: '2022-01-15',
        managerCode: 'EMP004',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.EMPLOYEE,
        isManager: true,
        isHiringManager: true,
        hasEmployeeProfile: true,
    },
    {
        email: 'oliver.smith@workdoo.com',
        employeeCode: 'EMP003',
        firstName: 'Oliver',
        lastName: 'Smith',
        fullName: 'Oliver Smith',
        department: 'Engineering',
        designation: 'Software Engineer',
        joiningDate: '2024-04-01',
        managerCode: 'EMP001',
        password: process.env.SEED_DEMO_PASSWORD || 'workdoo123',
        loginRole: roles_1.LoginRole.EMPLOYEE,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
];
async function seedDatabase() {
    (0, models_1.default)();
    await (0, service_10.ensureSettingsAndListsSeeded)();
    const UserModel = (0, index_1.getModel)(constants_2.MODEL);
    const EmployeeModel = (0, index_1.getModel)(constants_1.MODEL);
    let createdCount = 0;
    for (const acct of DEFAULT_SEED_ACCOUNTS) {
        let user = await UserModel.findOne({ email: acct.email.toLowerCase() }).exec();
        if (!user) {
            user = await UserModel.create({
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
        if (acct.hasEmployeeProfile && acct.employeeCode) {
            const existingEmp = await EmployeeModel.findOne({ employeeCode: acct.employeeCode }).exec();
            if (!existingEmp) {
                await EmployeeModel.create({
                    userId: String(user._id),
                    employeeCode: acct.employeeCode,
                    firstName: acct.firstName,
                    lastName: acct.lastName,
                    fullName: acct.fullName,
                    workEmail: acct.email.toLowerCase(),
                    workPhone: '+1 (555) 234-5678',
                    department: acct.department || 'Engineering',
                    designation: acct.designation || 'Employee',
                    managerId: null,
                    joiningDate: acct.joiningDate,
                    status: 'ACTIVE',
                    loginRole: acct.loginRole,
                    canEditProfile: true,
                    profileSetupDone: true,
                });
            }
        }
    }
    // Link reporting manager ObjectIds
    for (const acct of DEFAULT_SEED_ACCOUNTS) {
        if (acct.employeeCode && acct.managerCode) {
            const mgr = await EmployeeModel.findOne({ employeeCode: acct.managerCode }).lean().exec();
            if (mgr) {
                await EmployeeModel.updateOne({ employeeCode: acct.employeeCode, managerId: null }, { $set: { managerId: String(mgr._id) } }).exec();
            }
        }
    }
    await (0, service_3.syncManagerFlags)();
    await (0, service_6.seedDefaultHolidays)();
    await (0, service_7.seedDefaultLeaveTypes)();
    await (0, service_4.seedDefaultFeedback)();
    await (0, service_1.seedDefaultAssets)();
    await (0, service_8.seedDefaultPayroll)();
    await (0, service_5.seedDefaultHiring)();
    await (0, service_9.seedDefaultPerformance)();
    const adminUser = await UserModel.findOne({ email: 'admin@workdoo.com' }).lean().exec();
    if (adminUser) {
        await (0, service_2.seedDefaultDocuments)({
            userId: String(adminUser._id),
            fullName: adminUser.fullName,
        });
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