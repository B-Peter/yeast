import { describe, expect, it } from "vitest";
import {
  addFold,
  BAKE_MINUTES,
  bakeStart,
  type Check,
  calendar,
  currentStep,
  dayNumber,
  earned,
  feedPlan,
  finishBake,
  finishStep,
  HOUR,
  type Journey,
  logCheck,
  logFeed,
  MIN,
  mood,
  newBadges,
  newJourney,
  nextDue,
  planBake,
  projectSteps,
  reaction,
  STEPS,
  starsFor,
  stepEnds,
  streak,
  toIcs,
} from "../src/engine.js";

const at = (d: number, h: number, m = 0) => new Date(2026, 11, d, h, m).getTime();
const ok: Check = { rise: 1.4, bubbles: 1, smell: "yeasty", texture: "batter", tempC: 25 };

function fed(times: number[], j: Journey = newJourney()): Journey {
  return times.reduce((acc, t) => logFeed(acc, t, feedPlan(acc)), j);
}

describe("schedule", () => {
  it("first feed starts the journey and has no due time", () => {
    const j = fed([at(3, 14)]);
    expect(j.phase).toBe("starter");
    expect(j.feeds[0]?.dueAt).toBeUndefined();
    expect(j.feeds[0]?.stars).toBe(3);
  });

  it("next feed is the next mealtime at least 8 h later", () => {
    expect(nextDue(fed([at(3, 8)]))).toBe(at(3, 20));
    // Fed at 14:00 on day 1: dinner at 20:00 is only 6 h later, so breakfast.
    expect(nextDue(fed([at(3, 14)]))).toBe(at(4, 8));
    // A late breakfast at 11:00 still gets dinner (9 h).
    expect(nextDue(fed([at(3, 11)]))).toBe(at(3, 20));
    expect(nextDue(fed([at(3, 20, 30)]))).toBe(at(4, 8));
  });

  it("stars reward feeding near the due time", () => {
    expect(starsFor(at(3, 20, 40), at(3, 20))).toBe(3);
    expect(starsFor(at(3, 22), at(3, 20))).toBe(2);
    expect(starsFor(at(4, 1), at(3, 20))).toBe(1);
    const j = fed([at(3, 8), at(3, 20, 10), at(4, 10)]);
    expect(j.feeds.map((f) => f.stars)).toEqual([3, 3, 2]);
    expect(streak(j)).toBe(0);
    expect(streak(fed([at(4, 20)], j))).toBe(1);
  });

  it("counts days two feeds at a time", () => {
    expect(dayNumber(newJourney())).toBe(1);
    expect(dayNumber(fed([at(3, 8), at(3, 20)]))).toBe(1);
    expect(dayNumber(fed([at(3, 8), at(3, 20), at(4, 8)]))).toBe(2);
  });

  it("fridge feeds are weekly at breakfast time", () => {
    let j = fed([at(3, 8)]);
    j = { ...j, phase: "fridge" };
    expect(nextDue(j)).toBe(at(10, 8));
  });
});

describe("feeding advice", () => {
  it("runny means 1.5x flour next time", () => {
    const j = logCheck(fed([at(3, 8)]), { ...ok, texture: "runny" }, at(3, 12));
    expect(feedPlan(j).flourG).toBe(75);
    expect(feedPlan(j).why).toMatch(/runny/);
  });

  it("vinegar smell makes Kovi hungry", () => {
    const j = logCheck(fed([at(3, 8)]), { ...ok, smell: "vinegar" }, at(3, 12));
    expect(mood(j, at(3, 12))).toBe("hungry");
    expect(reaction({ ...ok, smell: "vinegar" }).mood).toBe("hungry");
  });

  it("moods follow the check-in and the clock", () => {
    const j = fed([at(3, 8), at(3, 20), at(4, 8), at(4, 20)]);
    expect(mood(j, at(4, 21))).toBe("sleepy"); // no check yet
    expect(mood(logCheck(j, ok, at(4, 22)), at(4, 22))).toBe("happy");
    expect(mood(logCheck(j, { ...ok, tempC: 21 }, at(4, 22)), at(4, 22))).toBe("cold");
    expect(mood(logCheck(j, { ...ok, bubbles: 2 }, at(4, 22)), at(4, 22))).toBe("bubbly");
    expect(mood(logCheck(j, ok, at(4, 22)), at(5, 9))).toBe("hungry"); // due 08:00, 1 h late
  });

  it("doubled and bubbly means ready", () => {
    const j = logCheck(fed([at(3, 8)]), { ...ok, rise: 2.1, bubbles: 2 }, at(3, 12));
    expect(j.readyAt).toBe(at(3, 12));
    expect(mood(j, at(3, 13))).toBe("strong");
    expect(j.badges.doubled).toBe(at(3, 12));
  });
});

describe("badges", () => {
  it("are earned once and remembered", () => {
    const before = newJourney();
    const after = fed([at(3, 22, 30)]);
    expect(newBadges(before, after).map((b) => b.id)).toEqual(["first-feed", "night-owl"]);
    const later = fed([at(4, 8)], after);
    expect(later.badges["first-feed"]).toBe(at(3, 22, 30));
  });

  it("rescue: a troubled check followed by a good one", () => {
    let j = logCheck(fed([at(3, 8)]), { ...ok, texture: "runny" }, at(3, 12));
    expect(earned(j)).not.toContain("rescue");
    j = logCheck(fed([at(3, 20)], j), ok, at(3, 23));
    expect(earned(j)).toContain("rescue");
  });

  it("cosy needs three check-ins at 24 to 26 °C", () => {
    let j = newJourney();
    for (const t of [at(3, 8), at(3, 20), at(4, 8)]) j = logCheck(fed([t], j), ok, t + HOUR);
    expect(earned(j)).toContain("cosy");
  });
});

describe("calendar reminders", () => {
  it("before the first feed: both mealtimes, daily, for the week plus spare days", () => {
    const ev = calendar(newJourney(), at(3, 9));
    expect(ev.map((e) => e.start)).toEqual([at(3, 20), at(4, 8)]);
    expect(ev[0]).toMatchObject({
      title: "Dinner for Kovi!",
      uid: "kovi-dinner",
      rrule: "FREQ=DAILY;COUNT=11",
    });
    expect(ev[1]?.title).toBe("Breakfast for Kovi!");
  });

  it("mid-journey: starts at the next due feed, fewer days left", () => {
    const j = fed([at(3, 8), at(3, 20), at(4, 8), at(4, 20)]);
    const ev = calendar(j, at(4, 21));
    expect(ev.map((e) => e.start)).toEqual([at(5, 8), at(5, 20)]);
    expect(ev[0]?.rrule).toBe("FREQ=DAILY;COUNT=9");
  });

  it("follows changed mealtimes", () => {
    const j = { ...newJourney(), settings: { breakfast: "07:30", dinner: "19:30" } };
    expect(calendar(j, at(3, 9)).map((e) => e.start)).toEqual([at(3, 19, 30), at(4, 7, 30)]);
  });

  it("fridge: one weekly event", () => {
    const j = { ...fed([at(3, 8)]), phase: "fridge" as const };
    const ev = calendar(j, at(3, 9));
    expect(ev).toHaveLength(1);
    expect(ev[0]).toMatchObject({ start: at(10, 8), rrule: "FREQ=WEEKLY;COUNT=26" });
  });

  it("the .ics has local times, repeats and an alarm per event", () => {
    const ics = toIcs(calendar(newJourney(), at(3, 9)), at(3, 9));
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(2);
    expect(ics.match(/BEGIN:VALARM/g)?.length).toBe(2);
    expect(ics).toContain("DTSTART:20261203T200000\r\n");
    expect(ics).toContain("RRULE:FREQ=DAILY;COUNT=11");
    expect(ics).toContain("SUMMARY:Dinner for Kovi!");
    expect(ics).toContain(
      "DESCRIPTION:50 g Kovi + 50 g flour + 50 g water. Then tap “I fed Kovi” in the app.",
    );
  });

  it("escapes commas and semicolons", () => {
    const ics = toIcs([{ start: at(3, 8), title: "a, b; c", body: "x", uid: "u" }], at(3, 7));
    expect(ics).toContain("SUMMARY:a\\, b\\; c");
  });
});

describe("bread quest", () => {
  it("about 20 hours from levain to loaf", () => {
    expect(BAKE_MINUTES).toBeGreaterThan(19 * 60);
    expect(BAKE_MINUTES).toBeLessThan(22 * 60);
    expect(bakeStart(at(5, 12))).toBe(at(5, 12) - BAKE_MINUTES * MIN);
  });

  it("steps run in order with timers", () => {
    let b = planBake(at(5, 12));
    expect(currentStep(b)).toBe(0);

    b = finishStep(
      { ...b, steps: b.steps.map((s, i) => (i === 0 ? { ...s, startedAt: at(4, 15) } : s)) },
      at(5, 3),
    );
    expect(currentStep(b)).toBe(1);
    expect(stepEnds(b)).toBe(at(5, 5)); // autolyse 2 h
    const ev = calendar({ ...newJourney(), phase: "starter", bake: b }, at(5, 3, 1));
    expect(ev[0]).toMatchObject({ start: at(5, 5), title: "Autolyse done: add the starter" });
  });

  it("folds every 30 minutes, six rounds", () => {
    let b = planBake(at(5, 12));
    for (let i = 0; i < 4; i++) b = finishStep(b, at(5, 6));
    expect(STEPS[currentStep(b)]?.id).toBe("fold");
    expect(stepEnds(b)).toBe(at(5, 6, 30));
    const ev = calendar({ ...newJourney(), phase: "starter", bake: b }, at(5, 6, 1));
    expect(ev.filter((x) => x.uid.startsWith("kovi-bake-fold")).map((x) => x.start)).toEqual(
      [1, 2, 3, 4, 5, 6].map((k) => at(5, 6) + k * 30 * MIN),
    );
    // Two rounds done early (06:10, 06:40): the next is 30 min after the last.
    b = addFold(addFold(b, at(5, 6, 10)), at(5, 6, 40));
    expect(stepEnds(b)).toBe(at(5, 7, 10));
  });

  it("preheat reminder 30 minutes before the proof ends", () => {
    let b = planBake(at(5, 12));
    for (let i = 0; i < 6; i++) b = finishStep(b, at(5, 9));
    expect(STEPS[currentStep(b)]?.id).toBe("proof");
    const ev = calendar({ ...newJourney(), phase: "starter", bake: b }, at(5, 9, 1));
    expect(ev.slice(0, 2).map((x) => x.uid)).toEqual(["kovi-bake-preheat", "kovi-bake-proof"]);
    expect(ev[0]?.start).toBe(at(5, 10));
  });

  it("a planned quest goes in the calendar from the levain on", () => {
    const ev = calendar({ ...newJourney(), phase: "starter", bake: planBake(at(5, 12)) }, at(4, 10));
    expect(ev[0]).toMatchObject({ uid: "kovi-bake-start", start: bakeStart(at(5, 12)) });
    expect(ev.at(-1)?.title).toBe("Cool enough to cut. Enjoy!");
  });

  it("projects the rest of the plan from what is done", () => {
    const b = planBake(at(5, 12));
    const p = projectSteps(b);
    expect(p[0]).toBe(bakeStart(at(5, 12)));
    expect(p).toHaveLength(STEPS.length);
  });

  it("finishing gives the first-loaf badge and fridge mode", () => {
    const j = finishBake({ ...fed([at(3, 8)]), bake: planBake(at(5, 12)) }, at(5, 12));
    expect(j.loaves).toHaveLength(1);
    expect(j.phase).toBe("fridge");
    expect(j.badges["first-loaf"]).toBe(at(5, 12));
  });
});
