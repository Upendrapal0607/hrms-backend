import {
    addOneOffAdjustment,
    createOrRefreshRun,
    exportBankCsv,
    generatePayslipPdf,
    getCountryPackPreset,
    getMyPayslips,
    getMyTaxDeclaration,
    getOverview,
    getRunDetail,
    listCompensations,
    listRuns,
    lockRun,
    markRunPaid,
    seedDefaultPayroll,
    upsertCompensation,
    upsertMyTaxDeclaration,
} from './crud';

export { seedDefaultPayroll };

export const usePayrollService = () => ({
    payrollSrv: {
        getOverview,
        listCompensations,
        upsertCompensation,
        createOrRefreshRun,
        listRuns,
        getRunDetail,
        addOneOffAdjustment,
        lockRun,
        markRunPaid,
        exportBankCsv,
        getMyPayslips,
        generatePayslipPdf,
        getMyTaxDeclaration,
        upsertMyTaxDeclaration,
        getCountryPackPreset,
    },
});
