"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useCoreServices = exports.addRoutes = exports.runPreflight = exports.useLogger = exports.logger = exports.useRoleAuth = exports.useAuth = exports.useAccessControl = exports.UnauthorizedError = exports.NotFoundError = exports.ForbiddenError = exports.ConflictError = exports.BadRequestError = exports.AppError = exports.registerModel = exports.pingMongo = exports.makeDatabase = exports.getModel = exports.disconnectMongo = exports.connectMongo = exports.LoginRole = exports.isAdminPortalRole = exports.FULL_ADMIN_ROLES = exports.ADMIN_PORTAL_ROLES = exports.resetConfigCache = exports.getConfig = void 0;
const database_1 = require("./database");
const logger_1 = require("./logger");
var config_1 = require("./config");
Object.defineProperty(exports, "getConfig", { enumerable: true, get: function () { return config_1.getConfig; } });
Object.defineProperty(exports, "resetConfigCache", { enumerable: true, get: function () { return config_1.resetConfigCache; } });
var roles_1 = require("./constants/roles");
Object.defineProperty(exports, "ADMIN_PORTAL_ROLES", { enumerable: true, get: function () { return roles_1.ADMIN_PORTAL_ROLES; } });
Object.defineProperty(exports, "FULL_ADMIN_ROLES", { enumerable: true, get: function () { return roles_1.FULL_ADMIN_ROLES; } });
Object.defineProperty(exports, "isAdminPortalRole", { enumerable: true, get: function () { return roles_1.isAdminPortalRole; } });
Object.defineProperty(exports, "LoginRole", { enumerable: true, get: function () { return roles_1.LoginRole; } });
var database_2 = require("./database");
Object.defineProperty(exports, "connectMongo", { enumerable: true, get: function () { return database_2.connectMongo; } });
Object.defineProperty(exports, "disconnectMongo", { enumerable: true, get: function () { return database_2.disconnectMongo; } });
Object.defineProperty(exports, "getModel", { enumerable: true, get: function () { return database_2.getModel; } });
Object.defineProperty(exports, "makeDatabase", { enumerable: true, get: function () { return database_2.makeDatabase; } });
Object.defineProperty(exports, "pingMongo", { enumerable: true, get: function () { return database_2.pingMongo; } });
Object.defineProperty(exports, "registerModel", { enumerable: true, get: function () { return database_2.registerModel; } });
var appError_1 = require("./errors/appError");
Object.defineProperty(exports, "AppError", { enumerable: true, get: function () { return appError_1.AppError; } });
Object.defineProperty(exports, "BadRequestError", { enumerable: true, get: function () { return appError_1.BadRequestError; } });
Object.defineProperty(exports, "ConflictError", { enumerable: true, get: function () { return appError_1.ConflictError; } });
Object.defineProperty(exports, "ForbiddenError", { enumerable: true, get: function () { return appError_1.ForbiddenError; } });
Object.defineProperty(exports, "NotFoundError", { enumerable: true, get: function () { return appError_1.NotFoundError; } });
Object.defineProperty(exports, "UnauthorizedError", { enumerable: true, get: function () { return appError_1.UnauthorizedError; } });
var hooks_1 = require("./hooks");
Object.defineProperty(exports, "useAccessControl", { enumerable: true, get: function () { return hooks_1.useAccessControl; } });
Object.defineProperty(exports, "useAuth", { enumerable: true, get: function () { return hooks_1.useAuth; } });
Object.defineProperty(exports, "useRoleAuth", { enumerable: true, get: function () { return hooks_1.useRoleAuth; } });
var logger_2 = require("./logger");
Object.defineProperty(exports, "logger", { enumerable: true, get: function () { return logger_2.logger; } });
Object.defineProperty(exports, "useLogger", { enumerable: true, get: function () { return logger_2.useLogger; } });
var preflight_1 = require("./preflight");
Object.defineProperty(exports, "runPreflight", { enumerable: true, get: function () { return preflight_1.runPreflight; } });
var router_1 = require("./router");
Object.defineProperty(exports, "addRoutes", { enumerable: true, get: function () { return router_1.addRoutes; } });
const useCoreServices = () => ({
    db: (0, database_1.makeDatabase)(),
    logger: (0, logger_1.useLogger)(),
});
exports.useCoreServices = useCoreServices;
//# sourceMappingURL=index.js.map