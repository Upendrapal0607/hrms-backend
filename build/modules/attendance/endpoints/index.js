"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const clockIn_1 = require("./clockIn");
const clockOut_1 = require("./clockOut");
const decideCorrection_1 = require("./decideCorrection");
const list_1 = require("./list");
const listCorrections_1 = require("./listCorrections");
const manual_1 = require("./manual");
const my_1 = require("./my");
const requestCorrection_1 = require("./requestCorrection");
const updatePolicy_1 = require("./updatePolicy");
exports.endpoints = [
    clockIn_1.endpoint,
    clockOut_1.endpoint,
    my_1.endpoint,
    requestCorrection_1.endpoint,
    list_1.endpoint,
    manual_1.endpoint,
    listCorrections_1.endpoint,
    decideCorrection_1.endpoint,
    updatePolicy_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map