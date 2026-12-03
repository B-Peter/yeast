// Kovi's rules, as pure functions of the journey and the clock.
// Everything the screens show and every reminder the phone gets comes from
// here, so it is all covered by unit tests (test/engine.test.ts).
//
// Recipe (Hóvége): 50 g starter + 50 g flour + 50 g water every 12 h for
// about 7 to 8 days, at 24 to 26 °C. Ready when doubled and full of bubbles.

export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

export type Smell = "yeasty" | "sour" | "vinegar" | "acetone";
export type Texture = "thick" | "batter" | "runny";
export type Mood = "sleepy" | "happy" | "hungry" | "cold" | "runny" | "bubbly" | "strong";

export interface Check {
  /** How high Kovi peaked, as a multiple of the level after feeding (1 = no rise, 2 = doubled). */
  rise: number;
  bubbles: 0 | 1 | 2;
  smell: Smell;
  texture: Texture;
  tempC: number;
  photoId?: string;
}

export interface Feed {
  at: number;
  flourG: number;
  waterG: number;
  /** When this feed was due, for stars (undefined for the very first feed). */
  dueAt?: number;
  stars: 1 | 2 | 3;
  /** Fed while in fridge mode (weekly snack). */
  fridge?: boolean;
  check?: Check;
}

export interface Settings {
  breakfast: string; // "08:00"
  dinner: string; // "20:00"
}

export interface BakeStep {
  id: StepId;
  startedAt?: number;
  doneAt?: number;
}

export interface Bake {
  /** When the loaf should be ready (cooled). */
  plannedFor: number;
  steps: BakeStep[];
  folds: number;
  /** When the last round of folds was done; the next one is 30 min later. */
  lastFoldAt?: number;
  score?: ScorePattern;
  finishedAt?: number;
}

export type ScorePattern = "ear" | "cross" | "wheat";

export interface Journey {
  phase: "setup" | "starter" | "fridge";
  kit: string[];
  settings: Settings;
  feeds: Feed[];
  /** When Kovi was first seen doubled and bubbly. */
  readyAt?: number;
  bake?: Bake;
  loaves: { at: number; score?: ScorePattern; photoId?: string }[];
  /** Badge id → when it was earned. */
  badges: Record<string, number>;
}

export const STARTER_FEEDS = 16;
export const BASE = { starterG: 50, flourG: 50, waterG: 50 };

export function newJourney(): Journey {
  return {
    phase: "setup",
    kit: [],
    settings: {
      breakfast: "08:00",
      dinner: "20:00",
    },
    feeds: [],
    loaves: [],
    badges: {},
  };
}

// ---------------------------------------------------------------- time

/** Minutes since midnight for "HH:MM". */
export function hm(text: string): number {
  const [h = "0", m = "0"] = text.split(":");
  return Number(h) * 60 + Number(m);
}

/** The local timestamp of a clock time on the day of `day`. */
export function atClock(day: number, clock: string): number {
  const d = new Date(day);
  d.setHours(0, 0, 0, 0);
  const mins = hm(clock);
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d.getTime();
}

/** Feeding slots (breakfast and dinner) from `from` on, in order. */
export function slotsAfter(from: number, s: Settings, count: number): number[] {
  const out: number[] = [];
  const clocks = [s.breakfast, s.dinner].sort((x, y) => hm(x) - hm(y));
  let day = from;
  for (let guard = 0; out.length < count && guard < count + 3; guard++) {
    for (const c of clocks) {
      const t = atClock(day, c);
      if (t > from && out.length < count) out.push(t);
    }
    day += DAY;
  }
  return out;
}

/** The shortest gap between two feeds before the next slot is skipped. */
export const MIN_GAP = 8 * HOUR;
export const FRIDGE_GAP = 7 * DAY;

/** When the next feed is due, or undefined before the first feed. */
export function nextDue(j: Journey): number | undefined {
  const last = j.feeds.at(-1);
  if (!last) return undefined;
  if (j.phase === "fridge") {
    // Weekly snack, at breakfast time one week after the last feed.
    return atClock(last.at + FRIDGE_GAP, j.settings.breakfast);
  }
  return slotsAfter(last.at + MIN_GAP, j.settings, 1)[0];
}

export function starsFor(at: number, dueAt: number | undefined): 1 | 2 | 3 {
  if (dueAt === undefined) return 3;
  const off = Math.abs(at - dueAt);
  if (off <= HOUR) return 3;
  if (off <= 3 * HOUR) return 2;
  return 1;
}

// ---------------------------------------------------------------- feeding

export interface FeedPlan {
  starterG: number;
  flourG: number;
  waterG: number;
  /** Why the amounts differ from 50/50/50, if they do. */
  why?: string;
}

/** What to put in the jar at the next feed. */
export function feedPlan(j: Journey): FeedPlan {
  const lastCheck = latestCheck(j);
  if (lastCheck?.texture === "runny") {
    return { ...BASE, flourG: 75, why: "Kovi was runny: 1.5× flour (up to 100 g if still runny)." };
  }
  return { ...BASE };
}

export function latestCheck(j: Journey): Check | undefined {
  for (let i = j.feeds.length - 1; i >= 0; i--) {
    const c = j.feeds[i]?.check;
    if (c) return c;
  }
  return undefined;
}

export function starterFeeds(j: Journey): Feed[] {
  return j.feeds.filter((f) => !f.fridge);
}

/** Day of the starter journey, 1 to 8 (bonus days count on past 8). */
export function dayNumber(j: Journey): number {
  return Math.floor(Math.max(starterFeeds(j).length - 1, 0) / 2) + 1;
}

export function isReady(c: Check | undefined): boolean {
  return !!c && c.rise >= 2 && c.bubbles === 2;
}

export function totalStars(j: Journey): number {
  return j.feeds.reduce((n, f) => n + f.stars, 0);
}

/** Consecutive 3-star feeds, counting back from the last one. */
export function streak(j: Journey): number {
  let n = 0;
  for (let i = j.feeds.length - 1; i >= 0 && j.feeds[i]?.stars === 3; i--) n++;
  return n;
}

export const CHAPTERS = [
  "Hello Kovi",
  "Sleepy jar",
  "First bubbles",
  "A bit sour",
  "Rising up",
  "Bubble party",
  "Almost there",
  "Doubled!",
];

export function chapterTitle(day: number): string {
  return CHAPTERS[Math.min(day, CHAPTERS.length) - 1] ?? "Bonus day";
}

// ---------------------------------------------------------------- mood

export const OVERDUE = 30 * MIN;

export function mood(j: Journey, now: number): Mood {
  if (j.phase === "fridge") {
    const due = nextDue(j);
    return due !== undefined && now > due + OVERDUE ? "hungry" : "sleepy";
  }
  if (j.readyAt) return "strong";
  if (j.feeds.length === 0) return "happy";
  const due = nextDue(j);
  const c = latestCheck(j);
  if ((due !== undefined && now > due + OVERDUE) || c?.smell === "vinegar" || c?.smell === "acetone") {
    return "hungry";
  }
  if (c && c.tempC < 24) return "cold";
  if (c?.texture === "runny") return "runny";
  if (c?.bubbles === 2) return "bubbly";
  if (!c || c.bubbles === 0 || starterFeeds(j).length < 4) return "sleepy";
  return "happy";
}

export const MOOD_LINE: Record<Mood, string> = {
  sleepy: "Zzz… still waking up.",
  happy: "I feel good today!",
  hungry: "My tummy is rumbling!",
  cold: "Brrr, find me a warmer spot?",
  runny: "I'm a bit runny. More flour next time?",
  bubbly: "I'm warm and full of bubbles!",
  strong: "I doubled! Let's bake bread!",
};

/** Kovi's answer to a check-in, shown right away. */
export function reaction(c: Check): { mood: Mood; text: string } {
  if (c.smell === "vinegar" || c.smell === "acetone") {
    return { mood: "hungry", text: "Vinegary means hungry. Feed on time!" };
  }
  if (isReady(c)) return { mood: "strong", text: "Doubled and bubbly. I'm ready!" };
  if (c.tempC < 24) return { mood: "cold", text: "A bit chilly. Find me 24–26 °C." };
  if (c.texture === "runny") return { mood: "runny", text: "Too runny: next feed 75–100 g flour." };
  if (c.bubbles === 2) return { mood: "bubbly", text: "So many bubbles!" };
  if (c.bubbles === 0) return { mood: "sleepy", text: "Still waking up. That's fine." };
  return { mood: "happy", text: "Yum, thank you!" };
}

// ---------------------------------------------------------------- actions

/** Log a feed. Returns a new journey; never mutates. */
export function logFeed(j: Journey, at: number, plan: FeedPlan): Journey {
  const dueAt = nextDue(j);
  const feed: Feed = {
    at,
    flourG: plan.flourG,
    waterG: plan.waterG,
    dueAt,
    stars: starsFor(at, dueAt),
    ...(j.phase === "fridge" ? { fridge: true } : {}),
  };
  const next: Journey = { ...j, phase: j.phase === "setup" ? "starter" : j.phase, feeds: [...j.feeds, feed] };
  return withBadges(next, at);
}

/** Attach a check-in to the last feed. */
export function logCheck(j: Journey, check: Check, at: number): Journey {
  const feeds = j.feeds.slice();
  const last = feeds.at(-1);
  if (!last) return j;
  feeds[feeds.length - 1] = { ...last, check };
  let next: Journey = { ...j, feeds };
  if (!next.readyAt && j.phase === "starter" && isReady(check)) next = { ...next, readyAt: at };
  return withBadges(next, at);
}

export function toFridge(j: Journey): Journey {
  return { ...j, phase: "fridge" };
}

// ---------------------------------------------------------------- badges

export interface BadgeDef {
  id: string;
  name: string;
  how: string;
}

export const BADGES: BadgeDef[] = [
  { id: "first-feed", name: "First feed", how: "Fed Kovi once" },
  { id: "first-bubbles", name: "First bubbles", how: "Saw bubbles" },
  { id: "night-owl", name: "Night owl", how: "Fed after 22:00" },
  { id: "cosy", name: "Cosy home", how: "3 check-ins at 24–26 °C" },
  { id: "rescue", name: "Rescue", how: "Fixed a hungry or runny Kovi" },
  { id: "doubled", name: "Doubled!", how: "Kovi grew ×2" },
  { id: "patience", name: "Patience", how: "All 16 feeds" },
  { id: "first-loaf", name: "First loaf", how: "Baked your bread" },
  { id: "bakers-month", name: "Baker's month", how: "4 weekly fridge feeds" },
];

function troubled(c: Check | undefined): boolean {
  return !!c && (c.smell === "vinegar" || c.smell === "acetone" || c.texture === "runny");
}

/** Every badge the journey has earned, by its own data. */
export function earned(j: Journey): string[] {
  const out: string[] = [];
  const checks = j.feeds.map((f) => f.check).filter((c): c is Check => !!c);
  if (j.feeds.length > 0) out.push("first-feed");
  if (checks.some((c) => c.bubbles > 0)) out.push("first-bubbles");
  if (j.feeds.some((f) => new Date(f.at).getHours() >= 22)) out.push("night-owl");
  if (checks.filter((c) => c.tempC >= 24 && c.tempC <= 26).length >= 3) out.push("cosy");
  const withChecks = j.feeds.filter((f) => f.check);
  for (let i = 1; i < withChecks.length; i++) {
    if (troubled(withChecks[i - 1]?.check) && !troubled(withChecks[i]?.check)) {
      out.push("rescue");
      break;
    }
  }
  if (j.readyAt) out.push("doubled");
  if (starterFeeds(j).length >= STARTER_FEEDS) out.push("patience");
  if (j.loaves.length > 0) out.push("first-loaf");
  if (j.feeds.filter((f) => f.fridge).length >= 4) out.push("bakers-month");
  return out;
}

/** Adds newly earned badges with the time they were earned. */
export function withBadges(j: Journey, at: number): Journey {
  const fresh = earned(j).filter((id) => !(id in j.badges));
  if (fresh.length === 0) return j;
  const badges = { ...j.badges };
  for (const id of fresh) badges[id] = at;
  return { ...j, badges };
}

/** Badges earned between two versions of the journey, for the sticker animation. */
export function newBadges(before: Journey, after: Journey): BadgeDef[] {
  return BADGES.filter((b) => b.id in after.badges && !(b.id in before.badges));
}

// ---------------------------------------------------------------- bread

export type StepId =
  | "levain"
  | "autolyse"
  | "starter"
  | "salt"
  | "fold"
  | "shape"
  | "proof"
  | "score"
  | "bake250"
  | "bake230"
  | "cool";

export interface StepDef {
  id: StepId;
  title: string;
  how: string;
  /** How long the step takes before the next one can start. */
  minutes: number;
  /** A timer runs (and a reminder fires) at the end of this step. */
  timed: boolean;
  done: string; // reminder title when the timer ends
}

export const FOLDS = 6;
export const FOLD_EVERY = 30;

export const STEPS: StepDef[] = [
  {
    id: "levain",
    title: "Levain",
    how: "1 tbsp Kovi + 75 g flour + 75 g water. Cover, leave at room temperature.",
    minutes: 12 * 60,
    timed: true,
    done: "The levain is ready",
  },
  {
    id: "autolyse",
    title: "Autolyse",
    how: "500 g flour + 320 ml lukewarm water. Mix, cover, rest.",
    minutes: 120,
    timed: true,
    done: "Autolyse done: add the starter",
  },
  {
    id: "starter",
    title: "Add starter",
    how: "Add 150 g of the levain and knead for 4 minutes.",
    minutes: 4,
    timed: true,
    done: "Kneading done: add the salt",
  },
  {
    id: "salt",
    title: "Add salt",
    how: "Add 10 g salt and knead for 2 more minutes.",
    minutes: 2,
    timed: true,
    done: "Salt is in: start the folds",
  },
  {
    id: "fold",
    title: "Stretch & fold",
    how: "Every 30 minutes for 3 hours: stretch each side up and fold it over.",
    minutes: FOLDS * FOLD_EVERY,
    timed: true,
    done: "Folds done: time to shape",
  },
  {
    id: "shape",
    title: "Shape",
    how: "Turn the dough out and shape it into a tight ball or oval.",
    minutes: 10,
    timed: false,
    done: "",
  },
  {
    id: "proof",
    title: "Final proof",
    how: "Cover and let it rise for 1 to 2 hours.",
    minutes: 90,
    timed: true,
    done: "Proof done: score and bake",
  },
  {
    id: "score",
    title: "Score",
    how: "Cut the top with a sharp blade so the loaf can open up.",
    minutes: 5,
    timed: false,
    done: "",
  },
  {
    id: "bake250",
    title: "Bake at 250 °C",
    how: "Into the hot oven at 250 °C for 25 minutes.",
    minutes: 25,
    timed: true,
    done: "Turn the oven down to 230 °C",
  },
  {
    id: "bake230",
    title: "Bake at 230 °C",
    how: "Lower to 230 °C and bake 20 minutes more.",
    minutes: 20,
    timed: true,
    done: "Out of the oven!",
  },
  {
    id: "cool",
    title: "Cool",
    how: "Let it cool on a rack before cutting (about an hour).",
    minutes: 60,
    timed: true,
    done: "Cool enough to cut. Enjoy!",
  },
];

export function stepDef(id: StepId): StepDef {
  const s = STEPS.find((x) => x.id === id);
  if (!s) throw new Error(`unknown step ${id}`);
  return s;
}

export const BAKE_MINUTES = STEPS.reduce((n, s) => n + s.minutes, 0);
/** Oven needs heating before baking (an assumption, not in the recipe). */
export const PREHEAT = 30;

/** When to start the levain so bread is ready at `ready`. */
export function bakeStart(ready: number): number {
  return ready - BAKE_MINUTES * MIN;
}

export function planBake(ready: number): Bake {
  return { plannedFor: ready, steps: STEPS.map((s) => ({ id: s.id })), folds: 0 };
}

/** Index of the step in progress (or next to start). */
export function currentStep(b: Bake): number {
  const i = b.steps.findIndex((s) => !s.doneAt);
  return i === -1 ? b.steps.length : i;
}

export function startStep(b: Bake, at: number): Bake {
  const i = currentStep(b);
  const steps = b.steps.map((s, k) => (k === i && !s.startedAt ? { ...s, startedAt: at } : s));
  return { ...b, steps };
}

/** Finish the current step and start the next one at the same moment. */
export function finishStep(b: Bake, at: number): Bake {
  const i = currentStep(b);
  const steps = b.steps.map((s, k) => {
    if (k === i) return { ...s, startedAt: s.startedAt ?? at, doneAt: at };
    if (k === i + 1) return { ...s, startedAt: at };
    return s;
  });
  const done = i >= b.steps.length - 1;
  return { ...b, steps, ...(done ? { finishedAt: at } : {}) };
}

export function addFold(b: Bake, at: number): Bake {
  return { ...b, folds: Math.min(b.folds + 1, FOLDS), lastFoldAt: at };
}

/** When the next round of folds is due. */
function nextFold(b: Bake, startedAt: number): number {
  return (b.lastFoldAt ?? startedAt) + FOLD_EVERY * MIN;
}

/** When the running step's timer ends (undefined if not started or untimed). */
export function stepEnds(b: Bake): number | undefined {
  const i = currentStep(b);
  const s = b.steps[i];
  if (!s?.startedAt) return undefined;
  const def = stepDef(s.id);
  if (!def.timed) return undefined;
  if (def.id === "fold") return nextFold(b, s.startedAt);
  return s.startedAt + def.minutes * MIN;
}

/** Projected start time of every step, from what is done so far. */
export function projectSteps(b: Bake): number[] {
  const out: number[] = [];
  let t = bakeStart(b.plannedFor);
  for (const s of b.steps) {
    if (s.startedAt) t = s.startedAt;
    out.push(t);
    t = s.doneAt ?? t + stepDef(s.id).minutes * MIN;
  }
  return out;
}

export function finishBake(j: Journey, at: number): Journey {
  if (!j.bake) return j;
  const loaf = { at, ...(j.bake.score ? { score: j.bake.score } : {}) };
  const next: Journey = { ...j, bake: undefined, loaves: [...j.loaves, loaf], phase: "fridge" };
  return withBadges(next, at);
}

// ---------------------------------------------------------------- calendar
//
// Kovi is a plain web app: iOS can't let it schedule a notification for
// later. The phone's own Calendar can, so reminders are calendar events with
// an alarm. Mealtimes are fixed, so two repeating events cover the whole
// starter week; the bread quest and the fridge snack are added the same way.

export interface CalEvent {
  start: number;
  title: string;
  body: string;
  uid: string;
  /** Repeats, e.g. "FREQ=DAILY;COUNT=8". */
  rrule?: string;
}

function mealName(at: number, s: Settings): string {
  const d = new Date(at);
  const mins = d.getHours() * 60 + d.getMinutes();
  return mins === hm(s.breakfast) ? "Breakfast" : mins === hm(s.dinner) ? "Dinner" : "Snack";
}

/** Extra days of feeds beyond the plan, for slow starters and the days until the bake. */
export const SPARE_DAYS = 3;

/** The events to add to the phone's calendar now, for the current phase. */
export function calendar(j: Journey, now: number): CalEvent[] {
  const s = j.settings;
  if (j.bake && !j.bake.finishedAt) return bakeEvents(j.bake, now);
  if (j.phase === "fridge") {
    const due = nextDue(j) ?? atClock(now + DAY, s.breakfast);
    return [
      {
        start: due,
        title: "Kovi's weekly snack",
        body: "Take Kovi out, keep 50 g, feed 50 g flour + 50 g water, back in the fridge.",
        uid: "kovi-fridge",
        rrule: "FREQ=WEEKLY;COUNT=26",
      },
    ];
  }
  // Starter: the next breakfast and dinner, repeating daily to the end of the week.
  const left = Math.max(STARTER_FEEDS - starterFeeds(j).length, 0);
  const days = Math.ceil(left / 2) + SPARE_DAYS;
  const from = nextDue(j) ?? now;
  const first = nextDue(j) !== undefined ? [from, ...slotsAfter(from, s, 1)] : slotsAfter(from, s, 2);
  const plan = feedPlan(j);
  return first.map((start) => ({
    start,
    title: `${mealName(start, s)} for Kovi!`,
    body: `${plan.starterG} g Kovi + ${plan.flourG} g flour + ${plan.waterG} g water. Then tap “I fed Kovi” in the app.`,
    uid: `kovi-${mealName(start, s).toLowerCase()}`,
    rrule: `FREQ=DAILY;COUNT=${days}`,
  }));
}

function bakeEvents(b: Bake, now: number): CalEvent[] {
  const starts = projectSteps(b);
  const cur = currentStep(b);
  const out: CalEvent[] = [];
  STEPS.forEach((def, i) => {
    if (i < cur) return; // already done
    const start = starts[i] ?? 0;
    if (i === 0) {
      out.push({
        start,
        title: "Bread quest starts now",
        body: "Make the levain: 1 tbsp Kovi + 75 g flour + 75 g water.",
        uid: "kovi-bake-start",
      });
    }
    if (def.id === "fold") {
      const first = i === cur && b.steps[i]?.startedAt ? nextFold(b, start) : start + FOLD_EVERY * MIN;
      const done = i === cur ? b.folds : 0;
      for (let k = done + 1; k <= FOLDS; k++) {
        out.push({
          start: first + (k - done - 1) * FOLD_EVERY * MIN,
          title: k === FOLDS ? "Last fold, then shape" : `Fold round ${k} of ${FOLDS}`,
          body: "Stretch and fold all four sides.",
          uid: `kovi-bake-fold-${k}`,
        });
      }
      return;
    }
    if (!def.timed || def.minutes < 10) return;
    const end = start + def.minutes * MIN;
    const next = STEPS[i + 1];
    out.push({
      start: end,
      title: def.done,
      body: next ? `Next: ${next.title}. ${next.how}` : "Your loaf is done.",
      uid: `kovi-bake-${def.id}`,
    });
    if (def.id === "proof") {
      out.push({
        start: end - PREHEAT * MIN,
        title: "Heat the oven to 250 °C",
        body: "The loaf goes in when the proof is done.",
        uid: "kovi-bake-preheat",
      });
    }
  });
  return out.filter((e) => e.start > now).sort((a, b) => a.start - b.start);
}

/** Local "floating" time, so events stay at the same clock time on the phone. */
function icsTime(t: number): string {
  const d = new Date(t);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
}

function icsText(s: string): string {
  return s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
}

/** An .ics file with one event, and an alarm at its start, per entry. */
export function toIcs(list: CalEvent[], now: number): string {
  const stamp = new Date(now)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kovi//Sourdough//EN", "CALSCALE:GREGORIAN"];
  for (const e of list) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}@kovi`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsTime(e.start)}`,
      `DTEND:${icsTime(e.start + 10 * MIN)}`,
      ...(e.rrule ? [`RRULE:${e.rrule}`] : []),
      `SUMMARY:${icsText(e.title)}`,
      `DESCRIPTION:${icsText(e.body)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsText(e.title)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return `${lines.join("\r\n")}\r\n`;
}
