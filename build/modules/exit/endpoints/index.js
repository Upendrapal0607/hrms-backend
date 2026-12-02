"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const approve_1 = require("./approve");
const clearance_1 = require("./clearance");
const list_1 = require("./list");
const my_1 = require("./my");
const resign_1 = require("./resign");
const settle_1 = require("./settle");
const settlementPdf_1 = require("./settlementPdf");
exports.endpoints = [my_1.endpoint, resign_1.endpoint, list_1.endpoint, approve_1.endpoint, clearance_1.endpoint, settle_1.endpoint, settlementPdf_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map