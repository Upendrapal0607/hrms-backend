"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const exportXlsx_1 = require("./exportXlsx");
const getById_1 = require("./getById");
const importXlsx_1 = require("./importXlsx");
const list_1 = require("./list");
const myProfile_1 = require("./myProfile");
const nextCode_1 = require("./nextCode");
const onboard_1 = require("./onboard");
const remove_1 = require("./remove");
const resetPassword_1 = require("./resetPassword");
const update_1 = require("./update");
const updateMyProfile_1 = require("./updateMyProfile");
// Static routes (/export, /import, /next-code, /onboard) MUST precede /:id
exports.endpoints = [
    exportXlsx_1.endpoint,
    importXlsx_1.endpoint,
    nextCode_1.endpoint,
    onboard_1.endpoint,
    myProfile_1.endpoint,
    updateMyProfile_1.endpoint,
    list_1.endpoint,
    getById_1.endpoint,
    update_1.endpoint,
    resetPassword_1.endpoint,
    remove_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map