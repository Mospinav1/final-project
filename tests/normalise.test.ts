import { describe, expect, it, beforeEach } from "vitest";
import { dedupe, toComparables, isAllowedDomain, isManualOnly, idKey } from "../src/lib/normalise.ts";
import { _clearFxCache, usdRate } from "../src/lib/fx.ts";

const fakeFetch = (rate: number) => (async () => new Response(JSON.stringify({ amount: 1, base: "EUR", date: "2026-12-14", rates: { USD: rate } }))) as unknown as typeof fetch;
const raw = (o: Record<string, unknown> = {}) => ({
  url: "https://www.avbuyer.com/listings/x", category: "helicopter-turbine", make: "Airbus", model: "H125", variant: "H125", year: 2015,
  airframe_hours: 2000, engines: [], damage_history: "unknown", price: { amount: 2_000_000, currency: "EUR", on_request: false }, evidence: "2015 H125, 2,000 h, EUR 2,000,000", source: "avbuyer.com", ...o,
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

const usd = (n: number) => ({ amount: n, currency: "USD", on_request: false });

describe("hardening", () => {
  it("derives source from the URL, ignoring a label supplied by the model", async () => {
    const { comps } = await toComparables([raw({ source: "user", price: usd(1) })]);
    expect(comps[0].source).toBe("avbuyer.com");
  });
  it("rejects non-http(s) URLs, also for user-pasted listings", async () => {
    const { comps, rejected } = await toComparables([raw({ url: "javascript:alert(1)", price: usd(1) })], { userPasted: true });
    expect(comps).toHaveLength(0);
    expect(rejected[0].reason).toMatch(/http/);
  });
  it("rejects an automated HeliTrader listing (D-10) but accepts a user-pasted one", async () => {
    const hl = raw({ url: "https://helitrader.com/listings/h125", price: usd(1) });
    const auto = await toComparables([hl]);
    expect(auto.comps).toHaveLength(0);
    expect(auto.rejected[0].reason).toMatch(/not on the allowed list/);
    const manual = await toComparables([hl], { userPasted: true });
    expect(manual.comps).toHaveLength(1);
    expect(manual.comps[0].source).toBe("user");
    expect(isManualOnly("helitrader.com")).toBe(true);
  });
  it("rejects a guessed variant and an unparseable seen_at", async () => {
    const a = await toComparables([raw({ variant: "unknown", price: usd(1) }), raw({ seen_at: "yesterday", price: usd(1) })]);
    expect(a.comps).toHaveLength(0);
    expect(a.rejected).toHaveLength(2);
  });
  it("looks up each currency once per batch and fails only the unconvertible listing", async () => {
    let calls = 0;
    const f = (async () => { calls++; return new Response(JSON.stringify({ date: "2026-12-14", rates: { USD: 1.1 } })); }) as unknown as typeof fetch;
    const { comps } = await toComparables([raw({ registration: "N1AA" }), raw({ registration: "N2BB", year: 2016 })], { fetchImpl: f });
    expect(comps).toHaveLength(2);
    expect(calls).toBe(1);
  });
  it("rejects a listing when the rate service is down and nothing is cached", async () => {
    const down = (async () => { throw new Error("down"); }) as unknown as typeof fetch;
    const { comps, rejected } = await toComparables([raw()], { fetchImpl: down });
    expect(comps).toHaveLength(0);
    expect(rejected[0].reason).toMatch(/Could not convert EUR/);
  });
});

describe("dedupe edge cases", () => {
  const mk = (o: Record<string, unknown>) => toComparables([raw({ price: usd(1), ...o })]).then((r) => r.comps[0]);
  it("normalises serial punctuation and ignores placeholders", async () => {
    expect(idKey("525B-0123")).toBe(idKey("525b 0123"));
    expect(idKey("N/A")).toBeNull();
    expect(idKey("unknown")).toBeNull();
  });
  it("different serials are different aircraft even with equal variant, year and hours", async () => {
    const a = await mk({ serial: "S-1001", seen_at: "2026-12-01T00:00:00Z" });
    const b = await mk({ serial: "S-1002", seen_at: "2026-12-02T00:00:00Z" });
    expect(dedupe([a, b])).toHaveLength(2);
  });
  it("same serial with different punctuation merges", async () => {
    const a = await mk({ serial: "525B-0123", seen_at: "2026-12-01T00:00:00Z" });
    const b = await mk({ serial: "525B0123", seen_at: "2026-12-02T00:00:00Z", airframe_hours: 9999 });
    expect(dedupe([a, b])).toHaveLength(1);
  });
  it("hours within 1% merge; outside 1% do not; zero hours never merge by hours", async () => {
    const a = await mk({ airframe_hours: 2000 });
    expect(dedupe([a, await mk({ airframe_hours: 2019 })])).toHaveLength(1);
    expect(dedupe([a, await mk({ airframe_hours: 2030 })])).toHaveLength(2);
    expect(dedupe([await mk({ airframe_hours: 0 }), await mk({ airframe_hours: 0 })])).toHaveLength(2);
  });
  it("different variants (R44 Raven I vs II) never merge", async () => {
    const a = await mk({ variant: "Raven I" });
    const b = await mk({ variant: "Raven II" });
    expect(dedupe([a, b])).toHaveLength(2);
  });
  it("different registrations with equal specs stay separate", async () => {
    const a = await mk({ registration: "N1AA" });
    const b = await mk({ registration: "N2BB" });
    expect(dedupe([a, b])).toHaveLength(2);
  });
});

describe("usdRate edge cases", () => {
  it("rejects an invalid currency code and a malformed response", async () => {
    await expect(usdRate("EU/R", fakeFetch(1.1))).rejects.toThrow();
    const bad = (async () => new Response(JSON.stringify({ date: "2026-12-14", rates: {} }))) as unknown as typeof fetch;
    await expect(usdRate("GBP", bad)).rejects.toThrow();
  });
  it("does not call the service again within a minute after a failure", async () => {
    let calls = 0;
    const failing = (async () => { calls++; throw new Error("down"); }) as unknown as typeof fetch;
    await expect(usdRate("SEK", failing, 0)).rejects.toThrow();
    await expect(usdRate("SEK", failing, 1000)).rejects.toThrow();
    expect(calls).toBe(1);
  });
});
