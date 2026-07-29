// An Embedder turns texts into numeric vectors that can be compared by cosine
// similarity. Swapping implementations (lexical TF-IDF vs neural model) is the
// only thing that changes when you upgrade clustering quality.

export interface Embedder {
  readonly name: string;
  /**
   * Embed a batch of texts. Returned vectors should be L2-normalized so cosine
   * similarity reduces to a dot product. All vectors share one dimensionality.
   */
  embed(texts: string[]): Promise<number[][]>;
}

/** L2-normalize a vector in place and return it. */
export function normalize(vec: number[]): number[] {
  let sum = 0;
  for (const v of vec) sum += v * v;
  const mag = Math.sqrt(sum) || 1;
  for (let i = 0; i < vec.length; i++) vec[i] /= mag;
  return vec;
}
