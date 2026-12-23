// ============ THE WORLD MAP: the core kit (stage 1, art/briefs/worldmap-build-plan.md) ============
// Shared by every map painter (mapgen/world.js, the stage-2 kit files, the regions, the places). ONE owner.
// Pure JS: runs in Chromium (the bake) and in Node (tests). No DOM.
//
//   colour      hx, R (a ramp from hex strings), mix, tint (the one-pixel tinted line), INK
//   tones       pick (flat stepped tones with a 2-px ordered seam), pickI, B4 / bay (the 4x4 Bayer)
//   noise       h2 (hash), vn (value noise), fbm, ridged, rng (seeded stream)
//   geometry    smooth (the layout kit's own Catmull-Rom, imported so the geometry matches worldmap-check),
//               dSeg, SegIndex (nearest segment within a radius, bucketed), edt (exact Euclidean distance transform)
//   the camera  LIFT: ONE oblique height lift for the whole map (screen rise in units per unit of height)
//   the sun     sunOf(id): the game's SUN_POS (src/data/sun.js) as the map uses it; shadowSweep (the shadow march,
//               one O(n) pass over a height grid); grade (the hour's colour, a no-op at noon)
import { smooth as kitSmooth } from "../../concept/worldmap/kit.js";
import { SUN_POS } from "../../src/data/sun.js";

// ---------- the camera ----------
// A point of height h (units) is drawn LIFT * h units up the screen. Every painter that lifts anything (relief,
// houses, trees, markers) uses this one number, so a road over a pass and the marker on it agree.
export const LIFT = 0.45;

// ---------- small maths ----------
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// ---------- colour ----------
export const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const R = (...a) => a.map(hx);
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const INK = hx("#241a26");                 // the house ink (Greenwood, Crownlands, Hollowfen patches)
export const tint = (c, k = 0.45, ink = INK) => mix(c, ink, k);   // outline C: the line takes the colour it bounds

// ---------- tones ----------
export const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
// FLAT stepped tones: v in 0..1 over the ramp; a tone holds, then a 2-px ordered seam to the next (the Greenwood
// patch's rule, the approved look). x, y are GLOBAL art px, so neighbouring bake windows dither alike.
export const pickI = (n, v, x, y) => {
  const f = clamp(v) * (n - 1), fl = Math.floor(f), r = f - fl;
  const i = r < 0.4 ? fl : r > 0.6 ? fl + 1 : fl + (bay(x, y) < (r - 0.4) / 0.2 ? 1 : 0);
  return i < 0 ? 0 : i >= n ? n - 1 : i;
};
export const pick = (ramp, v, x, y) => ramp[pickI(ramp.length, v, x, y)];
// quantise a 0..1 weight to quarters with a 2-px ordered seam (for blends between two ramps: flat steps, no alpha)
export const qStep = (w, x, y, steps = 4) => pickI(steps + 1, w, x, y) / steps;

// ---------- noise (all deterministic, world-keyed) ----------
export function h2(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export function vn(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, s = 0, o = 4) {
  let t = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < o; i++) { t += a * vn(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return t / n;
}
// the snow country's cold, wandered: one formula for the ground layer, the region pick (world.js) and rime.js, so the
// snow line, the region and the Rimewater's own painters all agree. c = the raw cold (bil of W.seaW[rime]).
// (phase 3, Fable) a slow wander so the 0.5 line never runs along one range, and a finer one so it is never straight
export const coldWander = (c, x, y) => clamp(c + (fbm(x / 70, y / 70, 573, 2) - 0.5) * 0.5 + (fbm(x / 22, y / 22, 575, 2) - 0.5) * 0.16);
export function ridged(x, y, s = 0, o = 4) {        // sharp crests (1 on a crest), for spurs and fells
  let t = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < o; i++) { t += a * (1 - Math.abs(vn(x * f, y * f, s + i * 31) * 2 - 1)); n += a; a *= 0.5; f *= 2.1; }
  return t / n;
}
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// ---------- geometry ----------
export const smooth = kitSmooth;
export const dSeg = (x, y, ax, ay, bx, by) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
// Segments bucketed for "nearest within R". segs: [{ ax, ay, bx, by, ...meta }]. near(x, y) returns the closest
// segment within R as { d, t, s } (t along it 0..1) or null. Reuses one result object: copy what you keep.
export class SegIndex {
  constructor(segs, R = 8, cell = 8) {
    this.R = R; this.cell = cell; this.segs = segs; this.map = new Map();
    for (let k = 0; k < segs.length; k++) {
      const s = segs[k];
      const i0 = Math.floor((Math.min(s.ax, s.bx) - R) / cell), i1 = Math.floor((Math.max(s.ax, s.bx) + R) / cell);
      const j0 = Math.floor((Math.min(s.ay, s.by) - R) / cell), j1 = Math.floor((Math.max(s.ay, s.by) + R) / cell);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const key = j * 65536 + i; let a = this.map.get(key);
        if (!a) this.map.set(key, (a = [])); a.push(k);
      }
    }
    this.res = { d: 0, t: 0, s: null };
  }
  // every segment in the bucket (within about R): fn(seg, d, t)
  each(x, y, fn) {
    const a = this.map.get(Math.floor(y / this.cell) * 65536 + Math.floor(x / this.cell));
    if (!a) return;
    for (let n = 0; n < a.length; n++) {
      const s = this.segs[a[n]], dx = s.bx - s.ax, dy = s.by - s.ay, l = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (y - s.ay) * dy) / l));
      fn(s, Math.hypot(x - s.ax - t * dx, y - s.ay - t * dy), t);
    }
  }
  near(x, y, R = this.R) {
    const a = this.map.get(Math.floor(y / this.cell) * 65536 + Math.floor(x / this.cell));
    if (!a) return null;
    let best = R, bs = null, bt = 0;
    for (let n = 0; n < a.length; n++) {
      const s = this.segs[a[n]], dx = s.bx - s.ax, dy = s.by - s.ay, l = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - s.ax) * dx + (y - s.ay) * dy) / l));
      const d = Math.hypot(x - s.ax - t * dx, y - s.ay - t * dy);
      if (d < best) { best = d; bs = s; bt = t; }
    }
    if (!bs) return null;
    this.res.d = best; this.res.t = bt; this.res.s = bs; return this.res;
  }
}
// polyline -> segments, with meta(i, along, total) merged into each
export function segsOf(line, meta = () => ({}), closed = false) {
  const out = []; let tot = 0; const L = [0];
  for (let i = 0; i + 1 < line.length; i++) { tot += Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]); L.push(tot); }
  const n = closed ? line.length : line.length - 1;
  for (let i = 0; i < n; i++) {
    const a = line[i], b = line[(i + 1) % line.length];
    out.push({ ax: a[0], ay: a[1], bx: b[0], by: b[1], ...meta(i, L[i], tot) });
  }
  return out;
}
// Exact Euclidean distance transform (Felzenszwalb): mask 1 = feature. Returns distance (cells) to the nearest
// feature cell centre, as Float32Array.
export function edt(mask, w, h) {
  const INF = 1e20, f = new Float64Array(Math.max(w, h)), d = new Float64Array(Math.max(w, h));
  const v = new Int32Array(Math.max(w, h)), z = new Float64Array(Math.max(w, h) + 1), g = new Float64Array(w * h);
  const pass = (n) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      for (;;) { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); if (s <= z[k]) k--; else break; }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; }
  };
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = mask[y * w + x] ? 0 : INF;
    pass(h); for (let y = 0; y < h; y++) g[y * w + x] = d[y];
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = g[y * w + x];
    pass(w); for (let x = 0; x < w; x++) out[y * w + x] = Math.sqrt(d[x]);
  }
  return out;
}
// separable box blur (radius r cells), in place on a copy; edges clamp
export function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    let s = 0; const o = y * w;
    for (let k = -r; k <= r; k++) s += src[o + clamp(k, 0, w - 1)];
    for (let x = 0; x < w; x++) { tmp[o + x] = s / n; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[clamp(k, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) { out[y * w + x] = s / n; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; }
  }
  return out;
}

// ---------- the sun ----------
// The map's suns are the game's (src/data/sun.js SUN_POS), so a level fought at golden opens the map at golden.
// L: toward-the-sun (x east, y south, z up), normalised. slope: how fast a shadow ray climbs per unit of ground.
// At noon the map keeps a short shadow (len 0 in the game means "no long shadows on the board", not "no shade").
export function sunOf(id = "noon") {
  const p = SUN_POS[id] || SUN_POS.noon, L = norm3(p.L), lxy = Math.hypot(L[0], L[1]) || 1;
  return {
    id: SUN_POS[id] ? id : "noon", L, dir: [L[0] / lxy, L[1] / lxy], slope: L[2] / lxy,
    col: hx(p.col), warm: p.warm, rim: p.rim, elev: p.elev, tone: p.tone,
    shade: p.shade,                                   // [r, g, b, a] the game's shade colour
  };
}
// The shadow march as one sweep: grid h (w x h cells of `cell` units). Returns, per cell, how far the terrain
// toward the sun stands above the ray through this cell (> 0: in shadow). Rows run toward the sun first, so
// each cell reads its up-sun neighbour in the row already done (every sun in SUN_POS comes from the north).
export function shadowSweep(H, w, h, sun, cell = 1) {
  const S = new Float32Array(w * h), [dx, dy] = sun.dir, fall = sun.slope * cell;
  const north = dy < 0;
  for (let jj = 0; jj < h; jj++) {
    const j = north ? jj : h - 1 - jj, pj = north ? j - 1 : j + 1;
    for (let i = 0; i < w; i++) {
      const k = j * w + i, hh = H[k];
      if (pj < 0 || pj >= h) { S[k] = hh; continue; }
      // the up-sun point one row away: x shifts by dx/|dy| cells; the ray drops `fall` per unit travelled
      const sx = i + dx / Math.abs(dy), run = 1 / Math.abs(dy);
      const x0 = Math.floor(sx), fx = sx - x0, a = clamp(x0, 0, w - 1), b = clamp(x0 + 1, 0, w - 1);
      const prev = S[pj * w + a] * (1 - fx) + S[pj * w + b] * fx;
      S[k] = Math.max(hh, prev - fall * run);
    }
  }
  for (let k = 0; k < w * h; k++) S[k] -= H[k];
  return S;
}
// The hour's colour on a lit tone. t: how lit (0 shade .. 1 full sun). A no-op at noon.
export function grade(c, t, sun) {
  if (!sun.warm) return c;
  const sc = sun.col, w = sun.warm, lit = clamp((t - 0.35) / 0.65), glow = w * (0.35 + 0.65 * lit);
  let r = c[0] * (1 + 0.3 * glow) + sc[0] * 0.1 * glow, g = c[1] * (1 + 0.04 * glow) + sc[1] * 0.05 * glow, b = c[2] * (1 - 0.28 * glow);
  const sh = clamp((0.5 - t) / 0.5) * w;
  r = lerp(r, r * 0.72 + 14, sh * 0.6); g = lerp(g, g * 0.72 + 8, sh * 0.6); b = lerp(b, b * 0.86 + 34, sh * 0.6);
  return [r, g, b];
}
