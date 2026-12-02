import {
    adminUpsertAttendance,
    clockIn,
    clockOut,
    decideCorrectionRequest,
    getMyAttendance,
    listAdminAttendance,
    listCorrectionRequests,
    requestCorrection,
    updatePolicy,
} from './crud';

export const useAttendanceService = () => ({
    attendanceSrv: {
        clockIn,
        clockOut,
        getMyAttendance,
        requestCorrection,
        listAdminAttendance,
        adminUpsertAttendance,
        listCorrectionRequests,
        decideCorrectionRequest,
        updatePolicy,
    },
});
