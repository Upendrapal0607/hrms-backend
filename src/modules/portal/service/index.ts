import { getAdminSummary, getEmployeeSummary, getTeamSummary, globalSearch } from './crud';

export const usePortalService = () => ({
    portalSrv: {
        getAdminSummary,
        getEmployeeSummary,
        getTeamSummary,
        globalSearch,
    },
});
