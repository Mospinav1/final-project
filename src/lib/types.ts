import { z } from "zod";

export const CATEGORIES = ["jet", "turboprop", "piston-single", "piston-twin", "helicopter-turbine", "helicopter-piston"] as const;
export const Category = z.enum(CATEGORIES);
export type Category = z.infer<typeof Category>;

export const Program = z.enum(["none", "unknown", "JSSI", "MSP", "ESP", "TAP", "CorporateCare", "PowerAdvantage", "other"]);

export const Engine = z.object({
  hours_since_new: z.number().nonnegative().nullable().default(null),
  hours_since_overhaul: z.number().nonnegative().nullable().default(null),
  tbo_hours: z.number().positive().nullable().default(null),
  program: Program.default("unknown"),
});
export type Engine = z.infer<typeof Engine>;

/** The single comparable format every source converts to (skill: listing-data-model). */
export const Comparable = z.object({
  source: z.string().min(1),
  url: z.string().url().nullable().default(null),
  seen_at: z.string().default(() => new Date().toISOString()),
  category: Category,
  make: z.string().min(1),
  model: z.string().min(1),
  variant: z.string().min(1),
  year: z.number().int().min(1930).max(2100),
  serial: z.string().nullable().default(null),
  registration: z.string().nullable().default(null),
  airframe_hours: z.number().nonnegative().nullable().default(null),
  engines: z.array(Engine).default([]),
  damage_history: z.enum(["none", "yes", "unknown"]).default("unknown"),
  avionics: z.array(z.string()).default([]),
  location_country: z.string().nullable().default(null),
  price: z.object({
    amount: z.number().positive().nullable(),
    currency: z.string().length(3).nullable(),
    on_request: z.boolean(),
  }),
  price_usd: z.number().positive().nullable().default(null),
  fx: z.object({ rate: z.number().positive(), date: z.string(), source: z.enum(["listing", "frankfurter", "frankfurter-stale"]) }).nullable().default(null),
  evidence: z.string().max(500).default(""),
});
export type Comparable = z.infer<typeof Comparable>;

/** What the user enters about their aircraft. */
export const Subject = z.object({
  category: Category,
  make: z.string().min(1).max(60),
  model: z.string().min(1).max(60),
  variant: z.string().min(1).max(60),
  year: z.number().int().min(1930).max(new Date().getFullYear() + 2),
  airframe_hours: z.number().nonnegative().max(100000),
  engines: z.array(Engine).max(4).default([]),
  damage_history: z.enum(["none", "yes", "unknown"]).default("unknown"),
  defects: z.string().max(2000).default(""),
  avionics: z.array(z.string().max(60)).max(30).default([]),
  description: z.string().max(4000).default(""),
  registration: z.string().max(12).nullable().default(null),
});
export type Subject = z.infer<typeof Subject>;

export const ConditionSignals = z.object({
  paint_poor: z.boolean().default(false),
  interior_poor: z.boolean().default(false),
  visible_corrosion_or_damage: z.boolean().default(false),
  panel_modern_glass: z.boolean().default(false),
  notes: z.array(z.string().max(200)).max(10).default([]),
});
export type ConditionSignals = z.infer<typeof ConditionSignals>;
