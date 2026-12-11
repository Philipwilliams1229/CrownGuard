// ============ World map rework, PART B: the GREENWOOD patch (summer), on layout L ============
// Brief: art/briefs/worldmap-round1.md, PART B + "The owner's pick: L". A 240 x 160-unit piece of L's
// Greenwood south coast, drawn at 4 art px a unit (960 x 640): the window x 535..775, y 1185..1345 of
// layout-l.js. Stops at L's own places: Millrace (595,1205), Foxmere (560,1240), Gullwick (668,1242); the road
// comes down from Thornbrook (north, off the patch), Gullwick's ferry over the Kestrel Creek, a stone bridge
// over the mill river, Foxmere's mere, and out west toward Bramblewick. East of the creek the Thorn Water and
// the delta's first channels: summer meadow going to wet ground and reed with no line. The old wood (the way
// to the Warrens) fills the north-west corner, an outwork of the old king's on a knoll at its foot.
// LIBERTY: the coast is drawn ~20 units north of L's line so the patch shows its sea; say which one moves.
//
// How it is built: every pixel is painted from fields (height, water kind, distance to shore, wetness), then
// sprites (crowns, houses, crags) are sculpted in local grids with the tinted one-pixel line and stamped in y
// order; cast shadows are a ray march over height + an occluder map, then one grade pass sets the hour.
// The still is baked once per sun (cached); a frame only stamps the living bits over a copy of it.

export const FRAMES = 16;
export const note =
  "The Greenwood's south coast on layout L, summer: Millrace's village and mill on its race, Foxmere's mere, " +
  "Gullwick Sands at the mouth of the Kestrel Creek (the road crosses it by the Gullwick ferry), the old wood " +
  "and the king's ruined outwork on a knoll to the north-west, and to the east the Thorn Water and the Ald " +
  "delta's first channels, where the meadow goes to wet ground and reed. Living: surf, river flow, the ferry, " +
  "the mill wheel, chimney smoke, gulls, a fishing cog, a cloud shadow. Golden hour: a warm rake from the west " +
  "and long shadows east off the wood, the knoll, houses and trees; lit windows.";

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
const pick = (ramp, v, x, y) => {
  const n = ramp.length; const i = Math.floor(clamp(v) * (n - 1) + bay(x, y));
  return ramp[i < 0 ? 0 : i >= n ? n - 1 : i];
};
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

// ---------- the country, in units (0..240 x 0..160 = L's x 535..775, y 1185..1345) ----------
const STOPS = { foxmere: [25, 55], millrace: [60, 20], gullwick: [133, 57] };
const ROAD_N = [[151, -6], [150, 6], [146, 20], [140, 36], [135, 49], [133, 57], [128, 60], [121, 61]];
const ROAD_W = [[100, 60], [95, 53], [91, 45], [86, 41], [70, 41], [66, 34], [62, 26], [60, 20], [53, 25], [46, 32],
  [38, 42], [31, 50], [25, 55], [17, 53], [9, 51], [-6, 49]];
const CP = [[-12, 127], [0, 129], [10, 134], [22, 132], [32, 125], [44, 120], [58, 117], [72, 118], [84, 119],
  [94, 122], [104, 125], [112, 126], [130, 126], [142, 128], [152, 132], [160, 136], [168, 142], [175, 138], [183, 139], [189, 144], [197, 137], [206, 139], [213, 145],
  [221, 139], [229, 140], [236, 145], [246, 139], [256, 140]];
const RIVERS = [ // pts, w (units), fresh kind: 3 = river, 5 = delta channel
  { id: 0, k: 3, w: 2.3, pts: [[44, -6], [50, 2], [57, 10], [64, 18], [71, 28], [76, 40], [80, 54], [83, 68], [85, 82], [88, 96], [91, 108], [93, 118], [95, 126]] },
  { id: 1, k: 5, w: 2.8, pts: [[158, -6], [163, 8], [156, 22], [163, 38], [157, 54], [166, 70], [159, 86], [167, 102], [160, 118], [167, 132], [168, 146]] },
  { id: 2, k: 5, w: 1.8, pts: [[160, 50], [170, 60], [180, 72], [183, 88], [179, 104], [184, 118], [187, 132], [188, 148]] },
  { id: 3, k: 5, w: 2.3, pts: [[206, -6], [211, 12], [202, 28], [212, 46], [204, 64], [214, 80], [205, 98], [215, 114], [208, 130], [214, 148]] },
  { id: 4, k: 5, w: 1.8, pts: [[238, -6], [233, 18], [237, 40], [231, 62], [235, 84], [231, 104], [234, 124], [236, 148]] },
  { id: 5, k: 5, w: 1.3, pts: [[209, 46], [220, 54], [232, 61]] },
  { id: 6, k: 5, w: 1.3, pts: [[183, 88], [194, 95], [207, 99]] },
  { id: 7, k: 5, w: 1.2, pts: [[163, 70], [172, 76], [176, 90], [172, 104], [178, 116], [176, 128]] },
  { id: 8, k: 5, w: 1.1, pts: [[212, 46], [221, 32], [226, 16], [233, 6]] },
];
const ISLE = [22, 151, 7.5, 4.4];
const LANES = [ // village lanes and tracks, 1.5 px either side
  [[62, 23], [68, 19.5], [74, 17], [80, 15], [86, 15], [92, 16]], [[74, 17], [73, 8], [76, 3], [79, -4]], [[86, 15], [86, 8], [88, 4]],
  [[134, 58], [134, 64], [131, 72], [127, 78], [122, 84]], [[134, 64], [140, 69], [146, 76]], [[31, 52], [30, 59]],
  [[146, 6], [146, 2]],
];
const SCARP = [[-6, 43], [4, 44.5], [12, 43.5], [20, 41], [27, 37], [31, 32.5], [33, 29]];
const scarpY = (xu) => xu > 33 ? 1e9 : interp(SCARP, xu) + (fbm(xu * 0.15, 4, 301, 2) - 0.5) * 2.2;
const scarpH = (xu) => xu > 33 ? 0 : (9 + fbm(xu * 0.2, 9, 302, 2) * 7) * clamp((33 - xu) / 6);
const LAKEF = [33, 84, 17, 9.5];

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
const coastY = (xu) => interp(CP, xu) + (fbm(xu * 0.08, 3.3, 5, 3) - 0.5) * 7 + (xu > 150 ? (fbm(xu * 0.25, 8.1, 6, 2) - 0.5) * 4 : 0);
const creekC = (yu) => 113 + 3 * Math.sin(yu * 0.06) + 2 * Math.sin(yu * 0.17);
const creekHW = (yu) => 5 + 1 * Math.sin(yu * 0.11 + 1) + (yu > 90 ? (yu - 90) * 0.4 : 0);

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
const inStop = (x, y, r = 7) => Object.values(STOPS).some(([sx, sy]) => Math.hypot(x - sx, y - sy) < r);

// =============== the geography: built once ===============
let GEO = null;
function buildGeo() {
  const kind = new Uint8Array(N); // 0 land, 1 sea, 2 creek, 3 river, 4 lake, 5 fresh delta / pool
  const bar = new Uint8Array(N); // 1 = an exposed sand bar in the creek
  const rD = new Float32Array(N).fill(1e9), rS = new Float32Array(N), rLat = new Float32Array(N), rId = new Uint8Array(N);
  const rLen = RIVERS.map((r) => lineField(r.pts, r.w * U / 2 + 14, rD, rS, rLat, rId, r.id));
  const roadD = new Float32Array(N).fill(1e9);
  lineField(ROAD_N, 16, roadD); lineField(ROAD_W, 16, roadD);
  const laneD = new Float32Array(N).fill(1e9);
  for (const l of LANES) lineField(l, 6, laneD);

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = (x + 0.5) / U, yu = (y + 0.5) / U;
    let k = 0;
    if (yu > coastY(xu)) k = 1;
    else {
      const cc = creekC(yu), hw = creekHW(yu), lat = Math.abs(xu - cc) / hw;
      if (lat < 1 + (fbm(xu * 0.2, yu * 0.2, 8, 2) - 0.5) * 0.25) {
        k = 2;
        const n = fbm(xu * 0.09, yu * 0.06, 21, 3) + (yu > 92 ? 0.12 : 0) + lat * 0.18;
        if (lat > 0.3 && n > 0.66 + clamp((86 - yu) / 30) * 0.4) bar[i] = 1;
      } else {
        const lk = Math.hypot((xu - LAKEF[0]) / LAKEF[2], (yu - LAKEF[1]) / LAKEF[3]) + (fbm(xu * 0.15, yu * 0.15, 13, 2) - 0.5) * 0.35;
        if (lk < 1) k = 4;
      }
    }
    if (k === 0 || k === 2) {
      const r = RIVERS[rId[i]];
      if (rD[i] < 1e8) {
        const prog = clamp(rS[i] / rLen[rId[i]]);
        const hw = r.w * U / 2 * (1 + 0.45 * prog) + (vn(rS[i] / 14, r.id, 31) - 0.5) * (r.k === 5 ? 4.5 : 2);
        if (rD[i] < hw && k === 0) k = r.k;
      }
    }
    if (false) {
      const n = fbm(xu * 0.05, yu * 0.08, 402, 2);
      if (n > 0.5 + (yu - coastY(xu)) * 0.02 + clamp((160 - xu) / 14) * 0.3) bar[y * W + x] = 2;
    }
    if (k === 1) { // the islet
      const d = Math.hypot((xu - ISLE[0]) / ISLE[2], (yu - ISLE[1]) / ISLE[3]) + (fbm(xu * 0.3, yu * 0.3, 41, 2) - 0.5) * 0.5;
      if (d < 1) k = 0;
    }
    kind[i] = k;
  }
  for (let i = 0; i < N; i++) if (bar[i]) kind[i] = 0;

  // wetness: the delta's west edge (east of the patch), more near channels and the sea
  const wet = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    let w = sstep(142, 212, xu + (fbm(xu * 0.04, yu * 0.04, 3, 4) - 0.5) * 54);
    if (xu > 140 && rD[i] < 26 && rId[i] > 0) w += 0.18 * (1 - rD[i] / 26);
    if (xu > 145) w += 0.25 * sstep(coastY(xu) - 16, coastY(xu), yu);
    wet[i] = clamp(w);
  }
  // pools in the wet ground
  const R1 = rng(77);
  for (let n = 0; n < 150; n++) {
    const x = Math.floor(R1() * W), y = Math.floor(R1() * H), i = y * W + x;
    if (kind[i] || wet[i] < 0.62 || rD[i] < 14 || y > H - 6) continue;
    const rx = 6 + R1() * 11, ry = 3 + R1() * 4;
    for (let yy = Math.floor(y - ry); yy <= y + ry; yy++) for (let xx = Math.floor(x - rx); xx <= x + rx; xx++) {
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      const j = yy * W + xx;
      if (!kind[j] && Math.hypot((xx - x) / rx, (yy - y) / ry) + (h2(xx, yy, 5) - 0.5) * 0.3 < 1) kind[j] = 5;
    }
  }
  const reed = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || bar[i]) continue;
    const bed = fbm(x * 0.022, y * 0.034, 92, 4) + wet[i] * 0.55 + (h2(x, y, 93) - 0.5) * 0.04;
    if (wet[i] > 0.5 && bed > 0.86) reed[i] = 1;
  }
  const water = new Uint8Array(N), land = new Uint8Array(N), salt = new Uint8Array(N);
  for (let i = 0; i < N; i++) { water[i] = kind[i] ? 1 : 0; land[i] = kind[i] ? 0 : 1; salt[i] = kind[i] === 1 || kind[i] === 2 ? 1 : 0; }
  const dW = dist(land);   // in water: px to the nearest land
  const dL = dist(water);  // on land: px to the nearest water
  const dS = dist(salt);   // px to salt water

  // height (px of rise): the wooded hills to the north-west, the knoll, flat delta, valleys at the water
  const Hh = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i]) { Hh[i] = 0; continue; }
    let h = 30 * clamp(1 - yu / 125) * clamp(1 - xu / 190) + 10 * fbm(xu * 0.035, yu * 0.035, 61, 4);
    h += 30 * Math.exp(-((xu - 13) ** 2 + (yu - 31) ** 2) / (2 * 11 * 11)) * (xu < 33 && yu < scarpY(xu) ? 1 : 0.35 + 0.65 * clamp((xu - 27) / 6));
    if (xu < 33 && yu < scarpY(xu)) h += 14 * clamp((33 - xu) / 8);
    h += 6 * fbm(xu * 0.1, yu * 0.1, 62, 3) * clamp(1 - xu / 120);
    h *= 1 - 0.85 * wet[i];
    h *= sstep(0, 34, dL[i]) * 0.4 + 0.6;
    if (dS[i] < 30) h *= 0.4 + 0.6 * sstep(0, 30, dS[i]);
    Hh[i] = h;
  }
  // smooth the height a little
  const Hs = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += Hh[yy * W + xx]; n++;
    }
    Hs[y * W + x] = s / n;
  }
  for (let i = 0; i < N; i++) if (kind[i]) Hs[i] = 0;

  // wood masks
  const woodK = new Float32Array(N); // 0 none, >0 how deep
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 4.2 * U || inStop(xu, yu, 8) || Math.hypot(xu - 13, (yu - 33) * 1.3) < 10 || (yu > scarpY(xu) - 3 && yu < scarpY(xu) + 7)) continue;
    let w = Math.max(1 - Math.hypot((xu + 14) / 86, (yu + 16) / 66), (1 - Math.hypot((xu - 52) / 13, (yu - 101) / 7)) * 0.5) + (fbm(xu * 0.07, yu * 0.07, 9, 3) - 0.5) * 0.45;
    const copse = 1 - Math.hypot((xu - 97) / 7, (yu - 78) / 5.5) + (fbm(xu * 0.2, yu * 0.2, 19, 2) - 0.5) * 0.5;
    const carr = (1 - Math.hypot((xu - 180) / 12, (yu - 18) / 9) + (fbm(xu * 0.15, yu * 0.15, 23, 2) - 0.5) * 0.6) * 0.9;
    const k = Math.max(w > 0.1 ? w : 0, copse > 0 ? 0.05 + copse * 0.1 : 0, carr > 0 ? 0.04 : 0);
    if (k > 0 && dL[i] > 5) woodK[i] = carr > 0 && w <= 0.1 && copse <= 0 ? -1 : k;
  }

  // fields: two hedged parcels of country, Voronoi cells
  const fieldId = new Int16Array(N).fill(-1), hedge = new Uint8Array(N);
  const R2 = rng(5), crops = [];
  for (let n = 0; n < 400; n++) { const r = R2(); crops.push({ c: r < 0.24 ? 0 : r < 0.38 ? 1 : r < 0.56 ? 2 : r < 0.93 ? 3 : 4, a: R2() * Math.PI, t: R2() }); }
  const inFields = (xu, yu) => {
    const n = (fbm(xu * 0.06, yu * 0.06, 15, 3) - 0.5) * 0.7;
    const a = Math.hypot((xu - 94) / 12, (yu - 14) / 24) + n < 1 && Math.hypot(xu - 76, yu - 12) > 12 && xu < creekC(yu) - creekHW(yu) - 2;
    const b = Math.hypot((xu - 140) / 17, (yu - 14) / 27) + n < 1 && Math.hypot(xu - 133, yu - 57) > 20 && xu > creekC(yu) + creekHW(yu) + 3 && xu < 155;
    const c = Math.hypot((xu - 148) / 10, (yu - 96) / 13) + n < 1 && xu > creekC(yu) + creekHW(yu) + 5;
    const d = Math.hypot((xu - 52) / 21, (yu - 67) / 9) + n < 1 && Math.hypot((xu - LAKEF[0]) / (LAKEF[2] + 4), (yu - LAKEF[1]) / (LAKEF[3] + 4)) > 1 && Math.hypot(xu - 25, yu - 55) > 9;
    const e = Math.hypot((xu - 98) / 6, (yu - 63) / 12) + n < 1 && xu < creekC(yu) - creekHW(yu) - 3;
    const f2 = Math.hypot((xu - 9) / 11, (yu - 98) / 13) + n < 1 && Math.hypot((xu - LAKEF[0]) / (LAKEF[2] + 4), (yu - LAKEF[1]) / (LAKEF[3] + 4)) > 1;
    const g = Math.hypot((xu - 66) / 9, (yu - 94) / 11) + n < 1;
    return a || b || c || d || e || f2 || g;
  };
  const ca = 0.26, cs = Math.cos(ca), sn = Math.sin(ca);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || !inFields(xu, yu) || roadD[i] < 6.5) continue;
    if (!inFields(xu + 1.6, yu) || !inFields(xu - 1.6, yu) || !inFields(xu, yu + 1.6) || !inFields(xu, yu - 1.6)) { if (bay(x, y) < 0.6) continue; }
    const wx = xu + (vn(xu * 0.05, yu * 0.05, 16) - 0.5) * 9, wy = yu + (vn(xu * 0.05, yu * 0.05, 17) - 0.5) * 9;
    const u = (wx * cs + wy * sn) / 8.5, v0 = (-wx * sn + wy * cs) / 6.2;
    const gu = Math.floor(u), v = v0 + h2(gu, 0, 18) * 0.7, gv = Math.floor(v);
    fieldId[i] = ((gu * 31 + gv * 17) % 400 + 400) % 400;
    const eu = Math.min(frac(u), 1 - frac(u)) * 8.5, ev = Math.min(frac(v), 1 - frac(v)) * 6.2;
    if (eu < 0.42 || ev < 0.42) hedge[i] = 1;
  }

  GEO = { laneD, reed, kind, bar, rD, rS, rLat, rId, rLen, roadD, wet, dW, dL, dS, H: Hs, woodK, fieldId, hedge, crops, objs: null };
  GEO.objs = placeObjects(GEO);
  // lists the living loop walks
  const sea = [], flow = [], still = [];
  for (let i = 0; i < N; i++) {
    const k = kind[i];
    if ((k === 1 || k === 2) && dW[i] < 18) sea.push(i);
    if (k === 3 || (k === 5 && rD[i] < 20)) flow.push(i);
    if (k === 4 || (k === 1 && dW[i] >= 18) || (k === 2 && dW[i] >= 4)) if (h2(i, 0, 91) > (k === 1 ? 0.995 : 0.988)) still.push(i);
  }
  GEO.sea = sea; GEO.flow = flow; GEO.still = still;
  return GEO;
}

// =============== objects ===============
function placeObjects(G) {
  const objs = [], R3 = rng(31), occupied = [];
  const free = (x, y, r) => occupied.every(([ox, oy, or]) => Math.hypot(x - ox, y - oy) > r + or);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : (y | 0) * W + (x | 0));
  const addTree = (x, y, r, sp, o = {}) => { objs.push({ t: "tree", x, y, r, sp, o, by: y + r }); occupied.push([x, y, r * 0.8]); };

  // buildings (px); order matters only for `occupied`
  const B = (t, xu, yu, o) => {
    const x = Math.round(xu * U), y = Math.round(yu * U); objs.push({ t, x, y, by: y, o }); occupied.push([x + (o.w || 8) / 2, y - 3, (o.w || 8) * 0.8]);
    if (t === "house" && !o.nog) { const gx = x + (o.w > 12 ? -10 : o.w + 2), gy = y + 3; objs.push({ t: "garden", x: gx, y: gy, by: gy - 4, n: x + y }); occupied.push([gx + 4, gy - 2, 6]); }
  };
  B("mill", 59.8, 10.5, { w: 18, roof: TILE, wheel: true, nog: 1 });
  B("house", 71, 4, { w: 14, roof: THATCH });
  B("house", 78, 11, { w: 15, roof: TILE });
  B("house", 70, 16.5, { w: 12, roof: THATCH });
  B("barn", 85, 4, { w: 17, roof: THATCH });
  B("house", 81, 20, { w: 14, roof: TILE });
  B("chapel", 89, 13, { w: 16 });
  B("house", 126, 70, { w: 12, roof: THATCH, fish: true });
  B("house", 134, 75, { w: 13, roof: TILE, fish: true });
  B("house", 140, 67.5, { w: 12, roof: THATCH, fish: true });
  B("house", 127, 81, { w: 11, roof: THATCH, fish: true });
  B("house", 30, 66, { w: 13, roof: TILE });   // the reeve's house above the mere
  B("barn", 39, 68.5, { w: 13, roof: THATCH });
  B("barn", 146, 5, { w: 15, roof: THATCH });  // a farm up the Thornbrook road
  objs.push({ t: "ruin", x: 13 * U, y: 35 * U, by: 35 * U + 6 }); occupied.push([13 * U, 32 * U, 26]);
  objs.push({ t: "bridge", by: 41 * U + 8 });
  objs.push({ t: "jetty", x: 101 * U - 2, y: 60 * U + 2, dir: 1, by: 60 * U + 3 });
  objs.push({ t: "jetty", x: 120 * U + 2, y: 61 * U + 2, dir: -1, by: 61 * U + 3 });
  objs.push({ t: "jetty", x: 117 * U, y: 73 * U, dir: -1, by: 73 * U + 1, long: 1 });
  for (const [xu, yu, f] of [[121, 86, 0], [124, 90, 1], [119.5, 92, 0]]) objs.push({ t: "boat", x: xu * U, y: yu * U, f, by: yu * U });
  objs.push({ t: "rack", x: 142 * U, y: 80 * U, by: 80 * U });

  // crags on the knoll's south and east faces, rocks on the headland and isle
  const crag = (xu, yu, s) => { objs.push({ t: "crag", x: xu * U, y: yu * U, s, by: yu * U + s * 2 }); occupied.push([xu * U, yu * U, s * 4]); };
  crag(5, 49.5, 1.0); crag(21, 45.5, 0.9); crag(28.5, 41, 0.8); crag(3, 36, 1.7); crag(23, 31, 1.5); crag(19, 26, 1.0);
  crag(6, 130, 1.6); crag(13, 132.5, 1.2); crag(26, 128.5, 1.1); crag(20.5, 149.5, 1.4); crag(25, 151.5, 0.9);
  crag(36, 7, 1.0); crag(28, 14, 0.8); crag(10, 6, 1.2);

  // the old wood: a dense poisson of crowns, deeper = darker and bigger
  const tryTree = (x, y, r, sp, minD) => {
    const i = at(x, y); if (i < 0) return false;
    if (!free(x, y, r * minD)) return false;
    addTree(x, y, r, sp); return true;
  };
  for (let n = 0; n < 60000; n++) {
    const x = R3() * W, y = R3() * H - 4, i = at(x, Math.max(0, y)); if (i < 0) continue;
    const k = G.woodK[i]; if (!k) continue;
    if (k === -1) { tryTree(x, y, 4 + R3() * 1.8, R3() < 0.6 ? ALDER : WILLOW, 0.72); continue; }
    if (k < 0.12) { tryTree(x, y, 4.4 + R3() * 2, R3() < 0.5 ? OAK : BEECH, 0.72); continue; }
    const deep = clamp((k - 0.1) / 0.5);
    const r = 4.6 + R3() * 2.2 + deep * 1.6;
    const sp = deep > 0.32 ? (R3() < 0.15 ? YEW : OLD) : deep > 0.1 ? (R3() < 0.6 ? OLD : OAK) : (R3() < 0.6 ? OAK : BEECH);
    tryTree(x, y, r, sp, 0.68);
  }
  // hedgerow trees and lone trees in the meadow
  for (let n = 0; n < 4000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 9 || inStop(x / U, y / U, 8) || G.dS[i] < 20) continue;
    if (G.hedge[i] && R3() < 0.3) { tryTree(x, y, 3.4 + R3() * 1.6, R3() < 0.6 ? OAK : BEECH, 1.6); continue; }
    if (G.fieldId[i] >= 0 || G.woodK[i]) continue;
    const w = G.wet[i];
    if (w > 0.45) { if (R3() < (w > 0.7 ? 0.015 : 0.05)) tryTree(x, y, 3.6 + R3() * 1.8, R3() < 0.5 ? WILLOW : ALDER, 2.2); continue; }
    if (R3() < 0.025) {
      const m = 1 + ((R3() * 4) | 0), sp = R3() < 0.55 ? OAK : BEECH;
      for (let q = 0; q < m * 3; q++) { const a = R3() * TAU, d = q ? 5 + R3() * 5 : 0, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.7, j = at(tx, ty);
        if (j < 0 || G.kind[j] || G.roadD[j] < 9 || G.fieldId[j] >= 0 || inStop(tx / U, ty / U, 8) || G.dS[j] < 20) continue;
        tryTree(tx, ty, 3.6 + R3() * 2.6, sp, 0.75); }
    }
    else if (R3() < 0.03 && vn(x / 40, y / 40, 404) > 0.55) tryTree(x, y, 2 + R3() * 0.8, OAK, 1.6);
  }
  // willows and alders along the mill river, the mere and the Thorn Water
  for (let n = 0; n < 3000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 9 || inStop(x / U, y / U, 8) || G.dS[i] < 16) continue;
    if (G.dL[i] > 4 && G.dL[i] < 11 && R3() < 0.09) tryTree(x, y, 3.6 + R3() * 1.6, R3() < 0.55 ? WILLOW : ALDER, 1.5);
  }
  // lily pads and a punt on the mere
  for (let n = 0; n < 5000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] === 4 && G.dW[i] > 2 && G.dW[i] < 9 && x / U > LAKEF[0] - 4 && R3() < 0.25) objs.push({ t: "lily", x: x | 0, y: y | 0, by: y - 1000, n });
  }
  objs.push({ t: "boat", x: (LAKEF[0] - 6) * U, y: (LAKEF[1] - 5) * U, f: 1, by: (LAKEF[1] - 5) * U });
  // haycocks in the hay fields
  for (let n = 0; n < 600; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    const f = G.fieldId[i]; if (f < 0 || G.hedge[i] || G.crops[f].c !== 2) continue;
    if (free(x, y, 3)) { objs.push({ t: "hay", x: x | 0, y: y | 0, by: y }); occupied.push([x, y, 2]); }
  }
  // reed clumps sprites on the wettest ground and the mere's east shore
  for (let n = 0; n < 2400; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 8 || inStop(x / U, y / U, 7)) continue;
    const lakeSide = G.dL[i] < 5 && Math.hypot(x / U - LAKEF[0], y / U - LAKEF[1]) < 24 && x / U > LAKEF[0];
    if ((G.wet[i] > 0.7 && G.dL[i] < 10) || lakeSide) if (free(x, y, 1)) objs.push({ t: "reeds", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0 });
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
function trunk(F, x, y, r, sh, L) {
  const top = Math.round(y + r * 0.6), bot = Math.round(y + r + 2), xi = Math.round(x);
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
function loafSprite(sc, seed, L) {
  const s = sprite(Math.ceil(16 * sc) + 2, Math.ceil(12 * sc) + 2, Math.ceil(8 * sc) + 1, Math.ceil(10 * sc) + 1);
  const rr = rng(seed), loaves = [[0, 0, 7 * sc, 4.2 * sc]];
  loaves.push([-3.5 * sc + rr() * 2, -3.2 * sc, 4.6 * sc, 3 * sc]);
  if (sc > 0.9) loaves.push([3.4 * sc, -1.6 * sc, 3.6 * sc, 2.6 * sc]);
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const px = i - s.ox + 0.5, py = j - s.oy + 0.5;
    let hit = null;
    for (const lf of loaves) { // later (smaller, higher) loaves sit on top
      const d = Math.hypot((px - lf[0]) / lf[2], (py - lf[1]) / lf[3]);
      if (d < 1) hit = [lf, d];
    }
    if (!hit) continue;
    const [lf] = hit, nx = (px - lf[0]) / lf[2], ny = (py - lf[1]) / lf[3];
    // the rock rule: lit top, mid south face, shaded east shoulder
    let v;
    if (ny < -0.05) v = 0.78 + (-nx * L[0] > 0 ? 0.12 : 0) - Math.abs(nx) * 0.12;
    else if (nx * Math.sign(-L[0]) > 0.4) v = 0.2;
    else v = 0.5 - ny * 0.22;
    v += (h2(i, j >> 1, seed) - 0.5) * 0.12;
    if (ny > 0.1 && h2(i, 0, seed + 3) > 0.84) v -= 0.12; // a crack down the face
    sset(s, i, j, pick(ROCK, v, i, j), ny < -0.05 ? 0.9 : 0.3);
  }
  return s;
}
function houseSprite(o, L, golden) {
  const w = o.w, barn = o.t === "barn", chapel = o.t === "chapel";
  const wallH = barn ? 6 : 5, roofH = barn ? 8 : 7, tower = chapel ? 14 : 0;
  const s = sprite(w + 6, wallH + roofH + tower + 6, 3, wallH + roofH + tower + 2);
  const sunL = L[0] < 0, lit = (i) => (sunL ? i : w - 1 - i) / (w - 1);
  const roof = chapel ? SLATE : o.roof, yb = s.oy;
  const wallR = chapel ? STONE : barn ? TIMBER : WALL;
  for (let j = 0; j < wallH; j++) for (let i = 0; i < w; i++) {
    let v = (barn ? 0.62 : 0.86) - lit(i) * 0.42 - (j === wallH - 1 ? 0.16 : 0);
    if (barn && i % 3 === 0) v -= 0.1;
    if (!barn && !chapel && o.roof === THATCH && (i === 0 || i === w - 1 || j === wallH - 1 || i === (w >> 1))) v = 0.15 - lit(i) * 0.1; // timber frame
    if (chapel && (i + (j >> 1)) % 4 === 0) v -= 0.08;
    sset(s, i + 3, yb - j, pick(wallR, v, i, j), 0.5 + (1 - lit(i)) * 0.45);
  }
  // roof: the south slope, ridge along x, hipped ends, eave overhang and its shadow line
  for (let j = 0; j < roofH; j++) {
    const inset = Math.max(0, 2 - j), y = yb - wallH - (roofH - 1 - j);
    for (let i = -1 + inset; i <= w - inset; i++) {
      const ic = clamp(i, 0, w - 1);
      let v = 0.66 - lit(ic) * 0.4 + (j === 0 ? 0.24 : j === 1 ? 0.1 : 0) - (j === roofH - 1 ? 0.3 : 0);
      if (i - inset < 1 && sunL) v += 0.08; if (w - inset - i < 1 && !sunL) v += 0.08;
      if (roof === TILE && (j % 2 === 0 ? i % 3 === 0 : i % 3 === 1)) v -= 0.09;
      if (roof === THATCH) v += (h2(i, j, w) - 0.5) * 0.16 - (j === roofH - 2 ? 0.06 : 0);
      if (roof === SLATE && j % 2) v -= 0.06;
      sset(s, i + 3, y, pick(roof, v, i, j), 0.55 + (1 - lit(ic)) * 0.45);
    }
  }
  const win = golden ? hx("#ffd25e") : hx("#2e2a3c"), out = { s, chimney: null };
  if (barn) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) sset(s, 3 + (w >> 1) - 2 + i, yb - j, TIMBER[i === 0 || j === 3 ? 0 : 1]);
  else {
    const dx = 3 + Math.floor(w * (chapel ? 0.6 : 0.3));
    for (let j = 0; j < 3; j++) { sset(s, dx, yb - j, hx("#3a2418")); sset(s, dx + 1, yb - j, hx("#4e3020")); }
    for (let i = 2; i < w - 1; i += 4) { const X = 3 + i; if (Math.abs(X - dx) < 3) continue; sset(s, X, yb - 2, win, golden ? 1 : 0.3); sset(s, X, yb - 3, win, golden ? 1 : 0.3); }
  }
  if (chapel) { // a west tower and a little spire
    const tx = sunL ? 0 : w - 5, TW = 6;
    for (let j = 0; j < wallH + roofH + 4; j++) for (let i = 0; i < TW; i++) {
      const v = 0.84 - (sunL ? i : TW - 1 - i) * 0.12 - (j === wallH + roofH + 3 ? -0.1 : 0) + (h2(i, j, 3) - 0.5) * 0.1;
      sset(s, tx + i + 2, yb - j, pick(STONE, v, i, j), 0.7);
    }
    sset(s, tx + 4, yb - wallH - roofH, golden ? win : hx("#241e28")); sset(s, tx + 4, yb - wallH - roofH + 1, golden ? win : hx("#241e28"));
    for (let j = 0; j < 7; j++) for (let i = 0; i < TW; i++) if (Math.abs(i - 2.5) <= (j + 1) * 0.42) sset(s, tx + i + 2, yb - wallH - roofH - 4 - (6 - j), pick(SLATE, (sunL ? i < 3 : i >= 3) ? 0.85 : 0.3, i, j), 0.8);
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
    else if (o.t === "house" || o.t === "mill" || o.t === "barn") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, o.t === "barn" ? 9 : 7);
    else if (o.t === "chapel") { disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, 7); disc(o.x + (L[0] < 0 ? 3 : o.o.w - 1), o.y - 1, 2.2, 2.2, 16); }
    else if (o.t === "crag") disc(o.x, o.y - 2 * o.s, 7 * o.s, 4 * o.s, 7 * o.s);
    else if (o.t === "ruin") { disc(o.x - 6, o.y - 4, 4, 3, 12); disc(o.x + 4, o.y, 10, 5, 4); }
    else if (o.t === "hay") disc(o.x, o.y, 1.6, 1.2, 3);
  }

  // ---- cast shadows: ray toward the sun over height + occluders ----
  const SH = new Uint8Array(N); void 0;
  const hyp = Math.hypot(L[0], L[1]), sx = L[0] / hyp, sy = L[1] / hyp, gain = L[2] / hyp;
  let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, G.H[i] + O[i]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h0 = G.H[i] + O[i] * 0.15;
    const K = Math.min(150, (top - h0) / gain);
    for (let k = 1.5; k < K; k += 1) {
      const qx = (x + sx * k) | 0, qy = (y + sy * k) | 0;
      if (qx < 0 || qy < 0 || qx >= W || qy >= H) break;
      const q = qy * W + qx;
      const lim = h0 + k * gain + 0.6;
      if (G.H[q] + O[q] > lim) { SH[i] = G.H[q] > lim ? 2 : 1; break; }
    }
  }
  // soften: a lone shadow pixel is dropped, a lone lit pixel inside shadow is filled
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, n = SH[i - 1] + SH[i + 1] + SH[i - W] + SH[i + W];
    const nb = (SH[i - 1] > 0) + (SH[i + 1] > 0) + (SH[i - W] > 0) + (SH[i + W] > 0);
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
      const mott = (fbm(x * 0.025, y * 0.025, 71, 3) - 0.5) * 0.36, tex = (h2(x >> 1, y >> 1, 72) - 0.5) * 0.12;
      const w = G.wet[i], wd = G.woodK[i];
      const bv = 0.52 + rel + mott + tex;
      const sw = (xu < 37 ? 0 : xu < 46 ? (xu - 37) * 1.4 : xu > 150 ? Math.max(0, -9 + fbm(xu * 0.06, yu * 0.06, 77, 3) * 26) : 9 + fbm(xu * 0.1, 1, 78, 2) * 10)
        + (yu > 84 && Math.abs(xu - creekC(yu)) < creekHW(yu) + 16 ? 16 : 0);
      const up = yu < coastY(xu) - 26 && Math.abs(xu - creekC(yu)) < creekHW(yu) + 12; // the creek's upper banks
      if (G.bar[i] === 2) c = G.dL[i] < 2 && G.dW[i] < 1 ? pick(MUD, 0.55, x, y) : mix(pick(MUD, 0.7 + (fbm(x * 0.06, y * 0.06, 403, 2) - 0.5) * 0.5 + tex, x, y), SEA[1], 0.25 + (Math.sin(x * 0.5 + y * 1.1) > 0.7 ? 0.15 : 0));
      else if (G.bar[i]) c = up || yu < 70 ? pick(MUD, 0.62 + (fbm(x * 0.05, y * 0.05, 79, 2) - 0.5) * 0.5 + tex, x, y) : pick(WSAND, 0.55 + (fbm(x * 0.05, y * 0.05, 79, 2) - 0.5) * 0.5 + tex + (Math.sin(x * 0.55 + y * 0.9 + vn(x / 9, y / 9, 407) * 6) > 0.6 ? 0.18 : 0) - (G.dL[i] < 2 ? 0.25 : 0), x, y);
      else if (up && G.dS[i] < 3) c = pick(MUD, 0.45 + tex, x, y);
      else if (up && G.dS[i] < 13 + fbm(x * 0.05, y * 0.05, 90, 2) * 8) c = (h2(x >> 1, y, 91) > 0.82 ? pick(MUD, 0.5, x, y) : pick(WETM, 0.55 + rel + mott + tex * 2, x, y));
      else if (G.dS[i] < sw && xu + (bay(x, y) - 0.5) * 8 + (vn(x / 6, y / 6, 407) - 0.5) * 10 <= 150) c = G.dS[i] < 3 ? pick(WSAND, 0.6 + tex, x, y) : pick(SAND, 0.55 + rel * 0.6 + mott * 0.6 + tex, x, y);
      else if (G.dS[i] < sw && xu > 150) c = pick(MUD, 0.5 + mott + tex + rel * 0.5, x, y);
      else if (xu < 40 && G.dS[i] < 6 && G.kind[i] === 0 && yu > 100) c = pick(ROCK, 0.6 + rel + tex, x, y);
      else if (wd > 0 || wd === -1) c = pick(FLOOR, 0.5 + tex * 2, x, y);
      else if (G.fieldId[i] >= 0) {
        const f = G.crops[G.fieldId[i]];
        const hu = y > 0 && G.hedge[i - W], hd = y < H - 1 && G.hedge[i + W];
        if (G.hedge[i]) c = pick(HEDGE, (hu ? 0.35 : 0.75) - (hd ? 0 : 0.25) + rel + (vn(x / 2, y / 2, 405) - 0.5) * 0.5, x, y);
        else {
          const ramp = [WHEAT, BARLEY, HAY, MEADOW, FALLOW][f.c];
          const st = Math.sin((x * Math.cos(f.a) + y * Math.sin(f.a)) * 1.05) * (f.c === 3 ? 0.03 : 0.11);
          c = pick(ramp, 0.5 + rel * 0.8 + st + (f.t - 0.5) * 0.25 + mott * 0.4 + tex * 0.6 + (f.c === 3 ? 0.12 : 0), x, y);
        }
      } else {
        const t = w + (bay(x, y) - 0.5) * 0.28 + (h2(x, y, 73) - 0.5) * 0.1;
        if (G.reed[i]) {
          const dn = y < H - 1 && !G.reed[i + W], upE = y > 0 && !G.reed[i - W];
          // reed: short vertical strokes with pale heads
          const yo = y + ((h2(x, 1, 74) * 4) | 0), stroke = h2(x, yo >> 2, 75), head = (yo & 3) === 0 && h2(x, yo >> 2, 76) > 0.55;
          const bed = fbm(x * 0.03, y * 0.03, 92, 3);
          c = head ? pick(REEDH, 0.3 + bed + rel, x, y) : pick(REED, 0.42 + rel * 0.6 + (stroke - 0.5) * 0.5 + (bed - 0.5) * 0.6, x, y);
          if (dn) c = mix(c, INK, 0.45); else if (upE) c = pick(REED, 0.95, x, y);
        } else if (t > 0.42) { c = pick(WETM, bv - 0.04, x, y); if (h2(x, y >> 1, 94) > 0.9) c = pick(WETM, bv - 0.35, x, y); else if (h2(x, (y >> 1) + 1, 94) > 0.9) c = pick(REED, 0.8, x, y); }
        else {
          const lush = G.dL[i] < 10 && G.dS[i] >= 20 ? 1 : 0;
          c = pick(lush ? LUSH : MEADOW, bv + (lush ? 0.05 : 0), x, y);
          if (h2(x, y, 76) > 0.9975 && !SH[i]) c = h2(x, y, 77) > 0.5 ? hx("#d88aa0") : hx("#e8c450"); // flowers
        }
      }
      // the scarp: a south face of rock under the knoll, lit lip, strata, scree at its foot
      const sY = scarpY(xu) * U, sH = scarpH(xu);
      if (sH > 0 && y >= sY && y < sY + sH) {
        const t = (y - sY) / sH, shoulder = vn(x / 5, 3, 303) > 0.62;
        c = pick(ROCK, (t < 0.12 ? 0.86 : 0.56 - t * 0.3) - (shoulder && t > 0.12 ? 0.22 : 0) + ((y - sY) % 3 === 0 ? -0.08 : 0) + (h2(x >> 1, y, 304) - 0.5) * 0.14, x, y);
        lk = t < 0.12 ? 0.9 : 0.35;
      } else if (sH > 0 && y >= sY + sH && y < sY + sH + 4 && h2(x, y, 305) > 0.55) c = pick(ROCK, 0.5 + (h2(x, y, 306) - 0.5) * 0.4, x, y);
      // the road (3 units = 12 px), worn into the turf at its edges
      const rd = G.roadD[i], edge = 5 + (h2(x, y, 80) - 0.5) * 1.6 + (vn(x / 6, y / 6, 81) - 0.5) * 1.2;
      if (rd < edge) {
        const v = 0.55 + rel * 0.8 + (fbm(x * 0.1, y * 0.1, 82, 2) - 0.5) * 0.3 + tex - (rd > edge - 1.2 ? 0.16 : 0);
        c = pick(DIRT, v, x, y);
        if (h2(x, y, 83) > 0.985) c = pick(STONE, 0.7, x, y);
      } else if (rd < edge + 1.5 && G.fieldId[i] < 0) c = mix(c, DIRT[1], 0.35); // the worn verge
      else if (G.laneD[i] < 1.6 + (h2(x, y, 406) - 0.5)) c = pick(DIRT, 0.62 + rel * 0.6 + tex, x, y);
      else if (G.laneD[i] < 2.6) c = mix(c, DIRT[1], 0.25);
    } else {
      const d = G.dW[i], tex = (h2(x >> 1, y, 84) - 0.5) * 0.1;
      if (k === 1) c = pick(SEA, 0.04 + d / 150 + yu / 900 + (fbm(x * 0.02, y * 0.02, 85, 3) - 0.5) * 0.12 + tex, x, y);
      else if (k === 2) { const m = sstep(coastY(xu) - 30, coastY(xu), yu); c = pick(SEA, (0.08 + Math.min(d / 30, 0.42)) * (1 - m) + (0.04 + d / 150 + yu / 900) * m + tex, x, y); }
      else if (k === 3) c = pick(RIVER, 0.15 + Math.min(d / 7, 0.85) + tex, x, y);
      else if (k === 4) c = pick(LAKE, 0.1 + d / 34 + tex, x, y);
      else c = pick(FEN, 0.2 + Math.min(d / 8, 0.75) + tex, x, y);
      lk = 0.55;
      // the bank face: the north bank's earth seen across the water; the cliff on the headland
      const above = (n) => y - n >= 0 && G.kind[i - n * W] === 0 && !G.bar[i - n * W];
      const cliff = xu < 40 && k === 1 ? Math.round(5 + fbm(xu * 0.2, 7, 86, 2) * 6) : (k === 1 && Math.hypot(xu - ISLE[0], yu - ISLE[1]) < 14 ? 3 : 0);
      if (cliff && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some((n) => n <= cliff && above(n))) {
        let n = 1; while (n <= cliff && !above(n)) n++;
        c = pick(ROCK, 0.62 - (n / cliff) * 0.45 + (h2(x, 0, 87) - 0.5) * 0.25 + (x % 5 === 0 ? -0.1 : 0), x, y); lk = 0.6 - n * 0.04;
      } else if (k !== 1 && k !== 2 && above(1) && G.dS[i - W] > 6) c = k === 5 ? mix(c, MUD[3], 0.6) : pick(FACE, above(2) ? 0.7 : 0.25, x, y);
      else if (k !== 1 && k !== 2 && above(2) && G.dS[i - 2 * W] > 6 && k !== 5) c = pick(FACE, 0.15, x, y);
      // glitter toward a low sun
      if (golden && d > 2) {
        const toSun = SUN.L[0] < 0 ? 1 - x / W : x / W;
        if (h2(x, y, 88) > 0.985 - toSun * 0.03 && (k === 1 || k === 4)) c = mix(c, hx("#ffe2a0"), 0.8);
      }
    }
    F.rgb[i * 3] = c[0]; F.rgb[i * 3 + 1] = c[1]; F.rgb[i * 3 + 2] = c[2]; F.lk[i] = lk; F.sh[i] = SH[i];
  }

  // ---- the trees: one canopy height field, so a wood reads as one lit mass ----
  canopy(F, G, L, SH);

  // ---- what stands, in y order ----
  const side = L[0] < 0 ? 1 : -1, CH = [], WINS = [];
  for (const o of G.objs) {
    const bi = clamp(Math.round(o.by), 0, H - 1) * W + clamp(Math.round(o.x || 0), 0, W - 1);
    const sh = SH[bi] && o.t !== "bridge" ? 1 : 0;
    if (o.t === "tree") continue;
    else if (o.t === "house" || o.t === "barn" || o.t === "chapel" || o.t === "mill") {
      const ho = houseSprite({ ...o.o, t: o.t === "mill" ? "house" : o.t }, L, golden);
      stamp(F, ho.s, o.x, o.y, sh, side);
      if (ho.chimney) CH.push([o.x + ho.chimney[0], o.y + ho.chimney[1] - 1]);
      if (golden) for (let j = 0; j < ho.s.h; j++) for (let i = 0; i < ho.s.w; i++) { const c = ho.s.c[j * ho.s.w + i]; if (c && c[0] === 255 && c[1] === 210) WINS.push([o.x - ho.s.ox + i, o.y - ho.s.oy + j]); }
      if (o.t === "mill") GEO.wheel = [o.x - 5, o.y - 4];
    } else if (o.t === "crag") stamp(F, loafSprite(o.s, (o.x + o.y) | 0, L), o.x, o.y, sh & 1, side);
    else if (o.t === "ruin") stamp(F, ruinSprite(L), o.x, o.y, sh & 1, side);
    else if (o.t === "bridge") stamp(F, bridgeSprite(L), 307, 41 * U, 0, side);
    else if (o.t === "jetty") stamp(F, jettySprite(o, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "boat") stamp(F, boatSprite(o.f, L), o.x, o.y, sh, side);
    else if (o.t === "rack") stamp(F, rackSprite(), o.x, o.y, sh, side, 0.5);
    else if (o.t === "hay") stamp(F, haySprite(L), o.x, o.y, sh, side);
    else if (o.t === "lily") { const s = sprite(3, 2, 1, 1); sset(s, 0, 1, LUSH[2]); sset(s, 1, 1, LUSH[3]); sset(s, 1, 0, LUSH[4]); sset(s, 2, 1, LUSH[2]); if (o.n % 7 === 0) sset(s, 1, 0, hx("#f0d8e0")); stamp(F, s, o.x, o.y, 0, side, 0); }
    else if (o.t === "garden") stamp(F, gardenSprite(o.n, L), o.x, o.y, sh, side, 0);
    else if (o.t === "reeds") stamp(F, reedSprite(o.n, L), o.x, o.y, sh, side, 0.35);
  }
  GEO.chimneys = CH;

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
  { const j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 226; D[j + 2] = 130; }
  for (const [dx, dy, k] of [[-1, 0, 0.4], [1, 0, 0.4], [0, 1, 0.45], [0, -1, 0.2]]) {
    const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
    const j = (Y * W + X) * 4; D[j] = D[j] + (255 - D[j]) * k; D[j + 1] = D[j + 1] + (190 - D[j + 1]) * k;
  }
}

// ---------- the canopy ----------
const SPECIES = [OAK, BEECH, OLD, ALDER, WILLOW, YEW];
function canopy(F, G, L, SH) {
  const CH = new Float32Array(N).fill(-1), CS = new Uint8Array(N), CU = new Float32Array(N);
  const trees = G.objs.filter((o) => o.t === "tree");
  for (const o of trees) trunk(F, o.x, o.y, o.r, SH[clamp(Math.round(o.y + o.r), 0, H - 1) * W + clamp(Math.round(o.x), 0, W - 1)], L);
  for (const o of trees) {
    const seed = (o.x * 7 + o.y * 13) | 0, rr = rng(seed), r = o.r, sp = SPECIES.indexOf(o.sp);
    const willow = o.sp === WILLOW, n = r > 5 ? 5 : 4, a0 = rr() * TAU, base = rr() * 2.5 + (o.sp === OLD || o.sp === YEW ? 2 : 0);
    const lobes = [[0, 0, r * 0.8, r * 0.35]];
    for (let k = 0; k < n; k++) { const a = a0 + (k * TAU) / n + rr() * 0.6; lobes.push([Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.42 - r * 0.1, r * (0.48 + rr() * 0.16), rr() * r * 0.2]); }
    const x0 = Math.floor(o.x - r - 2), x1 = Math.ceil(o.x + r + 2), y0 = Math.floor(o.y - r - 2), y1 = Math.ceil(o.y + r + (willow ? 4 : 2));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const px = x + 0.5 - o.x, py = y + 0.5 - o.y; let h = -1;
      for (const l of lobes) {
        const d = Math.hypot(px - l[0], (py - l[1]) * (willow ? 0.72 : 1.05)) / l[2];
        if (d < 1) h = Math.max(h, base + l[3] + l[2] * Math.sqrt(1 - d * d) * 1.1);
      }
      const i = y * W + x;
      if (h > CH[i]) { CH[i] = h; CS[i] = sp; CU[i] = py / r; }
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h = CH[i]; if (h < 0) continue;
    const at = (xx, yy) => (xx < 0 || yy < 0 || xx >= W || yy >= H ? -1 : CH[yy * W + xx]);
    const hl = at(x - 1, y), hr = at(x + 1, y), hu = at(x, y - 1), hd = at(x, y + 1);
    const gx = ((hr < 0 ? h - 3 : hr) - (hl < 0 ? h - 3 : hl)) / 2, gy = ((hd < 0 ? h - 3 : hd) - (hu < 0 ? h - 3 : hu)) / 2;
    const n = norm3(-gx, -gy, 1.3), l = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
    const sp = SPECIES[CS[i]];
    let v = 0.02 + 0.82 * l + (vn(x / 1.8, y / 1.8, 201) - 0.5) * 0.34 + (h2(x >> 1, y >> 1, 202) - 0.5) * 0.12 - (CU[i] > 0.55 ? 0.12 : 0);
    if (sp === WILLOW && (x % 3 === 0)) v -= 0.12;
    let c = pick(sp.p, v, x, y);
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
function ruinSprite(L) { // the king's outwork: a broken curtain with a north-west tower, seen from the south
  const s = sprite(46, 44, 20, 32), lt = L[0] < 0, X = 8, Y = 14; // footprint origin in the sprite
  const st = (i, j, v, lk) => sset(s, X + i, Y + j, pick(STONE, v + (h2(i, j, 11) - 0.5) * 0.14 + ((j & 1) === 0 && (i + (j >> 1)) % 4 === 0 ? -0.1 : 0), i, j), lk);
  const wallEW = (x0, x1, y, hgt, gap) => { // a wall running east-west: lit top, its south face below
    for (let i = x0; i <= x1; i++) {
      if (gap && i >= gap[0] && i <= gap[1]) { if (h2(i, y, 12) > 0.5) st(i, y + 2, 0.5, 0.5); continue; }
      const h = Math.max(1, hgt - ((h2(i >> 1, y, 13) * 3) | 0) + (i % 7 === 3 ? -1 : 0));
      for (let t = 0; t < 2; t++) st(i, y - h + t, 0.88 - t * 0.08, 0.9);
      for (let k = 0; k < h; k++) st(i, y - h + 2 + k, 0.56 - k * 0.05, 0.4);
    }
  };
  const wallNS = (x, y0, y1, hgt, w = 3) => { // a wall running north-south: its top, its sunward side face
    for (let j = y0; j <= y1; j++) for (let i = 0; i < w; i++) {
      if (h2(x, j >> 1, 14) > 0.8) continue;
      st(x + i, j - hgt, (lt ? i === 0 : i === w - 1) ? 0.9 : 0.74, 0.9);
    }
    for (let k = 0; k < hgt; k++) for (let i = 0; i < w; i++) st(x + i, y1 - hgt + 2 + k, 0.5 - k * 0.05, 0.4);
  };
  wallNS(0, 0, 20, 4); wallNS(27, 2, 9, 3); wallNS(27, 15, 20, 2);
  wallEW(0, 29, 2, 5, [12, 16]);
  wallEW(0, 29, 22, 4, [8, 12]);
  // the corner tower: taller, crenels, an arrow slit, its east shoulder in shade, top broken on the east
  for (let j = -18; j <= 4; j++) for (let i = -4; i <= 5; i++) {
    const top = j <= -15, broke = i >= 3 && j < -11 && h2(i, j, 15) > 0.35;
    if (broke || (j === -18 && i % 2 === 0)) continue;
    let v = top ? 0.86 : 0.64 - ((lt ? i + 4 : 5 - i) / 9) * 0.34 - (j > 0 ? 0.08 : 0);
    st(i, j, v, top ? 0.95 : 0.5);
  }
  st(0, -9, 0.02, 0.2); st(0, -8, 0.02, 0.2); st(1, -3, 0.02, 0.2); st(1, -2, 0.02, 0.2);
  for (const [i, j] of [[10, 27], [13, 26], [31, 24], [33, 14], [22, 4], [-6, 8]]) st(i, j, 0.6, 0.6); // rubble
  for (const [i, j] of [[1, 12], [2, 13], [28, 6], [20, 20], [-3, -2], [-2, -1], [-3, 0], [24, -1]]) sset(s, X + i, Y + j, pick(OAK.p, 0.45 + h2(i, j, 16) * 0.3, i, j), 0.5); // ivy
  return s;
}
function bridgeSprite(L) { // a stone bridge with one arch, deck along the road
  const s = sprite(30, 20, 15, 9);
  for (let i = 0; i < 30; i++) {
    const end = i < 3 || i > 26;
    for (let j = 2; j < 14; j++) if (!end || (j > 3 && j < 12)) sset(s, i, j, pick(STONE, 0.6 + (h2(i, j, 1) - 0.5) * 0.25 + (j === 2 ? 0.25 : 0), i, j), 0.7); // deck
    if (!end) { sset(s, i, 1, pick(STONE, 0.9, i, 1), 0.9); sset(s, i, 14, pick(STONE, 0.85, i, 14), 0.9); } // parapets
    for (let j = 15; j < 19; j++) { // the south face, an arch over the race
      const ax = (i - 15) / 7.5, inArch = Math.abs(ax) < 1 && j - 15 > 3.6 * (1 - Math.sqrt(Math.max(0, 1 - ax * ax))) - 0.5 + 0;
      if (end && j > 16) continue;
      sset(s, i, j, inArch && j > 15 ? hx("#1c2830") : pick(STONE, 0.42 - (j - 15) * 0.04, i, j), 0.4);
    }
  }
  return s;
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

// =============== the living loop ===============
function live(D, f, B) {
  const G = GEO, SUN = B.sun, golden = !!SUN.tone, ph = f / FRAMES;
  const set = (x, y, c, a = 1) => {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; if (a < 1 && bay(x, y) > a) return;
    const g = SUN.tone ? gradeOf(c[0], c[1], c[2], 0.8, 0, SUN) : c, j = (y * W + x) * 4; D[j] = g[0]; D[j + 1] = g[1]; D[j + 2] = g[2];
  };
  const blend = (x, y, c, k) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const j = (y * W + x) * 4; D[j] += (c[0] - D[j]) * k; D[j + 1] += (c[1] - D[j + 1]) * k; D[j + 2] += (c[2] - D[j + 2]) * k; };
  // the cloud shadow drifts east (in the game it drifts on; here 3 px a frame)
  // two cloud shadows, half a loop apart, each thickening in and thinning out as it drifts: a seamless loop
  for (let q = 0; q < 2; q++) {
    const p = frac(ph + q / 2), al = Math.sin(Math.PI * p), cx0 = (q ? 620 : 230) + p * 96, cy0 = q ? 150 : 330, shift = p * 96;
    for (let y = cy0 - 80; y < cy0 + 80; y++) for (let x = cx0 - 150; x < cx0 + 150; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const d = Math.hypot((x - cx0) / 150, (y - cy0) / 70) + (fbm((x - shift) * 0.02, y * 0.03, 99 + q, 3) - 0.5) * 0.9 + (1 - al) * 0.6;
      if (d < 0.75 || (d < 0.9 && bay(x, y) < (0.9 - d) / 0.15)) { const j = (y * W + x) * 4; D[j] *= 0.84; D[j + 1] *= 0.86; D[j + 2] *= 0.92; }
    }
  }
  // surf: crests roll in to the beach, two sets a loop; foam at the waterline
  const FOAM = hx("#f4fbf4"), SPRAY = hx("#c6ece2");
  for (const i of G.sea) {
    const x = i % W, y = (i / W) | 0, d = G.dW[i], k = G.kind[i];
    const rough = vn(x / 22, y / 22, 101);
    if (k === 1) {
      const w = frac((d + (rough - 0.5) * 7) / 10 + ph * 2);
      if (w < 0.15 && d < 16 && vn(x / 9, y / 9, 102) > 0.22) set(x, y, d < 7 ? FOAM : SPRAY, d < 10 ? 1 : 0.7);
      if (d < 1.6 && ((h2(x, y, 103) * 16 + f) | 0) % 16 < 11) set(x, y, FOAM);
      else if (d < 3.2 && frac(ph * 2 + x * 0.013) < 0.4 && h2(x, y, 104) > 0.5) set(x, y, SPRAY, 0.7);
    } else if (d < 1.6 && ((h2(x, y, 105) * 16 + f) | 0) % 16 < 4) set(x, y, SPRAY, 0.8);
  }
  // flow on the race and the delta channels
  const P = 28, GL = hx("#d8f4ec");
  for (const i of G.flow) {
    const id = G.rId[i], s = G.rS[i], lat = G.rLat[i], lane = Math.floor(lat / 2.5);
    const sp = id === 0 ? 1 : 0.5;
    const w = frac(s / P - ph * sp * 2 + h2(lane, id, 3));
    if (w < (id === 0 ? 0.05 : 0.035) && h2(lane, id, 4) > (id === 0 ? 0.5 : 0.65) && G.dW[i] > 1.2) set(i % W, (i / W) | 0, GL, 0.85);
  }
  for (const i of G.still) if (((h2(i, 1, 106) * 16 + f) | 0) % 16 < 3) set(i % W, (i / W) | 0, golden ? hx("#ffe6b0") : hx("#cfeee8"));
  // the mill wheel turns
  if (G.wheel) {
    const [wx, wy] = G.wheel, a = ph * TAU / 2;
    for (let t = 0; t < 40; t++) { const q = t / 40 * TAU; set(wx + Math.cos(q) * 5.2, wy + Math.sin(q) * 5.2, hx("#3e2c1e")); set(wx + Math.cos(q) * 4.3, wy + Math.sin(q) * 4.3, q > Math.PI ? hx("#7a5c3a") : hx("#5e4630")); }
    for (let k = 0; k < 4; k++) { const q = a + k * TAU / 8; for (let r = -4; r <= 4; r += 0.7) set(wx + Math.cos(q) * r, wy + Math.sin(q) * r, hx("#6e5236")); }
    set(wx, wy, hx("#2a1e16"));
    for (let k = 0; k < 3; k++) if (((f + k * 5) % 16) < 6) set(wx - 4 + k, wy + 4, FOAM, 0.8);
  }
  // the Gullwick ferry: across and back once a loop
  const t = f < FRAMES / 2 ? f / (FRAMES / 2) : (FRAMES - f) / (FRAMES / 2);
  for (let x = 101 * U + 4; x < 120 * U; x++) set(x, 60 * U - 1, hx("#3a2c22"), 0.5); // the ferry rope
  const fx = 101 * U + 6 + t * (17 * U - 14), fy = 60 * U + 1;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) set(fx + i, fy + j, j === 2 ? TIMBER[0] : TIMBER[j === 0 ? 3 : 2]);
  set(fx + 3, fy - 1, hx("#7a3a2a")); set(fx + 3, fy - 2, hx("#e0c4a0")); set(fx + 6, fy - 1, hx("#3c5070")); set(fx + 6, fy - 2, hx("#d8b898"));
  for (let k = 0; k < 3; k++) set(fx + (t > 0.5 ? 10 + k : -2 - k), fy + 2, SPRAY, 0.6);
  // smoke from every chimney
  for (const [cx, cy] of G.chimneys) for (let k = 0; k < 3; k++) {
    const a = frac(ph + k / 3 + (cx % 7) / 7), py = cy - 2 - a * 18, px = cx + a * 9 + Math.sin(a * 5 + cx) * 1.2, r = (1.3 + a * 2.6) * (a > 0.6 ? (1 - a) / 0.4 : 1);
    for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) {
      const d = Math.hypot(xx, yy); if (d >= r) continue;
      const col = mix(hx("#ece8e0"), hx("#9e9a94"), clamp((yy + xx * 0.5) / r + 0.3));
      set(px + xx, py + yy, col);
    }
  }
  // the fishing cog off the headland, bobbing
  const bx = 300, by = 588 + ((f % 8) < 4 ? 0 : 1);
  for (let i = -8; i <= 8; i++) for (let j = 0; j < 3; j++) if (Math.abs(i) < 8 - j * 1.5 + 1) set(bx + i, by + j, j === 0 ? TIMBER[3] : j === 2 ? INK : TIMBER[1]);
  for (let j = 1; j < 14; j++) set(bx, by - j, TIMBER[0]);
  for (let j = 2; j < 11; j++) for (let i = 1; i < 8 - (j < 4 ? 3 - j : 0); i++) set(bx + i - 0, by - j, i < 3 ? hx("#f2ead2") : hx("#d6c9a8"));
  set(bx + 1, by - 14, hx("#b8302a")); set(bx + 2, by - 14, hx("#b8302a")); set(bx + 3, by - 13 - (f % 4 < 2 ? 1 : 0), hx("#b8302a"));
  for (let k = 0; k < 6; k++) if ((k + f) % 3) set(bx - 10 - k * 2, by + 2 + (k % 2), SPRAY, 0.7);
  // gulls over the sands, two rooks over the old wood
  const bird = (x, y, up, c) => { set(x, y, c); set(x - 1, y - (up ? 1 : 0), c); set(x + 1, y - (up ? 1 : 0), c); set(x - 2, y - (up ? 2 : 0), INK); set(x + 2, y - (up ? 2 : 0), INK); };
  for (let k = 0; k < 4; k++) { const a = ph * TAU + k * 1.6; bird(470 + k * 40 + Math.cos(a) * 30, 420 + k * 12 + Math.sin(a) * 14, (f + k) % 4 < 2, hx("#f6f4ee")); }
  for (let k = 0; k < 2; k++) { const a = -ph * TAU + k * 3.1; bird(120 + Math.cos(a) * 40, 60 + Math.sin(a) * 18, (f + k * 2) % 4 < 2, hx("#2a2228")); }
  // lit windows flicker a little at golden
  if (golden) for (let k = 0; k < B.wins.length; k++) if (((k * 5 + f) % 16) < 3) { const [x, y] = B.wins[k]; blend(x, y, hx("#fff0b8"), 0.6); }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  const B = BAKED[sun] || bake(sun);
  const img = new ImageData(new Uint8ClampedArray(B.img.data), W, H);
  live(img.data, ((frame % FRAMES) + FRAMES) % FRAMES, B);
  cv.getContext("2d").putImageData(img, 0, 0);
}
