import {
    adjustLeaveBalance,
    applyLeave,
    cancelLeaveRequest,
    createLeaveType,
    decideLeaveRequest,
    exportLeaveBalancesXlsx,
    getMyLeaveData,
    listAdminLeaveBalances,
    listAdminLeaveRequests,
    listLeaveTypes,
    seedDefaultLeaveTypes,
    updateLeaveType,
} from './crud';

export { seedDefaultLeaveTypes };

export const useLeaveService = () => ({
    leaveSrv: {
        listLeaveTypes,
        createLeaveType,
        updateLeaveType,
        getMyLeaveData,
        applyLeave,
        listAdminLeaveRequests,
        decideLeaveRequest,
        cancelLeaveRequest,
        listAdminLeaveBalances,
        exportLeaveBalancesXlsx,
        adjustLeaveBalance,
    },
});
