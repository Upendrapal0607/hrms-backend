import { endpoint as addInterview } from './addInterview';
import { endpoint as createOpening } from './createOpening';
import { endpoint as createReferral } from './createReferral';
import { endpoint as listCandidates } from './listCandidates';
import { endpoint as listOpenings } from './listOpenings';
import { endpoint as moveStage } from './moveStage';
import { endpoint as publicApply } from './publicApply';
import { endpoint as publicOpenings } from './publicOpenings';
import { endpoint as updateOpening } from './updateOpening';

export const endpoints = [
    publicOpenings,
    publicApply,
    listOpenings,
    createOpening,
    updateOpening,
    listCandidates,
    moveStage,
    addInterview,
    createReferral,
];

export default endpoints;
