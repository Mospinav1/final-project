/** One valuation, end to end. I/O is injected so it can be tested without network. */
import type Anthropic from "@anthropic-ai/sdk";
import settings from "../../config/pricing-settings.json" with { type: "json" };
import { analysePhotos, findComparables, type Usage } from "./claude.ts";
import { toComparables } from "./normalise.ts";
import { priceAircraft, type PricingSettings, type PriceResult } from "./pricing.ts";
import { Subject } from "./types.ts";

export interface ValuationInput { subject: unknown; manual_comps?: unknown[] }
export interface ValuationOutput {
  result: PriceResult;
  condition: unknown;
  search_notes: string;
  rejected: { reason: string }[];
  usage: Usage;
}

export async function runValuation(
  client: Anthropic,
  input: ValuationInput,
  photos: { media_type: string; data: string }[],
  progress: (step: string) => Promise<void> = async () => {},
  fetchImpl?: typeof fetch,
): Promise<ValuationOutput> {
  const subject = Subject.parse(input.subject);
  await progress("Searching listing sites for comparable aircraft…");
  const [found, photo] = await Promise.all([
    findComparables(client, subject),
    analysePhotos(client, photos, subject.description + (subject.defects ? `\nKnown defects: ${subject.defects}` : "")),
  ]);
  await progress("Checking and converting prices to US dollars…");
  const web = await toComparables(found.listings, { fetchImpl });
  const manual = await toComparables(input.manual_comps ?? [], { userPasted: true, fetchImpl });
  await progress("Calculating the market price…");
  const result = priceAircraft(subject, [...manual.comps, ...web.comps], settings as unknown as PricingSettings, photo.signals);
  const usage: Usage = {
    input_tokens: found.usage.input_tokens + photo.usage.input_tokens,
    output_tokens: found.usage.output_tokens + photo.usage.output_tokens,
    web_search_requests: found.usage.web_search_requests,
  };
  return {
    result, condition: photo.signals, search_notes: found.notes.slice(0, 1000),
    rejected: [...web.rejected, ...manual.rejected].map((r) => ({ reason: r.reason })), usage,
  };
}
