import { describe, expect, it } from "vitest";
import settings from "../config/pricing-settings.json";
import { adjustComparable, normaliseVariant, priceAircraft, weightedQuantile, type PricingSettings } from "../src/lib/pricing.ts";
import { Comparable, Subject } from "../src/lib/types.ts";

const S = settings as unknown as PricingSettings;
const subject = (o: Partial<Subject> = {}) => Subject.parse({ category: "jet", make: "Cessna", model: "Citation", variant: "CJ3", year: 2015, airframe_hours: 3000, ...o });
const comp = (o: Record<string, unknown>) => Comparable.parse({
  source: "test", url: "https://example.com/x", category: "jet", make: "Cessna", model: "Citation", variant: "CJ3", year: 2015,
  airframe_hours: 3000, price: { amount: 5_000_000, currency: "USD", on_request: false }, price_usd: 5_000_000, ...o,
});

describe("normaliseVariant", () => {
  it("treats CJ3+, cj3 plus and CJ-3+ the same", () => {
    expect(normaliseVariant("CJ3+")).toBe("cj3plus");
    expect(normaliseVariant("cj3 plus")).toBe("cj3plus");
    expect(normaliseVariant("CJ-3+")).toBe("cj3plus");
  });
});

describe("weightedQuantile", () => {
  it("returns the weighted median", () => {
    expect(weightedQuantile([{ v: 1, w: 1 }, { v: 2, w: 1 }, { v: 3, w: 5 }], 0.5)).toBe(3);
  });
});

describe("adjustComparable (hand-calculated)", () => {
  it("adjusts a 2014, 4,000 h comparable at $4.5M to a 2015, 3,000 h subject", () => {
    const a = adjustComparable(subject(), comp({ year: 2014, airframe_hours: 4000, price_usd: 4_500_000 }), S);
    // year: 4,500,000 * 1.06 = 4,770,000; hours: +1.6% of 4,770,000 = 76,320
    expect(a.adjusted_usd).toBeCloseTo(4_846_320, 0);
    expect(a.weight).toBeCloseTo(1 / 2.5, 6);
  });
  it("applies an engine reserve of $240.50/h (962k / 4,000 h)", () => {
    const a = adjustComparable(subject({ engines: [{ hours_since_overhaul: 3000 }] as any }), comp({ engines: [{ hours_since_overhaul: 1000 }] }), S);
    // 962,000 / 4,000 = 240.50 $/h; (1,000 - 3,000) * 240.50 = -481,000 -> 4,519,000
    expect(a.adjusted_usd).toBeCloseTo(4_519_000, 0);
  });
  it("treats an engine on a maintenance program as having no reserve to pay", () => {
    const a = adjustComparable(subject({ engines: [{ hours_since_overhaul: 3000, program: "TAP" }] as any }), comp({ engines: [{ hours_since_overhaul: 3000 }] }), S);
    // subject on TAP counts as 0 h used; 240.50 * (3,000 - 0) = +721,500 -> 5,721,500
    expect(a.adjusted_usd).toBeCloseTo(5_721_500, 0);
  });
  it("uses the stated engine TBO for both the rate and the cap, so a reserve never exceeds one overhaul", () => {
    const a = adjustComparable(subject({ engines: [{ hours_since_overhaul: 4900, tbo_hours: 5000 }] as any }), comp({ engines: [{ hours_since_overhaul: 0 }] }), S);
    // TBO 5,000 (subject's): 962,000 / 5,000 = 192.40 $/h; (0 - 4,900) * 192.40 = -942,760 -> 4,057,240
    // (before the fix: 240.50 * 4,900 = -1,178,450, more than a whole overhaul)
    expect(a.adjusted_usd).toBeCloseTo(4_057_240, 0);
  });
  it("discounts 15% when the subject has damage history and the comparable has none", () => {
    const a = adjustComparable(subject({ damage_history: "yes" }), comp({ damage_history: "none" }), S);
    expect(a.adjusted_usd).toBeCloseTo(4_250_000, 0);
  });
  it("makes no damage adjustment when either side is unknown", () => {
    const a = adjustComparable(subject({ damage_history: "yes" }), comp({ damage_history: "unknown" }), S);
    expect(a.adjusted_usd).toBe(5_000_000);
  });
});

describe("priceAircraft", () => {
  const three = [
    comp({}),
    comp({ year: 2016, price_usd: 5_300_000, price: { amount: 5_300_000, currency: "USD", on_request: false } }),
    comp({ year: 2014, airframe_hours: 4000, price_usd: 4_500_000, price: { amount: 4_500_000, currency: "USD", on_request: false } }),
  ];
  it("prices from 3 comparables: mid $5.0M, ±8% spread, medium confidence", () => {
    const r = priceAircraft(subject(), three, S);
    expect(r.status).toBe("priced");
    expect(r.mid_usd).toBe(5_000_000);
    expect(r.low_usd).toBe(4_600_000);
    expect(r.high_usd).toBe(5_400_000);
    expect(r.confidence).toBe("medium");
    expect(r.disclaimer).toMatch(/not sold prices/);
  });
  it("refuses to price with only 2 priced comparables (D-04)", () => {
    const r = priceAircraft(subject(), [three[0], three[1], comp({ price: { amount: null, currency: null, on_request: true }, price_usd: null })], S);
    expect(r.status).toBe("not_enough_comparables");
    expect(r.mid_usd).toBeNull();
    expect(r.excluded.some((e) => e.reason === "Price on request")).toBe(true);
  });
  it("never mixes variants", () => {
    const r = priceAircraft(subject(), [...three.slice(0, 2), comp({ variant: "CJ4" })], S);
    expect(r.status).toBe("not_enough_comparables");
    expect(r.excluded.some((e) => e.reason.startsWith("Different variant"))).toBe(true);
  });
  it("widens the year window to ±5 and lowers confidence", () => {
    const far = [comp({ year: 2019 }), comp({ year: 2011 }), comp({ year: 2015 })];
    const r = priceAircraft(subject(), far, S);
    expect(r.status).toBe("priced");
    expect(r.year_window_used).toBe(5);
    expect(r.confidence).toBe("low");
  });
  it("gives high confidence with 6+ close comparables and uses 20th/80th percentiles", () => {
    const six = [4.8, 4.9, 5.0, 5.0, 5.1, 5.2].map((m) => comp({ price_usd: m * 1e6, price: { amount: m * 1e6, currency: "USD", on_request: false } }));
    const r = priceAircraft(subject(), six, S);
    expect(r.confidence).toBe("high");
    expect(r.mid_usd).toBe(5_000_000);
    expect(r.low_usd).toBe(4_900_000);
    expect(r.high_usd).toBe(5_100_000);
  });
  it("caps photo condition adjustments at -8% in total", () => {
    const r = priceAircraft(subject(), three, S, { paint_poor: true, interior_poor: true, visible_corrosion_or_damage: true, panel_modern_glass: false, notes: [] });
    const total = r.subject_adjustments.reduce((a, x) => a + x.usd, 0);
    expect(total).toBeCloseTo(-0.08 * 5_000_000, 0);
    expect(r.mid_usd).toBe(4_600_000);
  });
  it("prices a piston helicopter near overhaul lower than a fresh one", () => {
    const heli = (o: Record<string, unknown>) => comp({ category: "helicopter-piston", make: "Robinson", model: "R44", variant: "Raven II", ...o });
    const subj = subject({ category: "helicopter-piston", make: "Robinson", model: "R44", variant: "Raven II", year: 2010, airframe_hours: 2100, engines: [{ hours_since_overhaul: 2100 }] as any });
    const comps = [0, 1, 2].map(() => heli({ year: 2010, airframe_hours: 2100, engines: [{ hours_since_overhaul: 500 }], price_usd: 350_000, price: { amount: 350_000, currency: "USD", on_request: false } }));
    const r = priceAircraft(subj, comps, S);
    // reserve 328,350/2,200 = 149.25 $/h * (500 - 2,100) = -238,800 -> 111,200 each -> rounded 111,000
    expect(r.mid_usd).toBe(111_000);
  });
});

describe("hand-calculated worked examples (analyst, settings 2026-12-14.2)", () => {
  it("turboprop: King Air B200GT, two PT6A engines", () => {
    const subj = subject({ category: "turboprop", make: "Beechcraft", model: "King Air", variant: "B200GT", year: 2008, airframe_hours: 6000,
      engines: [{ hours_since_overhaul: 1200 }, { hours_since_overhaul: 1200 }] as any, damage_history: "none" });
    const c = comp({ category: "turboprop", make: "Beechcraft", model: "King Air", variant: "B200GT", year: 2006, airframe_hours: 6500,
      engines: [{ hours_since_overhaul: 2400 }, { hours_since_overhaul: 3000 }], damage_history: "none",
      price: { amount: 2_600_000, currency: "USD", on_request: false }, price_usd: 2_600_000 });
    const a = adjustComparable(subj, c, S);
    // Turboprop settings: year 5 %/yr, TBO 3,600 h, overhaul $400,000 -> 400,000 / 3,600 = 111.111 $/h
    // 1. Year: 2008 - 2006 = +2 -> 2,600,000 * (1.05^2 - 1) = 2,600,000 * 0.1025 = +266,500   -> 2,866,500
    // 2. Airframe: 6,000 - 6,500 = -500 h -> -1.6 % * (-0.5) = +0.8 % of 2,866,500 = +22,932  -> 2,889,432
    // 3. Engine 1: 111.111 * (2,400 - 1,200) = +133,333.33                                    -> 3,022,765.33
    //    Engine 2: 111.111 * (3,000 - 1,200) = +200,000.00                                    -> 3,222,765.33
    // 4. Damage: both "none" -> no adjustment
    // Weight: 1 / (1 + 2/2 + 500/1000 + 0 + 0) = 1 / 2.5 = 0.4
    expect(a.adjustments.map((x) => Math.round(x.usd))).toEqual([266_500, 22_932, 133_333, 200_000]);
    expect(a.adjusted_usd).toBeCloseTo(3_222_765.33, 1);
    expect(a.weight).toBeCloseTo(0.4, 6);
  });

  it("turbine helicopter: Airbus H125 with damage history", () => {
    const subj = subject({ category: "helicopter-turbine", make: "Airbus", model: "H125", variant: "H125", year: 2015, airframe_hours: 3000,
      engines: [{ hours_since_overhaul: 1000, program: "none" }] as any, damage_history: "yes" });
    const c = comp({ category: "helicopter-turbine", make: "Airbus", model: "H125", variant: "H125", year: 2017, airframe_hours: 2000,
      engines: [{ hours_since_overhaul: 2500, program: "none" }], damage_history: "none",
      price: { amount: 3_000_000, currency: "USD", on_request: false }, price_usd: 3_000_000 });
    const a = adjustComparable(subj, c, S);
    // Turbine-helicopter settings: year 5 %/yr, TBO 3,500 h, overhaul $350,000 -> 100 $/h; damage 15 %
    // 1. Year: 2015 - 2017 = -2 -> 1.05^-2 = 1 / 1.1025 = 0.9070295
    //    3,000,000 * (0.9070295 - 1) = -278,911.56                                             -> 2,721,088.44
    // 2. Airframe: 3,000 - 2,000 = +1,000 h -> -1.6 % of 2,721,088.44 = -43,537.42              -> 2,677,551.02
    // 3. Engine: 100 * (2,500 - 1,000) = +150,000                                              -> 2,827,551.02
    // 4. Damage: subject "yes", comparable "none" -> -15 % of 2,827,551.02 = -424,132.65        -> 2,403,418.37
    // Weight: 1 / (1 + 2/2 + 1,000/1,000 + 0 + 1) = 1 / 4 = 0.25
    expect(a.adjustments.map((x) => Math.round(x.usd))).toEqual([-278_912, -43_537, 150_000, -424_133]);
    expect(a.adjusted_usd).toBeCloseTo(2_403_418.37, 1);
    expect(a.weight).toBeCloseTo(0.25, 6);
  });
});
