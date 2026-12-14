/**
 * AeroPrice pricing engine: pure, deterministic, no I/O (CLAUDE.md rule 2).
 * Method: sales comparison approach on current ASKING prices (skill: aircraft-valuation-method).
 */
import type { Comparable, ConditionSignals, Engine, Subject } from "./types.ts";

export interface CategorySettings { year_rate_pct: number; engine_tbo_hours: number; engine_overhaul_usd: number }
export interface PricingSettings {
  version: string;
  min_priced_comps: number;
  year_window: number;
  year_window_wide: number;
  few_comps_spread_pct: number;
  heavy_adjustment_pct: number;
  airframe_pct_per_1000h: { value: number };
  damage_history_pct: { value: number };
  categories: Record<string, CategorySettings>;
  condition_signals_pct: Record<string, number | string>;
  condition_cap_pct: number;
}

export interface Adjustment { label: string; usd: number; reason: string }
export interface AdjustedComp {
  comp: Comparable;
  base_usd: number;
  adjustments: Adjustment[];
  adjusted_usd: number;
  weight: number;
}
export type Confidence = "high" | "medium" | "low";
export interface PriceResult {
  status: "priced" | "not_enough_comparables";
  settings_version: string;
  low_usd: number | null;
  mid_usd: number | null;
  high_usd: number | null;
  confidence: Confidence | null;
  confidence_reason: string;
  year_window_used: number;
  used: AdjustedComp[];
  excluded: { comp: Comparable; reason: string }[];
  subject_adjustments: Adjustment[];
  disclaimer: string;
}

export const DISCLAIMER =
  "Based on current asking prices, not sold prices. Aircraft usually sell for less than asking. This is not an appraisal and not a substitute for a pre-buy inspection.";

/** "CJ3+", "cj3 plus", "CJ-3+" -> "cj3plus" */
export function normaliseVariant(v: string): string {
  return v.toLowerCase().replace(/\+/g, "plus").replace(/[^a-z0-9]/g, "");
}

const round1000 = (n: number) => Math.round(n / 1000) * 1000;

/** Hours used toward overhaul for one engine; null if unknown. Program-enrolled engines count as 0 (no reserve to pay). */
export function engineHoursUsed(e: Engine | undefined, tbo: number): number | null {
  if (!e) return null;
  if (e.program && !["none", "unknown"].includes(e.program)) return 0;
  const h = e.hours_since_overhaul ?? e.hours_since_new;
  if (h == null) return null;
  return Math.min(h, e.tbo_hours ?? tbo);
}

const enrolled = (e?: Engine) => !!e && !["none", "unknown"].includes(e.program ?? "unknown");

export function adjustComparable(subject: Subject, comp: Comparable, s: PricingSettings): AdjustedComp {
  const cat = s.categories[subject.category];
  const base = comp.price_usd!;
  const adjustments: Adjustment[] = [];
  let value = base;

  // 1. Year
  const dy = subject.year - comp.year;
  if (dy !== 0) {
    const factor = Math.pow(1 + cat.year_rate_pct / 100, dy);
    const usd = value * (factor - 1);
    adjustments.push({ label: "Year", usd, reason: `${comp.year} vs ${subject.year}: ${cat.year_rate_pct}% per year` });
    value += usd;
  }

  // 2. Airframe hours
  if (comp.airframe_hours != null) {
    const dh = subject.airframe_hours - comp.airframe_hours;
    if (dh !== 0) {
      const usd = (-s.airframe_pct_per_1000h.value / 100) * (dh / 1000) * value;
      adjustments.push({ label: "Airframe hours", usd, reason: `${fmtH(comp.airframe_hours)} vs ${fmtH(subject.airframe_hours)} h: ${s.airframe_pct_per_1000h.value}% per 1,000 h` });
      value += usd;
    }
  }

  // 3. Engines (reserve vs TBO; programs count as no reserve)
  // One TBO per engine position for BOTH sides (same variant = same engine), so the reserve rate and the
  // hours cap agree and a reserve can never exceed one overhaul. Subject's stated TBO wins, then the listing's.
  const n = Math.min(subject.engines.length, comp.engines.length);
  for (let i = 0; i < n; i++) {
    const tbo = subject.engines[i].tbo_hours ?? comp.engines[i].tbo_hours ?? cat.engine_tbo_hours;
    const perHour = cat.engine_overhaul_usd / tbo;
    const us = engineHoursUsed({ ...subject.engines[i], tbo_hours: tbo }, tbo);
    const uc = engineHoursUsed({ ...comp.engines[i], tbo_hours: tbo }, tbo);
    if (us == null || uc == null || us === uc) continue;
    const usd = perHour * (uc - us);
    const why = enrolled(subject.engines[i]) || enrolled(comp.engines[i])
      ? "maintenance program counts as no overhaul reserve"
      : `${fmtH(uc)} vs ${fmtH(us)} h toward overhaul`;
    adjustments.push({ label: `Engine ${i + 1}`, usd, reason: `${why}: $${Math.round(perHour)}/h reserve` });
    value += usd;
  }

  // 4. Damage history (only when both sides are known)
  const d = s.damage_history_pct.value / 100;
  if (subject.damage_history === "yes" && comp.damage_history === "none") {
    const usd = -d * value;
    adjustments.push({ label: "Damage history", usd, reason: `Your aircraft has damage history; this one reports none: -${s.damage_history_pct.value}%` });
    value += usd;
  } else if (subject.damage_history === "none" && comp.damage_history === "yes") {
    const usd = value * (1 / (1 - d) - 1);
    adjustments.push({ label: "Damage history", usd, reason: `This listing has damage history; yours reports none` });
    value += usd;
  }

  // Weight by similarity
  const dh = comp.airframe_hours == null ? 1000 : Math.abs(subject.airframe_hours - comp.airframe_hours);
  const engineMismatch = n > 0 && enrolled(subject.engines[0]) !== enrolled(comp.engines[0]) ? 1 : 0;
  const damageMismatch = subject.damage_history !== "unknown" && comp.damage_history !== "unknown" && subject.damage_history !== comp.damage_history ? 1 : 0;
  const weight = 1 / (1 + Math.abs(dy) / 2 + dh / 1000 + engineMismatch + damageMismatch);

  return { comp, base_usd: base, adjustments, adjusted_usd: Math.max(value, 0), weight };
}

/** Weighted quantile (q in [0,1]) of values with weights. */
export function weightedQuantile(items: { v: number; w: number }[], q: number): number {
  const xs = [...items].sort((a, b) => a.v - b.v);
  const total = xs.reduce((a, x) => a + x.w, 0);
  let acc = 0;
  for (const x of xs) {
    acc += x.w;
    if (acc / total >= q - 1e-12) return x.v;
  }
  return xs[xs.length - 1].v;
}

export function conditionAdjustments(signals: ConditionSignals | null, mid: number, s: PricingSettings): Adjustment[] {
  if (!signals) return [];
  const out: Adjustment[] = [];
  const labels: Record<string, string> = {
    paint_poor: "Paint condition (from photos)",
    interior_poor: "Interior condition (from photos)",
    visible_corrosion_or_damage: "Visible corrosion or damage (from photos)",
    panel_modern_glass: "Modern glass panel (from photos)",
  };
  let totalPct = 0;
  for (const key of Object.keys(labels)) {
    if ((signals as Record<string, unknown>)[key] === true) {
      const pct = Number(s.condition_signals_pct[key] ?? 0);
      totalPct += pct;
      out.push({ label: labels[key], usd: 0, reason: `${pct > 0 ? "+" : ""}${pct}%` });
    }
  }
  const capped = Math.max(-s.condition_cap_pct, Math.min(s.condition_cap_pct, totalPct));
  const scale = totalPct === 0 ? 0 : capped / totalPct;
  for (const a of out) a.usd = (Number(a.reason.replace("%", "")) * scale / 100) * mid;
  return out;
}

export function priceAircraft(subject: Subject, comps: Comparable[], s: PricingSettings, signals: ConditionSignals | null = null): PriceResult {
  const excluded: { comp: Comparable; reason: string }[] = [];
  const v = normaliseVariant(subject.variant);
  const candidates: Comparable[] = [];
  for (const c of comps) {
    if (c.category !== subject.category) excluded.push({ comp: c, reason: "Different category" });
    else if (normaliseVariant(c.variant) !== v) excluded.push({ comp: c, reason: `Different variant (${c.variant})` });
    else if (c.price.on_request || c.price_usd == null) excluded.push({ comp: c, reason: "Price on request" });
    else candidates.push(c);
  }

  let window = s.year_window;
  let inWindow = candidates.filter((c) => Math.abs(c.year - subject.year) <= window);
  if (inWindow.length < s.min_priced_comps) {
    window = s.year_window_wide;
    inWindow = candidates.filter((c) => Math.abs(c.year - subject.year) <= window);
  }
  for (const c of candidates) if (!inWindow.includes(c)) excluded.push({ comp: c, reason: `Year outside ±${window}` });

  const base = { settings_version: s.version, year_window_used: window, excluded, disclaimer: DISCLAIMER };
  if (inWindow.length < s.min_priced_comps) {
    for (const c of inWindow) excluded.push({ comp: c, reason: "Too few priced comparables to price" });
    return {
      ...base, status: "not_enough_comparables", low_usd: null, mid_usd: null, high_usd: null, confidence: null,
      confidence_reason: `Found ${inWindow.length} priced comparable${inWindow.length === 1 ? "" : "s"}; at least ${s.min_priced_comps} are needed.`,
      used: [], subject_adjustments: [],
    };
  }

  const used = inWindow.map((c) => adjustComparable(subject, c, s));
  const items = used.map((u) => ({ v: u.adjusted_usd, w: u.weight }));
  let mid = weightedQuantile(items, 0.5);
  let low: number, high: number;
  if (used.length < 5) {
    const vals = items.map((i) => i.v);
    const spread = Math.max((s.few_comps_spread_pct / 100) * mid, (Math.max(...vals) - Math.min(...vals)) / 2);
    low = mid - spread; high = mid + spread;
  } else {
    low = weightedQuantile(items, 0.2); high = weightedQuantile(items, 0.8);
  }

  const subject_adjustments = conditionAdjustments(signals, mid, s);
  const shift = subject_adjustments.reduce((a, x) => a + x.usd, 0);
  mid += shift; low += shift; high += shift;

  const avgAdjPct = used.reduce((a, u) => a + Math.abs(u.adjusted_usd - u.base_usd) / u.base_usd, 0) / used.length * 100;
  let confidence: Confidence; let reason: string;
  if (window > s.year_window) { confidence = "low"; reason = `Only enough comparables after widening the year range to ±${window}.`; }
  else if (avgAdjPct > s.heavy_adjustment_pct) { confidence = "low"; reason = `Comparables needed large adjustments (average ${Math.round(avgAdjPct)}%).`; }
  else if (used.length >= 6) { confidence = "high"; reason = `${used.length} priced comparables within ±${window} years.`; }
  else { confidence = "medium"; reason = `${used.length} priced comparables within ±${window} years.`; }

  return {
    ...base, status: "priced",
    low_usd: round1000(Math.max(low, 0)), mid_usd: round1000(mid), high_usd: round1000(high),
    confidence, confidence_reason: reason, used, subject_adjustments,
  };
}

function fmtH(h: number) { return Math.round(h).toLocaleString("en-US"); }
