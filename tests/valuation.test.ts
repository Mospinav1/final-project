import { describe, expect, it } from "vitest";
import { runValuation } from "../src/lib/valuation.ts";

const listing = (o: Record<string, unknown>) => ({
  url: "https://www.globalair.com/aircraft-for-sale/listing-detail/1", category: "jet", make: "Cessna", model: "Citation", variant: "CJ3",
  year: 2015, serial: null, registration: null, airframe_hours: 3000, engines: [], damage_history: "unknown", avionics: [], location_country: "US",
  price: { amount: 5_000_000, currency: "USD", on_request: false }, evidence: "2015 CJ3 3,000 TT $5,000,000", ...o,
});

/** A fake Anthropic client: first call = find comparables (reports listings), second = photos. */
function fakeClient(listings: unknown[]) {
  const calls: any[] = [];
  return {
    calls,
    messages: {
      create: async (req: any) => {
        calls.push(req);
        if (req.tools.some((t: any) => t.name === "report_listings")) {
          return { stop_reason: "tool_use", usage: { input_tokens: 1000, output_tokens: 200, server_tool_use: { web_search_requests: 3 } },
            content: [{ type: "tool_use", name: "report_listings", input: { listings, notes: "ok" } }] };
        }
        return { stop_reason: "tool_use", usage: { input_tokens: 500, output_tokens: 50 },
          content: [{ type: "tool_use", name: "report_condition", input: { paint_poor: true, interior_poor: false, visible_corrosion_or_damage: false, panel_modern_glass: false, notes: ["Faded paint on tail (fairly sure)"] } }] };
      },
    },
  } as any;
}

const subject = { category: "jet", make: "Cessna", model: "Citation", variant: "CJ3", year: 2015, airframe_hours: 3000, description: "Nice jet" };

describe("runValuation", () => {
  it("prices from web + manual comparables, applies photo signals, rejects disallowed sites", async () => {
    const client = fakeClient([
      listing({}),
      listing({ url: "https://www.avbuyer.com/aircraft/2", registration: "N2", price: { amount: 5_100_000, currency: "USD", on_request: false }, airframe_hours: 3100 }),
      listing({ url: "https://www.controller.com/listing/3", registration: "N3" }),
      listing({ url: "https://helitrader.com/x", registration: "N4", price: { amount: null, currency: null, on_request: true }, airframe_hours: 2500 }),
    ]);
    const steps: string[] = [];
    const out = await runValuation(client, { subject, manual_comps: [listing({ url: "https://www.controller.com/listing/9", registration: "N9", airframe_hours: 2900, price: { amount: 4_900_000, currency: "USD", on_request: false } })] },
      [{ media_type: "image/jpeg", data: "AAAA" }], async (s) => { steps.push(s); });
    expect(out.result.status).toBe("priced");
    expect(out.result.used).toHaveLength(3);
    expect(out.rejected.some((r) => /controller\.com/.test(r.reason))).toBe(true);
    expect(out.result.subject_adjustments[0].label).toMatch(/Paint/);
    expect(out.usage.web_search_requests).toBe(3);
    expect(steps.length).toBe(3);
    // web tools are restricted to the allowed domains
    const tools = client.calls[0].tools;
    expect(tools.find((t: any) => t.name === "web_search").allowed_domains).toEqual(["globalair.com", "avbuyer.com", "helitrader.com"]);
    expect(tools.find((t: any) => t.name === "web_fetch").allowed_domains).toEqual(["globalair.com", "avbuyer.com", "helitrader.com"]);
  });

  it("says not enough comparables when only price-on-request listings are found", async () => {
    const client = fakeClient([listing({ price: { amount: null, currency: null, on_request: true } })]);
    const out = await runValuation(client, { subject }, []);
    expect(out.result.status).toBe("not_enough_comparables");
  });

  it("continues after pause_turn, counts fetches and keeps server tool error codes", async () => {
    let n = 0;
    const calls: any[] = [];
    const client = { messages: { create: async (req: any) => {
      calls.push(JSON.parse(JSON.stringify(req)));
      if (!req.tools.some((t: any) => t.name === "report_listings")) return { stop_reason: "end_turn", usage: {}, content: [{ type: "text", text: "no photos" }] };
      n++;
      if (n === 1) return { stop_reason: "pause_turn", usage: { input_tokens: 10, output_tokens: 5, server_tool_use: { web_search_requests: 2, web_fetch_requests: 1 } },
        content: [{ type: "web_fetch_tool_result", content: { type: "web_fetch_tool_result_error", error_code: "url_not_allowed" } }] };
      return { stop_reason: "tool_use", usage: { input_tokens: 10, output_tokens: 5, server_tool_use: { web_search_requests: 1 } },
        content: [{ type: "tool_use", name: "report_listings", input: { listings: [], notes: "none" } }] };
    } } } as any;
    const out = await runValuation(client, { subject }, []);
    expect(calls.filter((c) => c.tools.some((t: any) => t.name === "report_listings"))).toHaveLength(2);
    expect(out.usage.web_search_requests).toBe(3);
    expect(out.usage.web_fetch_requests).toBe(1);
    expect(out.usage.tool_errors).toEqual(["url_not_allowed"]);
  });

  it("ignores a report cut off by max_tokens and survives a failing photo call", async () => {
    const client = { messages: { create: async (req: any) => {
      if (!req.tools.some((t: any) => t.name === "report_listings")) throw new Error("boom");
      return { stop_reason: "max_tokens", usage: {}, content: [{ type: "tool_use", name: "report_listings", input: { listings: [listing({})], notes: "" } }] };
    } } } as any;
    const out = await runValuation(client, { subject }, [{ media_type: "image/jpeg", data: "AAAA" }]);
    expect(out.result.status).toBe("not_enough_comparables");
    expect(out.condition).toBeNull();
  });
});
