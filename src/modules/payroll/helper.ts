import { PayrollSettingsData, TaxRegimeConfig } from '../settings/types';

/**
 * Sandboxed deterministic arithmetic formula evaluator (no eval / new Function).
 * Supports +, -, *, /, parentheses, numbers, variable names, and MIN(...), MAX(...), ROUND(...).
 */
export function evaluatePayrollFormula(expr: string, vars: Record<string, number>): number {
    const clean = expr.trim();
    if (!clean) {
        return 0;
    }

    const tokens: string[] = [];
    const rx = /\s*([A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[()+\-*/.,])\s*/g;
    let m: RegExpExecArray | null;
    while ((m = rx.exec(clean)) !== null) {
        tokens.push(m[1]);
    }
    if (tokens.length === 0) {
        return 0;
    }

    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpression(): number {
        let left = parseTerm();
        while (peek() === '+' || peek() === '-') {
            const op = consume();
            const right = parseTerm();
            left = op === '+' ? left + right : left - right;
        }
        return left;
    }

    function parseTerm(): number {
        let left = parseFactor();
        while (peek() === '*' || peek() === '/') {
            const op = consume();
            const right = parseFactor();
            if (op === '/') {
                left = right === 0 ? 0 : left / right;
            } else {
                left *= right;
            }
        }
        return left;
    }

    function parseFactor(): number {
        const tok = peek();
        if (!tok) {
            return 0;
        }
        if (tok === '-') {
            consume();
            return -parseFactor();
        }
        if (tok === '(') {
            consume();
            const val = parseExpression();
            if (peek() === ')') {
                consume();
            }
            return val;
        }
        if (/^\d+(?:\.\d+)?$/.test(tok)) {
            consume();
            return Number(tok);
        }
        if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tok)) {
            consume();
            const upper = tok.toUpperCase();
            if (peek() === '(') {
                consume();
                const args: number[] = [];
                if (peek() !== ')') {
                    args.push(parseExpression());
                    while (peek() === ',') {
                        consume();
                        args.push(parseExpression());
                    }
                }
                if (peek() === ')') {
                    consume();
                }
                if (upper === 'MIN') {
                    return args.length ? Math.min(...args) : 0;
                }
                if (upper === 'MAX') {
                    return args.length ? Math.max(...args) : 0;
                }
                if (upper === 'ROUND') {
                    return args.length ? Math.round(args[0]) : 0;
                }
                return 0;
            }
            return Number(vars[upper] ?? vars[tok] ?? 0);
        }
        consume();
        return 0;
    }

    const result = parseExpression();
    return Number.isFinite(result) ? Number(result.toFixed(2)) : 0;
}

export function computeProgressiveMonthlyTax(
    annualGross: number,
    declaredDeductions: number,
    regime: TaxRegimeConfig | undefined,
): number {
    if (!regime || !regime.slabs.length) {
        return 0;
    }
    const taxable = Math.max(0, annualGross - (regime.standardDeduction || 0) - declaredDeductions);
    let tax = 0;
    for (const slab of regime.slabs) {
        if (taxable <= slab.from) {
            continue;
        }
        const ceiling = slab.to === null ? taxable : Math.min(taxable, slab.to);
        const span = Math.max(0, ceiling - slab.from);
        tax += (span * slab.ratePercent) / 100;
    }
    return Number((tax / 12).toFixed(2));
}

export function getCountryPackPresetData(code: PayrollSettingsData['countryPack']): Partial<PayrollSettingsData> {
    const presets: Record<PayrollSettingsData['countryPack'], Partial<PayrollSettingsData>> = {
        IN: {
            countryPack: 'IN',
            currency: 'INR',
            taxMethod: 'INDIA_TDS',
            components: [
                {
                    code: 'BASIC',
                    name: 'Basic Salary',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.50',
                    taxable: true,
                    active: true,
                },
                {
                    code: 'HRA',
                    name: 'House Rent Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'BASIC * 0.40',
                    taxable: true,
                    active: true,
                },
                {
                    code: 'SPECIAL',
                    name: 'Special Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MAX(0, MONTHLY_CTC - BASIC - HRA)',
                    taxable: true,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'EPF',
                    name: 'Employee Provident Fund',
                    employeeFormula: 'MIN(BASIC * 0.12, 1800)',
                    employerFormula: 'MIN(BASIC * 0.12, 1800)',
                    active: true,
                },
                {
                    code: 'PT',
                    name: 'Professional Tax',
                    employeeFormula: 'MIN(GROSS * 0.01, 200)',
                    employerFormula: '0',
                    active: true,
                },
            ],
            taxRegimes: [
                {
                    id: 'in-new-fy26',
                    name: 'India New Regime',
                    standardDeduction: 75000,
                    slabs: [
                        { from: 0, to: 400000, ratePercent: 0 },
                        { from: 400000, to: 800000, ratePercent: 5 },
                        { from: 800000, to: 1200000, ratePercent: 10 },
                        { from: 1200000, to: 1600000, ratePercent: 15 },
                        { from: 1600000, to: null, ratePercent: 25 },
                    ],
                },
            ],
        },
        US: {
            countryPack: 'US',
            currency: 'USD',
            taxMethod: 'US_PUB_15T',
            components: [
                {
                    code: 'BASIC',
                    name: 'Base Pay',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC',
                    taxable: true,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'FICA_SS',
                    name: 'Social Security (6.2%)',
                    employeeFormula: 'GROSS * 0.062',
                    employerFormula: 'GROSS * 0.062',
                    active: true,
                },
                {
                    code: 'MEDICARE',
                    name: 'Medicare (1.45%)',
                    employeeFormula: 'GROSS * 0.0145',
                    employerFormula: 'GROSS * 0.0145',
                    active: true,
                },
            ],
            taxRegimes: [
                {
                    id: 'us-fed-single',
                    name: 'US Federal Single',
                    standardDeduction: 14600,
                    slabs: [
                        { from: 0, to: 11600, ratePercent: 10 },
                        { from: 11600, to: 47150, ratePercent: 12 },
                        { from: 47150, to: 100525, ratePercent: 22 },
                        { from: 100525, to: null, ratePercent: 24 },
                    ],
                },
            ],
        },
        GB: {
            countryPack: 'GB',
            currency: 'GBP',
            taxMethod: 'UK_PAYE',
            components: [
                {
                    code: 'BASIC',
                    name: 'Base Salary',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC',
                    taxable: true,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'NI',
                    name: 'National Insurance',
                    employeeFormula: 'MAX(0, GROSS - 1048) * 0.08',
                    employerFormula: 'MAX(0, GROSS - 758) * 0.138',
                    active: true,
                },
            ],
            taxRegimes: [
                {
                    id: 'uk-paye',
                    name: 'UK PAYE Standard',
                    standardDeduction: 12570,
                    slabs: [
                        { from: 0, to: 37700, ratePercent: 20 },
                        { from: 37700, to: null, ratePercent: 40 },
                    ],
                },
            ],
        },
        AE: {
            countryPack: 'AE',
            currency: 'AED',
            taxMethod: 'NONE',
            components: [
                {
                    code: 'BASIC',
                    name: 'Basic Salary',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.60',
                    taxable: false,
                    active: true,
                },
                {
                    code: 'HOUSING',
                    name: 'Housing Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.25',
                    taxable: false,
                    active: true,
                },
                {
                    code: 'TRANSPORT',
                    name: 'Transport Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.15',
                    taxable: false,
                    active: true,
                },
            ],
            statutory: [],
            taxRegimes: [{ id: 'ae-zero', name: 'UAE 0% Income Tax', standardDeduction: 0, slabs: [] }],
        },
        SA: {
            countryPack: 'SA',
            currency: 'SAR',
            taxMethod: 'NONE',
            components: [
                {
                    code: 'BASIC',
                    name: 'Basic Salary',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.65',
                    taxable: false,
                    active: true,
                },
                {
                    code: 'HOUSING',
                    name: 'Housing Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.25',
                    taxable: false,
                    active: true,
                },
                {
                    code: 'TRANSPORT',
                    name: 'Transport Allowance',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC * 0.10',
                    taxable: false,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'GOSI',
                    name: 'GOSI Contribution',
                    employeeFormula: 'BASIC * 0.0975',
                    employerFormula: 'BASIC * 0.1175',
                    active: true,
                },
            ],
            taxRegimes: [],
        },
        SG: {
            countryPack: 'SG',
            currency: 'SGD',
            taxMethod: 'INDIA_TDS',
            components: [
                {
                    code: 'BASIC',
                    name: 'Base Salary',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC',
                    taxable: true,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'CPF',
                    name: 'CPF Contribution',
                    employeeFormula: 'MIN(GROSS, 6800) * 0.20',
                    employerFormula: 'MIN(GROSS, 6800) * 0.17',
                    active: true,
                },
            ],
            taxRegimes: [
                {
                    id: 'sg-resident',
                    name: 'IRAS Resident',
                    standardDeduction: 0,
                    slabs: [
                        { from: 20000, to: 40000, ratePercent: 3.5 },
                        { from: 40000, to: 80000, ratePercent: 7 },
                        { from: 80000, to: null, ratePercent: 11.5 },
                    ],
                },
            ],
        },
        ES: {
            countryPack: 'ES',
            currency: 'EUR',
            taxMethod: 'UK_PAYE',
            components: [
                {
                    code: 'BASIC',
                    name: 'Salario Base',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC',
                    taxable: true,
                    active: true,
                },
            ],
            statutory: [
                {
                    code: 'SS',
                    name: 'Seguridad Social',
                    employeeFormula: 'GROSS * 0.0635',
                    employerFormula: 'GROSS * 0.299',
                    active: true,
                },
            ],
            taxRegimes: [
                {
                    id: 'es-irpf',
                    name: 'Spain IRPF',
                    standardDeduction: 5550,
                    slabs: [
                        { from: 0, to: 12450, ratePercent: 19 },
                        { from: 12450, to: 20200, ratePercent: 24 },
                        { from: 20200, to: null, ratePercent: 30 },
                    ],
                },
            ],
        },
        CUSTOM: {
            countryPack: 'CUSTOM',
            currency: 'USD',
            taxMethod: 'NONE',
            components: [
                {
                    code: 'BASIC',
                    name: 'Base Pay',
                    kind: 'EARNING',
                    calcType: 'FORMULA',
                    formula: 'MONTHLY_CTC',
                    taxable: true,
                    active: true,
                },
            ],
            statutory: [],
            taxRegimes: [],
        },
    };
    return presets[code] || presets.CUSTOM;
}
