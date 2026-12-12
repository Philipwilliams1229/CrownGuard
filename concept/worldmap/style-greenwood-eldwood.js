// ============ World map rework, close-up patch 8: THE ELDWOOD INTERIOR and WOLFRUN (summer), on layout L ============
// Brief: art/briefs/worldmap-patches-r4.md, piece 8. A 240 x 160-unit piece of layout-final.js, drawn at 4 art px a
// unit (960 x 640): the window x 260..500, y 930..1090 (as briefed, not nudged). Base: style-greenwood-r2.js (the
// approved Greenwood look: palette, water, road, houses, trees, light, suns and helpers copied unchanged); only the
// geography and the places are new.
// What layout-final puts here: the Wolfrun rising at (335,1000) and running west out of the patch to its mouth;
// Thistlewood over the north-west, Brackenholt over the south-east (one old forest here, deep and dark between its
// clearings); Aldwin's Tower (ruin) at (470,985). No level stop falls inside the window (Wolfrun's stop is 45 units
// west, the Barrowfields' 25 south, Thistlecrag's 70 west): the road through the wood is the one that links them.
// LIBERTIES: the Wolfrun's source is drawn as a woodland tarn at (364,992) (layout: 335,1000), fed by a glade spring's
// beck, so the river has a source you can see and its bridge town has room; the layout may follow.
//
// How it is built (as the base): every pixel is painted from fields (height, water kind, distance to water, wood
// depth), then sprites (crowns, houses, crags, the tower) are sculpted in local grids with the tinted one-pixel line
// and stamped in y order; cast shadows are a ray march over height + an occluder map, then one grade pass sets the
// hour. The still is baked once per sun (cached); a frame only stamps the living bits over a copy of it.

export const FRAMES = 16;
export const note =
  "Deep in the Greenwood's old forest on layout L, summer: the Wolfrun rising from a woodland tarn and running west, " +
  "the woodcutters' hamlet at Wolfrun Bridge (a sawmill on its weir, an alehouse at the bridge, cottages down the " +
  "forest road with their crofts, two assart fields cut from the wood), a forester's croft and the charcoal burners' " +
  "hearths along the east road, a deer glade whose spring feeds the tarn, and Aldwin's Tower, a gutted round tower " +
  "on its knoll in the east with a tree growing inside. Living: the river's flow, the mill wheel, chimney and " +
  "charcoal smoke, deer grazing, crows over the tower, rooks over Thistlewood, a cloud shadow. Golden hour: a warm " +
  "rake from the west, long shadows east off the wood's edges, lit windows.";

const U = 4, W = 960, H = 640, N = W * H;
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const norm3 = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
const frac = (v) => v - Math.floor(v);

// ---------- noise ----------
function h2(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vn(x, y, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, s = 0, o = 4) {
  let t = 0, a = 0.5, f = 1, n = 0;
  for (let i = 0; i < o; i++) { t += a * vn(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; }
  return t / n;
}
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

// ---------- colour ----------
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const R = (...a) => a.map(hx);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const pick = (ramp, v, x, y) => { // FLAT stepped tones: a tone holds, then a 2-px ordered seam to the next
  const n = ramp.length, f = clamp(v) * (n - 1), fl = Math.floor(f), r = f - fl;
  const i = r < 0.4 ? fl : r > 0.6 ? fl + 1 : fl + (bay(x, y) < (r - 0.4) / 0.2 ? 1 : 0);
  return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
};
// water: flat bands by distance from land, wavy joins, at most a 2-px ordered seam
const band = (d, x, y, T, wob = 0) => { const dw = d + wob; let b = 0; for (const t of T) if (dw > t + (bay(x, y) - 0.5) * 1.6) b++; return b; };
const SEA5 = R("#e6f5ec", "#8fd4c4", "#4daeae", "#2d7d99", "#1f4a6c");
const RIV3 = R("#9ad4c6", "#4f9eac", "#347f98");
const FEN3 = R("#9cc6b6", "#5a9494", "#3e727c");
const LAKE3 = R("#86c4b6", "#4a90a0", "#2e6a86");
const MEAD3 = R("#467a31", "#558d38", "#68a043", "#7fb04c");
const INK = hx("#241a26");

const MEADOW = R("#34562a", "#426e2f", "#528334", "#63983b", "#78aa47", "#91bc58", "#abcc70");
const LUSH = R("#2d5027", "#38662c", "#467a31", "#558d38", "#68a043");
const WETM = R("#304b2b", "#3c5b30", "#4b6c35", "#5b7d3c", "#6d8e46", "#829f54");
const REED = R("#33452a", "#435a2f", "#566f36", "#6c8340", "#86954c", "#a3a65c", "#c0b878");
const REEDH = R("#5a4a34", "#74603e", "#8e784c", "#a8915e");
const SAND = R("#9a8358", "#b19868", "#c6ad7a", "#d8c18e", "#e6d3a4", "#f1e4bf");
const WSAND = R("#76694f", "#8b7d60", "#a09272", "#b4a684", "#c4b796");
const MUD = R("#5c5544", "#6e6652", "#817862", "#948a72", "#a89e86");
const ROCK = R("#342f30", "#4b4543", "#635b56", "#7d746b", "#988e82", "#b3a998", "#cdc4b0");
const DIRT = R("#6a4f34", "#80623e", "#987850", "#ae8e62", "#c3a477", "#d5b98d");
const FLOOR = R("#14261a", "#1b3120", "#243f26");
const HEDGE = R("#1b351c", "#24441f", "#2f5525", "#3c682c", "#4e7d35");
const WHEAT = R("#8a6e2e", "#a38538", "#bb9c44", "#cfb257", "#dfc66f", "#ebd78d");
const BARLEY = R("#68772f", "#7f8e38", "#96a444", "#acb654", "#c1c76a");
const HAY = R("#778a3e", "#8da04a", "#a3b25a", "#b8c46e", "#cad484");
const FALLOW = R("#5a4630", "#6e5738", "#836843", "#977a50", "#a98c60");
const SEA = R("#a8e2ce", "#82d0c2", "#5bbab6", "#3f9eab", "#2f819b", "#27698a", "#22547a", "#1e456b", "#1a395d");
const RIVER = R("#8ccdc0", "#66b4b4", "#4a9ca8", "#37829a", "#2d6c89");
const LAKE = R("#80c0b4", "#5aa2a6", "#418699", "#326d88", "#295a75", "#234b66");
const FEN = R("#88b8aa", "#68a09a", "#4f878a", "#3f707a", "#345d6a");
const FACE = R("#3f2e1f", "#553f27", "#6e5434", "#87693f");
const TILE = R("#57241e", "#763125", "#95422f", "#b3583a", "#cb7656", "#de9878");
const THATCH = R("#5a4425", "#74572d", "#8f6e37", "#a88645", "#c09f5b", "#d4b876");
const SLATE = R("#33344a", "#45485f", "#595e76", "#71788e", "#8c94a6");
const WALL = R("#968669", "#b3a17e", "#cdbd98", "#e2d4af", "#efe5c8");
const STONE = R("#5e5758", "#776e6c", "#908680", "#a99e94", "#c1b7a8", "#d6ccbc");
const BARK = R("#2e2117", "#45321f", "#5e462c");
const TIMBER = R("#3a291b", "#523b27", "#6c5134", "#866942");

const OAK = { p: R("#1f3c1e", "#2b5225", "#3a692d", "#4d8236", "#669c41", "#85b552", "#a6ca68") };
const BEECH = { p: R("#28461f", "#376027", "#4b7a2e", "#629436", "#7eae42", "#9dc556", "#bcd676") };
const OLD = { p: R("#122a19", "#1a3820", "#244826", "#2f5a2d", "#3e6e34", "#53853e", "#6b9b4b") };
const ALDER = { p: R("#223b26", "#2f4f30", "#3f653b", "#537c47", "#6b9356", "#86aa68") };
const WILLOW = { p: R("#344f2e", "#45663a", "#5a7f48", "#719858", "#8cb06a", "#a8c480") };
const YEW = { p: R("#0f2218", "#16301d", "#1f3f24", "#2a502b", "#386334") };

// ---------- the suns ----------
const SUNS = {
  noon: { L: norm3(-0.45, -0.6, 0.66), tone: null },
  golden: { L: norm3(-0.94, -0.16, 0.3), tone: "amber" },
  sunrise: { L: norm3(0.94, -0.16, 0.3), tone: "rose" },
};


// ---------- the country, in units (0..240 x 0..160 = L's x 260..500, y 930..1090) ----------
// the forest road: from Thistlecrag (west) down over the Thistle beck, through Wolfrun Bridge, south to the
// Barrowfields; the east road from the hamlet's green past the charcoal hearths and the forester's croft
const ROAD_M = [[-8, 27], [4, 29], [18, 32], [32, 36], [46, 40], [57, 45.5], [65, 53], [68.6, 61], [69, 68], [69, 75.5], [69, 83], [68.6, 93],
  [67.8, 103], [67, 112], [64.6, 126], [61.6, 140], [59.2, 154], [58, 167]];
const ROAD_E = [[67, 112], [80, 115.2], [96, 114.6], [112, 118], [128, 118], [144, 113], [160, 107], [176, 101], [192, 97.5], [208, 95.5],
  [226, 93], [248, 91]];
const RIVERS = [ // pts, w (units); 3 = river
  { id: 0, k: 3, w: 3.4, src: 1, pts: [[101.6, 63.3], [96.5, 66], [90.5, 69.4], [84.5, 71.6], [78.5, 73.6], [73, 74.8], [69, 75.2], [65, 75.5], [60, 76.6],
    [54.5, 79.4], [49.8, 84.2], [43.5, 88.6], [35.5, 90.4], [27.5, 92.4], [19.5, 96.8], [11.5, 101.4], [3, 104.4], [-8, 106.4]] }, // the Wolfrun
  { id: 1, k: 3, w: 1.3, src: 1, pts: [[53.2, 21.2], [50.6, 27], [52.4, 34], [50.4, 41], [51.6, 49], [48.6, 57], [49.4, 65], [46.8, 72],
    [47.6, 79], [49.4, 84.4]] }, // the Thistle beck: a spring under the crags, down through Thistlewood to the Wolfrun
  { id: 2, k: 3, w: 1.1, src: 1, pts: [[149.2, 50.4], [143, 53.6], [136, 55], [129, 57.8], [121.5, 57.4], [114.5, 59.8], [108.2, 61.6]] }, // the glade spring's beck into the tarn
];
const TARN = [104.6, 62.2, 4.6, 2.9]; // the Wolfrun's source: a woodland tarn, the beck in at its east end, the river out at its west
const SPRINGS = [[53.2, 21.2], [149.2, 50.4], [110.5, 57.4]]; // the third a seep above the tarn
const FORKS = [[46.8, 87.2, 1.2, 0.6], [18.2, 98.3, 1.4, 0.62]]; // a gravel bar below the beck's join, a point bar in the bend
const BRIDGE_X = 69; // where the forest road crosses the Wolfrun (the road runs straight N-S over it)
const LANES = [ // lanes, tracks and rides, 1.5 px either side
  [[69, 67.2], [65.5, 67.6], [62, 69.2], [60.4, 71]], // to the sawmill's door
  [[67.8, 103.4], [62.6, 103.2], [57.6, 101.8]], // into the west assart
  [[128, 118], [130.6, 124], [133.6, 129.4]], // to the charcoal hearths
  [[192, 97.5], [195.6, 90], [200.6, 82], [205.4, 75.2], [209.4, 70.4]], // up Aldwin's knoll to the tower
  [[176, 101], [178, 106.8]], // the forester's croft
  [[69, 66.4], [78, 64.4], [88, 62.8], [96.4, 58.6], [101, 55.4], [112, 52.4], [126, 49.6], [139, 47], [146, 45.6]], // the ride by the tarn to the deer glade
];
const OPEN = [ // clearings in the wood (units): ellipses, ragged by noise
  [70.5, 96, 15, 24], [58, 71.5, 13.5, 8], [214.5, 61.5, 15.5, 12.5], [205.5, 73.5, 8.5, 6], [224, 70, 7, 5], [136.5, 133, 10, 7], [180, 110, 10, 7.5], [150, 45.5, 11.5, 8], [104.5, 61, 9.5, 6.8],
  [30, 140, 4, 2.8], [119, 84, 3.4, 2.4], [201, 136, 4, 2.8], [162, 19, 3.6, 2.6], [22, 60, 3.2, 2.4], [230, 120, 3.4, 2.4], // tree-fall gaps
];
const FARMS = [ // outline (units), plot size along / across, turn (rad); the hamlet's two assarts, hedged out of the wood
  { p: [[30, 96.5], [59, 95], [59.6, 130], [31, 131]], su: 15, sv: 12.5, a: 0.05 },
  { p: [[81.5, 82.5], [101, 81.5], [102, 109.5], [82, 110.5]], su: 10, sv: 14, a: -0.04 },
];
const KNOLL = [213, 63], HEARTH = [136.5, 133], GLADE = [150, 45.5], GREEN = [74.6, 109.6];
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
function openK(xu, yu) { // > 0 inside a clearing (the wood's ragged edge)
  let o = -9;
  for (const [cx, cy, rx, ry] of OPEN) o = Math.max(o, 1 - Math.hypot((xu - cx) / rx, (yu - cy) / ry));
  for (const F of FARMS) if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => inPoly(F.p, xu + a, yu + b))) o = Math.max(o, 0.3);
  return o + (fbm(xu * 0.06, yu * 0.06, 9, 3) - 0.5) * 1.0 + (fbm(xu * 0.2, yu * 0.2, 10, 2) - 0.5) * 0.34;
}
const inStop = (x, y, r = 7) => Math.hypot((x - KNOLL[0]) / 9, (y - KNOLL[1]) / 7) < 1; // the tower's own ground: no tree on it

// note 9: what stands in the water is shaped by the flow: a blunt head upstream, a tail tapering away downstream,
// a ragged edge (e < 1 inside; u along the flow, v across it). raw = no ragged noise (for the light).
function isleE(xu, yu, s, raw) {
  const px = xu - s.x, py = yu - s.y, u = px * s.dx + py * s.dy, v = -px * s.dy + py * s.dx + Math.sin(u * 1.9 + s.x) * s.R * 0.16;
  let e;
  if (u < 0) e = Math.hypot(u / s.a, v / s.R);
  else { const wu = s.R * Math.pow(Math.max(0, 1 - u / s.b), s.p || 0.75); e = wu > 0.02 ? Math.max(Math.abs(v) / wu, u / s.b) : 9; }
  if (!raw) e += (vn(xu * 2, yu * 2, s.seed) - 0.5) * (s.sea ? 0.6 : 0.36) + (vn(xu * 5, yu * 5, s.seed + 1) - 0.5) * 0.16;
  return { e, u, v };
}
function isleLit(s, xu, yu, L) { // the bar's own slope against the sun: > 0 lit, < 0 shaded
  const d = 0.25, ex = isleE(xu + d, yu, s, 1).e - isleE(xu - d, yu, s, 1).e, ey = isleE(xu, yu + d, s, 1).e - isleE(xu, yu - d, s, 1).e;
  const n = norm3(ex * 1.6, ey * 1.6, 1);
  return n[0] * L[0] + n[1] * L[1] + n[2] * L[2] - L[2];
}
function isleAt(G, xu, yu) { let best = null, be = 9; for (const s of G.isles) { if (Math.abs(xu - s.x) > s.b * 2 + s.R + 2 || Math.abs(yu - s.y) > s.b * 2 + s.R + 2) continue; const o = isleE(xu, yu, s); if (o.e < be) { be = o.e; best = [s, o]; } } return best; }
function isleTop(s, o, x, y, xu, yu, L) { // the bar itself: a wet dark rim, lit and shaded flanks, a top that says what it is
  const e = o.e, lit = isleLit(s, xu, yu, L), side = lit > 0.05 ? 2 : lit < -0.05 ? 0 : 1;
  if (s.sea) { // a sand shoal: wet rim, ripples across its back
    if (e > 0.8) return WSAND[3];
    if (side === 1 && Math.abs(frac((o.u + (vn(x / 3, y / 3, s.seed) - 0.5) * 0.3) * 1.6) - 0.5) < 0.08) return WSAND[4];
    return [WSAND[4], SAND[4], SAND[5]][side];
  }
  if (e > 0.78) return h2(x, y, 455) > 0.7 ? MUD[1] : WSAND[1];
  if (s.grass && e < 0.6 && o.u > -s.a * 0.3) return h2(x, y, 452) > 0.72 ? REED[1 + side] : [REED[2], REED[3], REED[5]][side];
  if (h2(x, y, 451) > 0.8) return side === 2 ? STONE[4] : side === 0 ? STONE[0] : STONE[2]; // a stone in the shingle
  return [WSAND[2], SAND[2], SAND[4]][side];
}
function isleLand(G, x, y, xu, yu, L) { const h = isleAt(G, xu, yu); return h ? isleTop(h[0], h[1], x, y, xu, yu, L) : SAND[2]; }
function isleWater(G, c, k, x, y, xu, yu, L) { // the shallows round it, the foam collar at its head, the wake off its tail
  const h = isleAt(G, xu, yu); if (!h) return c;
  const [s, o] = h, pale = k === 1 || k === 2 ? SEA5[1] : k === 3 ? RIV3[0] : FEN3[0];
  if (o.e < 1) return isleTop(s, o, x, y, xu, yu, L);
  if (o.u < 0 && o.e < 1.16 && h2(x, y, 453) > 0.35) return k === 1 || k === 2 ? SEA5[0] : hx("#c6ece2");
  if (o.e < 1.22) return pale;
  if (o.e < 1.45) return (x + y) & 1 ? pale : c;
  const t = o.u - s.b * 0.6;
  if (t > 0 && t < s.b) { const off = Math.abs(Math.abs(o.v) - (s.R * 0.5 + t * 0.4)); if (off < 0.13 && h2(x, y, 456) > 0.25) return mix(pale, c, 0.35); }
  return c;
} // the reed island between the two western channels // small bars in the Y of a split or a join

function cat(pts, step = 6) { // Catmull-Rom through the points (open)
  const n = pts.length, P = (i) => pts[Math.max(0, Math.min(n - 1, i))], out = [];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < step; k++) {
      const t = k / step, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(pts[n - 1]); return out;
}
function interp(P, x) {
  for (let i = 0; i < P.length - 1; i++) if (x <= P[i + 1][0]) {
    let t = (x - P[i][0]) / (P[i + 1][0] - P[i][0]); t = t * t * (3 - 2 * t);
    return P[i][1] + (P[i + 1][1] - P[i][1]) * t;
  }
  return P[P.length - 1][1];
}

// ---------- distance transform (chamfer, px) ----------
function dist(feature) {
  const d = new Float32Array(N); const BIG = 1e6;
  for (let i = 0; i < N; i++) d[i] = feature[i] ? 0 : BIG;
  const A = 1, D = 1.4142;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; let v = d[i]; if (!v) continue;
    if (x > 0) v = Math.min(v, d[i - 1] + A);
    if (y > 0) { v = Math.min(v, d[i - W] + A); if (x > 0) v = Math.min(v, d[i - W - 1] + D); if (x < W - 1) v = Math.min(v, d[i - W + 1] + D); }
    d[i] = v;
  }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
    const i = y * W + x; let v = d[i]; if (!v) continue;
    if (x < W - 1) v = Math.min(v, d[i + 1] + A);
    if (y < H - 1) { v = Math.min(v, d[i + W] + A); if (x < W - 1) v = Math.min(v, d[i + W + 1] + D); if (x > 0) v = Math.min(v, d[i + W - 1] + D); }
    d[i] = v;
  }
  return d;
}
// polyline raster: nearest distance, along-length and signed lateral offset (px), within `pad`
function lineField(ptsU, pad, D, S, LAT, ID, id) {
  const P = cat(ptsU).map(([x, y]) => [x * U, y * U]);
  let s0 = 0;
  for (let k = 0; k < P.length - 1; k++) {
    const [ax, ay] = P[k], [bx, by] = P[k + 1], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2);
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - pad)), x1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + pad));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - pad)), y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + pad));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2);
      const qx = ax + t * dx, qy = ay + t * dy, d = Math.hypot(px - qx, py - qy), i = y * W + x;
      if (d < D[i]) { D[i] = d; if (S) { S[i] = s0 + t * l; LAT[i] = ((px - ax) * dy - (py - ay) * dx) / l; if (ID) ID[i] = id; } }
    }
    s0 += l;
  }
  return s0;
}

// =============== the geography: built once ===============
let GEO = null;
function buildGeo() {
  const kind = new Uint8Array(N); // 0 land, 3 river, 4 tarn
  const bar = new Uint8Array(N), plank = new Uint8Array(N); // plank: the road's footbridge over the Thistle beck
  const rD = new Float32Array(N).fill(1e9), rS = new Float32Array(N), rLat = new Float32Array(N), rId = new Uint8Array(N);
  const rLen = RIVERS.map((r) => lineField(r.pts, r.w * U / 2 + 14, rD, rS, rLat, rId, r.id));
  const roadD = new Float32Array(N).fill(1e9);
  lineField(ROAD_M, 16, roadD); lineField(ROAD_E, 16, roadD);
  const laneD = new Float32Array(N).fill(1e9);
  for (const l of LANES) lineField(l, 6, laneD);

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = (x + 0.5) / U, yu = (y + 0.5) / U;
    let k = 0;
    if (Math.hypot((xu - TARN[0]) / TARN[2], (yu - TARN[1]) / TARN[3]) + (fbm(xu * 0.4, yu * 0.4, 14, 2) - 0.5) * 0.4 < 1) k = 4;
    if (k === 0 && rD[i] < 1e8) {
      const r = RIVERS[rId[i]], prog = clamp(rS[i] / rLen[rId[i]]);
      const srcK = 0.28 + 0.72 * sstep(0, r.id === 0 ? 0.12 : 0.4, prog);
      const hw = srcK * r.w * U / 2 * (1 + 0.3 * prog) + (vn(rS[i] / 14, r.id, 31) - 0.5) * 1.5;
      if (rD[i] < hw) k = 3;
      if (k === 3 && r.id === 1 && roadD[i] < 7.5) { k = 0; plank[i] = 1; }
    }
    kind[i] = k;
  }
  // the bars (note 9): flow-shaped, the flow read off the river line's own run
  const isles = [];
  FORKS.forEach(([fx, fy, rx, ry], q) => {
    const cx = Math.round(fx * U), cy = Math.round(fy * U), i0 = cy * W + cx, id = rId[i0];
    let dx = -1, dy = 0;
    const ok = (j) => rD[j] < 1e8 && rId[j] === id;
    if (ok(i0 + 4) && ok(i0 - 4) && ok(i0 + 4 * W) && ok(i0 - 4 * W)) { const gx = rS[i0 + 4] - rS[i0 - 4], gy = rS[i0 + 4 * W] - rS[i0 - 4 * W], l = Math.hypot(gx, gy); if (l > 0) { dx = gx / l; dy = gy / l; } }
    isles.push({ x: fx, y: fy, dx, dy, a: rx * 0.75, b: rx * 1.9, R: ry * 1.3, seed: 460 + q, grass: false });
  });
  const isleNear = new Uint8Array(N), isleHead = [];
  for (const s of isles) {
    const ext = s.b * 2 + s.R + 2;
    for (let y = Math.max(0, Math.floor((s.y - ext) * U)); y <= Math.min(H - 1, (s.y + ext) * U); y++) for (let x = Math.max(0, Math.floor((s.x - ext) * U)); x <= Math.min(W - 1, (s.x + ext) * U); x++) {
      const i = y * W + x; if (!kind[i]) continue;
      const o = isleE(x / U, y / U, s);
      if (o.e < 1) { bar[i] = 3; continue; }
      if (o.e < 1.5) isleNear[i] = 1; else if (o.u > s.b * 0.5 && o.u < s.b * 1.7 && Math.abs(o.v) < s.R + s.b) isleNear[i] = 2;
      if (o.u < 0 && o.e >= 1 && o.e < 1.16) isleHead.push(i);
    }
  }
  for (let i = 0; i < N; i++) if (bar[i]) kind[i] = 0;

  const water = new Uint8Array(N), land = new Uint8Array(N);
  for (let i = 0; i < N; i++) { water[i] = kind[i] ? 1 : 0; land[i] = kind[i] ? 0 : 1; }
  const dW = dist(land), dL = dist(water), dS = new Float32Array(N).fill(1e6), wet = new Float32Array(N);

  // height (px of rise): a long fall to the south-west, Aldwin's knoll, the crag ridge, the spring hill; valleys at the water
  const Hh = new Float32Array(N), OK = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    OK[i] = openK(xu, yu);
    if (kind[i] || bar[i]) continue;
    const g = (cx, cy, rx, ry) => Math.exp(-(((xu - cx) / rx) ** 2 + ((yu - cy) / ry) ** 2) / 2);
    let h = 12 * clamp(1 - yu / 170) * clamp(0.3 + xu / 200) + 12 * fbm(xu * 0.03, yu * 0.03, 61, 4);
    h += 30 * g(KNOLL[0], KNOLL[1] + 1, 11, 9) + 16 * g(172, 72, 15, 6) + 14 * g(54, 18, 12, 9) + 8 * g(104, 54, 10, 5);
    h += 5 * fbm(xu * 0.1, yu * 0.1, 62, 3);
    h *= 0.35 + 0.65 * sstep(0, 44, dL[i]);
    Hh[i] = h;
  }
  const Hs = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += Hh[yy * W + xx]; n++;
    }
    Hs[y * W + x] = s / n;
  }
  for (let i = 0; i < N; i++) if (kind[i]) Hs[i] = 0;

  // the wood: everywhere but the clearings, roads, rides, the water's banks and the springs; deeper = darker, older
  const open = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || plank[i] || OK[i] > 0 || roadD[i] < (3.7 + (vn(x / 11, y / 11, 531) - 0.5) * 1.4) * U || laneD[i] < 2 * U || dL[i] < 5 || SPRINGS.some(([sx, sy]) => Math.hypot(xu - sx, yu - sy) < 4.5)) open[i] = 1;
  }
  const dO = dist(open), woodK = new Float32Array(N);
  for (let i = 0; i < N; i++) if (!open[i]) woodK[i] = 0.11 + 0.6 * clamp(dO[i] / 64);

  // fields: the assarts' plots on a slightly warped grid turned to their bounding road; a plot belongs to the farm
  // when its centre is inside the farm's outline, so the farm's outer edge is its plots' own hedged edges; a plot cut
  // below half its size (or thinner than 40 x 32 px) is dropped to meadow, so no sliver is left
  const fieldId = new Int16Array(N).fill(-1), hedge = new Uint8Array(N);
  const R2 = rng(5), crops = [];
  for (let n = 0; n < 400; n++) { const r = R2(); crops.push({ c: r < 0.2 ? 0 : r < 0.42 ? 1 : r < 0.72 ? 2 : r < 0.88 ? 3 : 4, a: R2() * Math.PI, t: R2() }); }
  const cellOf = new Int32Array(N).fill(-1), cellA = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 12 || laneD[i] < 6 || dL[i] < 6 || Math.hypot((xu - GREEN[0]) / 7, (yu - GREEN[1]) / 5) < 1) continue;
    const wx = xu + (vn(xu * 0.05, yu * 0.05, 16) - 0.5) * 3, wy = yu + (vn(xu * 0.05, yu * 0.05, 17) - 0.5) * 3;
    for (let f = 0; f < FARMS.length; f++) {
      const Fm = FARMS[f], cs = Math.cos(Fm.a), sn = Math.sin(Fm.a);
      const u = (wx * cs + wy * sn) / Fm.su, gu = Math.floor(u), v = (-wx * sn + wy * cs) / Fm.sv + h2(gu, f, 18) * 0.6, gv = Math.floor(v);
      const cu = (gu + 0.5) * Fm.su, cv = (gv + 0.5 - h2(gu, f, 18) * 0.6) * Fm.sv, cx = cu * cs - cv * sn, cy = cu * sn + cv * cs;
      if (!inPoly(Fm.p, cx, cy)) continue;
      const key = f * 1000000 + (gu + 500) * 1000 + (gv + 500);
      cellOf[i] = key; const e = cellA.get(key) || { n: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1, nom: Fm.su * Fm.sv * U * U };
      e.n++; e.x0 = Math.min(e.x0, x); e.x1 = Math.max(e.x1, x); e.y0 = Math.min(e.y0, y); e.y1 = Math.max(e.y1, y); cellA.set(key, e);
      if (Math.min(frac(u), 1 - frac(u)) * Fm.su < 0.42 || Math.min(frac(v), 1 - frac(v)) * Fm.sv < 0.42) hedge[i] = 1;
      break;
    }
  }
  const okC = (key) => { const e = cellA.get(key); return e && e.n > 0.5 * e.nom && e.x1 - e.x0 >= 40 && e.y1 - e.y0 >= 32; };
  for (let i = 0; i < N; i++) {
    const key = cellOf[i]; if (key < 0) continue;
    if (!okC(key)) { hedge[i] = 0; continue; }
    fieldId[i] = (Math.imul(key, 2654435761) >>> 0) % 400;
  }
  for (let pass = 0; pass < 2; pass++) { // no slivers
    for (let y = 0; y < H; y++) for (let x = 0; x < W;) {
      const f = fieldId[y * W + x]; let e = x + 1; while (e < W && fieldId[y * W + e] === f) e++;
      if (f >= 0 && e - x < 20) for (let k = x; k < e; k++) { fieldId[y * W + k] = -1; hedge[y * W + k] = 0; }
      x = e;
    }
    for (let x = 0; x < W; x++) for (let y = 0; y < H;) {
      const f = fieldId[y * W + x]; let e = y + 1; while (e < H && fieldId[e * W + x] === f) e++;
      if (f >= 0 && e - y < 16) for (let k = y; k < e; k++) { fieldId[k * W + x] = -1; hedge[k * W + x] = 0; }
      y = e;
    }
  }
  const fieldBox = new Map();
  {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (fieldId[i] < 0) continue;
      const e = fieldBox.get(cellOf[i]) || { n: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1 }; e.n++;
      e.x0 = Math.min(e.x0, x); e.x1 = Math.max(e.x1, x); e.y0 = Math.min(e.y0, y); e.y1 = Math.max(e.y1, y); fieldBox.set(cellOf[i], e);
    }
    for (let i = 0; i < N; i++) {
      if (fieldId[i] < 0) continue; const e = fieldBox.get(cellOf[i]), w = e.x1 - e.x0 + 1, h = e.y1 - e.y0 + 1;
      if (Math.max(w, h) < 52 || Math.min(w, h) < 38 || e.n < 0.45 * cellA.get(cellOf[i]).nom) { fieldId[i] = -1; hedge[i] = 0; }
    }
  }
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { // the farm's outer edge is a hedge too
    const i = y * W + x; if (fieldId[i] < 0) continue;
    if (fieldId[i - 2] < 0 || fieldId[i + 2] < 0 || fieldId[i - 2 * W] < 0 || fieldId[i + 2 * W] < 0) hedge[i] = 1;
  }
  for (let i = 0; i < N; i++) if (fieldId[i] >= 0) woodK[i] = 0;

  // the mill weir: a stone sill across the Wolfrun below the sawmill
  const wi = Math.round(58.4 * U) + Math.round(77.4 * U) * W; let wS = rS[wi];
  for (let d = 1; d < 9 && rId[wi] !== 0; d++) wS = rS[wi + d * W];
  // the bridge's span: the river's rows under the road's centre line
  let b0 = H, b1 = -1; const bx = Math.round(BRIDGE_X * U);
  for (let y = 0; y < H; y++) if (kind[y * W + bx] === 3) { b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
  GEO = { isles, isleNear, isleHead, weirS: wS, laneD, kind, bar, plank, rD, rS, rLat, rId, rLen, roadD, wet, dW, dL, dS, H: Hs, woodK, fieldId, hedge, crops, OK, span: [b0, b1], objs: null };
  GEO.objs = placeObjects(GEO);
  const flow = [], still = [];
  for (let i = 0; i < N; i++) {
    const k = kind[i];
    if (k === 3) flow.push(i);
    if (k === 4 && dW[i] >= 3 && h2(i, 0, 91) > 0.985) still.push(i);
  }
  GEO.sea = []; GEO.flow = flow; GEO.still = still;
  return GEO;
}

// =============== objects ===============
function placeObjects(G) {
  const objs = [], R3 = rng(31), occupied = [];
  const free = (x, y, r) => occupied.every(([ox, oy, or]) => Math.hypot(x - ox, y - oy) > r + or);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : (y | 0) * W + (x | 0));
  const addTree = (x, y, r, sp, o = {}) => { objs.push({ t: "tree", x, y, r, sp, o, by: y + r }); occupied.push([x, y, r * 0.8]); };

  // buildings (px). Rule: no building, yard or fence stands on a road or lane (or in water or a field); a spot that
  // does is moved to the nearest clear one beside it, never onto another building
  const LN = SUNS.noon.L, spr = (t, o, n) => t === "garden" ? gardenSprite(n, LN) : t === "well" ? wellSprite(LN) : t === "logs" ? logsSprite(LN) : t === "clamp" ? clampSprite(LN) : houseSprite({ ...o, t: t === "mill" ? "house" : t }, LN, false).s;
  const foul = (s, x, y) => {
    const x0 = x - s.ox, y0 = y - s.oy;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      if (!s.c[j * s.w + i]) continue; const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = Y * W + X; if (G.roadD[k] < 8 || G.laneD[k] < 3 || G.kind[k] || G.bar[k] || G.fieldId[k] >= 0) return true;
    }
    return false;
  };
  const clearSpot = (t, o, n, x, y, r) => {
    const s = spr(t, o, n);
    for (let d = 0; d <= 30; d++) for (let a = 0; a < Math.max(1, d * 6); a++) {
      const q = a / Math.max(1, d * 6) * Math.PI * 2, X = Math.round(x + Math.cos(q) * d), Y = Math.round(y + Math.sin(q) * d);
      if (!foul(s, X, Y) && free(X + r[0], Y + r[1], r[2])) return [X, Y];
    }
    return [x, y];
  };
  const B = (t, xu, yu, o) => { // o.g: where the croft lies ("e" behind an east-side house, "w" behind a west-side one)
    const w = o.w || 8, [x, y] = clearSpot(t, o, 0, Math.round(xu * U), Math.round(yu * U), [w / 2, -3, w * 0.8]);
    objs.push({ t, x, y, by: y, o }); occupied.push([x + w / 2, y - 3, w * 0.8]);
    if (t === "house" && !o.nog) {
      const n = x + y, gx0 = o.g === "w" ? x - 13 : x + w + 2;
      for (const dy of [3, -4]) { const [gx, gy] = clearSpot("garden", null, n + dy, gx0, y + dy, [4, -2, 6]); objs.push({ t: "garden", x: gx, y: gy, by: gy - 4, n: n + dy }); occupied.push([gx + 4, gy - 2, 6]); }
    }
  };
  const P = (t, xu, yu, r = 5) => { const [x, y] = clearSpot(t, null, 0, Math.round(xu * U), Math.round(yu * U), [0, -2, r]); objs.push({ t, x, y, by: y }); occupied.push([x, y - 2, r]); };
  // Wolfrun Bridge: the sawmill on its weir, the alehouse at the bridge, cottages fronting the forest road, crofts behind
  B("mill", 52.4, 75.4, { w: 26, roof: THATCH, wheel: true, nog: 1, big: 1 });
  B("house", 73.4, 70.2, { w: 18, roof: TILE, inn: 1, g: "e" });
  B("house", 73.2, 84.2, { w: 13, roof: THATCH, g: "e" });
  B("house", 73.4, 90.6, { w: 12, roof: THATCH, g: "e" });
  B("house", 73.2, 97.2, { w: 14, roof: TILE, g: "e" });
  B("barn", 73.6, 104.2, { w: 15, roof: THATCH });
  B("house", 61.8, 84.6, { w: 12, roof: THATCH, g: "w" });
  B("house", 61.4, 91, { w: 13, roof: TILE, g: "w" });
  B("house", 60.6, 113.6, { w: 12, roof: THATCH, g: "w" });
  P("well", GREEN[0], GREEN[1], 3);
  for (const [xu, yu] of [[52.4, 66.8], [55.6, 65.4], [62.8, 66.2], [58.6, 64.2]]) P("logs", xu, yu, 4); // the sawmill's timber yard
  // the charcoal burners' hearths and their turf hut
  B("house", 142.6, 129.4, { w: 10, roof: THATCH, nog: 1 });
  for (const [xu, yu] of [[133.4, 133.6], [138.8, 136.4], [131.6, 138.4]]) P("clamp", xu, yu, 6);
  P("logs", 141.6, 136.6, 4);
  // the forester's croft
  B("house", 177.4, 110.4, { w: 13, roof: THATCH, g: "w" });
  B("barn", 183.6, 112.6, { w: 13, roof: THATCH, nog: 1 });
  P("well", 181.2, 115.8, 3);
  // Aldwin's Tower on its knoll
  objs.push({ t: "tower", x: KNOLL[0] * U, y: KNOLL[1] * U, by: KNOLL[1] * U + 4 }); occupied.push([KNOLL[0] * U + 2, KNOLL[1] * U - 12, 30], [KNOLL[0] * U - 20, KNOLL[1] * U - 4, 16]);
  objs.push({ t: "bridge", by: G.span[1] + 3 }); occupied.push([BRIDGE_X * U, (G.span[0] + G.span[1]) / 2, 12]);
  // crags: under the spring hill, over the tarn, the ridge in the deep wood, the knoll's flanks
  const crag = (xu, yu, s) => { objs.push({ t: "crag", x: xu * U, y: yu * U, s, by: yu * U + s * 2 }); occupied.push([xu * U, yu * U, s * 4]); };
  crag(55.6, 18.4, 1.3); crag(49.4, 17.2, 0.9); crag(100.4, 56.2, 1.0); crag(107.6, 55.2, 0.8);
  crag(166, 72.5, 1.5); crag(173.4, 70.8, 1.1); crag(179.6, 73.6, 0.9);
  crag(225.4, 68.4, 1.1); crag(199.6, 67, 0.9); crag(221, 53.4, 0.8);
  crag(20, 142, 1.2); crag(108, 150, 1.1);

  // the old wood: a dense poisson of crowns, deeper = darker and bigger
  const tryTree = (x, y, r, sp, minD) => { const i = at(x, y); if (i < 0 || !free(x, y, r * minD)) return false; addTree(x, y, r, sp); return true; };
  for (let n = 0; n < 150000; n++) {
    const x = R3() * W, y = R3() * (H + 8) - 4, i = at(x, Math.max(0, Math.min(H - 1, y))); if (i < 0) continue;
    const k = G.woodK[i]; if (!k) continue;
    const deep = clamp((k - 0.1) / 0.5);
    const r = 4.6 + R3() * 2.2 + deep * 1.8;
    const stand = fbm(x * 0.012, y * 0.012, 530, 3); // stands: a beech hanger here, a dark yew brake there
    let sp = deep > 0.32 ? (R3() < 0.18 ? YEW : OLD) : deep > 0.1 ? (R3() < 0.6 ? OLD : OAK) : (R3() < 0.6 ? OAK : BEECH);
    if (stand > 0.6 && R3() < 0.8) sp = R3() < 0.75 ? BEECH : OAK; else if (stand < 0.38 && deep > 0.2 && R3() < 0.6) sp = R3() < 0.5 ? YEW : OLD;
    tryTree(x, y, R3() < 0.03 && deep > 0.3 ? r + 3.5 : r, sp, 0.68); // now and then a great old oak over the rest
  }
  const lone = (x, y, r, sp) => { if (at(x, y) < 0 || !free(x, y, r * 0.85)) return false; addTree(x, y, r, sp, { lone: 1 }); return true; };
  // hedgerow trees in twos and threes; lone oaks and birch-light beeches in the clearings
  for (let n = 0; n < 4000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 9 || G.laneD[i] < 5 || inStop(x / U, y / U)) continue;
    if (G.hedge[i] && R3() < 0.16) {
      const sp = R3() < 0.6 ? OAK : BEECH, m = 2 + (R3() < 0.4 ? 1 : 0);
      for (let q = 0, got = 0; q < 14 && got < m; q++) { const tx = x + (R3() - 0.5) * 26, ty = y + (R3() - 0.5) * 12, j = at(tx, ty); if (j >= 0 && G.hedge[j] && G.roadD[j] >= 9 && lone(tx, ty, 5.5 + R3() * 1.5, sp)) got++; }
      continue;
    }
    if (G.fieldId[i] >= 0 || G.woodK[i] || G.OK[i] < 0.12) continue;
    if (R3() < 0.012) {
      const m = 1 + (R3() < 0.5 ? 1 : 0), sp = R3() < 0.55 ? OAK : BEECH;
      for (let q = 0; q < m; q++) { const a = R3() * TAU, d = q ? 9 + R3() * 4 : 0, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.6, j = at(tx, ty);
        if (j < 0 || G.kind[j] || G.roadD[j] < 9 || G.laneD[j] < 5 || G.fieldId[j] >= 0 || inStop(tx / U, ty / U)) continue;
        lone(tx, ty, 5.5 + R3() * 1.5, sp); }
    }
  }
  // alders and willows along the Wolfrun, the beck and the tarn
  for (let n = 0; n < 3000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 9 || G.laneD[i] < 5 || G.fieldId[i] >= 0) continue;
    if (G.dL[i] > 5 && G.dL[i] < 10 && R3() < 0.07) lone(x, y, 4.6 + R3() * 1.5, R3() < 0.6 ? ALDER : WILLOW);
  }
  // haycocks in the hay plots; reeds at the tarn's ends
  for (let n = 0; n < 600; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    const f = G.fieldId[i]; if (f < 0 || G.hedge[i] || G.crops[f].c !== 2) continue;
    if (free(x, y, 3)) { objs.push({ t: "hay", x: x | 0, y: y | 0, by: y }); occupied.push([x, y, 2]); }
  }
  for (let n = 0; n < 2400; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 8 || G.laneD[i] < 4) continue;
    if (G.dL[i] < 4 && Math.hypot(x / U - TARN[0], (y / U - TARN[1]) * 1.4) < 9) if (free(x, y, 1)) objs.push({ t: "reeds", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0 });
  }
  for (let n = 0; n < 4000; n++) { // lily pads on the tarn's still west end
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] === 4 && G.dW[i] > 1.5 && G.dW[i] < 6 && x / U < TARN[0] + 1 && R3() < 0.3) objs.push({ t: "lily", x: x | 0, y: y | 0, by: y - 1000, n });
  }
  objs.sort((a, b) => a.by - b.by);
  return objs;
}

// =============== sprite kit: local grids, the tinted one-pixel line ===============
function sprite(w, h, ox, oy) { return { w, h, ox, oy, c: new Array(w * h).fill(null), lk: new Float32Array(w * h) }; }
function sset(s, i, j, c, lk = 0.6) { if (i < 0 || j < 0 || i >= s.w || j >= s.h) return; s.c[j * s.w + i] = c; s.lk[j * s.w + i] = lk; }
function stamp(F, s, x, y, sh, side, ink = 1) {
  const x0 = Math.round(x) - s.ox, y0 = Math.round(y) - s.oy;
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    let c = s.c[j * s.w + i]; if (!c) continue;
    const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    if (ink) {
      const e = (a, b) => a < 0 || b < 0 || a >= s.w || b >= s.h || !s.c[b * s.w + a];
      const dn = e(i, j + 1), rt = e(i + side, j), up = e(i, j - 1), lf = e(i - side, j);
      if (dn || rt) c = mix(c, INK, 0.62 * ink); else if (up || lf) c = mix(c, INK, 0.28 * ink);
    }
    const k = Y * W + X; F.rgb[k * 3] = c[0]; F.rgb[k * 3 + 1] = c[1]; F.rgb[k * 3 + 2] = c[2]; F.lk[k] = s.lk[j * s.w + i]; F.sh[k] = sh;
  }
}

function crownSprite(r, sp, seed, L) {
  const R = Math.ceil(r) + 2, s = sprite(R * 2 + 1, R * 2 + 4, R, R);
  const rr = rng(seed), n = r > 4.4 ? 5 : r > 3.2 ? 4 : 3, a0 = rr() * TAU, lobes = [[0, 0.1 * r, r * 0.78]];
  const willow = sp === WILLOW;
  for (let k = 0; k < n; k++) { const a = a0 + (k * TAU) / n; lobes.push([Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.36 - r * 0.08, r * (0.5 + rr() * 0.12)]); }
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const px = i - R + 0.5, py = j - R + 0.5;
    let best = 9, bl = null;
    for (const l of lobes) { const d = Math.hypot(px - l[0], (py - l[1]) * (willow ? 0.78 : 1.06)) / l[2]; if (d < best) { best = d; bl = l; } }
    if (best >= 1) continue;
    const nx = (px - bl[0]) / bl[2], ny = (py - bl[1]) / bl[2], nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const gx = px / r, gy = py / r; // whole-crown normal blended in so the crown reads as one mass
    const lx = nx * 0.55 + gx * 0.45, ly = ny * 0.55 + gy * 0.45, lz = Math.sqrt(Math.max(0.05, 1 - lx * lx - ly * ly)) * 0.7 + nz * 0.3;
    let l = lx * L[0] + ly * L[1] + lz * L[2];
    let v = 0.18 + 0.78 * l + (vn(i / 1.7, j / 1.7, seed) - 0.5) * 0.36 - (gy > 0.45 ? 0.12 : 0);
    if (willow && (i + (seed & 3)) % 3 === 0) v -= 0.14;
    sset(s, i, j, pick(sp.p, v, i, j), clamp(l * 1.2));
  }
  return s;
}
function trunk(F, x, y, r, sh, L, lone) {
  const top = Math.round(y + r * 0.6), bot = Math.round(y + r + (lone ? 1 : 2)), xi = Math.round(x) + (lone ? 1 : 0);
  for (let Y = top; Y <= bot; Y++) for (let dx = 0; dx < (r > 4 ? 2 : 1); dx++) {
    const X = xi + dx - (r > 4 ? 1 : 0); if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const c = Y === bot ? BARK[0] : (dx === 0) === (L[0] < 0) ? BARK[2] : BARK[1];
    const k = Y * W + X; F.rgb.set(c, k * 3); F.lk[k] = 0.5; F.sh[k] = sh;
  }
}
function pineSprite(h, L) {
  const w = Math.round(h * 0.7) | 1, s = sprite(w + 2, h + 3, (w + 2) >> 1, h);
  for (let j = 0; j < h; j++) {
    const t = j / h, tier = (j % 3) / 3, half = (t * 0.85 + tier * 0.2) * w / 2;
    for (let i = 0; i < s.w; i++) {
      const dx = i - s.ox; if (Math.abs(dx) > half) continue;
      const l = clamp(0.55 - (dx / (half + 0.5)) * 0.4 * Math.sign(L[0] || 1) * -1 - tier * 0.25);
      sset(s, i, j, pick(YEW.p, l + 0.1, i, j), l);
    }
  }
  sset(s, s.ox, h, BARK[1]); sset(s, s.ox, h + 1, BARK[0]);
  return s;
}
function loafSprite(sc, seed, L) { // 2-3 stacked loaves: lit top + rim, mid south face with a stepped foot, dark east shoulder
  const rr = rng(seed), SW = Math.ceil(22 * sc) + 6, SHh = Math.ceil(24 * sc) + 6, s = sprite(SW, SHh, SW >> 1, SHh - 4);
  const lt = L[0] < 0, ax = lt ? 1 : -1; // +1: the away (east) side is +x
  const f0 = clamp(Math.round(3.4 * sc), 4, 6), r0 = 4.2 * sc;
  const lv = [[0, -f0 - r0, 9.5 * sc, r0, f0]];
  const f1 = clamp(Math.round(2.6 * sc), 3, 5), r1 = 3 * sc; lv.push([(-3 + rr() * 2) * sc, lv[0][1] + r0 * 0.3 - f1 - r1, 5.5 * sc, r1, f1]);
  if (sc > 0.95) { const f2 = 3, r2 = 2.4 * sc; lv.push([(4 + rr()) * sc, lv[0][1] + r0 * 0.5 - f2 - r2, 4 * sc, r2, f2]); }
  const crack = [Math.floor(rr() * 6) - 3, Math.floor(rr() * 6) + 1], mossOn = sc > 0.95 ? 1 : 0;
  const rag = (px, py) => (vn(px / 2.5, py / 2.5, seed) - 0.5) * 0.35; // a ragged, faceted outline
  const inTop = (l, px, py) => Math.hypot((px - l[0]) / l[2], (py - l[1]) / l[3]) + rag(px, py) < 1;
  for (let li = 0; li < lv.length; li++) {
    const l = lv[li];
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      const px = i - s.ox + 0.5, py = j - s.oy + 0.5, nx = (px - l[0]) / l[2];
      if (Math.abs(nx) >= 1) continue;
      const step = (Math.floor((i + li) / 3) % 2) ? 1 : 0, fh = l[4] + step;
      const top = inTop(l, px, py), face = !top && py >= l[1] && py < l[1] + fh + l[3] * Math.sqrt(1 - nx * nx);
      if (!top && !face) continue;
      let c;
      if (top) {
        const rim = !inTop(l, px - 1, py) || !inTop(l, px, py - 1);
        c = nx * ax > 0.6 ? ROCK[4] : rim && nx * ax < 0.2 ? ROCK[6] : ROCK[5];
        if (li === mossOn && !inTop(l, px, py + 2) && nx * ax < 0.3) c = OAK.p[3]; // a 2-px moss lip
      } else {
        c = nx * ax > 0.45 ? ROCK[1] : ROCK[3];
        if (li === 0 && (i === s.ox + crack[0] || i === s.ox + crack[0] + crack[1] * 2) && py > l[1] + 1 && nx * ax <= 0.45) c = ROCK[1]; // cracks in the face
      }
      sset(s, i, j, c, top ? 0.9 : 0.3);
    }
  }
  for (let k = 0; k < 4; k++) { const i = s.ox + Math.round((rr() - 0.5) * 16 * sc), j = s.oy + 1 + (k & 1); if (!s.c[j * s.w + i]) sset(s, i, j, ROCK[k & 1 ? 4 : 2], 0.5); } // scree
  return s;
}
function houseSprite(o, L, golden) {
  const w = o.w, barn = o.t === "barn", chapel = o.t === "chapel", big = !!o.big;
  const wallH = big ? 8 : barn ? 6 : 5, roofH = big ? 11 : barn ? 8 : 7, tower = chapel ? 20 : 0;
  const s = sprite(w + 6, wallH + roofH + tower + 9, 3, wallH + roofH + tower + 3);
  const sunL = L[0] < 0, yb = s.oy, mid = (w - 1) / 2;
  const roof = chapel ? SLATE : o.roof, wallR = chapel ? STONE : barn ? TIMBER : WALL;
  const wallT = barn ? 2 : chapel ? 3 : 2;
  for (let j = 0; j < wallH; j++) for (let i = 0; i < w; i++) {
    let t = wallT - (j === 0 ? 1 : 0) - ((sunL ? i === w - 1 : i === 0) ? 1 : 0);
    if (!barn && !chapel && o.roof === THATCH && (i === 0 || i === w - 1 || i === Math.round(mid))) t = 0; // timber frame posts
    if (barn && i % 4 === 0) t -= 1;
    sset(s, i + 3, yb - j, wallR[Math.max(0, t)], 0.6);
  }
  // the roof: ridge running into the picture; sunward slope lit, the other dark, a 1-px ridge, a darker eave row
  for (let j = 0; j < roofH; j++) {
    const y = yb - wallH - roofH + 1 + j, cut = j === 0 ? 1 : 0;
    for (let i = -1 + cut; i <= w - cut; i++) {
      const ridge = Math.abs(i - mid) < 0.6, litSide = sunL ? i < mid : i > mid;
      let t = ridge ? roof.length - 1 : litSide ? 3 : 1;
      if (j === roofH - 1) t -= 1; // the eave's shadow line
      if (roof === TILE && !ridge && j % 3 === 2) t -= 1; // tile courses
      if (roof === THATCH && !ridge && j === roofH - 3) t -= 1;
      sset(s, i + 3, y, roof[clamp(t, 0, roof.length - 1)], litSide ? 0.85 : 0.35);
    }
  }
  const out = { s, chimney: null };
  const WIN = golden ? hx("#ffd870") : hx("#2c2838"), ORA = hx("#e8902c");
  const win = (X, Y) => { // a 2x2 window, at golden one orange pixel below and the wall round it a step darker
    if (golden) for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 2; dx++) { const k = (Y + dy) * s.w + X + dx; if (k >= 0 && s.c[k] && Y + dy <= yb) s.c[k] = wallR[Math.max(0, wallT - 1)]; }
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) sset(s, X + dx, Y + dy, WIN, golden ? 1 : 0.3);
    if (golden) sset(s, X + (X & 1), Y + 2, ORA, 1);
  };
  const dx0 = 3 + Math.floor(w * (chapel ? 0.62 : 0.28));
  if (barn) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sset(s, 3 + (w >> 1) - 2 + i, yb - j, TIMBER[i === 0 || j === 3 ? 0 : 1]);
  else {
    const dh = big ? 4 : 3;
    for (let j = 0; j < dh; j++) { sset(s, dx0, yb - j, hx("#3a2418")); sset(s, dx0 + 1, yb - j, hx("#4e3020")); }
    if (golden) for (let j = 1; j <= 2; j++) for (let i = -1; i <= 1; i++) sset(s, dx0 + i + 1, yb + j, hx("#d89a4a"), 1); // the warm spill under the door
    const n = chapel ? 0 : big ? 3 : 2, wy = yb - wallH + (big ? 3 : 2);
    const slots = [];
    for (let i = 2; i < w - 3; i++) if (Math.abs(3 + i - dx0) > 2 && Math.abs(3 + i - dx0 - 1) > 2) slots.push(i);
    for (let k = 0; k < n && slots.length; k++) win(3 + slots[Math.floor((k + 0.5) * slots.length / n)], wy);
    if (chapel) for (const f of [0.25, 0.85]) { const X = 3 + Math.round(w * f); for (let j = 0; j < 3; j++) sset(s, X, yb - 2 - j, golden ? hx("#ffd870") : hx("#2c2838"), golden ? 1 : 0.3); }
  }
  if (o.inn) { const X = 3 + (sunL ? w : -1), Y = yb - wallH + 1; sset(s, X, Y, TIMBER[0]); sset(s, X + (sunL ? 1 : -1), Y, TIMBER[0]); for (let j = 1; j <= 3; j++) for (let i = 0; i < 2; i++) sset(s, X + (sunL ? 1 : -2) + i, Y + j, j === 2 ? hx("#c8a040") : hx("#7a2e22"), 0.7); }
  if (chapel) { // a west tower and its spire, one landmark
    const TW = 8, tx = sunL ? 0 : w - TW, th = wallH + roofH + 7;
    for (let j = 0; j < th; j++) for (let i = 0; i < TW; i++) {
      const awayS = sunL ? i >= TW - 2 : i < 2;
      sset(s, tx + i + 3, yb - j, STONE[j === th - 1 ? 5 : awayS ? 1 : 3], 0.7);
    }
    for (let j = 0; j < 3; j++) sset(s, tx + 3 + 3, yb - th + 4 + j, golden ? hx("#ffd870") : hx("#241e28"), golden ? 1 : 0.3); // a belfry slit
    for (let j = 0; j < 10; j++) for (let i = 0; i < TW; i++) if (Math.abs(i - (TW - 1) / 2) <= (j + 1) * 0.42) sset(s, tx + i + 3, yb - th - (9 - j), SLATE[(sunL ? i < TW / 2 : i >= TW / 2) ? 4 : 1], 0.8);
  } else if (!barn) {
    const cx = 3 + (sunL ? w - 4 : 2);
    for (let j = 0; j < 3; j++) { sset(s, cx, yb - wallH - roofH + 2 - j, hx("#6a4436")); sset(s, cx + 1, yb - wallH - roofH + 2 - j, hx("#53342a")); }
    out.chimney = [cx - 3, -(wallH + roofH)];
  }
  return out;
}

// =============== the bake: one still per sun ===============
const BAKED = {};
function bake(sunName) {
  const G = GEO || buildGeo();
  const SUN = SUNS[sunName] || SUNS.noon, L = SUN.L, golden = !!SUN.tone;
  const F = { rgb: new Float32Array(N * 3), lk: new Float32Array(N), sh: new Uint8Array(N) };

  // ---- the occluder map: what stands up and how high (px) ----
  const O = new Float32Array(N);
  const disc = (cx, cy, rx, ry, h) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      if (Math.hypot((x - cx) / rx, (y - cy) / ry) < 1) { const i = y * W + x; if (O[i] < h) O[i] = h; }
    }
  };
  for (const o of G.objs) {
    if (o.t === "tree") disc(o.x, o.y + o.r * 0.55, o.r * 0.85, o.r * 0.7, o.r * 1.9 + 2);
    else if (o.t === "house" || o.t === "mill" || o.t === "barn") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, o.o.big ? 13 : o.t === "barn" ? 9 : 7);
    else if (o.t === "crag") disc(o.x, o.y - 4 * o.s, 7 * o.s, 4 * o.s, 12 * o.s);
    else if (o.t === "tower") { disc(o.x + 1, o.y - 4, 11, 4, 40); disc(o.x - 19, o.y - 1, 9, 2, 9); }
    else if (o.t === "hay") disc(o.x, o.y, 1.6, 1.2, 3);
    else if (o.t === "well") disc(o.x, o.y - 1, 2.5, 1.5, 5);
    else if (o.t === "logs") disc(o.x, o.y - 1, 4, 1.5, 3);
    else if (o.t === "clamp") disc(o.x, o.y - 1, 5, 2, 4);
    else if (o.t === "bridge") for (let y = G.span[0] - 2; y <= G.span[1] + 2; y++) disc(BRIDGE_X * U, y, 8, 1, 3);
  }

  // ---- cast shadows: ray toward the sun over height + occluders ----
  const SH = new Uint8Array(N);
  const hyp = Math.hypot(L[0], L[1]), sx = L[0] / hyp, sy = L[1] / hyp, gain = L[2] / hyp;
  let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, G.H[i] + O[i]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h0 = G.H[i] + O[i] * 0.15;
    const K = Math.min(150, (top - h0) / gain);
    for (let k = 1.5; k < K; k += 1) {
      const qx = (x + sx * k) | 0, qy = (y + sy * k) | 0;
      if (qx < 0 || qy < 0 || qx >= W || qy >= H) break;
      const q = qy * W + qx, lim = h0 + k * gain + 0.6;
      if (G.H[q] + O[q] > lim) { SH[i] = G.H[q] > lim ? 2 : 1; break; }
    }
  }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, nb = (SH[i - 1] > 0) + (SH[i + 1] > 0) + (SH[i - W] > 0) + (SH[i + W] > 0);
    if (SH[i] && nb === 0) SH[i] = 0; else if (!SH[i] && nb >= 3) SH[i] = SH[i - 1] || SH[i + 1] || SH[i - W] || 1;
  }

  // ---- the ground and the water ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U, k = G.kind[i];
    let c, lk = 0.5;
    if (k === 0) {
      const xl = Math.max(0, x - 1), xr = Math.min(W - 1, x + 1), yt = Math.max(0, y - 1), yb = Math.min(H - 1, y + 1);
      const gx = (G.H[y * W + xr] - G.H[y * W + xl]) / 2, gy = (G.H[yb * W + x] - G.H[yt * W + x]) / 2;
      const n = norm3(-gx, -gy, 1.4), dot = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
      const rel = (dot - L[2]) * (golden ? 1.0 : 2.2);
      lk = clamp(golden ? dot * 1.5 : dot * 1.1);
      const mott = (fbm(x * 0.018, y * 0.018, 71, 3) - 0.5) * 0.5, bv = 0.52 + rel + mott;
      const dK = Math.hypot((xu - KNOLL[0]) / 18, (yu - KNOLL[1]) / 15), dH = Math.hypot((xu - HEARTH[0]) / 8, (yu - HEARTH[1]) / 5.6), dG = Math.hypot((xu - GLADE[0]) / 10, (yu - GLADE[1]) / 7);
      if (G.bar[i] === 3) c = isleLand(G, x, y, xu, yu, L);
      else if (G.woodK[i] > 0) c = pick(FLOOR, 0.5, x, y);
      else if (G.fieldId[i] >= 0) {
        const f = G.crops[G.fieldId[i]];
        const hu = y > 0 && G.hedge[i - W], hd = y < H - 1 && G.hedge[i + W];
        if (G.hedge[i]) c = pick(HEDGE, (hu ? 0.35 : 0.75) - (hd ? 0 : 0.25) + rel + (vn(x / 2, y / 2, 405) - 0.5) * 0.5, x, y);
        else {
          const ramp = [WHEAT, BARLEY, HAY, MEADOW, FALLOW][f.c];
          const st = Math.sin((x * Math.cos(f.a) + y * Math.sin(f.a)) * 1.05) * (f.c === 3 ? 0.03 : 0.11);
          c = pick(ramp, 0.5 + rel * 0.8 + st + (f.t - 0.5) * 0.25 + mott * 0.4 + (f.c === 3 ? 0.12 : 0), x, y);
        }
      } else if (dH < 1) { // the hearths' ground: trodden ash and charcoal dust, a green rim
        c = dH > 0.82 ? pick(MEAD3, 0.3 + rel * 0.5, x, y) : vn(x / 5, y / 4, 520) > 0.62 ? hx("#6e665a") : vn(x / 7, y / 6, 521) > 0.45 ? hx("#857a6a") : hx("#978a74");
      } else if (dK < 1) { // the knoll: short turf over stone, bracken in drifts on its lee
        const brk = vn(x / 5, y / 4, 522) + (rel < 0 ? 0.1 : -0.12) + (fbm(x * 0.05, y * 0.05, 525, 2) - 0.5) * 0.4 > 0.7;
        c = brk ? mix(pick(REEDH, 0.4 + rel * 0.8 + (vn(x / 2, y / 3, 523) - 0.5) * 0.3, x, y), MEAD3[1], 0.35) : pick(MEAD3, 0.5 + (bv - 0.52) * 1.3, x, y);
      } else {
        const lush = G.dL[i] < 10 || dG < 1 ? 1 : 0, brk = dG < 1 && dG > 0.35 && vn(x / 4, y / 3, 524) + (fbm(x * 0.06, y * 0.06, 526, 2) - 0.5) * 0.5 > 0.74;
        c = brk ? pick(REEDH, 0.5 + rel * 0.6, x, y) : lush ? pick(LUSH, bv + 0.05, x, y) : pick(MEAD3, 0.44 + (bv - 0.52) * 1.25 + (vn(x / 30, y / 22, 79) - 0.5) * 0.35, x, y);
      }
      for (const [sx2, sy2] of SPRINGS) { // wet green ground round a spring, a seep's rushes
        const dd = Math.hypot(xu - sx2, (yu - sy2) * 1.3) + (vn(x / 4, y / 4, 330) - 0.5) * 2.2;
        if (dd < 4.2 && !G.bar[i]) c = dd < 2.4 ? LUSH[4] : LUSH[3];
      }
      { const dt = Math.hypot((xu - GREEN[0]) / 5.4, (yu - GREEN[1]) / 3.6) + (vn(x / 5, y / 5, 331) - 0.5) * 0.18; // the hamlet's green at the junction
        if (dt < 1 && G.roadD[i] > 6) c = dt < 0.8 ? MEADOW[5] : MEADOW[3];
      }
      // the road (3 units = 12 px): dirt, a lit 1-px line on its north-west edge, a shaded one on its south-east
      const rd = G.roadD[i];
      if (G.plank[i] && rd < 6) { // the footbridge over the beck: planks across the road, rails at its edges
        c = rd >= 4.6 ? TIMBER[0] : rd >= 3.8 ? TIMBER[3] : (y % 3 === 0 ? TIMBER[1] : TIMBER[2]); lk = 0.7;
      } else if (rd < 6) {
        const gr = (G.roadD[Math.min(N - 1, i + 1)] - G.roadD[Math.max(0, i - 1)]) + (G.roadD[Math.min(N - 1, i + W)] - G.roadD[Math.max(0, i - W)]);
        c = rd >= 5 ? (gr < -0.25 ? DIRT[5] : gr > 0.25 ? mix(DIRT[0], INK, 0.25) : DIRT[2]) : pick(DIRT, 0.58 + rel * 0.5 + (vn(x / 9, y / 9, 82) > 0.8 ? -0.12 : 0), x, y);
      } else if (G.laneD[i] < 1.6) c = pick(DIRT, 0.62 + rel * 0.5, x, y);
    } else {
      const d = G.dW[i], wob = (vn(x / 16, y / 11, 85) - 0.5) * 7;
      if (k === 3) c = RIV3[band(d, x, y, [1.5, 4.5])];
      else c = LAKE3[band(d, x, y, [2, 6 + wob * 0.3])];
      if (k === 3 && d >= 2 && G.rD[i] < 1e8) { // short pixel flow dashes
        const lane = Math.floor((G.rLat[i] + 40) / 3), id = G.rId[i];
        if ((G.rLat[i] + 40) % 3 < 1 && h2(lane, id, 9) > 0.55 && frac(G.rS[i] / 17 + h2(lane, id, 10)) < 0.2) c = RIV3[0];
      }
      if (k === 3 && G.rId[i] === 0 && G.rD[i] < 1e8) { // the sawmill's weir: a stone sill across the river, white water under it
        const ds = G.rS[i] - G.weirS;
        if (ds > -1 && ds <= 1) c = STONE[5]; else if (ds > 1 && ds < 2.6) c = STONE[2];
        else if (ds >= 2.6 && ds < 7 && h2(x, y, 333) > (ds - 2.6) / 5) c = hx("#eef8f4");
      }
      if (G.isleNear[i]) c = isleWater(G, c, k, x, y, xu, yu, L);
      if (k === 4 && ((y > 0 && G.kind[i - W] === 0) || (x > 0 && G.kind[i - 1] === 0))) c = hx("#1e3a44"); // the tarn's dark bank line, north and west
      lk = 0.55;
      const above = (m) => y - m >= 0 && G.kind[i - m * W] === 0 && !G.bar[i - m * W];
      if (k === 3 && above(1)) c = pick(FACE, above(2) ? 0.7 : 0.25, x, y); // the north bank's earth seen across the water
      else if (k === 3 && above(2)) c = pick(FACE, 0.15, x, y);
      if (golden && d > 2 && k === 4) { const toSun = SUN.L[0] < 0 ? 1 - x / W : x / W; if (h2(x >> 1, y, 88) > 0.99 - toSun * 0.02) c = hx("#f6dc9c"); }
    }
    F.rgb[i * 3] = c[0]; F.rgb[i * 3 + 1] = c[1]; F.rgb[i * 3 + 2] = c[2]; F.lk[i] = lk; F.sh[i] = k && SH[i] ? 2 : SH[i];
  }

  // ---- the trees: one canopy height field, so a wood reads as one lit mass ----
  canopy(F, G, L, SH);

  // ---- what stands, in y order ----
  const side = L[0] < 0 ? 1 : -1, CH = [], WINS = [], SMOKE = [];
  for (const o of G.objs) {
    const bi = clamp(Math.round(o.by), 0, H - 1) * W + clamp(Math.round(o.x || 0), 0, W - 1);
    const sh = SH[bi] && o.t !== "bridge" ? 1 : 0;
    if (o.t === "tree") continue;
    else if (o.t === "house" || o.t === "barn" || o.t === "mill") {
      const ho = houseSprite({ ...o.o, t: o.t === "mill" ? "house" : o.t }, L, golden);
      stamp(F, ho.s, o.x, o.y, sh, side);
      if (ho.chimney && ((o.x + o.y) >> 2) % 3 !== 1) CH.push([o.x + ho.chimney[0], o.y + ho.chimney[1] - 1]);
      if (golden) for (let j = 0; j < ho.s.h; j++) for (let i = 0; i < ho.s.w; i++) { const c = ho.s.c[j * ho.s.w + i]; if (c && c[0] === 255 && c[1] === 216) WINS.push([o.x - ho.s.ox + i, o.y - ho.s.oy + j]); }
      if (o.t === "mill") GEO.wheel = [o.x + 10, o.y + 8]; // the wheel hangs in the river below the mill
    } else if (o.t === "crag") stamp(F, loafSprite(o.s, (o.x + o.y) | 0, L), o.x, o.y, sh & 1, side);
    else if (o.t === "tower") stamp(F, towerSprite(L), o.x, o.y, sh & 1, side);
    else if (o.t === "bridge") stamp(F, bridgeSprite(G.span[1] - G.span[0] + 1, L), BRIDGE_X * U, G.span[0], 0, side);
    else if (o.t === "hay") stamp(F, haySprite(L), o.x, o.y, sh, side);
    else if (o.t === "lily") { const s = sprite(3, 2, 1, 1); sset(s, 0, 1, LUSH[2]); sset(s, 1, 1, LUSH[3]); sset(s, 1, 0, LUSH[4]); sset(s, 2, 1, LUSH[2]); if (o.n % 7 === 0) sset(s, 1, 0, hx("#f0d8e0")); stamp(F, s, o.x, o.y, 0, side, 0); }
    else if (o.t === "garden") stamp(F, gardenSprite(o.n, L), o.x, o.y, sh, side, 0);
    else if (o.t === "reeds") stamp(F, reedSprite(o.n, L), o.x, o.y, sh, side, 0.35);
    else if (o.t === "well") stamp(F, wellSprite(L), o.x, o.y, sh, side);
    else if (o.t === "logs") stamp(F, logsSprite(L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "clamp") { stamp(F, clampSprite(L), o.x, o.y, sh, side, 0.6); SMOKE.push([o.x, o.y - 5]); }
  }
  GEO.chimneys = CH; GEO.clamps = SMOKE;

  // ---- the hour: one grade pass ----
  const img = new ImageData(W, H), D = img.data;
  for (let i = 0; i < N; i++) {
    const g = gradeOf(F.rgb[i * 3], F.rgb[i * 3 + 1], F.rgb[i * 3 + 2], F.lk[i], F.sh[i], SUN);
    D[i * 4] = g[0]; D[i * 4 + 1] = g[1]; D[i * 4 + 2] = g[2]; D[i * 4 + 3] = 255;
  }
  for (const [x, y] of WINS) glowAt(D, x, y);
  return (BAKED[sunName] = { img, wins: WINS, sun: SUN });
}
function gradeOf(r, g, b, lk, sh, SUN) {
  if (sh === 2) { const a = gradeOf(r, g, b, lk * 0.5, 0, SUN), s = gradeOf(r, g, b, lk, 1, SUN); return [(a[0] + s[0]) / 2, (a[1] + s[1]) / 2, (a[2] + s[2]) / 2]; }
  if (!SUN.tone) return sh ? [r * 0.62 + 4, g * 0.68 + 6, b * 0.8 + 16] : [r, g, b];
  const a = sh ? 0 : clamp(lk);
  if (SUN.tone === "amber") {
    if (sh) return [r * 0.6 + 12, g * 0.58 + 8, b * 0.74 + 22];
    return [r * (0.9 + 0.34 * a) + 12 * a, g * (0.88 + 0.1 * a) + 2, b * (0.8 - 0.12 * a)];
  }
  if (sh) return [r * 0.52 + 18, g * 0.5 + 10, b * 0.68 + 30];
  return [r * (0.88 + 0.34 * a) + 14 * a, g * (0.86 + 0.08 * a) + 2, b * (0.84 + 0.02 * a) + 6 * a];
}
function glowAt(D, x, y) {
  const j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 216; D[j + 2] = 112; // a hard lit pane, no soft glow
}

// ---------- the canopy ----------
const SPECIES = [OAK, BEECH, OLD, ALDER, WILLOW, YEW];
function canopy(F, G, L, SH) {
  const CH = new Float32Array(N).fill(-1), CS = new Uint8Array(N), CU = new Float32Array(N), CL = new Uint8Array(N);
  const trees = G.objs.filter((o) => o.t === "tree");
  for (const o of trees) trunk(F, o.x, o.y, o.r, o.o.lone ? 1 : SH[clamp(Math.round(o.y + o.r), 0, H - 1) * W + clamp(Math.round(o.x), 0, W - 1)], L, o.o.lone);
  for (const o of trees) {
    const seed = (o.x * 7 + o.y * 13) | 0, rr = rng(seed), r = o.r, sp = SPECIES.indexOf(o.sp);
    const willow = o.sp === WILLOW, n = r > 5 ? 5 : 4, a0 = rr() * TAU, base = rr() * 2.5 + (o.sp === OLD || o.sp === YEW ? 2 : 0);
    const lobes = o.o.lone ? [[-r * 0.3 + rr(), r * 0.1, r * 0.6, 0], [r * 0.32, -r * 0.05 + rr(), r * 0.55, r * 0.15], [(rr() - 0.4) * 2, -r * 0.42, r * 0.5, r * 0.3]] : [[0, 0, r * 0.8, r * 0.35]];
    if (!o.o.lone) for (let k = 0; k < n; k++) { const a = a0 + (k * TAU) / n + rr() * 0.6; lobes.push([Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.42 - r * 0.1, r * (0.48 + rr() * 0.16), rr() * r * 0.2]); }
    const x0 = Math.floor(o.x - r - 2), x1 = Math.ceil(o.x + r + 2), y0 = Math.floor(o.y - r - 2), y1 = Math.ceil(o.y + r + (willow ? 4 : 2));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const px = x + 0.5 - o.x, py = y + 0.5 - o.y; let h = -1;
      for (const l of lobes) {
        const d = Math.hypot(px - l[0], (py - l[1]) * (willow ? 0.72 : 1.05)) / l[2];
        if (d < 1) h = Math.max(h, base + l[3] + l[2] * Math.sqrt(1 - d * d) * 1.1);
      }
      const i = y * W + x;
      if (h > CH[i]) { CH[i] = h; CS[i] = sp; CU[i] = py / r; CL[i] = o.o.lone ? 1 : 0; }
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h = CH[i]; if (h < 0) continue;
    const at = (xx, yy) => (xx < 0 || yy < 0 || xx >= W || yy >= H ? -1 : CH[yy * W + xx]);
    const hl = at(x - 1, y), hr = at(x + 1, y), hu = at(x, y - 1), hd = at(x, y + 1);
    const gx = ((hr < 0 ? h - 3 : hr) - (hl < 0 ? h - 3 : hl)) / 2, gy = ((hd < 0 ? h - 3 : hd) - (hu < 0 ? h - 3 : hu)) / 2;
    const n = norm3(-gx, -gy, 1.3), l = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    const sp = SPECIES[CS[i]];
    let v = 0.02 + 0.82 * l + (vn(x / 2.2, y / 2.2, 201) - 0.5) * 0.3 - (CU[i] > 0.55 ? 0.12 : 0);
    if (sp === WILLOW && (x % 3 === 0)) v -= 0.12;
    let c = CL[i] ? [sp.p[1], sp.p[3], sp.p[5]][v < 0.36 ? 0 : v < 0.66 ? 1 : 2] : pick(sp.p, v, x, y);
    const away = L[0] < 0 ? hr : hl, toward = L[0] < 0 ? hl : hr;
    if (hd < h - 2.2 || away < h - 2.6) c = mix(c, INK, hd < 0 || away < 0 ? 0.62 : 0.42);
    else if (hu < h - 2.2 || toward < h - 2.6) c = mix(c, sp.p[sp.p.length - 1], 0.3);
    F.rgb.set(c, i * 3); F.lk[i] = clamp(l * 1.15); F.sh[i] = 0;
  }
}

// ---------- small sprites ----------
function scaleSprite(s, k) {
  const o = sprite(Math.ceil(s.w * k), Math.ceil(s.h * k), Math.round(s.ox * k), Math.round(s.oy * k));
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const a = Math.floor(i / k), b = Math.floor(j / k); if (a < s.w && b < s.h && s.c[b * s.w + a]) { o.c[j * o.w + i] = s.c[b * s.w + a]; o.lk[j * o.w + i] = s.lk[b * s.w + a]; } }
  return o;
}
function jettySprite(o, L) {
  const len = o.long ? 12 : 7, s = sprite(len + 2, 6, o.dir > 0 ? 0 : len + 1, 3);
  for (let i = 0; i < len; i++) for (let j = 0; j < 3; j++) sset(s, o.dir > 0 ? i : len + 1 - i, j + 1, pick(TIMBER, j === 0 ? 0.85 : 0.5 + (i % 2) * 0.1, i, j), 0.6);
  sset(s, o.dir > 0 ? len - 1 : 2, 4, TIMBER[0]); sset(s, o.dir > 0 ? len - 1 : 2, 5, TIMBER[0]);
  return s;
}
function boatSprite(f, L) {
  const s = sprite(10, 5, 5, 3);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const inn = j === 0 && i > 0 && i < 8; if ((i === 0 || i === 8) && j === 2) continue; sset(s, i, j + 1, inn ? hx("#3a2a1c") : pick(f ? R("#2a3e58", "#3c5a78", "#5a7a98") : TIMBER, j === 2 ? 0.2 : 0.7, i, j), 0.6); }
  return s;
}
function gardenSprite(n, L) { // a kitchen plot: rows of greens on dark soil inside a wattle fence
  const s = sprite(10, 7, 0, 6);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 10; i++) {
    const fence = j === 0 || j === 6 || i === 0 || i === 9;
    if (fence) { if ((i + j) % 2 === 0 || j === 6) sset(s, i, j, j === 6 ? TIMBER[1] : TIMBER[2], 0.5); continue; }
    sset(s, i, j, j % 2 ? pick(FALLOW, 0.3, i, j) : pick(h2(n, i >> 2, 7) > 0.5 ? LUSH : BARLEY, 0.75, i, j), 0.6);
  }
  return s;
}
function rackSprite() { const s = sprite(9, 6, 4, 5); for (const i of [0, 8]) for (let j = 0; j < 5; j++) sset(s, i, j, TIMBER[1]); for (let i = 1; i < 8; i++) { sset(s, i, 1, hx("#8a8270")); if (i % 2) sset(s, i, 2, hx("#6e6858")); } return s; }
function haySprite(L) { const s = sprite(5, 4, 2, 3); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (Math.abs(i - 2) <= j * 0.8 + 0.6) sset(s, i, j + 1, pick(WHEAT, (L[0] < 0 ? i < 2 : i > 2) ? 0.9 : 0.45, i, j), 0.8); return s; }
function reedSprite(n, L) {
  const s = sprite(7, 7, 3, 6);
  for (let k = 0; k < 5; k++) { const i = 1 + ((h2(n, k, 1) * 5) | 0), hgt = 2 + ((h2(n, k, 2) * 4) | 0); for (let j = 0; j < hgt; j++) sset(s, i, 6 - j, pick(REED, 0.35 + j * 0.08, i, j), 0.6); sset(s, i, 6 - hgt, hx("#5a3c26")); }
  return s;
}

function crossSprite(L) { // the market cross: a stepped base, a shaft, the arms
  const s = sprite(7, 12, 3, 10), lt = L[0] < 0;
  for (let i = 0; i < 7; i++) { sset(s, i, 10, STONE[i === (lt ? 6 : 0) ? 1 : 2], 0.4); sset(s, i, 9, STONE[lt ? (i < 3 ? 5 : 3) : (i > 3 ? 5 : 3)], 0.9); }
  for (let i = 1; i < 6; i++) sset(s, i, 8, STONE[4], 0.9);
  for (let j = 1; j < 8; j++) sset(s, 3, j, STONE[j === 1 ? 5 : 4], 0.8);
  sset(s, 2, 3, STONE[lt ? 5 : 3]); sset(s, 4, 3, STONE[lt ? 3 : 5]);
  return s;
}
function wellSprite(L) { // a well-head: a round stone curb (lit top, dark water), a timber frame and its little roof
  const s = sprite(9, 11, 4, 9), lt = L[0] < 0;
  for (let i = 0; i < 9; i++) for (let j = 6; j <= 9; j++) {
    const dx = (i - 4) / 4.5; if (Math.abs(dx) >= 1 || (j === 9 && Math.abs(dx) > 0.7)) continue;
    const sd = lt ? dx : -dx;
    sset(s, i, j, j === 6 ? STONE[5] : STONE[sd > 0.5 ? 2 : sd < -0.4 ? 4 : 3], j === 6 ? 0.9 : 0.4);
  }
  for (let i = 2; i < 7; i++) sset(s, i, 6, i === 2 || i === 6 ? STONE[5] : hx("#26404a"), 0.4);
  for (const i of [1, 7]) for (let j = 2; j < 6; j++) sset(s, i, j, TIMBER[(i === 1) === lt ? 3 : 1], 0.5);
  for (let i = 0; i < 9; i++) { sset(s, i, 2, TIMBER[1], 0.5); if (i > 0 && i < 8) sset(s, i, 1, THATCH[(i < 4) === lt ? 5 : 3], 0.9); if (i > 2 && i < 6) sset(s, i, 0, THATCH[4], 0.9); }
  sset(s, 4, 3, TIMBER[0]); sset(s, 4, 4, TIMBER[0]); sset(s, 4, 5, hx("#6a5236"));
  return s;
}
function cartSprite(f, L) { // a farm cart with a load of hay or sacks
  const s = sprite(10, 7, 5, 6);
  for (let i = 1; i < 9; i++) { sset(s, i, 3, TIMBER[2], 0.6); sset(s, i, 4, TIMBER[1], 0.4); }
  for (let i = 2; i < 8; i++) for (let j = 0; j < 3; j++) if (j > 0 || (i > 2 && i < 7)) sset(s, i, j, f ? (j === 0 ? WHEAT[5] : WHEAT[3]) : (j === 0 ? hx("#d8ccb0") : hx("#b0a284")), j === 0 ? 0.9 : 0.6);
  for (const [i, j] of [[2, 5], [3, 5], [2, 6], [3, 6], [7, 5]]) sset(s, i, j, hx("#2a1e16"), 0.3);
  sset(s, 0, 4, TIMBER[0]); sset(s, 9, 4, TIMBER[0]);
  return s;
}
function towerSprite(L) { // Aldwin's Tower: a tall gutted round tower, its top broken in a stair, sky through its windows,
  // a stub of curtain wall to the west ending in a stepped break, fallen blocks, ivy, a rowan grown up inside
  const s = sprite(72, 70, 38, 62), lt = L[0] < 0;
  const T = (i, j, c, lk = 0.5) => sset(s, i, j, c, lk);
  const LIT = STONE[5], MID = STONE[3], SHD = STONE[1], DARK = hx("#1c1820"), SKY = hx("#bcd6e6"), SKY2 = hx("#9cbcd2");
  // the curtain stub, west of the drum: 2-px lit top, mid face, a stepped break at its west end
  const hAt = (i) => i < 6 ? 0 : i < 9 ? 3 : i < 12 ? 6 : i < 15 ? 9 : 12;
  for (let i = 6; i <= 27; i++) {
    const h = hAt(i), base = 58; if (!h) continue;
    const ret = hAt(i - 1) < h; // the step's west return: lit under a western sun
    for (let k = 0; k < h; k++) T(i, base - k, ret ? (lt ? LIT : SHD) : k === 0 ? STONE[2] : (k % 4 === 3 ? STONE[2] : MID), 0.45);
    T(i, base - h, LIT, 0.95); T(i, base - h - 1, LIT, 0.95);
    if (h > 5 && h2(i, 7, 360) > 0.6) T(i, base - h - 2, OAK.p[3], 0.6); // grass on the wall top
  }
  T(15, 52, DARK); T(15, 53, DARK); T(22, 51, DARK); T(22, 52, DARK); // slits
  // the drum: 24 wide, ~44 tall, its top an elliptic rim 24 x 8, broken in a stair down to the east
  const C = 39.5, RXt = 12, ERY = 4, FOOT = 60, TOPB = 10;
  const brk = (i) => i < 35 ? 0 : 4 * Math.min(6, Math.floor((i - 35) / 2.2) + 1);
  const fTopAt = [];
  for (let i = 28; i < 52; i++) {
    const dx = (i - C) / RXt, ey = ERY * Math.sqrt(Math.max(0, 1 - dx * dx)), top = TOPB + brk(i);
    const sd = lt ? dx : -dx;
    const face = sd > 0.33 ? SHD : MID, dim = sd > 0.33 ? STONE[0] : STONE[2];
    const fTop = Math.round(top + ey), fBot = Math.round(FOOT + ey); fTopAt[i] = fTop;
    for (let j = fTop; j <= fBot; j++) T(i, j, j === fTop ? (sd < 0 ? LIT : STONE[4]) : j > fBot - 2 || (j - fTop) % 6 === 5 ? dim : face, j === fTop ? 0.95 : 0.45);
    if (brk(i) !== brk(i - 1) && i > 28) for (let j = fTop - 1; j <= fTop + 2; j++) T(i, j, STONE[4], 0.9); // the stair's riser
    for (let j = Math.round(top - ey); j < fTop; j++) { // the top: a 2-px rim, the far wall's shadow, the floor far below
      const inner = Math.hypot(dx / 0.8, (j - top) / (ERY * 0.55)) < 1;
      if (!inner) { T(i, j, sd < 0 ? LIT : STONE[3], 0.95); continue; }
      const cres = Math.hypot(dx / 0.8, (j - top - 1.6) / (ERY * 0.55)) >= 1;
      T(i, j, cres ? DARK : hx("#2c2a26"), 0.2);
    }
  }
  // sky through the windows: two tall lights one above the other on the lit half, a third on the shaded half
  const win = (i0, j0, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < 2; i++) T(i0 + i, j0 + j, j === 0 ? DARK : j > h - 2 ? SKY2 : SKY, 0.9); T(i0 - 1, j0 + h, LIT, 0.9); T(i0 + 2, j0 + h, STONE[2], 0.5); };
  win(lt ? 33 : 44, 22, 6); win(lt ? 34 : 43, 36, 5); win(lt ? 45 : 32, 30, 5);
  for (const j of [46, 47, 48]) T(lt ? 46 : 33, j, DARK); // an arrow slit
  for (let j = 0; j < 7; j++) for (let i = 37; i <= 41; i++) { const dy = FOOT + ERY - j; if (j === 6 && (i === 37 || i === 41)) continue; T(i, dy, i === 37 || i === 41 ? (j === 6 ? LIT : MID) : DARK, 0.2); } // the doorway, its lintel gone
  // a rowan grown up inside: its crown rising over the broken rim, the near rim drawn over its foot
  for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
    const px = i - 6.5, py = j - 7, d = Math.hypot(px, py * 1.1) + (vn(i / 2, j / 2, 361) - 0.5) * 2.2; if (d > 6.5) continue;
    const X = 36 + i - 4, Y = TOPB - 9 + j; if (fTopAt[X] !== undefined && Y >= fTopAt[X] - 1) continue;
    const l = clamp(0.55 - (lt ? px : -px) * 0.07 - py * 0.05 + (vn(i, j, 362) - 0.5) * 0.3);
    T(X, Y, pick(OAK.p, l, X, Y), clamp(l * 1.2));
  }
  for (const [i, j] of [[42, 6], [44, 7]]) T(i, j, hx("#c0382a"), 0.9); // rowan berries
  // ivy up the lit face and grass on the stair
  for (let k = 0; k < 26; k++) { const i = (lt ? 30 : 42) + ((h2(k, 1, 363) * 8) | 0), j = 40 + ((h2(k, 2, 364) * 22) | 0); if (s.c[j * s.w + i]) T(i, j, OAK.p[(i + j) % 2 ? 2 : 3], 0.5); }
  for (let i = 38; i < 52; i++) if (fTopAt[i] !== undefined && h2(i, 3, 365) > 0.55) T(i, fTopAt[i] - 1, OAK.p[4], 0.8);
  // fallen blocks at the foot of the break, east, and where the curtain fell, west
  for (const [x, y, w, h] of [[53, 58, 3, 2], [56, 60, 4, 2], [59, 57, 3, 2], [54, 62, 2, 2], [62, 61, 3, 2], [2, 59, 3, 2], [0, 61, 4, 2], [4, 63, 2, 1]])
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) T(x + i, y + j, j === 0 ? LIT : (lt ? i === w - 1 : i === 0) ? SHD : MID, j ? 0.4 : 0.9);
  return s;
}
function bridgeSprite(len, L) { // the stone bridge at Wolfrun Bridge: the road's own 12-px deck carried straight over, low
  // parapets just outside it, wing walls at both banks; seen from above the deck runs down the picture
  const s = sprite(22, len + 8, 11, 4), lt = L[0] < 0;
  for (let j = 0; j < s.h; j++) {
    const ab = j < 4 || j >= s.h - 4; // the abutments: the wing walls step out at both banks
    for (let i = ab ? 2 : 3; i <= (ab ? 19 : 18); i++) {
      let c;
      if (i >= 5 && i <= 16) { // the deck, 12 px: the road's width
        c = pick(STONE, 0.58 + (h2(i >> 1, j >> 1, 371) - 0.5) * 0.22, i, j);
        if ((j + (i >> 2)) % 5 === 0) c = STONE[2]; // the flags' joints
        if (i === 5) c = lt ? STONE[5] : STONE[1]; else if (i === 16) c = lt ? STONE[1] : STONE[5];
      } else if (i === 4 || i === 17) c = STONE[(i === 4) === lt ? 5 : 3]; // parapet tops
      else c = STONE[(i < 4) === lt ? 4 : 1]; // parapet sides / the wing walls
      sset(s, i, j, c, i >= 5 && i <= 16 ? 0.7 : 0.8);
    }
  }
  // the cutwater on the upstream (east) side, mid-span: a stone nose against the flow
  const m = Math.round(s.h / 2);
  for (let j = -2; j <= 2; j++) for (let i = 19; i <= 21 - Math.abs(j); i++) sset(s, i, m + j, STONE[j < 0 ? 4 : 2], 0.6);
  return s;
}
function logsSprite(L) { // a stack of felled trunks at the sawmill: bark sides, pale cut ends toward the sun
  const s = sprite(11, 6, 5, 5), lt = L[0] < 0, END = hx("#d6b888"), RING = hx("#a88250");
  const log = (y, x0, len) => { for (let i = 0; i < len; i++) for (let j = 0; j < 2; j++) sset(s, x0 + i, y + j, j === 0 ? BARK[2] : BARK[1], 0.6);
    const ex = lt ? x0 : x0 + len - 1; sset(s, ex, y, END, 0.9); sset(s, ex, y + 1, RING, 0.7); };
  log(4, 0, 10); log(2, 1, 9); log(0, 2, 7);
  return s;
}
function clampSprite(L) { // a charcoal clamp: a low dome of turf and earth over the stacked wood, a dark vent at its crown
  const s = sprite(13, 7, 6, 6), lt = L[0] < 0, TURF = R("#24221c", "#34362a", "#465034", "#5a6a40");
  for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) {
    const dx = (i - 6) / 6.2, dy = (6 - j) / 5.4; if (dx * dx + dy * dy > 1) continue;
    const sd = lt ? dx : -dx, v = 0.6 - sd * 0.45 + (6 - j) * 0.04 + (h2(i, j, 380) - 0.5) * 0.2;
    sset(s, i, j, h2(i >> 1, j, 381) > 0.82 ? OAK.p[2] : pick(TURF, v, i, j), 0.6);
  }
  sset(s, 6, 1, hx("#1a1614"), 0.2); sset(s, 7, 1, hx("#1a1614"), 0.2);
  return s;
}
// =============== the living loop ===============
function live(D, f, B) {
  const G = GEO, SUN = B.sun, golden = !!SUN.tone, ph = f / FRAMES;
  const set = (x, y, c, a = 1) => {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; if (a < 1 && bay(x, y) > a) return;
    const g = SUN.tone ? gradeOf(c[0], c[1], c[2], 0.8, 0, SUN) : c, j = (y * W + x) * 4; D[j] = g[0]; D[j + 1] = g[1]; D[j + 2] = g[2];
  };
  // two cloud shadows, half a loop apart, each thickening in and thinning out as it drifts: a seamless loop
  for (let q = 0; q < 2; q++) {
    const p = frac(ph + q / 2), al = Math.sin(Math.PI * p), cx0 = (q ? 600 : 220) + p * 96, cy0 = q ? 160 : 420, shift = p * 96;
    for (let y = cy0 - 80; y < cy0 + 80; y++) for (let x = cx0 - 150; x < cx0 + 150; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const d = Math.hypot((x - cx0) / 150, (y - cy0) / 70) + (fbm((x - shift) * 0.02, y * 0.03, 99 + q, 3) - 0.5) * 0.9 + (1 - al) * 0.6;
      if (d < 0.75 || (d < 0.9 && bay(x, y) < (0.9 - d) / 0.15)) { const j = (y * W + x) * 4; D[j] *= 0.84; D[j + 1] *= 0.86; D[j + 2] *= 0.92; }
    }
  }
  const FOAM = hx("#f4fbf4");
  // flow on the Wolfrun and its becks: the marks part round the bars
  const P = 28, GL = hx("#d8f4ec");
  for (const i of G.flow) {
    const id = G.rId[i], s = G.rS[i], lat = G.rLat[i], lane = Math.floor(lat / 2.5), sp = id === 0 ? 1 : 0.5;
    const w = frac(s / P - ph * sp * 2 + h2(lane, id, 3));
    if (w < (id === 0 ? 0.05 : 0.06) && h2(lane, id, 4) > (id === 0 ? 0.5 : 0.45) && G.dW[i] > (id === 0 ? 1.2 : 0.8) && G.isleNear[i] !== 1) set(i % W, (i / W) | 0, GL, 0.85);
  }
  for (const i of G.isleHead) if (((h2(i, 2, 454) * 16 + f) | 0) % 16 < 6) set(i % W, (i / W) | 0, FOAM, 0.7);
  for (const i of G.still) if (((h2(i, 1, 106) * 16 + f) | 0) % 16 < 3) set(i % W, (i / W) | 0, golden ? hx("#ffe6b0") : hx("#cfeee8"));
  // the sawmill's wheel turns
  if (G.wheel) {
    const [wx, wy] = G.wheel, a = ph * TAU / 2;
    for (let t = 0; t < 40; t++) { const q = t / 40 * TAU; set(wx + Math.cos(q) * 5.2, wy + Math.sin(q) * 5.2, hx("#3e2c1e")); set(wx + Math.cos(q) * 4.3, wy + Math.sin(q) * 4.3, q > Math.PI ? hx("#7a5c3a") : hx("#5e4630")); }
    for (let k = 0; k < 4; k++) { const q = a + k * TAU / 8; for (let r = -4; r <= 4; r += 0.7) set(wx + Math.cos(q) * r, wy + Math.sin(q) * r, hx("#6e5236")); }
    set(wx, wy, hx("#2a1e16"));
    for (let k = 0; k < 3; k++) if (((f + k * 5) % 16) < 6) set(wx - 4 + k, wy + 4, FOAM, 0.8);
  }
  // smoke: chimneys light and quick, the charcoal hearths thick, grey and slow, all drifting east
  const puffs = (cx, cy, n, rise, drift, r0, r1, c0, c1) => {
    for (let k = 0; k < n; k++) {
      const a = frac(ph + k / n + (cx % 7) / 7), py = cy - 2 - a * rise, px = cx + a * drift + Math.sin(a * 5 + cx) * 1.2, r = (r0 + a * r1) * (a > 0.6 ? (1 - a) / 0.4 : 1);
      for (let yy = -6; yy <= 6; yy++) for (let xx = -6; xx <= 6; xx++) { const d = Math.hypot(xx, yy); if (d >= r) continue; set(px + xx, py + yy, mix(c0, c1, clamp((yy + xx * 0.5) / r + 0.3))); }
    }
  };
  for (const [cx, cy] of G.chimneys) puffs(cx, cy, 3, 18, 9, 1.3, 2.6, hx("#ece8e0"), hx("#9e9a94"));
  for (const [cx, cy] of G.clamps) puffs(cx, cy, 4, 26, 14, 1.8, 3.4, hx("#c8c4bc"), hx("#7c7872"));
  // deer in the glade: two grazing, one with its head up, the heads changing through the loop
  const deer = (x, y, fl, up) => {
    const BR = hx("#8a5632"), BL = hx("#b07a48"), DK = hx("#3e2618");
    for (let i = 0; i < 6; i++) { set(x + i * fl, y, BL); set(x + i * fl, y + 1, BR); }
    for (const i of [0, 1, 4, 5]) set(x + i * fl, y + 2 + (i & 1 ? 0 : 0), DK);
    set(x - fl, y, hx("#efe6d6")); // the pale rump
    if (up) { set(x + 6 * fl, y - 1, BR); set(x + 6 * fl, y - 2, BL); set(x + 7 * fl, y - 2, BR); set(x + 6 * fl, y - 3, DK); }
    else { set(x + 6 * fl, y + 1, BR); set(x + 7 * fl, y + 2, BR); }
  };
  const gx = GLADE[0] * U, gy = GLADE[1] * U;
  deer(gx - 18, gy + 4, 1, (f >> 2) % 4 === 1); deer(gx + 10, gy - 6, -1, (f >> 2) % 4 === 3); deer(gx + 2, gy + 12, 1, (f >> 3) === 1);
  // crows over the tower, rooks over Thistlewood
  const bird = (x, y, up, c) => { set(x, y, c); set(x - 1, y - (up ? 1 : 0), c); set(x + 1, y - (up ? 1 : 0), c); set(x - 2, y - (up ? 2 : 0), INK); set(x + 2, y - (up ? 2 : 0), INK); };
  for (let k = 0; k < 3; k++) { const a = -ph * TAU + k * 2.1; bird(KNOLL[0] * U + 2 + Math.cos(a) * 24, KNOLL[1] * U - 70 + Math.sin(a) * 9, (f + k * 2) % 4 < 2, hx("#2a2228")); }
  for (let k = 0; k < 2; k++) { const a = ph * TAU + k * 3.1; bird(110 + Math.cos(a) * 34, 120 + Math.sin(a) * 12, (f + k) % 4 < 2, hx("#2a2228")); }
  if (golden) for (let k = 0; k < B.wins.length; k++) if (((k * 5 + f) % 16) < 2) { const [x, y] = B.wins[k], j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 240; D[j + 2] = 176; }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  const B = BAKED[sun] || bake(sun);
  const img = new ImageData(new Uint8ClampedArray(B.img.data), W, H);
  live(img.data, ((frame % FRAMES) + FRAMES) % FRAMES, B);
  cv.getContext("2d").putImageData(img, 0, 0);
}

// a check for the lead (no drawing): every building, yard, well, log pile and hearth against the roads and lanes,
// and against the water
export function audit() {
  const G = GEO || buildGeo(), L = SUNS.noon.L, bad = [];
  for (const o of G.objs) {
    let s = null;
    if (o.t === "house" || o.t === "barn" || o.t === "mill") s = houseSprite({ ...o.o, t: o.t === "mill" ? "house" : o.t }, L, false).s;
    else if (o.t === "garden") s = gardenSprite(o.n, L);
    else if (o.t === "well") s = wellSprite(L);
    else if (o.t === "logs") s = logsSprite(L);
    else if (o.t === "clamp") s = clampSprite(L);
    else if (o.t === "tower") s = towerSprite(L);
    if (!s) continue;
    const x0 = Math.round(o.x) - s.ox, y0 = Math.round(o.y) - s.oy; let road = 0, lane = 0, wet = 0;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      if (!s.c[j * s.w + i]) continue; const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = Y * W + X; if (G.roadD[k] < 7) road++; if (G.laneD[k] < 2.5) lane++; if (G.kind[k]) wet++;
    }
    if (road || lane || wet) bad.push([o.t, +(o.x / U).toFixed(1), +(o.y / U).toFixed(1), road, lane, wet]);
  }
  return bad;
}
