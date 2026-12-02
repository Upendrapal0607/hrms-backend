export const SETTINGS_MODEL = 'CompanySettings';
export const SETTINGS_COLLECTION = 'company_settings';
export const DEPARTMENT_MODEL = 'Department';
export const DEPARTMENT_COLLECTION = 'departments';
export const DESIGNATION_MODEL = 'Designation';
export const DESIGNATION_COLLECTION = 'designations';

export const STANDARD_DEPARTMENTS = [
    'Engineering',
    'Design',
    'HR',
    'Product',
    'Marketing',
    'Sales',
    'Finance',
] as const;

export const STANDARD_DESIGNATIONS = [
    'Senior Engineer',
    'Lead Designer',
    'Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Fullstack Engineer',
    'Product Manager',
    'UI/UX Designer',
    'HR Manager',
    'QA Lead',
    'DevOps Engineer',
    'Marketing Executive',
    'Sales Specialist',
    'Finance Analyst',
] as const;

export const SETTINGS_SECTIONS = [
    'company',
    'attendance',
    'leave',
    'payroll',
    'expenses',
    'assets',
    'letters',
    'exit',
    'hiring',
    'performance',
] as const;
