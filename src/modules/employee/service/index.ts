import {
    deleteEmployee,
    exportWorkbook,
    generateNextEmployeeCode,
    getEmployeeById,
    getMyProfile,
    importWorkbook,
    listEmployees,
    onboard,
    onboardEmployee,
    resetPassword,
    syncManagerFlags,
    updateByAdmin,
    updateMyProfile,
} from './crud';

export { onboardEmployee, syncManagerFlags };

export const useEmployeeService = () => ({
    employeeSrv: {
        listEmployees,
        getEmployeeById,
        generateNextCode: generateNextEmployeeCode,
        onboard,
        updateByAdmin,
        resetPassword,
        deleteEmployee,
        getMyProfile,
        updateMyProfile,
        exportWorkbook,
        importWorkbook,
    },
});
