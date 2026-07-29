import type { Category, HoroscopeEntry, Method } from '../types';
import { BUCKETS, UNSORTED, bestBucket } from './lexicon';
import type { Categorizer } from './index';

// Keyword-lexicon categorizer: assigns each entry to its best-matching theme.
// Fully offline. Claude (LlmCategorizer) and the vector strategy produce better
// clusters; this is the simplest, most predictable fallback.
export class HeuristicCategorizer implements Categorizer {
  readonly method: Method = 'heuristic';

  async categorize(entries: HoroscopeEntry[]): Promise<Category[]> {
    const grouped = new Map<string, string[]>();
    for (const entry of entries) {
      const bucket = bestBucket(entry.text);
      const ids = grouped.get(bucket.theme) ?? [];
      ids.push(entry.id);
      grouped.set(bucket.theme, ids);
    }

    const byId = new Map(entries.map((e) => [e.id, e]));

    const categories: Category[] = [...BUCKETS, UNSORTED]
      .filter((bucket) => (grouped.get(bucket.theme)?.length ?? 0) > 0)
      .map((bucket) => {
        const memberIds = grouped.get(bucket.theme)!;
        const members = memberIds.map((id) => byId.get(id)!);
        return {
          id: bucket.theme.toLowerCase().replace(/\s+/g, '-'),
          headline: bucket.headline,
          tagline: bucket.tagline,
          theme: bucket.theme,
          memberIds,
          signCount: new Set(members.map((m) => m.sign)).size,
          sourceCount: new Set(members.map((m) => m.source)).size,
        };
      });

    return categories.sort((a, b) => b.memberIds.length - a.memberIds.length);
  }
}
