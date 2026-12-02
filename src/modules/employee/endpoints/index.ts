import { Endpoint } from '../../../core/router';
import { endpoint as exportXlsx } from './exportXlsx';
import { endpoint as getById } from './getById';
import { endpoint as importXlsx } from './importXlsx';
import { endpoint as list } from './list';
import { endpoint as myProfile } from './myProfile';
import { endpoint as nextCode } from './nextCode';
import { endpoint as onboard } from './onboard';
import { endpoint as remove } from './remove';
import { endpoint as resetPassword } from './resetPassword';
import { endpoint as update } from './update';
import { endpoint as updateMyProfile } from './updateMyProfile';

// Static routes (/export, /import, /next-code, /onboard) MUST precede /:id
export const endpoints: Endpoint[] = [
    exportXlsx,
    importXlsx,
    nextCode,
    onboard,
    myProfile,
    updateMyProfile,
    list,
    getById,
    update,
    resetPassword,
    remove,
];

export default endpoints;
