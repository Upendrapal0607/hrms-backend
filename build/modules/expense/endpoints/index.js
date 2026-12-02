"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const decideAdvance_1 = require("./decideAdvance");
const decideClaim_1 = require("./decideClaim");
const listAdvances_1 = require("./listAdvances");
const listClaims_1 = require("./listClaims");
const my_1 = require("./my");
const requestAdvance_1 = require("./requestAdvance");
const submitClaim_1 = require("./submitClaim");
exports.endpoints = [my_1.endpoint, submitClaim_1.endpoint, listClaims_1.endpoint, decideClaim_1.endpoint, listAdvances_1.endpoint, requestAdvance_1.endpoint, decideAdvance_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map