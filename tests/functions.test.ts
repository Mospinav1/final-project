import { beforeEach, describe, expect, it, vi } from "vitest";

// Fake Supabase: mutable state the tests configure. Mocks the package, so the real server.ts helpers run.
const state: any = {};
function builder(table: string) {
  const b: any = {
    _op: "select", _opts: undefined as any,
    select(_c?: string, opts?: any) { b._opts = opts; return b; },
    insert(row: any) { b._op = "insert"; state.inserted = { table, row }; return b; },
    update(row: any) { b._op = "update"; state.updated = { table, row }; return b; },
    eq() { return b; }, gte() { return b; }, order() { return b; }, limit() { return b; },
    maybeSingle: async () => ({ data: b._op === "update" ? (state.claim ?? null) : state.single?.[table] ?? null }),
    single: async () => state.insertResult ?? { data: { id: "new-id" }, error: null },
    then(res: any, rej: any) {
      const count = table === "valuations" ? state.counts?.[b._calls++] ?? 0 : state.agentCount ?? 0;
      return Promise.resolve({ data: state.list ?? [], count }).then(res, rej);
    },
    _calls: 0,
  };
  return b;
}
const counters = { valuationsCalls: 0 };
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { getUser: async (t: string) => (t === "good" ? { data: { user: { id: "u1", email: "a@b.c" } }, error: null } : t === "admin" ? { data: { user: { id: "adm", email: "o@b.c" } }, error: null } : { data: { user: null }, error: { message: "bad" } }) },
    from: (table: string) => {
      const b = builder(table);
      if (table === "valuations") { b._calls = counters.valuationsCalls++ % 2; }
      return b;
    },
  }),
}));

process.env.SUPABASE_URL = "http://fake.local";
process.env.SUPABASE_SECRET_KEY = "fake-test-key";

const { default: valuations } = await import("../netlify/functions/valuations.mts");
const { default: agents } = await import("../netlify/functions/agents.mts");

const subject = { category: "jet", make: "Cessna", model: "Citation", variant: "CJ3", year: 2014, airframe_hours: 3000 };
const req = (method: string, path: string, opts: { token?: string; body?: unknown; raw?: string } = {}) =>
  new Request("http://localhost" + path, {
    method,
    headers: { ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {}), "content-type": "application/json" },
    body: method === "GET" ? undefined : opts.raw ?? JSON.stringify(opts.body ?? {}),
  });

beforeEach(() => {
  for (const k of Object.keys(state)) delete state[k];
  counters.valuationsCalls = 0;
  state.single = { profiles: { role: "user" } };
  delete process.env.VALUATIONS_ENABLED; delete process.env.AGENT_CONSOLE_ENABLED;
  delete process.env.DAILY_LIMIT_PER_USER; delete process.env.DAILY_LIMIT_GLOBAL;
  vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 202 })));
});

describe("valuations function", () => {
  it("401 without token", async () => {
    const r = await valuations(req("GET", "/api/valuations"), { params: {} });
    expect(r.status).toBe(401);
  });
  it("401 with an invalid token", async () => {
    const r = await valuations(req("GET", "/api/valuations", { token: "nope" }), { params: {} });
    expect(r.status).toBe(401);
  });
  it("401 with a non-Bearer scheme", async () => {
    const r = await valuations(new Request("http://localhost/api/valuations", { headers: { authorization: "Basic abc" } }), { params: {} });
    expect(r.status).toBe(401);
  });
  it("503 when VALUATIONS_ENABLED=false", async () => {
    process.env.VALUATIONS_ENABLED = "false";
    const r = await valuations(req("POST", "/api/valuations", { token: "good", body: { subject } }), { params: {} });
    expect(r.status).toBe(503);
  });
  it("400 on invalid JSON", async () => {
    const r = await valuations(req("POST", "/api/valuations", { token: "good", raw: "{not json" }), { params: {} });
    expect(r.status).toBe(400);
  });
  it("400 on missing subject", async () => {
    const r = await valuations(req("POST", "/api/valuations", { token: "good", body: {} }), { params: {} });
    expect(r.status).toBe(400);
  });
  it("400 on photo path outside the user's folder", async () => {
    const r = await valuations(req("POST", "/api/valuations", { token: "good", body: { subject, photo_paths: ["other-user/x.jpg"] } }), { params: {} });
    expect(r.status).toBe(400);
  });
  it("400 on path traversal style photo path", async () => {
    const r = await valuations(req("POST", "/api/valuations", { token: "good", body: { subject, photo_paths: ["../u1/x.jpg"] } }), { params: {} });
    expect(r.status).toBe(400);
  });
  it("413 on oversized body", async () => {
    const r = await valuations(req("POST", "/api/valuations", { token: "good", raw: JSON.stringify({ subject, pad: "x".repeat(250_000) }) }), { params: {} });
    expect(r.status).toBe(413);
  });
  it("429 when the per-user daily limit is reached", async () => {
    state.counts = [5, 0];
    const r = await valuations(req("POST", "/api/valuations", { token: "good", body: { subject } }), { params: {} });
    expect(r.status).toBe(429);
  });
  it("405 on unsupported method", async () => {
    const r = await valuations(req("DELETE", "/api/valuations", { token: "good" }), { params: {} });
    expect(r.status).toBe(405);
  });
  it("202 and an id on a valid request, kicks off background job", async () => {
    state.counts = [0, 0];
    const r = await valuations(req("POST", "/api/valuations", { token: "good", body: { subject } }), { params: {} });
    expect(r.status).toBe(202);
    expect((await r.json()).id).toBe("new-id");
    expect(state.inserted.row.user_id).toBe("u1");
  });
  it("404 for someone else's / missing valuation", async () => {
    const r = await valuations(req("GET", "/api/valuations/abc", { token: "good" }), { params: { id: "abc" } });
    expect(r.status).toBe(404);
  });
});

describe("agents function", () => {
  it("401 without token", async () => {
    expect((await agents(req("GET", "/api/agents"), { params: {} })).status).toBe(401);
  });
  it("403 for a normal user on every route", async () => {
    for (const [m, p, params] of [["GET", "/api/agents", {}], ["POST", "/api/agents/chat", {}], ["GET", "/api/agents/jobs/j1", { id: "j1" }], ["POST", "/api/agents/jobs/j1/approve", { id: "j1", action: "approve" }]] as const) {
      const r = await agents(req(m, p, { token: "good", body: {} }), { params });
      expect(r.status, `${m} ${p}`).toBe(403);
    }
  });
  it("503 when AGENT_CONSOLE_ENABLED=false", async () => {
    process.env.AGENT_CONSOLE_ENABLED = "false";
    state.single = { profiles: { role: "super_admin" } };
    expect((await agents(req("GET", "/api/agents", { token: "admin" }), { params: {} })).status).toBe(503);
  });
  it("super_admin can list agents without prompts leaking", async () => {
    state.single = { profiles: { role: "super_admin" } };
    const r = await agents(req("GET", "/api/agents", { token: "admin" }), { params: {} });
    expect(r.status).toBe(200);
    const body = await r.json();
    expect(body.agents.length).toBeGreaterThan(0);
    expect(JSON.stringify(body)).not.toContain('"prompt"');
  });
  it("400 on unknown agent", async () => {
    state.single = { profiles: { role: "super_admin" } };
    const r = await agents(req("POST", "/api/agents/chat", { token: "admin", body: { agent: "nope", messages: [{ role: "user", content: "hi" }] } }), { params: {} });
    expect(r.status).toBe(400);
  });
  it("429 over the Agent Console daily limit", async () => {
    state.single = { profiles: { role: "super_admin" } };
    state.agentCount = 100;
    const r = await agents(req("POST", "/api/agents/chat", { token: "admin", body: { agent: "qa-engineer", messages: [{ role: "user", content: "hi" }] } }), { params: {} });
    expect(r.status).toBe(429);
  });
  it("409 when approving a proposal that is not ready", async () => {
    state.single = { profiles: { role: "super_admin" }, agent_jobs: { id: "22222222-2222-4222-8222-222222222222", status: "running" } };
    const r = await agents(req("POST", "/api/agents/jobs/22222222-2222-4222-8222-222222222222/approve", { token: "admin" }), { params: { id: "22222222-2222-4222-8222-222222222222", action: "approve" } });
    expect(r.status).toBe(409);
  });
});
