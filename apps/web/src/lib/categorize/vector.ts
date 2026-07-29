import type { Category, HoroscopeEntry, Method } from '../types';
import { config } from '../config';
import { getEmbedder } from './embed';
import { agglomerate } from './cluster';
import { bestBucket } from './lexicon';
import type { Categorizer } from './index';

/**
 * Discovers clusters from the data itself: embed every blurb, group by cosine
 * similarity, then borrow a human-readable name from the shared lexicon based on
 * each cluster's combined text. Works fully offline with the TF-IDF embedder;
 * swap in the neural embedder (EMBEDDER=transformers) for sharper clusters.
 */
export class VectorCategorizer implements Categorizer {
  readonly method: Method = 'vector';

  async categorize(entries: HoroscopeEntry[]): Promise<Category[]> {
    const embedder = getEmbedder();
    const vectors = await embedder.embed(entries.map((e) => e.text));

    const clusters = agglomerate(vectors, {
      targetCount: config.targetCategoryCount,
      mergeFloor: config.clusterMergeFloor,
    });

    const usedHeadlines = new Set<string>();

    const categories: Category[] = clusters.map((memberIndexes, i) => {
      const members = memberIndexes.map((idx) => entries[idx]);
      const combined = members.map((m) => m.text).join(' ');
      const bucket = bestBucket(combined);

      // Avoid two discovered clusters landing on the same lexicon name.
      let headline = bucket.headline;
      if (usedHeadlines.has(headline)) {
        headline = `${bucket.headline} (II)`;
      }
      usedHeadlines.add(headline);

      return {
        id: `vec-${i}`,
        headline,
        tagline: bucket.tagline,
        theme: bucket.theme,
        memberIds: members.map((m) => m.id),
        signCount: new Set(members.map((m) => m.sign)).size,
        sourceCount: new Set(members.map((m) => m.source)).size,
      };
    });

    return categories;
  }
}
