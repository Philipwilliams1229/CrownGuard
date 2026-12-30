// The overhaul: the calm meadow (art/briefs/overhaul-build-millrace.md, B5; the owner's pick: round 2's
// meadow "1. Calm", concept/overhaul2-ground.js `repaint(..., "meadow", { k: 1 })`).
//
// BAKE ONLY. Registers the `ground` slot: world.js groundLayer calls it after paintTurf, before the road
// and the water. It repaints the turf (every pixel but the wood's floor, and the sea where there is one)
// into the calm meadow:
//   - big quiet masses: world-space value noise (~165 units) cut into the realm's own turf ramp
//     (turfTones: tones 2 / 2 / 3 / 4, cool hollows, warm dry rises), their edges frayed in the game's own
//     blade strokes (DITH), sparse dark blade flecks thicker on the masses' rims;
//   - the swells lit from the LEVEL'S sun (world.js reliefOf: the same convention as today's turf and the
//     apron), damper and darker toward water;
//   - two stands of tall grass in seed (a low prism with a lit back rim, a dark front of blades and a
//     shadow along DAY.fall), one white-and-buttercup drift;
//   - edges: a trampled verge along the road (under the road's own edge), damp turf and a few rushes at
//     the water, a shade pool down-sun of each lone tree and rock, the wood's foot in shade with a ragged
//     fringe of long grass (it REPLACES today's hem of bushes: OVH.flags.hem = false, see below).
// Everything is world-space (absolute art px = 2 x board units), so the same numbers run on past the
// board's edge (overhaul/apron.js `apronGround`) without a seam. Nothing is kept after the bake.
//
// THE HEM (today's bushes and ferns along the treeline): OFF under the overhaul. They are the old
// bushSprite (still listed as old-style), and at noon they are drawn inside paintTurf BEFORE this pass,
// so the repaint would cut them; the meadow paints the wood's foot itself (shade band + long-grass
// fringe, flat, in the ground), and the standing silhouette at the edge is the trees builder's wood.
//
// For the lead: meadowKey() (append to OVH.key); MEADOW_PROF (ms of the last bake, parts).
import { register, OVH } from "./index.js";
import { W, H, PATH_HALF, WALL_W } from "../../data/constants.js";
import { posAt, TOTAL_LEN } from "../../engine/path.js";
import { RIVERS, PONDS, FOREST, COAST, DECOR, forestDepthAt, riverPast, inSea, seaDepthAt, decorFootprint } from "../../data/terrain.js";
import { buildableAt } from "../../engine/actions.js";
import { REALM } from "../../data/maps.js";
import { DAY } from "../../data/sun.js";
import { turfTones, DITH, reliefOf } from "../world.js";
import * as WATER from "./water.js";

export const MEADOW_V = 1;
export const meadowKey = () => `m${MEADOW_V}`;
export const MEADOW_PROF = {};

// ---- noise, all in absolute art px (so it runs on past the board) ----
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const h32 = (x, y, s = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const vn = (x, y, s = 0) => {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h32(xi, yi, s), b = h32(xi + 1, yi, s), c = h32(xi, yi + 1, s), d = h32(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x, y, s = 0) => 0.55 * vn(x, y, s) + 0.3 * vn(x * 2.1 + 5.2, y * 2.1 + 1.3, s + 7) + 0.15 * vn(x * 4.3 + 9.1, y * 4.3 + 3.7, s + 13);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map((r) => r.map((v) => (v + 0.5) / 16));
const BAYF = Float64Array.from(BAY.flat());   // (the same, flat: [(Y & 3) * 4 + (X & 3)])
export const dith = (X, Y) => DITH[(Y & 127) * 128 + (X & 127)];

// the calm meadow's dials (concept strength 1)
export const M1 = { sc: 330, thr: [0.34, 0.47, 0.66], tones: [2, 2, 3, 4], fleck: 0.018, dry: 0.04, verge: 0.03, stands: 2, standH: 7, standR: 20, drifts: 1 };
export const DRY = hex("#d6c670"), DAMP = hex("#2f6a58"), PALE = hex("#c8b878");
export const seedOf = () => 11 + (((REALM && REALM.seed) | 0) % 997 + 997) % 997;

// the realm's ramp: G(tone, temp) -> [r, g, b] (7 tones x cool / plain / warm), and the colour sets a
// pixel is tested against (the turf's own palette, the wood floor's)
export function palette() {
  const T = turfTones(REALM);
  const G = (tone, temp = 1) => T.meadow[clamp(tone, 0, 6) * 3 + temp];
  const pack = (c) => (c[0] << 16) | (c[1] << 8) | c[2];
  return { G, look: T.look, turf: new Set(T.meadow.map(pack)), floor: new Set(T.floor.map(pack)), pack };
}

// A FIELD on a coarse grid of S art px over a rect of art px, read back eased between its points. The meadow asks its fields
// some four million times a board, so they are plain records read by top-level functions (closures here ran 2-3x slower from
// the second board on): fieldRow(F, Y) once a row, then fieldAt(F, a, X) with the field's own array a.
const field = (X0, Y0, w, h, S, two) => {
  const gw = Math.ceil(w / S) + 4, gh = Math.ceil(h / S) + 4, gx0 = Math.floor(X0 / S) - 1, gy0 = Math.floor(Y0 / S) - 1, n = gw * gh;
  const XI = new Int32Array(w + 1), XU = new Float64Array(w + 1);   // each column's grid point and how far past it (0..1)
  for (let i = 0; i <= w; i++) { const fx = (X0 + i) / S - gx0; XI[i] = clamp(fx | 0, 0, gw - 2); XU[i] = fx - XI[i]; }
  return { a: new Float32Array(n), b: two ? new Float32Array(n) : null, XI, XU, gw, gh, gx0, gy0, S, X0, yq: 0, v: 0 };
};
export function fieldRow(F, Y) { const fy = Y / F.S - F.gy0, yi = clamp(fy | 0, 0, F.gh - 2); F.yq = yi * F.gw; F.v = fy - yi; }
export function fieldAt(F, a, X) {
  const i = X - F.X0, q = F.yq + F.XI[i], u = F.XU[i], v = F.v, gw = F.gw;
  return (a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + gw] * (1 - u) + a[q + gw + 1] * u) * v;
}

// ---- the height field on a coarse grid (4 art px), with its sun term ----
// a: the height, b: the sun's term
export function* heightGrid(X0, Y0, w, h, seed, S = 4) {
  const F = field(X0, Y0, w, h, S, true), { gw, gh, gx0, gy0, a: hg, b: sn } = F;
  const sc = M1.sc, sc2 = sc * 0.42;
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = (gx0 + i) * S, y = (gy0 + j) * S;
    hg[j * gw + i] = fbm(x / sc, y / sc, seed) * 0.82 + fbm(x / sc2, y / sc2, seed + 40) * 0.18;
    if (i === 0 && !(j & 7)) yield;
  }
  // the sun on the swells (world.js reliefOf: a slope rising away from the sun faces it and is lit;
  // the concept's +-10 px slope, a low sun rakes harder)
  const RL = reliefOf(palette().look), k = 2.2 * 1.4 * (RL.gain / 34) * (10 / (2 * S));
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const a = hg[j * gw + Math.max(0, i - 1)], b = hg[j * gw + Math.min(gw - 1, i + 1)];
    const c = hg[Math.max(0, j - 1) * gw + i], d = hg[Math.min(gh - 1, j + 1) * gw + i];
    sn[j * gw + i] = ((b - a) * RL.ax + (d - c) * RL.ay) * k;
  }
  return F;
}

// ---- how far (art px) from open water, signed (< 0 in it) ----
// B1's waterDist(x, y) (board units) when it exists, else terrain's riverPast and the ponds' ellipses.
// `ext`: carry each river's end segments on past the board (for the apron, near the edge).
const extend = (rv, L) => {
  const p = rv.pts, n = p.length;
  if (n < 2) return p;
  const a = p[0], b = p[1], y = p[n - 1], z = p[n - 2];
  const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, lz = Math.hypot(y[0] - z[0], y[1] - z[1]) || 1;
  return [[a[0] + (a[0] - b[0]) / la * L, a[1] + (a[1] - b[1]) / la * L], ...p, [y[0] + (y[0] - z[0]) / lz * L, y[1] + (y[1] - z[1]) / lz * L]];
};
const segDist = (pts, x, y) => {
  let best = Infinity, lim = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i - 1], q = pts[i], x1 = p[0], y1 = p[1], x2 = q[0], y2 = q[1], vx = x2 - x1, vy = y2 - y1, l2 = vx * vx + vy * vy || 1;
    const t = clamp(((x - x1) * vx + (y - y1) * vy) / l2, 0, 1);
    const ex = x - x1 - vx * t, ey = y - y1 - vy * t;
    if (ex * ex + ey * ey > lim) continue;   // (plainly further off; anything close is Math.hypot's, as before)
    const d = Math.hypot(ex, ey);
    if (d < best) { best = d; lim = d * d * (1 + 1e-9); }
  }
  return best;
};
export function waterUnits(ext = false) {
  const own = typeof WATER.waterDist === "function" && !ext ? WATER.waterDist : null;
  const far = ext ? RIVERS.map((rv) => ({ pts: extend(rv, 400), hw: rv.w / 2 })) : null;
  return (x, y) => {
    if (own) return own(x, y);
    let d = 1e6;
    if (far) for (const r of far) d = Math.min(d, segDist(r.pts, x, y) - r.hw);
    else for (const rv of RIVERS) d = Math.min(d, riverPast(rv, x, y));
    for (const p of PONDS) {
      const rx = p.w / 2, ry = p.h / 2, e = Math.hypot((x - p.x) / rx, (y - p.y) / ry);
      d = Math.min(d, (e - 1) * Math.min(rx, ry));
    }
    return d;
  };
}
// the water distance (art px, clamped to +-999) on a 4-unit grid over a rect of art px, a field; null on a dry board
export function* waterGrid(X0, Y0, w, h, ext = false) {
  if (!RIVERS.length && !PONDS.length) return null;
  const F = field(X0, Y0, w, h, 8, false), wu = waterUnits(ext);
  for (let j = 0; j < F.gh; j++) {
    for (let i = 0; i < F.gw; i++) F.a[j * F.gw + i] = clamp(wu((F.gx0 + i) * F.S / 2, (F.gy0 + j) * F.S / 2) * 2, -999, 999);
    if (!(j & 7)) yield;
  }
  return F;
}
// how deep in the wood (board units; < 0 open ground) at art px (X, Y): one bound per row / column; woodAt reads it
export function woodRows(X0, Y0, w, h) {
  if (!FOREST) return { left: false, b: null, X0, Y0 };
  const left = FOREST.edge === "left", n = left ? h : w, b = new Float32Array(n);
  for (let i = 0; i < n; i++) b[i] = left ? forestDepthAt(0, (Y0 + i + 0.5) / 2) : forestDepthAt((X0 + i + 0.5) / 2, 0);
  return { left, b, X0, Y0 };
}
export function woodAt(F, X, Y) {
  const b = F.b; if (!b) return -999;
  return F.left ? b[clamp(Y - F.Y0, 0, b.length - 1)] - (X + 0.5) / 2 : b[clamp(X - F.X0, 0, b.length - 1)] - (Y + 0.5) / 2;
}

// how far inland from the sea's waterline (board units; > 0 in the sea) at art px (X, Y): one waterline
// sample per column / row (the depth runs straight across the coast's edge), as terrain's seaDepthAt
export function seaRows(X0, Y0, w, h) {
  if (!COAST) return () => -999;
  const e = COAST.edge, along = e === "top" || e === "bottom", n = along ? w : h, L = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = ((along ? X0 : Y0) + i + 0.5) / 2;
    L[i] = e === "top" ? seaDepthAt(a, 0) : e === "bottom" ? seaDepthAt(a, H) : e === "left" ? seaDepthAt(0, a) : seaDepthAt(W, a);
  }
  if (e === "top") return (X, Y) => L[clamp(X - X0, 0, n - 1)] - (Y + 0.5) / 2;
  if (e === "bottom") return (X, Y) => L[clamp(X - X0, 0, n - 1)] - (H - (Y + 0.5) / 2);
  if (e === "left") return (X, Y) => L[clamp(Y - Y0, 0, n - 1)] - (X + 0.5) / 2;
  return (X, Y) => L[clamp(Y - Y0, 0, n - 1)] - (W - (X + 0.5) / 2);
}

// ---- the masses: one turf pixel's colour, before the edges and features ----
// massTable(G): the few colours there are, r g b each; massAt(...): where in it a pixel's colour stands.
// h, sun: heightGrid's two; wd water art px; fd wood depth units. The damp band at the water's edge (9 units,
// dithered darker) is folded in; rushes are the caller's.
export function massTable(G) {
  const C = new Uint8ClampedArray(4 * 7 * 4 * 3), G10 = G(1, 0);
  for (let ti = 0; ti < 4; ti++) for (let tone = 0; tone < 7; tone++) for (let dk = 0; dk < 4; dk++) {
    let col = G(tone, ti === 0 ? 0 : ti === 3 ? 2 : 1);
    if (ti === 3) col = mix(col, DRY, M1.dry);
    if (ti === 0) col = mix(col, DAMP, 0.08);
    if (dk & 1) col = mix(col, G10, 0.55);   // the wood's foot
    if (dk & 2) col = mix(col, G10, 0.5);    // the water's edge
    C.set(col, ((ti * 7 + tone) * 4 + dk) * 3);
  }
  return C;
}
const [THR0, THR1, THR2] = M1.thr;
export function massAt(X, Y, h, sun, wd, fd) {
  let v = h - Math.max(0, 1 - wd / 110) * 0.22 + sun;
  // under the wood's eaves the ground lies in shade (as today's turf: world.js shadeField)
  if (fd > -40) v -= 0.2 * Math.min(1, (fd + 40) / 36);
  const bz = BAYF[(Y & 3) * 4 + (X & 3)], dt = dith(X, Y), vd = v + (dt - 0.5) * 0.16 + (bz - 0.5) * 0.03;
  const ti = vd < THR0 ? 0 : vd < THR1 ? 1 : vd < THR2 ? 2 : 3;
  let tone = M1.tones[ti];
  // the turf's blades: dark strokes from the same tile, a little thicker on the masses' rims
  if (dt < 0.3) {
    const hv = h32(X, Math.floor(Y / 3), 21 + (X & 7));
    if (hv < M1.fleck * 4 * 2.2) {   // (never a blade past this, whatever the rim: most pixels stop here)
      const rimK = 1 - Math.min(1, Math.min(Math.abs(vd - THR0), Math.abs(vd - THR1), Math.abs(vd - THR2)) / 0.06);
      if (hv < M1.fleck * (2 + rimK * 2) * 2.2) tone -= 1;
    }
  }
  // the wood's foot: a deep shade band, dithered out
  const dk = (fd > -24 && bz < (fd + 24) / 18 ? 1 : 0) + (wd < 18 && wd >= -2 && bz < 1 - wd / 18 ? 2 : 0);
  return ((ti * 7 + tone) * 4 + dk) * 3;
}

// ---- a raised mass (tall grass, the wood's fringe): its footprint M (a w x h mask), painted as a low prism
// with a lit top, a dark front of blades and its shadow along the sun's fall (concept `raised`).
// S = { set(i, rgb), Z (ground row per px), SH (shadow 0..200, Uint8), w, h, X0, Y0 } in art px.
// Every pixel stands alone (it reads M and writes only itself). LAST: per column, the lowest row of the mass the
// prism over this row could still show; HX: the column's own ragged height; DX: where its shadow's steps look, per column.
export function* raised(S, M, box, h, o) {
  const { w, h: HH, X0 } = S, jag = o.jag ?? 1, seed = o.seed || 1;
  const [bx0, by0, bx1, by1] = box, ls = Math.max(o.minLen ?? 0.5, DAY.len) * (o.shadowK ?? 1), fx = DAY.fall[0], fy = DAY.fall[1];
  const sx0 = fx < 0 ? Math.floor(h * ls * Math.abs(fx) * 1.3) + 4 : 2, sx1 = fx > 0 ? Math.ceil(h * ls * fx * 1.3) + 4 : 2;
  const xa = Math.max(0, bx0 - sx0), xb = Math.min(w - 1, bx1 + sx1), ya = Math.max(0, by0 - h - 3), n = xb - xa + 1;
  if (n < 1) return;
  const HX = new Int32Array(n), LAST = new Int32Array(n).fill(-1);
  let hi = 0;
  for (let c = 0; c < n; c++) {
    const hh = HX[c] = Math.max(1, h + Math.round((vn((xa + c + X0) / 2.3, 0.5, seed) - 0.5) * 2 * jag)); if (hh > hi) hi = hh;
    for (let y = ya; y < ya + hh && y < HH; y++) if (M[y * w + xa + c]) LAST[c] = y;
  }
  const LM = Math.max(2, Math.round(hi * ls)), DX = new Int32Array(n * LM);
  for (let c = 0; c < n; c++) for (let t = 1; t <= LM; t++) DX[c * LM + t - 1] = Math.round(xa + c - fx * t);
  const R = { S, M, o, ls, fy, seed, xa, n, HX, LAST, LM, DX, DY: new Int32Array(LM), sha: o.shadow ?? 1 };
  for (let y = ya; y <= Math.min(HH - 1, by1 + Math.ceil(h * ls) + 4); y++) { raisedRow(R, y); if (!(y & 15)) yield; }
}
function raisedRow(R, y) {
  const { S, M, o, ls, fy, seed, xa, n, HX, LAST, LM, DX, DY, sha } = R, { Z, SH, w, h: HH, X0, Y0 } = S;
  for (let t = 1; t <= LM; t++) DY[t - 1] = Math.round(y - fy * t);
  for (let c = 0; c < n; c++) {
    const x = xa + c, i = y * w + x, hh = HX[c], yt = y + hh;
    if (yt < HH && M[yt * w + x]) LAST[c] = yt;
    const k = LAST[c] - y;   // the top row of the mass this pixel shows: 0 its foot .. hh its top
    if (k >= 0) {
      if (Z[i] > y + k) continue;
      Z[i] = y + k;
      S.set(i, k === hh ? o.top(x + X0, y + Y0, !M[(yt - 1) * w + x]) : o.face(x + X0, y + Y0, k, hh));
      continue;
    }
    // a blade tip poking above the top's back rim
    if (yt + 1 < HH && M[(yt + 1) * w + x] && h32(x + X0, seed, 3) < o.tipP && Z[i] <= yt + 1) {
      S.set(i, o.tip()); Z[i] = yt + 1; continue;
    }
    // its shadow on the ground, cast away from the sun
    if (Z[i] !== y) continue;
    let sh = 0;
    for (let t = 1, L = Math.max(2, Math.round(hh * ls)); t <= L; t++) {
      const mx = DX[c * LM + t - 1], my = DY[t - 1];
      if (mx >= 0 && my >= 0 && mx < w && my < HH && M[my * w + mx]) { sh = t <= 1 ? 1 : 0.8; break; }
    }
    if ((y > 0 && M[i - w]) || (y > 1 && M[i - 2 * w])) sh = 1; // the foot
    if (sh) SH[i] = Math.max(SH[i], Math.round(sh * sha * 200));
  }
}
// the colours of a stand of tall grass in seed (concept: straw-tinged heads, a lit back rim)
export function standLook(G, sd) {
  const STRAW = hex("#b8ae5c");
  const TOP = [mix(G(2, 1), STRAW, 0.22), mix(G(4, 2), STRAW, 0.4), mix(G(5, 2), hex("#e8e0a0"), 0.5), mix(G(6, 2), hex("#f4eeb8"), 0.6)];
  const FACE = [mul(G(0, 0), 0.82), G(0, 0), mix(G(0, 0), G(1, 0), 0.6)];
  return {
    seed: sd, jag: 1.6, tipP: 0.42, shadow: 1, minLen: 0.8,
    top: (x, y, rim) => {
      if (rim) return h32(x, y, sd + 1) < 0.65 ? TOP[3] : TOP[2];
      const d = dith(x, y), w = vn(x / 9, y / 5, sd + 2);
      if (d > 0.78) return TOP[2];   // (the concept's thresholds, as approved: DITH runs about -0.56..0.58,
      if (d < 0.22) return TOP[0];   // so the heads are mostly the darker straw-green, lit on the back rim)
      return w < 0.36 ? TOP[0] : TOP[1];
    },
    // the front: dark blades in columns, a lit blade here and there hanging from the lip
    face: (x, y, j, hh) => {
      if (j === 0) return FACE[0];
      const c = h32(x, 9, sd);
      if (c < 0.26 && j >= hh - 3) return TOP[1];
      return c < 0.55 ? FACE[1] : FACE[2];
    },
    tip: () => TOP[3],
  };
}
// the wood's fringe: long grass at the treeline's foot, darker and lower than a stand, a fleck of bracken
export function fringeLook(G, sd) {
  const BR = hex("#7a7034");
  const FACE = [mul(G(0, 0), 0.8), G(0, 0), mix(G(0, 0), G(1, 0), 0.5)];
  return {
    seed: sd, jag: 1.6, tipP: 0.5, shadow: 0.8, minLen: 0.6,
    top: (x, y, rim) => {
      if (rim) return h32(x, y, sd + 1) < 0.4 ? G(5, 2) : G(4, 1);
      const d = dith(x, y);
      if (d < -0.1 && h32(x >> 1, y, sd + 5) < 0.06) return mix(G(2, 1), BR, 0.5);   // a fleck of bracken
      return d > 0.3 ? G(3, 1) : d < -0.3 ? G(1, 0) : G(2, 0);
    },
    face: (x, y, j, hh) => (j === 0 ? FACE[0] : h32(x, 9, sd) < 0.2 && j >= hh - 2 ? G(2, 0) : h32(x, 9, sd) < 0.6 ? FACE[1] : FACE[2]),
    tip: () => G(4, 1),
  };
}
// the fringe's footprint at art px (X, Y): a ragged, broken band just outside the wood (~8 units)
export const fringeAt = (X, Y, fd, seed) => {
  if (fd >= -6) return false;
  const e = fd + (vn(X / 22, Y / 14, seed + 61) - 0.5) * 9 + (vn(X / 3, Y / 2.5, seed + 62) - 0.5) * 3;
  return e > -14 && vn(X / 60, Y / 60, seed + 63) > 0.3;
};
// the shadow tint (DAY.shade) and how strong
export const shadeOf = () => { const sc = DAY.shade || [42, 28, 44, 0.3]; return [sc, Math.min(0.6, sc[3] * 1.35)]; };

// =====================================================================================================
// the board: the ground layer's pixels repainted in place
// (its first pass, a ROW at a time: the engine speeds a function up as it is CALLED, so 1120 calls are soon fast, and
// stay fast on the next board, where one long loop starts slow each time. The height's own reading, fieldAt of its two
// arrays, is written out: one lookup for both)
function massRow(Y, AW, od, C, hgt, wat, wood, P, sea, KEEP, WD, FD, Z) {
  fieldRow(hgt, Y); if (wat) fieldRow(wat, Y);
  const { a, b, XI, XU, yq, v, gw } = hgt, v1 = 1 - v, r = Y * AW;
  for (let X = 0; X < AW; X++) {
    const i = r + X, o = i * 4, fd = woodAt(wood, X, Y);
    Z[i] = Y; FD[i] = fd;
    if (fd > 9 || (fd > -6 && P.floor.has((od[o] << 16) | (od[o + 1] << 8) | od[o + 2])) || (COAST && seaKeeps(od, o, sea(X, Y), P))) { KEEP[i] = 1; continue; }
    const wd = wat ? fieldAt(wat, wat.a, X) : 999, q = yq + XI[X], u = XU[X], u1 = 1 - u, d = q + gw;
    WD[i] = Math.round(clamp(wd, -999, 999));
    const c = massAt(X, Y, (a[q] * u1 + a[q + 1] * u) * v1 + (a[d] * u1 + a[d + 1] * u) * v, (b[q] * u1 + b[q + 1] * u) * v1 + (b[d] * u1 + b[d + 1] * u) * v, wd, fd);
    od[o] = C[c]; od[o + 1] = C[c + 1]; od[o + 2] = C[c + 2];
  }
}
// the sea, its sand, and what is painted on the sand's edge in neither the turf's palette nor any green
const seaKeeps = (od, o, sd, P) => sd > -(COAST.sand + 1) || (sd > -(COAST.sand + 24) && !P.turf.has((od[o] << 16) | (od[o + 1] << 8) | od[o + 2]) && !(od[o + 1] > od[o] + 10 && od[o + 1] >= od[o + 2] - 4));

// (in steps, ../steps.js)
function* paintMeadow(ctx) {
  const T0 = performance.now();
  const cv = ctx.canvas, AW = cv.width, AH = cv.height, N = AW * AH, RES = AW / W;
  if (Math.abs(RES - 2) > 1e-6) return;   // (the meadow works in art px: 2 a unit, as the game's RES)
  const img = ctx.getImageData(0, 0, AW, AH), od = img.data;
  const P = palette(), G = P.G, seed = seedOf();
  const RH = PATH_HALF * 2;

  // the road's distance (art px, from the centre line): chamfer over the board
  const roadD = new Float32Array(N);
  roadD.fill(1e9);
  for (let d = 0; d <= TOTAL_LEN; d += 0.25) { const [x, y] = posAt(d); const X = Math.round(x * 2), Y = Math.round(y * 2); if (X >= 0 && X < AW && Y >= 0 && Y < AH) roadD[Y * AW + X] = 0; }
  yield;
  yield* chamfer(roadD, AW, AH);
  const T1 = performance.now();
  const hgt = yield* heightGrid(0, 0, AW, AH, seed), wat = yield* waterGrid(0, 0, AW, AH), wood = woodRows(0, 0, AW, AH), sea = seaRows(0, 0, AW, AH);
  const T2 = performance.now();

  // which pixels stay as they are: the wood's floor (its own palette), the sea and the sand, the castle's strip
  const KEEP = new Uint8Array(N), WD = new Int16Array(N), FD = new Float32Array(N);
  const Z = new Int16Array(N), SH = new Uint8Array(N);
  const C = massTable(G);
  for (let Y = 0; Y < AH; Y++) { massRow(Y, AW, od, C, hgt, wat, wood, P, sea, KEEP, WD, FD, Z); if (!(Y & 7)) yield; }
  const T3 = performance.now();
  // (straight into the layer's own pixels: no float copy of the board kept alongside)
  const set = (i, c) => { if (KEEP[i]) return; const o = i * 4; od[o] = c[0]; od[o + 1] = c[1]; od[o + 2] = c[2]; };
  const blend = (i, c, t) => { if (KEEP[i]) return; const o = i * 4; for (let k = 0; k < 3; k++) od[o + k] = od[o + k] + (c[k] - od[o + k]) * t; };

  // ---- edges: the trampled verge, rushes at the water ----
  const vergeC = mix(G(4, 2), PALE, 0.35), RUSH = hex("#8a8a48");
  const edgeRow = (Y) => { for (let X = 0; X < AW; X++) {
    const i = Y * AW + X;
    if (KEEP[i]) continue;
    const rd = roadD[i], wd = WD[i];
    if (rd < RH + 14) {
      const t = 1 - (rd - RH + 2) / 16;
      if (BAYF[(Y & 3) * 4 + (X & 3)] < t * 0.9) blend(i, vergeC, 0.55);
      if (rd > RH + 1 && rd < RH + 9 && h32(X >> 1, Y >> 2, 31) < M1.verge * 3 && h32(X, Y, 32) < 0.5) {
        for (let j = 0; j < 3; j++) if (Y - j >= 0 && !KEEP[i - j * AW]) set(i - j * AW, j === 2 ? G(6, 2) : j === 1 ? G(4, 1) : G(2, 0));
      }
    }
    if (wd > 3 && wd < 9 && rd > RH + 6 && h32(X >> 1, Y >> 2, 41) < 0.06) {
      for (let j = 0; j < 5; j++) if (Y - j >= 0 && !KEEP[i - j * AW]) set(i - j * AW, j >= 3 ? RUSH : j >= 1 ? G(2, 0) : G(0, 0));
    }
  } };
  for (let Y = 0; Y < AH; Y++) { edgeRow(Y); if (!(Y & 31)) yield; }
  // lone trees and rocks: a shade pool down-sun (B3 lays its stand rings over this)
  const fall = DAY.fall || [0.93, 0.37];
  const decor = DECOR.filter((d) => !d.forest).map((d) => ({ x: d.x, y: d.y, s: d.s || 1, tree: ["tree", "pine", "willow", "oak", "birch"].includes(d.t) }));
  for (const d of decor) {
    const r = (d.tree ? 15 : 7) * d.s * 2, X0 = d.x * 2 + fall[0] * r * 0.27, Y0 = d.y * 2 + fall[1] * r * 0.32;
    for (let Y = Math.floor(Y0 - r); Y <= Y0 + r; Y++) for (let X = Math.floor(X0 - r * 1.3); X <= X0 + r * 1.3; X++) {
      if (X < 0 || Y < 0 || X >= AW || Y >= AH) continue;
      const i = Y * AW + X;
      if (KEEP[i]) continue;
      const e = Math.hypot((X - X0) / (r * 1.2), (Y - Y0) / (r * 0.55));
      if (e < 1 && BAY[Y & 3][X & 3] < (1 - e) * 1.6) blend(i, G(1, 0), d.tree ? 0.45 : 0.3);
    }
  }
  yield;
  const T4 = performance.now();

  // ---- the wood's fringe of long grass (in place of today's hem) ----
  const S = { set, Z, SH, w: AW, h: AH, X0: 0, Y0: 0 };
  if (FOREST) {
    // the footprint first (one noise lookup a pixel near the treeline), then the prism over it in bands
    const FM = new Uint8Array(N);
    const fringeRow = (Y) => { for (let X = 0; X < AW; X++) {
      const i = Y * AW + X, fd = FD[i];
      if (fd < -26 || fd > -5 || KEEP[i] || roadD[i] <= RH + 6 || WD[i] <= 6) continue;
      if (fringeAt(X, Y, fd, seed)) FM[i] = 1;
    } };
    for (let Y = 0; Y < AH; Y++) { fringeRow(Y); if (!(Y & 31)) yield; }
    const left = FOREST.edge === "left";
    // in bands, so the prism's search box stays small
    const span = left ? AH : AW;
    for (let s0 = 0; s0 < span; s0 += 160) {
      let lo = 1e9, hi = -1e9;
      for (let s = s0; s < Math.min(span, s0 + 160); s++) {
        const b = left ? forestDepthAt(0, s / 2) * 2 : forestDepthAt(s / 2, 0) * 2;
        lo = Math.min(lo, b); hi = Math.max(hi, b);
      }
      const box = left ? [Math.floor(lo) + 2, s0, Math.ceil(hi) + 48, Math.min(AH - 1, s0 + 159)] : [s0, Math.floor(lo) + 2, Math.min(AW - 1, s0 + 159), Math.ceil(hi) + 48];
      yield* raised(S, FM, box, 5, fringeLook(G, 700));
      yield;
    }
  }

  // ---- the meadow's features: two stands of tall grass, one flower drift ----
  // (2026-11-23 roll-out: stands keep clear of every scenery piece by its footprint, since ground pieces
  // such as a fairy ring are drawn after the meadow, and go first where no hall can stand anyway: by
  // the wood, on bank strips, between pieces, at the castle band's foot; open prime ground only last)
  const pieces = DECOR.filter((d) => !d.forest);
  const at = (xu, yu) => { const X = clamp(Math.round(xu * 2), 0, AW - 1), Y = clamp(Math.round(yu * 2), 0, AH - 1); return Y * AW + X; };
  const free = (xu, yu, pad, rx = pad, ry = pad * 0.5) => {
    if (xu - rx < 8 || xu + rx > W - WALL_W - 6 || yu - ry < 8 || yu + ry > H - 6) return false;
    // the footprint's middle and four rims: off the verge, out of the damp band, out of the wood and the sand
    for (const [dx, dy] of [[0, 0], [-rx, 0], [rx, 0], [0, -ry], [0, ry]]) {
      const i = at(xu + dx, yu + dy);
      if (KEEP[i] || roadD[i] < RH + 16 || WD[i] < 16 || FD[i] > -7) return false;
      if (COAST && inSea(xu + dx, yu + dy, COAST.sand + 18)) return false;
    }
    if (roadD[at(xu, yu)] < RH + pad * 2) return false;
    for (const d of pieces) {
      const r = d.t === "tree" || d.t === "pine" || d.t === "willow" ? 16 * (d.s || 1) : decorFootprint(d) * 0.6 + 10;
      if (Math.hypot((d.x - xu) / (rx + r), (d.y - yu) / (ry + r * 0.8)) < 1) return false;
    }
    return true;
  };
  // whether no hall could stand on at least `need` of a footprint's five points (asked a point at a time, only as far
  // as the answer needs: `st` keeps how many were asked, and how many barred, for a later pass)
  const G0 = { towers: [] };
  const noHall = (st, need, xu, yu, rx, ry) => {
    const pt = [[0, 0], [-rx * 0.7, 0], [rx * 0.7, 0], [0, -ry * 0.8], [0, ry * 0.8]];
    while (st.n < need && st.n + 5 - st.k >= need) {
      const [dx, dy] = pt[st.k++];
      try { if (!buildableAt(G0, xu + dx, yu + dy, "archer")) st.n++; } catch (e) { /* (an engine read the bake can't answer: count it buildable) */ }
    }
    return st.n >= need;
  };
  const feature = (x, y) => x >= 0 && y >= 0 && x < AW && y < AH && !KEEP[y * AW + x] && roadD[y * AW + x] > RH + 14 && WD[y * AW + x] > 10;
  let s = seed * 977 + 7;
  const R = () => (s = (Math.imul(s, 1664525) + 1013904223) | 0, (s >>> 0) / 4294967296);
  const cand = [];
  for (let t = 0; t < 700; t++) cand.push([20 + R() * (W - WALL_W - 40), 20 + R() * (H - 40)]);
  const placed = [];
  const take = (n, rx, ry, want = 0) => {
    const out = [];
    const ok = new Map(), nh = new Map();   // (each candidate tested once, whatever the pass)
    for (const need of want ? [want, 3, 0] : [0]) {
      for (let c = 0; c < cand.length; c++) {
        const [x, y] = cand[c];
        if (out.length >= n) break;
        if (placed.some((p) => Math.hypot(p[0] - x, p[1] - y) < p[2] + rx + 40)) continue;
        if (!ok.has(c)) ok.set(c, free(x, y, rx * 0.8, rx, ry));
        if (!ok.get(c)) continue;
        if (need) { if (!nh.has(c)) { if (nh.size >= 90) continue; nh.set(c, { k: 0, n: 0 }); } if (!noHall(nh.get(c), need, x, y, rx, ry)) continue; }
        out.push([x, y, rx]); placed.push([x, y, rx]);
      }
    }
    return out;
  };
  const stands = take(M1.stands, M1.standR, M1.standR * 0.5, 5);
  yield;
  for (let n = 0; n < stands.length; n++) {
    const [x, y, rx] = stands[n];
    const M = new Uint8Array(N), box = blob(M, AW, AH, x, y, rx * 1.1, rx * 0.44, { seed: seed + 100 + n, rag: 0.6, warp: 1.05, ok: feature });
    yield* raised(S, M, box, M1.standH, standLook(G, seed + 200 + n));
  }
  yield;
  const drifts = take(M1.drifts, 26, 14);
  drifts.forEach(([x0, y0], n) => {
    const X = x0 * 2, Y = y0 * 2, RX = 52, RY = 26, cols = [hex("#f4f0e0"), hex("#f2d030")], dens = 0.26;
    for (let y = Y - RY * 1.5; y < Y + RY * 1.5; y += 2) for (let x = X - RX * 1.5; x < X + RX * 1.5; x += 2) {
      const e = Math.hypot((x - X) / RX, (y - Y) / RY) + (fbm(x / 30, y / 20, seed + 300 + n) - 0.5) * 0.8;
      if (e > 1) continue;
      const xi = Math.round(x + (h32(x, y, 301) - 0.5) * 2), yi = Math.round(y + (h32(x, y, 302) - 0.5) * 2);
      if (!feature(xi, yi) || !feature(xi + 1, yi + 1) || !feature(xi - 1, yi)) continue;
      if (h32(xi, yi, 303) > dens * (1.35 - e)) continue;
      const c = cols[h32(xi, yi, 304) < 0.62 ? 0 : 1], i = yi * AW + xi;
      set(i - 1, mul(c, 0.9)); set(i, c); set(i + 1, mul(c, 0.86)); set(i + AW, mul(c, 0.7)); set(i + AW - 1, G(1, 0)); set(i + AW + 1, G(1, 0));
    }
  });
  const T5 = performance.now();

  yield;
  // ---- shadows, then into the layer ----
  const [sc, sa] = shadeOf();
  for (let i = 0; i < N; i++) {
    if (KEEP[i] || !SH[i]) continue;
    const a = sa * SH[i] / 200, o = i * 4;
    od[o] = od[o] * (1 - a) + sc[0] * a; od[o + 1] = od[o + 1] * (1 - a) + sc[1] * a; od[o + 2] = od[o + 2] * (1 - a) + sc[2] * a;
  }
  yield;
  ctx.putImageData(img, 0, 0);
  const T6 = performance.now();
  Object.assign(MEADOW_PROF, { road: T1 - T0, fields: T2 - T1, masses: T3 - T2, edges: T4 - T3, features: T5 - T4, out: T6 - T5, total: T6 - T0, feat: Math.round(T5 - T4), stands: stands.length, drifts: drifts.length });
  if (typeof window !== "undefined") window.__ovhMeadow = MEADOW_PROF;   // (labs read it)
}

// a noisy ellipse footprint (board units in, art px out); returns its box
function blob(M, AW, AH, xu, yu, rx, ry, o = {}) {
  const X = xu * 2, Y = yu * 2, RX = rx * 2, RY = ry * 2, s = o.seed || 1, rag = o.rag ?? 0.35;
  const box = [Math.floor(X - RX * 1.4), Math.floor(Y - RY * 1.4), Math.ceil(X + RX * 1.4), Math.ceil(Y + RY * 1.4)];
  for (let y = Math.max(0, box[1]); y <= Math.min(AH - 1, box[3]); y++) for (let x = Math.max(0, box[0]); x <= Math.min(AW - 1, box[2]); x++) {
    const e = Math.hypot((x - X) / RX, (y - Y) / RY) + (fbm(x / 26, y / 20, s) - 0.5) * (o.warp ?? 0.7) + (vn(x / 2.6, y / 2.2, s + 3) - 0.5) * rag;
    if (e < 1 && (!o.ok || o.ok(x, y))) M[y * AW + x] = 1;
  }
  return box;
}
// two-pass chamfer distance in place (0 = seed, else a big number). `v` starts each pixel; the neighbours already
// done are carried along the row (p: the one before; b0 b1 b2: the three in the row above / below)
function* chamfer(d, AW, AH) {
  const D = Math.SQRT2, FAR = 2e9;
  for (let y = 0; y < AH; y++) {
    const r = y * AW, up = r - AW;
    let p = FAR, b0 = FAR, b1 = y ? d[up] : FAR;
    for (let x = 0; x < AW; x++) {
      const b2 = y && x < AW - 1 ? d[up + x + 1] : FAR; let v = d[r + x];
      if (v) { if (p + 1 < v) v = p + 1; if (b1 + 1 < v) v = b1 + 1; if (b0 + D < v) v = b0 + D; if (b2 + D < v) v = b2 + D; d[r + x] = v = Math.fround(v); }
      p = v; b0 = b1; b1 = b2;
    }
  }
  yield;
  for (let y = AH - 1; y >= 0; y--) {
    const r = y * AW, dn = r + AW, low = y < AH - 1;
    let p = FAR, b0 = FAR, b1 = low ? d[dn + AW - 1] : FAR;
    for (let x = AW - 1; x >= 0; x--) {
      const b2 = low && x > 0 ? d[dn + x - 1] : FAR; let v = d[r + x];
      if (v) { if (p + 1 < v) v = p + 1; if (b1 + 1 < v) v = b1 + 1; if (b0 + D < v) v = b0 + D; if (b2 + D < v) v = b2 + D; d[r + x] = v = Math.fround(v); }
      p = v; b0 = b1; b1 = b2;
    }
  }
}

// (labs only: ?nomeadow=1 leaves today's turf and hem, for before / after pairs on the same build)
const labOff = typeof location !== "undefined" && /[?&]nomeadow=1/.test(location.search);
if (!labOff) {
  register("ground", (ctx) => paintMeadow(ctx));
  OVH.flags.hem = false;
}
