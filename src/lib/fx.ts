/** USD conversion (skill: usd-conversion). Frankfurter = free ECB reference rates, no key. */
export interface FxRate { rate: number; date: string; source: "frankfurter" | "frankfurter-stale" }

const cache = new Map<string, { at: number; value: FxRate }>();
const failures = new Map<string, number>();
const DAY = 24 * 60 * 60 * 1000;

export async function usdRate(currency: string, fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<FxRate> {
  const cur = currency.toUpperCase();
  if (!/^[A-Z]{3}$/.test(cur)) throw new Error(`Invalid currency code`);
  if (cur === "USD") return { rate: 1, date: new Date(now).toISOString().slice(0, 10), source: "frankfurter" };
  const hit = cache.get(cur);
  if (hit && now - hit.at < DAY) return hit.value;
  // After a failure, do not hammer (or wait 8 s on) the service again for a minute.
  const failedAt = failures.get(cur);
  if (failedAt !== undefined && now - failedAt < 60_000) {
    if (hit) return { ...hit.value, source: "frankfurter-stale" };
    throw new Error(`Frankfurter recently failed for ${cur}`);
  }
  try {
    const res = await fetchImpl(`https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(cur)}&symbols=USD`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Frankfurter ${res.status}`);
    const body = (await res.json()) as { date: string; rates: { USD?: number } };
    const r = body.rates?.USD;
    if (typeof r !== "number" || !Number.isFinite(r) || r <= 0 || typeof body.date !== "string") throw new Error(`No USD rate for ${cur}`);
    const value: FxRate = { rate: r, date: body.date, source: "frankfurter" };
    cache.set(cur, { at: now, value });
    failures.delete(cur);
    return value;
  } catch (err) {
    failures.set(cur, now);
    if (hit) return { ...hit.value, source: "frankfurter-stale" };
    throw err;
  }
}

export function _clearFxCache() { cache.clear(); failures.clear(); }
