"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const addInterview_1 = require("./addInterview");
const createOpening_1 = require("./createOpening");
const createReferral_1 = require("./createReferral");
const listCandidates_1 = require("./listCandidates");
const listOpenings_1 = require("./listOpenings");
const moveStage_1 = require("./moveStage");
const publicApply_1 = require("./publicApply");
const publicOpenings_1 = require("./publicOpenings");
const updateOpening_1 = require("./updateOpening");
exports.endpoints = [
    publicOpenings_1.endpoint,
    publicApply_1.endpoint,
    listOpenings_1.endpoint,
    createOpening_1.endpoint,
    updateOpening_1.endpoint,
    listCandidates_1.endpoint,
    moveStage_1.endpoint,
    addInterview_1.endpoint,
    createReferral_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map