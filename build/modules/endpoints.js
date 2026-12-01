"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const endpoints_1 = __importDefault(require("./audit/endpoints"));
const endpoints_2 = __importDefault(require("./auth/endpoints"));
const endpoints_3 = __importDefault(require("./health/endpoints"));
const endpoints_4 = __importDefault(require("./portal/endpoints"));
exports.endpoints = [...endpoints_3.default, ...endpoints_2.default, ...endpoints_4.default, ...endpoints_1.default];
exports.default = exports.endpoints;
//# sourceMappingURL=endpoints.js.map