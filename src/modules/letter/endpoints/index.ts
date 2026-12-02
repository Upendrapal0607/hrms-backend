import { endpoint as createRequest } from './createRequest';
import { endpoint as issue } from './issue';
import { endpoint as list } from './list';
import { endpoint as listRequests } from './listRequests';
import { endpoint as my } from './my';
import { endpoint as pdf } from './pdf';
import { endpoint as rejectRequest } from './rejectRequest';

export const endpoints = [my, listRequests, createRequest, rejectRequest, list, issue, pdf];

export default endpoints;
