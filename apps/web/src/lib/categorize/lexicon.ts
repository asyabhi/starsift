// Shared, curated theme vocabulary. Both the keyword categorizer and the
// vector categorizer use these to give discovered clusters human names instead
// of raw term lists. Keep names here so they stay consistent across strategies.

export interface Bucket {
  theme: string;
  headline: string;
  tagline: string;
  keywords: string[];
}

export const BUCKETS: Bucket[] = [
  {
    theme: 'New beginnings',
    headline: 'A Door Swings Open',
    tagline: 'Start the thing you have been circling.',
    keywords: ['begin', 'door', 'fresh', 'start', 'chapter', 'threshold', 'new', 'open', 'blank page'],
  },
  {
    theme: 'Money matters',
    headline: 'Mind the Ledger',
    tagline: 'Your resources ask for a steady, deliberate hand.',
    keywords: ['money', 'financ', 'budget', 'spend', 'invest', 'wallet', 'resource', 'count'],
  },
  {
    theme: 'Matters of the heart',
    headline: 'The Heart Speaks Up',
    tagline: 'Connection deepens wherever you let it.',
    keywords: ['love', 'heart', 'connection', 'partner', 'affection', 'relationship', 'tender', 'closeness'],
  },
  {
    theme: 'Rest and recovery',
    headline: 'Permission to Pause',
    tagline: 'Slowing down is the task, not the reward.',
    keywords: ['rest', 'slow', 'pause', 'recharge', 'quiet', 'sleep', 'still', 'energy'],
  },
  {
    theme: 'Courage',
    headline: 'Take the Leap',
    tagline: 'A bold move sits within reach if you act.',
    keywords: ['bold', 'courage', 'brave', 'leap', 'risk', 'dare', 'fortune', 'move'],
  },
  {
    theme: 'Caution',
    headline: 'Look Before You Leap',
    tagline: 'Patience guards you against a costly misstep.',
    keywords: ['patience', 'careful', 'caution', 'wait', 'guard', 'foresight', 'fine print', 'firm'],
  },
  {
    theme: 'Communication',
    headline: 'Say the Thing',
    tagline: 'The right words, chosen with care, land today.',
    keywords: ['word', 'conversation', 'listen', 'message', 'speak', 'express', 'reply', 'plainly'],
  },
];

export const UNSORTED: Bucket = {
  theme: 'Mixed signals',
  headline: 'A Day Without a Script',
  tagline: 'No single thread today, just keep your eyes open.',
  keywords: [],
};

/** Return the bucket whose keywords best match the text, or UNSORTED if none. */
export function bestBucket(text: string): Bucket {
  const haystack = text.toLowerCase();
  let best = UNSORTED;
  let bestScore = 0;

  for (const bucket of BUCKETS) {
    let score = 0;
    for (const keyword of bucket.keywords) {
      if (haystack.includes(keyword)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = bucket;
    }
  }
  return best;
}
