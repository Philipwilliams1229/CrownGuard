// World map: every river connects, and only the Aldwater crosses a range (at the Kingsgate Gorge).
//   node scripts/worldmap-rivers.mjs [opt=final]
// For each river of concept/worldmap/layout-<opt>.js prints its SOURCE kind (lake | glacier | range foot | branch of
// another river), its MOUTH kind (sea | lake | confluence) and every range crest it crosses. Exit 1 on a loose end
// or a forbidden crossing. Rules: art/briefs/worldmap-paint-y-fixes.md, "Round 2", items 3-4.
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const root = process.cwd();
const K = await import(root + "/concept/worldmap/kit.js");
const L = (await import(`${root}/concept/worldmap/layout-${arg.opt || "final"}.js`)).default;
const G = K.build(L);

const JOIN = 2.5;         // a confluence / branch: the end lies on the other river's line within this
const FOOT = 30;          // a range-foot source: within this of a range's flank (its crest minus half its width)
const GORGE = { x: 985, y: 580, r: 45, river: "The Aldwater" };   // the one crossing allowed

const ccw = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
const segX = (a, b, c, d) => {
  const d1 = ccw(c, d, a), d2 = ccw(c, d, b), d3 = ccw(a, b, c), d4 = ccw(a, b, d);
  if (((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0))) {
    const t = d1 / (d1 - d2);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  return null;
};
const glaciers = (L.glaciers || []).map((g) => ({ ...g, line: K.smooth(g.pts, false) }));
const lakeEdge = (x, y) => G.dLake(x, y);
const onOther = (rv, x, y) => G.rivers.filter((o) => o !== rv && K.dLine(o.line, x, y) <= JOIN).map((o) => o.name);

const SRC_AREA = 150;      // a lake source must hold at least this x the river's width in square units (w 4: 600)
const weak = [];
let bad = 0;
const out = [];
for (const rv of G.rivers) {
  const [sx, sy] = rv.pts[0], [mx, my] = rv.pts[rv.pts.length - 1];
  // source
  let src = null;
  if (rv.even && sx === mx && sy === my) src = "ring (rejoins itself)";
  const br = onOther(rv, sx, sy);
  // a glacier's own tarn is the glacier's water (the Aldwater): checked before the lake rule
  if (!src && glaciers.some((g) => K.dLine(g.line, sx, sy) <= g.w / 2 + 24)) src = "glacier";
  // a marsh stream marked `thread` rises from its bog pool as a thread (world.js THREAD_LEN): no lake size asked
  if (!src && rv.thread && lakeEdge(sx, sy) <= 4) src = "thread from a bog pool";
  if (!src && lakeEdge(sx, sy) <= 4) {
    // (full paint, owner r9: "some rivers seem very wide or strong for how small their source is") the lake a river
    // leaves must suit its width: every ellipse of the lake by that name (a lake may be several lobes) summed
    const near = (L.lakes || []).filter((m) => Math.hypot((sx - m.x) / (m.rx + 4), (sy - m.y) / (m.ry + 4)) <= 1.2);
    const names = new Set(near.map((m) => m.name));
    const area = (L.lakes || []).filter((m) => names.has(m.name)).reduce((a, m) => a + Math.PI * m.rx * m.ry, 0);
    const need = SRC_AREA * (rv.w || 4);
    src = area >= need ? `lake (${[...names].join(", ")}, ${area.toFixed(0)} sq)` : null;
    if (!src) weak.push(`${rv.name}: its source lake ${[...names].join(", ")} is ${area.toFixed(0)} sq units, under ${need} for a river of width ${rv.w}`);
  }
  if (!src && glaciers.some((g) => K.dLine(g.line, sx, sy) <= g.w / 2 + 6)) src = "glacier";
  if (!src && br.length) src = `branch of ${br[0]}`;
  if (!src && G.dRange(sx, sy) <= FOOT) src = `range foot (${G.dRange(sx, sy).toFixed(0)} from a flank)`;
  // mouth
  let mouth = null;
  if (rv.even && sx === mx && sy === my) mouth = "ring";
  if (!mouth && (!G.onLand(mx, my) || G.dCoast(mx, my) <= 3)) mouth = "sea";
  if (!mouth && lakeEdge(mx, my) <= 2) mouth = "lake";
  const cf = onOther(rv, mx, my);
  if (!mouth && cf.length) mouth = `confluence with ${cf[0]}`;
  // crossings
  const xs = [];
  for (const rg of G.ranges) {
    for (let i = 0; i + 1 < rv.line.length; i++) for (let j = 0; j + 1 < rg.line.length; j++) {
      const p = segX(rv.line[i], rv.line[i + 1], rg.line[j], rg.line[j + 1]);
      if (p) xs.push(p);
    }
  }
  // running through a range's body (inside its width + 4: the painted massif's flank) without touching the crest
  // line also counts as crossing it
  for (const rg of G.ranges) {
    const hit = rv.line.find((p) => K.dLine(rg.line, p[0], p[1]) < rg.w / 2 + 4);
    if (hit && !xs.some((q) => Math.hypot(q[0] - hit[0], q[1] - hit[1]) < rg.w)) xs.push(hit);
  }
  const forbidden = xs.filter((p) => !(rv.name === GORGE.river && Math.hypot(p[0] - GORGE.x, p[1] - GORGE.y) <= GORGE.r));
  const ok = src && mouth && !forbidden.length;
  if (!ok) bad++;
  out.push(`${ok ? "ok  " : "BAD "} ${(rv.name || "?").padEnd(22)} source: ${src || "LOOSE (" + sx + "," + sy + ")"}   mouth: ${mouth || "LOOSE (" + mx + "," + my + ")"}` +
    (xs.length ? `   crosses a range at ${xs.map((p) => p.map(Math.round).join(",")).join(" ")}${forbidden.length ? "  FORBIDDEN" : "  (the Kingsgate Gorge)"}` : ""));
}
console.log(out.join("\n"));
if (weak.length) console.log("\nsource too small for its river:\n  " + weak.join("\n  "));
console.log(`\n${G.rivers.length} rivers, ${bad} bad`);
process.exit(bad ? 1 : 0);
