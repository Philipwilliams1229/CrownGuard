// ============ World map rework, round 4, piece 7: THE ALD DELTA, where the Greenwood's meadow grades into fen ============
// Brief: art/briefs/worldmap-patches-r4.md (piece 7). Base: style-greenwood-r2.js (its engine, palette, water, houses,
// trees, light and sun handling, all kept), with style-hollow-r2.js's fen palette, black-green water, willows, dead
// trees and mist laid over the east half. A 240 x 160-unit piece of layout-final.js at 4 art px a unit (960 x 640):
// the window x 770..1010, y 1140..1300 (NUDGED 30 units west of the brief's 800..1040, so the Greenwood | Hollowfen
// border's fingers (layout SOFT, x 752..838) fall inside the patch instead of off its west edge).
//
// What follows layout-final: the Ald's mouth and its branches on the west (x ~785..805), the Brine Creek (the tidal
// creek of the Southern Sea, its banks 10-14 units apart, winding up the middle), the Wend and its branches on the
// east (x ~895..980), the creek-side cross channels, the reed pools (822,1210), (930,1205) and a fen pool by the
// Alder Carr on the east edge. No level stops and no road fall in this window.
// THE BORDER has no line: a fen value grades the ground, water, trees and mist from the Greenwood's summer meadow
// to the Hollowfen's early-autumn fen in four flat steps (ordered seams only), its middle wandering along layout's
// SOFT line in fingers that reach west along wet ground and east along the drier rises.
//
// How it is built (the base's way): every pixel painted from fields (height, water kind, distance to shore,
// wetness, fen), sprites sculpted in local grids with the tinted one-pixel line and stamped in y order; cast shadows a
// ray march over height + an occluder map; one grade pass sets the hour. Baked once per sun; a frame only stamps the
// living bits over a copy.

export const FRAMES = 48; // the mist and the clouds take the whole loop; flow, smoke and the rest repeat every BASE
const BASE = 16;
export const note =
  "The Ald Delta on the Greenwood | Hollowfen border (layout x 770..1010, y 1140..1300, nudged 30 west to hold the " +
  "border): the Ald's mouth and its branches on the west, the tidal Brine Creek winding up the middle with mud banks " +
  "in its bends, the Wend's channels on the east. Summer meadow and a reed-cutters' hamlet (Saltcote, along its lane " +
  "to a staithe on the creek) on the Greenwood side; reed and wet ground across the middle; the fen in the east, " +
  "black-green water, willow carr, dead trees, peat cuttings, two lone cottages on their holms with punts, the " +
  "broken sluice tower of the old king's dyke. The border is no line: meadow, water and trees turn to fen in fingers. " +
  "Living: flow on every channel, tide glints on the creek, mist drifting over the fen half, a punt on the Wend, " +
  "smoke, crows over the ruin, gulls over the mud, cloud shadows. Golden: warm rake from the west, long shadows, lit windows.";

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

// ---------- the Hollowfen's palette (style-hollow-r2.js, early autumn fen), for the east of the patch ----------
const HP = {
  fen: R("#273224", "#303d2a", "#3a4830", "#455436", "#52603c", "#606c44", "#70784c"),
  sedge: R("#283024", "#323c2a", "#3e4830", "#4a5436", "#58603e"),
  ochre: R("#383824", "#4c4a2a", "#625a30", "#786c38", "#8c7e42", "#a0904e"),
  rust: R("#3a2418", "#4e2e1c", "#643a22", "#7a4828", "#8e5832", "#a06a3e", "#b07c4a"),
  reed: R("#2e2a1e", "#433c26", "#58502e", "#6e6436", "#847840", "#9a8c4c", "#ae9e5c"),
  mud: R("#2a2420", "#3a3228", "#4a4032", "#5a503e", "#6c624c", "#80765c"),
  peat: R("#1e1814", "#2a2018", "#36291e", "#443426"),
  fenW: R("#0e1816", "#12201c", "#182822", "#1e3029", "#263a31", "#30443a", "#3e5246"),
  chan: R("#14201c", "#1a2a24", "#22342c", "#2a3e34", "#34483c", "#425444", "#56644c"),
  sea: R("#1a2e36", "#203842", "#28444c", "#305056", "#3a5c5e", "#486a66", "#5a7a70", "#6e8a7a"),
  stone: R("#3a3836", "#52504a", "#6a675e", "#827e72", "#9a9586", "#b0aa98"),
  bone: R("#36322e", "#4e4a44", "#6a655c", "#888276", "#a49e90", "#beb8a8"),
  willow: R("#1e281a", "#2a3620", "#384628", "#485630", "#5a6838", "#6e7a40", "#868c4a"),
  willowA: R("#2c2c1a", "#3e3c20", "#545028", "#6c6630", "#847a38", "#9a8e44", "#ae9e52"),
  alder: R("#1c2418", "#26301e", "#323e24", "#3e4a2a", "#4c5830", "#5a6636"),
  bark: R("#1e1a16", "#2e2820", "#3e362a", "#504634"),
  thatch: R("#3a2c1a", "#52401e", "#6a5426", "#806830", "#96803e", "#aa944c"),
  wall: R("#5a5446", "#726a58", "#8a826c", "#a29a82", "#b8b096"),
};
const HWIL = { p: HP.willow }, HWILA = { p: HP.willowA }, HALD = { p: HP.alder };
// the water's bands in the fen: the same band index as the Greenwood's, the Hollowfen's tone
const FENH = [hx("#7c8e7c"), HP.chan[4], HP.chan[2]];
const CREEKH = [hx("#b2bcb0"), HP.sea[6], HP.sea[4], HP.sea[3]];
const POOLH = [hx("#768a7a"), HP.fenW[5], HP.fenW[2]];
const MISTC = { noon: hx("#c2cac2"), golden: hx("#e6b68e"), sunrise: hx("#e2b6b4") };

// ---------- the country, in units (0..240 x 0..160 = layout x 770..1010, y 1140..1300) ----------
// the Brine Creek's centre line [v, u]: layout banks (853/863,1140) (836/848,1170) (860/872,1200) (843/857,1232)
// (871/885,1262) (850/866,1296): a tidal creek with a 60-unit meander, 11-14 units bank to bank
const CREEKP = [[-14, 94], [0, 88], [30, 72], [60, 96], [92, 80], [122, 108], [155, 88], [176, 96]];
const CMEAN = 88;
const RIVERS = [ // all delta channels (kind 5); w in units; layout points minus (770, 1140)
  { id: 0, w: 3.3, pts: [[19, -10], [18, 4], [16, 20], [11, 34], [17, 50], [12, 66], [20, 81], [27, 96], [30, 110], [37, 128], [29, 146], [29, 172]] },          // the Ald's mouth
  { id: 1, w: 1.9, pts: [[16, 20], [8, 30], [6, 42], [-1, 53], [5, 66], [2, 80], [-4, 92], [2, 106], [-3, 118], [-6, 128], [-12, 140]] }, // its branch south-west (layout-final, synced 2026-12-12)
  { id: 2, w: 1.9, pts: [[30, 110], [44, 122], [42, 136], [54, 150], [51, 162], [56, 172]] },                                               // its branch south
  { id: 3, w: 1.7, pts: [[54, -10], [62, 0], [72, 7], [84, 13]] },                                                    // an Ald branch into the creek
  { id: 4, w: 1.6, pts: [[80, 92], [68, 96], [56, 100], [44, 106], [31, 111]] },                                      // creek side, to the Ald
  { id: 5, w: 1.6, pts: [[90, 3], [102, 6], [114, 10], [126, 16], [135, 20]] },                                       // creek side, to the Wend
  { id: 6, w: 3.6, pts: [[150, -12], [146, -2], [138, 14], [135, 20], [128, 34], [138, 51], [131, 66], [122, 80], [128, 95], [121, 110], [133, 128], [131, 144], [120, 160], [124, 172]] }, // the Wend
  { id: 7, w: 1.9, pts: [[135, 20], [124, 42], [110, 65], [100, 86], [92, 100]] },                                    // Wend branch to the creek
  { id: 8, w: 1.8, pts: [[121, 110], [116, 128], [107, 146], [97, 158]] },                                            // Wend branch to the creek
  { id: 9, w: 1.8, pts: [[183, -12], [189, 8], [184, 26], [194, 40], [203, 55], [196, 70], [203, 86], [205, 100], [214, 117], [211, 133], [203, 150], [208, 172]] },          // Wend branch east
  { id: 10, w: 1.6, pts: [[205, 100], [198, 116], [193, 131], [180, 156], [174, 172]] },
  { id: 11, w: 1.5, pts: [[108, 121], [118, 124], [131, 126]] },                                                      // creek side, to the Wend
  { id: 12, w: 0.98, pts: [[133, 128], [138, 130], [146, 134], [152, 140], [156, 147]] },                             // a thread dying into reed
  { id: 13, w: 1.05, pts: [[47, 70], [40, 73], [32, 76], [22, 79]] },                                                 // the west reed pool's outflow
  { id: 14, w: 1.05, pts: [[153, 66], [145, 69], [136, 72], [127, 74]] },                                             // the east reed pool's outflow to the Wend
  { id: 15, w: 1.05, pts: [[196, 70], [186, 67], [176, 65], [167, 65]] },                                             // ... and its inflow off the east branch
  { id: 16, w: 1.05, pts: [[220, 47], [211, 48], [203, 47], [197, 46]] },                                             // the fen pool's outflow
  { id: 17, w: 1.05, pts: [[252, 38], [243, 42], [235, 45]] },                                                        // its inflow from the east
  { id: 18, w: 1.5, pts: [[184, 26], [177, 42], [183, 58], [196, 70]] },                                             // the east branch braids round a holm and rejoins
  { id: 19, w: 1.7, pts: [[122, 80], [114, 92], [117, 103], [121, 110]] },                                           // the Wend braids and rejoins
  { id: 20, w: 1.05, pts: [[209, 108], [198, 110], [187, 112], [175, 113]] },                                        // the small fen pool's inflow off the east branch
  { id: 21, w: 1.05, pts: [[165, 116], [154, 121], [143, 125], [133, 128]] },                                        // ... and its outflow to the Wend
];
const POOLS = [[52, 69, 5.6, 3.4, -3.5, 1.6, 3.6, 2.4], [160, 65, 7.2, 4.2, 4.6, -1.8, 4.2, 2.6], [227, 46, 7, 4.2, -4, 2, 3.8, 2.2], [170, 114, 4.6, 2.7, 2.6, 1.1, 2.9, 1.8]]; // main lobe + a second lobe [dx, dy, rx, ry] // layout's reed pools and fen pool
const SEDGEF = [[198, 84, 17, 6.5], [156, 150, 16, 6], [234, 63, 13, 5]]; // pale sedge flats breaking the fen's olive
const SEEPS = [[57, 63.5]];   // the west reed pool is spring-fed from the meadow: a wet green flush
const FORKS = [[15.2, 25.5, 1.1, 0.6], [33.4, 116.5, 1.2, 0.7], [132.4, 26.5, 1.2, 0.7], [121.4, 116.5, 1.2, 0.7], [205.2, 106.5, 1.0, 0.55]];
const EYOTS = [[131.2, 62, 1.6, 1.0]];   // a grassy eyot in the Wend
const THREAD_ENDS = [[156, 147]];
const LANES = [ // Saltcote's lane: from the north (to Brinewick) down to the staithe on the creek
  [[40, -8], [40, 6], [41, 18], [43, 30], [46, 42], [52, 51], [62, 56], [72, 58]],
];
const STAITHE = [72, 58];
const HAMLET = [45, 32, 20, 26];        // the hamlet's ground: no reed, no carr
const HOLMS = [[165, 98, 11, 8], [222, 148, 10, 7], [151, 40, 12, 8]];   // two lone cottages and the sluice tower, each on its holm
const PEAT = [[178, 96], [178, 103], [186, 99]];  // peat cuttings by the first cottage (units: top-left of a row)
const CARRS = [[254, 104, 38, 30, 1], [180, 127, 11, 4.5, 1], [60, 131, 12, 4.2, 0], [228, 14, 12, 5, 1]]; // [u, v, ru, rv, fen?]
const OXBOWS = [[[500, 380], [-1, 0], 18, 0.95, 0], [[132, 584], [1, 0], 16, 0.9, 0]];
// the border: layout's SOFT line [v, u]; the fen value grades across it in fingers
const SOFTV = [[-12, 12], [10, -2], [30, 22], [48, -18], [65, 48], [82, 68], [100, 2], [122, 30], [142, -10], [160, 56], [176, 40]];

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
}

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

// ---------- the creek and the border ----------
const creekC = (yu) => interp(CREEKP, yu) + (fbm(yu * 0.07, 2.2, 5, 2) - 0.5) * 3;
const creekHW = (yu) => 5.4 + 0.7 * Math.sin(yu * 0.13 + 1) + Math.max(0, yu) * 0.007;
const softU = (yu) => interp(SOFTV, yu);
// 0 = the Greenwood's meadow, 1 = the Hollowfen's fen; fingers run east-west (long along x, short along y)
// the blend's middle does NOT follow the creek: ~40 units east of it in the north, ~40 west in the south, so the
// creek crosses the border at an angle; tongues push meadow east over the creek and reed/sedge west toward Saltcote
const BORDER = (yu) => creekC(yu) + 48 - 100 * sstep(25, 135, yu) + (softU(yu) - 30) * 0.25;
const TONGUES = [ // [u0, v0, u1, v1, half-width, +1 fen / -1 meadow]
  [116, 24, 172, 16, 10, -1], [94, 128, 170, 134, 11, -1], [104, 104, 152, 110, 8, -1],
  [82, 70, 24, 64, 8, 1], [90, 98, 14, 96, 9, 1],
];
function tongue(xu, yu) {
  let t = 0;
  for (const [u0, v0, u1, v1, hw, sg] of TONGUES) {
    const dx = u1 - u0, dy = v1 - v0, L2 = dx * dx + dy * dy, q = clamp(((xu - u0) * dx + (yu - v0) * dy) / L2);
    const d = Math.hypot(xu - u0 - dx * q, yu - v0 - dy * q) + (vn(xu * 0.18, yu * 0.3, 520 + u0) - 0.5) * 5, w = hw * (1 - 0.75 * q * q);
    t += sg * 62 * (1 - sstep(w * 0.4, w * 1.1, d));
  }
  return t;
}
const fenAt = (xu, yu) => sstep(-62, 62, xu - BORDER(yu) + tongue(xu, yu) + (fbm(xu * 0.012, yu * 0.075, 501, 3) - 0.5) * 120 + (vn(xu * 0.06, yu * 0.26, 502) - 0.5) * 22);
// four flat steps across the border, an ordered 2-px seam between them (no gradient)
const fenStep = (f, x, y) => { const g = clamp(f) * 3, fl = Math.floor(g), r = g - fl; return Math.min(3, fl + (r > 0.6 ? 1 : r < 0.4 ? 0 : bay(x, y) < (r - 0.4) / 0.2 ? 1 : 0)) / 3; };
const inHolm = (xu, yu, pad = 0) => HOLMS.some(([hx0, hy0, rx, ry]) => Math.hypot((xu - hx0) / (rx + pad), (yu - hy0) / (ry + pad * 0.7)) < 1);
const inHamlet = (xu, yu, pad = 0) => Math.hypot((xu - HAMLET[0]) / (HAMLET[2] + pad), (yu - HAMLET[1]) / (HAMLET[3] + pad)) < 1;

// =============== the geography: built once ===============
let GEO = null;
function buildGeo() {
  const kind = new Uint8Array(N); // 0 land, 2 the creek (tidal), 4 a pool, 5 a delta channel
  const bar = new Uint8Array(N);  // 1 = a mud bank in the creek, 3 = a fork point or eyot
  const fen = new Float32Array(N);
  const rD = new Float32Array(N).fill(1e9), rS = new Float32Array(N), rLat = new Float32Array(N), rId = new Uint8Array(N);
  const rLen = RIVERS.map((r) => lineField(r.pts, r.w * U / 2 + 14, rD, rS, rLat, rId, r.id));
  const roadD = new Float32Array(N).fill(1e9); // no road crosses this piece of the delta
  const laneD = new Float32Array(N).fill(1e9);
  for (const l of LANES) lineField(l, 6, laneD);

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = (x + 0.5) / U, yu = (y + 0.5) / U;
    fen[i] = fenAt(xu, yu);
    let k = 0;
    const cc = creekC(yu), hw = creekHW(yu), lat = Math.abs(xu - cc) / hw;
    if (lat < 1 + (fbm(xu * 0.2, yu * 0.2, 8, 2) - 0.5) * 0.22) {
      k = 2;
      // the tide is half out: mud banks on the inside of each bend, ragged, fading out where the bend straightens
      const dev = cc - CMEAN;
      if (lat > 0.5 - Math.min(0.12, (Math.abs(dev) - 4) * 0.01) && Math.abs(dev) > 4 && Math.sign(xu - cc) === -Math.sign(dev) && fbm(xu * 0.3, yu * 0.3, 22, 2) + (Math.abs(dev) - 4) * 0.012 > 0.4) bar[i] = 1;
    } else {
      POOLS.forEach(([px, py, rx, ry, ox, oy, rx2, ry2], q) => { const e = Math.min(Math.hypot((xu - px) / rx, (yu - py) / ry), Math.hypot((xu - px - ox) / rx2, (yu - py - oy) / ry2)) + (fbm(xu * 0.3, yu * 0.3, 13 + q, 2) - 0.5) * 0.55 + (vn(xu * 0.9, yu * 0.9, 17 + q) - 0.5) * 0.12; if (e < 1) k = 4; });
    }
    if (k === 0 && rD[i] < 1e8) {
      const r = RIVERS[rId[i]], prog = clamp(rS[i] / rLen[rId[i]]), thread = r.w < 1;
      const hw2 = thread ? 1.6 - 1.15 * prog : r.w * U / 2 * (1 + 0.15 * prog) * (1 + 0.18 * Math.sin(rS[i] / (34 + r.id * 9) + r.id * 1.7));
      if (rD[i] < hw2 + (vn(rS[i] / 14, r.id, 31) - 0.5) * (thread ? 0.5 : 2.4)) k = 5;
    }
    kind[i] = k;
  }
  // the fork points and the eyot (note 9): flow-shaped, the flow read off the channel's own run
  const isles = [];
  [...FORKS, ...EYOTS].forEach(([fx, fy, rx, ry], q) => {
    const cx = Math.round(fx * U), cy = Math.round(fy * U), i0 = cy * W + cx, id = rId[i0];
    let dx = 0, dy = 1;
    const ok = (j) => rD[j] < 1e8 && rId[j] === id;
    if (ok(i0 + 4) && ok(i0 - 4) && ok(i0 + 4 * W) && ok(i0 - 4 * W)) { const gx = rS[i0 + 4] - rS[i0 - 4], gy = rS[i0 + 4 * W] - rS[i0 - 4 * W], l = Math.hypot(gx, gy); if (l > 0) { dx = gx / l; dy = gy / l; } }
    isles.push({ x: fx, y: fy, dx, dy, a: rx * 0.75, b: rx * 1.9, R: ry * 1.3, seed: 460 + q, grass: q >= FORKS.length || q === 2 });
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
  // oxbow crescents beside two bends
  const silt = new Uint8Array(N);
  OXBOWS.forEach(([[px, py], [nx, ny], Rc, span]) => {
    const r = Rc + 22, cx = px - nx * Rc, cy = py - ny * Rc, a0 = Math.atan2(ny, nx);
    for (let y = Math.floor(cy - r - 8); y <= cy + r + 8; y++) for (let x = Math.floor(cx - r - 8); x <= cx + r + 8; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = y * W + x, d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      let a = Math.atan2(y + 0.5 - cy, x + 0.5 - cx) - a0; a = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
      const t = a / span + 0.5; if (t <= 0 || t >= 1) continue;
      const th = 0.5 + 2.4 * Math.sin(Math.PI * t) ** 0.8;
      if (kind[i] || bar[i] || Math.abs(d - r) >= th) continue;
      if (t < 0.1 || t > 0.9) silt[i] = 1; else kind[i] = 5;
    }
    const ta = a0 - span / 2, tx = cx + Math.cos(ta) * r, ty = cy + Math.sin(ta) * r;
    for (let k = 0; k <= 7; k++) for (let w = -1; w <= 1; w++) { const x = Math.round(tx - nx * k + ny * w * 0.7), y = Math.round(ty - ny * k + nx * w * 0.7); if (x >= 0 && y >= 0 && x < W && y < H && !kind[y * W + x]) silt[y * W + x] = 2; }
  });
  const water = new Uint8Array(N), land = new Uint8Array(N), salt = new Uint8Array(N);
  for (let i = 0; i < N; i++) { water[i] = kind[i] ? 1 : 0; land[i] = kind[i] ? 0 : 1; salt[i] = kind[i] === 2 ? 1 : 0; }
  const dW = dist(land), dL = dist(water), dS = dist(salt);

  // wetness: the fen value, more by the channels, less on the hamlet's rise and the holms
  const wet = new Float32Array(N), reed = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    let w = fen[i] * 0.78 + 0.12 + (fbm(xu * 0.05, yu * 0.05, 3, 3) - 0.5) * 0.3;
    if (dL[i] < 28) w += 0.16 * (1 - dL[i] / 28);
    if (inHamlet(xu, yu, 6)) w -= 0.45;
    wet[i] = clamp(w);
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || bar[i]) continue;
    const xu = x / U, yu = y / U;
    const f = fen[i], bed = fbm(x * 0.02, y * 0.032, 92, 4) + 0.34 * clamp(1 - dL[i] / 56) + 0.36 * f - 0.12 + 0.12 * wet[i] - (dS[i] < 10 ? 0.25 : 0);
    const endR = THREAD_ENDS.some(([ex, ey]) => Math.hypot(xu - ex, (yu - ey) * 0.8) + (vn(x / 5, y / 5, 39) - 0.5) * 2 < 3.6);
    const pool = POOLS.some(([px, py, rx, ry]) => { const q = Math.hypot((xu - px) / (rx + 4), (yu - py) / (ry + 3)); return q < 1 && q > 0.55 && vn(x / 6, y / 6, 41) > 0.35; });
    if (inHamlet(xu, yu, 4) || inHolm(xu, yu, 1 + (vn(xu * 0.4, yu * 0.4, 45) - 0.5) * 3) || dL[i] < 2) continue;
    if ((wet[i] > 0.4 && bed > 0.93) || silt[i] === 1 || endR || pool) reed[i] = 1;
  }

  // height (px of rise): a gentle swell on the meadow side, the hamlet's rise, the holms, flat fen and water
  const Hh = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i]) continue;
    let h = (7 * fbm(xu * 0.03, yu * 0.03, 61, 4) + 3) * (1 - 0.8 * fen[i]);
    h += 6 * Math.exp(-1.6 * ((xu - HAMLET[0]) ** 2 / HAMLET[2] ** 2 + (yu - HAMLET[1]) ** 2 / HAMLET[3] ** 2));
    for (const [hx0, hy0, rx, ry] of HOLMS) h += 3.5 * Math.exp(-1.4 * ((xu - hx0) ** 2 / rx ** 2 + (yu - hy0) ** 2 / ry ** 2));
    h *= sstep(0, 26, dL[i]) * 0.45 + 0.55;
    Hh[i] = h;
  }
  const Hs = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let s = 0, n = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += Hh[yy * W + xx]; n++; }
    Hs[y * W + x] = kind[y * W + x] ? 0 : s / n;
  }
  // carrs: alder and willow on the wettest ground, the Alder Carr at the east edge
  const woodK = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || laneD[i] < 12 || inHamlet(xu, yu, 3) || inHolm(xu, yu, 2) || dL[i] <= 5) continue;
    for (const [cu, cv, ru, rv] of CARRS) if (1 - Math.hypot((xu - cu) / ru, (yu - cv) / rv) + (fbm(xu * 0.12, yu * 0.2, 23 + cu, 3) - 0.5) * 1.3 > 0) woodK[i] = -1;
  }
  const fieldId = new Int16Array(N).fill(-1), hedge = new Uint8Array(N);
  GEO = { isles, isleNear, isleHead, silt, laneD, reed, kind, bar, rD, rS, rLat, rId, rLen, roadD, wet, fen, dW, dL, dS, H: Hs, woodK, fieldId, hedge, objs: null };
  GEO.objs = placeObjects(GEO);
  // lists the living loop walks
  const sea = [], flow = [], still = [];
  for (let i = 0; i < N; i++) {
    const k = kind[i];
    if (k === 2 && dW[i] < 6) sea.push(i);
    if (k === 5 && rD[i] < 20) flow.push(i);
    if ((k === 4 && dW[i] > 2) || (k === 2 && dW[i] >= 4)) if (h2(i, 0, 91) > 0.992) still.push(i);
  }
  GEO.sea = sea; GEO.flow = flow; GEO.still = still;
  // the mist: wisps over the low fen, weighted by the fen value; 32 px of margin each side for its drift
  const MW = W + 64, MH = H + 16, mist = new Float32Array(MW * MH);
  for (let yy = 0; yy < MH; yy++) for (let x = 0; x < MW; x++) {
    const xx = clamp(x - 32, 0, W - 1), yv = clamp(yy - 8, 0, H - 1), j = yv * W + xx;
    const wisp = fbm((x - 32) * 0.006, yv * 0.016, 301, 4), brk = fbm((x - 32) * 0.012, yv * 0.05, 302, 3);
    const low = clamp(1 - (Hs[j] - 1) / 5);
    mist[yy * MW + x] = sstep(0.57, 0.76, wisp) * (1 - 0.45 * sstep(560, 900, xx)) * sstep(0.35, 0.65, brk) * low * sstep(0.25, 0.75, fen[j]);
  }
  GEO.mist = mist; GEO.MW = MW;
  return GEO;
}

// =============== objects ===============
function placeObjects(G) {
  const objs = [], R3 = rng(31), occupied = [];
  const free = (x, y, r) => occupied.every(([ox, oy, or]) => Math.hypot(x - ox, y - oy) > r + or);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? -1 : (y | 0) * W + (x | 0));
  const addTree = (x, y, r, sp, o = {}) => { objs.push({ t: "tree", x, y, r, sp, o, by: y + r }); occupied.push([x, y, r * 0.8]); };
  // rule: no building, yard or fence stands on a lane or in water; a spot that does moves to the nearest clear one
  const LN = SUNS.noon.L, spr = (t, o, n) => t === "garden" ? gardenSprite(n, LN) : t === "well" ? wellSprite(LN) : houseSprite({ ...o, t }, LN, false).s;
  const foul = (s, x, y) => {
    const x0 = x - s.ox, y0 = y - s.oy;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      if (!s.c[j * s.w + i]) continue; const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = Y * W + X; if (G.laneD[k] < 4 || G.kind[k] || G.bar[k] || G.dL[k] < 3) return true;
    }
    return false;
  };
  const clearSpot = (t, o, n, x, y, r) => {
    const s = spr(t, o, n);
    for (let d = 0; d <= 30; d++) for (let a = 0; a < Math.max(1, d * 6); a++) {
      const q = a / Math.max(1, d * 6) * TAU, X = Math.round(x + Math.cos(q) * d), Y = Math.round(y + Math.sin(q) * d);
      if (!foul(s, X, Y) && free(X + r[0], Y + r[1], r[2])) return [X, Y];
    }
    return [x, y];
  };
  const B = (t, xu, yu, o, croft) => { // a house, and its croft running back from it, away from the lane
    const w = o.w || 8, [x, y] = clearSpot(t, o, 0, Math.round(xu * U), Math.round(yu * U), [w / 2, -3, w * 0.8]);
    objs.push({ t, x, y, by: y, o }); occupied.push([x + w / 2, y - 3, w * 0.8]);
    if (croft) { const n = x + y, [gx, gy] = clearSpot("garden", null, n, x + (croft < 0 ? -12 : w + 2), y + 2, [5, -2, 6]); objs.push({ t: "garden", x: gx, y: gy, by: gy - 4, n }); occupied.push([gx + 5, gy - 2, 6]); }
  };
  // Saltcote: reed-cutters' and fowlers' houses fronting the lane on both sides, a croft behind each, a well on the green
  // (x = the house's west wall: west-side houses stand 5 px off the lane's west edge, east-side 5 px off its east edge)
  B("house", 36, 11, { w: 13, roof: THATCH }, -1);
  B("house", 42.4, 16.5, { w: 12, roof: THATCH }, 1);
  B("house", 37, 23.5, { w: 14, roof: TILE }, -1);
  B("house", 44.9, 34, { w: 12, roof: THATCH }, 1);
  B("barn", 38.8, 37, { w: 17, roof: THATCH }, -1);
  B("house", 43.4, 48.5, { w: 12, roof: THATCH }, -1);
  B("house", 56.2, 52.4, { w: 13, roof: TILE }, 1);
  B("house", 47.6, 43, { w: 11, roof: THATCH }, 1);
  { const [wx, wy] = clearSpot("well", null, 0, Math.round(44.2 * U), Math.round(27.5 * U), [0, -2, 3]); objs.push({ t: "well", x: wx, y: wy, by: wy }); occupied.push([wx, wy - 2, 3]); }
  objs.push({ t: "jetty", x: STAITHE[0] * U + 2, y: STAITHE[1] * U + 1, dir: 1, by: STAITHE[1] * U + 2, long: 1 });
  for (const [xu, yu, f] of [[76.5, 63, 0], [79, 52.5, 1]]) objs.push({ t: "boat", x: xu * U, y: yu * U, f, by: yu * U });
  objs.push({ t: "rack", x: 63 * U, y: 61 * U, by: 61 * U }); occupied.push([63 * U, 61 * U - 2, 5]);
  for (const [xu, yu] of [[27.5, 33], [28.5, 44]]) { objs.push({ t: "sheaf", x: xu * U, y: yu * U, by: yu * U }); occupied.push([xu * U, yu * U - 3, 4]); } // stacked reed bundles
  // the fen: two lone cottages on their holms, a shed, punts, peat stacks; the sluice tower of the old dyke
  const FW = { roof: HP.thatch, wall: HP.wall };
  B("house", 162.5, 98.5, { w: 12, ...FW, fen: 1 }, 1);
  B("barn", 168.5, 93, { w: 11, roof: HP.thatch, fen: 1 }, 0);
  B("house", 220, 148.5, { w: 11, roof: HP.thatch, wall: HP.wall, fen: 1 }, -1);
  for (const [xu, yu] of [[183, 109], [189, 94]]) { objs.push({ t: "peatstack", x: xu * U, y: yu * U, by: yu * U }); occupied.push([xu * U, yu * U - 2, 4]); }
  objs.push({ t: "punt", x: 157.5 * U, y: 104.2 * U, by: 104.2 * U, n: 1 });
  objs.push({ t: "punt", x: 213.4 * U, y: 150.8 * U, by: 150.8 * U, n: 2 });
  objs.push({ t: "ruin", x: 151 * U, y: 42.5 * U, by: 42.5 * U }); occupied.push([151 * U, 40 * U, 26], [164 * U, 40 * U, 16]);
  for (const [xu, yu, n] of [[101.6, 79, 5], [118.6, 45, 4]]) objs.push({ t: "weir", x: xu * U, y: yu * U, by: yu * U, n }); // eel-weir posts across a channel
  objs.push({ t: "heron", x: 154.2 * U, y: 68.6 * U, by: 68.6 * U });
  objs.push({ t: "heron", x: 86.5 * U, y: 118.5 * U, by: 118.5 * U });

  const tryTree = (x, y, r, sp, minD, o) => { const i = at(x, y); if (i < 0 || !free(x, y, r * minD)) return false; addTree(x, y, r, sp, o); return true; };
  const fenSp = (i, a, b) => G.fen[i] > 0.5 + (h2(i, 7, 9) - 0.5) * 0.3 ? a : b;
  // the carrs: alder and willow crowns, the Hollowfen's olive where the fen is
  for (let n = 0; n < 30000; n++) {
    const x = R3() * W, y = R3() * H - 4, i = at(x, Math.max(0, y)); if (i < 0 || G.woodK[i] !== -1) continue;
    tryTree(x, y, 4 + R3() * 1.8, R3() < 0.6 ? fenSp(i, HALD, ALDER) : fenSp(i, HWIL, WILLOW), 0.72);
  }
  const lone = (x, y, r, sp) => { if (at(x, y) < 0 || !free(x, y, r * 0.85)) return false; addTree(x, y, r, sp, { lone: 1 }); return true; };
  // oaks in twos and threes on the meadow side; willows and alders along the channels everywhere
  for (let n = 0; n < 5000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.laneD[i] < 9 || inHamlet(x / U, y / U, 1) || inHolm(x / U, y / U, 1) || G.reed[i] || G.woodK[i]) continue;
    if (G.fen[i] < 0.3 && G.dL[i] > 12 && R3() < 0.01) {
      const m = 2 + (R3() < 0.4 ? 1 : 0), sp = R3() < 0.55 ? OAK : BEECH;
      for (let q = 0; q < m; q++) { const a = R3() * TAU, d = q ? 9 + R3() * 4 : 0, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.6, j = at(tx, ty);
        if (j < 0 || G.kind[j] || G.bar[j] || G.laneD[j] < 9 || G.reed[j] || G.dL[j] < 8 || inHamlet(tx / U, ty / U, 1)) continue;
        lone(tx, ty, 5.5 + R3() * 1.5, sp); }
      continue;
    }
    if (G.dL[i] > 5 && G.dL[i] < 11 && R3() < 0.03) lone(x, y, 4.6 + R3() * 1.5, R3() < 0.55 ? fenSp(i, HWILA, WILLOW) : fenSp(i, HALD, ALDER));
  }
  // round the hamlet: a few oaks and a willow by the staithe
  for (const [xu, yu, sp] of [[26, 18, OAK], [55, 24, BEECH], [61, 37, OAK], [66, 52, WILLOW], [30, 55, OAK]]) lone(xu * U, yu * U, 6, sp);
  for (const [xu, yu, sp] of [[172, 104, HWILA], [158, 92, HALD], [214, 143, HWIL], [144, 46, HALD]]) lone(xu * U, yu * U, 5, sp);
  // dead trees standing in the wet fen
  for (let n = 0, got = 0; n < 9000 && got < 14; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.fen[i] < 0.62 || G.dL[i] < 3 || G.dL[i] > 30 || inHolm(x / U, y / U, 2) || !free(x, y, 10)) continue;
    objs.push({ t: "dead", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0, big: 0.8 + R3() * 0.5 }); occupied.push([x, y - 6, 7]); got++;
  }
  // reed clumps at the water's edge and on the wettest ground; lily pads on the pools
  for (let n = 0; n < 3000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.laneD[i] < 8 || inHamlet(x / U, y / U, 2) || inHolm(x / U, y / U, 0.5)) continue;
    if (((G.wet[i] > 0.55 && G.dL[i] < 7) || G.reed[i] && R3() < 0.08) && free(x, y, 1)) objs.push({ t: "reeds", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0, f: G.fen[i] });
  }
  for (let n = 0; n < 9000; n++) { // sedge tussocks on the open fen
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] || G.bar[i] || G.reed[i] || G.woodK[i] || G.fen[i] < 0.45 || G.dL[i] < 3 || inHolm(x / U, y / U, 1) || R3() > G.fen[i] * 0.5) continue;
    if (free(x, y, 2)) objs.push({ t: "tuft", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0 });
  }
  for (let n = 0; n < 5000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] === 4 && G.dW[i] > 2 && G.dW[i] < 8 && R3() < 0.3) objs.push({ t: "lily", x: x | 0, y: y | 0, by: y - 1000, n });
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
  const roof = chapel ? SLATE : o.roof, wallR = chapel ? STONE : barn ? TIMBER : o.wall || WALL;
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
  const lt = L[0] < 0;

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
    else if (o.t === "house" || o.t === "barn") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, o.t === "barn" ? 9 : 7);
    else if (o.t === "ruin") { disc(o.x, o.y - 2, 9, 3, 28); disc(o.x + 20, o.y - 2, 13, 2, 8); }
    else if (o.t === "dead") disc(o.x, o.y - 1, 1.5, 1.2, 14 * o.big);
    else if (o.t === "well") disc(o.x, o.y - 1, 2.5, 1.5, 5);
    else if (o.t === "sheaf" || o.t === "peatstack") disc(o.x, o.y, 2.5, 1.5, 4);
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

  // ---- the ground and the water: each pixel painted twice, as the Greenwood and as the Hollowfen, then laid in
  // four flat steps of the fen value (an ordered seam between steps, never a gradient, never a line) ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U, k = G.kind[i], fs = fenStep(G.fen[i], x, y);
    let c, lk = 0.5;
    if (k === 0) {
      const xl = Math.max(0, x - 1), xr = Math.min(W - 1, x + 1), yt = Math.max(0, y - 1), yb = Math.min(H - 1, y + 1);
      const gx = (G.H[y * W + xr] - G.H[y * W + xl]) / 2, gy = (G.H[yb * W + x] - G.H[yt * W + x]) / 2;
      const n = norm3(-gx, -gy, 1.4), dot = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
      const rel = (dot - L[2]) * (golden ? 1.0 : 2.2);
      lk = clamp(golden ? dot * 1.5 : dot * 1.1);
      const mott = (fbm(x * 0.018, y * 0.018, 71, 3) - 0.5) * 0.5, bv = 0.52 + rel + mott;
      const w = G.wet[i], wd = G.woodK[i];
      let cG, cH;
      if (G.bar[i] === 3) cG = cH = isleLand(G, x, y, xu, yu, L);
      else if (G.bar[i] === 1) { // the creek's mud banks at half tide: a dark wet rim, ripple lines, a sheen
        const rip = Math.sin(x * 0.5 + y * 0.9 + vn(x / 9, y / 9, 407) * 6) > 0.62, edge = G.dL[i] < 2;
        cG = edge ? MUD[0] : pick(MUD, 0.55 + (fbm(x * 0.05, y * 0.05, 79, 2) - 0.5) * 0.5 + rel * 0.4 + (rip ? 0.22 : 0), x, y);
        cH = edge ? HP.mud[1] : pick(HP.mud, 0.62 + (fbm(x * 0.05, y * 0.05, 79, 2) - 0.5) * 0.5 + rel * 0.4 + (rip ? 0.2 : 0), x, y);
      } else if (G.dS[i] < 2.5 && xu > creekC(yu)) cG = cH = HP.mud[1]; // a dark wet edge on the shaded east bank only
      else if (G.dS[i] < 3.5 + fbm(x * 0.05, y * 0.05, 77, 2) * 7) { // the saltings: a strip of grey-green marsh above the mud
        const v = 0.45 + mott + rel * 0.5 + (vn(x / 3, y / 5, 76) > 0.7 ? 0.2 : 0);
        cG = G.dS[i] < 2 ? MUD[2] : pick(WETM, v, x, y); cH = G.dS[i] < 2 ? HP.mud[3] : pick(HP.sedge, v + 0.1, x, y);
      } else if (wd === -1) { cG = pick(FLOOR, 0.5, x, y); cH = pick(HP.peat, 0.45 + mott, x, y); }
      else if (G.silt[i] === 2) { cG = WETM[1]; cH = HP.sedge[1]; }
      else if (G.reed[i]) { // reed: short vertical strokes, pale heads; a dark foot on the bed's south edge, a lit north edge
        const dn = y < H - 1 && !G.reed[i + W], upE = y > 0 && !G.reed[i - W];
        const yo = y + ((h2(x >> 1, 1, 74) * 4) | 0), stroke = h2(x >> 1, yo >> 2, 75), head = (yo & 3) === 0 && h2(x >> 1, yo >> 2, 76) > 0.7;
        const bed = fbm(x * 0.03, y * 0.03, 92, 3);
        cG = head ? pick(REEDH, 0.3 + bed + rel, x, y) : pick(REED, 0.42 + rel * 0.6 + (stroke - 0.5) * 0.3 + (bed - 0.5) * 0.6, x, y);
        cH = head ? HP.reed[6] : pick(HP.reed, 0.48 + rel * 0.6 + (stroke - 0.5) * 0.3 + (bed - 0.5) * 0.6, x, y);
        if (dn) { cG = mix(cG, INK, 0.45); cH = mix(cH, INK, 0.45); } else if (upE) { cG = pick(REED, 0.95, x, y); cH = HP.reed[6]; }
      } else {
        const t = w + (vn(x / 7, y / 7, 73) - 0.5) * 0.2;
        const lush = G.dL[i] < 5 + vn(x / 9, y / 9, 47) * 9 ? 1 : 0;
        cG = t > 0.5 ? pick(WETM, bv - 0.04 - (vn(x / 5, y / 3, 94) > 0.7 ? 0.25 : 0), x, y)
          : lush ? pick(LUSH, bv + 0.05, x, y) : pick(MEAD3, 0.44 + (bv - 0.52) * 1.25 + (vn(x / 30, y / 22, 79) - 0.5) * 0.35, x, y);
        const oc = fbm(x * 0.008, y * 0.011, 101), am = sstep(0.47, 0.62, oc) > bay(x >> 1, y >> 1) * 0.9 + 0.05 ? 1 : 0;
        const ft = 0.5 + (bv - 0.52) * 0.9 - (t > 0.75 ? 0.12 : 0) + (fbm(x * 0.012, y * 0.016, 104, 3) - 0.5) * 0.7;
        cH = am ? pick(HP.ochre, ft + 0.05, x, y) : t > 0.72 ? pick(HP.sedge, ft + 0.08, x, y) : pick(HP.fen, ft + 0.1, x, y);
        if (G.dL[i] < 2.5 && vn(x * 0.06, y * 0.06, 110) > 0.55) cH = pick(HP.ochre, 0.7 + rel * 0.5, x, y); // a pale sedge rim round the water
      }
      { const f = G.fen[i];
        if (f > 0.03 && f < 0.5) cG = mix(cG, hx("#7a8048"), f > 0.2 ? 0.36 : 0.24);
        if (f < 0.94 && f > 0.5) cH = mix(cH, hx("#9c9a5a"), 0.2);
        // pale sedge flats on the fen side
        for (const [su, sv, sr, sq] of SEDGEF) { const e = Math.hypot((xu - su) / sr, (yu - sv) / sq) + (fbm(xu * 0.25, yu * 0.4, 540 + su, 2) - 0.5) * 0.6; if (e < 1 && w < 0.75) cH = pick(HP.ochre, 0.62 + rel * 0.5 + (e > 0.82 ? -0.18 : 0) + (vn(x / 3, y / 6, 541) > 0.75 ? 0.15 : 0), x, y); }
      }
      c = fs <= 0 ? cG : fs >= 1 ? cH : mix(cG, cH, fs);
      // the seep's wet green flush, above the west reed pool
      for (const [sx, sy] of SEEPS) { const dd = Math.hypot(xu - sx, (yu - sy) * 1.3) + (vn(x / 4, y / 4, 330) - 0.5) * 2.2; if (dd < 4.4) c = dd < 2.4 ? LUSH[4] : LUSH[3]; }
      // peat cuttings: rows of dark trenches with a lit north lip, stacked turves beside them
      for (const [pu, pv] of PEAT) { const px = pu * U, py = pv * U; if (x >= px && x < px + 22 && y >= py && y < py + 5 && ((x - px) % 8) < 6) c = y === py ? HP.peat[3] : y === py + 4 ? HP.sedge[2] : HP.peat[(x + y) % 5 ? 0 : 1]; }
      // the hamlet's green: a trodden patch at the well, the lane in trodden earth
      { const dt = Math.hypot((xu - 44.2) / 4.6, (yu - 28.5) / 3.2) + (vn(x / 5, y / 5, 331) - 0.5) * 0.2; if (dt < 1) c = dt < 0.8 ? MEADOW[5] : MEADOW[3]; }
      if (G.laneD[i] < 1.8) c = G.laneD[i] > 1.2 ? (lt ? DIRT[1] : DIRT[2]) : pick(DIRT, 0.6 + rel * 0.5 + (vn(x / 7, y / 7, 82) > 0.8 ? -0.12 : 0), x, y);
      // a holm's rise: a darker, drier ring of turf at its foot so it reads as raised ground
    } else {
      const d = G.dW[i], wob = (vn(x / 16, y / 11, 85) - 0.5) * 7;
      let bi, cG, cH;
      if (k === 2) { bi = Math.min(3, band(d, x, y, [1.5, 6 + wob * 0.3, 14 + wob])); cG = cH = mix(SEA5[bi], CREEKH[bi], 0.5); }
      else if (k === 4) { bi = band(d, x, y, [2.2, 6 + wob * 0.3]); cG = LAKE3[bi]; cH = POOLH[bi]; }
      else { bi = band(d, x, y, [1.5, 4.5]); cG = FEN3[bi]; cH = FENH[bi]; }
      c = fs <= 0 ? cG : fs >= 1 ? cH : mix(cG, cH, fs);
      if (k === 5 && d >= 2 && G.rD[i] < 1e8) { // short pixel flow dashes
        const lane = Math.floor((G.rLat[i] + 40) / 3), id = G.rId[i];
        if ((G.rLat[i] + 40) % 3 < 1 && h2(lane, id, 9) > 0.55 && frac(G.rS[i] / 17 + h2(lane, id, 10)) < 0.2) c = mix(FEN3[0], FENH[0], fs);
      }
      if (G.isleNear[i]) c = isleWater(G, c, k, x, y, xu, yu, L);
      if (k === 4 && ((y > 0 && G.kind[i - W] === 0) || (x > 0 && G.kind[i - 1] === 0))) c = mix(hx("#1e3a44"), HP.fenW[0], fs); // the pool's dark bank line, north and west
      lk = 0.55;
      const above = (n) => y - n >= 0 && G.kind[i - n * W] === 0 && !G.bar[i - n * W];
      if (above(1) && G.dS[i - W] > 3) c = mix(c, mix(MUD[3], HP.mud[2], fs), 0.6); // the low earth bank seen across the water
      else if (k === 2 && above(1)) c = mix(MUD[1], HP.mud[1], fs);
      if (golden && d > 2) { const toSun = lt ? 1 - x / W : x / W; if (h2(x >> 1, y, 88) > 0.993 - toSun * 0.02 && k !== 5) c = hx("#f6dc9c"); }
    }
    F.rgb[i * 3] = c[0]; F.rgb[i * 3 + 1] = c[1]; F.rgb[i * 3 + 2] = c[2]; F.lk[i] = lk; F.sh[i] = k && SH[i] ? 2 : SH[i];
  }

  // ---- the trees: one canopy height field ----
  canopy(F, G, L, SH);

  // ---- what stands, in y order ----
  const side = lt ? 1 : -1, CH = [], WINS = [];
  for (const o of G.objs) {
    const bi = clamp(Math.round(o.by), 0, H - 1) * W + clamp(Math.round(o.x || 0), 0, W - 1);
    const sh = SH[bi] ? 1 : 0;
    if (o.t === "tree") continue;
    else if (o.t === "house" || o.t === "barn") {
      const ho = houseSprite({ ...o.o, t: o.t }, L, golden);
      stamp(F, ho.s, o.x, o.y, sh, side);
      if (ho.chimney && ((o.x * 3 + o.y) >> 3) % 3 !== 1) CH.push([o.x + ho.chimney[0], o.y + ho.chimney[1] - 1]);
      if (golden) for (let j = 0; j < ho.s.h; j++) for (let i = 0; i < ho.s.w; i++) { const c = ho.s.c[j * ho.s.w + i]; if (c && c[0] === 255 && c[1] === 216) WINS.push([o.x - ho.s.ox + i, o.y - ho.s.oy + j]); }
    } else if (o.t === "ruin") stamp(F, sluiceTower(L), o.x, o.y, 0, side);
    else if (o.t === "dead") stamp(F, deadSprite(o.n, o.big, L), o.x, o.y, sh, side);
    else if (o.t === "jetty") stamp(F, jettySprite(o, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "boat") stamp(F, boatSprite(o.f, L), o.x, o.y, sh, side);
    else if (o.t === "punt") stamp(F, puntSprite(o.n, L), o.x, o.y, sh, side);
    else if (o.t === "rack") stamp(F, rackSprite(), o.x, o.y, sh, side, 0.5);
    else if (o.t === "sheaf") stamp(F, sheafSprite(L, REEDH), o.x, o.y, sh, side);
    else if (o.t === "peatstack") stamp(F, sheafSprite(L, HP.peat), o.x, o.y, sh, side);
    else if (o.t === "weir") stamp(F, weirSprite(o.n), o.x, o.y, 0, side, 0.4);
    else if (o.t === "heron") stamp(F, heronSprite(L), o.x, o.y, sh, side, 0.5);
    else if (o.t === "lily") { const s = sprite(3, 2, 1, 1), lp = o.x > 400 ? HP.willow : LUSH; sset(s, 0, 1, lp[2]); sset(s, 1, 1, lp[3]); sset(s, 1, 0, lp[4]); sset(s, 2, 1, lp[2]); if (o.n % 7 === 0) sset(s, 1, 0, hx("#f0d8e0")); stamp(F, s, o.x, o.y, 0, side, 0); }
    else if (o.t === "garden") stamp(F, gardenSprite(o.n, L), o.x, o.y, sh, side, 0);
    else if (o.t === "reeds") stamp(F, reedSprite(o.n, L, o.f > 0.55 ? HP.reed : REED), o.x, o.y, sh, side, 0.35);
    else if (o.t === "well") stamp(F, wellSprite(L), o.x, o.y, sh, side);
    else if (o.t === "tuft") stamp(F, tuftSprite(o.n, L), o.x, o.y, sh, side, 0.25);
  }
  GEO.chimneys = CH;

  // ---- the hour: one grade pass ----
  const img = new ImageData(W, H), D = img.data;
  for (let i = 0; i < N; i++) {
    const g = gradeOf(F.rgb[i * 3], F.rgb[i * 3 + 1], F.rgb[i * 3 + 2], F.lk[i], F.sh[i], SUN);
    D[i * 4] = g[0]; D[i * 4 + 1] = g[1]; D[i * 4 + 2] = g[2]; D[i * 4 + 3] = 255;
  }
  for (const [x, y] of WINS) glowAt(D, x, y);
  return (BAKED[sunName] = { img, wins: WINS, sun: SUN, name: sunName });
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
const SPECIES = [OAK, BEECH, OLD, ALDER, WILLOW, YEW, HWIL, HWILA, HALD];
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
function reedSprite(n, L, ramp = REED) {
  const s = sprite(7, 7, 3, 6);
  for (let k = 0; k < 5; k++) { const i = 1 + ((h2(n, k, 1) * 5) | 0), hgt = 2 + ((h2(n, k, 2) * 4) | 0); for (let j = 0; j < hgt; j++) sset(s, i, 6 - j, pick(ramp, 0.35 + j * 0.08, i, j), 0.6); sset(s, i, 6 - hgt, hx("#5a3c26")); }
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

// ---------- the delta's own sprites ----------
// the sluice tower of the old king's dyke: a square tower gutted to a stepped break, a window open to what lies behind,
// a birch grown up inside, grass on the wall tops; the dyke wall runs east from it to a stepped break and fallen blocks
function sluiceTower(L) {
  const s = sprite(54, 42, 10, 37), lt = L[0] < 0, St = HP.stone, LIT = St[5], MID = St[3], SHD = St[1], DARK = hx("#1c1820");
  const T = (i, j, c, lk = 0.5) => sset(s, i, j, c, lk);
  const tops = [6, 6, 6, 7, 7, 7, 9, 9, 12, 12, 12, 15, 15, 15, 18, 18, 21, 21];   // i 2..19: high on the west, broken down eastward
  for (let i = 2; i <= 19; i++) {
    const t = tops[i - 2], sideF = i >= 16, edgeW = i === 2;
    for (let j = t; j <= 37; j++) {
      let c = sideF ? (lt ? SHD : LIT) : edgeW ? (lt ? St[4] : St[2]) : MID;
      if (!sideF && (j - t) % 5 === 4) c = St[2];                       // the courses
      if (!sideF && j > 34) c = St[2];                                  // the wet foot
      T(i, j, j === t ? (sideF ? St[4] : LIT) : c, j === t ? 0.95 : 0.45);
    }
    if (i > 2 && i < 15) for (let k = 1; k <= 2; k++) T(i, t + k, k === 2 ? HP.peat[2] : DARK, 0.2); // the hollow inside, its far wall's shadow
    if (h2(i, 3, 806) > 0.55) T(i, t, HP.willow[4], 0.7);               // grass on the broken top
  }
  for (let i = 8; i <= 9; i++) for (let j = 21; j <= 23; j++) s.c[j * s.w + i] = null;   // a window open right through
  for (const [i, j] of [[5, 27], [5, 28], [12, 16], [12, 17]]) T(i, j, DARK, 0.2);         // slits
  for (let i = 6; i <= 8; i++) for (let j = 32; j <= 37; j++) if (!(j === 32 && i !== 7)) T(i, j, DARK, 0.2); // the doorway
  for (const [i, j] of [[3, 30], [4, 31], [3, 32], [4, 33], [3, 34], [5, 33], [14, 26], [15, 27]]) T(i, j, HP.willow[(i + j) % 2 ? 3 : 4], 0.5); // ivy
  // a birch grown up inside the gutted top
  for (let j = 6; j <= 12; j++) T(11, j, j % 3 ? HP.bone[5] : HP.bone[1], 0.6);
  for (let j = 0; j < 8; j++) for (let i = 7; i < 16; i++) { const q = Math.hypot((i - 11) / 4.2, (j - 3.5) / 3.6); if (q < 1 && h2(i, j, 807) > 0.12) T(i, j, (lt ? i < 11 : i > 11) && j < 4 ? hx("#ccb24e") : j > 4 ? hx("#846a26") : hx("#a08430"), 0.7); }
  // the dyke wall, east from the tower
  const hAt = (i) => i > 47 ? 0 : i > 45 ? 2 : i > 42 ? 4 : i > 39 ? 6 : 8;
  for (let i = 20; i <= 47; i++) {
    const h = hAt(i), base = 37; if (!h) continue;
    const ret = hAt(i + 1) < h;
    for (let k = 0; k < h; k++) T(i, base - k, ret ? (lt ? SHD : LIT) : k === 0 ? St[2] : (i % 6 === 0 && k > 1) ? St[2] : MID, 0.45);
    T(i, base - h, LIT, 0.95); if (h2(i, 4, 808) > 0.6) T(i, base - h, HP.willow[4], 0.7);
  }
  for (const [x, y, w, h] of [[46, 35, 3, 2], [49, 36, 3, 2], [44, 38, 3, 2], [50, 39, 2, 1]])
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) T(x + i, y + j, j === 0 ? LIT : (lt ? i === w - 1 : i === 0) ? SHD : MID, j ? 0.4 : 0.9);
  return s;
}
function deadSprite(n, big, L) { // a drowned tree: grey bone limbs, the sun's side of each limb lit
  const rr = rng(n + 3), h = Math.round((13 + rr() * 5) * big), w = 13, s = sprite(w, h, 6, h - 1), lt = L[0] < 0, Bn = HP.bone;
  const line = (x0, y0, x1, y1, thick) => { const m = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let k = 0; k <= m; k++) { const t = k / m, x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t); sset(s, x, y, Bn[thick && t < 0.6 ? 3 : 2], 0.5); if (thick && t < 0.7) sset(s, x + 1, y, Bn[1], 0.4); } };
  const lean = (rr() - 0.5) * 3;
  line(6, h - 1, 6 + lean, 4, true);
  line(6 + lean * 0.6, h * 0.5, 1 + rr() * 2, h * 0.22, false);
  line(6 + lean * 0.7, h * 0.4, 11 - rr() * 2, 2 + rr() * 3, false);
  if (rr() > 0.4) line(6 + lean, 6, 6 + lean + (rr() - 0.5) * 6, 0, false);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = s.c[y * w + x]; if (c && !(lt ? s.c[y * w + x - 1] && x > 0 : x < w - 1 && s.c[y * w + x + 1])) sset(s, x, y, Bn[4], 0.8); }
  return s;
}
function puntSprite(n, L) { // a flat fen punt moored along the bank, her pole laid along her
  const s = sprite(11, 3, 5, 2), Bk = HP.bark;
  for (let x = 1; x < 10; x++) { sset(s, x, 0, Bk[3], 0.7); sset(s, x, 1, n % 2 && x % 5 !== 2 ? HP.bone[2] : Bk[1], 0.4); }
  for (let x = 0; x < 11; x++) sset(s, x, 2, Bk[2], 0.4);
  return s;
}
function sheafSprite(L, ramp) { // a stack of reed bundles (or of cut peats): a little ridge, lit on the sun's side
  const s = sprite(7, 5, 3, 4), lt = L[0] < 0;
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) if (Math.abs(i - 3) <= j * 0.9 + 0.6) sset(s, i, j + 1, ramp[clamp((lt ? i < 3 : i > 3) ? ramp.length - 1 : 1 + (j === 3 ? 0 : 1), 0, ramp.length - 1)], 0.8);
  return s;
}
function tuftSprite(n, L) { // a sedge tussock: a few blades, the sun's side paler, a dark foot
  const s = sprite(5, 4, 2, 3), lt = L[0] < 0, Sd = HP.sedge;
  for (let k = 0; k < 4; k++) { const i = (h2(n, k, 3) * 5) | 0, hg = 1 + ((h2(n, k, 4) * 3) | 0); for (let j = 0; j < hg; j++) sset(s, i, 3 - j, j === hg - 1 ? ((lt ? i < 2 : i > 2) ? HP.ochre[4] : Sd[4]) : Sd[2], 0.6); }
  return s;
}
function weirSprite(n) { // an eel weir: a line of posts across the channel
  const s = sprite(n * 3 + 1, 4, 0, 3);
  for (let k = 0; k < n; k++) for (let j = 0; j < 3 + (k % 2); j++) sset(s, k * 3, 3 - j, j === 2 + (k % 2) ? HP.bark[3] : HP.bark[1], 0.4);
  return s;
}
function heronSprite(L) { // a grey heron standing in the shallows
  const s = sprite(5, 9, 2, 8), lt = L[0] < 0, G1 = hx("#8c9294"), G2 = hx("#b8bcbc"), G0 = hx("#5a6064");
  sset(s, 2, 8, G0); sset(s, 2, 7, G0); sset(s, 3, 7, G0);
  for (const [i, j] of [[1, 5], [2, 5], [3, 5], [1, 6], [2, 6], [3, 6]]) sset(s, i, j, (lt ? i === 1 : i === 3) ? G2 : G1, 0.7);
  sset(s, 3, 4, G2); sset(s, 3, 3, G2); sset(s, 3, 2, hx("#e8ecec")); sset(s, 2, 2, hx("#262a2e")); sset(s, 4, 2, hx("#d8b040"));
  return s;
}

// =============== the living loop ===============
function live(D, f, B) {
  const G = GEO, SUN = B.sun, golden = !!SUN.tone, fb = f % BASE, ph = fb / BASE, phL = f / FRAMES;
  const set = (x, y, c, a = 1) => {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; if (a < 1 && bay(x, y) > a) return;
    const g = SUN.tone ? gradeOf(c[0], c[1], c[2], 0.8, 0, SUN) : c, j = (y * W + x) * 4; D[j] = g[0]; D[j + 1] = g[1]; D[j + 2] = g[2];
  };
  const blend = (x, y, c, k) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const j = (y * W + x) * 4; D[j] += (c[0] - D[j]) * k; D[j + 1] += (c[1] - D[j + 1]) * k; D[j + 2] += (c[2] - D[j + 2]) * k; };
  const FOAM = hx("#f4fbf4"), SPRAY = hx("#c6ece2"), GL = hx("#d8f4ec");
  // flow on every channel, one pattern period a BASE loop; the marks part round a bar
  const P = 28;
  for (const i of G.flow) {
    const id = G.rId[i], s = G.rS[i], lane = Math.floor(G.rLat[i] / 2.5), big = RIVERS[id].w > 3;
    const w = frac(s / P - ph * (big ? 2 : 1) + h2(lane, id, 3));
    if (w < (big ? 0.045 : 0.035) && h2(lane, id, 4) > (big ? 0.55 : 0.65) && G.dW[i] > 1.2 && G.isleNear[i] !== 1) set(i % W, (i / W) | 0, G.fen[i] > 0.5 ? HP.chan[6] : GL, 0.85);
  }
  for (const i of G.isleHead) if (((h2(i, 2, 454) * 16 + fb) | 0) % 16 < 6) set(i % W, (i / W) | 0, FOAM, 0.7);
  // the tide at the creek's edge: a lap of pale water along the mud, glints in the open water
  for (const i of G.sea) { const d = G.dW[i]; if (d < 1.6 && ((h2(i, 5, 105) * 16 + fb) | 0) % 16 < 4) set(i % W, (i / W) | 0, G.fen[i] > 0.5 ? hx("#b2bcb0") : SPRAY, 0.8); }
  for (const i of G.still) if (((h2(i, 1, 106) * 16 + fb) | 0) % 16 < 3) set(i % W, (i / W) | 0, golden ? hx("#ffe6b0") : hx("#cfeee8"));
  // the mist over the fen half: round a long flat ellipse once a loop (40 x 12 px), half the old pace, no seam
  { const dx = Math.round(20 * Math.cos(phL * TAU)) + 32, dy = Math.round(6 * Math.sin(phL * TAU)) + 8, mc = MISTC[B.name] || MISTC.noon;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const a = G.mist[(y + dy) * G.MW + x + dx] * (0.9 + 0.1 * Math.sin(phL * TAU + y * 0.03)); if (a < 0.05) continue;
      blend(x, y, mc, a > 0.55 ? 0.3 : a > 0.25 ? 0.2 : (bay(x, y) < 0.5 ? 0.12 : 0.06));
    } }
  // two cloud shadows, half a loop apart, each thickening in and thinning out as it drifts: a seamless loop
  for (let q = 0; q < 2; q++) {
    const p = frac(phL + q / 2), al = Math.sin(Math.PI * p), cx0 = (q ? 600 : 220) + p * 96, cy0 = q ? 160 : 420, shift = p * 96;
    for (let y = cy0 - 80; y < cy0 + 80; y++) for (let x = cx0 - 150; x < cx0 + 150; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const d = Math.hypot((x - cx0) / 150, (y - cy0) / 70) + (fbm((x - shift) * 0.02, y * 0.03, 99 + q, 3) - 0.5) * 0.9 + (1 - al) * 0.6;
      if (d < 0.75 || (d < 0.9 && bay(x, y) < (0.9 - d) / 0.15)) { const j = (y * W + x) * 4; D[j] *= 0.84; D[j + 1] *= 0.86; D[j + 2] *= 0.92; }
    }
  }
  // smoke from the chimneys
  for (const [cx, cy] of G.chimneys) for (let k = 0; k < 3; k++) {
    const a = frac(ph + k / 3 + (cx % 7) / 7), py = cy - 2 - a * 18, px = cx + a * 9 + Math.sin(a * 5 + cx) * 1.2, r = (1.3 + a * 2.6) * (a > 0.6 ? (1 - a) / 0.4 : 1);
    for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++) { const d = Math.hypot(xx, yy); if (d >= r) continue; set(px + xx, py + yy, mix(hx("#ece8e0"), hx("#9e9a94"), clamp((yy + xx * 0.5) / r + 0.3))); }
  }
  // a fenman poles his punt up and down the Wend's straight reach, once a loop (eased at each turn)
  if (!G.reach) { G.reach = []; for (let y = 86 * U; y <= 104 * U; y++) { let bx = -1, bd = 9; for (let x = 115 * U; x < 136 * U; x++) { const i = y * W + x; if (G.rId[i] === 6 && G.kind[i] === 5 && G.rD[i] < bd) { bd = G.rD[i]; bx = x; } } G.reach.push([bx, y]); } }
  { const t = 0.5 - 0.5 * Math.cos(phL * TAU), up = Math.sin(phL * TAU) > 0, k = Math.round(t * (G.reach.length - 1)), [px, py] = G.reach[k];
    if (px > 0) {
      for (let j = -5; j <= 5; j++) for (let i = -1; i <= 1; i++) set(px + i, py + j, Math.abs(j) === 5 || i === 1 ? HP.bark[1] : HP.bark[3]);
      const sy = py + (up ? 4 : -4); set(px, sy, hx("#5a3a2a")); set(px, sy - 1, hx("#7a5a3a")); set(px, sy - 2, hx("#d8b898"));
      const pk = (fb % 8) / 8; for (let j = 0; j < 7; j++) set(px - 1 - Math.round(j * 0.35), sy - 2 + j * (up ? 1 : 1) - Math.round(pk * 2), HP.bone[4], 0.9);
      for (let k2 = 0; k2 < 3; k2++) set(px + (k2 - 1), py + (up ? 7 : -7), SPRAY, 0.6);
    } }
  // crows over the sluice tower, gulls over the creek's mud
  const bird = (x, y, upw, c) => { set(x, y, c); set(x - 1, y - (upw ? 1 : 0), c); set(x + 1, y - (upw ? 1 : 0), c); set(x - 2, y - (upw ? 2 : 0), INK); set(x + 2, y - (upw ? 2 : 0), INK); };
  for (let k = 0; k < 3; k++) { const a = -ph * TAU + k * 2.1; bird(151 * U + Math.cos(a) * 22, 26 * U + Math.sin(a) * 8, (fb + k * 2) % 4 < 2, hx("#2a2228")); }
  for (let k = 0; k < 4; k++) { const a = ph * TAU + k * 1.6; bird(352 + k * 30 + Math.cos(a) * 26, 300 + k * 22 + Math.sin(a) * 12, (fb + k) % 4 < 2, hx("#f6f4ee")); }
  if (golden) for (let k = 0; k < B.wins.length; k++) if (((k * 5 + fb) % 16) < 2) { const [x, y] = B.wins[k], j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 240; D[j + 2] = 176; }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  const B = BAKED[sun] || bake(sun);
  const img = new ImageData(new Uint8ClampedArray(B.img.data), W, H);
  live(img.data, ((frame % FRAMES) + FRAMES) % FRAMES, B);
  cv.getContext("2d").putImageData(img, 0, 0);
}

// a check for the lead (no drawing): every building, croft, well and stack against the lane and the water
export function audit() {
  const G = GEO || buildGeo(), L = SUNS.noon.L, bad = [];
  for (const o of G.objs) {
    let s = null;
    if (o.t === "house" || o.t === "barn") s = houseSprite({ ...o.o, t: o.t }, L, false).s;
    else if (o.t === "garden") s = gardenSprite(o.n, L);
    else if (o.t === "well") s = wellSprite(L);
    else if (o.t === "sheaf" || o.t === "peatstack") s = sheafSprite(L, REEDH);
    else if (o.t === "ruin") s = sluiceTower(L);
    if (!s) continue;
    const x0 = Math.round(o.x) - s.ox, y0 = Math.round(o.y) - s.oy; let lane = 0, wet = 0;
    for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
      if (!s.c[j * s.w + i]) continue; const X = x0 + i, Y = y0 + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = Y * W + X; if (G.laneD[k] < 2.5) lane++;
      if (j >= s.h - 3 && (G.kind[k] || G.bar[k])) wet++; // a footing in the water
    }
    if (lane || wet) bad.push([o.t, +(o.x / U).toFixed(1), +(o.y / U).toFixed(1), lane, wet]);
  }
  return bad;
}
