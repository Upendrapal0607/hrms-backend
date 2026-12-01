"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerModels;
const database_1 = require("../core/database");
const schema_1 = __importDefault(require("./audit/schema"));
const schema_2 = __importDefault(require("./user/schema"));
function registerModels() {
    (0, database_1.registerModel)(schema_2.default.model, schema_2.default.schema);
    (0, database_1.registerModel)(schema_1.default.model, schema_1.default.schema);
}
//# sourceMappingURL=models.js.map