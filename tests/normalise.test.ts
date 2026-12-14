import { describe, expect, it, beforeEach } from "vitest";
import { dedupe, toComparables, isAllowedDomain, isManualOnly } from "../src/lib/normalise.ts";
import { _clearFxCache, usdRate } from "../src/lib/fx.ts";

const fakeFetch = (rate: number) => (async () => new Response(JSON.stringify({ amount: 1, base: "EUR", date: "2026-12-14", rates: { USD: rate } }))) as unknown as typeof fetch;
const raw = (o: Record<string, unknown> = {}) => ({
  url: "https://www.helitrader.com/listings/x", category: "helicopter-turbine", make: "Airbus", model: "H125", variant: "H125", year: 2015,
  airframe_hours: 2000, engines: [], damage_history: "unknown", price: { amount: 2_000_000, currency: "EUR", on_request: false }, evidence: "2015 H125, 2,000 h, EUR 2,000,000", source: "helitrader.com", ...o,
});

beforeEach(() => _clearFxCache());

describe("sources", () => {
  it("allows the policy sites and their subdomains, blocks manual-only ones", () => {
    expect(isAllowedDomain("globalair.com")).toBe(true);
    expect(isAllowedDomain("resources.globalair.com")).toBe(true);
    expect(isAllowedDomain("controller.com")).toBe(false);
    expect(isManualOnly("controller.com")).toBe(true);
  });
});

describe("toComparables", () => {
  it("converts EUR to USD with the Frankfurter rate and records it", async () => {
    const { comps } = await toComparables([raw()], { fetchImpl: fakeFetch(1.0754) });
    expect(comps[0].price_usd).toBe(2_150_800);
    expect(comps[0].fx).toMatchObject({ rate: 1.0754, date: "2026-12-14", source: "frankfurter" });
  });
  it("rejects listings from sites that are not on the allowed list", async () => {
    const { comps, rejected } = await toComparables([raw({ url: "https://www.controller.com/listing/1" })], { fetchImpl: fakeFetch(1.1) });
    expect(comps).toHaveLength(0);
    expect(rejected[0].reason).toMatch(/not on the allowed list/);
  });
  it("accepts a user-pasted listing from any site and marks it as user", async () => {
    const { comps } = await toComparables([raw({ url: "https://www.controller.com/listing/1", price: { amount: 2_100_000, currency: "USD", on_request: false } })], { userPasted: true });
    expect(comps[0].source).toBe("user");
    expect(comps[0].price_usd).toBe(2_100_000);
  });
  it("keeps price-on-request listings without a USD price", async () => {
    const { comps } = await toComparables([raw({ price: { amount: null, currency: null, on_request: true } })]);
    expect(comps[0].price_usd).toBeNull();
  });
});

describe("dedupe", () => {
  it("merges the same registration listed twice and keeps the newest", async () => {
    const { comps } = await toComparables([
      raw({ registration: "N123AB", seen_at: "2026-12-01T00:00:00Z", price: { amount: 1, currency: "USD", on_request: false } }),
      raw({ registration: "n123ab", seen_at: "2026-12-10T00:00:00Z", url: "https://www.avbuyer.com/x", price: { amount: 2, currency: "USD", on_request: false } }),
    ]);
    expect(comps).toHaveLength(1);
    expect(comps[0].price_usd).toBe(2);
    expect(dedupe(comps)).toHaveLength(1);
  });
});

describe("usdRate", () => {
  it("falls back to the last cached rate when the service fails", async () => {
    await usdRate("CHF", fakeFetch(1.13), 0);
    const failing = (async () => { throw new Error("down"); }) as unknown as typeof fetch;
    const r = await usdRate("CHF", failing, 2 * 24 * 3600 * 1000);
    expect(r).toMatchObject({ rate: 1.13, source: "frankfurter-stale" });
  });
});
