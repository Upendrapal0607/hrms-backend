/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose, { Connection } from 'mongoose';
import { tryit } from 'radash';

const DEFAULT_MAX_TIME_MS = 5000;

const getConnModel = (conn: Connection, m: string) => {
    const model = conn.models[m] || mongoose.models[m];
    if (!model) {
        throw new Error(`Mongoose model "${m}" is not registered.`);
    }
    return model;
};

export const insertOne =
    (conn: Connection) =>
    async <T = Record<string, any>>(model: string, record: Record<string, any>): Promise<[Error | null, T | null]> => {
        const m = getConnModel(conn, model);
        const [err, result] = await tryit(async () => {
            const created = await m.create(record);
            return created.toObject() as T;
        })();
        return err ? [err as Error, null] : [null, result];
    };

export const updateOne =
    (conn: Connection) =>
    async (
        model: string,
        query: Record<string, any>,
        updateData: Record<string, any>,
    ): Promise<[Error | null, boolean]> => {
        const m = getConnModel(conn, model);
        const [err, result] = await tryit(() => m.updateOne(query, updateData).exec())();
        if (err) {
            return [err as Error, false];
        }
        return [null, Boolean(result.acknowledged && result.modifiedCount >= 1)];
    };

export const updateMany =
    (conn: Connection) =>
    async (
        model: string,
        query: Record<string, any>,
        updateData: Record<string, any>,
    ): Promise<[Error | null, number]> => {
        const m = getConnModel(conn, model);
        const [err, result] = await tryit(() => m.updateMany(query, updateData).exec())();
        if (err) {
            return [err as Error, 0];
        }
        return [null, result.modifiedCount || 0];
    };

export const findOne =
    (conn: Connection) =>
    async <T = Record<string, any>>(
        model: string,
        query: Record<string, any>,
        opts: { sort?: Record<string, 1 | -1>; fields?: string[]; maxTimeMS?: number } = {},
    ): Promise<[Error | null, T | null]> => {
        const m = getConnModel(conn, model);
        const q = opts.fields?.length ? m.findOne(query, opts.fields) : m.findOne(query);
        if (opts.sort) {
            q.sort(opts.sort);
        }
        q.maxTimeMS(opts.maxTimeMS || DEFAULT_MAX_TIME_MS);
        const [err, record] = await tryit(() => q.lean().exec())();
        return err ? [err as Error, null] : [null, record as T | null];
    };

export const findById =
    (conn: Connection) =>
    <T = Record<string, any>>(model: string, id: string): Promise<[Error | null, T | null]> => {
        return findOne(conn)<T>(model, { _id: id });
    };

export const findMany =
    (conn: Connection) =>
    async <T = Record<string, any>>(
        model: string,
        query: Record<string, any>,
        opts: {
            fields?: string[];
            page?: number;
            limit?: number;
            sort?: Record<string, 1 | -1>;
            maxTimeMS?: number;
        } = {},
    ): Promise<[Error | null, T[]]> => {
        const m = getConnModel(conn, model);
        const q = opts.fields?.length ? m.find(query, opts.fields) : m.find(query);
        if (opts.sort) {
            q.sort(opts.sort);
        }
        if (opts.page && opts.limit) {
            q.skip((Math.max(1, opts.page) - 1) * opts.limit).limit(opts.limit);
        } else if (opts.limit) {
            q.limit(opts.limit);
        }
        q.maxTimeMS(opts.maxTimeMS || DEFAULT_MAX_TIME_MS);
        const [err, records] = await tryit(() => q.lean().exec())();
        return err ? [err as Error, []] : [null, (records as T[]) || []];
    };

export const count =
    (conn: Connection) =>
    async (model: string, query: Record<string, any> = {}): Promise<[Error | null, number]> => {
        const m = getConnModel(conn, model);
        const [err, total] = await tryit(() => m.countDocuments(query).exec())();
        return err ? [err as Error, 0] : [null, total];
    };

export const deleteOne =
    (conn: Connection) =>
    async (model: string, query: Record<string, any>): Promise<[Error | null, boolean]> => {
        const m = getConnModel(conn, model);
        const [err, res] = await tryit(() => m.deleteOne(query).exec())();
        if (err) {
            return [err as Error, false];
        }
        return [null, (res.deletedCount || 0) > 0];
    };
