# StarSift (monorepo)

Pick a date; StarSift gathers every sign's horoscope from across the web,
clusters them by what they actually say, and lets you choose your day by vibe —
or pick your birthday and read your own sign (and see how the sources disagree).

```
packages/contract/   @starsift/contract — shared API types (one source of truth)
apps/web/            @starsift/web — Next.js API + web frontend (the backend)
apps/mobile/         starsift-mobile — Expo iOS + Android app (a thin client)
```

The real work — sources, clustering (Claude / vector / keyword), reading
synthesis — lives once in `apps/web/src/lib` and is exposed over two endpoints:
`POST /api/horoscopes` and `POST /api/reading`. The web UI and the mobile app
both call those endpoints, and both import their types from
`@starsift/contract`, so logic and types can't drift.

## Setup

This is an npm workspace. Install everything once from the root:

```bash
npm install
```

## Run the backend + web

```bash
npm run dev:web          # http://localhost:3000  (web UI + API)
```

Works offline out of the box. Add `ANTHROPIC_API_KEY` to `apps/web/.env.local`
for Claude-powered clustering and readings. Strategy options (`CATEGORIZER`,
`EMBEDDER`) are documented in `apps/web/README.md`.

## Run the mobile app

```bash
# tell it where the backend is — your computer's LAN IP, not localhost:
echo "EXPO_PUBLIC_API_BASE_URL=http://<your-LAN-IP>:3000" > apps/mobile/.env
npm run start:mobile     # scan the QR with Expo Go
```

Details (emulator/simulator URLs, EAS builds) in `apps/mobile/README.md`.

## Handy scripts

```bash
npm run build:web        # production build of the web app
npm run typecheck        # typecheck contract + web + mobile
```

## How the pieces connect

```
                     @starsift/contract  (types)
                       /                \
            apps/web (Next.js)      apps/mobile (Expo)
            ├─ src/lib  ── logic        └─ calls /api/* over HTTP,
            └─ /api/*   ── endpoints       caches results locally
```

The mobile app caches each fetched day and reading on-device (AsyncStorage), so
reopening a day you've already pulled is instant and works offline.
