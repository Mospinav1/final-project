/** Turn raw extracted listings into validated Comparables in USD, de-duplicated (skill: listing-data-model). */
import { Comparable } from "./types.ts";
import { usdRate, type FxRate } from "./fx.ts";
import sources from "../../config/sources.json" with { type: "json" };

export const ALLOWED_DOMAINS: string[] = sources.allowed.map((s) => s.domain);
const MANUAL_ONLY: string[] = sources.manual_only.map((s) => s.domain);
/** Domains limited to some categories in config/sources.json (currently none; kept generic). */
const CATEGORY_LIMITED: { domain: string; categories: string }[] = (sources.allowed as { domain: string; categories?: string }[]).filter((s) => s.categories && s.categories !== "all").map((s) => ({ domain: s.domain, categories: s.categories! }));

export function domainOf(url: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.hostname.replace(/^www\./, "").toLowerCase();
  } catch { return null; }
}
const matches = (d: string, a: string) => d === a || d.endsWith("." + a);
export const isAllowedDomain = (d: string | null) => !!d && ALLOWED_DOMAINS.some((a) => matches(d, a));
export const isManualOnly = (d: string | null) => !!d && MANUAL_ONLY.some((a) => matches(d, a));

const PLACEHOLDER = /^(n\/?a|none|null|unknown|tbc|tba|tbd|-+|\?+)$/i;
/** Serial or registration for comparison: upper case, letters and digits only; placeholders become null. */
export function idKey(v: string | null | undefined): string | null {
  if (!v || PLACEHOLDER.test(v.trim())) return null;
  const k = v.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return k.length >= 3 ? k : null;
}

export async function toComparables(raw: unknown[], opts: { userPasted?: boolean; fetchImpl?: typeof fetch } = {}): Promise<{ comps: Comparable[]; rejected: { item: unknown; reason: string }[] }> {
  const comps: Comparable[] = [];
  const rejected: { item: unknown; reason: string }[] = [];
  const fxMemo = new Map<string, Promise<FxRate>>(); // one lookup per currency per batch
  const rateFor = (cur: string) => { let p = fxMemo.get(cur); if (!p) { p = usdRate(cur, opts.fetchImpl); fxMemo.set(cur, p); } return p; };
  for (const item of raw) {
    // The source label is derived from the URL (or "user"); never trust a label supplied by the model.
    const withSource = item && typeof item === "object"
      ? { ...(item as object), source: opts.userPasted ? "user" : domainOf((item as any).url ?? null) ?? "unknown" }
      : item;
    const parsed = Comparable.safeParse(withSource);
    if (!parsed.success) { rejected.push({ item, reason: "Invalid listing: " + parsed.error.issues[0]?.message }); continue; }
    const c = parsed.data;
    if (c.url && !domainOf(c.url)) { rejected.push({ item, reason: "Listing URL must be http(s)" }); continue; }
    const ms = Date.parse(c.seen_at);
    if (Number.isNaN(ms)) { rejected.push({ item, reason: "Invalid seen_at date" }); continue; }
    c.seen_at = new Date(ms).toISOString();
    if (/^(unknown|n\/?a|tbc|tba|-+)$/i.test(c.variant.trim())) { rejected.push({ item, reason: "Variant is required and must not be a guess" }); continue; }
    c.serial = idKey(c.serial) ? c.serial!.trim() : null;
    c.registration = idKey(c.registration) ? c.registration!.trim() : null;
    const d = domainOf(c.url);
    if (!opts.userPasted) {
      if (!isAllowedDomain(d)) { rejected.push({ item, reason: `Source ${d ?? "unknown"} is not on the allowed list` }); continue; }
      const lim = CATEGORY_LIMITED.find((l) => matches(d!, l.domain));
      if (lim && lim.categories === "helicopters" && !c.category.startsWith("helicopter")) { rejected.push({ item, reason: `${d} is only allowed for helicopters` }); continue; }
    }
    if (!c.price.on_request && c.price.amount != null && c.price.currency) {
      if (c.price.currency.toUpperCase() === "USD") {
        c.price_usd = c.price.amount; c.fx = { rate: 1, date: c.seen_at.slice(0, 10), source: "listing" };
      } else {
        try {
          const fx = await rateFor(c.price.currency.toUpperCase());
          c.price_usd = Math.round(c.price.amount * fx.rate); c.fx = fx;
        } catch { rejected.push({ item, reason: `Could not convert ${c.price.currency} to USD` }); continue; }
      }
    } else { c.price_usd = null; c.fx = null; c.price.on_request = true; }
    comps.push(c);
  }
  return { comps: dedupe(comps), rejected };
}

function sameAircraft(o: Comparable, c: Comparable): boolean {
  const sO = idKey(o.serial), sC = idKey(c.serial);
  const rO = idKey(o.registration), rC = idKey(c.registration);
  if (sO && sC) return sO === sC;            // serials are decisive both ways
  if (rO && rC && rO === rC) return true;    // same registration (serial missing on one side)
  if (o.make.toLowerCase() !== c.make.toLowerCase()) return false;
  if (o.variant.toLowerCase() !== c.variant.toLowerCase() || o.year !== c.year) return false;
  if (rO && rC) return false;                // different registrations: keep apart (a re-registered twin is rarer than two similar aircraft)
  const a = o.airframe_hours, b = c.airframe_hours;
  return a != null && b != null && a > 0 && b > 0 && Math.abs(a - b) <= 0.01 * Math.max(a, b);
}

/** Same serial or registration = same aircraft; else same make+variant+year+hours within 1%. Keep the newest. */
export function dedupe(comps: Comparable[]): Comparable[] {
  const out: Comparable[] = [];
  for (const c of [...comps].sort((a, b) => b.seen_at.localeCompare(a.seen_at))) {
    if (!out.some((o) => sameAircraft(o, c))) out.push(c);
  }
  return out;
}
