export const JOB_MODEL = 'JobOpening';
export const JOB_COLLECTION = 'job_openings';

export const CANDIDATE_MODEL = 'Candidate';
export const CANDIDATE_COLLECTION = 'candidates';

export const JOB_STATUSES = ['DRAFT', 'OPEN', 'PAUSED', 'CLOSED'] as const;
export const CANDIDATE_STAGES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED'] as const;
export const CANDIDATE_SOURCES = ['CAREERS', 'REFERRAL', 'LINKEDIN', 'AGENCY', 'DIRECT'] as const;
