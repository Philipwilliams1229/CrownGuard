// Canvas 2D vs WebGL on frozen battles (gl-compare.html), headless, one scene at a time.
//
//   node scripts/gl-compare.mjs                                  every scene (moon,noon,golden,east,storm,fog,ember,snow)
//   node scripts/gl-compare.mjs scenes=noon,moon perf=1 tag=x    timings too; shots named glc_<tag>-<scene>_*.png
//   ... frames=120 clock=live seed=N timeout=240 zoom=1.37 camx=200 camy=120                 (timeout in seconds a scene)
//
// Prints one line per scene and writes .shots/glc_<tag>_summary.json. Page console errors are printed.
// Needs the dev server on 5173 (scripts/dev-server.sh) and the global playwright (never `playwright install`):
// its headless Chromium has WebGL2 through SwiftShader, a SOFTWARE renderer, so timings are not a phone's.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const load = async () => {
  try { return await import("playwright"); } catch { /* not a project dependency */ }
  for (const root of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"]) {
    try { return createRequire(root)("playwright"); } catch { /* try the next */ }
  }
  throw new Error("playwright not found");
};
const { chromium } = await load();
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const scenes = (arg.scenes || arg.scene || "moon,noon,golden,east,storm,fog,ember,snow").split(",").filter(Boolean);
const tag = arg.tag || "run";
const base = process.env.CG_DEV || "http://127.0.0.1:5173";
const timeout = Number(arg.timeout || 240) * 1000;
const extra = ["perf", "nocache", "frames", "clock", "seed", "self", "taint", "rise", "fight", "wave", "sun", "weather", "realm", "faction", "towers", "light", "wx", "zoom", "camx", "camy"].filter((k) => arg[k] != null).map((k) => `&${k}=${encodeURIComponent(arg[k])}`).join("");

const b = await chromium.launch();   // plain launch has WebGL2 (ANGLE on SwiftShader) in this container
const summary = { tag, when: new Date().toISOString(), note: "headless software Chromium (SwiftShader), not a phone", scenes: {} };
const fmt = (v) => (v == null ? "-" : v);
for (const sc of scenes) {
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errs.push(`${m.type()}: ${m.text()}`.slice(0, 400)); });
  p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
  const t0 = Date.now();
  const st = `${tag}-${sc}`;
  let r;
  try {
    await p.goto(`${base}/gl-compare.html?scene=${sc}&tag=${st}${extra}`, { waitUntil: "load" });
    await p.waitForFunction(() => document.title === "DONE" || document.title.startsWith("ERROR"), null, { timeout, polling: 500 });
    r = await p.evaluate(() => window.__glc);
  } catch (e) {
    r = { error: "runner: " + e.message.split("\n")[0], partial: await p.evaluate(() => window.__glc).catch(() => null) };
  }
  r.secs = Math.round((Date.now() - t0) / 1000);
  r.consoleErrors = errs.filter((e) => !/^warning: (\[vite\]|Canvas2D: Multiple readback|.*GPU stall due to ReadPixels)/.test(e)).slice(0, 20);
  summary.scenes[sc] = r;
  const g = r.gl;
  let line = `${sc.padEnd(7)} ${String(r.secs).padStart(4)}s  foes ${fmt(r.foes)}  wx ${r.weather ? `${r.weather.kind ?? "?"} k=${fmt(r.weather.k)}` : "none"}  noise2d max ${fmt(r.noise2d?.max)}  `;
  if (r.error) line += `ERROR ${r.error.split("\n")[0]}`;
  else if (!g) line += `GL: ${(r.glError || "no result").split("\n")[0]}`;
  else line += `GL vs 2D: max ${g.max}  mean ${g.mean}  >2 ${g.pctOver2}%  >8 ${g.pctOver8}%  >32 ${g.pctOver32}%  worst ${g.worst.slice(0, 3).map((c) => `${c.x},${c.y}(${c.over8})`).join(" ")}`;
  if (r.after2d) line += `  2D-after-GL max ${r.after2d.max}`;
  if (r.perf) line += `  | ms/frame 2D ${fmt(r.perf.ms2d)} GL ${fmt(r.perf.msGl)}`;
  console.log(line);
  for (const e of r.consoleErrors) console.log("   ", e);
  await ctx.close();
}
await b.close();
const file = path.resolve(".shots", `glc_${tag}_summary.json`);
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify(summary, null, 1));
console.log("summary:", file, "  shots: .shots/glc_" + tag + "-<scene>_{2d,gl,diff,worst}.png");
