// The game's half of the world map: reads the baked world (worldmap-bake.html) and writes
//   src/data/mapLayout.js     LEVEL_POS: where every level's stop stands ON THE PICTURE (the land is drawn lifted by its
//                             height, so a stop on a hill sits above its layout position)
//   src/ui/mapRoads.js        ROAD_LINES: the march from each level to the next, along the painted road (or the boat lane)
//   public/map/lands.png      which chapter's land each spot is (1 px = 2 units, as drawn): red 1 + its index in LANDS, 0 = sea
// Run after any change to the layout, together with worldmap-tiles.cjs:
//   NODE_PATH=<playwright-core> BASE=http://127.0.0.1:<port>/ CHROME=<chromium> node scripts/worldmap-layout.cjs [layout=west-c]
const { chromium } = require("playwright-core"), fs = require("fs"), path = require("path");
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const ROOT = path.resolve(__dirname, "..");
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
// Douglas-Peucker: the road's points thinned to what a 0.25-unit error allows
const thin = (p, e) => {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9; let k = 0, m = 0;
  for (let i = 1; i < p.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / L; if (d > m) { m = d; k = i; } }
  return m <= e ? [a, b] : [...thin(p.slice(0, k + 1), e).slice(0, -1), ...thin(p.slice(k), e)];
};
(async () => {
  const { LEVELS } = await import(path.join(ROOT, "src/data/campaign.js"));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), p = await b.newPage();
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.goto((process.env.BASE || "http://127.0.0.1:5173/") + "worldmap-bake.html?layout=" + (arg.layout || "west-c"));
  await p.waitForFunction(() => window.READY === true, null, { timeout: 240000 });
  const g = await p.evaluate(() => {
    const W = window.world, up = ([x, y]) => [x, y - W.liftAt(x, y)];
    const dense = (l) => l.slice(1).reduce((o, q, i) => { const a = l[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 2)); for (let k = 1; k <= n; k++) o.push([a[0] + (q[0] - a[0]) * k / n, a[1] + (q[1] - a[1]) * k / n]); return o; }, [l[0]]);
    // the lands as drawn: each column from the south up, nearer ground hiding what stands behind it
    const w = W.L.size.w / 2, h = W.L.size.h / 2, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d"), im = c.createImageData(w, h), ids = {};
    for (let x = 0; x < w; x++) {
      let top = h;
      for (let y = h + 40; y >= 0; y--) {
        const X = x * 2 + 1, Y = y * 2 + 1, sy = Math.floor((Y - W.liftAt(X, Y)) / 2);
        if (sy >= top) continue;
        const r = W.landAt(X, Y) ? W.regionAt(X, Y) : -9; ids[r] = (ids[r] || 0) + 1;
        for (let q = Math.max(0, sy); q < Math.min(h, top); q++) { im.data[(q * w + x) * 4] = r === -9 ? 0 : 2 + r; im.data[(q * w + x) * 4 + 3] = 255; }
        top = sy; if (top <= 0) break;
      }
    }
    c.putImageData(im, 0, 0);
    return { ids, png: cv.toDataURL("image/png").slice(22), near: W.stops.map((s) => [s.id, s.ch, W.regionAt(s.x, s.y)]),
      stops: Object.fromEntries(W.stops.map((s) => [s.id, { at: [s.x, s.y], up: up([s.x, s.y]) }])),
      march: W.march.map((m) => ({ ids: m.ids, line: dense(m.line), up: dense(m.line).map(up) })), lanes: W.lanes.map((l) => ({ from: l.from, to: l.to, line: l.line })) };
  });
  await b.close();
  console.log("lands", JSON.stringify(g.ids), g.near.filter((n, i) => i % 7 === 0).map((n) => n.join(":")).join(" "));
  const r2 = (q) => q.map((v) => +v.toFixed(1)), roads = [];
  for (let i = 1; i < LEVELS.length; i++) {
    const A = LEVELS[i - 1].id, B = LEVELS[i].id, a = g.stops[A], z = g.stops[B];
    const m = g.march.find((q) => q.ids.some((id, k) => id === A && q.ids[k + 1] === B)), l = g.lanes.find((q) => (q.from === A && q.to === B) || (q.from === B && q.to === A));
    if (m) {
      const at = (s) => m.line.reduce((o, q, k) => { const d = Math.hypot(q[0] - s.at[0], q[1] - s.at[1]); return d < o[0] ? [d, k] : o; }, [1e9, 0]);
      const [da, ka] = at(a), [dz, kz] = at(z);
      if (da > 4 || dz > 4 || kz <= ka) { console.log(`BAD LEG ${A} -> ${B}: ${da.toFixed(1)} ${dz.toFixed(1)} ${ka} ${kz}`); process.exitCode = 1; }
      roads.push({ from: A, to: B, pts: thin([a.up, ...m.up.slice(ka + 1, kz), z.up], 0.25).map(r2) });
    } else if (l) {
      const ln = l.from === A ? l.line : [...l.line].reverse();
      console.log(`boat ${A} -> ${B}: quays ${Math.hypot(ln[0][0] - a.at[0], ln[0][1] - a.at[1]).toFixed(0)} and ${Math.hypot(ln.at(-1)[0] - z.at[0], ln.at(-1)[1] - z.at[1]).toFixed(0)} from the stops`);
      roads.push({ from: A, to: B, boat: true, pts: thin([a.up, ...ln, z.up], 0.25).map(r2) });
    } else { console.log(`NO ROAD ${A} -> ${B}`); process.exitCode = 1; }
  }
  fs.writeFileSync(path.join(ROOT, "src/data/mapLayout.js"), `// ============ THE CONTINENT'S LAYOUT ============
// Where every level's stop stands on the campaign map, in map units (1520 x 1430, y down), as DRAWN (the land is
// painted lifted by its height). GENERATED by scripts/worldmap-layout.cjs from the painted world
// (concept/worldmap/layout-west-c.js, mapgen/): move a stop there, bake again, never here.
export const LEVEL_POS = {
${LEVELS.map((l) => `  ${l.id}: [${r2(g.stops[l.id].up).join(", ")}],`).join("\n")}
};
`);
  fs.writeFileSync(path.join(ROOT, "src/ui/mapRoads.js"), `// The march, leg by leg, along the roads painted on the campaign map (a \`boat\` leg follows its sea lane).
// GENERATED by scripts/worldmap-layout.cjs; map units, as drawn.
export const ROAD_LINES = [
${roads.map((r) => "  " + JSON.stringify(r)).join(",\n")},
];
`);
  fs.writeFileSync(path.join(ROOT, "public/map/lands.png"), Buffer.from(g.png, "base64"));
  console.log(`${roads.length} legs, ${roads.reduce((n, r) => n + r.pts.length, 0)} points`);
})();
