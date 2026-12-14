import type { Config, Context } from "@netlify/functions";
import { z } from "zod";
import { admin, checkValuationLimits, flag, handle, HttpError, isOwnPhotoPath, isUuid, json, readJson, recheckValuationLimits, requireUser, startJob } from "../../src/lib/server.ts";
import { Subject } from "../../src/lib/types.ts";

const CreateBody = z.object({
  subject: Subject,
  manual_comps: z.array(z.unknown()).max(20).default([]),
  photo_paths: z.array(z.string().max(200)).max(10).default([]),
});

const publicView = (v: any) => ({
  id: v.id, status: v.status, progress: v.progress, input: v.input, result: v.result, error: v.error, created_at: v.created_at,
});

export default handle(async (req: Request, context: Context) => {
  const user = await requireUser(req);
  const db = admin();
  const id = context.params?.id;

  if (req.method === "GET" && id) {
    if (!isUuid(id)) throw new HttpError(404, "Valuation not found.");
    const { data } = await db.from("valuations").select("*").eq("id", id).eq("user_id", user.id).maybeSingle();
    if (!data) throw new HttpError(404, "Valuation not found.");
    return json(publicView(data));
  }
  if (req.method === "GET") {
    const { data } = await db.from("valuations").select("id,status,input,result,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
    return json({ valuations: (data ?? []).map((v: any) => ({
      id: v.id, status: v.status, created_at: v.created_at,
      title: `${v.input?.subject?.year ?? ""} ${v.input?.subject?.make ?? ""} ${v.input?.subject?.variant ?? ""}`.trim(),
      mid_usd: v.result?.result?.mid_usd ?? null, result_status: v.result?.result?.status ?? null,
    })) });
  }
  if (req.method !== "POST") throw new HttpError(405, "Method not allowed.");

  if (!flag("VALUATIONS_ENABLED")) throw new HttpError(503, "Valuations are paused right now. Please try again later.");
  const parsed = CreateBody.safeParse(await readJson(req));
  if (!parsed.success) throw new HttpError(400, "Please check the form: " + parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).slice(0, 3).join("; "));
  const body = parsed.data;
  if (body.photo_paths.some((p) => !isOwnPhotoPath(user.id, p))) throw new HttpError(400, "Invalid photo.");
  await checkValuationLimits(user.id);

  const { data: row, error } = await db.from("valuations")
    .insert({ user_id: user.id, status: "queued", progress: "Queued…", input: { subject: body.subject, manual_comps: body.manual_comps }, photo_paths: body.photo_paths })
    .select("id").single();
  if (error || !row) throw new HttpError(500, "Could not start the valuation.");
  await recheckValuationLimits(user.id, row.id); // closes the check-then-insert race

  // Kick off the background job (returns 202 at once). The call is HMAC-signed and the job claims only
  // 'queued' rows, so a forged or repeated trigger does nothing.
  await startJob(new URL(req.url).origin, "/api/run-valuation", "valuation", row.id);
  return json({ id: row.id }, 202);
});

export const config: Config = { path: ["/api/valuations", "/api/valuations/:id"], method: ["GET", "POST"] };
