// A deliberately thin wrapper around the Anthropic SDK.
// The SDK is an optional dependency: we import it lazily so the app still
// builds and runs (in heuristic mode) when it isn't installed.

import { config } from './config';

interface MessageOptions {
  system?: string;
  /** Override the default token budget for this call. */
  maxTokens?: number;
}

/** Send a single user prompt to Claude and return the concatenated text. */
export async function complete(prompt: string, options: MessageOptions = {}): Promise<string> {
  // Lazy import keeps the SDK off the critical path when it isn't needed.
  const mod = await import('@anthropic-ai/sdk').catch(() => {
    throw new Error('@anthropic-ai/sdk is not installed. Run `npm install` or unset ANTHROPIC_API_KEY.');
  });

  const Anthropic = mod.default;
  const client = new Anthropic({ apiKey: config.anthropicApiKey });

  const response = await client.messages.create({
    model: config.model,
    max_tokens: options.maxTokens ?? config.maxTokens,
    system: options.system,
    messages: [{ role: 'user', content: prompt }],
  });

  return response.content
    .map((block) => (block.type === 'text' ? block.text : ''))
    .join('')
    .trim();
}

/**
 * Parse JSON out of a model response, tolerating code fences and stray prose.
 * Throws if nothing parseable is found.
 */
export function extractJson<T>(raw: string): T {
  const withoutFences = raw.replace(/```(?:json)?/gi, '').trim();

  // Try the whole thing first, then fall back to the first balanced block.
  const candidates = [withoutFences, sliceFirstJson(withoutFences)];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      return JSON.parse(candidate) as T;
    } catch {
      // try next candidate
    }
  }
  throw new Error('Model did not return parseable JSON.');
}

/** Return the substring from the first { or [ to its matching close, or null. */
function sliceFirstJson(text: string): string | null {
  const start = text.search(/[[{]/);
  if (start === -1) return null;
  const open = text[start];
  const close = open === '{' ? '}' : ']';
  let depth = 0;
  for (let i = start; i < text.length; i++) {
    if (text[i] === open) depth++;
    else if (text[i] === close) {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}
