# StarSift

A celestial consensus engine. Pick a date, and StarSift gathers every sign's
horoscope from across the web, clusters them by **what they actually say**
(not by zodiac sign), names each cluster, and lets you choose your day by vibe.
Choose a theme and it synthesizes a single original reading — then shows you,
behind the curtain, how many different signs and sources quietly converged on
the day you picked.

It's a small, honest study in the Forer effect dressed up as a horoscope app.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

That's it. With no configuration, StarSift runs entirely offline using a bundled
sample "wire" of fictional sources and a keyword-based clusterer.

To turn on Claude-powered clustering and reading synthesis:

```bash
cp .env.example .env.local
# add your key to .env.local
```

```
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-6   # optional
```

Restart `npm run dev`. Clusters and readings get noticeably better.

## How it works

```
date ─▶ Sources ─▶ Pipeline ─▶ Categorizer ─▶ themes ─▶ [you pick one] ─▶ Reading
        (adapters)              (llm | heuristic)                          synthesizer
```

| Layer | Files | What it does |
|-------|-------|--------------|
| Sources | `src/lib/sources/` | One `SourceAdapter` per site. Ships with an offline `SampleSource`. |
| Pipeline | `src/lib/pipeline.ts` | Fans out to every source, merges, then categorizes (with fallback). |
| Categorizer | `src/lib/categorize/` | Three strategies behind one interface: `LlmCategorizer` (Claude), `VectorCategorizer` (embeddings + clustering), `HeuristicCategorizer` (keyword lexicon). |
| Reading | `src/lib/reading/` | Synthesizes one original reading from a chosen cluster. |
| API | `src/app/api/` | `POST /api/horoscopes`, `POST /api/reading`. |
| UI | `src/app/page.tsx`, `src/components/` | Date → constellation cards → reading. |

The LLM path is preferred whenever `ANTHROPIC_API_KEY` is set; if a model call
fails at runtime, the pipeline falls back to the offline categorizer so the app
never hard-stops.

## Clustering strategies

StarSift can group blurbs three ways, chosen with `CATEGORIZER`:

| Strategy | What it does | Needs |
|----------|--------------|-------|
| `auto` (default) | Claude if a key is set, else `heuristic` | — |
| `llm` | Claude groups by meaning and names each group | API key |
| `vector` | Embeds every blurb, clusters by cosine similarity (agglomerative), borrows names from the lexicon | — (offline) |
| `heuristic` | Assigns each blurb to its best-matching keyword bucket | — (offline) |

The `vector` strategy is the interesting offline one: it *discovers* clusters
from the data rather than matching fixed buckets. Its embedder is pluggable
(`EMBEDDER`):

- `tfidf` (default) — dependency-free lexical vectors, no downloads.
- `transformers` — a local sentence-transformer (`Xenova/all-MiniLM-L6-v2`) for
  sharper, meaning-aware clusters. Enable with:
  ```bash
  npm install @huggingface/transformers
  ```
  Then run with `CATEGORIZER=vector EMBEDDER=transformers`. The model downloads
  once to a local cache; after that it runs offline too.

Swapping the embedder is the only change needed to upgrade cluster quality — the
clustering and naming code stay the same.

## Sources

Which adapters the pipeline pulls from is set by `SOURCES` (comma-separated):

| Value | What it is | Notes |
|-------|-----------|-------|
| `sample` (default) | Offline fictional wire | 5 sources x 12 signs, deterministic per date |
| `api` | Live `horoscope-app-api` (aztro-style) JSON | Single source; only TODAY/YESTERDAY/TOMORROW |

Example: `SOURCES=sample,api`. Outbound fetches are cached in-memory with a TTL
(`src/lib/sources/cache.ts`). The pure cache + parser logic has unit tests:

```bash
npm run test:unit
```

> Heads-up: the live `api` adapter was written against the documented response
> shape but could not be reached from the build environment, so its live
> behavior is unverified — confirm field names against the live API before
> relying on it. The parsing and caching it depends on are tested.

## Adding a real source

1. Create `src/lib/sources/yourSource.ts` implementing `SourceAdapter`.
2. Fetch and parse the site's page for the given date; return `HoroscopeEntry[]`.
3. Register it in `src/lib/sources/index.ts`.

Two rules baked into the design:

- **Respect each site.** Check `robots.txt`, terms of service, and rate limits
  before scraping. Cache aggressively.
- **Never redistribute source text.** The reading step generates *original*
  copy from the cluster precisely so you aren't republishing anyone's words.

## Tests

A Playwright spec in `tests/e2e/flow.spec.ts` walks the whole flow against the
offline sample wire (no key, no network needed):

```bash
npx playwright install   # once
npm run test:e2e
```

## Other commands

```bash
npm run typecheck   # tsc --noEmit
npm run build       # production build
npm run lint        # next lint
```

## Where to take it next

- A real source adapter or two (with caching).
- Turn on neural embeddings (`EMBEDDER=transformers`) and compare clusters.
- LLM-generated names for vector clusters instead of lexicon borrowing.
- A shareable image of the reading.
- Pin a "house theme" and watch which sources/signs feed it over a week.
