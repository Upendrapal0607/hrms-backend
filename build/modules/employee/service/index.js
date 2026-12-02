"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useEmployeeService = exports.syncManagerFlags = exports.onboardEmployee = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "onboardEmployee", { enumerable: true, get: function () { return crud_1.onboardEmployee; } });
Object.defineProperty(exports, "syncManagerFlags", { enumerable: true, get: function () { return crud_1.syncManagerFlags; } });
const useEmployeeService = () => ({
    employeeSrv: {
        listEmployees: crud_1.listEmployees,
        getEmployeeById: crud_1.getEmployeeById,
        generateNextCode: crud_1.generateNextEmployeeCode,
        onboard: crud_1.onboard,
        updateByAdmin: crud_1.updateByAdmin,
        resetPassword: crud_1.resetPassword,
        deleteEmployee: crud_1.deleteEmployee,
        getMyProfile: crud_1.getMyProfile,
        updateMyProfile: crud_1.updateMyProfile,
        exportWorkbook: crud_1.exportWorkbook,
        importWorkbook: crud_1.importWorkbook,
    },
});
exports.useEmployeeService = useEmployeeService;
//# sourceMappingURL=index.js.map