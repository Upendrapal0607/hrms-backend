"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const assign_1 = require("./assign");
const create_1 = require("./create");
const createRequest_1 = require("./createRequest");
const decideRequest_1 = require("./decideRequest");
const list_1 = require("./list");
const listRequests_1 = require("./listRequests");
const my_1 = require("./my");
const returnAsset_1 = require("./returnAsset");
const update_1 = require("./update");
exports.endpoints = [my_1.endpoint, listRequests_1.endpoint, createRequest_1.endpoint, decideRequest_1.endpoint, list_1.endpoint, create_1.endpoint, update_1.endpoint, assign_1.endpoint, returnAsset_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map