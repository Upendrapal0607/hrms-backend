import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { getConfig as getEnvConfig } from '../../core/config';
import { AiProviderType } from './types';

function deriveSecretKey(): Buffer {
    const secret = getEnvConfig().JWT_ACCESS_SECRET || 'workdoo-default-ai-key';
    return createHash('sha256').update(secret).digest();
}

export function encryptApiKey(plain: string): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', deriveSecretKey(), iv);
    const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${enc.toString('hex')}`;
}

export function decryptApiKey(cipherText: string): string {
    const parts = cipherText.split(':');
    if (parts.length !== 3) {
        return '';
    }
    const [ivHex, tagHex, dataHex] = parts;
    const decipher = createDecipheriv('aes-256-gcm', deriveSecretKey(), Buffer.from(ivHex, 'hex'));
    decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
    return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

export async function callExternalLlm(params: {
    provider: AiProviderType;
    modelName: string;
    baseUrl: string | null;
    apiKey: string;
    systemPrompt: string;
    userPrompt: string;
}): Promise<string | null> {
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
            const json = (await resp.json()) as { choices?: Array<{ message?: { content?: string } }> };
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
            const json = (await resp.json()) as { content?: Array<{ text?: string }> };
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
            const json = (await resp.json()) as {
                candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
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
            const json = (await resp.json()) as { message?: { content?: string } };
            return json.message?.content || null;
        }
    } catch {
        return null;
    }
    return null;
}
