"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useAiService = void 0;
const crud_1 = require("./crud");
const useAiService = () => ({
    aiSrv: {
        getConfig: crud_1.getConfig,
        updateConfig: crud_1.updateConfig,
        askAssistant: crud_1.askAssistant,
        screenCandidate: crud_1.screenCandidate,
        getInsights: crud_1.getInsights,
    },
});
exports.useAiService = useAiService;
//# sourceMappingURL=index.js.map