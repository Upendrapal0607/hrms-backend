import { Props } from './types';

export const props = (): Pick<Props, 'services' | 'args'> => ({
    services: {},
    args: {},
});
