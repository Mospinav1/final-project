import { test, expect } from "@playwright/test";

// The shared config blocks service workers, so this file opts back in for its own tests.
test.use({ serviceWorkers: "allow" });

test("offline: app shell loads from the service worker cache after a first visit", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // let the worker take control and cache the shell
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator("body")).not.toBeEmpty();
  await expect(page.getByRole("heading").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /offline|Almost ready|Sign in/i }).first()).toBeVisible();
  await context.setOffline(false);
});
