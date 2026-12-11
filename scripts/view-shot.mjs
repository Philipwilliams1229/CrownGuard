// The real game in headless Chromium at a screen whose shape isn't the board's (an iPad by default),
// so the land past the board (render/view.js VIEW) can be judged with the board, its water, weather
// and light. Starts a campaign level on the dev server, optionally forces weather / sun, runs combat
// a while, and saves a PNG (and a crop) per frame asked.
//
//   node scripts/view-shot.mjs level=millrace [view=1180x820] [wx=storm:1|bloodmoon:1:whole|blizzard:1|fog:1|eruption:1|none]
//        [sun=golden] [clock=S] [fight=1] [frames=1] [gap=400] [tag=x] [crop=x,y,w,h] [scale=1]
//
//   clock=S   jump the weather's clock to S seconds of combat (a storm at its height: ~150)
//   fight=1   sound the first horn (foes on the road; weather only ticks in combat)
//   Out: .shots/view_<tag>_<level>_<n>.png (and _crop). view=844x390 is a phone on its side.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const load = async () => {
  try { return await import("playwright"); } catch { /* not a project dependency */ }
  for (const root of ["/opt/node22/lib/node_modules/", "/usr/lib/node_modules/", "/usr/local/lib/node_modules/"]) {
    try { return createRequire(root)("playwright"); } catch { /* next */ }
  }
  throw new Error("playwright not found");
};
const { chromium } = await load();
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const level = A.level || "millrace", [VW, VH] = (A.view || "1180x820").split("x").map(Number);
const tag = A.tag || "v", frames = Number(A.frames) || 1, gap = Number(A.gap) || 400, scale = Number(A.scale) || 1;
const base = process.env.CG_DEV || "http://127.0.0.1:5173";
const q = new URLSearchParams();
if (A.wx) q.set("wx", A.wx);
if (A.sun) q.set("sun", A.sun);
mkdirSync(".shots", { recursive: true });
const b = await chromium.launch();
const p = await (await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: scale })).newPage();
p.on("pageerror", (e) => console.log("pageerror:", e.message));
p.on("console", (m) => { if (m.type() === "error") console.log("console.error:", m.text()); });
await p.goto(`${base}/?${q}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__cg, null, { timeout: 60000 });
await p.evaluate((lv) => window.__cg.startLevel(window.__cg.levelById(lv)), level);
await p.waitForTimeout(6000);
// sound the horn until the battle is really in combat (the game may still be loading)
const horn = async () => { for (let i = 0; i < 40; i++) { if (await p.evaluate(() => { const g = window.__cg.G.current; if (g && g.phase !== "combat") window.__cg.startWave(g); return window.__cg.G.current?.phase === "combat"; })) return; await p.waitForTimeout(250); } };
if (A.fight || A.clock) { await horn(); await p.waitForTimeout(1500); }
if (A.clock) {
  for (let i = 0; i < 40 && !(await p.evaluate(() => !!window.__cg.G.current.weather)); i++) await p.waitForTimeout(250);
  await p.evaluate((c) => { const g = window.__cg.G.current; if (g.weather) g.weather.clock = c; }, Number(A.clock));
  await p.waitForTimeout(2500);
}
for (let n = 0; n < frames; n++) {
  const path = `.shots/view_${tag}_${level}_${n}.png`;
  await p.screenshot({ path });
  if (A.crop) { const [x, y, w, h] = A.crop.split(",").map(Number); await p.screenshot({ path: path.replace(".png", "_crop.png"), clip: { x, y, width: w, height: h } }); }
  console.log(path);
  if (n < frames - 1) await p.waitForTimeout(gap);
}
await b.close();
