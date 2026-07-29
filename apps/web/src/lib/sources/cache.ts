// A small in-memory TTL cache for outbound source fetches. Per-process only
// (fine for dev and single-instance deploys); swap the Map for Redis or a KV
// store if you run multiple instances. No external imports so it is trivially
// unit-testable.

interface CacheEntry {
  value: unknown;
  expires: number;
}

const store = new Map<string, CacheEntry>();

type FetchLike = (url: string) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

/**
 * Fetch JSON for a URL, caching the parsed result for `ttlMs`. A custom fetch
 * implementation can be injected (used by tests); defaults to global fetch.
 */
export async function fetchJsonWithCache<T>(
  url: string,
  ttlMs: number,
  fetchImpl: FetchLike = fetch as unknown as FetchLike,
): Promise<T> {
  const now = Date.now();
  const hit = store.get(url);
  if (hit && hit.expires > now) {
    return hit.value as T;
  }

  const res = await fetchImpl(url);
  if (!res.ok) {
    throw new Error(`Fetch failed (${res.status}) for ${url}`);
  }
  const json = (await res.json()) as T;
  store.set(url, { value: json, expires: now + ttlMs });
  return json;
}

/** Clear the cache (useful in tests and for a manual refresh). */
export function clearSourceCache(): void {
  store.clear();
}

/** Current number of cached entries (diagnostics/tests). */
export function sourceCacheSize(): number {
  return store.size;
}
