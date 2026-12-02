"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useSettingsService = exports.updateSettingsSection = exports.getSettings = exports.ensureSettingsAndListsSeeded = exports.buildDefaultSettings = void 0;
const crud_1 = require("./crud");
Object.defineProperty(exports, "buildDefaultSettings", { enumerable: true, get: function () { return crud_1.buildDefaultSettings; } });
Object.defineProperty(exports, "ensureSettingsAndListsSeeded", { enumerable: true, get: function () { return crud_1.ensureSettingsAndListsSeeded; } });
Object.defineProperty(exports, "getSettings", { enumerable: true, get: function () { return crud_1.getSettings; } });
Object.defineProperty(exports, "updateSettingsSection", { enumerable: true, get: function () { return crud_1.updateSettingsSection; } });
const useSettingsService = () => ({
    settingsSrv: {
        getSettings: crud_1.getSettings,
        getPublicMeta: crud_1.getPublicMeta,
        updateSection: crud_1.updateSection,
        listDepartments: crud_1.listDepartments,
        createDepartment: crud_1.createDepartment,
        deleteDepartment: crud_1.deleteDepartment,
        listDesignations: crud_1.listDesignations,
        createDesignation: crud_1.createDesignation,
        deleteDesignation: crud_1.deleteDesignation,
    },
});
exports.useSettingsService = useSettingsService;
//# sourceMappingURL=index.js.map