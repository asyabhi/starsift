import { type Embedder, normalize } from './types';

// Common filler plus words every horoscope shares ("today", "day", "you"), so
// clustering is driven by content words rather than boilerplate.
const STOPWORDS = new Set([
  'the', 'and', 'you', 'your', 'for', 'are', 'but', 'not', 'with', 'has', 'have',
  'will', 'that', 'this', 'than', 'then', 'today', 'day', 'one', 'out', 'its',
  'his', 'her', 'them', 'they', 'into', 'more', 'less', 'too', 'every', 'what',
  'when', 'where', 'who', 'how', 'why', 'all', 'any', 'can', 'let', 'get', 'got',
  'now', 'yet', 'been', 'being', 'was', 'were', 'does', 'did', 'keep', 'keeps',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

/**
 * Classic TF-IDF vectorizer over the supplied corpus. The vocabulary is built
 * from the batch itself, so vectors are only comparable within one embed() call
 * (which is exactly how the categorizer uses it).
 */
export class TfidfEmbedder implements Embedder {
  readonly name = 'tfidf';

  async embed(texts: string[]): Promise<number[][]> {
    const docs = texts.map(tokenize);
    const n = docs.length;

    // Document frequency per term.
    const df = new Map<string, number>();
    for (const doc of docs) {
      for (const term of new Set(doc)) {
        df.set(term, (df.get(term) ?? 0) + 1);
      }
    }

    // Stable vocabulary index. Drop terms that appear in only one doc: they add
    // dimensions that can never create similarity between two texts.
    const vocab: string[] = [];
    const index = new Map<string, number>();
    for (const [term, freq] of df) {
      if (freq < 2) continue;
      index.set(term, vocab.length);
      vocab.push(term);
    }

    const idf = vocab.map((term) => Math.log(1 + n / (df.get(term) ?? 1)));

    return docs.map((doc) => {
      const vec = new Array<number>(vocab.length).fill(0);
      const counts = new Map<string, number>();
      for (const term of doc) counts.set(term, (counts.get(term) ?? 0) + 1);
      for (const [term, count] of counts) {
        const i = index.get(term);
        if (i === undefined) continue;
        vec[i] = count * idf[i];
      }
      return normalize(vec);
    });
  }
}
