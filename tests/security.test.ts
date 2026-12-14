/** Security tests (security-engineer). No network: Supabase and fetch are mocked. */
import { beforeEach, describe, expect, it, vi } from "vitest";

// ---- fake Supabase client -------------------------------------------------------------------
const state = { user: null as null | { id: string; email: string }, role: "user", mineCount: 0, allCount: 0, deleted: [] as string[] };
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { getUser: async (t: string) => (t === "good" && state.user ? { data: { user: state.user }, error: null } : { data: { user: null }, error: { message: "bad jwt" } }) },
    from: (table: string) => {
      const q: any = { filters: {} as Record<string, unknown> };
      q.select = () => q; q.gte = () => q;
      q.eq = (k: string, v: unknown) => { q.filters[k] = v; return q; };
      q.maybeSingle = async () => ({ data: table === "profiles" ? { role: state.role } : null });
      q.delete = () => { q.isDelete = true; return q; };
      q.then = (res: any) => {
        if (q.isDelete) { state.deleted.push(String(q.filters.id)); return res({ error: null }); }
        return res({ count: q.filters.user_id ? state.mineCount : state.allCount, error: null });
      };
      return q;
    },
  }),
}));

const server = await import("../src/lib/server.ts");
const { isAllowedPath } = await import("../src/lib/paths.ts");
const { readRepoFile } = await import("../src/lib/github.ts");

const UID = "0b0e7c1e-1234-4abc-9def-0123456789ab";
const req = (auth?: string) => new Request("https://x.test/api/valuations", { headers: auth ? { authorization: auth } : {} });

beforeEach(() => {
  process.env.SUPABASE_URL = "https://fake.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "test-secret-not-real";
  process.env.GITHUB_TOKEN = "test-token";
  process.env.GITHUB_BRANCH = "main";
  Object.assign(state, { user: { id: UID, email: "owner@example.com" }, role: "user", mineCount: 0, allCount: 0, deleted: [] });
});

describe("requireUser", () => {
  it("401 without a bearer token", async () => {
    await expect(server.requireUser(req())).rejects.toMatchObject({ status: 401 });
    await expect(server.requireUser(req("Basic abc"))).rejects.toMatchObject({ status: 401 });
  });
  it("401 with a token Supabase Auth rejects", async () => {
    await expect(server.requireUser(req("Bearer forged"))).rejects.toMatchObject({ status: 401 });
  });
  it("403 when a normal user asks for super_admin", async () => {
    await expect(server.requireUser(req("Bearer good"), "super_admin")).rejects.toMatchObject({ status: 403 });
  });
  it("passes a super_admin whose role comes from profiles", async () => {
    state.role = "super_admin";
    await expect(server.requireUser(req("Bearer good"), "super_admin")).resolves.toMatchObject({ id: UID, role: "super_admin" });
  });
});

describe("rate limits", () => {
  it("429 at the per-user limit before inserting", async () => {
    state.mineCount = 5;
    await expect(server.checkValuationLimits(UID)).rejects.toMatchObject({ status: 429 });
  });
  it("after insert, deletes the new row and returns 429 when a parallel burst went over", async () => {
    state.mineCount = 6; // 5 allowed, this insert made it 6
    await expect(server.recheckValuationLimits(UID, "row-1")).rejects.toMatchObject({ status: 429 });
    expect(state.deleted).toEqual(["row-1"]);
  });
  it("keeps the row when within limits", async () => {
    state.mineCount = 5; state.allCount = 10;
    await expect(server.recheckValuationLimits(UID, "row-2")).resolves.toBeUndefined();
    expect(state.deleted).toEqual([]);
  });
});

describe("background job signatures", () => {
  it("accepts only the right kind and id", () => {
    const sig = server.signJob("valuation", UID);
    expect(server.verifyJob("valuation", UID, sig)).toBe(true);
    expect(server.verifyJob("agent", UID, sig)).toBe(false);
    expect(server.verifyJob("valuation", UID.replace("0b", "0c"), sig)).toBe(false);
    expect(server.verifyJob("valuation", UID, null)).toBe(false);
    expect(server.verifyJob("valuation", UID, "zz")).toBe(false);
  });
  it("fails closed when no signing key is configured", () => {
    delete process.env.SUPABASE_SECRET_KEY; delete process.env.JOB_SIGNING_SECRET;
    expect(server.verifyJob("valuation", UID, "a".repeat(64))).toBe(false);
  });
});

describe("input checks", () => {
  it("photo paths stay in the user's own folder", () => {
    expect(server.isOwnPhotoPath(UID, `${UID}/9f1c2d3e-aaaa-bbbb-cccc-111122223333.jpg`)).toBe(true);
    for (const p of [`${UID}/../other/x.jpg`, `${UID}/sub/x.jpg`, `other/${UID}/x.jpg`, `${UID}/x.svg`, `${UID}/x.jpg?x=1`, 42])
      expect(server.isOwnPhotoPath(UID, p)).toBe(false);
  });
  it("uuids", () => {
    expect(server.isUuid(UID)).toBe(true);
    expect(server.isUuid("------------------------------------")).toBe(false);
    expect(server.isUuid("1 or 1=1")).toBe(false);
  });
  it("JSON responses are no-store and nosniff, errors don't leak internals", async () => {
    const h = server.handle(async () => { throw new Error("db password is hunter2"); });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await h(new Request("https://x.test"), {});
    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(await res.text()).not.toContain("hunter2");
  });
});

describe("Agent Console path allow-list", () => {
  it.each(["src/lib/claude.ts", "src/lib/normalise.ts", "src/lib/agentchat.ts", "src/lib/github.ts", "SRC/lib/server.ts", "public/_headers", "public/_redirects", "public/_Headers", "public//x.js", "public/a%2e%2e/x", "config/sources.json", "netlify/functions/valuations.mts", "supabase/migrations/x.sql"])
    ("rejects %s", (p) => expect(isAllowedPath(p)).toBe(false));
  it.each(["src/lib/pricing.ts", "public/app.js", "public/styles.css", "docs/security-review.md"])("allows %s", (p) => expect(isAllowedPath(p)).toBe(true));
});

describe("GitHub reads", () => {
  it("encodes ? and # so a path can't change the ref or query", async () => {
    const urls: string[] = [];
    const f = (async (u: string) => { urls.push(u); return new Response("{}", { status: 404 }); }) as unknown as typeof fetch;
    await readRepoFile("public/x?ref=evil#y", f);
    expect(urls[0]).toContain("/contents/public/x%3Fref%3Devil%23y?ref=main");
  });
  it("never sends the token anywhere but api.github.com", async () => {
    const seen: { url: string; auth: string }[] = [];
    const f = (async (u: string, init: any) => { seen.push({ url: u, auth: init.headers.authorization }); return new Response("{}", { status: 404 }); }) as unknown as typeof fetch;
    await readRepoFile("docs/README.md", f);
    expect(seen[0].url.startsWith("https://api.github.com/repos/")).toBe(true);
  });
});
