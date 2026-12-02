import { Endpoint } from '../../../core/router';
import { endpoint as createDepartment } from './createDepartment';
import { endpoint as createDesignation } from './createDesignation';
import { endpoint as deleteDepartment } from './deleteDepartment';
import { endpoint as deleteDesignation } from './deleteDesignation';
import { endpoint as getSettings } from './get';
import { endpoint as listDepartments } from './listDepartments';
import { endpoint as listDesignations } from './listDesignations';
import { endpoint as publicMeta } from './publicMeta';
import { endpoint as updateSection } from './updateSection';

export const endpoints: Endpoint[] = [
    getSettings,
    publicMeta,
    updateSection,
    listDepartments,
    createDepartment,
    deleteDepartment,
    listDesignations,
    createDesignation,
    deleteDesignation,
];

export default endpoints;
