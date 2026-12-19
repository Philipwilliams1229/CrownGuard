// The REAL game with the WebGL renderer on (Settings > Display "GPU drawing", render/gl/), in headless Chromium:
// starts a level, sounds the horn, screenshots it, and reports the renderer's state and its last frame's counts.
//   node scripts/gl-game.mjs level=bellmarsh [view=1180x820] [wx=bloodmoon:1:whole] [sun=golden] [light=1] [renderer=webgl|canvas]
//        [lose=1]   then lose the WebGL context (WEBGL_lose_context) for good: after 4 s the game must fall back to Canvas 2D and go on
//        [lose=back] lose it and give it back 1 s later: the GPU drawing must carry on
//        [cycle=N] then leave for the map and start the level again N times: exactly one WebGL context may stay
//                  alive and the renderer must stay on (a browser force-loses the oldest past ~16)
//        [tag=x]    Out: .shots/glg_<tag>_<level>_<renderer>.png (and _lost.png)
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return i < 0 ? [a, "1"] : [a.slice(0, i), a.slice(i + 1)]; }));
const level = A.level || "bellmarsh", [VW, VH] = (A.view || "1180x820").split("x").map(Number), tag = A.tag || "g", rend = A.renderer || "webgl";
const q = new URLSearchParams(); if (A.wx) q.set("wx", A.wx); if (A.sun) q.set("sun", A.sun);
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: VW, height: VH } });
await ctx.addInitScript(([r, light]) => { if (!sessionStorage.getItem("glg")) { localStorage.setItem("crownguard.prefs.v1", JSON.stringify({ renderer: r, spellLight: light, weatherFx: light, lightV: 1, showFps: true })); sessionStorage.setItem("glg", "1"); } }, [rend, A.light !== "0"]);
await ctx.addInitScript(() => {   // note every WebGL2 context made, to count the live ones
  const gc = HTMLCanvasElement.prototype.getContext; window.__glAll = [];
  HTMLCanvasElement.prototype.getContext = function (k, o) { const c = gc.call(this, k, o); if (k === "webgl2" && c && !window.__glAll.includes(c)) window.__glAll.push(c); return c; };
});
const p = await ctx.newPage();
const errs = [];
p.on("pageerror", (e) => errs.push("pageerror: " + e.message));
p.on("console", (m) => { if (m.type() === "error" || /WebGL renderer off/.test(m.text())) errs.push("console: " + m.text()); });
await p.goto(`http://127.0.0.1:5173/?${q}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__cg, null, { timeout: 60000 });
await p.evaluate((lv) => window.__cg.startLevel(window.__cg.levelById(lv)), level);
await p.waitForTimeout(5000);
for (let i = 0; i < 40; i++) { if (await p.evaluate(() => { const g = window.__cg.G.current; if (g && g.phase !== "combat") window.__cg.startWave(g); return g?.phase === "combat"; })) break; await p.waitForTimeout(250); }
await p.waitForTimeout(Number(A.wait) || 8000);
// (read through the canvas's own GLCtx: a lab's import() of the module can be a second copy, CLAUDE.md "Lab lesson")
const state = async () => p.evaluate(() => { const cv = document.querySelector("canvas"); const c = cv && cv.__glctx; return { canvas: cv ? `${cv.width}x${cv.height}` : null, gl: !!c, ok: c ? c.ok : null, frame: c ? c.frame : null }; });
const path = `.shots/glg_${tag}_${level}_${rend}.png`;
await p.screenshot({ path });
console.log(path, JSON.stringify(await state()));
if (A.cycle) {
  for (let i = 0; i < Number(A.cycle); i++) {
    await p.evaluate(() => window.__cg.openMap());
    await p.waitForTimeout(700);
    await p.evaluate((lv) => window.__cg.startLevel(window.__cg.levelById(lv)), level);
    await p.waitForTimeout(1500);
  }
  await p.waitForTimeout(500);
  console.log("after", A.cycle, "battles:", JSON.stringify(await p.evaluate(() => ({ made: window.__glAll.length, live: window.__glAll.filter((c) => !c.isContextLost()).length,
    onScreen: !!document.querySelector("canvas")?.__glctx?.ok }))), JSON.stringify(await state()));
}
if (A.lose) {
  await p.evaluate((back) => { const cv = document.querySelector("canvas"); const gl = cv.__glctx && cv.__glctx.gl; const x = gl.getExtension("WEBGL_lose_context"); x.loseContext(); if (back) setTimeout(() => x.restoreContext(), 1000); }, A.lose === "back");
  await p.waitForTimeout(6000);
  await p.screenshot({ path: path.replace(".png", "_lost.png") });
  console.log("after loss:", JSON.stringify(await state()));
}
console.log(errs.length ? errs.join("\n") : "no page errors");
await b.close();
