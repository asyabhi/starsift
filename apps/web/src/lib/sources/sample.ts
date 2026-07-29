import { ZODIAC_SIGNS, type HoroscopeEntry } from '../types';
import { pick, rngFromString } from '../random';
import type { SourceAdapter } from './types';

// Fictional sources so the default experience needs no network and raises no
// terms-of-service or copyright questions. Swap in real adapters when ready.
const SAMPLE_SOURCES = [
  'Daily Star Lines',
  'The Cosmic Ledger',
  'Mystic Mirror',
  'Orbit & Omen',
  'The Zodiac Post',
] as const;

// Each theme shares vocabulary so both the LLM and the keyword fallback can
// find structure. Sentences are assembled from these pools, seeded by date.
const THEMES: Record<string, { openers: string[]; closers: string[] }> = {
  beginnings: {
    openers: [
      'A door you assumed was locked swings open today',
      'Something fresh is ready to begin',
      'You stand on a threshold and the way forward is clear',
      'A new chapter quietly starts',
    ],
    closers: [
      'Step through it before you talk yourself out of it.',
      'The first move is yours to make.',
      'What starts now will matter more than it looks.',
      'Treat the blank page as an invitation, not a threat.',
    ],
  },
  money: {
    openers: [
      'Your finances ask for a steady hand',
      'A decision about money arrives sooner than expected',
      'The budget you have been avoiding wants attention',
      'Resources you forgot you had come back into view',
    ],
    closers: [
      'Spend on what lasts and let the rest go.',
      'Counting carefully now spares you later.',
      'Invest in the thing that pays you back in calm.',
      'Your wallet rewards patience over impulse.',
    ],
  },
  love: {
    openers: [
      'The heart leads where the head has been stalling',
      'A connection deepens if you let it',
      'Love shows up in small, ordinary gestures',
      'An honest word warms a relationship',
    ],
    closers: [
      'Say the affectionate thing out loud.',
      'Closeness is built in the quiet hours, not the grand ones.',
      'Let your partner surprise you.',
      'Tenderness costs nothing and changes everything.',
    ],
  },
  rest: {
    openers: [
      'The pace you have been keeping needs to slow',
      'Rest is not a reward today, it is the task',
      'A quiet pause restores more than effort would',
      'Your energy wants you to recharge',
    ],
    closers: [
      'Sleep on the decision rather than forcing it.',
      'Do less, and do it well.',
      'Stillness is where the answer is hiding.',
      'Guard your quiet like it is precious, because it is.',
    ],
  },
  courage: {
    openers: [
      'A bold move you have been circling is finally within reach',
      'Courage, not certainty, is what the day asks for',
      'Take the leap you keep rehearsing',
      'A small risk carries an outsized reward',
    ],
    closers: [
      'Dare to be the first to act.',
      'Brave the awkward moment and the rest gets easier.',
      'Fortune leans toward the one who moves.',
      'You are readier than the doubt would have you believe.',
    ],
  },
  caution: {
    openers: [
      'Slow down before you commit',
      'Patience guards you against a costly misstep',
      'A careful second look saves the day',
      'Wait for the full picture before deciding',
    ],
    closers: [
      'Read the fine print twice.',
      'Let the hasty option pass you by.',
      'Caution now is not fear, it is foresight.',
      'Hold your position until the ground is firm.',
    ],
  },
  communication: {
    openers: [
      'The right words land if you choose them with care',
      'A conversation you have postponed wants to happen',
      'Listening teaches you more than speaking today',
      'A message arrives that reframes everything',
    ],
    closers: [
      'Say what you mean plainly.',
      'Let the other person finish before you reply.',
      'Express the thing you keep editing out.',
      'Clear words clear the air.',
    ],
  },
};

const THEME_KEYS = Object.keys(THEMES);

/** The bundled, offline source. Deterministic for any given date. */
export class SampleSource implements SourceAdapter {
  readonly name = 'StarSift Sample Wire';

  async fetch(date: string): Promise<HoroscopeEntry[]> {
    const entries: HoroscopeEntry[] = [];

    for (const source of SAMPLE_SOURCES) {
      for (const sign of ZODIAC_SIGNS) {
        const rng = rngFromString(`${date}:${source}:${sign}`);
        const themeKey = pick(rng, THEME_KEYS);
        const theme = THEMES[themeKey];
        const text = `${pick(rng, theme.openers)}. ${pick(rng, theme.closers)}`;

        entries.push({
          id: `${source}:${sign}`.replace(/\s+/g, '-').toLowerCase(),
          source,
          sign,
          date,
          text,
        });
      }
    }

    return entries;
  }
}
