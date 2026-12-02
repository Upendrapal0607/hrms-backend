import { askAssistant, getConfig, getInsights, screenCandidate, updateConfig } from './crud';

export const useAiService = () => ({
    aiSrv: {
        getConfig,
        updateConfig,
        askAssistant,
        screenCandidate,
        getInsights,
    },
});
