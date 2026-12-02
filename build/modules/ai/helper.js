"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encryptApiKey = encryptApiKey;
exports.decryptApiKey = decryptApiKey;
exports.callExternalLlm = callExternalLlm;
const crypto_1 = require("crypto");
const config_1 = require("../../core/config");
function deriveSecretKey() {
    const secret = (0, config_1.getConfig)().JWT_ACCESS_SECRET || 'workdoo-default-ai-key';
    return (0, crypto_1.createHash)('sha256').update(secret).digest();
}
function encryptApiKey(plain) {
    const iv = (0, crypto_1.randomBytes)(12);
    const cipher = (0, crypto_1.createCipheriv)('aes-256-gcm', deriveSecretKey(), iv);
    const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}
function decryptApiKey(cipherText) {
    const parts = cipherText.split(':');
    if (parts.length !== 3) {
        return '';
    }
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = (0, crypto_1.createDecipheriv)('aes-256-gcm', deriveSecretKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}
async function callExternalLlm(params) {
    if (params.provider === 'BUILTIN_RULE_ENGINE') {
        return null;
    }
    try {
        if (params.provider === 'OPENAI') {
            const url = `${(params.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '')}/chat/completions`;
            const resp = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${params.apiKey}`,
                },
                body: JSON.stringify({
                    model: params.modelName || 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: params.systemPrompt },
                        { role: 'user', content: params.userPrompt },
                    ],
                    temperature: 0.2,
                }),
            });
            if (!resp.ok) {
                return null;
            }
            const json = (await resp.json());
            return json.choices?.[0]?.message?.content || null;
        }
        if (params.provider === 'ANTHROPIC') {
            const resp = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': params.apiKey,
                    'anthropic-version': '2023-06-01',
                },
                body: JSON.stringify({
                    model: params.modelName || 'claude-3-5-sonnet-latest',
                    max_tokens: 1024,
                    system: params.systemPrompt,
                    messages: [{ role: 'user', content: params.userPrompt }],
                }),
            });
            if (!resp.ok) {
                return null;
            }
            const json = (await resp.json());
            return json.content?.[0]?.text || null;
        }
        if (params.provider === 'GEMINI') {
            const model = params.modelName || 'gemini-2.0-flash';
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(params.apiKey)}`;
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `${params.systemPrompt}\n\nUser Question: ${params.userPrompt}` }] }],
                }),
            });
            if (!resp.ok) {
                return null;
            }
            const json = (await resp.json());
            return json.candidates?.[0]?.content?.parts?.[0]?.text || null;
        }
        if (params.provider === 'OLLAMA') {
            const url = `${(params.baseUrl || 'http://localhost:11434').replace(/\/$/, '')}/api/chat`;
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: params.modelName || 'llama3.1',
                    stream: false,
                    messages: [
                        { role: 'system', content: params.systemPrompt },
                        { role: 'user', content: params.userPrompt },
                    ],
                }),
            });
            if (!resp.ok) {
                return null;
            }
            const json = (await resp.json());
            return json.message?.content || null;
        }
    }
    catch {
        return null;
    }
    return null;
}
//# sourceMappingURL=helper.js.map