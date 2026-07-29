import type { Reading, ZodiacSign } from '../types';
import { hasLlm } from '../config';
import { complete, extractJson } from '../anthropic';

export interface ReadingInput {
  headline: string;
  theme: string;
  tagline: string;
  /** The source blurbs in this cluster (used as raw material, never quoted). */
  texts: string[];
  signs: ZodiacSign[];
  sources: string[];
  /**
   * Optional subject for "your sign" mode, e.g. "Pisces". When set, the reading
   * is framed as that sign's blend across sources rather than a discovered theme.
   */
  subject?: string;
}

const SYSTEM = [
  'You write short, warm, original daily readings for a horoscope app.',
  'You synthesize the shared message of several fragments into fresh prose.',
  'You never quote or closely paraphrase the source fragments.',
  'You respond with JSON only.',
].join(' ');

/** Produce a reading for the chosen cluster, preferring Claude, falling back. */
export async function synthesizeReading(input: ReadingInput): Promise<Reading> {
  const signsRepresented = unique(input.signs);
  const sourcesRepresented = unique(input.sources);

  if (hasLlm()) {
    try {
      const reading = await llmReading(input);
      return { ...reading, signsRepresented, sourcesRepresented, method: 'llm' };
    } catch {
      // fall through to the template version
    }
  }

  return {
    ...templateReading(input),
    signsRepresented,
    sourcesRepresented,
    method: 'heuristic',
  };
}

async function llmReading(input: ReadingInput): Promise<{ title: string; body: string }> {
  const material = input.texts.map((t, i) => `${i + 1}. ${t}`).join('\n');
  const framing = input.subject
    ? `Below are today's horoscopes for ${input.subject} from several different sources. They do not fully agree.`
    : `Several horoscopes converged on the theme "${input.theme}".`;

  const prompt = [
    framing,
    'Using their shared message as raw material (do not quote them), write one daily reading.',
    'Voice: warm, direct, second person. Length: roughly 90-120 words. One short paragraph.',
    '',
    'Return JSON: { "title": string (at most 6 words), "body": string }.',
    '',
    'Fragments:',
    material,
  ].join('\n');

  const raw = await complete(prompt, { system: SYSTEM, maxTokens: 600 });
  const parsed = extractJson<{ title?: string; body?: string }>(raw);
  return {
    title: parsed.title?.trim() || input.headline,
    body: parsed.body?.trim() || input.tagline,
  };
}

function templateReading(input: ReadingInput): { title: string; body: string } {
  // Theme-agnostic so it reads well for both discovered themes and a single sign.
  const body = [
    input.tagline,
    'The readings gathered here keep circling the same idea, even when the words differ.',
    'You do not need every voice to agree to feel the pull of it. Move with it, lightly, and let the day prove itself.',
  ].join(' ');

  return { title: input.headline, body };
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}
