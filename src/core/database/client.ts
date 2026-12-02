import { Connection } from 'mongoose';
import * as methods from './methods';

export interface MongoClient {
    conn: Connection;
    insertOne: ReturnType<typeof methods.insertOne>;
    updateOne: ReturnType<typeof methods.updateOne>;
    updateMany: ReturnType<typeof methods.updateMany>;
    findOne: ReturnType<typeof methods.findOne>;
    findById: ReturnType<typeof methods.findById>;
    findMany: ReturnType<typeof methods.findMany>;
    count: ReturnType<typeof methods.count>;
    deleteOne: ReturnType<typeof methods.deleteOne>;
}

export function createClient(conn: Connection): MongoClient {
    return {
        conn,
        insertOne: methods.insertOne(conn),
        updateOne: methods.updateOne(conn),
        updateMany: methods.updateMany(conn),
        findOne: methods.findOne(conn),
        findById: methods.findById(conn),
        findMany: methods.findMany(conn),
        count: methods.count(conn),
        deleteOne: methods.deleteOne(conn),
    };
}

export default createClient;
