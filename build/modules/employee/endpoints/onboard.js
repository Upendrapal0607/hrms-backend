"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.onboardHandler = void 0;
const radash_1 = require("radash");
const roles_1 = require("../../../core/constants/roles");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const onboardHandler = async ({ services, args }) => {
    const data = await services.employeeSrv.onboard({ services, args });
    return (0, core_2.res)(201, { data });
};
exports.onboardHandler = onboardHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useEmployeeService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), (0, hooks_1.useJsonBody)((z) => ({
        employeeCode: z.string().trim().optional().nullable(),
        firstName: z.string().trim().min(1, 'First name is required'),
        lastName: z.string().trim().min(1, 'Last name is required'),
        workEmail: z.string().trim().email('Valid work email is required'),
        workPhone: z.string().trim().optional().nullable(),
        photoFileId: z.string().trim().optional().nullable(),
        department: z.string().trim().min(1, 'Department is required'),
        designation: z.string().trim().min(1, 'Designation is required'),
        managerId: z.string().trim().optional().nullable(),
        joiningDate: z.string().trim().min(1, 'Joining date is required'),
        bank: z
            .object({
            bankName: z.string().trim().optional().default(''),
            accountNumber: z.string().trim().optional().default(''),
            ifscCode: z.string().trim().optional().default(''),
        })
            .optional(),
        password: z.string().min(8, 'Password must be at least 8 characters'),
        loginRole: z
            .enum([roles_1.LoginRole.EMPLOYEE, roles_1.LoginRole.HR, roles_1.LoginRole.FINANCE, roles_1.LoginRole.OWNER])
            .default(roles_1.LoginRole.EMPLOYEE),
        initialDocument: z
            .object({
            category: z.string().trim(),
            title: z.string().trim(),
            fileId: z.string().trim(),
            sizeBytes: z.number().optional().default(0),
        })
            .optional()
            .nullable(),
    })), exports.onboardHandler),
    config: { method: 'POST', path: '/employees/onboard' },
};
//# sourceMappingURL=onboard.js.map