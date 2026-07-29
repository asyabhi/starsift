#!/usr/bin/env node
// Post-deployment smoke test for the StarSift API.
//
//   node scripts/smoke.mjs https://your-app.vercel.app
//   node scripts/smoke.mjs                    (defaults to http://localhost:3000)
//
// No dependencies. Exits 0 if everything passes, 1 otherwise, so it can be
// dropped into CI or a deploy pipeline.

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');

let passed = 0;
let failed = 0;

function ok(name, detail = '') {
  passed++;
  console.log(`  PASS  ${name}${detail ? ` — ${detail}` : ''}`);
}

function fail(name, detail) {
  failed++;
  console.log(`  FAIL  ${name} — ${detail}`);
}

async function post(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    // non-JSON response; leave null
  }
  return { status: res.status, json };
}

function todayIso() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}

async function main() {
  console.log(`\nStarSift API smoke test\ntarget: ${base}\n`);
  const date = todayIso();

  // ---- 1. The web UI is served -------------------------------------------
  try {
    const res = await fetch(base);
    if (res.ok) ok('web UI responds', `HTTP ${res.status}`);
    else fail('web UI responds', `HTTP ${res.status}`);
  } catch (err) {
    fail('web UI responds', err.message);
  }

  // ---- 2. POST /api/horoscopes -------------------------------------------
  let analysis = null;
  try {
    const { status, json } = await post('/api/horoscopes', { date });
    if (status !== 200) {
      fail('POST /api/horoscopes', `HTTP ${status}: ${json?.error ?? 'no body'}`);
    } else if (!Array.isArray(json?.categories) || json.categories.length === 0) {
      fail('POST /api/horoscopes', 'no categories returned');
    } else if (!Array.isArray(json?.entries) || json.entries.length === 0) {
      fail('POST /api/horoscopes', 'no entries returned');
    } else {
      analysis = json;
      ok(
        'POST /api/horoscopes',
        `${json.entryCount} entries, ${json.sourceCount} sources, ${json.categories.length} themes, method=${json.method}`,
      );
    }
  } catch (err) {
    fail('POST /api/horoscopes', err.message);
  }

  // ---- 3. Input validation -----------------------------------------------
  try {
    const { status } = await post('/api/horoscopes', { date: 'not-a-date' });
    if (status === 400) ok('rejects a malformed date', 'HTTP 400');
    else fail('rejects a malformed date', `expected 400, got ${status}`);
  } catch (err) {
    fail('rejects a malformed date', err.message);
  }

  // ---- 4. POST /api/reading (theme mode) ---------------------------------
  if (analysis) {
    try {
      const category = analysis.categories[0];
      const members = analysis.entries.filter((e) => category.memberIds.includes(e.id));
      const { status, json } = await post('/api/reading', {
        headline: category.headline,
        theme: category.theme,
        tagline: category.tagline,
        texts: members.map((m) => m.text),
        signs: members.map((m) => m.sign),
        sources: members.map((m) => m.source),
      });
      if (status !== 200) fail('POST /api/reading (theme)', `HTTP ${status}: ${json?.error ?? ''}`);
      else if (!json?.body) fail('POST /api/reading (theme)', 'empty reading body');
      else ok('POST /api/reading (theme)', `"${json.title}" (${json.body.length} chars, method=${json.method})`);
    } catch (err) {
      fail('POST /api/reading (theme)', err.message);
    }

    // ---- 5. POST /api/reading (your-sign mode) ---------------------------
    try {
      const sign = 'leo';
      const members = analysis.entries.filter((e) => e.sign === sign);
      const { status, json } = await post('/api/reading', {
        headline: 'Leo',
        theme: 'Leo today',
        subject: 'Leo',
        tagline: 'What Leo is hearing today.',
        texts: members.map((m) => m.text),
        signs: members.map((m) => m.sign),
        sources: members.map((m) => m.source),
      });
      if (status !== 200) fail('POST /api/reading (sign)', `HTTP ${status}: ${json?.error ?? ''}`);
      else if (!json?.body) fail('POST /api/reading (sign)', 'empty reading body');
      else
        ok(
          'POST /api/reading (sign)',
          `blended ${json.sourcesRepresented.length} sources for Leo, method=${json.method}`,
        );
    } catch (err) {
      fail('POST /api/reading (sign)', err.message);
    }
  }

  // ---- 6. Reading requires texts -----------------------------------------
  try {
    const { status } = await post('/api/reading', { texts: [] });
    if (status === 400) ok('rejects an empty reading request', 'HTTP 400');
    else fail('rejects an empty reading request', `expected 400, got ${status}`);
  } catch (err) {
    fail('rejects an empty reading request', err.message);
  }

  // ---- Summary ------------------------------------------------------------
  console.log(`\n${passed} passed, ${failed} failed\n`);
  if (analysis?.method === 'heuristic') {
    console.log('Note: method=heuristic means no ANTHROPIC_API_KEY is set on the server.');
    console.log('That is the offline fallback working correctly, not a failure.\n');
  }
  process.exit(failed === 0 ? 0 : 1);
}

main();
