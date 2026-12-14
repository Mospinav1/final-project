import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";

const fake = readFileSync(new URL("./fake-supabase.js", import.meta.url), "utf8");
const comp = (variant: string, year: number, price: number, hours: number) => ({
  comp: { source: "globalair.com", url: "https://www.globalair.com/x", category: "jet", make: "Cessna", model: "Citation", variant, year, airframe_hours: hours, price: { amount: price, currency: "USD", on_request: false }, price_usd: price, fx: { rate: 1, date: "2026-12-14", source: "listing" } },
  base_usd: price, adjusted_usd: price - 50000, weight: 0.8, adjustments: [{ label: "Airframe hours", usd: -50000, reason: "300 h more than yours" }],
});
const priced = {
  id: "v1", status: "done", created_at: "2026-12-14T10:00:00Z", input: { subject: { year: 2016, make: "Cessna", model: "Citation", variant: "CJ3+" } },
  result: { condition: { notes: ["Paint looks good"] }, result: {
    status: "priced", low_usd: 6_100_000, mid_usd: 6_450_000, high_usd: 6_800_000, confidence: "medium", confidence_reason: "4 priced comparables within ±3 years.",
    settings_version: "t", used: [comp("CJ3+", 2015, 6_500_000, 2700), comp("CJ3+", 2017, 6_900_000, 2000), comp("CJ3+", 2016, 6_400_000, 2500)],
    excluded: [], subject_adjustments: [], disclaimer: "Based on current asking prices, not sold prices. Aircraft usually sell for less than asking. This is not an appraisal and not a substitute for a pre-buy inspection.",
  } },
};

async function setup(page: Page, opts: { signedIn: boolean; role?: string }) {
  await page.addInitScript((f) => { (window as any).__fake = f; }, opts);
  await page.route("**/vendor/supabase.js", (r) => r.fulfill({ contentType: "text/javascript", body: fake }));
  await page.route("**/api/config", (r) => r.fulfill({ json: { supabaseUrl: "https://x.supabase.co", supabasePublishableKey: "pk", valuationsEnabled: true, agentConsoleEnabled: true, dailyLimitPerUser: 5 } }));
}

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(r.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id)).toEqual([]);
}

test("signed out: sign-in screen with Google and email, accessible", async ({ page }) => {
  await setup(page, { signedIn: false });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Agents/ })).toBeHidden();
  await axe(page);
});

test("how it works is public and carries the disclaimer", async ({ page }) => {
  await setup(page, { signedIn: false });
  await page.goto("/#/how");
  await expect(page.getByText("not sold prices").first()).toBeVisible();
  await axe(page);
});

test("value an aircraft: validation, submit, progress, priced result", async ({ page }) => {
  await setup(page, { signedIn: true });
  let posted: any = null, polls = 0;
  await page.route("**/api/valuations", async (r) => { posted = r.request().postDataJSON(); await r.fulfill({ status: 202, json: { id: "v1" } }); });
  await page.route("**/api/valuations/v1", (r) => r.fulfill({ json: ++polls < 2 ? { ...priced, status: "running", progress: "Searching listing sites…", result: null } : priced }));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "New valuation" })).toBeVisible();
  await axe(page);
  await page.getByRole("button", { name: "Get market price" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Please fill in" })).toBeVisible();
  await page.getByLabel("Make *").fill("Cessna");
  await page.getByLabel("Model *").fill("Citation");
  await page.getByLabel("Exact variant *").fill("CJ3+");
  await page.getByLabel("Year *").fill("2016");
  await page.getByLabel("Airframe total time (hours) *").fill("2400");
  await page.getByRole("button", { name: "Get market price" }).click();
  await expect(page.getByText("Searching listing sites…")).toBeVisible();
  await expect(page.locator(".price")).toHaveText("$6,450,000", { timeout: 10_000 });
  expect(posted.subject).toMatchObject({ category: "jet", make: "Cessna", variant: "CJ3+", year: 2016, airframe_hours: 2400 });
  expect(posted.subject.engines).toHaveLength(2);
  await expect(page.getByText("not sold prices")).toBeVisible();
  await expect(page.getByText("medium confidence")).toBeVisible();
  await axe(page);
});

test("not enough comparables shows no price", async ({ page }) => {
  await setup(page, { signedIn: true });
  const r = priced.result.result;
  await page.route("**/api/valuations/v2", (x) => x.fulfill({ json: { ...priced, result: { result: { ...r, status: "not_enough_comparables", mid_usd: null, low_usd: null, high_usd: null, confidence: null, used: [], confidence_reason: "Found 2 priced comparables; at least 3 are needed." } } } }));
  await page.goto("/#/v/v2");
  await expect(page.getByText("Not enough priced comparables.")).toBeVisible();
  await expect(page.locator(".price")).toHaveCount(0);
});

test("super admin: chat with an agent, see the diff, approve", async ({ page }) => {
  await setup(page, { signedIn: true, role: "super_admin" });
  await page.route("**/api/agents", (r) => r.fulfill({ json: { agents: [{ id: "ui-designer-apple-liquid-glass", persona: "Sable", model: "sonnet", personality: "Calm perfectionist.", description: "Visual design for AeroPrice and its screens." }] } }));
  await page.route("**/api/agents/chat", (r) => r.fulfill({ status: 202, json: { id: "j1" } }));
  await page.route("**/api/agents/jobs/j1", (r) => r.fulfill({ json: { id: "j1", status: "done", result: { reply: "I made the title bigger.", proposal: { summary: "Bigger title", files: [{ path: "public/styles.css", old: "h1 { font-size: 30px; }", content: "h1 { font-size: 34px; }" }] } } } }));
  let approved = false;
  await page.route("**/api/agents/jobs/j1/approve", (r) => { approved = true; return r.fulfill({ json: { status: "approved", commit_sha: "abcdef1234" } }); });
  await page.goto("/#/agents");
  await page.getByRole("link", { name: /Sable/ }).click();
  await page.getByLabel("Message").fill("Make the title bigger");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("I made the title bigger.")).toBeVisible({ timeout: 10_000 });
  await expect(page.locator(".diff .add")).toContainText("34px");
  await page.getByRole("button", { name: "Approve and commit" }).click();
  await expect(page.getByText("abcdef1")).toBeVisible();
  expect(approved).toBe(true);
});
