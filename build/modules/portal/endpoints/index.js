"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const adminSummary_1 = require("./adminSummary");
const employeeSummary_1 = require("./employeeSummary");
const search_1 = require("./search");
const settingsCheck_1 = require("./settingsCheck");
const teamSummary_1 = require("./teamSummary");
exports.endpoints = [adminSummary_1.endpoint, employeeSummary_1.endpoint, teamSummary_1.endpoint, settingsCheck_1.endpoint, search_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map