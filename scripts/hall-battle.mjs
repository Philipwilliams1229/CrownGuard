// Every kind of hall on one real board, in a real battle (the whole game, dev server or a build made with
// VITE_REPRO=1), to catch errors and look at the halls together.
//   node scripts/hall-battle.mjs level=ir3 [view=1180x820] [set=0..7] [frames=2] [gap=2500] [sun=] [wx=] [tag=] [old=1]
//   CG_DEV=http://127.0.0.1:5190 points it at a built copy. set= picks which forms stand (each run shows others).
//   Out: .shots/hb_<tag>_<level>_<n>.png, plus the frame's cost and the errors seen.
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const A = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf("="); return [a.slice(0, i), a.slice(i + 1)]; }));
const level = A.level || "ir3", [w, h] = (A.view || "1180x820").split("x").map(Number), tag = A.tag || "x", set = Number(A.set) || 0;
const q = new URLSearchParams(); for (const k of ["sun", "wx"]) if (A[k]) q.set(k, A[k]); if (A.old) q.set("oldhalls", "1");
const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: Number(A.scale) || 1 })).newPage();
const errs = {}; const note = (s) => { s = s.slice(0, 200); errs[s] = (errs[s] || 0) + 1; };
p.on("pageerror", (e) => note("pageerror: " + e.message)); p.on("console", (m) => { if (m.type() === "error") note(m.text()); });
p.on("requestfailed", (r) => note("failed: " + r.url())); p.on("response", (r) => { if (r.status() >= 400) note(r.status() + " " + r.url()); });
await p.goto(`${process.env.CG_DEV || "http://127.0.0.1:5173"}/?${q}`, { waitUntil: "load" });
await p.waitForFunction(() => window.__cg, null, { timeout: 60000 });
await p.evaluate((lv) => window.__cg.startLevel(window.__cg.levelById(lv)), level);
await p.waitForFunction(() => window.__cg.G.current?.phase, null, { timeout: 30000 }); await p.waitForTimeout(4000);
const placed = await p.evaluate((set) => {
  const cg = window.__cg, g = cg.G.current, out = [];
  const kinds = ["riverwatch", "archer", "knight", "wizard", "catapult", "spiker", "support", "gunpowder", "goldworks", "trapsmith", "sunforge", "band", "falconry", "assassin"];
  const FORMS = [[1], [2], [3], [3, "a"], [3, "a", "a"], [3, "a", "b"], [3, "b"], [3, "b", "a"], [3, "b", "b"]];
  g.gold = 1e6; let seed = 7 + set * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [i, k] of kinds.entries()) for (let n = 0; n < 4000; n++) {
    const x = 60 + rnd() * 640, y = 60 + rnd() * 470, was = g.towers.length;
    if (!cg.buildableAt(g, x, y, k)) continue;
    g.gold = 1e6; cg.placeTower(g, k, x, y);
    if (g.towers.length > was) { const [lv, br, r] = FORMS[(i + set) % 9], t = g.towers[was]; t.level = lv; t.branch = br || null; t.rank4 = r || null; out.push(k + lv + (br || "") + (r || "")); break; }
  }
  g.lives = 9999; return out;
}, set);
console.log("standing:", placed.join(" "));
for (let i = 0; i < 40 && !(await p.evaluate(() => { const g = window.__cg.G.current; if (g.phase !== "combat") window.__cg.startWave(g); return g.phase === "combat"; })); i++) await p.waitForTimeout(250);
await p.addStyleTag({ content: "body > div:not(#root){display:none!important}" });   // (a VITE_REPRO build lays its test buttons over the board)
await p.waitForTimeout(Number(A.warm) || 9000);
for (let n = 0; n < (Number(A.frames) || 2); n++) {
  await p.screenshot({ path: `.shots/hb_${tag}_${level}_${n}.png` }); await p.waitForTimeout(Number(A.gap) || 2500);
}
console.log("cost:", JSON.stringify(await p.evaluate(() => window.__cg.PERF.now)));
console.log(Object.keys(errs).length ? "ERRORS " + JSON.stringify(errs, null, 1) : "no errors");
await b.close();
