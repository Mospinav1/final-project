/** USD conversion (skill: usd-conversion). Frankfurter = free ECB reference rates, no key. */
export interface FxRate { rate: number; date: string; source: "frankfurter" | "frankfurter-stale" }

const cache = new Map<string, { at: number; value: FxRate }>();
const DAY = 24 * 60 * 60 * 1000;

export async function usdRate(currency: string, fetchImpl: typeof fetch = fetch, now = Date.now()): Promise<FxRate> {
  const cur = currency.toUpperCase();
  if (cur === "USD") return { rate: 1, date: new Date(now).toISOString().slice(0, 10), source: "frankfurter" };
  const hit = cache.get(cur);
  if (hit && now - hit.at < DAY) return hit.value;
  try {
    const res = await fetchImpl(`https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(cur)}&symbols=USD`, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Frankfurter ${res.status}`);
    const body = (await res.json()) as { date: string; rates: { USD?: number } };
    if (!body.rates?.USD) throw new Error(`No USD rate for ${cur}`);
    const value: FxRate = { rate: body.rates.USD, date: body.date, source: "frankfurter" };
    cache.set(cur, { at: now, value });
    return value;
  } catch (err) {
    if (hit) return { ...hit.value, source: "frankfurter-stale" };
    throw err;
  }
}

export function _clearFxCache() { cache.clear(); }
