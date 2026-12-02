import { listAudits, listRecentAudits, recordAudit } from './crud';

export { listRecentAudits, recordAudit };

export const useAuditService = () => ({
    auditSrv: {
        listAudits,
    },
});
