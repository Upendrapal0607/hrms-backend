import 'dotenv/config';
import registerModels from '../../modules/models';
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
    fullName: string;
    department: string | null;
    designation: string | null;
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
        fullName: 'System Admin',
        department: null,
        designation: 'System Administrator',
        password: process.env.SEED_ADMIN_PASSWORD || 'admin123',
        loginRole: LoginRole.SYSTEM_ADMIN,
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
        loginRole: LoginRole.OWNER,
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
        loginRole: LoginRole.HR,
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
        loginRole: LoginRole.FINANCE,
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
        loginRole: LoginRole.EMPLOYEE,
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
        loginRole: LoginRole.EMPLOYEE,
        isManager: false,
        isHiringManager: false,
        hasEmployeeProfile: true,
    },
];

export async function seedDatabase(): Promise<number> {
    registerModels();
    const UserModel = getModel<UserDocument>(USER_MODEL);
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
            passwordHash: await hashPassword(acct.password),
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
