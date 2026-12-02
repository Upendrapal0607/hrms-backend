"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAuthService = void 0;
const crud_1 = require("./crud");
const useAuthService = () => ({
    authSrv: {
        loginUser: crud_1.loginUser,
        refreshSession: crud_1.refreshSession,
        logoutUser: crud_1.logoutUser,
        getProfile: crud_1.getProfile,
    },
});
exports.useAuthService = useAuthService;
//# sourceMappingURL=index.js.map