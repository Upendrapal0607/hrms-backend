"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usePayrollService = exports.seedDefaultPayroll = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultPayroll", { enumerable: true, get: function () { return crud_1.seedDefaultPayroll; } });
const usePayrollService = () => ({
    payrollSrv: {
        getOverview: crud_1.getOverview,
        listCompensations: crud_1.listCompensations,
        upsertCompensation: crud_1.upsertCompensation,
        createOrRefreshRun: crud_1.createOrRefreshRun,
        listRuns: crud_1.listRuns,
        getRunDetail: crud_1.getRunDetail,
        addOneOffAdjustment: crud_1.addOneOffAdjustment,
        lockRun: crud_1.lockRun,
        markRunPaid: crud_1.markRunPaid,
        exportBankCsv: crud_1.exportBankCsv,
        getMyPayslips: crud_1.getMyPayslips,
        generatePayslipPdf: crud_1.generatePayslipPdf,
        getMyTaxDeclaration: crud_1.getMyTaxDeclaration,
        upsertMyTaxDeclaration: crud_1.upsertMyTaxDeclaration,
        getCountryPackPreset: crud_1.getCountryPackPreset,
    },
});
exports.usePayrollService = usePayrollService;
//# sourceMappingURL=index.js.map