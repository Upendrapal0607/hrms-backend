"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const endpoints_1 = __importDefault(require("./ai/endpoints"));
const endpoints_2 = __importDefault(require("./asset/endpoints"));
const endpoints_3 = __importDefault(require("./attendance/endpoints"));
const endpoints_4 = __importDefault(require("./audit/endpoints"));
const endpoints_5 = __importDefault(require("./auth/endpoints"));
const endpoints_6 = __importDefault(require("./document/endpoints"));
const endpoints_7 = __importDefault(require("./employee/endpoints"));
const endpoints_8 = __importDefault(require("./exit/endpoints"));
const endpoints_9 = __importDefault(require("./expense/endpoints"));
const endpoints_10 = __importDefault(require("./feedback/endpoints"));
const endpoints_11 = __importDefault(require("./file/endpoints"));
const endpoints_12 = __importDefault(require("./health/endpoints"));
const endpoints_13 = __importDefault(require("./hiring/endpoints"));
const endpoints_14 = __importDefault(require("./holiday/endpoints"));
const endpoints_15 = __importDefault(require("./leave/endpoints"));
const endpoints_16 = __importDefault(require("./letter/endpoints"));
const endpoints_17 = __importDefault(require("./payroll/endpoints"));
const endpoints_18 = __importDefault(require("./performance/endpoints"));
const endpoints_19 = __importDefault(require("./portal/endpoints"));
const endpoints_20 = __importDefault(require("./settings/endpoints"));
exports.endpoints = [
    ...endpoints_12.default,
    ...endpoints_5.default,
    ...endpoints_19.default,
    ...endpoints_4.default,
    ...endpoints_11.default,
    ...endpoints_20.default,
    ...endpoints_7.default,
    ...endpoints_14.default,
    ...endpoints_3.default,
    ...endpoints_15.default,
    ...endpoints_10.default,
    ...endpoints_6.default,
    ...endpoints_2.default,
    ...endpoints_16.default,
    ...endpoints_9.default,
    ...endpoints_17.default,
    ...endpoints_13.default,
    ...endpoints_18.default,
    ...endpoints_8.default,
    ...endpoints_1.default,
];
exports.default = exports.endpoints;
//# sourceMappingURL=endpoints.js.map