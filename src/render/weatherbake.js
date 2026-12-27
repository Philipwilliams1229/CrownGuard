// ============ WEATHER ART (the bakes) ============
// Everything the weather painters (render/weatherfx.js) stamp, painted art
// pixel by art pixel ONCE and memo'd: the big washes as dithered, stepped
// layers (fog banks, blowing snow, ash, storm-cloud shadow), the falling
// things as small sheets drawn through canvas patterns (rain, snow, ash), and
// the sprites (bolts, puddles, splashes, mist lobes, wisps, faces, frost,
// boulders, smoke, flame tongues, impact bursts, daze stars, toast icons).
//
// Two grains:
//   * layers are 1 texel per world unit (fog, mist) or 2 (snow drifts, ash,
//     cloud shadow) and drawn with smoothing off, so a dither reads as a
//     chunky 2x2 pixel step at 1x — tones change in stepped bands and only
//     their EDGES are dithered (never a screen-door over the whole board).
//   * sprites are PX art pixels per unit like the rest of the game (paint.js).
// Layers that drift are periodic in x (and y where they scroll that way), so
// they wrap without a seam. Nothing here runs per frame except the memo look-up.

import { W, H } from "../data/constants.js";
import { PX } from "./paint.js";
import { VIEW } from "./view.js";
import { release, releaseDeep } from "./release.js";

// ---- pixels ----------------------------------------------------------------
const CC = {};
export const C = (h) => CC[h] || (CC[h] = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
export const INK = C("#241a26");
export const mk = (w, h) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
export const grid = (w, h) => {
  const cv = mk(w, h), W2 = cv.width, H2 = cv.height;
  const c = cv.getContext("2d", { willReadFrequently: true });
  const img = c.createImageData(W2, H2), d = img.data;
  const set = (x, y, k, a = 255) => {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= W2 || y >= H2) return;
    if (typeof k === "string") k = C(k);
    const i = (y * W2 + x) * 4;
    d[i] = k[0]; d[i + 1] = k[1]; d[i + 2] = k[2]; d[i + 3] = a;
  };
  // set only where nothing stronger is
  const add = (x, y, k, a = 255) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W2 || y >= H2) return; if (d[(y * W2 + x) * 4 + 3] < a) set(x, y, k, a); };
  const al = (x, y) => (x < 0 || y < 0 || x >= W2 || y >= H2 ? 0 : d[(y * W2 + x) * 4 + 3]);
  // ink round the silhouette (4-neighbours of solid pixels), `passes` deep
  const done = (ink = null, passes = 1, solid = 128) => {
    for (let p = 0; p < (ink ? passes : 0); p++) {
      const hit = [];
      for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
        if (al(x, y) >= solid) continue;
        if (al(x - 1, y) >= solid || al(x + 1, y) >= solid || al(x, y - 1) >= solid || al(x, y + 1) >= solid) hit.push(x, y);
      }
      for (let i = 0; i < hit.length; i += 2) set(hit[i], hit[i + 1], ink, 255);
    }
    c.putImageData(img, 0, 0);
    return cv;
  };
  return { cv, W: W2, H: H2, d, set, add, al, done };
};

// ---- noise -----------------------------------------------------------------
export const h2 = (x, y, s = 0) => {
  let n = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
};
// value noise with cells cx x cy; periodic over px / py cells when given
export const vnoise = (x, y, cx, cy, seed, px = 0, py = 0) => {
  const u = x / cx, v = y / cy, gx = Math.floor(u), gy = Math.floor(v);
  let fx = u - gx, fy = v - gy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const X = (i) => (px ? ((i % px) + px) % px : i), Y = (j) => (py ? ((j % py) + py) % py : j);
  const x0 = X(gx), x1 = X(gx + 1), y0 = Y(gy), y1 = Y(gy + 1);
  return (h2(x0, y0, seed) * (1 - fx) + h2(x1, y0, seed) * fx) * (1 - fy) + (h2(x0, y1, seed) * (1 - fx) + h2(x1, y1, seed) * fx) * fy;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
// a dither threshold that isn't a regular screen: Bayer softened by noise
const thr = (x, y) => bay(x, y) * 0.6 + h2(x, y, 99) * 0.4;
const sstep = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const MEMO = new Map();
export const memo = (key, make) => { let s = MEMO.get(key); if (!s) { if (MEMO.size > 900) MEMO.clear(); s = make(); MEMO.set(key, s); } return s; };

// ---- the big layers of ONE battle ----------------------------------------------
// A board's fog, wet road and silt, a screen's frost and rain curtain: 0.4-4 MB each. In MEMO every board's stayed for
// the whole session (+9 MB for each fog level played). Here a SLOT holds one piece, this battle's: a new board or a new
// view takes its place and the old canvas hands its pixels back, and keepFor() drops what the level on screen never draws.
// `realm` null: the same on every board (the fog's banks), so the next level of that weather finds it ready.
const BIG = new Map();   // slot -> { kind, realm, key, v }
export const big = (slot, kind, realm, key, make) => {
  const s = BIG.get(slot);
  if (s && s.key === key && s.realm === realm) return s.v;
  if (s) { BIG.delete(slot); releaseDeep(s.v); }   // first, so the new one has the old one's room
  const v = make();
  BIG.set(slot, { kind, realm, key, v });
  return v;
};
export const held = (slot) => BIG.get(slot)?.v || null;
export const keepFor = (kind, realm) => {
  for (const [slot, s] of BIG) if (s.kind !== kind || (s.realm !== null && s.realm !== realm)) { BIG.delete(slot); releaseDeep(s.v); }
  FIELDS.clear();
};
// a copy on a plain canvas (a grid's is willReadFrequently, so CPU-backed): a big layer stamped every frame stays on the
// GPU. The grid's own canvas is done with (its pixels are still in G.d for tilesOf).
const plain = (src) => { const cv = mk(src.width, src.height); cv.getContext("2d").drawImage(src, 0, 0); release(src); return cv; };

// ---- stepped, dithered layers ------------------------------------------------
// F: a density field (Float32Array, tw x th, 0..1). Each texel becomes one of
// 5 levels (alpha `al`), the fraction between levels dithered; a texel on the
// upper-left (sun) side of a thicker patch takes `lit`, on the lower-right
// `shade`, the thickest `core`. `wrap` makes the neighbour test periodic
// (both ways: every wrapped field tiles in x and y).
const stepped = (F, tw, th, lo, hi, al, cols, wrap, floor = 0) => {
  const G = grid(tw, th), lit = C(cols.lit), base = C(cols.base), shade = C(cols.shade), core = C(cols.core);
  const at = wrap
    ? (x, y) => F[(((y % th) + th) % th) * tw + (((x % tw) + tw) % tw)]
    : (x, y) => F[Math.max(0, Math.min(th - 1, y)) * tw + Math.max(0, Math.min(tw - 1, x))];
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const f = F[y * tw + x];
    const v = floor + (1 - floor) * sstep(lo, hi, f);
    let lv = v * 4, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    b = Math.min(4, b);
    if (!al[b]) continue;
    const g = f - at(x - 3, y - 3);
    const k = b === 4 ? core : g > 0.035 ? lit : g < -0.035 ? shade : base;
    G.set(x, y, k, al[b]);
  }
  return G.done();
};

// ---- FOG -------------------------------------------------------------------
// Two fields: the BANKS (periodic both ways, drifting: their cells divide the
// board, so beyond it, on a tall screen, they tile on with no seam) and the
// LIE OF THE LAND (static: thick over the wood; the water gets no more than
// the land round it). The banks are baked thick and patchy, so as the sun burns it off they
// break into patches. bakeFogWide is the land again over the board and
// FOG_WIDE units past each edge, where it eases to the edges' mean.
const FOG_COLS = { lit: "#fbf3e0", base: "#e2e7e6", shade: "#b9c3cc", core: "#eef1ee" };
const FOG_AL = [0, 62, 104, 146, 186];
// the land over a world rect (x0, y0 multiples of 8), sampled every 8 units
// and eased between; past the board's edge each sample takes the nearest
// edge's value, easing to the mean of all four edges over LAND_EASE units
const LAND_EASE = 120;
const landField = (landAt, x0, y0, tw, th) => {
  const S8 = 8, sw = Math.ceil(tw / S8) + 2, sh = Math.ceil(th / S8) + 2, L8 = new Float32Array(sw * sh);
  const out = (x, y) => x < 0 || y < 0 || x > W + S8 || y > H + S8;
  let mean = 0;
  if (out(x0, y0) || out(x0 + tw, y0 + th)) {
    let n = 0;
    for (let i = 0; i < W; i += S8) { mean += landAt(i, 0) + landAt(i, H - 1); n += 2; }
    for (let j = 0; j < H; j += S8) { mean += landAt(0, j) + landAt(W - 1, j); n += 2; }
    mean /= n;
  }
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    const x = x0 + i * S8, y = y0 + j * S8;
    if (!out(x, y)) { L8[j * sw + i] = landAt(x, y); continue; }
    const cx = Math.max(0, Math.min(W - 1, x)), cy = Math.max(0, Math.min(H - 1, y)), e = landAt(cx, cy);
    L8[j * sw + i] = e + (mean - e) * sstep(0, LAND_EASE, Math.hypot(x - cx, y - cy));
  }
  const L = new Float32Array(tw * th);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const u = x / S8, v = y / S8, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
    const l = (L8[j * sw + i] * (1 - fx) + L8[j * sw + i + 1] * fx) * (1 - fy) + (L8[(j + 1) * sw + i] * (1 - fx) + L8[(j + 1) * sw + i + 1] * fx) * fy;
    L[y * tw + x] = l * (0.55 + 0.6 * vnoise(x0 + x, y0 + y, 46, 30, 14)) + 0.06 * vnoise(x0 + x, y0 + y, 18, 12, 15);
  }
  return L;
};
// the banks are the same on every board (made from constants alone); only the land is a realm's own
export const fogBanks = () => big("banks", "fog", null, "", () => {
  const tw = W, th = H;
  const B = new Float32Array(tw * th);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    B[y * tw + x] = 0.52 * vnoise(x, y, 140, 80, 11, 6, 7) + 0.3 * vnoise(x, y, 70, 40, 12, 12, 14) + 0.18 * vnoise(x, y, 35, 20, 13, 24, 28);
  }
  return {
    thick: plain(stepped(B, tw, th, 0.28, 0.74, FOG_AL, FOG_COLS, true, 0.22)),
    patchy: plain(stepped(B, tw, th, 0.5, 0.82, FOG_AL, FOG_COLS, true, 0)),
  };
});
export const bakeFogLand = (key, landAt) => big("land", "fog", key, "board", () =>
  plain(stepped(landField(landAt, 0, 0, W, H), W, H, 0.18, 0.7, FOG_AL, FOG_COLS, false, 0)));
// how far (units) the wide fog runs past each edge of the board
export const FOG_WIDE = 160;
export const bakeFogWide = (key, landAt) => big("land", "fog", key, "wide", () => {
  const tw = W + 2 * FOG_WIDE, th = H + 2 * FOG_WIDE;
  return plain(stepped(landField(landAt, -FOG_WIDE, -FOG_WIDE, tw, th), tw, th, 0.18, 0.7, FOG_AL, FOG_COLS, false, 0));
});
// warm light breaking through: shafts from the upper left, as wide bands on a
// diagonal (one layer a little wider than the board, swayed slowly). `m`: run
// m units past the board's top, bottom and sides too (the wide fog)
export const fogShafts = (m = 0) => big("shafts", "fog", null, m, () => {
  const tw = W + 160 + 2 * m, th = H + 2 * m, G = grid(tw, th), k = C("#ffe2a8");
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const X = x - m, Y = y - m;
    const u = X + Y * 0.62;                                   // along the slant
    const band = vnoise(u, 0, 64, 1, 21) * 0.75 + vnoise(u, 0, 23, 1, 22) * 0.25;
    const v = sstep(0.55, 0.8, band) * (0.45 + 0.55 * (1 - Math.max(0, Math.min(1, Y / H))));
    let lv = v * 3, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    if (b > 0) G.set(x, y, k, [0, 70, 130, 180][Math.min(3, b)]);
  }
  return plain(G.done());
});
// a soft, ragged clearing in a 1-unit layer, for destination-out: fully clear
// inside half its radius, thinning out in dithered steps to r
export const clearing = (r) => memo(`clr|${r}`, () => {
  const n = Math.ceil(r) * 2 + 2, G = grid(n, n), c = n / 2, k = [0, 0, 0];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy);
    const rr = r * (0.88 + 0.18 * vnoise(Math.atan2(dy, dx) * 6 + 20, 0, 1, 1, 31 + r));
    if (d > rr) continue;
    const v = d < rr * 0.5 ? 1 : 1 - (d - rr * 0.5) / (rr * 0.5);
    let lv = v * 4, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    if (b > 0) G.set(x, y, k, Math.round((Math.min(4, b) / 4) * 255));
  }
  return { cv: G.done(), r: c };
});

// a hall's thinning in the fog (owner, 2026-11-24: the fog "lightens up" where it drifts over a hall
// instead of a ragged hole being cut round it): a smooth, round-shouldered ellipse rx x ry (units),
// full in its middle, easing out over its outer half in eight Bayer-dithered steps (no ragged rim)
export const thinning = (rx, ry) => memo(`thin|${rx}|${ry}`, () => {
  const w = Math.ceil(rx) * 2 + 2, h = Math.ceil(ry) * 2 + 2, G = grid(w, h), cx = w / 2, cy = h / 2, k = [0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
    if (d >= 1) continue;
    const v = 1 - sstep(0.4, 1, d);
    let b = Math.floor(v * 8);
    if (v * 8 - b > bay(x, y)) b++;
    if (b > 0) G.set(x, y, k, Math.round((Math.min(8, b) / 8) * 255));
  }
  return { cv: G.done(), ax: cx, ay: cy };
});

// ---- periodic drift layers (snow drifts, ash, storm-cloud shadow) -----------
// texel 2 units, tile tw x th texels, periodic both ways; cells cx x cy texels
const drift = (key, tw, th, cx, cy, lo, hi, al, cols, seed) => memo(key, () => {
  const F = new Float32Array(tw * th), px = tw / cx, py = th / cy;
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    F[y * tw + x] = 0.6 * vnoise(x, y, cx, cy, seed, px, py) + 0.4 * vnoise(x, y, cx / 2, cy / 2, seed + 1, px * 2, py * 2);
  }
  return stepped(F, tw, th, lo, hi, al, cols, true);
});
export const snowDrift = (near) => near
  ? drift("drift|n", 240, 120, 60, 12, 0.5, 0.85, [0, 60, 110, 160, 200], { lit: "#ffffff", base: "#eef4fa", shade: "#c6d6e6", core: "#ffffff" }, 41)
  : drift("drift|f", 240, 160, 80, 20, 0.4, 0.8, [0, 40, 75, 110, 140], { lit: "#f6faff", base: "#e2ecf6", shade: "#bccde0", core: "#f2f7fc" }, 43);
export const ashHaze = () => drift("ash3", 280, 140, 70, 35, 0.4, 0.9, [0, 30, 52, 74, 92], { lit: "#c4b0a0", base: "#9a8880", shade: "#74625e", core: "#887670" }, 47);
export const stormShade = () => drift("sshade", 220, 140, 55, 35, 0.45, 0.85, [0, 34, 60, 86, 110], { lit: "#1c2438", base: "#141a2c", shade: "#0c1020", core: "#0a0d1a" }, 49);

// ---- falling sheets (drawn through patterns) ---------------------------------
// tw x th units at PX, periodic: streaks / flakes wrap at the tile's edges
const sheet = (key, tw, th, paint, px = PX) => memo(key, () => {
  const G = grid(tw * px, th * px);
  const set = (x, y, k, a) => G.set(((Math.round(x) % G.W) + G.W) % G.W, ((Math.round(y) % G.H) + G.H) % G.H, k, a);
  paint(set, G.W, G.H);
  return G.done();
});
// snow: far — fine single art pixels; near — fat flakes with a wind smear
export const snowSheet = (near) => near
  ? sheet("snow|n", 170, 130, (set, w, h) => {
    for (let i = 0; i < 30; i++) {
      const x = h2(i, 1, 61) * w, y = h2(i, 2, 61) * h, big = h2(i, 4, 61) < 0.4;
      set(x, y, C("#ffffff"), 255); set(x + 1, y, C("#ffffff"), 255); set(x, y + 1, C("#e6eef8"), 255); set(x + 1, y + 1, C("#e6eef8"), 255);
      if (big) { set(x - 1, y, C("#ffffff"), 230); set(x + 2, y + 1, C("#d6e2f0"), 200); set(x, y - 1, C("#ffffff"), 230); }
      for (let s = 2; s < 5 + (big ? 3 : 0); s++) set(x + s, y + (s > 4 ? 1 : 0), C("#dfe9f5"), 190 - s * 22);   // smeared downwind (+x is upwind: wind blows to -x)
    }
    for (let i = 0; i < 7; i++) {                     // streaks: flakes too fast to see
      const x = h2(i, 6, 61) * w, y = h2(i, 7, 61) * h, L = 8 + Math.round(h2(i, 8, 61) * 8);
      for (let s = 0; s < L; s++) set(x + s, y + Math.floor(s / 6), C("#f4f8fc"), 120 + (s < 2 ? 100 : 0));
    }
  })
  : sheet("snow|f1", 120, 92, (set, w, h) => {          // 1 texel a unit, for the layer
    for (let i = 0; i < 60; i++) {
      const x = h2(i, 1, 63) * w, y = h2(i, 2, 63) * h;
      set(x, y, h2(i, 3, 63) < 0.3 ? C("#c8d6e8") : C("#f2f6fc"), 210);
    }
  }, 1);
export const ashSheet = () => sheet("ashfall1", 150, 130, (set, w, h) => {   // 1 texel a unit
  for (let i = 0; i < 40; i++) {
    const x = h2(i, 1, 67) * w, y = h2(i, 2, 67) * h, t = h2(i, 3, 67);
    const k = t < 0.15 ? C("#b0a098") : t < 0.6 ? C("#5a4c4c") : C("#3a3034");
    set(x, y, k, 230);
    if (t > 0.6) set(x + 1, y, k, 170);
  }
}, 1);

// ---- storm sprites -------------------------------------------------------------
const put = (G, x, y, s, k, a = 255) => { for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) G.add(x + i - (s >> 1), y + j - (s >> 1), k, a); };
// A forked bolt from the board's top down to (x, y): baked once per strike.
// `hot` is the white flash frame (all white, a wider halo).
// Each stroke is its own sprite, up to the board's height, seen for under a second: they
// keep their own small cache (BOLTS, the last few) instead of filling MEMO, which a storm
// level's ~150 strokes used to grow by hundreds of MB and then clear whole, fog and all.
const BOLTS = new Map();
const boltMemo = (key, make) => { let s = BOLTS.get(key); if (!s) { s = make(); BOLTS.set(key, s); if (BOLTS.size > 8) BOLTS.delete(BOLTS.keys().next().value); } return s; };
// (from the top of the VIEW: above the board on an iPad, render/view.js; -12 with the board-only view)
export const boltTop = () => Math.floor(VIEW.y0) - 12;
export const boltSprite = (x, y, seed, hot) => boltMemo(`bolt|${Math.round(x)}|${Math.round(y)}|${seed}|${hot ? 1 : 0}|${boltTop()}`, () => {
  const top = boltTop(), x0 = x + (h2(seed, 1, 71) - 0.5) * 70;
  const pts = [[x0, top]], n = 14;
  for (let i = 1; i < n; i++) {
    const u = i / n, j = (h2(seed, i + 3, 71) - 0.5) * 30 * (1 - u * 0.6);
    pts.push([x0 + (x - x0) * u + j, top + (y - top) * u + (h2(seed, i + 40, 71) - 0.5) * 6]);
  }
  pts.push([x, y]);
  const forks = [];
  for (const [fi, side] of [[3 + Math.floor(h2(seed, 9, 71) * 3), -1], [7 + Math.floor(h2(seed, 10, 71) * 3), 1]]) {
    let [fx, fy] = pts[fi]; const f = [[fx, fy]], len = 34 + 40 * h2(seed, fi, 72), m = 5;
    for (let i = 1; i <= m; i++) { fx += side * (len / m) * (0.6 + 0.6 * h2(seed, fi * 9 + i, 73)); fy += (len / m) * (0.7 + 0.5 * h2(seed, fi * 7 + i, 74)); f.push([fx, fy]); }
    forks.push(f);
  }
  let minx = Infinity, maxx = -Infinity;
  for (const p of [...pts, ...forks.flat()]) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); }
  const ox = minx - 8, oy = top - 4, G = grid((maxx - minx + 16) * PX, (y - top + 10) * PX);
  const halo = C(hot ? "#e8eeff" : "#7c98e8"), body = C(hot ? "#ffffff" : "#d8e4ff"), core = C("#ffffff");
  const line = (P, wide) => {
    for (let k = 0; k < P.length - 1; k++) {
      const [ax, ay] = P[k], [bx, by] = P[k + 1], steps = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * PX);
      for (let q = 0; q <= steps; q++) {
        const px = ((ax + ((bx - ax) * q) / steps) - ox) * PX, py = ((ay + ((by - ay) * q) / steps) - oy) * PX;
        put(G, px, py, Math.round((hot ? 13 : 10) * wide), halo, hot ? 130 : 105);
      }
      for (let q = 0; q <= steps; q++) {
        const px = ((ax + ((bx - ax) * q) / steps) - ox) * PX, py = ((ay + ((by - ay) * q) / steps) - oy) * PX;
        put(G, px, py, Math.max(2, Math.round((hot ? 6 : 4) * wide)), body, 255);
        if (wide >= 0.9) put(G, px, py, hot ? 3 : 2, core, 255);
      }
    }
  };
  for (const f of forks) line(f, 0.55);
  line(pts, 1);
  return { cv: G.done(), x: ox, y: oy };
});
// Lichtenberg scorch: a burnt heart with fern-like burns branching out
export const boltScorch = (r, v) => memo(`bsc|${r}|${v}`, () => {
  const R = r * PX, n = Math.ceil(R * 2.4), G = grid(n, n * 0.6), cx = n / 2, cy = G.H / 2;
  const k0 = C("#1e1618"), k1 = C("#3a2a26"), k2 = C("#5a4434");
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const dx = (x - cx) / R, dy = (y - cy) / (R * 0.5), d = Math.hypot(dx, dy);
    const e = 0.32 + 0.12 * vnoise(x, y, 5, 5, 80 + v);
    if (d < e) G.set(x, y, d < e * 0.6 ? k0 : k1, d < e * 0.6 ? 220 : 180);
  }
  const branch = (x, y, a, len, depth) => {
    for (let s = 0; s < len; s++) {
      a += (h2(Math.round(x), Math.round(y), 81 + v) - 0.5) * 0.7;
      x += Math.cos(a); y += Math.sin(a) * 0.5;
      G.add(x, y, depth ? k2 : k1, depth ? 150 : 200);
      if (!depth && s % 4 === 3) branch(x, y, a + (s & 4 ? 0.9 : -0.9), len * 0.35, 1);
    }
  };
  for (let i = 0; i < 7; i++) branch(cx, cy, (i / 7) * Math.PI * 2 + h2(i, v, 82), R * (0.75 + 0.4 * h2(i, v, 83)), 0);
  return { cv: G.done(), ax: cx, ay: cy };
});
// gathering static: a dithered pale glow on the ground, 3 strengths
export const staticGlow = (r, s) => memo(`sg|${r}|${s}`, () => {
  const R = r * PX, G = grid(R * 2 + 4, R + 4), cx = G.W / 2, cy = G.H / 2;
  const ks = [C("#5a70c8"), C("#9ab4ff"), C("#e4ecff")];
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const d = Math.hypot((x - cx) / R, (y - cy) / (R * 0.5));
    if (d > 1) continue;
    const v = (1 - d) * (0.5 + 0.25 * s);
    let lv = v * 3, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    if (b > 0) G.set(x, y, ks[Math.min(2, b - 1)], [0, 70, 110, 150][Math.min(3, b)]);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// a plus-shaped mote (static sparks, embers): 3x3 art pixels, a hot heart
export const mote = (hot, rim) => memo(`mote|${hot}|${rim}`, () => {
  const G = grid(3, 3), a = C(hot), b = C(rim);
  G.set(1, 0, b); G.set(0, 1, b); G.set(2, 1, b); G.set(1, 2, b); G.set(1, 1, a);
  return G.done();
});
// the daze: a wheel of little electric stars round a soldier's head
export const dazeWheel = (f) => memo(`daze|${f}`, () => {
  const G = grid(30, 16), cx = 15, cy = 8, K = [C("#ffffff"), C("#fff2a0"), C("#e8b838"), C("#8a90c8")];
  const st = [];
  for (let i = 0; i < 3; i++) st.push((f / 16 + i / 3) * Math.PI * 2);
  st.sort((p, q) => Math.sin(p) - Math.sin(q));
  for (const a of st) {
    const x = Math.round(cx + Math.cos(a) * 9), y = Math.round(cy + Math.sin(a) * 3 + Math.cos(a) * 1.5), near = Math.sin(a) > 0.2, far = Math.sin(a) < -0.5;
    const r = near ? 3 : far ? 1 : 2;
    for (let i = r; i >= 1; i--) { const k = far ? K[3] : i === r ? K[2] : K[1]; G.set(x - i, y, k); G.set(x + i, y, k); G.set(x, y - i, k); G.set(x, y + i, k); }
    G.set(x, y, far ? K[2] : K[0]);
    if (near && (f + Math.round(a * 3)) % 5 === 0) { G.set(x + 2, y - 2, K[0]); G.set(x + 3, y - 3, K[1]); }   // a crackle off it
  }
  return { cv: G.done(INK), ax: cx, ay: cy };
});

// ---- grave mist ----------------------------------------------------------------
// A lobe of low mist, 1 texel a unit: flat-bottomed, domed and lit on top,
// dark under, ragged and dithered at its fringe. rx in units; 4 curls (v).
const MIST = { lit: C("#c6d4be"), base: C("#9fb29c"), shade: C("#6f8676"), deep: C("#5a6e64") };
export const mistLobe = (rx, v) => memo(`ml|${rx}|${v}`, () => {
  const ry = rx * 0.6, G = grid(rx * 2.5 + 4, ry * 2.7 + 4), cx = G.W / 2, cy = G.H * 0.62;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
    const d = Math.hypot(nx, ny * (ny > 0 ? 1.8 : 0.95));
    // billows along its crown, a ragged hem along the ground
    const e = 0.66 + 0.34 * vnoise(x, y, rx * 0.3, ry * 0.32, 100 + v * 7) + 0.16 * vnoise(x, y, 5, 4, 107 + v) - (ny > 0.2 ? 0.08 : 0);
    if (d > e) continue;
    const q = d / e;
    let lv = (1 - q) * 4.6, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    if (b <= 0) continue;
    // lit where its upper-left crown faces the sun, dark beneath
    const l = -(nx * 0.5 + ny * 0.85);
    const k = l > 0.4 && ny < -0.3 && q > 0.4 ? MIST.lit : ny > 0.35 ? (q > 0.55 ? MIST.deep : MIST.shade) : MIST.base;
    G.set(x, y, k, [0, 96, 150, 192, 216][Math.min(4, b)]);
  }
  return { cv: G.done(), ax: Math.round(cx), ay: Math.round(cy) };
});
// a wisp curling up off a bank: 6 frames, rising, curling and coming apart
export const mistWisp = (f) => memo(`mw|${f}`, () => {
  const G = grid(16 * PX, 22 * PX), k = C("#c8d6c0"), k2 = C("#93a894");
  const up = f / 5;
  for (let s = 0; s < 40; s++) {
    const u = s / 40;
    const x = 8 * PX + Math.sin(u * 5.2 + f * 0.5) * (2 + u * 4) * PX + u * 3 * PX;
    const y = (21 - u * (12 + up * 6)) * PX;
    if (h2(s, f, 111) < up * 0.55 + u * 0.2) continue;        // coming apart as it rises
    const w = u < 0.3 ? 3 : u < 0.7 ? 2 : 1;
    for (let i = 0; i < w; i++) G.set(x + i, y, i === 0 ? k : k2, Math.round(200 * (1 - up * 0.5)));
  }
  return { cv: G.done(), ax: 8 * PX, ay: 21 * PX };
});
// a face in the mist (v 0) or a hand reaching up out of it (v 1): faint, dithered
export const mistShade = (v) => memo(`msh|${v}`, () => {
  const G = grid(16 * PX, 20 * PX), pale = C("#d4e4d2"), dim = C("#9cb4a2"), hole = C("#2a3a34");
  const cx = 8 * PX;
  if (v === 0) {
    for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
      const nx = (x - cx) / (6 * PX), ny = (y - 8 * PX) / (8 * PX);
      const d = Math.hypot(nx, ny * (ny > 0 ? 1.05 : 1.2));
      if (d > 1) continue;
      const tail = ny > 0.5 && h2(x, y, 120) < (ny - 0.5) * 1.8;   // the jaw frays into the mist
      if (tail || thr(x, y) < d * 0.45 - 0.05) continue;
      G.set(x, y, d > 0.75 ? dim : pale, 200);
    }
    // hollow eyes and an open mouth
    for (const [ex, ey, rw, rh] of [[-2.6, -1.4, 1.6, 2.2], [2.6, -1.4, 1.6, 2.2], [0, 4.2, 1.4, 2.6]]) {
      for (let y = -rh * PX; y <= rh * PX; y++) for (let x = -rw * PX; x <= rw * PX; x++) {
        if ((x / (rw * PX)) ** 2 + (y / (rh * PX)) ** 2 <= 1) G.set(cx + ex * PX + x, 8 * PX + ey * PX + y, hole, 200);
      }
    }
  } else {
    // a forearm and an open hand, fingers splayed, reaching up
    const seg = (ax, ay, bx, by, w, k) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) * PX); for (let i = 0; i <= n; i++) { const u = i / n; for (let j = 0; j < w; j++) for (let q = 0; q < w; q++) G.set((ax + (bx - ax) * u) * PX + j - (w >> 1), (ay + (by - ay) * u) * PX + q - (w >> 1), k, 210); } };
    seg(8, 20, 8.5, 11, 5, dim); seg(8, 19, 8.5, 11, 3, pale);
    seg(6.5, 11, 10.5, 11, 5, pale); seg(7, 9, 10, 9.5, 5, pale);
    for (const [fx, fy, tx, ty] of [[6.5, 9.5, 4.5, 5], [7.6, 8.5, 7, 3.4], [8.8, 8.4, 9.6, 3], [9.9, 8.8, 11.8, 4.4], [10.5, 10.6, 13, 8.8]]) seg(fx, fy, tx, ty, 2, pale);
  }
  return { cv: G.done(), ax: cx, ay: 10 * PX };
});

// ---- blizzard: frost at the board's edges ---------------------------------------
// Each pixel of a strip gets the stage (0..1) at which the frost reaches it:
// a rime crust hugging the edge, then fern-like fronds growing in. A stage
// canvas holds every pixel whose stage is <= s, so the creep only ever grows.
// side: "t" | "b" | "l" | "r"; D: the strip's depth (units).
// L: the strip's length in units (the VIEW's width or height; the board's by default)
//
// A side's four strips (s 0.25 .. 1) are cut from ONE stage field, and growing it is most of a strip's cost: it is kept
// from the first of them to the last.
const FIELDS = new Map();   // side -> { key, stage, left }
const frostField = (side, D, w, d) => {
  const key = `${D}|${w}`, had = FIELDS.get(side);
  if (had && had.key === key) { if (--had.left <= 0) FIELDS.delete(side); return had.stage; }
  const stage = new Float32Array(w * d).fill(9);       // [along * d + inward]
  const mark = (a, e, st) => { a = Math.round(a); e = Math.round(e); if (a < 0 || a >= w || e < 0 || e >= d) return; const i = a * d + e; if (st < stage[i]) stage[i] = st; };
  const seed = side.charCodeAt(0);
  // the crust
  for (let a = 0; a < w; a++) {
    const reach = (5 + 9 * vnoise(a, 0, 9 * PX, 1, seed) + 5 * vnoise(a, 0, 3 * PX, 1, seed + 1)) * PX;
    for (let e = 0; e < reach; e++) mark(a, e, (e / reach) * 0.55);
  }
  // fronds, two art pixels thick
  const frond = (a, e, ang, L, st0, depth) => {
    for (let q = 0; q < L; q++) {
      a += Math.cos(ang); e += Math.sin(ang);
      const st = st0 + (q / L) * (1 - st0) * (depth ? 0.7 : 1);
      mark(a, e, st); if (!depth || q < L * 0.5) mark(a + 1, e, st);
      if (!depth && q > 3 && q % 6 === 0) {
        frond(a, e, ang - 0.95, L * 0.32 * (1 - q / L) + 4, st, 1);
        frond(a, e, ang + 0.95, L * 0.32 * (1 - q / L) + 4, st, 1);
      }
    }
  };
  for (let a = 4; a < w; a += (5 + 7 * h2(a, 1, seed)) * PX) {
    const L = (D * 0.5 + D * 0.5 * h2(a, 2, seed)) * PX;
    frond(a, 4 * PX, Math.PI / 2 + (h2(a, 3, seed) - 0.5) * 1.1, L, 0.15 + 0.3 * h2(a, 4, seed), 0);
  }
  FIELDS.set(side, { key, stage, left: 3 });
  return stage;
};
export const frostStrip = (side, D, s, L = 0) => {
  const horiz = side === "t" || side === "b";
  const len = L || (horiz ? W : H);     // the side strips run the full height, under the top and bottom ones: no step at the corners
  return big(`frost|${side}|${s}`, "blizzard", null, `${D}|${len}`, () => {
    const w = len * PX, d = D * PX, seed = side.charCodeAt(0);
    const G = grid(horiz ? w : d, horiz ? d : w), stage = frostField(side, D, w, d);
    const rime = C("#dceaf6"), line = C("#8eb2d6"), white = C("#fbfdff"), deep = C("#a4c4e2");
    const has = (a, e) => a >= 0 && a < w && e >= 0 && e < d && stage[a * d + e] <= s;
    for (let a = 0; a < w; a++) for (let e = 0; e < d; e++) {
      const st = stage[a * d + e];
      if (st > s) continue;
      // the frost's own edge is inked in ice blue, so it reads on snow
      const rim = !has(a - 1, e) || !has(a + 1, e) || !has(a, e + 1);
      const k = rim ? line : e < 4 ? deep : (h2(a, e, seed + 5) < 0.08 ? white : (st > s - 0.15 ? white : rime));
      const x = horiz ? a : side === "l" ? e : d - 1 - e, y = horiz ? (side === "t" ? e : d - 1 - e) : a;
      G.set(x, y, k, rim ? 170 : 235);
    }
    return plain(G.done());
  });
};

// ---- eruption ----------------------------------------------------------------------
// a burning boulder (r units), 3 shapes x 8 turns: basalt lit from the upper
// left, magma glowing through its cracks, its underside (the leading face) hot
export const boulder = (r, v, f) => memo(`bld|${r}|${v}|${f}`, () => {
  const R = r * PX, G = grid(R * 2 + 6, R * 2 + 6), c = G.W / 2;
  const ang = (f / 8) * Math.PI * 2, ca = Math.cos(ang), sa = Math.sin(ang);
  const rock = [C("#6e564a"), C("#4a3a36"), C("#2e2428")], hot = [C("#ffe08a"), C("#f8a040"), C("#d8683a")];
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c;
    const u = (dx * ca - dy * sa) / R, w = (dx * sa + dy * ca) / R;          // the rock's own frame (turns)
    const e = 0.78 + 0.3 * vnoise(u * 4 + 9, w * 4 + 9, 1, 1, 130 + v);
    const d = Math.hypot(dx, dy) / R;
    if (d > e) continue;
    const crack = Math.abs(vnoise(u * 6 + 3, w * 6 + 3, 1, 1, 140 + v) - 0.5) < 0.055;
    const l = -(dx * 0.6 + dy * 0.8) / R;                                     // the sun, upper left
    const under = dy / R > 0.35 && d > e * 0.55;
    G.set(x, y, crack ? hot[d < e * 0.6 ? 0 : 1] : under ? hot[2] : rock[l > 0.25 ? 0 : l > -0.3 ? 1 : 2]);
  }
  return { cv: G.done(INK), ax: c, ay: c };
});
// smoke: dithered, lit on its upper-left rim (sizes in units, 2 variants)
const SMOKE = [C("#8a7a74"), C("#5a4c4e"), C("#3a2e32")];
export const smokePuff = (r, v) => memo(`smk|${r}|${v}`, () => {
  const R = r * PX, G = grid(R * 2.4 + 2, R * 2.4 + 2), c = G.W / 2;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const nx = (x + 0.5 - c) / R, ny = (y + 0.5 - c) / R, d = Math.hypot(nx, ny);
    const e = 0.8 + 0.3 * vnoise(x, y, Math.max(2, R * 0.45), Math.max(2, R * 0.45), 150 + v);
    if (d > e) continue;
    const q = d / e;
    if (bay(x, y) >= 1.05 - q * 0.5) continue;
    const l = -(nx * 0.55 + ny * 0.64);
    G.set(x, y, SMOKE[q > 0.5 && l > 0.25 ? 0 : q < 0.45 ? 2 : 1], 220);
  }
  return { cv: G.done(), ax: c, ay: c };
});
// a lick of fire, after render/flames.js's tongues (its palette and shape):
// round at the root, drawn up into a leaning point; st 0 white-hot .. 3 red
const FIRE = [C("#fff3d2"), C("#f8d868"), C("#f0a040"), C("#d8683a"), C("#9a3a30"), C("#5a2430")];
export const tongue = (st, r2, v) => memo(`tng|${st}|${r2}|${v}`, () => {
  const R = (r2 / 2) * PX, up = 2.5;
  const G = grid(Math.ceil(R * 2.6) + 4, Math.ceil(R * (1.3 + up)) + 4);
  const cx = G.W / 2, cy = Math.ceil(R * up) + 2, lean = (h2(v, 3, 160) - 0.5) * 0.7;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R;
    let d;
    if (ny < 0) {
      const u = -ny / up, sway = lean * u * u + Math.sin(u * 3.2 + v * 2.1) * 0.14 * u;
      d = Math.hypot((nx - sway) / Math.max(0.06, 1 - u * 0.95), u);
    } else d = Math.hypot(nx, ny * 1.1);
    const e = 0.8 + 0.32 * vnoise(x, y, Math.max(2, R * 0.45), Math.max(2, R * 0.45), v * 7 + st + 30);
    if (d > e) continue;
    const k = d / e;
    if (k > 0.8 && R > 5 && st >= 1 && bay(x, y) > 0.55) continue;
    const kh = Math.min(0.999, k * 0.9 + (ny > 0 ? ny * 0.2 : 0));
    G.set(x, y, FIRE[Math.min(5, st + Math.floor(kh * 3))]);
  }
  return { cv: G.done(), ax: Math.round(cx), ay: cy };
});
// a rock's shadow, growing as it comes down (dithered, 6 sizes per r)
export const rockShadow = (r, s) => memo(`rsh|${r}|${s}`, () => {
  const R = r * PX * (0.3 + 0.14 * s), G = grid(R * 2 + 4, R + 4), cx = G.W / 2, cy = G.H / 2, k = C("#1a1014");
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const d = Math.hypot((x - cx) / R, (y - cy) / (R * 0.45));
    if (d > 1) continue;
    if (d > 0.7 && thr(x, y) < (d - 0.7) * 3.3) continue;
    G.set(x, y, k, 90 + s * 18);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// where it will land: a hot broken ring on the ground (2 flicker frames)
export const hotRing = (r, f) => memo(`hr|${r}|${f}`, () => {
  const R = r * PX, G = grid(R * 2 + 6, R + 6), cx = G.W / 2, cy = G.H / 2, a = C("#f8a040"), b = C("#d8683a"), hi = C("#ffe08a");
  const n = Math.ceil(R * 7);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    if (Math.floor((i / n) * 16 + f * 0.5) % 2) continue;      // broken into dashes, crawling round
    const x = cx + Math.cos(t) * R, y = cy + Math.sin(t) * R * 0.45;
    G.set(x, y, Math.sin(t) > 0 ? a : b, 240); G.set(x, y + 1, b, 220); G.set(x + 1, y, a, 200);
    if (f && i % 9 === 0) G.set(x, y - 1, hi);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// the impact: a white-hot flash with rays (4 frames), at radius r
export const impactBurst = (r, f) => memo(`ib|${r}|${f}`, () => {
  const R = r * PX * (0.55 + f * 0.2), G = grid(R * 2.6, R * 1.8), cx = G.W / 2, cy = G.H * 0.62;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const dx = (x - cx) / R, dy = (y - cy) / (R * 0.6), d = Math.hypot(dx, dy);
    const ray = 0.25 * Math.max(0, Math.cos(Math.atan2(dy, dx) * 8 + f)) ** 6;
    if (d > 0.62 + ray - f * 0.08) continue;
    const q = d / (0.62 + ray);
    const k = q < 0.4 - f * 0.08 ? FIRE[0] : q < 0.7 ? FIRE[1 + (f >> 1)] : FIRE[2 + (f >> 1)];
    if (f >= 2 && q > 0.6 && thr(x, y) < 0.5) continue;
    G.set(x, y, k, 255 - f * 30);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// a ring of dust thrown out by a landing (radius bucket rr)
export const dustRing = (rr) => memo(`dr|${rr}`, () => {
  const R = rr * PX, G = grid(R * 2 + 8, R + 8), cx = G.W / 2, cy = G.H / 2, k = [C("#8a7464"), C("#5e4c42")];
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const d = Math.hypot((x - cx) / R, (y - cy) / (R * 0.42));
    if (d > 1.05 || d < 0.72) continue;
    if (thr(x, y) < Math.abs(d - 0.9) * 5) continue;
    G.set(x, y, k[y < cy ? 0 : 1], 200);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
export const chip = (v) => memo(`chip|${v}`, () => {
  const G = grid(5, 4), a = C(v ? "#5a4640" : "#3a2e30"), hot = C("#f8a040");
  G.set(1, 0, a); G.set(2, 0, a); G.set(0, 1, a); G.set(1, 1, hot); G.set(2, 1, a); G.set(3, 1, a); G.set(1, 2, a); G.set(2, 2, a); if (v) G.set(3, 2, a);
  return G.done(INK);
});

// ---- the toast's icons (14 x 14 art pixels) ---------------------------------------
export const weatherIcon = (kind) => memo(`ico|${kind}`, () => {
  const G = grid(14, 14), s = (x, y, k) => G.set(x, y, k);
  const P = (pts, k) => { for (const [x, y] of pts) s(x, y, k); };
  const row = (y, x0, x1, k) => { for (let x = x0; x <= x1; x++) s(x, y, k); };
  if (kind === "fog") {
    for (const [y, x0, x1, k] of [[3, 3, 9, "#f4f4ee"], [6, 1, 11, "#dfe4e4"], [9, 3, 12, "#f4f4ee"], [12, 2, 8, "#c4ccd2"]]) row(y, x0, x1, C(k));
    P([[2, 3], [10, 3], [0, 6], [12, 6], [2, 9], [13, 9]], C("#c4ccd2"));
    P([[11, 1], [12, 0], [12, 1], [13, 1]], C("#f8d868"));                     // the sun behind it
  } else if (kind === "storm") {
    for (let y = 1; y < 6; y++) row(y, 3 - (y > 2 ? 2 : 0) + (y === 5 ? 1 : 0), 10 + (y > 1 && y < 5 ? 2 : 0), C(y < 3 ? "#9aa4b8" : "#5c667c"));
    P([[7, 6], [6, 7], [5, 8], [6, 8], [7, 8], [8, 8], [7, 9], [6, 10], [5, 11], [5, 12]], C("#fff2a0"));
    P([[3, 8], [2, 10], [10, 7], [9, 9], [11, 10]], C("#8cb0e8"));
  } else if (kind === "gravemist") {
    for (const [y, x0, x1] of [[9, 1, 12], [10, 0, 13], [11, 1, 12], [12, 3, 10]]) row(y, x0, x1, C("#9fb29c"));
    row(8, 3, 6, C("#c6d4be")); row(8, 8, 11, C("#c6d4be"));
    for (let y = 2; y < 8; y++) row(y, 5, 8, C("#d4e4d2"));
    row(1, 6, 7, C("#d4e4d2")); s(5, 4, C("#2a3a34")); s(8, 4, C("#2a3a34")); s(6, 6, C("#2a3a34")); s(7, 6, C("#2a3a34"));
  } else if (kind === "blizzard") {
    const k = C("#f4faff"), k2 = C("#9ac0e0");
    row(6, 1, 12, k); for (let y = 0; y < 13; y++) s(6, y, k);
    for (let i = 2; i < 11; i++) { s(i, i - 0.5, k2); s(i, 12.5 - i, k2); }
    P([[4, 0], [8, 0], [4, 12], [8, 12], [0, 4], [0, 8], [12, 4], [12, 8]], k);
  } else {
    for (let y = 6; y < 13; y++) row(y, 6 - (y - 6), 7 + (y - 6), C(y < 9 ? "#5a4640" : "#3a2e30"));
    row(6, 6, 7, C("#f8a040")); row(7, 6, 7, C("#d8683a"));
    P([[6, 4], [7, 3], [5, 2], [8, 1], [9, 3], [3, 3]], C("#f8a040")); P([[7, 5], [6, 3]], C("#ffe08a"));
  }
  return G.done(INK);
});

// ---- single falling things, stamped one by one (the near rain and snow: a
// sparse stamp touches far fewer pixels than a whole-board pattern fill) ----
export const snowFlake = (v) => memo(`flake|${v}`, () => {
  const G = grid(14, 4), w = C("#ffffff"), m = C("#e6eef8"), sm = C("#dfe9f5");
  if (v === 3) { for (let s = 0; s < 13; s++) G.set(s, 1 + Math.floor(s / 7), C("#f4f8fc"), s < 2 ? 230 : 130); return { cv: G.done(), ax: 0, ay: 1 }; }
  G.set(0, 1, w); G.set(1, 1, w); G.set(0, 2, m); G.set(1, 2, m); G.set(0, 3, C("#9ab0cc"), 200); G.set(1, 3, C("#9ab0cc"), 200);   // a cool shade under it, so it reads on snow
  if (v === 2) { G.set(-0, 0, w, 230); G.set(2, 2, sm, 200); G.set(1, 0, w, 230); }
  for (let s = 2; s < 5 + (v === 2 ? 3 : v); s++) G.set(s, 1 + (s > 4 ? 1 : 0), sm, 190 - s * 22);
  return { cv: G.done(), ax: 0, ay: 1 };
});

// the blizzard thins over the castle band: a ramp `ramp` units wide, then flat,
// as a destination-out mask in a 1-unit layer (dithered steps, never a hard edge)
export const thinBand = (w, ramp, a) => memo(`thin|${w}|${ramp}|${a}`, () => {
  const G = grid(w, H), k = [0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
    const v = Math.min(1, x / ramp) * a;
    let lv = v * 4, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    if (b > 0) G.set(x, y, k, Math.round((b / 4) * 255));
  }
  return G.done();
});

// ---- STORM: the downpour (the 2026-11-08 rain pass) -------------------------------
// Rain falls at a slant dx/dy = -lean (the wind blows to -x); a gust leans it
// further, so every streak is baked at the four leans of RAIN_LEAN. The far
// and mid sheets live in the 1-unit layer (1 texel a unit: a streak there is
// a whole unit wide, so it survives a screen that shows the board smaller
// than RES); the near drops are stamped at the art grid, two art pixels wide.
export const RAIN_LEAN = [0.25, 0.33, 0.42, 0.5];
const streak = (set, x0, y0, L, s, body, head, a0, a1, side = null) => {
  for (let i = 0; i < L; i++) {
    const x = x0 - i * s, y = y0 + i, a = Math.round(a0 + (a1 - a0) * (i / L));
    if (i >= L - 2) set(x, y, head, Math.min(255, a1 + 25)); else set(x, y, body, a);
    if (side) set(x + 1, y, side, Math.round(a * 0.5));
  }
};
// far: short, dim and dense; mid: longer, brighter, with a lit head
export const rainFar = (lean = 0) => sheet(`rf|${lean}`, 120, 120, (set, w, h) => {
  for (let i = 0; i < 90; i++) streak(set, h2(i, 1, 53) * w, h2(i, 2, 53) * h, Math.round(5 + 5 * h2(i, 3, 53)), RAIN_LEAN[lean], C("#8a9abc"), C("#aebcd8"), 60, 150);
}, 1);
export const rainMid = (lean = 0) => sheet(`rm|${lean}`, 140, 140, (set, w, h) => {
  for (let i = 0; i < 36; i++) streak(set, h2(i, 1, 55) * w, h2(i, 2, 55) * h, Math.round(11 + 8 * h2(i, 3, 55)), RAIN_LEAN[lean], C("#bccae2"), C("#eef4ff"), 90, 205);
}, 1);
// a near drop: v 0 short and thin, 1 long and two pixels wide, 2 the big close
// ones; a cool dark pixel down its lee side so it reads on the pale road too
export const rainDrop = (v, lean = 0) => memo(`drop2|${v}|${lean}`, () => {
  const s = RAIN_LEAN[lean], L = [10, 16, 24][v] * PX, G = grid(Math.ceil(L * s) + 4, L);
  const body = C(v === 2 ? "#dde7f8" : "#c4d2ea"), head = C("#ffffff"), lee = C("#2e3a52");
  for (let i = 0; i < L; i++) {
    const x = Math.round((L - i) * s) + 1, a = Math.round((v ? 70 : 50) + (v ? 170 : 150) * (i / L));
    G.set(x, i, i >= L - 3 ? head : body, i >= L - 3 ? 250 : a);
    if (v) G.set(x + 1, i, body, Math.round(a * (v === 2 ? 0.85 : 0.55)));
    if (v) G.set(x + 2, i, lee, Math.round(a * 0.35));
  }
  return { cv: G.done(), ax: 0, ay: 0 };
});
// a curtain of heavier rain swept across by a gust: a slanted band (at the
// gust's full lean), streaky along the slant, lumpy along its length; stepped
// and dithered, 1 texel a unit. Its centre line is at x = CURTAIN_W/2 at mid-height.
export const CURTAIN_W = 240;
// (rows y0..y1 of the world: the VIEW's height, render/view.js; the board's by default. Its band is
// centred in the sprite at the rows' middle, ym; weatherfx.js places it by that)
export const rainCurtain = (y0 = 0, y1 = H) => big("curtain", "storm", null, `${y0}|${y1}`, () => {
  const hh = y1 - y0, ym = (y0 + y1) / 2;
  const s = RAIN_LEAN[3], tw = Math.ceil(CURTAIN_W + s * hh) + 4, G = grid(tw, hh);
  const cols = [C("#7c889e"), C("#8a96ac"), C("#9ca8bc"), C("#b0bacb")], al = [0, 30, 50, 70, 90];
  for (let gy = 0; gy < hh; gy++) for (let x = 0; x < tw; x++) {
    const y = gy + y0;
    const u = (x - s * (ym - y) - (tw - CURTAIN_W) / 2) / CURTAIN_W;    // 0..1 across the band
    if (u <= 0 || u >= 1) continue;
    const prof = Math.pow(Math.sin(u * Math.PI), 1.4);
    const along = x + s * y;                                                // constant along a streak
    const v = prof * (0.2 + 0.35 * vnoise(along, 0, 7, 1, 321) + 0.6 * vnoise(along * 0.6, y, 34, 60, 322));
    let lv = Math.min(1, v) * 4, b = Math.floor(lv);
    if (lv - b > thr(x, y)) b++;
    b = Math.min(4, b);
    if (b > 0) G.set(x, gy, cols[b - 1], al[b]);
  }
  return plain(G.done());
});
// spray off the ground in the heaviest rain: low pale drift (2 units a texel)
export const rainSpray = () => drift("spray2", 240, 140, 40, 28, 0.5, 0.9, [0, 18, 32, 46, 58], { lit: "#e2e8f2", base: "#bcc8d8", shade: "#9aa8bc", core: "#e8eef6" }, 51);

// a splash: 0 the drop arriving, 1 a crown flicking up, 2 a ring and the
// crown's drops falling back, 3 a faint broken ring. big: a road / puddle splash
export const splash = (f, big = 0) => memo(`spl2|${f}|${big}`, () => {
  const G = grid(20, 13), cx = 10, cy = 9, hi = C("#f4f8ff"), lo = C("#a8bcd8");
  const P = (pts, k, a = 255) => { for (const [x, y] of pts) G.set(cx + x, cy + y, k, a); };
  if (f === 0) { P([[0, 0], [1, 0], [0, -1], [1, -1]], hi); P([[0, -3], [1, -4]], lo, 180); }
  if (f === 1) {
    P([[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0]], lo, 230);
    P([[-2, -2], [3, -2], [-1, -4], [2, -4], [0, -5]], hi);
    if (big) P([[-4, -3], [5, -3], [-3, -5], [4, -6]], hi, 230);
  }
  if (f >= 2) {
    const rx = (f === 2 ? 3.5 : 5.5) * (big ? 1.3 : 1), ry = rx * 0.42;
    for (let a = 0; a < 44; a++) { const t = (a / 44) * Math.PI * 2; if (f === 3 && a % 3 === 0) continue; G.set(cx + 0.5 + Math.cos(t) * rx, cy + Math.sin(t) * ry, Math.sin(t) > 0 ? hi : lo, f === 2 ? 230 : 130); }
    if (f === 2) P(big ? [[-5, -3], [6, -2], [-3, -5], [4, -4]] : [[-3, -2], [4, -3]], hi, 210);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// a puddle on the road (wu units across, 4 shapes): soaked mud round it, the
// far lip dark, dark water holding a band of the storm's sky and a glint,
// the near rim catching the light
// (mud: the brown run-off pool at a bridge's foot, owner 2026-11-09)
const MUD = { halo: "#2a2219", deep: "#3a2c1c", mid: "#54402a", sky: "#7c6a50", glint: "#c8b894", lip: "#1e1810", rim: "#a28c68" };
// Round 4 (owner's pick A): the water takes the colour of the ground it lies on,
// dark mud on the road, dark green on the turf, with a dark far lip and a lit near rim
const PUD_PALS = {
  mud: MUD,
  road: { halo: "#2a2118", deep: "#35291e", mid: "#4c3f33", sky: "#6a6e7a", glint: "#aab2c0", lip: "#2a2016", rim: "#bcae8c" },
  grass: { halo: "#243620", deep: "#25402a", mid: "#355a3a", sky: "#7a9aa2", glint: "#d2e4e2", lip: "#1a2a1a", rim: "#a6c48c" },
};
export const puddle = (wu, v, kind = "road") => memo(`pud3|${wu}|${v}|${kind}`, () => {
  if (kind === true) kind = "mud"; else if (!PUD_PALS[kind]) kind = "road";
  const rx = (wu / 2) * PX, ry = rx * 0.42, pad = 7, G = grid(rx * 2 + pad * 2, ry * 2 + pad * 2), cx = G.W / 2, cy = G.H / 2;
  const P = PUD_PALS[kind];
  const halo = C(P.halo), deep = C(P.deep), mid = C(P.mid), sky = C(P.sky), glint = C(P.glint), lip = C(P.lip), rim = C(P.rim);
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, d = Math.hypot(dx, dy);
    const e = 0.8 + 0.3 * vnoise(x, y, Math.max(3, rx * 0.5), Math.max(2, ry * 0.7), 90 + v);
    if (d > e + 0.4) continue;
    if (d > e) { if (thr(x, y) < ((e + 0.4 - d) / 0.4) * 0.85) G.set(x, y, halo, 105); continue; }
    const edge = d > e - (rx > 14 ? 0.12 : 0.18);
    if (edge) { G.set(x, y, dy < 0 ? lip : rim, dy < 0 ? 210 : 190); continue; }
    const band = dx * 0.55 + dy * 0.45;
    const k = band > -0.44 && band < -0.36 && Math.abs(dy) < 0.45 ? glint : band > -0.6 && band < -0.18 ? sky : band < 0.3 ? mid : deep;
    G.set(x, y, k, 220);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// a raindrop's ring in a puddle or on open water: 4 frames, the drop's
// strike, then a ring spreading and breaking up (the near half lit)
export const dimple = (f, big = 0) => memo(`dim|${f}|${big}`, () => {
  const G = grid(18, 9), cx = 9, cy = 4.5, hi = C("#e6eef8"), lo = C("#9fb6d0");
  if (f === 0) { G.set(cx, cy, hi); G.set(cx - 1, cy, hi); G.set(cx, cy - 2, hi, 200); return { cv: G.done(), ax: cx, ay: cy }; }
  const rx = [0, 2.2, 3.8, 5.6][f] * (big ? 1.25 : 1), ry = rx * 0.42;
  for (let a = 0; a < 40; a++) {
    const t = (a / 40) * Math.PI * 2;
    if (f === 3 && a % 3 === 0) continue;
    G.set(cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, Math.sin(t) > 0 ? hi : lo, f === 1 ? 235 : f === 2 ? 190 : 120);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// a curd of foam riding a swollen river: 16 headings, 3 sizes; a lumpy
// fleck drawn out along the flow, bright on its upper-left, grey under
export const foam = (hd, v) => memo(`foam3|${hd}|${v}`, () => {
  const a = (hd / 16) * Math.PI * 2, L = (3.5 + v * 1.5) * PX, Wd = (0.9 + v * 0.3) * PX, n = Math.ceil(L) + 4, G = grid(n * 2, n * 2), c = n;
  const ca = Math.cos(a), sa = Math.sin(a), hi = C("#f4f8f4"), mid = C("#d2dcd6"), lo = C("#8ea0a0");
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const dx = x + 0.5 - c, dy = (y + 0.5 - c) / 0.8;
    const u = (dx * ca + dy * sa) / L, w = (-dx * sa + dy * ca) / Wd, d = Math.hypot(u, w);
    const e = 0.75 + 0.35 * vnoise(x, y, 2, 2, 350 + hd * 3 + v);
    if (d > e) continue;
    if (d > e * 0.7 && bay(x, y) > 0.6) continue;
    G.set(x, y, dy > 1 && d > e * 0.5 ? lo : d < e * 0.55 ? hi : mid, 235);
  }
  return { cv: G.done(), ax: c, ay: c };
});

// The soaked road, baked once per board at 1 texel a unit: `film` darkens the
// road's stone (and the bridges' decks), `sheen` is the storm's sky caught in
// the wet in low patches and a few glints. `segs` are the road's segments
// (path.js SEGS); nothing past x = xMax (the gate). `rects` are the 60 x 40
// tiles that hold any road: the painter draws only those.
const TILE_W = 60, TILE_H = 40;
const tilesOf = (G) => {
  const out = [];
  for (let ty = 0; ty < G.H; ty += TILE_H) for (let tx = 0; tx < G.W; tx += TILE_W) {
    let any = false;
    for (let y = ty; y < Math.min(G.H, ty + TILE_H) && !any; y++) for (let x = tx; x < Math.min(G.W, tx + TILE_W); x++) if (G.al(x, y)) { any = true; break; }
    if (any) out.push([tx, ty, Math.min(TILE_W, G.W - tx), Math.min(TILE_H, G.H - ty)]);
  }
  return out;
};
export const wetRoad = (key, segs, xMax) => big("wetroad", "storm", key, "", () => {
  const D = new Float32Array(W * H).fill(99), R = 36;
  for (const s of segs) {
    const vx = s.x2 - s.x1, vy = s.y2 - s.y1, l2 = vx * vx + vy * vy || 1;
    const x0 = Math.max(0, Math.floor(Math.min(s.x1, s.x2) - R)), x1 = Math.min(W - 1, Math.ceil(Math.max(s.x1, s.x2) + R));
    const y0 = Math.max(0, Math.floor(Math.min(s.y1, s.y2) - R)), y1 = Math.min(H - 1, Math.ceil(Math.max(s.y1, s.y2) + R));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = Math.max(0, Math.min(1, ((x + 0.5 - s.x1) * vx + (y + 0.5 - s.y1) * vy) / l2));
      const d = Math.hypot(x + 0.5 - s.x1 - vx * t, y + 0.5 - s.y1 - vy * t);
      if (d < D[y * W + x]) D[y * W + x] = d;
    }
  }
  // one pass: the film (dark) with the sky's sheen set into it; the sheen alone
  // again for the lightning's flash
  const F = grid(W, H), S = grid(W, H), film = C("#141a28"), sh = [C("#3e4c6a"), C("#5a6c90"), C("#8a9cc0")], gl = C("#dfe8fa");
  for (let y = 0; y < H; y++) for (let x = 0; x < xMax; x++) {
    const d = D[y * W + x];
    if (d > 34) continue;
    const v = d < 27 ? 1 : 1 - (d - 27) / 7;
    if (v < thr(x, y)) continue;
    let k = film, a = 230;
    if (d <= 30) {
      const n = 0.55 * vnoise(x, y, 22, 8, 301) + 0.45 * vnoise(x, y, 7, 3, 302);
      let lv = sstep(0.6, 0.84, n) * 3, b = Math.floor(lv);
      if (lv - b > thr(x + 1, y)) b++;
      b = Math.min(3, b);
      if (b > 0) { k = sh[b - 1]; a = 255; S.set(x, y, k, [0, 90, 130, 170][b]); }
      else if (h2(x, y, 303) < 0.01 && d < 26) { k = gl; a = 255; S.set(x, y, gl, 220); }
    }
    F.set(x, y, k, a);
  }
  F.done(); S.done();
  return { wet: plain(F.cv), sheen: plain(S.cv), rects: tilesOf(F) };
});
// a swollen river's muddy churn, 1 texel a unit, where `inWater(x, y)` holds
// inside `boxes` [x0, y0, x1, y1]: brown silt in streaks, stepped
// (`inWater` walks every segment of every river, over half a second of it on Ironmouth's (Iron 8) estuary: so it is asked
// once a pixel, only inside the boxes, and the idle warm-up takes `rows` rows of the board at a time. The painter asks for
// the rest at once. `cv` is null until it is whole.)
export const riverSilt = (key, inWater, boxes, rows = H) => {
  const S = big("silt", "storm", key, "", () => ({ cv: null, rects: null, G: grid(W, H), seen: new Uint8Array(W * H), y: 0 }));
  if (S.cv) return S;
  const { G, seen } = S, ks = [C("#6a4c2c"), C("#8c6638"), C("#b08650")], yEnd = Math.min(H, S.y + rows);
  for (const [bx0, by0, bx1, by1] of boxes) {
    for (let y = Math.max(S.y, by0 | 0); y < Math.min(yEnd, by1); y++) for (let x = Math.max(0, bx0 | 0); x < Math.min(W, bx1); x++) {
      const i = y * W + x;
      if (seen[i]) continue;
      seen[i] = 1;
      if (!inWater(x + 0.5, y + 0.5)) continue;
      const n = 0.6 * vnoise(x, y, 16, 7, 311) + 0.4 * vnoise(x, y, 5, 3, 312);
      const b = n > 0.68 ? 2 : n > 0.46 ? 1 : 0;
      if (b === 0 && thr(x, y) > 0.7) continue;
      G.set(x, y, ks[b], [170, 200, 185][b]);
    }
  }
  S.y = yEnd;
  if (yEnd >= H) { G.done(); S.rects = tilesOf(G); S.cv = plain(G.cv); S.G = S.seen = null; }
  return S;
};

// steam: off a doused burning foe (a wisp, 6 frames rising and coming apart)
// and off a powder charge that fizzled (a puff, sizes in units, 2 shapes)
export const steamWisp = (f) => memo(`stw|${f}`, () => {
  const G = grid(12 * PX, 18 * PX), k = C("#eef2f6"), k2 = C("#b4bec8");
  const up = f / 5;
  for (let s = 0; s < 34; s++) {
    const u = s / 34;
    const x = 6 * PX + Math.sin(u * 5 + f * 0.6) * (1 + u * 3) * PX;
    const y = (17 - u * (9 + up * 6)) * PX;
    if (h2(s, f, 331) < up * 0.6 + u * 0.25) continue;
    const w = u < 0.35 ? 3 : 2;
    for (let i = 0; i < w; i++) G.set(x + i, y, i === 0 ? k : k2, Math.round(215 * (1 - up * 0.45)));
  }
  return { cv: G.done(), ax: 6 * PX, ay: 17 * PX };
});
const STEAM = [C("#f2f4f6"), C("#ccd4dc"), C("#a2acb8")];
export const steamPuff = (r, v) => memo(`stp|${r}|${v}`, () => {
  const R = r * PX, G = grid(R * 2.4 + 2, R * 2.4 + 2), c = G.W / 2;
  for (let y = 0; y < G.H; y++) for (let x = 0; x < G.W; x++) {
    const nx = (x + 0.5 - c) / R, ny = (y + 0.5 - c) / R, d = Math.hypot(nx, ny);
    const e = 0.8 + 0.3 * vnoise(x, y, Math.max(2, R * 0.45), Math.max(2, R * 0.45), 340 + v);
    if (d > e) continue;
    const q = d / e;
    if (bay(x, y) >= 1.1 - q * 0.55) continue;
    const l = -(nx * 0.55 + ny * 0.64);
    G.set(x, y, STEAM[q < 0.5 && l > -0.2 ? 0 : l > 0.2 || q < 0.7 ? 1 : 2], 225);
  }
  return { cv: G.done(), ax: c, ay: c };
});
// the dud: a powder charge lying sodden where it fell, its fuse drowned
export const dudKeg = () => memo("dud", () => {
  const G = grid(16, 16), cx = 7.5, cy = 9.5, R = 5;
  const k = [C("#5a5660"), C("#38343e"), C("#221e28")], hi = C("#a8b4cc");
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - cy) / R, d = Math.hypot(dx, dy);
    if (d > 1) continue;
    const l = -(dx * 0.6 + dy * 0.8);
    G.set(x, y, k[l > 0.35 ? 0 : l > -0.3 ? 1 : 2]);
  }
  G.set(5, 6, hi); G.set(6, 6, hi); G.set(5, 7, hi);                     // wet glint
  G.set(9, 4, C("#6a5038")); G.set(10, 3, C("#6a5038")); G.set(11, 3, C("#3a3030"));   // the drowned fuse
  return { cv: G.done(INK), ax: 8, ay: 10 };
});

// ---- the flooded road (engine/weather.js w.floods) -------------------------------
// Standing floodwater is built in a 1-unit layer: rim discs first (a pale
// muddy scum line), water discs over them along the flooded centre line,
// then the water's texture laid source-atop. r in units; kind 0 rim, 1 water.
export const floodDisc = (r, kind) => memo(`fd|${r}|${kind}`, () => {
  const R = r + (kind ? 0 : 2), n = Math.ceil(R) * 2 + 2, G = grid(n, n), c = n / 2;
  const k = C(kind ? "#4a4436" : "#d6dccf");   // the rim is FOAM (Round 4 flood B)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x + 0.5 - c, dy = (y + 0.5 - c) / 0.8, d = Math.hypot(dx, dy);
    const e = R * (0.9 + 0.12 * vnoise(Math.atan2(dy, dx) * 5 + 30, 0, 1, 1, 360 + r));
    if (d > e) continue;
    if (d > e - 2 && thr(x, y) < (d - (e - 2)) / 2) continue;      // a dithered, ragged edge
    G.set(x, y, k, 255);
  }
  return { cv: plain(G.done()), r: c };
});
// the floodwater's face, periodic: muddy brown-grey, darker deeps, the storm's
// sky lying in long pale bands, specks of scum (1 texel a unit)
export const floodTex = () => memo("ftex2", () => {
  const tw = 96, th = 64, G = grid(tw, th);
  const deep = C("#313a40"), base = C("#566058"), silt = C("#7a7458"), sky = C("#7d90a6"), hi = C("#bccce0"), scum = C("#d8dccf");
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const n = 0.6 * vnoise(x, y, 24, 16, 371, 4, 4) + 0.4 * vnoise(x, y, 8, 8, 372, 12, 8);
    // short, broken streaks of the storm's sky lying on it
    const b = vnoise(x, y, 24, 4, 373, 4, 16) * (0.55 + 0.45 * vnoise(x, y, 12, 8, 375, 8, 8));
    let k = n < 0.36 ? deep : n > 0.66 ? silt : base;
    if (b > 0.5) k = b > 0.62 && thr(x, y) > 0.4 ? hi : sky;
    if (h2(x, y, 374) < 0.012) k = scum;
    G.set(x, y, k, 255);
  }
  return plain(G.done());
});
// a wake round the legs of someone wading (rx units; 2 frames): a broken
// ring, bright on its near side
export const wake = (rx, f) => memo(`wk|${rx}|${f}`, () => {
  const R = rx * PX * (f ? 1.15 : 1), G = grid(R * 2 + 6, R + 6), cx = G.W / 2, cy = G.H / 2, hi = C("#e2e8ee"), lo = C("#9aa4a8");
  const n = Math.ceil(R * 7);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    if (Math.floor((i / n) * 14 + f) % 4 === 0) continue;
    G.set(cx + Math.cos(t) * R, cy + Math.sin(t) * R * 0.42, Math.sin(t) > 0 ? hi : lo, Math.sin(t) > 0 ? 230 : 150);
  }
  return { cv: G.done(), ax: cx, ay: cy };
});
// a horse startled by the thunder: white dashes flung up and out (3 frames)
export const startle = (f) => memo(`stl|${f}`, () => {
  const G = grid(30, 22), cx = 15, cy = 19, k = C("#ffffff"), k2 = C("#c8d4ea");
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.48, r0 = 5 + f * 3, L = f === 2 ? 2 : 4;
    for (let s = 0; s < L; s++) { const x = cx + Math.cos(a) * (r0 + s), y = cy + Math.sin(a) * (r0 + s); G.set(x, y, s < 2 ? k : k2); G.set(x + 1, y, s < 2 ? k : k2, 200); }
  }
  return { cv: G.done(INK), ax: cx, ay: cy };
});
