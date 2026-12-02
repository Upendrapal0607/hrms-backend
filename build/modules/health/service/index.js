"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useHealthService = void 0;
const crud_1 = require("./crud");
const useHealthService = () => ({
    healthSrv: {
        getStatus: crud_1.getHealthStatus,
    },
});
exports.useHealthService = useHealthService;
//# sourceMappingURL=index.js.map