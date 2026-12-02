"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useExpenseService = void 0;
const crud_1 = require("./crud");
const useExpenseService = () => ({
    expenseSrv: {
        getMyExpensesData: crud_1.getMyExpensesData,
        submitExpenseClaim: crud_1.submitExpenseClaim,
        listExpenseClaims: crud_1.listExpenseClaims,
        decideExpenseClaim: crud_1.decideExpenseClaim,
        requestSalaryAdvance: crud_1.requestSalaryAdvance,
        listSalaryAdvances: crud_1.listSalaryAdvances,
        decideSalaryAdvance: crud_1.decideSalaryAdvance,
    },
});
exports.useExpenseService = useExpenseService;
//# sourceMappingURL=index.js.map