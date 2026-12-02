import { compose } from 'radash';
import { useAuth, useCoreServices, useRoleAuth } from '../../../core';
import { binaryRes, Props } from '../../../lib/core';
import { useExpress, useLogging, usePathParams, useServices } from '../../../lib/hooks';
import { isAnyMember } from '../../user/auth';
import { usePayrollService } from '../service';
import { PayrollServices, PayslipPdfArgs } from '../types';

export const payslipPdf = async ({ services, args }: Props<PayslipPdfArgs, PayrollServices>) => {
    const { filename, buffer } = await services.payrollSrv.generatePayslipPdf({ services, args } as Props<
        PayslipPdfArgs,
        PayrollServices
    >);
    return binaryRes({
        buffer,
        filename,
        contentType: 'application/pdf',
    });
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...usePayrollService() }),
        useLogging(),
        useAuth(),
        useRoleAuth({ roles: [isAnyMember] }),
        usePathParams((z) => ({
            runId: z.string().min(1),
            employeeId: z.string().min(1),
        })),
        payslipPdf,
    ),
    config: { method: 'GET' as const, path: '/payroll/runs/:runId/payslip/:employeeId/pdf' },
};
