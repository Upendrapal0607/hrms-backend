import { endpoint as calibrate } from './calibrate';
import { endpoint as checkInGoal } from './checkInGoal';
import { endpoint as createCycle } from './createCycle';
import { endpoint as createGoal } from './createGoal';
import { endpoint as createOneOnOne } from './createOneOnOne';
import { endpoint as launchCycle } from './launchCycle';
import { endpoint as listCycles } from './listCycles';
import { endpoint as listGoals } from './listGoals';
import { endpoint as listOneOnOnes } from './listOneOnOnes';
import { endpoint as listReviews } from './listReviews';
import { endpoint as release } from './release';
import { endpoint as submitManager } from './submitManager';
import { endpoint as submitPeer } from './submitPeer';
import { endpoint as submitSelf } from './submitSelf';

export const endpoints = [
    listGoals,
    createGoal,
    checkInGoal,
    listOneOnOnes,
    createOneOnOne,
    listCycles,
    createCycle,
    launchCycle,
    listReviews,
    submitSelf,
    submitPeer,
    submitManager,
    calibrate,
    release,
];

export default endpoints;
