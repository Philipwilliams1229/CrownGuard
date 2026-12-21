// ============ THE WORLD MAP: the woods (job C of art/briefs/worldmap-paint-y.md) ============
// One layer, "woods", registered before "roads" on import. It reads the layout's `woods` (ellipses { x, y, rx, ry }
// and polygons { pts: [[x, y]...] }, each with an optional `kind`: broadleaf | pine | taiga | dead | carr | willow;
// the region's default where none is given) and paints them as FOREST: big masses with ragged, noise-broken edges,
// glades, clearings round every level waypoint and along the road and the water, thinning through scattered trees
// to the open country, a few lone and hedgerow trees beyond.
//
// HOW (the approved patches' canopy, concept/worldmap/style-greenwood-r2.js `canopy`, in world units):
//   1. Candidates from the global scatter (one a world cell of ~1.4 crowns), kept by the wood's DENSITY at that
//      point (world functions only, so every bake window keeps the same trees).
//   2. Every kept tree rasterises its crown lobes into ONE canopy height field (a local buffer with a margin round
//      the sample grid, so a crown, its shading and its cast shadow are the same in every window: seam 0 px).
//   3. The canopy is lit from its own gradient (lit west / shaded east by the sun), a tinted line on its lower and
//      away edges, a lighter rim on the sunward edges, and casts its shadow on the ground away from the sun.
//   4. When the bake grid keeps rows north of the window (S.north, from world.js), the canopy height is added to the
//      ground height (x CANOPY_LIFT), so the projection stands the crowns up and draws their skylines. Without
//      S.north the lift stays off: a crown's skyline at a window's top edge would differ from its neighbour's.
// Crown size is in art px more than in units: ~5 px at 4 px a unit, ~3 px at 1 px a unit (a texture that reads as
// wood at continent size). Species by kind AND region: the Greenwood's summer broadleaf, the Crownlands' autumn
// (gold larch, russet beech, olive oak, dark pine), the Rimewater's snow-laden spruce, the fen's alder and willow
// carr and its dead wood (grey snags, no canopy). Tones copied from the approved patches.
//
// Exclusions: sea, rivers and lakes (and their edge), the road, level waypoints, steep rock, above each region's
// tree line, Ashcrown's cone (L.volcano, or the sketch mark at ~(228, 200)), and anywhere world.js's optional
// W.noTrees(x, y) says so.
import { register, scatter } from "../world.js";
import { fieldAt } from "./relief.js";
import { LIFT, R, INK, mix, tint, pick, grade, clamp, sstep, h2, vn, fbm, smooth, dSeg } from "./core.js";

// ---------- tunables ----------
const CANOPY_LIFT = 0.6;          // canopy height (units) -> added ground height
const CLEAR_WATER = [1.0, 3.0];   // carr, willow and dead wood keep none (they grow along the water)
const EDGE = 5;                   // the wood's edge ramp (units) and its broken line
const TREELINE = [11, 7, 6, 12];  // crown, rime, hollow, greenwood (height, units)
const REG = { crown: 0, rime: 1, hollow: 2, greenwood: 3 };
const DEF_KIND = ["broadleaf", "taiga", "carr", "broadleaf"];
const LONE = [0.006, 0.0012, 0.004, 0.008];   // lone / hedgerow trees in the open, by region
const LONE_MAX = Math.max(...LONE) * 10.2 + 0.01;   // the most a point far from every wood can hold (woodAt's lone term)
const RIBBON_MAX = 0.3;           // the fen's thin alder / willow ribbons along every channel, outside any wood
const TAIGA_MAX = 0.14;           // the Rimewater's thin spruce scatter outside the taiga woods
const HEDGE_MAX = 0.6;            // the most a hedgerow or copse point can hold (woodAt's bound)
let HEDGE_P = 0.45;               // hedgerow trees along the lanes: full at 4 px, thinner at continent size
const WATERY = new Set(["carr", "willow", "dead"]);
// clearings: px < 2 (the continent) needs narrow, noisy ones or a wood reads as rows with diamond holes
let CLR = { road: [2.4, 4.5], pos: [10, 19], noise: 4 };
const clearFor = (px) => (px < 2 ? { road: [0.9, 1.6], pos: [4, 9], noise: 9 } : { road: [2.4, 4.5], pos: [10, 19], noise: 4 });

// ---------- species (ramps from the approved patches) ----------
const SP = {
  // the Greenwood, summer (style-greenwood-r2.js)
  oak: { p: R("#1f3c1e", "#2b5225", "#3a692d", "#4d8236", "#669c41", "#85b552", "#a6ca68") },
  beech: { p: R("#28461f", "#376027", "#4b7a2e", "#629436", "#7eae42", "#9dc556", "#bcd676") },
  old: { p: R("#122a19", "#1a3820", "#244826", "#2f5a2d", "#3e6e34", "#53853e", "#6b9b4b") },
  alder: { p: R("#223b26", "#2f4f30", "#3f653b", "#537c47", "#6b9356", "#86aa68") },
  willow: { p: R("#344f2e", "#45663a", "#5a7f48", "#719858", "#8cb06a", "#a8c480"), droop: 1 },
  yew: { p: R("#0f2218", "#16301d", "#1f3f24", "#2a502b", "#386334"), cone: 1 },
  // the Crownlands, late autumn (style-crown-r2.js TREE)
  larch: { p: R("#4a2e16", "#7a4c18", "#ad7420", "#d49a30", "#ecc458"), cone: 1, cw: 0.85 },
  larch2: { p: R("#4c3418", "#7c561c", "#a8822a", "#ccaa3e", "#e6cc66") },
  rbeech: { p: R("#3e1c14", "#622a16", "#8c3e1c", "#b45a26", "#d27e38") },
  aoak: { p: R("#2a2c16", "#40421e", "#5c5a28", "#7c7234", "#9a8c44") },
  pine: { p: R("#141f1a", "#1d2e24", "#2a412e", "#3c583a", "#56704a"), cone: 1 },
  thorn: { p: R("#22161a", "#36242a", "#4e3434", "#684840", "#7e5c4c") },
  dthorn: { p: R("#1e2618", "#2c361e", "#3e4826", "#56602e", "#6e7638") },   // hawthorn on the downs, dark and low
  // the Rimewater (style-rime-r2.js spruce): green tiers, snow on the lit tiers
  spruce: { p: R("#152b28", "#1f3d36", "#2c5446", "#3e6e56"), cone: 1, snow: R("#b3c0dc", "#dde5f3", "#f3f7fc") },
  fir: { p: R("#152b28", "#1f3d36", "#2c5446", "#3e6e56"), cone: 1 },
  // the Hollowfen (style-hollow-wightwood.js)
  falder: { p: R("#1c2418", "#26301e", "#323e24", "#3e4a2a", "#4c5830", "#5a6636") },
  fwillow: { p: R("#1e281a", "#2a3620", "#384628", "#485630", "#5a6838", "#6e7a40", "#868c4a"), droop: 1 },
  fwillowA: { p: R("#2c2c1a", "#3e3c20", "#545028", "#6c6630", "#847a38", "#9a8e44", "#ae9e52"), droop: 1 },
  fbirch: { p: R("#4a3a1a", "#66501e", "#846a26", "#a08430", "#b89c3c", "#ccb24e") },
  dead: { p: R("#36322e", "#4e4a44", "#6a655c", "#888276", "#a49e90", "#beb8a8"), snag: 1 },
};
const SPL = Object.keys(SP), SPI = Object.fromEntries(SPL.map((k, i) => [k, i]));
const SPA = SPL.map((k) => SP[k]);

// the species of one tree: kind x region, stands of one species from a low noise, one tree's own hash on top
function species(kind, reg, x, y, deep, nearW, hr) {
  const st = fbm(x / 26, y / 26, 401, 2), mixr = 0.7 * st + 0.3 * hr;
  if (kind === "dead") return hr < 0.04 ? "falder" : "dead";        // a dead wood: snags, and only now and then a living alder
  if (kind === "carr") {
    if (reg === 3) return mixr < 0.62 ? "alder" : "willow";
    return mixr < 0.55 ? "falder" : mixr < 0.85 ? "fwillow" : "fbirch";
  }
  if (kind === "willow") return reg === 2 ? (hr < 0.5 ? "fwillow" : "fwillowA") : "willow";
  if (kind === "taiga") return reg === 1 ? "spruce" : reg === 0 ? "pine" : reg === 3 ? "yew" : "fir";
  if (kind === "dark") return reg !== 3 ? species("pine", reg, x, y, deep, nearW, hr) : mixr < 0.5 ? "old" : mixr < 0.85 ? "yew" : "oak";   // a dark old wood: old oak and yew
  if (kind === "pine") return reg === 1 ? "spruce" : reg === 0 ? "pine" : reg === 3 ? "yew" : "fir";
  // broadleaf
  if (reg === 1) return "spruce";
  if (reg === 2) return nearW ? (hr < 0.5 ? "fwillow" : "falder") : mixr < 0.5 ? "falder" : mixr < 0.8 ? "fbirch" : "fwillowA";
  if (reg === 0) {   // autumn stands: gold larch, russet beech, olive oak, a dark pine clump, thorn at the edges
    if (hr < 0.06) return "thorn";
    return mixr < 0.3 ? "rbeech" : mixr < 0.45 ? "aoak" : mixr < 0.58 ? "larch2" : mixr < 0.7 ? "larch" : mixr < 0.78 ? "pine" : mixr < 0.9 ? "rbeech" : "aoak";
  }
  if (nearW && hr < 0.6) return hr < 0.3 ? "willow" : "alder";
  // old oak in broad patches deep in a wide wood, never a band following the wood's own middle line
  if (deep > 10 && fbm(x / 34, y / 34, 439, 2) + (hr - 0.5) * 0.2 > 0.6) return "old";
  return mixr < 0.42 ? "oak" : mixr < 0.78 ? "beech" : mixr < 0.88 ? "old" : "yew";
}


// L.darkwood's field: 1 inside `inner`, falling to 0 at the `fade` line, measured across from the inner edge's nearest
// point to the line (so the fade follows the band's own width); a wobble keeps the fade from reading as a ruled stripe
function darkField({ inner, fade }) {
  const near = (pts, x, y, closed) => {
    let best = 1e9, bx = 0, by = 0;
    for (let i = 0, n = pts.length - (closed ? 0 : 1); i < n; i++) {
      const [ax, ay] = pts[i], [cx, cy] = pts[(i + 1) % pts.length], dx = cx - ax, dy = cy - ay;
      const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      const px = ax + u * dx, py = ay + u * dy, d = Math.hypot(x - px, y - py);
      if (d < best) { best = d; bx = px; by = py; }
    }
    return [best, bx, by];
  };
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = inner.length - 1; i < inner.length; j = i++) {
      const [xi, yi] = inner[i], [xj, yj] = inner[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  };
  return (x, y) => {
    if (inside(x, y)) return 1;
    const [dR, qx, qy] = near(inner, x, y, true);
    const F = Math.max(4, near(fade, qx, qy, false)[0]);
    const wob = (fbm(x / 14, y / 14, 447, 2) - 0.5) * 0.5;
    return Math.max(0, Math.min(1, 1 - dR / F + wob * (dR < F ? 1 : 0)));
  };
}
const DARK_SP = (hr) => (hr < 0.5 ? "old" : hr < 0.88 ? "yew" : "oak");

// ---------- the woods, prepared once per world ----------
const PREP = new WeakMap();
let OUTW = null;                    // the wood depthAt last found
function prep(W) {
  let P = PREP.get(W); if (P) return P;
  const L = W.L, G = W.grid;
  const regAt = (x, y) => {
    const i = clamp(Math.floor(x - G.x0), 0, G.w - 1), j = clamp(Math.floor(y - G.y0), 0, G.h - 1), r = W.reg[j * G.w + i];
    return r === 255 ? 3 : r;
  };
  const woods = (L.woods || []).map((w, n) => {
    const poly = Array.isArray(w.pts) && w.pts.length > 2;
    const pts = poly ? smooth(w.pts) : null;
    let bb;
    if (poly) { bb = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of pts) { bb[0] = Math.min(bb[0], x); bb[1] = Math.min(bb[1], y); bb[2] = Math.max(bb[2], x); bb[3] = Math.max(bb[3], y); } }
    else bb = [w.x - w.rx, w.y - w.ry, w.x + w.rx, w.y + w.ry];
    const cx = poly ? (bb[0] + bb[2]) / 2 : w.x, cy = poly ? (bb[1] + bb[3]) / 2 : w.y;
    const reg = regAt(cx, cy), kind = w.kind || DEF_KIND[reg];
    return { n, poly, pts, bb, x: w.x, y: w.y, rx: w.rx, ry: w.ry, kind, reg };
  });
  // the volcano's cone: no trees
  const V = L.volcano ? { x: L.volcano.x, y: L.volcano.y, r: L.volcano.r * 0.8, flows: L.volcano.flows || [] }
    : { x: 228, y: 200, r: 60, flows: [] };
  const pos = Object.values(L.pos || {}).filter((p) => Array.isArray(p));
  // a dark old wood the layout draws by hand (L.darkwood: inner polygon, fade polyline): trees inside are dark,
  // fading to the usual mix at the fade line (t 1 inside, 0 at and beyond the line)
  const dark = L.darkwood ? darkField(L.darkwood) : null;
  // one signed-depth grid for all the woods (DC units a cell, clamped to [-DMAX, 40]) and which wood is deepest,
  // so a point reads its wood with one bilinear lookup instead of walking every polygon
  const DC = 2, DMAX = 34, gx0 = -64, gy0 = -64, gW = Math.ceil((W.size.w + 128) / DC) + 1, gH = Math.ceil((W.size.h + 128) / DC) + 1;
  const dep = new Float32Array(gW * gH).fill(-DMAX), who = new Int16Array(gW * gH).fill(-1);
  for (const w of woods) {
    const i0 = Math.max(0, Math.floor((w.bb[0] - DMAX - gx0) / DC)), i1 = Math.min(gW - 1, Math.ceil((w.bb[2] + DMAX - gx0) / DC));
    const j0 = Math.max(0, Math.floor((w.bb[1] - DMAX - gy0) / DC)), j1 = Math.min(gH - 1, Math.ceil((w.bb[3] + DMAX - gy0) / DC));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = Math.min(40, depthIn(w, gx0 + i * DC, gy0 + j * DC)), k = j * gW + i;
      if (d > dep[k]) { dep[k] = d; who[k] = w.n; }
    }
  }
  const depthAt = (x, y) => {
    const fx = (x - gx0) / DC, fy = (y - gy0) / DC; let i = Math.floor(fx), j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= gW - 1 || j >= gH - 1) { OUTW = null; return -DMAX; }
    const tx = fx - i, ty = fy - j, k = j * gW + i;
    const a = who[k] >= 0 ? who[k] : who[k + 1] >= 0 ? who[k + 1] : who[k + gW] >= 0 ? who[k + gW] : who[k + gW + 1];
    OUTW = a >= 0 ? woods[a] : null;
    return (dep[k] * (1 - tx) + dep[k + 1] * tx) * (1 - ty) + (dep[k + gW] * (1 - tx) + dep[k + gW + 1] * tx) * ty;
  };
  // round 2: the Crownlands | Greenwood blend option and the Eldscarp's signed distance (+ toward the Crownlands)
  const blend = (W.opt && W.opt.blend) || "a";
  const softGC = W.soft && W.soft.length > 2 ? W.soft[2] : null;     // world.js SOFT[2] = greenwood | crown
  const sdAt = typeof W.eldDist === "function" ? (x, y) => W.eldDist(x, y)
    : softGC ? (x, y) => bilG(W, softGC, x, y) : () => NaN;
  // the painted fields: world.js's own (W.fieldAt / W.farmed) when it exposes them, else the same rules here
  const pAng = new Map(), fMask = new Map();
  const angOf = (pi, pj, cx, cy) => {
    const key = pi * 4099 + pj; let a = pAng.get(key); if (a !== undefined) return a;
    let best = null, bd = 60;
    for (const ix of [W.roadIx, W.rivIx]) {
      for (let dy = -48; dy <= 48; dy += 16) for (let dx = -48; dx <= 48; dx += 16) {
        const q = ix.near(cx + dx, cy + dy, 12); if (q && Math.hypot(dx, dy) + q.d < bd) { bd = Math.hypot(dx, dy) + q.d; best = q.s; }
      }
      if (best) break;
    }
    a = best ? Math.atan2(best.by - best.ay, best.bx - best.ax) : 0;
    a = ((a % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2); if (a > Math.PI / 4) a -= Math.PI / 2;
    a += (h2(pi, pj, 549) - 0.5) * 0.12 + (best ? 0 : (h2(pi, pj, 543) - 0.5) * 0.3);
    pAng.set(key, a); return a;
  };
  const fieldOf = typeof W.fieldAt === "function" ? (x, y) => W.fieldAt(x, y) : (x, y) => fieldAt(x, y, angOf);
  const farmedOf = typeof W.farmed === "function" ? (f) => W.farmed(f) : (f) => {
    let m = fMask.get(f.key); if (m !== undefined) return m;
    const x = f.cx, y = f.cy, G = W.grid, ci = clamp(Math.floor(x - G.x0), 0, G.w - 1), cj = clamp(Math.floor(y - G.y0), 0, G.h - 1), kk = cj * G.w + ci;
    m = false;
    if (W.landM[kk] && W.reg[kk] === REG.crown && bilG(W, W.shore, x, y) > 3 && bilG(W, W.H, x, y) - (W.PL ? bilG(W, W.PL, x, y) : 0) < 8
      && Math.hypot(W.NX[kk], W.NY[kk]) < 0.19 && bilG(W, W.wet, x, y) < 0.5) {
      const near = W.roadIx.near(x, y, 45) || W.dRiv[kk] < 35 || (W.towns || []).some((t) => Math.hypot(t.x - x, t.y - y) < 50);
      m = !!near && h2(f.pi * 977, f.key & 1023, 551) < 0.9;
    }
    fMask.set(f.key, m); return m;
  };
  P = { woods, V, pos, regAt, depthAt, blend, sdAt, fieldOf, farmedOf, dark };
  PREP.set(W, P); return P;
}
// signed depth inside one wood (units, + inside)
function depthIn(w, x, y) {
  if (!w.poly) {
    const k = Math.hypot((x - w.x) / w.rx, (y - w.y) / w.ry);
    return (1 - k) * Math.min(w.rx, w.ry);
  }
  const p = w.pts; let inside = false, d = 1e9;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i], [xj, yj] = p[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    const e = dSeg(x, y, xj, yj, xi, yi); if (e < d) d = e;
  }
  return inside ? d : -d;
}
function bilG(W, A, x, y) {
  const G = W.grid, fx = x - G.x0 - 0.5, fy = y - G.y0 - 0.5;
  let i = Math.floor(fx), j = Math.floor(fy); const tx = fx - i, ty = fy - j;
  if (i < 0) i = 0; if (j < 0) j = 0; if (i > G.w - 2) i = G.w - 2; if (j > G.h - 2) j = G.h - 2;
  const k = j * G.w + i;
  return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + G.w] * (1 - tx) + A[k + G.w + 1] * tx) * ty;
}
// the wood at a point: { dens 0..1 (how likely a tree stands here), kind, reg, deep (units inside) }
const OUT = { dens: 0, kind: "", reg: 3, deep: 0, nearW: false, open: 0, sp: null, bent: 0, small: 0, snowOk: 0 };   // snowOk: a Rime taiga wood's tree, planted on snow   // open: a Rime scatter tree (never on snow)
function woodAt(W, P, x, y, rv = -1) {
  OUT.dens = 0; OUT.deep = -99; OUT.open = 0; OUT.sp = null; OUT.bent = 0; OUT.small = 0; OUT.snowOk = 0;
  // far from every wood only a lone tree, a fen ribbon or a Rime scatter tree can stand: a candidate already above
  // that bound stops here, cheaply
  const best = P.depthAt(x, y), bw = OUTW;
  const sd = P.sdAt(x, y);                              // signed distance from the Eldscarp (+ Crownlands), NaN far off
  if (best < -30 && !(Math.abs(sd) < 130)) {
    let bound = LONE_MAX;
    if (bilG(W, W.regW[REG.crown], x, y) > 0.01) bound = Math.max(bound, HEDGE_MAX);
    if (bilG(W, W.regW[REG.hollow], x, y) > 0.01) bound = Math.max(bound, RIBBON_MAX);
    if (bilG(W, W.regW[REG.rime], x, y) > 0.01) bound = Math.max(bound, TAIGA_MAX);
    if (rv >= bound) return OUT;
  }
  const reg = regionOf(W, P, x, y, sd); OUT.reg = reg;
  if (!(reg < TREELINE.length)) return OUT;             // Ashcrown and any region without a tree line: no trees
  OUT.kind = bw && best > -45 ? bw.kind : DEF_KIND[reg];
  const watery = WATERY.has(OUT.kind);
  const dw = bilG(W, W.dRiv, x, y);
  OUT.nearW = dw < 6;
  let dens, dn;
  if (watery) {
    // carr, willow and the dead wood grow along the channels: RIBBONS by distance to water; the polygon only a loose gate
    dn = best + (fbm(x / 24, y / 24, 431, 3) - 0.5) * 45;
    const gate = sstep(-12, 6, dn), rib = sstep(16, 3, dw + (vn(x / 7, y / 7, 432) - 0.5) * 6);
    dens = rib * (0.35 + 0.85 * fbm(x / 11, y / 11, 433, 3)) * (0.25 + 0.75 * gate);
    if (reg === REG.hollow) dens = Math.max(dens * (gate > 0.02 ? 1 : 0), RIBBON_MAX * rib * sstep(0.4, 0.66, fbm(x / 30, y / 30, 434, 2)));
    if (OUT.kind === "dead") dens *= 0.5;                // the dead wood stands open: snags over black water and peat
  } else {
    // the broken edge: a broad wander and a fine fray
    dn = best + (fbm(x / 20, y / 20, 411, 3) - 0.5) * 28 + (fbm(x / 6, y / 6, 417, 2) - 0.5) * 7;
    if (dn > 0) {
      dens = sstep(0, EDGE, dn) * 0.88 + 0.12;
      const gl = fbm(x / 22, y / 22, 413, 3);              // glades inside a big wood
      dens *= 1 - 0.85 * sstep(0.66, 0.74, gl) * sstep(4, 12, dn) * (P.dark ? 1 - P.dark(x, y) : 1);   // no glades in the hand-drawn dark wood
    } else dens = 0.22 * Math.exp(dn / 3);               // the scatter beyond the edge
    if (sd === sd) {
      const bl = P.blend, gate = clamp(1 - 1.6 * bilG(W, W.regW[REG.hollow], x, y));   // fades out toward the fen
      if (bl === "b") {
        // THE WOODED SCARP: one continuous forest belt along the Eldscarp, its middle a little up on the plateau side
        const mid = 8 + (fbm(x / 60, y / 60, 441, 2) - 0.5) * 26, half = 24 + 14 * fbm(x / 45, y / 45, 442, 2);
        const bd = (half - Math.abs(sd - mid)) * gate - (gate < 1 ? (1 - gate) * 40 : 0);
        const bdn = bd + (fbm(x / 20, y / 20, 411, 3) - 0.5) * 16 + (fbm(x / 6, y / 6, 417, 2) - 0.5) * 6;
        if (bdn > dn) {
          dn = bdn; OUT.kind = "broadleaf";
          dens = bdn > 0 ? (sstep(0, EDGE, bdn) * 0.88 + 0.12) * (1 - 0.8 * sstep(0.68, 0.76, fbm(x / 22, y / 22, 413, 3)) * sstep(4, 12, bdn)) : 0.22 * Math.exp(bdn / 3);
        }
      } else if (bl === "c") {
        // THE DOWNS: a pale band of heath; the Eldwood stays at the scarp's foot, thorn clumps and wind-bent trees up top
        const lo = -32 + (fbm(x / 50, y / 50, 443, 2) - 0.5) * 20, hi = 52 + (fbm(x / 50, y / 50, 444, 2) - 0.5) * 30;
        const downs = sstep(lo - 4, lo + 6, sd) * sstep(hi + 6, hi - 4, sd) * gate;
        if (downs > 0) {
          dens *= 1 - 0.98 * downs;
          // thorn in a few tight clumps (a slow noise peaks), and now and then a lone wind-bent tree
          const clump = sstep(0.67, 0.75, fbm(x / 15, y / 15, 445, 3));
          const td = downs * (0.85 * clump + 0.008);
          if (td > dens) { dens = td; OUT.sp = clump > 0.15 || h2(Math.floor(x * 5), Math.floor(y * 5), 446) < 0.5 ? "dthorn" : null; OUT.bent = 1; OUT.small = 1; dn = -1; }
        }
      } else {
        // THE GRADED BELT: hedgerow trees and small copses, thickest on the plateau, thinning westward into the meadow
        const w = sstep(-120, 30, sd) * gate;
        if (w > 0) {
          const copse = 0.5 * sstep(0.62, 0.76, fbm(x / 12, y / 12, 447, 3)) * w;
          if (copse > dens) { dens = copse; }
          const f = P.fieldOf(x, y), hd = HEDGE_P * w * sstep(0.7, 0.3, f.lane) * (sd < 0 ? 0.8 : 0);
          if (hd > dens) { dens = hd; OUT.small = 1; }
        }
      }
    }
    // the Crownlands' farm country: hedgerow trees along the field blocks' lanes and copses at the corners
    if (reg === REG.crown && dn <= 0) {
      const f = P.fieldOf(x, y);
      const fm = P.farmedOf(f);
      if (fm && dn < -4) dens = 0;                     // a farmed block keeps its open field: trees only in its hedges
      if ((f.lane < 0.9 || f.hedge < 0.6) && fm) {
        // trees stand in the hedge between blocks (most), and now and then in a strip's hedge
        const hd = HEDGE_P * Math.max(1.35 * sstep(0.8, 0.25, f.lane), 0.45 * sstep(0.6, 0.2, f.hedge)) * (0.6 + 0.8 * h2(f.key & 65535, 3, 448));
        if (hd > dens) { dens = hd; OUT.small = 1; }
      }
      const copse = fm ? 0 : 0.7 * sstep(0.7, 0.78, fbm(x / 16, y / 16, 449, 3));   // copses between the farms, tight
      if (copse > dens) dens = copse;
    }
    // lone trees and small copses in the open: gathered where a slow noise runs high, almost none elsewhere
    dens = Math.max(dens, LONE[reg] * (0.15 + 10 * sstep(0.64, 0.8, fbm(x / 16, y / 16, 414, 3))));
    // the Rimewater: a thin taiga scatter on any low ground under the tree line, thicker in the valleys
    if (reg === REG.rime && dn <= 0) {
      dens = Math.max(dens, TAIGA_MAX * sstep(0.42, 0.72, fbm(x / 14, y / 14, 435, 3)) * sstep(22, 4, dw));
      OUT.kind = "taiga"; OUT.open = 1;
    }
  }
  OUT.deep = dn;
  if (rv >= dens) return OUT;                            // the exclusions only lower it: a candidate already out stops here
  // exclusions
  const shore = bilG(W, W.shore, x, y); if (shore < 1.2) return OUT;
  // the tree line counts height over the region's own plain (the plateau's lift W.PL taken off, as settle.js does)
  const h = bilG(W, W.H, x, y) - (W.opt?.plateau && W.PL ? bilG(W, W.PL, x, y) : 0), tl = treeLine(W, reg) + (vn(x / 9, y / 9, 415) - 0.5) * 3;
  if (h > tl) return OUT;
  dens *= sstep(tl, tl - 2.5, h);                        // thinning to the tree line
  const nx = bilG(W, W.NX, x, y), ny = bilG(W, W.NY, x, y), nz = Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny));
  const sl = Math.sqrt(nx * nx + ny * ny) / nz; if (sl > 1.15) return OUT;
  dens *= sstep(1.15, 0.7, sl);
  if (!watery) dens *= sstep(CLEAR_WATER[0], CLEAR_WATER[1], dw);
  else if (dw < 0.4) return OUT;
  const cr = CLR.road, cp = CLR.pos, cn = CLR.noise;
  const rq = W.roadIx.near(x, y, cr[1] + 0.5);
  if (rq) dens *= sstep(cr[0], cr[1], rq.d + (vn(x / 3, y / 3, 436) - 0.5) * cn * 0.5);
  for (const p of P.pos) {
    const dx = x - p[0], dy = y - p[1]; if (dx * dx + dy * dy > (cp[1] + cn) ** 2) continue;
    dens *= sstep(cp[0], cp[1], Math.hypot(dx, dy) + (vn(x / 4, y / 4, 416) - 0.5) * cn);
  }
  const V = P.V; if (Math.hypot(x - V.x, y - V.y) < V.r) return OUT;
  for (const f of V.flows) for (let i = 0; i + 1 < f.pts.length; i++) {
    const a = f.pts[i], b = f.pts[i + 1]; if (dSeg(x, y, a[0], a[1], b[0], b[1]) < (f.w || 6) * 1.2) return OUT;
  }
  if (typeof W.noTrees === "function" && W.noTrees(x, y)) return OUT;
  // snow-laden spruce belongs ON the snow inside a Rimewater taiga / pine wood; the open scatter keeps off it
  OUT.snowOk = reg === REG.rime && !OUT.open && (OUT.kind === "taiga" || OUT.kind === "pine") ? 1 : 0;
  if (!OUT.snowOk && typeof W.snowAt === "function" && W.snowAt(x, y)) return OUT;
  OUT.dens = clamp(dens);
  return OUT;
}
// the region a tree belongs to. Greenwood | Crownlands mix by the blurred region weights with per-tree jitter, so the
// summer and autumn trees interleave through a band ~40 units wide (no fringe of autumn trees along the line);
// elsewhere the hard region at a wandering point.
const BLEND_W = { a: 90, b: 30, c: 45 };   // half-width of the summer | autumn mix across the Eldscarp, per option
function regionOf(W, P, x, y, sd = NaN) {
  // round 4 (plateau c): the Eldbourne's vale is green country, its trees the Greenwood's
  // round 5: down to the first step (still lowland) the vale's trees stay green
  if (W.valeG && bilG(W, W.valeG, x, y) > -4 + (h2(Math.floor(x * 3), Math.floor(y * 3), 757) - 0.5) * 16) return REG.greenwood;
  if (W.valeG && bilG(W, W.valeG, x, y) > -45 && bilG(W, W.PL, x, y) < 3 + (h2(Math.floor(x * 3), Math.floor(y * 3), 758) - 0.5) * 2) return REG.greenwood;
  const r0 = P.regAt(x, y);
  if ((r0 === REG.greenwood || r0 === REG.crown) && sd === sd) {
    // across the Eldscarp: autumn grows from none to all over the option's band, a slow wander and a per-tree jitter
    const w0 = BLEND_W[P.blend] || 90, s = sd + (fbm(x / 40, y / 40, 437, 2) - 0.5) * w0 * 0.9;
    if (Math.abs(s) < w0 * 1.4) {
      const f = sstep(-w0, w0, s) + (h2(Math.floor(x * 3), Math.floor(y * 3), 438) - 0.5) * 0.3;
      return f > 0.5 ? REG.crown : REG.greenwood;
    }
    return s > 0 ? REG.crown : REG.greenwood;
  }
  if (r0 === REG.greenwood || r0 === REG.crown) {
    const wc = bilG(W, W.regW[REG.crown], x, y), wg = bilG(W, W.regW[REG.greenwood], x, y);
    if (wc > 0.02 && wg > 0.02) {
      const f = wc / (wc + wg) + (fbm(x / 16, y / 16, 437, 2) - 0.5) * 0.5 + (h2(Math.floor(x * 3), Math.floor(y * 3), 438) - 0.5) * 0.35;
      return f > 0.5 ? REG.crown : REG.greenwood;
    }
    return r0;
  }
  return P.regAt(x + (fbm(x / 18, y / 18, 418, 2) - 0.5) * 30, y + (fbm(x / 18, y / 18, 419, 2) - 0.5) * 30);
}
const treeLine = (W, r) => (typeof W.treeLine === "function" ? Math.min(W.treeLine(r), TREELINE[r] + 4) : TREELINE[r]);

// ---------- the layer ----------
function woodsLayer(S, W) {
  const P = prep(W); CLR = clearFor(S.px); HEDGE_P = S.px >= 3 ? 0.45 : S.px >= 2 ? 0.25 : 0.07;
  const { gw, gh, px, sun } = S, L = sun.L, NR = S.north || 0;   // NR: grid rows kept north of the window (row j <-> art row j - 1 - NR)
  // crown size: ~5 art px at 4 px a unit, ~3 at 1 px (units)
  const base = 1.3 * Math.pow(4 / Math.max(0.5, px), 0.55), cell = base * 1.05;
  const M = Math.ceil((base * 3.2 + 3) * px) + 2;                 // the buffer's margin (samples)
  const bw = gw + 2 * M, bh = gh + 2 * M, BN = bw * bh;
  const bx = (I) => S.xs(I - M), by = (J) => S.ys(J - M);       // buffer cell -> world
  const CH = new Float32Array(BN).fill(-1), CT = new Int32Array(BN).fill(-1), CU = new Float32Array(BN);
  const trees = [];                                              // [x, y, r, sp, hTop]
  const X0 = bx(0) - base * 2, Y0 = by(0) - base * 2, X1 = bx(bw - 1) + base * 2, Y1 = by(bh - 1) + base * 2;
  for (const c of scatter(cell, 4207, X0, Y0, X1, Y1, 1)) {
    const w = woodAt(W, P, c.x, c.y, c.r); if (!(c.r < w.dens)) continue;
    const hr = h2(c.i, c.j, 4219), hs = h2(c.i, c.j, 4231);
    let sp = w.sp || species(w.kind, w.reg, c.x, c.y, w.deep, w.nearW, hr);
    if (P.dark && w.reg === 3 && !w.sp && !WATERY.has(w.kind)) { const t = P.dark(c.x, c.y); if (t > 0 && h2(c.i, c.j, 4243) < t) sp = DARK_SP(hr); }
    // deep wood grows bigger; edge and lone trees smaller
    const r = base * (0.66 + 0.8 * hs * hs) * (w.deep > 8 ? 1.12 : w.deep > 0 ? 1 : 0.85) * (w.small ? 0.75 : 1);
    // the wood's own mass: crowns stand taller toward its heart, so the whole wood is lit as one body
    const mass = base * 1.6 * sstep(0, 16, w.deep) * (0.8 + 0.4 * fbm(c.x / 10, c.y / 10, 422, 2));
    trees.push([c.x, c.y, r, SPI[sp], (c.i * 73856093) ^ (c.j * 19349663), mass, w.open, w.bent, w.snowOk]);
  }
  // rasterise crowns (snags apart)
  const snags = [];
  for (let t = 0; t < trees.length; t++) {
    const [tx, ty, r, si, seed] = trees[t], sp = SPA[si];
    if (sp.snag) { snags.push(t); continue; }
    const rr = (k) => h2(seed, k, 4243);
    const lobes = [];
    if (sp.cone) lobes.push([0, -0.15 * r, (sp.cw || 0.62) * r, 1.25 * r, 0]);          // a pointed spire, taller than wide
    else {
      lobes.push([0, 0.05 * r, 0.8 * r, 0.8 * r * (sp.droop ? 1.25 : 1), 0.3 * r]);
      const n = r > base ? 4 : 3, a0 = rr(1) * 6.283;
      for (let k = 0; k < n; k++) {
        const a = a0 + (k * 6.283) / n + rr(k + 2) * 0.6, lr = r * (0.48 + rr(k + 9) * 0.16);
        lobes.push([Math.cos(a) * r * 0.48, Math.sin(a) * r * 0.4 - r * 0.08, lr, lr * (sp.droop ? 1.3 : 1), rr(k + 17) * r * 0.25]);
      }
    }
    if (trees[t][7]) for (const l of lobes) { l[0] += 0.35 * r + (l[1] < 0 ? 0.25 * r : 0); l[3] *= 0.8; }   // wind-bent: crown blown east, low
    const hb = rr(30) * 0.4 * r + trees[t][5];
    const I0 = Math.floor((tx - r * 1.2 - S.x0) * px) + 1 + M, I1 = Math.ceil((tx + r * 1.8 - S.x0) * px) + 1 + M;
    const J0 = Math.floor((ty - r * 1.6 - S.y0) * px) + 1 + NR + M, J1 = Math.ceil((ty + r * 1.3 - S.y0) * px) + 1 + NR + M;
    for (let J = Math.max(0, J0); J <= Math.min(bh - 1, J1); J++) for (let I = Math.max(0, I0); I <= Math.min(bw - 1, I1); I++) {
      const x = bx(I), y = by(J), dx = x - tx, dy = y - ty; let h = -1;
      for (const l of lobes) {
        const ex = (dx - l[0]) / l[2], ey = (dy - l[1]) / l[3], d2 = ex * ex + ey * ey; if (d2 >= 1) continue;
        const v = sp.cone ? hb + l[4] + 1.6 * r * (1 - Math.sqrt(d2)) : hb + l[4] + l[2] * Math.sqrt(1 - d2) * 1.1;
        if (v > h) h = v;
      }
      const k = J * bw + I;
      if (h > CH[k]) { CH[k] = h; CT[k] = t; CU[k] = dy / r; }
    }
  }
  // clear the canopy off the road (its edge may overhang a little) and off the water
  for (let J = 0; J < bh; J++) for (let I = 0; I < bw; I++) {
    const k = J * bw + I; if (CH[k] < 0) continue;
    const x = bx(I), y = by(J);
    if (bilG(W, W.shore, x, y) < 0.6 || bilG(W, W.dRiv, x, y) < 0.45) { CH[k] = -1; continue; }
    const rq = W.roadIx.near(x, y, 2); if (rq && rq.d < (px < 2 ? 1.1 : 1.7)) CH[k] = -1;
  }
  // shade, line, shadow -> the sample grid
  const thr = 0.6 * base, aw = L[0] < 0 ? 1 : -1;              // aw: +1 when the away (shaded) side is +x
  const sdx = sun.dir[0], sdy = sun.dir[1], slope = Math.max(0.35, sun.slope);
  // the crowns stand up (their height added to the ground's) only when the bake grid keeps rows NORTH of the window
  // (S.north): without them a crown's skyline line at a window's top edge differs from its neighbour's (a seam)
  const lift = (S.north || 0) >= Math.ceil(4 * base * CANOPY_LIFT * LIFT * px) + 3 ? CANOPY_LIFT : 0;
  const ink = INK, g = (I, J) => (I < 0 || J < 0 || I >= bw || J >= bh ? -1 : CH[J * bw + I]);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const k = j * gw + i; if (S.kind[k] !== 0 || !S.land[k]) continue;
    const I = i + M, J = j + M, ax = S.AX + i - 1, ay = S.AY + j - 1;
    let h = CH[J * bw + I];
    // the ground painter's per-pixel "no tree here"; a taiga wood's spruce may stand on plain snow (not ice, not a steep face)
    if (h >= 0 && S.noTree && S.noTree[k] && !(trees[CT[J * bw + I]][8] && S.snow && S.snow[k] && !(S.glac && S.glac[k] > 0) && S.slope[k] < 0.9)) h = -1;
    if (h >= 0 && S.snow && S.snow[k] && trees[CT[J * bw + I]][6]) h = -1;   // the Rime's open scatter keeps off snow
    if (h < 0) {
      // the cast shadow: look toward the sun for a crown standing high enough to shade this ground
      let sh = 0;
      for (let s = 1; s <= 3; s++) {
        const dist = (base * 1.2 * s) / 3, hh = g(Math.round(I + sdx * dist * px), Math.round(J + sdy * dist * px));
        if (hh > dist * slope * 0.9 + 0.1) { sh = 1; break; }
      }
      if (sh) { const o = k * 3; const c = tint([S.rgb[o], S.rgb[o + 1], S.rgb[o + 2]], 0.36, ink); S.rgb[o] = c[0]; S.rgb[o + 1] = c[1]; S.rgb[o + 2] = c[2]; }
      continue;
    }
    const t = CT[J * bw + I], sp = SPA[trees[t][3]];
    const hl = g(I - 1, J), hr = g(I + 1, J), hu = g(I, J - 1), hd = g(I, J + 1);
    const e = 0.9 * base;                                       // an edge falls this far
    const gx = ((hr < 0 ? h - e : hr) - (hl < 0 ? h - e : hl)) * px / 2, gy = ((hd < 0 ? h - e : hd) - (hu < 0 ? h - e : hu)) * px / 2;
    const nl = Math.hypot(gx, gy, 1.3), lt = (-gx * L[0] - gy * L[1] + 1.3 * L[2]) / nl;
    let v = 0.02 + 0.85 * lt + (vn(ax / 2.2, ay / 2.2, 421) - 0.5) * 0.28 - (CU[J * bw + I] > 0.5 ? 0.1 : 0);
    if (sp.droop && ((ax + (trees[t][4] & 3)) % 3 === 0)) v -= 0.12;
    let c = pick(sp.p, v, ax, ay);
    // snow on the lit tiers of a spruce: every third row from its top, and the top
    if (sp.snow) {
      const tier = ((Math.floor((CU[J * bw + I] + 2) * px * 0.9)) % 3 + 3) % 3;
      if (v > 0.45 && (tier === 0 || v > 0.8)) c = pick(sp.snow, v, ax, ay);
    }
    const away = aw > 0 ? hr : hl, toward = aw > 0 ? hl : hr;
    if (hd < 0 || away < 0) c = mix(c, ink, 0.58);                                   // the wood's edge: the tinted line
    else if (hd < h - thr || away < h - thr * 1.3) c = mix(c, ink, 0.26);             // a crown over a lower one
    else if (hu < 0 || toward < 0 || hu < h - thr * 1.4) c = mix(c, sp.p[sp.p.length - 1], 0.28);
    c = grade(c, clamp(lt * 1.15), sun);                  // the hour's colour, as the ground takes it
    const o = k * 3; S.rgb[o] = c[0]; S.rgb[o + 1] = c[1]; S.rgb[o + 2] = c[2];
    if (lift) S.h[k] += h * lift;
  }
  // the dead wood: grey snags, a short standing stroke (drawn up the screen) and a limb, lit on the sun's side
  const sl = Math.max(2, Math.min(8, Math.round(px * 1.6 + 1)));
  for (const t of snags) {
    const [tx, ty, r, si, seed] = trees[t], sp = SPA[si];
    const i0 = Math.round((tx - S.x0) * px) + 1, j0 = Math.round((ty - S.y0) * px) + 1 + NR;
    const len = Math.round(sl * (0.7 + 0.6 * h2(seed, 1, 4251)));
    for (let s = 0; s < len; s++) {
      const i = i0, j = j0 - s; if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
      const k = j * gw + i; if (S.kind[k] !== 0 || !S.land[k]) continue;
      const c = s === 0 ? sp.p[0] : pick(sp.p, 0.62 - s * 0.06, S.AX + i - 1, S.AY + j - 1);
      const o = k * 3; S.rgb[o] = c[0]; S.rgb[o + 1] = c[1]; S.rgb[o + 2] = c[2];
      // a thick bole at 2+ px a unit: its shaded side one px away from the sun
      const i2 = i + aw; if (px >= 2 && s < len - 1 && i2 >= 0 && i2 < gw) {
        const k2 = j * gw + i2; if (S.kind[k2] === 0 && S.land[k2]) { const c2 = sp.p[s === 0 ? 0 : 1], o2 = k2 * 3; S.rgb[o2] = c2[0]; S.rgb[o2 + 1] = c2[1]; S.rgb[o2 + 2] = c2[2]; }
      }
    }
    const side = h2(seed, 2, 4253) < 0.5 ? -1 : 1, li = i0 + side, lj = j0 - Math.max(1, len - 2);
    if (len > 2 && li >= 0 && lj >= 0 && li < gw && lj < gh) {
      const k = lj * gw + li; if (S.kind[k] === 0 && S.land[k]) { const c = sp.p[side === -aw ? 4 : 2], o = k * 3; S.rgb[o] = c[0]; S.rgb[o + 1] = c[1]; S.rgb[o + 2] = c[2]; }
    }
    // the wet dark ground round its foot
    for (let dj = 0; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = i0 + di, j = j0 + 1 + dj; if (i < 0 || j < 0 || i >= gw || j >= gh || (dj === 1 && di !== 0)) continue;
      const k = j * gw + i; if (S.kind[k] === 0 && S.land[k]) { const o = k * 3, c = tint([S.rgb[o], S.rgb[o + 1], S.rgb[o + 2]], 0.28, INK); S.rgb[o] = c[0]; S.rgb[o + 1] = c[1]; S.rgb[o + 2] = c[2]; }
    }
    // its little shadow away from the sun
    const si2 = i0 - Math.sign(sdx || 1), sj2 = j0 + 1;
    if (si2 >= 0 && sj2 >= 0 && si2 < gw && sj2 < gh) {
      const k = sj2 * gw + si2; if (S.kind[k] === 0 && S.land[k]) { const o = k * 3, c = tint([S.rgb[o], S.rgb[o + 1], S.rgb[o + 2]], 0.3, INK); S.rgb[o] = c[0]; S.rgb[o + 1] = c[1]; S.rgb[o + 2] = c[2]; }
    }
  }
}

// Registers itself on import; a page whose world.js may have been re-served by the dev server (a `?t=` copy is a
// SECOND module with its own registry) should also call install(M) with the world module it paints with.
register("woods", woodsLayer, "roads");
export function install(M) { M.register("woods", woodsLayer, "roads"); }
export { woodsLayer };

// (2026-12-20, the PixelLab guides: worldmap-guide.html) the wood's density and kind at a point, from the same rule the
// woods layer plants by, so a guide marks forest exactly where the painted map grows it. Read-only; paints nothing.
export function woodGuide(W, x, y) {
  const w = woodAt(W, prep(W), x, y);
  const P = prep(W), dk = P.dark && w.reg === 3 ? P.dark(x, y) : 0;
  return { dens: w.dens, kind: dk >= 0.5 ? "dark" : w.kind || DEF_KIND[w.reg] || "broadleaf" };
}
