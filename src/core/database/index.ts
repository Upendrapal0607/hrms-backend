import mongoose, { Model, Schema } from 'mongoose';
import { getConfig } from '../config';
import { logger } from '../logger';
import createClient, { MongoClient } from './client';

export async function connectMongo(): Promise<typeof mongoose> {
    const cfg = getConfig();
    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    mongoose.set('strictQuery', true);
    await mongoose.connect(cfg.MONGODB_URI, {
        serverSelectionTimeoutMS: 10_000,
    });

    logger.info('MongoDB', `Connected to database "${mongoose.connection.name}"`);
    return mongoose;
}

export async function disconnectMongo(): Promise<void> {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
        logger.info('MongoDB', 'Disconnected cleanly');
    }
}

export async function pingMongo(): Promise<boolean> {
    try {
        if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
            return false;
        }
        await mongoose.connection.db.admin().ping();
        return true;
    } catch {
        return false;
    }
}

/**
 * Registers a Mongoose model once (matching webapp-node's registerModel pattern).
 */
export function registerModel<T>(name: string, schema: Schema<T>): Model<T> {
    if (mongoose.models[name]) {
        return mongoose.models[name] as Model<T>;
    }
    return mongoose.model<T>(name, schema);
}

export function getModel<T>(name: string): Model<T> {
    const model = mongoose.models[name];
    if (!model) {
        throw new Error(`Mongoose model "${name}" has not been registered. Call registerModels() first.`);
    }
    return model as Model<T>;
}

/**
 * Create a MongoDB client wrapper with the active connection (matching webapp-node's makeDatabase).
 */
export function makeDatabase(): MongoClient {
    return createClient(mongoose.connection);
}
