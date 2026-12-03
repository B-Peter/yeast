// App state: the journey (saved to IndexedDB on every change), the current
// screen (from the URL hash) and a clock that ticks so countdowns move.

import { addToCalendar } from "./calendar.js";
import {
  type BadgeDef,
  type Check,
  feedPlan,
  finishBake,
  type Journey,
  logCheck,
  logFeed,
  newBadges,
  newJourney,
} from "./engine.js";
import { get, set } from "./store.js";

export type Route =
  | "welcome"
  | "ready"
  | "today"
  | "feed"
  | "check"
  | "journey"
  | "stickers"
  | "bake"
  | "help"
  | "settings";

const ROUTES: Route[] = [
  "welcome",
  "ready",
  "today",
  "feed",
  "check",
  "journey",
  "stickers",
  "bake",
  "help",
  "settings",
];

function parse(hash: string): Route {
  const name = hash.replace(/^#\/?/, "").split("?")[0] ?? "";
  return (ROUTES as string[]).includes(name) ? (name as Route) : "today";
}

class App {
  ready = $state(false);
  j = $state<Journey>(newJourney());
  route = $state<Route>("today");
  now = $state(Date.now());
  toast = $state<{ text: string; kind: "ok" | "error" } | null>(null);
  /** Badges just earned, shown one by one as a sticker slap. */
  stickers = $state<BadgeDef[]>([]);

  async init(): Promise<void> {
    const saved = await get<Journey>("journey").catch(() => undefined);
    if (saved)
      this.j = { ...newJourney(), ...saved, settings: { ...newJourney().settings, ...saved.settings } };
    this.route = parse(location.hash);
    window.addEventListener("hashchange", () => {
      this.route = parse(location.hash);
      window.scrollTo(0, 0);
    });
    // A tapped notification while the app is open.
    navigator.serviceWorker?.addEventListener(
      "message",
      (e: MessageEvent<{ type?: string; url?: string }>) => {
        if (e.data?.type === "open" && e.data.url) location.hash = e.data.url;
      },
    );
    setInterval(() => (this.now = Date.now()), 15_000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") this.now = Date.now();
    });
    this.ready = true;
  }

  go(route: Route): void {
    location.hash = `#/${route === "today" ? "" : route}`;
  }

  /** The screen to show: the welcome flow until the first feed. */
  get screen(): Route {
    if (this.j.phase === "setup" && !["ready", "feed", "help", "settings"].includes(this.route)) {
      return "welcome";
    }
    return this.route;
  }

  async save(next: Journey): Promise<void> {
    const before = this.j;
    this.j = next;
    const fresh = newBadges(before, next);
    if (fresh.length) this.stickers = [...this.stickers, ...fresh];
    try {
      await set("journey", $state.snapshot(this.j));
    } catch {
      this.notify("Couldn't save on this phone. Is storage full?", "error");
    }
  }

  feed(): Promise<void> {
    this.now = Date.now();
    return this.save(logFeed(this.j, this.now, feedPlan(this.j)));
  }

  check(c: Check): Promise<void> {
    return this.save(logCheck(this.j, c, Date.now()));
  }

  finishBake(): Promise<void> {
    return this.save(finishBake(this.j, Date.now()));
  }

  notify(text: string, kind: "ok" | "error" = "ok", ms = 3500): void {
    this.toast = { text, kind };
    const t = this.toast;
    setTimeout(() => {
      if (this.toast === t) this.toast = null;
    }, ms);
  }

  /** Hands the current reminders to the phone's Calendar. */
  calendar(): void {
    const n = addToCalendar($state.snapshot(this.j));
    if (n === 0) this.notify("Nothing to remind you of right now.", "error");
    else this.notify("Now tap “Add All” to put Kovi's reminders in your Calendar.", "ok", 6000);
  }
}

export const app = new App();
