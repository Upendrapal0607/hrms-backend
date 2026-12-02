"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const createDepartment_1 = require("./createDepartment");
const createDesignation_1 = require("./createDesignation");
const deleteDepartment_1 = require("./deleteDepartment");
const deleteDesignation_1 = require("./deleteDesignation");
const get_1 = require("./get");
const listDepartments_1 = require("./listDepartments");
const listDesignations_1 = require("./listDesignations");
const publicMeta_1 = require("./publicMeta");
const updateSection_1 = require("./updateSection");
exports.endpoints = [
    get_1.endpoint,
    publicMeta_1.endpoint,
    updateSection_1.endpoint,
    listDepartments_1.endpoint,
    createDepartment_1.endpoint,
    deleteDepartment_1.endpoint,
    listDesignations_1.endpoint,
    createDesignation_1.endpoint,
    deleteDesignation_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map