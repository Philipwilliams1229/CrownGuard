// ============ THE WORLD MAP: settle.js, fields, farms, hamlets, villages, towns (kit D, the paint run, 2026-12-13) ============
// Brief: art/briefs/worldmap-kit-artists.md, section D. References: concept/worldmap/style-greenwood-barrow.js (the street
// village with its crofts, the hedged fields), style-crown-fix.js (the gabled house recipe, cottages, farmsteads, the
// hedged blocks), style-crown-wealdstow.js.
//
// WHAT IT DRAWS
//   FIELDS (layer "fields", after "ground"): square-ish plots on a rotated lattice per PARISH (an 88-unit world cell,
//     turned to the road or stream through it), blocks of 1-3 strips, every plot at least 14 x 10 units. A plot is
//     decided ONCE, from world fields (land, water, slope, snow, woods, claims, settlements, the plateau's risers,
//     the downs) at 16 sample points: kept only if most of it is clear, so a road, lane or stream that crosses it
//     CUTS it (the plot keeps the side its centre is on, a hedge along the cut) and no sliver is ever left by a road.
//     Crops come in groups (2 x 2 blocks share one), so neighbours rarely change texture. Boundaries by region:
//     hedges (Greenwood, Crownlands), drystone (Crownlands high ground), turf walls (Rimewater infields), dykes (fen).
//     world.js's own fields are switched off (W.groundFieldsOff); woods.js reads W.fieldAt / W.farmed for its
//     hedgerow trees and keeps off the fields through W.noTrees.
//   SETTLEMENTS (build): farms (house, barn, rick, yard, paddock, a track to the road), hamlets (3-6 houses on a
//     short lane), villages (8-20 houses fronting a street: the march itself or a new lane, a toft before each house,
//     a croft behind it (garden, orchard, paddock) running back to a ragged hedge line, a green with a well, a church
//     or hall), towns (a street of packed houses, a market place, a church). Their GROUND is painted by the fields
//     layer (tofts, crofts, greens, yards, the market); the buildings stand up as SPRITES (pass "settle").
//   Houses by region: Greenwood thatch / tile over lime and timber; Crownlands slate / tile over stone and lime;
//     Rimewater long turf-roofed halls with snow on the roof; Hollowfen black timber on stilts under dark reed.
//
// HOW AN AREA USES IT (the frozen API is listed at the end of this header)
//   The region skin may carry `settle: false` (no default pass there) or `settle: { ...overrides of DEF below,
//   off: [[x0, y0, x1, y1], ...] }`. Any CLAIM (M.claim) keeps the default pass and the fields off that ground.
//   Primitives called from a region's or place's build run when settle's own build runs (after roads re-routes the
//   march and sites claims the stops), in the order called, before the default pass fills the rest.
//
// SEAMS: everything is decided from world values (the build is global; plots are cached by world key; quads and
//   items live in world buckets), so every bake window paints the same.
import { R, hx, INK, mix, tint, pick, clamp, sstep, lerp, h2, vn, fbm, smooth, dSeg, edt } from "./core.js";
import { sprite, sset, cached } from "./stamp.js";

// ======================================================================= tunables
const PC = 88;                 // the parish (units): one lattice bearing per parish
const VERGE = 1.1;             // grass kept between a field and a road / lane / stream (units, beyond its half-width)
const MIN_U = 14, MIN_V = 10;  // the smallest plot (units: 56 x 40 art px at 4 px)
const KEEP = 0.72;             // a plot cut by a road keeps its side only if at least this much of it is clear
const BK = 16;                 // the bucket cell for quads and items (units)
const RC = 4;                  // the coarse grids' cell (road distance, woods mask)
const STOP_CLEAR = 16;
const FOOT = { house: 0.9, barn: 1.1, church: 1.2 };   // a building's footprint radius (units): what the no-building-on-a-road check reads         // no building within this of a level stop (sites.js claims the ground too)

// per region (crown 0, rime 1, hollow 2, greenwood 3, ash 4): the default pass. A skin's `settle` overrides any key.
//   fields   0..1 how much of the farm country is under plough / hay;  near   road distance (units) farmed out to
//   lattice  [BX0, BX1, BY0, BY1] block size range (units);  ang  bearing jitter;  bound  hedge | drystone | turf | dyke
//   towns, villages, hamlets, farms  0..1 densities;  style  the house style;  farFarm  farms up to this from a road
export const DEF = {
  crown: { fields: 0.95, near: 85, lattice: [26, 36, 18, 26], ang: 0.08, bound: "hedge", towns: 1, villages: 1, hamlets: 0.8, farms: 1, style: "crown", farFarm: 46 },
  rime: { fields: 0, infield: 15, lattice: [18, 24, 14, 18], ang: 0.2, bound: "turf", towns: 0, villages: 0.25, hamlets: 0.7, farms: 0.8, style: "rime", farFarm: 90 },
  hollow: { fields: 0.45, near: 34, nearSettle: 0.6, lattice: [44, 60, 10, 12], ang: 0.05, strips: true, bound: "dyke", towns: 0, villages: 0.35, hamlets: 0.8, farms: 0.5, style: "hollow", farFarm: 40 },
  greenwood: { fields: 0.45, near: 26, lattice: [24, 34, 18, 24], ang: 0.12, bound: "hedge", towns: 0.3, villages: 0.8, hamlets: 1, farms: 0.8, style: "greenwood", farFarm: 34 },
  ash: false,
};
const RNAME = ["crown", "rime", "hollow", "greenwood", "ash"];

// ======================================================================= colour (from the approved patches)
const WHEAT = R("#8a6e2e", "#a38538", "#bb9c44", "#cfb257", "#dfc66f", "#ebd78d");
const BARLEY = R("#68772f", "#7f8e38", "#96a444", "#acb654", "#c1c76a");
const HAY = R("#778a3e", "#8da04a", "#a3b25a", "#b8c46e", "#cad484");
const GRAZE = R("#38662c", "#467a31", "#558d38", "#68a043", "#7fb04c");
const FALLOW = R("#5a4630", "#6e5738", "#836843", "#977a50", "#a98c60");
const LUSH = R("#2d5027", "#38662c", "#467a31", "#558d38", "#68a043");
const HEDGE = R("#1b351c", "#24441f", "#2f5525", "#3c682c", "#4e7d35");
const TRAMP = R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e");
const DRY = R("#58534e", "#77706a", "#968e84", "#b4ab9e");                       // drystone
const INFIELD = R("#5a6438", "#707a44", "#888f52", "#9ea462", "#b2b574");
const TURFW = R("#36321f", "#4a4529", "#5e5832", "#726c3c");
const SEDGE = R("#2e3a24", "#3c4a2c", "#4c5c34", "#5e6e3e", "#6e7e48");
const PEAT = R("#2a221c", "#3a2e24", "#4a3c2e", "#5c4a38");
const REEDHAY = R("#4e4630", "#625836", "#766a40", "#8a7c4a", "#9c8c56");
const FENTOFT = R("#2e2a1e", "#3c3626", "#4a422e", "#585036", "#665e40");
const SLUSH = R("#5e5c68", "#76747e", "#8e8c96", "#a6a6b0", "#bcbec8");
const DYKE = R("#1a2628", "#283a3c", "#3c5454", "#587070");
const SOIL = R("#3e2e20", "#52402c", "#685238");
// buildings
const THATCH = R("#3e2e1c", "#5e4626", "#806232", "#a07e42", "#b89652");
const TILE = R("#3a1c18", "#5c2a20", "#80402c", "#a0583a", "#bc7450");
const SLATE = R("#22242e", "#33374a", "#474e64", "#5f687e", "#7a8498");
const TURF = R("#33381f", "#465029", "#5a6634", "#6e7a40", "#848e50");
const REEDT = R("#2e2618", "#423620", "#584a2a", "#6e5c34", "#84703e");
const LIME = R("#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8");
const STONE = R("#3c3a40", "#58565a", "#767270", "#958f88", "#b2aba0");
const TIMBER = R("#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888");
const BLACKT = R("#141116", "#211b20", "#30272a", "#433736", "#574a46");
const SNOWR = R("#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd");
const OAKC = R("#1f3c1e", "#2b5225", "#3a692d", "#4d8236", "#669c41");
const AUTC = R("#4a2e16", "#7a4c18", "#a86e22", "#c8922e", "#e0b44a");
const WIN = hx("#2a2028"), DOOR = hx("#2e2018"), BRICK = hx("#6a4436");

// field crops by region: [ramp, weight, furrows (0 none, 1 faint, 2 strong)]
const CROPS = {
  greenwood: [[HAY, 0.36, 1], [WHEAT, 0.2, 1], [BARLEY, 0.18, 1], [GRAZE, 0.12, 0], [FALLOW, 0.14, 2]],
  crown: null,   // from the skin's `fields` (stubble, green, plough, pasture, green, stubble)
  rime: [[INFIELD, 1, 0]],
  hollow: [[SEDGE, 0.45, 0], [REEDHAY, 0.35, 1], [PEAT, 0.2, 2]],
};
// the houses of each style: roofs and walls in pairs; sizes at 4 px a unit (art px)
export const STYLES = {
  greenwood: { pairs: [[THATCH, LIME], [THATCH, LIME], [TILE, LIME], [THATCH, TIMBER], [TILE, TIMBER]], w: [8, 11], d: [5, 6], wh: [4, 5], frame: true, barn: [THATCH, TIMBER], church: { roof: SLATE, wall: STONE, top: "spire" }, tree: OAKC },
  crown: { pairs: [[SLATE, STONE], [TILE, LIME], [SLATE, LIME], [TILE, STONE], [SLATE, STONE]], w: [7, 10], d: [5, 6], wh: [4, 5], barn: [TILE, TIMBER], church: { roof: SLATE, wall: STONE, top: "battle" }, tree: AUTC },
  rime: { pairs: [[TURF, TIMBER], [TURF, BLACKT], [TURF, TIMBER]], w: [13, 17], d: [6, 6], wh: [3, 3], snow: true, long: true, barn: [TURF, BLACKT], church: { roof: TURF, wall: TIMBER, top: "hall" }, tree: null },
  hollow: { pairs: [[REEDT, BLACKT], [REEDT, BLACKT], [THATCH, BLACKT]], w: [7, 9], d: [5, 5], wh: [3, 3], stilts: 2, barn: [REEDT, BLACKT], church: { roof: SLATE, wall: BLACKT, top: "lean" }, tree: null },
};

// ======================================================================= world helpers
const bilG = (W, A, x, y) => {
  const g = W.grid, fx = x - g.x0 - 0.5, fy = y - g.y0 - 0.5;
  let i = Math.floor(fx), j = Math.floor(fy); const tx = fx - i, ty = fy - j;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i > g.w - 2) i = g.w - 2; if (j > g.h - 2) j = g.h - 2;
  const k = j * g.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + g.w] * (1 - tx) + A[k + g.w + 1] * tx) * ty;
};
const gk = (W, x, y) => { const g = W.grid; return clamp(Math.floor(y - g.y0), 0, g.h - 1) * g.w + clamp(Math.floor(x - g.x0), 0, g.w - 1); };
const slopeAt = (W, x, y) => { const k = gk(W, x, y); return Math.hypot(W.NX[k], W.NY[k]); };
const hAbove = (W, x, y) => bilG(W, W.H, x, y) - (W.opt?.plateau && W.PL ? bilG(W, W.PL, x, y) : 0);
const marchHW = (W) => W.marchHW ?? 1.5;

// the settings of a region (null: no default pass there)
function setOf(M, r) {
  if (r < 0 || r >= RNAME.length) return null;
  const base = DEF[RNAME[r]], skin = M.REGIONS[r] && M.REGIONS[r].settle;
  if (!base || skin === false) return null;
  return skin ? { ...base, ...skin } : base;
}

// ---------- the plan: one per world, made on first use ----------
function plan(W) {
  if (W.settlePlan) return W.settlePlan;
  return (W.settlePlan = { list: [], qb: new Map(), ib: new Map(), cb: new Map(), queue: [], forced: [], nofield: [], built: false,
    par: new Map(), blk: new Map(), plot: new Map(), sets: [], ms: 0 });
}
const bkey = (i, j) => (j + 512) * 4096 + (i + 512);
function bucketAdd(map, x0, y0, x1, y1, v) {
  for (let j = Math.floor(y0 / BK); j <= Math.floor(y1 / BK); j++) for (let i = Math.floor(x0 / BK); i <= Math.floor(x1 / BK); i++) {
    const k = bkey(i, j); let a = map.get(k); if (!a) map.set(k, (a = [])); a.push(v);
  }
}
// the quad of settlement ground at a point (kind, local coords), or null
const QR = { q: null, du: 0, dv: 0 };
function quadAt(P, x, y) {
  const a = P.qb.get(bkey(Math.floor(x / BK), Math.floor(y / BK))); if (!a) return null;
  for (let n = a.length - 1; n >= 0; n--) {
    const q = a[n], px = x - q.ox, py = y - q.oy, du = px * q.ux + py * q.uy, dv = px * q.nx + py * q.ny;
    if (du >= q.u0 && du <= q.u1 && dv >= q.v0 && dv <= q.v1) { QR.q = q; QR.du = du; QR.dv = dv; return QR; }
  }
  return null;
}
// any claim (other than `owner`'s) at a point: bucketed copy of W.claims made at build
function claimHit(W, P, x, y, owner) {
  const a = P.cb.get(bkey(Math.floor(x / BK), Math.floor(y / BK))); if (!a) return false;
  for (const c of a) {
    if (owner && c.owner === owner) continue;
    if (c.rect) { if (x >= c.rect[0] && x <= c.rect[2] && y >= c.rect[1] && y <= c.rect[3]) return true; }
    else if (c.pts) { if (inPoly(c.pts, x, y)) return true; }
    else if (c.r && Math.hypot(x - c.x, y - c.y) < c.r) return true;
  }
  return false;
}
function inPoly(P, x, y) {
  let ins = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins;
  return ins;
}
function indexClaims(W, P) {
  P.cb = new Map();
  for (const c of W.claims || []) {
    let b;
    if (c.rect) b = c.rect; else if (c.pts) { b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of c.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
    else if (c.r) b = [c.x - c.r, c.y - c.r, c.x + c.r, c.y + c.r]; else continue;
    bucketAdd(P.cb, b[0], b[1], b[2], b[3], c);
  }
}
// coarse grids (RC units): distance to the march and the ways, the layout's woods (1 inside)
function coarse(W, P) {
  const g = W.grid, cw = Math.ceil(g.w / RC), ch = Math.ceil(g.h / RC), m = new Uint8Array(cw * ch);
  const mark = (x, y) => { const i = Math.floor((x - g.x0) / RC), j = Math.floor((y - g.y0) / RC); if (i >= 0 && j >= 0 && i < cw && j < ch) m[j * cw + i] = 1; };
  const segs = [...W.roadIx.segs];
  for (const w of W.ways || []) if (w.kind !== "quay") for (let i = 0; i + 1 < w.pts.length; i++) segs.push({ ax: w.pts[i][0], ay: w.pts[i][1], bx: w.pts[i + 1][0], by: w.pts[i + 1][1] });
  for (const s of segs) { const l = Math.hypot(s.bx - s.ax, s.by - s.ay), n = Math.max(1, Math.ceil(l / 1.5)); for (let k = 0; k <= n; k++) mark(s.ax + (s.bx - s.ax) * k / n, s.ay + (s.by - s.ay) * k / n); }
  P.roadD = edt(m, cw, ch); P.cw = cw; P.ch = ch;
  const wm = new Uint8Array(cw * ch);
  for (const wd of W.L.woods || []) {
    let b, inside;
    if (wd.pts) { b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of wd.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } inside = (x, y) => inPoly(wd.pts, x, y); }
    else if (wd.rx) { b = [wd.x - wd.rx, wd.y - wd.ry, wd.x + wd.rx, wd.y + wd.ry]; inside = (x, y) => ((x - wd.x) / wd.rx) ** 2 + ((y - wd.y) / wd.ry) ** 2 < 1; }
    else continue;
    for (let j = Math.max(0, Math.floor((b[1] - g.y0) / RC)); j <= Math.min(ch - 1, Math.floor((b[3] - g.y0) / RC)); j++)
      for (let i = Math.max(0, Math.floor((b[0] - g.x0) / RC)); i <= Math.min(cw - 1, Math.floor((b[2] - g.x0) / RC)); i++)
        if (inside(g.x0 + (i + 0.5) * RC, g.y0 + (j + 0.5) * RC)) wm[j * cw + i] = 1;
  }
  P.wood = wm;
}
const roadDist = (W, P, x, y) => { const g = W.grid, i = clamp(Math.floor((x - g.x0) / RC), 0, P.cw - 1), j = clamp(Math.floor((y - g.y0) / RC), 0, P.ch - 1); return P.roadD[j * P.cw + i] * RC; };
const inWood = (W, P, x, y) => { const g = W.grid, i = clamp(Math.floor((x - g.x0) / RC), 0, P.cw - 1), j = clamp(Math.floor((y - g.y0) / RC), 0, P.ch - 1); return P.wood[j * P.cw + i] === 1; };
// nearest settlement (centre) within r: distance or Infinity
function settleDist(P, x, y, r) {
  let best = Infinity;
  for (let j = Math.floor((y - r) / BK); j <= Math.floor((y + r) / BK); j++) for (let i = Math.floor((x - r) / BK); i <= Math.floor((x + r) / BK); i++) {
    const a = P.ib.get(bkey(i, j)); if (!a) continue;
    for (const it of a) if (it.home) { const d = Math.hypot(it.x - x, it.y - y); if (d < best) best = d; }
  }
  return best;
}

// can something be BUILT here? (land, dry, gentle, not on a way, not claimed, off the stops, out of the woods)
function buildOk(W, M, P, x, y, pad = 0.6, o = {}) {
  if (!W.landAt(x, y) || W.waterAt(x, y)) return false;
  if (bilG(W, W.shore, x, y) < 2 + pad || W.dRiv[gk(W, x, y)] < 1.2 + pad) return false;
  const q = W.rivIx.near(x, y, 10); if (q && q.d < q.s.hw + 0.8 + pad) return false;
  if (slopeAt(W, x, y) > (o.slope ?? 0.24)) return false;
  if (W.opt?.plateau && W.RV && W.RH && Math.abs(bilG(W, W.RV, x, y)) < bilG(W, W.RH, x, y) + 1.5) return false;
  const r = W.regionAt(x, y), Rg = M.REGIONS[r];
  if (Rg && hAbove(W, x, y) > (Rg.treeline ?? 99) + 1) return false;
  if (M.onWay(W, x, y, pad) && !o.onWayOk) return false;
  if (claimHit(W, P, x, y, o.owner)) return false;
  if (!o.stopsOk) for (const s of W.stops) if (Math.abs(s.x - x) < STOP_CLEAR && Math.abs(s.y - y) < STOP_CLEAR && Math.hypot(s.x - x, s.y - y) < STOP_CLEAR) return false;
  if (!o.woodOk && inWood(W, P, x, y)) return false;
  if (W.L.volcano && Math.hypot(x - W.L.volcano.x, y - W.L.volcano.y) < (W.L.volcano.r || 60) * 1.1) return false;
  return true;
}

// ======================================================================= lines
function accOf(P) { const a = [0]; for (let i = 0; i + 1 < P.length; i++) a.push(a[i] + Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1])); return a; }
function polyAt(P, A, s) {
  s = clamp(s, 0, A[A.length - 1]);
  let i = 0; while (i < A.length - 2 && A[i + 1] < s) i++;
  const l = (A[i + 1] - A[i]) || 1e-9, t = (s - A[i]) / l, ux = (P[i + 1][0] - P[i][0]) / l, uy = (P[i + 1][1] - P[i][1]) / l;
  return { x: P[i][0] + (P[i + 1][0] - P[i][0]) * t, y: P[i][1] + (P[i + 1][1] - P[i][1]) * t, ux, uy };
}
const polyDist = (P, x, y) => { let d = Infinity; for (let i = 0; i + 1 < P.length; i++) d = Math.min(d, dSeg(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])); return d; };
// walk along the march from (x, y) in direction (ux, uy) for len units: the road's own points
export function followRoad(W, x, y, ux, uy, len) {
  const pts = []; let cx = x, cy = y, dx = ux, dy = uy;
  for (let s = 0; s < len; s += 2.5) {
    const q = W.roadIx.near(cx + dx * 2.5, cy + dy * 2.5, 6); if (!q) break;
    const g = q.s; let sx = g.bx - g.ax, sy = g.by - g.ay; const l = Math.hypot(sx, sy) || 1; sx /= l; sy /= l;
    if (sx * dx + sy * dy < 0) { sx = -sx; sy = -sy; }
    const px = g.ax + q.t * (g.bx - g.ax), py = g.ay + q.t * (g.by - g.ay);
    if (Math.hypot(px - cx, py - cy) < 0.8) break;
    cx = px; cy = py; dx = sx; dy = sy; pts.push([px, py]);
  }
  return pts;
}
// a lane from A heading (dx, dy) for up to len units over buildable ground, bending gently. roads.js's router
// (W.kit.roads.route) is used when it exists; else this.
export function laneRoute(W, M, ax, ay, dx, dy, len, seed = 0, o = {}) {
  const P = plan(W), rt = W.kit && W.kit.roads && W.kit.roads.route;
  if (rt && o.router !== false) {
    try { const pts = rt(W, [ax, ay], [ax + dx * len, ay + dy * len], { kind: o.kind || "lane", owner: "settle" }); if (pts && pts.length > 1) return pts; } catch (e) { /* fall back */ }
  }
  const pts = [[ax, ay]]; let x = ax, y = ay, a = Math.atan2(dy, dx);
  for (let s = 4; s <= len; s += 4) {
    a += (vn(s / 18, seed, 821) - 0.5) * 0.35;
    const nx = x + Math.cos(a) * 4, ny = y + Math.sin(a) * 4;
    if (s > 6 && !buildOk(W, M, P, nx, ny, 0.4, { onWayOk: false, stopsOk: true, woodOk: true, slope: 0.3 })) break;
    if (s <= 6 && (!W.landAt(nx, ny) || W.waterAt(nx, ny))) break;
    x = nx; y = ny; pts.push([x, y]);
  }
  return pts.length >= 3 ? smooth(pts, false, 3) : pts;
}

// ======================================================================= settlements (planning)
// one record per settlement; quads (ground) and items (sprites) go into the world buckets
function newSettle(P, kind, x, y, style, r) { const S = { id: P.list.length, kind, x, y, style, r, quads: [], items: [] }; P.list.push(S); return S; }
function addQuad(P, S, o, u, n, u0, u1, v0, v1, kind, ex = {}) {
  const q = { ox: o[0], oy: o[1], ux: u[0], uy: u[1], nx: n[0], ny: n[1], u0, u1, v0, v1, kind, sid: S.id, style: S.style, ...ex };
  let b = [1e9, 1e9, -1e9, -1e9];
  for (const [uu, vv] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) { const x = o[0] + u[0] * uu + n[0] * vv, y = o[1] + u[1] * uu + n[1] * vv; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; }
  bucketAdd(P.qb, b[0], b[1], b[2], b[3], q); S.quads.push(q); return q;
}
function addItem(P, S, it) { it.sid = S.id; bucketAdd(P.ib, it.x, it.y, it.x, it.y, it); S.items.push(it); return it; }
const quadFree = (P, x, y) => !quadAt(P, x, y);
// a house's look, chosen by hash: { kind, style, w, d, wh, pair, gable, chim }
function houseLook(style, seed, kind = "house") {
  const St = STYLES[style] || STYLES.greenwood, r = (k) => h2(seed, k, 861);
  const w = Math.round(lerp(St.w[0], St.w[1] + 0.99, r(1))), d = Math.round(lerp(St.d[0], St.d[1] + 0.99, r(2)));
  return { kind, style, w: kind === "barn" ? w + 4 : kind === "church" ? w + 5 : w, d: kind === "church" ? d + 1 : d, wh: kind === "church" ? St.wh[1] + 2 : kind === "barn" ? St.wh[1] + 1 : Math.round(lerp(St.wh[0], St.wh[1] + 0.99, r(3))),
    pair: Math.floor(r(4) * St.pairs.length), gable: !St.long && r(5) < 0.3, chim: kind === "house" && r(6) < 0.6 };
}
// the house's extent on screen at 4 px, in units: { hw (half width), up (height) }
const spanOf = (lk) => ({ hw: (lk.w + 2) / 8, up: (lk.d + Math.max(2, Math.round(lk.d * 0.45)) + lk.wh + 3 + (STYLES[lk.style]?.stilts || 0) + (lk.kind === "church" ? 8 : 0)) / 4 });

// stand a house facing a street (pts, acc) at along s, side sg (+1 / -1 along the normal): finds a set-back where the
// standing sprite covers neither the street nor any other way. Returns { x, y, off, n } or null.
function frontHouse(W, M, P, st, s, sg, lk, hwS, o = {}) {
  const p = polyAt(st.pts, st.acc, s), n = [-p.uy * sg, p.ux * sg], sp = spanOf(lk);
  for (const extra of [1.0, 1.6, 2.3, 3.1, 4.0, 5.2, 6.4]) {
    const off = hwS + extra + (n[1] < 0 ? 0 : sp.up * n[1] * 0.85), x = p.x + n[0] * off, y = p.y + n[1] * off;
    let ok = buildOk(W, M, P, x, y, 0.5, o) && quadFree(P, x, y);
    for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, 0.5], [0, 1]]) {
      if (!ok) break;
      const qx = x + a * sp.hw, qy = y - b * sp.up;
      if (polyDist(st.pts, qx, qy) < hwS + 0.4 || M.onWay(W, qx, qy, 0.3) && polyDist(st.pts, qx, qy) > hwS + 3) ok = false;
      if (!o.overWater && (W.waterAt(qx, qy))) ok = false;
    }
    if (ok) return { x, y, off, n, p };
  }
  return null;
}

// THE STREET VILLAGE (also hamlets and towns): houses fronting a street on both sides, a toft before each, a croft
// behind running back to a ragged hedge, a green with a well, a church; returns the settlement or null.
//   o: { street: [[x, y]...] (the street's points; the march's own or a lane already added), hw (street half-width),
//        kind "village" | "hamlet" | "town", style, n (most houses), slot (units a plot along the street), church,
//        green, crofts [min, max] (depth, units), owner (a claim owner to ignore), sides [+1, -1] }
function lineSettle(W, M, o) {
  const P = plan(W), pts = o.street; if (!pts || pts.length < 2) return null;
  const acc = accOf(pts), L = acc[acc.length - 1], st = { pts, acc }, kind = o.kind || "village", style = o.style || "greenwood";
  const town = kind === "town", hwS = o.hw ?? 0.8, slot0 = o.slot ?? (town ? 3.6 : 5.4), seed = o.seed ?? Math.round(pts[0][0] * 7 + pts[0][1] * 13);
  const mid = polyAt(pts, acc, L / 2), S = newSettle(P, kind, mid.x, mid.y, style, L / 2 + 8);
  const St = STYLES[style] || STYLES.greenwood, croft = o.crofts || (town ? [4, 7] : style === "rime" ? [8, 12] : style === "hollow" ? [5, 8] : [9, 16]);
  const sides = o.sides || [1, -1], maxN = o.n ?? 99, bo = { owner: o.owner };
  let houses = 0, church = !!(o.church ?? (kind === "village" || town)), green = o.green ?? (kind === "village" || town);
  const greenAt = green ? L * (0.35 + 0.3 * h2(seed, 1, 871)) : -99, churchAt = church ? L * (0.45 + 0.2 * h2(seed, 2, 871)) : -99, greenSide = h2(seed, 3, 871) < 0.5 ? 1 : -1;
  for (const sg of sides) {
    let s = 1.5 + h2(seed, sg + 5, 872) * 1.5, k = 0, prevCroft = null;
    while (s + slot0 * 0.6 < L - 1 && houses < maxN) {
      const isGreen = sg === greenSide && Math.abs(s - greenAt) < slot0 * 0.6, isChurch = sg === -greenSide && church && Math.abs(s - churchAt) < slot0 * 0.6;
      const sl = isGreen ? slot0 * 1.8 : isChurch ? slot0 * 1.7 : slot0 * (0.9 + 0.25 * h2(seed + k, sg, 873)), sm = s + sl / 2;
      const p = polyAt(pts, acc, sm), u = [p.ux, p.uy], n = [-p.uy * sg, p.ux * sg];
      if (isGreen) {
        const deep = 7 + 3 * h2(seed, 9, 874), ok = [[0, 2], [0, deep], [-sl / 2 + 0.6, deep * 0.6], [sl / 2 - 0.6, deep * 0.6]].every(([a, b]) => buildOk(W, M, P, p.x + u[0] * a + n[0] * (hwS + b), p.y + u[1] * a + n[1] * (hwS + b), 0.2, bo));
        if (ok) {
          addQuad(P, S, [p.x, p.y], u, n, -sl / 2, sl / 2, hwS + 0.2, hwS + deep, town ? 7 : 5, { edge: town ? 0 : 1 });
          const wx = p.x + n[0] * (hwS + deep * 0.55), wy = p.y + n[1] * (hwS + deep * 0.55);
          addItem(P, S, { x: wx, y: wy, t: town ? "cross" : "well", style, foot: 0.6, home: 1 });
          prevCroft = null; s += sl; k++; continue;
        }
      }
      const lk = houseLook(style, seed * 31 + k * 7 + (sg > 0 ? 0 : 1000), isChurch ? "church" : (!town && kind !== "hamlet" && h2(seed + k, sg, 875) < 0.08) ? "barn" : "house");
      const at = frontHouse(W, M, P, st, sm, sg, lk, hwS, bo);
      if (at && h2(seed + k, sg, 876) < (town ? 0.96 : 0.86)) {
        addQuad(P, S, [p.x, p.y], u, n, -sl / 2, sl / 2, hwS + 0.15, at.off + 1.2, 1);                         // the toft: trodden ground
        addItem(P, S, { x: at.x, y: at.y, t: lk.kind, look: lk, style, foot: FOOT[lk.kind], home: 1 });
        houses++;
        // the croft (or the churchyard) behind it, back to a ragged line; shortened where the ground runs out
        let len = isChurch ? 7 : lerp(croft[0], croft[1], h2(seed + k * 3, sg, 877));
        const ck = isChurch ? 8 : style === "rime" ? 9 : [2, 3, 4, 2, 3, 4, 2][(k * 3 + (sg > 0 ? 0 : 5) + seed) % 7];
        while (len > 3) {
          const v1 = at.off + 1.2 + len;
          const ok = [[-sl / 2 + 0.4, v1], [sl / 2 - 0.4, v1], [0, v1], [-sl / 2 + 0.4, (at.off + v1) / 2], [sl / 2 - 0.4, (at.off + v1) / 2]]
            .every(([a, b]) => { const x = p.x + u[0] * a + n[0] * b, y = p.y + u[1] * a + n[1] * b; return buildOk(W, M, P, x, y, 0.3, { ...bo, woodOk: false }) && quadFree(P, x, y); });
          if (ok) break; len *= 0.65;
        }
        if (len > 3 || isChurch) {
          const q = addQuad(P, S, [p.x, p.y], u, n, -sl / 2, sl / 2, at.off + 1.2, at.off + 1.2 + Math.max(len, 3), ck, { edge: 1, seed: seed + k * 13 + (sg > 0 ? 0 : 99) });
          if (prevCroft) prevCroft.nextR = true;
          prevCroft = q;
          if (ck === 3 && St.tree && !isChurch) for (let a = -sl / 2 + 1.2; a < sl / 2 - 0.6; a += 2.4) for (let b = at.off + 3.2; b < at.off + len; b += 2.6)
            addItem(P, S, { x: p.x + u[0] * a + n[0] * b, y: p.y + u[1] * a + n[1] * b, t: "tree", style, foot: 0.3, seed: Math.round(a * 7 + b * 13) });
          if (ck === 4 && h2(seed + k, sg, 878) < 0.5) addItem(P, S, { x: p.x + n[0] * (at.off + 1.2 + len * 0.55), y: p.y + n[1] * (at.off + 1.2 + len * 0.55), t: "rick", style, foot: 0.5 });
        } else prevCroft = null;
      } else prevCroft = null;
      s += sl; k++;
    }
  }
  if (houses < (kind === "hamlet" ? 2 : 4)) { undo(P, S); return null; }
  if (o.claim !== false) M.claim(W, { x: S.x, y: S.y, r: S.r * 0.8 }, "settle:" + S.id);
  return S;
}
function undo(P, S, W) {
  if (W) {
    if (W.claims) { const i = W.claims.findIndex((c) => c.owner === "settle:" + S.id); if (i >= 0) W.claims.splice(i, 1); }
    if (S.way && W.ways) { const i = W.ways.indexOf(S.way); if (i >= 0) W.ways.splice(i, 1); }
  }
  for (const q of S.quads) for (const a of P.qb.values()) { const i = a.indexOf(q); if (i >= 0) a.splice(i, 1); }
  for (const it of S.items) for (const a of P.ib.values()) { const i = a.indexOf(it); if (i >= 0) a.splice(i, 1); }
  S.dead = true; S.quads = []; S.items = [];
}

// ---------- the primitives (areas call these from their build; queued until settle's build runs) ----------
const later = (W, fn) => { const P = plan(W); if (P.built) return fn(); P.queue.push(fn); return { queued: true }; };
// village(W, M, { x, y, ang, len, n, style, street, lane, church, green, owner, seed })
//   street: explicit street points (an existing way or the march: not added); else a LANE is laid from (x, y)
//   heading ang (radians) for len units and added as a way (kind "lane", hw 0.7).
export function village(W, M, o = {}) { return later(W, () => villageNow(W, M, { kind: "village", ...o })); }
export function hamlet(W, M, o = {}) { return later(W, () => villageNow(W, M, { kind: "hamlet", n: o.n ?? 5, church: false, green: false, ...o })); }
export function town(W, M, o = {}) {
  return later(W, () => {
    return villageNow(W, M, { kind: "town", n: o.n ?? 40, ...o });
  });
}
function villageNow(W, M, o) {
  const P = plan(W);
  let pts = o.street, hw = o.hw;
  if (!pts) {
    const len = o.len ?? (o.kind === "hamlet" ? 18 : o.kind === "town" ? 46 : 36), a = o.ang ?? 0;
    pts = laneRoute(W, M, o.x, o.y, Math.cos(a), Math.sin(a), len, o.seed ?? 1, { kind: o.kind === "hamlet" ? "track" : "lane" });
    if (pts.length < 3 || accOf(pts).at(-1) < len * 0.5) return null;
    hw = hw ?? (o.kind === "hamlet" ? 0.5 : 0.7);
    const S = lineSettle(W, M, { ...o, street: o.lead ? cutLead(pts, o.lead) : pts, hw });
    if (!S) return null;
    const wi = M.addWay(W, { pts, kind: o.kind === "hamlet" ? "track" : o.kind === "town" ? "street" : "lane", hw, owner: "settle" });
    S.way = W.ways[wi];
    S.street = pts; S.hw = hw; return S;
  }
  const S = lineSettle(W, M, { ...o, street: pts, hw: hw ?? marchHW(W) });
  if (S) { S.street = pts; S.hw = hw ?? marchHW(W); }
  return S;
}
const cutLead = (pts, lead) => { const acc = accOf(pts), out = []; for (let i = 0; i < pts.length; i++) if (acc[i] >= lead) out.push(pts[i]); if (out.length && acc.findIndex((a) => a >= lead) > 0) out.unshift((() => { const p = polyAt(pts, acc, lead); return [p.x, p.y]; })()); return out; };

// farm(W, M, { x, y, ang, style, owner, track: true }): a house and a barn on a yard, a rick, a paddock behind,
// a track to the nearest road when one is within 30 units
export function farm(W, M, o = {}) { return later(W, () => farmNow(W, M, o)); }
function farmNow(W, M, o) {
  const P = plan(W), style = o.style || "greenwood", seed = o.seed ?? Math.round(o.x * 13 + o.y * 7), bo = { owner: o.owner };
  const a = o.ang ?? (h2(seed, 1, 881) - 0.5) * 0.5, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]];
  const yw = 4.6 + 1.4 * h2(seed, 2, 881), yd = 3.4;
  const corners = [[-yw, -yd], [yw, -yd], [-yw, yd + 9], [yw, yd + 9], [0, 0]];
  if (!corners.every(([du, dv]) => { const x = o.x + u[0] * du + n[0] * dv, y = o.y + u[1] * du + n[1] * dv; return buildOk(W, M, P, x, y, 0.4, bo) && quadFree(P, x, y) && bilG(W, W.shore, x, y) >= SHORE_FARM; })) return null;
  const S = newSettle(P, "farm", o.x, o.y, style, 12);
  addQuad(P, S, [o.x, o.y], u, n, -yw, yw, -yd, yd, 6, { edge: 0 });
  const hl = houseLook(style, seed, "house"), bl = houseLook(style, seed + 5, "barn");
  const hx_ = o.x - u[0] * yw * 0.4 + n[0] * (yd * 0.1), hy = o.y - u[1] * yw * 0.4 + n[1] * (yd * 0.1);
  addItem(P, S, { x: hx_, y: hy, t: "house", look: hl, style, foot: FOOT.house, home: 1 });
  addItem(P, S, { x: o.x + u[0] * yw * 0.5 + n[0] * (yd * 0.3), y: o.y + u[1] * yw * 0.5 + n[1] * (yd * 0.3), t: "barn", look: bl, style, foot: FOOT.barn });
  if (style !== "hollow") addItem(P, S, { x: o.x + n[0] * yd * 0.6, y: o.y + n[1] * yd * 0.6 + 1, t: "rick", style, foot: 0.5 });
  const pk = addQuad(P, S, [o.x, o.y], u, n, -yw, yw, yd, yd + 7 + 2 * h2(seed, 3, 881), style === "rime" ? 9 : 4, { edge: 1, nextR: true });
  pk.paddock = 1;
  // the track to the road
  if (o.track !== false) {
    let best = null, bd = 30;
    for (let dy = -30; dy <= 30; dy += 3) for (let dx = -30; dx <= 30; dx += 3) {
      const d0 = Math.hypot(dx, dy); if (d0 > bd) continue;
      const q = W.roadIx.near(o.x + dx, o.y + dy, 4); if (q && q.d < 1.5) { bd = d0; best = [o.x + dx, o.y + dy]; }
    }
    if (best && bd > 7) {
      const ex = o.x + n[0] * -yd, ey = o.y + n[1] * -yd, mx = (ex + best[0]) / 2 + (h2(seed, 4, 881) - 0.5) * 4, my = (ey + best[1]) / 2 + (h2(seed, 5, 881) - 0.5) * 4;
      const pts = smooth([[ex, ey], [mx, my], best], false, 4);
      if (pts.every(([x, y], i) => i === pts.length - 1 || (W.landAt(x, y) && !W.waterAt(x, y) && !claimHit(W, P, x, y, o.owner)))) M.addWay(W, { pts, kind: "track", hw: 0.35, owner: "settle" });
    }
  }
  return S;
}

// fieldsIn(W, poly, { crops: [ramp...], ang, owner }): fields are FORCED inside this polygon (claims there ignored);
// noFields(W, poly): never any fields there. noSettle(W, poly): neither fields nor default-pass buildings.
export function fieldsIn(W, poly, o = {}) { const P = plan(W); P.forced.push({ pts: poly, ...o, b: bbox(poly) }); P.plot.clear(); }
export function noFields(W, poly) { const P = plan(W); P.nofield.push({ pts: poly, b: bbox(poly) }); P.plot.clear(); }
export function noSettle(W, M, poly) { noFields(W, poly); M.claim(W, { pts: poly }, "nosettle"); }
const bbox = (pts) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } return b; };
const inAreas = (A, x, y) => { for (const a of A) if (x >= a.b[0] && x <= a.b[2] && y >= a.b[1] && y <= a.b[3] && inPoly(a.pts, x, y)) return a; return null; };

// ======================================================================= the default pass
export function build(W, M) {
  const t0 = (typeof performance !== "undefined" ? performance : Date).now();
  const P = plan(W);
  W.groundFieldsOff = true;
  indexClaims(W, P); coarse(W, P);
  P.sets = M.REGIONS.map((_, r) => setOf(M, r));
  P.built = true;
  for (const fn of P.queue.splice(0)) { try { fn(); } catch (e) { console.error("settle queued", e); } }
  // candidates along the march: towns and villages where a river is near, hamlets anywhere it is fit
  const cand = [], offIn = (S, x, y) => (S.off || []).some((b) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]);
  const placeNear = (x, y, r) => (W.L.places || []).some((p) => Math.hypot(p.x - x, p.y - y) < (p.kind === "capital" ? r * 2.2 : r));
  for (const g of W.roadIx.segs) {
    const l = Math.hypot(g.bx - g.ax, g.by - g.ay);
    for (let s = 0; s < l; s += 6) {
      const x = g.ax + (g.bx - g.ax) * s / l, y = g.ay + (g.by - g.ay) * s / l, r = W.regionAt(x, y), S = P.sets[r];
      if (!S || offIn(S, x, y) || placeNear(x, y, 40)) continue;
      const h = h2(Math.round(x * 4), Math.round(y * 4), 811), riv = W.dRiv[gk(W, x, y)] < 26;
      let kind = null;
      if (h < 0.012 * S.towns * (riv ? 2 : 0.5)) kind = "town";
      else if (h < 0.05 * S.villages * (riv ? 1.6 : 1)) kind = "village";
      else if (h < 0.11 * S.hamlets) kind = "hamlet";
      if (!kind) continue;
      cand.push({ x, y, ux: (g.bx - g.ax) / l, uy: (g.by - g.ay) / l, kind, r, pri: { town: 3, village: 2, hamlet: 1 }[kind] + h2(Math.round(x), Math.round(y), 812) });
    }
  }
  // farms off the road, in the open
  for (const c of W.scatter(26, 815, 0, 0, W.size.w, W.size.h)) {
    const r = W.regionAt(c.x, c.y), S = P.sets[r]; if (!S || c.r > S.farms * 0.6 || offIn(S, c.x, c.y)) continue;
    const rd = roadDist(W, P, c.x, c.y); if (rd < 7 || rd > S.farFarm) continue;
    if (r === 2 && bilG(W, W.wet, c.x, c.y) > 0.75) continue;
    cand.push({ x: c.x, y: c.y, kind: "farm", r, pri: c.r * 0.9 });
  }
  cand.sort((a, b) => b.pri - a.pri);
  const R0 = { town: 60, village: 42, hamlet: 22, farm: 13 }, SP = { town: 240, village: 110, hamlet: 60, farm: 30 };
  const near = (x, y, r) => P.list.some((s) => !s.dead && Math.hypot(s.x - x, s.y - y) < r + s.r);
  for (const c of cand) {
    const S = P.sets[c.r], style = S.style;
    if (near(c.x, c.y, R0[c.kind]) || P.list.some((s) => !s.dead && s.kind === c.kind && Math.hypot(s.x - c.x, s.y - c.y) < SP[c.kind])) continue;
    if (c.kind === "farm") {
      if (style !== "rime" && style !== "hollow" && ![[0, 0], [12, 0], [-12, 0], [0, 10], [0, -10]].every(([dx, dy]) => fitField(W, P, c.x + dx, c.y + dy, null, c.r))) continue;
      farmNow(W, M, { x: c.x, y: c.y, style, seed: Math.round(c.x * 5 + c.y * 3) }); continue;
    }
    const len = c.kind === "town" ? 50 : c.kind === "village" ? 30 + 14 * h2(c.x | 0, c.y | 0, 816) : 16;
    // along the march where it runs straight enough, else on a lane of its own
    const back = followRoad(W, c.x, c.y, -c.ux, -c.uy, len / 2).reverse(), fwd = followRoad(W, c.x, c.y, c.ux, c.uy, len / 2);
    const street = [...back, [c.x, c.y], ...fwd];
    let turn = 0; for (let i = 1; i + 1 < street.length; i++) { const a1 = Math.atan2(street[i][1] - street[i - 1][1], street[i][0] - street[i - 1][0]), a2 = Math.atan2(street[i + 1][1] - street[i][1], street[i + 1][0] - street[i][0]); turn += Math.abs(((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); }
    const onMarch = accOf(street).at(-1) > len * 0.8 && turn < 0.9 && (c.kind === "town" || h2(c.x | 0, c.y | 0, 817) < (c.kind === "village" ? 0.55 : 0.3));
    let made = null;
    if (onMarch) made = c.kind === "town" ? town(W, M, { street, style, seed: c.x | 0 }) : villageNow(W, M, { kind: c.kind, street, style, seed: c.x | 0, n: c.kind === "hamlet" ? 5 : 20 });
    if (!made || made.queued) for (const sg of h2(c.x | 0, 3, 818) < 0.5 ? [1, -1] : [-1, 1]) {
      const a = Math.atan2(c.ux * sg, -c.uy * sg) + (h2(c.x | 0, c.y | 0, 819) - 0.5) * 0.7;
      made = villageNow(W, M, { kind: c.kind === "town" ? "village" : c.kind, x: c.x, y: c.y, ang: a, len: len + 7, lead: 6, style, seed: (c.x | 0) + sg, n: c.kind === "hamlet" ? 5 : 20 });
      if (made) break;
    }
    if (made && !made.queued && placeNear(made.x, made.y, 34)) undo(P, made, W);
  }
  // the woods keep off settled ground and the fields' open middles; they read the fields for hedgerow trees
  const nt = W.noTrees;
  clearWays(W, P);
  W.noTrees = (x, y) => nt(x, y) || !!quadAt(P, x, y) || fieldInterior(W, x, y);
  W.fieldAt = (x, y) => fieldInfo(W, x, y);
  W.farmed = (f) => !!(f && f.farmed);
  P.ms = (typeof performance !== "undefined" ? performance : Date).now() - t0;
  W.settleStats = () => ({ ms: Math.round(P.ms), towns: P.list.filter((s) => !s.dead && s.kind === "town").length, villages: P.list.filter((s) => !s.dead && s.kind === "village").length,
    hamlets: P.list.filter((s) => !s.dead && s.kind === "hamlet").length, farms: P.list.filter((s) => !s.dead && s.kind === "farm").length, plots: P.plot.size, cleared: P.cleared });
}

// the last word: no building stands on a way (the march, the lanes, every other kit's ways as they stand now). An item
// whose footprint touches one is moved straight off it (up to 3 units, onto dry land), else dropped.
function clearWays(W, P) {
  const segs = new Map(), add = (ax, ay, bx, by, hw) => {
    const s = { ax, ay, bx, by, hw };
    bucketAdd(segs, Math.min(ax, bx) - 4, Math.min(ay, by) - 4, Math.max(ax, bx) + 4, Math.max(ay, by) + 4, s);
  };
  for (const g of W.roadIx.segs) add(g.ax, g.ay, g.bx, g.by, marchHW(W));
  for (const w of W.ways || []) for (let i = 0; i + 1 < w.pts.length; i++) add(w.pts[i][0], w.pts[i][1], w.pts[i + 1][0], w.pts[i + 1][1], w.hw ?? 0.6);
  const worst = (x, y, foot) => {
    let m = Infinity, sx = 0, sy = 0;
    for (const s of segs.get(bkey(Math.floor(x / BK), Math.floor(y / BK))) || []) {
      const d = dSeg(x, y, s.ax, s.ay, s.bx, s.by) - s.hw - foot - 0.1;
      if (d < m) { m = d; const l = Math.hypot(s.bx - s.ax, s.by - s.ay) || 1, t = clamp(((x - s.ax) * (s.bx - s.ax) + (y - s.ay) * (s.by - s.ay)) / (l * l)); sx = s.ax + (s.bx - s.ax) * t; sy = s.ay + (s.by - s.ay) * t; }
    }
    return { m, sx, sy };
  };
  const all = new Set(); for (const a of P.ib.values()) for (const it of a) all.add(it);
  let moved = 0, dropped = 0;
  for (const it of all) {
    const f = it.foot || 0.8, w0 = worst(it.x, it.y, f); if (w0.m >= 0) continue;
    let dx = it.x - w0.sx, dy = it.y - w0.sy; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    let ok = null;
    for (let k = 0.3; k <= 3; k += 0.3) { const x = it.x + dx * k, y = it.y + dy * k; if (worst(x, y, f).m >= 0 && W.landAt(x, y) && !W.waterAt(x, y)) { ok = [x, y]; break; } }
    for (const a of P.ib.values()) { const i = a.indexOf(it); if (i >= 0) a.splice(i, 1); }
    if (ok) { it.x = ok[0]; it.y = ok[1]; bucketAdd(P.ib, it.x, it.y, it.x, it.y, it); moved++; } else dropped++;
  }
  P.cleared = { moved, dropped };
}

// ======================================================================= the fields' lattice
// parish -> { cx, cy, ca, sa, BX, BY, r, S }; block -> { n, along, crop group }; plot -> { ok, crop, tone, cuts, ... }
function parishOf(W, x, y) {
  const P = plan(W), pj = Math.floor(y / PC), pox = h2(0, pj, 7341) * PC, pi = Math.floor((x - pox) / PC), key = (pi + 64) * 4099 + (pj + 64);
  let p = P.par.get(key); if (p) return p;
  const cx = pox + (pi + 0.5) * PC, cy = (pj + 0.5) * PC, r = W.regionAt(cx, cy), S = P.sets[r] || null;
  // the bearing: along the road or the stream nearest the parish's middle, else a few degrees off true
  let a = 0, found = false;
  if (S) {
    let bd = 1e9;
    for (let dy = -40; dy <= 40; dy += 10) for (let dx = -40; dx <= 40; dx += 10) {
      for (const ix of [W.roadIx, W.rivIx]) { const q = ix.near(cx + dx, cy + dy, 6); if (q && Math.hypot(dx, dy) < bd) { bd = Math.hypot(dx, dy); a = Math.atan2(q.s.by - q.s.ay, q.s.bx - q.s.ax); found = true; } }
    }
  }
  a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); if (a > Math.PI / 4) a -= Math.PI / 2;
  const jit = S ? S.ang : 0.1;
  if (S && S.strips) a = a * 0.25;                                          // the fen's strips run east-west
  a += (h2(pi, pj, 549) - 0.5) * jit * (found ? 0.5 : 1.5);
  const lt = S ? S.lattice : [36, 44, 26, 30];
  p = { key, pi, pj, cx, cy, x0: pox + pi * PC, y0: pj * PC, ca: Math.cos(a), sa: Math.sin(a), a, r, S,
    BX: lerp(lt[0], lt[1], h2(pi, pj, 551)), BY: lerp(lt[2], lt[3], h2(pi, pj, 552)), cs: Math.floor(h2(pi, pj, 553) * 997) };
  P.par.set(key, p); return p;
}
// the plot at rotated (u, v) of a parish: its record (cached) plus its local frame in LOC
const LOC = { pu: 0, pv: 0, pw: 0, ph: 0, blk: 0 };
function plotUV(W, p, u, v, base = false) {
  const P = plan(W), BX = p.BX, BY = p.BY;
  const bj = Math.floor(v / BY), ox = h2(p.key & 65535, bj, 536) * BX, bi = Math.floor((u - ox) / BX);
  const lx = u - ox - bi * BX, ly = v - bj * BY, bkey_ = (p.key * 1031 + (bi + 4096)) * 1031 + (bj + 4096);
  // a block: 1-3 strips, along u or v, none under the smallest plot
  const hb = h2(bi * 977 + p.pi, bj * 131 + p.pj, 537), along = p.S && p.S.strips ? false : hb < 0.5;
  const maxN = along ? Math.max(1, Math.floor(BX / MIN_U)) : Math.max(1, Math.floor(BY / MIN_V)), n = p.S && p.S.strips ? 1 : 1 + Math.floor(h2(bi, bj + p.pj * 5, 538) * Math.min(3, maxN));
  const st = Math.min(n - 1, Math.floor((along ? lx / BX : ly / BY) * n));
  const pw = along ? BX / n : BX, ph = along ? BY : BY / n;
  const key = bkey_ * 4 + st, u0 = ox + bi * BX + (along ? st * pw : 0), v0 = bj * BY + (along ? 0 : st * ph);
  let f = P.plot.get(key);
  if (!f) { f = decidePlot(W, p, u0, v0, pw, ph, bi, bj, st, key); f.ok = false; P.plot.set(key, f); }
  // no lone plot: a field stands by a settlement, or beside another field (a block mate or the plot over each edge)
  if (!base && f.fin === undefined) {
    let fin = !!f.okB && (f.forced || f.sd < 34);
    if (f.okB && !fin) for (const [a, b] of [[-1, 0.5], [pw + 1, 0.5], [0.5, -1], [0.5, ph + 1]]) {
      const g = plotUV(W, p, u0 + (a === 0.5 ? pw / 2 : a), v0 + (b === 0.5 ? ph / 2 : b), true);
      if (g !== f && g.okB) { fin = true; break; }
    }
    f.fin = fin; f.ok = fin; f.farmed = fin;
  }
  LOC.pu = along ? lx - st * pw : lx; LOC.pv = along ? ly : ly - st * ph; LOC.pw = pw; LOC.ph = ph; LOC.blk = bkey_; LOC.n = n; LOC.along = along; LOC.st = st;
  return f;
}
const toW = (p, u, v) => { const du = u - 1000, dv = v - 1000; return [p.cx + du * p.ca - dv * p.sa, p.cy + du * p.sa + dv * p.ca]; };
const SHORE_FARM = 30;          // no crop plot or farmstead yard nearer the sea than this (units)
function decidePlot(W, p, u0, v0, pw, ph, bi, bj, st, key) {
  const P = plan(W);
  const [cx, cy] = toW(p, u0 + pw / 2, v0 + ph / 2), out = { ok: false, key, cuts: [], farmed: false };
  const r = W.regionAt(cx, cy), S = P.sets[r];
  const forced = inAreas(P.forced, cx, cy);
  if ((!S && !forced) || inAreas(P.nofield, cx, cy)) { out.why = "region"; return out; }
  if (!forced) {
    // is this plot farmed? the region's share, near a road, a stream or a settlement; patchwork in groups of 2 x 2 blocks
    const rd = roadDist(W, P, cx, cy), sd = settleDist(P, cx, cy, 48), dw = W.dRiv[gk(W, cx, cy)];
    let fw;
    if (S.infield) fw = sd < S.infield ? 1 : 0;
    else fw = Math.max(S.fields * Math.max(sstep(S.near + 12, S.near - 8, rd), r === 0 ? 0.8 * sstep(36, 20, dw) : 0), sstep(58, 30, sd) * (S.nearSettle ?? 1));
    if ((r === 0 || r === 3) && W.opt?.blend && W.opt.blend !== "a" && W.belt && W.belt(cx, cy) > 0.2) fw = 0;
    const grp = h2(Math.floor(bi / 2) + p.pi * 31, Math.floor(bj / 2) + p.pj * 17, 555);
    if (!(grp < fw * (0.82 + 0.5 * (vn(cx / 150, cy / 150, 556) - 0.5)))) { out.why = "weight"; return out; }
  }
  // (owner note 2, 2026-12-14) no crop plot within SHORE_FARM units of a sea shore, in every region: its corners and
  // centre all stand that far back (cliff-tops and dunes stay rough grass)
  for (const [a, b] of [[0, 0], [0, 0.5], [0, 1], [0.5, 0], [0.5, 0.5], [0.5, 1], [1, 0], [1, 0.5], [1, 1]]) {
    const [x, y] = toW(p, u0 + pw * a, v0 + ph * b); if (bilG(W, W.shore, x, y) < SHORE_FARM) { out.why = "shore"; return out; }
  }
  // the cut lines: the road, a way, a stream passing near the plot (the plot keeps its centre's side)
  const rad = Math.hypot(pw, ph) / 2 + 2, hwM = marchHW(W);
  const cuts = [];
  const addCut = (s, hw) => { if (cuts.some((c) => c.s === s)) return; const side = Math.sign((cx - s.ax) * (s.by - s.ay) - (cy - s.ay) * (s.bx - s.ax)) || 1; cuts.push({ s, hw, side, ax: s.ax, ay: s.ay, bx: s.bx, by: s.by }); };
  const probe = [[0, 0], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5], [0, -0.5], [0, 0.5], [-0.5, 0], [0.5, 0]];
  for (const [a, b] of probe) {
    const [x, y] = toW(p, u0 + pw * (0.5 + a), v0 + ph * (0.5 + b));
    const q = W.roadIx.near(x, y, 5); if (q && q.d < hwM + 2.5) addCut(q.s, hwM);
    if (W.wayIx) { const w = W.wayIx.near(x, y, 6); if (w && w.d < w.s.hw + 2.5) addCut(w.s, w.s.hw); }
    const rv = W.rivIx.near(x, y, 9); if (rv && rv.d < rv.s.hw + 3) addCut(rv.s, rv.s.hw + 0.6);
  }
  // the centre must be well clear of every cut
  for (const c of cuts) if (dSeg(cx, cy, c.ax, c.ay, c.bx, c.by) < c.hw + VERGE + 3) { out.why = "cutc"; return out; }
  // 16 samples: how much of the plot is fit and on the centre's side
  let good = 0, qn = 0, inP = 0;
  const reg0 = r;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const [x, y] = toW(p, u0 + pw * (i + 0.5) / 4, v0 + ph * (j + 0.5) / 4);
    if (x < p.x0 || x >= p.x0 + PC || y < p.y0 || y >= p.y0 + PC) continue;      // the part past the parish is the next parish's
    inP++;
    if (quadAt(P, x, y)) { qn++; continue; }                                         // the crofts end it: fine if most is field
    if (fitField(W, P, x, y, forced, reg0) && cuts.every((c) => Math.sign((x - c.ax) * (c.by - c.ay) - (y - c.ay) * (c.bx - c.ax)) === c.side && dSeg(x, y, c.ax, c.ay, c.bx, c.by) > c.hw + VERGE)) good++;
  }
  if (inP < 10 || good + Math.min(qn, 4) < inP * (cuts.length ? 0.85 : KEEP)) { out.why = inP < 10 ? "parish" : "samples"; return out; }      // no sliver at a parish edge either      // a road may trim a plot's corner, never leave a triangle
  out.okB = true; out.cuts = cuts; out.r = r; out.forced = !!forced; out.sd = forced ? 0 : settleDist(P, cx, cy, 40);
  // the crop: one for every 2 x 2 blocks of a parish (neighbours agree), now and then a strip of its own
  const list = forced && forced.crops ? forced.crops.map((c) => [c, 1, 1]) : cropList(r);
  const g = h2(Math.floor(bi / 2) * 7 + p.cs, Math.floor(bj / 2) * 13 + p.cs, 557) + (h2(bi, bj * 7 + st, 558) < 0.14 ? 0.37 : 0);
  let acc = 0, pickC = list[0], tot = list.reduce((s, c) => s + c[1], 0);
  for (const c of list) { acc += c[1] / tot; if ((g % 1) < acc) { pickC = c; break; } }
  out.crop = pickC[0]; out.furrow = pickC[2]; out.tone = (h2(bi * 3 + st, bj, 559) - 0.5) * 0.14;
  out.bound = forced?.bound || (S && S.bound) || "hedge";
  if (r === 0 && hAbove(W, cx, cy) > 6) out.bound = "drystone";
  return out;
}
function cropList(r) {
  if (r === 0) { const F = (globalThis.__settleM?.REGIONS[0]?.fields) || null; if (F) return [[F[0], 0.24, 1], [F[5], 0.12, 1], [F[2], 0.2, 2], [F[3], 0.26, 0], [F[1], 0.1, 0], [F[4], 0.08, 0]]; return CROPS.greenwood; }
  return CROPS[RNAME[r]] || CROPS.greenwood;
}
const onWayW = (W, x, y, pad) => { const q = W.roadIx.near(x, y, 6 + pad); if (q && q.d < marchHW(W) + pad) return true; if (!W.wayIx) return false; let hit = false; W.wayIx.each(x, y, (s, d) => { if (d < s.hw + pad) hit = true; }); return hit; };
// may a field lie at this point (world values only)?
function fitField(W, P, x, y, forced, reg0) {
  if (!W.landAt(x, y) || W.waterAt(x, y)) return false;
  const k = gk(W, x, y);
  if (W.dRiv[k] < 1.5 || bilG(W, W.shore, x, y) < 3) return false;
  if (Math.hypot(W.NX[k], W.NY[k]) > (reg0 === 0 ? 0.28 : 0.22)) return false;
  if (W.snowAt(x, y)) return false;
  if (W.opt?.plateau && W.RV && W.RH && Math.abs(bilG(W, W.RV, x, y)) < bilG(W, W.RH, x, y) + 1.5) return false;
  if (forced) return true;
  if (W.regionAt(x, y) !== reg0) return false;
  if (reg0 !== 2 && bilG(W, W.wet, x, y) > 0.5) return false;
  if (reg0 === 2 && bilG(W, W.wet, x, y) > 0.92) return false;
  if (inWood(W, P, x, y) || claimHit(W, P, x, y) || inAreas(P.nofield, x, y)) return false;
  const Rg = globalThis.__settleM?.REGIONS[reg0];
  if (Rg && hAbove(W, x, y) > Math.min(9, (Rg.treeline ?? 99) - 1)) return false;
  return true;
}
// the plot at a world point and where in it (for the layer and the woods): { f, p, pu, pv, pw, ph } in FI
const FI = { f: null, p: null, pu: 0, pv: 0, pw: 0, ph: 0, edgeP: 0 };
function plotAt(W, x, y) {
  const p = parishOf(W, x, y);
  const dx = x - p.cx, dy = y - p.cy, u = dx * p.ca + dy * p.sa + 1000, v = -dx * p.sa + dy * p.ca + 1000;
  const f = plotUV(W, p, u, v);
  FI.f = f; FI.p = p; FI.u = u; FI.v = v; FI.pu = LOC.pu; FI.pv = LOC.pv; FI.pw = LOC.pw; FI.ph = LOC.ph; FI.n = LOC.n; FI.along = LOC.along; FI.st = LOC.st;
  FI.edgeP = Math.min(x - p.x0, p.x0 + PC - x, y - p.y0, p.y0 + PC - y);
  return FI;
}
const cutOut = (f, x, y) => { for (const c of f.cuts) if (Math.sign((x - c.ax) * (c.by - c.ay) - (y - c.ay) * (c.bx - c.ax)) !== c.side) return true; return false; };
function fieldInterior(W, x, y) {
  const P = plan(W); if (!P.built) return false;
  const I = plotAt(W, x, y), f = I.f; if (!f.ok || cutOut(f, x, y)) return false;
  return Math.min(I.pu, I.pw - I.pu, I.pv, I.ph - I.pv, I.edgeP) > 1.0;
}
// for woods.js (W.fieldAt / W.farmed): lane = distance to the plot's block edge, hedge = to a strip edge
function fieldInfo(W, x, y) {
  const P = plan(W); if (!P.built) return { key: 0, lane: 99, hedge: 99, farmed: false };
  const I = plotAt(W, x, y), f = I.f;
  if (!f.ok || cutOut(f, x, y)) return { key: f.key, lane: 99, hedge: 99, farmed: false };
  const eu = Math.min(I.pu, I.pw - I.pu), ev = Math.min(I.pv, I.ph - I.pv);
  const blockE = I.n > 1 ? (I.along ? ev : eu) : Math.min(eu, ev), stripE = I.n > 1 ? (I.along ? eu : ev) : 99;
  return { key: f.key & 0x7fffffff, lane: Math.min(blockE, I.edgeP), hedge: stripE, farmed: true };
}

// ======================================================================= the layer
const put = (S, k, c) => { S.rgb[k * 3] = c[0]; S.rgb[k * 3 + 1] = c[1]; S.rgb[k * 3 + 2] = c[2]; };
const getC = (S, k) => [S.rgb[k * 3], S.rgb[k * 3 + 1], S.rgb[k * 3 + 2]];
function fieldsLayer(S, W) {
  const P = plan(W); if (!P.built) return;
  const { gw, gh, px, sun } = S, Lz = sun.L[2], e = 1 / px, hwM = marchHW(W);
  const HM = new Uint8Array(gw * gh);       // 1 field, 2 hedge / boundary, 3 settlement ground, 4 boundary kept dark (dyke)
  const BT = new Uint8Array(gw * gh);       // boundary kind: 1 hedge, 2 drystone, 3 turf, 4 dyke, 5 fence
  for (let j = 0; j < gh; j++) {
    const y = S.ys(j);
    for (let i = 0; i < gw; i++) {
      const k = j * gw + i;
      if (!S.land[k] || S.kind[k] !== 0 || S.glac[k] > 0) continue;
      const x = S.xs(i), ax = S.AX + i - 1, ay = S.AY + j - 1;
      const sunward = S.light[k] - Lz, shade = S.shade[k] ? 0.22 : 0;
      // the settlements' ground first: tofts, crofts, greens, yards, the market
      const Q = quadAt(P, x, y);
      if (Q && px >= 2 && (!S.snow[k] || Q.q.style === "rime")) {
        const q = Q.q, t = 0.5 + sunward * 1.6 - shade, nz = (vn(x / 3, y / 3, 931) - 0.5) * 0.25;
        if (S.road[k] < hwM + 0.1 || (S.wayI[k] >= 0 && S.way[k] < W.ways[S.wayI[k]].hw + 0.05)) continue;
        let c, bnd = 0;
        if (S.snow[k]) {                                  // on snow only a trodden patch round the doors, ragged at its rim
          if (q.kind !== 1 && q.kind !== 6) continue;
          const ed = Math.min(Q.du - q.u0, q.u1 - Q.du, Q.dv - q.v0, q.v1 - Q.dv);
          if (ed < 0.4 + vn(x / 1.6, y / 1.6, 933) * 1.6) continue;
        }
        if (q.edge && px >= 3 && !S.snow[k]) {
          const eb = q.v1 - Q.dv, el = Q.du - q.u0, er = q.u1 - Q.du;
          if (eb < e || el < e || (q.nextR !== true && er < e)) bnd = q.style === "rime" ? 3 : q.style === "hollow" ? 5 : 1;
        }
        const kind = q.kind;
        if (bnd) { BT[k] = bnd; HM[k] = 2; continue; }
        const G = GROUNDS[q.style] || GROUNDS.greenwood, sn = S.snow[k] && G.snow;
        if (kind === 1 || kind === 6) c = pick(sn ? G.snow : G.toft, 0.42 + t * 0.4 + nz + (vn(x / 6, y / 6, 932) > 0.62 ? -0.2 : 0), ax, ay);
        else if (kind === 2) c = Math.floor(Q.dv * px / 2) & 1 ? pick(G.soil, 0.5 + t * 0.3, ax, ay) : pick(G.garden(), 0.55 + t * 0.5, ax, ay);
        else if (kind === 3) c = pick(G.orch(), 0.45 + t * 0.6 + nz, ax, ay);
        else if (kind === 4) c = pick(G.pad(), 0.45 + t * 0.6 + nz, ax, ay);
        else if (kind === 5 || kind === 8) c = pick(G.green(), 0.58 + t * 0.6 + nz, ax, ay);
        else if (kind === 7) { const rd = globalThis.__settleM?.REGIONS[S.region[k]]?.road; c = pick(rd || G.toft, 0.62 + t * 0.3 + ((Math.floor(Q.du * px / 3) + Math.floor(Q.dv * px / 3)) & 1 ? 0.06 : 0), ax, ay); }
        else if (kind === 9) c = pick(sn ? G.snow : INFIELD, 0.45 + t * 0.6 + nz, ax, ay);
        else continue;
        if (px < 3) c = mix(getC(S, k), c, 0.6);
        else if (sn) c = mix(getC(S, k), c, 0.55);                   // trodden snow: a shade, not a slab
        put(S, k, c); HM[k] = 3; continue;
      }
      // the fields
      if (S.snow[k] || S.noTree[k]) continue;
      if (S.road[k] < hwM + VERGE) continue;
      const wi = S.wayI[k]; if (wi >= 0 && S.way[k] < W.ways[wi].hw + VERGE) continue;
      const I = plotAt(W, x, y), f = I.f;
      if (!f.ok || cutOut(f, x, y)) continue;
      let cutE = 99;
      for (const c of f.cuts) { const d = dSeg(x, y, c.ax, c.ay, c.bx, c.by) - c.hw - VERGE; if (d < 0) { cutE = -1; break; } if (d < cutE) cutE = d; }
      if (cutE < 0) continue;
      cutE = Math.min(cutE, S.road[k] - hwM - VERGE, wi >= 0 ? S.way[k] - W.ways[wi].hw - VERGE : 99);
      // the boundary: the plot's own top and left edges always; the bottom and right ones where no field is next door.
      // A strip's own edge (inside a block) only at 3 px and up: at 2 px only the blocks' lanes show.
      const inner = px < 3 && I.n > 1, stL = I.along ? I.pu : I.pv, stR = I.along ? I.pw - I.pu : I.ph - I.pv;
      let edge = Math.min(cutE, I.edgeP, I.along ? I.pv : I.pu);
      if (!(inner && I.st > 0)) edge = Math.min(edge, stL);
      if (stR < e && !(inner && I.st < I.n - 1) && !nextFarmed(W, I.p, I.along ? I.u + stR + 0.6 : I.u, I.along ? I.v : I.v + stR + 0.6)) edge = 0;
      const oR = I.along ? I.ph - I.pv : I.pw - I.pu;
      if (oR < e && !nextFarmed(W, I.p, I.along ? I.u : I.u + oR + 0.6, I.along ? I.v + oR + 0.6 : I.v)) edge = 0;
      if (px >= 2 && edge < e) { BT[k] = { hedge: 1, drystone: 2, turf: 3, dyke: 4 }[f.bound] || 1; HM[k] = 2; continue; }
      // the crop: flat tones, furrows along the plot's long axis (2 art px), lit by the relief
      const across = I.pw < I.ph ? I.pu : I.pv;
      let t = 0.52 + sunward * 1.6 + f.tone - shade;
      if (px >= 3 && f.furrow) t += (Math.floor(across * px / 2) & 1 ? 0.1 : -0.06) * f.furrow;
      let c = pick(f.crop, t, ax, ay);
      if (px < 2) c = mix(getC(S, k), c, 0.55);
      put(S, k, c); HM[k] = 1;
    }
  }
  // boundaries: a 1-px line; a hedge has a lit top (the row north of it) and throws a step of shade on the field south
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (HM[k] !== 2) continue;
    const ax = S.AX + i - 1, ay = S.AY + j - 1, b = BT[k], t = 0.5 + (S.light[k] - Lz) * 1.6;
    let c;
    if (px < 3) { const R0 = getC(S, k); c = mix(R0, HEDGE[0], b === 4 ? 0.5 : 0.35); put(S, k, c); continue; }
    if (b === 1) c = pick(HEDGE, 0.3 + t * 0.3 + (h2(ax >> 1, ay >> 1, 941) < 0.3 ? -0.25 : 0), ax, ay);
    else if (b === 2) c = pick(DRY, (ax + ay) % 3 ? 0.7 : 0.25, ax, ay);
    else if (b === 3) c = pick(TURFW, 0.35 + t * 0.3, ax, ay);
    else if (b === 4) c = DYKE[1];
    else c = (ax & 1) ? TIMBER[1] : TIMBER[0];
    put(S, k, c);
    const up = k - gw;
    if (j > 0 && (HM[up] === 1 || HM[up] === 3)) {
      if (b === 1) put(S, up, pick(HEDGE, 0.75 + t * 0.2, ax, ay - 1));
      else if (b === 2) put(S, up, DRY[3]);
      else if (b === 3) put(S, up, TURFW[3]);
      else if (b === 4) put(S, up, DYKE[3]);
    }
    const dn = k + gw;
    if (j + 1 < gh && HM[dn] === 1 && b !== 4) { const c0 = getC(S, dn); put(S, dn, mix(c0, INK, 0.16)); }
  }
}
// the settlements' own ground by house style: toft (trodden), soil (garden rows), garden, orchard, paddock, green, snow
const GROUNDS = {
  greenwood: { toft: TRAMP, soil: SOIL, garden: () => LUSH, orch: () => GRAZE, pad: () => GRAZE, green: () => LUSH },
  crown: { toft: TRAMP, soil: SOIL, garden: () => BARLEY, orch: () => cropRamp(1), pad: () => cropRamp(3), green: () => cropRamp(3) },
  hollow: { toft: FENTOFT, soil: PEAT, garden: () => SEDGE, orch: () => SEDGE, pad: () => SEDGE, green: () => SEDGE },
  rime: { toft: TRAMP, soil: SOIL, garden: () => INFIELD, orch: () => INFIELD, pad: () => INFIELD, green: () => INFIELD, snow: SLUSH },
};
const cropRamp = (i) => (globalThis.__settleM?.REGIONS[0]?.fields || [])[i] || GRAZE;
const nextFarmed = (W, p, u, v) => { const f = plotUV(W, p, u, v); return f.ok; };

// ======================================================================= sprites
const lit = (L, nx, ny, nz) => { const l = Math.hypot(nx, ny, nz) || 1; return clamp(0.35 + 0.65 * (nx * L[0] + ny * L[1] + nz * L[2]) / l); };
const rp = (ramp, t) => ramp[Math.round(clamp(t) * (ramp.length - 1))];
// a gabled house (the crown patch's recipe): o { w, d, wh, rise, roof, wall, gable, chim, door, win, stilts, snow,
// frame, lean, tower: "spire" | "battle" | "hall" | "lean" }. Foot at the middle of its front wall's foot.
export function houseSprite(o, sun) {
  const L = sun.L, west = L[0] <= 0;
  const w = o.w, d = o.d, wh = o.wh, rise = o.rise ?? Math.max(1, Math.round(d * 0.45)), stl = o.stilts || 0;
  const tw = o.tower ? Math.max(3, Math.round(w * 0.38)) : 0, th = o.tower ? (o.tower === "hall" ? 0 : Math.round(d + wh + 2 + w * 0.3)) : 0;
  const top = 2 + Math.max(0, th - (d + rise + wh) + (o.tower === "spire" ? Math.round(tw * 1.6) : 2)), roofH = d + rise, Hh = top + roofH + wh + stl;
  const s = sprite(w + 2, Hh, 1 + (w >> 1), Hh - 1);
  const nL = lit(L, 0, -0.7, 0.72), sL = lit(L, 0, 0.6, 0.8), fL = lit(L, 0, 1, 0.15), eL = lit(L, west ? 1 : -1, 0, 0.1);
  const wsL = lit(L, -0.7, 0, 0.72), esL = lit(L, 0.7, 0, 0.72), half = Math.ceil(roofH / 2), mid = (w - 1) / 2, dark = west ? w - 1 : 0;
  for (let y = 0; y < roofH; y++) for (let x = 0; x < w; x++) {
    let t;
    if (o.gable) {
      const gy = y - d;
      if (gy >= 0 && Math.abs(x - mid) < (gy + 1) * (mid + 0.5) / (rise + 0.5)) { const tt = 0.35 + 0.4 * fL; sset(s, x + 1, y + top, rp(o.wall, tt), tt); continue; }
      t = Math.abs(x - mid) < 0.6 ? 0.42 + 0.5 * Math.max(wsL, esL) + 0.15 : (x < mid) ? 0.3 + 0.55 * wsL : 0.1 + 0.45 * esL;
    } else {
      t = y < half ? 0.42 + 0.5 * nL : 0.16 + 0.42 * sL;
      if (y === half - 1) t += 0.18;
      if (x === dark) t = 0.2 + 0.45 * eL;
    }
    if ((x * 3 + y * 5 + w) % 11 === 0) t -= 0.08;
    let c = rp(o.roof, t);
    if (o.snow && (o.gable ? y < roofH * 0.45 : y < half - ((x * 5 + y) % 4 === 0 ? 1 : 0))) c = rp(SNOWR, t + 0.1);
    sset(s, x + 1, y + top, c, t);
  }
  if (!o.gable) for (let x = 0; x < w; x++) sset(s, x + 1, top + roofH - 1, o.roof[0], 0.2);
  const wy0 = top + roofH;
  for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) {
    let t = 0.45 + 0.35 * fL; if (x === dark) t = 0.22 + 0.45 * eL;
    if (y === 0) t -= 0.22;
    if (o.frame && (x === 0 || x === w - 1 || x === Math.round(mid))) t -= 0.25;
    sset(s, x + 1, wy0 + y, rp(o.wall, t), t);
  }
  if (o.win !== false && wh >= 3 && w >= 7) for (let x = 2; x + 1 < w - 1; x += 4) {
    if (o.door !== false && Math.abs(x - (w >> 1)) < 2) continue;
    const wy = wy0 + Math.max(1, wh - 3);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (dy === 0 || wh >= 4) sset(s, x + 1 + dx, wy + dy, WIN, 0.25);
  }
  if (o.door !== false && wh >= 2) { const dx = (w >> 1) + 1, dh = o.big ? 3 : 2; for (let y = wy0 + wh - dh; y < wy0 + wh; y++) { sset(s, dx, y, DOOR, 0.2); if (o.big) sset(s, dx + 1, y, DOOR, 0.2); } }
  if (o.chim && d >= 3 && !o.snow) { const cx = 1 + Math.max(1, Math.round(w * (west ? 0.72 : 0.28))); for (let y = top - 2; y < top + 1; y++) sset(s, cx, y, y === top - 2 ? STONE[3] : BRICK, 0.5); }
  if (stl) for (let y = wy0 + wh; y < wy0 + wh + stl; y++) for (const x of [1, w - 2, ...(w > 8 ? [Math.round(mid)] : [])]) sset(s, x + 1, y, BLACKT[2], 0.4);
  // the tower at the sunward end (church, chapel) or the hall's carved gable posts
  if (o.tower === "hall") { for (const x of [0, w - 1]) { sset(s, x + 1, top - 1, TIMBER[1], 0.5); sset(s, x + 1, top - 2, TIMBER[2], 0.6); } }
  else if (o.tower) {
    const tx0 = west ? 0 : w - tw, base = wy0 + wh - 1, ttop = base - th + 1;
    for (let y = ttop; y <= base; y++) for (let x = 0; x < tw; x++) {
      const away = west ? x >= tw - 1 : x === 0, t = away ? 0.25 + 0.4 * eL : 0.5 + 0.35 * fL + (y === ttop ? 0.15 : 0);
      sset(s, tx0 + x + 1, y, rp(o.wall, t), t);
    }
    sset(s, tx0 + (tw >> 1) + 1, ttop + 2, WIN, 0.2); sset(s, tx0 + (tw >> 1) + 1, ttop + 3, WIN, 0.2);
    if (o.tower === "spire") { const sh = Math.round(tw * 1.6); for (let j = 0; j < sh; j++) for (let x = 0; x < tw; x++) if (Math.abs(x - (tw - 1) / 2) <= (j + 1) * (tw / 2) / sh) { const lt = (west ? x <= (tw - 1) / 2 : x >= (tw - 1) / 2); sset(s, tx0 + x + 1, ttop - sh + j, rp(o.roof, lt ? 0.8 : 0.25), lt ? 0.8 : 0.3); } }
    else if (o.tower === "battle") for (let x = 0; x < tw; x += 2) sset(s, tx0 + x + 1, ttop - 1, rp(o.wall, 0.7), 0.7);
    else if (o.tower === "lean") for (let x = 0; x < tw; x++) if (x % 3 !== 1) sset(s, tx0 + x + 1, ttop - 1 - (x > tw / 2 ? 1 : 0), rp(o.wall, 0.4), 0.4);
  }
  return s;
}
function smallTree(ramp, sun, seed, tier) {
  const west = sun.L[0] <= 0, r = tier === 1 ? 2 : 1, w = r * 2 + 1, s = sprite(w, r * 2 + 3, r, r * 2 + 2);
  for (let j = 0; j <= r * 2; j++) for (let i = 0; i < w; i++) {
    if (Math.hypot(i - r, j - r) > r + 0.4) continue;
    const lt = (west ? i - r : r - i) * -0.5 + (r - j) * 0.4 + (h2(seed, i * 7 + j, 951) - 0.5) * 0.3;
    sset(s, i, j, rp(ramp, 0.5 + lt * 0.45), clamp(0.5 + lt));
  }
  sset(s, r, r * 2 + 1, TIMBER[0], 0.3); if (tier === 1) sset(s, r, r * 2 + 2, TIMBER[0], 0.3);
  return s;
}
function rickSprite(sun) { const s = sprite(5, 4, 2, 3), west = sun.L[0] <= 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (Math.abs(i - 2) <= j * 0.8 + 0.6) { const l = (west ? i < 2 : i > 2) ? 0.85 : 0.4; sset(s, i, j + 1, rp(THATCH, l), l); } return s; }
function wellSprite() { const s = sprite(4, 5, 1, 4); for (let i = 0; i < 4; i++) { sset(s, i, 4, STONE[2], 0.5); sset(s, i, 3, STONE[i === 0 ? 3 : 1], 0.6); } sset(s, 0, 1, TIMBER[1]); sset(s, 3, 1, TIMBER[1]); sset(s, 0, 2, TIMBER[1]); sset(s, 3, 2, TIMBER[1]); for (let i = 0; i < 4; i++) sset(s, i, 0, TILE[2], 0.7); return s; }
function crossSprite() { const s = sprite(3, 6, 1, 5); for (let j = 1; j < 6; j++) sset(s, 1, j, STONE[j < 2 ? 4 : 2], 0.6); sset(s, 0, 2, STONE[3], 0.6); sset(s, 2, 2, STONE[1], 0.4); sset(s, 0, 5, STONE[1]); sset(s, 2, 5, STONE[1]); return s; }
const tierOf = (px) => (px >= 3 ? 1 : px >= 2 ? 2 : 3);
// the sprite for an item at a scale tier (1 full, 2 half, 3 the continent)
export function itemSprite(it, sun, tier = 1) {
  const St = STYLES[it.style] || STYLES.greenwood, t = it.t;
  if (t === "tree") return St.tree && tier < 3 ? cached(`st|tr|${it.style}|${tier}|${sun.id}|${it.seed & 3}`, () => smallTree(St.tree, sun, it.seed & 3, tier)) : null;
  if (t === "rick") return tier === 1 ? cached(`st|rk|${sun.id}`, () => rickSprite(sun)) : null;
  if (t === "well") return tier === 1 ? cached("st|wl", wellSprite) : null;
  if (t === "cross") return tier === 1 ? cached("st|cr", crossSprite) : null;
  const lk = it.look; if (!lk) return null;
  const pair = t === "barn" ? St.barn : t === "church" ? [St.church.roof, St.church.wall] : St.pairs[lk.pair % St.pairs.length];
  const key = `st|h|${it.style}|${t}|${lk.w}|${lk.d}|${lk.wh}|${lk.pair}|${lk.gable ? 1 : 0}|${lk.chim ? 1 : 0}|${tier}|${sun.id}`;
  return cached(key, () => {
    let o = { w: lk.w, d: lk.d, wh: lk.wh, roof: pair[0], wall: pair[1], gable: lk.gable, chim: lk.chim, snow: St.snow, stilts: St.stilts || 0, frame: St.frame && pair[1] === LIME && pair[0] === THATCH };
    if (t === "barn") { o.win = false; o.big = true; o.chim = false; o.frame = false; }
    if (t === "church") { o.tower = St.church.top; o.chim = false; o.win = St.church.top !== "hall"; }
    if (tier === 2) o = { ...o, w: Math.max(4, Math.round(lk.w * 0.5)), d: Math.max(2, Math.round(lk.d * 0.5)), wh: Math.max(1, Math.round(lk.wh * 0.45)), rise: 1, win: false, door: false, chim: false, frame: false, stilts: o.stilts ? 1 : 0, tower: o.tower && o.tower !== "hall" ? "battle" : o.tower };
    if (tier === 3) o = { ...o, w: t === "church" ? 3 : 2, d: 1, wh: 1, rise: 0, win: false, door: false, chim: false, frame: false, stilts: 0, tower: null, gable: false };
    return houseSprite(o, sun);
  });
}
function settleSprites(Q, W) {
  const P = W.settlePlan; if (!P || !P.built) return;
  const tier = tierOf(Q.px), seen = new Set();
  for (let j = Math.floor(Q.y0 / BK); j <= Math.floor(Q.y1 / BK); j++) for (let i = Math.floor(Q.x0 / BK); i <= Math.floor(Q.x1 / BK); i++) {
    const a = P.ib.get(bkey(i, j)); if (!a) continue;
    for (const it of a) {
      if (it.x < Q.x0 || it.x > Q.x1 || it.y < Q.y0 || it.y > Q.y1 || seen.has(it)) continue;
      seen.add(it);
      if (tier === 3 && it.t === "house" && (h2(Math.round(it.x * 8), Math.round(it.y * 8), 961) < 0.5)) continue;
      const s = itemSprite(it, Q.sun, tier); if (!s) continue;
      Q.emit({ x: it.x, y: it.y, s, foot: it.foot || 1, id: `settle:${it.sid}:${it.t}`, shadow: it.t === "tree" || it.t === "rick" ? 0.8 : 1 });
    }
  }
}

// ======================================================================= install
const now = () => (typeof performance !== "undefined" ? performance : Date).now();
const timed = (key, fn) => function (a, W) { const t0 = now(), r = fn(a, W); const T = (W.settleT ||= { layer: 0, sprites: 0 }); T[key] += now() - t0; return r; };
export function install(M) {
  globalThis.__settleM = M;                                // the skins (ramps) for painters that run without M
  M.register("fields", timed("layer", fieldsLayer), "water");
  M.registerSprites("settle", timed("sprites", settleSprites));
}
export { fieldsLayer, settleSprites, plotAt, fieldInfo };
// ---------------------------------------------------------------- THE API (frozen at the end of phase 1)
//   install(M)                                 the "fields" layer (before "water") and the "settle" sprite pass
//   build(W, M)                                runs the queued primitives, then the default pass; sets W.groundFieldsOff,
//                                              W.fieldAt / W.farmed (for woods.js), wraps W.noTrees, W.settleStats()
//   village(W, M, { x, y, ang, len, n, style, street, hw, church, green, lead, owner, seed })   a street village
//   hamlet(W, M, { ...same, n })               3-6 houses on a track, no church or green
//   town(W, M, { ...same, n })                 packed houses on a street, a market place, a church
//   farm(W, M, { x, y, ang, style, owner, track, seed })   house + barn + rick on a yard, a paddock, a track to the road
//   fieldsIn(W, poly, { crops, bound })        force fields inside a polygon (claims ignored there)
//   noFields(W, poly)  noSettle(W, M, poly)    keep fields (and the default pass's buildings) out of a polygon
//   followRoad(W, x, y, ux, uy, len)           the march's points from (x, y) onward (a street for a village on it)
//   laneRoute(W, M, ax, ay, dx, dy, len, seed, o)   a lane over buildable ground (roads.js's route when present)
//   houseSprite(o, sun)                        a house / barn / church sprite (o: w, d, wh, roof, wall, gable, chim,
//                                              snow, stilts, frame, tower "spire"|"battle"|"hall"|"lean", win, door, big)
//   itemSprite(it, sun, tier)                  the cached sprite for a planned item ({ t, style, look }) at a scale tier
//   plotAt(W, x, y) / fieldInfo(W, x, y)       the field plot at a point (painters, woods)
//   STYLES, DEF                                the house styles and the per-region default settings

// (2026-12-20, the PixelLab guides: worldmap-guide.html) what the settlements put at a point, read-only: 2 = a village's
// ground (tofts, yards, greens, the market), 1 = a farmed field, 0 = neither. Same rules as the fields layer.
export function settleGuide(W, x, y) {
  const P = plan(W); if (!P.built) return 0;
  if (quadAt(P, x, y)) return 2;
  const I = plotAt(W, x, y), f = I.f;
  return f.ok && !cutOut(f, x, y) ? 1 : 0;
}
