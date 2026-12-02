"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAttendanceService = void 0;
const crud_1 = require("./crud");
const useAttendanceService = () => ({
    attendanceSrv: {
        clockIn: crud_1.clockIn,
        clockOut: crud_1.clockOut,
        getMyAttendance: crud_1.getMyAttendance,
        requestCorrection: crud_1.requestCorrection,
        listAdminAttendance: crud_1.listAdminAttendance,
        adminUpsertAttendance: crud_1.adminUpsertAttendance,
        listCorrectionRequests: crud_1.listCorrectionRequests,
        decideCorrectionRequest: crud_1.decideCorrectionRequest,
        updatePolicy: crud_1.updatePolicy,
    },
});
exports.useAttendanceService = useAttendanceService;
//# sourceMappingURL=index.js.map