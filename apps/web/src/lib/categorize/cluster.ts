// Average-linkage agglomerative clustering on L2-normalized vectors.
// Because vectors are normalized, cosine similarity is just the dot product.
//
// Strategy: start with every item in its own cluster, then repeatedly merge the
// two most similar clusters. Stop once we are at or below the target count AND
// the best remaining pair is no longer similar enough to justify merging.

export interface ClusterOptions {
  /** Aim for at most this many clusters. */
  targetCount: number;
  /** Below this average similarity, stop merging even if above target count. */
  mergeFloor: number;
}

function dot(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}

export function agglomerate(vectors: number[][], options: ClusterOptions): number[][] {
  const clusters: number[][] = vectors.map((_, i) => [i]);
  if (clusters.length <= 1) return clusters;

  // Average-linkage similarity between two clusters of indices.
  const linkage = (a: number[], b: number[]): number => {
    let sum = 0;
    for (const i of a) for (const j of b) sum += dot(vectors[i], vectors[j]);
    return sum / (a.length * b.length);
  };

  while (clusters.length > 1) {
    let bestI = 0;
    let bestJ = 1;
    let bestSim = -Infinity;

    for (let i = 0; i < clusters.length; i++) {
      for (let j = i + 1; j < clusters.length; j++) {
        const sim = linkage(clusters[i], clusters[j]);
        if (sim > bestSim) {
          bestSim = sim;
          bestI = i;
          bestJ = j;
        }
      }
    }

    const enough = clusters.length <= options.targetCount;
    if (enough && bestSim < options.mergeFloor) break;

    // Merge bestJ into bestI, drop bestJ.
    clusters[bestI] = clusters[bestI].concat(clusters[bestJ]);
    clusters.splice(bestJ, 1);
  }

  return clusters.sort((a, b) => b.length - a.length);
}
