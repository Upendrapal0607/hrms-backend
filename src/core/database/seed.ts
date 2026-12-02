import 'dotenv/config';
import { seedDefaultAssets } from '../../modules/asset/service';
import { seedDefaultDocuments } from '../../modules/document/service';
import { MODEL as EMPLOYEE_MODEL } from '../../modules/employee/constants';
import { syncManagerFlags } from '../../modules/employee/service';
import { EmployeeDocument } from '../../modules/employee/types';
import { seedDefaultFeedback } from '../../modules/feedback/service';
import { seedDefaultHiring } from '../../modules/hiring/service';
import { seedDefaultHolidays } from '../../modules/holiday/service';
import { seedDefaultLeaveTypes } from '../../modules/leave/service';
import registerModels from '../../modules/models';
import { seedDefaultPayroll } from '../../modules/payroll/service';
import { seedDefaultPerformance } from '../../modules/performance/service';
import { ensureSettingsAndListsSeeded } from '../../modules/settings/service';
import { MODEL as USER_MODEL } from '../../modules/user/constants';
import { UserDocument } from '../../modules/user/types';
import { hashPassword } from '../../utils/password';
import { LoginRole } from '../constants/roles';
import { logger } from '../logger';
import { connectMongo, disconnectMongo, getModel } from './index';
import { runMigrations } from './migrate';

interface SeedAccount {
    email: string;
    employeeCode: string | null;
    firstName: string;
    lastName: string;
    fullName: string;
    department: string | null;
    designation: string | null;
    joiningDate: string;
    managerCode: string | null;
    password: string;
    loginRole: LoginRole;
    isManager: boolean;
    isHiringManager: boolean;
    hasEmployeeProfile: boolean;
}

const DEFAULT_SEED_ACCOUNTS: SeedAccount[] = [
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
        loginRole: LoginRole.SYSTEM_ADMIN,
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
        loginRole: LoginRole.OWNER,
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
        loginRole: LoginRole.HR,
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
        loginRole: LoginRole.FINANCE,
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
        loginRole: LoginRole.EMPLOYEE,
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
        loginRole: LoginRole.EMPLOYEE,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
];

export async function seedDatabase(): Promise<number> {
    registerModels();
    await ensureSettingsAndListsSeeded();

    const UserModel = getModel<UserDocument>(USER_MODEL);
    const EmployeeModel = getModel<EmployeeDocument>(EMPLOYEE_MODEL);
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
                passwordHash: await hashPassword(acct.password),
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
                    loginRole: acct.loginRole as LoginRole,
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
                await EmployeeModel.updateOne(
                    { employeeCode: acct.employeeCode, managerId: null },
                    { $set: { managerId: String(mgr._id) } },
                ).exec();
            }
        }
    }

    await syncManagerFlags();
    await seedDefaultHolidays();
    await seedDefaultLeaveTypes();
    await seedDefaultFeedback();
    await seedDefaultAssets();
    await seedDefaultPayroll();
    await seedDefaultHiring();
    await seedDefaultPerformance();
    const adminUser = await UserModel.findOne({ email: 'admin@workdoo.com' }).lean().exec();
    if (adminUser) {
        await seedDefaultDocuments({
            userId: String(adminUser._id),
            fullName: adminUser.fullName,
        });
    }
    return createdCount;
}

if (require.main === module) {
    (async () => {
        await connectMongo();
        await runMigrations();
        const inserted = await seedDatabase();
        logger.info('Seed', `Completed. Inserted ${inserted} new user account(s).`);
        await disconnectMongo();
    })().catch((err) => {
        logger.error('Seed', 'Failed', err);
        process.exit(1);
    });
}
