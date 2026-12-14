/** Turn raw extracted listings into validated Comparables in USD, de-duplicated (skill: listing-data-model). */
import { Comparable } from "./types.ts";
import { usdRate } from "./fx.ts";
import sources from "../../config/sources.json" with { type: "json" };

export const ALLOWED_DOMAINS: string[] = sources.allowed.map((s) => s.domain);
const MANUAL_ONLY: string[] = sources.manual_only.map((s) => s.domain);

export function domainOf(url: string | null): string | null {
  if (!url) return null;
  try { return new URL(url).hostname.replace(/^www\./, "").toLowerCase(); } catch { return null; }
}
export const isAllowedDomain = (d: string | null) => !!d && ALLOWED_DOMAINS.some((a) => d === a || d.endsWith("." + a));
export const isManualOnly = (d: string | null) => !!d && MANUAL_ONLY.some((a) => d === a || d.endsWith("." + a));

export async function toComparables(raw: unknown[], opts: { userPasted?: boolean; fetchImpl?: typeof fetch } = {}): Promise<{ comps: Comparable[]; rejected: { item: unknown; reason: string }[] }> {
  const comps: Comparable[] = [];
  const rejected: { item: unknown; reason: string }[] = [];
  for (const item of raw) {
    const withSource = item && typeof item === "object"
      ? { source: opts.userPasted ? "user" : domainOf((item as any).url ?? null) ?? "unknown", ...(item as object) }
      : item;
    const parsed = Comparable.safeParse(withSource);
    if (!parsed.success) { rejected.push({ item, reason: "Invalid listing: " + parsed.error.issues[0]?.message }); continue; }
    const c = parsed.data;
    const d = domainOf(c.url);
    if (!opts.userPasted && !isAllowedDomain(d)) { rejected.push({ item, reason: `Source ${d ?? "unknown"} is not on the allowed list` }); continue; }
    if (opts.userPasted) c.source = "user";
    if (!c.price.on_request && c.price.amount != null && c.price.currency) {
      if (c.price.currency.toUpperCase() === "USD") {
        c.price_usd = c.price.amount; c.fx = { rate: 1, date: c.seen_at.slice(0, 10), source: "listing" };
      } else {
        try {
          const fx = await usdRate(c.price.currency, opts.fetchImpl);
          c.price_usd = Math.round(c.price.amount * fx.rate); c.fx = fx;
        } catch { rejected.push({ item, reason: `Could not convert ${c.price.currency} to USD` }); continue; }
      }
    } else { c.price_usd = null; c.price.on_request = true; }
    comps.push(c);
  }
  return { comps: dedupe(comps), rejected };
}

/** Same serial or registration = same aircraft; else same variant+year+hours within 1%. Keep the newest. */
export function dedupe(comps: Comparable[]): Comparable[] {
  const out: Comparable[] = [];
  for (const c of [...comps].sort((a, b) => b.seen_at.localeCompare(a.seen_at))) {
    const dup = out.find((o) =>
      (c.serial && o.serial && c.serial.toUpperCase() === o.serial.toUpperCase()) ||
      (c.registration && o.registration && c.registration.toUpperCase() === o.registration.toUpperCase()) ||
      (o.variant.toLowerCase() === c.variant.toLowerCase() && o.year === c.year && o.airframe_hours != null && c.airframe_hours != null &&
        Math.abs(o.airframe_hours - c.airframe_hours) <= 0.01 * Math.max(o.airframe_hours, c.airframe_hours)));
    if (!dup) out.push(c);
  }
  return out;
}
