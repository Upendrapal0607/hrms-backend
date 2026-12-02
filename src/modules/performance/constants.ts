export const GOAL_MODEL = 'PerformanceGoal';
export const GOAL_COLLECTION = 'performance_goals';

export const ONE_ON_ONE_MODEL = 'OneOnOneMeeting';
export const ONE_ON_ONE_COLLECTION = 'one_on_one_meetings';

export const REVIEW_CYCLE_MODEL = 'ReviewCycle';
export const REVIEW_CYCLE_COLLECTION = 'review_cycles';

export const REVIEW_MODEL = 'PerformanceReview';
export const REVIEW_COLLECTION = 'performance_reviews';

export const GOAL_STATUSES = ['ON_TRACK', 'AT_RISK', 'COMPLETED', 'CANCELLED'] as const;
export const CYCLE_STATUSES = ['DRAFT', 'ACTIVE', 'CALIBRATION', 'RELEASED'] as const;
export const REVIEW_STAGES = ['SELF_PENDING', 'PEER_PENDING', 'MANAGER_PENDING', 'CALIBRATION', 'RELEASED'] as const;
