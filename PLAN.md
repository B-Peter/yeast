# Kovi: plan

A playful PWA that turns growing a sourdough starter (kovász) at home into a storybook game. Your starter is a little character in a jar called Kovi. You feed it, check on it, watch it grow, and after about a week it is strong enough for the final quest: your first loaf. The phone tells you when to do what.

Version 1, 2026-12-03. Status: **built** as a pure PWA (see section 11). Reminders go through the phone's Calendar; no server. English UI, single user.

Base recipe: [Hóvége, "Hogyan kell kovászt készíteni? 9 tipp…" (2024-04-04)](https://hovege.hu/sporolj/2024/04/04/hogyan-kell-kovaszt-kesziteni-9-tipp-a-kivul-ropogos-belul-puha-kenyerert/). Anything marked *assumption* is not in the article and should be checked or confirmed.

---

## 1. Goals and constraints

- Get a first-time baker from an empty jar to a baked loaf without reading a recipe, by telling them the one next thing to do.
- Fun first: colourful, animated, like a children's picture book. Never a chore list.
- Reminders on the phone at the right moment, even when the app is closed.
- Same platform as Géza: iPhone and iPad, installed from GitHub Pages via Add to Home Screen. No App Store.
- Same design language as Géza (section 7), pushed further towards illustration and motion.
- Everything personal (logs, photos, check-ins) stays on the device.

## 2. The recipe, as the game sees it

### Starter: 8 days, 16 feeds

| Step | What the player does |
|---|---|
| Setup | Clean, sterile jar (scald it if unsure). Kitchen towel to cover. |
| Day 1, feed 1 | 50 g flour + 50 g water, mix, cover. |
| Every 12 h after | Clean jar: 50 g old starter + 50 g flour + 50 g water (1:1:1). Discard the rest. Cover. |
| Days 1 to 8 | Repeat twice a day, about 7 to 8 days. |
| Ready | Doubled in volume and full of bubbles. |

Rules the app enforces or watches:

- Feed every 12 hours. Not starving, not overfeeding.
- Ideal temperature 24 to 26 °C. Colder or draughty spots make it collapse.
- Vinegar smell means hungry: feed now.
- Runny and spreading: use 1.5 to 2 times the flour next feed (75 to 100 g).

### Bread: the final quest

Ingredients: 150 g starter, 500 g flour, 10 g salt, 320 ml lukewarm water.

| # | Step | Timer |
|---|---|---|
| 1 | Levain: 1 tbsp starter + 75 g flour + 75 g water, covered at room temperature | 12 h |
| 2 | Autolyse: 500 g flour + 320 ml water | 2 h |
| 3 | Add 150 g starter, knead | 4 min |
| 4 | Add 10 g salt, knead | 2 min |
| 5 | Bulk rest with stretch and fold every 30 min | 3 h (6 folds) |
| 6 | Shape | — |
| 7 | Final proof | 1 to 2 h |
| 8 | Score the top | — |
| 9 | Bake at 250 °C | 25 min |
| 10 | Lower to 230 °C, bake on | 20 min |
| 11 | Cool before cutting (*assumption*: about 1 h) | 1 h |

About 20 hours from levain to loaf, so the app plans it backwards from "I want bread on Saturday at 12:00".

### After the first loaf: keeping Kovi

The article only says the starter can live in the fridge. *Assumption*, common practice: one feed a week from the fridge, and take it out and feed it 1 to 2 times the day before baking. Shown as a suggestion, not as the recipe.

## 3. Game design

### Kovi, the character

Kovi lives in the jar on the home screen. Its face and body show the state of the real starter, based on the schedule and the player's check-ins:

| State | Trigger | Look |
|---|---|---|
| Sleepy | Days 1 to 2, few bubbles | Half-closed eyes, slow breathing |
| Happy | Fed on time | Smile, gentle bounce, a few bubbles rise |
| Hungry | Feed due or overdue, or "vinegar" smell reported | Tummy rumble shake, open mouth, sweat drop |
| Cold | Temperature under 24 °C reported | Shivers, blue tint, scarf |
| Runny | "Runny" texture reported | Melts at the edges |
| Bubbly | Many bubbles, rising well | Bubbles pop out of the top |
| Strong | Doubled and bubbly (ready) | Flexes, confetti, chapter complete |

The jar fill level follows the rise the player reports, so the jar "grows" day by day.

### The journey (storybook)

- The 8 days are 8 chapters on a winding path, each feed a stepping stone (16 stones). Turning to the next day is a page turn.
- Each chapter has one short illustrated line ("Day 3: the first bubbles are waking up").
- The last stone opens the Bread quest.

### Check-in after each feed (10 seconds)

Big, tappable picture choices, no typing:

1. **Rise**: drag a rubber band up the jar to where it peaked (0 to 100%+, shown as "Kovi grew ×1.6").
2. **Bubbles**: none / a few / lots.
3. **Smell**: yeasty / sour / vinegar / nail polish (*assumption*: nail polish = very hungry, same advice as vinegar).
4. **Texture**: thick / like pancake batter / runny.
5. **Room temperature**: slider, 24 to 26 °C highlighted as Kovi's comfort zone.
6. Optional photo, saved on the device.

Kovi reacts right away, and the next feed card changes if needed (for example "Next feed: 75 g flour, Kovi is a bit runny").

### Rewards

- **Stars** for each feed done within the window (on time ±1 h = 3 stars, ±3 h = 2, later = 1). A late feed is never punished beyond fewer stars.
- **Streak** of on-time feeds, shown as a bubble chain.
- **Badges** (stickers in a sticker book): First feed, First bubbles, Night owl (a feed after 22:00), Cosy home (three check-ins at 24 to 26 °C), Doubled!, Rescue (fixed a runny or hungry Kovi), Patience (all 16 feeds), First loaf, Baker's week (fridge feed four weeks in a row).
- **Time-lapse**: at the end of the starter journey, the photos play as a flip-book.
- No points to buy anything, no ads, no social pressure.

### Bread quest

- A board-game track of the 11 steps, each a square with an illustration and a timer.
- Stretch and fold is a mini game: tap four times (one per side of the bowl) and the dough ball gets smoother after each round of 6.
- Scoring: pick a pattern (single ear, cross, wheat) before baking; it becomes the loaf's sticker.
- At the end: photo of the loaf, crumb rating (sticker), and the "First loaf" badge.

## 4. Notifications

> **Superseded 2026-12-03:** no push server for now. Reminders are Calendar events with alarms, added from the app (sections 9 and 11). The push design below is kept for a possible later version.

### What iPhone allows for a PWA (key finding)

- Web Push works on iOS and iPadOS 16.4+ only for apps added to the Home Screen, and only after the user taps a button to allow it.
- A web page **cannot schedule a local notification** for later (the Notification Triggers proposal was dropped). iOS also freezes PWAs in the background, as Géza found. So every reminder has to be **sent from a server at the right time**.
- This breaks Géza's "no backend" rule. Accepted (section 9): a tiny push sender only.

### Proposed approach: a tiny push sender

```
iPhone (installed PWA, GitHub Pages)
 ├─ IndexedDB: journey, check-ins, photos (never leave the phone)
 └─ push subscription ──► Cloudflare Worker (free tier)
                            ├─ KV: subscription + list of upcoming reminders (time, short text)
                            └─ Cron every minute: send what is due via Web Push (VAPID)
```

- The Worker stores only the push endpoint and the upcoming reminder times and texts. No names, no logs, no photos.
- When the player logs a feed, the app replaces the reminder list on the Worker. Reminders follow what actually happened, not the original plan.
- Free tier limits are far above one or two users (*check current Cloudflare limits*).
- Fallback with no server: "Add to Calendar" exports the next reminders as an .ics file with alarms. Works offline and reliably, but must be re-exported if times shift.
- Rejected: native app via Capacitor (needs a Mac build and $99/year, as in Géza); third-party push apps (another app and account).

### Feeding times

- During setup the player picks two feeding times 12 h apart (default 08:00 and 20:00). This keeps reminders out of the night.
- If a feed is late, the next one is not moved by the full delay. The app offers "back on schedule" (shorter gap, at least 8 h, *assumption*) or "shift my times".
- Quiet hours (default 22:30 to 07:00): no pushes, except an active bread quest step the player started.

### Reminder list

| When | Message (example) |
|---|---|
| Feed time | "Kovi is hungry! 🥣 50 g flour + 50 g water" |
| Feed + 1 h, not logged | "Kovi is still waiting… tummy rumbling" |
| 4 h after a feed | "Peek at Kovi: how high did it grow?" (rise check-in, optional) |
| Day 3 to 4 | "Look for the first bubbles today!" |
| Ready detected | "Kovi doubled! Ready for the Bread quest 🍞" |
| Bread quest | One push per step: levain ready, autolyse done, each of the 6 folds, proof done, oven to 230 °C, out of the oven, cool enough to cut |
| Fridge mode | Weekly "Kovi needs its Sunday snack" and "Take Kovi out tonight for Saturday's bake" |

Each push opens the app on the matching screen with the action button ready.

## 5. Screens

1. **Welcome.** Kovi in an empty jar, waving. "Let's grow a starter together." Button "Start".
2. **Get ready.** Shopping and kit list as stickers (jar, towel, flour, water, kitchen scale, spot at 24 to 26 °C). Feeding times picker. "Allow reminders" button (explains Add to Home Screen first if not installed).
3. **Today (home).** Big Kovi in the jar, its mood, a countdown ring to the next feed, one primary button "I fed Kovi". Day and chapter title. Tab bar.
4. **Feed.** Step-by-step card: clean jar, weigh 50 g old starter, add flour, add water, mix, cover. Each step ticks with a bounce. Done → check-in.
5. **Check-in.** The five picture questions plus photo. Kovi reacts.
6. **Journey.** The storybook path with stones, stars and chapter titles.
7. **Sticker book.** Badges, earned and greyed-out.
8. **Bread quest.** Planner ("When do you want bread?"), then the board-game track with live timers.
9. **Fridge mode.** Kovi asleep in a fridge with a scarf, next weekly feed, "Plan a bake".
10. **Help.** The article's tips as picture cards: vinegar smell, runny, collapsed or slow, mould (*assumption*: throw away and start again).
11. **Settings.** Feeding times, quiet hours, reminders on or off, calendar export, units, export and import (backup), reset journey.

Tab bar (Géza style floating pill): Today, Journey, Bake, Settings.

## 6. Architecture

- Same stack as Géza: **Svelte 5** (runes) + **TypeScript**, **Vite**, **vite-plugin-pwa**, **Vitest**, **Playwright**, **Biome**, GitHub Pages deploy with the same hardened workflow and strict CSP (add the Worker origin to `connect-src`).
- **Schedule engine** (pure TypeScript, fully unit-tested): from the journey state and the log, it computes the next actions and the reminder list. The UI and the Worker both just follow it.
- **Storage:** IndexedDB for journey, check-ins and photos; `navigator.storage.persist()`; export and import to a file.
- **Worker:** about 100 lines. Endpoints: `PUT /schedule` (subscription + reminders), `DELETE /schedule`. Cron sends due pushes. Requests signed with a per-device random secret so nobody else can change a schedule.
- **Animations:** CSS keyframes and SVG for Kovi (no animation library). Optionally Lottie only for confetti, if CSS isn't enough.
- No Claude in version 1. Later idea: "Is Kovi ready?" from a photo (section 10).

### Data model (sketch)

```ts
type Journey = {
  startedAt: string;          // ISO time of feed 1
  feedTimes: [string, string]; // "08:00", "20:00"
  phase: "starter" | "ready" | "bread" | "fridge";
  feeds: Feed[];
  bakes: Bake[];
  stars: number;
  badges: string[];
};
type Feed = {
  at: string;
  flourG: number;   // 50, or 75 to 100 when runny
  waterG: number;
  check?: { rise: number; bubbles: 0 | 1 | 2; smell: "yeasty" | "sour" | "vinegar" | "acetone";
            texture: "thick" | "batter" | "runny"; tempC?: number; photoId?: string };
};
type Bake = { plannedFor: string; steps: { id: string; startedAt?: string; doneAt?: string }[]; score?: string; photoId?: string };
```

## 7. Design: Géza's language, as a picture book

Keep everything that made Géza feel consistent, and add illustration and motion.

### Kept from Géza

- **Colours:** INK `#14130F`, BG `#F4F1EA` (now reads as book paper), MUTED `#6B675D`, LINE `#E6E1D6`, LIME `#D7F75B`, WHITE `#FFFFFF`.
- **Four accent colours,** new meanings: Feed orange `#FF6B3D`, Water blue `#5B86FF`, Flour yellow `#FFC83D`, Ready green `#34C791`. Each with a light tint for chips.
- **Fonts:** Bricolage Grotesque (display, heavy, tight tracking), Inter (body). Self-hosted.
- **Shapes:** white cards with large radius (28 px), INK pill primary buttons, LIME for highlights and active states, one primary action in a fixed bottom bar, floating dark pill tab bar with a lime active capsule.
- **Phone rules:** 390×844 artboards, 44 px tap targets, 16 px fields, safe areas, no sideways overflow.
- **Motion manners:** Géza's pop easing `cubic-bezier(0.34, 1.56, 0.64, 1)`, loaders that appear only after 250 ms, full `prefers-reduced-motion` support.

### Added for Kovi

- **Illustration:** flat SVG shapes like Géza's mix covers, but with 3 px INK outlines and slightly wobbly edges, like a picture book. Kovi is a round blob with big eyes, two dots for cheeks, in a glass jar.
- **Bigger type** on Today and Journey (display 44 to 56 px) and short, warm sentences.
- **Animations:** bubbles rising in the jar (speed follows Kovi's state), jar fill rising after a check-in, bounce on every tick, page turn between days, sticker "slap" with a wobble when a badge is earned, confetti for Doubled and First loaf, flour puff on "I fed Kovi", steam from the loaf.
- **Playful loader lines** in Géza's spirit: "Waking up the yeasties…", "Counting bubbles…", "Warming the oven…".
- **Sound:** off by default (*open question*).

### Design canvas

Design artifact "Kovi – design canvas": https://claude.ai/artifact/BRRxtk9LgdpkXxUrMoLr4L. 12 phone screens (390×844) on the Screens page; Kovi's 7 moods and the shared Kovi and TabBar components on the Kovi & parts page. Feed, Check-in, Bread quest and Settings are clickable. The canvas is the source of truth for the look.

## 8. Milestones

1. **Spike (go / no-go):** install a blank PWA on the iPhone, ask for notification permission, Worker cron sends a push 5 minutes later with the phone locked. Also test the .ics fallback. Decide on the notification path.
2. **Design canvas:** the 11 screens and Kovi's 7 states on a Design artifact, in Géza style, before any build (as in Géza).
3. **Starter core:** schedule engine with tests, Today, Feed, Check-in, Journey, local storage.
4. **Reminders:** subscription flow, Worker, reminder list sync, quiet hours, calendar export.
5. **Game layer:** Kovi's states and animations, stars, streak, sticker book, time-lapse.
6. **Bread quest:** planner, step timers, per-step pushes, fold mini game, scoring.
7. **Fridge mode and polish:** weekly reminders, help cards, export and import, Playwright screen and layout tests, a real 8-day starter run.

## 9. Decisions (confirmed 2026-12-03)

1. ~~Reminder server~~ **Changed 2026-12-03: pure PWA, no server.** Reminders are Calendar events with alarms (.ics), added with one tap. Web Push may come back later if needed.
2. **Language: English** only.
3. **Name: Kovi**, for both the app and the character.
4. **Single user** for now: one player, one journey, one device. No accounts.
5. **Fixed feeding times**, default 08:00 and 20:00, with "back on schedule" or "shift my times" after a late feed.
6. **PWA, like Géza.** Installed from GitHub Pages via Add to Home Screen. A native app is not planned for now.

## 10. Risks and later ideas

- iOS Web Push needs real-device testing (installed PWA, permission, locked screen, Focus modes). Spike first.
- Flour and kitchens differ: 8 days is a guide. Readiness comes from check-ins, not the calendar, and the journey can add bonus days without failing.
- Check-ins are self-reported, so stars must never feel like a test.
- Browser storage can be wiped: persistent storage plus export.
- Later: "Is Kovi ready?" by sending a photo to Claude (each user's own key, as in Géza); discard recipes (pancakes, crackers) as side quests; a shared family jar; Apple Watch-style compact notification text.

## 11. Status (2026-12-03)

Built after the design canvas was approved, then the push server was dropped at the user's request (pure PWA for now):

- `src/engine.ts`: schedule (fixed mealtimes, 8 h minimum gap, weekly in the fridge), stars, streak, moods, check-in reactions, badges, bread plan and timers, Calendar events (`calendar()` + `toIcs()`). 25 unit tests.
- Reminders: one tap exports an .ics. Starter: two daily repeating events (breakfast, dinner) until the end of the week plus 3 spare days. Bread quest: one event per remaining step and fold round, plus preheat. Fridge: weekly. Same event ids, so re-adding updates them.
- App: 10 screens in Svelte 5 matching the canvas, Kovi as an animated SVG component (Reduce Motion respected), service worker for offline use, photo flip-book, backup export and import.
- Playwright: every screen on an iPhone-size viewport, the Calendar file, and the production build under the strict CSP.

Decisions taken while building:

- Fold rounds are timed from the last round done, not from the start of the step.
- Preheat reminder 30 min before the proof ends (*assumption*: not in the recipe).
- After the first loaf Kovi goes to fridge mode; Settings can switch back to daily feeds.

Not verified yet: the Calendar import from the Home Screen app on a real iPhone.
