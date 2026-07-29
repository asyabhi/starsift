'use client';

import type { Category } from '@/lib/types';
import { makeRng, hashString } from '@/lib/random';

interface Point {
  x: number;
  y: number;
  r: number;
}

// Build a small constellation whose number of stars reflects cluster size.
// Seeded by the category id so the same cluster always looks the same.
function buildPoints(category: Category): Point[] {
  const rng = makeRng(hashString(category.id));
  const count = Math.max(3, Math.min(9, Math.round(category.memberIds.length / 6) + 3));
  const pad = 12;
  return Array.from({ length: count }, () => ({
    x: pad + rng() * (100 - pad * 2),
    y: pad + rng() * (60 - pad * 2),
    r: 1.4 + rng() * 1.6,
  }));
}

function linkPath(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

interface Props {
  category: Category;
  onSelect: (category: Category) => void;
}

export function CategoryConstellation({ category, onSelect }: Props) {
  const points = buildPoints(category);

  return (
    <button className="card" onClick={() => onSelect(category)}>
      <svg className="constellation" viewBox="0 0 100 60" aria-hidden>
        <path className="link" d={linkPath(points)} />
        {points.map((p, i) => (
          <circle key={i} className={i === 0 ? 'star lead' : 'star'} cx={p.x} cy={p.y} r={p.r} />
        ))}
      </svg>
      <h3 className="headline">{category.headline}</h3>
      <p className="tagline">{category.tagline}</p>
      <p className="counts">
        {category.signCount} {category.signCount === 1 ? 'sign' : 'signs'} &middot;{' '}
        {category.sourceCount} {category.sourceCount === 1 ? 'source' : 'sources'} &middot;{' '}
        {category.memberIds.length} readings
      </p>
    </button>
  );
}
