import { Endpoint } from '../core/router';
import aiEndpoints from './ai/endpoints';
import assetEndpoints from './asset/endpoints';
import attendanceEndpoints from './attendance/endpoints';
import auditEndpoints from './audit/endpoints';
import authEndpoints from './auth/endpoints';
import documentEndpoints from './document/endpoints';
import employeeEndpoints from './employee/endpoints';
import exitEndpoints from './exit/endpoints';
import expenseEndpoints from './expense/endpoints';
import feedbackEndpoints from './feedback/endpoints';
import fileEndpoints from './file/endpoints';
import healthEndpoints from './health/endpoints';
import hiringEndpoints from './hiring/endpoints';
import holidayEndpoints from './holiday/endpoints';
import leaveEndpoints from './leave/endpoints';
import letterEndpoints from './letter/endpoints';
import payrollEndpoints from './payroll/endpoints';
import performanceEndpoints from './performance/endpoints';
import portalEndpoints from './portal/endpoints';
import settingsEndpoints from './settings/endpoints';

export const endpoints: Endpoint[] = [
    ...healthEndpoints,
    ...authEndpoints,
    ...portalEndpoints,
    ...auditEndpoints,
    ...fileEndpoints,
    ...settingsEndpoints,
    ...employeeEndpoints,
    ...holidayEndpoints,
    ...attendanceEndpoints,
    ...leaveEndpoints,
    ...feedbackEndpoints,
    ...documentEndpoints,
    ...assetEndpoints,
    ...letterEndpoints,
    ...expenseEndpoints,
    ...payrollEndpoints,
    ...hiringEndpoints,
    ...performanceEndpoints,
    ...exitEndpoints,
    ...aiEndpoints,
];

export default endpoints;
