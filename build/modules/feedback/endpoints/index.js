"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const create_1 = require("./create");
const list_1 = require("./list");
const remove_1 = require("./remove");
const toggleLike_1 = require("./toggleLike");
exports.endpoints = [list_1.endpoint, create_1.endpoint, toggleLike_1.endpoint, remove_1.endpoint];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map