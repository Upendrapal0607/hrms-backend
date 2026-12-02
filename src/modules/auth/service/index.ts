import { getProfile, loginUser, logoutUser, refreshSession } from './crud';

export const useAuthService = () => ({
    authSrv: {
        loginUser,
        refreshSession,
        logoutUser,
        getProfile,
    },
});
