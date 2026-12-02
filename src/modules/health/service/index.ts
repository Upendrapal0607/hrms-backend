import { getHealthStatus } from './crud';

export const useHealthService = () => ({
    healthSrv: {
        getStatus: getHealthStatus,
    },
});
