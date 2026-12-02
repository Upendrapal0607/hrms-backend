"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const calibrate_1 = require("./calibrate");
const checkInGoal_1 = require("./checkInGoal");
const createCycle_1 = require("./createCycle");
const createGoal_1 = require("./createGoal");
const createOneOnOne_1 = require("./createOneOnOne");
const launchCycle_1 = require("./launchCycle");
const listCycles_1 = require("./listCycles");
const listGoals_1 = require("./listGoals");
const listOneOnOnes_1 = require("./listOneOnOnes");
const listReviews_1 = require("./listReviews");
const release_1 = require("./release");
const submitManager_1 = require("./submitManager");
const submitPeer_1 = require("./submitPeer");
const submitSelf_1 = require("./submitSelf");
exports.endpoints = [
    listGoals_1.endpoint,
    createGoal_1.endpoint,
    checkInGoal_1.endpoint,
    listOneOnOnes_1.endpoint,
    createOneOnOne_1.endpoint,
    listCycles_1.endpoint,
    createCycle_1.endpoint,
    launchCycle_1.endpoint,
    listReviews_1.endpoint,
    submitSelf_1.endpoint,
    submitPeer_1.endpoint,
    submitManager_1.endpoint,
    calibrate_1.endpoint,
    release_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map