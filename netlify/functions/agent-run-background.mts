import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { admin, env, flag, isUuid, JOB_HEADER, verifyJob } from "../../src/lib/server.ts";
import { runAgentChat } from "../../src/lib/agentchat.ts";

/** Background function ("-background" suffix): runs one Agent Console turn. */
export default async (req: Request) => {
  let id: string | undefined;
  try { id = (await req.json())?.id; } catch { return; }
  if (!isUuid(id)) return;
  if (!verifyJob("agent", id, req.headers.get(JOB_HEADER))) { console.warn("Rejected unsigned agent trigger"); return; }
  if (!flag("AGENT_CONSOLE_ENABLED")) return;
  const db = admin();
  const { data: job } = await db.from("agent_jobs").update({ status: "running", updated_at: new Date().toISOString() })
    .eq("id", id).eq("status", "queued").select("*").maybeSingle();
  if (!job) return;
  try {
    const out = await runAgentChat(new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") }), job.agent, job.messages);
    await db.from("agent_jobs").update({ status: "done", result: out, usage: out.usage, updated_at: new Date().toISOString() }).eq("id", id);
  } catch (e: any) {
    console.error("Agent job failed", id, e?.message);
    // Only super admins can read agent jobs, so a short technical reason helps them fix the cause.
    // API error messages never contain keys; strip anything that looks like one anyway.
    const detail = String(e?.status ?? "") + " " + String(e?.message ?? "unknown").replace(/(sk-ant|github_pat|sb_secret)[\w-]*/g, "[redacted]").slice(0, 300);
    await db.from("agent_jobs").update({ status: "failed", error: `The agent could not answer. Please try again. (Technical detail: ${detail.trim()})`, updated_at: new Date().toISOString() }).eq("id", id);
  }
};

export const config: Config = { path: "/api/agent-run" };
