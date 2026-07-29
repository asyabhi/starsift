# Running StarSift

StarSift is an npm **monorepo** with two apps that share one backend:

```
starsift/
├─ packages/contract/   @starsift/contract  — shared types + zodiac logic
├─ apps/web/            @starsift/web        — Next.js API + web UI (the backend)
└─ apps/mobile/         starsift-mobile      — Expo iOS + Android app (a client)
```

The mobile app calls the web app's API, so **you run the backend first, then the
mobile app points at it.** Everything works offline out of the box (no API key,
no internet) using bundled sample data.

---

## 1. Prerequisites

| Need | Version / notes |
|------|-----------------|
| Node.js | **20.19.4+** (Node 20 LTS or 22). Check: `node -v` |
| npm | Comes with Node (workspaces need npm 8+) |
| For the mobile app | One of: the **Expo Go** app on your phone, **Xcode** (iOS simulator, macOS only), or **Android Studio** (Android emulator) |
| Optional | An **Anthropic API key** for Claude-powered clustering/readings |

---

## 2. Install (once, from the repo root)

```bash
cd starsift
npm install
```

This installs all three workspaces together. Don't run `npm install` inside the
sub-folders.

---

## 3. Run the backend + web app

```bash
npm run dev:web
```

Open **http://localhost:3000** — that's the web UI, and it also serves the API
(`/api/horoscopes`, `/api/reading`). It works immediately with no configuration.

### Optional configuration

Create `apps/web/.env.local` (copy from `apps/web/.env.example`):

```bash
# Turn on Claude for clustering + readings (otherwise it runs offline):
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-sonnet-4-6        # optional

# Clustering strategy: auto (default) | llm | vector | heuristic
CATEGORIZER=auto

# Embedder for the vector strategy: tfidf (default, offline) | transformers
EMBEDDER=tfidf

# Sources: sample (default, offline) | api | sample,api
SOURCES=sample
```

Restart `npm run dev:web` after changing env values.

To use neural embeddings for the `vector` strategy:

```bash
npm install @huggingface/transformers -w @starsift/web
# then run with:  CATEGORIZER=vector EMBEDDER=transformers npm run dev:web
```

---

## 4. Run the mobile app

> Start the backend (step 3) first, and keep it running.

### Step 4a — tell the app where the backend is

Create `apps/mobile/.env`:

```bash
EXPO_PUBLIC_API_BASE_URL=http://<YOUR-COMPUTER-LAN-IP>:3000
```

**This is the #1 thing people get wrong:** from a phone, `localhost` means the
phone itself, not your computer. Use the right address for your setup:

| Running on | Use this URL |
|------------|--------------|
| Physical phone (Expo Go) | `http://<your-computer-LAN-IP>:3000` |
| Android emulator | `http://10.0.2.2:3000` |
| iOS simulator | `http://localhost:3000` |
| A deployed backend | `https://your-deploy.example.com` |

Find your computer's LAN IP:

```bash
# macOS:
ipconfig getifaddr en0
# Linux:
hostname -I | awk '{print $1}'
# Windows (look for the IPv4 address):
ipconfig
```

`EXPO_PUBLIC_*` values are read when the dev server starts, so **restart Expo
after editing `.env`.**

### Step 4b — start it

```bash
npm run start:mobile
```

Then:
- **Phone (easiest):** install **Expo Go**, scan the QR code in the terminal.
- **iOS simulator:** press `i` (requires Xcode).
- **Android emulator:** press `a` (requires Android Studio).

If the QR/LAN connection fails on a locked-down network, run the dev server with
a tunnel instead:

```bash
npm run start:mobile -- --tunnel
```

### What you can do in the app
- **Read the sky** — gather the day's horoscopes and browse the discovered themes.
- **Read your own sign** — pick your birthday; it derives your sun sign and blends
  every source's horoscope for it into one reading.
- **Pull down to refresh** — bypasses the on-device cache and refetches the day.

---

## 5. Verify everything (optional)

From the repo root:

```bash
npm run typecheck                      # contract + web + mobile
```

Web app:

```bash
npm run build -w @starsift/web         # production build
npm run test:unit -w @starsift/web     # source cache + parser tests
npx playwright install                 # once, for e2e
npm run test:e2e -w @starsift/web      # full flow against the offline wire
```

Mobile app (confirms it bundles):

```bash
cd apps/mobile && npx expo export --platform android --output-dir /tmp/check
```

---

## 6. Going to production

1. Deploy `apps/web` to any Next.js host (e.g. Vercel). Set `ANTHROPIC_API_KEY`
   and any other env vars in the host's dashboard.
2. In the mobile app, set `EXPO_PUBLIC_API_BASE_URL` to the deployed URL.
3. Build store binaries with EAS:
   ```bash
   npm install -g eas-cli
   cd apps/mobile
   eas build --platform ios
   eas build --platform android
   ```

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Mobile shows "Network request failed" | Backend not running, or wrong URL. Re-check the table in 4a; `localhost` won't work from a physical phone. |
| Changed `.env` but nothing changed | Restart the Expo dev server — `EXPO_PUBLIC_*` is read at startup. |
| Port 3000 already in use | `PORT=3001 npm run dev:web` (and update the mobile URL). |
| Fonts/icons look wrong in the app | Make sure `npm install` was run at the **repo root**, not inside `apps/mobile`. |
| Expo acting stale | Clear its cache: `cd apps/mobile && npx expo start -c`. |
| `api` source returns nothing | That live API only serves today/yesterday/tomorrow and couldn't be verified from this build; stick with `SOURCES=sample` or combine `sample,api`. |

---

## Quick reference — scripts

Run from the repo root:

| Command | Does |
|---------|------|
| `npm run dev:web` | Start backend + web UI (dev) |
| `npm run build:web` | Production build of the web app |
| `npm run start:mobile` | Start the Expo dev server |
| `npm run typecheck` | Typecheck all three packages |
