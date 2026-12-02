import { Endpoint } from '../../../core/router';
import { endpoint as clockIn } from './clockIn';
import { endpoint as clockOut } from './clockOut';
import { endpoint as decideCorrection } from './decideCorrection';
import { endpoint as list } from './list';
import { endpoint as listCorrections } from './listCorrections';
import { endpoint as manual } from './manual';
import { endpoint as my } from './my';
import { endpoint as requestCorrection } from './requestCorrection';
import { endpoint as updatePolicy } from './updatePolicy';

export const endpoints: Endpoint[] = [
    clockIn,
    clockOut,
    my,
    requestCorrection,
    list,
    manual,
    listCorrections,
    decideCorrection,
    updatePolicy,
];

export default endpoints;
