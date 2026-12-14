import type { Config } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { admin, env, flag, isOwnPhotoPath, isUuid, JOB_HEADER, verifyJob } from "../../src/lib/server.ts";
import { runValuation } from "../../src/lib/valuation.ts";

/** Background function (up to 15 min). Claims a queued valuation and runs it. */
export default async (req: Request) => {
  let id: string | undefined;
  try { id = (await req.json())?.id; } catch { return; }
  if (!isUuid(id)) return;
  if (!verifyJob("valuation", id, req.headers.get(JOB_HEADER))) { console.warn("Rejected unsigned valuation trigger"); return; }
  const db = admin();
  if (!flag("VALUATIONS_ENABLED")) {
    await db.from("valuations").update({ status: "failed", error: "Valuations are paused right now. Please try again later.", updated_at: new Date().toISOString() }).eq("id", id).eq("status", "queued");
    return;
  }
  const { data: job } = await db.from("valuations").update({ status: "running", progress: "Starting…", updated_at: new Date().toISOString() })
    .eq("id", id).eq("status", "queued").select("*").maybeSingle();
  if (!job) return; // already claimed or not found

  const progress = async (p: string) => { await db.from("valuations").update({ progress: p, updated_at: new Date().toISOString() }).eq("id", id); };
  try {
    const photos: { media_type: string; data: string }[] = [];
    for (const path of (job.photo_paths ?? []).slice(0, 10)) {
      if (!isOwnPhotoPath(job.user_id, path)) continue;
      const { data } = await db.storage.from("aircraft-photos").download(path);
      if (!data) continue;
      photos.push({ media_type: data.type || "image/jpeg", data: Buffer.from(await data.arrayBuffer()).toString("base64") });
    }
    const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY") });
    const out = await runValuation(client, job.input, photos, progress);
    await db.from("valuations").update({ status: "done", progress: "Done", result: out, usage: out.usage, updated_at: new Date().toISOString() }).eq("id", id);
  } catch (e: any) {
    console.error("Valuation failed", id, e?.message);
    await db.from("valuations").update({ status: "failed", error: "The valuation could not be completed. Please try again.", updated_at: new Date().toISOString() }).eq("id", id);
  }
};

// The "-background" filename suffix makes Netlify run this as a background function (15 min, returns 202).
export const config: Config = { path: "/api/run-valuation" };
