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

// ---------- the country, in units (0..240 x 0..160 = L's x 535..775, y 1185..1345) ----------
const STOPS = { foxmere: [25, 55], millrace: [60, 20], gullwick: [133, 57] };
const ROAD_N = [[151, -6], [150, 6], [146, 20], [140, 36], [135, 49], [133, 57], [128, 60], [121, 61]];
const ROAD_W = [[100, 60], [95, 53], [91, 45], [86, 41], [70, 41], [66, 34], [62, 26], [60, 20], [53, 25], [46, 32],
  [38, 42], [31, 50], [25, 55], [17, 53], [9, 51], [-6, 49]];
const CP = [[-12, 127], [0, 129], [10, 134], [22, 132], [32, 125], [44, 120], [58, 117], [72, 118], [84, 119],
  [94, 122], [104, 125], [112, 126], [130, 126], [142, 128], [152, 132], [160, 135], [167, 139], [172, 137.5], [178, 140], [186, 138], [196, 137], [205, 138.5], [212, 142],
  [220, 139.5], [230, 138.5], [240, 139.5], [256, 139]]; // a lobed delta front: the land juts only at the channels' mouths
const RIVERS = [ // pts, w (units), fresh kind: 3 = river, 5 = delta channel
  { id: 0, k: 3, w: 2.0, src: 1, pts: [[47.5, 6.2], [52, 7.2], [57, 10], [64, 18], [70, 28], [76, 36], [77.5, 44], [74, 54], [77, 64], [85, 72], [87, 84], [89, 98], [92, 110], [93, 118], [95, 126]] },
  { id: 1, k: 5, w: 2.0, pts: [[158, -6], [163, 8], [156, 22], [162, 38], [157, 54], [165, 68], [161.6, 82], [164.5, 98], [157.5, 118], [163, 132], [167, 146]] },
  { id: 2, k: 5, w: 1.9, pts: [[160, 50], [170, 60], [174, 72], [167, 83], [173, 100], [179.5, 120], [177, 136], [178, 148]] }, // pinched to id1 at y 82, bulging away at y 120 round a reed island
  { id: 3, k: 5, w: 4.0, pts: [[206, -6], [214, 12], [202, 30], [214, 48], [203, 66], [215, 84], [204, 102], [214, 118], [207, 134], [212, 148]] },
  { id: 4, k: 5, w: 0.99, pts: [[241, -6], [236.5, 8], [239, 21], [233.5, 35], [236, 49], [230.6, 61], [232.4, 73], [229, 82]] },
  { id: 5, k: 5, w: 0.98, pts: [[213.6, 45], [215.2, 50.5], [219.4, 54], [221.6, 59.2], [226.8, 62.4], [228.4, 68.5]] },
  { id: 6, k: 5, w: 0.98, pts: [[168.8, 88], [171, 93], [175.4, 95.4], [177.6, 100], [182.4, 102], [184.6, 106.5]] },
  { id: 7, k: 5, w: 0.98, pts: [[176.6, 110], [178.6, 115], [182.6, 117.4], [184, 122], [187.6, 124.4], [188.4, 129]] },
  { id: 8, k: 5, w: 1.15, src: 1, pts: [[187.5, 9], [189.6, 15], [188.6, 21], [192, 27], [197, 31], [201.4, 33.4], [204.4, 35.4]] }, // a seep's beck down to the main channel
  { id: 9, k: 3, w: 1.05, src: 1, pts: [[29.6, 16.4], [35, 16], [40.5, 14.3], [45.5, 11.8], [50, 9.6], [53.4, 8.5]] }, // a spring under the crag, joining the race
  { id: 10, k: 3, w: 1.25, pts: [[-6, 72.5], [2, 74.5], [8, 77.8], [13, 80.6], [17.6, 82.8]] }, // the beck into Foxmere mere
  { id: 11, k: 3, w: 1.45, pts: [[48.6, 87.5], [51.5, 94], [52.4, 101], [51.3, 108.5], [52.8, 115.5], [54, 124]] }, // the mere's outflow to the sea
];
const TARN = [45.2, 4.6, 3.6, 2.3]; // the race's source: a tarn in a glade of the old wood
const SPRINGS = [[29.6, 16.4], [187.5, 9], [42.2, 2.2]]; // the third feeds the tarn // wet green ground round a spring / a seep
const FORKS = [[161.2, 57.2, 1.4, 0.8], [214.4, 47.6, 1.0, 0.5], [169.8, 90.6, 1.0, 0.5], [177.6, 112.4, 1.0, 0.5], [203.4, 35.3, 1.0, 0.5]];
const THREAD_ENDS = [[229, 82], [228.4, 68.5], [184.6, 106.5], [188.4, 129]]; // each thread dies into a reed patch
const ISLAND = [168.4, 120, 5.2, 6.5];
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
const ISLE = [22, 151, 7.5, 4.4];
// oxbows (px): beside a main-channel bend's apex P, outward n; a crescent concentric with the bend's outside,
// 12 px off its bank, tapering to 1 px at both tips; one tip silted to the channel by a reed scar
const OXBOWS = [ // P, n, bend radius, span (rad), ring?
  [[860, 336], [1, 0], 18, 1.15, 0], [[812, 264], [-1, 0], 18, 1.0, 0], [[816, 408], [-1, 0], 12, 0.75, 0], [[856, 472], [1, 0], 0, 5.0, 1],
];
const RMEAN = RIVERS.map((r) => r.pts.reduce((a, p) => a + p[0], 0) / r.pts.length);
const LANES = [ // village lanes and tracks, 1.5 px either side
  [[62, 23], [68, 19.5], [74, 17], [80, 15], [86, 15], [92, 16]], [[74, 17], [73, 8], [76, 3], [79, -4]], [[86, 15], [86, 8], [88, 4]],
  [[134, 58], [134, 64], [131, 72], [127, 78], [122, 84]], [[134, 64], [140, 69], [146, 76]], [[31, 52], [30, 59]],
  [[146, 6], [146, 2]],
  [[86, 41.5], [84.5, 45], [85, 50], [87.5, 55], [91.5, 59], [96, 59.2]], [[91, 45], [96, 43], [101, 42], [104.5, 43]], [[95.5, 53], [99.5, 50.5], [103, 47]],
  [[84.8, 48.5], [79, 49.6], [74, 51], [68, 54], [63, 58]], // the lane to the west fields, over the race by a ford
  [[64, 21], [64, 23.5]], [[133, 58], [136.5, 61.5]],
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
const coastY = (xu) => interp(CP, xu) + (fbm(xu * 0.08, 3.3, 5, 3) - 0.5) * 7 + (xu > 150 ? (fbm(xu * 0.25, 8.1, 6, 2) - 0.5) * 2.4 : 0);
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
const TOWN = [92.5, 48, 14, 12.5]; // Thornford, the market town at the race's bridge and the road to the ferry
const STOCK = [55.5, 38]; // the abandoned stockade outpost by the road (gw1's story)
const inStop = (x, y, r = 7) => Object.values(STOPS).some(([sx, sy]) => Math.hypot(x - sx, y - sy) < r) || Math.hypot((x - TOWN[0]) / TOWN[2], (y - TOWN[1]) / TOWN[3]) < 1 || Math.hypot((x - STOCK[0]) / 9.5, (y - STOCK[1]) / 7) < 1;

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
        // the mouth: the channel's open water widens smoothly to the sea (no neck, no step); the sands grow in
        // on both flanks from nothing, outside that channel, and the bend's point bars fade out above them
        const chw = 4.6 + Math.max(0, yu - 78) * 0.17 + (vn(yu * 0.2, 3, 409) - 0.5) * 0.8, outer = chw / hw;
        const grow = sstep(78, 98, yu);
        if (grow > 0 && lat > outer + (1 - outer) * (1 - grow) + (n - 0.55) * 0.12) bar[i] = 1;
        const dev = cc - 113; // the bend's sideways reach
        if (yu < 84 && lat > 0.42 + sstep(64, 84, yu) * 0.58 && Math.abs(dev) > 2.2 && Math.sign(xu - cc) === -Math.sign(dev) && fbm(xu * 0.3, yu * 0.3, 22, 2) > 0.3) bar[i] = 1;
      } else {
        const lk = Math.hypot((xu - LAKEF[0]) / LAKEF[2], (yu - LAKEF[1]) / LAKEF[3]) + (fbm(xu * 0.15, yu * 0.15, 13, 2) - 0.5) * 0.35;
        if (lk < 1) k = 4;
        if (Math.hypot((xu - TARN[0]) / TARN[2], (yu - TARN[1]) / TARN[3]) + (fbm(xu * 0.4, yu * 0.4, 14, 2) - 0.5) * 0.4 < 1) k = 4;
      }
    }
    if (k === 0 || k === 2) {
      const r = RIVERS[rId[i]];
      if (rD[i] < 1e8) {
        const prog = clamp(rS[i] / rLen[rId[i]]);
        const thread = r.w < 1, bend = r.k === 5 && !thread ? 1 + 0.4 * clamp(Math.abs(xu - RMEAN[r.id]) / 6 - 0.35) : 1;
        const reach = r.id === 0 ? 1 + 0.6 * Math.exp(-(((prog - 0.68) / 0.08) ** 2)) : 1;
        const srcK = r.src ? 0.28 + 0.72 * sstep(0, r.id === 0 ? 0.08 : 0.45, prog) : 1;
        const hw = srcK * r.w * U / 2 * (thread ? (1.6 - 1.15 * prog) / (r.w * U / 2) : (1 + 0.3 * prog) * bend * reach) + (vn(rS[i] / 14, r.id, 31) - 0.5) * (r.k === 5 ? (thread ? 0.5 : 3) : 1.5);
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
  // the fork points and the delta-mouth shoals (note 9): flow-shaped, the flow read off the river line's own run
  const isles = [];
  FORKS.forEach(([fx, fy, rx, ry], q) => {
    const cx = Math.round(fx * U), cy = Math.round(fy * U), i0 = cy * W + cx, id = rId[i0];
    let dx = 0, dy = 1;
    const ok = (j) => rD[j] < 1e8 && rId[j] === id;
    if (ok(i0 + 4) && ok(i0 - 4) && ok(i0 + 4 * W) && ok(i0 - 4 * W)) { const gx = rS[i0 + 4] - rS[i0 - 4], gy = rS[i0 + 4 * W] - rS[i0 - 4 * W], l = Math.hypot(gx, gy); if (l > 0) { dx = gx / l; dy = gy / l; } }
    isles.push({ x: fx, y: fy, dx, dy, a: rx * 0.75, b: rx * 1.9, R: ry * 1.3, seed: 460 + q, grass: q === 0 });
  });
  for (const [q, mx] of [167, 178, 212].entries()) isles.push({ x: mx, y: coastY(mx) + 1.6, dx: q === 2 ? 0.25 : -0.2, dy: 0.97, a: 0.75, b: 1.35, R: 1.5, p: 0.35, seed: 470 + q, sea: true });
  const isleNear = new Uint8Array(N), isleHead = [];
  for (const s of isles) {
    const ext = s.b * 2 + s.R + 2;
    for (let y = Math.max(0, Math.floor((s.y - ext) * U)); y <= Math.min(H - 1, (s.y + ext) * U); y++) for (let x = Math.max(0, Math.floor((s.x - ext) * U)); x <= Math.min(W - 1, (s.x + ext) * U); x++) {
      const i = y * W + x; if (!kind[i]) continue;
      const o = isleE(x / U, y / U, s);
      if (!s.sea && o.e < 1) { bar[i] = 3; continue; }
      if (o.e < 1.5) isleNear[i] = 1; else if (o.u > s.b * 0.5 && o.u < s.b * 1.7 && Math.abs(o.v) < s.R + s.b) isleNear[i] = 2; // 2: only the wake's reach
      if (o.u < 0 && o.e >= 1 && o.e < 1.16) isleHead.push(i);
    }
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
  // oxbow crescents beside the channels
  const silt = new Uint8Array(N); // 1 reed in a tip, 2 the dark green scar to the channel
  OXBOWS.forEach(([[px, py], [nx, ny], Rc, span, ring], q) => {
    const r = ring ? 13 : Rc + 22, cx = ring ? px + nx * 38 : px - nx * Rc, cy = ring ? py + ny * 38 : py - ny * Rc;
    const a0 = Math.atan2(ny, nx); // the middle of the arc, away from the channel (a ring's gap faces the channel)
    for (let y = Math.floor(cy - r - 8); y <= cy + r + 8; y++) for (let x = Math.floor(cx - r - 8); x <= cx + r + 8; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x, d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      let a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx) - a0; a = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
      const t = a / span + 0.5; if (t <= 0 || t >= 1) continue;
      const th = 0.5 + (ring ? 2.0 : 2.4) * Math.sin(Math.PI * t) ** 0.8;
      if (kind[i] || Math.abs(d - r) >= th) continue;
      if (t < 0.1 || t > 0.9) silt[i] = 1; else kind[i] = 5;
    }
    const ta = a0 - span / 2, tx = cx + Math.cos(ta) * r, ty = cy + Math.sin(ta) * r; // one tip's scar back to the channel
    for (let k = 0; k <= 7; k++) for (let w = -1; w <= 1; w++) { const x = Math.round(tx - nx * k + ny * w * 0.7), y = Math.round(ty - ny * k + nx * w * 0.7); if (x >= 0 && y >= 0 && x < W && y < H && !kind[y * W + x]) silt[y * W + x] = 2; }
  });
  const reed = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || bar[i]) continue;
    const bed = fbm(x * 0.022, y * 0.034, 92, 4) + wet[i] * 0.55 + 0.3 * clamp(1.3 - Math.hypot((x / U - 190) / 11, (y / U - 80) / 42));
    const xu = x / U, yu = y / U, endR = THREAD_ENDS.some(([ex, ey]) => Math.hypot(xu - ex, (yu - ey) * 0.8) + (vn(x / 5, y / 5, 39) - 0.5) * 2 < 3.4);
    const isl = Math.hypot((xu - ISLAND[0]) / ISLAND[2], (yu - ISLAND[1]) / ISLAND[3]) + (vn(x / 6, y / 6, 40) - 0.5) * 0.4 < 1;
    if ((wet[i] > 0.5 && bed > 0.86) || silt[i] === 1 || endR || isl) reed[i] = 1;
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
    if (SPRINGS.some(([sx, sy]) => Math.hypot(xu - sx, yu - sy) < 5.5) || Math.hypot((xu - TARN[0]) / (TARN[2] + 4), (yu - TARN[1]) / (TARN[3] + 3.5)) < 1) continue;
    if (kind[i] || bar[i] || roadD[i] < 4.2 * U || inStop(xu, yu, 8) || Math.hypot((xu - 16.5) / 13, (yu - 31) / 9) < 1 || (yu > scarpY(xu) - 3 && yu < scarpY(xu) + 7)) continue;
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
  // each farm: plots on a slightly warped grid turned to its bounding road / stream; a plot belongs to the farm
  // when its centre is inside the farm's outline, so the farm's outer edge is its plots' own hedged edges. Roads,
  // lanes, water, woods and buildings cut a plot; one cut below half its size (or thinner than 40 x 32 px) is
  // dropped to meadow, so no sliver is left. Plots are at least 14 x 10 units (56 x 40 px).
  const FARMS = [ // outline (units), plot size along / across, turn (rad)
    { p: [[87, -4], [110, -4], [110, 36], [87, 36]], su: 19, sv: 13.5, a: 0.06 },
    { p: [[118, -4], [153, -4], [145, 39], [118, 41]], su: 15.5, sv: 12, a: 0.3 },
    { p: [[139, 81], [159, 79], [159, 116], [137, 118]], su: 17, sv: 12.5, a: 0.12 },
    { p: [[36, 56], [74, 54], [74, 78], [38, 76]], su: 16, sv: 11.5, a: -0.06 },
    { p: [[-3, 84], [22, 85], [20, 113], [-3, 111]], su: 12.5, sv: 14.5, a: 0.04 },
    { p: [[57, 79], [78, 79], [78, 105], [58, 103]], su: 16, sv: 12, a: 0.18 },
  ];
  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const KEEP_OFF = [[84, 9, 98, 21], [25, 59, 45, 71]]; // boxes: the chapel, the reeve's house and barn
  const cellOf = new Int32Array(N).fill(-1), cellA = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 12 || laneD[i] < 6 || dL[i] < 6 || woodK[i] > 0 || inStop(xu, yu, 7) || KEEP_OFF.some(([a0, b0, a1, b1]) => xu > a0 && xu < a1 && yu > b0 && yu < b1)) continue;
    const wx = xu + (vn(xu * 0.05, yu * 0.05, 16) - 0.5) * 4.5, wy = yu + (vn(xu * 0.05, yu * 0.05, 17) - 0.5) * 4.5;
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
  const ok = (key) => { const e = cellA.get(key); return e && e.n > 0.5 * e.nom && e.x1 - e.x0 >= 40 && e.y1 - e.y0 >= 32; };
  for (let i = 0; i < N; i++) {
    const key = cellOf[i]; if (key < 0) continue;
    if (!ok(key)) { hedge[i] = 0; continue; }
    fieldId[i] = (Math.imul(key, 2654435761) >>> 0) % 400;
  }
  for (let pass = 0; pass < 2; pass++) { // no slivers: a strip of a plot under 20 px across or 16 px down goes to meadow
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
  { // and what is left of each plot must still be a whole field: 56 x 40 px or near it, half its full size
    const box = new Map();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (fieldId[i] < 0) continue;
      const e = box.get(cellOf[i]) || { n: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1 }; e.n++;
      e.x0 = Math.min(e.x0, x); e.x1 = Math.max(e.x1, x); e.y0 = Math.min(e.y0, y); e.y1 = Math.max(e.y1, y); box.set(cellOf[i], e);
    }
    for (let i = 0; i < N; i++) {
      if (fieldId[i] < 0) continue; const e = box.get(cellOf[i]), w = e.x1 - e.x0 + 1, h = e.y1 - e.y0 + 1;
      if (Math.max(w, h) < 52 || Math.min(w, h) < 38 || e.n < 0.45 * cellA.get(cellOf[i]).nom) { fieldId[i] = -1; hedge[i] = 0; }
    }
  }
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { // the farm's outer edge is a hedge too
    const i = y * W + x; if (fieldId[i] < 0) continue;
    if (fieldId[i - 2] < 0 || fieldId[i + 2] < 0 || fieldId[i - 2 * W] < 0 || fieldId[i + 2 * W] < 0) hedge[i] = 1;
  }

  const wi = Math.round(55.4 * U) + Math.round(8.9 * U) * W; let wS = rS[wi];
  for (let d = 1; d < 9 && rId[wi] !== 0; d++) wS = rS[wi + d * W];
  GEO = { isles, isleNear, isleHead, silt, weirS: wS, laneD, reed, kind, bar, rD, rS, rLat, rId, rLen, roadD, wet, dW, dL, dS, H: Hs, woodK, fieldId, hedge, crops, objs: null };
  GEO.objs = placeObjects(GEO);
  // lists the living loop walks
  const sea = [], flow = [], still = [];
  for (let i = 0; i < N; i++) {
    const k = kind[i];
    if ((k === 1 || k === 2) && dW[i] < 18) sea.push(i);
    if (k === 3 || (k === 5 && rD[i] < 20)) flow.push(i);
    if (k === 4 || (k === 1 && dW[i] >= 18) || (k === 2 && dW[i] >= 4)) if (h2(i, 0, 91) > (k === 1 ? 0.9985 : 0.992)) still.push(i);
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
  // rule: no building, yard or fence stands on a road or lane (or in water); a spot that does is moved to the
  // nearest clear one beside it, never onto another building
  const LN = SUNS.noon.L, spr = (t, o, n) => t === "garden" ? gardenSprite(n, LN) : t === "well" ? wellSprite(LN) : t === "cross" ? crossSprite(LN) : houseSprite({ ...o, t: t === "mill" ? "house" : t }, LN, false).s;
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
  const B = (t, xu, yu, o) => {
    const w = o.w || 8, [x, y] = clearSpot(t, o, 0, Math.round(xu * U), Math.round(yu * U), [w / 2, -3, w * 0.8]);
    objs.push({ t, x, y, by: y, o }); occupied.push([x + w / 2, y - 3, w * 0.8]);
    if (t === "house" && !o.nog) { const n = x + y, [gx, gy] = clearSpot("garden", null, n, x + (o.w > 12 ? -10 : o.w + 2), y + 3, [4, -2, 6]); objs.push({ t: "garden", x: gx, y: gy, by: gy - 4, n }); occupied.push([gx + 4, gy - 2, 6]); }
  };
  B("mill", 59.8, 10.5, { w: 30, roof: TILE, wheel: true, nog: 1, big: 1 });
  B("house", 71, 4, { w: 14, roof: THATCH });
  B("house", 78, 11, { w: 15, roof: TILE });
  B("house", 70, 16.5, { w: 12, roof: THATCH });
  B("barn", 85, 4, { w: 17, roof: THATCH });
  B("house", 81, 20, { w: 14, roof: TILE });
  B("chapel", 90, 16.5, { w: 26, big: 1 });
  B("house", 126, 70, { w: 12, roof: THATCH, fish: true });
  B("house", 134, 75, { w: 13, roof: TILE, fish: true });
  B("house", 140, 67.5, { w: 12, roof: THATCH, fish: true });
  B("house", 127, 81, { w: 11, roof: THATCH, fish: true });
  B("house", 30, 66, { w: 13, roof: TILE });   // the reeve's house above the mere
  B("barn", 39, 68.5, { w: 13, roof: THATCH });
  B("barn", 156, 7, { w: 15, roof: THATCH });  // a farm up the Thornbrook road
  // Thornford: a market town round its green and cross, its church, the inn at the road to the ferry
  const T = (xu, yu, w, roof, o = {}) => B(o.t || "house", xu, yu, { w, roof, nog: 1, ...o });
  T(80.4, 37.6, 13, THATCH); T(84.3, 36.8, 12, TILE); T(88.5, 39.4, 26, null, { t: "chapel", big: 1 }); T(95.6, 38.6, 13, THATCH); T(99.4, 39.8, 12, TILE);
  T(101.3, 44.6, 12, THATCH); T(102.2, 49.2, 13, TILE); T(99.6, 53.6, 12, THATCH);
  T(82.8, 47.4, 13, TILE); T(86.6, 51.2, 12, THATCH); T(83.0, 54.2, 12, THATCH); T(88.4, 57.8, 12, TILE);
  T(91.6, 55.0, 13, THATCH); T(92.4, 59.6, 19, TILE, { inn: 1, big: 0 });
  for (const [gu, gv] of [[79.4, 33.4], [96, 34.2], [80.6, 51.6], [104.6, 40.2]]) { const n = gu * 7, [gx, gy] = clearSpot("garden", null, n, Math.round(gu * U), Math.round(gv * U), [4, -2, 6]); objs.push({ t: "garden", x: gx, y: gy, by: gy - 4, n }); occupied.push([gx + 4, gy - 2, 6]); }
  { const [cx, cy] = clearSpot("cross", null, 0, Math.round(95.5 * U), Math.round(46 * U), [0, -3, 3]); objs.push({ t: "cross", x: cx, y: cy, by: cy }); occupied.push([cx, cy - 3, 3]); }
  for (const [xu, yu] of [[92.6, 47.6], [63.8, 23.6], [136.6, 62.2]]) { const [wx, wy] = clearSpot("well", null, 0, Math.round(xu * U), Math.round(yu * U), [0, -2, 3]); objs.push({ t: "well", x: wx, y: wy, by: wy }); occupied.push([wx, wy - 2, 3]); }
  for (const [xu, yu, f] of [[97.2, 58.4, 0], [57.6, 15.6, 1], [146.2, 12.2, 0]]) objs.push({ t: "cart", x: xu * U, y: yu * U, f, by: yu * U });
  objs.push({ t: "stockade", x: STOCK[0] * U, y: STOCK[1] * U + 14, by: STOCK[1] * U + 14 }); occupied.push([STOCK[0] * U, STOCK[1] * U, 26]);
  objs.push({ t: "ruin", x: 13 * U, y: 35 * U, by: 35 * U + 6 }); occupied.push([65, 124, 46], [44, 134, 22]);
  objs.push({ t: "bridge", by: 41 * U + 8 });
  objs.push({ t: "jetty", x: 101 * U - 2, y: 60 * U + 2, dir: 1, by: 60 * U + 3 });
  objs.push({ t: "jetty", x: 120 * U + 2, y: 61 * U + 2, dir: -1, by: 61 * U + 3 });
  objs.push({ t: "jetty", x: 117 * U, y: 73 * U, dir: -1, by: 73 * U + 1, long: 1 });
  for (const [xu, yu, f] of [[121, 86, 0], [124, 90, 1], [119.5, 92, 0]]) objs.push({ t: "boat", x: xu * U, y: yu * U, f, by: yu * U });
  objs.push({ t: "rack", x: 142 * U, y: 80 * U, by: 80 * U });

  addTree(STOCK[0] * U - 11, STOCK[1] * U - 3, 7, OAK, { lone: 1 }); // a young oak grown up inside the stockade
  // crags on the knoll's south and east faces, rocks on the headland and isle
  const crag = (xu, yu, s) => { objs.push({ t: "crag", x: xu * U, y: yu * U, s, by: yu * U + s * 2 }); occupied.push([xu * U, yu * U, s * 4]); };
  crag(5, 49.5, 1.0); crag(21, 45.5, 0.9); crag(28.5, 41, 0.8); crag(3, 36, 1.7); crag(23, 31, 1.5); crag(19, 26, 1.0);
  crag(6, 130, 1.6); crag(13, 132.5, 1.2); crag(26, 128.5, 1.1); crag(20.5, 149.5, 1.4); crag(25, 151.5, 0.9);
  crag(39.5, 3.4, 0.9); crag(28.6, 14.6, 1.0); crag(10, 6, 1.2);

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
  const lone = (x, y, r, sp) => { if (at(x, y) < 0 || !free(x, y, r * 0.85)) return false; addTree(x, y, r, sp, { lone: 1 }); return true; };
  // hedgerow trees and lone trees in the meadow
  for (let n = 0; n < 4000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 9 || inStop(x / U, y / U, 8) || G.dS[i] < 20) continue;
    if (G.hedge[i] && R3() < 0.16) { // twos and threes along a hedge
      const sp = R3() < 0.6 ? OAK : BEECH, m = 2 + (R3() < 0.4 ? 1 : 0);
      for (let q = 0, got = 0; q < 14 && got < m; q++) { const tx = x + (R3() - 0.5) * 26, ty = y + (R3() - 0.5) * 12, j = at(tx, ty); if (j >= 0 && G.hedge[j] && G.roadD[j] >= 9 && lone(tx, ty, 5.5 + R3() * 1.5, sp)) got++; }
      continue;
    }
    if (G.fieldId[i] >= 0 || G.woodK[i]) continue;
    const w = G.wet[i];
    if (w > 0.45) { if (R3() < (w > 0.7 ? 0.015 : 0.05)) tryTree(x, y, 3.6 + R3() * 1.8, R3() < 0.5 ? WILLOW : ALDER, 2.2); continue; }
    if (R3() < 0.011) {
      const m = 2 + (R3() < 0.4 ? 1 : 0), sp = R3() < 0.55 ? OAK : BEECH;
      for (let q = 0; q < m; q++) { const a = R3() * TAU, d = q ? 9 + R3() * 4 : 0, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.6, j = at(tx, ty);
        if (j < 0 || G.kind[j] || G.roadD[j] < 9 || G.fieldId[j] >= 0 || inStop(tx / U, ty / U, 8) || G.dS[j] < 20) continue;
        lone(tx, ty, 5.5 + R3() * 1.5, sp); }
    }
  }
  // willows and alders along the mill river, the mere and the Thorn Water
  for (let n = 0; n < 3000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.roadD[i] < 9 || inStop(x / U, y / U, 8) || G.dS[i] < 16) continue;
    if (G.dL[i] > 5 && G.dL[i] < 11 && R3() < 0.06) lone(x, y, 5 + R3() * 1.5, R3() < 0.55 ? WILLOW : ALDER);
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
    else if (o.t === "chapel") { disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, 12); disc(o.x + (L[0] < 0 ? 4 : o.o.w - 4), o.y - 1, 3.5, 2.5, 30); }
    else if (o.t === "crag") disc(o.x, o.y - 4 * o.s, 7 * o.s, 4 * o.s, 12 * o.s);
    else if (o.t === "ruin") { disc(o.x - 12, o.y - 6, 9, 3, 24); disc(o.x + 17, o.y - 12, 21, 2, 10); disc(o.x - 7, o.y + 1, 3, 2, 3); }
    else if (o.t === "hay") disc(o.x, o.y, 1.6, 1.2, 3);
    else if (o.t === "stockade") { disc(o.x, o.y - 27, 26, 2, 7); disc(o.x - 26, o.y - 15, 2, 12, 7); disc(o.x + 26, o.y - 15, 2, 12, 6); disc(o.x + 9, o.y - 16, 8, 3, 10); disc(o.x, o.y - 2, 20, 2, 7); }
    else if (o.t === "cross") disc(o.x, o.y, 1.5, 1.2, 9);
    else if (o.t === "well") disc(o.x, o.y - 1, 2.5, 1.5, 5);
    else if (o.t === "cart") disc(o.x, o.y - 1, 4, 1.5, 4);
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
      const mott = (fbm(x * 0.018, y * 0.018, 71, 3) - 0.5) * 0.5, tex = 0;
      const w = G.wet[i], wd = G.woodK[i];
      const kd = Math.hypot(xu - 13, (yu - 31) * 1.2) + (fbm(xu * 0.12, yu * 0.12, 321, 2) - 0.5) * 7, kn = kd < 15 && yu < scarpY(xu); // the knoll
      const bv = 0.52 + rel + mott + tex + (kn ? (xu > 20 + (vn(yu / 5, 0, 322) - 0.5) * 4 ? -0.26 : xu < 10 ? 0.16 : 0.04) : 0);
      const sw = (xu < 37 ? 0 : xu < 46 ? (xu - 37) * 1.4 : xu > 150 ? Math.max(0, -9 + fbm(xu * 0.06, yu * 0.06, 77, 3) * 26) : 9 + fbm(xu * 0.1, 1, 78, 2) * 10)
        + (yu > 84 && Math.abs(xu - creekC(yu)) < creekHW(yu) + 16 ? 16 : 0);
      const up = yu < coastY(xu) - 26 && Math.abs(xu - creekC(yu)) < creekHW(yu) + 12; // the creek's upper banks
      if (G.bar[i] === 3) c = isleLand(G, x, y, xu, yu, L); // a fork point: shingle (the big one an eyot of reeds)
      else if (G.bar[i] && yu < 80 + vn(x / 6, y / 6, 410) * 6) c = G.dL[i] < 1.5 ? SAND[2] : SAND[4]; // a pale point bar
      else if (false) c = G.dL[i] < 2 && G.dW[i] < 1 ? pick(MUD, 0.55, x, y) : mix(pick(MUD, 0.7 + (fbm(x * 0.06, y * 0.06, 403, 2) - 0.5) * 0.5 + tex, x, y), SEA[1], 0.25 + (Math.sin(x * 0.5 + y * 1.1) > 0.7 ? 0.15 : 0));
      else if (G.bar[i] && (yu >= 80 || (!up && yu >= 70))) { const dc = coastY(xu) - yu, rip = dc > 2 && dc < 22 && Math.abs(frac((dc + (vn(x / 14, y / 9, 408) - 0.5) * 1.6) / 5.5) - 0.5) < 0.06;
        c = rip ? SAND[4] : G.dL[i] < 2 ? hx("#9c8158") : vn(x / 10, y / 8, 409) > 0.55 ? hx("#a88c60") : SAND[1]; }
      else if (G.bar[i]) c = up || yu < 70 ? pick(MUD, 0.62 + (fbm(x * 0.05, y * 0.05, 79, 2) - 0.5) * 0.5 + tex, x, y) : pick(WSAND, 0.55 + (fbm(x * 0.05, y * 0.05, 79, 2) - 0.5) * 0.5 + tex + (Math.sin(x * 0.55 + y * 0.9 + vn(x / 9, y / 9, 407) * 6) > 0.6 ? 0.18 : 0) - (G.dL[i] < 2 ? 0.25 : 0), x, y);
      else if (up && G.dS[i] < 2.5 && xu > creekC(yu)) c = MUD[0]; // a dark wet edge on the shaded east bank only
      else if (G.dS[i] < sw && xu + (bay(x, y) - 0.5) * 0.5 + (vn(x / 6, y / 6, 407) - 0.5) * 10 <= 150) c = G.dS[i] < 3 ? pick(WSAND, 0.6 + tex, x, y) : pick(SAND, 0.55 + rel * 0.6 + mott * 0.6 + tex, x, y);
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
        const t = w + (vn(x / 7, y / 7, 73) - 0.5) * 0.2;
        if (G.silt[i] === 2) c = WETM[1];
        else if (G.reed[i]) {
          const dn = y < H - 1 && !G.reed[i + W], upE = y > 0 && !G.reed[i - W];
          // reed: short vertical strokes with pale heads
          const yo = y + ((h2(x >> 1, 1, 74) * 4) | 0), stroke = h2(x >> 1, yo >> 2, 75), head = (yo & 3) === 0 && h2(x >> 1, yo >> 2, 76) > 0.7;
          const bed = fbm(x * 0.03, y * 0.03, 92, 3);
          c = head ? pick(REEDH, 0.3 + bed + rel, x, y) : pick(REED, 0.42 + rel * 0.6 + (stroke - 0.5) * 0.3 + (bed - 0.5) * 0.6, x, y);
          if (dn) c = mix(c, INK, 0.45); else if (upE) c = pick(REED, 0.95, x, y);
        } else if (t > 0.42) c = pick(WETM, bv - 0.04 - (vn(x / 5, y / 3, 94) > 0.7 ? 0.25 : 0), x, y);
        else {
          const lush = G.dL[i] < 10 && G.dS[i] >= 20 ? 1 : 0;
          c = lush ? pick(LUSH, bv + 0.05, x, y) : pick(MEAD3, 0.44 + (bv - 0.52) * 1.25 + (vn(x / 30, y / 22, 79) - 0.5) * 0.35, x, y);
        }
      }
      // the scarp: a south face of rock under the knoll, lit lip, strata, scree at its foot
      const sY = scarpY(xu) * U, sH = scarpH(xu);
      if (sH > 0 && y >= sY && y < sY + sH) {
        const t = (y - sY) / sH, seg = (xx) => Math.floor((xx + 9 * vn(xx / 26, 0, 311)) / 13);
        const joint = seg(x) !== seg(x + 1) && t > 0.15;
        c = t < 0.15 ? ROCK[5] : joint ? ROCK[1] : t > 0.7 ? ROCK[2] : ROCK[3];
        if (t >= 0.15 && t < 0.25) c = ROCK[4];
        lk = t < 0.12 ? 0.9 : 0.35;
      } else if (sH > 0 && y >= sY + sH && y < sY + sH + 3 && h2(x >> 1, y >> 1, 305) > 0.7) c = ROCK[3];
      for (const [sx, sy] of SPRINGS) { // wet green ground round a spring, a seep's rushes
        const dd = Math.hypot(xu - sx, (yu - sy) * 1.3) + (vn(x / 4, y / 4, 330) - 0.5) * 2.2;
        if (dd < 4.2 && G.kind[i] === 0) c = dd < 2.4 ? LUSH[4] : LUSH[3];
      }
      { const dt = Math.hypot((xu - 95.5) / 5.6, (yu - 45.8) / 3.4) + (vn(x / 5, y / 5, 331) - 0.5) * 0.18; // the green, a market place of trodden earth round it
        if (G.kind[i] === 0 && dt < 1) c = dt < 0.82 ? MEADOW[5] : MEADOW[3];
        else if (G.kind[i] === 0 && dt < 1.45 && G.roadD[i] > 3) c = vn(x / 4, y / 4, 332) > 0.6 ? DIRT[3] : DIRT[4];
      }
      for (const [sx, sy] of Object.values(STOPS)) {
        const a = Math.atan2(yu - sy, xu - sx), rr = 5.6 + 1.4 * Math.sin(a * 3 + sx) + 1.1 * vn(Math.cos(a) * 2 + sx, Math.sin(a) * 2, 317);
        const dd = Math.hypot(xu - sx, (yu - sy) * 1.15);
        if (dd < rr && G.kind[i] === 0) c = dd < rr - 1.6 || vn(x / 3, y / 3, 318) > 0.45 ? (vn(x / 6, y / 5, 319) > 0.62 ? MEADOW[3] : hx("#93905a")) : mix(c, hx("#93905a"), 0.5);
      }
      // the road (3 units = 12 px): dirt, a lit 1-px line on its north-west edge, a shaded one on its south-east
      const rd = G.roadD[i];
      if (rd < 6) {
        const gr = (G.roadD[Math.min(N - 1, i + 1)] - G.roadD[Math.max(0, i - 1)]) + (G.roadD[Math.min(N - 1, i + W)] - G.roadD[Math.max(0, i - W)]);
        c = rd >= 5 ? (gr < -0.25 ? DIRT[5] : gr > 0.25 ? mix(DIRT[0], INK, 0.25) : DIRT[2]) : pick(DIRT, 0.58 + rel * 0.5 + (vn(x / 9, y / 9, 82) > 0.8 ? -0.12 : 0), x, y);
      } else if (G.laneD[i] < 1.6) c = pick(DIRT, 0.62 + rel * 0.5, x, y);
    } else {
      const d = G.dW[i], wob = (vn(x / 16, y / 11, 85) - 0.5) * 7;
      if (k === 1 || k === 2) c = SEA5[Math.min(k === 2 ? 3 : 4, band(d, x, y, [1.5, 7 + wob * 0.4, 20 + wob, 46 + wob * 1.5]))];
      else if (k === 3) c = RIV3[band(d, x, y, [1.5, 4.5])];
      else if (k === 4) c = LAKE3[band(d, x, y, [2.5, 9 + wob * 0.5])];
      else c = FEN3[band(d, x, y, [1.5, 4.5])];
      // short pixel flow dashes on the stream and the channels
      if ((k === 3 || k === 5) && d >= 2 && G.rD[i] < 1e8) {
        const lane = Math.floor((G.rLat[i] + 40) / 3), id = G.rId[i];
        if ((G.rLat[i] + 40) % 3 < 1 && h2(lane, id, 9) > 0.55 && frac(G.rS[i] / 17 + h2(lane, id, 10)) < 0.2) c = k === 3 ? RIV3[0] : FEN3[0];
      }
      if (k === 3 && G.rId[i] === 0 && G.rD[i] < 1e8) { // the mill weir: a stone sill across the race, white water under it
        const ds = G.rS[i] - G.weirS;
        if (ds > -1 && ds <= 1) c = STONE[5]; else if (ds > 1 && ds < 2.6 && d >= 0) c = STONE[2];
        else if (ds >= 2.6 && ds < 7 && h2(x, y, 333) > (ds - 2.6) / 5) c = hx("#eef8f4");
      }
      if ((k === 3 || k === 5) && G.laneD[i] < 2.4) c = h2(x >> 1, y >> 1, 334) > 0.45 ? STONE[(x + y) & 1 ? 4 : 3] : c; // the ford's stepping stones
      if (G.isleNear[i]) c = isleWater(G, c, k, x, y, xu, yu, L);
      if (k === 4 && ((y > 0 && G.kind[i - W] === 0) || (x > 0 && G.kind[i - 1] === 0))) c = hx("#1e3a44"); // the mere's dark bank line, north and west
      lk = 0.55;
      // the bank face: the north bank's earth seen across the water; the cliff on the headland
      const above = (n) => y - n >= 0 && G.kind[i - n * W] === 0 && !G.bar[i - n * W];
      const cliff = xu < 40 && k === 1 ? Math.round(5 + fbm(xu * 0.2, 7, 86, 2) * 6) : (k === 1 && Math.hypot(xu - ISLE[0], yu - ISLE[1]) < 14 ? 3 : 0);
      if (cliff && [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some((n) => n <= cliff && above(n))) {
        let n = 1; while (n <= cliff && !above(n)) n++;
        c = n <= 2 ? ROCK[5] : n / cliff > 0.7 ? ROCK[2] : ROCK[3]; lk = 0.6 - n * 0.04;
      } else if (k !== 1 && k !== 2 && k !== 4 && above(1) && G.dS[i - W] > 6) c = k === 5 ? mix(c, MUD[3], 0.6) : pick(FACE, above(2) ? 0.7 : 0.25, x, y);
      else if (k === 3 && above(2) && G.dS[i - 2 * W] > 6) c = pick(FACE, 0.15, x, y);
      // glitter toward a low sun
      if (golden && d > 2) {
        const toSun = SUN.L[0] < 0 ? 1 - x / W : x / W;
        if (h2(x >> 1, y, 88) > 0.994 - toSun * 0.02 && (k === 1 || k === 4)) c = hx("#f6dc9c"); // 2-px glints, no speckle
      }
    }
    F.rgb[i * 3] = c[0]; F.rgb[i * 3 + 1] = c[1]; F.rgb[i * 3 + 2] = c[2]; F.lk[i] = lk; F.sh[i] = k && SH[i] ? 2 : SH[i]; // shade on water: one soft step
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
      if (ho.chimney && !(o.o.nog && o.x > 300 && ((o.x + o.y) >> 2) % 2)) CH.push([o.x + ho.chimney[0], o.y + ho.chimney[1] - 1]);
      if (golden) for (let j = 0; j < ho.s.h; j++) for (let i = 0; i < ho.s.w; i++) { const c = ho.s.c[j * ho.s.w + i]; if (c && c[0] === 255 && c[1] === 216) WINS.push([o.x - ho.s.ox + i, o.y - ho.s.oy + j]); }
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
    else if (o.t === "stockade") stamp(F, stockadeSprite(L), o.x, o.y, 0, side, 0.3);
    else if (o.t === "cross") stamp(F, crossSprite(L), o.x, o.y, sh, side);
    else if (o.t === "well") stamp(F, wellSprite(L), o.x, o.y, sh, side);
    else if (o.t === "cart") stamp(F, cartSprite(o.f, L), o.x, o.y, sh, side);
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
function ruinSprite(L) { // the king's outwork: a broken round tower stump and an L of curtain wall, seen from the south
  const s = sprite(70, 48, 22, 40), lt = L[0] < 0;
  const T = (i, j, c, lk = 0.5) => sset(s, i, j, c, lk);
  const LIT = STONE[5], MID = STONE[3], SHD = STONE[1], DARK = hx("#1c1820");
  // the back wall, east from the tower: 2-px lit top, mid south face, a stepped break at its east end
  const hAt = (i) => i > 59 ? 0 : i > 56 ? 3 : i > 52 ? 5 : i > 48 ? 8 : 10;
  for (let i = 16; i <= 59; i++) {
    const h = hAt(i), base = 28; if (!h) continue;
    const ret = hAt(i + 1) < h; // the step's east return, in shade (or lit under a rising sun)
    for (let k = 0; k < h; k++) T(i, base - k, ret ? (lt ? SHD : LIT) : k === 0 ? STONE[2] : MID, 0.45);
    T(i, base - h, LIT, 0.95); T(i, base - h - 1, LIT, 0.95);
  }
  for (let j = 23; j <= 27; j++) for (let i = 31; i <= 33; i++) if (!(j === 23 && i !== 32)) T(i, j, DARK, 0.2); // the gate
  T(42, 22, DARK); T(42, 23, DARK); T(42, 24, DARK); // a slit
  // the tower stump: a ROUND drum 20 wide x 26 tall, its top an elliptic rim 20 x 8 broken diagonally (east 8 px lower)
  const RXt = 10, ERY = 4, FOOT = 34;
  const brk = (i) => i < 8 ? 0 : 2 * Math.min(4, Math.floor((i - 8) / 3) + 1); // a stepped 2-px stair down to the east
  for (let i = 0; i < 20; i++) {
    const dx = (i - 9.5) / RXt, ey = ERY * Math.sqrt(Math.max(0, 1 - dx * dx)), top = 8 + brk(i);
    const sd = lt ? dx : -dx; // + = away from the sun
    const face = sd > 0.33 ? SHD : MID, dim = sd > 0.33 ? STONE[0] : STONE[2];
    const fTop = Math.round(top + ey), fBot = Math.round(FOOT + ey);
    for (let j = fTop; j <= fBot; j++) T(i, j, j === fTop ? (sd < 0 ? LIT : STONE[4]) : j > fBot - 2 || (j - fTop) % 5 === 4 ? dim : face, j === fTop ? 0.95 : 0.45);
    if (brk(i) !== brk(i - 1) && i > 0) for (let j = fTop - 1; j <= fTop + 1; j++) T(i, j, STONE[4], 0.9); // the stair's riser edge
    for (let j = Math.round(top - ey); j < fTop; j++) { // the top: a 2-px rim, lit on the sun's half; inside, a dark crescent and the floor
      const inner = Math.hypot(dx / 0.8, (j - top) / (ERY * 0.55)) < 1;
      if (!inner) { T(i, j, sd < 0 ? LIT : STONE[3], 0.95); continue; }
      const cres = Math.hypot(dx / 0.8, (j - top - 1.6) / (ERY * 0.55)) >= 1; // the far wall's shadow: a crescent
      T(i, j, cres ? DARK : h2(i, j, 350) > 0.5 ? OAK.p[1] : hx("#2c2a26"), 0.2);
    }
  }
  for (let j = 0; j < 5; j++) for (let i = 7; i <= 9; i++) T(i, Math.round(FOOT + ERY * 0.95) - j, j === 4 && i !== 8 ? MID : DARK, 0.2); // the doorway
  for (const [i, j] of [[4, 19], [13, 25]]) { T(i, j, DARK); T(i, j + 1, DARK); T(i, j + 2, DARK); } // two slits
  for (const [i, j] of [[1, 12], [2, 11], [18, 30], [17, 31], [3, 36], [4, 37]]) T(i, j, OAK.p[(i + j) % 2 ? 2 : 3], 0.5); // grass and ivy
  for (const [x, y, w, h] of [[12, 39, 3, 2], [15, 40, 3, 2], [13, 41, 4, 1], [16, 38, 2, 2]]) // a pile of fallen blocks where the arm stood
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) T(x + i, y + j, j === 0 ? LIT : (lt ? i === w - 1 : i === 0) ? SHD : MID, j ? 0.4 : 0.9);
  // fallen blocks at the foot of the break
  for (const [x, y, w, h] of [[58, 30, 3, 2], [61, 28, 3, 2], [64, 31, 2, 2], [60, 32, 4, 2], [55, 32, 2, 1]])
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) T(x + i, y + j, j === 0 ? LIT : (lt ? i === w - 1 : i === 0) ? SHD : MID, j ? 0.4 : 0.9);
  // ivy on the wall and the stump
  for (const [i, j] of [[22, 22], [23, 21], [23, 23], [24, 22], [2, 26], [3, 27], [2, 28], [47, 24], [48, 25]]) T(i, j, OAK.p[(i + j) % 2 ? 2 : 3], 0.5);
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
function stockadeSprite(L) { // the abandoned outpost: a broken palisade ring, its gate fallen out, a burnt blockhouse
  const s = sprite(66, 46, 33, 38), lt = L[0] < 0, cx = 33, cy = 23, RX = 27, RY = 13;
  const T = (i, j, c, lk = 0.5) => sset(s, i, j, c, lk);
  const CH = R("#2a2422", "#4a3e38", "#6e6058"), ASH = R("#6a665c", "#827c70");
  const broken = (a) => vn(a * 2.4, 0, 340) < 0.3, gate = (a) => Math.abs(a - (-2.45)) < 0.32; // the gate stands to the road (north-west)
  const ring = (back) => {
    for (let k = 0; k < 220; k++) {
      const a = -Math.PI + (k / 220) * TAU, X = Math.round(cx + Math.cos(a) * RX), Y = Math.round(cy + Math.sin(a) * RY);
      if ((Y < cy) !== back || gate(a)) continue;
      if (broken(a)) { if (k % 9 === 0) for (let q = 0; q < 4; q++) T(X + q - 1, Y + 1 + (q >> 1), TIMBER[q & 1 ? 1 : 2], 0.5); continue; } // stakes fallen flat
      if (back) { for (let j = 0; j < 3; j++) T(X, Y - 3 - j, j === 2 ? WALL[1] : TIMBER[j ? 2 : 1], j === 2 ? 0.9 : 0.45); continue; } // the far stakes: one continuous strip, lit along its top
      const hgt = 7 + (h2(X, 0, 341) > 0.75 ? -3 : 0) + (h2(X, 1, 342) > 0.85 ? 1 : 0), litS = lt ? Math.cos(a) < -0.3 : Math.cos(a) > 0.3;
      for (let j = 0; j < hgt; j++) T(X, Y - j, j === hgt - 1 ? WALL[1] : X % 2 ? TIMBER[back ? 2 : litS ? 3 : 2] : TIMBER[back ? 1 : litS ? 3 : 1], j === hgt - 1 ? 0.9 : 0.45);
    }
  };
  ring(true);
  // inside: a char-black patch where the blockhouse burnt, two burnt posts still standing
  for (let j = 0; j < 6; j++) for (let i = 0; i < 10; i++) if (!((i === 0 || i === 9) && (j === 0 || j === 5))) T(cx + 6 + i, cy - 1 + j, (i + j * 3) % 7 === 0 ? CH[1] : CH[0], 0.2);
  for (const [i, h] of [[cx + 7, 8], [cx + 14, 6]]) for (let j = 0; j < h; j++) T(i, cy + 3 - j, j === h - 1 ? CH[2] : CH[1], 0.4);
  ring(false);
  // the gate leaf, lying flat in the gap (8 x 5 planks)
  { const gx = Math.round(cx + Math.cos(-2.45) * RX) - 3, gy = Math.round(cy + Math.sin(-2.45) * RY) - 1;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) T(gx + i, gy + j, j === 2 ? TIMBER[1] : i % 2 ? TIMBER[3] : TIMBER[2], 0.85); }
  for (const a of [0.55, 1.6, 2.6]) { const X = Math.round(cx + Math.cos(a) * RX), Y = Math.round(cy + Math.sin(a) * RY); for (let j = 0; j < 6; j++) T(X + Math.round(j * (a > 1.5 ? -0.6 : 0.6)), Y + 1 - j, j === 5 ? WALL[1] : TIMBER[2], 0.6); } // three stakes leaning
  for (const [i, j] of [[cx + 23, cy + 8], [cx + 24, cy + 7], [cx - 20, cy + 9], [cx + 12, cy + 12], [cx - 6, cy + 13]]) T(i, j, OAK.p[(i + j) % 2 ? 3 : 2], 0.5); // weeds over the stakes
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
    if (w < (id === 0 ? 0.05 : 0.035) && h2(lane, id, 4) > (id === 0 ? 0.5 : 0.65) && G.dW[i] > 1.2 && G.isleNear[i] !== 1) set(i % W, (i / W) | 0, GL, 0.85); // the marks part round a bar
  }
  for (const i of G.isleHead) if (((h2(i, 2, 454) * 16 + f) | 0) % 16 < 6) set(i % W, (i / W) | 0, FOAM, 0.7); // the collar at a bar's head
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
  for (let k = 0; k < 3; k++) { const a = -ph * TAU + k * 2.1; bird(62 + Math.cos(a) * 22, 96 + Math.sin(a) * 9, (f + k * 2) % 4 < 2, hx("#2a2228")); } // crows over the outwork
  for (let k = 0; k < 2; k++) { const a = ph * TAU + k * 3.1; bird(STOCK[0] * U + 4 + Math.cos(a) * 16, STOCK[1] * U - 26 + Math.sin(a) * 6, (f + k) % 4 < 2, hx("#2a2228")); } // and over the stockade
  // lit windows flicker a little at golden
  if (golden) for (let k = 0; k < B.wins.length; k++) if (((k * 5 + f) % 16) < 2) { const [x, y] = B.wins[k], j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 240; D[j + 2] = 176; }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  const B = BAKED[sun] || bake(sun);
  const img = new ImageData(new Uint8ClampedArray(B.img.data), W, H);
  live(img.data, ((frame % FRAMES) + FRAMES) % FRAMES, B);
  cv.getContext("2d").putImageData(img, 0, 0);
}

// a check for the lead (no drawing): every building, yard and fence against the roads and lanes
export function audit() {
  const G = GEO || buildGeo(), L = SUNS.noon.L, bad = [];
  for (const o of G.objs) {
    let s = null;
    if (o.t === "house" || o.t === "barn" || o.t === "chapel" || o.t === "mill") s = houseSprite({ ...o.o, t: o.t === "mill" ? "house" : o.t }, L, false).s;
    else if (o.t === "garden") s = gardenSprite(o.n, L);
    else if (o.t === "stockade") s = stockadeSprite(L);
    else if (o.t === "well") s = wellSprite(L);
    else if (o.t === "cross") s = crossSprite(L);
    else if (o.t === "cart") s = cartSprite(o.f, L);
    if (!s) continue;
    const x0 = Math.round(o.x) - s.ox, y0 = Math.round(o.y) - s.oy; let road = 0, lane = 0;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      if (!s.c[j * s.w + i]) continue; const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = Y * W + X; if (G.roadD[k] < 7) road++; if (G.laneD[k] < 2.5) lane++;
    }
    if (road || lane) bad.push([o.t, +(o.x / U).toFixed(1), +(o.y / U).toFixed(1), road, lane]);
  }
  return bad;
}
