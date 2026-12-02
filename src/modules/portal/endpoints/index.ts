import { Endpoint } from '../../../core/router';
import { endpoint as adminSummary } from './adminSummary';
import { endpoint as employeeSummary } from './employeeSummary';
import { endpoint as search } from './search';
import { endpoint as settingsCheck } from './settingsCheck';
import { endpoint as teamSummary } from './teamSummary';

export const endpoints: Endpoint[] = [adminSummary, employeeSummary, teamSummary, settingsCheck, search];

export default endpoints;
