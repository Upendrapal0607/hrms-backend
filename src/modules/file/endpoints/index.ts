import { Endpoint } from '../../../core/router';
import { endpoint as download } from './download';
import { endpoint as upload } from './upload';

export const endpoints: Endpoint[] = [upload, download];

export default endpoints;
