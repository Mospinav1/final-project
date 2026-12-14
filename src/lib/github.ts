/** GitHub access for the Agent Console (skill: github-commits). Token only from env; never logged. */
import { env, HttpError } from "./server.ts";
import { isAllowedPath } from "./paths.ts";

const repo = () => env("GITHUB_REPO", "mospinav1/final-project")!;
const branch = () => env("GITHUB_BRANCH", "main")!;

/** Encode each path segment so "?", "#" or "%" in a path can't change the API URL (e.g. inject ?ref=). */
const encPath = (p: string) => p.split("/").map(encodeURIComponent).join("/");

async function gh(path: string, init: RequestInit = {}, fetchImpl: typeof fetch = fetch) {
  const token = env("GITHUB_TOKEN");
  if (!token) throw new HttpError(503, "The Agent Console is not configured (GitHub token missing).");
  const res = await fetchImpl(`https://api.github.com/repos/${repo()}${path}`, {
    ...init,
    headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "AeroPrice-Agent-Console", ...(init.headers ?? {}) },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new HttpError(502, `GitHub returned ${res.status}.`);
  return res.json();
}

/** Read a text file from the deploy branch. Returns null if missing. Dot-files are never served. */
export async function readRepoFile(path: string, fetchImpl?: typeof fetch): Promise<string | null> {
  if (/(^|\/)\./.test(path) && !path.startsWith(".claude/agents/") && !path.startsWith(".claude/skills/")) return null;
  if (path.includes("..") || path.startsWith("/")) return null;
  if (typeof path !== "string" || path.length > 300) return null;
  const data: any = await gh(`/contents/${encPath(path)}?ref=${encodeURIComponent(branch())}`, {}, fetchImpl);
  if (!data || Array.isArray(data) || data.type !== "file") return null;
  if (data.size > 200_000) return "(file too large to show)";
  return Buffer.from(data.content, "base64").toString("utf8");
}

export async function listRepoDir(path: string, fetchImpl?: typeof fetch): Promise<string[]> {
  if (typeof path !== "string" || path.length > 300 || path.includes("..") || path.startsWith("/")) return [];
  const data: any = await gh(`/contents/${encPath(path.replace(/\/$/, ""))}?ref=${encodeURIComponent(branch())}`, {}, fetchImpl);
  if (!Array.isArray(data)) return [];
  return data.map((e: any) => (e.type === "dir" ? e.path + "/" : e.path)).filter((p: string) => !/(^|\/)\.(?!claude)/.test(p));
}

/** One atomic commit of all files (Git Data API). Every path is re-checked against the allow-list. */
export async function commitFiles(files: { path: string; content: string }[], message: string, fetchImpl?: typeof fetch): Promise<string> {
  if (files.length === 0 || files.length > 20) throw new HttpError(400, "A change must touch between 1 and 20 files.");
  for (const f of files) if (!isAllowedPath(f.path)) throw new HttpError(400, `Agents may not change ${f.path}.`);
  const ref: any = await gh(`/git/ref/heads/${encPath(branch())}`, {}, fetchImpl);
  if (!ref) throw new HttpError(502, "Deploy branch not found.");
  const headSha = ref.object.sha;
  const head: any = await gh(`/git/commits/${headSha}`, {}, fetchImpl);
  const tree: any = await gh(`/git/trees`, { method: "POST", body: JSON.stringify({
    base_tree: head.tree.sha,
    tree: files.map((f) => ({ path: f.path, mode: "100644", type: "blob", content: f.content })),
  }) }, fetchImpl);
  const commit: any = await gh(`/git/commits`, { method: "POST", body: JSON.stringify({ message, tree: tree.sha, parents: [headSha] }) }, fetchImpl);
  await gh(`/git/refs/heads/${encPath(branch())}`, { method: "PATCH", body: JSON.stringify({ sha: commit.sha, force: false }) }, fetchImpl);
  return commit.sha;
}
