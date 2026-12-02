import { endpoint as decideAdvance } from './decideAdvance';
import { endpoint as decideClaim } from './decideClaim';
import { endpoint as listAdvances } from './listAdvances';
import { endpoint as listClaims } from './listClaims';
import { endpoint as my } from './my';
import { endpoint as requestAdvance } from './requestAdvance';
import { endpoint as submitClaim } from './submitClaim';

export const endpoints = [my, submitClaim, listClaims, decideClaim, listAdvances, requestAdvance, decideAdvance];

export default endpoints;
