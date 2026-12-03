# Kovi

A playful PWA that turns growing a sourdough starter at home into a picture-book game. Kovi is your starter, a little character in a jar: feed it twice a day for about a week, check how it grows, collect stickers, then bake your first loaf in the Bread quest. Your phone's Calendar reminds you when to do what. A pure PWA: no server, no account, works offline.

Recipe: [Hóvége's starter guide](https://hovege.hu/sporolj/2024/04/04/hogyan-kell-kovaszt-kesziteni-9-tipp-a-kivul-ropogos-belul-puha-kenyerert/). Plan and decisions: [PLAN.md](PLAN.md). Design canvas: https://claude.ai/artifact/BRRxtk9LgdpkXxUrMoLr4L

## What's in it

- **Starter journey:** 8 days, 16 feeds (50 g Kovi + 50 g flour + 50 g water every 12 h). Fixed mealtimes (default 08:00 and 20:00), stars for feeding on time, streaks.
- **Check-ins:** rise, bubbles, smell, texture, room temperature, optional photo. Kovi's mood follows them: vinegar means hungry, runny means 1.5× flour next time, under 24 °C means cold, doubled and bubbly means ready.
- **Sticker book:** 9 badges. **Journey map** with a flip-book of your photos.
- **Bread quest:** plan backwards from when you want bread (about 20 h), 11 steps with timers, a stretch-and-fold tapping game, scoring patterns.
- **Fridge mode** after the first loaf: a weekly snack reminder.
- **Reminders:** one tap adds them to the phone's Calendar (an `.ics` file with alarms): two daily events at the mealtimes for the starter week, every bread quest step, or the weekly fridge snack. Re-adding updates them.

## Stack

- Svelte 5 + TypeScript + Vite, `vite-plugin-pwa` with a custom service worker (`src/sw.ts`: offline cache)
- All rules in `src/engine.ts` (pure functions, unit-tested): schedule, stars, moods, badges, bread plan, reminder list
- Diary and photos in IndexedDB on the phone; nothing is stored anywhere else
- Why Calendar and not notifications: an iPhone web app can't schedule a notification for later on its own (that needs a push server), but the Calendar can ring at any time, even offline
- Vitest, svelte-check, Biome, Playwright (installed Edge locally)

## Develop

```bash
npm ci
npm run dev          # http://127.0.0.1:8080/
npm run verify       # lint + types + unit tests
npm run e2e          # every screen on a phone viewport (screenshots/) + production build under the CSP
npm run build
```

## Deploy the app

`.github/workflows/pages.yml` lints, type-checks, tests, runs the Playwright checks, builds and deploys to GitHub Pages on every push to `main`.

Settings → Pages → Source: **GitHub Actions** (free plan: public repo).

On the iPhone: open the Pages URL in Safari → Share → **Add to Home Screen** → open Kovi from the Home Screen → Get ready → **Reminders in your Calendar: Add** → Add All.

## Privacy and security

- Kovi talks to no server. The diary, check-ins and photos never leave the phone; backups are a JSON file you export yourself.
- Strict Content Security Policy in production (no network at all beyond the app's own files), no third-party scripts, no analytics, self-hosted fonts, pinned dependencies, install scripts disabled.
