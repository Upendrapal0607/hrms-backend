import {
    buildDefaultSettings,
    createDepartment,
    createDesignation,
    deleteDepartment,
    deleteDesignation,
    ensureSettingsAndListsSeeded,
    getPublicMeta,
    getSettings,
    listDepartments,
    listDesignations,
    updateSection,
    updateSettingsSection,
} from './crud';

export { buildDefaultSettings, ensureSettingsAndListsSeeded, getSettings, updateSettingsSection };

export const useSettingsService = () => ({
    settingsSrv: {
        getSettings,
        getPublicMeta,
        updateSection,
        listDepartments,
        createDepartment,
        deleteDepartment,
        listDesignations,
        createDesignation,
        deleteDesignation,
    },
});
