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
  it("bundles all 13 agents with personas", () => {
    expect(AGENTS.length).toBe(13);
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
});
