import { chromium } from "/home/user/final-project/node_modules/playwright/index.mjs";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const ctx = await b.newContext({ serviceWorkers: "allow" });
const page = await ctx.newPage();
await page.goto("http://localhost:4173/");
await page.evaluate(() => navigator.serviceWorker.ready);
await page.reload();
const m = await page.evaluate(async () => { const m = await (await fetch("/manifest.webmanifest")).json();
  const out = [];
  for (const i of m.icons) { const im = new Image(); im.src = i.src; await im.decode(); out.push([i.src, i.sizes, i.purpose ?? "any", im.naturalWidth + "x" + im.naturalHeight]); }
  return { name: m.name, start: m.start_url, display: m.display, out, keys: await caches.keys(), cached: (await (await caches.open((await caches.keys())[0])).keys()).map(r => r.url) }; });
console.log(JSON.stringify(m, null, 1));
await ctx.setOffline(true);
await page.reload();
console.log("offline title:", await page.title(), "| h1:", await page.locator("h1").first().textContent().catch(e=>"none"));
const r = await page.evaluate(async () => (await fetch("/styles.css")).status);
console.log("offline css status", r);
await b.close();
