import { type Embedder, normalize } from './types';

// Neural embedder backed by a small sentence-transformer that runs locally via
// @huggingface/transformers (no API, no key). It is NOT a default dependency
// because the package and model are large. Enable it with:
//
//   npm install @huggingface/transformers
//   EMBEDDER=transformers
//
// The model (~25 MB) downloads to a local cache on first use, so the first run
// needs network access; subsequent runs are offline.

const MODEL = 'Xenova/all-MiniLM-L6-v2';

type Pipeline = (
  text: string,
  opts: { pooling: string; normalize: boolean },
) => Promise<{ data: Float32Array }>;

// Built with the Function constructor so the bundler can't statically resolve
// the optional package: the app builds and runs fine without it installed.
const optionalImport = new Function('specifier', 'return import(specifier)') as (
  specifier: string,
) => Promise<unknown>;

let pipePromise: Promise<Pipeline> | null = null;

async function getPipeline(): Promise<Pipeline> {
  if (!pipePromise) {
    pipePromise = (async () => {
      const mod = (await optionalImport('@huggingface/transformers').catch(() => {
        throw new Error(
          '@huggingface/transformers is not installed. Run `npm install @huggingface/transformers` or set EMBEDDER=tfidf.',
        );
      })) as { pipeline: (task: string, model: string) => Promise<Pipeline> };
      return mod.pipeline('feature-extraction', MODEL);
    })();
  }
  return pipePromise;
}

export class TransformersEmbedder implements Embedder {
  readonly name = 'transformers';

  async embed(texts: string[]): Promise<number[][]> {
    const pipe = await getPipeline();
    const out: number[][] = [];
    for (const text of texts) {
      const result = await pipe(text, { pooling: 'mean', normalize: true });
      out.push(normalize(Array.from(result.data)));
    }
    return out;
  }
}
