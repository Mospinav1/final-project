import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { admin, flag, handle, HttpError, isUuid, json, readJson, requireUser, startJob } from "../../src/lib/server.ts";
import { AGENTS, getAgent } from "../../src/lib/agentchat.ts";
import { commitFiles, readRepoFile } from "../../src/lib/github.ts";
import { isAllowedPath } from "../../src/lib/paths.ts";

const ChatBody = z.object({
  agent: z.string().max(60),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) })).min(1).max(30),
});

const ProposalFiles = z.array(z.object({
  path: z.string().refine(isAllowedPath, "path not allowed"),
  content: z.string().max(400_000),
  old: z.string().nullable(),
})).min(1).max(20);

/** Agent Console API: super_admin only, on every route. */
export default handle(async (req: Request, context: Context) => {
  if (!flag("AGENT_CONSOLE_ENABLED")) throw new HttpError(503, "The Agent Console is switched off.");
  const user = await requireUser(req, "super_admin");
  const db = admin();
  const { id, action } = context.params ?? {};
  const url = new URL(req.url);

  if (req.method === "GET" && url.pathname === "/api/agents") {
    return json({ agents: AGENTS.map(({ prompt, ...a }) => a) });
  }
  if (req.method === "POST" && url.pathname === "/api/agents/chat") {
    const p = ChatBody.safeParse(await readJson(req));
    if (!p.success || !getAgent(p.data.agent)) throw new HttpError(400, "Unknown agent or bad message.");
    const since = new Date(Date.now() - 86_400_000).toISOString();
    const { count } = await db.from("agent_jobs").select("id", { count: "exact", head: true }).gte("created_at", since);
    if ((count ?? 0) >= 100) throw new HttpError(429, "Agent Console daily limit reached.");
    const { data: row, error } = await db.from("agent_jobs").insert({ user_id: user.id, agent: p.data.agent, messages: p.data.messages }).select("id").single();
    if (error || !row) throw new HttpError(500, "Could not start the chat.");
    await startJob(url.origin, "/api/agent-run", "agent", row.id);
    return json({ id: row.id }, 202);
  }
  if (id) {
    if (!isUuid(id)) throw new HttpError(404, "Not found.");
    const { data: job } = await db.from("agent_jobs").select("*").eq("id", id).eq("user_id", user.id).maybeSingle();
    if (!job) throw new HttpError(404, "Not found.");
    if (req.method === "GET" && !action) return json({ id: job.id, agent: job.agent, status: job.status, result: job.result, error: job.error, commit_sha: job.commit_sha });
    if (req.method === "POST" && (action === "approve" || action === "reject")) {
      // Atomic claim so a double click can't commit twice.
      const next = action === "approve" ? "approved" : "rejected";
      const { data: claimed } = await db.from("agent_jobs").update({ status: next, updated_at: new Date().toISOString() }).eq("id", id).eq("status", "done").select("*").maybeSingle();
      if (!claimed) throw new HttpError(409, "This proposal was already handled or isn't ready.");
      if (action === "reject") return json({ status: "rejected" });
      const proposal = claimed.result?.proposal;
      const files = ProposalFiles.safeParse(proposal?.files);
      if (!files.success) {
        await db.from("agent_jobs").update({ status: "done" }).eq("id", id);
        throw new HttpError(400, "There is nothing valid to approve.");
      }
      try {
        // The owner approved a diff against `old`. If a file changed on GitHub since then, stop (no silent overwrite).
        for (const f of files.data) {
          if (f.old === "(file too large to show)") throw new HttpError(400, `${f.path} is too large to review safely here.`);
          const now = await readRepoFile(f.path);
          if (now !== f.old) throw new HttpError(409, `${f.path} changed on GitHub since this proposal was made. Ask the agent again.`);
        }
        const agent = getAgent(claimed.agent);
        const summary = String(proposal.summary ?? "").replace(/[\r\n]+/g, " ").slice(0, 200);
        const sha = await commitFiles(files.data.map((f) => ({ path: f.path, content: f.content })),
          `[agent:${claimed.agent}] ${summary}\n\n${agent?.persona ?? claimed.agent} proposed this in the AeroPrice Agent Console.\nApproved-by: ${user.email ?? user.id}`);
        await db.from("agent_jobs").update({ commit_sha: sha }).eq("id", id);
        return json({ status: "approved", commit_sha: sha });
      } catch (e) {
        await db.from("agent_jobs").update({ status: "done" }).eq("id", id); // allow retry
        throw e;
      }
    }
  }
  throw new HttpError(404, "Not found.");
});

export const config: Config = { path: ["/api/agents", "/api/agents/chat", "/api/agents/jobs/:id", "/api/agents/jobs/:id/:action"], method: ["GET", "POST"] };
