import { config } from '../../config';
import type { Embedder } from './types';
import { TfidfEmbedder } from './tfidf';
import { TransformersEmbedder } from './transformers';

/** Pick an embedder from config.embedder (defaults to the offline TF-IDF one). */
export function getEmbedder(): Embedder {
  switch (config.embedder) {
    case 'transformers':
      return new TransformersEmbedder();
    case 'tfidf':
    default:
      return new TfidfEmbedder();
  }
}

export type { Embedder } from './types';
