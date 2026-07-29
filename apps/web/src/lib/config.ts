// Central place for runtime configuration. Everything is driven by env vars so
// the app behaves predictably whether or not an API key is present.

export type CategorizerStrategy = 'auto' | 'llm' | 'vector' | 'heuristic';
export type EmbedderKind = 'tfidf' | 'transformers';

function asStrategy(value: string | undefined): CategorizerStrategy {
  switch (value) {
    case 'llm':
    case 'vector':
    case 'heuristic':
      return value;
    default:
      return 'auto';
  }
}

function asEmbedder(value: string | undefined): EmbedderKind {
  return value === 'transformers' ? 'transformers' : 'tfidf';
}

export const config = {
  anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() ?? '',
  model: process.env.ANTHROPIC_MODEL?.trim() || 'claude-sonnet-4-6',
  /** Which clustering strategy to use. */
  categorizer: asStrategy(process.env.CATEGORIZER?.trim()),
  /** Which embedder the vector strategy uses. */
  embedder: asEmbedder(process.env.EMBEDDER?.trim()),
  /** Which source adapters to pull from (comma-separated): e.g. "sample,api". */
  sources: (process.env.SOURCES?.trim() || 'sample')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  /** How many clusters we aim for. The categorizer may return fewer. */
  targetCategoryCount: 5,
  /** Vector strategy: stop merging clusters below this average cosine similarity. */
  clusterMergeFloor: 0.1,
  /** Token budget for the model's JSON responses. */
  maxTokens: 1500,
} as const;

/** True when a key is configured and we should prefer Claude over the fallback. */
export function hasLlm(): boolean {
  return config.anthropicApiKey.length > 0;
}
