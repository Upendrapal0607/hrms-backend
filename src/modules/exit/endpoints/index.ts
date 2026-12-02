import { endpoint as approve } from './approve';
import { endpoint as clearance } from './clearance';
import { endpoint as list } from './list';
import { endpoint as my } from './my';
import { endpoint as resign } from './resign';
import { endpoint as settle } from './settle';
import { endpoint as settlementPdf } from './settlementPdf';

export const endpoints = [my, resign, list, approve, clearance, settle, settlementPdf];

export default endpoints;
