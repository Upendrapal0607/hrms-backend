"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOne = exports.count = exports.findMany = exports.findById = exports.findOne = exports.updateMany = exports.updateOne = exports.insertOne = void 0;
/* eslint-disable @typescript-eslint/no-explicit-any */
const mongoose_1 = __importDefault(require("mongoose"));
const radash_1 = require("radash");
const DEFAULT_MAX_TIME_MS = 5000;
const getConnModel = (conn, m) => {
    const model = conn.models[m] || mongoose_1.default.models[m];
    if (!model) {
        throw new Error(`Mongoose model "${m}" is not registered.`);
    }
    return model;
};
const insertOne = (conn) => async (model, record) => {
    const m = getConnModel(conn, model);
    const [err, result] = await (0, radash_1.tryit)(async () => {
        const created = await m.create(record);
        return created.toObject();
    })();
    return err ? [err, null] : [null, result];
};
exports.insertOne = insertOne;
const updateOne = (conn) => async (model, query, updateData) => {
    const m = getConnModel(conn, model);
    const [err, result] = await (0, radash_1.tryit)(() => m.updateOne(query, updateData).exec())();
    if (err) {
        return [err, false];
    }
    return [null, Boolean(result.acknowledged && result.modifiedCount >= 1)];
};
exports.updateOne = updateOne;
const updateMany = (conn) => async (model, query, updateData) => {
    const m = getConnModel(conn, model);
    const [err, result] = await (0, radash_1.tryit)(() => m.updateMany(query, updateData).exec())();
    if (err) {
        return [err, 0];
    }
    return [null, result.modifiedCount || 0];
};
exports.updateMany = updateMany;
const findOne = (conn) => async (model, query, opts = {}) => {
    const m = getConnModel(conn, model);
    const q = opts.fields?.length ? m.findOne(query, opts.fields) : m.findOne(query);
    if (opts.sort) {
        q.sort(opts.sort);
    }
    q.maxTimeMS(opts.maxTimeMS || DEFAULT_MAX_TIME_MS);
    const [err, record] = await (0, radash_1.tryit)(() => q.lean().exec())();
    return err ? [err, null] : [null, record];
};
exports.findOne = findOne;
const findById = (conn) => (model, id) => {
    return (0, exports.findOne)(conn)(model, { _id: id });
};
exports.findById = findById;
const findMany = (conn) => async (model, query, opts = {}) => {
    const m = getConnModel(conn, model);
    const q = opts.fields?.length ? m.find(query, opts.fields) : m.find(query);
    if (opts.sort) {
        q.sort(opts.sort);
    }
    if (opts.page && opts.limit) {
        q.skip((Math.max(1, opts.page) - 1) * opts.limit).limit(opts.limit);
    }
    else if (opts.limit) {
        q.limit(opts.limit);
    }
    q.maxTimeMS(opts.maxTimeMS || DEFAULT_MAX_TIME_MS);
    const [err, records] = await (0, radash_1.tryit)(() => q.lean().exec())();
    return err ? [err, []] : [null, records || []];
};
exports.findMany = findMany;
const count = (conn) => async (model, query = {}) => {
    const m = getConnModel(conn, model);
    const [err, total] = await (0, radash_1.tryit)(() => m.countDocuments(query).exec())();
    return err ? [err, 0] : [null, total];
};
exports.count = count;
const deleteOne = (conn) => async (model, query) => {
    const m = getConnModel(conn, model);
    const [err, res] = await (0, radash_1.tryit)(() => m.deleteOne(query).exec())();
    if (err) {
        return [err, false];
    }
    return [null, (res.deletedCount || 0) > 0];
};
exports.deleteOne = deleteOne;
//# sourceMappingURL=methods.js.map