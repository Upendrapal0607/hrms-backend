"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useHolidayService = exports.seedDefaultHolidays = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "seedDefaultHolidays", { enumerable: true, get: function () { return crud_1.seedDefaultHolidays; } });
const useHolidayService = () => ({
    holidaySrv: {
        listHolidays: crud_1.listHolidays,
        createHoliday: crud_1.createHoliday,
        updateHoliday: crud_1.updateHoliday,
        deleteHoliday: crud_1.deleteHoliday,
    },
});
exports.useHolidayService = useHolidayService;
//# sourceMappingURL=index.js.map