// ROUND 1 OF THE RIMEWATER OVERHAUL, panel 5: WILD (art/briefs/overhaul-rime-round1.md). Concept only: nothing in src/ imports this.
// The head below (to the ===== line) is COPIED from src/render/overhaul/iron/tree-art.js (the approved treatment-4 crown /
// bark / welded trunk machinery, itself the Greenwood's); only the import paths changed.
import { Pix, mat, flat, toCanvas } from "/src/render/pix/pix.js";
import { DAY, spriteSun } from "/src/data/sun.js";
import { sunRim } from "/src/render/sceneryday.js";
export { standRing } from "/src/render/overhaul/treeart.js";

export const rng = (seed) => { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
export const h2 = (x, y, s) => { let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// treatment 4, "broken canopy" (the owner's pick, round 5): split, leaf cell, edge, terminator band, separation rim,
// flecks in light / shade, bough gaps, sky holes, share of the lit outline dropped, the underside pushed down
const T4 = { split: 2, leaf: 3, edge: 3.5, band: 0.15, sep: 1, dither: 0, fleck: 0.16, shade: 0.1, all: 0, gaps: 0.15, sky: 0.08, broken: 0.4, core: 1 };
// the willow's own (the concept's strand willow was approved under treatment 3; its strands take no treatment)
const T3 = { split: 1, leaf: 3.5, edge: 3, band: 0.1, sep: 1, dither: 0, fleck: 0.07, shade: 0.04, all: 0, gaps: 0.1, sky: 0.03, broken: 0.55, core: 1 };

// summer (the concept's PAL.summer)
export const PAL = { bark: "#6e4a30", birchBark: "#e2ddcc", mark: "#3a3034", moss: "#6f8f3a", pine: "#3d7650", pine2: "#356a48", willow: "#88ae4a",
  oak: ["#5c9a3c", "#4f8f3e", "#64a040"], beech: "#5a9440", birch: "#8ab846", haw: "#5f9a40", blossom: "#f4eee4", hawBloom: 0.35 };

// the sun as the sculptor sees it (noon: the sculptor's own default)
const sunL = () => { const S = spriteSun(false) || [-0.6, -0.62, 0.5], l = Math.hypot(S[0], S[1], S[2]); return [S[0] / l, S[1] / l, S[2] / l]; };
const TH = [0.06, 0.5, 0.86];
const nearTH = (v) => Math.min(Math.abs(v - TH[0]), Math.abs(v - TH[1]), Math.abs(v - TH[2]));
const tone = (v) => (v > TH[0]) + (v > TH[1]) + (v > TH[2]);

function geom(M, px, py) {
  if (M.tier) {
    const t = clamp((py - M.top) / (M.hem - M.top), 0, 1), w = M.hw * (0.12 + 0.88 * Math.pow(t, 0.8)) + 1;
    const u = (px - M.x) / w;
    let d = Math.abs(u);
    if (py < M.top) d = 9;
    if (py > M.hem - 2) d = Math.max(d, 1 + (py - M.hem + 2) / 3 - Math.cos(u * 4) * 0.25);
    const nx = clamp(u, -1, 1) * 0.72, ny = -0.5 + 0.95 * t * t, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
    return { d, nx, ny, nz, v: t };
  }
  const u = (px - M.x) / M.rx, v = (py - M.y) / M.ry, d = Math.hypot(u, v), dm = Math.min(d, 0.97), nz = Math.sqrt(1 - dm * dm);
  return { d, nx: (u / Math.max(d, 1e-3)) * dm, ny: (v / Math.max(d, 1e-3)) * dm, nz, v };
}
const bbox = (M) => M.tier ? [M.x - M.hw - 6, M.top - 4, M.x + M.hw + 6, M.hem + 6] : [M.x - M.rx - 6, M.y - M.ry - 6, M.x + M.rx + 6, M.y + M.ry + 6];

function splitMass(M, n) {
  if (n <= 1 || M.tier) return [M];
  return [{ ...M, x: M.x - M.rx * 0.32, y: M.y + M.ry * 0.08, rx: M.rx * 0.72, ry: M.ry * 0.8, z: M.z },
    { ...M, x: M.x + M.rx * 0.3, y: M.y - M.ry * 0.12, rx: M.rx * 0.72, ry: M.ry * 0.8, z: M.z + 1 }];
}

// one leaf mass through the treatment (the concept's crown(), cascades dropped: the strand willow has none)
function crown(P, M, T, seed, L) {
  const cl = T.leaf, mn = M.tier ? Math.max(4, M.hw * 0.6) : Math.min(M.rx, M.ry), ebD = T.edge / mn;
  const sx = M.sx || 0;
  const ctr = (ix, iy) => [(ix + 0.1 + 0.8 * h2(ix, iy, seed)) * cl, (iy + 0.1 + 0.8 * h2(iy, ix, seed + 7)) * cl];
  const [x0, y0, x1, y1] = bbox(M);
  const dot = (g) => g.nx * L[0] + g.ny * L[1] + g.nz * L[2];
  for (let j = Math.floor(y0 + P.oy); j <= Math.ceil(y1 + P.oy); j++) for (let i = Math.floor(x0 + P.ox); i <= Math.ceil(x1 + P.ox); i++) {
    const px = i + 0.5 - P.ox, py = j + 0.5 - P.oy, g = geom(M, px, py);
    if (g.d > 1 + ebD) continue;
    const TX = px - sx, TY = py, gx = Math.floor(TX / cl), gy = Math.floor(TY / cl);
    let f1 = 1e9, f2 = 1e9, bx = 0, by = 0, cx = 0, cy = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      const [qx, qy] = ctr(gx + a, gy + b), dd = Math.hypot(TX - qx, TY - qy);
      if (dd < f1) { f2 = f1; f1 = dd; by = qy; bx = qx + sx; cx = gx + a; cy = gy + b; } else if (dd < f2) f2 = dd;
    }
    const gc = geom(M, bx, by), cellH = h2(cx, cy, seed + 3);
    const edge = g.d > 1 - ebD;
    if (edge && !(gc.d < 1 + ebD * (0.15 + 0.7 * cellH) - ebD * 0.4 && f1 < cl * (0.5 + 0.2 * cellH))) continue;
    const G = 6.5 * (T.gapG || 1), hx = Math.floor((px - sx) / G), hy = Math.floor(py / G), hc = h2(hx, hy, seed + 21);
    const hcx = (hx + 0.5) * G + sx, hcy = (hy + 0.5) * G, hd = Math.hypot((px - hcx) / G, (py - hcy) / (G * 0.8));
    if (!M.tier && !M.noGaps && T.gaps && g.v > 0.05 && g.d < 0.8 && hc < T.gaps && hd < 0.42) continue;
    if (!M.tier && !M.noGaps && T.sky && g.d > 0.62 && g.d < 0.92 && hc > 1 - T.sky && hd < 0.36) continue;
    let n = g, bias = M.bias || 0;
    const v = dot(g), vc = dot(gc), t = tone(v), tc = tone(vc);
    const sepPx = (f2 - f1) < 1.05 && (px - bx) + (py - by) > 0;
    const lipPx = (px - bx) + (py - by) < -cl * 0.45;
    if (T.band && nearTH(vc) < T.band) {
      n = gc;
      if (sepPx && T.sep) bias -= 1;
      else if (lipPx && tc >= 2 && cellH < 0.5) bias += 1;
    } else if (edge && T.sep) {
      n = gc; if (sepPx) bias -= 1;
    } else if (T.fleck && t >= 3 && cellH < T.fleck) {
      n = gc; if (sepPx) bias -= 1;
    } else if (T.shade && t <= 1 && cellH < T.shade) {
      n = gc; if (lipPx) bias += 1;
    } else if (edge) n = gc;
    if (M.tier && py > M.hem - 3.5 && g.d < 1.2) bias -= (py > M.hem - 1.5 ? 2 : 1);
    if (T.core && g.v > 0.25 && !M.tier) bias -= T.core * clamp((g.v - 0.25) * 2.4, 0, 1) * (g.d < 0.85 ? 1 : 0.5);
    if (sx || P._sxm) (P._sxm ||= new Int8Array(P.w * P.h))[j * P.w + i] = sx;
    P._put(i, j, M.m, M.z + g.nz * 8, n.nx, n.ny, n.nz, { bias, edge: true }, (1 - g.d) * mn);
  }
}

function bark(P, pts, radii, m, z, o = {}) {
  P.part();
  P.limb(pts, radii, m, z, { zb: o.zb ?? z, weld: o.weld ?? 3, weldRoot: o.weldRoot ?? (Array.isArray(radii) ? radii[0] : radii) * 2.2, noSeam: true });
  if (o.strokes !== false) for (let s = 0; s + 1 < pts.length; s++) {
    const [ax, ay] = pts[s], [bx, by] = pts[s + 1], r = Array.isArray(radii) ? radii[s] : radii;
    if (r < 2.5) continue;
    for (let k = -1; k <= 1; k += 2) P.toneLine(ax + k * r * 0.35, ay, bx + k * r * 0.3, by, -1);
  }
}

// the sprite: build, resolve, break the lit outline, the low sun's warmth and warm edge. Also returns the LEAF
// mask (leaf pixels and the outline beside them) and its box, for the see-through crown (trees.js)
let LEAFM = new Set();
export function sprite(w, h, foot, T, build) {
  LEAFM = new Set();
  const P = new Pix(w, h, Math.floor(w / 2), h - foot);
  build(P);
  const R = P.resolve({ line: "tint", keepLv: true });
  const d = R.data, ring = P._ring, lv = P._lv;
  if (T && T.broken) {
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) {
      const k = j * w + i;
      if (!ring[k]) continue;
      let lit = false, sq = 0;
      for (const q of [k + 1, k + w, k - 1, k - w]) if (P.m[q] >= 0 && LEAFM.has(P.m[q]) && lv[q] >= 3 && !ring[q]) { lit = true; sq = P._sxm ? P._sxm[q] : 0; }
      if (lit && h2((i - sq) >> 1, j >> 1, 91) <= T.broken) d[k * 4 + 3] = 0;
    }
  }
  let leaf = null, lb = null;
  if (LEAFM.size) {
    leaf = new Uint8Array(w * h); let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i;
      let on = P.m[k] >= 0 && LEAFM.has(P.m[k]);
      if (!on && ring && ring[k]) for (const q of [k + 1, k + w, k - 1, k - w]) if (q >= 0 && q < w * h && P.m[q] >= 0 && LEAFM.has(P.m[q])) { on = true; break; }
      if (on && d[k * 4 + 3]) { leaf[k] = 1; if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    }
    if (x1 >= 0) lb = [x0, y0, x1, y1];
  }
  if (DAY.on && DAY.warm) {
    const wk = DAY.warm * 0.55, rose = DAY.tone === "rose";
    for (let k = 0; k < d.length; k += 4) if (d[k + 3]) { d[k] = Math.min(255, d[k] * (1 + 0.12 * wk) + 8 * wk); d[k + 1] = d[k + 1] * (1 - (rose ? 0.06 : 0.01) * wk); d[k + 2] = d[k + 2] * (1 - (rose ? 0.02 : 0.2) * wk); }
  }
  const cv = toCanvas(R);
  if (DAY.on) sunRim(cv, DAY.side < 0);
  return { cv, ax: Math.floor(w / 2), ay: h - foot, leaf, lb };
}
const leafMat = (c, o) => { const m = mat(c, o); LEAFM.add(m); return m; };

// SWAY: trees.js sets SWAY.at(i) = the lean (art px at the crown's top) of mass / tier / willow bunch i before a
// bake; null = still. Whole masses move by whole pixels, their leaf cells ride with them (no shimmer); wood never moves.
export const SWAY = { at: null };
const swayOf = (i, hf) => (SWAY.at ? Math.round(SWAY.at(i) * Math.pow(clamp(hf, 0, 1), 1.3)) : 0);
function swayMasses(masses) {
  if (!SWAY.at) return masses;
  const top = Math.max(1, ...masses.map((M) => -(M.y ?? 0)));
  return masses.map((M, i) => { const d = swayOf(i, -(M.y ?? 0) / top); M._dx = d; return d ? { ...M, x: M.x + d, sx: d } : M; });
}
function leafMasses(P, masses, T, seed, under) {
  const L = sunL();
  masses = swayMasses(masses);
  if (under) for (const M of masses) if (!M.tier && !M.noUnder) { P.part(); P.ellipse(M.x, M.y + M.ry * 0.25, M.rx * 0.78, M.ry * 0.6, under, M.z - 30, { fix: 0 }); }
  let i = 0;
  for (const M of masses) for (const L2 of splitMass(M, M.split ?? T.split)) { P.part(); crown(P, L2, T, seed * 13 + i * 31, L); i++; }
}

// ---- the five fills (round 6: no dead limb) and the layer orders ----
const FILLS = ["dense", "open", "lopsided", "reaching", "compact"];
const ORDERS = 3;
function fillVar(seed) {
  const h = (n) => h2(seed | 0, n, 77), sg = h(4) < 0.5 ? -1 : 1;
  const arch = Math.floor(h(1) * FILLS.length);
  const v = { arch, full: 0.94 + (h(2) - 0.5) * 0.12, open: h(3) * 0.3, side: sg * h(5) * 0.35, reach: h(6) * 0.3,
    lean: (h(7) - 0.5) * 3, gapG: 0.85 + h(8) * 0.35, ord: Math.floor(h(10) * ORDERS), seed };
  if (arch === 0) Object.assign(v, { full: 1.1 + h(2) * 0.04, open: 0, reach: 0.1, gapG: 0.8 });
  if (arch === 1) Object.assign(v, { full: 0.9, open: 0.75 + h(3) * 0.15, gapG: 1.25 });
  if (arch === 2) Object.assign(v, { side: sg * (0.85 + h(5) * 0.15), lean: sg * (3 + h(7) * 2) });
  if (arch === 3) Object.assign(v, { reach: 0.85 + h(6) * 0.15, full: 0.92, open: 0.3 });
  if (arch === 4) Object.assign(v, { reach: 0, full: 0.98, open: 0.05, compact: 1 });
  return v;
}
const skelOf = (v, k) => (x, y, i = 0, out = 1) => [x * (1 + 0.28 * v.reach * out - 0.12 * (v.compact || 0)) + v.lean * (-y) / (100 * k) + (i ? (h2(v.seed, i, 31) - 0.5) * 6 * k * out : 0), y + v.reach * out * 5 * k * Math.max(0, Math.abs(x) / (40 * k) - 0.4)];
function dressMasses(M, v, k) {
  const maxX = Math.max(1, ...M.map((m) => Math.abs(m.x))), SK = skelOf(v, k);
  const out = M.map((m) => {
    const o = Math.min(1, Math.abs(m.x) / maxX), [x, y] = SK(m.x, m.y, 0, o * 0.55);
    const sc = v.full * (1 - 0.14 * v.open) * (1 - 0.2 * v.reach * o) * (1 + v.side * 0.45 * Math.sign(m.x) * o);
    const pull = 1 + 0.07 * v.open * o;
    return { ...m, x: x * pull, y: y + (v.open ? m.ry * 0.12 * v.open * o : 0), rx: m.rx * sc, ry: m.ry * sc * (1 - 0.1 * v.reach * o) };
  });
  if (v.ord) {
    const zs = out.map((m) => m.z).sort((a, b) => a - b);
    out.map((m, i) => [m.z + (h2(v.seed | 0, i * 7 + v.ord * 101, 55) - 0.5) * 18, i]).sort((a, b) => a[0] - b[0]).forEach(([, i], r) => { out[i] = { ...out[i], z: zs[r] }; });
  }
  return out;
}
const Tof = (T, v) => ({ ...T, gaps: T.gaps * (v.arch === 0 ? 0.45 : 0.7 + v.open * 1.3), sky: T.sky * (v.arch === 0 ? 0.3 : 0.6 + v.open * 2.2), gapG: v.gapG });
const clothe = (P, M, T, v, seed, un) => leafMasses(P, M, Tof(T, v), seed, un);

// ---- one welded body and the root flares (round 6) ----
const FLARE_SET = [
  [[-2.1, 1.4, 1], [2.0, 1.7, 1], [-0.9, 3.0, 0.8], [1.0, 2.6, 0.85]],
  [[-3.8, 2.4, 0.95], [1.5, 1.5, 0.75], [0.4, 2.8, 0.6]],
  [[-1.45, 1.0, 0.85], [1.45, 1.2, 0.85], [0.15, 1.8, 0.7]],
  [[-0.75, 3.8, 0.75], [0.85, 4.0, 0.75], [-1.9, 1.3, 0.75], [2.0, 1.1, 0.7]],
];
const WOOD = 1;
export function trunk(P, [x0, y0], r, pts, radii, bk, z, seed, force) {
  bark(P, [[x0, y0 - r * 0.7], ...pts], [r * 1.08, ...radii], bk, z, { weld: 0 });
  const f = force ?? Math.floor(h2(seed | 0, 3, 91) * FLARE_SET.length), mir = h2(seed | 0, 5, 91) < 0.5 ? -1 : 1;
  for (const [sx, dy, th] of FLARE_SET[f]) {
    const x = sx * mir * r, y = dy * r / 5;
    bark(P, [[x0 + x * 0.2, y0 - r * 1.3], [x0 + x * 0.62, y0 + y * 0.45 - r * 0.35], [x0 + x, y0 + y]], [r * 0.62 * th, r * 0.36 * th, Math.max(0.8, r * 0.13)], bk, z + (dy > 2 ? 1.5 : 0.5), { strokes: false, weldRoot: r * 1.6 });
  }
}

const oakCol = (seed) => PAL.oak[Math.abs(seed | 0) % PAL.oak.length];
const oakCol2 = (seed) => { const n = PAL.oak.length, i = Math.abs(seed | 0) % n; return PAL.oak[i + 1 < n ? i + 1 : Math.max(0, i - 1)]; };
// the wood's depth: deeper trees take a cooler, darker leaf
const hx2 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const deep = (c, dk) => { if (!dk) return c; const a = hx2(c), b = [34, 62, 52], t = dk > 1 ? 0.55 : 0.3; return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
// the deep wood's broadleaves: value down and a cool mix, so red / orange / gold sit in shadow (conifers keep deep())
const deepLeaf = (c, dk) => { if (!dk) return c; const a = hx2(c), b = [42, 58, 68], v = dk > 1 ? 0.62 : 0.8, t = dk > 1 ? 0.24 : 0.12; return "#" + a.map((x, i) => Math.round(x * v * (1 - t) + b[i] * t).toString(16).padStart(2, "0")).join(""); };


// ====================================================================================================
// THE RIME WILD (2026-11-29): trees, rocks, the icefall row, the spawn glacier and its clan gate, wildlife.
// Three ideas, one per option, all drawn through the overhaul's slots on the real board (set "rimewild": the lab's
// ?ovhset= reads only [a-z]+, so "rime_wild" would be read as "rime"):
//   A  SNOW-LADEN BOREAL: a full winter wood; every spruce carries snow on each tier (five fills: cone, column, broad,
//      gappy, buried), snags and bare birch at the edge, granite loaves with snow tops, the icefall a frozen fall
//      down a crag; the spawn a low snow moraine with a carved timber clan gate, shields on its beam, two fires.
//   B  WIND-SWEPT TUNDRA: tests the other side: SPARSE. A third of the wood stands (wind-flagged krummholz, snags);
//      the gaps are bare violet rock with rime and snow only in the lee; the spawn a stepped rock scarp with a
//      trilithon gate of standing stones and a beacon fire.
//   C  GLACIER COUNTRY: big ice. The spawn glacier is a real ice wall with seracs and blue crevasses (HEIGHT), the
//      gate a whalebone arch cut into it; the icefall row becomes serac clusters of every size; grey erratics the ice
//      dropped; spruce in groves with bare birch.
// ====================================================================================================
import { M as CM, rockMass } from "/src/render/overhaul/iron/crags-kit.js";
import { register } from "/src/render/overhaul/index.js";
import { RIME_ART } from "/src/render/scenery-rime.js";
import { DECOR, forestDepthAt, inRiver } from "/src/data/terrain.js";
import { posAt, nearestOnPath } from "/src/engine/path.js";
import { PATH_HALF, W, H } from "/src/data/constants.js";
import { REALM } from "/src/data/maps.js";

export const SET = "rimewild";
export const OPT = { o: "A", hideTrees: false, life: true };
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = h2(i, j, s), b = h2(i + 1, j, s), c = h2(i, j + 1, s), d = h2(i + 1, j + 1, s); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };

// ---------------------------------------------------------------- trees ----
const RW = { spr: ["#2a4c44", "#244238"], snow: "#dde8f8", snowB: "#c4d2ee", bark: "#4a3c36", snag: "#7c736c", birch: "#e4e0d4", twig: "#6a5248" };
const SPRUCE_T = { ...T4, gaps: 0.12, sky: 0.05, broken: 0.4 };
const SNOW_T = { ...T4, gaps: 0, sky: 0, leaf: 2.4, broken: 0.25, fleck: 0.12, shade: 0.18, core: 0 };
// paint snow on every upward edge of bark: a transparent pixel over bark, with bark beside it below, gets snow
function snowTop(s, rows = 1, p = 1) {
  const c = s.cv.getContext("2d"), w = s.cv.width, h = s.cv.height, im = c.getImageData(0, 0, w, h), d = im.data, A = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3]);
  const put = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (A(x, y) || !A(x, y + 1)) continue;
    if (!(A(x - 1, y + 1) || A(x + 1, y + 1))) continue;
    const k = ((y + 1) * w + x) * 4; if (d[k] > 200 && d[k + 2] > 220) continue;
    if (h2(x, y, 5) > p) continue;
    put.push([x, y, 0]); if (rows > 1 && A(x - 1, y + 1) && A(x + 1, y + 1) && h2(x, y, 7) < 0.6) put.push([x, y - 1, 1]);
  }
  for (const [x, y, t] of put) { const k = (y * w + x) * 4; const c0 = t ? [244, 248, 255] : (h2(x, y, 3) < 0.3 ? [196, 208, 236] : [232, 240, 252]); d[k] = c0[0]; d[k + 1] = c0[1]; d[k + 2] = c0[2]; d[k + 3] = 255; }
  c.putImageData(im, 0, 0);
  return s;
}
// snow-laden spruce: each green tier carries a snow tier on its shoulder (a separate leaf mass one z above it, so the
// tier above covers its inner half and the green hem shows below). FILLS by seed: 0 cone, 1 column, 2 broad skirt,
// 3 gappy (tiers stepped aside, the trunk showing), 4 buried (snow to the tips). o.load 0..1, o.flag wind-flagging
export function spruceS(k = 1, seed = 7, o = {}) {
  const arch = o.arch ?? Math.floor(h2(seed, 1, 91) * 5), load = o.load ?? (arch === 4 ? 1 : 0.75), L = (o.lean || 0) * k, fg = o.flag || 0;
  const n = (o.tiers || 8) + (arch === 1 ? 1 : 0), tk = (o.tall || 1) * (arch === 1 ? 1.15 : arch === 2 ? 0.9 : 1), wk = (o.wide || 1) * (arch === 1 ? 0.72 : arch === 2 ? 1.22 : 1);
  const tall = 118 * k * tk, sp = tall * 0.8 / n;
  return sprite(Math.ceil(96 * k * wk + Math.abs(L) * 2 + fg * 30 * k + 10), Math.ceil(tall + 26 * k), 8, SPRUCE_T, (P) => {
    const bk = mat(RW.bark), lf = leafMat(RW.spr[0], { contrast: 1.15 }), lf2 = leafMat(RW.spr[1], { contrast: 1.15 }), sn = leafMat(RW.snow, { contrast: 1.4 }), sn2 = leafMat(RW.snowB, { contrast: 1.25 });
    P.body(WOOD); trunk(P, [0, 0], 4 * k, [[L * 0.1, -24 * k]], [3.3 * k], bk, 40, seed, o.flare); P.body(0);
    const hem0 = -9 * k, Lsun = sunL();
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), hem = hem0 - tall * 0.8 * (i / n);
      let hw = (31 - 23 * f) * k * wk * (0.88 + h2(i, seed, 2) * 0.24);
      if (arch === 3 && i % 3 === 1) hw *= 0.6;
      if (arch === 2 && i < 2) hw *= 1.12;
      const top = i === n - 1 ? hem0 - tall : hem - hw * 1.3 - 5 * k;
      let x = L * Math.pow(Math.min(1, -hem / tall), 1.4) + (o.sway || 0) * Math.pow(Math.min(1, -hem / tall), 1.3) + fg * hw * 0.3 + (h2(i, seed, 5) - 0.5) * 2 * k;
      if (arch === 3) x += (i % 2 ? 1 : -1) * hw * 0.14;
      const z = 40 + i * 6;
      P.part(); crown(P, { tier: 1, x, top, hem, hw, m: i % 2 ? lf2 : lf, z, bias: 0 }, SPRUCE_T, seed * 7 + i, Lsun);
      if (load > 0 && h2(i, seed, 9) < 0.55 + load * 0.5) {
        const lift = Math.min(hw * (0.36 - 0.14 * load), sp * (0.5 - 0.2 * load)) + 1.2 * k;
        const so = (h2(i, seed, 13) - 0.5) * hw * 0.34 - fg * hw * 0.22;
        P.part(); crown(P, { tier: 1, x: x + so, top: top + 2 * k, hem: hem - lift, hw: hw * (0.42 + 0.3 * load) * (1 - fg * 0.25), m: i % 3 ? sn : sn2, z: z + 3, bias: 1 }, SNOW_T, seed * 11 + i, Lsun);
      }
    }
  });
}
// a snag: a dead pine, grey and bare, short broken boughs with snow lying along them
export function snagS(k = 1, seed = 3, o = {}) {
  const R = rng(seed * 7 + 1), tall = (o.tall || 1) * 96 * k, L = (o.lean || 0) * k;
  return snowTop(sprite(Math.ceil(70 * k + Math.abs(L) * 2), Math.ceil(tall + 16), 6, null, (P) => {
    const bk = mat(RW.snag, { contrast: 1.2 });
    const pts = [[L * 0.2, -tall * 0.35], [L * 0.6 + (R() - 0.5) * 4, -tall * 0.7], [L, -tall]];
    P.body(WOOD); trunk(P, [0, 0], 3.2 * k, pts, [2.6 * k, 1.8 * k, 0.8], bk, 40, seed, o.flare ?? 1);
    for (let i = 0; i < 7; i++) { const t = 0.32 + i * 0.09, y = -tall * t, x0 = L * t * 0.9, side = (i + seed) % 2 ? 1 : -1, len = (11 - i) * k * (0.5 + R() * 0.6);
      bark(P, [[x0, y], [x0 + side * len * 0.6, y - len * 0.12], [x0 + side * len, y + len * 0.08]], [1.3 * k, 0.9, 0.6], bk, 41, { strokes: false, weldRoot: 2 }); }
    P.body(0);
  }), 1);
}
// winter birch: white stems, dark marks, bare fans of twigs (winter trees keep their structure), snow on the forks
export function birchS(k = 1, seed = 5, o = {}) {
  const R = rng(seed * 13 + 2), L = (o.lean || 0) * k;
  return snowTop(sprite(Math.ceil(96 * k + Math.abs(L) * 2), Math.ceil(150 * k), 8, null, (P) => {
    const bk = mat(RW.birch, { contrast: 1.1 }), mk = mat("#3a3034"), tw = mat(RW.twig, { contrast: 0.9 });
    const stems = [[-5, 0, -10, 112, -3], [5, 2, 8, 126, 3]]; if (h2(seed, 4, 4) < 0.5) stems.push([12, 4, 19, 94, 4]);
    P.body(WOOD);
    stems.forEach(([x0, y0, x1, hh, bend], n) => {
      const top = [x1 * k + L, (y0 - hh) * k], mid = [(x0 + bend) * k + L * 0.4, (y0 - hh * 0.5) * k];
      trunk(P, [x0 * k, y0 * k], 2.6 * k, [mid, top], [2.1 * k, 1], bk, 40 + y0, seed * 3 + n, 2);
      for (let t = 0.08; t < 0.8; t += 0.1 + R() * 0.07) { const y = y0 * k + (top[1] - y0 * k) * t, x = x0 * k + (top[0] - x0 * k) * t + bend * k * Math.sin(t * Math.PI) * 0.5; P.line(x - 1.5, y, x + 1, y, mk, 41 + y0, { wrap: true }); }
      for (let b = 0; b < 5; b++) { const t = 0.42 + b * 0.11, y = y0 * k + (top[1] - y0 * k) * t, x = x0 * k + (top[0] - x0 * k) * t + bend * k * Math.sin(t * Math.PI) * 0.5, side = (b + n) % 2 ? 1 : -1, len = (16 - b * 1.8) * k;
        bark(P, [[x, y], [x + side * len * 0.5, y - len * 0.42], [x + side * len, y - len * 0.85]], [1, 0.7, 0.5], tw, 42, { strokes: false, weldRoot: 2 });
        for (let q = 0; q < 6; q++) P.dot(x + side * len * (0.45 + R() * 0.65) + (R() - 0.5) * 3, y - len * (0.45 + R() * 0.6), tw, 43, { noLine: true }); }
    });
    P.body(0);
  }), 1);
}
// ---------------------------------------------------------------- rocks ----
// the Iron crag kit's loaves (the rock rule: lit top, mid south face, shaded east shoulder) in Rime stone; the TOP is
// snow (A, C), rime (B) or blue glacier ice (C's seracs). The kit's "slate" family takes topM from M.cut, so the
// materials are swapped in for the call and put back.
const RM = { A: [mat("#5e6778", { contrast: 1.25 }), mat("#505768", { contrast: 1.2 })], B: [mat("#403e5a", { contrast: 1.15 }), mat("#36344e", { contrast: 1.1 })],
  C: [mat("#7a808e", { contrast: 1.25 }), mat("#6a707e", { contrast: 1.2 })], ice: [mat("#a2d0e2", { contrast: 1.35 }), mat("#84b6d0", { contrast: 1.3 })] };
const SNOWM = mat("#dce8f8", { contrast: 1.35 }), RIMEM = mat("#9ea8c4", { contrast: 1.0 });
export function rockS(s, seed, kind, o = {}) {
  const save = [CM.slate, CM.slateD, CM.cut]; CM.slate = RM[kind][0]; CM.slateD = RM[kind][1]; CM.cut = kind === "B" ? RIMEM : SNOWM;
  try { return rockMass(Math.max(12, Math.round(s)), "slate", seed, { skirt: false, tall: o.tall ?? 1, single: o.single, mat: kind }); }
  finally { CM.slate = save[0]; CM.slateD = save[1]; CM.cut = save[2]; }
}
const copyS = (r) => { const cv = document.createElement("canvas"); cv.width = r.cv.width; cv.height = r.cv.height; cv.getContext("2d").drawImage(r.cv, 0, 0); return { cv, ox: r.ox, oy: r.oy }; };
// a frozen fall down a crag's south face: streams of ice from the top lip to the foot, icicles off the lip
function iceFalls(r, seed) {
  const c = r.cv.getContext("2d"), w = r.cv.width, h = r.cv.height, im = c.getImageData(0, 0, w, h), d = im.data, A = (x, y) => d[(y * w + x) * 4 + 3];
  const ICEC = [[206, 236, 246], [160, 206, 226], [118, 170, 200], [86, 130, 170]];
  const x0 = Math.floor(w * 0.3), x1 = Math.floor(w * 0.66);
  for (let x = x0; x < x1; x++) {
    const band = Math.floor((x - x0) / 3), on = h2(band, seed, 3) < 0.7; if (!on) continue;
    let y0 = 0; while (y0 < h && !A(x, y0)) y0++; let y1 = h - 1; while (y1 > y0 && !A(x, y1)) y1--;
    const top = y0 + 3 + Math.floor(h2(x, seed, 4) * 3), bot = y1 - 1 - Math.floor(h2(band, seed, 5) * 4);
    for (let y = top; y <= bot; y++) { const t = (y - top) / Math.max(1, bot - top), side = (x - x0) % 3, ci = side === 0 ? 0 : side === 1 ? (t < 0.6 ? 1 : 2) : (t < 0.4 ? 2 : 3); const k = (y * w + x) * 4; d[k] = ICEC[ci][0]; d[k + 1] = ICEC[ci][1]; d[k + 2] = ICEC[ci][2]; d[k + 3] = 255; }
  }
  c.putImageData(im, 0, 0); return r;
}
// crevasses and lit edges on a serac's faces; rime flecks on a wind-scoured rock
function cracks(r, seed, col, n, p = 0.7) {
  const c = r.cv.getContext("2d"), w = r.cv.width, h = r.cv.height, im = c.getImageData(0, 0, w, h), d = im.data, A = (x, y) => d[(y * w + x) * 4 + 3];
  for (let q = 0; q < n; q++) { const x = Math.floor(w * (0.22 + h2(q, seed, 9) * 0.56)); let y = 0; while (y < h && !A(x, y)) y++; y += 4 + Math.floor(h2(q, seed, 2) * 4);
    const L = 6 + Math.floor(h2(q, seed, 3) * 12); for (let t = 0; t < L && y + t < h; t++) { const xx = x + (t > L / 2 && h2(q, t, 4) < 0.3 ? 1 : 0), k = ((y + t) * w + xx) * 4; if (!d[k + 3] || h2(xx, y + t, 6) > p + 0.25) continue; d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; } }
  c.putImageData(im, 0, 0); return r;
}
function rimeFleck(r, seed) {
  const c = r.cv.getContext("2d"), w = r.cv.width, h = r.cv.height, im = c.getImageData(0, 0, w, h), d = im.data;
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!d[k + 3] || d[k - w * 4 + 3]) continue; if (h2(x, y, seed) < 0.45) { d[k] = 214; d[k + 1] = 224; d[k + 2] = 244; } }
  for (let y = 2; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (!d[k + 3] || d[k] > 180 || h2(x, y, seed + 9) > 0.035) continue; d[k] = 176; d[k + 1] = 188; d[k + 2] = 214; }
  c.putImageData(im, 0, 0); return r;
}

// ---------------------------------------------------------------- the plans (one per DECOR piece) ----
const CACHE = new Map();
const memo = (key, mk) => { let v = CACHE.get(key); if (!v) CACHE.set(key, (v = mk())); return v; };
const asTree = (s) => ({ cv: s.cv, ax: s.ax, ay: s.ay });
const asRock = (r) => ({ cv: r.cv, ax: r.ox, ay: r.oy });
const tree = (sp, k, seed, o = {}) => memo(`${OPT.o}|${sp}|${k}|${seed}|${JSON.stringify(o)}`, () => asTree(sp === "spruce" ? spruceS(k, seed, o) : sp === "snag" ? snagS(k, seed, o) : birchS(k, seed, o)));
const rock = (kind, s, seed, o = {}, post) => memo(`${OPT.o}|rk|${kind}|${s | 0}|${seed}|${JSON.stringify(o)}|${post || ""}`, () => {
  let r = rockS(s, seed, kind, o);
  if (post) { r = copyS(r); if (post === "falls") iceFalls(r, seed); if (post === "rime") rimeFleck(r, seed); if (post === "serac") cracks(r, seed, [44, 82, 130], 5); if (post === "snow") snowTop({ cv: r.cv }, 2, 0.8); }
  return asRock(r);
});
const PLANS = new WeakMap();
const it = (s, x, foot, kind) => ({ s, x, foot, kind });
export function planOf(d) {
  let p = PLANS.get(d); if (p !== undefined) return p;
  p = makePlan(d); PLANS.set(d, p); return p;
}
function makePlan(d) {
  const o = OPT.o, hv = h2(d.x | 0, d.y | 0, 41), r = h2(d.x | 0, d.y | 0, 43), slot = Math.floor(h2(d.x | 0, d.y | 0, 47) * 6), sz = d.s || 1;
  const foot = d.y + 10, x = d.x;
  if (d.t === "rmspruce") {
    if (gateH(d.x, d.y) > 0.5 || gateH(d.x + 6, d.y) > 0.5) return null;
    const road = nearestOnPath(x, foot).d, roomy = road > PATH_HALF + 26;
    if (d.forest) {
      const dep = forestDepthAt(d.x, d.y), dk = dep > 46 ? 2 : dep > 16 ? 1 : 0;
      if (o === "A") {
        if (hv > [0.97, 0.95, 0.9][dk]) return null;
        if (dk === 0 && r < 0.12 && roomy) return [it(tree("birch", 1, slot), x, foot, "tree")];
        if (dk === 0 && r < 0.2) return [it(tree("snag", 1, slot, { lean: slot % 2 ? 6 : -4 }), x, foot, "tree")];
        return [it(tree("spruce", [1.12, 1.02, 0.92][dk], slot, { load: [0.78, 0.86, 0.95][dk] }), x, foot + (dk && slot === 0 ? 6 : 0), "tree")];
      }
      if (o === "B") {
        if (hv > [0.42, 0.36, 0.55][dk]) return hv < 0.75 && dk < 2 && roomy ? [it(rock("B", 22 + r * 26, slot + 3, { tall: 0.7 }, "rime"), x, foot - 4, "rock")] : null;
        if (r < 0.22) return [it(tree("snag", 0.85, slot, { lean: 10 + slot * 2, tall: 0.85 }), x, foot, "tree")];
        if (r < 0.75 || dk === 0) return [it(tree("spruce", 0.8, slot, { tiers: 6, tall: 0.62, flag: 1, lean: 12, load: 0.45, wide: 1.05, arch: slot % 3 }), x, foot, "tree")];
        return [it(tree("spruce", 0.9, slot, { load: 0.5, flag: 0.5, lean: 6, arch: 1 }), x, foot, "tree")];
      }
      if (hv > [0.72, 0.78, 0.86][dk]) return null;
      if (dk === 0 && r < 0.12 && roomy) return [it(tree("birch", 1.05, slot), x, foot, "tree")];
      return [it(tree("spruce", [1.05, 0.98, 0.9][dk], slot, { load: 0.62, arch: slot % 4 }), x, foot, "tree")];
    }
    // a lone spruce on the open board
    if (o === "A") return [it(tree("spruce", 1.02 * sz, slot, { load: 0.82 }), x, foot, "tree"), ...(r < 0.5 ? [it(tree("spruce", 0.66 * sz, slot + 1, { load: 0.9, arch: 4 }), x + 11, foot + 5, "tree")] : [])];
    if (o === "B") return r < 0.4 ? [it(tree("snag", 0.8, slot, { lean: 12, tall: 0.8 }), x, foot, "tree")] : r < 0.7 ? [it(rock("B", 34 + r * 20, slot + 5, { tall: 0.75 }, "rime"), x, foot - 4, "rock"), it(tree("spruce", 0.62, slot, { tiers: 5, tall: 0.55, flag: 1.2, lean: 14, load: 0.4, arch: 2 }), x + 12, foot + 3, "tree")] : [it(tree("spruce", 0.72, slot, { tiers: 6, tall: 0.6, flag: 1, lean: 12, load: 0.45 }), x, foot, "tree")];
    return [it(tree("spruce", 0.98 * sz, slot, { load: 0.62 }), x, foot, "tree"), it(tree(r < 0.5 ? "birch" : "spruce", 0.78, slot + 2, { load: 0.62, arch: 1 }), x - 12, foot - 4, "tree"), ...(r < 0.6 ? [it(tree("spruce", 0.7, slot + 4, { load: 0.62, arch: 2 }), x + 10, foot + 5, "tree")] : [])];
  }
  if (d.t === "rmrock") {
    if (o === "A") return [it(rock("A", (28 + hv * 18) * sz, slot + 1, {}), x, d.y + 6, "rock"), ...(r < 0.5 ? [it(rock("A", 14 + r * 10, slot + 7, { single: true }), x + 12, d.y + 9, "rock")] : [])];
    if (o === "B") return [it(rock("B", (36 + hv * 30) * sz, slot + 1, { tall: 0.8 }, "rime"), x, d.y + 6, "rock"), it(rock("B", 16 + r * 12, slot + 9, { single: true, tall: 0.7 }, "rime"), x - 13, d.y + 8, "rock")];
    return [it(rock("C", (34 + hv * hv * 56) * sz, slot + 1, { tall: 0.9 + r * 0.3 }, "snow"), x, d.y + 6, "rock")];
  }
  if (d.t === "rmicefall") {
    const s0 = 40 + hv * 44;
    if (o === "A") { if (hv < 0.2) return null; return [it(rock("A", s0 + 10, slot + 2, { tall: 1.45 }, "falls"), x + (r - 0.5) * 12, d.y + 8 + (r - 0.5) * 8, "rock"), ...(r < 0.45 ? [it(rock("A", 22 + r * 20, slot + 8, { tall: 0.9 }), x + 20, d.y + 12, "rock")] : [])]; }
    if (o === "B") { if (hv < 0.3) return [it(rock("B", 26 + r * 14, slot, { tall: 0.8 }, "rime"), x, d.y + 8, "rock")]; return [it(rock("B", s0 + 6, slot + 2, { tall: 1.2 }, "rime"), x + (r - 0.5) * 14, d.y + 8 + (r - 0.5) * 6, "rock")]; }
    const n = 1 + Math.floor(r * 3), out = [];
    for (let i = 0; i < n; i++) { const s = (i ? 22 + h2(i, slot, 3) * 30 : s0) * (0.8 + hv * 0.5), dx = i ? (i % 2 ? 1 : -1) * (12 + i * 5) : (r - 0.5) * 10; out.push(it(rock("ice", s, slot * 3 + i, { tall: 1.5 + h2(i, slot, 8) * 0.9 }, "serac"), x + dx, d.y + 8 + i * 4 - (i === 1 ? 7 : 0), "rock")); }
    return out.sort((a, b) => a.foot - b.foot);
  }
  return null;
}
const OWNED = new Set(["rmspruce", "rmrock", "rmicefall", "rmgate"]);
const drawItem = (ctx, q, dx = 0) => { const s = q.s; ctx.drawImage(s.cv, q.x - s.ax / 2 + dx, q.foot - s.ay / 2, s.cv.width / 2, s.cv.height / 2); };
export function drawDecor(ctx, d, time) {
  if (d.t === "rmgate") { if (d.v === 9) drawGateNear(ctx, time); return; }
  if (OPT.hideTrees) return;
  const p = planOf(d); if (!p) return;
  for (const q of p) drawItem(ctx, q);
}
export function shadowItem(d) {
  if (d.t === "rmgate") return null;
  const p = planOf(d); if (!p || !p.length) return null;
  const q = p.reduce((a, b) => (b.s.cv.height > a.s.cv.height ? b : a)), s = q.s;
  return { sp: { cv: s.cv, hw: s.ax / 2, top: s.ay / 2, bot: (s.cv.height - s.ay) / 2 }, x: q.x, y: q.foot, lift: 0, mirror: false, round: true };
}
export const allItems = () => { const out = []; for (const d of DECOR) if (OWNED.has(d.t) && d.t !== "rmgate") { const p = planOf(d); if (p) out.push(...p); } return out.sort((a, b) => a.foot - b.foot); };

// ---------------------------------------------------------------- the ground under them (BAKE) ----
function groundMarks(ctx) {
  ctx.save(); ctx.scale(0.5, 0.5);
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
  const o = OPT.o;
  for (const q of allItems()) {
    const X = Math.round(q.x * 2), Y = Math.round(q.foot * 2), w = q.s.cv.width;
    if (q.kind === "tree") {
      // a tree well: the snow hollowed round the trunk, its far lip in shade, its near lip lit
      const rx = Math.max(6, Math.round(w * (o === "B" ? 0.14 : 0.2))), ry = Math.max(2, Math.round(rx * 0.32));
      for (let j = -ry - 1; j <= ry + 1; j++) for (let i = -rx - 1; i <= rx + 1; i++) { const e = (i * i) / (rx * rx) + (j * j) / (ry * ry); if (e > 1.15) continue;
        if (e > 0.75) px(X + i, Y + j, j < 0 ? "rgba(96,108,176,0.45)" : "rgba(250,252,255,0.55)"); else if (h2(X + i, Y + j, 2) < 0.6) px(X + i, Y + j, "rgba(120,132,196,0.32)"); }
    } else {
      // a drift banked on the west side and a lee tail of blown snow (B: long, scoured: the blue ice shows)
      const rx = Math.round(w * 0.34), L = o === "B" ? w * 1.1 : w * 0.55;
      for (let i = 0; i < L; i++) for (let j = -3; j <= 3; j++) { const t = i / L, hw = (1 - t) * 3.2; if (Math.abs(j) > hw || h2(X + i, Y + j, 4) > 0.75 - t * 0.5) continue;
        px(X + rx * 0.4 + i, Y + j + Math.round(i * 0.12), o === "B" && j > 0 ? "rgba(150,170,210,0.55)" : "rgba(244,248,255,0.7)"); }
      for (let i = 0; i < rx; i++) for (let j = -2; j <= 2; j++) if (h2(X - i, Y + j, 6) < 0.7 - i / rx * 0.5) px(X - rx * 0.5 - i, Y + j, "rgba(246,250,255,0.8)");
      if (o === "B") for (let n = 0; n < 9; n++) { const a = h2(X, n, 8) * 6.28, d = rx * 0.7 + h2(Y, n, 9) * rx * 0.8, gx = Math.round(X + Math.cos(a) * d), gy = Math.round(Y + Math.sin(a) * d * 0.35); for (let s = 0; s < 3; s++) px(gx + s - 1, gy - (s === 1 ? 1 : 0) - (h2(gx, s, 3) < 0.5 ? 1 : 0), ["#8a7646", "#b49a5c", "#6e6040"][s]); }
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the spawn glacier and the clan gate ----
const GT = { key: null };
const RY = []; let RYX0 = 0;
const roadY = (x) => RY[clamp(Math.round(x) - RYX0, 0, RY.length - 1)];
export function gateH(x, y) { const G = gateGeom(); return G && G.hgt ? G.hgt(x, y) : 0; }
function gateGeom() {
  if (typeof document === "undefined" || !REALM) return null;
  const key = REALM.id + "|" + OPT.o; if (GT.key === key) return GT;
  GT.key = key; GT.far = null;
  const S = []; for (let t = 0; t <= 260; t += 1) S.push(posAt(t));
  RYX0 = -10; RY.length = 0; for (let x = -10; x <= 180; x++) { let b = S[0]; for (const p of S) if (Math.abs(p[0] - x) < Math.abs(b[0] - x)) b = p; RY.push(b[1]); }
  const Y0 = S[0][1], sd = ((REALM.seed | 0) % 9973) + 17;
  const P = { A: { FD: 46, SW: 16, HM: 20 }, B: { FD: 50, SW: 7, HM: 27 }, C: { FD: 64, SW: 8, HM: 38 } }[OPT.o];
  const lobe = (y) => (vn(y / 26, 1.5, sd) - 0.5) * 26 + (vn(y / 9, 4.5, sd) - 0.5) * 6;
  const hgt = (x, y) => {
    const dy = Math.abs(y - Y0), amp = 1 - sst(110, 190, dy); if (amp <= 0) return 0;
    const F = P.FD + lobe(y) * sst(20, 50, Math.abs(y - roadY(x))) - (1 - amp) * 46;
    let hh = P.HM * Math.sqrt(amp) * sst(F, F - P.SW, x); if (hh <= 0.01) return 0;
    if (OPT.o === "B") { const st = 9, q = Math.floor(hh / st); hh = q * st + st * sst(0.62, 0.92, hh / st - q); }
    if (OPT.o === "C") { const fr = sst(F + 2, F - 16, x) * (1 - sst(F - 16, F - 26, x)); hh += fr * (h2(Math.floor((x + 3 * vn(y / 9, 2, sd)) / 7), Math.floor(y / 8), sd + 3) * 12 - 4); }
    if (OPT.o === "A") hh += 2 * (vn(x / 10, y / 10, sd + 5) - 0.5);
    const b = Math.abs(y - roadY(x)), c = PATH_HALF + 6;
    return Math.max(0, hh * sst(c, c + 9, b));
  };
  const F0 = P.FD + lobe(Y0) * 0;
  Object.assign(GT, { Y0, P, hgt, sd, F0, eg: F0 - 2, off: PATH_HALF + 3 });
  return GT;
}
const PAL_G = {
  A: { top: ["#9eaedc", "#bccbec", "#d6e2f6", "#eaf2fc", "#f8fbff"], face: ["#7c88c2", "#97a6da", "#b2c2ea", "#cad8f2"], ink: [56, 60, 112] },
  B: { top: ["#a2aed6", "#c0cdea", "#dae4f6", "#eef4fc"], face: ["#1c1a32", "#2a2846", "#3a385c", "#545284"], ink: [20, 18, 36] },
  C: { top: ["#9fb4de", "#bed0ee", "#d8e6f8", "#ecf4fd", "#fafdff"], face: ["#3a6890", "#5788b0", "#7cadca", "#a8d2e4"], ink: [30, 52, 88] },
};
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
const rgbH = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function bakeGate() {
  const G = gateGeom(); if (!G || G.far) return G;
  const P = PAL_G[OPT.o], TOP = P.top.map(rgbH), FACE = P.face.map(rgbH);
  const X0 = -2, X1 = G.F0 + 40, Yb = Math.max(-4, G.Y0 - 205), Ye = Math.min(H + 4, G.Y0 + 205);
  const PW = Math.ceil((X1 - X0) * 2), PH = Math.ceil((Ye - Yb) * 2);
  const mk = () => { const c = document.createElement("canvas"); c.width = PW; c.height = PH; return c; };
  const far = mk(), near = mk(), fi = new ImageData(PW, PH), ni = new ImageData(PW, PH), face = new Uint8Array(PW * PH);
  const put = (img, x, y, c, a = 255) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const k = (y * PW + x) * 4, D = img.data; if (a < 255 && D[k + 3]) return; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = a; };
  const hgt = G.hgt, o = OPT.o;
  for (let px = 0; px < PW; px++) {
    const bx = X0 + (px + 0.5) / 2; let prev = null;
    for (let gy = Yb - 2; gy <= Ye + G.P.HM; gy += 0.5) {
      const hh = hgt(bx, gy), sy = gy - hh, spy = Math.floor((sy - Yb) * 2), img = gy > roadY(bx) + 1 ? ni : fi;
      if (prev && spy > prev.spy + 1) {      // the surface dropped: a south face between the last surface pixel and this
        const n = spy - prev.spy - 1, hx = hgt(bx + 1, gy) - hgt(bx - 1, gy);
        for (let q = 1; q <= n; q++) { const yy = prev.spy + q, t = q / (n + 1); let ci = clamp(Math.round(2.2 - hx * 0.5 - t * 1.3 + (h2(px >> (o === "B" ? 0 : 1), 9, G.sd) - 0.5) * 1.2), 0, 3);
          if (q === 1 && n > 2) ci = Math.min(3, ci + 1); let fcol = FACE[ci]; if (o === "A" && q > 1 && h2(px >> 2, yy >> 1, G.sd + 4) < 0.16) fcol = h2(px, yy, 2) < 0.3 ? [110, 108, 150] : [62, 60, 96]; put(prev.img, px, yy, fcol); face[yy * PW + px] = 1; }
      }
      if (hh < 0.3) {
        // the cleft's floor in the north wall's shadow
        if (hgt(bx - 3, gy - 6) > 7 && Math.abs(gy - roadY(bx)) < PATH_HALF + 10) put(fi, px, spy, [44, 48, 112], 70);
        prev = null; continue;
      }
      const hx = hgt(bx + 1, gy) - hgt(bx - 1, gy), hy = hgt(bx, gy + 1) - hgt(bx, gy - 1);
      let lt = clamp(0.6 - hx * 0.2 + hy * 0.1 + (vn(bx / 14, gy / 14, G.sd + 21) - 0.5) * 0.16 + (BAY[(spy & 3) * 4 + (px & 3)] - 0.47) * 0.12, 0, 0.999), c = TOP[Math.floor(lt * TOP.length)];
      if (o === "C" && hh > 10 && Math.abs(vn(bx / 18, gy / 5, G.sd + 11) - 0.5) < 0.022) c = [44, 76, 124];
      put(img, px, spy, c);
      prev = { spy, img };
    }
  }
  // the outline: a tinted foot line where the mass meets the ground, the top's rim against the land behind
  for (const img of [fi, ni]) { const D = img.data, src = new Uint8ClampedArray(D);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = (y * PW + x) * 4; if (src[k + 3] < 255) continue;
      const below = y + 1 < PH ? src[k + PW * 4 + 3] : 0, above = y > 0 ? src[k - PW * 4 + 3] : 0;
      if (below < 255 || (!above && y > 0)) { D[k] = P.ink[0]; D[k + 1] = P.ink[1]; D[k + 2] = P.ink[2]; } } }
  far.getContext("2d").putImageData(fi, 0, 0); near.getContext("2d").putImageData(ni, 0, 0);
  Object.assign(G, { far, near, box: [X0, Yb, PW / 2, PH / 2] });
  posts(G);
  return G;
}
// the clan gate: drawn on the far canvas (the north post) and the near one (the south post, the beam over the road)
function posts(G) {
  const [X0, Yb] = G.box, fc = G.far.getContext("2d"), nc = G.near.getContext("2d"), o = OPT.o;
  const P = (x, y) => [Math.round((x - X0) * 2), Math.round((y - Yb) * 2)];
  const fx = G.eg - 4, fy = G.Y0 - G.off, nx = G.eg + 4, ny = G.Y0 + G.off;
  const rect = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const cOf = (y) => (y < G.Y0 ? fc : nc);
  G.fires = [];
  // a carved timber post (A): outline, lit west face, painted bands, a beast head looking down the road, snow on top
  const post = (x, y, HT, face) => { const c = cOf(y), [X, Y] = P(x, y), h = HT * 2;
    rect(c, X - 5, Y - h, 11, h, "#2a1c18"); rect(c, X - 4, Y - h + 1, 9, h - 1, "#7a5636"); rect(c, X - 4, Y - h + 1, 3, h - 1, "#a47c50"); rect(c, X + 3, Y - h + 1, 2, h - 1, "#4e3422");
    [["#2f8a84", 16], ["#d49a30", 30], ["#bd4a3e", 44]].forEach(([col, dy]) => { rect(c, X - 4, Y - h + dy, 9, 3, col); rect(c, X - 4, Y - h + dy, 3, 1, "#ecdcae"); rect(c, X - 4, Y - h + dy + 3, 9, 1, "#2a1c18"); });
    // the head: a long snout to the east (down the road), an eye, a curled crest
    rect(c, X - 6, Y - h - 8, 12, 9, "#2a1c18"); rect(c, X - 5, Y - h - 7, 10, 7, "#8a6440"); rect(c, X - 5, Y - h - 7, 3, 7, "#b08656");
    rect(c, X + 5, Y - h - 5, 6, 5, "#2a1c18"); rect(c, X + 5, Y - h - 4, 5, 3, "#8a6440"); rect(c, X + 9, Y - h - 2, 2, 1, "#f4eedc");
    rect(c, X, Y - h - 5, 2, 2, "#e8b650"); rect(c, X - 7, Y - h - 12, 5, 5, "#2a1c18"); rect(c, X - 6, Y - h - 11, 3, 3, "#d49a30");
    rect(c, X - 6, Y - h - 9, 12, 2, "#f2f7ff"); rect(c, X - 5, Y - h, 9, 1, "#e6eefa");
    // a round shield nailed on its road face
    const sy = Y - Math.round(h * 0.42); c.fillStyle = "#2a1c18"; c.beginPath(); c.arc(X + face * 2, sy, 6, 0, 6.29); c.fill(); c.fillStyle = face > 0 ? "#bd4a3e" : "#2f8a84"; c.beginPath(); c.arc(X + face * 2, sy, 5, 0, 6.29); c.fill();
    rect(c, X + face * 2 - 1, sy - 1, 3, 3, "#c4c8d0"); rect(c, X + face * 2 - 3, sy - 4, 3, 1, "#f0e0c0"); };
  const bowl = (x, y) => { const c = cOf(y), [X, Y] = P(x, y); rect(c, X - 6, Y - 5, 13, 5, "#1e1a22"); rect(c, X - 5, Y - 5, 11, 2, "#4a4650"); rect(c, X - 1, Y, 3, 3, "#1e1a22"); G.fires.push([x, y - 3]); };
  if (o === "A") {
    // a palisade along the moraine's crest either side of the road, gate posts at the mouth, a fire bowl before each
    for (const sgn of [-1, 1]) for (let k = 0; k < 13; k++) {
      const y = G.Y0 + sgn * (G.off + 5 + k * 4.2), x = G.eg - 2 - 0.4 * k + (h2(k, sgn + 3, 5) - 0.5) * 1.2, c = cOf(y), [X, Y] = P(x, y - G.hgt(x, y) + 1), h = 18 + Math.round(h2(k, sgn, 7) * 6);
      rect(c, X - 3, Y - h, 6, h, "#2a1c18"); rect(c, X - 2, Y - h + 2, 4, h - 2, "#7a5636"); rect(c, X - 2, Y - h + 2, 1, h - 2, "#a47c50"); rect(c, X - 1, Y - h - 1, 2, 2, "#2a1c18"); rect(c, X - 2, Y - h + 1, 4, 1, "#f2f7ff");
      if (k % 3 === 1) { c.fillStyle = "#2a1c18"; c.beginPath(); c.arc(X, Y - h * 0.55, 4.5, 0, 6.29); c.fill(); c.fillStyle = ["#bd4a3e", "#d49a30", "#2f8a84"][k % 3 === 1 ? (k / 3 | 0) % 3 : 0]; c.beginPath(); c.arc(X, Y - h * 0.55, 3.5, 0, 6.29); c.fill(); rect(c, X, Y - Math.round(h * 0.55), 1, 1, "#c4c8d0"); }
    }
    post(fx, fy, 30, 1); post(nx, ny, 30, -1); bowl(fx + 6, fy + 3); bowl(nx + 6, ny - 3);
  } else if (o === "B") {
    // two rough standing stones (no lintel: seen from above a beam over the road reads as a third post), rune glints,
    // a beacon fire on a cairn
    const stone = (x, y, HT) => { const c = cOf(y), [X, Y] = P(x, y), h = HT * 2;
      for (let j = 0; j < h; j++) { const t = j / h, w = Math.round(12 - t * 4 + (h2(j >> 2, x | 0, 5) - 0.5) * 3); for (let i = -1; i <= w; i++) { const e = i < 0 || i === w || j === h - 1; c.fillStyle = e ? "#16142a" : i < 3 ? "#6a68a0" : i < w - 3 ? "#4a4878" : "#2c2a48"; c.fillRect(X - 6 + i, Y - j - 1, 1, 1); } }
      for (let n = 0; n < 5; n++) rect(c, X - 2 + (n % 2) * 2, Y - 12 - n * 8, 2, 2, "#3aa098");
      rect(c, X - 4, Y - h - 1, 9, 2, "#eef4fc"); };
    stone(fx, fy, 26); stone(nx, ny, 22);
    const [cx, cy] = P(nx + 12, ny + 5), c = nc; for (let j = 0; j < 4; j++) { rect(c, cx - 9 + j * 2, cy - 4 - j * 3, 18 - j * 4, 3, "#16142a"); rect(c, cx - 8 + j * 2, cy - 4 - j * 3, 16 - j * 4, 2, j % 2 ? "#4a4878" : "#6a68a0"); }
    G.fires.push([nx + 12, ny - 1]); bowl(fx + 7, fy + 2);
  } else {
    // two whale jawbones as gateposts, each bowing in over the road, hides hung on them, a torch at each foot
    const jaw = (x, y, sgn) => { const c = cOf(y), [X, Y] = P(x, y), [TX, TY] = P(x + 3, y - 34 + sgn * 9), mx = X - 8, my = Y - 42;
      for (const [w, col] of [[9, "#5a5040"], [7, "#d8ccb0"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(mx, my, TX, TY); c.stroke(); }
      c.strokeStyle = "#f4eedc"; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 2, Y - 2); c.quadraticCurveTo(mx - 2, my, TX - 1, TY - 1); c.stroke();
      c.fillStyle = "#fafdff"; c.fillRect(TX - 3, TY - 4, 6, 2);
      const hx = X - 4, hy = Y - 30; rect(c, hx - 1, hy - 1, 9, 15, "#3a2626"); rect(c, hx, hy, 7, 13, sgn > 0 ? "#8a5a38" : "#6e4a30"); rect(c, hx, hy, 7, 2, "#b07a48"); rect(c, hx + 2, hy + 13, 1, 2, "#3a2626");
      const [ux, uy] = P(x + 6, y + 1); rect(c, ux - 1, uy - 18, 3, 18, "#3a2626"); rect(c, ux, uy - 18, 1, 17, "#7a5636"); G.fires.push([x + 6.2, y - 9]); };
    jaw(fx, fy, 1); jaw(nx, ny, -1);
  }
}
// live flames: four frames of a small fire, a warm pool round it (whole art pixels)
const FL = ["..y..|.yoy.|yoroy|orRro|.oro.", ".y...|..yo.|yoroy|oRrro|.ooo.", "...y.|.oy..|yoryo|orrRo|.oro.", "..y..|.yoo.|yorRy|orroo|.ooo."];
const FC = { y: "#ffe89a", o: "#f6a23a", r: "#e0602a", R: "#fff4d0" };
function fire(ctx, x, y, time) {
  const f = FL[Math.floor(time * 7 + x) % 4].split("|"), X = Math.round(x * 2) / 2 - 1.25, Y = Math.round(y * 2) / 2 - 2.5;
  ctx.fillStyle = "rgba(255,170,80,0.16)"; ctx.beginPath(); ctx.ellipse(x, y + 2, 7, 3.5, 0, 0, 6.29); ctx.fill();
  f.forEach((row, j) => [...row].forEach((ch, i) => { if (FC[ch]) { ctx.fillStyle = FC[ch]; ctx.fillRect(X + i * 0.5, Y + j * 0.5, 0.5, 0.5); } }));
}
function drawGateFar(ctx, time) { const G = bakeGate(); if (!G) return; const [x, y, w, h] = G.box; ctx.drawImage(G.far, x, y, w, h); for (const [fx, fy] of G.fires) if (fy < G.Y0) fire(ctx, fx, fy, time); }
function drawGateNear(ctx, time) { const G = bakeGate(); if (!G) return; const [x, y, w, h] = G.box; ctx.drawImage(G.near, x, y, w, h); for (const [fx, fy] of G.fires) if (fy >= G.Y0) fire(ctx, fx, fy, time); }

// ---------------------------------------------------------------- wildlife ----
// winter hare (white, black ear tips), fox (russet, white brush tip), ptarmigan (white, black tail); facing right
const LIFE = {
  hare: [["........kk..", ".......owo..", "..ooooowwwo.", ".owwwwwwwweo", "owwwwwwwwsso", "owssswwwwso.", ".oo...oo...."],
    ["..........kk", ".........owo", "...oooooowwwo", "oowwwwwwwwweo", ".ossswwwwwsso", "oo........oo."]],
  fox: [["............o.o.", "...........orro.", "..........orrero", "wro.ooooooorrrrk", "wrrrrrrrRRRRrwo.", ".orrrrrrrrrrro..", "....o.o...o.o...", "....d.d...d.d..."],
    ["............o.o.", "...........orro.", "ww........orrero", "orroooooooorrrrk", ".orrrrrrRRRRrwo.", "..orrrrrrrrrro..", "...o.....o...o..", "..d.......d...d."]],
  ptarm: [["k.o..o.", ".owwwwo", "owwwwweo", ".osswo..", "..oo...."], ["..owwo..", "k.owwwo.", "owwwwweo", ".osswo..", "........"]],
};
const LC = { o: "#2c2632", w: "#f6f9fd", s: "#b8c4dc", k: "#1e1c26", e: "#121016", r: "#c8642c", R: "#e48c44", d: "#3a2626" };
export function critter(ctx, kind, x, y, f, flip, lift = 0) {
  const g = LIFE[kind][f % LIFE[kind].length], h = g.length, w = Math.max(...g.map((r) => r.length));
  const X = Math.round(x * 2) / 2, Y = Math.round((y - lift) * 2) / 2;
  ctx.fillStyle = "rgba(70,80,150,0.35)"; ctx.fillRect(Math.round(x * 2) / 2 - w * 0.22, Math.round(y * 2) / 2, w * 0.44, 0.5);
  g.forEach((row, j) => [...row].forEach((ch, i) => { if (!LC[ch]) return; ctx.fillStyle = LC[ch]; ctx.fillRect(X + ((flip ? w - 1 - i : i) - w / 2) * 0.5, Y + (j - h) * 0.5, 0.5, 0.5); }));
}
function lifeDrawables(list, ctx, g) { if (!OPT.life || !OPT.animals) return; for (const a of OPT.animals) list.push({ y: a.y, fn: () => critter(ctx, a.kind, a.x, a.y, a.f || 0, a.flip, a.lift || 0) }); }

// ---------------------------------------------------------------- wiring (the lab calls this before the first draw) ----
export function setup(o) {
  OPT.o = o;
  register("owns", (d) => OWNED.has(d.t), SET);
  register("drawDecor", drawDecor, SET);
  register("shadowItem", shadowItem, SET);
  register("groundMarks", groundMarks, SET);
  register("drawables", lifeDrawables, SET);
  register("key", () => "rw" + OPT.o, SET);
  const orig = RIME_ART.spawn.rimegate;
  RIME_ART.spawn.rimegate = (ctx, time) => {
    const G = bakeGate();
    ctx.save(); ctx.beginPath(); ctx.rect(G ? G.box[0] + G.box[2] : 0, -60, W + 120, H + 120); ctx.clip(); orig(ctx, time); ctx.restore();
    drawGateFar(ctx, time);
    if (!DECOR.some((d) => d.t === "rmgate" && d.v === 9)) drawGateNear(ctx, time);
  };
  RIME_ART.cast.rimegate = (ctx) => { const G = bakeGate(); if (!G) return; const [x, y, w, h] = G.box; ctx.drawImage(G.far, x, y, w, h); ctx.drawImage(G.near, x, y, w, h); };
}
