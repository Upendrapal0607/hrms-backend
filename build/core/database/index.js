"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectMongo = connectMongo;
exports.disconnectMongo = disconnectMongo;
exports.pingMongo = pingMongo;
exports.registerModel = registerModel;
exports.getModel = getModel;
exports.makeDatabase = makeDatabase;
const mongoose_1 = __importDefault(require("mongoose"));
const config_1 = require("../config");
const logger_1 = require("../logger");
const client_1 = __importDefault(require("./client"));
async function connectMongo() {
    const cfg = (0, config_1.getConfig)();
    if (mongoose_1.default.connection.readyState === 1) {
        return mongoose_1.default;
    }
    mongoose_1.default.set('strictQuery', true);
    await mongoose_1.default.connect(cfg.MONGODB_URI, {
        serverSelectionTimeoutMS: 10_000,
    });
    logger_1.logger.info('MongoDB', `Connected to database "${mongoose_1.default.connection.name}"`);
    return mongoose_1.default;
}
async function disconnectMongo() {
    if (mongoose_1.default.connection.readyState !== 0) {
        await mongoose_1.default.disconnect();
        logger_1.logger.info('MongoDB', 'Disconnected cleanly');
    }
}
async function pingMongo() {
    try {
        if (mongoose_1.default.connection.readyState !== 1 || !mongoose_1.default.connection.db) {
            return false;
        }
        await mongoose_1.default.connection.db.admin().ping();
        return true;
    }
    catch {
        return false;
    }
}
/**
 * Registers a Mongoose model once (matching webapp-node's registerModel pattern).
 */
function registerModel(name, schema) {
    if (mongoose_1.default.models[name]) {
        return mongoose_1.default.models[name];
    }
    return mongoose_1.default.model(name, schema);
}
function getModel(name) {
    const model = mongoose_1.default.models[name];
    if (!model) {
        throw new Error(`Mongoose model "${name}" has not been registered. Call registerModels() first.`);
    }
    return model;
}
/**
 * Create a MongoDB client wrapper with the active connection (matching webapp-node's makeDatabase).
 */
function makeDatabase() {
    return (0, client_1.default)(mongoose_1.default.connection);
}
//# sourceMappingURL=index.js.map