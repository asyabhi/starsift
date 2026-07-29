import type { Category, HoroscopeEntry, Method } from '../types';
import { config } from '../config';
import { complete, extractJson } from '../anthropic';
import type { Categorizer } from './index';

interface RawCategory {
  headline: string;
  tagline: string;
  theme: string;
  members: number[];
}

const SYSTEM = [
  'You are a careful text-clustering engine for a horoscope aggregator.',
  'You group short horoscope blurbs by what they actually say, not by zodiac sign.',
  'You always respond with JSON only: no prose, no code fences.',
].join(' ');

export class LlmCategorizer implements Categorizer {
  readonly method: Method = 'llm';

  async categorize(entries: HoroscopeEntry[]): Promise<Category[]> {
    const list = entries.map((e, i) => `${i}. ${e.text}`).join('\n');

    const prompt = [
      `Below are ${entries.length} horoscope blurbs, each numbered.`,
      `Cluster them into at most ${config.targetCategoryCount} groups by resemblance of meaning.`,
      'Every blurb must belong to exactly one group. Avoid groups of just one or two.',
      '',
      'Return a JSON array. Each element has:',
      '  "headline": a punchy name for the group, at most 6 words, title case',
      '  "tagline": one vivid sentence describing the day this group promises',
      '  "theme": a 1-3 word label',
      '  "members": an array of the blurb numbers in this group',
      '',
      'Blurbs:',
      list,
    ].join('\n');

    const raw = await complete(prompt, { system: SYSTEM });
    const parsed = extractJson<RawCategory[]>(raw);

    if (!Array.isArray(parsed)) {
      throw new Error('Model returned a non-array categorization.');
    }

    const byIndex = entries;
    const categories: Category[] = [];

    parsed.forEach((cat, catIndex) => {
      const memberIds: string[] = [];
      const signs = new Set<string>();
      const sources = new Set<string>();

      for (const idx of cat.members ?? []) {
        const entry = byIndex[idx];
        if (!entry) continue; // ignore hallucinated indices
        memberIds.push(entry.id);
        signs.add(entry.sign);
        sources.add(entry.source);
      }

      if (memberIds.length === 0) return; // drop empty groups

      categories.push({
        id: `cat-${catIndex}`,
        headline: cat.headline?.trim() || 'An Unnamed Pattern',
        tagline: cat.tagline?.trim() || '',
        theme: cat.theme?.trim() || 'Theme',
        memberIds,
        signCount: signs.size,
        sourceCount: sources.size,
      });
    });

    if (categories.length === 0) {
      throw new Error('Model produced no usable categories.');
    }

    return categories.sort((a, b) => b.memberIds.length - a.memberIds.length);
  }
}
