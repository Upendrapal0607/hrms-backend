"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const assistant_1 = require("./assistant");
const getConfig_1 = require("./getConfig");
const insights_1 = require("./insights");
const screenCandidate_1 = require("./screenCandidate");
const updateConfig_1 = require("./updateConfig");
exports.endpoints = [getConfig_1.endpoint, updateConfig_1.endpoint, assistant_1.endpoint, screenCandidate_1.endpoint, insights_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map