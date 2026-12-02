"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const adjustBalance_1 = require("./adjustBalance");
const apply_1 = require("./apply");
const cancelRequest_1 = require("./cancelRequest");
const createType_1 = require("./createType");
const decideRequest_1 = require("./decideRequest");
const exportBalances_1 = require("./exportBalances");
const listBalances_1 = require("./listBalances");
const listRequests_1 = require("./listRequests");
const listTypes_1 = require("./listTypes");
const my_1 = require("./my");
const updateType_1 = require("./updateType");
exports.endpoints = [
    listTypes_1.endpoint,
    createType_1.endpoint,
    updateType_1.endpoint,
    my_1.endpoint,
    apply_1.endpoint,
    listRequests_1.endpoint,
    decideRequest_1.endpoint,
    cancelRequest_1.endpoint,
    listBalances_1.endpoint,
    exportBalances_1.endpoint,
    adjustBalance_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map