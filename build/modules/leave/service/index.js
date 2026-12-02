"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useLeaveService = exports.seedDefaultLeaveTypes = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultLeaveTypes", { enumerable: true, get: function () { return crud_1.seedDefaultLeaveTypes; } });
const useLeaveService = () => ({
    leaveSrv: {
        listLeaveTypes: crud_1.listLeaveTypes,
        createLeaveType: crud_1.createLeaveType,
        updateLeaveType: crud_1.updateLeaveType,
        getMyLeaveData: crud_1.getMyLeaveData,
        applyLeave: crud_1.applyLeave,
        listAdminLeaveRequests: crud_1.listAdminLeaveRequests,
        decideLeaveRequest: crud_1.decideLeaveRequest,
        cancelLeaveRequest: crud_1.cancelLeaveRequest,
        listAdminLeaveBalances: crud_1.listAdminLeaveBalances,
        exportLeaveBalancesXlsx: crud_1.exportLeaveBalancesXlsx,
        adjustLeaveBalance: crud_1.adjustLeaveBalance,
    },
});
exports.useLeaveService = useLeaveService;
//# sourceMappingURL=index.js.map