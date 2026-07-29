import { makeRng } from '@/lib/random';

// Deterministic positions (fixed seed) so server and client render identically
// and React doesn't complain about a hydration mismatch.
function buildStars(count: number) {
  const rng = makeRng(0x5ee7);
  return Array.from({ length: count }, (_, i) => ({
    cx: rng() * 100,
    cy: rng() * 100,
    r: 0.4 + rng() * 1.1,
    dur: 3 + rng() * 5,
    delay: rng() * 5,
    key: i,
  }));
}

export function Stars({ count = 60 }: { count?: number }) {
  const stars = buildStars(count);
  return (
    <svg className="sky" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {stars.map((s) => (
        <circle
          key={s.key}
          className="twinkle"
          cx={s.cx}
          cy={s.cy}
          r={s.r}
          style={{ ['--dur' as string]: `${s.dur}s`, ['--delay' as string]: `${s.delay}s` }}
        />
      ))}
    </svg>
  );
}
