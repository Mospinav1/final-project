import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { admin, env } from "../../src/lib/server.ts";
import { runAgentChat } from "../../src/lib/agentchat.ts";

/** Background function ("-background" suffix): runs one Agent Console turn. */
export default async (req: Request) => {
  let id: string | undefined;
  try { id = (await req.json())?.id; } catch { return; }
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return;
  const db = admin();
  const { data: job } = await db.from("agent_jobs").update({ status: "running", updated_at: new Date().toISOString() })
    .eq("id", id).eq("status", "queued").select("*").maybeSingle();
  if (!job) return;
  try {
    const out = await runAgentChat(new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") }), job.agent, job.messages);
    await db.from("agent_jobs").update({ status: "done", result: out, usage: out.usage, updated_at: new Date().toISOString() }).eq("id", id);
  } catch (e: any) {
    console.error("Agent job failed", id, e?.message);
    await db.from("agent_jobs").update({ status: "failed", error: "The agent could not answer. Please try again.", updated_at: new Date().toISOString() }).eq("id", id);
  }
};

export const config: Config = { path: "/api/agent-run" };
