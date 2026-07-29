// Run from apps/web with:  node --experimental-strip-types tests/sources.test.ts
// Tests the pure cache + parser logic (no network). Imports use .ts extensions
// so plain Node can resolve them.

import assert from 'node:assert';
import { fetchJsonWithCache, clearSourceCache, sourceCacheSize } from '../src/lib/sources/cache.ts';
import { dayParamFor, mapDailyResponse, type DailyResponse } from '../src/lib/sources/horoscopeApiParse.ts';

let failures = 0;
function check(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => console.log(`  ok  ${name}`))
    .catch((err) => {
      failures++;
      console.log(`FAIL  ${name}: ${err instanceof Error ? err.message : err}`);
    });
}

async function run() {
  // --- dayParamFor ---
  await check('dayParamFor maps relative days', () => {
    assert.equal(dayParamFor('2026-06-19', '2026-06-19'), 'TODAY');
    assert.equal(dayParamFor('2026-06-18', '2026-06-19'), 'YESTERDAY');
    assert.equal(dayParamFor('2026-06-20', '2026-06-19'), 'TOMORROW');
    assert.equal(dayParamFor('2026-06-25', '2026-06-19'), null); // out of window
  });

  // --- mapDailyResponse ---
  await check('mapDailyResponse builds an entry from a good response', () => {
    const raw: DailyResponse = {
      data: { date: '2026-06-19', horoscope_data: '  A steady day for Aries.  ' },
      status: 200,
      success: true,
    };
    const entry = mapDailyResponse('aries', '2026-06-19', raw);
    assert.ok(entry);
    assert.equal(entry!.sign, 'aries');
    assert.equal(entry!.text, 'A steady day for Aries.'); // trimmed
    assert.equal(entry!.date, '2026-06-19');
    assert.equal(entry!.source, 'Horoscope API');
  });

  await check('mapDailyResponse rejects empty/unsuccessful responses', () => {
    assert.equal(mapDailyResponse('leo', '2026-06-19', { success: false }), null);
    assert.equal(mapDailyResponse('leo', '2026-06-19', { data: { horoscope_data: '' }, success: true }), null);
  });

  // --- fetchJsonWithCache ---
  await check('fetchJsonWithCache caches within TTL and refetches after expiry', async () => {
    clearSourceCache();
    let calls = 0;
    const fakeFetch = async (_url: string) => {
      calls++;
      return { ok: true, status: 200, json: async () => ({ n: calls }) };
    };

    const a = await fetchJsonWithCache<{ n: number }>('http://x/test', 50, fakeFetch);
    const b = await fetchJsonWithCache<{ n: number }>('http://x/test', 50, fakeFetch);
    assert.equal(calls, 1, 'second call within TTL should hit cache');
    assert.equal(a.n, b.n);
    assert.equal(sourceCacheSize(), 1);

    await new Promise((r) => setTimeout(r, 60));
    await fetchJsonWithCache<{ n: number }>('http://x/test', 50, fakeFetch);
    assert.equal(calls, 2, 'call after TTL should refetch');
  });

  await check('fetchJsonWithCache throws on non-ok responses', async () => {
    const fakeFetch = async () => ({ ok: false, status: 503, json: async () => ({}) });
    await assert.rejects(() => fetchJsonWithCache('http://x/down', 50, fakeFetch));
  });

  console.log(failures === 0 ? '\nAll source tests passed.' : `\n${failures} test(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

run();
