import { endpoint as assign } from './assign';
import { endpoint as create } from './create';
import { endpoint as createRequest } from './createRequest';
import { endpoint as decideRequest } from './decideRequest';
import { endpoint as list } from './list';
import { endpoint as listRequests } from './listRequests';
import { endpoint as my } from './my';
import { endpoint as returnAsset } from './returnAsset';
import { endpoint as update } from './update';

export const endpoints = [my, listRequests, createRequest, decideRequest, list, create, update, assign, returnAsset];

export default endpoints;
