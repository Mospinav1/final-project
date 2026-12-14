// AeroPrice front end: a small single-page app with hash routes. No build step.
// Supabase handles sign-in in the browser with the PUBLISHABLE key only; all secret work happens in Netlify Functions.
import { createClient } from "/vendor/supabase.js";

const $ = (sel, el = document) => el.querySelector(sel);
const main = $("#main");
const usd = (n) => n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CATEGORIES = [
  ["jet", "Jet"], ["turboprop", "Turboprop"], ["piston-single", "Piston single"], ["piston-twin", "Piston twin"],
  ["helicopter-turbine", "Helicopter (turbine)"], ["helicopter-piston", "Helicopter (piston)"],
];
const PROGRAMS = ["unknown", "none", "JSSI", "MSP", "ESP", "TAP", "CorporateCare", "PowerAdvantage", "other"];
const DISCLAIMER = "Based on current asking prices, not sold prices. Aircraft usually sell for less than asking. This is not an appraisal and not a substitute for a pre-buy inspection.";

let cfg = null, sb = null, session = null, role = "user";
let pollTimer = null;

// ---------- setup ----------
async function boot() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  try { cfg = await (await fetch("/api/config")).json(); } catch { cfg = null; }
  if (!cfg && !navigator.onLine) {
    main.innerHTML = `<h1>You're offline</h1><p class="notice">AeroPrice needs a connection to sign in and to value aircraft. Your past results are saved in your account and will show again when you're back online.</p>${howItWorksHtml()}`;
    window.addEventListener("online", () => location.reload(), { once: true });
    return;
  }
  if (!cfg?.supabaseUrl || !cfg?.supabasePublishableKey) {
    main.innerHTML = `<h1>Almost ready</h1><p class="notice">AeroPrice isn't connected to its database yet. The site owner needs to add the Supabase settings in Netlify.</p>${howItWorksHtml()}`;
    return;
  }
  sb = createClient(cfg.supabaseUrl, cfg.supabasePublishableKey, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "pkce" } });
  const { data } = await sb.auth.getSession();
  session = data.session;
  sb.auth.onAuthStateChange((_e, s) => { session = s; loadRole().then(route); });
  $("#account").addEventListener("click", async () => { await sb.auth.signOut(); location.hash = "#/"; });
  await loadRole();
  window.addEventListener("hashchange", route);
  route();
}

async function loadRole() {
  role = "user";
  if (session) {
    const { data } = await sb.from("profiles").select("role").eq("id", session.user.id).maybeSingle();
    role = data?.role ?? "user";
  }
  $("#account").hidden = !session;
  $('[data-tab="agents"]').hidden = !(role === "super_admin" && cfg?.agentConsoleEnabled);
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: { "content-type": "application/json", authorization: `Bearer ${session?.access_token ?? ""}`, ...(opts.headers ?? {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Something went wrong (${res.status}).`);
  return body;
}

function setTab(name) {
  document.querySelectorAll(".tabbar a").forEach((a) => {
    if (a.dataset.tab === name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}

function show(html, title) {
  clearTimeout(pollTimer);
  main.innerHTML = html;
  document.title = title ? `${title} · AeroPrice` : "AeroPrice";
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function route() {
  const h = location.hash.replace(/^#/, "") || "/";
  const parts = h.split("/").filter(Boolean);
  if (parts[0] === "how") { setTab("how"); return show(`<h1>How it works</h1>${howItWorksHtml()}`, "How it works"); }
  if (!session) { setTab(""); return signIn(); }
  if (parts[0] === "history") { setTab("history"); return history(); }
  if (parts[0] === "v" && parts[1]) { setTab("value"); return result(parts[1]); }
  if (parts[0] === "agents") { setTab("agents"); return parts[1] === "chat" && parts[2] ? agentChat(parts[2]) : agentsList(); }
  setTab("value");
  return valueForm();
}

// ---------- sign in ----------
function signIn(message = "") {
  show(`
    <h1>Price an aircraft from today's market</h1>
    <p class="muted">Enter an aircraft's details and AeroPrice compares asking prices of similar aircraft for sale.</p>
    <div class="card">
      <h2 style="margin-top:0">Sign in</h2>
      <p class="small muted">Signing in keeps your valuations and lets us limit usage fairly.</p>
      <button class="btn secondary block google" id="google" type="button"><svg class="gicon" aria-hidden="true" width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Continue with Google</span></button>
      <p class="divider">or with email</p>
      <form id="f" novalidate>
        <label for="email">Email</label>
        <input id="email" type="email" autocomplete="email" required>
        <label for="password">Password <span class="hint">(at least 8 characters)</span></label>
        <input id="password" type="password" autocomplete="current-password" minlength="8" required>
        <p id="msg" role="alert" class="small">${esc(message)}</p>
        <div class="actions">
          <button class="btn" type="submit">Sign in</button>
          <button class="btn secondary" type="button" id="signup">Create account</button>
        </div>
      </form>
    </div>`, "Sign in");
  const msg = $("#msg");
  $("#google").onclick = async () => {
    const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/" } });
    if (error) msg.textContent = "Google sign-in didn't start. Try again, or use your email.";
  };
  const creds = () => ({ email: $("#email").value.trim(), password: $("#password").value });
  $("#f").onsubmit = async (e) => {
    e.preventDefault();
    const c = creds();
    if (!c.email || !c.password) { msg.textContent = "Enter your email and password."; (c.email ? $("#password") : $("#email")).focus(); return; }
    const b = e.submitter ?? $("#f button[type=submit]"); b.disabled = true; msg.textContent = "Signing in…";
    const { error } = await sb.auth.signInWithPassword(c);
    msg.textContent = error ? "That email and password don't match. Try again or create an account." : "";
    b.disabled = false;
  };
  $("#signup").onclick = async () => {
    const c = creds();
    if (!c.email || c.password.length < 8) { msg.textContent = "Enter your email and a password of at least 8 characters."; return; }
    msg.textContent = "Creating your account…";
    const { data, error } = await sb.auth.signUp({ ...c, options: { emailRedirectTo: location.origin + "/" } });
    msg.textContent = error ? error.message : data.session ? "" : "Check your email to confirm your account, then sign in.";
  };
}

// ---------- new valuation ----------
function engineFields(i) {
  return `<fieldset><legend>Engine ${i + 1}</legend>
    <div class="row">
      <div><label for="e${i}tsn">Hours since new <span class="hint">(total engine time)</span></label><input id="e${i}tsn" inputmode="numeric" type="number" min="0"></div>
      <div><label for="e${i}smoh">Hours since overhaul <span class="hint">(SMOH: time since the engine was last rebuilt)</span></label><input id="e${i}smoh" inputmode="numeric" type="number" min="0"></div>
    </div>
    <label for="e${i}prog">Engine program <span class="hint">(a prepaid maintenance plan, such as JSSI or MSP)</span></label>
    <select id="e${i}prog">${PROGRAMS.map((p) => `<option value="${p}">${p === "unknown" ? "Not sure" : p === "none" ? "Not enrolled in a program" : p}</option>`).join("")}</select>
  </fieldset>`;
}

function valueForm() {
  const y = new Date().getFullYear();
  show(`
    <h1>New valuation</h1>
    <p class="muted">The more you fill in, the better the comparison. Fields marked * are required; everything else is optional.</p>
    ${cfg.valuationsEnabled ? "" : `<p class="notice" role="status">New valuations are paused right now. You can still open your past results in History.</p>`}
    <form id="vf" class="card" novalidate>
      <label for="category">Type of aircraft *</label>
      <select id="category" required>${CATEGORIES.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>
      <div class="row">
        <div><label for="make">Make *</label><input id="make" required placeholder="Cessna" autocomplete="off"></div>
        <div><label for="model">Model *</label><input id="model" required placeholder="Citation" autocomplete="off"></div>
      </div>
      <div class="row">
        <div><label for="variant">Exact variant * <span class="hint">(CJ1, CJ3 and CJ3+ are different)</span></label><input id="variant" required placeholder="CJ3+" autocomplete="off"></div>
        <div><label for="year">Year *</label><input id="year" type="number" inputmode="numeric" min="1930" max="${y + 2}" required placeholder="2016"></div>
      </div>
      <div class="row">
        <div><label for="hours">Airframe total time (hours) * <span class="hint">(total hours flown, also called AFTT)</span></label><input id="hours" type="number" inputmode="numeric" min="0" required placeholder="2,400"></div>
        <div><label for="reg">Registration <span class="hint">(tail number, optional)</span></label><input id="reg" placeholder="N123AB" autocomplete="off" maxlength="12"></div>
      </div>
      <label for="engines">Number of engines</label>
      <select id="engines"><option>1</option><option selected>2</option><option>3</option><option>4</option></select>
      <div id="enginebox"></div>
      <label for="damage">Damage history <span class="hint">(reported in logbooks or NTSB records)</span></label>
      <select id="damage"><option value="unknown">Not sure</option><option value="none">No damage history</option><option value="yes">Has damage history</option></select>
      <label for="avionics">Avionics <span class="hint">(comma separated, e.g. Garmin G3000, ADS-B Out)</span></label>
      <input id="avionics" autocomplete="off">
      <label for="defects">Known defects or squawks <span class="hint">(open issues, optional)</span></label>
      <textarea id="defects" maxlength="2000"></textarea>
      <label for="desc">Description <span class="hint">(upgrades, inspections, history)</span></label>
      <textarea id="desc" maxlength="4000"></textarea>
      <label for="photos">Photos <span class="hint">(up to 10; used to spot visible condition)</span></label>
      <input id="photos" type="file" accept="image/*" multiple aria-describedby="photonote">
      <p id="photonote" class="small muted" role="status"></p>
      <div class="thumbs" id="thumbs"></div>
      <details style="margin-top:14px">
        <summary>Add a comparable you found yourself (optional)</summary>
        <p class="small muted">A comparable is a similar aircraft for sale. Use this for listings on sites AeroPrice doesn't read itself, such as Controller or Trade-A-Plane. Copy the year, hours and asking price from the listing. Three or more priced listings are needed for a price.</p>
        <div id="manual"></div>
        <button class="btn secondary" type="button" id="addcomp">Add a listing</button>
      </details>
      <p id="err" role="alert" class="small error-text"></p>
      <button class="btn block" type="submit" ${cfg.valuationsEnabled ? "" : "disabled"}>Get market price</button>
      <p class="small muted" style="margin-top:10px">${esc(DISCLAIMER)} You can run ${cfg.dailyLimitPerUser} valuations a day.</p>
    </form>`, "New valuation");

  try {
    const pre = JSON.parse(sessionStorage.getItem("aeroprice-prefill") || "null"); sessionStorage.removeItem("aeroprice-prefill");
    if (pre) {
      const set = (id, v) => { if (v != null && v !== "") $("#" + id).value = v; };
      set("category", pre.category); set("make", pre.make); set("model", pre.model); set("variant", pre.variant); set("year", pre.year);
      set("hours", pre.airframe_hours); set("reg", pre.registration); set("damage", pre.damage_history); set("avionics", (pre.avionics ?? []).join(", "));
      set("defects", pre.defects); set("desc", pre.description);
      if (pre.engines?.length) $("#engines").value = String(pre.engines.length);
    }
  } catch {}
  const engBox = $("#enginebox");
  const drawEngines = () => { engBox.innerHTML = Array.from({ length: Number($("#engines").value) }, (_, i) => engineFields(i)).join(""); };
  $("#engines").onchange = drawEngines; drawEngines();
  $("#category").onchange = () => { $("#engines").value = $("#category").value.match(/single|helicopter/) ? "1" : "2"; drawEngines(); };

  let files = [];
  $("#photos").onchange = (e) => {
    const all = [...e.target.files]; files = all.slice(0, 10);
    $("#photonote").textContent = all.length > 10 ? `Only the first 10 of ${all.length} photos will be used.` : files.length ? `${files.length} photo${files.length > 1 ? "s" : ""} selected.` : "";
    $("#thumbs").innerHTML = files.map((f) => `<img alt="Selected photo ${esc(f.name)}" src="${URL.createObjectURL(f)}">`).join("");
  };

  let n = 0;
  $("#addcomp").onclick = () => {
    const i = n++;
    const div = document.createElement("fieldset");
    div.className = "mc"; div.dataset.i = i;
    div.innerHTML = `<legend>Your listing ${i + 1}</legend>
      <label for="mu${i}">Listing link</label><input id="mu${i}" type="url" placeholder="https://…">
      <div class="row">
        <div><label for="my${i}">Year *</label><input id="my${i}" type="number" inputmode="numeric"></div>
        <div><label for="mh${i}">Airframe hours</label><input id="mh${i}" type="number" inputmode="numeric"></div>
      </div>
      <div class="row">
        <div><label for="mp${i}">Asking price * <span class="hint">(number only)</span></label><input id="mp${i}" type="number" inputmode="numeric"></div>
        <div><label for="mc${i}">Currency</label><select id="mc${i}"><option>USD</option><option>EUR</option><option>GBP</option><option>CHF</option><option>CAD</option></select></div>
      </div>
      <label for="mv${i}">Variant <span class="hint">(if different from yours)</span></label><input id="mv${i}">`;
    $("#manual").appendChild(div);
  };

  $("#vf").onsubmit = async (e) => {
    e.preventDefault();
    const err = $("#err"); err.textContent = "";
    const num = (id) => { const v = $(id)?.value; return v === "" || v == null ? null : Number(v); };
    const subject = {
      category: $("#category").value, make: $("#make").value.trim(), model: $("#model").value.trim(), variant: $("#variant").value.trim(),
      year: num("#year"), airframe_hours: num("#hours"),
      engines: Array.from({ length: Number($("#engines").value) }, (_, i) => ({ hours_since_new: num(`#e${i}tsn`), hours_since_overhaul: num(`#e${i}smoh`), program: $(`#e${i}prog`).value })),
      damage_history: $("#damage").value, defects: $("#defects").value.trim(), description: $("#desc").value.trim(),
      avionics: $("#avionics").value.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 30),
      registration: $("#reg").value.trim() || null,
    };
    const missing = [["make", "Make"], ["model", "Model"], ["variant", "Exact variant"], ["year", "Year"], ["hours", "Airframe total time"]].filter(([id]) => !$("#" + id).value.trim()).map(([, l]) => l);
    document.querySelectorAll("#vf [aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    const missingIds = ["make", "model", "variant", "year", "hours"].filter((id) => !$("#" + id).value.trim());
    if (missing.length) {
      missingIds.forEach((id) => $("#" + id).setAttribute("aria-invalid", "true"));
      err.textContent = `Please fill in: ${missing.join(", ")}.`; $("#" + missingIds[0]).focus(); return;
    }
    const yr = Number(subject.year);
    if (!Number.isInteger(yr) || yr < 1930 || yr > new Date().getFullYear() + 2) {
      $("#year").setAttribute("aria-invalid", "true"); err.textContent = `Year should be between 1930 and ${new Date().getFullYear() + 2}.`; $("#year").focus(); return;
    }
    if (subject.airframe_hours < 0) { $("#hours").setAttribute("aria-invalid", "true"); err.textContent = "Airframe hours can't be negative."; $("#hours").focus(); return; }
    const halfDone = [...document.querySelectorAll(".mc")].filter((f) => { const i = f.dataset.i; return (num(`#mp${i}`) || num(`#my${i}`)) && !(num(`#mp${i}`) && num(`#my${i}`)); });
    if (halfDone.length) { err.textContent = "Each listing you added needs a year and an asking price, or remove it by leaving both empty."; $("#" + (num(`#my${halfDone[0].dataset.i}`) ? "mp" : "my") + halfDone[0].dataset.i).focus(); return; }
    const manual_comps = [...document.querySelectorAll(".mc")].map((f) => {
      const i = f.dataset.i;
      const price = num(`#mp${i}`), year = num(`#my${i}`);
      if (!price || !year) return null;
      return {
        url: $(`#mu${i}`).value.trim() || null, category: subject.category, make: subject.make, model: subject.model,
        variant: $(`#mv${i}`).value.trim() || subject.variant, year, airframe_hours: num(`#mh${i}`),
        price: { amount: price, currency: $(`#mc${i}`).value, on_request: false }, evidence: "Entered by the user",
      };
    }).filter(Boolean);

    const btn = e.submitter ?? $("#vf button[type=submit]");
    btn.disabled = true; btn.textContent = files.length ? "Uploading photos…" : "Starting…"; btn.setAttribute("aria-busy", "true");
    try {
      const photo_paths = [];
      for (const f of files) {
        const blob = await resizeImage(f);
        const path = `${session.user.id}/${crypto.randomUUID()}.jpg`;
        const { error } = await sb.storage.from("aircraft-photos").upload(path, blob, { contentType: "image/jpeg" });
        if (error) throw new Error("A photo couldn't be uploaded. Try fewer or smaller photos.");
        photo_paths.push(path);
      }
      const { id } = await api("/api/valuations", { method: "POST", body: JSON.stringify({ subject, manual_comps, photo_paths }) });
      location.hash = `#/v/${id}`;
    } catch (ex) {
      err.textContent = ex.message; btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = "Get market price";
    }
  };
}

/** Resize to max 1568 px (cost choice: official limit is 1,568 px on older models, 2,576 px on Claude 4.7+) and re-encode as JPEG (this also strips EXIF data such as GPS location). */
async function resizeImage(file, max = 1568) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
}

// ---------- result ----------
async function result(id, polling = false, failures = 0) {
  if (!polling) show(`<p class="loading" role="status">Loading…</p>`, "Valuation");
  let v;
  try { v = await api(`/api/valuations/${encodeURIComponent(id)}`); }
  catch (e) {
    // While a valuation runs, ride out short network blips instead of giving up on the first error.
    if (polling && failures < 5) { pollTimer = setTimeout(() => { if (location.hash === `#/v/${id}`) result(id, true, failures + 1); }, 6000); return; }
    return show(`<h1>Couldn't open this valuation</h1><p class="notice error" role="alert">${esc(e.message)}</p><a class="btn secondary" href="#/history">Back to history</a>`, "Error"); }
  const s = v.input?.subject ?? {};
  const title = `${s.year ?? ""} ${s.make ?? ""} ${s.model ?? ""} ${s.variant ?? ""}`.trim();
  if (v.status === "queued" || v.status === "running") {
    if (polling && $("#progress-text")) { $("#progress-text").textContent = v.progress || "Working…"; }
    else show(`<h1>${esc(title)}</h1>
      <div class="card progress" role="status" aria-live="polite"><div class="spinner" aria-hidden="true"></div>
      <div><strong id="progress-text">${esc(v.progress || "Working…")}</strong><p class="small muted">This usually takes 1 to 3 minutes. You can leave this page; the result will be in History.</p></div></div>
      <p><a href="#/history">Go to History</a></p>`, "Valuing…");
    clearTimeout(pollTimer);
    pollTimer = setTimeout(() => { if (location.hash === `#/v/${id}`) result(id, true); }, 4000);
    return;
  }
  if (v.status === "failed") { show(`<h1>${esc(title)}</h1><p class="notice error" role="alert">${esc(v.error || "The valuation failed.")} You can try again; your details are kept.</p><a class="btn" id="again" href="#/">Try again</a>`, "Valuation failed"); $("#again").addEventListener("click", () => { try { sessionStorage.setItem("aeroprice-prefill", JSON.stringify(s)); } catch {} }); return; }

  const out = v.result ?? {}, r = out.result ?? {};
  const comps = (r.used ?? []).slice().sort((a, b) => b.weight - a.weight);
  const priced = r.status === "priced";
  const excluded = r.excluded ?? [];
  const cond = out.condition;
  const ICON = { high: "▲", medium: "◆", low: "▽" };
  const WHY = { high: "Many close matches.", medium: "A few close matches.", low: "Few matches or large adjustments." };
  const adjList = (list) => `<ul>${list.map((a) => `<li>${esc(a.label)}: <span class="num">${a.usd >= 0 ? "+" : "−"}${usd(Math.abs(a.usd))}</span> <span class="small muted">${esc(a.reason)}</span></li>`).join("")}</ul>`;
  const found = (list) => list.map((x) => `<div class="comp"><div class="top"><span>${esc(x.comp.year)} ${esc(x.comp.make)} ${esc(x.comp.variant)}</span><span class="num">${x.comp.price_usd ? usd(x.comp.price_usd) : "Price on request"}</span></div>
        <p class="small muted">${esc(x.reason)} · ${srcLink(x.comp)}</p></div>`).join("");
  show(`
    <h1>${esc(title)}</h1>
    <p class="muted small">${esc(new Date(v.created_at).toLocaleString())}</p>
    <section class="card" aria-labelledby="mp">
      <h2 id="mp" style="margin-top:0">Estimated market price (asking)</h2>
      ${priced ? `
        <p class="price">${usd(r.mid_usd)}</p>
        <div class="bar" aria-hidden="true"></div>
        <div class="range"><span>Low ${usd(r.low_usd)}</span><span>High ${usd(r.high_usd)}</span></div>
        <p class="small muted">Most likely price is the big number. Low to high is the spread among similar aircraft; a wide spread means less certainty.</p>
        <p style="margin-top:12px"><span class="pill ${esc(r.confidence)}"><span aria-hidden="true">${ICON[r.confidence] ?? ""}</span> ${esc(r.confidence)} confidence</span> <span class="small muted">${esc(r.confidence_reason || WHY[r.confidence] || "")}</span></p>`
      : `<p class="notice"><strong>Not enough priced comparables.</strong> ${esc(r.confidence_reason || "")} AeroPrice needs at least 3 priced listings of the same variant, so it won't guess a number.</p>
         <p>What you can do:</p>
         <ul>
           <li>Find similar aircraft for sale (same exact variant, within a few years) and add them by hand. Many listings say "price on request", so look for ones with a price.</li>
           <li>Check the exact variant. A different variant isn't comparable.</li>
         </ul>
         <a class="btn" id="again" href="#/">Start again and add listings</a>`}
      <p class="small muted" style="margin-top:12px">${esc(r.disclaimer || DISCLAIMER)}</p>
    </section>
    ${priced ? `<section class="card">
      <h2 style="margin-top:0">Comparables used (${comps.length})</h2>
      <p class="small muted">Each is an aircraft for sale. Its asking price is adjusted to match yours; "weight" is how much it counts.</p>
      ${comps.map((u) => compHtml(u)).join("")}
    </section>` : ""}
    ${(r.subject_adjustments ?? []).length ? `<section class="card"><h2 style="margin-top:0">Adjustments for your aircraft</h2>${adjList(r.subject_adjustments)}</section>` : ""}
    ${cond?.notes?.length ? `<section class="card"><h2 style="margin-top:0">What we noticed in your photos</h2><ul>${cond.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></section>` : ""}
    ${excluded.length ? `<details class="card"${priced ? "" : " open"}><summary>${priced ? "Listings found but not used" : "Listings we found"} (${excluded.length})</summary>${found(excluded)}</details>`
      : priced ? "" : `<p class="small muted">We didn't find any listings for this variant on the sites AeroPrice reads.</p>`}
    <p class="small muted">Prices converted to US dollars with European Central Bank rates where needed. Settings version ${esc(r.settings_version || "")}.</p>
    <div class="actions"><a class="btn${priced ? "" : " secondary"}" href="#/">New valuation</a><a class="btn secondary" href="#/history">History</a></div>`, title);
  $("#again")?.addEventListener("click", () => { try { sessionStorage.setItem("aeroprice-prefill", JSON.stringify(s)); } catch {} });
}

function srcLink(c) {
  return c.url && /^https?:\/\//i.test(c.url) ? `<a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.source)}</a>` : esc(c.source === "user" ? "Entered by you" : c.source);
}

function compHtml(u) {
  const c = u.comp;
  const fx = c.fx && c.fx.source !== "listing" ? ` (${esc(c.price.currency)} ${Math.round(c.price.amount).toLocaleString("en-US")} at ${esc(c.fx.rate)} on ${esc(c.fx.date)})` : "";
  return `<div class="comp">
    <div class="top"><span>${esc(c.year)} ${esc(c.make)} ${esc(c.model)} ${esc(c.variant)}</span><span class="num">${usd(u.adjusted_usd)}</span></div>
    <p class="small muted">Asking ${usd(u.base_usd)}${fx} · ${c.airframe_hours != null ? Math.round(c.airframe_hours).toLocaleString("en-US") + " h" : "hours not listed"} · weight ${Math.round(u.weight * 100)}% · ${srcLink(c)}</p>
    ${u.adjustments.length ? `<ul class="adj">${u.adjustments.map((a) => `<li>${esc(a.label)} <span class="num">${a.usd >= 0 ? "+" : "−"}${usd(Math.abs(a.usd))}</span>: ${esc(a.reason)}</li>`).join("")}</ul>` : ""}
  </div>`;
}

// ---------- history ----------
async function history() {
  show(`<h1>History</h1><p class="loading" role="status">Loading…</p>`, "History");
  try {
    const { valuations } = await api("/api/valuations");
    show(`<h1>History</h1>${valuations.length ? `<ul class="list card">${valuations.map((v) => `<li><a href="#/v/${esc(v.id)}"><span>${esc(v.title)}<br><span class="small muted">${esc(new Date(v.created_at).toLocaleDateString())}</span></span>
      <span class="num">${v.status === "done" ? (v.mid_usd ? usd(v.mid_usd) : "No price (too few listings)") : v.status === "failed" ? "Failed" : "Working…"}</span></a></li>`).join("")}</ul>`
      : `<div class="card"><p>No valuations yet. Your results will be saved here.</p><a class="btn" href="#/">Value an aircraft</a></div>`}`, "History");
  } catch (e) { show(`<h1>History</h1><p class="notice error">${esc(e.message)}</p>`, "History"); }
}

// ---------- how it works ----------
function howItWorksHtml() {
  return `<div class="card">
    <h2 style="margin-top:0">What AeroPrice does</h2>
    <ol>
      <li><strong>Finds comparables.</strong> Claude searches listing sites that allow it (GlobalAir, AvBuyer) for the same make, model and exact variant, within a few years of yours. You can add listings from other sites yourself.</li>
      <li><strong>Converts to US dollars</strong> using European Central Bank rates when a listing is in another currency.</li>
      <li><strong>Adjusts each comparable</strong> to your aircraft: year, airframe hours, engine time against overhaul, engine programs and damage history.</li>
      <li><strong>Weights</strong> the closest matches most and gives a low, mid and high price with a confidence level.</li>
      <li><strong>Reads your photos</strong> for visible condition and makes a small, capped adjustment.</li>
    </ol>
    <p>All arithmetic is done by tested code, not by the AI. With fewer than 3 priced comparables, AeroPrice shows no price.</p>
    <p class="notice">${esc(DISCLAIMER)}</p>
    <p class="small muted">Sites such as Controller, Trade-A-Plane and AeroTrader don't allow automated reading, so AeroPrice never reads them itself.</p>
  </div>`;
}

// ---------- Agent Console (super admin) ----------
async function agentsList() {
  if (role !== "super_admin") return show(`<h1>Agents</h1><p class="notice">This page is only for the app's administrator.</p>`, "Agents");
  show(`<h1>Agents</h1><p class="loading" role="status">Loading…</p>`, "Agents");
  try {
    const { agents } = await api("/api/agents");
    show(`<h1>Agents</h1><p class="muted">The team that built AeroPrice. Chat with one to ask a question or propose a change; nothing is committed until you approve it.</p>
      <div class="agents">${agents.map((a) => `<a class="card" href="#/agents/chat/${esc(a.id)}">
        <span class="tag">${esc(a.model)}</span><h3>${esc(a.persona)} <span class="small muted">· ${esc(a.id)}</span></h3>
        <p class="small">${esc(a.personality)}</p><p class="small muted">${esc(a.description.slice(0, 140))}…</p></a>`).join("")}</div>`, "Agents");
  } catch (e) { show(`<h1>Agents</h1><p class="notice error">${esc(e.message)}</p>`, "Agents"); }
}

const chats = {};
async function agentChat(agentId) {
  if (role !== "super_admin") return agentsList();
  const state = chats[agentId] ??= { messages: [], job: null };
  let agents = [];
  try { agents = (await api("/api/agents")).agents; } catch {}
  const a = agents.find((x) => x.id === agentId) ?? { persona: agentId, id: agentId, model: "" };
  show(`<p><a href="#/agents">‹ Agents</a></p><h1>${esc(a.persona)}</h1><p class="muted small">${esc(a.id)} · ${esc(a.model)} · ${esc(a.personality || "")}</p>
    <div class="chat" id="chat" aria-live="polite"></div>
    <div id="proposal"></div>
    <form id="cf" class="card">
      <label for="cm">Message</label><textarea id="cm" required maxlength="8000" placeholder="Ask a question or describe a change…"></textarea>
      <p id="cerr" role="alert" class="small"></p>
      <button class="btn" type="submit">Send</button>
    </form>`, a.persona);
  const draw = () => { $("#chat").innerHTML = state.messages.map((m) => `<div class="msg ${m.role}">${esc(m.content)}</div>`).join(""); };
  draw();
  $("#cf").onsubmit = async (e) => {
    e.preventDefault();
    const text = $("#cm").value.trim(); if (!text) return;
    state.messages.push({ role: "user", content: text }); $("#cm").value = ""; draw(); $("#proposal").innerHTML = "";
    const btn = $("#cf button"); btn.disabled = true; btn.textContent = `${a.persona} is thinking…`;
    try {
      const { id } = await api("/api/agents/chat", { method: "POST", body: JSON.stringify({ agent: agentId, messages: state.messages.slice(-29).filter((m, i, arr) => !(i === 0 && m.role === "assistant") || arr.length === 1) }) });
      let job;
      for (let i = 0; i < 150; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        if (!location.hash.startsWith(`#/agents/chat/${agentId}`)) return;
        job = await api(`/api/agents/jobs/${id}`);
        if (job.status !== "queued" && job.status !== "running") break;
      }
      if (!job || job.status === "queued" || job.status === "running") throw new Error("The agent is taking too long. Try again in a minute.");
      if (job.status === "failed") throw new Error(job.error);
      state.messages.push({ role: "assistant", content: job.result?.reply ?? "(no reply)" });
      state.job = job; draw();
      if (job.result?.proposal) drawProposal(job, a);
    } catch (ex) { $("#cerr").textContent = ex.message; }
    btn.disabled = false; btn.textContent = "Send";
  };
}

function drawProposal(job, a) {
  const p = job.result.proposal;
  $("#proposal").innerHTML = `<section class="card"><h2 style="margin-top:0">Proposed change</h2><p>${esc(p.summary)}</p>
    ${p.files.map((f) => `<h3 class="small">${esc(f.path)} ${f.old == null ? "(new file)" : ""}</h3><div class="diff">${diffHtml(f.old ?? "", f.content)}</div>`).join("")}
    <p class="small muted">Approve commits this to GitHub; Netlify then redeploys the app in about a minute.</p>
    <p id="perr" role="alert" class="small"></p>
    <div class="actions"><button class="btn" id="approve" type="button">Approve and commit</button><button class="btn secondary" id="reject" type="button">Reject</button></div></section>`;
  const done = (html) => { $("#proposal").innerHTML = `<section class="card">${html}</section>`; };
  $("#approve").onclick = async () => {
    $("#approve").disabled = true;
    try { const r = await api(`/api/agents/jobs/${job.id}/approve`, { method: "POST", body: "{}" }); done(`<p><strong>Committed</strong> as <code>${esc(r.commit_sha.slice(0, 7))}</code>. Netlify is redeploying the app.</p>`); }
    catch (e) { $("#perr").textContent = e.message; $("#approve").disabled = false; }
  };
  $("#reject").onclick = async () => {
    try { await api(`/api/agents/jobs/${job.id}/reject`, { method: "POST", body: "{}" }); done(`<p>Rejected. Nothing was changed.</p>`); }
    catch (e) { $("#perr").textContent = e.message; }
  };
}

/** Small line diff (LCS) for the approval screen. */
function diffHtml(a, b) {
  const x = a.split("\n"), y = b.split("\n");
  if (x.length * y.length > 4_000_000) return y.map((l) => `<span class="add">+ ${esc(l)}</span>`).join("");
  const n = x.length, m = y.length, dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0, j = 0, same = 0;
  const flush = () => { if (same > 0) out.push(`<span class="muted">  … ${same} unchanged line${same > 1 ? "s" : ""}</span>\n`); same = 0; };
  while (i < n || j < m) {
    if (i < n && j < m && x[i] === y[j]) { same++; i++; j++; }
    else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) { flush(); out.push(`<span class="add">+ ${esc(y[j++])}</span>`); }
    else { flush(); out.push(`<span class="del">- ${esc(x[i++])}</span>`); }
  }
  flush();
  return out.join("");
}

boot();
