// Hashes of the campaign map's land and undiscovered country (worldMap.js makeLand) at set places, zooms and campaign states, and of a
// won patch part painted in. Run on two servers and compare: a change to mapVeil / mapChart / veilCore must leave every line the same.
//   CG_DEV=http://127.0.0.1:<port> node scripts/map-identity.mjs > a.txt        (JOBS=0..3 of N=4: a quarter each)
import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const BASE = process.env.CG_DEV || "http://127.0.0.1:5173";
const b = await chromium.launch();
const CASES = [];
for (const won of [0, 1, 7, 23, 38, 60]) for (const [x, y, z] of [[340, 960, 3], [1000, 300, 1.2], [760, 715, 0.5], [900, 1250, 5.5]]) CASES.push({ won, x, y, z });
for (const won of [1, 6, 20, 33, 47]) for (const ms of [0, 700, 1600, 2500]) CASES.push({ won, ms });
const N = 3, out = [];
await Promise.all(Array.from({ length: N }, async (_, k) => {
  const p = await (await b.newContext({ viewport: { width: 700, height: 500 }, deviceScaleFactor: 1 })).newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto(`${BASE}/privacy.html`);
  const r = await p.evaluate(async (cases) => {
    const M = await import("/src/ui/worldMap.js"), { LEVELS } = await import("/src/data/campaign.js"), res = [];
    for (const c of cases) {
      const cv = document.createElement("canvas"), v = { w: 700, h: 500 }, progress = { cleared: Object.fromEntries(LEVELS.slice(0, c.won).map((l) => [l.id, true])) };
      let want = true, up = false; const land = M.makeLand(cv, () => { want = true; });
      const last = LEVELS[c.won - 1], cam = c.ms == null ? c : { x: last.pos[0], y: last.pos[1], z: 2.4 }, opening = c.ms == null ? null : { id: last.id, ms: c.ms };
      const t0 = performance.now(); let still = 0;   // until nothing new has landed for a while (and not before there is anything to see: on a busy machine the first case of each page was hashed as bare sea)
      while (performance.now() - t0 < 40000 && still < 30) { if (want) { want = false; up = land.draw(v, cam, progress, opening) || up; still = 0; } else still = !up || land.busy?.() ? 0 : still + 1; await new Promise((q) => setTimeout(q, 25)); }
      const d = cv.getContext("2d").getImageData(0, 0, 700, 500).data; let h = 2166136261; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619);
      res.push([JSON.stringify(c), (h >>> 0).toString(16)]); land.stop();
    }
    return res;
  }, CASES.filter((_, i) => i % N === k));
  out.push(...r);
}));
out.sort((a, c) => (a[0] < c[0] ? -1 : 1)); for (const [c, h] of out) console.log(h, c);
await b.close();
