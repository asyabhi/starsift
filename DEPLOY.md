# Deploying StarSift

**Deploy order matters.** The mobile app bakes the backend URL in at build time,
so: deploy the backend first, get its URL, then build the mobile app.

```
1. Backend (Vercel)  ──gives you──▶  https://your-app.vercel.app
2. Put that URL in apps/mobile/eas.json
3. Build the mobile app (EAS)
```

---

## Before you start — 3 things to change

These are placeholders in the repo. Change them **before** your first store build:

| File | Field | Change to |
|------|-------|-----------|
| `apps/mobile/app.json` | `ios.bundleIdentifier` | `com.yourdomain.starsift` |
| `apps/mobile/app.json` | `android.package` | `com.yourdomain.starsift` |
| `apps/mobile/eas.json` | `EXPO_PUBLIC_API_BASE_URL` (preview + production) | your deployed backend URL |

⚠️ **Bundle IDs are permanent.** Once an app is published to the App Store or
Play Store under an identifier, it can never be changed. Use a domain you
control, in reverse (`com.example.starsift`).

Accounts you'll need: a **Vercel** account (free tier is fine), an **Expo**
account for EAS, and — only for store submission — an **Apple Developer**
account ($99/yr) and/or **Google Play Developer** account ($25 one-time).

---

## Part 1 — Deploy the backend to Vercel

### 1.1 Install, then verify

```bash
cd starsift        # the repo ROOT — the folder containing apps/ and packages/
npm install        # required first; installs all 3 workspaces together
npm run verify     # typecheck + unit tests + production build
```

Run `npm install` at the **root**, not inside `apps/web`. This is an npm
workspace: one root install wires up all three packages and the
`@starsift/contract` symlink they share. Skipping it gives you
`'tsc' is not recognized` — the toolchain lives in `node_modules`.

All three checks must pass before you deploy.

### 1.2 Push to GitHub

```bash
git init
git add .
git commit -m "StarSift"
git remote add origin https://github.com/<you>/starsift.git
git push -u origin main
```

The root `.gitignore` already excludes `node_modules`, build output, and `.env`
files, so your API key won't be committed.

### 1.3 Import into Vercel

1. Go to **vercel.com → Add New → Project** and import the repo.
2. **Set Root Directory to `apps/web`.** ← this is the monorepo gotcha; without
   it the build fails. Vercel will detect the npm workspace and install from the
   repo root automatically.
3. Framework preset should auto-detect as **Next.js**. Leave build settings default.

### 1.4 Set environment variables

In **Project Settings → Environment Variables**, add what you need:

| Variable | Value | Needed? |
|----------|-------|---------|
| `ANTHROPIC_API_KEY` | `sk-ant-...` | Only for Claude clustering/readings |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Optional |
| `CATEGORIZER` | `auto` \| `llm` \| `vector` \| `heuristic` | Optional (default `auto`) |
| `EMBEDDER` | `tfidf` \| `transformers` | Optional (default `tfidf`) |
| `SOURCES` | `sample` \| `sample,api` | Optional (default `sample`) |

With no variables set at all it still deploys and runs — fully offline mode.

### 1.5 Deploy and test

Click **Deploy**. When it finishes, run the smoke test against the live URL:

```bash
npm run smoke -- https://your-app.vercel.app
```

It checks the web UI, both API endpoints (theme mode and your-sign mode), and
input validation. Expect `6 passed, 0 failed`. It exits non-zero on failure, so
you can also run it in CI or after every deploy.

If you'd rather poke it by hand:

```bash
curl -X POST https://your-app.vercel.app/api/horoscopes \
  -H 'Content-Type: application/json' \
  -d '{"date":"2026-07-29"}'
```

On Windows PowerShell use `curl.exe` (plain `curl` is an alias for
`Invoke-WebRequest` and won't accept these flags).

A healthy response has `categories`, `entries`, and a `method` of `llm`,
`vector`, or `heuristic`. `heuristic` just means no `ANTHROPIC_API_KEY` is set —
the offline fallback, not a failure.

**Prefer the CLI?**

```bash
npm i -g vercel
cd apps/web && vercel --prod
```

---

## Part 2 — Build the mobile app with EAS

### 2.1 Put the backend URL in eas.json

Edit `apps/mobile/eas.json` and replace both `https://REPLACE-ME.vercel.app`
values with your real Vercel URL:

```json
"preview":    { "env": { "EXPO_PUBLIC_API_BASE_URL": "https://your-app.vercel.app" } },
"production": { "env": { "EXPO_PUBLIC_API_BASE_URL": "https://your-app.vercel.app" } }
```

This must be right *before* you build — `EXPO_PUBLIC_*` is compiled into the
binary, not read at runtime.

### 2.2 Log in and link the project

```bash
npm i -g eas-cli
eas login
cd apps/mobile
eas init          # creates the EAS project, adds extra.eas.projectId to app.json
```

### 2.3 Build a test build first

Don't go straight to the stores. Build an internal one and install it on a real
device:

```bash
eas build --profile preview --platform android   # produces an installable APK
eas build --profile preview --platform ios       # needs an Apple Developer account
```

EAS builds in the cloud (no Xcode/Android Studio needed) and gives you a
download link when done. Install it, and confirm:

- the splash screen shows your branding, then the app loads
- "Read the sky" returns themes (this proves it reached your Vercel backend)
- "See my … horoscope" works from the birthday picker
- pull-to-refresh refetches

If the app loads but every request fails, the URL in `eas.json` is wrong or the
backend is down — check `curl` from step 1.5 again.

### 2.4 Build for the stores

```bash
eas build --profile production --platform android
eas build --profile production --platform ios
```

`production` has `autoIncrement: true`, so build numbers bump automatically.

### 2.5 Submit

```bash
eas submit --platform android   # → Google Play
eas submit --platform ios       # → App Store Connect
```

Both stores also need listing material you prepare in their consoles:
screenshots, description, privacy policy URL, and content rating.

---

## Updating later

**Backend:** push to your git branch — Vercel redeploys automatically.

**Mobile JS-only changes** (UI tweaks, copy, logic) can skip a full rebuild:

```bash
cd apps/mobile
eas update --branch production
```

**Native changes** (new native modules, app.json plugin/permission/icon changes,
SDK upgrades) require a full `eas build` and a fresh store submission.

---

## Cost reality check

| Piece | Free tier | Notes |
|-------|-----------|-------|
| Vercel | Yes, generous for hobby | Commercial use needs Pro |
| EAS builds | Limited free builds/month | Paid tiers for more concurrency |
| Anthropic API | Pay per use | Only if `ANTHROPIC_API_KEY` is set |
| Apple Developer | $99/year | Required for App Store |
| Google Play | $25 one-time | Required for Play Store |

You can run the whole thing at $0 by deploying the backend to Vercel's free tier
with no API key (offline clustering) and distributing the Android APK directly
from `eas build --profile preview` without any store.

---

## Troubleshooting

| Symptom | Cause / fix |
|---------|-------------|
| `'tsc' is not recognized` / `command not found` | `npm install` hasn't been run at the repo root. Run it there, not in `apps/web`. |
| `npm error Missing script: "verify"` | You're inside `apps/web` or `apps/mobile`. `cd` to the root (the folder with `apps/` and `packages/`). |
| Windows: symlink errors installing `@starsift/contract` | Enable Developer Mode (Settings → System → For developers) or run the terminal as Administrator, delete `node_modules`, reinstall. |
| Windows: `ENOENT` or path-too-long during install | Move the project to a shorter path, e.g. `C:\dev\starsift`. |
| Vercel build fails: module not found `@starsift/contract` | Root Directory isn't set to `apps/web`. Fix in Project Settings. |
| Vercel build fails on Node version | Set Node 20.x or 22.x in Project Settings → General. |
| App builds but all requests fail | Wrong `EXPO_PUBLIC_API_BASE_URL` in `eas.json`, or you edited it *after* building. Rebuild. |
| `eas build` fails: missing bundle identifier | You skipped the placeholder change in `app.json`. |
| API returns readings but they're generic/templated | No `ANTHROPIC_API_KEY` set — that's the offline fallback working as designed. |
| Changed `eas.json` env but the app behaves the same | Env is baked at build time. Rebuild, or use `eas update` for JS-only changes. |
