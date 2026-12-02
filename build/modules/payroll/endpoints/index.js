"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.endpoints = void 0;
const bankCsv_1 = require("./bankCsv");
const countryPack_1 = require("./countryPack");
const createRun_1 = require("./createRun");
const getRun_1 = require("./getRun");
const getTaxDecl_1 = require("./getTaxDecl");
const listComp_1 = require("./listComp");
const listRuns_1 = require("./listRuns");
const lockRun_1 = require("./lockRun");
const markPaid_1 = require("./markPaid");
const myPayslips_1 = require("./myPayslips");
const oneOff_1 = require("./oneOff");
const overview_1 = require("./overview");
const payslipPdf_1 = require("./payslipPdf");
const upsertComp_1 = require("./upsertComp");
const upsertTaxDecl_1 = require("./upsertTaxDecl");
exports.endpoints = [
    overview_1.endpoint,
    listComp_1.endpoint,
    upsertComp_1.endpoint,
    listRuns_1.endpoint,
    createRun_1.endpoint,
    getRun_1.endpoint,
    oneOff_1.endpoint,
    lockRun_1.endpoint,
    markPaid_1.endpoint,
    bankCsv_1.endpoint,
    myPayslips_1.endpoint,
    payslipPdf_1.endpoint,
    getTaxDecl_1.endpoint,
    upsertTaxDecl_1.endpoint,
    countryPack_1.endpoint,
];
exports.default = exports.endpoints;
//# sourceMappingURL=index.js.map