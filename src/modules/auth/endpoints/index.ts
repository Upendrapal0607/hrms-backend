import { Endpoint } from '../../../core/router';
import { endpoint as login } from './login';
import { endpoint as logout } from './logout';
import { endpoint as me } from './me';
import { endpoint as refresh } from './refresh';

export const endpoints: Endpoint[] = [login, refresh, logout, me];

export default endpoints;
