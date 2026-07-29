import type { Category, HoroscopeEntry, Method } from '../types';
import { config, hasLlm } from '../config';
import { HeuristicCategorizer } from './heuristic';
import { LlmCategorizer } from './llm';
import { VectorCategorizer } from './vector';

/** Turns a flat list of entries into named clusters. */
export interface Categorizer {
  readonly method: Method;
  categorize(entries: HoroscopeEntry[]): Promise<Category[]>;
}

/**
 * Choose a strategy from config.categorizer:
 *   'auto'      -> Claude if a key is set, otherwise the keyword fallback
 *   'llm'       -> always Claude (errors without a key)
 *   'vector'    -> embedding + clustering (offline with TF-IDF)
 *   'heuristic' -> keyword lexicon
 */
export function getCategorizer(): Categorizer {
  switch (config.categorizer) {
    case 'llm':
      return new LlmCategorizer();
    case 'vector':
      return new VectorCategorizer();
    case 'heuristic':
      return new HeuristicCategorizer();
    case 'auto':
    default:
      return hasLlm() ? new LlmCategorizer() : new HeuristicCategorizer();
  }
}

export { HeuristicCategorizer } from './heuristic';
export { LlmCategorizer } from './llm';
export { VectorCategorizer } from './vector';
