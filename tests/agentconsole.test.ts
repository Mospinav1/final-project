import { describe, it, expect, beforeEach } from "vitest";
import { commitFiles, readRepoFile } from "../src/lib/github.ts";
import { AGENTS, runAgentChat } from "../src/lib/agentchat.ts";

function fakeGitHub() {
  const calls: { method: string; url: string; body?: any }[] = [];
  const impl = async (url: string, init: any = {}) => {
    const method = init.method ?? "GET";
    calls.push({ method, url, body: init.body ? JSON.parse(init.body) : undefined });
    const ok = (b: any) => new Response(JSON.stringify(b), { status: 200 });
    if (url.includes("/contents/public/index.html")) return ok({ type: "file", size: 10, content: Buffer.from("<h1>old</h1>").toString("base64") });
    if (url.includes("/contents/")) return new Response("{}", { status: 404 });
    if (url.endsWith("/git/ref/heads/main")) return ok({ object: { sha: "head1" } });
    if (url.endsWith("/git/commits/head1")) return ok({ tree: { sha: "tree1" } });
    if (url.endsWith("/git/trees")) return ok({ sha: "tree2" });
    if (url.endsWith("/git/commits")) return ok({ sha: "commit2" });
    if (url.endsWith("/git/refs/heads/main")) return ok({});
    return new Response("{}", { status: 500 });
  };
  return { calls, impl: impl as unknown as typeof fetch };
}

beforeEach(() => { process.env.GITHUB_TOKEN = "test-token"; process.env.GITHUB_BRANCH = "main"; });

describe("GitHub commits", () => {
  it("makes one atomic commit without force", async () => {
    const gh = fakeGitHub();
    const sha = await commitFiles([{ path: "public/index.html", content: "<h1>new</h1>" }], "msg", gh.impl);
    expect(sha).toBe("commit2");
    const patch = gh.calls.find((c) => c.method === "PATCH")!;
    expect(patch.body).toEqual({ sha: "commit2", force: false });
  });
  it("refuses paths outside the allow-list before calling GitHub", async () => {
    const gh = fakeGitHub();
    for (const p of ["netlify.toml", "src/lib/server.ts", ".env", "../x", "netlify/functions/agents.mts"]) {
      await expect(commitFiles([{ path: p, content: "x" }], "m", gh.impl)).rejects.toThrow();
    }
    expect(gh.calls.length).toBe(0);
  });
  it("never reads dot-files", async () => {
    const gh = fakeGitHub();
    expect(await readRepoFile(".env", gh.impl)).toBeNull();
    expect(gh.calls.length).toBe(0);
  });
});

describe("Agent chat", () => {
  it("bundles every agent with persona, model and personality", () => {
    expect(AGENTS.length).toBeGreaterThanOrEqual(13);
    for (const a of AGENTS) { expect(a.persona).toBeTruthy(); expect(a.model).toBeTruthy(); expect(a.personality).toBeTruthy(); }
    expect(AGENTS.find((a) => a.id === "ui-designer-apple-liquid-glass")?.persona).toBe("Sable");
  });
  it("turns a propose_changes call into a proposal with the old content, and rejects bad paths", async () => {
    const gh = fakeGitHub();
    const replies = [
      { stop_reason: "tool_use", content: [{ type: "tool_use", id: "t1", name: "propose_changes", input: { summary: "bad", files: [{ path: "netlify.toml", content: "x" }] } }] },
      { stop_reason: "tool_use", content: [{ type: "tool_use", id: "t2", name: "propose_changes", input: { summary: "Bigger title", files: [{ path: "public/index.html", content: "<h1>new</h1>" }] } }] },
      { stop_reason: "end_turn", content: [{ type: "text", text: "I proposed a bigger title." }] },
    ];
    const seen: any[] = [];
    const client: any = { messages: { create: async (req: any) => { seen.push(JSON.parse(JSON.stringify(req.messages))); return { ...replies.shift(), usage: { input_tokens: 1, output_tokens: 1 } }; } } };
    const out = await runAgentChat(client, "ui-designer-apple-liquid-glass", [{ role: "user", content: "Make the title bigger" }], gh.impl);
    expect(out.reply).toBe("I proposed a bigger title.");
    expect(out.proposal?.files).toEqual([{ path: "public/index.html", content: "<h1>new</h1>", old: "<h1>old</h1>" }]);
    expect(JSON.stringify(seen[1])).toContain("not allowed");
  });
  const fakeClient = (replies: any[], seen: any[] = []) => ({ messages: { create: async (req: any) => { seen.push(JSON.parse(JSON.stringify(req))); return { ...replies.shift(), usage: { input_tokens: 1, output_tokens: 1 } }; } } }) as any;

  it("uses the agent's own model, instructions and skills, and can read its knowledge folder", async () => {
    const gh = fakeGitHub();
    const seen: any[] = [];
    const agent = AGENTS.find((a) => a.id === "agent-console-engineer")!;
    const client = fakeClient([
      { stop_reason: "tool_use", content: [{ type: "tool_use", id: "k1", name: "read_file", input: { path: "knowledge/agent-console-engineer/README.md" } }] },
      { stop_reason: "end_turn", content: [{ type: "text", text: "Done." }] },
    ], seen);
    await runAgentChat(client, agent.id, [{ role: "user", content: "hi" }], gh.impl);
    expect(seen[0].model).toMatch(/^claude-/);
    expect(seen[0].system).toContain(agent.prompt.slice(0, 60));
    expect(seen[0].system).toContain('<skill name="github-commits">');
    expect(seen[0].system).toContain("knowledge/agent-console-engineer/");
    expect(gh.calls.some((c) => c.url.includes("/contents/knowledge/agent-console-engineer/README.md?ref=main"))).toBe(true);
  });

  it("starts the window on a user turn and rejects duplicate paths", async () => {
    const gh = fakeGitHub();
    const seen: any[] = [];
    const msgs: any[] = [];
    for (let i = 0; i < 21; i++) msgs.push({ role: i % 2 ? "assistant" : "user", content: `m${i}` });
    const client = fakeClient([
      { stop_reason: "tool_use", content: [{ type: "tool_use", id: "d1", name: "propose_changes", input: { summary: "dup", files: [{ path: "public/a.js", content: "1" }, { path: "public/a.js", content: "2" }] } }] },
      { stop_reason: "end_turn", content: [{ type: "text", text: "ok" }] },
    ], seen);
    const out = await runAgentChat(client, "qa-engineer", msgs, gh.impl);
    expect(seen[0].messages[0].role).toBe("user");
    expect(out.proposal).toBeNull();
    expect(JSON.stringify(seen[1].messages)).toContain("only once");
  });

  it("says so when the answer is cut off", async () => {
    const client = fakeClient([{ stop_reason: "max_tokens", content: [{ type: "text", text: "Here is" }] }]);
    const out = await runAgentChat(client, "qa-engineer", [{ role: "user", content: "x" }], fakeGitHub().impl);
    expect(out.reply).toContain("cut off");
    expect(out.proposal).toBeNull();
  });
});
