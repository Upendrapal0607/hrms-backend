import { Endpoint } from '../../../core/router';
import { endpoint as create } from './create';
import { endpoint as list } from './list';
import { endpoint as remove } from './remove';
import { endpoint as update } from './update';

export const endpoints: Endpoint[] = [list, create, update, remove];

export default endpoints;
