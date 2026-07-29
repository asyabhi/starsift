import type { AnalysisResult, Category, HoroscopeEntry, Reading, ZodiacSign } from './types';
import { signLabel } from './types';
import { cacheGet, cacheSet } from './cache';

// Point the app at your running StarSift backend (the Next.js app).
//
//   EXPO_PUBLIC_API_BASE_URL=https://your-deploy.example.com  (production)
//
// For local development, "localhost" means the phone itself, not your computer.
// Use your machine's LAN IP, e.g. EXPO_PUBLIC_API_BASE_URL=http://192.168.1.20:3000
// (Android emulator can also use http://10.0.2.2:3000.)
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? 'http://localhost:3000';

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? `Request failed (${res.status}).`);
  }
  return data as T;
}

/**
 * Gather and cluster horoscopes for a date. Read-through cached by date (and
 * backend URL), so reopening a day you have already fetched is instant and
 * works offline. Pass { refresh: true } to bypass the cache.
 */
export async function fetchHoroscopes(
  date: string,
  opts: { refresh?: boolean } = {},
): Promise<AnalysisResult> {
  const key = `ss:horoscopes:${API_BASE_URL}:${date}`;
  if (!opts.refresh) {
    const cached = await cacheGet<AnalysisResult>(key);
    if (cached) return cached;
  }
  const result = await post<AnalysisResult>('/api/horoscopes', { date });
  await cacheSet(key, result);
  return result;
}

/**
 * Synthesize a reading from a chosen category. Cached per date + category so
 * flipping back to a theme you already opened is instant and consistent.
 */
export async function fetchReading(
  date: string,
  category: Category,
  entries: HoroscopeEntry[],
  opts: { refresh?: boolean } = {},
): Promise<Reading> {
  const key = `ss:reading:${API_BASE_URL}:${date}:${category.id}`;
  if (!opts.refresh) {
    const cached = await cacheGet<Reading>(key);
    if (cached) return cached;
  }
  const members = entries.filter((e) => category.memberIds.includes(e.id));
  const reading = await post<Reading>('/api/reading', {
    headline: category.headline,
    theme: category.theme,
    tagline: category.tagline,
    texts: members.map((m) => m.text),
    signs: members.map((m) => m.sign),
    sources: members.map((m) => m.source),
  });
  await cacheSet(key, reading);
  return reading;
}

/**
 * "Your sign" reading: blends every source's horoscope for one sign on a date
 * into a single original reading. Cached per date + sign.
 */
export async function fetchSignReading(
  date: string,
  sign: ZodiacSign,
  entries: HoroscopeEntry[],
  opts: { refresh?: boolean } = {},
): Promise<Reading> {
  const key = `ss:signreading:${API_BASE_URL}:${date}:${sign}`;
  if (!opts.refresh) {
    const cached = await cacheGet<Reading>(key);
    if (cached) return cached;
  }
  const members = entries.filter((e) => e.sign === sign);
  const label = signLabel(sign);
  const reading = await post<Reading>('/api/reading', {
    headline: label,
    theme: `${label} today`,
    tagline: `What ${label} is hearing today, blended from every source.`,
    subject: label,
    texts: members.map((m) => m.text),
    signs: members.map((m) => m.sign),
    sources: members.map((m) => m.source),
  });
  await cacheSet(key, reading);
  return reading;
}
