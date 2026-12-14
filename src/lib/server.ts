/** Shared helpers for Netlify Functions (skills: secure-by-design, netlify-functions). */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const env = (k: string, fallback?: string) => {
  const v = (globalThis as any).Netlify?.env?.get?.(k) ?? process.env[k] ?? fallback;
  return v;
};
export const flag = (k: string, dflt = true) => {
  const v = env(k);
  return v == null ? dflt : !["false", "0", "off", "no"].includes(String(v).toLowerCase());
};

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }

export const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

export function handle(fn: (req: Request, ctx: any) => Promise<Response>) {
  return async (req: Request, ctx: any) => {
    try { return await fn(req, ctx); }
    catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error("Unhandled error", e instanceof Error ? e.message : e);
      return json({ error: "Something went wrong. Please try again." }, 500);
    }
  };
}

let _admin: SupabaseClient | null = null;
/** Server-only client with the secret key (bypasses RLS). Never send to the browser. */
export function admin(): SupabaseClient {
  if (_admin) return _admin;
  const url = env("SUPABASE_URL"), key = env("SUPABASE_SECRET_KEY");
  if (!url || !key) throw new HttpError(503, "Server is not configured yet (Supabase).");
  _admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return _admin;
}

export type Role = "user" | "super_admin";
export interface AuthedUser { id: string; email: string | null; role: Role }

/** Verify the Supabase access token on EVERY request, then load the role from profiles. 401/403 otherwise. */
export async function requireUser(req: Request, role?: Role): Promise<AuthedUser> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token) throw new HttpError(401, "Please sign in.");
  const db = admin();
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) throw new HttpError(401, "Your session has expired. Please sign in again.");
  const { data: profile } = await db.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  const userRole: Role = profile?.role === "super_admin" ? "super_admin" : "user";
  if (role === "super_admin" && userRole !== "super_admin") throw new HttpError(403, "This page is only for the app's administrator.");
  return { id: data.user.id, email: data.user.email ?? null, role: userRole };
}

/** Per-user and global daily valuation limits (decision D-06). */
export async function checkValuationLimits(userId: string) {
  const db = admin();
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const perUser = Number(env("DAILY_LIMIT_PER_USER", "5"));
  const global = Number(env("DAILY_LIMIT_GLOBAL", "100"));
  const mine = await db.from("valuations").select("id", { count: "exact", head: true }).eq("user_id", userId).gte("created_at", since);
  if ((mine.count ?? 0) >= perUser) throw new HttpError(429, `You've reached today's limit of ${perUser} valuations. Please try again tomorrow.`);
  const all = await db.from("valuations").select("id", { count: "exact", head: true }).gte("created_at", since);
  if ((all.count ?? 0) >= global) throw new HttpError(429, "AeroPrice has reached its daily limit. Please try again tomorrow.");
}

export async function readJson<T = unknown>(req: Request, maxBytes = 200_000): Promise<T> {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "Request too large.");
  try { return JSON.parse(text) as T; } catch { throw new HttpError(400, "Invalid JSON."); }
}
