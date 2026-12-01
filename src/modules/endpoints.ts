import { Endpoint } from '../core/router';
import auditEndpoints from './audit/endpoints';
import authEndpoints from './auth/endpoints';
import healthEndpoints from './health/endpoints';
import portalEndpoints from './portal/endpoints';

export const endpoints: Endpoint[] = [...healthEndpoints, ...authEndpoints, ...portalEndpoints, ...auditEndpoints];

export default endpoints;
