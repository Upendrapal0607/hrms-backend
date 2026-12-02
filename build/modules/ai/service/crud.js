"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInsights = exports.screenCandidate = exports.askAssistant = exports.updateConfig = exports.getConfig = void 0;
const roles_1 = require("../../../core/constants/roles");
const core_1 = require("../../../lib/core");
const constants_1 = require("../../attendance/constants");
const constants_2 = require("../../document/constants");
const constants_3 = require("../../employee/constants");
const constants_4 = require("../../expense/constants");
const constants_5 = require("../../hiring/constants");
const constants_6 = require("../../holiday/constants");
const constants_7 = require("../../leave/constants");
const constants_8 = require("../constants");
const helper_1 = require("../helper");
async function loadOrInitConfig(services) {
    const [, existing] = await services.db.findOne(constants_8.AI_CONFIG_MODEL, { singletonKey: 'default' });
    if (existing) {
        return existing;
    }
    const [, created] = await services.db.insertOne(constants_8.AI_CONFIG_MODEL, {
        singletonKey: 'default',
        enabled: true,
        provider: 'BUILTIN_RULE_ENGINE',
        modelName: 'workdoo-grounded-v1',
        updatedByName: 'System',
    });
    return created;
}
const getConfig = async ({ services }) => {
    const cfg = await loadOrInitConfig(services);
    return {
        enabled: cfg.enabled,
        provider: cfg.provider,
        modelName: cfg.modelName,
        baseUrl: cfg.baseUrl,
        hasApiKey: Boolean(cfg.apiKeyEncrypted),
        updatedByName: cfg.updatedByName,
    };
};
exports.getConfig = getConfig;
const updateConfig = async ({ services, args }) => {
    const cfg = await loadOrInitConfig(services);
    const patch = {
        enabled: args.enabled,
        provider: args.provider,
        modelName: args.modelName,
        baseUrl: args.baseUrl || null,
        updatedByName: args.user.fullName,
    };
    if (args.apiKey && args.apiKey.trim()) {
        patch.apiKeyEncrypted = (0, helper_1.encryptApiKey)(args.apiKey.trim());
    }
    await services.db.updateOne(constants_8.AI_CONFIG_MODEL, { _id: String(cfg._id) }, { $set: patch });
    const updated = await loadOrInitConfig(services);
    return {
        enabled: updated.enabled,
        provider: updated.provider,
        modelName: updated.modelName,
        baseUrl: updated.baseUrl,
        hasApiKey: Boolean(updated.apiKeyEncrypted),
        updatedByName: updated.updatedByName,
    };
};
exports.updateConfig = updateConfig;
const askAssistant = async ({ services, args }) => {
    const start = Date.now();
    const cfg = await loadOrInitConfig(services);
    const promptLower = args.prompt.toLowerCase();
    const isAdmin = roles_1.ADMIN_PORTAL_ROLES.includes(args.user.loginRole);
    const [[, docs], [, holidays], [, myEmp]] = await Promise.all([
        services.db.findMany(constants_2.MODEL, { isPublished: true }, { limit: 25 }),
        services.db.findMany(constants_6.MODEL, { isPublished: true }, { sort: { holidayDate: 1 }, limit: 15 }),
        services.db.findOne(constants_3.MODEL, { userId: args.user.userId }),
    ]);
    const [, leaveTypes] = await services.db.findMany(constants_7.LEAVE_TYPE_MODEL, {}, { limit: 50 });
    const typeNameMap = new Map(leaveTypes.map((t) => [String(t._id), t.name]));
    const rawBalances = myEmp
        ? (await services.db.findMany(constants_7.LEAVE_BALANCE_MODEL, { employeeId: String(myEmp._id), leaveYear: new Date().getFullYear() }, { limit: 10 }))[1]
        : [];
    const myBalances = rawBalances.map((b) => ({
        name: typeNameMap.get(b.leaveTypeId) || 'Leave',
        remainingDays: Number(((b.carriedIn || 0) + (b.accrued || 0) + (b.adjusted || 0) - (b.taken || 0) - (b.pending || 0)).toFixed(1)),
        usedDays: b.taken || 0,
    }));
    let adminSnapshot = '';
    if (isAdmin) {
        const [[, activeEmpCount], [, pendingLeaves], [, pendingExp]] = await Promise.all([
            services.db.count(constants_3.MODEL, { status: 'ACTIVE' }),
            services.db.count(constants_7.LEAVE_REQUEST_MODEL, { status: 'PENDING' }),
            services.db.count(constants_4.EXPENSE_CLAIM_MODEL, { status: { $in: ['SUBMITTED', 'MANAGER_APPROVED'] } }),
        ]);
        adminSnapshot = `Org Stats (RBAC Admin Context): Active Employees=${activeEmpCount}, Pending Leaves=${pendingLeaves}, Pending Expenses=${pendingExp}.`;
    }
    const policySnippets = docs
        .filter((d) => d.content)
        .map((d) => `[${d.title} v${d.version}]: ${(d.content || '').slice(0, 400)}`)
        .join('\n');
    const systemContext = `You are WorkDoo AI HR Assistant. Answer concisely based ONLY on the authorized data below for user ${args.user.fullName} (Role: ${args.user.loginRole}).
Holidays: ${holidays.map((h) => `${h.holidayDate} ${h.name}`).join(', ') || 'None'}
My Leave Balances: ${myBalances.map((b) => `${b.name}: ${b.remainingDays} days left`).join(', ') || 'N/A'}
${adminSnapshot}
Company Policies:\n${policySnippets}`;
    let answer = null;
    let usedProvider = cfg.provider;
    if (cfg.enabled && cfg.provider !== 'BUILTIN_RULE_ENGINE') {
        const apiKey = cfg.apiKeyEncrypted ? (0, helper_1.decryptApiKey)(cfg.apiKeyEncrypted) : '';
        if (apiKey || cfg.provider === 'OLLAMA') {
            answer = await (0, helper_1.callExternalLlm)({
                provider: cfg.provider,
                modelName: cfg.modelName,
                baseUrl: cfg.baseUrl,
                apiKey,
                systemPrompt: systemContext,
                userPrompt: args.prompt,
            });
        }
    }
    if (!answer) {
        usedProvider = 'BUILTIN_RULE_ENGINE';
        const parts = [];
        if (promptLower.includes('leave') || promptLower.includes('balance') || promptLower.includes('pto')) {
            parts.push(myBalances.length > 0
                ? `**Your Leave Balances:** ${myBalances.map((b) => `${b.name}: **${b.remainingDays}** day(s) remaining (Used ${b.usedDays})`).join(' · ')}.`
                : 'Your leave balance summary can be viewed under **My Leave**.');
        }
        if (promptLower.includes('holiday') || promptLower.includes('calendar')) {
            parts.push(holidays.length > 0
                ? `**Upcoming Holidays:** ${holidays
                    .slice(0, 5)
                    .map((h) => `${h.name} (${h.holidayDate})`)
                    .join(', ')}.`
                : 'No upcoming published holidays found.');
        }
        if (isAdmin &&
            (promptLower.includes('headcount') ||
                promptLower.includes('pending') ||
                promptLower.includes('summary') ||
                promptLower.includes('team'))) {
            parts.push(adminSnapshot);
        }
        const matchedDocs = docs.filter((d) => `${d.title} ${d.description} ${d.content || ''}`
            .toLowerCase()
            .split(/\s+/)
            .some((w) => w.length > 3 && promptLower.includes(w)));
        if (matchedDocs.length > 0) {
            parts.push(`**Relevant Policies:**\n${matchedDocs
                .slice(0, 2)
                .map((d) => `• **${d.title}** — ${(d.content || d.description).slice(0, 240)}...`)
                .join('\n')}`);
        }
        if (parts.length === 0) {
            parts.push(`Hi **${args.user.fullName}**! I searched your authorized HR context (${docs.length} published policy docs, ${holidays.length} holidays).\n\nTry asking about:\n- *"What is my leave balance?"*\n- *"What are the upcoming holidays?"*\n- *"Summarize our hybrid work or expense policy"*${isAdmin ? '\n- *"Give me pending approvals and org summary"*' : ''}`);
        }
        answer = parts.join('\n\n');
    }
    await services.db.insertOne(constants_8.AI_LOG_MODEL, {
        userId: args.user.userId,
        userRole: args.user.loginRole,
        feature: 'ASSISTANT',
        provider: usedProvider,
        promptSummary: args.prompt.slice(0, 120),
        latencyMs: Date.now() - start,
    });
    return {
        answer,
        providerUsed: usedProvider,
        citations: docs.slice(0, 3).map((d) => d.title),
    };
};
exports.askAssistant = askAssistant;
const screenCandidate = async ({ services, args }) => {
    const [, cand] = await services.db.findById(constants_5.CANDIDATE_MODEL, args.candidateId);
    if (!cand) {
        throw new core_1.NotFoundError('Candidate not found', { key: 'err.ai.candidate-not-found' });
    }
    const [, job] = await services.db.findById(constants_5.JOB_MODEL, cand.jobId);
    const reqKeywords = `${job?.title || ''} ${job?.requirements || ''} ${job?.description || ''}`
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((w) => w.length > 3);
    const uniqueKw = Array.from(new Set(reqKeywords));
    const candText = `${cand.fullName} ${cand.notes} ${cand.interviews.map((i) => i.feedback).join(' ')}`.toLowerCase();
    const matched = uniqueKw.filter((kw) => candText.includes(kw));
    const avgInterview = cand.interviews.filter((i) => i.rating).reduce((s, i) => s + (i.rating || 0), 0) /
        Math.max(1, cand.interviews.filter((i) => i.rating).length);
    const score = Math.min(98, Math.round(58 + matched.length * 6 + (cand.interviews.length ? avgInterview * 5 : 10)));
    return {
        candidateId: String(cand._id),
        candidateName: cand.fullName,
        jobTitle: cand.jobTitle,
        fitScore: score,
        matchedSignals: matched.slice(0, 6),
        recommendation: score >= 80 ? 'STRONG_FIT' : score >= 65 ? 'GOOD_FIT' : 'NEEDS_SCREENING',
        suggestedQuestions: [
            `Walk through a production system challenge relevant to ${cand.jobTitle}.`,
            'How do you balance delivery speed with automated test coverage?',
        ],
    };
};
exports.screenCandidate = screenCandidate;
const getInsights = async ({ services, args }) => {
    if (!roles_1.FULL_ADMIN_ROLES.includes(args.user.loginRole) && !roles_1.ADMIN_PORTAL_ROLES.includes(args.user.loginRole)) {
        return { insights: [] };
    }
    const [[, emps], [, lateAtt], [, pendingExp], [, docs]] = await Promise.all([
        services.db.findMany(constants_3.MODEL, { status: 'ACTIVE' }, { limit: 1000 }),
        services.db.findMany(constants_1.ATTENDANCE_MODEL, { status: 'LATE' }, { limit: 500 }),
        services.db.count(constants_4.EXPENSE_CLAIM_MODEL, { status: 'MANAGER_APPROVED' }),
        services.db.findMany(constants_2.MODEL, { isPublished: true, requiresAcknowledgement: true }, { limit: 50 }),
    ]);
    const insights = [];
    const missingBank = emps.filter((e) => !e.bank?.accountNumber).length;
    if (missingBank > 0) {
        insights.push({
            severity: 'WARN',
            title: 'Payroll Payout Readiness Risk',
            detail: `${missingBank} active employee(s) are missing bank account numbers before next payroll run.`,
        });
    }
    if (pendingExp > 0) {
        insights.push({
            severity: 'INFO',
            title: 'Finance Expense Bottleneck',
            detail: `${pendingExp} manager-approved expense claim(s) are awaiting Finance disbursement.`,
        });
    }
    if (lateAtt.length >= 3) {
        insights.push({
            severity: 'WARN',
            title: 'Attendance Punctuality Pattern',
            detail: `${lateAtt.length} late check-in events recorded recently — review shift grace policy.`,
        });
    }
    for (const d of docs) {
        const pendingAck = Math.max(0, emps.length - (d.acknowledgements || []).length);
        if (pendingAck > 0) {
            insights.push({
                severity: 'INFO',
                title: `Pending Policy Sign-off: ${d.title}`,
                detail: `${pendingAck} active employee(s) have not acknowledged v${d.version} yet.`,
            });
        }
    }
    return { insights };
};
exports.getInsights = getInsights;
//# sourceMappingURL=crud.js.map