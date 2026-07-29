import type { AnalysisResult, HoroscopeEntry } from './types';
import { getSources } from './sources';
import { getCategorizer, HeuristicCategorizer } from './categorize';

/** Pull entries from every enabled source for a date and merge them. */
async function gatherEntries(date: string): Promise<HoroscopeEntry[]> {
  const sources = getSources();
  const batches = await Promise.all(
    sources.map((source) =>
      source.fetch(date).catch((err) => {
        // One flaky source should not sink the whole run.
        console.error(`Source "${source.name}" failed:`, err);
        return [] as HoroscopeEntry[];
      }),
    ),
  );
  return batches.flat();
}

/** Full run: gather -> categorize. Falls back to the offline categorizer on error. */
export async function analyze(date: string): Promise<AnalysisResult> {
  const entries = await gatherEntries(date);

  if (entries.length === 0) {
    throw new Error(`No horoscopes found for ${date}.`);
  }

  const categorizer = getCategorizer();
  let categories;
  let method = categorizer.method;

  try {
    categories = await categorizer.categorize(entries);
  } catch (err) {
    if (categorizer.method === 'llm') {
      console.error('LLM categorizer failed, falling back to heuristic:', err);
      const fallback = new HeuristicCategorizer();
      categories = await fallback.categorize(entries);
      method = fallback.method;
    } else {
      throw err;
    }
  }

  return {
    date,
    entryCount: entries.length,
    sourceCount: new Set(entries.map((e) => e.source)).size,
    method,
    categories,
    entries,
  };
}
