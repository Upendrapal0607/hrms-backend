import { compose } from 'radash';
import { useCoreServices } from '../../../core';
import { Props } from '../../../lib/core';
import { useExpress, useLogging, useServices } from '../../../lib/hooks';
import { useHealthService } from '../service';
import { HealthArgs, HealthServices } from '../types';

export const healthCheck = async ({ services, args }: Props<HealthArgs, HealthServices>) => {
    const data = await services.healthSrv.getStatus({ services, args } as Props<HealthArgs, HealthServices>);
    return { data };
};

export const endpoint = {
    handler: compose(
        useExpress(),
        useServices({ ...useCoreServices(), ...useHealthService() }),
        useLogging(),
        healthCheck,
    ),
    config: {
        method: 'GET' as const,
        path: '/health',
    },
};
