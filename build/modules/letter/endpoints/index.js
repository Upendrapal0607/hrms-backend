"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const createRequest_1 = require("./createRequest");
const issue_1 = require("./issue");
const list_1 = require("./list");
const listRequests_1 = require("./listRequests");
const my_1 = require("./my");
const pdf_1 = require("./pdf");
const rejectRequest_1 = require("./rejectRequest");
exports.endpoints = [my_1.endpoint, listRequests_1.endpoint, createRequest_1.endpoint, rejectRequest_1.endpoint, list_1.endpoint, issue_1.endpoint, pdf_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map