"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const login_1 = require("./login");
const logout_1 = require("./logout");
const me_1 = require("./me");
const refresh_1 = require("./refresh");
exports.endpoints = [login_1.endpoint, refresh_1.endpoint, logout_1.endpoint, me_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map