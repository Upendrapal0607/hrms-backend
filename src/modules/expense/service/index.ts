import {
    decideExpenseClaim,
    decideSalaryAdvance,
    getMyExpensesData,
    listExpenseClaims,
    listSalaryAdvances,
    requestSalaryAdvance,
    submitExpenseClaim,
} from './crud';

export const useExpenseService = () => ({
    expenseSrv: {
        getMyExpensesData,
        submitExpenseClaim,
        listExpenseClaims,
        decideExpenseClaim,
        requestSalaryAdvance,
        listSalaryAdvances,
        decideSalaryAdvance,
    },
});
