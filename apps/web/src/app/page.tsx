'use client';

import { useState } from 'react';
import type { AnalysisResult, Category, Reading } from '@/lib/types';
import { Stars } from '@/components/Stars';
import { CategoryConstellation } from '@/components/CategoryConstellation';
import { ReadingCard } from '@/components/ReadingCard';

type Stage = 'idle' | 'loadingCategories' | 'categories' | 'loadingReading' | 'reading';

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function prettyDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d); // local, avoids UTC off-by-one
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function Page() {
  const [stage, setStage] = useState<Stage>('idle');
  const [date, setDate] = useState<string>(todayIso());
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runAnalysis() {
    setError(null);
    setStage('loadingCategories');
    try {
      const res = await fetch('/api/horoscopes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong.');
      setResult(data as AnalysisResult);
      setStage('categories');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setStage('idle');
    }
  }

  async function selectCategory(category: Category) {
    if (!result) return;
    setError(null);
    setStage('loadingReading');

    const members = result.entries.filter((e) => category.memberIds.includes(e.id));
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          headline: category.headline,
          theme: category.theme,
          tagline: category.tagline,
          texts: members.map((m) => m.text),
          signs: members.map((m) => m.sign),
          sources: members.map((m) => m.source),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Could not write the reading.');
      setReading(data as Reading);
      setStage('reading');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not write the reading.');
      setStage('categories');
    }
  }

  function startOver() {
    setReading(null);
    setResult(null);
    setStage('idle');
  }

  const busy = stage === 'loadingCategories' || stage === 'loadingReading';

  return (
    <>
      <Stars />
      <main className="shell">
        <p className="eyebrow">StarSift &mdash; a celestial consensus engine</p>
        <h1 className="hero-title">
          Read the sky for <em>one day</em>.
        </h1>
        <p className="hero-sub">
          We gather every sign&rsquo;s horoscope from across the web, sort them by what they
          actually say, and hand you a few honest themes. You pick the day you want &mdash; no
          birthday required.
        </p>

        <div className="datebar">
          <div className="field">
            <label htmlFor="date">Choose a date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={busy}
            />
          </div>
          <button className="btn" onClick={runAnalysis} disabled={busy || !date}>
            {stage === 'loadingCategories' ? 'Reading the sky\u2026' : 'Read the sky'}
          </button>
        </div>

        {error && <p className="notice">{error}</p>}
        {stage === 'loadingCategories' && (
          <p className="loading">Gathering horoscopes and sorting them</p>
        )}

        {(stage === 'categories' || stage === 'loadingReading') && result && (
          <div style={{ marginTop: 44 }}>
            <div className="result-head">
              <h2>{prettyDate(result.date)}</h2>
              <p className="result-meta">
                {result.entryCount} readings &middot; {result.sourceCount} sources &middot;{' '}
                {result.categories.length} themes &middot;{' '}
                {result.method === 'llm'
                  ? 'clustered by Claude'
                  : result.method === 'vector'
                    ? 'clustered by similarity'
                    : 'clustered offline'}
              </p>
            </div>
            <div className="grid">
              {result.categories.map((category) => (
                <CategoryConstellation
                  key={category.id}
                  category={category}
                  onSelect={selectCategory}
                />
              ))}
            </div>
            {stage === 'loadingReading' && <p className="loading">Writing your reading</p>}
          </div>
        )}

        {stage === 'reading' && reading && (
          <div style={{ marginTop: 44 }}>
            <ReadingCard
              reading={reading}
              onPickAnother={() => setStage('categories')}
              onStartOver={startOver}
            />
          </div>
        )}

        <p className="foot">
          A small study in the Forer effect: when dozens of &ldquo;personalized&rdquo; predictions
          collapse into five vague themes, the personalization was never the point. Built as a
          foundation &mdash; the bundled sample wire runs offline; real sources and Claude-powered
          clustering drop in when you are ready.
        </p>
      </main>
    </>
  );
}
