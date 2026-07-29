// @starsift/contract — the single source of truth for the API contract shared
// between the web/backend app and the mobile app.

export const ZODIAC_SIGNS = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const;

export type ZodiacSign = (typeof ZODIAC_SIGNS)[number];

/** How a result was produced: Claude, vector clustering, or the keyword fallback. */
export type Method = 'llm' | 'vector' | 'heuristic';

/** A single horoscope as published by one source for one sign on one date. */
export interface HoroscopeEntry {
  id: string;
  source: string;
  sourceUrl?: string;
  sign: ZodiacSign;
  /** ISO date, yyyy-mm-dd. */
  date: string;
  text: string;
}

/** A cluster of entries that resemble each other, with a presentable name. */
export interface Category {
  id: string;
  headline: string;
  tagline: string;
  theme: string;
  memberIds: string[];
  signCount: number;
  sourceCount: number;
}

/** The full payload returned by the analysis pipeline. */
export interface AnalysisResult {
  date: string;
  entryCount: number;
  sourceCount: number;
  method: Method;
  categories: Category[];
  entries: HoroscopeEntry[];
}

/** A synthesized reading generated from one chosen category. */
export interface Reading {
  title: string;
  body: string;
  signsRepresented: ZodiacSign[];
  sourcesRepresented: string[];
  method: Method;
}

export function isZodiacSign(value: string): value is ZodiacSign {
  return (ZODIAC_SIGNS as readonly string[]).includes(value);
}

/** Display symbol for each sign. */
export const ZODIAC_SYMBOL: Record<ZodiacSign, string> = {
  aries: '♈',
  taurus: '♉',
  gemini: '♊',
  cancer: '♋',
  leo: '♌',
  virgo: '♍',
  libra: '♎',
  scorpio: '♏',
  sagittarius: '♐',
  capricorn: '♑',
  aquarius: '♒',
  pisces: '♓',
};

/** Human-readable date range for each sign. */
export const ZODIAC_DATE_RANGE: Record<ZodiacSign, string> = {
  aries: 'Mar 21 – Apr 19',
  taurus: 'Apr 20 – May 20',
  gemini: 'May 21 – Jun 20',
  cancer: 'Jun 21 – Jul 22',
  leo: 'Jul 23 – Aug 22',
  virgo: 'Aug 23 – Sep 22',
  libra: 'Sep 23 – Oct 22',
  scorpio: 'Oct 23 – Nov 21',
  sagittarius: 'Nov 22 – Dec 21',
  capricorn: 'Dec 22 – Jan 19',
  aquarius: 'Jan 20 – Feb 18',
  pisces: 'Feb 19 – Mar 20',
};

/** Title-cased sign name, e.g. "pisces" -> "Pisces". */
export function signLabel(sign: ZodiacSign): string {
  return sign.charAt(0).toUpperCase() + sign.slice(1);
}

// Tropical-zodiac cutoffs: each entry is the first day the sign begins.
const ZODIAC_CUTOFFS: ReadonlyArray<{ month: number; day: number; sign: ZodiacSign }> = [
  { month: 1, day: 20, sign: 'aquarius' },
  { month: 2, day: 19, sign: 'pisces' },
  { month: 3, day: 21, sign: 'aries' },
  { month: 4, day: 20, sign: 'taurus' },
  { month: 5, day: 21, sign: 'gemini' },
  { month: 6, day: 21, sign: 'cancer' },
  { month: 7, day: 23, sign: 'leo' },
  { month: 8, day: 23, sign: 'virgo' },
  { month: 9, day: 23, sign: 'libra' },
  { month: 10, day: 23, sign: 'scorpio' },
  { month: 11, day: 22, sign: 'sagittarius' },
  { month: 12, day: 22, sign: 'capricorn' },
];

/**
 * Western (tropical) sun sign for a birthday. `month` is 1-12. Year is ignored;
 * only month and day determine the sign. Dates before Jan 20 are Capricorn.
 */
export function zodiacForDate(month: number, day: number): ZodiacSign {
  // Walk cutoffs in reverse; the first one we're on/after is our sign.
  for (let i = ZODIAC_CUTOFFS.length - 1; i >= 0; i--) {
    const c = ZODIAC_CUTOFFS[i];
    if (month > c.month || (month === c.month && day >= c.day)) {
      return c.sign;
    }
  }
  // Jan 1 – Jan 19 wraps to the previous year's Capricorn.
  return 'capricorn';
}

/** Convenience: sun sign from an ISO date string (yyyy-mm-dd). */
export function zodiacForIso(iso: string): ZodiacSign {
  const [, m, d] = iso.split('-').map(Number);
  return zodiacForDate(m, d);
}
