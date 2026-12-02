import { endpoint as create } from './create';
import { endpoint as list } from './list';
import { endpoint as remove } from './remove';
import { endpoint as toggleLike } from './toggleLike';

export const endpoints = [list, create, toggleLike, remove];

export default endpoints;
