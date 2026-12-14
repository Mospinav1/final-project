import type { Config } from "@netlify/functions";
import { env, flag, json } from "../../src/lib/server.ts";

/** Public, non-secret settings for the browser. */
export default async () => json({
  supabaseUrl: env("SUPABASE_URL") ?? null,
  supabasePublishableKey: env("SUPABASE_PUBLISHABLE_KEY") ?? null,
  valuationsEnabled: flag("VALUATIONS_ENABLED"),
  agentConsoleEnabled: flag("AGENT_CONSOLE_ENABLED"),
  dailyLimitPerUser: Number(env("DAILY_LIMIT_PER_USER", "5")),
}, 200, { "cache-control": "public, max-age=300" });

export const config: Config = { path: "/api/config", method: "GET" };
