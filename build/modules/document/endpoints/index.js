"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const acknowledge_1 = require("./acknowledge");
const acknowledgements_1 = require("./acknowledgements");
const create_1 = require("./create");
const list_1 = require("./list");
const remove_1 = require("./remove");
const update_1 = require("./update");
exports.endpoints = [list_1.endpoint, create_1.endpoint, update_1.endpoint, acknowledge_1.endpoint, acknowledgements_1.endpoint, remove_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map