'use client';

import type { Reading } from '@/lib/types';

interface Props {
  reading: Reading;
  onPickAnother: () => void;
  onStartOver: () => void;
}

export function ReadingCard({ reading, onPickAnother, onStartOver }: Props) {
  const signList = reading.signsRepresented.join(', ');
  const sourceCount = reading.sourcesRepresented.length;

  return (
    <section className="reading" aria-live="polite">
      <p className="kicker">Your reading for the day</p>
      <h2>{reading.title}</h2>
      <p className="body">{reading.body}</p>

      <div className="curtain">
        <h3>Behind the curtain</h3>
        <p>
          This single theme was stitched together from{' '}
          {reading.signsRepresented.length}{' '}
          {reading.signsRepresented.length === 1 ? 'sign' : 'different signs'} across {sourceCount}{' '}
          {sourceCount === 1 ? 'source' : 'sources'}. The stars did not pick it for you &mdash; you
          did. That is rather the point.
        </p>
        {reading.signsRepresented.length > 0 && (
          <div className="chips">
            {reading.signsRepresented.map((sign) => (
              <span className="chip" key={sign}>
                {sign}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="actions">
        <button className="btn" onClick={onPickAnother}>
          Pick another theme
        </button>
        <button className="btn btn-ghost" onClick={onStartOver}>
          Read a new day
        </button>
      </div>
    </section>
  );
}
