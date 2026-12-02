import { makeDatabase } from './database';
import { useLogger } from './logger';

export { getConfig, resetConfigCache } from './config';
export { ADMIN_PORTAL_ROLES, FULL_ADMIN_ROLES, isAdminPortalRole, LoginRole } from './constants/roles';
export { connectMongo, disconnectMongo, getModel, makeDatabase, pingMongo, registerModel } from './database';
export { MongoClient } from './database/client';
export {
    AppError,
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
    UnauthorizedError,
} from './errors/appError';
export { AccessPredicate, AuthContextUser, RolePredicate, useAccessControl, useAuth, useRoleAuth } from './hooks';
export { logger, useLogger } from './logger';
export { runPreflight } from './preflight';
export { addRoutes, Endpoint } from './router';

export const useCoreServices = () => ({
    db: makeDatabase(),
    logger: useLogger(),
});
