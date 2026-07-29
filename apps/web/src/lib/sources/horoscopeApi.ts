import { ZODIAC_SIGNS, signLabel, type HoroscopeEntry } from '../types';
import type { SourceAdapter } from './types';
import { fetchJsonWithCache } from './cache';
import { dayParamFor, mapDailyResponse, SOURCE_URL, type DailyResponse } from './horoscopeApiParse';

// A real adapter against the open "horoscope-app-api" (aztro-style) JSON API.
//
// IMPORTANT: This was written against the documented response shape but the live
// endpoint could not be reached from the build sandbox, so its runtime behavior
// is unverified here — confirm the shape and field names against the live API
// before relying on it. The pure parsing/cache logic IS unit-tested
// (see tests/sources.test.ts).
//
// Caveat: this API only serves the relative days TODAY/YESTERDAY/TOMORROW and is
// a single source, so it won't give the rich cross-source spread the sample wire
// does. Combine it with more adapters (SOURCES=sample,api) for better clusters.

function serverTodayIso(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}

export class HoroscopeApiSource implements SourceAdapter {
  readonly name = 'Horoscope API';

  constructor(
    private readonly ttlMs = 1000 * 60 * 30, // 30 min
  ) {}

  async fetch(date: string): Promise<HoroscopeEntry[]> {
    const day = dayParamFor(date, serverTodayIso());
    if (!day) return []; // outside the API's supported 3-day window

    const results = await Promise.all(
      ZODIAC_SIGNS.map(async (sign) => {
        const url = `${SOURCE_URL}?sign=${signLabel(sign)}&day=${day}`;
        try {
          const json = await fetchJsonWithCache<DailyResponse>(url, this.ttlMs);
          return mapDailyResponse(sign, date, json);
        } catch {
          return null;
        }
      }),
    );

    return results.filter((entry): entry is HoroscopeEntry => entry !== null);
  }
}
