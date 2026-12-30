// How much work the campaign map costs, in headless Chromium: at rest, dragged, zoomed, and opening after a win.
//   node scripts/map-perf.mjs [won=30] [view=844x390@3] [only=rest,drag,zoom,far] [secs=3] [tag=x] [shot=1] [profile=1]
// Uses the dev server (CG_DEV=, default http://127.0.0.1:5173). Prints, a second of wall time:
//   fps      frames the page really made
//   main     ms of main-thread work (script + style + paint)    js / style / paint: its parts
//   raster   ms of raster + GPU-side work in every thread (what a phone feels as heat; WebKit has the same job)
// Headless Chromium rasters in software, so read the numbers against each other (before | after), not as a phone's.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const won = +(A.won ?? 30), [, VW, VH, DPR] = (A.view || "844x390@3").match(/(\d+)x(\d+)@?(\d+)?/).map(Number), secs = +(A.secs || 3);
const only = (A.only || "rest,drag,zoom,far").split(","), tag = A.tag || "map", BASE = process.env.CG_DEV || "http://127.0.0.1:5173";
mkdirSync(".shots", { recursive: true });
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: DPR || 2 }), p = await c.newPage();
p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
await p.goto(`${BASE}/privacy.html`);
await p.evaluate(async (n) => {
  const { LEVELS } = await import("/src/data/campaign.js"), ids = LEVELS.map((l) => l.id).slice(0, n);
  localStorage.setItem("crownguard.campaign.v1", JSON.stringify({ order: 2, cleared: Object.fromEntries(ids.map((i) => [i, true])), treasury: 5000 }));
  localStorage.setItem("crownguard.profile.v1", JSON.stringify({ stars: Object.fromEntries(ids.map((i, k) => [i, 1 + (k % 5)])) }));
}, won);
await p.goto(BASE); await p.waitForFunction(() => window.__cg, null, { timeout: 60000 }); await p.waitForTimeout(1500);
const open = await p.evaluate(() => new Promise((res) => { const t0 = performance.now(); let last = t0, worst = 0, n = 0; window.__cg.openMap(); const f = (t) => { worst = Math.max(worst, t - last); last = t; if (++n < 60 && t - t0 < 4000) requestAnimationFrame(f); else res({ worst: Math.round(worst), frames: n }); }; requestAnimationFrame(f); }));
console.log("opening: longest frame", open.worst, "ms");
await p.waitForLoadState("networkidle"); await p.waitForTimeout(800);
const cdp = await c.newCDPSession(p);
const at = await p.evaluate(() => { const r = [...document.querySelectorAll("canvas")].map((e) => e.getBoundingClientRect()).sort((x, y) => y.width * y.height - x.width * x.height)[0]; return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height }; });
const trace = async (name, act) => {
  const ev = []; const on = (e) => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
  if (A.profile) { await cdp.send("Profiler.enable"); await cdp.send("Profiler.start"); }
  await cdp.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline,cc,gpu,viz", transferMode: "ReportEvents" });
  const t0 = Date.now(); await p.evaluate(() => { window.__n = 0; const f = () => { window.__n++; window.__r = requestAnimationFrame(f); }; f(); });
  await act(); const s = (Date.now() - t0) / 1000, frames = await p.evaluate(() => { cancelAnimationFrame(window.__r); return window.__n; });
  const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
  if (A.profile) writeFileSync(`.shots/map_${tag}_${name}.cpuprofile`, JSON.stringify((await cdp.send("Profiler.stop")).profile));
  const sum = (...ns) => ev.filter((e) => e.ph === "X" && ns.includes(e.name)).reduce((a, e) => a + (e.dur || 0), 0) / 1000 / s;
  const row = { fps: frames / s, main: sum("FunctionCall", "FireAnimationFrame", "EventDispatch") * 0 + sum("RunTask", "ThreadControllerImpl::RunTask"), js: sum("FireAnimationFrame", "EventDispatch"), style: sum("UpdateLayoutTree", "Layout", "PrePaint"), paint: sum("Paint", "PaintImage", "Layerize", "Commit"), raster: sum("RasterTask", "RasterizerTaskImpl::RunOnWorkerThread", "GPUTask"), rasters: ev.filter((e) => e.name === "RasterTask").length / s };
  console.log(name.padEnd(6), Object.entries(row).map(([k, v]) => `${k} ${v.toFixed(k === "fps" ? 0 : 1)}`).join("  "));
};
if (only.includes("rest")) await trace("rest", () => p.waitForTimeout(secs * 1000));
const moves = async (n, f) => { for (let i = 0; i < n; i++) { await f(i); await p.waitForTimeout(8); } };
if (only.includes("drag")) await trace("drag", async () => { await p.mouse.move(at.x, at.y); await p.mouse.down(); await moves(secs * 40, (i) => p.mouse.move(at.x + Math.sin(i / 14) * at.w * 0.4, at.y + Math.sin(i / 23) * at.h * 0.4)); await p.mouse.up(); });
if (only.includes("zoom")) await trace("zoom", async () => { await p.mouse.move(at.x, at.y); await moves(secs * 40, (i) => p.mouse.wheel(0, Math.sin(i / 12) * 60)); });
if (A.shot) await p.screenshot({ path: `.shots/map_${tag}_near.png` });
if (only.includes("far")) { await p.click("[aria-label='Show the whole continent']").catch(() => {}); await p.waitForTimeout(1200); await trace("far", () => p.waitForTimeout(secs * 1000)); if (A.shot) await p.screenshot({ path: `.shots/map_${tag}_far.png` }); }
await b.close();
