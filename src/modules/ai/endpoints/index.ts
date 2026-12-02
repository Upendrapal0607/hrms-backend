import { endpoint as assistant } from './assistant';
import { endpoint as getConfig } from './getConfig';
import { endpoint as insights } from './insights';
import { endpoint as screenCandidate } from './screenCandidate';
import { endpoint as updateConfig } from './updateConfig';

export const endpoints = [getConfig, updateConfig, assistant, screenCandidate, insights];

export default endpoints;
