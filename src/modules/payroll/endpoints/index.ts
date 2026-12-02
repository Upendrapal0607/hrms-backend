import { endpoint as bankCsv } from './bankCsv';
import { endpoint as countryPack } from './countryPack';
import { endpoint as createRun } from './createRun';
import { endpoint as getRun } from './getRun';
import { endpoint as getTaxDecl } from './getTaxDecl';
import { endpoint as listComp } from './listComp';
import { endpoint as listRuns } from './listRuns';
import { endpoint as lockRun } from './lockRun';
import { endpoint as markPaid } from './markPaid';
import { endpoint as myPayslips } from './myPayslips';
import { endpoint as oneOff } from './oneOff';
import { endpoint as overview } from './overview';
import { endpoint as payslipPdf } from './payslipPdf';
import { endpoint as upsertComp } from './upsertComp';
import { endpoint as upsertTaxDecl } from './upsertTaxDecl';

export const endpoints = [
    overview,
    listComp,
    upsertComp,
    listRuns,
    createRun,
    getRun,
    oneOff,
    lockRun,
    markPaid,
    bankCsv,
    myPayslips,
    payslipPdf,
    getTaxDecl,
    upsertTaxDecl,
    countryPack,
];

export default endpoints;
