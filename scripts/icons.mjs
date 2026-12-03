// Renders public/icon.svg to the PNG icons iOS and Android need.
//   node scripts/icons.mjs
// Uses the installed Edge through Playwright (no browser download).
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const svg = readFileSync(new URL("../public/icon.svg", import.meta.url), "utf8");
// iOS rounds the corners itself and shows transparent corners as black.
const square = svg.replace('rx="112"', 'rx="0"');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "msedge" });
const page = await browser.newPage();
for (const [name, size, src] of [
  ["icon-192.png", 192, svg],
  ["icon-512.png", 512, svg],
  ["apple-touch-icon.png", 180, square],
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${src.replace("<svg ", `<svg width="${size}" height="${size}" `)}</body></html>`,
  );
  await page.screenshot({ path: `public/${name}`, omitBackground: true });
  console.log("wrote", name);
}
await browser.close();
