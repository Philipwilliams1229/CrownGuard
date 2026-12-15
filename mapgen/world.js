// ============ THE WORLD MAP: the world model (stage 1, art/briefs/worldmap-build-plan.md) ============
// ONE world built from the layout (concept/worldmap/layout-final.js, its format in concept/worldmap/kit.js), sampled
// in WORLD UNITS (the layout's map units, 1520 x 1430) at any resolution. Deterministic: the same point gives the
// same answer in every bake window, so tiles meet with no seam.
//
//   const W = buildWorld(L);               // the coarse continent pass (1 unit a cell), ~1-2 s
//   W.at(x, y)                             // every field at one point (slow, for places and checks)
//   paintWindow(W, [x0, y0, x1, y1], px, "noon")   // one bake window: { w, h, data (RGBA), ms, S }
//
// The fields (all in units):
//   land / sea        exact (scanline of the smoothed outlines, per pixel row)
//   shore             signed distance to the coast, + on land (exact within 7 units, the coarse EDT beyond)
//   height            lowland per region, coast ramp, mountain chains (ridged), river and lake valleys carved
//   water             kind sea | lake | river, depth 0 (edge) .. 1, width, flow direction (rivers, source to mouth)
//   road              distance to the march's road (each chapter's waypoints in order + the story's links)
//   wet               0..1: near water and low, the fen
//   biome             weights per region (crown, rime, hollow, greenwood); hard at the natural lines, SOFT across
//                     the delta (greenwood | hollow) and the open country east of the King's Road (crown | hollow)
//   scatter           a global seeded list keyed by world cell, so neighbouring windows agree on what stands where
//
// The bake pass (paintWindow): fields on a SAMPLE GRID in world space (one sample an art px, an apron of one
// sample round it and the rows south of the window that can rise into it), then the LAYERS in order, each
// writing colour into the grid, then the oblique PROJECTION (core.js LIFT): columns marched south to north, every
// sample drawn LIFT * height up, nearer ground hiding what stands behind it, a tinted line on each skyline.
// Stage-2 kit files plug in with register(name, fn) (see the LAYERS comment).
import {
  R, LIFT, clamp, lerp, sstep, tint, pick, qStep, bay, h2, vn, fbm, ridged, smooth, SegIndex, segsOf, edt, boxBlur,
  sunOf, shadowSweep, grade, coldWander,
} from "./kit/core.js";
import CROWN from "./regions/crown.js";
import RIME from "./regions/rime.js";
import HOLLOW from "./regions/hollow.js";
import GREENWOOD from "./regions/greenwood.js";
import ASH from "./regions/ashcrown.js";
import {
  volcanoOf, volcanoH, volcanoMat, VM, massif, roughAt, passK, COAST, COAST_BY_K, COAST_NAME, coastKinds, fieldAt, glaciersOf, wander,
} from "./kit/relief.js";
export { VM, COAST, COAST_NAME, fieldAt, scatter as scatterAt };

// index order = the layout's `regions` key order (the kit's regionAt walks them in this order); Ashcrown last (no
// polygon: the volcano's island, in no chapter)
export const REGIONS = [CROWN, RIME, HOLLOW, GREENWOOD, ASH];
export const RID = { crown: 0, rime: 1, hollow: 2, greenwood: 3, ash: 4 };
const NR = 5, NPOLY = 4;
// the soft borders: [region A, region B, half-width of the blend (units), height pull toward B (units of blend per
// unit of height above h0), h0]. Every border is a natural line, never a ruled colour edge:
//   greenwood | hollow   the delta: wide and watery
//   crown | hollow       the Sallow Marshes: pasture dithering into reed
//   greenwood | crown    the Eldscarp: the plateau's scarp (in the height) with the ground changing across it
//   greenwood | rime     the Greyfells: the snow follows HEIGHT (white tops on the green side, green valley floors
//   crown | rime         the Greywall    reaching up into the snow side): a thawing fringe, never the region polygon
// (fix round 1) the Rimewater's pairs are narrow and take no height pull: the SNOW is chosen from terrain fields in
// the ground layer (cold, height, aspect, valley floors), not by region
const SOFT = [[RID.greenwood, RID.hollow, 60, 0, 0], [RID.crown, RID.hollow, 80, 0, 0], [RID.greenwood, RID.crown, 45, 0, 0],
  [RID.greenwood, RID.rime, 8, 0, 0], [RID.crown, RID.rime, 8, 0, 0]];
const SOFT_GC = 2;

// the coarse grid: 1 unit a cell, cell (i, j) centred on (GX + i + 0.5, GY + j + 0.5)
const GX = -48, GY = -48, GW = 1616, GH = 1528;
const WK = { LAND: 0, SEA: 1, LAKE: 2, RIVER: 3 };
export { WK };

// ---------- scanline spans ----------
function edgeTable(polys) {
  const rows = new Map();
  polys.forEach((p, pi) => {
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      if (a[1] === b[1]) continue;
      const e = [a[0], a[1], b[0], b[1], pi];
      for (let y = Math.floor(Math.min(a[1], b[1])); y <= Math.floor(Math.max(a[1], b[1])); y++) {
        let r = rows.get(y); if (!r) rows.set(y, (r = [])); r.push(e);
      }
    }
  });
  return { rows, n: polys.length };
}
// crossings of every polygon at row y, as per-polygon sorted arrays
function crossings(T, y) {
  const out = Array.from({ length: T.n }, () => []);
  const r = T.rows.get(Math.floor(y));
  if (r) for (const [ax, ay, bx, by, pi] of r) if ((ay > y) !== (by > y)) out[pi].push(ax + ((y - ay) * (bx - ax)) / (by - ay));
  for (const c of out) c.sort((a, b) => a - b);
  return out;
}
// the union of the polygons' insides at row y: merged [a0, b0, a1, b1, ...]
function unionSpans(T, y) {
  const iv = [];
  for (const c of crossings(T, y)) for (let k = 0; k + 1 < c.length; k += 2) iv.push([c[k], c[k + 1]]);
  iv.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [a, b] of iv) {
    if (out.length && a <= out[out.length - 1]) out[out.length - 1] = Math.max(out[out.length - 1], b);
    else out.push(a, b);
  }
  return out;
}
const inSpans = (sp, x) => { for (let k = 0; k < sp.length; k += 2) { if (x < sp[k]) return false; if (x < sp[k + 1]) return true; } return false; };

// round 4: signed distance to a polyline (+ on the right of its direction of travel, i.e. east of a line drawn
// north to south) and how far past either end the point lies
function sideOfLine(pts, x, y) {
  let best = 1e9, sd = 0, over = 0;
  for (let q = 0; q + 1 < pts.length; q++) {
    const [ax, ay] = pts[q], [bx, by] = pts[q + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = ((x - ax) * dx + (y - ay) * dy) / l2; const tr = t;
    t = clamp(t); const px = ax + t * dx, py = ay + t * dy, dd = Math.hypot(x - px, y - py);
    if (dd < best) {
      best = dd; const l = Math.sqrt(l2), cr = (dx * (y - ay) - dy * (x - ax)) / l;
      sd = -cr; over = q === 0 && tr < 0 ? -tr * l : q === pts.length - 2 && tr > 1 ? (tr - 1) * l : 0;
    }
  }
  return [sd, over];
}
// the Ravenbeak's spine (the layout's cape ranges, root to tip): snow on its north side, green on its south
const CAPE = [[810, 333], [775, 327], [751, 307], [734, 281], [722, 266], [700, 244], [694, 231], [668, 206], [633, 188],
  [596, 177], [561, 173], [527, 173], [508, 176], [490, 176]];

// ---------- bilinear on a coarse grid ----------
function bil(A, x, y) {
  const fx = x - GX - 0.5, fy = y - GY - 0.5;
  let i = Math.floor(fx), j = Math.floor(fy); const tx = fx - i, ty = fy - j;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i > GW - 2) i = GW - 2; if (j > GH - 2) j = GH - 2;
  const k = j * GW + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + GW] * (1 - tx) + A[k + GW + 1] * tx) * ty;
}

// ============================================================ the coarse continent pass
// opt: { blend: "a" | "b" | "c" } (round 2: the Crownlands | Greenwood border, three options; layers read W.opt)
//   a  the graded belt: no line, the ground grades from summer meadow to autumn pasture over ~120 units each side
//   b  the wooded scarp: a continuous forest belt along the Eldscarp (the woods paint it; the ground under it shades)
//   c  the downs: a third ground, pale chalk downs / heath, ~50-90 units wide, between meadow and plough
export function buildWorld(L, opt = {}) {
  const t0 = Date.now();
  // round 3 (sketches): opt.plateau "a" the wall | "b" the broken scarp | "c" the steps; unset = today's map exactly.
  // The Crownlands stand on a plateau TOP units over the Greenwood and the fen, the Rimewater higher still, the
  // ranges twice as high and broader. The plateau's lift goes in PL, so every zone rule reads height over its own plain.
  const PT = ["a", "b", "c"].includes(opt.plateau) ? opt.plateau : opt.plateau === "none" ? null : "c";   // round 5: c is the map
  const blend = PT ? "c" : ["a", "b", "c"].includes(opt.blend) ? opt.blend : "a";
  const land = L.land.map((p) => smooth(p));
  const regPolys = Object.keys(RID).slice(0, NPOLY).map((k) => smooth(L.regions[k]));
  // rivers. The fen's (fix round 1) wander: resampled every 6 units, offset across by noise, pinned at their ends
  // and at every other river's end (the confluences), no wider than 4; and one braid of the longest beside it.
  const rivers = (L.rivers || []).map((r) => ({ ...r, line: smooth(r.pts, false) }));
  {
    const pins = []; (L.rivers || []).forEach((r) => { pins.push(r.pts[0], r.pts[r.pts.length - 1]); });
    const fen = rivers.filter((r) => r.name !== "The Aldwater" && regionAtPoly(regPolys, ...r.line[r.line.length >> 1]) === RID.hollow);
    fen.forEach((r, i) => {
      const own = pins.filter((p) => p !== r.pts[0] && p !== r.pts[r.pts.length - 1]);
      r.line = wander(r.line, 6, 31 + i * 7, 9, 3, own); r.w = Math.min(r.w, 4);
    });
    // (round 2, owner: no ruler-straight rivers reading as slot inlets) every other SMALL river (w <= 4) in every
    // region wanders too, more gently (its valley is narrower), pinned at its source, its mouth and every confluence
    rivers.filter((r) => !fen.includes(r) && r.w <= 4 && !r.even).forEach((r, i) => {
      const own = pins.filter((p) => p !== r.pts[0] && p !== r.pts[r.pts.length - 1]);
      r.line = wander(r.line, 6, 131 + i * 11, 10, 2.5, own, 22);
    });
    const longest = fen.slice().sort((a, b) => b.line.length - a.line.length)[0];
    if (longest) rivers.push({ name: longest.name + " (braid)", w: 2.4, pts: longest.pts, line: wander(longest.line, 6, 97, 11, 3, []), braid: true });
  }
  const V = volcanoOf(L, land);
  // the volcano's own sketch mark is not a mountain range
  const ranges = (L.ranges || []).filter((r) => !V || !r.pts.every(([x, y]) => Math.hypot(x - V.x, y - V.y) < V.r))
    .map((r) => ({ ...r, line: smooth(r.pts, false) }));
  const passes = (L.places || []).filter((p) => p.kind === "pass");
  const glaciers = glaciersOf(L);
  const glacSegs = []; glaciers.forEach((g, gi) => glacSegs.push(...segsOf(g.line, (i, a, tot) => ({ hw: g.w / 2, gi, along: a, tot }))));
  const glacIx = new SegIndex(glacSegs, 10, 8);
  const lakes = (L.lakes || []).map((m) => ({ ...m, rmin: Math.min(m.rx, m.ry) }));
  const landT = edgeTable(land), regT = edgeTable(regPolys);

  // coast: segments for the exact distance near the shore
  const regionName = (x, y) => {
    if (V && Math.hypot(x - V.x, y - V.y) < V.reach) return "ash";
    const r = regionAtPoly(regPolys, x, y); return r < 0 ? "rime" : Object.keys(RID)[r];
  };
  const kinds = coastKinds(land, L.coast, regionName);
  const coastSegs = []; land.forEach((p, pi) => coastSegs.push(...segsOf(p, (i) => ({ ck: kinds[pi][i] }), true)));
  const coastIx = new SegIndex(coastSegs, 8, 8), coastFar = new SegIndex(coastSegs, 44, 16);

  // rivers: half-width along each (an `even` river keeps one width; others widen from 45% at the source)
  // round 2: every river's END opens into what receives it over a FUNNEL (the sea, a lake, another river), and a
  // river that leaves a lake opens into it at its source; the sea's mouths are kept (W.mouths) for the fan of shallows
  const mouths = [];
  {
    const landAt = (x, y) => inSpans(unionSpans(landT, y), x);
    rivers.forEach((r, ri) => {
      const E = r.line[r.line.length - 1], P = r.line[r.line.length - 2] || E, S0 = r.line[0];
      const toSea = !landAt(E[0], E[1]) || !landAt(E[0] + (E[0] - P[0]) * 0.6, E[1] + (E[1] - P[1]) * 0.6);
      const toLake = lakeDist(lakes, E[0], E[1], 4) < 1.5;
      const toRiver = rivers.some((o, oi) => oi !== ri && o.line.some(([x, y], k) => k + 1 < o.line.length && Math.hypot(x - E[0], y - E[1]) < 9));
      r.mouth = toSea ? 1 : toLake ? 2 : toRiver ? 3 : 0;
      r.srcLake = lakeDist(lakes, S0[0], S0[1], 4) < 1.5;
      if (toSea) {
        // the mouth sits where the river crosses the shore (the last of its points still on land), facing out
        let n = r.line.length - 1; while (n > 1 && !landAt(r.line[n][0], r.line[n][1])) n--;
        const A = r.line[Math.max(0, n - 1)], B = r.line[n], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
        mouths.push({ x: B[0], y: B[1], hw: r.w / 2, fx: (B[0] - A[0]) / l, fy: (B[1] - A[1]) / l });
      }
    });
  }
  const rivSegs = [], THREAD_LEN = 45;
  rivers.forEach((r, ri) => rivSegs.push(...segsOf(r.line, (i, a, tot) => {
    // (full paint, r9) a `thread` river (a marsh stream from a bog pool) rises as a thread and reaches its usual width
    // over its first THREAD_LEN units, so a small source never feeds a strong river
    const f = tot ? a / tot : 1, th = r.thread ? Math.min(1, 0.35 + 0.65 * a / THREAD_LEN) : 1;
    const hw = (r.w / 2) * (r.even ? 1 : 0.45 + 0.55 * f) * th;
    const p = r.line[i], q = r.line[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return { hw, ri, fx: (q[0] - p[0]) / l, fy: (q[1] - p[1]) / l, name: r.name, along: a, tot, mouth: r.mouth, src: r.srcLake };
  })));
  const rivIx = new SegIndex(rivSegs, 10, 8), rivFar = new SegIndex(rivSegs, 26, 16);

  // the road: each chapter's waypoints in the MAP's order (L.story where it differs from levels.json: round 6),
  // smoothed as the kit draws the march, plus the story's links between chapters (wandered a little). A leg listed in
  // L.boats is NOT road: it is a boat route (W.boats), drawn by the roads kit as a dashed sea lane with a quay at
  // each end. (paint run, 2026-12-13: the road followed levels.json and drove across the Hoarfirth)
  const roadSegs = [], CH = { ...CHAPTERS, ...(L.chapters || {}), ...(L.story || {}) };
  const isBoat = (a, b) => (L.boats || []).some(([p, q]) => (p === a && q === b) || (p === b && q === a));
  const boats = [];
  for (const ch in CH) {
    const ids = CH[ch].filter((id) => L.pos[id]);
    let run = [];
    const flush = () => { if (run.length > 1) roadSegs.push(...segsOf(smooth(run.map((id) => L.pos[id]), false, 6), () => ({ ch }))); };
    for (let i = 0; i < ids.length; i++) {
      if (i > 0 && isBoat(ids[i - 1], ids[i])) { flush(); boats.push({ from: ids[i - 1], to: ids[i], a: L.pos[ids[i - 1]], b: L.pos[ids[i]], ch }); run = []; }
      run.push(ids[i]);
    }
    flush();
  }
  for (let i = 0; i + 1 < STORY.length; i++) {
    const ia = CH[STORY[i]]?.at(-1), ib = CH[STORY[i + 1]]?.[0], a = L.pos[ia], b = L.pos[ib];
    if (!a || !b) continue;
    if (isBoat(ia, ib)) { boats.push({ from: ia, to: ib, a, b, ch: "link" }); continue; }
    // the story's links between chapters wander a little (never a ruled wire), pinned at both ends
    roadSegs.push(...segsOf(smooth(wander([a, b], 20, 211 + i, 6, 1.5, []), false), () => ({ ch: "link" })));
  }
  // the sixty stops in the map's order, with their seats: n is the 1-based place in the chapter's march on the map;
  // seat "mid" = the 8th (the mid-chapter boss seat), "last" = the 15th (the chapter's end)
  const stops = [];
  for (const ch in CH) CH[ch].forEach((id, i) => { const p = L.pos[id]; if (p) stops.push({ id, ch, n: i + 1, x: p[0], y: p[1], seat: i === 7 ? "mid" : i === CH[ch].length - 1 ? "last" : null }); });
  // the paint run: opt.routes { "<id>>...>"<id>": { ch, line } } (roads.js's routed march, from a first build) replaces the
  // smoothed lines, so the plateau's ramps are cut where the ROUTED road climbs the steps (install.js builds twice)
  if (opt.routes) { roadSegs.length = 0; for (const k in opt.routes) roadSegs.push(...segsOf(opt.routes[k].line, () => ({ ch: opt.routes[k].ch }))); }
  const roadIx = new SegIndex(roadSegs, 5, 8);

  // range segments carry their width and peak height
  const rangeSegs = [];
  ranges.forEach((r, id) => {
    const mid = r.line[r.line.length >> 1];
    let H = r.w >= 18 ? r.w * 1.2 : r.w * 0.85;
    if (regionAtPoly(regPolys, mid[0], mid[1]) === RID.hollow) H *= 0.5;    // the Barrow Downs are low
    const hh = opt.plateau === "c" && r.h ? r.h : null;   // round 4: a range's own height taper (plateau c only)
    rangeSegs.push(...segsOf(r.line, (i, a, tot) => ({ w: r.w, H, along: a, tot, id, hh })));
  });
  const rangeIx = new SegIndex(rangeSegs, 120, 16);

  // --- grids ---
  const N = GW * GH;
  const landM = new Uint8Array(N), reg = new Uint8Array(N).fill(255);
  for (let j = 0; j < GH; j++) {
    const y = GY + j + 0.5, sp = unionSpans(landT, y), rc = crossings(regT, y);
    for (let i = 0; i < GW; i++) {
      const x = GX + i + 0.5, k = j * GW + i;
      landM[k] = inSpans(sp, x) ? 1 : 0;
      for (let r = 0; r < NPOLY; r++) if (oddLeft(rc[r], x)) { reg[k] = r; break; }
    }
  }
  // signed shore distance (+ land)
  const seaM = new Uint8Array(N); for (let k = 0; k < N; k++) seaM[k] = 1 - landM[k];
  const dToSea = edt(seaM, GW, GH), dToLand = edt(landM, GW, GH), shore = new Float32Array(N);
  for (let k = 0; k < N; k++) shore[k] = landM[k] ? dToSea[k] - 0.5 : -(dToLand[k] - 0.5);
  // cells in no region (where two smoothed outlines part): the nearest region's
  {
    const known = new Uint8Array(N); for (let k = 0; k < N; k++) known[k] = reg[k] !== 255 ? 1 : 0;
    if (known.some((v) => !v)) {
      for (let k = 0; k < N; k++) if (reg[k] === 255) {
        const i = k % GW, j = (k / GW) | 0;
        for (let rr = 1; rr < 12 && reg[k] === 255; rr++) for (let dj = -rr; dj <= rr && reg[k] === 255; dj++) for (let di = -rr; di <= rr; di++) {
          const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue;
          const v = reg[jj * GW + ii]; if (v !== 255 && known[jj * GW + ii]) { reg[k] = v; break; }
        }
        if (reg[k] === 255) reg[k] = RID.rime;
      }
    }
  }
  // Ashcrown: every cell round the volcano is its own (land and the sea round it)
  if (V) for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = GX + i + 0.5, y = GY + j + 0.5;
    if (Math.abs(x - V.x) < V.reach && Math.abs(y - V.y) < V.reach && Math.hypot(x - V.x, y - V.y) < V.reach) reg[j * GW + i] = RID.ash;
  }
  // blurred region weights (the sea's colours, the lowland's heights blend across borders)
  const regW = [], seaW = [];   // regW: lowland blends (r 18); seaW: the open sea's colours (r ~70, no line out at sea)
  for (let r = 0; r < NR; r++) {
    const one = new Float32Array(N); for (let k = 0; k < N; k++) one[k] = reg[k] === r ? 1 : 0;
    regW.push(boxBlur(one, GW, GH, 18));
    seaW.push(boxBlur(boxBlur(one, GW, GH, 40), GW, GH, 40));
  }
  // the soft borders: signed distance to the shared line (+ toward B)
  let eldG = null;   // the Eldscarp: signed distance to the Greenwood | Crownlands line (+ on the Crownlands side)
  const soft = SOFT.map(([A, B]) => {
    const m = new Uint8Array(N);
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
      const k = j * GW + i; if (reg[k] !== A) continue;
      if (reg[k - 1] === B || reg[k + 1] === B || reg[k - GW] === B || reg[k + GW] === B) m[k] = 1;
    }
    const d = edt(m, GW, GH), s = new Float32Array(N);
    for (let k = 0; k < N; k++) s[k] = reg[k] === B ? d[k] : reg[k] === A ? -d[k] : NaN;
    if (A === RID.greenwood && B === RID.crown) { eldG = new Float32Array(N); for (let k = 0; k < N; k++) eldG[k] = reg[k] === B ? d[k] : -d[k]; }
    return s;
  });
  // the coast's character: the nearest coast segment's kind (land and sea within 44 of the shore), its numbers
  // smoothed along the shore so a change of kind never draws a seam out across the water
  // round 4 (plateau c): the corner east of Crow Cove (mark 1), mountains running down to the bay
  const corner = (x, y) => (PT === "c" ? sstep(985, 1010, x) * sstep(1215, 1190, x) * sstep(785, 810, y) * sstep(965, 945, y) : 0);
  const ck = new Uint8Array(N), shelf0 = new Float32Array(N).fill(1), flat0 = new Float32Array(N), surf0 = new Float32Array(N), cliff0 = new Float32Array(N);
  // looked up on a 3-unit lattice and filled in 3 x 3 blocks (the numbers are blurred after; the kind only picks a
  // coast face or a beach within a few units of the water, where the nearest segment changes slowly)
  for (let j = 1; j < GH; j += 3) for (let i = 1; i < GW; i += 3) {
    if (!(Math.abs(shore[j * GW + i]) < 46)) continue;
    const q = coastFar.near(GX + i + 0.5, GY + j + 0.5); if (!q) continue;
    let C = COAST_BY_K[q.s.ck];
    if (C === COAST.cliff && corner(GX + i + 0.5, GY + j + 0.5) > 0.5) C = COAST.rock;   // the corner's waterline: rock
    else if (PT === "c" && C === COAST.cliff && reg[j * GW + i] === RID.rime) {   // round 5: the snow country's rim broken
      const n = fbm((GX + i) / 70, (GY + j) / 70, 801, 2);
      if (n < 0.33) C = COAST.beach; else if (n < 0.46) C = COAST.rock;
    }
    for (let jj = j - 1; jj <= j + 1 && jj < GH; jj++) for (let ii = i - 1; ii <= i + 1 && ii < GW; ii++) {
      const k = jj * GW + ii; ck[k] = C.k; shelf0[k] = C.shelf; flat0[k] = C.flat; surf0[k] = C.surf; cliff0[k] = C.cliff;
    }
  }
  const shelfK = boxBlur(shelf0, GW, GH, 6), flatW = boxBlur(flat0, GW, GH, 5), surfW = boxBlur(surf0, GW, GH, 4), cliffH = boxBlur(cliff0, GW, GH, 4);
  // rivers and lakes: distance to the water's edge (for valleys and wetness), one EDT over the inland water
  const wm = new Uint8Array(N);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i; if (!landM[k]) continue;
    const x = GX + i + 0.5, y = GY + j + 0.5, q = rivIx.near(x, y);
    if ((q && q.d < q.s.hw) || lakeDist(lakes, x, y, 1) < 0) wm[k] = 1;
  }
  const dWat = edt(wm, GW, GH);
  // near the water the EDT's steps would terrace the valley walls: exact distances to the river's edge and the lake
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i; let d = Math.max(0, dWat[k] - 0.5);
    if (d < 22) {
      const x = GX + i + 0.5, y = GY + j + 0.5; let e = 1e9;
      rivFar.each(x, y, (s, dd) => { if (dd - s.hw < e) e = dd - s.hw; });
      e = Math.min(e, lakeDist(lakes, x, y, 30));
      if (e < 1e8) d = Math.max(0, e);
    }
    dWat[k] = d;
  }
  const dRiv = dWat, dLake = dWat;
  const tH = Date.now();
  // the plateau's edge (round 3): signed distance to the Crownlands' border with the Greenwood and the fen (+ inside
  // the Crownlands), and the coves where a stop sits on the Crownlands' shore
  // round 4 (plateau c): the Eldbourne's vale (layout `vale`), low green ground at the Greenwood's level: its signed
  // distance (+ inside, its edge wandered) counts as lowland for the plateau, the ground and the downs belt
  let valeG = null;
  if (PT === "c" && L.vale && L.vale.pts && L.vale.pts.length > 2) {
    const P = L.vale.pts, inV = new Uint8Array(N);
    for (let j = 0; j < GH; j++) {
      const y = GY + j + 0.5, xs = [];
      for (let a = 0, b = P.length - 1; a < P.length; b = a++) {
        const [x1, y1] = P[a], [x2, y2] = P[b];
        if ((y1 > y) !== (y2 > y)) xs.push(x1 + (y - y1) / (y2 - y1) * (x2 - x1));
      }
      xs.sort((u, v) => u - v);
      for (let q = 0; q + 1 < xs.length; q += 2) {
        const i0 = Math.max(0, Math.ceil(xs[q] - GX - 0.5)), i1 = Math.min(GW - 1, Math.floor(xs[q + 1] - GX - 0.5));
        for (let i = i0; i <= i1; i++) inV[j * GW + i] = 1;
      }
    }
    const me = new Uint8Array(N);
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
      const k = j * GW + i;
      if (inV[k] !== inV[k - 1] || inV[k] !== inV[k + 1] || inV[k] !== inV[k - GW] || inV[k] !== inV[k + GW]) me[k] = 1;
    }
    const d = edt(me, GW, GH); valeG = new Float32Array(N);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, x = GX + i + 0.5, y = GY + j + 0.5;
      valeG[k] = (inV[k] ? d[k] : -d[k]) + (fbm(x / 30, y / 30, 741, 2) - 0.5) * 14;
    }
  }
  // round 4 (plateau c): two more steps in the north-east Crownlands rising toward the Greywall (the owner's white
  // lines); signed distance to each (+ on the east, the mountains' side), faded out past the line's ends
  const NE_STEPS = [[[884, 494], [884, 554], [907, 573], [939, 595], [971, 621], [994, 664], [1008, 726]],
    [[855, 538], [867, 576], [897, 602], [933, 617], [945, 641], [952, 686], [957, 714]]];
  const sideOf = sideOfLine;
  let plS = null, coves = [];
  if (PT) {
    const vl = (k) => valeG && valeG[k] > 0;
    const m = new Uint8Array(N), low = (k) => reg[k] === RID.greenwood || reg[k] === RID.hollow || vl(k);
    for (let j = 1; j < GH - 1; j++) for (let i = 1; i < GW - 1; i++) {
      const k = j * GW + i; if (reg[k] !== RID.crown || vl(k)) continue;
      if (low(k - 1) || low(k + 1) || low(k - GW) || low(k + GW)) m[k] = 1;
    }
    const d = edt(m, GW, GH); plS = new Float32Array(N);
    for (let k = 0; k < N; k++) plS[k] = reg[k] === RID.crown && !vl(k) ? d[k] : -d[k];
    coves = Object.values(L.pos || {}).filter(([x, y]) => {
      const k = clamp(Math.floor(y - GY), 0, GH - 1) * GW + clamp(Math.floor(x - GX), 0, GW - 1);
      return reg[k] === RID.crown && Math.abs(shore[k]) < 40;
    });
  }
  // TOP_R (2026-12-14, the owner on the Kingsgate fall: "the steps and the path of the water seem to go towards the
  // mountains"): the snow country stands well above the plateau's top bench (27) so the Aldwater falls OFF it, 32
  const TOP = 16, TOP_R = 32;
  const NEV = new Float32Array(N).fill(99), NEB = new Float32Array(N), RV = new Float32Array(N).fill(99), RH = new Float32Array(N).fill(1.5);
  const plateauAt = (k, x, y, dw) => {
    let s = plS[k], P = 0;
    const r = reg[k];
    if (r === RID.crown || r === RID.greenwood || r === RID.hollow) {
      let sea = r === RID.crown ? shore[k] - 2 : 1e9;
      if (coves.length) { const cw = (fbm(x / 12, y / 12, 731, 2) - 0.5) * 22; for (const [cx, cy] of coves) sea = Math.min(sea, Math.hypot(x - cx, y - cy) - 24 + cw); }
      // a road CROSSING the edge (not one running along it) gets the ramp: its distance counts only as far as it
      // runs across the edge's gradient
      let dr = 99; if (Math.abs(s) < 120) { const q = roadIx.near(x, y, 30); if (q) {
        const gx = plS[k + 1] - plS[k - 1], gy = plS[k + GW] - plS[k - GW], rx = q.s.bx - q.s.ax, ry = q.s.by - q.s.ay;
        const c = Math.abs(gx * rx + gy * ry) / (Math.hypot(gx, gy) * Math.hypot(rx, ry) + 1e-6);
        dr = q.d / Math.max(0.03, sstep(0.3, 0.75, c)); } }
      if (PT === "a") {
        // THE WALL: one cliff all round, a notch where each road climbs, a short gorge where each river comes down
        const sE = Math.min(s + (fbm(x / 60, y / 60, 701, 3) - 0.5) * 40, sea);
        const wE = Math.max(1.2, 30 * sstep(11, 3, dr), 24 * sstep(13, 3, dw));
        P = TOP * sstep(0, wE, sE);
      } else if (PT === "b") {
        // THE BROKEN SCARP: headlands and combes, cliffed bastions between long downland ramps, the roads down the
        // ramps, falls where the rivers drop, outliers standing in the lowland
        const sE = Math.min(s + (fbm(x / 45, y / 45, 711, 3) - 0.5) * 95 + (fbm(x / 14, y / 14, 712, 2) - 0.5) * 14, sea);
        const steep = sstep(0.42, 0.58, fbm(x / 55, y / 55, 713, 2));
        let wE = lerp(46, 1.5, steep);
        wE = Math.max(wE, 42 * sstep(12, 4, dr)); wE = lerp(wE, 1.5, sstep(10, 2, dw) * sstep(12, 30, dr));
        P = TOP * sstep(0, wE, sE);
        if (r !== RID.crown && s < -14 && s > -190) {
          const o = vn(x / 30, y / 30, 714) + (vn(x / 7, y / 7, 715) - 0.5) * 0.06;
          P = Math.max(P, TOP * 0.85 * sstep(0.71, 0.735, o) * sstep(4, 10, dw) * sstep(10, 18, dr) * sstep(-190, -150, s) * sstep(-14, -30, s));
        }
      } else {
        // THE STEPS: three broad benches, each with a low scarp, the lowland lapping the lowest
        const sE = Math.min(s + (fbm(x / 60, y / 60, 721, 3) - 0.5) * 50, sea),
          // the riser's wiggle is let go near water: a tongue of bench across a river made its bed climb
          w2 = (fbm(x / 30, y / 30, 722, 2) - 0.5) * 22 * sstep(2, 8, dw);
        P = TOP / 3 * (sstep(-1, 2, sE) + sstep(40, 43, sE + w2) + sstep(85, 88, sE - w2));
        // round 5: every riser's signed distance (+ uphill, units) and half-width, the nearest kept, for the rock painter
        let rv = 99, rh = 1.5;
        for (const v of [sE - 0.5, sE + w2 - 41.5, sE - w2 - 86.5]) if (Math.abs(v) - 1.5 < Math.abs(rv) - rh) { rv = v; rh = 1.5; }
        if (r === RID.crown && x > 800 && x < 1100 && y > 420 && y < 800) {
          // the riser drawn by convention (W.NEV: signed distance to the nearest riser, + uphill; W.NEB: benches
          // climbed), its line wiggled and notched so the scallops' south-facing parts show the real lifted face
          let nb = 0, nv = 99;
          for (let q = 0; q < NE_STEPS.length; q++) {
            const [sd, over] = sideOf(NE_STEPS[q], x, y);
            const v = sd + (fbm(x / 45, y / 45, 751 + q, 2) - 0.5) * 40 + (ridged(x / 9, y / 9, 753 + q, 2) - 0.5) * 7;
            // the first riser is notched where the Aldwater comes off the snow country (x 943-990), so its bed runs on
            // the bench below between walls instead of climbing onto the top bench
            const notch = q === 0 ? sstep(9, 4, dw) * sstep(935, 945, x) * sstep(998, 988, x) : 0;
            const fade = sstep(40, 0, over) * sstep(-1, 3, sE) * (1 - notch), st = sstep(-3, 3, v) * fade;
            P += TOP / 3 * st; nb += st;
            if (fade > 0.5 && Math.abs(v) < Math.abs(nv)) nv = v;
            if (fade > 0.5 && Math.abs(v) - 3 < Math.abs(rv) - rh) { rv = v; rh = 3; }
          }
          NEB[k] = nb; NEV[k] = nv;
        }
        RV[k] = rv; RH[k] = rh;
      }
    }
    // where the snow country's lift fades along its border with the Crownlands (the Kingsgate gap), the ground holds
    // at the Crownlands' top bench (16 + 2 x 16/3) rather than sinking into a pit between the two (2026-12-14)
    if (PT === "c" && r === RID.rime) P = Math.max(P, TOP / 3 * (5 - sstep(9, 4, dw) * sstep(935, 945, x) * sstep(1012, 1002, x)) * sstep(0.08, 0.45, regW[RID.crown][k]) * (1 - corner(x, y)));
    // the Rimewater: its own high country behind the Greywall, its valley floors at TOP_R
    // the Crownlands' benches slope down into the corner instead of standing as a wall over it
    if (PT === "c") { const cf = sstep(945, 1005, x) * sstep(1215, 1190, x) * sstep(775, 805, y) * sstep(975, 950, y); P *= 1 - cf; if (cf > 0.4) RV[k] = 99; }
    const RL = TOP_R * sstep(0.2, 0.6, regW[RID.rime][k]) * sstep(-1, (PT === "c" ? 30 : 14) + (PT === "c" ? 46 * sstep(760, 830, y) * sstep(1240, 1180, x) : 0), shore[k]) * (1 - sstep(260, 215, y) * sstep(745, 700, x)) * (1 - corner(x, y));
    // round 5: the snow country's lift rises gently off its shores (no wall round every ness)
    return Math.max(P, PT === "c" ? Math.min(RL, Math.max(0, shore[k]) * 0.45) : RL);
  };
  // height
  const H = new Float32Array(N), PL = new Float32Array(N); let maxH = 0;
  // (2026-12-14, the owner: "the steps and the path of the water seem to go towards the mountains") every river runs
  // DOWNHILL: the plateau's lift is worked out first, then each river's FLOOR, the lift along its line as a running
  // minimum from source to mouth (sampled every unit); near a river the valley carve stands on that floor, so a river
  // cuts a notch through a bench or a rise of the snow country instead of climbing it. scripts/worldmap-downhill.mjs
  // proves it (no bed rises by more than 0.3 anywhere).
  const PLc = PT ? new Float32Array(N) : null;
  if (PT) {
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i; if (shore[k] > 0) PL[k] = plateauAt(k, GX + i + 0.5, GY + j + 0.5, dWat[k]);
    }
    const floors = rivers.map((r) => {
      const out = []; let m = Infinity, a = 0;
      for (let q = 0; q + 1 < r.line.length; q++) {
        const [ax, ay] = r.line[q], [bx, by] = r.line[q + 1], l = Math.hypot(bx - ax, by - ay);
        for (; a <= (out.lenTo || 0) + l; a += 1) {
          const t = l ? (a - (out.lenTo || 0)) / l : 0;
          m = Math.min(m, bil(PL, ax + (bx - ax) * t, ay + (by - ay) * t)); out.push(m);
        }
        out.lenTo = (out.lenTo || 0) + l;
      }
      if (!out.length) out.push(0);
      return out;
    });
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i; PLc[k] = PL[k];
      if (!(shore[k] > 0) || dWat[k] > 15) continue;
      const x = GX + i + 0.5, y = GY + j + 0.5; let v = PL[k];
      rivFar.each(x, y, (sg, d, t) => {
        const e = d - sg.hw; if (e > 15) return;
        const fl = floors[sg.ri], a = sg.along + t * Math.hypot(sg.bx - sg.ax, sg.by - sg.ay);
        const f = fl[Math.min(fl.length - 1, Math.max(0, Math.round(a)))];
        if (f < PL[k]) v = Math.min(v, lerp(PL[k], f, sstep(15, 5, e)));
      });
      PLc[k] = v;
    }
  }
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i;
    if (shore[k] <= 0) { H[k] = 0; continue; }
    const x = GX + i + 0.5, y = GY + j + 0.5;
    const bg = 1.2 + 3.2 * fbm(x / 80, y / 80, 11, 3), bc = 1.5 + 3.6 * fbm(x / 70, y / 70, 12, 3);
    const br = 2.5 + 7 * ridged(x / 46, y / 46, 13, 3) * fbm(x / 120, y / 120, 14, 2), bh = 0.35 + 0.9 * fbm(x / 60, y / 60, 15, 3);
    const base = regW[0][k] * bc + regW[1][k] * br + regW[2][k] * bh + regW[3][k] * bg + regW[4][k] * 1.2;
    // the coast's own rise: cliffs and fjord walls stand up off the water, flats and marsh lie low far inland
    const cH = cliffH[k], rise = sstep(-1, cH < -0.2 ? 22 : 12, shore[k]);
    let h = base * rise + (cH > 0 ? cH * sstep(0.2, 2.4, shore[k]) * (1 - 0.5 * sstep(6, 24, shore[k])) : 0);
    // the Eldscarp: the Crownlands stand on a plateau above the Greenwood, its face broken by noise; it fades out
    // toward the fen (no step at the Sallow Marshes)
    const sg = soft[SOFT_GC][k];
    if (PT) h += PL[k];
    else if (sg === sg) { PL[k] = { a: 1.5, b: 4.6, c: 2.4 }[blend] * sstep(-3, 5, sg + (fbm(x / 40, y / 40, 19, 3) - 0.5) * 34 + (vn(x / 9, y / 9, 18) - 0.5) * 6) * rise * clamp(1 - 1.4 * regW[2][k]); h += PL[k]; }
    // a massif: a broad foothill skirt with spurs, a crest of summits and cols, tapering at the ends; the highest of
    // every chain segment in reach; the passes carved as saddles
    let top = 0;
    const wv = 0.9 + 0.4 * vn(x / 23, y / 23, 7);
    let rough = -1;
    const MK = PT ? 0.72 : 1, MH = PT ? 2 : 1;   // round 3: the ranges broader and twice as high over the plateau
    rangeIx.each(x, y, (s, d, t) => { d *= MK; if (d > s.w * 3.9) return; if (rough < 0) rough = roughAt(x, y); const v = massif(s, d, t, wv, rough) * MH; if (v > top) top = v; });
    if (top > 0) { for (const p of passes) top *= passK(Math.hypot(x - p.x, y - p.y)); h += top * sstep(0, 5, shore[k]); }
    if (V && reg[k] === RID.ash) h = h * 0.35 + volcanoH(V, x, y) * sstep(-1, 2.5, shore[k]);
    // valleys: a U-section that steepens away from the water (a gorge where a river cuts a range), its wall line
    // broken by noise so a straight river never cuts a straight trench
    // in the snow country a small river lies in a shallow OPEN dale (no dark trench, no straight shadow line)
    const dw = dWat[k], rk = regW[RID.rime][k];
    let carve = 0.25 + dw * 0.55 + dw * dw * 0.028 + (fbm(x / 9, y / 9, 17, 2) - 0.5) * 4 * sstep(4, 16, dw);
    if (rk > 0) carve = lerp(carve, 0.6 + dw * 0.3 + dw * dw * 0.006 + (fbm(x / 14, y / 14, 16, 2) - 0.5) * 2.5 * sstep(4, 20, dw), rk);
    if (PT) carve += PLc[k];   // a river on the plateau runs at the plateau's level (and comes down its edge)
    // a lake's basin is carved unevenly (deep on one side, open on the other), never a ring of terraces
    const el = dw < 30 ? lakeDist(lakes, x, y, 30) : 99;
    if (el < 30 && el <= dw + 0.5) h += (Math.min(h, carve) - h) * (0.3 + 0.7 * vn(x / 30, y / 30, 27));
    else h = Math.min(h, carve);
    H[k] = Math.max(0, h);
  }
  // one 3 x 3 blur (the valley carve left grid steps round the lakes), land only
  {
    const Hb = boxBlur(H, GW, GH, 1);
    // (2026-12-14) inland water keeps its own bed under the plateau (the blur's +0.5 lifted a narrow river's bed
    // where its banks stood high, and a bed must never climb)
    for (let k = 0; k < N; k++) { H[k] = landM[k] ? (PT && wm[k] ? H[k] : Math.max(0, Math.min(H[k] + 0.5, Hb[k]))) : 0; if (H[k] > maxH) maxH = H[k]; }
  }
  // the ground's normal (x, y parts; z = sqrt(1 - x^2 - y^2)), sun-independent: the rock rule reads it
  const NX = new Float32Array(N), NY = new Float32Array(N);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const k = j * GW + i;
    const gx = (H[j * GW + Math.min(GW - 1, i + 1)] - H[j * GW + Math.max(0, i - 1)]) / 2;
    const gy = (H[Math.min(GH - 1, j + 1) * GW + i] - H[Math.max(0, j - 1) * GW + i]) / 2;
    const l = Math.hypot(gx, gy, 1); NX[k] = -gx / l; NY[k] = -gy / l;
  }
  // wetness
  const wet = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    if (!landM[k]) { wet[k] = 1; continue; }
    const near = sstep(14, 0, dWat[k]), low = sstep(3.5, 0.3, H[k]);
    wet[k] = clamp(0.5 * near + 0.35 * low * near + 0.4 * regW[RID.hollow][k] * low + 0.2 * low);
  }

  const W = {
    opt: { blend, plateau: PT, routes: opt.routes || null }, valeG, NEV, NEB, RV, RH, cornerAt: corner, SOFT: SOFT.map((p, i) => (i === SOFT_GC ? [p[0], p[1], { a: 10, b: 45, c: 12 }[blend], 0, 0] : p)), eldG,
    L, size: L.size || { w: 1520, h: 1430 }, grid: { x0: GX, y0: GY, w: GW, h: GH, cell: 1 },
    land, regPolys, rivers, ranges, lakes, landT, regT, coastIx, coastFar, rivIx, roadIx, rangeIx, glacIx, glaciers, passes, V,
    stops, boats, marchSegs: roadSegs, chapters: CH,
    ck, shelfK, flatW, surfW, cliffH, PL, mouths,

    landM, reg, shore, regW, seaW, soft, NX, NY, dRiv, dLake, H, wet, maxH, LIFT, sunGrids: new Map(),
    buildMs: Date.now() - t0, heightMs: Date.now() - tH,
  };
  W.regRows = new Map();
  W.at = (x, y) => pointAt(W, x, y);
  // fast world-only lookups for planters (the same answer in every bake window):
  //   W.regionAt(x, y) -> region index (RID; -1 wild country, RID.ash on Ashcrown)   W.landAt(x, y) -> bool (not sea)
  //   W.waterAt(x, y)  -> null | "sea" | "lake" | "river"   (rivers at the layout's width)
  //   W.stopNear(x, y, r) -> the stop within r (units), or null
  W.regionAt = (x, y) => regionWarped(W, x, y, 4);
  W.landAt = (x, y) => inSpans(unionSpans(W.landT, y), x);
  W.waterAt = (x, y) => {
    if (!W.landAt(x, y)) return "sea";
    if (lakeDist(lakes, x, y, 4) < 0) return "lake";
    const q = rivIx.near(x, y); return q && q.d < q.s.hw ? "river" : null;
  };
  W.stopNear = (x, y, r = 10) => { let b = null, bd = r; for (const s of stops) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; b = s; } } return b; };
  W.scatter = scatter;
  W.heightAt = (x, y) => bil(H, x, y);
  W.liftAt = (x, y) => LIFT * bil(H, x, y);
  // for the woods (and anything that plants): true where no tree stands, from world fields only, so every window
  // agrees: the volcano's cone, crater and lobes, a glacier, ground above the region's tree line (snow caps, the
  // high fells), steep rock. The sample grid's S.noTree says the same per pixel, plus water, beaches and faces.
  W.noTrees = (x, y) => {
    if (V && Math.hypot(x - V.x, y - V.y) < V.reach) return volcanoMat(V, x, y, volcanoH(V, x, y)).m !== VM.NONE;
    const g = glacIx.near(x, y); if (g && g.d < g.s.hw) return true;
    const ci = clamp(Math.floor(x - GX), 0, GW - 1), cj = clamp(Math.floor(y - GY), 0, GH - 1), kk = cj * GW + ci;
    const R = REGIONS[reg[kk]], h = bil(H, x, y) - (PT ? bil(PL, x, y) : 0);
    if (h > (R.treeline ?? 99) + (vn(x / 5, y / 5, 23) - 0.5) * 3) return true;
    return Math.hypot(NX[kk], NY[kk]) / Math.max(0.05, Math.sqrt(Math.max(0, 1 - NX[kk] ** 2 - NY[kk] ** 2))) > R.rockSlope;
  };
  W.treeLine = (r) => REGIONS[r].treeline ?? 99;
  // round 2, the Crownlands | Greenwood border (W.opt.blend):
  //   W.eldD(x, y)  signed distance (units) to the Eldscarp line, + on the Crownlands side (every option)
  //   W.belt(x, y)  0..1, by option: a  the autumn weight across the graded belt (0 summer meadow .. 1 autumn
  //                 pasture, ~120 units each side, wandered); b  the forest belt (1 inside the 40-70-unit wood along
  //                 the line, its edges broken); c  the downs (1 on the chalk downs, ~50-90 units wide)
  //                 Only the Greenwood and the Crownlands take it: 0 in the fen, the snow country and Ashcrown.
  W.eldD = (x, y) => bil(eldG, x, y);
  const valeOff = (x, y) => (valeG ? 1 - sstep(-60, -10, bil(valeG, x, y)) : 1);
  W.belt = (x, y) => valeOff(x, y) * belt0(x, y);
  const belt0 = (x, y) => {
    const ci = clamp(Math.floor(x - GX), 0, GW - 1), cj = clamp(Math.floor(y - GY), 0, GH - 1), r = reg[cj * GW + ci];
    if (r !== RID.greenwood && r !== RID.crown) return 0;
    const e = bil(eldG, x, y), off = 1 - clamp(bil(regW[RID.hollow], x, y) * 1.6 + bil(regW[RID.rime], x, y) * 1.6);
    if (blend === "a") return sstep(-120, 120, e + (fbm(x / 110, y / 110, 601, 3) - 0.5) * 100) * off + (r === RID.crown ? 1 - off : 0);
    if (blend === "b") { const hw = 20 + 15 * fbm(x / 60, y / 60, 603, 2), m = Math.abs(e - 4 + (fbm(x / 40, y / 40, 604, 2) - 0.5) * 18); return (1 - sstep(hw - 5, hw + 5, m)) * off; }
    const hw = 25 + 20 * fbm(x / 70, y / 70, 605, 2), m = Math.abs(e + 6 + (fbm(x / 45, y / 45, 606, 2) - 0.5) * 24);
    return (1 - sstep(hw - 6, hw + 6, m)) * off;
  };
  // the ground layer's snow rule without the sun's side (for planters): cold, height, north faces, valley thaw
  W.snowAt = (x, y) => {
    const ci = clamp(Math.floor(x - GX), 0, GW - 1), cj = clamp(Math.floor(y - GY), 0, GH - 1), kk = cj * GW + ci;
    if (!landM[kk]) return false;
    const cold = coldWander(bil(seaW[RID.rime], x, y), x, y), dw = dRiv[kk];
    const SL = lerp(17, 2, sstep(0.3, 0.8, cold)) + 8 * sstep(24, 4, dw) * Math.max(sstep(0.95, 0.55, cold), sstep(180, 430, y));
    return bil(H, x, y) - (PT ? bil(PL, x, y) : 0) + 3 * Math.max(0, -NY[kk]) > SL;
  };
  return W;
}
// the hard region at a point, looked up at a warped spot (up to ~RWARP units) so a border that the layout drew as a
// straight segment (the Ravengate's gap, the delta's head) wiggles like a natural line; still hard (no blend).
const RWARP = 9;
function regionWarped(W, x, y, px) {
  if (W.V && Math.abs(x - W.V.x) < W.V.reach && Math.abs(y - W.V.y) < W.V.reach && Math.hypot(x - W.V.x, y - W.V.y) < W.V.reach) return RID.ash;
  const wx = (fbm(x / 30, y / 30, 71, 3) - 0.5) * 4 * RWARP, wy = (fbm(x / 30, y / 30, 72, 3) - 0.5) * 4 * RWARP;
  const yy = Math.round((y + wy) * px * 2) / (px * 2), key = yy;
  let rc = W.regRows.get(key);
  if (!rc) { if (W.regRows.size > 30000) W.regRows.clear(); rc = crossings(W.regT, yy); W.regRows.set(key, rc); }
  for (let r = 0; r < NPOLY; r++) if (oddLeft(rc[r], x + wx)) return r;
  return -1;
}
const oddLeft = (c, x) => { let n = 0; for (let k = 0; k < c.length && c[k] < x; k++) n++; return (n & 1) === 1; };
function regionAtPoly(polys, x, y) {
  for (let r = 0; r < polys.length; r++) {
    const p = polys[r]; let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    if (c) return r;
  }
  return -1;
}
// distance to the nearest lake's edge (< 0 inside), with a wobbled shore; also returns the lake through LAKE_HIT
let LAKE_HIT = null;
function lakeDist(lakes, x, y, far = 60) {
  let best = far; LAKE_HIT = null;
  for (const m of lakes) {
    if (Math.abs(x - m.x) > m.rx + far || Math.abs(y - m.y) > m.ry + far) continue;
    const ux = (x - m.x) / m.rx, uy = (y - m.y) / m.ry, kr = Math.hypot(ux, uy) || 1e-6;
    // the shore in slow lobes (+-30% by bearing, continuous round the lake): bays and points, never a target ring
    const lobe = 1 + 0.3 * (2 * vn(ux / kr * 1.3 + m.x * 0.01, uy / kr * 1.3 + m.y * 0.01, 79) - 1);
    const k = kr / lobe;
    const d = (k - 1) * m.rmin + (vn(x / 3, y / 3, 77) - 0.5) * m.rmin * 0.16;
    if (d < best) { best = d; LAKE_HIT = m; }
  }
  return best;
}

// today's chapter order (concept/worldmap/levels.json) and the story's order of chapters
export const CHAPTERS = {
  greenwood: ["gw1", "gw2", "gullwick", "millrace", "foxmere", "gw3", "bramblewick", "gw4", "wolfrun", "thistlecrag", "kingstones", "ravenscar", "blackbriar", "cinderholt", "gw5"],
  iron: ["ir1", "muster", "ir2", "brinewick", "ironmouth", "gallowscross", "ir3", "kestrel", "ir4", "coldwater", "crowstair", "wardenmoor", "blackcliff", "undercliff", "ir5"],
  hollow: ["hl1", "saltgrave", "hl2", "bellmarsh", "stillmere", "lanternfen", "abbeymere", "hl3", "drownholm", "barrowdowns", "hl4", "reedmaze", "lichgate", "deadweir", "hl5"],
  rime: ["frostwake", "skerryway", "icefjord", "whalebone", "frostmere", "runestead", "wolfsound", "glacierfoot", "sealrocks", "saltreach", "bergwater", "drakesfell", "krakenfirth", "skaldhold", "jarlsfjord"],
};
export const STORY = ["greenwood", "rime", "hollow", "iron"];

// ---------- per-sun grids (light, slope, shadow), built once a sun ----------
function sunGrid(W, sunId) {
  let g = W.sunGrids.get(sunId); if (g) return g;
  const sun = sunOf(sunId), N = GW * GH, H = W.H;
  const light = new Float32Array(N), slope = new Float32Array(N);
  for (let k = 0; k < N; k++) {
    const nx = W.NX[k], ny = W.NY[k], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    light[k] = nx * sun.L[0] + ny * sun.L[1] + nz * sun.L[2];
    slope[k] = Math.sqrt(nx * nx + ny * ny) / Math.max(0.05, nz);
  }
  g = { sun, light, slope, shadow: shadowSweep(H, GW, GH, sun) };
  W.sunGrids.set(sunId, g); return g;
}

// ---------- biome weights at a point ----------
// hard region r, and (for the soft borders) the other region r2 with its weight w2 (0..1). Dithered picks read
// it as "r2 if w2 > threshold".
function biomeOf(W, x, y, rHard, h = 0) {
  let r = rHard; if (r < 0) { let b = -1; for (let q = 0; q < NR; q++) { const v = bil(W.regW[q], x, y); if (v > b) { b = v; r = q; } } }
  let r2 = r, w2 = 0;
  const SF = W.SOFT || SOFT;
  for (let s = 0; s < SF.length; s++) {
    const [A, B, S, hk, h0] = SF[s]; if (r !== A && r !== B) continue;
    const sd = bil(W.soft[s], x, y); if (!(Math.abs(sd) < S * 2.2 + (hk ? 70 : 0))) continue;   // NaN-safe: far or not this pair
    // the warp bends the blend into fingers; its slope stays under ~1 or the blend would snap into a hard edge
    const warp = (fbm(x / 90, y / 90, 61 + s, 3) - 0.5) * 2 * S * 2.2 + (vn(x / 16, y / 16, 63 + s) - 0.5) * S * 0.25;
    // the height's pull (snow on the tops, thaw in the valley floors), smoothed by the coarse grid's own height
    const pull = hk ? clamp(hk * (h - h0), -S * 1.7, S * 3) : 0;
    const wb = sstep(-S, S, sd + warp + pull), other = r === A ? B : A, wo = r === A ? wb : 1 - wb;
    if (wo > w2) { w2 = wo; r2 = other; }
  }
  // round 4 (plateau c): the Eldbourne's vale is green country, blending into the Greenwood with no line
  if (W.valeG && r !== RID.greenwood) {
    const vw = sstep(-16, 6, bil(W.valeG, x, y));
    if (vw >= 0.5) { r2 = r; w2 = 1 - vw; r = RID.greenwood; } else if (vw > w2) { r2 = RID.greenwood; w2 = vw; }
  }
  return { r, r2, w2 };
}
const pickRegion = (b, x, y, ax, ay) => {
  if (b.w2 <= 0) return b.r;
  // (phase 3, Fable) fewer, larger tongues across a soft border (was fbm / 7 at 1.5: blobs of 7-15 units flipped region)
  const th = clamp(0.5 + (fbm(x / 16, y / 16, 91, 2) - 0.5) * 0.9 + (vn(x / 1.7, y / 1.7, 92) - 0.5) * 0.5 + (bay(ax, ay) - 0.5) * 0.12);
  return b.w2 > th ? b.r2 : b.r;
};

// ---------- one point, every field (slow; for places, checks, tests) ----------
function pointAt(W, x, y) {
  const isLand = inSpans(unionSpans(W.landT, y), x);
  const rh = regionWarped(W, x, y, 4);
  const b = biomeOf(W, x, y, rh, isLand ? bil(W.H, x, y) : 0);

  let shore = bil(W.shore, x, y);
  if (Math.abs(shore) < 7) { const q = W.coastIx.near(x, y); if (q) shore = isLand ? q.d : -q.d; }
  const water = { kind: isLand ? null : "sea", depth: isLand ? 0 : clamp(-shore / 16) };
  if (isLand) {
    const dl = lakeDist(W.lakes, x, y, 4);
    if (dl < 0) Object.assign(water, { kind: "lake", depth: clamp(-dl / LAKE_HIT.rmin), name: LAKE_HIT.name });
    else { const q = W.rivIx.near(x, y); if (q && q.d < q.s.hw) Object.assign(water, { kind: "river", depth: 1 - q.d / q.s.hw, width: q.s.hw * 2, flow: [q.s.fx, q.s.fy], name: q.s.name }); }
  }
  const rq = W.roadIx.near(x, y);
  const weights = [0, 0, 0, 0]; weights[b.r] += 1 - b.w2; weights[b.r2] += b.w2;
  return {
    land: isLand, shore, height: bil(W.H, x, y), water, road: rq ? rq.d : Infinity, wet: bil(W.wet, x, y),
    biome: Object.fromEntries(Object.keys(RID).map((k) => [k, weights[RID[k]]])), region: Object.keys(RID)[b.r],
  };
}

// ---------- the global scatter ----------
// Every world cell of `cell` units holds n candidates at hashed spots: the same list whatever window asks.
// Returns [{ x, y, r (0..1), i, j, k }] for cells overlapping [x0, y0, x1, y1]. A kit file filters (land, not on
// road, wet...) with W.at or the sample grid; it never draws randomly.
export function scatter(cell, seed, x0, y0, x1, y1, n = 1) {
  const out = [];
  for (let j = Math.floor(y0 / cell); j <= Math.floor(y1 / cell); j++) for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++)
    for (let k = 0; k < n; k++) {
      const s = seed * 131 + k * 7;
      out.push({ x: (i + h2(i, j, s)) * cell, y: (j + h2(i, j, s + 1)) * cell, r: h2(i, j, s + 2), i, j, k });
    }
  return out;
}

// ============================================================ the bake pass
// LAYERS: each fn(S, W) writes colour into S.rgb (and may read / change any field). Order matters. Stage-2 kit
// files replace or add layers: register("water", fn) replaces the default; register("woods", fn, "roads") adds
// a layer before "roads". Defaults: ground (land tones), water (sea, lakes, rivers: banded with the edge line),
// banks (the one-pixel tinted line on land along every water's edge), roads (plain lines with the edge lines).
const LAYERS = [];
export function register(name, fn, before = null) {
  const at = LAYERS.findIndex((l) => l.name === name);
  if (at >= 0) { LAYERS[at].fn = fn; return; }
  const b = before ? LAYERS.findIndex((l) => l.name === before) : -1;
  if (b >= 0) LAYERS.splice(b, 0, { name, fn }); else LAYERS.push({ name, fn });
}
export const layers = () => LAYERS.map((l) => l.name);

export let NORTH_ON = true;
export const setNorth = (on) => { NORTH_ON = !!on; };
export function paintWindow(W, win, px = 4, sunId = "noon") {
  const t0 = (typeof performance !== "undefined" ? performance : Date).now();
  const [x0, y0, x1, y1] = win;
  const ow = Math.round((x1 - x0) * px), oh = Math.round((y1 - y0) * px);
  const south = Math.ceil(W.maxH * LIFT * px) + 2;
  // NORTH: rows kept north of the window (fix round 1, for the woods: a crown standing just north of the window can
  // reach into it). Grid row j <-> art row j - 1 - NORTH; S.AY is the GRID's origin, so AY + j - 1 is still the art
  // row in every layer.
  // OFF until woods.js places its crowns through S.ys / S.north (its J0 / J1 assume grid row j <-> art row j - 1, so
  // with north rows every crown landed NORTH rows off its tree and none were drawn): set NORTH_ON then
  const NORTH = NORTH_ON ? Math.ceil(8 * px) + 4 : 0;
  const gw = ow + 2, gh = oh + 1 + south + NORTH;         // grid col i <-> art col i-1
  const AX = Math.round(x0 * px), AY = Math.round(y0 * px) - NORTH;
  const G = sunGrid(W, sunId), sun = G.sun, n = gw * gh;
  const S = {
    win, px, gw, gh, ow, oh, AX, AY, sun, x0, y0, n, north: NORTH,
    xs: (i) => x0 + (i - 1 + 0.5) / px, ys: (j) => y0 + (j - 1 - NORTH + 0.5) / px,
    // cold: the Rimewater's blurred weight (~70 units, no polygon edge); dw: distance to inland water; pl: the
    // Eldscarp's plateau lift (so the Crownlands' zones read height above their own plain)
    cold: new Float32Array(n), dw: new Float32Array(n), pl: new Float32Array(n),
    land: new Uint8Array(n), kind: new Uint8Array(n), region: new Uint8Array(n), r2: new Uint8Array(n), w2: new Float32Array(n),
    h: new Float32Array(n), shore: new Float32Array(n), depth: new Float32Array(n), wid: new Float32Array(n),
    flowX: new Float32Array(n), flowY: new Float32Array(n), road: new Float32Array(n).fill(Infinity), roadNW: new Int8Array(n),
    // the ways beyond the march (W.ways, see addWay): distance to the nearest way's CENTRE LINE, which way (index into
    // W.ways, -1 none), and the side of it (+1 north-west / -1), like road / roadNW
    way: new Float32Array(n).fill(Infinity), wayI: new Int32Array(n).fill(-1), wayNW: new Int8Array(n),
    nx: new Float32Array(n), ny: new Float32Array(n), wet: new Float32Array(n), light: new Float32Array(n), slope: new Float32Array(n), shade: new Uint8Array(n),
    // job B's masks (filled by the ground layer, read by later layers: the woods, places):
    //   ck       the coast's kind (COAST_NAME[ck]) on land and sea within ~44 of the shore, else 0
    //   glac     > 0 on a glacier (1 + units along it)          lshore  1 on a lake's shore ring
    //   snow     1 where snow lies (a cap, a snowfield; the Rimewater's lowland snow too)
    //   noTree   1 where no tree may stand: snow caps above the tree line, rock, scree, glaciers, the volcano's cone,
    //            lobes and crater, beaches and cliff faces, the water (a wood layer also keeps off roads itself)
    //   vmat     the volcano's ground (VM.*), 0 off Ashcrown
    mouthF: new Float32Array(n), mouthK: new Uint8Array(n),   // round 2: how far into a river's funnel (0..1), and what receives it (1 sea, 2 lake, 3 river, 4 a lake pixel by a mouth)
    ck: new Uint8Array(n), glac: new Float32Array(n), lshore: new Uint8Array(n), snow: new Uint8Array(n), noTree: new Uint8Array(n), vmat: new Uint8Array(n),
    rgb: new Uint8ClampedArray(n * 3),
  };
  const eps = Math.max(0.3, 1.05 / px);                   // the edge line: about one art px, never under 0.3 unit
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j), sp = unionSpans(W.landT, y);
    for (let i = 0; i < gw; i++) {
      const x = S.xs(i), k = j * gw + i, ax = AX + i - 1, ay = AY + j - 1;
      const isLand = inSpans(sp, x);
      const rh = regionWarped(W, x, y, px), hh = isLand ? bil(W.H, x, y) : 0;
      const b = biomeOf(W, x, y, rh, hh);
      // region: the dithered pick; r2 / w2: the OTHER region and its weight (0 where the ground is pure)
      let pk = pickRegion(b, x, y, ax, ay);
      // (phase 3, Fable) the snow country follows the COLD, not the region polygon: near the Rimewater's border a
      // green or crown pixel whose wandered cold is past 0.5 is the Rimewater's, so its edge is never the polygon's line
      if ((pk === RID.crown || pk === RID.greenwood) && bil(W.regW[RID.rime], x, y) > 0.03 && coldWander(bil(W.seaW[RID.rime], x, y), x, y) >= 0.5) pk = RID.rime;
      S.region[k] = pk;
      if (b.w2 > 0 && b.r2 !== b.r) { S.r2[k] = pk === b.r ? b.r2 : b.r; S.w2[k] = pk === b.r ? b.w2 : 1 - b.w2; }
      else { S.r2[k] = pk; S.w2[k] = 0; }
      let sh = bil(W.shore, x, y);
      if (Math.abs(sh) < 7) { const q = W.coastIx.near(x, y); if (q) sh = q.d; else sh = Math.abs(sh); sh = isLand ? sh : -sh; }
      S.shore[k] = sh; S.land[k] = isLand ? 1 : 0;
      S.cold[k] = bil(W.seaW[RID.rime], x, y); S.dw[k] = bil(W.dRiv, x, y); S.pl[k] = bil(W.PL, x, y);
      S.h[k] = hh;
      { const ci = clamp(Math.floor(x - GX), 0, GW - 1), cj = clamp(Math.floor(y - GY), 0, GH - 1); S.ck[k] = W.ck[cj * GW + ci]; }
      S.light[k] = bil(G.light, x, y); S.slope[k] = bil(G.slope, x, y); S.nx[k] = bil(W.NX, x, y); S.ny[k] = bil(W.NY, x, y);
      S.shade[k] = isLand && bil(G.shadow, x, y) > 0.35 ? 1 : 0;
      S.wet[k] = bil(W.wet, x, y);
      if (!isLand) { S.kind[k] = WK.SEA; S.depth[k] = -sh; S.noTree[k] = 1; continue; }
      const dl = lakeDist(W.lakes, x, y, 3);
      if (dl < 0) {
        S.kind[k] = WK.LAKE; S.depth[k] = -dl; S.wid[k] = LAKE_HIT.rmin; S.noTree[k] = 1;
        // a river entering or leaving: no pale edge drawn across its mouth
        const q = W.rivIx.near(x, y, 10); if (q && q.d < q.s.hw * 2.4 + 1.5) { S.mouthF[k] = 1; S.mouthK[k] = 4; }
      }
      else {
        if (px >= 2 && dl < 1.1 + vn(x / 3, y / 3, 35) * 0.9) S.lshore[k] = 1;
        // at small scales a river draws a little wider so it reads (its course and the layout's width are the truth)
        // the river whose water is DEEPEST here (not merely the nearest centre line: at a confluence the tributary's end
        // cap must not draw its edge inside the main river), each opening into a FUNNEL over its last ~12 units where
        // it meets the sea, a lake or another river, and over its first ~10 where it leaves a lake
        let best = -1e9, bs = null, bmf = 0, bhv = 0;
        W.rivIx.each(x, y, (s, d, t) => {
          let hw = s.hw, mf = 0;
          const a = s.along + t * Math.hypot(s.bx - s.ax, s.by - s.ay);
          if (s.mouth) { mf = sstep(12, 0, s.tot - a); hw *= 1 + (s.mouth === 3 ? 0.35 : 1.3) * mf; if (s.mouth === 3) mf = 0; }
          if (s.src) { const sf = sstep(10, 0, a); hw *= 1 + 1.1 * sf; if (sf > mf) mf = sf; }
          const hv = hw * (px < 3 ? 1.25 : 1) + (px < 2 ? 0.25 : 0);
          if (hv - d > best) { best = hv - d; bs = s; bmf = mf; bhv = hv; }
        });
        if (bs && best > -(vn(x / 2, y / 2, 33) - 0.5) * 0.3) {
          S.kind[k] = WK.RIVER; S.depth[k] = best; S.wid[k] = bhv; S.flowX[k] = bs.fx; S.flowY[k] = bs.fy; S.noTree[k] = 1;
          if (bmf > 0) { S.mouthF[k] = bmf; S.mouthK[k] = bs.src && bs.along < 12 ? 2 : bs.mouth; }
        } else {
          const g = W.glacIx.near(x, y);
          if (g && g.d < g.s.hw * (0.82 + 0.36 * vn(x / 4, y / 4, 37))) S.glac[k] = 1 + g.s.along + g.t * Math.hypot(g.s.bx - g.s.ax, g.s.by - g.s.ay);
        }
      }

      if (W.wayIx) {
        const wq = W.wayIx.near(x, y);
        if (wq) { S.way[k] = wq.d; S.wayI[k] = wq.s.wi; const s = wq.s; S.wayNW[k] = (x - s.ax - wq.t * (s.bx - s.ax)) + (y - s.ay - wq.t * (s.by - s.ay)) < 0 ? 1 : -1; }
      }
      const rq = W.roadIx.near(x, y);
      if (rq) {
        S.road[k] = rq.d;
        const s = rq.s, px_ = s.ax + rq.t * (s.bx - s.ax), py_ = s.ay + rq.t * (s.by - s.ay);
        S.roadNW[k] = (x - px_) + (y - py_) < 0 ? 1 : -1;
      }
    }
  }
  for (const l of LAYERS) l.fn(S, W);
  const data = project(S);
  S.items = SPRITERS.length ? spriteStage(S, W, data) : [];
  const t1 = (typeof performance !== "undefined" ? performance : Date).now();
  return { w: ow, h: oh, data, ms: t1 - t0, S };
}

// ============================================================ ways, claims, sprites (the paint run, 2026-12-13)
// THE WAYS: every road, lane, track, causeway, quay and bridge deck that is NOT the march (the march stays W.roadIx /
// S.road). A build hook (mapgen/install.js) adds them with addWay BEFORE finishWays; every bake window then reads the
// same index, so a lane is drawn the same in every tile. kind: "road" | "lane" | "track" | "causeway" | "quay" |
// "street" | "ford" | "bridge"; hw: half-width (units); owner: who added it (a region, a place, "settle"...).
export function addWay(W, way) {
  if (W.wayIx) throw new Error("addWay after finishWays");
  if (!way || !way.pts || way.pts.length < 2) return -1;
  (W.ways ||= []).push({ hw: 0.9, kind: "lane", owner: "?", ...way }); return W.ways.length - 1;
}
export function finishWays(W) {
  const segs = [];
  (W.ways || (W.ways = [])).forEach((w, wi) => segs.push(...segsOf(w.pts, () => ({ wi, kind: w.kind, hw: w.hw }))));
  W.wayIx = new SegIndex(segs, 9, 8);
  return W.wayIx;
}
// distance to the nearest way or the march (units, centre line minus half-width: < 0 = ON it), for planters
export function onWay(W, x, y, pad = 0) {
  const q = W.roadIx.near(x, y, 6 + pad); if (q && q.d < 1.5 + pad) return true;
  if (!W.wayIx) return false;
  let hit = false; W.wayIx.each(x, y, (s, d) => { if (d < s.hw + pad) hit = true; });
  return hit;
}
// CLAIMS: a place says "this ground is mine" (a rect or a polygon in units) so the generic planters (settle, woods)
// keep off it. claim(W, { rect: [x0, y0, x1, y1] } | { pts }, owner)  claimedBy(W, x, y) -> owner | null
export function claim(W, area, owner) { (W.claims ||= []).push({ ...area, owner }); }
export function claimedBy(W, x, y) {
  for (const c of W.claims || []) {
    if (c.rect) { if (x >= c.rect[0] && x <= c.rect[2] && y >= c.rect[1] && y <= c.rect[3]) return c.owner; }
    else if (c.pts) { let inside = false; const P = c.pts; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) inside = !inside; if (inside) return c.owner; }
    else if (c.r && Math.hypot(x - c.x, y - c.y) < c.r) return c.owner;
  }
  return null;
}

// SPRITES: what stands up (houses, walls, towers, boats, fences, quays' cranes...) is drawn AFTER the projection,
// in screen space, as the approved patches draw it: a sprite { w, h, ox, oy, c: [rgb | null], lk: [0..1 lit] }
// (mapgen/kit/stamp.js makes them) stamped with its foot at the projected world point, the house ink on its
// away-from-the-sun edges, graded by the hour, a cast shadow sheared away from the sun. Sorted by foot (north first),
// so nearer things stand in front. registerSprites(name, fn): fn(Q, W) is called once a bake window with the WORLD
// rect Q.x0..y1 that can reach the window (margins included) and Q.emit(item); it must emit the same items for the
// same world rect in every window (place by world cell, never by window). item: { x, y (the foot, units), s (sprite),
// dz (units of extra height, e.g. on a quay), shadow (0..1, default 1), ink (0..1, default 1), foot (footprint radius,
// units: the no-building-on-a-road check reads it), id (for the checks) }.
const SPRITERS = [];
export function registerSprites(name, fn) {
  const at = SPRITERS.findIndex((l) => l.name === name);
  if (at >= 0) SPRITERS[at].fn = fn; else SPRITERS.push({ name, fn });
}
export const spriters = () => SPRITERS.map((l) => l.name);
const SPR_MX = 36, SPR_N = 8, SPR_S = 34, SH_K = 0.55;   // world margins (units) round the window; shadow length per px of height
function spriteStage(S, W, out) {
  const { px, ow, oh, sun } = S, items = [];
  const y0w = S.y0, oy0 = Math.round(y0w * px), ox0 = Math.round(S.x0 * px);
  const Q = { x0: S.x0 - SPR_MX, y0: S.y0 - SPR_N, x1: S.x0 + ow / px + SPR_MX, y1: S.y0 + oh / px + SPR_S + W.maxH * LIFT, px, sun,
    emit: (it) => { if (it && it.s) items.push(it); } };
  for (const l of SPRITERS) { try { l.fn(Q, W); } catch (e) { console.log("sprites " + l.name + ": " + (e && e.message)); } }
  // screen foot: column and row in the output, from WORLD values only (so two windows agree to the pixel)
  for (const it of items) {
    const h = (W.heightAt(it.x, it.y) + (it.dz || 0));
    it.fx = Math.floor(it.x * px) - ox0; it.fy = Math.floor((it.y - h * LIFT) * px) - oy0;
  }
  items.sort((a, b) => a.fy - b.fy || a.fx - b.fx || (a.y - b.y) || (a.x - b.x));
  const side = sun.L[0] <= 0 ? 1 : -1, ink = REGIONS[RID.crown].ink;
  // cast shadows first (they lie on the ground, under every sprite): each opaque pixel hp px above the foot lands
  // hp * SH_K away from the sun; drawn as the game's shade on whatever ground is there, once a pixel
  const sx = -sun.dir[0] * SH_K / Math.max(0.35, sun.slope), sy = -sun.dir[1] * SH_K / Math.max(0.35, sun.slope) * 0.5;
  const shm = new Uint8Array(ow * oh), shc = sun.shade || [42, 28, 44, 0.3], sha = Math.min(0.55, (shc[3] || 0.3) + 0.12);
  for (const it of items) {
    const s = it.s, k = it.shadow ?? 1; if (!k) continue;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      if (!s.c[j * s.w + i]) continue;
      const hp = s.oy - j; if (hp < 0) continue;
      const X = it.fx - s.ox + i + Math.round(sx * hp), Y = it.fy + Math.round(sy * hp);
      if (X >= 0 && Y >= 0 && X < ow && Y < oh) shm[Y * ow + X] = 1;
    }
  }
  for (let o = 0; o < ow * oh; o++) if (shm[o]) { const q = o * 4; out[q] += (shc[0] - out[q]) * sha; out[q + 1] += (shc[1] - out[q + 1]) * sha; out[q + 2] += (shc[2] - out[q + 2]) * sha; }
  for (const it of items) {
    // (full paint, the ink rule) a sprite's line takes its REGION's ink (the snow country its own cold ink)
    const s = it.s, x0 = it.fx - s.ox, y0 = it.fy - s.oy, ik = it.ink ?? 1, rg = W.regionAt(it.x, it.y), rink = (rg >= 0 && REGIONS[rg] && REGIONS[rg].ink) || ink;
    if (x0 >= ow || y0 >= oh || x0 + s.w <= 0 || y0 + s.h <= 0) continue;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      let c = s.c[j * s.w + i]; if (!c) continue;
      const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= ow || Y >= oh) continue;
      if (ik && !s.noInk) {
        const e = (a, b) => a < 0 || b < 0 || a >= s.w || b >= s.h || !s.c[b * s.w + a];
        if (e(i, j + 1) || e(i + side, j)) c = tint(c, 0.62 * ik, s.ink || rink); else if (e(i, j - 1) || e(i - side, j)) c = tint(c, 0.28 * ik, s.ink || rink);
      }
      if (!s.raw) c = grade(c, s.lk[j * s.w + i], sun);
      const q = (Y * ow + X) * 4; out[q] = c[0]; out[q + 1] = c[1]; out[q + 2] = c[2]; out[q + 3] = 255;
    }
  }
  return items;
}

// ---------- the default layers ----------
const put = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const get = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];

// the ice of a glacier, lit, its crevasses across the flow at the scales that can show them; snow everywhere takes
// the Rimewater's snow and its blue-violet lee (one white for the whole map)
const ICE = RIME.ice, SNOW_B = RIME.ground.base, SNOW_LEE = RIME.ground.alt;
// option c's downs: sheep-cropped chalk turf and heath, and the bare chalk of the scarp face
const DOWNS = R("#565a3e", "#6e704e", "#8a8a62", "#a29e76", "#b6b088"), HEATH = R("#4a4436", "#5e5440", "#74684c", "#8a7c58", "#9c8e64"), CHALK = R("#7a766a", "#949082", "#aeaa98", "#c2bdaa");
// a parish's bearing for its fields: along the road or the stream through it, else a few degrees off true (cached)
function parishAngle(W, pi, pj, cx, cy) {
  const key = pi * 4099 + pj; let a = W.parishAng.get(key);
  if (a !== undefined) return a;
  let best = null, bd = 60;
  for (const ix of [W.roadIx, W.rivIx]) {
    for (let dy = -48; dy <= 48; dy += 16) for (let dx = -48; dx <= 48; dx += 16) {
      const q = ix.near(cx + dx, cy + dy, 12); if (q && Math.hypot(dx, dy) + q.d < bd) { bd = Math.hypot(dx, dy) + q.d; best = q.s; }
    }
    if (best) break;
  }
  a = best ? Math.atan2(best.by - best.ay, best.bx - best.ax) : 0;
  // a bearing near vertical turns the lattice a quarter; then a few degrees of jitter so no two parishes agree
  a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); if (a > Math.PI / 4) a -= Math.PI / 2;
  a += (h2(pi, pj, 549) - 0.5) * 0.12 + (best ? 0 : (h2(pi, pj, 543) - 0.5) * 0.3);
  W.parishAng.set(key, a); return a;
}
// is the block farmed? read at its CENTRE (wholly in or out): the Crownlands' plain near a road, the water or a town
function farmed(W, f) {
  let m = W.fieldMask.get(f.key); if (m !== undefined) return m;
  const x = f.cx, y = f.cy, ci = clamp(Math.floor(x - GX), 0, GW - 1), cj = clamp(Math.floor(y - GY), 0, GH - 1), kk = cj * GW + ci;
  m = false;
  if (W.landM[kk] && W.reg[kk] === RID.crown && !(W.valeG && bil(W.valeG, x, y) > -8) && bil(W.shore, x, y) > 3 && bil(W.H, x, y) - bil(W.PL, x, y) < 8
    && Math.hypot(W.NX[kk], W.NY[kk]) < 0.19 && bil(W.wet, x, y) < 0.5) {
    const near = W.roadIx.near(x, y, 45) || W.dRiv[kk] < 35 || W.towns.some((t) => Math.hypot(t.x - x, t.y - y) < 50);
    m = !!near && h2(f.pi * 977, f.key & 1023, 551) < 0.9;
    // the border options: (a) the strip fields thin out westward across the belt; (b) none under the forest belt;
    // (c) none on the downs
    if (m) { const bt = W.belt(x, y), bl = W.opt.blend; if (bl === "a" ? h2(f.key & 4095, 7, 553) > sstep(0.35, 0.85, bt) : bt > 0.2) m = false; }
  }
  W.fieldMask.set(f.key, m); return m;
}
// the fen's pools: a scatter (cell 14, r 1-3) where the fen is wet; { d, r } or null
function poolAt(W, x, y) {
  const C = 14, ci = Math.floor(x / C), cj = Math.floor(y / C);
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) {
    if (h2(i, j, 561) > 0.55) continue;
    const px = (i + 0.15 + 0.7 * h2(i, j, 562)) * C, py = (j + 0.15 + 0.7 * h2(i, j, 563)) * C, r = 1 + 2 * h2(i, j, 564);
    const d = Math.hypot((x - px), (y - py) * 1.3); if (d >= r) continue;
    const k = clamp(Math.floor(py - GY), 0, GH - 1) * GW + clamp(Math.floor(px - GX), 0, GW - 1);
    if (W.reg[k] === RID.hollow && W.landM[k] && bil(W.wet, px, py) > 0.6 && bil(W.shore, px, py) > 4 && W.dRiv[k] > 2.5) return { d, r };
  }
  return null;
}
// the warm region a Rimewater pixel reads as where it is not cold (the strongest neighbour by the blurred weights)
function warmRegion(W, x, y) {
  let b = -1, r = RID.greenwood;
  for (const q of [RID.crown, RID.hollow, RID.greenwood]) { const v = bil(W.regW[q], x, y); if (v > b) { b = v; r = q; } }
  return r;
}
// round 5: a step face painted as rock by the riser's own field. d: signed distance to the riser (+ uphill), hw its
// half-width. Across it: a scree fan at the foot (longer under a gully), crag courses with ledges, under-ledge shade
// and vertical cracks on the face, an ink edge and a tufted turf lip on top; along it (a, measured along the face from
// the field's own gradient): blocks, gullies in the notches, the odd fallen block. Lit / shaded by the face's facing.
// Flat stepped tones only; every choice keyed on world position, so tiles join.
const CR = () => REGIONS[RID.crown];
function stepRock(W, x, y, ax, ay, sun, d, hw, px, g, tBase) {
  const fanMax = 7;
  if (d > hw + 2.2 || d < -hw - fanMax) return null;
  let gx = bil(W.RV, x + 0.8, y) - bil(W.RV, x - 0.8, y), gy = bil(W.RV, x, y + 0.8) - bil(W.RV, x, y - 0.8);
  const gl = Math.hypot(gx, gy); if (!(gl > 0.3 && gl < 4)) return null;
  gx /= gl; gy /= gl;
  const a = -x * gy + y * gx;                                    // along the face
  const lit = -(gx * sun.dir[0] + gy * sun.dir[1]);              // the face's outward side toward the sun
  const C = CR();
  const gully = ridged(a / 13, 0.5, 771, 2) > 0.8;
  if (d >= hw) {                                                  // the top: an ink edge, then a turf lip with tufts
    if (gully) return null;
    if (d < hw + 0.55) return { ink: true };
    if (h2(ax, ay, 773) < 0.22) return { c: grade(pick(g.alt, tBase - 0.18, ax, ay), tBase - 0.18, sun) };
    return null;
  }
  if (d < -hw) {                                                  // the foot: a scree fan, the odd fallen block
    const fl = gully ? fanMax : 2.2 + 2.4 * vn(a / 6, 0.5, 775), o = -hw - d;
    const bk = Math.floor(a / 3.5), bj = Math.floor(o / 2.2);
    if (o < 4.5 && h2(bk, bj, 777) < 0.07) {
      const fx = (a / 3.5) - bk, fy = o / 2.2 - bj;
      if (fx > 0.25 && fx < 0.8 && fy > 0.2 && fy < 0.8) {
        const tt = fy < 0.45 ? 0.72 : fx > 0.6 ? 0.25 : 0.48;
        return { c: grade(pick(C.rock, tt, ax, ay), tt, sun) };
      }
    }
    if (o > fl) return null;
    // stones half a unit across (2 px at 4 px a unit), lit on their upper-left pixel
    const dens = 0.5 * (1 - o / fl), si = Math.floor(x * 2), sj = Math.floor(y * 2);
    if (h2(si, sj, 779) < dens) {
      const top = (y * 2 - sj) < 0.5 && (x * 2 - si) < 0.6, tt = top ? 0.75 : h2(si, sj, 781) < 0.5 ? 0.5 : 0.25;
      return { c: grade(pick(C.scree, tt, ax, ay), tt, sun) };
    }
    return null;
  }
  // the face
  const u = (d + hw) / (2 * hw);                                  // 0 at the foot .. 1 at the top
  // tones on the ramp's own steps (no dither speckle): 1 shade, 2 mid, 3 lit; 0 the cracks and gullies
  let st = lit > 0.3 ? 3 : lit > -0.3 ? 2 : 1;
  if (gully) st = 0;
  else {
    // crag courses: their lines wander along the face and break at uneven blocks, never a brick bond
    const nC = hw > 2 ? 3 : 2, ap = a + (vn(a / 9, u * 3, 787) - 0.5) * 5, blk = Math.floor((ap + u * hw * 2.5) / 7 + vn(ap / 11, 0.5, 789) * 0.8);
    const fu = u * nC + h2(blk, 3, 783) * 0.7 + (vn(a / 3, 1.5, 791) - 0.5) * 0.35, cf = fu - Math.floor(fu);
    if (cf > 0.78) st = Math.min(4, st + 1);                     // a ledge: the course's lit top
    else if (cf < 0.18) st = Math.max(0, st - 1);                // shade under the ledge above
    const cr = a / 3.1 + 1.2 * vn(a / 2, u * 2.5, 785);
    if (cr - Math.floor(cr) < (px >= 4 ? 0.07 : 0.12) && cf > 0.2) st = 0;   // a vertical crack, stopping at ledges
  }
  const tt = st / 4;
  return { c: grade(pick(C.rock, tt, ax, ay), tt, sun) };
}
function groundLayer(S, W) {
  const { gw, gh, sun, px } = S, Lz = sun.L[2], V = W.V;
  if (!W.fieldMask) { W.fieldMask = new Map(); W.parishAng = new Map(); W.towns = (W.L.places || []).filter((p) => p.kind !== "pass" && p.kind !== "ruin"); }
  const angOf = (pi, pj, cx, cy) => parishAngle(W, pi, pj, cx, cy);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (!S.land[k]) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    let ri = S.region[k];
    const h = W.opt.plateau ? S.h[k] - S.pl[k] : S.h[k], sl = S.slope[k], dw = S.dw[k], hp = W.opt.plateau ? h : h - S.pl[k];
    // the cold, wandered by a slow noise so its 0.5 line (snow country / green country) never runs along one range
    const cold = coldWander(S.cold[k], x, y);
    if (ri === RID.rime && cold < 0.5) ri = warmRegion(W, x, y);
    const R = REGIONS[ri], g = R.ground;
    const nx = S.nx[k], ny = S.ny[k], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const sunward = S.light[k] - Lz, north = Math.max(0, -ny);
    const tLow = 0.52 + sunward * 2.2 + (fbm(x / 26, y / 26, 21, 3) - 0.5) * (cold > 0.5 ? 0.15 : 0.5) + (h > 4 ? Math.min(0.12, (h - 4) * 0.02) : 0);
    const tRock = 0.5 + nx * Math.sign(sun.L[0] || -1) * 0.9 + (nz - 0.72) * 0.6 - Math.max(0, ny) * 0.08;
    let t = lerp(tLow, tRock, sstep(0.25, 0.8, sl));
    if (S.shade[k]) t -= S.light[k] > 0.1 ? 0.32 : 0.08;
    // round 3: the plateau's edge read from the camera: a north-facing face hides behind its own lifted top, so the
    // ground just past it lies in the wall's shade (a dark foot) and the top's rim catches the light
    if (W.opt.plateau) {
      const p0 = S.pl[k], up = Math.max(bil(W.PL, x, y + 5), bil(W.PL, x, y + 8.5), bil(W.PL, x, y + 12), bil(W.PL, x, y + 15));
      const upE = Math.max(bil(W.PL, x + 3, y + 1), bil(W.PL, x + 6, y + 2), bil(W.PL, x + 9, y + 3));
      if (up > p0 + 4) t -= 0.42 * sstep(4, 9, up - p0);
      else if (W.opt.plateau === "c" && upE > p0 + 3) t -= 0.42 * sstep(3, 6, upE - p0);
      else if (p0 > 4 && bil(W.PL, x, y - 2.5) < p0 - 4) t += 0.24;
    }
    const n1 = vn(x / 5, y / 5, 23) - 0.5, n2 = fbm(x / 34, y / 34, 31, 3), nw = (fbm(x / 12, y / 12, 37, 3) - 0.5) * 0.5;
    const C = COAST_BY_K[S.ck[k]], sh = S.shore[k] + n1 * 1.4;
    let ramp, noTree = 0, snowy = 0, raw = false, col = null;
    const rockSlope = cold > 0.5 ? RIME.rockSlope : R.rockSlope;
    const pc = W.opt.plateau === "c", inNE = pc && x > 820 && x < 1060 && y > 440 && y < 780;
    const nev = inNE ? bil(W.NEV, x, y) : 99, neb = inNE ? bil(W.NEB, x, y) : 0;
    const crn = pc ? W.cornerAt(x, y) : 0;
    // round 5: crags in the corner (mark 1) and along the Ravenbeak's spine
    let spineD = 99;
    if (pc && x < 760 && y < 300) { const [sd, over] = sideOfLine(CAPE, x, y); if (over < 6) spineD = Math.abs(sd); }
    const rock = sl > rockSlope * (1 - 0.45 * crn) + n1 * 0.35 || h > R.rockline + n1 * 3 || (cold > 0.5 && h > 13 && ridged(x / 6, y / 6, 571, 2) > 0.72)
      || spineD < 2.5 + 3 * ridged(x / 7, y / 7, 795, 2) * sstep(0.08, 0.25, sl);
    const face = C && C.face > 0 && sh < C.face && h > 0.4;
    // SNOW from terrain fields, the same rule in every region: a snowline falling with the cold, raised up the
    // valley floors; north faces hold it, sunward faces shed it
    // (the cold field saturates at 1 across the Rimewater's heart, so the valley thaw is also read by latitude: the
    // southern valleys, the Aldwater's and the Drake's, run bare up to ~y 450 and fade out toward the north coast)
    const SL = lerp(17, 2, sstep(0.3, 0.8, cold)) + 8 * sstep(24, 4, dw) * Math.max(sstep(0.95, 0.55, cold), sstep(180, 430, y));
    let isSnow = h + 3 * north - 8 * sunward + n1 * 2 > SL + (crn ? 26 * crn * sstep(100, 10, S.shore[k]) : 0);
    if (!isSnow && W.opt.plateau === "c" && x < 760 && y < 300) {
      const [sd, over] = sideOfLine(CAPE, x, y);
      if (sd + (fbm(x / 10, y / 10, 761, 2) - 0.5) * 8 < -1.5 && over < 25) isSnow = true;
    }
    if (ri === RID.ash && V) {
      const vm = volcanoMat(V, x, y, h); S.vmat[k] = vm.m;
      if (vm.m === VM.GLOW) { ramp = R.lava; t = 0.3 + vm.v * 0.75 + (bay(ax, ay) - 0.5) * 0.25; raw = true; }
      else if (vm.m === VM.CRATER) { ramp = R.basalt; t = 0.25 + (vm.v - 0.72) * 0.6 + sunward * 0.6; if (vm.v < 0.86 && bay(ax, ay) < 0.35) { ramp = R.lava; t = 0.25; raw = true; } }
      else if (vm.m === VM.FLOW) {
        const fc = (nx * sun.dir[0] + ny * sun.dir[1]) / Math.max(0.08, Math.hypot(nx, ny));
        if (vm.dead) {                                                  // an old flow: the cone's tone a step down, scrub creeping on
          ramp = vn(x / 4, y / 4, 517) > 0.62 ? g.base : R.cone; t = 0.32 + fc * 0.12;
        } else if (vm.levee) { ramp = R.basalt; t = 0.7 + clamp(fc, -1, 1) * 0.1; }   // levees: steps 3-4 by the rock rule
        else { ramp = R.basalt; t = 0.3 + (vn(x / 2.2, y / 2.2, 513) - 0.5) * 0.2; }    // the channel: steps 1-2
      } else if (vm.m === VM.RIM || vm.m === VM.CONE || rock) {
        const fc = (nx * sun.dir[0] + ny * sun.dir[1]) / Math.max(0.08, Math.hypot(nx, ny));
        ramp = R.cone; t = 0.5 + fc * 0.42 * sstep(0.02, 0.18, Math.hypot(nx, ny)) + (nz < 0.8 ? 0.05 : 0) - (S.shade[k] ? 0.2 : 0) + (ridged(x / 3, y / 3, 515, 2) - 0.6) * 0.22;
      } else if (face) { ramp = R.rock; t += 0.15; }
      else if (C && C.sand > 0 && sh < C.sand * 1.4 && h < 3) ramp = g.shore;
      else {
        const side = -(x - V.x) / V.r * 0.9 + (y - V.y) / V.r * 0.35 + (fbm(x / 18, y / 18, 511, 3) - 0.5) * 1.3;
        ramp = side > -0.3 && h < V.peak * 0.36 ? g.base : g.alt;
        if (ramp === g.base) t += 0.08;
      }
      noTree = ramp === g.base ? 0 : 1;
    } else if (S.glac[k] > 0) {
      ramp = ICE; t = 0.62 + (t - 0.5) * 0.7;
      if (px >= 2 && ((S.glac[k] * 0.42 + n1 * 0.6) % 1 + 1) % 1 < 0.13) t -= 0.34;
      noTree = 1; snowy = 1;
    } else if (face) {
      ramp = cold > 0.5 ? RIME.rock : R.rock; t += 0.15; noTree = 1;
      // round 5: snow lying on the ledges of a snow-country cliff, breaking the dark rim
      if (pc && cold > 0.5 && fbm(x / 18, y / 18, 798, 2) > 0.46) {
        const lf = sh * 1.1 + vn(x / 3, y / 3, 797) * 2.6 + vn(x / 9, y / 9, 796) * 1.5;
        if (lf - Math.floor(lf) < 0.28) { ramp = SNOW_B; t = 0.55 + n1 * 0.2; }
      }
    }
    else if (isSnow && !(rock && tRock <= (h > SL + 8 ? 0.32 : h > SL + 4 ? 0.5 : 0.62))) {
      // the lee: blue-violet where the slope turns from the sun or lies in shadow, a step darker in the deep lee
      const lee = S.shade[k] || sunward < -0.06;
      ramp = lee ? SNOW_LEE : SNOW_B; t = 0.6 + sunward * 2.2 + (fbm(x / 40, y / 40, 21, 2) - 0.5) * 0.15 + (sunward < -0.16 ? -0.2 : 0) + (tRock - 0.5) * 0.3 * sstep(0.3, 0.9, sl);
      snowy = 1; noTree = 1;
    } else if (rock) { ramp = cold > 0.5 ? RIME.rock : R.rock; noTree = 1; }
    else if (cold > 0.5) {
      // the cold country bare of snow: tundra on the floors, fell on the slopes, gravel at the water
      ramp = sh < (C ? Math.max(C.sand, 0.6) : 0.9) && h < 3 ? RIME.ground.shore : sl > 0.35 ? RIME.fell : RIME.tundra;
      if (crn > 0.3 && ramp !== RIME.ground.shore && (sl > rockSlope * 0.4 + n1 * 0.2 || fbm(x / 14, y / 14, 799, 2) > 0.6)) ramp = RIME.scree;
      noTree = ramp === RIME.ground.shore || h > RIME.treeline + n1 * 3 ? 1 : 0;
    } else {
      let pool = null;
      if (sl > R.rockSlope - 0.3 && h > 5) ramp = R.scree;
      else if (C && C.k === COAST.marsh.k && sh < 3.4 + nw * 4) ramp = g.reed;
      else if (sh < (C ? C.sand : R.shoreW) + n1 * 0.8 && h < 2.5) ramp = g.shore;
      else if (S.lshore[k]) ramp = ri === RID.hollow ? g.reed : g.shore;
      else if (pc && W.valeG && dw < 2.6 && bil(W.valeG, x, y) > 0) {      // round 5: the Eldbourne's banks: gravel bars, reeds
        const gb = fbm(x / 12, y / 12, 803, 2);
        ramp = gb > 0.6 && dw < 1.6 ? g.shore : h2(ax, ay, 805) < 0.55 ? g.reed : g.alt;
      }
      else if (ri === RID.hollow) {
        // the fen from terrain: ochre reed along every water, rust only on its dry rises, the rest in east-west strands
        // of fen, sedge and reed; small black pools where it is wettest
        if ((pool = poolAt(W, x, y))) {
          const LK = R.lake; col = pool.d > pool.r - Math.max(0.35, 1 / px) && px >= 2 ? LK[0] : pool.d < pool.r * 0.5 ? LK[2] : LK[1];
        } else if (dw < 4.5 + (vn(x / 8, y / 8, 565) - 0.5) * 7) { ramp = g.alt; t -= 0.08; }
        else if (hp > 2.6 && S.w2[k] < 0.05 && R.rust && fbm(x / 30, y / 30, 559, 2) < 0.45) ramp = R.rust;
        else { const gr = fbm(x / 150, y / 45, 563, 3) + n1 * 0.12; ramp = gr > 0.56 ? g.reed : gr > 0.47 ? g.wet : g.base; }
      }
      else if (S.wet[k] > 0.7 + nw) ramp = g.reed;
      else if (S.wet[k] > 0.46 + nw) ramp = g.wet;
      else if (g.high && (hp > R.highFrom + n1 * 2.5 || neb > 1.5 + n1 * 0.3)) ramp = g.high;
      else if (ri === RID.crown && dw < 8 && S.r2[k] === RID.greenwood && S.w2[k] > 0.1) ramp = REGIONS[RID.greenwood].ground.base;   // meadow up the valleys
      // (settle.js may take the fields over: W.groundFieldsOff, set in its build hook)
      else if (R.fields && !W.groundFieldsOff && hp < 9 && sl < 0.35 && S.wet[k] < 0.5 && !(neb > 1.4)) {
        const f = fieldAt(x, y, angOf);
        if (farmed(W, f)) {
          const plough = f.sid < 0.12, fr = plough ? R.fields[2] : R.fields[[0, 1, 3, 0, 1][Math.floor(f.sid * 5) % 5]];
          const tf = 0.5 + (t - 0.5) * 0.7 + (((f.sid * 7.31) % 1) - 0.5) * 0.25;
          let c = grade(pick(fr, tf, ax, ay), tf, sun);
          if (px < 2) {                                                     // continent scale: a soft tawny weave, no lines
            const gb = grade(pick(g.base, t, ax, ay), t, sun); c = [c[0] * 0.8 + gb[0] * 0.2, c[1] * 0.8 + gb[1] * 0.2, c[2] * 0.8 + gb[2] * 0.2];
          } else if (px < 4) {
            if (f.lane < 0.55) c = tint(c, 0.25, R.hedge[0]);              // the block lanes only
          } else if (f.lane < 0.3 || f.hedge < 0.26) {                      // hedges 1 px, hedge trees on them
            c = grade(pick(R.hedge, h2(ax, ay, 567) < 0.22 ? 0.1 : 0.62, ax, ay), t, sun);
          }
          col = c;
        } else ramp = dw < 10 ? g.alt : n2 > 1 - R.altK ? g.alt : g.base;
      }
      else if (dw < 9 && ri === RID.crown) ramp = g.alt;                   // water meadow by the Aldwater
      else if (n2 > 1 - R.altK) ramp = g.alt;
      else { ramp = g.base; if (ri === RID.greenwood && fbm(x / 80, y / 80, 561, 2) + n1 * 0.08 > 0.57) t += 0.14; }
      noTree = pool || ramp === R.scree || ramp === g.shore || h > R.treeline + n1 * 3 ? 1 : 0;
    }
    // the Crownlands | Greenwood border (W.opt.blend) on the open lowland ground
    if (!snowy && !raw && (ri === RID.greenwood || ri === RID.crown) && (col || ramp === g.base || ramp === g.alt || ramp === g.wet || ramp === g.high)) {
      const e = W.eldD(x, y), bl = W.opt.blend;
      if (bl === "a" && Math.abs(e) < 190) {
        // the graded belt: the same ground in both regions' tones, crossfaded in flat dithered steps by the belt
        const wA = W.belt(x, y), wo = ri === RID.greenwood ? wA : 1 - wA;
        if (wo > 0.02 && !col) {
          const key = ramp === g.base ? "base" : ramp === g.alt ? "alt" : ramp === g.wet ? "wet" : "high";
          const oR = REGIONS[ri === RID.greenwood ? RID.crown : RID.greenwood].ground[key] || REGIONS[ri === RID.greenwood ? RID.crown : RID.greenwood].ground.base;
          const ca = grade(pick(ramp, t, ax, ay), t, sun), cb = grade(pick(oR, t, ax, ay), t, sun), q = qStep(wo, ax, ay, 4);
          col = [ca[0] + (cb[0] - ca[0]) * q, ca[1] + (cb[1] - ca[1]) * q, ca[2] + (cb[2] - ca[2]) * q];
        }
      } else if (bl === "c" && Math.abs(e) < 90) {
        // the downs: chalk turf in broad flat tones, dry valleys a step down, the scarp face bare chalk
        const wC = W.belt(x, y);
        if (wC > 0.5 + (bay(ax, ay) - 0.5) * 0.5 + n1 * 0.35) {
          let td = 0.5 + (t - 0.5) * 0.8; if (ridged(x / 18, y / 18, 607, 2) < 0.32) td -= 0.16;
          const heath = fbm(x / 26, y / 26, 609, 3) + n1 * 0.15 < 0.42;            // heath in broad patches on the tops
          col = grade(pick(sl > 0.6 && n1 > -0.1 ? CHALK : heath ? HEATH : DOWNS, td + (sl > 0.3 ? 0.1 : 0), ax, ay), td, sun); noTree = 0;
        }
      }
    }
    // round 5 (plateau c): every step face as ROCK, chosen from the riser's own field (distance across, place along)
    let ink = false, rockCol = null;
    if (pc && !snowy && !raw && S.kind[k] !== WK.RIVER && (ri === RID.crown || ri === RID.greenwood) && S.shore[k] > 1.2) {
      const v = bil(W.RV, x, y);
      if (v < 20 && v > -20) {
        const r = stepRock(W, x, y, ax, ay, sun, v, bil(W.RH, x, y), px, g, t);
        if (r) { if (r.ink) ink = true; else { rockCol = r.c; noTree = 1; } }
      }
    }
    S.snow[k] = snowy; if (noTree) S.noTree[k] = 1;
    let pcol = rockCol || col || (raw ? pick(ramp, t, ax, ay) : grade(pick(ramp, t, ax, ay), t, sun));
    if (ink) pcol = tint(pcol, 0.45, R.ink);
    put(S, k, pcol);
  }
}
// the colour of a water band, blended between two regions in flat quarter steps (never alpha)
function waterCol(S, k, rampKey, band, ax, ay) {
  const a = REGIONS[S.region[k]][rampKey], w = S.w2[k];
  const ca = a[Math.min(band, a.length - 1)];
  if (!(w > 0.02) || S.r2[k] === S.region[k]) return ca;
  const b = REGIONS[S.r2[k]][rampKey], cb = b[Math.min(band, b.length - 1)], q = qStep(w, ax, ay);
  return [ca[0] + (cb[0] - ca[0]) * q, ca[1] + (cb[1] - ca[1]) * q, ca[2] + (cb[2] - ca[2]) * q];
}
function seaCol(W, x, y, band, ax, ay, rk) {
  let c = [0, 0, 0], tot = 0;
  for (let r = 0; r < NR; r++) {
    const wr = qStep(clamp(bil(W.seaW[r], x, y)), ax, ay, 4); if (!wr) continue;
    const cr = REGIONS[r].sea[band]; c[0] += cr[0] * wr; c[1] += cr[1] * wr; c[2] += cr[2] * wr; tot += wr;
  }
  if (!tot) return REGIONS[rk].sea[band];
  return [c[0] / tot, c[1] / tot, c[2] / tot];
}
function waterLayer(S, W) {
  const { gw, gh, px } = S, eps = Math.max(0.3, 1.05 / px);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, kind = S.kind[k]; if (kind === WK.LAND) continue;
    const x = S.xs(i), y = S.ys(j), ax = S.AX + i - 1, ay = S.AY + j - 1;
    if (kind === WK.SEA) {
      // the shelf by coast kind: a beach's wide pale shallows and surf, a cliff's dark water close in, a fjord navy
      // right to the rock, the fen's tidal flats; the shelf breathes along the coast (wider in bays, narrow off heads)
      const d = S.depth[k], K = bil(W.shelfK, x, y), F = bil(W.flatW, x, y), U = bil(W.surfW, x, y);
      const lf = 0.65 + 0.7 * fbm(x / 70, y / 70, 45, 2), sk = Math.max(0.12, K * lf);
      const dd = (d + ((vn(x / 7, y / 7, 41) - 0.5) * 3 + (fbm(x / 26, y / 26, 42, 2) - 0.5) * 9) * Math.min(1, K) + (bay(ax, ay) - 0.5) * 0.9) / sk;
      if (F > 0.4 && d < F * (0.45 + 0.9 * vn(x / 9, y / 9, 47))) {
        // tidal flats: wet sand / mud with creeks of shallow water through it
        const RR = REGIONS[S.region[k]], n = vn(x / 3.5, y / 3.5, 48) + d / F * 0.45, sr = RR.flats || RR.ground.shore;
        put(S, k, n < 0.5 ? sr[Math.min(3, sr.length - 1)] : n < 0.78 ? sr[Math.min(2, sr.length - 1)] : seaCol(W, x, y, 1, ax, ay, S.region[k]));
        continue;
      }
      // a river's mouth: a fan of shallows opening out to sea, no surf line across it, the river's colour dithered in
      let fan = 0;
      for (const m of W.mouths) {
        const dx = x - m.x, dy = y - m.y; if (Math.abs(dx) > 30 || Math.abs(dy) > 30) continue;
        const fw = dx * m.fx + dy * m.fy, dm = Math.hypot(dx, dy), fr = (m.hw * 1.3 + 3 + Math.max(0, fw) * 0.35) * (0.7 + 0.6 * vn(x / 3, y / 3, 49));
        if (fw > -m.hw - 2 && dm < fr) { const v = 1 - dm / fr; if (v > fan) fan = v; }
      }
      // the river's water carried a little way out, then the shallows of a bar; never a pale ring of surf
      if (fan > 0 && bay(ax, ay) < (fan - 0.45) * 1.4) { put(S, k, REGIONS[S.region[k]].river[1]); continue; }
      const foam = !fan && U > 0.3 && d < eps * 1.05 && vn(x / 2.2, y / 2.2, 49) < U * (px >= 2 ? 1.15 : 0.6);
      // band seams dithered in proportion to their distance out: the shallows fade into the deep, never a ring
      const bz = (bay(ax, ay) - 0.5) * 0.45 + (vn(x / 3, y / 3, 44) - 0.5) * 0.25;
      let band = foam ? 0 : dd < 2.6 * (1 + bz * 0.5) ? 1 : dd < 7 * (1 + bz) ? 2 : dd < 17 * (1 + bz) ? 3 : 4;
      if (fan > 0) band = Math.max(1, Math.min(band, fan > 0.55 ? 1 : 2));
      put(S, k, seaCol(W, x, y, band, ax, ay, S.region[k]));
    } else if (kind === WK.LAKE) {
      const d = S.depth[k], q = d / S.wid[k] + (vn(x / 4, y / 4, 43) - 0.5) * 0.15;
      put(S, k, waterCol(S, k, "lake", d < eps && px >= 2 && !S.mouthF[k] ? 0 : q < 0.38 ? 1 : 2, ax, ay));
    } else {
      const d = S.depth[k], hw = S.wid[k], mf = S.mouthF[k], edge = px >= 2 && hw * px >= 3.5 && d < eps && mf < 0.3;
      let c = waterCol(S, k, "river", edge ? 0 : hw > 1.3 && d > hw * 0.45 ? 2 : 1, ax, ay);
      // the funnel: the river's colour crossfades by dither into the water that receives it
      if (mf > 0 && bay(ax, ay) < mf * 0.85) {
        if (S.mouthK[k] === 1) c = seaCol(W, x, y, 1, ax, ay, S.region[k]);
        else if (S.mouthK[k] === 2) c = waterCol(S, k, "lake", 1, ax, ay);
      }
      // the fen's channels at continent scale sink into the ground (60% toward it): threads, not wires
      if (px < 2 && S.region[k] === RID.hollow) { const gb = REGIONS[RID.hollow].ground.base[2]; c = [c[0] + (gb[0] - c[0]) * 0.6, c[1] + (gb[1] - c[1]) * 0.6, c[2] + (gb[2] - c[2]) * 0.6]; }
      put(S, k, c);
    }
  }
}
function bankLayer(S) {
  const { gw, gh } = S, mark = new Uint8Array(gw * gh), soft = (kk) => S.kind[kk] === WK.SEA && (S.ck[kk] === COAST.flats.k || S.ck[kk] === COAST.marsh.k);
  for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) {
    const k = j * gw + i; if (S.kind[k] !== WK.LAND) continue;
    const nb = [k - 1, k + 1, k - gw, k + gw]; let any = false, hard = false;
    for (const q of nb) if (S.kind[q]) { any = true; if (!soft(q)) hard = true; }
    // a cliff or fjord face takes a lighter line too (a dark face + a dark line read as one black band)
    const C = COAST_BY_K[S.ck[k]];
    if (any) mark[k] = hard && !(C && C.face > 0 && S.shore[k] < C.face + 1) ? 1 : 2;
  }
  // a low frayed shore (flats, marsh) takes a lighter line: the land simply goes wet
  for (let k = 0; k < gw * gh; k++) if (mark[k]) put(S, k, tint(get(S, k), mark[k] === 1 ? 0.42 : 0.25, REGIONS[S.region[k]].ink));
}
// The march's road: calm at the continent's scales (a thin line in the region's own road tone, laid into the ground
// colour), edge-lit only where there is room for it (px >= 3)
function roadLayer(S) {
  const { gw, gh, px, sun } = S, hw = px >= 3 ? 1.5 : px >= 2 ? 0.75 : 0.55, eps = Math.max(0.3, 1.05 / px);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i, d = S.road[k];
    if (!(d < hw) || S.kind[k] === WK.SEA || S.kind[k] === WK.LAKE) continue;
    const ax = S.AX + i - 1, ay = S.AY + j - 1, R = REGIONS[S.region[k]], ramp = R.road;
    let c;
    if (px >= 3) {
      if (d > hw - eps) c = S.roadNW[k] > 0 ? ramp[ramp.length - 1] : tint(ramp[1], 0.5, R.ink);
      else c = pick(ramp, 0.55 + (S.light[k] - sun.L[2]) * 1.2 - (S.shade[k] ? 0.3 : 0), ax, ay);
    } else {
      const gnd = get(S, k), rc = pick(ramp, 0.35 - (S.shade[k] ? 0.25 : 0), ax, ay), m = px >= 2 ? 0.55 : 0.3;
      c = [gnd[0] + (rc[0] - gnd[0]) * m, gnd[1] + (rc[1] - gnd[1]) * m, gnd[2] + (rc[2] - gnd[2]) * m];
    }
    put(S, k, c);
  }
}
register("ground", groundLayer);
register("water", waterLayer);
register("banks", bankLayer);
register("roads", roadLayer);

// ---------- the oblique projection ----------
// Each art column marches its samples from the south edge of the grid northward; a sample stands LIFT * h up the
// screen and fills from its top down to what is already drawn. Where nearer ground has hidden a run of samples,
// the crest pixel takes the tinted line (a skyline).
function project(S) {
  const { gw, gh, ow, oh, px } = S, out = new Uint8ClampedArray(ow * oh * 4), K = LIFT * px;
  for (let c = 0; c < ow; c++) {
    const i = c + 1; let ybuf = oh, hidden = 0, crest = -1;
    for (let j = gh - 1; j >= 0; j--) {
      const k = j * gw + i, top = Math.round(j - 1 - S.north - S.h[k] * K);

      if (top >= ybuf) { hidden++; continue; }
      if (hidden >= 2 && crest >= 0 && crest < oh) {
        const o = (crest * ow + c) * 4; const t = tint([out[o], out[o + 1], out[o + 2]], 0.5, REGIONS[S.region[k]].ink);
        out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = t[2];
      }
      hidden = 0;
      const r = S.rgb[k * 3], g = S.rgb[k * 3 + 1], b = S.rgb[k * 3 + 2];
      for (let y = Math.max(0, top); y < ybuf; y++) { const o = (y * ow + c) * 4; out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255; }
      ybuf = Math.max(0, Math.min(ybuf, top)); crest = top;
      if (ybuf <= 0 && crest < 0) break;
    }
  }
  return out;
}
