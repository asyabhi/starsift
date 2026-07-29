import type { HoroscopeEntry, ZodiacSign } from '../types';

// Pure helpers for the Horoscope API adapter, kept separate from the network
// code so they can be unit-tested without any I/O.

/** Shape of the daily endpoint response (aztro-style horoscope API). */
export interface DailyResponse {
  data?: { date?: string; horoscope_data?: string };
  status?: number;
  success?: boolean;
}

const SOURCE_NAME = 'Horoscope API';
const SOURCE_URL = 'https://horoscope-app-api.vercel.app/api/v1/get-horoscope/daily';

/**
 * The daily endpoint only understands the relative days TODAY/YESTERDAY/
 * TOMORROW. Map a requested ISO date to one of those relative to `todayIso`,
 * or return null if it's outside that 3-day window (caller should then skip).
 */
export function dayParamFor(targetIso: string, todayIso: string): 'TODAY' | 'YESTERDAY' | 'TOMORROW' | null {
  const target = Date.parse(`${targetIso}T00:00:00Z`);
  const today = Date.parse(`${todayIso}T00:00:00Z`);
  if (Number.isNaN(target) || Number.isNaN(today)) return null;
  const diffDays = Math.round((target - today) / 86_400_000);
  if (diffDays === 0) return 'TODAY';
  if (diffDays === -1) return 'YESTERDAY';
  if (diffDays === 1) return 'TOMORROW';
  return null;
}

/** Map one API response into a HoroscopeEntry, or null if it lacks usable text. */
export function mapDailyResponse(
  sign: ZodiacSign,
  dateIso: string,
  raw: DailyResponse,
): HoroscopeEntry | null {
  const text = raw?.data?.horoscope_data?.trim();
  if (!text || !raw?.success) return null;
  return {
    id: `horoscope-api:${sign}`,
    source: SOURCE_NAME,
    sourceUrl: SOURCE_URL,
    sign,
    date: dateIso,
    text,
  };
}

export { SOURCE_NAME, SOURCE_URL };
