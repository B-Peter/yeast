import type { Page } from "@playwright/test";
import {
  type Check,
  feedPlan,
  finishStep,
  HOUR,
  type Journey,
  logCheck,
  logFeed,
  newJourney,
  planBake,
  startStep,
} from "../src/engine.js";

export const ok: Check = { rise: 1.5, bubbles: 1, smell: "yeasty", texture: "batter", tempC: 25 };

/** A journey with `n` feeds at the usual times, the last one `ago` ms before `now`. */
export function journey(now: number, n: number, check: Check = ok, ago = 3 * HOUR): Journey {
  let j: Journey = { ...newJourney(), kit: ["jar", "towel", "flour", "water", "scale", "warm"] };
  for (let i = n - 1; i >= 0; i--) {
    const at = now - ago - i * 12 * HOUR;
    j = logFeed(j, at, feedPlan(j));
    j = logCheck(j, check, at + 2 * HOUR);
  }
  return j;
}

export function baking(now: number): Journey {
  let j = journey(now, 15, { ...ok, rise: 2.1, bubbles: 2 });
  let b = planBake(now + 10 * HOUR);
  b = startStep(b, now - 7 * HOUR);
  for (let i = 0; i < 4; i++) b = finishStep(b, now - 20 * 60_000);
  b = { ...b, folds: 2 };
  j = { ...j, bake: b };
  return j;
}

/** Writes the journey into IndexedDB and reloads the app on `hash`. */
export async function seed(page: Page, j: Journey | null, hash = "#/"): Promise<void> {
  await page.goto("./");
  await page.evaluate(async (data) => {
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open("kovi", 1);
      req.onupgradeneeded = () => {
        req.result.createObjectStore("kv");
        req.result.createObjectStore("photos");
      };
      req.onsuccess = () => {
        const tx = req.result.transaction("kv", "readwrite");
        if (data) tx.objectStore("kv").put(data, "journey");
        else tx.objectStore("kv").delete("journey");
        tx.oncomplete = () => {
          req.result.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    });
  }, j);
  await page.goto(`./${hash}`);
  await page.reload();
}
