"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.importEmployeesHandler = void 0;
const multer_1 = __importDefault(require("multer"));
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const auth_1 = require("../../user/auth");
const service_1 = require("../service");
const uploadSpreadsheet = (req, resObj, next) => {
    const uploader = (0, multer_1.default)({
        storage: multer_1.default.memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 },
    }).single('file');
    uploader(req, resObj, (err) => {
        if (err) {
            return next(new core_2.BadRequestError(err instanceof Error ? err.message : 'Invalid file upload', {
                cause: err,
                key: 'backend.employee.import.upload-failed',
            }));
        }
        next();
    });
};
const importEmployeesHandler = async (props) => {
    const data = await props.services.employeeSrv.importWorkbook(props);
    return { data };
};
exports.importEmployeesHandler = importEmployeesHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useEmployeeService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, core_1.useRoleAuth)({ roles: [auth_1.isFullAdmin] }), exports.importEmployeesHandler),
    config: {
        method: 'POST',
        path: '/employees/import',
        middlewares: [uploadSpreadsheet],
    },
};
//# sourceMappingURL=importXlsx.js.map