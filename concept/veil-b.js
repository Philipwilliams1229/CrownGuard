// ============ OPTION B: THE LONG NIGHT ============
// Undiscovered country lies in deep night: an INVENTED moonlit land (treetops, snow peaks, fen pools, crags; never the real
// map). Held country is lamplit: posts with lanterns stand along its border, their light pools scallop the edge of the dark, and
// the light gives out in steps: gold, dusk violet, night. Far out burn the few small fires of whoever waits there.
// Everything sits at hashed WORLD spots, so neighbouring tiles agree. A tile = a tone buffer (sprites stamped into it) + a
// coarse grid of the fields, put together in one loop over the pixels.

// ---- small tools ----
const hash = (a, b = 0) => { let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ 0x9e3779b9) >>> 0; h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0; return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const noise = (x, y, s = 0) => {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const k = (a, b) => hash(a * 131 + s * 977, b);
  return (k(i, j) * (1 - u) + k(i + 1, j) * u) * (1 - v) + (k(i, j + 1) * (1 - u) + k(i + 1, j + 1) * u) * v;
};
const B8 = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64 - 0.5);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const abgr = ([r, g, b], a = 255) => ((a << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0;

// ---- the colours: 8 tones a country, outline to moon glint ----
const LANDS = ["", "greenwood", "rime", "hollow", "iron"];
const NIGHT = [
  "#070a1a #0b1026 #101934 #172443 #213453 #314c69 #4f7189 #8fb0bd",
  "#060a18 #0a1126 #0e1a32 #142740 #1c384e #2a5061 #457480 #86b1ae",
  "#080d28 #0d1638 #14224c #1e3262 #2d487c #46699c #7196c2 #b6d2ea",
  "#070a18 #0b1322 #101d2c #172a37 #213c43 #315650 #4e7c69 #92bc9a",
  "#090a1a #0f1229 #171c39 #22294a #323a5e #485277 #69769a #a6b3ce",
].map((s) => s.split(" ").map(hex));
const DUSK = "#150b26 #241133 #3a1b40 #5a2a4b #83424d #b3694a #dd9a4e #fbd27a".split(" ").map(hex);
// the light of whoever waits: goblin fire, ice blue, witch green, steel white
const GLOW = [[255, 150, 48], [255, 150, 48], [130, 232, 255], [104, 240, 130], [214, 226, 255]];
const FLAME = [0, 1, 2, 3, 4].map((i) => [abgr(mix(GLOW[i], [60, 20, 40], 0.35)), abgr(GLOW[i]), abgr(mix(GLOW[i], [255, 255, 235], 0.72))]);
// PAL[(land * 4 + band) * 4 + glow) * 8 + tone]; band 0 = nearest the light
const PAL = new Uint32Array(5 * 4 * 4 * 8);
for (let l = 0; l < 5; l++) for (let b = 0; b < 4; b++) for (let k = 0; k < 4; k++) for (let t = 0; t < 8; t++) {
  let c = mix(NIGHT[l][t], DUSK[t], [0.86, 0.6, 0.28, 0][b]);
  c = mix(c, GLOW[l].map((v) => v * (0.16 + t * 0.12)), [0, 0.22, 0.42, 0.62][k]);
  PAL[((l * 4 + b) * 4 + k) * 8 + t] = abgr(c.map((v) => cl(v, 0, 255)));
}
const WASH = [0, abgr([255, 190, 84], 40), abgr([255, 158, 62], 82), abgr([150, 62, 74], 140), abgr([62, 26, 70], 205)];
const SEA = [0, 70, 130, 188, 232, 255].map((a) => abgr([9, 20, 44], a)), SEALIT = abgr([44, 82, 118]), SURF = abgr([126, 164, 190]), SURF2 = abgr([48, 80, 112]);

// ---- the invented country's sprites: { w, h, ax, ay, d }, d = tone + 1 (0 = nothing), baked once a sharpness ----
const BAKED = new Map();
function bake(kind, n, px) {
  const key = `${kind}${n}@${px}`; let s = BAKED.get(key);
  if (!s) BAKED.set(key, (s = SHAPES[kind](n * 37 + kind.length * 11 + kind.charCodeAt(0), px)));
  return s;
}
// f(x, y) in units (x from the middle, y up from the foot) -> a tone 0..7 (fractions dither) or -1; then a one-pixel dark line
function raster(px, x0, x1, top, f, line = 0, low = 0) {
  const w = Math.ceil((x1 - x0) * px) + 2, h = Math.ceil((top + low) * px) + 2, d = new Uint8Array(w * h), ax = Math.round(-x0 * px) + 1, ay = Math.round(top * px) + 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = f((x - ax + 0.5) / px, (ay - y - 0.5) / px); if (t >= 0) d[y * w + x] = 1 + cl(Math.round(t + B8[(y & 3) * 16 + (x & 3) * 2] * 0.55), 0, 7); }
  if (line >= 0) {
    const e = d.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (e[y * w + x] && (!x || !y || x === w - 1 || !e[y * w + x - 1] || !e[y * w + x + 1] || !e[(y - 1) * w + x])) d[y * w + x] = line + 1;
  }
  return { w, h, ax, ay, d };
}
const SHAPES = {
  // a clump of round crowns
  crown(s, px) {
    const n = 3 + (hash(s, 1) * 3 | 0), D = [];
    for (let i = 0; i < n; i++) { const a = hash(s, 10 + i); D.push([(i / (n - 1) - 0.5) * 9 + (a - 0.5) * 2, 4 + Math.sin((i / (n - 1)) * Math.PI) * 4.4 + hash(s, 20 + i) * 1.5, 3.4 + hash(s, 30 + i) * 1.6]); }
    D.sort((a, b) => b[1] - a[1]);
    return raster(px, -11, 11, 16, (x, y) => {
      let t = -1; const q = (noise(x * 1.1 + 50, y * 1.1 + 50, s) - 0.5) * 1.1;
      for (const [cx, cy, r] of D) { const dx = (x - cx) / (r + q), dy = (y - cy) / (r * 0.9 + q), m = dx * dx + dy * dy; if (m < 1) t = 1.9 + (-dx * 0.62 + dy * 0.86) * 2 + (noise(x * 1.5, y * 1.5, s + 3) - 0.5) * 2.4 + (m > 0.72 && dy < 0 ? -1.2 : 0); }
      if (t < 0 && ((x - 1) / 7.5) ** 2 + ((y - 1.6) / 2.3) ** 2 < 1) t = 0;
      return t < 0 ? -1 : Math.min(t, 5.4);
    });
  },
  spruce(s, px) {
    const H = 15 + hash(s, 1) * 5, W = 4.4 + hash(s, 2);
    return raster(px, -7, 7, H + 1, (x, y) => {
      if (y < 0) return -1; if (y < 1.6) return Math.abs(x) < 0.7 ? 0 : -1;
      const k = (H - y) / (H - 1.6); if (k < 0) return -1;
      const tier = (k * 4.4) % 1, w = W * (k * 0.86 + 0.1) * (0.66 + tier * 0.42) + (noise(y * 2, x > 0 ? 9 : 2, s) - 0.5) * 0.9;
      if (Math.abs(x) > w) return -1;
      return 2.1 - (x / W) * 2.6 - tier * 1.5 + (tier < 0.3 ? 1.1 : 0) + (noise(x * 1.6 + 9, y * 1.6, s) - 0.5) * 1.6;
    });
  },
  // a mountain: a lit west face, a dark east face, the crest wandering down between
  peak(s, px, snow = 1, tall = 1) {
    const H = (25 + hash(s, 1) * 10) * tall, WL = 19 + hash(s, 2) * 7, WR = 18 + hash(s, 3) * 8, sh = (hash(s, 4) - 0.5) * 22, sk = 0.45 + hash(s, 5) * 0.2;
    const edge = (x) => { const side = x < 0 ? -x / WL : x / WR; const k = 1 - side; let y = H * (k * 0.8 + k * k * 0.2); const d = Math.abs(x - sh) / 9; if (d < 1) y = Math.max(y, H * sk * (1.25 - d * 0.7)); return k <= 0 ? -1 : y + (noise(x * 0.42, 3, s) - 0.5) * 4.6 * Math.min(1, k * 3) * Math.min(1, side * 5) + (noise(x * 1.2, 7, s) - 0.5) * 1.4; };
    return raster(px, -27, 27, H + 4, (x, y) => {
      const e = edge(x); if (y < (noise(x * 0.55, 11, s) * 4.5) * Math.min(1, e / 7) || y > e) return -1;
      const down = H - y, crest = (noise(down * 0.2, 1, s) - 0.5) * 11 * Math.min(1, down / 8) + down * 0.1;
      const fold = noise(x * 0.32 - down * 0.17, down * 0.07 + x * 0.05, s + 5), fine = noise(x * 0.8 + down * 0.35, down * 0.4, s + 6);
      let t; const lit = x < crest;
      if (lit) t = 3.6 + (fold > 0.55 ? 1 : fold < 0.36 ? -1.5 : 0) + (fine - 0.5) * 1.4; else t = 1.4 + (fold > 0.62 ? 0.9 : 0) + (fine - 0.5) * 0.9;
      const cap = H * (0.42 + (noise(x * 0.5, 2, s) - 0.5) * 0.4);
      if (snow && down < cap * snow) t += lit ? 1.7 : 1.5;
      if (y < 7) t -= (7 - y) * 0.3;
      return cl(t, 0.6, 6.6);
    });
  },
  crag(s, px) { return SHAPES.peak(s + 400, px, 0, 0.62); },
  hill(s, px) {
    const W = 15 + hash(s, 1) * 7, H = 8 + hash(s, 2) * 4;
    return raster(px, -24, 24, H + 2, (x, y) => {
      const k = 1 - (x / W) ** 2; if (k <= 0 || y < noise(x * 0.6, 5, s) * 2.2) return -1; const e = H * Math.sqrt(k) + (noise(x * 0.9, 2, s) - 0.5) * 0.9; if (y > e) return -1;
      const up = (e - y) / H; return cl(3.7 - up * 2.6 - (x / W) * 1.5 + (noise(x * 0.5 + y * 0.3, y * 0.5, s) - 0.5) * 1.6, 1, 4.6);
    });
  },
  // the fen: bare trees, and black pools with the moon in them
  dead(s, px) {
    const segs = [], grow = (x, y, a, l, w) => { const X = x + Math.sin(a) * l, Y = y + Math.cos(a) * l; segs.push([x, y, X, Y, w]); if (l < 2.2) return; grow(X, Y, a - 0.45 - hash(s, segs.length) * 0.5, l * 0.68, w * 0.62); grow(X, Y, a + 0.4 + hash(s, segs.length + 50) * 0.55, l * 0.64, w * 0.62); };
    grow(0, 0, (hash(s, 3) - 0.5) * 0.4, 5 + hash(s, 1) * 1.5, 1.1);
    return raster(px, -12, 12, 18, (x, y) => {
      let t = -1; for (const [ax, ay, bx, by, w] of segs) { const dx = bx - ax, dy = by - ay, k = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), ox = x - ax - dx * k, oy = y - ay - dy * k, m = Math.hypot(ox, oy); if (m < Math.max(w, 0.62 / Math.min(px, 2))) t = Math.max(t, ox < -0.05 ? 5 : 2.2); }
      return t;
    }, -1);
  },
  pool(s, px) {
    const W = 10 + hash(s, 1) * 9, H = 3 + hash(s, 2) * 2.2;
    return raster(px, -22, 22, 13, (x, y) => {
      const Y = y - 6, a = noise(x * 0.22, Y * 0.35, s) * 0.5 + 0.72, m = (x / W / a) ** 2 + (Y / H / a) ** 2;
      if (m > 1.3) return -1; if (m > 1) return Y > 0 ? 0 : 3.4;
      const g = noise(x * 0.16, Y * 1.5, s + 2); return Y < H * 0.35 && g > 0.62 && m < 0.75 ? (g > 0.75 ? 6 : 4.4) : 1.2 - Y / H * 0.6;
    }, -1);
  },
  reeds(s, px) { return raster(px, -5, 5, 9, (x, y) => { const c = Math.floor(x / 1.1), l = 3 + hash(s, c + 9) * 5, b = (hash(s, c + 40) - 0.5) * 0.12 * y; return y >= 0 && y < l && Math.abs(x - (c + 0.5) * 1.1 - b) < 0.62 / Math.min(px, 2) ? (y > l - 1.6 ? 4 : 2.4) : -1; }, -1); },
};
const COUNT = 6;
function stamp(buf, S, sp, X, Y, floor = 0) {
  const x0 = X - sp.ax, y0 = Y - sp.ay, xa = Math.max(0, -x0), xb = Math.min(sp.w, S - x0), ya = Math.max(0, -y0), yb = Math.min(sp.h, S - y0), d = sp.d;
  for (let y = ya; y < yb; y++) { let i = y * sp.w + xa, j = (y0 + y) * S + x0 + xa; for (let x = xa; x < xb; x++, i++, j++) if (d[i]) buf[j] = d[i]; }
}

// ---- where the invented country's things stand (world lattices) ----
const range = (x, y) => { const X = x + noise(x / 90, y / 90, 3) * 90, Y = y + noise(x / 90, y / 90, 4) * 70; return 1 - Math.abs(noise(X / 120, Y / 95, 5) - 0.5) * 5; };   // 1 along the crest of a range
const LAY = [[31, 14, 1], [11, 7, 2], [27, 17, 3]];   // big things, small things, fen pools and hills: step x, step y, seed
function spot(gx, gy, sd, r, c, env) {
  const k = c * 8191 + r, x = c * gx + (r & 1 ? gx / 2 : 0) + (hash(k, sd) - 0.5) * gx * 0.7, y = r * gy + (hash(k, sd + 10) - 0.5) * gy * 0.8;
  if (env.coast(x, y) < (sd === 2 ? 4 : 17)) return null;
  const l = env.land(x, y), R = range(x, y), h = hash(k, sd + 20), wood = noise(x / 46, y / 38, 8);
  let kind = null;
  if (sd === 1) { if (l === "rime" ? R > 0.25 : l === "iron" ? R > 0.52 : l === "" ? R > 0.4 : l === "greenwood" ? R > 0.78 : false) kind = l === "rime" || (l === "" && h > 0.4) ? "peak" : l === "greenwood" ? "crag" : h > 0.45 ? "peak" : "crag"; }
  else if (sd === 2) {
    if (l === "greenwood") kind = wood > 0.4 || h > 0.9 ? (R > 0.6 && h < 0.7 ? "spruce" : "crown") : null;
    else if (l === "rime") kind = R < 0.35 && wood > 0.5 && h > 0.25 ? "spruce" : null;
    else if (l === "hollow") kind = h > 0.88 ? "dead" : h < 0.2 ? "reeds" : null;
    else kind = R < 0.7 && wood > 0.52 && h > 0.2 ? (wood > 0.66 ? "crown" : "spruce") : null;
  } else if (l === "hollow") kind = h > 0.45 ? "pool" : h < 0.08 ? "hill" : null;
  else if (R < 0.6 && wood < 0.5) kind = h > 0.45 ? "hill" : null;
  return kind && [y - (kind === "pool" ? 8 : 0), x, kind, (hash(k, sd + 30) * COUNT) | 0, y];
}
const SPOT = new Map();   // what stands in each lattice cell never changes: found once
function things(x0, y0, side, env, fAt) {
  const out = [];
  for (const [gx, gy, sd] of LAY) for (let r = Math.floor((y0 - 12) / gy); r * gy < y0 + side + 44; r++) for (let c = Math.floor((x0 - 40) / gx); c * gx < x0 + side + 40; c++) {
    const id = (sd * 512 + r + 64) * 512 + c + 64; let q = SPOT.get(id);
    if (q === undefined) SPOT.set(id, (q = spot(gx, gy, sd, r, c, env)));
    if (!q || q[1] > x0 + side + 28 || q[1] < x0 - 28 || q[4] < y0 - 12) continue;
    if (env.F(q[1], q[4]) < 4 || fAt(q[1], q[4]) < (sd === 2 ? 7 : 11)) continue;
    out.push(q);
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
// the lamps along the border of held country, and how brightly each burns (0..1)
const LG = 36;
function lamps(x0, y0, side, env, pad) {
  const out = [];
  for (let r = Math.floor((y0 - pad) / LG) - 1; r * LG < y0 + side + pad; r++) for (let c = Math.floor((x0 - pad) / LG) - 1; c * LG < x0 + side + pad; c++) {
    const k = c * 4099 + r, x = (c + 0.2 + hash(k, 71) * 0.6) * LG, y = (r + 0.2 + hash(k, 72) * 0.6) * LG, f = env.F(x, y);
    if (f > 5 || f < -22 || env.coast(x, y) < 4 || env.stops.some((q) => Math.abs(q.x - x) < 24 && y > q.y - 30 && y < q.y + 26)) continue;
    out.push([x, y, cl(Math.min((5 - f) / 7, (f + 22) / 9)), 16 + hash(k, 73) * 8]);
  }
  return out;
}
// the fires of whoever waits
const FG = 84;
function fires(x0, y0, side, env, pad) {
  const out = [], add = (x, y, s, k) => { if (x < x0 - pad || x > x0 + side + pad || y < y0 - pad || y > y0 + side + pad) return; const f = env.F(x, y); if (f > 24 && env.coast(x, y) > 9) out.push([x, y, s, Math.max(1, LANDS.indexOf(env.land(x, y))), k]); };
  for (let r = Math.floor((y0 - pad) / FG) - 1; r * FG < y0 + side + pad; r++) for (let c = Math.floor((x0 - pad) / FG) - 1; c * FG < x0 + side + pad; c++) {
    const k = c * 2053 + r; if (hash(k, 81) > 0.36) continue;
    const x = (c + 0.15 + hash(k, 82) * 0.7) * FG, y = (r + 0.15 + hash(k, 83) * 0.7) * FG;
    if (env.land(x, y)) { add(x, y, 1, k); if (hash(k, 84) > 0.55) add(x + 9 + hash(k, 85) * 7, y + 5 - hash(k, 86) * 11, 0.7, k + 1); }
  }
  for (const s of env.stops) if (s.boss && !s.won && s.id !== "ir5") for (let i = 0; i < 7; i++) { const a = i * 2.4 + 1, d = 10 + i * 6; add(s.x + Math.cos(a) * d * 1.25, s.y + Math.sin(a) * d * 0.8, i ? 0.8 : 1.35, i * 31 + (s.x | 0)); }
  return out;
}
// the long swells of the country under the trees, lit from the upper left: + on a slope that faces the moon
const swell = (x, y) => noise(x / 58 + y / 160, y / 40, 41), roll = (x, y) => cl((swell(x + 7, y + 8) - swell(x - 7, y - 8)) * 4.6, -1.3, 1.3);
// what never changes in a tile (shore, whose country, the swells, which shores face the moon): kept, so an opening patch is cheap
const HELD = new Map();
function ground(x0, y0, px, n, u, { coast, land, W, H }) {
  const key = `${px}|${x0}|${y0}`; let o = HELD.get(key);
  if (o) { HELD.delete(key); HELD.set(key, o); return o; }
  const c = new Float32Array(n * n), rel = new Float32Array(n * n), moon = new Float32Array(n * n), L = new Uint8Array(n * n);
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) {
    const x = x0 + i * u, y = y0 + j * u; let v = coast(x, y);
    if (v < 0) { const m = Math.min(x, y, W - x, H - y); if (m < 92) v = Math.min(v, m - 97); }   // (the night at sea is gone before the map's own edge)
    if (v > -14 && v < 8) { moon[k] = coast(x + 6, y + 6) - coast(x - 6, y - 6) + (noise(x / 9, y / 9, 34) - 0.5) * 5; v += (noise(x / 5, y / 5, 33) - 0.5) * 3.4; }
    c[k] = v; if (v < -4) continue;
    rel[k] = roll(x, y);
    L[k] = Math.max(0, LANDS.indexOf(land(x + (hash(x * 2, y * 2) - 0.5) * 15, y + (hash(y * 2, x * 2 + 7) - 0.5) * 15) || land(x, y)));   // (one country runs into the next)
  }
  HELD.set(key, (o = { c, L, rel, moon }));
  if (HELD.size > 32) HELD.delete(HELD.keys().next().value);
  return o;
}
const CIT = [755, 706, 122, 104];

export default {
  reach: 30,
  paint(g, env) {
    const { x0, y0, px, S, F, coast, land } = env, side = S / px, st = px === 1 ? 2 : 4, n = S / st + 2, u = st / px;
    // the fields on a coarse grid: f = from the light's edge (the lamps' pools taken out of it), c = from the shore, gl = the fires' glow
    const f = new Float32Array(n * n), gl = new Float32Array(n * n), raw = new Float32Array(n * n), { c, L, rel, moon } = ground(x0, y0, px, n, u, env);
    let top = -99;
    const lit = lamps(x0, y0, side, env, 82), far = fires(x0, y0, side, env, 30);
    const cit = (x, y) => { const m = Math.hypot((x - CIT[0]) / CIT[2], (y - CIT[1]) / CIT[3]); return m > 1.9 ? 0 : cl((1.9 - m) / 0.6); };
    const shape = (x, y, v) => { if (v > 60 || v < -60) return v > 0 && x > 500 && x < 1010 && y > 490 && y < 920 ? v * (1 - 0.42 * cit(x, y)) : v; const k = cit(x, y); return v * (1 - 0.42 * k) + (noise(x / 17, y / 15, 21) - 0.5) * 9 * cl(1 - Math.abs(v) / 60); };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = x0 + i * u, y = y0 + j * u, k = j * n + i, v = F(x, y); raw[k] = v; if (v > top) top = v;
      if (v < -32) { f[k] = v; continue; }
      f[k] = shape(x, y, v);
    }
    if (top < -30) return;
    const splat = (x, y, r, fn) => { const ci = (x - x0) / u, cj = (y - y0) / u, R = r / u; for (let j = Math.max(0, Math.ceil(cj - R)); j <= Math.min(n - 1, cj + R); j++) for (let i = Math.max(0, Math.ceil(ci - R)); i <= Math.min(n - 1, ci + R); i++) { const m = Math.hypot(i - ci, j - cj) / R; if (m < 1) fn(j * n + i, m); } };
    for (const [x, y, s, r] of lit) splat(x, y, r * 1.5, (k, m) => { const v = (m - 0.62) * r * 1.35 + (1 - s) * 30; if (v < f[k]) f[k] = v; });
    for (const [x, y, s] of far) splat(x, y - 1, 17 * s, (k, m) => { const v = (1 - m) * 3.3 * Math.min(1, raw[k] / 40); if (v > gl[k]) gl[k] = v; });
    // the light's edge at any spot, the same whichever tile asks
    const fAt = (x, y) => { let v = shape(x, y, F(x, y)); for (const [lx, ly, s, r] of lit) { if (Math.abs(lx - x) > 37 || Math.abs(ly - y) > 37) continue; const m = Math.hypot(x - lx, y - ly) / (r * 1.5); if (m < 1) v = Math.min(v, (m - 0.62) * r * 1.35 + (1 - s) * 30); } return v; };
    const fNear = (x, y) => (F(x, y) > 46 ? 99 : fAt(x, y));
    // the country
    const buf = new Uint8Array(S * S), ox = Math.round(x0 * px), oy = Math.round(y0 * px);
    for (const [y, x, kind, v] of things(x0, y0, side, env, fNear)) stamp(buf, S, bake(kind, v, px), Math.round(x * px) - ox, Math.round(y * px) + (kind === "pool" ? 8 * px : 0) - oy);
    // the pixels
    const im = g.createImageData(S, S), D = new Uint32Array(im.data.buffer), inv = 1 / st, half = px === 1 ? 1 : 2;
    for (let y = 0; y < S; y++) {
      const j = (y * inv) | 0, v = y * inv - j, Y = oy + y;
      for (let i = 0; i < n - 2; i++) {
        const k = j * n + i;
        if (raw[k] < -31 && raw[k + 1] < -31 && raw[k + n] < -31) continue;
        const mixv = (a) => a[k] * (1 - v) + a[k + n] * v, mixw = (a) => a[k + 1] * (1 - v) + a[k + n + 1] * v;
        let fv = mixv(f), cv = mixv(c), gv = mixv(gl); const df = (mixw(f) - fv) * inv, dc = (mixw(c) - cv) * inv, dg = (mixw(gl) - gv) * inv, isle = L[k], rl = rel[k], rx = (rel[k + 1] - rl) * inv, ry = (rel[k + n] - rl) * v;
        const nw = moon[k];   // + = the shore faces the moon
        for (let a = 0, x = i * st; a < st; a++, x++, fv += df, cv += dc, gv += dg) {
          const X = ox + x, b = B8[(Y & 7) * 8 + (X & 7)], q = y * S + x, t = buf[q], e = fv + b * 5;
          if (e < -24) continue;
          if (cv < 0 && !t) {   // the sea
            const out = -cv;
            if (e < -4) continue;
            const lv = Math.min(5, ((92 - out + b * 15) / 15) | 0, ((e + 9) / 6) | 0);
            if (lv <= 0 || out > 92) continue;
            D[q] = SEA[lv];
            if (out < 2.2 && e > 6) D[q] = nw > 0 ? (out < 1.3 ? SURF : SURF2) : SEA[5];
            else if (nw > 0 && out > 5 && out < 6.4 && noise(X / px / 9, Y / px / 9, 31) > 0.5) D[q] = SURF2;
            else if (lv > 3) { const gy = Math.floor((Y / px) * half), gx = X / px / 9 + hash(gy, 3) * 9, gi = Math.floor(gx), h = hash(gy, gi); if (h > 0.988 && gx - gi < 0.3 + (h - 0.988) * 55) D[q] = SEALIT; }
            continue;
          }
          if (!t && e < 10) { D[q] = WASH[e < -10 ? 1 : e < -1 ? 2 : e < 5 ? 3 : 4]; continue; }
          let tone = t ? t - 1 : 1;
          if (!t) {
            const wx = X / px, wy = Y / px;
            if (cv < 2.4 && nw < -2) tone = 0;
            else { const m = GROUND(wx, wy) + b * 0.12; tone = m > 0.62 ? 3 : m > 0.42 ? 2 : 1; if (isle === 2 && m > 0.3) tone += 1; }
          }
          if (tone) { const w = Math.round(rl + ry + rx * a + b * 0.8); tone = w > 0 ? Math.min(6, tone + 1) : w < 0 ? Math.max(tone > 2 ? 1 : tone, tone - 1) : tone; }
          const bd = fv + b * 7, band = bd < 17 ? 0 : bd < 27 ? 1 : bd < 42 ? 2 : 3, gk = gv <= 0 ? 0 : Math.max(0, Math.min(3, (gv + b + 0.5) | 0));
          if (band < 2 && t && tone > 2 && tone < 7) tone++;   // the near trees catch the lamplight
          D[q] = PAL[((isle * 4 + band) * 4 + gk) * 8 + tone];
        }
      }
    }
    // the far fires and the border's lamps: little pixel pictures, half a unit a dot (at px 1 every other dot)
    const put = (art, x, y, cols) => {
      const k = px === 1 ? 1 : px / 2, step = px === 1 ? 2 : 1, h = art.length, X0 = Math.round(x * px) - ox - ((art[0].length / step) * k >> 1), Y0 = Math.round(y * px) - oy - Math.ceil(h / step) * k;
      for (let j = step - 1; j < h; j += step) for (let i = step >> 1; i < art[0].length; i += step) {
        const col = cols[art[j][i]]; if (!col) continue;
        const X = X0 + ((i / step) | 0) * k, Y = Y0 + ((j / step) | 0) * k;
        for (let b = Math.max(0, Y); b < Math.min(S, Y + k); b++) for (let a = Math.max(0, X); a < Math.min(S, X + k); a++) D[b * S + a] = col;
      }
    };
    for (const [x, y, s, l] of far) put(s > 1 ? BIGFIRE : FIRES[l], x, y, FCOL[l]);
    for (const [x, y, s] of lit) if (s > 0.3) put(LAMP, x, y + 1, LCOL);
    g.putImageData(im, 0, 0);
  },
};
const LCOL = { k: abgr([44, 24, 34]), p: abgr([124, 80, 50]), q: abgr([84, 50, 40]), a: abgr([240, 150, 52]), b: abgr([255, 206, 92]), c: abgr([255, 248, 208]) };
const LAMP = [".....b.....", ".....b.....", "....bb.b...", "...abcbb...", "...bccbb...", "..abcccba..", "..bbcccbb..", "..kbcccbk..", ".kqkbbbkqk.", ".kppkkkpqk.", "..kpqpqqk..", "...kkkkk...", "....kpk....", "....kpk....", "....kpk....", "....kpk....", "...kppqk...", "..kpkpkqk..", "..kk.k.kk.."];
const FCOL = FLAME.map(([a, b, c], i) => ({ a, b, c, k: abgr([14, 9, 20]), w: abgr(mix(NIGHT[i][3], GLOW[i], 0.25)) }));
const FIRE = ["....a....", "....ab...", "..a.bb...", "..abbb.a.", "..bbcbab.", ".abccbbb.", ".bbcccbba", ".bbcccbba", "..abccba.", "kwkkbkkwk", ".kwkkkwk."];
const WISP = ["....b....", "...b.....", "...bb....", "..abcb...", "..bccba..", "..bcccb..", "..abcba..", "...aba...", ".........", "..a.a....", "........."];
const ICE = ["....c....", "....c....", "...bcb...", "...bcb...", "..bbcca..", "a.bbcca.a", "ababccaab", "bbbbcaabb", ".bbbcaab.", "kwwkkkwwk"];
const TOWER = [".........", "...bcb...", "..bcccb..", "...bcb...", ".k.kkk.k.", ".kkkkkkk.", ".wwkkkkk.", "..wkkkk..", "..wkbkk..", "..wkbkk..", "..wkkkk..", "..wkkkk..", ".wwkkkkk."];
const FIRES = [FIRE, FIRE, ICE, WISP, TOWER];
const BIGFIRE = ["......a......", "......ab.....", "...a..bb.....", "...ab.bba....", "...bbabbb.a..", "..abbbccb.ab.", "..bbccccbabb.", ".abbccccbbbb.", ".bbccccccbbba", ".bbccccccbbba", "..bbccccccba.", "..abbcccbbb..", "kwkkbbbbbkkwk", ".kwwkkkkkwwk.", "..kkwwkwwkk.."];
// slow rolls in the open ground, in a table (one read a pixel)
const GN = 256, GT = new Float32Array(GN * GN);
for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) {
  const w = (s, sd) => { const p = GN / s, i = Math.floor(x / s), j = Math.floor(y / s); let a = x / s - i, b = y / s - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const h = (i, j) => hash((i % p) * 57 + sd, j % p); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  GT[y * GN + x] = w(32, 1) * 0.55 + w(8, 2) * 0.45 - 0.08;
}
const GROUND = (x, y) => GT[((y * 2 | 0) & 255) * GN + ((x * 1.2 | 0) & 255)];
