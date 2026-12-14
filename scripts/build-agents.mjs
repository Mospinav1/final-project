// Build step: bundle the team (.claude/agents + .claude/skills) into src/generated/agents.json
// so Netlify Functions can import it as a module (files read with fs at runtime are not bundled).
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)); // decodes %20 etc. and works on Windows
const brains = readFileSync(join(root, "docs/agent-brains.md"), "utf8");

function frontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i < 0) continue;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if (v.startsWith('"')) v = JSON.parse(v);
    else if (v.startsWith("[")) v = v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean);
    meta[k] = v;
  }
  return { meta, body: m[2] };
}

function listFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? listFiles(p) : [p.slice(root.length)];
  });
}

const skills = {};
for (const d of readdirSync(join(root, ".claude/skills"))) {
  const f = join(root, ".claude/skills", d, "SKILL.md");
  if (existsSync(f)) skills[d] = frontmatter(readFileSync(f, "utf8")).body.trim();
}

const agents = readdirSync(join(root, ".claude/agents")).filter((f) => f.endsWith(".md")).sort().map((f) => {
  const { meta, body } = frontmatter(readFileSync(join(root, ".claude/agents", f), "utf8"));
  const person = body.match(/You are \*\*([^*]+)\*\*\.\s*([^\n]*)/);
  const row = brains.split("\n").find((l) => l.includes(`\`${meta.name}\``));
  return {
    id: meta.name,
    description: meta.description,
    model: meta.model ?? "sonnet",
    persona: person?.[1] ?? meta.name,
    personality: person?.[2] ?? "",
    skills: meta.skills ?? [],
    prompt: body.trim(),
    knowledge: listFiles(join(root, "knowledge", meta.name)),
    in_brains_doc: Boolean(row),
  };
});

mkdirSync(join(root, "src/generated"), { recursive: true });
writeFileSync(join(root, "src/generated/agents.json"), JSON.stringify({ built_at: new Date().toISOString(), agents, skills }, null, 1));
console.log(`Bundled ${agents.length} agents and ${Object.keys(skills).length} skills.`);
