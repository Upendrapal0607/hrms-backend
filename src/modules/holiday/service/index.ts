import { createHoliday, deleteHoliday, listHolidays, seedDefaultHolidays, updateHoliday } from './crud';

export { seedDefaultHolidays };

export const useHolidayService = () => ({
    holidaySrv: {
        listHolidays,
        createHoliday,
        updateHoliday,
        deleteHoliday,
    },
});
