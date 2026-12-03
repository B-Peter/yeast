import { expect, test } from "@playwright/test";

// The production build: strict CSP present, nothing blocked, no errors.
test("production build runs under the CSP", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || /Content Security Policy/i.test(m.text())) problems.push(m.text());
  });
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Let's grow a starter together." })).toBeVisible();
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  expect(csp).toContain("default-src 'self'");
  await page.getByRole("link", { name: "Start" }).click();
  await page.getByRole("button", { name: /Clean jar/ }).click();
  await expect(page.getByRole("button", { name: /Clean jar/ })).toHaveAttribute("aria-pressed", "true");
  expect(problems).toEqual([]);
});
