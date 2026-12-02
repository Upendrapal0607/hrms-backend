import { endpoint as acknowledge } from './acknowledge';
import { endpoint as acknowledgements } from './acknowledgements';
import { endpoint as create } from './create';
import { endpoint as list } from './list';
import { endpoint as remove } from './remove';
import { endpoint as update } from './update';

export const endpoints = [list, create, update, acknowledge, acknowledgements, remove];

export default endpoints;
