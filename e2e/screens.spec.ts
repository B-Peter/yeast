import { expect, type Page, test } from "@playwright/test";
import { HOUR } from "../src/engine.js";
import { baking, journey, ok, seed } from "./fixtures.js";

const shot = (page: Page, name: string) =>
  page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

test("first run: welcome, kit, first feed, first sticker", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await seed(page, null);
  await expect(page.getByRole("heading", { name: "Let's grow a starter together." })).toBeVisible();
  await shot(page, "01-welcome");

  await page.getByRole("link", { name: "Start" }).click();
  await expect(page.getByRole("heading", { name: "Get ready" })).toBeVisible();
  for (const name of ["Clean jar", "Towel", "Flour", "Water", "Scale", "Warm spot"]) {
    await page.getByRole("button", { name: new RegExp(name) }).click();
  }
  await shot(page, "02-get-ready");

  // Reminders: an .ics with two daily alarms at the mealtimes.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Add" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("kovi-reminders.ics");
  const ics = await (await download.createReadStream()).toArray();
  const text = Buffer.concat(ics).toString("utf8");
  expect(text.match(/RRULE:FREQ=DAILY;COUNT=11/g)).toHaveLength(2);
  expect(text).toContain("SUMMARY:Breakfast for Kovi!");

  await page.getByRole("link", { name: /Start: first feed/ }).click();

  await expect(page.getByRole("heading", { name: "Kovi's first meal!" })).toBeVisible();
  await shot(page, "03-feed");
  for (let i = 0; i < 5; i++) await page.getByRole("button", { name: /Done: step/ }).click();
  await page.getByRole("button", { name: "I fed Kovi" }).click();
  await expect(page.getByRole("alertdialog")).toContainText("First feed");
  await shot(page, "04-sticker");
  await page.getByRole("button", { name: "Yay!" }).click();
  await expect(page.getByRole("heading", { name: "Yum! Kovi is fed." })).toBeVisible();
  await page.getByRole("link", { name: "See Kovi" }).click();
  await expect(page.getByRole("heading", { name: "Hello Kovi" })).toBeVisible();
  await shot(page, "05-today-day1");
  expect(errors).toEqual([]);
});

test("day 3: today, check-in, journey, stickers", async ({ page }) => {
  const now = Date.now();
  await seed(page, journey(now, 5, { ...ok, bubbles: 2 }));
  await expect(page.getByRole("heading", { name: "First bubbles" })).toBeVisible();
  await shot(page, "06-today-day3");

  await page.goto("./#/check");
  await expect(page.getByRole("heading", { name: "How's Kovi?" })).toBeVisible();
  await page.getByRole("button", { name: "Vinegar" }).click();
  await expect(page.getByText("Vinegary means hungry")).toBeVisible();
  await shot(page, "07-check-in");

  await page.goto("./#/journey");
  await expect(page.getByRole("heading", { name: "Kovi's journey" })).toBeVisible();
  await shot(page, "08-journey");

  await page.goto("./#/stickers");
  await expect(page.getByRole("heading", { name: "Sticker book" })).toBeVisible();
  await shot(page, "09-stickers");
});

test("ready: bake planner and the fold game", async ({ page }) => {
  const now = Date.now();
  await seed(page, journey(now, 14, { ...ok, rise: 2.1, bubbles: 2 }));
  await expect(page.getByRole("heading", { name: "Kovi doubled! Time to bake." })).toBeVisible();
  await shot(page, "10-today-ready");
  await page.getByRole("link", { name: "Start the Bread quest" }).click();
  await expect(page.getByLabel("When do you want bread?")).toBeVisible();
  await shot(page, "11-bake-plan");

  await seed(page, baking(now), "#/bake");
  await expect(page.getByText("Stretch & fold")).toBeVisible();
  for (const s of ["Fold the top", "Fold the right side", "Fold the bottom", "Fold the left side"]) {
    await page.getByRole("button", { name: s }).click();
  }
  await expect(page.getByLabel("3 of 6 rounds done")).toBeVisible();
  await shot(page, "12-bake-fold");
});

test("fridge, help, settings", async ({ page }) => {
  const now = Date.now();
  const j = journey(now, 16, { ...ok, rise: 2.1, bubbles: 2 }, 2 * 24 * HOUR);
  await seed(page, { ...j, phase: "fridge", loaves: [{ at: now - 2 * 24 * HOUR }] });
  await expect(page.getByRole("heading", { name: "Kovi is napping in the fridge" })).toBeVisible();
  await shot(page, "13-fridge");
  await page.goto("./#/help");
  await expect(page.getByRole("heading", { name: "Is Kovi OK?" })).toBeVisible();
  await shot(page, "14-help");
  await page.goto("./#/settings");
  await expect(page.getByRole("heading", { name: "Settings" })).toBeVisible();
  await shot(page, "15-settings");
});
