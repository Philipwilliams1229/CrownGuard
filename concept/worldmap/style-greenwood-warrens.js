// ============ World map rework: THE GOBLIN WARRENS, the Greenwood's last level (high summer), on layout L ============
// Brief: art/briefs/worldmap-patches-r4.md, piece 1. The hand of style-greenwood-r2.js, taken through its sibling
// style-greenwood-barrow.js (same palette, water, road, houses, trees, light, sun handling and goblin kit; the helpers are
// copied here, not imported). A 240 x 160-unit piece of layout-final.js at 4 art px a unit (960 x 640): the window
// x 290..530, y 555..715 (gw5 at L 400,630 sits at 110,75 in it).
// THE PLACE: the Warrens, the horde's own country under the Greyfells, where the Greenwood ends. A low hill and three
// knolls riddled with burrow mouths (timber-propped, each with its fan of spoil), the hilltop torn to bare earth round the
// warchief's great hide lodge; broken palisade runs along the brows (never a ring), gates where the road passes, watch
// platforms, totems and skull poles, cook fires and smoking vents, wolf pens and a trampled muster ground; and all round
// it the felled ring where the warrens are eating into the Darkholt's old forest: stumps, log stacks, raw wood edge.
// Cinderholt (L 318,672) is the last Greenwood village down the road: a street village at the Darkholt's edge, half of it
// burnt, crofts behind, a well on its green, fields south of it; a charcoal burners' glade in the wood (its name).
// North, the Greyfells: spurs and gullies by the rock rule, scree, snow lying in the gullies, a tree line of pines; the
// road climbs to the Ravengate between two crags, a broken watchtower on the east shoulder, ravens over the pass.
// Water: the Elder rises at a spring under a rock at the fells' foot (L 455,662) and runs east along the Eldwood's edge
// out of the patch; a fell beck born under a snow patch falls over a rock step and joins it as a Y with a gravel bar.

export const FRAMES = 16;
export const note =
  "The Goblin Warrens, the Greenwood's last level, summer, under the Greyfells: a hill and three knolls riddled with " +
  "timber-propped burrow mouths and their spoil fans, the warchief's great hide lodge on the torn hilltop, broken " +
  "palisade runs on the brows with gates and watch platforms where the road passes, totems, skull poles, smoking vents, " +
  "wolf pens and a trampled muster ground; round it a felled ring of stumps and log stacks eating into the Darkholt's " +
  "old forest. Down the road Cinderholt, a street village at the wood's edge, half burnt, crofts and fields behind it, " +
  "and a charcoal burners' glade in the wood. North the road climbs to the Ravengate between two crags under a broken " +
  "watchtower. The Elder rises at a spring under a rock and runs east past the Eldwood; a fell beck born under a snow " +
  "patch falls over a rock step and joins it. Living: smoke, banners, the horde drilling, goblins running burrow to " +
  "burrow, wolves, ravens, the fall and the river flowing, cloud shadows.";

// ---- helpers copied from style-greenwood-fix.js (same hand) ----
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

// ---------- the barrow country's own ramps ----------
const WILD = R("#4b652c", "#5d7a36", "#728f42", "#8aa24f", "#a3b262");
const HIDE = R("#3e2c20", "#5a402c", "#79583a", "#987650", "#b39467", "#c9ae82");
const HIDE_D = R("#21160f", "#33231a", "#4a3222", "#634530", "#7f5c3e", "#9c7850"); // the warchief's lodge: smoked hides
const CHAR = R("#1c1714", "#2a221d", "#3a2f27", "#4c3e32");
const TRAMP = R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e");
const BARG = R("#33502a", "#466a2e", "#5a8234", "#6f973c", "#86aa48", "#9cbb58", "#afc86c");
const DOWNS = R("#62843a", "#74963f", "#88a64a", "#9cb458");
const BONE = hx("#e8e0c8"), BLOOD = hx("#8e2a22"), BLACKC = hx("#2a2228"), GOBG = hx("#5a7a2a");

// ---------- the warrens' own ramps ----------
const FELL = R("#3f4428", "#525532", "#67673c", "#7d7a48", "#958f58", "#aca46c");   // heather and bent grass on the fell foot
const SNOW = R("#7d88aa", "#a2aec8", "#c6d0e2", "#e2e9f2", "#f6f9fc");
const SPOIL = R("#4e3a26", "#664c30", "#80613c", "#9a784c", "#b08d5e");

// ---------- the country, in units (0..240 x 0..160 = L's x 290..530, y 555..715) ----------
const STOPS = { cinder: [28, 117], warrens: [110, 75] };
const ROAD_S = [[-6, 136], [0, 133.2], [6, 130], [18, 123], [28, 117], [40, 111], [52, 104], [64, 97.4], [76, 91], [88, 85], [99, 80], [110, 75]];
const ROAD_N = [[110, 75], [101, 68.5], [90, 61.5], [78, 54], [66, 47], [57, 40], [50.5, 33], [47, 25], [45, 16], [44, 7], [43.5, -6]];
const RIVERS = [ // pts, w (units) at the mouth end; src: thin at the source, full at the end; k 3 = fresh running water
  { id: 0, k: 3, w: 3.4, src: 0.3, pts: [[165, 107.2], [172, 103.6], [181, 100.8], [190, 99.2], [199, 97.4], [208, 95.4], [218, 93], [228, 90.8], [238, 89], [250, 87.4]] },
  { id: 1, k: 3, w: 1.25, src: 0.35, pts: [[184, 23.6], [185.6, 26.2], [184.2, 29], [184.5, 31.4], [184.8, 34.4], [186.9, 36.8], [185.2, 39.6], [182.4, 43.4], [183, 47.6], [186.8, 50.8], [189.2, 54.8], [186.8, 59.2], [183.6, 62.8], [184.4, 67.2], [188.8, 70.2], [192.2, 74.2], [190.4, 78.8], [188.4, 83], [190.8, 87.4], [195.4, 90.8], [200.6, 96.4]] },
];
const CONFL = [[0, 0.4, 1.5]];          // the Elder past the beck's join is this many px wider
const SPRINGS = [[165, 107.9, 1.7]];     // the Elder's spring pool under its rock [x, y, r]
const SNOWSRC = [184.2, 20.4, 2.3, 3.6];   // the snow patch the beck is born under
const FALL = [30.4, 33.8];               // the beck falls over a rock step between these rows (units)
const inFall = (yu, e = 0) => (yu > FALL[0] && yu < FALL[1] + e) || (yu > 37.4 && yu < 38.5 + e * 0.5) || (yu > 42.2 && yu < 43.1 + e * 0.5); // the big fall and two small ones lower on the fell
const SPINE = [[-12, 17], [20, 18.5], [50, 23], [82, 20], [150, 16], [210, 12], [252, 9]];
const HILLS = [[112, 66, 22, 74], [140, 55.5, 12, 36], [84, 47.5, 10, 28], [133, 97, 9, 24]]; // the warren hill and its knolls [x, y, r, height px]
const PEAKS = [ // [x, foot below the spine, half-width at the foot, height] (units); back rank first, the front rank drawn over it
  [-6, 7, 14, 26], [16, 6, 13, 24], [33, 5, 8, 17], [60, 5, 9, 18], [82, 7, 14, 28], [110, 6, 15, 31], [140, 6, 13, 26], [184, 3, 11, 20], [214, 6, 14, 27], [246, 6, 13, 24],
  [4, 16, 15, 24], [29, 17, 13, 27], [68, 17, 11, 23], [96, 16, 15, 28], [124, 15, 13, 22], [152, 15, 14, 27], [166, 15, 9, 18], [204, 15, 12, 23], [229, 14, 13, 26],
];
const CRAGS = [[35.5, 34.5, 1.05], [60.5, 37, 0.85]]; // the Ravengate's two shoulders
const RUIN = [67, 33.5];                                 // the old border watchtower on the east shoulder
const GLADE = [70, 86, 6.5];
const OUTLIERS = [[150, 44, 4, 3], [203, 50, 5, 3], [118, 140, 4, 2.6], [146, 139, 3.5, 2.4], [182, 139, 4, 3], [163, 114, 3.2, 2.2], [199, 129, 4, 3], [215, 74, 4.4, 3], [229, 60, 3.6, 2.6], [124, 122, 3, 2.2]]; // spinneys standing off the woods' edges                             // the charcoal burners' glade in the Darkholt
const MUSTER = [530, 342, 44, 18];                       // px ellipse: the horde's trampled muster ground
const PALIS = [ // the palisade runs along the brows (broken, never a ring); a road through one leaves a gate
  [[90.5, 71], [93, 64.5], [97.5, 58.5], [103.5, 54], [110, 51.5]],
  [[117.5, 50.6], [124.5, 51.4], [131, 55.6]],
  [[129, 64.5], [131.4, 70.5], [130.4, 77.5], [127, 82]],
  [[98.6, 83.4], [104, 79.4], [108, 82.2], [115, 84.2], [121, 83.6]],
  [[135, 47.2], [141.5, 45.6], [148.5, 49.2]],
];
// Cinderholt is a street village on the road: houses front it on both sides, the green with the well on the south side
const STREET = [[0, 133.2], [6, 130], [18, 123], [28, 117], [40, 111], [52, 104]];
const CROFTS = { w: [9, 14, 19, 24.5, 30, 35, 40, 45], e: [10, 15, 20, 25, 33, 38, 43], green: [25, 33] };
const CROFT_KIND = (side, k) => [2, 3, 2, 4, 3, 2, 4, 3][(k * 3 + (side ? 1 : 0) * 5) % 8]; // 2 garden, 3 orchard, 4 paddock
const croftLen = (side, k) => (9 + 6 * h2(k, side, 91)) * U;
const streetAt = (sU) => {
  let r = sU;
  for (let k = 0; k < STREET.length - 1; k++) { const [ax, ay] = STREET[k], [bx, by] = STREET[k + 1], l = Math.hypot(bx - ax, by - ay); if (r <= l || k === STREET.length - 2) { const t = r / l; return [ax + (bx - ax) * t, ay + (by - ay) * t, (bx - ax) / l, (by - ay) / l]; } r -= l; }
};
const LANES = [
  [[110, 75], [116.5, 70.5], [121, 64.5]], [[110.5, 75.5], [119, 81], [128, 84.5]], // up to the lodge; to the muster ground
  [[121.5, 62.5], [127, 58.5], [134, 56.5]], [[101, 67.5], [95, 60], [88.5, 51.5]],     // to the knolls
  [[64.6, 97], [67.4, 92.4], [69.5, 88.6]],                                          // the charcoal burners' track
];
const inStop = (x, y, r = 7) => Object.values(STOPS).some(([sx, sy]) => Math.hypot(x - sx, y - sy) < r);
const spineY = (xu) => interp(SPINE, xu) + (fbm(xu * 0.05, 1.7, 41, 2) - 0.5) * 5;
const footY = (xu) => spineY(xu) + 18 + (fbm(xu * 0.07, 4.2, 42, 3) - 0.5) * 8;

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
  const kind = new Uint8Array(N); // 0 land, 3 running water, 4 spring pool
  const bar = new Uint8Array(N);
  const rD = new Float32Array(N).fill(1e9), rS = new Float32Array(N), rLat = new Float32Array(N), rId = new Uint8Array(N);
  const rLen = RIVERS.map((r) => lineField(r.pts, r.w * U / 2 + 14, rD, rS, rLat, rId, r.id));
  const roadD = new Float32Array(N).fill(1e9);
  lineField(ROAD_S, 60, roadD); lineField(ROAD_N, 60, roadD);
  const laneD = new Float32Array(N).fill(1e9);
  for (const l of LANES) lineField(l, 6, laneD);
  // Cinderholt's ground: 1 frontage (trodden), 2 garden, 3 orchard, 4 paddock, 5 a croft's hedge, 6 the green
  const stD = new Float32Array(N).fill(1e9), stS = new Float32Array(N), stL = new Float32Array(N), croft = new Uint8Array(N);
  lineField(STREET, 80, stD, stS, stL);
  for (let i = 0; i < N; i++) {
    if (stD[i] > 75) continue; const sU = stS[i] / U, side = stL[i] > 0 ? 0 : 1, ed = side ? CROFTS.e : CROFTS.w, al = Math.abs(stL[i]);
    if (sU < ed[0] || sU >= ed[ed.length - 1] || al < 1.6) continue;
    if (side && sU >= CROFTS.green[0] && sU < CROFTS.green[1]) { if (al < 26 + 4 * Math.sin(sU * 1.3)) croft[i] = 6; continue; }
    let k = 0; while (sU >= ed[k + 1]) k++;
    const len = croftLen(side, k), wob = (vn(stS[i] / 9, side * 7, 92) - 0.5) * 3;
    if (al > len + wob + 1) continue;
    const front = 20 + (h2(k, side, 93) - 0.5) * 4;
    if (al < front) { croft[i] = 1; continue; }
    const eS = Math.min(sU - ed[k], ed[k + 1] - sU) * U;
    croft[i] = al > len + wob || (eS < 0.9 && !(side && (ed[k] === CROFTS.green[1] && sU - ed[k] < 1))) ? 5 : CROFT_KIND(side, k);
  }

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = (x + 0.5) / U, yu = (y + 0.5) / U;
    let k = 0;
    for (const [sx, sy, sr] of SPRINGS) if (Math.hypot(xu - sx, (yu - sy) * 1.3) + (vn(x / 3, y / 3, 33) - 0.5) * 0.4 < sr) k = 4;
    if (!k && rD[i] < 1e8) {
      const r = RIVERS[rId[i]], prog = clamp(rS[i] / rLen[rId[i]]);
      let hw = r.w * U / 2 * (r.src + (1 - r.src) * Math.sqrt(prog)) + (vn(rS[i] / 14, r.id, 31) - 0.5) * (r.id ? 0.8 : 1.6);
      for (const [id, p0, add] of CONFL) if (id === r.id && prog > p0) hw += add * sstep(p0, p0 + 0.06, prog);
      if (r.id === 1 && yu > FALL[1] && yu < FALL[1] + 2.6) hw += 2.4 * Math.sin((yu - FALL[1]) / 2.6 * Math.PI);
      if (r.id === 1 && yu > FALL[0] && yu < FALL[1]) hw += 0.9; // the plunge pool under the fall
      if (rD[i] < hw) k = 3;
    }
    kind[i] = k;
  }
  // a gravel bar on the downstream lip of the beck's join (round 3, note 9: shaped by the flow in the river's own frame)
  const barE = new Float32Array(N);
  for (const [bx, by, Rb, Hd, T, seed] of [[205.4, 95.1, 3.6, 4, 11, 47]]) {
    const ci = Math.round(by * U) * W + Math.round(bx * U), s0 = rS[ci], l0 = rLat[ci], id0 = rId[ci];
    for (let y = Math.floor((by - 6) * U); y < (by + 6) * U; y++) for (let x = Math.floor((bx - 8) * U); x < (bx + 8) * U; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x;
      if (kind[i] !== 3 || rId[i] !== id0) continue;
      const a = rS[i] - s0, c = rLat[i] - l0;
      let hw = a < 0 ? Rb * Math.sqrt(Math.max(0, 1 - (a / Hd) ** 2)) ** 0.6 : Rb * Math.max(0, 1 - a / T) ** 1.4;
      hw += (vn(x / 2.5, y / 2.5, seed) - 0.5) * (a < 0 ? 2.2 : 1.2) + (c > 0 ? 0.6 : -0.4) * Math.min(1, Math.max(0, a) / 6);
      const f = hw - Math.abs(c - Math.max(0, a) * 0.08);
      if (f > 0.7) { bar[i] = 1; kind[i] = 0; barE[i] = f; }
    }
  }
  const water = new Uint8Array(N), land = new Uint8Array(N);
  for (let i = 0; i < N; i++) { water[i] = kind[i] ? 1 : 0; land[i] = kind[i] ? 0 : 1; }
  const dW = dist(land), dL = dist(water);

  // wetness: the spring head, the snow patch's melt, the join
  const wet = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U, n = (fbm(xu * 0.2, yu * 0.2, 3, 3) - 0.5) * 0.5;
    let w = 0;
    for (const [sx, sy] of SPRINGS) w = Math.max(w, 1 - Math.hypot(xu - sx, (yu - sy) * 1.2) / 6 + n);
    w = Math.max(w, (1 - Math.hypot((xu - 198) / 7, (yu - 99) / 4) + n) * 0.8);
    if (rD[i] < 9 && kind[i] === 0) w = Math.max(w, 0.3 * (1 - rD[i] / 9));
    wet[i] = clamp(w);
  }

  // height (px): the lowland's swell, the warren hill and its knolls, the Greyfells (spurs and gullies), the road's notch
  // through the Ravengate, valleys at the water
  const Hh = new Float32Array(N), mW = new Float32Array(N), rdgA = new Float32Array(N), gulA = new Uint8Array(N);
  const spineC = new Float32Array(W), footC = new Float32Array(W);
  for (let x = 0; x < W; x++) { spineC[x] = spineY(x / U); footC[x] = footY(x / U); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    let h = 8 + 10 * fbm(xu * 0.03, yu * 0.03, 61, 4) + 4 * fbm(xu * 0.1, yu * 0.1, 62, 3);
    for (const [hx0, hy0, hr, hh] of HILLS) { const d = Math.hypot(xu - hx0, (yu - hy0) * 1.15) + (fbm(xu * 0.12, yu * 0.12, 63, 2) - 0.5) * 6; h += hh * Math.exp(-(d * d) / (2 * (hr * 0.62) ** 2)); }
    const fd = footC[x] - yu, m = sstep(0, 20, fd), ys = spineC[x], yf = footC[x];
    if (fd > -9) { // the fells: ridged noise at three scales (spurs, ribs, knuckles) under an envelope falling to the foot;
      // the bake reads it in three hard tones a material (lit / mid / shaded), so faces stay small and crisp (round 3, note 8)
      const g = Math.exp(-(((xu - 47) / 17) ** 2));
      const Hc = (20 + 6 * fbm(xu * 0.03, 2.2, 45, 2)) * (1 - 0.5 * g) * (0.7 + 0.3 * sstep(8, 30, xu));
      const t = (yu - ys) / (yf - ys), env = Hc * (t < 0 ? 1 + Math.max(-0.3, t * 0.25) : Math.pow(1 - clamp(t / 1.25), 1.7));
      const rid = (fx, fy, sd) => 1 - Math.abs(2 * fbm(fx, fy, sd, 3) - 1);
      const rl = rid(x * 0.011, y * 0.02, 43), rm = rid(x * 0.028, y * 0.042, 48), rs = rid(x * 0.07, y * 0.09, 49);
      let hm = env * (0.3 + 0.48 * rl * rl + 0.22 * rm) + env * 0.07 * rs;
      for (const [cx2, cy2, cs] of CRAGS) hm += 16 * cs * Math.exp(-(((xu - cx2) / 5) ** 2 + ((yu - cy2) / 4) ** 2));
      h += Math.max(0, hm) * sstep(-9, 2, fd);
      rdgA[i] = t; gulA[i] = rl < 0.35 ? 1 : 0;
    }
    mW[i] = m;
    if (roadD[i] < 44 && yu < 62) h = Math.min(h, 12 + 22 * sstep(48, 6, yu) + roadD[i] * 0.75); // the pass road's notch
    h *= sstep(0, 34, dL[i]) * 0.45 + 0.55;
    if (kind[i] || bar[i]) h = 0;
    Hh[i] = h;
  }
  const Hs = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += Hh[yy * W + xx]; n++;
    }
    Hs[y * W + x] = kind[y * W + x] ? 0 : s / n;
  }
  // the peaks (round 4 note 3): each a cone seen from the south, a ragged silhouette, its ridge wandering; pk = index + 1,
  // pkU = across the face (-1 west edge .. 1 east edge), pkV = up the peak (0 foot .. 1 summit)
  const pk = new Int16Array(N), pkU = new Float32Array(N), pkV = new Float32Array(N);
  PEAKS.forEach(([px, off, b, ht], pi) => {
    const fy = spineY(px) + off, ay = fy - ht;
    for (let y = Math.max(0, Math.floor(ay * U)); y < Math.min(H, Math.ceil((fy + 1) * U)); y++) {
      const yu = y / U, t = (fy - yu) / ht; if (t < 0 || t > 1) continue;
      const rx = px + (vn(t * 4, pi, 701) - 0.5) * b * 0.25 * t;
      const hw = (b * Math.pow(1 - t, 0.95) + (t < 0.22 ? (0.22 - t) * b * 0.9 : 0)) * (1 + (vn(yu * 0.9, pi * 3, 702) - 0.5) * 0.34);
      for (let x = Math.max(0, Math.floor((rx - hw - 1) * U)); x < Math.min(W, Math.ceil((rx + hw + 1) * U)); x++) {
        const xu = x / U, u = (xu - rx) / Math.max(0.3, hw), i = y * W + x;
        if (Math.abs(u) > 1 || kind[i] || roadD[i] < 9) continue;
        pk[i] = pi + 1; pkU[i] = u; pkV[i] = t; Hs[i] = Math.max(Hs[i], 24);
      }
    }
  });

  // the warrens: dug ground on the hill and knolls (digK), the felled ring round them eating into the Darkholt (cutK)
  const digK = new Float32Array(N), cutK = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    let d = 0;
    for (const [hx0, hy0, hr] of HILLS) d = Math.max(d, 1 - Math.hypot(xu - hx0, (yu - hy0) * 1.15) / (hr * 1.05));
    digK[i] = d + (fbm(xu * 0.11, yu * 0.11, 71, 3) - 0.5) * 0.55;
    cutK[i] = 1 - Math.hypot((xu - 118) / 38, (yu - 72) / 27) + (fbm(xu * 0.08, yu * 0.08, 77, 3) - 0.5) * 0.9;
  }
  const inGlade = (xu, yu) => Math.hypot(xu - GLADE[0], (yu - GLADE[1]) * 1.2) + (vn(xu / 2, yu / 2, 79) - 0.5) * 1.6 < GLADE[2];
  const busy = (x, y) => { const xu = x / U, yu = y / U, j = y * W + x; return inStop(xu, yu, 9) || inGlade(xu, yu) || croft[j] || Math.hypot((x - MUSTER[0]) / (MUSTER[2] + 14), (y - MUSTER[1]) / (MUSTER[3] + 10)) < 1; };
  // wood masks: the Darkholt (old forest, its east end being felled), the Eldwood south of the Elder
  const woodK = new Float32Array(N), stumpZ = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 4.2 * U || laneD[i] < 6 || busy(x, y) || dL[i] < 5 || mW[i] > 0.3) continue;
    const n = (fbm(xu * 0.07, yu * 0.07, 9, 3) - 0.5) * 0.45;
    const dark = 1 - Math.hypot((xu - 62) / 104, (yu - 68) / 35) + n;
    const wx = xu + (fbm(xu * 0.05, yu * 0.05, 301, 3) - 0.5) * 26, wy = yu + (fbm(xu * 0.05, yu * 0.05, 302, 3) - 0.5) * 16; // warped: bays and tongues
    const bays = (fbm(xu * 0.17, yu * 0.17, 303, 2) - 0.5) * 0.42;
    const cop = Math.max(1 - Math.hypot((wx - 132) / 13, (wy - 130) / 7), 1 - Math.hypot((wx - 156) / 15, (wy - 150) / 8), 1 - Math.hypot((wx - 170) / 9, (wy - 124) / 6)) * 0.55 + (fbm(xu * 0.16, yu * 0.16, 12, 2) - 0.5) * 0.5 + bays;
    const eld = 1 - Math.hypot((wx - 236) / 82, (wy - 152) / 58) + n + bays;
    let outl = -1; for (const [ox, oy, orx, ory] of OUTLIERS) outl = Math.max(outl, (1 - Math.hypot((xu - ox) / orx, (yu - oy) / ory)) * 0.5 + (vn(xu / 1.5, yu / 1.5, 304) - 0.5) * 0.3);
    const foot = 1 - Math.hypot((wx - 172) / 62, (wy - 58) / 15) + n + bays, spr = 1 - Math.hypot((xu - 166) / 13, (yu - 104) / 8);
    let k = Math.max(dark, eld * 0.95, cop, outl, foot * 0.9 - Math.max(0, spr) * 2 - (rD[i] < 30 ? 1 : 0)) - mW[i] * 1.5;
    if (k > 0.1 && cutK[i] > 0) { if (cutK[i] < 0.42) stumpZ[i] = 1; continue; }
    if (k > 0.1) woodK[i] = k;
  }

  // fields: Cinderholt's (1) south of the road, the old crofters' fields east of it gone wild since the horde came (2)
  const fieldId = new Int16Array(N).fill(-1), hedge = new Uint8Array(N), fieldKind = new Uint8Array(N);
  const R2 = rng(5), crops = [];
  for (let n = 0; n < 400; n++) { const r = R2(); crops.push({ c: r < 0.26 ? 0 : r < 0.42 ? 1 : r < 0.62 ? 2 : r < 0.9 ? 3 : 4, a: R2() * Math.PI, t: R2() }); }
  const inFields = (xu, yu) => {
    const n = (fbm(xu * 0.06, yu * 0.06, 15, 3) - 0.5) * 0.6;
    if (Math.hypot((xu - 34) / 46, (yu - 148) / 18) + n < 1) return 1;
    if (Math.hypot((xu - 98) / 28, (yu - 134) / 17) + n < 1) return 2;
    return 0;
  };
  // round 3, rule 1: whole plots (14 x 10.5 units = 56 x 42 art px) are the unit; the farm's edge is the plots' hedged edges
  const ca = -0.42, cs = Math.cos(ca), sn = Math.sin(ca), PU = 14, PV = 10.5;
  const cellOf = new Int32Array(N).fill(-1), cellUV = new Float32Array(N * 2), cells = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 6.5 || laneD[i] < 2.5 || woodK[i] || stumpZ[i] || busy(x, y) || mW[i] > 0.05 || digK[i] > 0.1) continue;
    const wx = xu + (vn(xu * 0.05, yu * 0.05, 16) - 0.5) * 9, wy = yu + (vn(xu * 0.05, yu * 0.05, 17) - 0.5) * 9;
    const u = (wx * cs + wy * sn) / PU, v0 = (-wx * sn + wy * cs) / PV;
    const gu = Math.floor(u), v = v0 + h2(gu, 0, 18) * 0.7, gv = Math.floor(v), key = (gu + 500) * 1000 + gv + 500;
    let c = cells.get(key); if (!c) cells.set(key, c = { n: 0, sx: 0, sy: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1, gu, gv });
    c.n++; c.sx += xu; c.sy += yu; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
    cellOf[i] = key; cellUV[i * 2] = u; cellUV[i * 2 + 1] = v;
  }
  const full = PU * PV * U * U, ck = (gu, gv) => (gu + 500) * 1000 + gv + 500;
  for (const c of cells.values()) c.fk = c.n > full * 0.15 ? inFields(c.sx / c.n, c.sy / c.n) : 0;
  for (const c of cells.values()) if (!c.fk && c.n > full * 0.3) {
    const ks = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([du, dv]) => cells.get((c.gu + du + 500) * 1000 + c.gv + dv + 500)?.fk || 0).filter(Boolean);
    if (ks.length >= 3) c.fn = ks[0];
  }
  for (const c of cells.values()) { if (c.fn) c.fk = c.fn; c.up = c; c.gn = c.n; c.gx0 = c.x0; c.gx1 = c.x1; c.gy0 = c.y0; c.gy1 = c.y1; }
  const root = (c) => { while (c.up !== c) c = c.up = c.up.up; return c; };
  const small = (r) => r.gn < 2240 || r.gx1 - r.gx0 < 54 || r.gy1 - r.gy0 < 38;
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let pass = 0; pass < 8; pass++) for (const c of [...cells.values()].sort((p, q) => root(p).gn - root(q).gn)) {
    const r = root(c); if (!c.fk || !small(r)) continue;
    let best = null;
    for (const [du, dv] of NB) { const nb = cells.get(ck(c.gu + du, c.gv + dv)); if (!nb || nb.fk !== c.fk) continue; const q = root(nb); if (q !== r && (!best || q.gn < best.gn)) best = q; }
    if (!best) continue;
    r.up = best; best.gn += r.gn; best.gx0 = Math.min(best.gx0, r.gx0); best.gx1 = Math.max(best.gx1, r.gx1); best.gy0 = Math.min(best.gy0, r.gy0); best.gy1 = Math.max(best.gy1, r.gy1);
  }
  for (const c of cells.values()) if (c.fk && small(root(c))) c.fk = 0;
  for (let i = 0; i < N; i++) {
    if (cellOf[i] < 0) continue; const c = cells.get(cellOf[i]), fk = c.fk; if (!fk) continue;
    const x = i % W, y = (i / W) | 0, u = cellUV[i * 2], v = cellUV[i * 2 + 1], r = root(c);
    fieldId[i] = ((r.gu * 31 + r.gv * 17) % 400 + 400) % 400; fieldKind[i] = fk;
    const su = frac(u) < 0.5 ? -1 : 1, sv = frac(v) < 0.5 ? -1 : 1, same = (du, dv) => { const nb = cells.get(ck(c.gu + du, c.gv + dv)); return nb && nb.fk && root(nb) === r; };
    const eu = same(su, 0) ? 99 : Math.min(frac(u), 1 - frac(u)) * PU, ev = same(0, sv) ? 99 : Math.min(frac(v), 1 - frac(v)) * PV;
    const hw = fk === 2 ? 0.75 + (vn(x / 7, y / 7, 19) - 0.5) * 0.6 : 0.42;
    if ((eu < hw || ev < hw) && !(fk === 2 && vn(x / 9, y / 9, 20) > 0.72)) hedge[i] = 1;
  }

  GEO = { pk, pkU, pkV, croft, stS, stL, barE, laneD, kind, bar, rD, rS, rLat, rId, rLen, roadD, wet, dW, dL, H: Hs, mW, rdg: rdgA, gul: gulA, digK, cutK, stumpZ, woodK, fieldId, fieldKind, hedge, crops, inGlade, objs: null };
  GEO.objs = placeObjects(GEO);
  // the spoil fans under the burrow mouths (index of the burrow + 1), laid after the objects are placed
  const spoil = new Int16Array(N);
  GEO.burrows.forEach(([bx, by, big], bi) => {
    const L2 = big ? 1.4 : 1;
    for (let dy = 0; dy <= 7 * L2; dy++) for (let dx = -16 * L2; dx <= 16 * L2; dx++) {
      const x = Math.round(bx + dx), y = Math.round(by + dy); if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const q = Math.hypot(dx / ((5.5 + dy * 1.4) * L2), dy / (6.5 * L2)) + (vn(x / 2.5, y / 2.5, 81 + bi) - 0.5) * 0.35; // a low apron spreading downhill
      const j = y * W + x; if (q < 1 && !kind[j] && roadD[j] > 6.5) spoil[j] = bi + 1;
    }
  });
  GEO.spoil = spoil;
  // worn earth tracks between neighbouring mouths and up to the lodge; the midden east of the lodge
  const track = new Uint8Array(N), BW = GEO.burrows;
  const lay = (ax, ay, bx, by) => { const l = Math.hypot(bx - ax, by - ay); for (let s = 0; s <= l; s += 0.5) { const t = s / l, wob = (vn(s / 9, ax + ay, 711) - 0.5) * 5, x = Math.round(ax + (bx - ax) * t - (by - ay) / l * wob), y = Math.round(ay + (by - ay) * t + (bx - ax) / l * wob);
    for (const [dx, dy] of [[0, 0], [1, 0]]) { const j = (y + dy) * W + x + dx; if (j >= 0 && j < N && !kind[j] && roadD[j] > 5) track[j] = 1; } } };
  BW.forEach(([ax, ay], bi) => { const nb = BW.map(([bx, by], bj) => [Math.hypot(bx - ax, by - ay), bx, by, bj]).filter((q) => q[3] !== bi && q[0] < 64).sort((p2, q) => p2[0] - q[0]).slice(0, 2);
    for (const [, bx, by] of nb) lay(ax, ay + 2, bx, by + 2); if (Math.hypot(ax - 451, ay - 250) < 90 && bi % 2) lay(ax, ay + 2, 451, 256); });
  for (let y = 258; y < 286; y++) for (let x = 466; x < 500; x++) { const j = y * W + x; if (Math.hypot((x - 483) / 13, (y - 271) / 7) + (vn(x / 3, y / 3, 712) - 0.5) * 0.45 < 1 && !kind[j] && roadD[j] > 6) track[j] = 2; }
  GEO.track = track;
  const flow = [], still = [];
  for (let i = 0; i < N; i++) {
    if (kind[i] === 3) flow.push(i);
    if (kind[i] === 4 && dW[i] >= 1.5) still.push(i);
  }
  GEO.flow = flow; GEO.still = still;
  return GEO;
}

// =============== objects ===============
function placeObjects(G) {
  const objs = [], R3 = rng(31), occupied = [];
  const free = (x, y, r) => occupied.every(([ox, oy, or]) => Math.hypot(x - ox, y - oy) > r + or);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : (y | 0) * W + (x | 0));
  const addTree = (x, y, r, sp, o = {}) => { objs.push({ t: "tree", x, y, r, sp, o, by: y + r }); occupied.push([x, y, r * 0.8]); };
  const P = (t, x, y, o = {}, occ = 0) => { objs.push({ t, x, y, by: o.by ?? y, o }); if (occ) occupied.push([x, y - 2, occ]); };
  const B = (t, x, y, o) => { objs.push({ t, x, y, by: y, o }); occupied.push([x + (o.w || 8) / 2, y - 3, (o.w || 8) * 0.8]); };
  // round 3, rule 5: no building stands on a road or lane: its whole footprint (and a pixel round it) must be clear of both
  const clearOf = (x0, y0, x1, y1) => { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const j = at(x, y); if (j >= 0 && (G.roadD[j] < 6 || G.laneD[j] < 1.6 || G.kind[j])) return false; } return true; };
  const roadOK = (x, y, d) => { const j = at(x, y); return j >= 0 && G.roadD[j] >= d && G.laneD[j] >= 3 && !G.kind[j]; };

  // ---- the warren hill: the warchief's lodge on its crown, burrow mouths round every flank, palisade runs on the brows ----
  P("lodge", 426, 251, { w: 50, by: 251 }, 26); occupied.push([451, 232, 32]); P("tent", 413, 254, { chief: 1 }, 6); P("tent", 506, 264, { chief: 1 }, 6);
  P("fire", 470, 262, {}, 3); P("fire", 428, 268, {}, 3);
  const burrows = [];
  const tryBurrow = (x, y, big) => {
    x = Math.round(x); y = Math.round(y);
    if (!roadOK(x, y, 16) || !roadOK(x, y + 9, 12) || G.laneD[at(x, y)] < 9 || G.laneD[at(x, y + 6)] < 6 || !free(x, y, big ? 9 : 7) || G.mW[at(x, y)] > 0.15) return false;
    burrows.push([x, y, big]); P("burrow", x, y, { big, lit: h2(x, y, 5) < 0.4 }, big ? 10 : 8); return true;
  };
  HILLS.forEach(([hx0, hy0, hr], hi) => {
    const want = [15, 6, 5, 4][hi];
    for (let k = 0, got = 0; k < 400 && got < want; k++) {
      const a = R3() * TAU, d = (0.3 + R3() * 0.75) * hr;
      if (Math.sin(a) < -0.6 && R3() < 0.7) continue; // most on the flanks we look at
      if (tryBurrow((hx0 + Math.cos(a) * d) * U, (hy0 + Math.sin(a) * d * 0.85) * U, hi === 0 && got < 3)) got++;
    }
  });
  for (let k = 0, got = 0; k < 600 && got < 7; k++) { // burrows pushed out into the felled ring, toward the wood
    const x = R3() * W, y = R3() * H, j = at(x, y); if (j < 0 || !G.stumpZ[j]) continue; if (tryBurrow(x, y, false)) got++;
  }
  G.burrows = burrows;
  for (const [x, y] of [[452, 226], [470, 238], [426, 234], [500, 222], [540, 236], [354, 200]]) { const j = at(x, y); if (j >= 0 && roadOK(x, y, 10) && free(x, y, 3)) P("vent", x, y, {}, 3); }
  // the palisade runs: stakes every 7 px along each line, a gap where the road crosses (a gate: a watch platform and skull poles
  // either side), and a few breaks; a log stack behind some
  for (const line of PALIS) {
    const pts = cat(line, 8).map(([x, y]) => [x * U, y * U]);
    let prevOK = null, acc = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], l = Math.hypot(bx - ax, by - ay);
      for (let t = 0; t < l; t += 1) {
        acc += 1; if (acc < 7) continue; acc = 0;
        const x = Math.round(ax + (bx - ax) * t / l), y = Math.round(ay + (by - ay) * t / l), j = at(x, y);
        const ok = j >= 0 && G.roadD[j] > 11 && G.laneD[j] > 4 && !G.kind[j];
        if (prevOK !== null && ok !== prevOK && j >= 0 && G.roadD[j] < 30) { // a gate edge
          { const sg = ok ? 1 : -1, d = [4, 7, 10, 13].find((d) => clearOf(x + sg * d - 4, y - 3, x + sg * d + 4, y + 1)); if (d !== undefined) { P("watch", x + sg * d, y + 1, { by: y + 1 }, 6); P("skull", x + sg * (d - 6), y + 5, {}, 1); } }
        }
        prevOK = ok;
        if (!ok || h2(x, y, 7) < 0.07) continue;
        P("stakes", x, y, { n: x * 7 + y });
      }
    }
  }
  // totems and skull poles at the gates and up the lodge's lane; banners
  for (const [x, y, k] of [[420, 300, "totem"], [452, 312, "skull"], [382, 266, "skull"], [396, 244, "totem"], [470, 282, "totem"], [486, 254, "skull"], [418, 228, "skull"]]) if (roadOK(x, y, 8) && free(x, y, 2)) P(k, x, y, {}, 2);
  for (const [x, y, c] of [[486, 228, 1], [372, 236, 0], [516, 300, 0], [392, 324, 1]]) if (roadOK(x, y, 8)) P("banner", x, y, { c }, 2);
  // the muster ground: hide tents round it, cook fires, wolf pens beyond
  const [mx, my, mrx, mry] = MUSTER, R4 = rng(77);
  for (const [ring, n0] of [[1.3, 16], [1.7, 20]]) for (let k = 0; k < n0; k++) {
    const a = (k / n0) * TAU + R4() * 0.15 + ring, rr2 = ring + R4() * 0.2;
    const x = Math.round(mx + Math.cos(a) * mrx * rr2), y = Math.round(my + Math.sin(a) * mry * rr2 * 1.1);
    if (!roadOK(x, y, 12) || !free(x, y, 5.5) || G.mW[at(x, y)] > 0.1) continue;
    const tw = 9 + ((R4() * 5) | 0);
    if (!clearOf(x - (tw >> 1) - 1, y - 8, x + (tw >> 1) + 1, y)) continue;
    P("tent", x, y, { w: tw, paint: R4() < 0.3 }, 5.5);
  }
  for (const [x, y] of [[530, 330], [502, 356], [560, 352]]) P("fire", x, y, {}, 3);
  for (const [x, y, prx, pry] of [[620, 300, 15, 8], [628, 330, 12, 7]]) { P("pen", x, y, { rx: prx, ry: pry, by: y - pry }); occupied.push([x, y, prx + 2]); }
  // the felled ring: stumps, log stacks where the wood was dragged out
  for (let n = 0; n < 9000; n++) {
    const x = R3() * W, y = R3() * H, j = at(x, y); if (j < 0 || !G.stumpZ[j] || !roadOK(x, y, 8)) continue;
    if (R3() < 0.03 && free(x, y, 7)) { P("logs", Math.round(x), Math.round(y), {}, 6); continue; }
    if (free(x, y, 2.5)) P("stump", Math.round(x), Math.round(y), {}, 2.2);
  }

  // ---- the Ravengate: two crags, the broken watchtower and its fallen stones ----
  const crag = (x, y, s) => { objs.push({ t: "crag", x, y, s, by: y + s * 2 }); occupied.push([x, y, s * 12]); };
  for (const [cx, cy, s] of CRAGS) crag(cx * U, cy * U + 8, s);
  P("tower", RUIN[0] * U, RUIN[1] * U, { st: "broken", by: RUIN[1] * U + 4 }, 9);
  P("rubble", RUIN[0] * U + 12, RUIN[1] * U + 6, { n: 41, by: RUIN[1] * U + 8 });
  P("rubble", RUIN[0] * U - 13, RUIN[1] * U + 4, { n: 42, by: RUIN[1] * U + 6 });
  crag(SPRINGS[0][0] * U, SPRINGS[0][1] * U - 8, 0.55); // the Elder's spring rock, uphill of its pool

  // ---- Cinderholt: the street village, half burnt; its green and well; crofts behind ----
  {
    const roofs = [THATCH, THATCH, TILE, THATCH, TILE];
    const house = (side, sU, w, burnt, barn) => {
      const [xu, yu, tx, ty] = streetAt(sU), px = xu * U, py = yu * U, ex = -ty, ey = tx, sg = side ? 1 : -1;
      for (const off of [8, 10, 12, 14]) {
        const cxp = px + ex * sg * (off + w / 2), cyp = py + ey * sg * (off + w / 2), x = Math.round(cxp - w / 2), y = Math.round(cyp + 6);
        if (!clearOf(x, y - 13, x + w, y)) continue;
        if (burnt) B("burnt", x, y, { w }); else B(barn ? "barn" : "house", x, y, barn ? { w, roof: THATCH } : { w, roof: roofs[(Math.round(sU) + side) % 5], smoke: 1 });
        return;
      }
    };
    CROFTS.w.slice(0, -1).forEach((e, k) => house(0, e + 2.5, 12 + (k % 3), [1, 4, 6].includes(k), 0));
    CROFTS.e.slice(0, -1).forEach((e, k) => { if (e === CROFTS.green[0]) return; house(1, e + 2.5, k === 5 ? 17 : 12 + (k % 2) * 2, [2, 3].includes(k), k === 5); });
    { const [xu, yu, tx, ty] = streetAt(29), x = Math.round(xu * U - ty * 16), y = Math.round(yu * U + tx * 16); P("well", x, y, {}, 4); }
    for (const side of [0, 1]) { const ed = side ? CROFTS.e : CROFTS.w;
      for (let k = 0; k < ed.length - 1; k++) {
        if (side && ed[k] === CROFTS.green[0]) continue;
        const kind2 = CROFT_KIND(side, k), len = croftLen(side, k), sm = (ed[k] + ed[k + 1]) / 2, [xu, yu, tx, ty] = streetAt(sm), sg = side ? 1 : -1;
        const pt = (o) => [xu * U - ty * sg * o, yu * U + tx * sg * o];
        if (kind2 === 2) for (let o = 26; o + 8 < len; o += 16) { const [x, y] = pt(o); objs.push({ t: "garden", x: Math.round(x - 5), y: Math.round(y + 3), by: y - 1, n: x + y }); }
        else if (kind2 === 3) for (let o = 27; o + 4 < len; o += 11) for (const d of [-1, 1]) { const [x, y] = pt(o + (d > 0 ? 5 : 0)); addTree(Math.round(x - tx * d * 5), Math.round(y - ty * d * 5) + 2, 2.6, OAK); }
        else { const [x, y] = pt(len * 0.6); for (let n = 0; n < 2; n++) objs.push({ t: "hay", x: Math.round(x + n * 6 - 3), y: Math.round(y + (n % 2) * 3), by: y }); }
      }
    }
  }
  // the charcoal burners' glade: two smoking clamps, a hut, log stacks
  { const gx = GLADE[0] * U, gy = GLADE[1] * U;
    P("clamp", gx - 8, gy + 2, {}, 6); P("clamp", gx + 10, gy - 6, {}, 6); P("hut", gx + 12, gy + 10, { w: 10 }, 6); P("logs", gx - 14, gy - 8, {}, 5); P("logs", gx - 2, gy + 14, {}, 5); }

  // ---- the woods: a dense poisson of crowns, deeper = darker and bigger ----
  const tryTree = (x, y, r, sp, minD) => { if (at(x, y) < 0 || !free(x, y, r * minD)) return false; addTree(x, y, r, sp); return true; };
  for (let n = 0; n < 60000; n++) {
    const x = R3() * W, y = R3() * H - 4, i = at(x, Math.max(0, y)); if (i < 0) continue;
    const k = G.woodK[i]; if (!k) continue;
    if (k < 0.16) { tryTree(x, y, 4.4 + R3() * 2, R3() < 0.5 ? OAK : BEECH, 0.72); continue; }
    const deep = clamp((k - 0.14) / 0.5), r = 4.6 + R3() * 2.2 + deep * 1.6, east = x > 640;
    tryTree(x, y, r, deep > 0.35 ? (R3() < (east ? 0.04 : 0.16) ? YEW : OLD) : deep > 0.12 ? (R3() < (east ? 0.3 : 0.6) ? OLD : OAK) : (R3() < 0.6 ? OAK : BEECH), 0.68);
  }
  // pines on the fells' foot thinning up to a tree line; a dark knot of them each side of the pass
  for (let n = 0; n < 30000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0 || G.kind[i] || !roadOK(x, y, 9)) continue;
    const m = G.mW[i], onPk = G.pk[i]; if (onPk ? G.pkV[i] > 0.32 || G.pkV[i] < 0.03 : (m < 0.06 || m > 0.62 || G.H[i] > 70)) continue;
    const pass = Math.hypot(x / U - 46, (y / U - 40) / 1.5) < 18;
    if (R3() > (onPk ? 0.16 : (pass ? 0.12 : 0.09) * (1 - m)) || !free(x, y, 3.2)) continue;
    const h = Math.round(9 + R3() * 5 - m * 3); objs.push({ t: "pine", x: Math.round(x), y: Math.round(y), h, by: y }); occupied.push([x, y, 3]);
  }
  const okLand = (j, x, y) => j >= 0 && !G.kind[j] && !G.bar[j] && G.roadD[j] >= 9 && G.laneD[j] >= 4 && !G.croft[j] && !inStop(x / U, y / U, 8) && G.mW[j] < 0.08 && G.digK[j] < 0.05 && !G.stumpZ[j];
  const lone = (x, y, r, sp) => { if (at(x, y) < 0 || !free(x, y, r * 0.85)) return false; addTree(x, y, r, sp, { lone: 1 }); return true; };
  for (let n = 0; n < 4000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (!okLand(i, x, y)) continue;
    if (G.hedge[i] && R3() < (G.fieldKind[i] === 2 ? 0.3 : 0.14)) {
      const wild = G.fieldKind[i] === 2, sp = wild ? (R3() < 0.5 ? ALDER : OAK) : R3() < 0.6 ? OAK : BEECH, m = 2 + (R3() < 0.4 ? 1 : 0);
      for (let q = 0, got = 0; q < 14 && got < m; q++) { const tx = x + (R3() - 0.5) * 26, ty = y + (R3() - 0.5) * 12, j = at(tx, ty); if (j >= 0 && G.hedge[j] && okLand(j, tx, ty) && lone(tx, ty, wild ? 3.6 + R3() * 1.4 : 5.5 + R3() * 1.5, sp)) got++; }
      continue;
    }
    if (G.fieldId[i] >= 0 || G.woodK[i]) continue;
    if (G.wet[i] > 0.4) { if (R3() < 0.06) tryTree(x, y, 3.8 + R3() * 1.6, R3() < 0.5 ? WILLOW : ALDER, 2.2); continue; }
    if (R3() < 0.008) {
      const m = 2 + (R3() < 0.4 ? 1 : 0), sp = R3() < 0.55 ? OAK : BEECH;
      for (let q = 0; q < m; q++) { const a = R3() * TAU, d = q ? 9 + R3() * 4 : 0, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.6, j = at(tx, ty);
        if (!okLand(j, tx, ty) || G.fieldId[j] >= 0) continue; lone(tx, ty, 5.5 + R3() * 1.5, sp); }
    }
  }
  // alders and willows along the Elder and the beck
  for (let n = 0; n < 3000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (!okLand(i, x, y)) continue;
    if (G.dL[i] > 5 && G.dL[i] < 11 && R3() < 0.05) lone(x, y, 4.4 + R3() * 1.5, R3() < 0.55 ? ALDER : WILLOW);
  }
  // alders on the outside of the beck's bends in the meadow
  { const P0 = RIVERS[1].pts;
    for (let k = 7; k < P0.length - 1; k++) {
      const [ax, ay] = P0[k - 1], [bx, by] = P0[k], [cx, cy] = P0[k + 1], nx = bx - (ax + cx) / 2, ny = by - (ay + cy) / 2, l = Math.hypot(nx, ny); if (l < 0.6) continue;
      for (const [d, s2] of [[2.9, 0], [3.4, 2.4], [3.2, -2.4]]) { const tx = (bx + nx / l * d - ny / l * s2) * U, ty = (by + ny / l * d + nx / l * s2) * U, j = at(tx, ty); if (okLand(j, tx, ty) && G.dL[j] > 3) lone(tx, ty, 3.8 + R3() * 1.4, R3() < 0.7 ? ALDER : WILLOW); }
    } }
  // reeds at the spring head and the join
  for (let n = 0; n < 2400; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0 || G.kind[i] || G.roadD[i] < 8) continue;
    if (G.wet[i] > 0.55 && free(x, y, 1)) objs.push({ t: "reeds", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0 });
  }
  objs.sort((a, b) => a.by - b.by);
  return objs;
}

// =============== sprite kit (copied from style-greenwood-fix.js) ===============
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
  const wallH = o.huge ? 11 : big ? 8 : barn ? 6 : 5, roofH = o.huge ? 17 : big ? 11 : barn ? 8 : 7, tower = chapel ? 20 : 0;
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
  const lh = Math.hypot(L[0], L[1]), Lx = L[0] / lh, Ly = L[1] / lh;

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
    else if (o.t === "pine") disc(o.x, o.y - 1, 2.5, 1.5, o.h);
    else if (o.t === "house" || o.t === "barn") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, o.t === "barn" ? 9 : 7);
    else if (o.t === "lodge") disc(o.x + o.o.w / 2, o.y - 2, o.o.w / 2 + 1, 5, 28);
    else if (o.t === "burnt") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, 4);
    else if (o.t === "tower") disc(o.x, o.y - 1, 6, 3, 11);
    else if (o.t === "tent" || o.t === "hut") disc(o.x, o.y - 2, (o.o.w || 10) / 2, 3, 7);
    else if (o.t === "watch") disc(o.x, o.y - 1, 4, 2, 14);
    else if (o.t === "totem" || o.t === "skull") disc(o.x, o.y, 1, 1, 10);
    else if (o.t === "stakes") disc(o.x, o.y, 4.5, 1.5, 2.5);
    else if (o.t === "crag") disc(o.x, o.y - 4 * o.s, 7 * o.s, 4 * o.s, 12 * o.s);
    else if (o.t === "hay" || o.t === "logs" || o.t === "clamp") disc(o.x, o.y, 2.5, 1.4, 3);
  }

  for (let i = 0; i < N; i++) if (G.pk[i]) O[i] = Math.max(O[i], G.pkV[i] * PEAKS[G.pk[i] - 1][3] * U * 0.4);
  // ---- cast shadows: ray toward the sun over height + occluders ----
  const SH = new Uint8Array(N);
  const sx = Lx, sy = Ly, gain = L[2] / lh;
  let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, G.H[i] + O[i]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h0 = G.H[i] + O[i] * 0.15, K = Math.min(150, (top - h0) / gain);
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
  const Ln = Math.hypot(L[0], L[1], L[2]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U, k = G.kind[i];
    let c, lk = 0.5, hillOn = false;
    if (k === 0) {
      const xl = Math.max(0, x - 1), xr = Math.min(W - 1, x + 1), yt = Math.max(0, y - 1), yb = Math.min(H - 1, y + 1);
      const gx = (G.H[y * W + xr] - G.H[y * W + xl]) / 2, gy = (G.H[yb * W + x] - G.H[yt * W + x]) / 2;
      const n = norm3(-gx, -gy, 1.4), dot = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
      const rel = (dot - L[2]) * (golden ? 1.0 : 2.2);
      lk = clamp(golden ? dot * 1.5 : dot * 1.1);
      const mott = (fbm(x * 0.018, y * 0.018, 71, 3) - 0.5) * 0.5, bv = 0.52 + rel + mott;
      const mq = Math.hypot((x - MUSTER[0]) / MUSTER[2], (y - MUSTER[1]) / MUSTER[3]) + (fbm(x * 0.05, y * 0.05, 501, 2) - 0.5) * 0.45;
      const w = G.wet[i], wd = G.woodK[i], m = G.mW[i], dg = G.digK[i], sp = G.spoil[i];
      hillOn = !G.pk[i] && G.mW[i] < 0.05;
      if (G.bar[i]) { // a gravel bar: wet dark rim, flanks lit toward the sun, a few stones
        const e = G.barE[i], bgx = G.barE[i + 1] - G.barE[i - 1], bgy = G.barE[i + W] - G.barE[i - W], gl = Math.hypot(bgx, bgy) || 1;
        const lit = -(bgx * Lx + bgy * Ly) / gl;
        if (e < 1.7) c = mix(e < 1.2 ? WSAND[1] : WSAND[2], hx("#4f9eac"), lit > 0.3 ? 0.18 : 0.32);
        else {
          c = pick(WSAND, 0.5 + lit * 0.32 + Math.min(0.12, (e - 1.1) * 0.05) + (h2(x, y, 48) - 0.5) * 0.18, x, y);
          if (e > 1.6 && h2(x, y, 50) < 0.08) c = WSAND[1];
          else if (e > 1.6 && h2(x - Math.round(Lx * 1.4), y - Math.round(Ly * 1.4), 50) < 0.08) c = WSAND[4];
        }
      } else if (G.pk[i]) { // a peak: lit face toward the sun, shaded face away, spur ribs and gullies, a snowcap reaching down the gullies, a green foot
        const p = G.pk[i] - 1, u = G.pkU[i], t = G.pkV[i], pz = vn(u * 3 + p * 5, t * 3, 721) - 0.5;
        const lit = u * Lx > 0, r = frac(Math.abs(u) * 2.6 - t * 0.9 + pz * 0.5 + p * 0.37), crease = r > 0.5 && r < 0.57, rib = r < 0.2;
        let tone = lit ? 2 : 0; if (rib && Math.abs(u) > 0.08) tone = 1; if (crease) tone = -1;
        const sl = 0.6 + (h2(p, 0, 722) - 0.5) * 0.16 + pz * 0.14;
        const snow = t > sl || (crease && t > sl - 0.3) || (rib && t > sl - 0.12);
        const green = t < 0.25 + pz * 0.16 || (t < 0.38 && h2(x >> 1, y >> 1, 723) < (0.38 - t) * 4);
        if (snow) c = SNOW[[1, 2, 3, 4][tone + 1]];
        else if (green) c = FELL[[0, 1, 3, 4][tone + 1]];
        else c = ROCK[[1, 2, 3, 5][tone + 1]];
        lk = [0.2, 0.3, 0.6, 0.88][tone + 1];
        if (Math.abs(u) < 0.05 && t > 0.2 && !lit) c = mix(c, INK, 0.22);                       // the crest line
        const ed = (j) => G.pk[j] < G.pk[i];                                                        // ground or a peak behind
        if (ed(i - 1) || ed(i + 1) || ed(i - W) || (t > 0.14 && ed(i + W))) c = mix(c, INK, t < 0.2 ? 0.3 : 0.55);
      } else if (m > 0.05 && G.roadD[i] > 6) { // the Greyfells: snow in the gullies up high, rock on the steep, heather and bent below
        const slope = Math.hypot(gx, gy), sv = (dot - L[2]) / Ln, t = G.rdg[i], hh = G.H[i], gul = G.gul[i];
        const nz = (fbm(x * 0.03, y * 0.03, 44, 2) - 0.5) * 0.16;
        const sgx = xu - SNOWSRC[0] + (yu - SNOWSRC[1]) * 0.28, src = Math.min(Math.hypot(sgx / SNOWSRC[2], (yu - SNOWSRC[1]) / SNOWSRC[3]), Math.hypot((sgx + 0.8) / 1.4, (yu - SNOWSRC[1] + 5) / 2.6)) + (vn(x / 2.5, y / 2.5, 45) - 0.5) * 0.7 < 1; // a ragged snow streak lying up its gully
        const tone = sv > 0.05 ? 2 : sv < -0.07 ? 0 : 1;                       // lit / mid / shaded, hard edges
        const snow = src || hh > 64 + nz * 60 || (gul && hh > 44 + nz * 50 && tone < 2);
        if (snow) { c = src ? SNOW[sgx * Lx > 0.3 ? 4 : sgx * Lx < -0.6 ? 2 : 3] : SNOW[[1, 3, 4][tone]]; lk = 0.85; }
        else if (hh > 30 + nz * 40 || slope > 1.6) { c = ROCK[[1, 3, 5][tone]]; lk = 0.6; }
        else {
          c = FELL[[1, 2, 4][tone]];
          if (m < 0.35 && bay(x, y) > m * 2.8) c = pick(MEAD3, 0.44 + (bv - 0.52) * 1.25, x, y); // the fell foot grades into meadow
          if (hh > 21 + nz * 30 && h2(x >> 1, y >> 1, 47) < 0.1) c = ROCK[tone ? 4 : 2];           // scree under the rock
        }
        if (m > 0.4) { // a tinted 1-px line on the spur crests
          const hl = G.H[i - 2] || 0, hr = G.H[i + 2] || 0, hd = G.H[Math.min(N - 1, i + 2 * W)];
          if ((hh - hl > 1.4 && hh - hr > 1.4) || hh - hd > 7) c = mix(c, INK, 0.3);
        }
      }
      else if (mq < 1) c = pick(TRAMP, 0.6 + rel * 0.5 + (mq > 0.85 ? -0.2 : 0) + (vn(x / 3, y / 2, 505) > 0.75 ? -0.18 : 0), x, y);
      else if (sp) { // a burrow's spoil fan: raw earth, lit on the sun's side, darker and wetter at the mouth
        const [bx, by] = G.burrows[sp - 1], dx = x - bx, dy = y - by, s = dx * Lx;
        c = dy < 1 ? SPOIL[1] : s > 1 ? SPOIL[3] : SPOIL[2];
        if (h2(x, y, 518) < dy / (G.burrows[sp - 1][2] ? 9 : 6.5) * 0.7) c = pick(WILD, 0.4 + rel * 0.6, x, y);
        if (dy > 2 && h2(x, y, 517) < 0.07) c = ROCK[3];
        const edge = !G.spoil[i + 1] || !G.spoil[i - 1] || !G.spoil[i + W];
        if (edge && dy > 3) c = mix(c, INK, 0.12);
        lk = s > 0 ? 0.75 : 0.4;
      }
      else if (G.track[i] === 2) { // the midden: dark refuse, bones, ash
        c = h2(x, y, 731) < 0.08 ? hx("#e2d6b8") : vn(x / 2, y / 2, 732) > 0.55 ? SPOIL[0] : vn(x / 3, y / 2, 733) > 0.5 ? CHAR[1] : SPOIL[1];
        if (!G.track[i + W] || !G.track[i - 1] || !G.track[i + 1]) c = mix(c, INK, 0.35); lk = 0.3;
      }
      else if (G.track[i] === 1) c = pick(TRAMP, 0.62 + rel * 0.5 + (h2(x, y, 734) - 0.5) * 0.2, x, y); // worn earth between the mouths
      else if (dg > 0.18) { // the dug hill: torn turf, worn earth paths, bare patches round the lodge
        const bare = fbm(x * 0.06, y * 0.06, 513, 3) + (dg - 0.18) * 0.7;
        c = bare > 0.72 ? pick(SPOIL, 0.45 + rel * 0.6, x, y) : bare > 0.6 ? pick(TRAMP, 0.45 + rel * 0.6 + (vn(x / 3, y / 3, 514) - 0.5) * 0.25, x, y) : pick(WILD, 0.38 + rel * 0.7 + mott * 0.4, x, y);
      }
      else if (G.inGlade(xu, yu)) c = fbm(x * 0.09, y * 0.09, 515, 2) > 0.55 ? pick(CHAR, 0.5 + rel * 0.4, x, y) : pick(TRAMP, 0.35 + rel * 0.5, x, y);
      else if (wd > 0) c = pick(FLOOR, 0.5, x, y);
      else if (G.croft[i]) {
        const ck2 = G.croft[i], nz = (vn(x / 4, y / 3, 931) - 0.5) * 0.3;
        if (ck2 === 1) c = pick(TRAMP, 0.42 + rel * 0.5 + nz + (vn(x / 6, y / 6, 932) > 0.62 ? -0.25 : 0) + (Math.abs(G.stL[i]) > 15 ? -0.12 : 0), x, y);
        else if (ck2 === 6) c = pick(LUSH, bv + 0.12 + nz, x, y);
        else if (ck2 === 5) c = pick(HEDGE, 0.55 + rel + nz * 2, x, y);
        else if (ck2 === 2) c = Math.sin(G.stS[i] * 1.6) > 0.1 ? pick(FALLOW, 0.4 + rel * 0.5 + nz, x, y) : pick(LUSH, 0.55 + rel * 0.6 + nz, x, y);
        else if (ck2 === 3) c = pick(MEADOW, 0.5 + rel * 0.7 + nz, x, y);
        else c = pick(HAY, 0.45 + rel * 0.7 + nz, x, y);
      }
      else if (G.fieldId[i] >= 0) {
        const f = G.crops[G.fieldId[i]], wild = G.fieldKind[i] === 2;
        const hu = y > 0 && G.hedge[i - W], hd = y < H - 1 && G.hedge[i + W];
        if (G.hedge[i]) c = pick(HEDGE, (hu ? 0.35 : 0.75) - (hd ? 0 : 0.25) + rel + (vn(x / 2, y / 2, 405) - 0.5) * (wild ? 0.8 : 0.5), x, y);
        else if (wild) {
          const hd2 = h2(x, y, 507);
          c = hd2 > 0.965 ? hx("#c8c08a") : hd2 < 0.006 ? hx("#8a5a86") : pick(WILD, 0.5 + rel * 0.8 + (f.t - 0.5) * 0.35 + (vn(x / 4, y / 3, 508) - 0.5) * 0.45, x, y);
        } else {
          const ramp = [WHEAT, BARLEY, HAY, MEADOW, FALLOW][f.c];
          const st = Math.sin((x * Math.cos(f.a) + y * Math.sin(f.a)) * 1.05) * (f.c === 3 ? 0.03 : 0.11);
          c = pick(ramp, 0.5 + rel * 0.8 + st + (f.t - 0.5) * 0.25 + mott * 0.4 + (f.c === 3 ? 0.12 : 0), x, y);
        }
      }
      else if (G.stumpZ[i]) c = pick(WILD, 0.42 + rel * 0.7 + (vn(x / 4, y / 3, 516) - 0.5) * 0.4 + (h2(x, y, 518) > 0.97 ? -0.3 : 0), x, y); // felled ground
      else if (w > 0.45) c = pick(w > 0.7 ? LUSH : WETM, bv + (w > 0.7 ? 0.15 : -0.04) - (vn(x / 5, y / 3, 94) > 0.72 ? 0.2 : 0), x, y);
      else c = G.dL[i] < 10 ? pick(LUSH, bv + 0.05, x, y) : pick(MEAD3, 0.44 + (bv - 0.52) * 1.25 + (vn(x / 30, y / 22, 79) - 0.5) * 0.35, x, y);
      // the stops: trampled clearings by the road, never a disc
      for (const [sx2, sy2] of Object.values(STOPS)) {
        const a = Math.atan2(yu - sy2, xu - sx2), rr = 5.6 + 1.4 * Math.sin(a * 3 + sx2) + 1.1 * vn(Math.cos(a) * 2 + sx2, Math.sin(a) * 2, 317);
        const dd = Math.hypot(xu - sx2, (yu - sy2) * 1.15);
        if (dd < rr) c = dd < rr - 1.6 || vn(x / 3, y / 3, 318) > 0.45 ? (vn(x / 6, y / 5, 319) > 0.62 ? MEADOW[3] : hx("#93905a")) : mix(c, hx("#93905a"), 0.5);
      }
      // the road (12 px): dirt, a lit 1-px line on its north-west edge, a shaded one on its south-east; packed stone up the pass
      const rd = G.roadD[i];
      if (rd < 6) {
        const gr = (G.roadD[Math.min(N - 1, i + 1)] - G.roadD[Math.max(0, i - 1)]) + (G.roadD[Math.min(N - 1, i + W)] - G.roadD[Math.max(0, i - W)]);
        const RD = m > 0.25 ? STONE : DIRT;
        c = rd >= 5 ? (gr < -0.25 ? RD[5] : gr > 0.25 ? mix(RD[0], INK, 0.25) : RD[2]) : pick(RD, 0.58 + rel * 0.5 + (vn(x / 9, y / 9, 82) > 0.8 ? -0.12 : 0), x, y);
        lk = 0.6;
      } else if (G.laneD[i] < 1.6) c = pick(DIRT, 0.62 + rel * 0.5, x, y);
    } else {
      const d = G.dW[i], wob = (vn(x / 16, y / 11, 85) - 0.5) * 7;
      c = k === 3 ? RIV3[band(d, x, y, G.rId[i] ? [1.2, 3.5] : [1.5, 4.5])] : LAKE3[band(d, x, y, [1.5, 4 + wob * 0.2])];
      if (k === 3 && d >= 2 && G.rD[i] < 1e8) {
        const lane = Math.floor((G.rLat[i] + 40) / 3), id = G.rId[i];
        if ((G.rLat[i] + 40) % 3 < 1 && h2(lane, id, 9) > 0.55 && frac(G.rS[i] / 17 + h2(lane, id, 10)) < 0.2) c = RIV3[0];
      }
      if (k === 3 && G.rId[i] === 1 && inFall(yu, 0.6)) c = h2(x, y >> 1, 87) > 0.25 ? hx("#f4fbf8") : hx("#c4e8e0"); // the fall
      if (k === 3 && G.rId[i] === 1 && yu >= FALL[1] + 0.6 && yu < FALL[1] + 1.4 && h2(x, y, 89) > 0.4) c = hx("#e0f2ee");              // foam in the plunge pool
      if (k === 4 && ((y > 0 && G.kind[i - W] === 0) || (x > 0 && G.kind[i - 1] === 0))) c = hx("#1e3a44");
      lk = 0.55;
      if (golden && d > 2 && h2(x >> 1, y, 88) > 0.993) c = hx("#f6dc9c");
    }
    if (k === 0 && G.pk[i]) SH[i] = 0;
    if (k === 0 && hillOn) { // the warren hills stand up: read from the clean domes (no noise), a lit face toward the sun, a shaded one away, hard steps
      let gxh = 0, gyh = 0, hs = 0;
      for (const [a, b2, r2, hh2] of HILLS) { const s2 = (r2 * 0.62 * U) ** 2, dx = x - a * U, dy = (y - b2 * U) * 1.15, e = hh2 * Math.exp(-(dx * dx + dy * dy) / (2 * s2)); gxh -= dx / s2 * e; gyh -= dy * 1.15 / s2 * e; hs += e; }
      if (hs > 4) {
        const nh = norm3(-gxh, -gyh, 1), sv = nh[0] * L[0] + nh[1] * L[1] + nh[2] * L[2] - L[2] + (h2(x, y, 741) - 0.5) * 0.03;
        if (sv < -0.3) c = mix(c, hx("#261f34"), 0.36); else if (sv < -0.12) c = mix(c, hx("#2a2238"), 0.2); else if (sv > 0.05) c = mix(c, hx("#f8e6b0"), sv > 0.2 ? 0.26 : 0.17);
      }
    }
    F.rgb[i * 3] = c[0]; F.rgb[i * 3 + 1] = c[1]; F.rgb[i * 3 + 2] = c[2]; F.lk[i] = lk; F.sh[i] = k && SH[i] ? 2 : SH[i];
  }

  canopy(F, G, L, SH);

  // ---- what stands, in y order ----
  const side = L[0] < 0 ? 1 : -1, CH = [], WINS = [], FIRES = [], BANNERS = [];
  for (const o of G.objs) {
    const small = o.t === "tent" || o.t === "totem" || o.t === "skull" || o.t === "banner" || o.t === "stakes" || o.t === "well" || o.t === "hay" || o.t === "stump" || o.t === "burrow" || o.t === "pine";
    const off = small ? (o.o && o.o.w ? o.o.w / 2 + 3 : 4) : 0;
    const bi = clamp(Math.round(o.by + Ly * off), 0, H - 1) * W + clamp(Math.round((o.x || 0) + Lx * off), 0, W - 1);
    const sh = SH[bi] ? 1 : 0;
    const winsOf = (s, x, y) => { if (golden) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.c[j * s.w + i]; if (c && c[0] === 255 && c[1] === 216) WINS.push([x - s.ox + i, y - s.oy + j]); } };
    if (o.t === "tree") continue;
    else if (o.t === "house" || o.t === "barn" || o.t === "lodge") {
      const ho = houseSprite(o.t === "lodge" ? { w: o.o.w, roof: HIDE_D, t: "barn", big: 1, huge: 1 } : { ...o.o, t: o.t }, L, golden);
      stamp(F, ho.s, o.x, o.y, sh, side);
      if (ho.chimney && o.o.smoke) CH.push([o.x + ho.chimney[0], o.y + ho.chimney[1] - 1, 0]);
      if (o.t === "lodge") { BANNERS.push([o.x + 25, o.y - 42, 2]); CH.push([o.x + 9, o.y - 28, 1]); CH.push([o.x + 41, o.y - 28, 1]); CH.push([o.x + 25, o.y - 30, 1]); stamp(F, poleSprite(12), o.x + 25, o.y - 30, 0, side, 0.5);
        for (const dx of [2, 37]) stamp(F, skullPoleSprite(L), o.x + dx, o.y + 1, sh, side, 0.5); }
      winsOf(ho.s, o.x, o.y);
    }
    else if (o.t === "burnt") stamp(F, burntSprite(o.o.w, (o.x * 3 + o.y) | 0, L), o.x, o.y, sh, side);
    else if (o.t === "tower") { const s = towerSprite("broken", 23, L, golden); stamp(F, s, o.x, o.y, sh, side); }
    else if (o.t === "rubble") stamp(F, rubbleSprite(o.o.n, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "tent" || o.t === "hut") { const s = tentSprite(o.o, L, golden); stamp(F, s, o.x, o.y, sh, side, 0.4); winsOf(s, o.x, o.y); }
    else if (o.t === "fire") { stamp(F, fireSprite(), o.x, o.y, 0, side, 0); FIRES.push([o.x, o.y]); CH.push([o.x, o.y - 2, 2]); }
    else if (o.t === "vent") { stamp(F, ventSprite(), o.x, o.y, 0, side, 0); CH.push([o.x, o.y - 1, 1]); }
    else if (o.t === "clamp") { stamp(F, clampSprite(L), o.x, o.y, sh, side, 0.5); CH.push([o.x, o.y - 4, 1]); }
    else if (o.t === "burrow") { const s = burrowSprite(o.o, L, golden); stamp(F, s, o.x, o.y, sh, side, 0.5); winsOf(s, o.x, o.y); }
    else if (o.t === "watch") { const s = watchSprite(L); stamp(F, s, o.x, o.y, sh, side, 0.6); BANNERS.push([o.x, o.y - 19, (o.x >> 2) & 1]); }
    else if (o.t === "stump") stamp(F, stumpSprite(L), o.x, o.y, sh, side, 0.5);
    else if (o.t === "logs") stamp(F, logsSprite(L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "pine") stamp(F, pineSprite(o.h, L), o.x, o.y, sh, side, 0.5);
    else if (o.t === "totem") stamp(F, totemSprite((o.x + o.y) | 0, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "skull") stamp(F, skullPoleSprite(L), o.x, o.y, sh, side, 0.5);
    else if (o.t === "banner") { stamp(F, poleSprite(13), o.x, o.y, sh, side, 0.5); BANNERS.push([o.x, o.y - 13, o.o.c]); }
    else if (o.t === "pen") stamp(F, penSprite(o.o.rx, o.o.ry, L), o.x, o.y, 0, side, 0);
    else if (o.t === "stakes") stamp(F, stakesSprite(o.o.n, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "well") stamp(F, wellSprite(L), o.x, o.y, sh, side, 0.7);
    else if (o.t === "crag") stamp(F, loafSprite(o.s, (o.x + o.y) | 0, L), o.x, o.y, sh & 1, side);
    else if (o.t === "hay") stamp(F, haySprite(L), o.x, o.y, sh, side);
    else if (o.t === "garden") stamp(F, gardenSprite(o.n, L), o.x, o.y, sh, side, 0);
    else if (o.t === "reeds") stamp(F, reedSprite(o.n, L), o.x, o.y, sh, side, 0.35);
  }
  GEO.chimneys = CH; GEO.fires = FIRES; GEO.banners = BANNERS;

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

function scaleSprite(s, k) {
  const o = sprite(Math.ceil(s.w * k), Math.ceil(s.h * k), Math.round(s.ox * k), Math.round(s.oy * k));
  for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const a = Math.floor(i / k), b = Math.floor(j / k); if (a < s.w && b < s.h && s.c[b * s.w + a]) { o.c[j * o.w + i] = s.c[b * s.w + a]; o.lk[j * o.w + i] = s.lk[b * s.w + a]; } }
  return o;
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

// ---------- the seat's sprites ----------
const WINC = (golden) => (golden ? hx("#ffd870") : hx("#2c2838"));
function towerSprite(st, seed, L, golden) { // a round wall tower, seen from the south: whole, hide-roofed (goblin work), broken, or a gate tower
  const r = st === "gate" ? 6.5 : 7, Ht = st === "broken" ? 10 : st === "gate" ? 17 : 15, s = sprite(18, 40, 9, 34);
  const sx = L[0] < 0 ? -1 : 1, rr = rng(seed);
  const jag = [];
  for (let i = 0; i < 18; i++) jag.push(st === "broken" ? Math.round(rr() * 3) + (i > 10 ? 3 : 0) : 0);
  for (let i = 0; i < 18; i++) {
    const n = (i - 9 + 0.5) / r; if (Math.abs(n) >= 1) continue;
    const zs = Math.sqrt(1 - n * n), foot = s.oy + Math.round(zs * r * 0.45), lit = n * sx;
    const topY = s.oy - Ht + jag[i] + Math.round(zs * r * 0.45);
    for (let y = topY; y <= foot; y++) {
      let v = 0.48 + 0.45 * lit - (y >= foot - 1 ? 0.2 : 0) - ((y + i) % 4 === 0 && h2(i, y, seed) > 0.6 ? 0.1 : 0);
      sset(s, i, y, pick(STONE, v, i, y), clamp(0.35 + lit * 0.5));
    }
    // the top: an ellipse of r x r*0.45 at s.oy - Ht
    for (let y = s.oy - Ht + jag[i] - Math.round(zs * r * 0.45); y < topY; y++) {
      const ey = (y - (s.oy - Ht + jag[i])) / (r * 0.45), rim = Math.abs(n) > 0.72 || Math.abs(ey) > 0.6;
      sset(s, i, y, st === "broken" && !rim ? CHAR[1] : rim ? STONE[5] : STONE[4], rim ? 0.95 : 0.6);
    }
  }
  if (st === "hide") { // a hide cone stretched over the broken top
    const cy0 = s.oy - Ht;
    for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) {
      const n = (i - 9 + 0.5) / (r + 0.6), hw = (j + 1) / 9; if (Math.abs(n) > hw) continue;
      const lit = n * sx < 0 ? 0 : 1;
      sset(s, i, cy0 - 8 + j + 2, HIDE[j === 8 ? 1 : lit ? (j % 3 ? 2 : 1) : (j % 3 ? 4 : 3)], lit ? 0.35 : 0.85);
    }
    sset(s, 9, cy0 - 7, TIMBER[0]); sset(s, 8, cy0 - 7, TIMBER[0]); sset(s, 9, cy0 - 8, TIMBER[1]); sset(s, 10, cy0 - 9, TIMBER[1]);
  }
  if (st !== "broken") { const wy = s.oy - Ht + 6; sset(s, 9, wy, WINC(golden), golden ? 1 : 0.3); sset(s, 9, wy + 1, WINC(golden), golden ? 1 : 0.3); }
  else { sset(s, 8, s.oy - 4, OAK.p[3]); sset(s, 9, s.oy - 3, OAK.p[2]); } // ivy on the stump
  if (st === "gate") { sset(s, 9, s.oy - Ht - 4, BONE); sset(s, 9, s.oy - Ht - 3, TIMBER[0]); sset(s, 9, s.oy - Ht - 2, TIMBER[0]); }
  return s;
}
function gateSprite(L, golden) { // the gatehouse block over the gap, a dark arch, skulls on its top
  const w = 22, h = 13, d = 6, s = sprite(w, h + d + 6, w >> 1, h + 1), sx = L[0] < 0 ? -1 : 1;
  for (let i = 0; i < w; i++) {
    const n = (i - w / 2 + 0.5) / (w / 2), edge = (sx < 0 ? i < 2 : i > w - 3) ? 0.18 : (sx < 0 ? i > w - 3 : i < 2) ? -0.2 : 0;
    for (let j = 0; j < h; j++) {
      const ax = Math.abs(i - w / 2 + 0.5), inArch = ax < 3.6 && j < 9 && (j < 7 || ax < 3.6 - (j - 7) * 1.4);
      sset(s, i, s.oy - j, inArch ? hx("#141016") : pick(STONE, 0.5 + edge - (j === 0 ? 0.2 : 0) - (j % 3 === 2 && h2(i, j, 7) > 0.5 ? 0.1 : 0), i, j), inArch ? 0.1 : 0.45);
    }
    for (let j = 0; j < d; j++) sset(s, i, s.oy - h - j, j === d - 1 ? (i % 3 === 1 ? STONE[2] : STONE[5]) : STONE[4], 0.9);
    void n;
  }
  for (const [i, j] of [[7, 3], [14, 3]]) { sset(s, i, s.oy - j - 6, WINC(golden), golden ? 1 : 0.3); }
  for (const i of [3, 18]) { sset(s, i, s.oy - h - d - 1, TIMBER[0]); sset(s, i, s.oy - h - d - 2, BONE); sset(s, i + 1, s.oy - h - d - 2, BONE); sset(s, i, s.oy - h - d - 3, BONE); }
  // the portcullis gone; a crude timber barricade across the arch's foot
  for (let i = w / 2 - 4; i < w / 2 + 4; i++) { sset(s, i, s.oy - 1, TIMBER[2]); if (i % 2) sset(s, i, s.oy - 2, TIMBER[1]); }
  return s;
}
function keepSprite(L, golden) { // the old keep: stone, its broken top re-roofed in hides, timber hoardings; the horde's hall
  const w = 30, h = 24, d = 12, s = sprite(w + 2, h + d + 26, 0, h + d + 22), sx = L[0] < 0 ? -1 : 1, yb = s.oy;
  void d;
  for (let i = 0; i < w; i++) {
    const awayS = sx < 0 ? i >= w - 4 : i < 4, sunS = sx < 0 ? i < 2 : i > w - 3;
    for (let j = 0; j < h; j++) {
      let v = awayS ? 0.18 : sunS ? 0.72 : 0.5; if (j === 0) v -= 0.2; if ((j + (i >> 2)) % 4 === 0 && h2(i, j, 71) > 0.55) v -= 0.1;
      let c = pick(STONE, v, i, j);
      if (j >= h - 3) c = j === h - 1 ? TIMBER[3] : TIMBER[(i & 1) + (awayS ? 0 : 1)]; // the timber hoarding
      sset(s, i, yb - j, c, awayS ? 0.3 : 0.6);
    }
  }
  // the hide roof: ridge east-west, the near (south) slope toward us, banded hides, a smoke hole
  const ry = yb - h, rh = 12;
  for (let j = 0; j < rh; j++) for (let i = -1; i <= w; i++) {
    const inset = Math.round((rh - j) * 0.35); if (i < inset - 1 || i > w - inset) continue;
    const endS = sx < 0 ? i < inset + 2 : i > w - inset - 3, endA = sx < 0 ? i > w - inset - 3 : i < inset + 2;
    let t = endA ? 1 : endS ? 4 : (j % 4 === 3 ? 2 : 3); if (j === rh - 1) t = 0; if (j === 0) t = 5;
    if (h2((i + 3) >> 2, j >> 2, 72) > 0.82 && !endA) t = Math.max(1, t - 1); // patched hides
    sset(s, i + 1, ry - rh + j + 1, HIDE[t], endA ? 0.3 : 0.8);
  }
  // the broken stone corner standing clear of the roof (north-east), its top jagged
  for (let i = w - 7; i < w; i++) for (let j = 0; j < 9 - ((i * 7) % 3); j++) sset(s, i, ry - j, pick(STONE, sx < 0 ? 0.25 : 0.65, i, j), 0.5);
  for (let i = w - 7; i < w; i++) sset(s, i, ry - 9 + ((i * 7) % 3), STONE[5], 0.95);
  // windows (lit by the horde's fires at golden), the door, the banner pole on the ridge
  for (const [i, j] of [[6, 10], [13, 10], [20, 10], [9, 17], [17, 17]]) for (let k = 0; k < 2; k++) sset(s, i, yb - j - k, WINC(golden), golden ? 1 : 0.3);
  for (let j = 0; j < 6; j++) for (let i = 13; i < 17; i++) if (!(j === 5 && (i === 13 || i === 16))) sset(s, i, yb - j, hx("#1a1216"), 0.1);
  if (golden) for (let i = 13; i < 17; i++) sset(s, i, yb + 1, hx("#d89a4a"), 1);
  for (let j = 0; j < 14; j++) sset(s, 16, ry - rh - j + 1, TIMBER[0], 0.5);
  sset(s, 15, ry - rh - 13, BONE); sset(s, 17, ry - rh - 13, BONE); // horns on the pole's top
  return s;
}
function churchSprite(L) { // the roofless church: nave walls round a rubble floor, the west tower gutted, sky in its window
  const w = 32, h = 8, d = 11, s = sprite(w + 2, h + d + 24, 0, h + d + 20), sx = L[0] < 0 ? -1 : 1, yb = s.oy;
  for (let i = 10; i < w; i++) { // the nave
    for (let j = 0; j < h; j++) sset(s, i, yb - j, pick(STONE, (sx < 0 && i >= w - 2) || (sx > 0 && i < 12) ? 0.2 : 0.5 - (j === 0 ? 0.2 : 0) - (h2(i, j, 81) > 0.85 ? 0.12 : 0), i, j), 0.45);
    for (let j = 0; j < d; j++) {
      const wallTop = j < 2 || j >= d - 2 || i >= w - 2;
      sset(s, i, yb - h - j, wallTop ? STONE[j === d - 1 ? 5 : 4] : h2(i, j, 82) > 0.7 ? OAK.p[3] : h2(i, j, 83) > 0.6 ? STONE[2] : CHAR[2], wallTop ? 0.9 : 0.3);
    }
  }
  for (const i of [16, 22, 27]) for (let j = 2; j < 6; j++) sset(s, i, yb - j, CHAR[0], 0.1); // empty lancets
  for (let i = 18; i < 21; i++) sset(s, i, yb - h - d + 1, STONE[2]); // a gap in the north wall
  // the west tower, 10 wide, broken off at 20, a window you see the grass through
  for (let i = 0; i < 10; i++) {
    const awayS = sx < 0 ? i >= 8 : i < 2, top = 22 - ((i * 5) % 4) - (i > 6 ? 3 : 0);
    for (let j = 0; j < top; j++) sset(s, i, yb - j, pick(STONE, awayS ? 0.2 : 0.55 - (j === 0 ? 0.2 : 0), i, j), 0.5);
    for (let j = 0; j < 4; j++) sset(s, i, yb - top - j, j === 3 ? STONE[5] : i > 1 && i < 8 && j < 3 ? CHAR[1] : STONE[4], 0.9);
  }
  for (let j = 11; j < 16; j++) for (let i = 4; i < 6; i++) sset(s, i, yb - j, j === 15 ? CHAR[1] : MEAD3[2], 0.6); // daylight through the belfry
  sset(s, 2, yb - 19, OAK.p[3]); sset(s, 3, yb - 20, OAK.p[4]); sset(s, 2, yb - 21, OAK.p[2]); // a sapling in its top
  return s;
}
function burntSprite(w, seed, L) { // a burnt house: walls only, charred tops, a fallen beam inside
  const h = 5, d = 6, s = sprite(w + 2, h + d + 6, 1, h + d + 3), sx = L[0] < 0 ? -1 : 1, yb = s.oy, rr = rng(seed);
  for (let i = 0; i < w; i++) {
    for (let j = 0; j < h; j++) { const soot = j >= h - 2 - (h2(i, seed, 1) > 0.5 ? 1 : 0); sset(s, i + 1, yb - j, soot ? CHAR[2 + (i & 1)] : WALL[(sx < 0 ? i === w - 1 : i === 0) ? 0 : j === 0 ? 1 : 2], 0.5); }
    for (let j = 0; j < d; j++) { const edge = j === 0 || j === d - 1 || i === 0 || i === w - 1; sset(s, i + 1, yb - h - j, edge ? STONE[2] : h2(i, j, seed) > 0.85 ? hx("#8a8278") : CHAR[(i + j) % 2], edge ? 0.7 : 0.2); }
  }
  const b0 = 2 + Math.floor(rr() * 3); for (let k = 0; k < Math.min(w - 4, 7); k++) sset(s, b0 + k + 1, yb - h - 1 - Math.floor(k / 2), TIMBER[0], 0.3);
  for (let j = 0; j < 3; j++) sset(s, (sx < 0 ? 1 : w), yb - h - d - j + 1, STONE[3]); // a gable stub
  return s;
}
function tentSprite(o, L, golden) { // a hide tent: ridge running into the picture, sunward slope lit, a dark door, crude paint
  const w = o.chief ? 15 : o.w || 10, h = o.chief ? 9 : 6, s = sprite(w + 2, h + 6, (w >> 1) + 1, h + 1), mid = (w - 1) / 2, sunL = L[0] < 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const half = (j + 1) / h * (w / 2 + 0.4); if (Math.abs(i - mid) > half) continue;
    const lit = sunL ? i < mid : i > mid, ridge = Math.abs(i - mid) < 0.6;
    let t = ridge ? 5 : lit ? 4 : 2; if (j === h - 1) t -= 1;
    if (o.paint && j === h - 3 && !ridge) sset(s, i + 1, s.oy - h + j + 1, lit ? BLOOD : mix(BLOOD, INK, 0.4), 0.6);
    else sset(s, i + 1, s.oy - h + j + 1, HIDE[clamp(t, 0, 5)], lit ? 0.8 : 0.35);
  }
  const dx = Math.round(mid) + 1;
  for (let j = 0; j < (o.chief ? 4 : 3); j++) sset(s, dx, s.oy - j, golden ? (j ? hx("#e8902c") : hx("#ffd870")) : hx("#1e1612"), golden ? 1 : 0.2);
  sset(s, dx, s.oy - h, TIMBER[0]); sset(s, dx, s.oy - h - 1, BONE); // the pole's tip; a bone on it
  return s;
}
function fireSprite() { const s = sprite(6, 4, 3, 2); for (const [i, j] of [[0, 2], [5, 2], [1, 3], [4, 3], [1, 1], [4, 1]]) sset(s, i, j, STONE[1], 0.3); for (const [i, j, c] of [[2, 2, "#ffb040"], [3, 2, "#e86a20"], [2, 1, "#ffe08a"], [3, 3, "#a03a18"], [2, 3, "#e86a20"]]) sset(s, i, j, hx(c), 1); return s; }
function totemSprite(seed, L) { const s = sprite(5, 15, 2, 13), lt = L[0] < 0;
  for (let j = 0; j < 11; j++) { const b = [TIMBER[2], TIMBER[1], BLOOD, TIMBER[2], BONE, TIMBER[1]][(j + seed) % 6]; sset(s, 1, 13 - j, lt ? mix(b, hx("#ffffff"), 0.1) : b, 0.6); sset(s, 2, 13 - j, mix(b, INK, 0.35), 0.4); }
  for (const [i, j] of [[0, 1], [4, 1], [0, 0], [4, 0]]) sset(s, i, j + 1, BONE, 0.9);
  for (const [i, j] of [[1, 2], [2, 2], [3, 2], [1, 3], [3, 3]]) sset(s, i, j, BONE, 0.9); sset(s, 2, 3, CHAR[0]);
  return s; }
function skullPoleSprite(L) { const s = sprite(3, 12, 1, 10); for (let j = 0; j < 8; j++) sset(s, 1, 10 - j, TIMBER[j < 1 ? 0 : 1], 0.5); for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [1, 2]]) sset(s, i, j, BONE, 0.9); sset(s, 1, 1, CHAR[0]); return s; }
function poleSprite(h) { const s = sprite(1, h + 1, 0, h); for (let j = 0; j <= h; j++) sset(s, 0, j, TIMBER[j === h ? 0 : 1], 0.5); return s; }
function penSprite(rx, ry, L) { // a wolf pen: wattle hurdles round trampled dirt, gnawed bones
  const s = sprite(rx * 2 + 3, ry * 2 + 5, rx + 1, ry + 1);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const px = (i - s.ox + 0.5) / rx, py = (j - s.oy + 0.5) / ry, an = Math.atan2(py, px), q = Math.max(Math.abs(px) * 0.92, Math.abs(py)) * (0.9 + 0.12 * Math.sin(an * 3 + rx)) + Math.hypot(px, py) * 0.1;
    if (q < 0.92) sset(s, i, j, h2(i, j, 91) > 0.93 ? BONE : TRAMP[h2(i >> 1, j, 92) > 0.6 ? 0 : 1], 0.4);
    else if (q < 1.12) { sset(s, i, j, (i + j) % 3 ? TIMBER[2] : TIMBER[3], 0.7); if (py > 0) { sset(s, i, j + 1, TIMBER[1], 0.4); sset(s, i, j + 2, TIMBER[0], 0.3); } }
  }
  return s;
}
function stakesSprite(n, L) { const s = sprite(9, 7, 4, 5); for (let k = 0; k < 4; k++) { const i = 1 + k * 2, hgt = 3 + ((h2(n, k, 3) * 2) | 0); for (let j = 0; j < hgt; j++) sset(s, i, 5 - j, TIMBER[j === hgt - 1 ? 3 : 1], 0.6); } return s; }
function kerbSprite(L) { const s = sprite(3, 3, 1, 2), lt = L[0] < 0; sset(s, 0, 0, ROCK[lt ? 6 : 4]); sset(s, 1, 0, ROCK[5]); sset(s, 2, 0, ROCK[lt ? 4 : 6]); sset(s, 0, 1, ROCK[lt ? 4 : 2]); sset(s, 1, 1, ROCK[3]); sset(s, 2, 1, ROCK[lt ? 2 : 4]); return s; }
function standingSprite(h, L) { // a standing stone, 3 x h: the sunward edge a 1-px lit line, the middle mid, the far edge dark, a lit top
  const s = sprite(3, h + 2, 1, h), lt = L[0] < 0;
  for (let j = 0; j < h; j++) for (let i = 0; i < 3; i++) {
    const sun = lt ? i === 0 : i === 2, far = lt ? i === 2 : i === 0;
    sset(s, i, h - j, j === h - 1 ? (far ? ROCK[4] : ROCK[6]) : sun ? ROCK[6] : far ? ROCK[2] : ROCK[4], 0.6);
  }
  return s;
}
function rubbleSprite(n, L) { const s = sprite(16, 8, 8, 4), rr = rng(n + 7); for (let k = 0; k < 9; k++) { const x = (rr() * 13) | 0, y = 1 + ((rr() * 5) | 0), w = 2 + ((rr() * 2) | 0); for (let i = 0; i < w; i++) { sset(s, x + i, y, STONE[4], 0.9); sset(s, x + i, y + 1, (L[0] < 0 ? i === w - 1 : i === 0) ? STONE[1] : STONE[2], 0.4); } } return s; }
function wellSprite(L) { // a well-head: a stone ring, dark water, a little roof on two posts
  const s = sprite(7, 11, 3, 8);
  for (let i = 0; i < 7; i++) { sset(s, i, 6, STONE[4], 0.9); sset(s, i, 7, STONE[2]); sset(s, i, 8, STONE[1]); }
  sset(s, 0, 5, STONE[5]); sset(s, 6, 5, STONE[3]); for (let i = 1; i < 6; i++) sset(s, i, 5, i === 1 || i === 5 ? STONE[4] : hx("#1e3a44"), 0.3);
  for (const i of [0, 6]) for (let j = 1; j < 5; j++) sset(s, i, j, TIMBER[1]);
  for (let i = -0; i < 7; i++) sset(s, i, 0, THATCH[(L[0] < 0) === (i < 3) ? 4 : 2], 0.8);
  return s;
}
function bridgeSprite(L) { // Wolfrun's timber bridge, running north-south (up the screen): plank deck shore to shore, rails on both
  // flanks, piles standing in the water with a wet foot and a wake downstream (west), its shadow on the water away from the sun
  const s = sprite(20, 30, 10, 15), away = L[0] < 0 ? 1 : -1, WET = [8, 22];
  for (let j = 0; j < 28; j++) for (let i = 3; i < 17; i++) {
    const rail = i === 3 || i === 16;
    sset(s, i, j, rail ? ((i === 3) === (L[0] < 0) ? TIMBER[3] : TIMBER[0]) : pick(TIMBER, j % 3 === 0 ? 0.25 : 0.7 + (h2(i, j, 3) - 0.5) * 0.3, i, j), 0.7);
  }
  for (let i = 3; i < 17; i++) { sset(s, i, 28, TIMBER[0], 0.3); if (i % 4 === 3) sset(s, i, 29, TIMBER[0], 0.3); }
  for (let j = WET[0]; j <= WET[1]; j++) { const x = away > 0 ? 17 : 2; sset(s, x, j, mix(RIV3[2], INK, 0.45), 0.2); sset(s, x + away, j, mix(RIV3[2], INK, 0.25), 0.2); } // the deck's shadow on the water
  for (const j of [11, 18]) for (const x of [2, 17]) { sset(s, x, j, TIMBER[0], 0.3); sset(s, x, j + 1, hx("#20323a"), 0.2); }  // piles, wet foot
  for (const j of [12, 19]) { sset(s, 1, j, hx("#d8f4ec"), 0.8); sset(s, 0, j, RIV3[0], 0.8); }                            // wakes, downstream (west)
  return s;
}


// ---------- the warrens' sprites ----------
function burrowSprite(o, L, golden) { // a burrow mouth dug into the slope: a black hole under a timber lintel on two thin props, the turf torn back over it
  const big = !!o.big, w = big ? 15 : 11, h = big ? 7 : 6, s = sprite(w + 2, h + 3, (w >> 1) + 1, h + 1), lt = L[0] < 0, mid = (w - 1) / 2;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const px = i - mid, py = h - 1 - j, edge = Math.abs(px) / (w / 2);           // py 0 = the sill, h-1 = the torn turf above
    if (py === h - 1 && edge > 0.75) continue;                                   // a rounded top
    let c, lk = 0.5;
    if (py === h - 1) { c = (lt ? px < 0 : px > 0) ? WILD[2] : WILD[0]; lk = 0.6; }  // the turf lip over the mouth
    else if (py === h - 2) { c = edge > 0.8 ? SPOIL[2] : TIMBER[3]; lk = 0.8; }       // the lintel
    else if (edge > 0.8) { c = SPOIL[(lt ? px < 0 : px > 0) ? 3 : 1]; }               // the cut sides
    else if (edge > 0.62) { c = TIMBER[(px < 0) === lt ? 2 : 0]; }                   // the props
    else { c = CHAR[0]; lk = 0.05;
      if (golden && o.lit && py <= 1 && Math.abs(px) < 1.2) { c = py === 0 ? hx("#ffd870") : hx("#e8902c"); lk = 1; } }
    sset(s, i + 1, s.oy - j, c, lk);
  }
  for (let i = 1; i < w + 1; i++) sset(s, i, s.oy + 1, SPOIL[2], 0.5); // the trodden sill
  return s;
}
function ventSprite() { const s = sprite(4, 3, 2, 2); for (const [i, j] of [[0, 1], [3, 1], [1, 2], [2, 2], [1, 0], [2, 0]]) sset(s, i, j, SPOIL[1], 0.4); sset(s, 1, 1, CHAR[0], 0.1); sset(s, 2, 1, CHAR[1], 0.1); return s; }
function clampSprite(L) { // a charcoal clamp: a low turfed dome of stacked wood, smoking at its crown, a dark sooty skirt
  const s = sprite(12, 6, 6, 5), lt = L[0] < 0;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) {
    const px = (i - 5.5) / 6, py = (4.5 - j) / 4.5; if (px * px + py * py > 1) continue;
    const lit = lt ? px < -0.1 : px > 0.1;
    sset(s, i, j + 1, j === 4 ? CHAR[1] : py > 0.75 ? CHAR[2] : (h2(i, j, 61) > 0.6 ? FELL[lit ? 3 : 1] : (lit ? CHAR[3] : CHAR[1])), lit ? 0.7 : 0.3);
  }
  return s;
}
function watchSprite(L) { // a goblin watch platform at a gate: four poles, a plank floor up high, a ragged hide awning
  const s = sprite(11, 20, 5, 18), lt = L[0] < 0;
  for (const i of [1, 9]) for (let j = 0; j < 13; j++) sset(s, i, 18 - j, TIMBER[(i === 1) === lt ? 2 : 0], 0.5);
  for (const i of [3, 7]) for (let j = 0; j < 11; j++) sset(s, i, 17 - j, TIMBER[1], 0.4);
  for (let i = 0; i < 11; i++) { sset(s, i, 6, TIMBER[3], 0.8); sset(s, i, 7, TIMBER[1], 0.4); if (i % 3 === 0) sset(s, i, 5, TIMBER[2], 0.6); }
  for (let j = 0; j < 4; j++) for (let i = 1 + (j >> 1); i < 10 - (j >> 1); i++) if (!(j === 3 && h2(i, 0, 62) < 0.4)) sset(s, i, 3 - j + 1, HIDE[(lt ? i < 5 : i > 5) ? 4 : 2], 0.7);
  for (let j = 0; j < 3; j++) for (let i = 2; i < 9; i += 2) sset(s, i, 8 + j * 3, TIMBER[0], 0.3); // cross-bracing
  return s;
}
function stumpSprite(L) { const s = sprite(4, 3, 2, 2), lt = L[0] < 0; sset(s, 1, 0, hx("#c9a978"), 0.9); sset(s, 2, 0, hx("#b08d5e"), 0.8); sset(s, 1, 1, BARK[lt ? 2 : 1], 0.5); sset(s, 2, 1, BARK[lt ? 1 : 2], 0.5); sset(s, lt ? 3 : 0, 1, BARK[0], 0.3); return s; }
function logsSprite(L) { // a log stack, cut ends to the camera: pale rings, bark between
  const s = sprite(10, 5, 5, 4);
  for (const [i, j] of [[1, 3], [4, 3], [7, 3], [2.5, 1], [5.5, 1]]) {
    const x = Math.round(i); sset(s, x, j, hx("#d4b886"), 0.9); sset(s, x + 1, j, hx("#b9975e"), 0.8); sset(s, x, j + 1, hx("#a8844e"), 0.6); sset(s, x + 1, j + 1, BARK[1], 0.4);
  }
  return s;
}

// =============== the living loop ===============
function live(D, f, B) {
  const G = GEO, SUN = B.sun, golden = !!SUN.tone, ph = f / FRAMES;
  const set = (x, y, c, a = 1) => {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; if (a < 1 && bay(x, y) > a) return;
    const g = SUN.tone ? gradeOf(c[0], c[1], c[2], 0.8, 0, SUN) : c, j = (y * W + x) * 4; D[j] = g[0]; D[j + 1] = g[1]; D[j + 2] = g[2];
  };
  const raw = (x, y, c) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const j = (y * W + x) * 4; D[j] = c[0]; D[j + 1] = c[1]; D[j + 2] = c[2]; };
  // two cloud shadows, half a loop apart, each thickening in and thinning out as it drifts: a seamless loop
  for (let q = 0; q < 2; q++) {
    const p = frac(ph + q / 2), al = Math.sin(Math.PI * p), cx0 = (q ? 640 : 160) + p * 96, cy0 = q ? 470 : 210, shift = p * 96;
    for (let y = cy0 - 80; y < cy0 + 80; y++) for (let x = cx0 - 150; x < cx0 + 150; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const d = Math.hypot((x - cx0) / 150, (y - cy0) / 70) + (fbm((x - shift) * 0.02, y * 0.03, 99 + q, 3) - 0.5) * 0.9 + (1 - al) * 0.6;
      if (d < 0.75 || (d < 0.9 && bay(x, y) < (0.9 - d) / 0.15)) { const j = (y * W + x) * 4; D[j] *= 0.84; D[j + 1] *= 0.86; D[j + 2] *= 0.92; }
    }
  }
  // flow on the Elder and the beck; the fall's white water moving down
  const P = 28, GL = hx("#d8f4ec");
  for (const i of G.flow) {
    const id = G.rId[i], s = G.rS[i], lane = Math.floor(G.rLat[i] / 2.5);
    const w = frac(s / P - ph * (id === 0 ? 2 : 3) + h2(lane, id, 3));
    if (w < (id === 0 ? 0.06 : 0.08) && h2(lane, id, 4) > (id === 0 ? 0.5 : 0.35) && G.dW[i] > (id === 0 ? 1.2 : 0.5)) set(i % W, (i / W) | 0, GL, 0.85);
  }
  for (const i of G.flow) { const y = (i / W) | 0, yu = y / U; if (G.rId[i] === 1 && inFall(yu, 0.6) && frac(y / 6 - ph * 4 + h2(i % W, 0, 5) * 0.3) < 0.3) set(i % W, y, hx("#ffffff")); }
  for (const i of G.still) if (((h2(i, 1, 106) * 16 + f) | 0) % 16 < 2) set(i % W, (i / W) | 0, golden ? hx("#ffe6b0") : hx("#cfeee8"));
  for (const [sx, sy] of SPRINGS) { const a = ph * TAU; set(sx * U + Math.cos(a) * 1.5, sy * U + Math.sin(a), GL); set(sx * U - Math.cos(a) * 1.5, sy * U - Math.sin(a), GL, 0.6); }
  // fires flicker
  const FL = [hx("#ffe08a"), hx("#ffb040"), hx("#e86a20")];
  for (const [x, y] of G.fires) for (let k = 0; k < 3; k++) raw(x - 1 + ((k + f) % 3), y - 1 - (((f >> 1) + k) % 2), FL[(k + f) % 3]);
  // smoke: grey-white from Cinderholt's chimneys, heavier and darker from the fires, the vents, the lodge and the clamps
  for (const [cx, cy, kd] of G.chimneys) for (let k = 0; k < 3; k++) {
    const a = frac(ph + k / 3 + (cx % 7) / 7), rise = kd ? 24 : 18, py = cy - 2 - a * rise, px = cx + a * 10 + Math.sin(a * 5 + cx) * 1.2;
    const r = ((kd ? 1.8 : 1.3) + a * (kd ? 3.2 : 2.6)) * (a > 0.6 ? (1 - a) / 0.4 : 1);
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) {
      const d = Math.hypot(xx, yy); if (d >= r) continue;
      const lt = clamp((yy + xx * 0.5) / r + 0.3);
      set(px + xx, py + yy, kd ? mix(hx("#cac4ba"), hx("#6e6862"), lt) : mix(hx("#ece8e0"), hx("#9e9a94"), lt));
    }
  }
  // banners: crude cloth on poles, flapping east; the horde's great banner on the lodge
  for (const [x, y, c] of G.banners) {
    const big = c === 2, bw = big ? 9 : 5, bh = big ? 7 : 4, cloth = c === 1 ? BLACKC : BLOOD, mark = c === 1 ? BLOOD : BONE;
    for (let i = 0; i < bw; i++) {
      const wave = Math.round(Math.sin(ph * TAU * 2 - i * 0.9) * (i / bw) * (big ? 1.6 : 1));
      for (let j = 0; j < bh - (i === bw - 1 && (f & 2) ? 1 : 0); j++) {
        const m = big ? (Math.abs(i - 4) <= 1 && j >= 2 && j <= 4 && !(i === 4 && j === 3)) || (i === 4 && j === 5) : (i === 2 && j === 1) || (i === 2 && j === 2 && c === 1);
        set(x + 1 + i, y + j + wave, m ? mark : (j === bh - 1 ? mix(cloth, INK, 0.3) : cloth));
      }
    }
  }
  // the horde drilling on the muster ground: three ranks wheeling, a chief in front
  const [mx, my] = MUSTER;
  for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) {
    const sw = Math.sin(ph * TAU + r * 0.6) * 10, x = mx - 22 + k * 7 + sw + (r % 2) * 3, y = my - 6 + r * 6 + ((f + k) % 4 === 0 ? -1 : 0);
    set(x, y, GOBG); set(x, y + 1, hx("#3a3026"));
  }
  { const x = mx + 30 + Math.sin(ph * TAU) * 4, y = my - 10; set(x, y, GOBG); set(x, y + 1, BLOOD); set(x + 1, y - 2, TIMBER[0]); set(x + 1, y - 3, BONE); }
  // goblins scurrying burrow to burrow: each pair a runner going out and back once a loop, gone underground at each end
  const bw2 = G.burrows;
  for (let k = 0; k + 1 < bw2.length && k < 22; k += 2) {
    const [ax, ay] = bw2[k], [bx, by] = bw2[k + 1]; if (Math.hypot(ax - bx, ay - by) > 140) continue;
    const p = frac(ph + h2(k, 0, 7)), t = p < 0.5 ? p * 2 : 2 - p * 2; if (t < 0.06 || t > 0.94) continue;
    const x = ax + (bx - ax) * t, y = ay + 3 + (by - ay) * t;
    set(x, y - 1, GOBG); set(x, y, hx("#3a3026"));
  }
  // wolves pacing their pens
  const WOLF = [hx("#5e5a58"), hx("#8a8682")];
  for (const o of G.objs) if (o.t === "pen") for (let k = 0; k < 3; k++) {
    const a = ph * TAU * (k % 2 ? -1 : 1) + k * 2.1, x = o.x + Math.cos(a) * o.o.rx * 0.55, y = o.y + Math.sin(a) * o.o.ry * 0.5;
    set(x, y, WOLF[0]); set(x + 1, y, WOLF[1]); set(x + (Math.cos(a) > 0 ? 2 : -1), y - 1, WOLF[1]);
  }
  // ravens over the Ravengate, crows wheeling over the warrens
  const bird = (x, y, up) => { set(x, y, INK); set(x - 1, y - (up ? 1 : 0), INK); set(x + 1, y - (up ? 1 : 0), INK); set(x - 2, y - (up ? 2 : 0), hx("#3a3238")); set(x + 2, y - (up ? 2 : 0), hx("#3a3238")); };
  for (let k = 0; k < 4; k++) { const a = ph * TAU + k * 1.57; bird(210 + Math.cos(a) * (30 + k * 5), 96 + Math.sin(a) * 14, (f + k) % 4 < 2); }
  for (let k = 0; k < 5; k++) { const a = -ph * TAU + k * 1.26; bird(452 + Math.cos(a) * (40 + k * 4), 196 + Math.sin(a) * 18, (f + k * 2) % 4 < 2); }
  if (golden) for (let k = 0; k < B.wins.length; k++) if (((k * 5 + f) % 16) < 2) { const [x, y] = B.wins[k], j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 240; D[j + 2] = 176; }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  const B = BAKED[sun] || bake(sun);
  const img = new ImageData(new Uint8ClampedArray(B.img.data), W, H);
  live(img.data, ((frame % FRAMES) + FRAMES) % FRAMES, B);
  cv.getContext("2d").putImageData(img, 0, 0);
}

// the rule-5 check (run by node): every building's footprint against the road, the lanes and the water
export function checkFootprints() {
  const G = GEO || buildGeo(), bad = [];
  for (const o of G.objs) {
    let box = null;
    if (o.t === "house" || o.t === "barn" || o.t === "burnt" || o.t === "lodge") box = [o.x, o.y - 13, o.x + o.o.w, o.y];
    else if (o.t === "tent" || o.t === "hut") box = [o.x - (o.o.w >> 1), o.y - 8, o.x + (o.o.w >> 1), o.y];
    else if (o.t === "watch" || o.t === "burrow" || o.t === "well" || o.t === "pen" || o.t === "clamp" || o.t === "tower") box = [o.x - 4, o.y - 4, o.x + 4, o.y];
    if (!box) continue;
    for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y * W + x;
      if (G.roadD[j] < 6 || G.laneD[j] < 1.6 || G.kind[j]) { bad.push([o.t, o.x, o.y]); y = 1e9; break; }
    }
  }
  return { objects: G.objs.length, burrows: G.burrows.length, bad };
}
