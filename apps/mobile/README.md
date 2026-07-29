# StarSift Mobile

The iOS + Android client for StarSift, built with Expo (React Native, SDK 56).
It is a thin client: all the gathering, clustering, and reading synthesis happen
in the **StarSift backend** (the Next.js app in `../web`). This app just
calls its `/api/horoscopes` and `/api/reading` endpoints and renders the result
with the same celestial-atlas look — constellations included, drawn with
`react-native-svg`.


## What it does

- **Read the sky** — gather the day's horoscopes and browse the discovered themes.
- **Read your own sign** — pick your birthday; it derives your sun sign (shared
  `zodiacForDate` from `@starsift/contract`) and blends every source's horoscope
  for that sign into one reading, then shows how the sources disagreed.
- **Pull to refresh** — pull down to bypass the on-device cache and refetch the day.
- **Splash handoff** — the native splash stays up until fonts finish loading
  (configured via `expo-splash-screen` in `app.json`).
- **Offline cache** — fetched days and readings are cached (AsyncStorage), so
  reopening them is instant and works offline.

## Run it

```bash
npm install
npm start            # opens Expo Dev Tools
```

Then open the app:
- **Phone (easiest):** install **Expo Go**, scan the QR code.
- **iOS simulator:** press `i` (macOS + Xcode).
- **Android emulator:** press `a` (Android Studio).

## Point it at the backend

The app needs to reach a running StarSift backend. Set the URL with an env var
(copy `.env.example` to `.env`):

```
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.20:3000
```

Important: from a phone, `localhost` is the phone itself, not your computer. For
local development:

| Target | URL to use |
|--------|------------|
| Physical phone (Expo Go) | `http://<your-computer-LAN-IP>:3000` |
| Android emulator | `http://10.0.2.2:3000` |
| iOS simulator | `http://localhost:3000` |
| Deployed backend | `https://your-deploy.example.com` |

Start the backend first (`cd ../web && npm run dev`), then launch this app.

Note: `EXPO_PUBLIC_*` values are inlined at build time, so restart the dev
server after changing `.env`.

## Project layout

```
App.tsx                      flow state machine (date -> themes -> reading)
src/api/types.ts             API contract (mirrors ../starsift/src/lib/types.ts)
src/api/client.ts            base URL + typed fetch calls
src/theme.ts                 shared palette tokens
src/random.ts                seeded RNG for constellations
src/components/Stars.tsx     ambient star backdrop (SVG)
src/components/DateStepper.tsx   dependency-free date picker
src/components/BirthdayPicker.tsx  month/day picker -> your sun sign
src/components/CategoryConstellation.tsx   theme card as a constellation
src/components/ReadingCard.tsx   reading + behind-the-curtain panel
```

## Build standalone apps

For real App Store / Play Store builds, use EAS:

```bash
npm install -g eas-cli
eas build --platform ios
eas build --platform android
```

## Notes & next steps

- The contract types are duplicated from the backend on purpose, so this stays
  an independent package. If you want a single source of truth, lift both apps
  into a workspace monorepo and share a `types` package.
- Fonts: the web app uses Fraunces + Space Mono. To match exactly, add
  `expo-font` and load those families; the system serif is used here for now.
- Animation: the star field is static to stay dependency-free. Add
  `react-native-reanimated` for twinkle.
- Offline cache: wrap the API client in a small cache (e.g. AsyncStorage) so a
  day already fetched opens instantly.
