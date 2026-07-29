import type { HoroscopeEntry } from '../types';

/**
 * A source of horoscopes. Implement one of these per site you want to pull from.
 *
 * The contract is intentionally small: given a date, return every entry you can
 * find for that date. The pipeline merges results from all enabled adapters.
 *
 * Real-world adapters (fetching + parsing a site) belong here alongside the
 * bundled sample source. Two things to keep in mind when you add one:
 *   1. Respect each site's robots.txt, terms of service, and rate limits.
 *   2. Never store or re-publish source text verbatim downstream; the reading
 *      step synthesizes original copy precisely to avoid redistributing it.
 */
export interface SourceAdapter {
  /** Stable, human-readable source name shown in the UI. */
  readonly name: string;
  /** Fetch all entries this source publishes for the given ISO date. */
  fetch(date: string): Promise<HoroscopeEntry[]>;
}
