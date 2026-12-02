"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoint = exports.downloadFileHandler = void 0;
const radash_1 = require("radash");
const core_1 = require("../../../core");
const core_2 = require("../../../lib/core");
const hooks_1 = require("../../../lib/hooks");
const service_1 = require("../service");
const downloadFileHandler = async ({ services, args }) => {
    const { doc, buffer } = await services.fileSrv.getFileBinary({ services, args });
    return (0, core_2.binaryRes)({
        buffer,
        contentType: doc.mimeType,
        filename: doc.originalName,
    });
};
exports.downloadFileHandler = downloadFileHandler;
exports.endpoint = {
    handler: (0, radash_1.compose)((0, hooks_1.useExpress)(), (0, hooks_1.useServices)({ ...(0, core_1.useCoreServices)(), ...(0, service_1.useFileService)() }), (0, hooks_1.useLogging)(), (0, core_1.useAuth)(), (0, hooks_1.usePathParams)((z) => ({ id: z.string().min(1) })), exports.downloadFileHandler),
    config: {
        method: 'GET',
        path: '/files/:id/download',
    },
};
//# sourceMappingURL=download.js.map