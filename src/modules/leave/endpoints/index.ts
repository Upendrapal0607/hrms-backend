import { Endpoint } from '../../../core/router';
import { endpoint as adjustBalance } from './adjustBalance';
import { endpoint as apply } from './apply';
import { endpoint as cancelRequest } from './cancelRequest';
import { endpoint as createType } from './createType';
import { endpoint as decideRequest } from './decideRequest';
import { endpoint as exportBalances } from './exportBalances';
import { endpoint as listBalances } from './listBalances';
import { endpoint as listRequests } from './listRequests';
import { endpoint as listTypes } from './listTypes';
import { endpoint as my } from './my';
import { endpoint as updateType } from './updateType';

export const endpoints: Endpoint[] = [
    listTypes,
    createType,
    updateType,
    my,
    apply,
    listRequests,
    decideRequest,
    cancelRequest,
    listBalances,
    exportBalances,
    adjustBalance,
];

export default endpoints;
