// ============ World map rework, ROUND 4 piece 10: the CROWNLANDS' FARM HEART close up ============
// Brief: art/briefs/worldmap-patches-r4.md (piece 10). Base: style-crown-r2.js (its palette, water, roads, houses, trees,
// light, sun handling and helpers kept; the geography and places replaced). A real piece of layout-final
// (concept/worldmap/layout-final.js): map units x 810..1050, y 790..950 (240 x 160) at 4 art px a unit.
// Wealdstow, a market village along the King's Road, and Wealdstow Abbey in its walled close; the crossroads of the
// King's Road (ir1); the Muster and its stone tanks; big hedged fields in late autumn; the King's Chase on the north
// edge; an old march keep in ruin by the border; east, rush pasture going over to fen, the Dust Mere and the Wend at the
// Throne of Dust (hl5).
//
// HOW IT IS PAINTED: as style-crown-r2.js (a height field, a material map and a water map; cast shadows; a voxel-style
// oblique projection; sculpted sprites in depth order; the living loop over a still land baked once per sun).

export const FRAMES = 16;

export const REPORT = {};
const S = 4;                     // art px per map unit
const W = 960, H = 640;          // the patch, in art px
const WY0 = -80, WY1 = 720;      // world rows sampled (a little ground behind the top edge and past the bottom)
const WR = WY1 - WY0;
const KZ = 0.5;                  // how much of a height shows as screen rise (the oblique camera)

// the sun, as the game's DAY (src/data/sun.js SUN_POS): toward-the-sun vector L, shadow fall and length
const SUNS = {
  noon:    { L: [-0.6, -0.62, 0.5], fall: [0.93, 0.37], len: 0.55, warm: 0, cool: 0.0, lamps: 0 },
  golden:  { L: [-0.92, -0.26, 0.3], fall: [0.97, 0.24], len: 2.3, warm: 1, cool: 1, lamps: 1, col: [255, 154, 46] },
  sunrise: { L: [0.92, -0.26, 0.3], fall: [-0.97, 0.24], len: 2.3, warm: 0.8, cool: 1, lamps: 0.6, col: [255, 168, 104] },
};

// ---------------------------------------------------------------- small maths
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const INK = hex("#241a26");
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const vn = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), u), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
};
const fbm = (x, y, o = 4) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * vn(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; };
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
let RNG = 1;
const rnd = () => { RNG = (RNG * 1664525 + 1013904223) >>> 0; return RNG / 4294967296; };

// polyline: distance, along-coordinate (smoothed through its points, Catmull-Rom)
const smoothPts = (pts, step = 5) => {
  if (pts.length < 3) return pts; const out = [], n = pts.length, P = (i) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    for (let k = 0; k < step; k++) { const t = k / step, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } }
  out.push(pts[n - 1]); return out;
};
const polyInfo = (raw) => { const pts = smoothPts(raw); const bb = [Math.min(...pts.map((p) => p[0])) - 14, Math.min(...pts.map((p) => p[1])) - 14, Math.max(...pts.map((p) => p[0])) + 14, Math.max(...pts.map((p) => p[1])) + 14]; let acc = 0; const L = [0]; for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(acc); } return { pts, L, bb }; };
const nearest = (P, x, y) => {
  if (x < P.bb[0] || y < P.bb[1] || x > P.bb[2] || y > P.bb[3]) return [1e9, 0];
  let best = 1e9, s = 0; const p = P.pts;
  for (let i = 0; i + 1 < p.length; i++) {
    const ax = p[i][0], ay = p[i][1], dx = p[i + 1][0] - ax, dy = p[i + 1][1] - ay, l = dx * dx + dy * dy || 1;
    const t = clamp(((x - ax) * dx + (y - ay) * dy) / l), d = Math.hypot(x - ax - t * dx, y - ay - t * dy);
    if (d < best) { best = d; s = P.L[i] + t * Math.sqrt(l); }
  }
  return [best, s];
};
const xAtY = (pts, y) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; if ((y - a[1]) * (y - b[1]) <= 0 && a[1] !== b[1]) return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return null; };
const yAtX = (pts, x) => { for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return null; };
const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };


// ---------------------------------------------------------------- the geography (patch units: u = x - 810, v = y - 790)
// The window is layout-final x 810..1050, y 790..950: the brief's 840..1080 x 760..920 nudged 30 west (so the farm
// heart sits between the Ald's side and the fen border, and the fen takes only the east quarter) and 30 south (so the
// Muster and its tanks come into the frame).
const STOPS = { ir1: [135, 90], muster: [105, 158], hl5: [200, 135.5] };
const BORDER = [[185, -40], [185, -10], [175, 70], [180, 140], [165, 175], [150, 210]];   // layout's EASTB, Crownlands | Hollowfen
const CHASE = { u: 95, v: -4, rx: 42, ry: 22 };                     // the King's Chase, the royal wood the road runs through
const RUIN = { u: 165, v: 23 };                                     // an old march keep gone to ruin, on a knoll by the border
const PRECINCT = [[123.6, 15.5], [151, 14.2], [152.6, 45.2], [124.6, 46.4]];   // Wealdstow Abbey's walled close
const GARTH = [129.6, 27.2, 136.2, 33.6];                           // the cloister garth (u0, v0, u1, v1)
const DMERE = { u: 220, v: 121, rx: 10, ry: 6 };                    // the Dust Mere, at the fen's edge
const TANKS = [[90, 132, 104, 140], [86, 143.4, 102, 151.2]];       // the Muster Tanks: two stone-lined tanks, one stepping down to the next
// the roads: the King's Road comes up from the fen at the Throne of Dust, turns at the crossroads (ir1) and runs north
// through Wealdstow's street and the Chase to Kingshold, and south past the Muster to Ironmouth
const ROAD = [
  polyInfo([[90, -14], [96, 4], [104, 18], [113, 32], [121, 48], [126, 62], [131, 76], [135, 90]]),
  polyInfo([[135, 90], [147, 100], [160, 111], [174, 121], [188, 130], [200, 135.5]]),
  polyInfo([[135, 90], [131, 106], [125, 122], [118, 138], [110, 151], [105, 158], [101, 174]]),
];
const LANES = [
  polyInfo([[124.6, 57.5], [112, 60], [98, 62.4], [90, 63.6], [83.4, 64.4], [76, 65.4], [66, 66.6], [48, 70], [30, 72.6], [12, 75.6], [-6, 78]]),   // the mill lane west, over the brook
  polyInfo([[117.4, 40.4], [121, 39], [124.9, 38.2], [128.6, 38.2], [131, 38.8]]),                         // into the abbey gate
  polyInfo([[119.6, 139.6], [132, 143], [146, 144.6], [158, 145.6]]),                     // a farm lane east from the Muster road
  polyInfo([[147, 100], [148.6, 88], [150.6, 76], [152.6, 66]]),                          // a farm lane north off the fen road
  polyInfo([[30, 72.6], [27, 67.5]]),                                                     // into the west farm's yard
];
// the street: the King's Road between (121, 48) and (131, 76) is straight; along = 0..29.7 from its north end, cross > 0 east
const ST0 = [121, 48], STT = [10 / 29.73, 28 / 29.73], STN = [28 / 29.73, -10 / 29.73], STL = 29.73;
const stAlong = (u, v) => (u - ST0[0]) * STT[0] + (v - ST0[1]) * STT[1];
const stCross = (u, v) => (u - ST0[0]) * STN[0] + (v - ST0[1]) * STN[1];
const stPt = (a, c) => [ST0[0] + STT[0] * a + STN[0] * c, ST0[1] + STT[1] * a + STN[1] * c];
// croft slots: edges along the street; the lane west leaves at along ~10, the green is on the east at 8.4..14.6
const CROFT_W = [-12.6, -8.8, -5, -1, 3.6, 8.2, 12.6, 16.8, 21.2, 25.4, 29.8, 33.6, 37.2];
const CROFT_E = [-1, 3.8, 8.4, 14.6, 18.8, 23.4, 27.6, 31, 35, 38.6];
const LANE_GAP = [8.2, 12.6], GREEN = [8.4, 14.6];
const croftLen = (side, k) => ((side ? CROFT_E : CROFT_W)[k] >= 29 ? 8 : 9.5) + ((side ? CROFT_E : CROFT_W)[k] >= 29 ? 3 : 6) * hash(k * 7 + 3, side * 11 + 5);       // how far back each croft runs: a ragged back-line
const croftKind = (side, k) => [2, 3, 4, 2, 4, 3, 2, 3][(k * 3 + side * 5) % 8];   // 2 garden, 3 orchard, 4 paddock

// water: every water has a source and an end. The Wealdbrook rises at a spring under the Chase's edge, takes a side
// burn from a second spring in a Y, turns the mill at a weir above the mill lane's bridge and feeds the upper Muster
// Tank; the upper tank spills into the lower down a stone chute, the lower overflows west and leaves the patch toward
// the Ald. The Wend comes in full from the fen's Weir Pool at the east edge and leaves south; the Dust Mere is fed by
// a fen burn from the north-east edge and drains into the Wend.
const WEND = polyInfo([[252, 130], [238, 136.4], [222, 141], [208, 144.2], [196, 147.8], [187, 155], [181, 167], [177, 180]]);
// the Wealdbrook wanders (lead's fix pass): its old straight course bent by three meanders of different sizes; held
// straight and square to the lane through the mill reach (the Y, the weir, the bridge), quiet at the spring and the tank
const BROOK_BASE = [[68, 8], [70, 20], [74, 32], [78, 44], [81, 56], [83.4, 64.4], [86, 74], [90, 88], [93, 100], [95, 114], [96.6, 126], [97, 132.6]];
const brookAmp = (v) => sstep(8, 20, v) * (1 - sstep(46, 53, v) * (1 - sstep(68, 76, v))) * (1 - sstep(118, 129, v));
const brookU = (v) => xAtY(BROOK_BASE, clamp(v, 8, 132.6)) + brookAmp(v) * (1 + 0.35 * sstep(74, 90, v)) * (3.4 * Math.sin(v / 8.6 + 0.7) + 1.8 * Math.sin(v / 4.3 + 2.3) + 0.55 * Math.sin(v / 2.4 + 0.5));
const BROOK = polyInfo([...Array.from({ length: 83 }, (_, k) => [brookU(8 + k * 1.5), 8 + k * 1.5]), [97, 132.6]]);
const POOLS = [[34.5, 2.6, 0.95], [101, 2.3, 0.8]];   // two pools in the meanders: [v, half-length, extra half-width]
const SIDE = polyInfo([[44, 26], [49.5, 37], [57, 46], [67, 52], [76, 55], [80.8, 56.2]]);
const SPILL = polyInfo([[96, 139.4], [96.3, 141.4], [96.5, 143.8]]);
const OVER = polyInfo([[86.4, 150.6], [82, 154.4], [76, 158], [68, 162], [60, 167], [52, 173]]);
const MIN_ = polyInfo([[248, 90], [239, 99], [231, 108], [225.5, 115.6]]);
const MOUT = polyInfo([[213.6, 126], [211.2, 132], [209.6, 138], [209.2, 143.6]]);
const STREAMS = [[BROOK, 0.36, 0.62, 1000], [SIDE, 0.3, 0.4, 2000], [SPILL, 0.45, 0.45, 3000], [OVER, 0.5, 0.62, 4000], [MIN_, 0.42, 0.48, 5000], [MOUT, 0.5, 0.55, 6000]];
const SPRINGS = [[68, 8], [44, 26]];
// round 3, note 7: a bridge is the road continued: its deck is the road's own pixels lifted over the water
const BRIDGES = [
  { P: LANES[0], u: 83.4, v: 64.4, hump: 4, half: 0.75, culvert: 1 },   // the mill lane's bridge over the Wealdbrook
];
const WEIR = { u: 82.2, v: 59.6 };                                   // the mill weir, a white lip across the brook
// round 3, note 9: everything standing in water: [u, v, downstream dx, dy, half-length upstream, half-width, 1 grass eyot | 2 shingle bar, seed]
const ISLES = [
  [80.2, 57.6, 0.28, 0.96, 0.7, 0.42, 2, 1],      // the bar at the Wealdbrook's Y
  [188.6, 153.6, -0.62, 0.78, 1.5, 0.75, 2, 2],   // a gravel bar inside the Wend's bend
  [229, 139.2, -0.95, 0.3, 2.2, 0.85, 1, 3],      // a reedy eyot in the Wend
  [210.2, 142.6, 0.1, 1, 0.45, 0.4, 2, 4],        // the mere burn's join
];
// fields: generated as one countryside in build() (a lattice of shared hedge lines); the old list is gone

const MAT = { TRAMP: 19, BANK: 18, GRASS: 1, MOOR: 2, STUB: 3, PLOU: 4, GREEN: 5, ROCK: 6, BAS: 7, SCREE: 8, SNOW: 9, ROAD: 10, PAVE: 11, SHING: 12, QUAY: 13, EARTH: 14, PAST: 15, LANE: 16, BRACK: 17 };
const RAMP = {
  [MAT.GRASS]: ["#3a3e24", "#50562c", "#666c36", "#7e8042", "#96944f"],
  [MAT.BRACK]: ["#4a2a1c", "#6a3c22", "#8a522a", "#a66a34", "#bc8644"],
  [MAT.MOOR]: ["#3a2c2a", "#544036", "#6c5640", "#84704c", "#9a8858"],
  [MAT.STUB]: ["#6a5530", "#8a7040", "#a88e50", "#c0a662", "#d4bc78"],
  [MAT.PLOU]: ["#2c1e18", "#432e22", "#5a3e2e", "#72523a", "#88684a"],
  [MAT.GREEN]: ["#36452a", "#4a5c30", "#5e7238", "#768844", "#8e9e52"],
  [MAT.PAST]: ["#3e4628", "#525e30", "#687438", "#808a44", "#989e52"],
  [MAT.ROCK]: ["#2c2830", "#443e46", "#5e5658", "#7e746c", "#9e9282"],
  [MAT.BAS]: ["#18161e", "#24222c", "#34303c", "#4a4652", "#625c68"],
  [MAT.SCREE]: ["#44403f", "#5e5852", "#7a7268", "#988e7e", "#b0a692"],
  [MAT.SNOW]: ["#6e7ca0", "#94a2c4", "#bcc8e0", "#dde4f0", "#f4f6fb"],
  [MAT.ROAD]: ["#625a52", "#7c7368", "#988e80", "#b2a796", "#c8bdaa"],
  [MAT.LANE]: ["#4e3e2e", "#665038", "#7e6444", "#967a54", "#aa9064"],
  [MAT.PAVE]: ["#4e4844", "#68605a", "#827870", "#9c9184", "#b0a594"],
  [MAT.SHING]: ["#5a564e", "#767064", "#928a7a", "#aca390", "#c2baa4"],
  [MAT.QUAY]: ["#44434a", "#605e62", "#7e7a78", "#9c9690", "#b6aea4"],
  [MAT.TRAMP]: ["#4a4230", "#5e553c", "#746a4a", "#8a7f58", "#9e9264"],
  [MAT.BANK]: ["#2e3220", "#3a3e24", "#444a28", "#50562c", "#5c6232"],
  [MAT.EARTH]: ["#33241a", "#4a3424", "#62462e", "#7a5a3a", "#906e48"],
};
for (const k in RAMP) RAMP[k] = RAMP[k].map(hex);
const WATER = ["#d8e6e2", "#8cbab0", "#5e9894", "#3e7a82", "#2c6274", "#224e66", "#1a3c56"].map(hex);

// ---------------------------------------------------------------- the grade (the hour's colour)
let SUN = SUNS.noon;
const grade = (c, t) => {               // t: how lit (0 shade .. 1 full sun)
  if (!SUN.warm) return c;
  const sc = SUN.col, w = SUN.warm;
  let r = c[0], g = c[1], b = c[2];
  const lit = clamp((t - 0.35) / 0.65);
  const glow = w * (0.35 + 0.65 * lit);
  r = r * (1 + 0.30 * glow) + sc[0] * 0.10 * glow; g = g * (1 + 0.04 * glow) + sc[1] * 0.05 * glow; b = b * (1 - 0.28 * glow);
  const sh = clamp((0.5 - t) / 0.5) * SUN.cool;
  r = lerp(r, r * 0.72 + 14, sh * 0.6); g = lerp(g, g * 0.72 + 8, sh * 0.6); b = lerp(b, b * 0.86 + 34, sh * 0.6);
  return [r, g, b];
};
const pick = (ramp, t, x, y, dith = 0.55) => ramp[Math.round(clamp(t * 4 + (bay(x, y) - 0.5) * dith, 0, 4))];
const lightOf = (nx, ny, nz) => nx * SUN.L[0] + ny * SUN.L[1] + nz * SUN.L[2];

// ---------------------------------------------------------------- sprites
class Sp {
  constructor(w, h, ax, ay) { this.w = w; this.h = h; this.ax = ax; this.ay = ay; this.c = new Float32Array(w * h * 3); this.a = new Uint8Array(w * h); this.cast = new Uint8Array(w * h); }
  set(x, y, c, cast = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.a[i] = 1; this.cast[i] = cast; this.c[i * 3] = c[0]; this.c[i * 3 + 1] = c[1]; this.c[i * 3 + 2] = c[2]; }
  on(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.a[y * this.w + x] === 1; }
  get(x, y) { const i = (y * this.w + x) * 3; return [this.c[i], this.c[i + 1], this.c[i + 2]]; }
  outline(k = 0.62) {                   // outline C: a tinted one-pixel line round the silhouette
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.on(x, y)) continue;
      let n = null;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (this.on(x + dx, y + dy)) { n = this.get(x + dx, y + dy); break; }
      if (n) add.push([x, y, mix(n, INK, k)]);
    }
    for (const [x, y, c] of add) { this.set(x, y, c, 1); this.a[y * this.w + x] = 2; }
  }
}
// a sphere-ish lit blob into a sprite (crowns, clumps)
const blob = (sp, cx, cy, rx, ry, ramp, o = {}) => {
  const lift = o.lift ?? 0, tex = o.tex ?? 0.18, seed = o.seed ?? 0;
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, rr = dx * dx + dy * dy;
    const edge = 1 + (hash(x * 7 + seed, y * 13 - seed) - 0.5) * (o.rag ?? 0.5);
    if (rr > edge) continue;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, rr))), b = lightOf(dx * 0.9, dy * 0.9, nz);
    let t = 0.32 + 0.55 * b + lift + (hash(x * 3 + seed * 5, y * 5 + seed) - 0.5) * tex * 2;
    sp.set(x, y, grade(pick(ramp, t, x, y, 0.35), t));
  }
};

// ---------------------------------------------------------------- tree kinds (late autumn)
const TREE = {
  larch: { crown: ["#4a2e16", "#7a4c18", "#ad7420", "#d49a30", "#ecc458"].map(hex) },
  larch2: { crown: ["#4c3418", "#7c561c", "#a8822a", "#ccaa3e", "#e6cc66"].map(hex) },
  beech: { crown: ["#3e1c14", "#622a16", "#8c3e1c", "#b45a26", "#d27e38"].map(hex) },
  oak: { crown: ["#2a2c16", "#40421e", "#5c5a28", "#7c7234", "#9a8c44"].map(hex) },
  pine: { crown: ["#141f1a", "#1d2e24", "#2a412e", "#3c583a", "#56704a"].map(hex) },
  thorn: { crown: ["#22161a", "#36242a", "#4e3434", "#684840", "#7e5c4c"].map(hex) },
};
const TRUNK = ["#2a1a14", "#4a2e1e", "#6e4428", "#94603a", "#b07a48"].map(hex);
const PINEBARK = ["#3a1e14", "#6a3420", "#9a5430", "#c07446", "#d89060"].map(hex);
const treeSprite = (kind, s, seed) => {
  RNG = (seed * 2654435761) >>> 0 || 7;
  if (kind === "larch" || kind === "larch2") {        // a narrow gold cone in tiers
    const hgt = Math.round(10 + 4 * s), w = 9, sp = new Sp(w + 2, hgt + 4, 5, hgt + 2), R = TREE[kind].crown;
    for (let y = 0; y < hgt - 2; y++) {
      const t0 = y / (hgt - 2), hw = 0.6 + t0 * 3.1 + ((y % 3) === 2 ? 0.5 : 0);
      for (let x = Math.floor(5 - hw - 0.5); x <= 5 + hw; x++) {
        const dx = (x + 0.5 - 5.5) / (hw + 0.5); if (Math.abs(dx) > 1) continue;
        const b = lightOf(dx * 0.85, -0.25, 0.5), tier = (y % 3) === 0 ? -0.12 : 0;
        const t = 0.35 + 0.6 * b + tier + (hash(x + seed, y * 3 + seed) - 0.5) * 0.35;
        sp.set(x + 0, y + 1, grade(pick(R, t, x, y, 0.3), t));
      }
    }
    for (let y = hgt - 1; y < hgt + 2; y++) sp.set(5, y, grade(TRUNK[1], 0.3));
    sp.outline(0.6); return sp;
  }
  if (kind === "pine") {                                // Scots pine: orange trunk, flat dark umbrella clumps
    const hgt = Math.round(11 + 4 * s), sp = new Sp(15, hgt + 4, 7, hgt + 2), R = TREE.pine.crown;
    for (let y = 4; y < hgt + 2; y++) { sp.set(7, y, grade(pick(PINEBARK, 0.55 + lightOf(-0.8, 0, 0.5) * 0.3, 7, y), 0.5)); if (y > hgt - 2) sp.set(8, y, grade(PINEBARK[1], 0.3)); }
    const n = 2 + (rnd() * 2 | 0);
    for (let i = 0; i < n; i++) {
      const cx = 7.5 + (rnd() - 0.5) * 6, cy = 2.5 + i * 2.6 + rnd(), rx = 3.2 + rnd() * 1.6 - i * 0.4;
      blob(sp, cx, cy + 0.5, rx, 1.9, R, { seed: seed + i * 31, rag: 0.7, tex: 0.25 });
    }
    sp.outline(0.55); return sp;
  }
  if (kind === "thorn") {                               // a hawthorn bush in a hedge: twiggy, dark, a few haws
    const sp = new Sp(8, 7, 4, 6), R = TREE.thorn.crown;
    blob(sp, 4, 3.4, 2.6 + s, 2.3, R, { seed, rag: 1.2, tex: 0.4 });
    for (let k = 0; k < 2; k++) { const x = 2 + (rnd() * 4 | 0), y = 2 + (rnd() * 3 | 0); if (sp.on(x, y)) sp.set(x, y, grade(hex("#a83a2c"), 0.6)); }
    sp.outline(0.5); return sp;
  }
  // beech / oak: a round, lumpy crown of several clumps on a short trunk
  const R = TREE[kind].crown, rr = 3.6 + 1.6 * s, hgt = Math.round(rr * 2 + 5), w = Math.round(rr * 2 + 6);
  const sp = new Sp(w, hgt + 3, w >> 1, hgt + 1);
  for (let y = hgt - 4; y < hgt + 2; y++) sp.set(w >> 1, y, grade(pick(TRUNK, 0.5, w >> 1, y), 0.4));
  const cx = w / 2, cy = rr + 1.5;
  blob(sp, cx, cy, rr, rr * 0.88, R, { seed, rag: 0.5, tex: 0.22, lift: -0.06 });
  for (let i = 0; i < 4; i++) {
    const a = rnd() * 6.28, d = rr * 0.5;
    blob(sp, cx + Math.cos(a) * d - 0.6, cy + Math.sin(a) * d * 0.7 - 0.8, rr * 0.55, rr * 0.5, R, { seed: seed + i * 7, rag: 0.6, tex: 0.25, lift: 0.04 });
  }
  if (kind === "beech") for (let k = 0; k < 3; k++) { const x = (rnd() * w) | 0, y = (rnd() * hgt * 0.6) | 0; if (sp.on(x, y)) sp.set(x, y, grade(R[4], 0.9)); }
  sp.outline(0.58); return sp;
};

// ---------------------------------------------------------------- buildings
const ROOF_TILE = ["#3a1c18", "#5c2a20", "#80402c", "#a0583a", "#bc7450"].map(hex);
const ROOF_SLATE = ["#22242e", "#33374a", "#474e64", "#5f687e", "#7a8498"].map(hex);
const ROOF_THATCH = ["#3e2e1c", "#5e4626", "#806232", "#a07e42", "#b89652"].map(hex);
const WALL_LIME = ["#5a524a", "#80766a", "#a29682", "#c0b4a0", "#d8ceb8"].map(hex);
const WALL_STONE = ["#3c3a40", "#58565a", "#767270", "#958f88", "#b2aba0"].map(hex);
const WALL_TIMBER = ["#3a2a20", "#5a4232", "#7a5e48", "#a08468", "#c0a888"].map(hex);
const WIN_DARK = hex("#2a2028"), WIN_LIT = hex("#ffcc66"), WIN_HOT = hex("#fff0b0");
let WINDOWS = [], CHIMNEYS = [], BANNERS = [], LAMPS = [];
// a gabled house (fix pass): w (x), d (depth, top view), wh (wall height). Ridge along x, or o.gable: ridge along y,
// the gable end to the camera (lit west slope, dark east slope, a 1-px ridge). Flat stepped tones, 2x2 windows,
// a 1-px eave shadow, a 1x2 chimney, o.lean: a lean-to on the east end
const house = (w, d, wh, roof, wall, o = {}) => {
  const rise = o.rise ?? Math.max(2, Math.round(d * 0.4)), lean = o.lean || 0, W2 = w + lean;
  const sp = new Sp(W2 + 2, d + wh + rise + 4, 1, d + wh + rise + 2), top = 2;
  const nL = lightOf(0, -0.7, 0.72), sL = lightOf(0, 0.6, 0.8), fL = lightOf(0, 1, 0.15), eL = lightOf(1, 0, 0.1);
  const wsL = lightOf(-0.7, 0, 0.72), esL = lightOf(0.7, 0, 0.72);
  const roofH = d + rise, half = Math.ceil(roofH / 2), mid = (w - 1) / 2;
  const R = (t) => roof[Math.round(clamp(t * 4, 0, 4))];
  const Wl = (t) => wall[Math.round(clamp(t * 4, 0, 4))];
  for (let y = 0; y < roofH; y++) for (let x = 0; x < w; x++) {
    let t;
    if (o.gable) {
      const gy = y - d;                                   // the gable triangle below the eaves' line at the front
      if (gy >= 0 && Math.abs(x - mid) < (gy + 1) * (mid + 0.5) / (rise + 0.5)) { sp.set(x + 1, y + top, grade(Wl(0.35 + 0.4 * fL), 0.5)); continue; }
      t = Math.abs(x - mid) < 0.6 ? 0.42 + 0.5 * Math.max(wsL, esL) + 0.15 : x < mid ? 0.3 + 0.55 * wsL : 0.1 + 0.45 * esL;
    } else {
      t = y < half ? 0.42 + 0.5 * nL : 0.16 + 0.42 * sL;
      if (y === half - 1) t += 0.18;               // the ridge catches the light
      if (x === w - 1) t = 0.2 + 0.45 * eL;
    }
    if ((x * 3 + y * 5 + w) % 11 === 0) t -= 0.08;  // a few slipped tiles, not speckle
    sp.set(x + 1, y + top, grade(R(t), t));
  }
  if (!o.gable) for (let x = 0; x < w; x++) sp.set(x + 1, top + roofH - 1, grade(roof[0], 0.2));   // eave shadow
  const wy0 = top + roofH;
  for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) {
    let t = 0.45 + 0.35 * fL; if (x === w - 1) t = 0.22 + 0.45 * eL;
    if (y === 0) t -= 0.22;                                                  // under the eaves
    sp.set(x + 1, wy0 + y, grade(Wl(t), t));
  }
  if (lean) {   // a lean-to: one low slope, a lower wall
    const lt = top + Math.round(roofH * 0.45);
    for (let y = lt; y < wy0 + 1; y++) for (let x = w; x < W2; x++) { const t = 0.12 + 0.4 * sL; sp.set(x + 1, y, grade(R(t), t)); }
    for (let y = wy0 + 1; y < wy0 + wh; y++) for (let x = w; x < W2; x++) { const t = 0.3 + 0.3 * fL; sp.set(x + 1, y, grade(Wl(t), t)); }
  }
  sp.fd = d;                                   // its depth on the ground (round 3: the road check)
  // 2x2 windows and a door on the south face
  sp.win = [];
  if (wh >= 4) for (let x = 2; x + 1 < w - 2; x += 4) {
    const wy = wy0 + Math.max(1, wh - 3);
    if (o.door !== false && Math.abs(x - (w >> 1)) < 2) continue;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) sp.set(x + 1 + dx, wy + dy, WIN_DARK);
    sp.win.push([x + 1, wy]);
  }
  if (o.door !== false && wh >= 3) { const dx = (w >> 1) + 1; for (let y = wy0 + wh - 2; y < wy0 + wh; y++) sp.set(dx, y, grade(hex("#2e2018"), 0.2)); sp.door = [dx, wy0 + wh]; }
  if (o.chimney) { const cx = 1 + Math.max(1, Math.round(w * 0.72)); for (let y = top - 2; y < top + 1; y++) sp.set(cx, y, grade(WALL_STONE[y === top - 2 ? 3 : 2], 0.5)); sp.chim = [cx, top - 2]; }
  sp.outline(o.ol ?? 0.6); return sp;
};
// a round tower: radius r, wall height wh, cone or flat crenellated top
const tower = (r, wh, roof, o = {}) => {
  const cone = o.cone ?? Math.round(r * 1.7), w = r * 2 + 1;
  const sp = new Sp(w + 2, wh + r + cone + 6, r + 1, wh + r + cone + 4), base = wh + r + cone + 3; sp.tower = 1; sp.fd = r + 1;
  for (let y = 0; y < wh; y++) for (let x = -r; x <= r; x++) {
    const nx = x / (r + 0.5), b = lightOf(nx, Math.sqrt(1 - nx * nx), 0.05);
    const t = 0.3 + 0.55 * b + ((y % 4 === 0 && (x + y) % 3) ? -0.06 : 0) + (hash(x + 9, y) - 0.5) * 0.1;
    sp.set(x + r + 1, base - r * 0.4 - y, grade(pick(WALL_STONE, t, x, y, 0.3), t));
  }
  const topY = base - r * 0.4 - wh;
  if (o.flat) {
    for (let y = -Math.ceil(r * 0.55); y <= Math.ceil(r * 0.55); y++) for (let x = -r; x <= r; x++) {
      if ((x / (r + 0.4)) ** 2 + (y / (r * 0.55 + 0.4)) ** 2 > 1) continue;
      const t = 0.55 + 0.25 * lightOf(0, 0, 1);
      sp.set(x + r + 1, topY + y, grade(pick(WALL_STONE, t, x, y, 0.3), t));
    }
    for (let x = -r; x <= r; x += 2) sp.set(x + r + 1, topY - Math.ceil(r * 0.55) - 1 + (Math.abs(x) > r - 2 ? 2 : 0), grade(WALL_STONE[3], 0.7));
  } else {
    for (let y = 0; y < cone + 2; y++) {
      const hw = (y / (cone + 1)) * (r + 0.8);
      for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) {
        if (Math.abs(x) > hw + 0.3) continue;
        const nx = x / (hw + 0.6), b = lightOf(nx, 0.4, 0.6), t = 0.3 + 0.6 * b + (hash(x, y + 40) - 0.5) * 0.12;
        sp.set(x + r + 1, topY - cone + y, grade(pick(roof, t, x, y, 0.3), t));
      }
    }
  }
  if (o.win) { const wy = topY + Math.round(wh * 0.35); sp.set(r + 1, wy, WIN_DARK); sp.win = [[r + 1, wy]]; }
  sp.top = [r + 1, o.flat ? topY - Math.ceil(r * 0.55) - 1 : topY - cone];
  sp.outline(0.6); return sp;
};
// one stretch of town wall (curtain): a walk on top with merlons, its visible face below
const wallPiece = (len, wh, nx, ny) => {
  const sp = new Sp(len + 2, wh + 6, 1, wh + 4);
  const vis = ny >= 0 ? [nx, ny] : [-nx, -ny];          // the face we see is whichever faces the camera
  const fb = lightOf(vis[0], Math.max(0.3, vis[1]), 0.05), tb = lightOf(0, 0, 1);
  for (let x = 0; x < len; x++) {
    for (let y = 0; y < wh; y++) { const t = 0.3 + 0.55 * fb + ((y % 3 === 1 && (x + (y >> 1)) % 4 === 0) ? -0.12 : 0) + (hash(x, y + 5) - 0.5) * 0.1; sp.set(x + 1, wh + 3 - y, grade(pick(WALL_STONE, t, x, y, 0.3), t)); }
    const t = 0.45 + 0.35 * tb; sp.set(x + 1, 3, grade(pick(WALL_STONE, t, x, 0), t)); sp.set(x + 1, 2, grade(pick(WALL_STONE, t - 0.1, x, 1), t));
    if (x % 3 !== 2) sp.set(x + 1, 1, grade(WALL_STONE[3], 0.7));
  }
  sp.outline(0.6); return sp;
};
// the keep: a great square tower block with corner turrets
const keep = () => {
  const w = 34, d = 18, wh = 30, sp = new Sp(w + 14, d + wh + 34, 7, d + wh + 30), top = 22;
  const fL = lightOf(0, 1, 0.1), eL = lightOf(1, 0, 0.1), tL = lightOf(0, 0, 1);
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
    const inner = x > 1 && x < w - 2 && y > 1 && y < d - 2;
    if (inner) {   // a lead-and-slate hipped roof inside the parapet walk
      const hx = (x - w / 2) / (w / 2 - 2), hy = (y - d / 2) / (d / 2 - 2), nx = Math.abs(hx) > Math.abs(hy) * 1.6 ? Math.sign(hx) : 0, ny = nx ? 0 : Math.sign(hy) || -1;
      const t = 0.3 + 0.5 * lightOf(nx * 0.7, ny * 0.7, 0.7) + (hash(x, y) - 0.5) * 0.1; sp.set(x + 7, top + y, grade(pick(ROOF_SLATE, t, x, y, 0.3), t));
    } else { const t = 0.55 + 0.3 * tL + (hash(x, y + 3) - 0.5) * 0.1; sp.set(x + 7, top + y, grade(pick(WALL_STONE, t, x, y, 0.3), t)); }
  }
  for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) { const t = 0.3 + 0.55 * fL + ((y % 4 === 3 && (x + (y >> 2)) % 5 === 0) ? -0.14 : 0) + (hash(x + 4, y) - 0.5) * 0.1; sp.set(x + 7, top + d + y, grade(pick(WALL_STONE, t, x, y, 0.3), t)); }
  for (let x = 0; x < w; x += 2) sp.set(x + 7, top - 1, grade(WALL_STONE[3], 0.7));
  sp.win = [];
  for (let x = 4; x < w - 3; x += 5) for (const yy of [7, 16]) { sp.set(x + 7, top + d + yy, WIN_DARK); sp.set(x + 7, top + d + yy + 1, WIN_DARK); sp.win.push([x + 7, top + d + yy]); }
  sp.outline(0.6);
  return sp;
};
const BANNER_BLUE = hex("#2c4a9a"), BANNER_GOLD = hex("#e8b830");

// ---- the small things that make a place real (round 2). Each returns a sprite anchored at its foot.
// a well-head: a round stone kerb with dark water, two posts and a little tiled roof
const well = () => {
  const sp = new Sp(9, 11, 4, 9); sp.well = 1; sp.fd = 3;
  for (let y = 0; y < 3; y++) for (let x = 1; x < 8; x++) { if (Math.abs(x - 4) > 0.6 + y * 1.3) continue; const t = x < 4 ? 0.3 + 0.5 * lightOf(-0.7, 0, 0.7) : x === 4 ? 0.85 : 0.1 + 0.45 * lightOf(0.7, 0, 0.7); sp.set(x, y + 1, grade(ROOF_TILE[Math.round(clamp(t * 4, 0, 4))], t)); }
  for (let y = 4; y < 7; y++) { sp.set(2, y, grade(WALL_TIMBER[2], 0.4)); sp.set(6, y, grade(WALL_TIMBER[1], 0.3)); }
  for (let y = 6; y < 10; y++) for (let x = 1; x < 8; x++) {
    const dx = (x - 4) / 3.4, dy = (y - 7.6) / 1.9; if (dx * dx + dy * dy > 1) continue;
    const inner = y < 8 && Math.abs(x - 4) < 2;
    sp.set(x, y, inner ? WATER[6] : grade(WALL_STONE[y < 8 ? 3 : 2], y < 8 ? 0.7 : 0.45));
  }
  sp.outline(0.55); return sp;
};
// a stone trough by a well or a farm gate: a long box with a strip of water
const trough = () => { const sp = new Sp(9, 5, 1, 4); sp.fd = 2; for (let x = 0; x < 7; x++) { sp.set(x + 1, 1, grade(WALL_STONE[3], 0.7)); sp.set(x + 1, 2, x > 0 && x < 6 ? WATER[3] : grade(WALL_STONE[3], 0.7)); sp.set(x + 1, 3, grade(WALL_STONE[2], 0.45)); } sp.outline(0.55); return sp; };
// a market cross: a stepped base, a shaft, a little head
const mcross = () => {
  const sp = new Sp(9, 13, 4, 11);
  for (let x = 1; x < 8; x++) { sp.set(x, 10, grade(WALL_STONE[2], 0.45)); sp.set(x, 9, grade(WALL_STONE[3], 0.7)); }
  for (let x = 2; x < 7; x++) sp.set(x, 8, grade(WALL_STONE[4], 0.8));
  for (let y = 2; y < 8; y++) { sp.set(4, y, grade(WALL_STONE[3], 0.7)); sp.set(5, y, grade(WALL_STONE[1], 0.35)); }
  sp.set(3, 3, grade(WALL_STONE[3], 0.7)); sp.set(6, 3, grade(WALL_STONE[1], 0.35));
  sp.outline(0.55); return sp;
};
// a stone: ford stepping stones, fallen blocks round a ruin (w x h px)
const stone = (w = 2, h = 2, seed = 0) => { const sp = new Sp(w + 2, h + 2, 1, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = y === 0 ? 0.75 : x === w - 1 ? 0.3 : 0.5; sp.set(x + 1, y + 1, grade(WALL_STONE[Math.round(t * 4)], t)); } if (hash(seed, 3) < 0.5) sp.set(1, 1, grade(RAMP_IVY[2], 0.5)); sp.outline(0.55); return sp; };
const RAMP_IVY = ["#16241a", "#22382a", "#2e4c32", "#44663e", "#5e7e4a"].map(hex);
// ---- ruins (round 2): read as a RUIN at half size. Grass and ivy on the wall tops, tops stepped down to the breaches.
// a ruined stretch of curtain: hs[] is the wall's height per column (art px); the walk is gone to turf, ivy hangs down
const RUIN_RIM = mix(hex("#d8ceb8"), hex("#f0dcb8"), 0.4), RUIN_RIM2 = hex("#b8ac98");
const ruinWall = (hs, nx, ny, seed) => {
  const len = hs.length, top = Math.max(...hs), sp = new Sp(len + 2, top + 6, 1, top + 4);
  const dark = ny < 0 || nx > 0.55;       // the inner face (far side of the ring) and the east faces are the only dark ones
  const fb = dark ? -0.1 : 0.5 + 0.5 * lightOf(nx, Math.max(0.3, ny), 0.05);
  for (let x = 0; x < len; x++) {
    const hx = hs[x]; if (hx <= 0) continue;
    const ivy = hash(x >> 1, seed) < 0.12 ? 1 + ((hash(x, seed + 1) * hx * 0.7) | 0) : 0;
    for (let y = 0; y < hx; y++) {
      const yy = top + 3 - y;
      const course = (y % 3 === 1 && (x + (y >> 1)) % 4 === 0) ? -0.12 : 0;
      if (hx - y <= ivy) { const t = 0.25 + 0.4 * fb; sp.set(x + 1, yy, grade(RAMP_IVY[Math.round(clamp(t * 4, 0, 4))], t)); }
      else { const t = 0.3 + 0.55 * fb + course; sp.set(x + 1, yy, grade(WALL_STONE[Math.round(clamp(t * 4, 0, 4))], t)); }
    }
    // the broken top: a row of turf, the walk's far edge where the wall still stands full
    const tt = top + 3 - hx; sp.set(x + 1, tt, RUIN_RIM); sp.set(x + 1, tt + 1, RUIN_RIM2);     // every top a 2-px warm light-grey lit rim
  }
  sp.outline(0.6); return sp;
};
// a roofless round tower: its top broken in steps, the far inner wall seen over the near rim, the windows open
// right through (the ground behind shows in them), ivy up one side
const ruinTower = (r, wh, seed) => {
  const w = r * 2 + 1, sp = new Sp(w + 2, wh + r + 6, r + 1, wh + r + 4), base = wh + r + 3, holes = [];
  const brk = (x) => { const k = (x + r) / w; return k < 0.3 ? 0 : k < 0.48 ? 3 : k < 0.66 ? 6 : k < 0.84 ? 9 : 12; };   // stepped down toward the east
  for (let x = -r; x <= r; x++) {
    const nx = x / (r + 0.5), b = lightOf(nx, Math.sqrt(1 - nx * nx), 0.05), hx = wh - brk(x), ivy = x < -r + 2 ? Math.round(hx * 0.5) : 0;
    for (let y = 0; y < hx; y++) {
      const t = (nx > 0.45 ? 0.2 : 0.45) + 0.5 * b + ((y % 4 === 0 && (x + y) % 3) ? -0.08 : 0);
      sp.set(x + r + 1, base - y, y < ivy ? grade(RAMP_IVY[Math.round(clamp(t * 3, 0, 4))], t) : grade(WALL_STONE[Math.round(clamp(t * 4, 0, 4))], t));
    }
    // the far wall's inner face over the broken rim: shaded stone, a little turf on its top
    const rim = Math.max(1, Math.round(r * 0.35));      // only a sliver of the far wall's inner face shows over each broken column
    for (let y = hx; y < hx + rim; y++) { if (Math.abs(x) > r - 1) continue; sp.set(x + r + 1, base - y, grade(WALL_STONE[1], 0.25)); }
    sp.set(x + r + 1, base - hx - rim, RUIN_RIM); sp.set(x + r + 1, base - hx - rim + 1, RUIN_RIM2);
  }
  for (const [hx, hy] of [[-Math.round(r * 0.4), Math.round(wh * 0.5)]]) if (hy < wh - brk(hx) - 3) holes.push([hx + r + 1, base - hy]);
  sp.outline(0.6);
  for (const [x, y] of holes) for (const [dx, dy] of [[0, 0], [0, -1], [0, -2], [1, 0], [1, -1], [1, -2]]) { const i = (y + dy) * sp.w + x + dx; if (i >= 0 && i < sp.a.length && sp.a[i]) sp.set(x + dx, y + dy, dy === 0 ? [118, 150, 186] : [150, 182, 214]); }   // roofless: the light falls in, so the windows read pale, as sky through stone
  return sp;
};

// ---------------------------------------------------------------- build the still land (cached per sun)
const cache = new Map();
function build(sunId) {
  SUN = SUNS[sunId] || SUNS.noon;
  WINDOWS = []; CHIMNEYS = []; BANNERS = []; LAMPS = [];
  const Hf = new Float32Array(W * WR), mat = new Uint8Array(W * WR), wat = new Uint8Array(W * WR), dep = new Float32Array(W * WR), along = new Float32Array(W * WR);
  const tone = new Float32Array(W * WR), isc = new Uint8Array(W * WR), fom = new Uint8Array(W * WR), fenK = new Float32Array(W * WR);
  const I = (x, wy) => (wy - WY0) * W + x;
  const wdA = new Float32Array(W * WR), cro = new Uint8Array(W * WR);
  const borderAt = (v) => xAtY(BORDER, clamp(v, -39, 209)) ?? 180;

  // --- heights, water, materials
  for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
    const u = x / S, v = wy / S, i = I(x, wy);
    let wk = 0, d = 0, s = 0;
    const jit = (fbm(u / 6, v / 6, 2) - 0.5) * 1.6;
    // the Wend: a slow fen river, a little wider through its bend
    const [dr, sr] = nearest(WEND, u, v), hwR = 1.9 + 0.5 * Math.exp(-(((u - 192) / 10) ** 2 + ((v - 151) / 8) ** 2));
    const rv = dr - hwR - jit * 0.25;
    if (rv < 0) { wk = 1; d = -rv; s = sr; }
    let sd = 99;
    for (const [P, h0, h1, s0] of STREAMS) {
      const [dq, sq] = nearest(P, u, v); if (dq > 6) continue;
      const hw = lerp(h0, h1, clamp(sq / P.L[P.L.length - 1])) + (P === BROOK && sq > 48 ? 0.08 : 0) + (P === BROOK ? POOLS.reduce((a, [pv, pl, pw]) => a + pw * Math.exp(-(((v - pv) / pl) ** 2)), 0) * (0.75 + 0.5 * fbm(u / 1.5, v / 1.5 + 9, 2)) : 0);   // the brook gains width below the Y
      sd = Math.min(sd, dq - hw);
      if (!wk && dq < hw) { wk = 4; d = hw - dq; s = s0 + sq; }
    }
    let foam = 0;
    if (wk === 4 && s >= 3000 && s < 4000) foam = 1;                                                 // the chute between the tanks
    if (wk === 4 && s < 2000 && Math.abs(v - WEIR.v - (u - WEIR.u) * 0.28) < 0.55) foam = 1;         // the mill weir's lip
    // the Muster Tanks: stone-lined, square-cut, a little rounded at the corners
    let td = 99;
    for (const [a, b, c, e] of TANKS) {
      const cr = 1.1, qx = Math.abs(u - (a + c) / 2) - (c - a) / 2 + cr, qy = Math.abs(v - (b + e) / 2) - (e - b) / 2 + cr;   // a rounded box
      td = Math.min(td, Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - cr);
    }
    if (td < 0) { wk = 3; d = Math.min(3.6, 0.4 - td * 1.3); }
    // the Dust Mere: lobed, a bay on its south shore where its burn leaves
    const ang = Math.atan2(v - DMERE.v, u - DMERE.u);
    const dm = Math.hypot((u - DMERE.u) / DMERE.rx, (v - DMERE.v) / DMERE.ry) - 0.13 * Math.sin(ang * 3 + 1.1) - 0.07 * Math.sin(ang * 5 + 0.4) + (fbm(u / 3, v / 3, 2) - 0.5) * 0.26;
    if (dm < 1) { wk = 3; d = (1 - dm) * 4; }
    // islands and bars (round 3, note 9): a blunt ragged head upstream, a tapering tail, a ring of pale shallows
    let isle = 0, icore = 0;
    if (wk === 1 || wk === 4) {
      let best = 99, bk = 0, bc = 0;
      for (const [cu, cv, fx, fy, a, b, kind, seed] of ISLES) {
        const du = u - cu, dv = v - cv, al = du * fx + dv * fy, cr = -du * fy + dv * fx;
        if (Math.abs(al) > a * 2.2 + 2 || Math.abs(cr) > b + 2) continue;
        const tt = al < 0 ? al / a : al / (a * 1.7), rag = 1 + (fbm(tt * 2.6 + seed * 5, cr * 1.4 + seed, 2) - 0.5) * (tt < 0 ? 0.55 : 0.3);
        const w = b * Math.pow(Math.max(0, 1 - tt * tt), tt < 0 ? 0.32 : 0.75) * rag;
        const dd = Math.abs(tt) < 1 ? Math.abs(cr) - w : Math.hypot(Math.abs(cr), (Math.abs(tt) - 1) * (al < 0 ? a : a * 1.7));
        if (dd < best) { best = dd; bk = kind; bc = w > 0 ? clamp(1 - Math.abs(cr) / w) * clamp((1 - Math.abs(tt)) * 3) : 0; }
      }
      if (best < 0) { isle = bk; icore = bc; wk = 0; }
      else if (best < 1.8) d = Math.min(d, best * 0.75 + 0.04);
    }
    // land height: a gently rolling plain, a long low swell that the abbey and the street stand on, the fen low and level
    let h = 7 + 6 * fbm(u / 26, v / 26, 3);
    h += 5 * Math.exp(-(((u - 128) / 30) ** 2 + ((v - 42) / 32) ** 2));
    // 0 Crownlands .. 1 fen over ~46 units; long east-west noise makes turf tongues run east and rush tongues run west
    const fen = sstep(-24, 22, u - borderAt(v) + (fbm(u / 16 + 40, v / 5.5, 3) - 0.5) * 34 + (fbm(u / 6, v / 6 + 3, 2) - 0.5) * 10);
    h = lerp(h, 4.6 + 1.4 * fbm(u / 5, v / 5, 2), fen * 0.85);
    { const kr = Math.hypot((u - RUIN.u) / 11, (v - RUIN.v) / 8.5) + (fbm(u / 2, v / 2, 2) - 0.5) * 0.15; if (kr < 1.25) h += 9 * sstep(1.25, 0.55, kr); }
    // banks: the land comes down to the water in a low face; the tanks keep a stone kerb
    const wd = Math.min(rv * 1.2, sd * 3.2, (dm - 1) * 5, td * 2.2);       // the brooks run in shallow grassy beds, not trenches
    wdA[i] = wk ? -1 : wd;
    if (!wk) h = Math.min(h, 3.5 + Math.max(0, wd) * 1.6);
    if (!wk && td >= 0 && td < 1.0) h = Math.max(h, 3.4);
    if (wk) h = 0;
    if (isle) h = isle === 1 ? 1.1 + 3.2 * sstep(0.05, 0.75, icore) : 0.5 + 1.3 * sstep(0, 0.8, icore);
    isc[i] = isle ? Math.max(1, Math.round(icore * 250)) : 0;
    Hf[i] = h; wat[i] = wk; dep[i] = d; along[i] = s; fom[i] = foam; fenK[i] = fen;
    // materials
    let m = MAT.GRASS;
    const n1 = fbm(u / 9, v / 9, 3), n3 = fbm(u / 1.6 + 7, v / 1.6, 2);
    if (n1 > 0.64 && fbm(u / 4 + 21, v / 4, 2) > 0.62) m = MAT.BRACK;          // a few broad drifts of dead bracken, not speckle
    tone[i] = n3;
    // both grounds are painted and mixed in four flat dithered steps (2-px cells), as the delta border does
    const fenF = clamp(fen + (fbm(u / 5 + 60, v / 5 + 80, 2) - 0.5) * 0.3), fq = Math.round(fenF * 4) / 4;
    if (fq > [0, 0.5, 0.75, 0.25][((x >> 1) & 1) * 2 + ((wy >> 1) & 1)]) {   // the fen's ground: rough pasture, rush patches growing
      const nb = fbm(u / 7 + 5, v / 7 + 90, 3), nf = fbm(u / 10, v / 10 + 50, 3);   // in number and darkness eastward, then peat flats
      m = nb < fen * 0.85 - 0.08 ? MAT.BANK : MAT.PAST; tone[i] = 0.5 + (fbm(u / 6, v / 6 + 4, 2) - 0.5) * 0.3 - fen * 0.12;
      if (fen > 0.55 && nf > 0.72 - fen * 0.14) m = MAT.MOOR;
      if (fbm(u / 6 + 30, v / 6, 2) > 0.72 && fen > 0.4 && fen < 0.9) m = MAT.BRACK;
    }
    if (!wk && td >= 0 && td < 1.0) m = MAT.QUAY;
    if (isle) m = isle === 1 && icore > 0.3 ? MAT.GRASS : MAT.SHING;
    for (const [su, sv] of SPRINGS) { const r = Math.hypot((u - su) / 2.2, (v - sv) / 1.6) + (fbm(u, v + 70, 2) - 0.5) * 0.5; if (!wk && r < 1) { m = MAT.GRASS; tone[i] = r < 0.5 ? 0.66 : 0.56; } }   // a wet flush of lush grass
    mat[i] = m;
  }
  const HAt = (x, wy) => { x = clamp(Math.round(x), 0, W - 1); wy = clamp(Math.round(wy), WY0, WY1 - 1); return Hf[I(x, wy)]; };
  // fields
  const fid = new Uint8Array(W * WR);
  // roads and lanes (paved road edged with a darker kerb; earth lanes)
  const paintRoad = (P, half, mm) => {
    for (let wy = Math.max(WY0, Math.floor(P.bb[1] * S)); wy < Math.min(WY1, P.bb[3] * S); wy++) for (let x = Math.max(0, Math.floor(P.bb[0] * S)); x < Math.min(W, P.bb[2] * S); x++) {
      const u = x / S, v = wy / S; const [d] = nearest(P, u, v); if (d > half + 0.25) continue;
      const i = I(x, wy); if (wat[i]) continue;
      if (mat[i] === mm && tone[i] > -1 && d > half) continue;              // never edge over a road already laid
      // the edge: a 1-px lit line on the north-west side, a 1-px shaded line on the south-east
      let tn = (hash((x >> 1) + ((wy >> 2) & 1), wy >> 1) - 0.5) * 0.16;
      if (d > half) tn = nearest(P, u - 0.3, v - 0.3)[0] < d ? -1 : -2;
      mat[i] = mm; tone[i] = tn;
    }
  };
  // each stop: a trampled clearing round the road, one tone of worn ground with a broken edge (never a disc or ring)
  for (const [su, sv] of Object.values(STOPS)) for (let wy = Math.round((sv - 7) * S); wy < (sv + 7) * S; wy++) for (let x = Math.max(0, Math.round((su - 7) * S)); x < Math.min(W, (su + 7) * S); x++) {
    const u = x / S, v = wy / S, i = I(x, wy); if (wy < WY0 || wy >= WY1 || wat[i]) continue;
    const r = Math.hypot((u - su) / 5.6, (v - sv) / 4.4) + (fbm(u / 1.6, v / 1.6 + 40, 2) - 0.5) * 0.7;
    if (r < 1 && mat[i] !== MAT.PAVE && mat[i] !== MAT.QUAY) { mat[i] = MAT.TRAMP; tone[i] = r < 0.6 ? 0.55 : 0.4; }
  }
  for (const P of ROAD) paintRoad(P, 1.5, MAT.ROAD);
  for (const P of LANES) paintRoad(P, 0.75, P === LANES[1] ? MAT.ROAD : MAT.LANE);
  // the street's frontage and the green, and the cloister garth: worn ground before the houses, a lawn with a cross path
  for (let wy = Math.round(34 * S); wy < 90 * S; wy++) for (let x = Math.round(100 * S); x < 150 * S; x++) {
    const u = x / S, v = wy / S, i = I(x, wy), a = stAlong(u, v), c = stCross(u, v);
    if (wat[i] || mat[i] === MAT.ROAD || mat[i] === MAT.LANE || a < -13 || a > 39) continue;
    const ac = Math.abs(c);
    if (c > 0 && a > GREEN[0] && a < GREEN[1] && c < 8.5 + 1.2 * Math.sin(a * 1.1)) { mat[i] = MAT.GRASS; tone[i] = 0.74; }   // the green
    else if (ac < 4.4 && ac > 1.6) { mat[i] = MAT.TRAMP; tone[i] = 0.5; }
  }
  for (let wy = Math.round(GARTH[1] * S); wy < GARTH[3] * S; wy++) for (let x = Math.round(GARTH[0] * S); x < GARTH[2] * S; x++) {
    const i = I(x, wy), cx = (GARTH[0] + GARTH[2]) / 2 * S, cy = (GARTH[1] + GARTH[3]) / 2 * S;
    if (Math.abs(x - cx) < 1 || Math.abs(wy - cy) < 1 || x < GARTH[0] * S + 2 || x > GARTH[2] * S - 3 || wy < GARTH[1] * S + 2 || wy > GARTH[3] * S - 3) { mat[i] = MAT.PAVE; tone[i] = 0.5; }
    else { mat[i] = MAT.GREEN; tone[i] = 0.62; }
  }
  // the crofts (note 11): behind every house a long plot running back from the street to a hedge, garden, orchard or
  // paddock; their back ends ragged; the fields start where the crofts end. Cut off by the abbey's close wall.
  const croftAt = (u, v) => {
    const a = stAlong(u, v), c = stCross(u, v), side = c > 0 ? 1 : 0, ed = side ? CROFT_E : CROFT_W, ac = Math.abs(c);
    if (ac < 4.4 || a < ed[0] || a >= ed[ed.length - 1]) return null;
    let k = 0; while (k < ed.length - 2 && a >= ed[k + 1]) k++;
    if (!side && ed[k] === LANE_GAP[0]) return null;
    if (side && ed[k] === GREEN[0]) return null;
    const len = croftLen(side, k) + (fbm(a / 3, side * 9, 2) - 0.5) * 1.6;
    if (ac > len || inPoly(PRECINCT, u, v) || Math.hypot(u - STOPS.ir1[0], v - STOPS.ir1[1]) < 7) return null;
    return { side, k, a, ac, len, kind: croftKind(side, k) };
  };
  for (let wy = Math.round(32 * S); wy < 92 * S; wy++) for (let x = Math.round(95 * S); x < 155 * S; x++) {
    const u = x / S, v = wy / S, i = I(x, wy); if (wat[i] || mat[i] === MAT.ROAD || mat[i] === MAT.LANE) continue;
    const cf = croftAt(u, v); if (!cf) continue;
    fid[i] = 0; cro[i] = 1;
    if (cf.kind === 2) { mat[i] = MAT.GREEN; const row = ((cf.ac * S) % 3 + 3) % 3; tone[i] = row < 1 ? 0.34 : 0.58; }            // beds and rows
    else if (cf.kind === 4) { mat[i] = MAT.STUB; const row = ((cf.a * S) % 4 + 4) % 4; tone[i] = row < 1.2 ? 0.46 : 0.76; }   // hay, in windrows
    else { mat[i] = MAT.GREEN; tone[i] = 0.82; }                                                                // orchard grass, mown short and pale
  }
  // THE FIELDS (lead's fix pass): one countryside, not stickers. A jittered lattice of hedge lines over the whole
  // farmland, so neighbours share ONE hedge; some cells pair into bigger fields; each field is clipped by the roads,
  // lanes, brook, crofts, the close, the woods and the yards, so what lies between fields is a lane, a hedge or water.
  // Crops give way to pasture toward the village and the fen; no field is laid out in the fen itself.
  const GX = [-6, 15, 35, 56, 78, 100, 120, 142, 163, 186, 210, 246], GY = [-8, 12, 29, 46, 63, 80, 97, 113, 130, 147, 172];
  const NX = GX.length, NY = GY.length, NC = NX - 1;
  const gv = (i, j) => { const e = i === 0 || i === NX - 1 || j === 0 || j === NY - 1; const ex = i === 0 || i === NX - 1, ey = j === 0 || j === NY - 1;   // whole rows and columns kink, so no hedge line runs on across the map
    return [GX[i] + (ex ? 0 : 5.5 * Math.sin(j * 1.9 + i * 0.7) + (hash(i * 13 + 1, j * 7 + 3) - 0.5) * 9), GY[j] + (ey ? 0 : 4.2 * Math.sin(i * 2.3 + j * 0.9) + (hash(i * 5 + 9, j * 11 + 2) - 0.5) * 6)]; };
  const par = []; const root = (a) => (par[a] === a ? a : (par[a] = root(par[a])));
  for (let k = 0; k < NC * (NY - 1); k++) par[k] = k;
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NC; i++) { const k = j * NC + i, r = hash(i * 31 + 7, j * 17 + 5); if (r < 0.2 && i + 1 < NC) par[root(k + 1)] = root(k); else if (r > 0.84 && j + 2 < NY) par[root(k + NC)] = root(k); }
  const FK = [null], gid = new Map();
  const fenAtC = (u, v) => fenK[I(clamp(Math.round(u * S), 0, W - 1), clamp(Math.round(v * S), WY0, WY1 - 1))];
  const fidOfCell = (k) => {
    const r = root(k); if (gid.has(r)) return gid.get(r);
    const i = r % NC, j = (r / NC) | 0, q = [gv(i, j), gv(i + 1, j), gv(i + 1, j + 1), gv(i, j + 1)];
    const cu = (q[0][0] + q[2][0]) / 2, cv = (q[0][1] + q[2][1]) / 2, fc = fenAtC(cu, cv), h = hash(i * 7 + 2, j * 23 + 9);
    let id = 0;
    if (fc < 0.4 + (hash(i * 3, j * 5 + 1) - 0.5) * 0.24) {
      const pPast = 0.16 + 0.5 * sstep(42, 22, Math.hypot(cu - 126, cv - 62)) + 0.7 * sstep(0.08, 0.3, fc);
      const k2 = h < pPast ? "pasture" : ["stubble", "plough", "green", "stubble", "plough"][(hash(i + 40, j + 7) * 5) | 0];
      const edge = hash(i + 3, j + 77) < 0.5 ? Math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]) : Math.atan2(q[3][1] - q[0][1], q[3][0] - q[0][0]);
      FK.push({ k: k2, rows: edge + Math.PI / 2, cow: hash(i, j + 3) < 0.35 }); id = FK.length - 1;
    }
    gid.set(r, id); return id;
  };
  const paintF = (i, x, wy, id) => {
    const f = FK[id]; mat[i] = f.k === "stubble" ? MAT.STUB : f.k === "plough" ? MAT.PLOU : f.k === "green" ? MAT.GREEN : MAT.PAST;
    const row = ((x * Math.cos(f.rows) + wy * Math.sin(f.rows)) % 4 + 4) % 4;
    tone[i] = f.k === "plough" ? (row < 1.3 ? 0.25 : row < 2.6 ? 0.5 : 0.62) : f.k === "stubble" ? (row < 1 ? 0.36 : 0.55) : f.k === "green" ? 0.45 + (row < 1 ? -0.1 : 0.04) : 0.52 + (hash(x >> 2, wy >> 2) - 0.5) * 0.08;
    Hf[i] = Math.min(Hf[i], 11); fid[i] = id;
  };
  const XWOODS = [[CHASE.u, CHASE.v, CHASE.rx, CHASE.ry], [44, 21, 9, 6], [168, 4, 12, 9], [212, 52, 13, 7], [232, 18, 9, 6], [196, 98, 6, 4]];
  const XYARDS = [[24, 65.6], [150.4, 63.4], [160.6, 142.4]];
  const hardM = (j) => { const m = mat[j]; return m === MAT.ROAD || m === MAT.LANE || m === MAT.PAVE || m === MAT.QUAY || m === MAT.TRAMP; };
  const noField = (u, v, x, wy, i) => {
    if (wat[i] || wdA[i] < 2.4 || cro[i] || hardM(i)) return true;
    for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, 2], [2, -2], [-2, -2]]) { const xx = x + dx, yy = wy + dy; if (xx >= 0 && xx < W && yy >= WY0 && yy < WY1 && hardM(I(xx, yy))) return true; }
    if (fenK[i] > 0.62) return true;
    if (inPoly(PRECINCT, u, v) || [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]].some(([a, b]) => inPoly(PRECINCT, u + a, v + b))) return true;
    const a = stAlong(u, v), c = stCross(u, v);
    if (a > -13 && a < 39 && Math.abs(c) < 5) return true;
    if (c > 0 && a > GREEN[0] - 0.5 && a < GREEN[1] + 0.5 && c < 10.5) return true;
    if (Object.values(STOPS).some(([p, q]) => Math.hypot(u - p, v - q) < 7.5)) return true;
    if (TANKS.some(([p, q, r2, e]) => u > p - 2.5 && u < r2 + 2.5 && v > q - 2.5 && v < e + 2.5)) return true;
    if (Math.hypot(u - RUIN.u, (v - RUIN.v) * 1.2) < 11) return true;
    if (XWOODS.some(([wu, wv, rx, ry]) => Math.hypot((u - wu) / rx, (v - wv) / ry) < 1.08)) return true;
    if (XYARDS.some(([fu, fv]) => u > fu - 7 && u < fu + 12.5 && v > fv - 6.2 && v < fv + 5.8)) return true;
    if (u > 79.5 && u < 93.5 && v > 55 && v < 63.6) return true;                       // the mill and its shed
    if (SPRINGS.some(([p, q]) => Math.hypot(u - p, v - q) < 3.6)) return true;
    return false;
  };
  for (let j = 0; j < NY - 1; j++) for (let ii = 0; ii < NC; ii++) {
    const id = fidOfCell(j * NC + ii); if (!id) continue;
    const poly = [gv(ii, j), gv(ii + 1, j), gv(ii + 1, j + 1), gv(ii, j + 1)].map(([a, b]) => [a * S, b * S]);
    const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
    for (let wy = Math.max(WY0, Math.floor(Math.min(...ys))); wy <= Math.min(WY1 - 1, Math.ceil(Math.max(...ys))); wy++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(W - 1, Math.ceil(Math.max(...xs))); x++) {
      if (!inPoly(poly, x + 0.5, wy + 0.5)) continue;
      const i = I(x, wy); if (fid[i] || noField(x / S, wy / S, x, wy, i)) continue;
      paintF(i, x, wy, id);
    }
  }
  // bridges (round 3, note 7): walk the road's own centre line out of the water both ways, then lift every pixel
  // of the road between the two abutments into a deck; nothing is placed by hand
  const ptAt = (P, sq) => { const L = P.L, p = P.pts; let k = 0; while (k < L.length - 2 && L[k + 1] < sq) k++; const t = clamp((sq - L[k]) / ((L[k + 1] - L[k]) || 1)); return [lerp(p[k][0], p[k + 1][0], t), lerp(p[k][1], p[k + 1][1], t)]; };
  const DECKS = []; REPORT.bridges = [];
  for (const br of BRIDGES) {
    const P = br.P, [, sc] = nearest(P, br.u, br.v), w = br.half + 0.25;
    const wetAt = (sq) => { const a = ptAt(P, sq), b = ptAt(P, sq + 0.05), tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      for (let o = -w; o <= w; o += 0.25) { const x = Math.round((a[0] - ty / tl * o) * S), wy = Math.round((a[1] + tx / tl * o) * S); if (wat[I(clamp(x, 0, W - 1), wy)]) return true; } return false; };
    let sA = sc, sB = sc; while (sA > sc - 20 && wetAt(sA - 0.1)) sA -= 0.1; while (sB < sc + 20 && wetAt(sB + 0.1)) sB += 0.1;
    const m = br.culvert ? 0.6 : 1.6, eA = sA - m, eB = sB + m, pa = ptAt(P, eA), pb = ptAt(P, eB);
    const HA = HAt(pa[0] * S, pa[1] * S), HB = HAt(pb[0] * S, pb[1] * S);
    const dk = { br, sA, sB, eA, eB, cols: new Map() };
    const x0 = Math.floor(Math.min(pa[0], pb[0]) * S - 12), x1 = Math.ceil(Math.max(pa[0], pb[0]) * S + 12), y0 = Math.floor(Math.min(pa[1], pb[1]) * S - 12), y1 = Math.ceil(Math.max(pa[1], pb[1]) * S + 12);
    for (let wy = y0; wy <= y1; wy++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
      const [d, sq] = nearest(P, x / S, wy / S); if (d > w || sq < eA || sq > eB) continue;
      const i = I(x, wy), f = (sq - eA) / (eB - eA), wet = wat[i];
      const end = Math.min(sstep(0, 0.35, (sq - eA)), sstep(0, 0.35, (eB - sq)));
      Hf[i] = lerp(HA, HB, f) + br.hump * Math.sin(Math.PI * f) + (d > br.half ? 1.5 * end : 0);
      wat[i] = 0;
      if (d > br.half) { mat[i] = MAT.QUAY; tone[i] = 0.5; }
      else { mat[i] = MAT.ROAD; tone[i] = ((x + (wy >> 2)) % 5 === 0 || wy % 4 === 0 ? -0.08 : 0) + (hash(x >> 1, wy >> 1) - 0.5) * 0.12; }
      // the south face: the deck's nearest row in each column, kept with whether water lies under it
      const c = dk.cols.get(x); if (!c || wy > c.wy) dk.cols.set(x, { wy, H: Hf[i], f, fw: (sq - sA) / ((sB - sA) || 1), wet: wet || wat[I(x, Math.min(WY1 - 1, wy + 2))] ? 1 : 0 });
    }
    DECKS.push(dk);
    const ta = ptAt(P, sA), tb = ptAt(P, sB), hd = Math.atan2(tb[1] - ta[1], tb[0] - ta[0]) * 180 / Math.PI;
    REPORT.bridges.push({ at: [+br.u.toFixed(1), +br.v.toFixed(1)], span: +(sB - sA).toFixed(1), heading: +hd.toFixed(1), HA: +HA.toFixed(1), HB: +HB.toFixed(1) });
  }
  // every place a road or lane still runs into water (it should be none: each crossing above is a bridge)
  REPORT.wetRoads = [];
  [...ROAD, ...LANES].forEach((P, k) => { for (let sq = 0; sq < P.L[P.L.length - 1]; sq += 0.25) { const [u, v] = ptAt(P, sq), wy = Math.round(v * S), x = Math.round(u * S); if (x >= 0 && x < W && wy >= WY0 && wy < WY1 && wat[I(x, wy)]) { REPORT.wetRoads.push([k, +u.toFixed(1), +v.toFixed(1)]); sq += 3; } } });
  // round 3, rule 1: no slivers. Each field's pieces left after the roads, lanes and water cut it are
  // flood-filled; a piece under ~56 x 40 art px (or thinner than 28 px either way) goes back to verge grass
  {
    const isF = (i) => fid[i] && (mat[i] === MAT.STUB || mat[i] === MAT.PLOU || mat[i] === MAT.GREEN || mat[i] === MAT.PAST);
    let kept = []; const dropped = [], merged = [], paddocks = [];
    for (let pass = 0; pass < 3; pass++) { const seen = new Uint8Array(W * WR); kept = [];
    for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
      const i0 = I(x, wy); if (seen[i0] || !isF(i0)) continue;
      const id = fid[i0], st = [[x, wy]], px = []; seen[i0] = 1; let x0 = x, x1 = x, y0 = wy, y1 = wy;
      while (st.length) { const [cx, cy] = st.pop(); px.push(I(cx, cy)); x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy);
        for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) { if (nx < 0 || nx >= W || ny < WY0 || ny >= WY1) continue; const j = I(nx, ny); if (!seen[j] && isF(j) && fid[j] === id) { seen[j] = 1; st.push([nx, ny]); } } }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      if (px.length >= 1600 && bw >= 28 && bh >= 28) { kept.push(`f${id} ${bw}x${bh}`); continue; }
      // a small piece joins the field it shares a hedge with; alone (cut off by roads and water) it is a hedged paddock
      // of pasture if it is big enough to read, else verge grass
      const cnt = new Map();
      for (const j of px) { const x_ = j % W, y_ = ((j / W) | 0) + WY0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x_ + dx, yy = y_ + dy; if (xx < 0 || xx >= W || yy < WY0 || yy >= WY1) continue; const o = fid[I(xx, yy)]; if (o && o !== id && isF(I(xx, yy))) cnt.set(o, (cnt.get(o) || 0) + 1); } }
      let nb = 0, best = 0; for (const [o, c] of cnt) if (c > best) { best = c; nb = o; }
      if (nb) { for (const j of px) paintF(j, j % W, ((j / W) | 0) + WY0, nb); merged.push(`f${id}->f${nb} ${px.length}px`); }
      else if (px.length >= 1200 && bw >= 28 && bh >= 28) { for (const j of px) { mat[j] = MAT.PAST; tone[j] = 0.55; } paddocks.push(`f${id} ${bw}x${bh} at ${x0},${y0}`); }
      else {
        // a strip left between the crofts' backs and a lane: the croft beside it simply runs on to the lane
        let cj = -1; for (const j of px) { const x_ = j % W, y_ = ((j / W) | 0) + WY0; for (let r = 3; r <= 15; r += 3) for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xx = x_ + dx, yy = y_ + dy; if (cj < 0 && xx >= 0 && xx < W && yy >= WY0 && yy < WY1 && cro[I(xx, yy)]) cj = I(xx, yy); } if (cj >= 0) break; }
        if (cj >= 0) { for (const j of px) { mat[j] = mat[cj]; tone[j] = tone[cj]; fid[j] = 0; cro[j] = 1; } paddocks.push(`f${id} ${bw}x${bh} joined to a croft at ${x0},${y0}`); continue; }
        for (const j of px) { mat[j] = MAT.GRASS; tone[j] = 0.5; fid[j] = 0; } dropped.push(`f${id} ${bw}x${bh} ${px.length}px at ${x0},${y0}`); }
    }
    }
    REPORT.fields = { kept: kept.length, merged, paddocks, dropped };
  }

  // wet banks: a darker lip of grass where the land meets the brook, the river and the mere
  for (let wy = WY0 + 3; wy < WY1 - 3; wy++) for (let x = 3; x < W - 3; x++) {
    const i = I(x, wy); if (wat[i]) continue;
    let near = 99; for (let k = 1; k <= 2 && near > k; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { const j = I(x + dx, wy + dy); if (wat[j] && wat[j] !== 3) near = Math.min(near, k); else if (wat[j] === 3 && fenK[i] > 0.5) near = Math.min(near, k); }
    if (near <= 2 && (mat[i] === MAT.GRASS || mat[i] === MAT.MOOR || mat[i] === MAT.BRACK || mat[i] === MAT.PAST)) mat[i] = MAT.BANK;
  }

  // --- objects
  const objs = [];
  const stopClear = (u, v, r = 7.5) => Object.values(STOPS).some(([a, b]) => Math.hypot(u - a, v - b) < r);
  const roadNear = (u, v, r) => ROAD.some((P) => nearest(P, u, v)[0] < r) || LANES.some((P) => nearest(P, u, v)[0] < r - 0.6);
  const landAt = (u, v) => { const x = Math.round(u * S), wy = Math.round(v * S); if (x < 0 || x >= W || wy < WY0 || wy >= WY1) return false; return !wat[I(x, wy)]; };
  const waterNear = (u, v, r) => { for (let a = 0; a < 6.28; a += 0.8) if (!landAt(u + Math.cos(a) * r, v + Math.sin(a) * r)) return true; return !landAt(u, v); };
  const matAt = (u, v) => { const x = clamp(Math.round(u * S), 0, W - 1), wy = clamp(Math.round(v * S), WY0, WY1 - 1); return mat[I(x, wy)]; };
  const inClose = (u, v, k = 0) => inPoly(PRECINCT, u, v) || (k && [[-k, 0], [k, 0], [0, -k], [0, k]].some(([a, b]) => inPoly(PRECINCT, u + a, v + b)));
  const inStreet = (u, v) => { const a = stAlong(u, v); return a > -13 && a < 39 && Math.abs(stCross(u, v)) < 5; };
  let GRP = 0, grp = 0;
  const add = (sp, u, v, o = {}) => objs.push({ sp, X: u * S, Y: v * S, g: grp, ...o });
  const place = (kind, u, v, s = rnd()) => add(treeSprite(kind, s, (u * 131 + v * 71) | 0), u, v);
  const fidAt = (u, v) => fid[I(clamp(Math.round(u * S), 0, W - 1), clamp(Math.round(v * S), WY0, WY1 - 1))];
  const fieldAt = (u, v) => fidAt(u, v) > 0 || croftAt(u, v) || inStreet(u, v) || inClose(u, v, 1.5) || Math.hypot(u - RUIN.u, (v - RUIN.v) * 1.2) < 10 ||
    TANKS.some(([a, b, c, e]) => u > a - 2.5 && u < c + 2.5 && v > b - 2.5 && v < e + 2.5);
  // woods: the King's Chase (old oak and beech with gold larch), a spinney over the side burn's spring
  RNG = 12345;
  const woods = [
    { ...CHASE, kinds: ["oak", "beech", "oak", "larch", "beech", "larch2"], n: 1 },
    { u: 44, v: 21, rx: 9, ry: 6, kinds: ["beech", "oak", "beech"], n: 1 },
    { u: 168, v: 4, rx: 12, ry: 9, kinds: ["oak", "thorn", "oak"], n: 1, step: 2.2 },
    { u: 212, v: 52, rx: 13, ry: 7, kinds: ["oak", "oak", "thorn"], n: 1, step: 1.8 },      // alder carrs out on the fen
    { u: 232, v: 18, rx: 9, ry: 6, kinds: ["oak", "thorn"], n: 1, step: 1.9 },
    { u: 196, v: 98, rx: 6, ry: 4, kinds: ["oak", "thorn"], n: 1, step: 1.9 },
  ];
  for (const wd of woods) {
    const step = wd.step || 1.55;
    for (let v = wd.v - wd.ry; v <= wd.v + wd.ry; v += step * 0.8) for (let u = wd.u - wd.rx; u <= wd.u + wd.rx; u += step) {
      const uu = u + (rnd() - 0.5) * step * 0.9, vv = v + (rnd() - 0.5) * step * 0.7;
      const r = Math.hypot((uu - wd.u) / wd.rx, (vv - wd.v) / wd.ry) + (fbm(uu / 6, vv / 6, 2) - 0.5) * 0.7;
      if (r > 1 || (r > 0.8 && rnd() < 0.5)) continue;
      if (uu < -2 || uu > 242 || vv < -16 || !landAt(uu, vv) || waterNear(uu, vv, 1.8) || stopClear(uu, vv) || roadNear(uu, vv, 2.6) || fieldAt(uu, vv)) continue;
      if (SPRINGS.some(([a, b]) => Math.hypot(uu - a, (vv - b) * 1.4) < 3.2)) continue;
      const kind = wd.kinds[Math.min(wd.kinds.length - 1, (fbm(uu / 5 + 3, vv / 5, 2) * wd.kinds.length * 1.1 + rnd() * 0.9) | 0)];
      place(kind, uu, vv, 0.3 + rnd() * 0.7);
    }
  }
  // lone trees: alders by the water, oaks and thorn in the hedgerows' gaps, thorn and crack willow-ish oaks out on the fen
  for (let k = 0; k < 300; k++) {
    const u = rnd() * 244 - 2, v = rnd() * 172 - 6;
    if (!landAt(u, v) || stopClear(u, v) || roadNear(u, v, 2.4) || fieldAt(u, v)) continue;
    const nearW = waterNear(u, v, 3.2), fenL = u > borderAt(v) + 4;
    if (!nearW && rnd() < (fenL ? 0.75 : 0.55)) continue;
    if (nearW && waterNear(u, v, 1.6)) continue;
    place(nearW ? (rnd() < 0.7 ? "oak" : "thorn") : fenL ? (rnd() < 0.6 ? "thorn" : "oak") : ["beech", "oak", "oak", "thorn"][(rnd() * 4) | 0], u, v);
  }
  // the hedges: laid along the painted fields' edges, one hedge on every shared edge (from the lower id's side), one along
  // a road, a lane or the brook; none where a croft's own back hedge already stands; an oak standard here and there
  {
    const G = 6, TW = Math.ceil(W / G) + 1, taken = new Uint8Array(TW * (Math.ceil(WR / G) + 2));
    for (let wy = WY0 + 1; wy < WY1 - 1; wy++) for (let x = 1; x < W - 1; x++) {
      const i = I(x, wy), id = fid[i]; if (!id) continue;
      let edge = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = fid[I(x + dx, wy + dy)]; if (o !== id && (o === 0 || o > id)) edge = 1; }
      if (!edge) continue;
      let nearC = 0, nearW = 0;
      for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const xx = clamp(x + dx, 0, W - 1), yy = clamp(wy + dy, WY0, WY1 - 1), j = I(xx, yy); if (cro[j]) nearC = 1; if (wat[j] || wdA[j] < 1.2) nearW = 1; }
      if (nearC) continue;
      const t = (((wy - WY0) / G) | 0) * TW + ((x / G) | 0); if (taken[t]) continue; taken[t] = 1;
      if (rnd() < (nearW ? 0.7 : 0.07)) continue;          // along the water the hedge thins to a few bushes: the bends show
      const u = x / S, v = wy / S;
      place(nearW ? (rnd() < 0.3 ? "oak" : "thorn") : rnd() < 0.05 ? "oak" : "thorn", u, v, nearW ? 0.15 + rnd() * 0.3 : rnd() * 0.6);
    }
  }
  // alders on the outside of the Wealdbrook's bends
  for (let v = 12; v < 127; v += 0.7) {
    const c2 = brookU(v + 1.2) - 2 * brookU(v) + brookU(v - 1.2); if (Math.abs(c2) < 0.13) continue;
    const sg = c2 > 0 ? -1 : 1, u = brookU(v) + sg * (1.4 + rnd() * 1.2), vv = v + (rnd() - 0.5) * 0.6;
    if (rnd() < 0.62 || !landAt(u, vv) || waterNear(u, vv, 0.9) || roadNear(u, vv, 2.2) || stopClear(u, vv) || inClose(u, vv)) continue;
    place(rnd() < 0.85 ? "oak" : "thorn", u, vv, 0.15 + rnd() * 0.35);
  }
  // sheep, and a few cattle, out on the pasture fields: small flocks, never on an edge
  {
    const beast = (cow) => { const w = cow ? 4 : 3, sp = new Sp(w + 1, 3, 2, 2), c = cow ? ["#4a2a1c", "#7a4a2a"] : ["#b8b09a", "#e8e0cc"];
      for (let x = 0; x < w; x++) { sp.set(x, 0, grade(c[1], 0.85)); sp.set(x, 1, grade(c[0], 0.6)); } sp.set(w, 0, grade(cow ? "#2c1e18" : "#3a3436", 0.5)); sp.set(0, 2, grade("#2c1e18", 0.4)); sp.set(w - 1, 2, grade("#2c1e18", 0.4)); return sp; };
    for (let wy = WY0 + 8; wy < WY1 - 8; wy += 5) for (let x = 8; x < W - 8; x += 5) {
      const i = I(x, wy), id = fid[i]; if (!id || FK[id].k !== "pasture") continue;
      if (fbm(x / 22 + id, wy / 22, 2) < 0.6 || hash(x, wy + 5) > 0.42) continue;
      if ([[8, 0], [-8, 0], [0, 8], [0, -8]].some(([dx, dy]) => fid[I(x + dx, wy + dy)] !== id)) continue;
      add(beast(FK[id].cow), (x + (hash(x, wy) - 0.5) * 3) / S, (wy + (hash(wy, x) - 0.5) * 3) / S);
    }
  }
  // the crofts' hedges: down each side and across the back; apple trees in the orchards
  for (const side of [0, 1]) {
    const ed = side ? CROFT_E : CROFT_W, sg = side ? 1 : -1;
    for (let k = 0; k + 1 < ed.length; k++) {
      if ((!side && ed[k] === LANE_GAP[0]) || (side && ed[k] === GREEN[0])) continue;
      const len = croftLen(side, k);
      const hedgeAt = (a, c) => { const [u, v] = stPt(a, c * sg); const cf = croftAt(u, v); if (!landAt(u, v) || roadNear(u, v, 1.6) || inClose(u, v)) return; place("thorn", u, v, rnd() * 0.4); };
      for (let c = 5.2; c < len - 0.4; c += 1.25) hedgeAt(ed[k + 1] - 0.15, c);                       // the side hedge
      for (let a = ed[k] + 0.4; a < ed[k + 1]; a += 1.2) { const c = len + (fbm(a / 3, side * 9, 2) - 0.5) * 1.6 - 0.3; const [u, v] = stPt(a, c * sg); if (landAt(u, v) && !inClose(u, v) && !roadNear(u, v, 1.6)) place("thorn", u, v, rnd() * 0.4); }   // the back hedge
      if (croftKind(side, k) === 3) for (let a = ed[k] + 1.2; a < ed[k + 1] - 0.8; a += 2.2) for (let c = 6.8; c < len - 1.6; c += 2.6) { const [u, v] = stPt(a + (rnd() - 0.5) * 0.4, c * sg); if (!inClose(u, v)) place("oak", u, v, 0.02); }
    }
  }

  RNG = 4242;
  const GUARD_FROM = objs.length;                // everything from here on is held off the roads
  let CK = 0;
  const hedge = (wpx, hpx) => { const sp = new Sp(wpx + 2, hpx + 2, 1, hpx); for (let x = 0; x < wpx; x++) for (const y of [0, hpx - 1]) if ((x * 7 + y) % 9) sp.set(x + 1, y, grade(RAMP[MAT.GRASS][y ? 0 : 1], 0.4)); for (let y = 0; y < hpx; y++) for (const x of [0, wpx - 1]) sp.set(x + 1, y, grade(RAMP[MAT.GRASS][0], 0.4)); sp.fd = hpx; sp.yard = 1; return sp; };
  const cottage = (u, v, roof, wall, ch, o = {}) => {
    grp = ++GRP;
    const k = CK++ % 6, gable = o.gable ?? (k === 1 || k === 4), w = o.w ?? (gable ? 9 : k % 2 ? 14 : 10);
    add(house(w, 7, 5, roof, wall, { chimney: ch, ol: 0.45, gable, lean: !gable && k % 2 === 0 ? 4 : 0 }), u - w / (2 * S), v, { hamlet: 1 });
    grp = 0;
  };

  // WEALDSTOW, a market village built along the King's Road: houses fronting the street on both sides, each at the head
  // of its croft; a green on the east with the market cross, the well and a trough; the inn at the mill lane's corner
  RNG = 2024;
  const ROOFS = [ROOF_THATCH, ROOF_TILE, ROOF_THATCH, ROOF_SLATE], WALLS = [WALL_LIME, WALL_TIMBER, WALL_LIME, WALL_STONE];
  for (const side of [0, 1]) {
    const ed = side ? CROFT_E : CROFT_W, sg = side ? 1 : -1;
    for (let k = 0; k + 1 < ed.length; k++) {
      if ((!side && ed[k] === LANE_GAP[0]) || (side && ed[k] === GREEN[0])) continue;
      const a = (ed[k] + ed[k + 1]) / 2 + (hash(k, side + 40) - 0.5) * 0.6, [u, v] = stPt(a, sg * (side ? 3.9 : 4.0));
      if (stopClear(u, v, 6.5) || (!side && ed[k] === 3.6)) continue;   // the west slot by the lane is the inn's
      cottage(u, v, ROOFS[(k + side * 3) % 4], WALLS[(k * 5 + side) % 4], hash(k, side) < 0.5, { gable: (k + side) % 3 === 1 });
    }
  }
  { const [u, v] = stPt(5.9, -3.2); grp = ++GRP; const inn = house(18, 8, 7, ROOF_TILE, WALL_TIMBER, { chimney: true, ol: 0.45, rise: 4 }); inn.smoke = 1; add(inn, u - 9 / S, v, { hamlet: 1, lamp: [17, 14] }); grp = 0; }   // the inn on the lane's corner
  { const [u, v] = stPt(11.6, 5.6); add(mcross(), u, v); }
  { const [u, v] = stPt(9.4, 6.6); add(well(), u, v); }
  { const [u, v] = stPt(13.6, 6.9); add(trough(), u, v); }

  // WEALDSTOW ABBEY: a walled close, the church (a long slate nave, a crossing tower, a shorter chancel and a gabled
  // transept), the cloister round its garth, the abbot's lodging, the great tithe barn, the gatehouse on the lane, an orchard
  RNG = 909;
  for (let e = 0; e < 4; e++) {
    const a = PRECINCT[e], b = PRECINCT[(e + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]) * S, nx = (b[1] - a[1]) / (L / S), ny = -(b[0] - a[0]) / (L / S);
    const steps = Math.max(1, Math.round(L / 3));
    for (let j = 0; j < steps; j++) {
      const t = (j + 0.5) / steps, u = lerp(a[0], b[0], t), v = lerp(a[1], b[1], t);
      if (e === 3 && v > 36.6 && v < 40.2) continue;                                  // the gate
      add(wallPiece(3, 5, nx, ny), u - 0.375, v, { wall: 1 });
    }
  }
  add(house(44, 10, 13, ROOF_SLATE, WALL_STONE, { rise: 6, door: false }), 127.4, 26.6, { big: 1 });           // the nave
  add(house(18, 9, 11, ROOF_SLATE, WALL_STONE, { rise: 5, door: false }), 141.6, 26.2, { big: 1 });            // the chancel
  add(house(10, 18, 12, ROOF_SLATE, WALL_STONE, { rise: 5, gable: true, door: false }), 138.4, 31.2, { big: 1 });   // the south transept, gable on
  { const ct = tower(5, 32, ROOF_SLATE, { flat: true, win: true }); add(ct, 140.6, 27.4, { abbey: 1 }); }       // the crossing tower
  add(house(9, 26, 6, ROOF_TILE, WALL_STONE, { gable: true, door: false, rise: 3 }), 127.6, 34.6, { big: 1 });   // the west range
  add(house(26, 7, 6, ROOF_TILE, WALL_STONE, { rise: 3 }), 129.2, 36.4, { big: 1 });                           // the south range (the frater)
  add(house(9, 26, 7, ROOF_TILE, WALL_STONE, { gable: true, door: false, rise: 3, chimney: true }), 136.4, 34.6, { big: 1 });   // the east range (chapter house, dorter)
  { const al = house(16, 8, 7, ROOF_TILE, WALL_LIME, { chimney: true, rise: 4 }); al.smoke = 1; add(al, 141.8, 37.6, { hamlet: 1 }); }   // the abbot's lodging
  add(house(30, 11, 10, ROOF_THATCH, WALL_STONE, { rise: 6, door: false }), 133.4, 44.0, { big: 1 });         // the tithe barn
  add(house(12, 9, 11, ROOF_SLATE, WALL_STONE, { gable: true, rise: 5, door: false }), 123.0, 36.3, { big: 1, lamp: [6, 18] });   // the gatehouse
  add(well(), 133, 30.9);
  for (let k = 0; k < 14; k++) { const u = 144.6 + (k % 4) * 1.75 + (hash(k, 3) - 0.5) * 0.4, v = 17.4 + ((k / 4) | 0) * 1.9; place("oak", u, v, 0.04); }   // the orchard behind the chancel
  for (let k = 0; k < 6; k++) place("beech", 126 + k * 1.9, 18 + (hash(k, 5) - 0.5), 0.2);                   // a row of limes along the north wall

  // the mill on the Wealdbrook above the lane bridge, its weir throwing a white lip
  { grp = ++GRP; const ml = house(15, 8, 9, ROOF_TILE, WALL_STONE, { chimney: true, rise: 4 }); ml.smoke = 1; add(ml, 84.6, 60.6, { hamlet: 1 }); add(house(8, 6, 5, ROOF_THATCH, WALL_TIMBER, { gable: true }), 89.4, 61.4, { hamlet: 1 }); grp = 0; }
  // farmsteads: a house, a barn, a rick, a thorn-hedged yard
  const farm = (u, v) => {
    grp = ++GRP;
    add(house(14, 7, 5, ROOF_THATCH, WALL_LIME, { chimney: true, ol: 0.45 }), u, v, { hamlet: 1 });
    add(house(22, 9, 8, ROOF_TILE, WALL_TIMBER, { ol: 0.45, door: false, rise: 4 }), u + 4.8, v - 2.4, { hamlet: 1 });
    add(trough(), u + 2.4, v + 1.2);
    const rick = new Sp(7, 7, 3, 6); blob(rick, 3.5, 3.5, 2.6, 2.4, ROOF_THATCH, { seed: u, rag: 0.2, tex: 0.1 }); rick.outline(0.5); add(rick, u - 2.4, v - 1.6);
    grp = 0;
    for (let a = 0; a < 40; a++) { const e = (a / 10) | 0, t = (a % 10) / 10, cs = [[-6, -5], [11, -5], [11, 4.5], [-6, 4.5]], p0 = cs[e], p1 = cs[(e + 1) % 4], uu = u + lerp(p0[0], p1[0], t), vv = v + lerp(p0[1], p1[1], t); if (landAt(uu, vv) && !roadNear(uu, vv, 1.8) && !stopClear(uu, vv, 6.5) && !waterNear(uu, vv, 1.2) && !fidAt(uu, vv)) place(rnd() < 0.1 ? "oak" : "thorn", uu, vv, rnd() * 0.6); }
  };
  RNG = 99;
  farm(24, 65.6); farm(150.4, 63.4); farm(160.6, 142.4);
  // the Muster: the tanks' stone chute, a sluice post, the field's two royal standards (drawn in the loop)
  add(stone(3, 2, 7), 95.4, 140.9); add(stone(3, 2, 8), 97.4, 141.1);
  // the ruin: an old march keep on its knoll by the border, gutted. A broken curtain on an uneven polygon (no ring),
  // the keep's shell standing tall at its north-west corner with sky through its windows, a stump at the gate, fallen
  // blocks, a thorn grown up inside it, crows over it
  RNG = 6060;
  const RW = [[-7, -4.6], [3.2, -5.6], [7.4, -1.2], [6.2, 4.8], [-2, 5.6], [-7.6, 2]];
  for (let e = 0; e < RW.length; e++) {
    const a = RW[e], b = RW[(e + 1) % RW.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L;
    for (let t = 1; t < L + 0.4; t += 2) {                                             // 8-px stretches of curtain, each with its own broken top
      const u = RUIN.u + lerp(a[0], b[0], t / L), v = RUIN.v + lerp(a[1], b[1], t / L), g = e * 10 + t;
      const kAt = (gg) => Math.min(Math.abs(gg - 25) / 5, Math.abs(gg - 47) / 4, 1);     // two breaches: the wall steps down into each
      if (kAt(g) < 0.25) { for (let q = 0; q < 2; q++) add(stone(2 + ((rnd() * 2) | 0), 2, (g * 3 + q) | 0), u + (rnd() - 0.5) * 2, v + (rnd() - 0.2) * 1.4); continue; }
      const hs = []; for (let c = 0; c < 8; c++) { const k = kAt(g - 1 + c / 4); hs.push(k < 0.25 ? 0 : Math.round(3 + 8 * k * k - (hash(c + (g * 8 | 0), 31) < 0.25 ? 1 : 0))); }
      add(ruinWall(hs, nx, ny, g | 0), u - 1, v, { wall: 1, ruin: 1 });
    }
  }
  add(ruinTower(6, 36, 3), RUIN.u - 5.2, RUIN.v - 2.4, { ruin: 1 });
  add(ruinTower(3, 9, 12), RUIN.u + 1.8, RUIN.v + 5.6, { ruin: 1 });
  for (let k = 0; k < 8; k++) add(stone(2 + ((rnd() * 2) | 0), 1 + ((rnd() * 2) | 0), k), RUIN.u - 3 + rnd() * 9, RUIN.v + 5.5 + rnd() * 3);
  place("thorn", RUIN.u + 1, RUIN.v - 0.4, 0.9); place("oak", RUIN.u + 3.4, RUIN.v + 1.2, 0.2);
  // each spring: a mossy stone over the source
  for (const [u, v] of SPRINGS) add(stone(3, 2, u | 0), u - 0.3, v - 0.4);
  // ---- round 3, rule 5: no building, yard fence, well or trough on a road or a lane. Each one's ground
  // footprint (its width x its depth behind its foot) is tested against the painted road mask; one that
  // touches is walked straight away from the road, 1 px at a time, with its yard / wing / farm, until clear
  {
    const isRd = (x, wy) => { if (x < 0 || x >= W || wy < WY0 || wy >= WY1) return false; const m = mat[I(x, wy)]; return m === MAT.ROAD || m === MAT.LANE; };
    const isWet = (x, wy) => x >= 0 && x < W && wy >= WY0 && wy < WY1 && wat[I(x, wy)] > 0;
    const foot = (o) => { const sp = o.sp, x0 = Math.round(o.X - sp.ax), fd = sp.fd ?? 2, y1 = Math.round(o.Y) + 1; return [x0, x0 + sp.w - 1, y1 - fd - 2, y1]; };
    // the road test uses the whole drawn picture (walls and roof rise up the screen over what lies behind),
    // so a house south of a road never covers it; water and neighbours use the ground footprint
    const pic = (o) => { const sp = o.sp, x0 = Math.round(o.X - sp.ax), y1 = Math.round(o.Y) + 1; return [x0, x0 + sp.w - 1, y1 - sp.ay - 1, y1]; };
    const hitsR = (o, dx, dy) => { const [a, b, c, d] = pic(o); let n = 0; for (let y = c + dy; y <= d + dy; y++) for (let x = a + dx; x <= b + dx; x++) if (isRd(x, y)) n++; return n; };
    const hits = (o, dx, dy, f) => { if (f === isRd) return hitsR(o, dx, dy); const [a, b, c, d] = foot(o); let n = 0; for (let y = c + dy; y <= d + dy; y++) for (let x = a + dx; x <= b + dx; x++) if (f(x, y)) n++; return n; };
    const guarded = (o) => !o.sp.tower && (o.sp.fd !== undefined || o.sp.well);
    const solid = (o) => guarded(o) || o.sp.tower || o.wall;
    const townOf = () => null;
    const inTown = (T, X, Y) => !T || Math.hypot((X / S - T.u) / T.rx, (Y / S - T.v) / T.ry) < 0.88;
    const moved = [], stuck = [];
    for (let k = GUARD_FROM; k < objs.length; k++) {
      const o = objs[k]; if (!guarded(o) || !hits(o, 0, 0, isRd)) continue;
      const grpO = o.g ? objs.filter((q) => q.g === o.g) : [o], T0 = townOf(o.X / S, o.Y / S);
      // away from the road: the mean of (footprint centre - road pixel) over the road pixels near it
      const [a, b, c, d] = foot(o), cx = (a + b) / 2, cy = (c + d) / 2; let vx = 0, vy = 0;
      for (let y = c - 8; y <= d + 8; y++) for (let x = a - 8; x <= b + 8; x++) if (isRd(x, y)) { vx += cx - x; vy += cy - y; }
      const L = Math.hypot(vx, vy) || 1; vx /= L; vy /= L;
      // nor onto a neighbour: the other buildings' footprints (not its own yard or wing)
      const occ = new Set();
      for (let j = GUARD_FROM; j < objs.length; j++) { const q = objs[j]; if (!solid(q) || grpO.includes(q)) continue; const [qa, qb, qc, qd] = foot(q); for (let y = qc; y <= qd; y++) for (let x = qa; x <= qb; x++) occ.add(y * 4096 + x); }
      const isOcc = (x, y) => occ.has(y * 4096 + x);
      let done = false;
      for (let t = 1; t <= 14 && !done; t++) for (const tw of [0, 0.6, -0.6, 1.2, -1.2]) {
        if (done) break;
        const ca = Math.cos(tw), sa = Math.sin(tw), ux = vx * ca - vy * sa, uy = vx * sa + vy * ca;
        const dx = Math.round(ux * t), dy = Math.round(uy * t);
        if (grpO.every((q) => !guarded(q) || (!hits(q, dx, dy, isRd) && !hits(q, dx, dy, isWet) && !hits(q, dx, dy, isOcc) && inTown(T0, q.X + dx, q.Y + dy)))) {
          for (const q of grpO) { q.X += dx; q.Y += dy; }
          moved.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)} by ${dx},${dy}px`); done = true;
        }
      }
      // no clear spot straight off the road within 14 px: the nearest clear spot round it, out to 40 px (still
      // beside the road, facing it), else the cottage was never built there and its group goes
      for (let r = 2; r <= 40 && !done; r += 2) for (let a = 0; a < 6.283 && !done; a += 1.2 / r) {
        const dx = Math.round(Math.cos(a) * r), dy = Math.round(Math.sin(a) * r * 0.8);
        if (grpO.every((q) => !guarded(q) || (!hits(q, dx, dy, isRd) && !hits(q, dx, dy, isWet) && !hits(q, dx, dy, isOcc) && HAt(q.X + dx, q.Y + dy) < 20 && inTown(T0, q.X + dx, q.Y + dy)))) { for (const q of grpO) { q.X += dx; q.Y += dy; } moved.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)} by ${dx},${dy}px (re-seated)`); done = true; }
      }
      if (!done) { for (const q of grpO) q.gone = 1; stuck.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)} removed`); }
    }
    for (let k = objs.length - 1; k >= GUARD_FROM; k--) if (objs[k].gone) objs.splice(k, 1);
    const left = []; for (let k = GUARD_FROM; k < objs.length; k++) if (guarded(objs[k]) && hits(objs[k], 0, 0, isRd)) left.push(`${(objs[k].X / S).toFixed(1)},${(objs[k].Y / S).toFixed(1)}`);
    let n = 0; for (let k = GUARD_FROM; k < objs.length; k++) if (guarded(objs[k])) n++;
    REPORT.road = { checked: n, moved, stuck, left };
    // and every other prop (trees, hedges, stones, the market cross): its foot row must not stand on a road or lane
    const props = []; for (const o of objs) { if (guarded(o)) continue; const x0 = Math.round(o.X - o.sp.ax), y = Math.round(o.Y); let hit = 0; for (let x = x0; x < x0 + o.sp.w; x++) if (o.sp.a[(o.sp.ay) * o.sp.w + (x - x0)] && isRd(x, y)) hit++; if (hit) props.push(`${(o.X / S).toFixed(1)},${(o.Y / S).toFixed(1)}`); }
    REPORT.propsOnRoad = props;
  }

  // --- shadows (world space): terrain marched toward the sun, then every object's silhouette cast along the fall
  const sh = new Float32Array(W * WR);
  {
    const Lx = SUN.L[0], Ly = SUN.L[1], Lz = SUN.L[2], hl = Math.hypot(Lx, Ly), dx = Lx / hl, dy = Ly / hl, rise = Lz / hl;
    const steps = SUN.len > 1 ? 140 : 50;
    for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
      const h0 = Hf[I(x, wy)]; let s = 0;
      for (let k = 1; k <= steps; k++) {
        const t = k * 2, xx = Math.round(x + dx * t), yy = Math.round(wy + dy * t);
        if (xx < 0 || xx >= W || yy < WY0 || yy >= WY1) break;
        if (Hf[I(xx, yy)] > h0 + t * rise + 1.5) { s = 1; break; }
      }
      sh[I(x, wy)] = s;
    }
    const fx = SUN.fall[0], fy = SUN.fall[1], k = SUN.len;
    for (const o of objs) {
      const sp = o.sp, x0 = o.X - sp.ax;
      if (o.ruin) for (let x = 0; x < sp.w; x++) for (let dd = 1; dd <= 3; dd++) { const sx = Math.round(x0 + x + dd), sy = Math.round(o.Y + dd); if (sx >= 0 && sx < W) sh[I(sx, sy)] = Math.max(sh[I(sx, sy)], 0.85); }   // a 3-px shadow lower right
      for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
        if (!sp.a[y * sp.w + x]) continue;
        const z = Math.max(0, sp.ay - y), gx = x0 + x, gy = o.Y;
        const n = Math.max(1, Math.ceil(k)) + 1;
        for (let j = 0; j < n; j++) {
          const zz = Math.max(0, z * k - j);
          const sx = Math.round(gx + fx * zz + (k < 1 ? 1 : 0)), sy = Math.round(gy + fy * zz + (k < 1 ? z * 0.35 * k + 1 : 0));
          if (sx >= 0 && sx < W && sy >= WY0 && sy < WY1) sh[I(sx, sy)] = Math.max(sh[I(sx, sy)], 0.85);
        }
      }
    }
  }

  // --- project: voxel columns, south (near) to north (far)
  const pix = new Uint8ClampedArray(W * H * 4), depth = new Int32Array(W * H).fill(1e9), wpx = [];
  for (let x = 0; x < W; x++) {
    let ybuf = H;
    for (let wy = WY1 - 1; wy >= WY0; wy--) {
      const i = I(x, wy), h = Hf[i], top = Math.floor(wy - h * KZ);
      if (top >= ybuf) continue;
      const xl = Math.max(0, x - 1), xr = Math.min(W - 1, x + 1), yu = Math.max(WY0, wy - 1), yd = Math.min(WY1 - 1, wy + 1);
      const gx = (Hf[I(xr, wy)] - Hf[I(xl, wy)]) / (xr - xl), gy = (Hf[I(x, yd)] - Hf[I(x, yu)]) / (yd - yu);
      const nl = Math.hypot(gx, gy, 1), b = lightOf(-gx / nl, -gy / nl, 1 / nl);
      const shade = sh[i];
      const wk = wat[i];
      for (let sy = Math.max(0, top); sy < Math.min(ybuf, H); sy++) {
        const run = Math.min(ybuf, H) - top, isFace = sy > top && run >= 4;
        let c, t;
        if (wk && !isFace) {
          // shelving water: pale shallows, dark channel; the tanks and the mere deepen to their middles
          const dd = dep[i], k = wk === 3 ? clamp(dd / 3.2) : wk === 4 ? clamp(dd / 1.2) * 0.45 : clamp(dd / 2.6);
          let idx = 1 + k * 5 + (bay(x, sy) - 0.5) * 0.9 + (fbm(x / 22, wy / 9, 2) - 0.5) * 0.9;
          if (shade) idx += 0.8;
          if (fenK[i] > 0.5 && wk !== 4) idx += 0.5;                                     // fen water runs peat-dark
          c = WATER[clamp(Math.round(idx), 1, 6)]; t = 0.6 - (shade ? 0.3 : 0);
          if (wk === 4) c = !wat[I(Math.max(0, x - 1), wy)] ? WATER[1] : WATER[shade ? 4 : 3];   // a stream: the river's mid tone, a pale west edge
          if (wy > WY0 + 3 && !wat[I(x, wy - 2)]) c = mix(c, WATER[6], 0.35);          // the far bank's reflection
          c = grade(c, t);
          if (SUN.warm && !shade) {
            c = mix(c, [236, 150, 96], 0.12 * SUN.warm);
            if (hash(x >> 1, sy) < 0.012 * SUN.warm) c = mix(c, [255, 214, 150], 0.7);
          }
          if (fom[i]) { c = mix(c, [226, 238, 234], hash(x >> 1, wy >> 1) > 0.4 ? 0.7 : 0.25); wpx.push(sy * W + x, 6, dep[i], along[i], wy); }
          else wpx.push(sy * W + x, wk, dep[i], along[i], wy);
        } else {
          const m = wk ? MAT.EARTH : mat[i];
          let R = RAMP[m] || RAMP[MAT.GRASS];
          if (isFace) {
            // the face: a bank of earth, a stone kerb, lit by its own facing
            const fm = m === MAT.QUAY || m === MAT.PAVE ? MAT.QUAY : m === MAT.ROCK ? MAT.ROCK : MAT.EARTH;
            R = RAMP[fm];
            const gl = Math.hypot(gx, gy) || 1, fb = 0.35 + 0.55 * (-gx / gl) * SUN.L[0] / Math.hypot(SUN.L[0], SUN.L[1]) - (SUN.warm ? 0 : 0.05);
            t = 0.18 + 0.5 * fb + (hash(x, sy) - 0.5) * 0.12 - (shade ? 0.25 : 0) - (sy - top) * 0.004;
            if (sy === top + 1 && run >= 6) t += 0.2;
          } else {
            t = 0.2 + 0.58 * b;
            if (m === MAT.GRASS || m === MAT.MOOR || m === MAT.BRACK || m === MAT.BANK) t += (tone[i] - 0.5) * 0.1 + (fbm(x / 16, wy / 16, 2) - 0.5) * 0.32;
            else if (m === MAT.ROAD || m === MAT.LANE) t = tone[i] === -1 ? 0.12 + 0.2 * b : tone[i] === -2 ? 0.78 + 0.25 * b : 0.4 + 0.36 * b + tone[i];
            else if (m === MAT.TRAMP) t = 0.42 + 0.3 * b + (tone[i] - 0.5) * 0.25;
            else if (m === MAT.STUB || m === MAT.PLOU || m === MAT.GREEN || m === MAT.PAST) t += (tone[i] - 0.5) * 1.1;
            else if (m === MAT.PAVE) t += ((x % 6 === 0 || wy % 4 === 0) ? -0.1 : 0) + (hash(x >> 2, wy >> 1) - 0.5) * 0.12;
            else if (m === MAT.QUAY) t = 0.62 + 0.2 * b + ((x + (wy >> 2)) % 6 === 0 ? -0.12 : 0);
            else t += (hash(x, wy) - 0.5) * 0.06;
            if (m === MAT.GRASS && tone[i] > 0.72) t += 0.12;                               // the green and the spring flushes, lusher
            if (shade) t -= 0.32 * shade;
          }
          c = grade(pick(R, t, x, sy, 0.22), t);
          if ((m === MAT.BANK || m === MAT.MOOR) && fenK[i] > 0.5 && !isFace && hash(x >> 1, wy >> 1) > 0.975 && (x & 1) && !shade) c = mix(c, grade(RAMP[MAT.STUB][3], 0.7), 0.55);   // pale rush tussocks out on the fen
          if (isc[i] && !isFace) {          // round 3, note 9: what an island is made of
            const ic = isc[i] / 250, hs = hash(x, wy * 3 + 1);
            if (ic < 0.16) c = mix(c, grade(WATER[5], 0.3), 0.5);
            else if (m === MAT.SHING) { if (hs > 0.88) c = mix(c, [238, 230, 212], 0.4); else if (hs < 0.1 || (hs < 0.16 && ic < 0.5)) c = mix(c, INK, 0.32); }
            else if (ic < 0.5 && hash(x, wy >> 1) > 0.5) c = mix(c, grade(TREE.pine.crown[hs > 0.6 ? 3 : 2], 0.5), 0.75);
          }
          if (shade && SUN.warm) c = mix(c, [40, 30, 78], 0.18 * SUN.cool);
        }
        const o = (sy * W + x) * 4; pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; pix[o + 3] = 255; depth[sy * W + x] = wy;
      }
      ybuf = Math.max(0, top);
      if (ybuf <= 0) break;
    }
  }
  // outline C on the land: where a nearer ridge stands in front of farther ground, the farther pixel just
  // above takes a tinted line
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
    const d0 = depth[y * W + x], d1 = depth[(y - 1) * W + x];
    if (d0 - d1 > (d0 < 140 ? 60 : 24)) { const o = ((y - 1) * W + x) * 4; const c = mix([pix[o], pix[o + 1], pix[o + 2]], INK, 0.55); pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; }
  }

  // bridge arches (round 3, note 7): cut into each deck's south face where it stands over water. The face is the
  // projection's own (the deck's kerb stone, lit by its facing); each arch is a dark round opening with a pale
  // voussoir ring, the middle one the widest
  for (const dk of DECKS) {
    const n = dk.br.culvert ? 1 : (dk.sB - dk.sA) > 6 ? 3 : 1, edges = n === 1 ? [0, 1] : [0, 0.3, 0.7, 1];
    for (const [x, c] of dk.cols) {
      if (!c.wet) continue;
      const fw = c.fw; let k = 0; while (k < n - 1 && fw > edges[k + 1]) k++;
      const a = ((fw - edges[k]) / (edges[k + 1] - edges[k])) * 2 - 1, pier = n === 1 ? 0.06 : 0.16;
      if (Math.abs(a) > 1 - pier || fw < -0.02 || fw > 1.02) continue;
      const top = Math.floor(c.wy - c.H * KZ), faceH = c.wy - top, aa = a / (1 - pier), rise = Math.sqrt(Math.max(0, 1 - aa * aa)) * Math.max(1, faceH - 2);
      for (let sy = top + 1; sy <= c.wy + 1 && sy < H; sy++) {
        if (sy < 0 || Math.abs(depth[sy * W + x] - c.wy) > 2) continue;
        const hh = c.wy + 1 - sy, o = (sy * W + x) * 4;
        let col = null;
        if (hh < rise) col = grade(mix(WATER[6], INK, 0.45), 0.2);
        else if (hh < rise + 1 && rise > 1) col = grade(WALL_STONE[3], 0.75);
        if (col) { pix[o] = col[0]; pix[o + 1] = col[1]; pix[o + 2] = col[2]; }
      }
    }
  }
  // --- the objects, in depth order
  const blit = (sp, X, sy, skipWin) => {
    const x0 = Math.round(X - sp.ax), y0 = Math.round(sy - sp.ay);
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) {
      const i = y * sp.w + x; if (!sp.a[i]) continue;
      const px = x0 + x, py = y0 + y; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const o = (py * W + px) * 4; pix[o] = sp.c[i * 3]; pix[o + 1] = sp.c[i * 3 + 1]; pix[o + 2] = sp.c[i * 3 + 2];
    }
    if (sp.win && !skipWin) for (const [wx, wy] of sp.win) WINDOWS.push([x0 + wx, y0 + wy]);
    if (sp.chim) CHIMNEYS.push([x0 + sp.chim[0], y0 + sp.chim[1], sp.smoke ? 1 : 0]);
    return [x0, y0];
  };
  for (const o of objs) o.sy = o.Y - HAt(o.X, o.Y) * KZ;
  objs.sort((a, b) => a.Y - b.Y);
  for (const o of objs) {
    const [x0, y0] = blit(o.sp, o.X, o.sy);
    if (o.lamp) LAMPS.push([x0 + o.lamp[0], y0 + o.lamp[1], 1]);
  }
  // the Muster's two royal standards, either side of the field (their flags fly in the loop)
  for (const [u, v] of [[99.4, 154.2], [111, 154.6]]) BANNERS.push([Math.round(u * S), Math.round(v * S - HAt(u * S, v * S) * KZ), 2]);
  REPORT.objects = objs.length;
  const crow = [Math.round(RUIN.u * S - 20), Math.round(RUIN.v * S - HAt(RUIN.u * S, RUIN.v * S) * KZ - 50)];
  return { crow, pix, wpx, windows: WINDOWS.slice(), chim: CHIMNEYS.slice(), banners: BANNERS.slice(), lamps: LAMPS.slice(), sun: SUN };
}
// ---------------------------------------------------------------- the living loop
const put = (d, x, y, c, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = lerp(d[o], c[0], a); d[o + 1] = lerp(d[o + 1], c[1], a); d[o + 2] = lerp(d[o + 2], c[2], a); };
function animate(d, B, f) {
  SUN = B.sun;
  const ph = f / FRAMES;
  // water: flow dashes slide downstream (one period per loop), surf pulses on the firth's strand
  const wp = B.wpx;
  for (let k = 0; k < wp.length; k += 5) {
    const idx = wp[k], wk = wp[k + 1], dd = wp[k + 2], s = wp[k + 3], wy = wp[k + 4], x = idx % W, y = (idx / W) | 0;
    if (wk === 6) {          // falls and rapids: white streaks running down the screen
      const pos = ((wy * 0.7 - ph * 12 * 2 + hash(x, 7) * 12 + s * 0.1) % 12 + 12) % 12;
      if (pos < 3) put(d, x, y, [244, 250, 248], 0.75);
    } else if (wk === 1 || wk === 4) {
      const lane = Math.round(dd * 2.2), per = 12, spd = s >= 70 && s < 400 ? 1 : 2, pos = ((s * 1.6 - ph * per * spd + lane * 3.7 + hash(lane, 3) * per) % per + per) % per;
      if (pos < (wk === 4 ? 1.6 : 2.2) && hash(lane, (s * 1.6 / per) | 0) > 0.45 && dd > 0.6) put(d, x, y, [190, 222, 218], wk === 4 ? 0.55 : 0.4);
      if (wk === 4 && dd < 0.5 && ((s * 3 - f) & 7) === 0) put(d, x, y, [230, 240, 236], 0.6);
    } else if (wk === 2) {
      if (dd < 2.6) {
        const wave = (dd * 1.1 + ph * 3) % 1;
        if (wave < 0.28) put(d, x, y, [236, 242, 238], (1 - dd / 2.6) * 0.85);
      } else if (((x + y * 3 + f * 2) % 37) === 0 && hash(x >> 3, y >> 2) > 0.6) put(d, x, y, [170, 206, 206], 0.6);
    }
  }
  // a cloud shadow drifting east: it thickens in and thins out over the loop, so the loop never jumps
  const cfade = Math.sin(Math.PI * ph) ** 2, ccx = 300 + f * 9, ccy = 330;
  if (cfade > 0.05) for (let y = ccy - 70; y < ccy + 70; y++) for (let x = ccx - 150; x < ccx + 150; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const r = ((x - ccx) / 150) ** 2 + ((y - ccy) / 70) ** 2 + (fbm(x / 30, y / 20, 2) - 0.5) * 0.7;
    if (r < 1 && bay(x, y) < (0.55 * (1 - r) + 0.2) * cfade) { const o = (y * W + x) * 4; d[o] *= 0.84; d[o + 1] *= 0.85; d[o + 2] *= 0.9; }
  }
  // chimney smoke: about one house in six, plus the citadel and the port. Puffs 3x3, 4x4, 5x4 in two solid
  // tones, all drifting east as they rise; never fainter than 70%
  const SM_L = SUN.warm ? [232, 206, 186] : [214, 212, 206], SM_D = SUN.warm ? [176, 150, 146] : [160, 158, 158];
  for (let c = 0; c < B.chim.length; c++) {
    const [cx, cy, force] = B.chim[c];
    if (!force && hash(c, 3) > 0.17) continue;
    for (let k = 0; k < 3; k++) {
      const a = (ph + k / 3 + hash(c, 1) / 3) % 1, pw = a < 0.33 ? 3 : a < 0.66 ? 4 : 5, phh = a < 0.33 ? 3 : 4;
      const x0 = Math.round(cx + a * 10 - pw / 2), y0 = Math.round(cy - 3 - a * 15);
      for (let yy = 0; yy < phh; yy++) for (let xx = 0; xx < pw; xx++) {
        if ((xx === 0 || xx === pw - 1) && (yy === 0 || yy === phh - 1) && pw > 3) continue;   // round the corners
        put(d, x0 + xx, y0 + yy, xx + yy < (pw + phh) / 2 ? SM_L : SM_D, 0.82);
      }
    }
  }
  // the beacon's fire and its glow
  for (const [lx, ly, small] of B.lamps) {
    if (small) { const on = SUN.lamps || hash(f, 5) > 0.5; put(d, lx, ly, on ? [255, 222, 120] : [190, 120, 60], 1); put(d, lx - 1, ly, [255, 170, 80], 0.6); put(d, lx + 1, ly, [255, 170, 80], 0.6);
      if (SUN.lamps) for (let yy = -5; yy <= 5; yy++) for (let xx = -7; xx <= 7; xx++) { const rr = (xx / 7) ** 2 + (yy / 5) ** 2; if (rr < 1 && bay(lx + xx, ly + yy) < (1 - rr) * 0.4) put(d, lx + xx, ly + yy, [255, 190, 110], 0.25); } continue; }
    for (let k = 0; k < 9; k++) { const fx = lx - 2 + (k % 5), fy = ly - 1 - ((k * 7 + f) % 4) - (k > 4 ? 1 : 0); put(d, fx, fy, hash(k, f) > 0.5 ? [255, 210, 90] : [240, 110, 40], 0.95); }
    for (let yy = -9; yy <= 9; yy++) for (let xx = -12; xx <= 12; xx++) { const r = (xx / 12) ** 2 + (yy / 9) ** 2; if (r < 1 && bay(lx + xx, ly + yy) < (1 - r) * 0.45) put(d, lx + xx, ly + yy, [255, 170, 80], 0.25); }
    for (let k = 0; k < 3; k++) { const a = (ph + k / 3) % 1; put(d, lx + a * 6, ly - 6 - a * 14, [120, 110, 110], 0.5 * (1 - a)); put(d, lx + a * 6 + 1, ly - 6 - a * 14, [120, 110, 110], 0.4 * (1 - a)); }
  }
  // banners on the citadel and the spire: blue with the gold crown, the fly flutters
  for (const [bx, by, big] of B.banners) {
    for (let y = by - 7; y < by; y++) put(d, bx, y, [60, 44, 40], 1);
    const L = big === 2 ? 6 : 4;
    for (let x = 1; x <= L; x++) for (let y = 0; y < 3; y++) {
      const wave = Math.round(Math.sin(x * 1.3 - ph * 6.283 * 2) * 0.6);
      put(d, bx + x, by - 7 + y + wave, (y === 1 && x > 1 && x < L) ? BANNER_GOLD : BANNER_BLUE, 1);
    }
  }
  // lit windows at a low sun: 2x2 bright yellow, one orange pixel beside or below, no soft glow
  if (SUN.lamps) for (let k = 0; k < B.windows.length; k++) {
    const [x, y] = B.windows[k];
    if (hash(k, 9) > 0.25 + 0.4 * (1 - SUN.lamps)) {
      const dim = hash(k, f >> 2) > 0.93, c = dim ? [240, 176, 80] : [255, 216, 112];
      put(d, x, y, c); put(d, x + 1, y, c); put(d, x, y + 1, c); put(d, x + 1, y + 1, c);
      if (k & 1) put(d, x + 2, y + 1, [232, 132, 56]); else put(d, x + 1, y + 2, [232, 132, 56]);
    }
  }
  // rooks over the Chase, crows over the ruin, lapwings over the fen
  const flock = (cx, cy, rx, ry, n, col, spd) => {
    for (let k = 0; k < n; k++) {
      const a = ph * 6.283 * spd + k * 0.55, x = cx + Math.cos(a) * rx + hash(k, 1) * 10, y = cy + Math.sin(a) * ry + hash(k, 2) * 8, up = ((f + k) & 2) === 0;
      put(d, x, y, col); put(d, x - 1, y - (up ? 1 : 0), col); put(d, x + 1, y - (up ? 1 : 0), col);
      if (up) { put(d, x - 2, y - 1, col, 0.8); put(d, x + 2, y - 1, col, 0.8); }
    }
  };
  flock(330, 30, 40, 14, 6, [34, 26, 32], 1);
  flock(B.crow[0], B.crow[1], 16, 7, 4, [30, 22, 28], -1);
  flock(830, 330, 36, 12, 5, [232, 232, 226], 1);
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  let B = cache.get(sun);
  if (!B) { B = build(sun); cache.set(sun, B); }
  const img = new ImageData(new Uint8ClampedArray(B.pix), W, H);
  animate(img.data, B, frame % FRAMES);
  cv.getContext("2d").putImageData(img, 0, 0);
}

export const note =
  "ROUND 4, piece 10 (art/briefs/worldmap-patches-r4.md): the Crownlands' farm heart, layout-final x 810-1050, y 790-950 " +
  "(the brief's window nudged 30 west and 30 south). Wealdstow, a market village built along the King's Road, every house " +
  "at the head of its croft (garden, orchard or paddock) running back to a hedge, a green with the market cross, well and " +
  "trough, the inn on the mill lane's corner. Wealdstow Abbey in its walled close: the slate church with its crossing " +
  "tower, the cloister round its garth, the abbot's lodging, the great tithe barn, the gatehouse on its lane, an orchard. " +
  "The King's Road comes up from the fen at the Throne of Dust, turns at the crossroads and runs north through the street " +
  "and the King's Chase toward Kingshold, south past the Muster. The Wealdbrook rises at a spring under the Chase, takes a " +
  "side burn in a Y, turns the mill at its weir, runs under the mill lane's bridge and fills the Muster Tanks, two " +
  "stone-lined tanks stepping down by a chute, whose overflow leaves west for the Ald. Big hedged fields of stubble, " +
  "plough and winter green; an old march keep in ruin on its knoll by the border; east, the land goes over to rush " +
  "pasture and fen with no line, the Dust Mere fed by a fen burn and draining to the Wend. Late autumn, the Crownlands' look.";
