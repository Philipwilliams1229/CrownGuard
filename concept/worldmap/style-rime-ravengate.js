// ============ World map rework: THE GREYFELLS AND THE RAVENGATE, close up (round 4, piece 5) ============
// Brief: art/briefs/worldmap-patches-r4.md. The land border between the Rimewater and the Greenwood: layout-final's
// window x 220..460, y 494..654 (nudged 6 units north of the brief's 500..660 so Frostwake's stop sits inside the top).
// Patch = 240 x 160 map units, 4 art px a unit. Built on style-rime-r2.js (its palette, snow, rock, water, the height
// field, the oblique projection, the shadows, the sprites and light) for the north half; the south half wears
// style-greenwood-r2.js's palettes (meadow, fell, wood floor, dirt road, thatch cottages, broadleaf crowns, warm stone).
// Snow grades to fell to forest along a warmth field that wanders in fingers under the crest (no line).
//
// What is here (units, patch-local; layout's (220,494) is 0,0):
//   the Greyfells: a west massif and a higher east one (the crest is the border, y ~88), spurs north and south, small
//     corrie glaciers on the north faces; the Ravengate (layout 336,582 -> 116,88) is the saddle between them.
//   Frostwake (stop 38,11): a Rime hamlet on a shelf above its strand, a hall and longhouses round a yard, boat shed,
//     longships drawn up on the shingle, racks, whale ribs, a well-head; skerries and brash ice offshore.
//   the clan's watch camp under the pass: a timber watchtower, hide tents, a fire, a banner.
//   the Ravengate: the old kingdom's gatehouse, gutted: two roofless towers either side of the road, broken curtain
//     climbing both shoulders with stepped breaks, fallen blocks, ivy, grass on the tops, ravens (the ruin).
//   Ravensfoot: the woodcutters' hamlet in a clearing of the Darkholt, cottages fronting the road, a croft behind each,
//     an inn, a well at the branch, log piles, a charcoal clamp smoking.
//   the Warrens' edge (gw5, 180,136): the branch road's end, burrows dug into a hill, a stake fence, totems, fires.
//   water: Frostwake Beck (a corrie on the west massif -> the strand); a beck from the east massif north out of the
//     patch toward the Isa; the Elder's head (a spring under a rock on the south flank -> out south-east, layout 455,662).
//   no bridges (no road crosses water here).
// Loop: surf, the becks' flow, smoke, a cloud shadow, ravens over the gate, gulls, a longship rowing down the strand.

export const FRAMES = 16;

const UW = 240, UH = 160, S = 4, PW = UW * S, PH = UH * S, MB = 48, GH = PH + MB;
const KP = 0.42;                                     // screen lift a pixel of height
const U = (v) => v * S;

// ---------- noise ----------
const hash = (x, y, s = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const vnoise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y, s = 0, o = 4) => { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; } return t / n; };
const ridged = (x, y, s) => 1 - Math.abs(2 * fbm(x, y, s, 4) - 1);
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bay = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---------- colour ----------
const hx = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RP = (a) => a.map(hx);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const pick = (ramp, t, x, y, dz = 0.55) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(cl(t) * (ramp.length - 1) + 0.5 + (bay(x, y) - 0.5) * dz)))];

const SNOW = RP(["#5c6497", "#7884b6", "#9aa7d2", "#bdc8e6", "#dde5f3", "#f4f8fd"]);
const ROCK = RP(["#2b2735", "#423b4a", "#5b5260", "#776c74", "#978a8e"]);
const ICE = RP(["#4f80ab", "#78a6c9", "#a2c7df", "#c9e1ee", "#e9f4fa"]);
const GRAV = RP(["#45414a", "#5f5960", "#7c7474", "#9c938c", "#b8afa4"]);
const SEA = RP(["#0f1d31", "#142a43", "#1b3a58", "#24506f", "#356c88", "#5690a8", "#86b7c4"]);
const MILK = RP(["#2f6c79", "#3f8590", "#5aa0a4", "#7dbab6", "#a8d4cc", "#d2ece6"]);
const roadPts = () => catmull(ROADP, false, 6);
const ROAD = RP(["#6d6f90", "#8587a6", "#9ea1bc", "#b8bbd0", "#d0d3e2"]);
const FLOE = RP(["#6e8fb2", "#a9c3da", "#d3e3f0", "#eef5fb", "#ffffff"]);
const INK = hx("#1a1626");
const SNOW3 = [SNOW[1], SNOW[3], SNOW[5]], ROCK3 = [ROCK[1], ROCK[2], ROCK[4]], ICE3 = [ICE[1], ICE[2], ICE[3]], GRAV2 = [GRAV[2], GRAV[3]];
const SEAB = [SEA[5], SEA[3], SEA[2], SEA[1]], SHELF = hx("#3f8c9c");
const STOPC = RP(["#8c97c2", "#a6b1d6"]), YARDC = RP(["#7f88a8", "#979fbb"]);
const OGIVES = [];   // filled once the glacier's length is known
const CREV = [[0.17, -0.32], [0.2, 0.22], [0.23, -0.04], [0.5, 0.42], [0.54, 0.12], [0.91, -0.24], [0.94, 0.26], [0.965, 0.0]];
const WARM = hx("#ffc864"), WARM2 = hx("#ff9a3c");

// ---------- the sun ----------
const SUNS = {
  noon: { L: [-0.75, -0.38, 1.2], dir: [-0.6, -0.8], tan: 1.25, warm: 0, lit: hx("#ffffff"), shade: hx("#5a5c9c"), long: 0.35 },
  golden: { L: [-0.95, -0.18, 0.42], dir: [-0.98, -0.2], tan: 0.3, warm: 1, lit: hx("#ffcc96"), shade: hx("#5a4a92"), long: 2.6 },
  sunrise: { L: [0.95, -0.2, 0.46], dir: [0.98, -0.2], tan: 0.34, warm: 1, lit: hx("#ffc2bc"), shade: hx("#4e5aa2"), long: 2.3 },
};

// ---------- geometry (units, patch-local; L's (448,64) is 0,0) ----------
const catmull = (pts, closed, step = 8) => {
  const n = pts.length, out = [], P = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < step; k++) {
      const t = k / step, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
};

// the Greyfells' coast: the Western Ocean on the west, Frostwake Strand under a low shelf, the Greenwood's coast turning
// away south-west below the fells' foot (layout-final's 232,580 -> 12,86 here)
const COAST = [[-30, 104], [-14, 99], [0, 94], [9, 89], [15, 81], [22, 71], [28, 60], [29, 51], [25, 43], [20, 36], [16, 29],
  [14, 22], [15, 14], [14, 4], [10, -4], [12, -20], [262, -20], [262, 210], [-30, 210]];
const ISLES = [{ x: 5, y: 31, r: 1.9 }, { x: 8, y: 17, r: 1.2 }, { x: 2, y: 62, r: 2.6 }, { x: 13, y: 76, r: 1.0 }, { x: -1, y: 46, r: 1.5 }, { x: 4, y: 8, r: 0.9 }];
// the Greyfells (fix pass): separate fells in two staggered ranks, each a cone (lit west face, shaded east face, a
// snowcap, a foot), deep saddles between them where the low ground shows through; the crest wanders 76..97.
// x, y: summit; r: foot radius; h: height; s: seed for its lobes. E and F are the Ravengate's shoulders.
const PEAKS = [
  { x: 12, y: 96, r: 16, h: 80, s: 1 }, { x: 36, y: 80, r: 20, h: 120, s: 2 }, { x: 60, y: 97, r: 16, h: 92, s: 3 },
  { x: 84, y: 79, r: 18, h: 110, s: 4 }, { x: 101, y: 92, r: 10, h: 58, s: 5 }, { x: 132, y: 91, r: 11, h: 64, s: 6 },
  { x: 153, y: 77, r: 20, h: 140, s: 7 }, { x: 177, y: 98, r: 16, h: 94, s: 8 }, { x: 205, y: 79, r: 22, h: 152, s: 9 },
  { x: 234, y: 96, r: 17, h: 100, s: 10 },
  { x: 193, y: 133, r: 10, h: 28, s: 11 },                         // the Warrens' knoll, dug through
];
// the spurs the corries sit on, and a low hill in the north
const RIDGES = [
  { p: [[44, 78], [51, 71], [49, 62]], w: 10, h: 26 },
  { p: [[200, 76], [200, 70], [197, 60]], w: 10, h: 28 },
  { p: [[150, 10], [180, 4], [222, -4]], w: 12, h: 26 },
];
const RIDGE_Y = 88;                                               // the border along the crest (layout's RIDGE, y 580-582)
// becks: each springs from a small corrie on a north face (src: cx, cy, rx, ry) and runs to the sea or out of the patch
const BECKS = [
  { p: [[50, 66], [44, 60], [38, 54], [33, 49], [28, 45], [23.5, 41.6], [21, 40.5]], src: [52, 65, 3.2, 1.8] },   // Frostwake Beck, to the strand
  { p: [[193.5, 66], [189, 58], [184, 48], [180, 36], [177, 22], [178, 8], [180, -8]], src: [195.5, 67, 3.4, 1.9] },  // on north to the Isa
];
// the Elder's head: a spring under a rock on the south flank, out of the patch to the south-east
const ELDER = [[205.5, 106.5], [209, 111], [213, 118], [219, 126], [226, 135], [233, 144], [240, 151], [250, 158]];
const SPRING = [205.5, 106];
const CORRIES = BECKS.map(({ src: [cx0, cy0, rx, ry], p }) => {
  const [lx, ly] = p[0], [bx, by] = p[1], dl = Math.hypot(bx - lx, by - ly) || 1, dx = (bx - lx) / dl, dy = (by - ly) / dl, R = rx * 0.95;
  return { cx: lx - dx * R, cy: ly - dy * R, rx: R, ry: ry * 1.25, dx, dy, lx, ly };
});
// the road: up from the Greenwood (toward Cinderholt) through the Darkholt, over the Ravengate and down to Frostwake;
// a branch east to the Warrens
const ROADP = [[98, 172], [101, 160], [106, 148], [110, 134], [114, 120], [116, 104], [116, 88], [113, 74], [104, 60],
  [90, 47], [74, 37], [60, 26], [46, 16], [38, 11], [34, -2], [32, -12]];
const BRANCH = [[110, 134], [122, 137.5], [140, 139], [160, 138], [174, 136.5], [180, 136]];
const STOPS = [[38, 11], [180, 136]];                              // Frostwake (Rime) and the Warrens (gw5)
const GATE = [116, 88];                                           // the Ravengate
const VYARD = { x: 26, y: 20, rx: 9, ry: 5 };                      // Frostwake's yard
const OYARD = { x: 99, y: 69, rx: 6, ry: 3.5 };                    // the clan's watch camp under the pass
const CLEARING = { x: 114, y: 123, rx: 15, ry: 10 };               // the woodcutters' hamlet in the Darkholt
const SHINGLE = { x: 14.5, y: 28, rx: 2.6, ry: 7 };
const WOODS = [                                                    // k: "spruce" north, "oak" south
  { x: 140, y: 24, rx: 86, ry: 26, d: 0.78, k: "spruce" }, { x: 70, y: 62, rx: 20, ry: 10, d: 0.55, k: "spruce" },
  { x: 106, y: 140, rx: 76, ry: 28, d: 0.95, k: "oak" }, { x: 218, y: 142, rx: 28, ry: 16, d: 0.85, k: "oak" },
  { x: 24, y: 128, rx: 26, ry: 30, d: 0.8, k: "oak" },
];
// a wood's reach at (ux, uy) (units): < 1 inside. Oak woods (fix pass) get a ragged north edge, bays and tongues,
// and outlying clumps beyond it.
const woodE = (w, ux, uy) => {
  let e = ((ux - w.x) / w.rx) ** 2 + ((uy - w.y) / w.ry) ** 2 + (fbm(ux / 4.5, uy / 4.5, 50) - 0.5) * 0.9;
  if (w.k !== "oak") return e;
  const north = sstep(w.y, w.y - w.ry, uy);
  e += (fbm(ux / 9, uy / 6, 57) - 0.5) * 4.2 * north + (fbm(ux / 2.5, uy / 2.5, 59) - 0.5) * 0.5 * north;
  if (e > 1 && e < 2.8 && fbm(ux / 2.4, uy / 2.4, 58) > 0.6 + (e - 1) * 0.08) return 0.85;   // an outlying clump
  return e;
};
const inEll = (E, ux, uy, k = 1) => ((ux - E.x) / E.rx) ** 2 + ((uy - E.y) / E.ry) ** 2 < k;
// how far into the Greenwood's warmth a place lies: 0 the Rime's snow, 1 the Greenwood; the line wanders in fingers
const warmthAt = (x, y) => sstep(RIDGE_Y - 6, RIDGE_Y + 40, y / S + (fbm(x / 26, y / 70, 7) - 0.5) * 60 + (fbm(x / 60, y / 60, 9) - 0.5) * 14 + (fbm(x / 10, y / 10, 8) - 0.5) * 6);
const isleA = (s, k) => s.a ?? (0.15 + (k % 3) * 0.15);
const isleIn = (s, k, x, y) => {
  const a = isleA(s, k), ca = Math.cos(a), sa = Math.sin(a), dx = x - U(s.x), dy = (y - U(s.y)) * 1.2, R = U(s.r);
  let u = dx * ca + dy * sa; const v = -dx * sa + dy * ca, th = Math.atan2(v, u);
  u = u > 0 ? u / 1.7 : u / 0.95;
  const vv = v * (u > 0 ? 1 + u / (R * 1.4) : 1);
  const lob = 1 + 0.2 * Math.sin(2 * th + k * 1.7) + 0.07 * Math.sin(3 * th + k * 2.9) + 0.1 * Math.sin(5 * th + k * 0.8) + 0.06 * Math.sin(7 * th + k * 2.3);
  return Math.hypot(u, vv) < R * lob + ((fbm(x / 7, y / 7, 9) - 0.5) * 9 + (fbm(x / 3, y / 3, 19) - 0.5) * 3) * Math.max(0.5, Math.min(1, R / U(3)));
};
// every building's footprint (units: x, y of its base centre, half width, depth back) for the road test
const FOOT = [];

const pathInfo = (pts) => {
  const P = pts.map(([x, y]) => [U(x), U(y)]); const len = [0];
  for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, len, L: len[len.length - 1] };
};
const near = (pi, x, y) => {
  let best = 1e9, s = 0, side = 0;
  const { P, len } = pi;
  for (let i = 0; i + 1 < P.length; i++) {
    const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
    const t = cl(((x - a[0]) * dx + (y - a[1]) * dy) / l), px = a[0] + t * dx, py = a[1] + t * dy;
    const d = Math.hypot(x - px, y - py);
    if (d < best) { best = d; s = len[i] + t * Math.sqrt(l); side = Math.sign(dx * (y - a[1]) - dy * (x - a[0])); }
  }
  return { d: best, s, t: s / pi.L, side };
};

// distance field (chamfer): distance from every pixel to the nearest pixel where m == v
const distTo = (m, w, h, v) => {
  const d = new Float32Array(w * h), INF = 1e6;
  for (let i = 0; i < w * h; i++) d[i] = m[i] === v ? 0 : INF;
  const D = 1.4142;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v0 = d[i]; if (!v0) continue;
    if (x > 0) v0 = Math.min(v0, d[i - 1] + 1);
    if (y > 0) { v0 = Math.min(v0, d[i - w] + 1); if (x > 0) v0 = Math.min(v0, d[i - w - 1] + D); if (x < w - 1) v0 = Math.min(v0, d[i - w + 1] + D); }
    d[i] = v0;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let v0 = d[i]; if (!v0) continue;
    if (x < w - 1) v0 = Math.min(v0, d[i + 1] + 1);
    if (y < h - 1) { v0 = Math.min(v0, d[i + w] + 1); if (x < w - 1) v0 = Math.min(v0, d[i + w + 1] + D); if (x > 0) v0 = Math.min(v0, d[i + w - 1] + D); }
    d[i] = v0;
  }
  return d;
};

// ---------- the world (sun-independent), built once ----------
const M = { SEA: 0, LAKE: 1, RIVER: 2, SNOW: 3, ROCK: 4, GRAV: 5, ICE: 6, ROAD: 7, CLEAR: 8, FAST: 9, FLOE: 10, FAN: 11, YARD: 12, SHING: 13,
  FELL: 14, GRASS: 15, WOODF: 16, CLEARG: 17, WET: 18 };
let WORLD = null;
function buildWorld() {
  const N = PW * GH;
  // 1. land mask from the smoothed coast, then roughened
  const cv = document.createElement("canvas"); cv.width = PW; cv.height = GH;
  const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.beginPath();
  catmull(COAST, true, 10).forEach(([x, y], i) => (i ? c.lineTo(U(x), U(y)) : c.moveTo(U(x), U(y)))); c.closePath(); c.fill();
  const raw = c.getImageData(0, 0, PW, GH).data; const m0 = new Uint8Array(N);
  for (let i = 0; i < N; i++) m0[i] = raw[i * 4] > 127 ? 1 : 0;
  const din = distTo(m0, PW, GH, 0), dout = distTo(m0, PW, GH, 1);
  const land = new Uint8Array(N), isl = new Uint8Array(N), isk = new Int16Array(N).fill(-1);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, sd = m0[i] ? din[i] : -dout[i];
    const n = (fbm(x / 22, y / 22, 3) - 0.5) * 14 + (fbm(x / 6, y / 6, 4) - 0.5) * 4;
    let l = sd + n > 0;
    if (!l) for (let k = 0; k < ISLES.length; k++) if (isleIn(ISLES[k], k, x, y)) { l = true; isl[i] = 1; isk[i] = k; break; }
    land[i] = l ? 1 : 0;
  }
  const dL = distTo(land, PW, GH, 0), dW = distTo(land, PW, GH, 1);
  const dI = distTo(isl, PW, GH, 1);
  const fj = new Uint8Array(N);

  // 2. heights (px) and the first materials
  const ridges = RIDGES.map((r) => ({ ...r, pi: pathInfo(r.p) }));
  const road = pathInfo(roadPts()), branch = pathInfo(catmull(BRANCH, false, 6)), elder = pathInfo(catmull(ELDER, false, 4));
  const becks = BECKS.map((b) => pathInfo(catmull(b.p, false, 4)));
  const h = new Float32Array(N), mat = new Uint8Array(N), aux = new Float32Array(N), aux2 = new Float32Array(N), gwid = new Float32Array(N), warm = new Float32Array(N), pk = new Float32Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, ux = x / S, uy = y / S; warm[i] = warmthAt(x, y);
    if (!land[i]) { h[i] = 0; mat[i] = M.SEA; continue; }
    const swell = 7 * Math.exp(-(((uy - RIDGE_Y) / 18) ** 2));                     // the land rises under the fells
    let hb = 4 + 5 * sstep(0, U(9), dL[i]) + swell * sstep(0, U(14), dL[i]);
    hb += (fbm(x / 46, y / 46, 5) - 0.5) * 9 + (fbm(x / 14, y / 14, 6) - 0.5) * 2.5;
    let hm = 0;
    for (const r of ridges) {
      const q = near(r.pi, x, y), w = U(r.w); if (q.d > w) continue;
      const k = Math.pow(1 - q.d / w, 1.35) * (0.6 + 0.75 * ridged(x / 34, y / 34, 11)) * (0.5 + 0.5 * fbm(q.s / 90, 2.5, 13 + r.h, 3) + 0.12 * Math.sin(q.t * 9.4 + 1));   // summits and saddles along it
      hm = Math.max(hm, r.h * k);
    }
    let hp = 0;
    for (const P of PEAKS) {
      const dx = ux - P.x, dy = (uy - P.y) * 0.9; if (Math.abs(dx) > P.r * 1.4 || Math.abs(dy) > P.r * 1.4) continue;
      const th = Math.atan2(dy, dx), R = P.r * (1 + 0.16 * Math.sin(3 * th + P.s * 1.7) + 0.09 * Math.sin(5 * th + P.s * 2.3) + 0.05 * Math.sin(8 * th + P.s));
      const d = Math.hypot(dx, dy) / R + (fbm(x / 9, y / 9, 90 + P.s) - 0.5) * 0.16; if (d >= 1) continue;
      const k = Math.pow(1 - d, 1.15) * (0.82 + 0.32 * ridged(x / 13, y / 13, 91 + P.s) * d + 0.18 * (1 - d));   // spurs and gullies, a gentle foot
      if (P.h * k > hp) { hp = P.h * k; pk[i] = P.h; }
    }
    hm = Math.max(hm, hp);
    let H = Math.max(hb, hm + hb * 0.25);
    // the low ground between the fells' feet runs green up toward the crest (meadow and wood fingers)
    warm[i] = Math.min(1, warm[i] + 0.4 * sstep(26, 8, hm) * sstep(0.12, 0.4, warm[i]) * Math.exp(-(((uy - RIDGE_Y - 12) / 12) ** 2)));   // only lengthens the warm fingers
    H += (ridged(x / 40, y / 40, 12) - 0.55) * Math.min(8, H * 0.14);
    // the road's country: low and even, climbing to the saddle at the gate
    const r = near(road, x, y), rb = near(branch, x, y), rd = Math.min(r.d, rb.d);
    const T = 6 + 14 * Math.exp(-(((uy - RIDGE_Y) / 15) ** 2));
    const RR = U(12 - 6 * Math.exp(-(((uy - RIDGE_Y) / 10) ** 2)));                // the pass: a narrow cut between the shoulders
    if (rd < RR) H = H + (Math.min(H, T + Math.max(0, rd - U(2)) * 0.5) - H) * sstep(RR, U(2), rd);
    for (const [sx, sy] of STOPS) { const d = Math.hypot(x - U(sx), y - U(sy)); if (d < U(8)) H = H + (Math.min(H, 6) - H) * sstep(U(8), U(5), d); }
    for (const E of [VYARD, OYARD, CLEARING]) { const e = ((ux - E.x) / (E.rx + 3)) ** 2 + ((uy - E.y) / (E.ry + 3)) ** 2; if (e < 1) H = H + (Math.min(H, E === OYARD ? 9 : 6) - H) * sstep(1, 0.6, e); }
    // streams cut down a little
    let wet = false;
    { const q = near(elder, x, y), ew = U(0.35 + 0.75 * q.t); if (q.d < ew + U(3)) H -= 2.5 * sstep(ew + U(3), ew, q.d);
      if (q.d < ew + (fbm(x / 4, y / 4, 22) - 0.5) * 1.6) { mat[i] = M.RIVER; aux[i] = q.s; aux2[i] = q.d / ew; wet = true; } }
    if (!wet) for (const b of becks) { const q = near(b, x, y), bw = U(0.4 + 0.75 * q.t); if (q.d < bw + U(3)) H -= 3 * sstep(bw + U(3), bw, q.d);
      if (q.d < bw) { mat[i] = M.RIVER; aux[i] = q.s + 5000; aux2[i] = q.d / bw; wet = true; break; } }
    h[i] = Math.max(0.5, H);
    if (wet) continue;
    // the corries the becks spring from: a lobed bowl lying down the slope, ice in it, a rock rim, the lip the beck leaves by
    let done = false;
    for (let k = 0; k < CORRIES.length; k++) { const C = CORRIES[k], du = ux - C.cx, dv = uy - C.cy;
      const u = du * C.dx + dv * C.dy, v = -du * C.dy + dv * C.dx, th = Math.atan2(v / C.ry, u / C.rx);
      const lob = 1 + 0.16 * Math.sin(2 * th + k * 1.9) + 0.1 * Math.sin(3 * th + k * 0.7) + 0.06 * Math.sin(5 * th + k * 2.6);
      const tw = u > 0 ? 1 + 0.9 * u / C.rx : 1;
      const e = Math.hypot(u / C.rx, v * tw / C.ry) / lob + (fbm(x / 5, y / 5, 24) - 0.5) * 0.3 + (fbm(x / 2.5, y / 2.5, 28) - 0.5) * 0.22;
      const lipD = Math.hypot(ux - C.lx, uy - C.ly);
      if (lipD < 0.55) { mat[i] = M.RIVER; aux[i] = 5000; aux2[i] = lipD / 0.55; done = true; break; }
      if (e < 1) { mat[i] = M.ICE; aux[i] = 9 + e; aux2[i] = v / C.ry - u / C.rx * 0.35 + (k % 2 ? 0.2 : -0.2); h[i] += 2; done = true; break; }
      if (e < 1.38 + (u < 0 ? 0.25 : 0) && (u < C.rx * 0.35 || lipD < 1.4) && fbm(x / 3, y / 3, 25) > (lipD < 1.4 ? 0.2 : 0.38)) { mat[i] = M.ROCK; done = true; break; } }
    if (done) continue;
    // the spring: wet green ground round it
    { const d = Math.hypot(ux - SPRING[0], (uy - SPRING[1]) * 1.3) + (fbm(x / 4, y / 4, 23) - 0.5) * 2.2; if (d < 3.4) { mat[i] = M.WET; continue; } }
    // snow grades to fell to meadow: snow all over the Rime side, lying only high (and in hollows) toward the Greenwood
    const wv = warm[i], hs = 24 + 58 * wv + (fbm(x / 16, y / 16, 70) - 0.5) * 14;
    if (wv < 0.18 || H > hs) mat[i] = M.SNOW;
    else if (wv < 0.56 && fbm(x / 20, y / 20, 72) > 0.4 + wv) mat[i] = M.SNOW;                        // snow patches lying on the fell
    else mat[i] = wv < 0.7 + (fbm(x / 26, y / 26, 73) - 0.5) * 0.4 ? M.FELL : M.GRASS;
  }
  const slope = new Float32Array(N);
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < PW - 1; x++) { const i = y * PW + x; slope[i] = Math.hypot(h[i + 1] - h[i - 1], h[i + PW] - h[i - PW]) / 2; }
  // 3. rock on the steeps, the shore, the woods' floor, yards, clearings, the road
  const OPEN = (m) => m === M.SNOW || m === M.FELL || m === M.GRASS;
  const mat0 = mat.slice();
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x; if (!OPEN(mat[i])) continue;
    const ux = x / S, uy = y / S, n = fbm(x / 10, y / 10, 31), gul = ridged(x / 9, y / 26, 35);
    if (h[i] > 12 && !(pk[i] && pk[i] < 40) && (slope[i] > 0.95 + (n - 0.5) * 0.7 || (slope[i] > 0.5 && gul > 0.86))) mat[i] = M.ROCK;
    else if (dL[i] < 5 + n * 5 && h[i] < 9) { mat[i] = M.GRAV; mat0[i] = M.GRAV; }
    else if (dL[i] < 4 && h[i] >= 9) mat[i] = M.ROCK;
    if (mat[i] === M.GRASS || mat[i] === M.FELL) for (const w of WOODS) if (w.k === "oak") {
      const e = woodE(w, ux, uy);
      if (e < 0.92 && warm[i] > 0.5) { mat[i] = M.WOODF; mat0[i] = M.WOODF; }
    }
    { const se = ((ux - SHINGLE.x) / SHINGLE.rx) ** 2 + ((uy - SHINGLE.y) / SHINGLE.ry) ** 2 + (fbm(x / 6, y / 6, 39) - 0.5) * 0.6; if (se < 1) { mat[i] = M.SHING; mat0[i] = M.SHING; } }
    for (const E of [VYARD, OYARD]) { const ye = ((ux - E.x) / E.rx) ** 2 + ((uy - E.y) / E.ry) ** 2 + (fbm(x / 26, y / 26, 37) - 0.5) * 1.3 + (fbm(x / 7, y / 7, 38) - 0.5) * 0.5;
      if (ye < 0.62 || (ye < 1 && bay(x, y) > (ye - 0.62) / 0.38)) { mat[i] = M.YARD; mat0[i] = M.YARD; } }
    { const ce = ((ux - CLEARING.x) / CLEARING.rx) ** 2 + ((uy - CLEARING.y) / CLEARING.ry) ** 2 + (fbm(x / 20, y / 20, 40) - 0.5) * 0.8 + (fbm(x / 6, y / 6, 41) - 0.5) * 0.3;
      if (ce < 1) { mat[i] = M.GRASS; mat0[i] = M.GRASS; } }
    const r = near(road, x, y), rb = near(branch, x, y), q = r.d <= rb.d ? r : rb;
    if (q.d < 6.2 + (fbm(x / 30, y / 30, 33) - 0.5) * 0.8) { mat[i] = M.ROAD; mat0[i] = M.ROAD; aux[i] = q.d; aux2[i] = q.s + (q === rb ? 9000 : 0); }
    STOPS.forEach(([sx, sy], k) => {
      const d = Math.hypot(x - U(sx), (y - U(sy)) * 1.15) + (fbm(x / 7, y / 7, 34) - 0.5) * 12 + (hash(x >> 2, y >> 2, 35) - 0.5) * 4;
      if (d < 22 && mat[i] !== M.ROAD) { mat[i] = k === 0 ? M.CLEAR : M.CLEARG; mat0[i] = mat[i]; aux[i] = d / 22; }
    });
  }
  // rock in a few big faces: a majority filter over the steep mask (no specks)
  { const R0 = 7, ii = new Float32Array((PW + 1) * (GH + 1));
    for (let y = 0; y < GH; y++) { let row = 0; for (let x = 0; x < PW; x++) { row += mat[y * PW + x] === M.ROCK ? 1 : 0; ii[(y + 1) * (PW + 1) + x + 1] = ii[y * (PW + 1) + x + 1] + row; } }
    const box = (x0, y0, x1, y1) => ii[y1 * (PW + 1) + x1] - ii[y0 * (PW + 1) + x1] - ii[y1 * (PW + 1) + x0] + ii[y0 * (PW + 1) + x0];
    for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
      const i = y * PW + x, m = mat[i]; if (m !== M.ROCK && !OPEN(mat0[i])) continue;
      if (m === M.ROCK && !OPEN(mat0[i])) continue;                  // a corrie's rim stays rock
      const x0 = Math.max(0, x - R0), y0 = Math.max(0, y - R0), x1 = Math.min(PW, x + R0 + 1), y1 = Math.min(GH, y + R0 + 1);
      mat[i] = box(x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0)) > 0.5 ? M.ROCK : mat0[i];
    } }
  // brash and floes off the north strand, thinning south
  const floe = new Int32Array(N).fill(-1), crack = new Uint8Array(N);
  const vor = (x, y, C, sd) => {
    const cx0 = Math.floor(x / C), cy0 = Math.floor(y / C); let d1 = 1e9, d2 = 1e9, id = 0;
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const cx = cx0 + k, cy = cy0 + j, sx = (cx + 0.15 + hash(cx, cy, sd) * 0.7) * C, sy = (cy + 0.15 + hash(cx, cy, sd + 1) * 0.7) * C;
      const d = Math.abs(x - sx) + Math.abs(y - sy) * 0.9 + Math.max(Math.abs(x - sx), Math.abs(y - sy)) * 0.6;
      if (d < d1) { d2 = d1; d1 = d; id = cy * 4096 + cx + sd * 1e6; } else if (d < d2) d2 = d;
    }
    return [d1, d2, id];
  };
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x; if (land[i]) continue;
    const uy = y / S, dens = sstep(52, 0, uy) * (0.25 + 0.75 * fbm(x / 60, y / 50, 44)) * sstep(14, 36, dW[i]);
    if (dens < 0.12) continue;
    const zone = dens > 0.55 ? 1 : 0;
    const wx = x + (fbm(x / 26, y / 26, 47) - 0.5) * 10, wy = y + (fbm(x / 26, y / 26, 48) - 0.5) * 10, C = zone ? 20 : 7;
    const [d1, d2, id] = vor(wx, wy, C, 39 + zone * 3);
    const keep = zone ? hash(id, 7, 45) < 0.3 + dens * 0.5 : hash(id, 7, 45) < dens * 1.3;
    const shrink = zone ? 0 : hash(id, 3, 49) * C * 0.45;
    if (keep && d2 - d1 > (zone ? 12 : 3) + shrink) { mat[i] = M.FLOE; floe[i] = id; aux[i] = zone; }
  }
  // trees: spruce on the Rime side, pines on the fell, broadleaf crowns in the Greenwood
  const trees = [];
  for (const w of WOODS) for (let gy0 = w.y - w.ry * 1.5; gy0 < w.y + w.ry * 1.5; gy0 += 1.0) for (let gx0 = w.x - w.rx * 1.3; gx0 < w.x + w.rx * 1.3; gx0 += 1.3) {
    const k = Math.round(gx0 * 31 + gy0 * 97), tx = gx0 + (hash(k, 1, 51) - 0.5) * 1.1, ty = gy0 + (hash(k, 2, 52) - 0.5) * 0.9;
    const e = woodE(w, tx, ty);
    if (e < 1 && hash(k, 3, 53) < w.d * (e < 0.6 ? 1 : 0.7)) trees.push([tx, ty, k]);
  }
  for (let k = 0; k < 260; k++) {                                   // copses and strays on the fell and the strand's shelf
    const cx = hash(k, 1, 54) * UW, cy = hash(k, 2, 55) * 166, n = 1 + Math.floor(hash(k, 3, 56) * 4);
    for (let j = 0; j < n; j++) trees.push([cx + (hash(k, j, 57) - 0.5) * 6, cy + (hash(k, j, 58) - 0.5) * 4, k * 9 + j]);
  }
  const clearOf = (tx, ty) => {
    if (near(road, U(tx), U(ty)).d < U(3) || near(branch, U(tx), U(ty)).d < U(3)) return false;
    for (const [sx, sy] of STOPS) if (Math.hypot(tx - sx, ty - sy) < 8.5) return false;
    if (inEll(VYARD, tx, ty, 2.6) || inEll(OYARD, tx, ty, 2.2) || inEll(CLEARING, tx, ty, 1.15)) return false;
    if (Math.hypot(tx - GATE[0], (ty - GATE[1]) * 1.4) < 22) return false;              // the gate and its walls stand clear
    if (Math.hypot(tx - 188, ty - 133) < 12 || Math.hypot(tx - SPRING[0], ty - SPRING[1]) < 4) return false;   // the Warrens' bank, the spring
    return true;
  };
  const okTree = (tx, ty) => {
    const x = Math.round(U(tx)), y = Math.round(U(ty)); if (x < 2 || x >= PW - 2 || y < 4 || y >= GH - 2) return null;
    const i = y * PW + x, m = mat[i];
    if (slope[i] > 0.55 || h[i] > 46 || !clearOf(tx, ty)) return null;
    if (m === M.SNOW) return warm[i] < 0.5 ? "spruce" : "pine";
    if (m === M.FELL) return hash(x, y, 60) < 0.35 ? "pine" : null;
    if (m === M.GRASS || m === M.WOODF) return warm[i] < 0.62 && hash(x, y, 61) < 0.5 ? "pine" : "oak";
    return null;
  };
  const TREES = [];
  for (const [x, y, s] of trees) { const k = okTree(x, y); if (k) TREES.push({ x: Math.round(U(x)), y: Math.round(U(y)), s, k, sz: 8 + Math.floor(hash(s, 0, 59) * 5) }); }
  WORLD = { fj, land, dL, dW, dI, isk, h, mat, aux, aux2, gwid, floe, crack, slope, TREES, warm, pk };
  return WORLD;
}

// ---------- sprites (outline C: the tinted one-pixel line) ----------
const spr = (w, h) => ({ w, h, c: new Array(w * h).fill(null) });
const put = (s, x, y, col) => { if (x >= 0 && y >= 0 && x < s.w && y < s.h && col) s.c[y * s.w + x] = col; };
const rect = (s, x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(s, x + i, y + j, col); };
const outline = (s, tint = INK) => {                         // grow by one, tinted by the neighbour's darkened colour
  const o = spr(s.w + 2, s.h + 2);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.c[(y + 1) * o.w + x + 1] = s.c[y * s.w + x];
  const src = o.c.slice();
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    if (src[y * o.w + x]) continue; let nb = null;
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < o.w && yy < o.h && src[yy * o.w + xx]) { nb = src[yy * o.w + xx]; break; } }
    if (nb) o.c[y * o.w + x] = mix(mix(nb, INK, 0.72), tint, 0.25);
  }
  return o;
};
const flipS = (s) => { const o = spr(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.c[y * s.w + x] = s.c[y * s.w + s.w - 1 - x]; return o; };

const SPR_G = RP(["#152b28", "#1f3d36", "#2c5446", "#3e6e56"]), SN = hx("#f3f7fc"), SNS = hx("#b3c0dc"), TRUNK = hx("#4a3424");
function spruce(hg, seed) {
  const w = Math.max(5, Math.round(hg * 0.62) | 1), s = spr(w, hg + 1), cx = (w - 1) / 2, fh = hg - 1, tl = 3;
  for (let r = 0; r < fh; r++) {
    const tier = (r % tl + 1) / tl, hw = Math.max(0.5, (0.32 * tier + 0.68 * (r + 1) / fh) * (w / 2));
    for (let x = 0; x < w; x++) {
      const dx = x - cx; if (Math.abs(dx) > hw) continue;
      const side = dx / Math.max(1, hw);
      let col = side < -0.35 ? SPR_G[3] : side < 0.2 ? SPR_G[2] : SPR_G[1];
      if (r % tl === 0 || (r % tl === 1 && side < -0.1)) col = side < 0.25 ? SN : SNS;          // snow on each tier
      if (r === 0) col = SN;
      if (r % tl === tl - 1 && Math.abs(dx) > hw - 1) col = SPR_G[0];                         // the tier's dark hem
      if (hash(x, r, seed) < 0.08 && col !== SN) col = SNS;
      put(s, x, r, col);
    }
  }
  put(s, Math.round(cx), fh, TRUNK);
  return outline(s, hx("#20304a"));
}
const TIMBER = RP(["#3a2619", "#553823", "#74503a", "#94704e"]);
function longhouse(lit, W0 = 40, H0 = 16) {                   // 40 x 16 (the hall) or smaller: a bowed ridge, snow on the west slope, the east dark
  const s = spr(W0, H0), RL = hx("#c9d3ea"), RD = hx("#8d97c0"), RDD = hx("#6c7099"), k = H0 / 16;
  const eave = Math.round(9 * k), base = H0 - 1;
  for (let x = 0; x < W0; x++) {
    const u = (x - (W0 - 1) / 2) / ((W0 - 1) / 2), ridge = Math.round(1 + 2.2 * k * u * u);   // the ridge bows down to each end
    for (let y = ridge; y <= eave; y++) {
      if ((x === 0 || x === W0 - 1) && y < ridge + 2) continue;
      let c = x < W0 * 0.5 ? (y < (ridge + eave) / 2 ? SN : RL) : (y < (ridge + eave) / 2 ? RL : RD);   // west half lit, east half shaded
      if (x > W0 - 6) c = RD; if (x > W0 - 3) c = RDD;                                         // the east hip, dark
      if (y === ridge) c = x < W0 - 6 ? hx("#ffffff") : RL;                                    // the 1-px ridge
      if (y === eave) c = RDD;                                                                 // the eave's shadow line
      put(s, x, y, c);
    }
  }
  for (let y = eave + 1; y < base; y++) for (let x = 1; x < W0 - 1; x++) put(s, x, y, x > W0 - 8 ? TIMBER[1] : x % 4 === 0 ? TIMBER[1] : TIMBER[2]);
  const dx = Math.round(W0 / 2) - 1, dh = base - eave - 1;
  rect(s, dx, eave + 2, 2, dh - 1, lit ? WARM : hx("#2a1a14")); if (lit) { put(s, dx, eave + 2, WARM2); }     // the 2-px doorway glow
  for (const wx of [Math.round(W0 * 0.2), Math.round(W0 * 0.75)]) { rect(s, wx, eave + 2, 2, 2, lit ? WARM : TIMBER[0]); if (lit) put(s, wx + 2, eave + 3, WARM2); }
  for (let x = 1; x < W0 - 1; x++) put(s, x, base, TIMBER[0]);
  put(s, 0, 1, TIMBER[3]); put(s, 1, 0, TIMBER[3]); put(s, W0 - 1, 1, TIMBER[2]); put(s, W0 - 2, 0, TIMBER[2]);   // crossed gable boards
  put(s, Math.round(W0 * 0.64), 2, hx("#3a3044")); put(s, Math.round(W0 * 0.64) + 1, 2, hx("#3a3044"));      // the smoke hole
  return outline(s, hx("#2a2440"));
}
function boatshed(w = 18) {                                     // a long low roof to the ground, its open end west with a prow in the dark
  const s = spr(w, 9), RL = hx("#c9d3ea"), RD = hx("#8d97c0");
  for (let x = 0; x < w; x++) for (let y = 0; y < 7; y++) put(s, x, y, y === 0 ? hx("#ffffff") : y < 3 ? SN : y < 6 ? RL : RD);
  for (let x = 0; x < w; x++) { put(s, x, 7, TIMBER[1]); put(s, x, 8, TIMBER[0]); }
  rect(s, 0, 3, 3, 6, hx("#1c1420")); put(s, 1, 5, TIMBER[3]); put(s, 1, 6, TIMBER[2]); put(s, 2, 7, TIMBER[2]);   // the dark mouth, a prow in it
  for (let y = 1; y < 7; y++) put(s, 3, y, TIMBER[2]);
  return outline(s, hx("#2a2440"));
}
function jetty(L = 22) {                                       // planks laid across, two dark rails, posts standing in the water
  const s = spr(8, L);
  for (let y = 0; y < L; y++) { for (let x = 1; x < 7; x++) put(s, x, y, y % 2 ? TIMBER[2] : x < 4 ? TIMBER[3] : TIMBER[2]); put(s, 1, y, TIMBER[1]); put(s, 6, y, TIMBER[0]); }
  for (let y = 2; y < L; y += 6) { put(s, 0, y, TIMBER[0]); put(s, 7, y, TIMBER[0]); put(s, 0, y + 1, hx("#20303e")); put(s, 7, y + 1, hx("#20303e")); }
  for (let y = 0; y < L; y += 3) put(s, 2 + (y % 2), y, SN);
  return outline(s, hx("#20283e"));
}
function skiff() { const s = spr(12, 4); for (let x = 1; x < 11; x++) { put(s, x, 1, TIMBER[3]); put(s, x, 2, TIMBER[1]); } for (let x = 2; x < 10; x++) put(s, x, 3, TIMBER[0]); put(s, 0, 0, TIMBER[2]); put(s, 11, 0, TIMBER[2]); put(s, 5, 1, TIMBER[0]); return outline(s, hx("#20283e")); }
function wellhead() {                                           // a stone curb under a little snow-capped roof
  const s = spr(7, 8), G = RP(["#4a4658", "#6c6878", "#918c9a", "#b4b0bc"]);
  for (let x = 0; x < 7; x++) put(s, x, 0, x === 0 || x === 6 ? null : SN); for (let x = 0; x < 7; x++) put(s, x, 1, x < 3 ? hx("#c9d3ea") : hx("#8d97c0"));
  for (let y = 2; y < 5; y++) { put(s, 1, y, TIMBER[2]); put(s, 5, y, TIMBER[1]); }
  put(s, 3, 3, TIMBER[0]);
  for (let x = 0; x < 7; x++) { put(s, x, 5, x < 3 ? G[3] : G[2]); put(s, x, 6, x < 3 ? G[2] : G[1]); put(s, x, 7, G[0]); }
  rect(s, 2, 5, 3, 1, hx("#1a2030"));
  return outline(s, hx("#262234"));
}
function boulder() { const s = spr(7, 5), G = RP(["#3a3644", "#5a5464", "#7c7686", "#a29cac"]);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) { if ((y === 0 && (x < 2 || x > 4)) || (y === 1 && (x === 0 || x === 6))) continue; put(s, x, y, y === 0 ? SN : y < 2 && x < 4 ? G[3] : x < 3 ? G[2] : x < 5 ? G[1] : G[0]); }
  return outline(s, hx("#262234")); }
// the jarl's palisade: a ring of stakes round the knoll's top; drawn as a far half and a near half (gate and towers south)
function palisade(near, rx = 58, ry = 24, gate = true, skip = null, shields = null) {   // a ring of stakes; drawn as a far half and a near half (gate and towers south)
  const W0 = rx * 2 + 8, H0 = ry * 2 + 14, s = spr(W0, H0), cx = rx + 4, cy = ry + 11, PH0 = 7, ST = RP(["#2a1c14", "#4a3020", "#6e4c32", "#8e6a48"]);
  for (let k = 0; k < 1200; k++) {
    const a = k / 1200 * Math.PI * 2, sn = Math.sin(a); if ((sn > 0) !== near) continue;
    if (gate && near && Math.abs(a - Math.PI / 2) < 0.08) continue;                            // the gate
    if (skip && a > skip[0] && a < skip[1]) continue;                                          // open on this side
    const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + sn * ry), lit = Math.cos(a) < 0.2;
    for (let j = 0; j < PH0; j++) put(s, x, y - j, j === PH0 - 1 ? (x % 2 ? SN : ST[3]) : x % 2 ? (lit ? ST[2] : ST[1]) : (lit ? ST[3] : ST[2]));   // stakes, pointed, snow on alternate tips
    put(s, x, y - PH0, x % 2 ? null : ST[1]);
    put(s, x, y - 2, ST[0]);                                                                     // the binding rail
  }
  if (shields) shields.forEach((a, k) => {                                                       // round shields hung on the south run
    const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry) - 4, C = [SAILR, hx("#e8c050"), SAILW, hx("#3a5a8a"), SAILR][k % 5];
    for (let j = -1; j <= 1; j++) for (let q = -1; q <= 1; q++) if (Math.abs(j) + Math.abs(q) < 2 || k % 2) put(s, x + q, y + j, C);
    put(s, x, y, hx("#c8a040")); put(s, x - 1, y + 2, ST[0]); put(s, x, y + 2, ST[0]); put(s, x + 1, y + 2, ST[0]);
  });
  if (gate && near) for (const gx of [cx - 6, cx + 4]) {                                         // two gate towers
    for (let y = cy + ry - 15; y <= cy + ry; y++) for (let x = gx; x < gx + 3; x++) put(s, x, y, y < cy + ry - 12 ? SN : x === gx ? ST[3] : ST[1]);
    for (let x = gx - 1; x < gx + 4; x++) put(s, x, cy + ry - 12, ST[0]);
  }
  const o = outline(s, hx("#20182a")); o.cx = cx + 1; o.cy = cy + 1; return o;
}
function gatehouse() {                                         // two 8x12 posts, a lintel with a roof, a banner over the gate
  const s = spr(24, 22), ST = RP(["#2a1c14", "#4a3020", "#6e4c32", "#8e6a48"]);
  for (const px of [0, 16]) for (let y = 10; y < 22; y++) for (let x = px; x < px + 8; x++) put(s, x, y, x === px ? ST[3] : x < px + 4 ? ST[2] : x === px + 7 ? ST[0] : ST[1]);
  for (const px of [0, 16]) for (let x = px; x < px + 8; x++) { put(s, x, 10, SN); if (x % 2) put(s, x, 9, ST[2]); }
  for (let y = 7; y < 11; y++) for (let x = 6; x < 18; x++) put(s, x, y, y === 7 ? SN : y === 10 ? ST[0] : ST[2]);   // the lintel
  for (let y = 11; y < 22; y++) for (let x = 8; x < 16; x++) put(s, x, y, hx("#1c1420"));                            // the dark gateway
  for (let y = 0; y < 7; y++) put(s, 12, y, TIMBER[1]); for (let y = 0; y < 4; y++) for (let x = 13; x < 17; x++) put(s, x, y, y === 1 || y === 2 ? (x < 15 ? SAILW : SAILR) : SAILR);
  return outline(s, hx("#20182a"));
}
function gableX() { const s = spr(5, 5); for (let k = 0; k < 5; k++) { put(s, k, 4 - k, TIMBER[1]); put(s, 4 - k, 4 - k, TIMBER[2]); } put(s, 0, 0, hx("#d8b060")); put(s, 4, 0, hx("#d8b060")); return outline(s, hx("#20182a")); }
function tent(k) {                                             // a hide tent: lit west flank, dark east, snow on the ridge, a dark door
  const s = spr(11, 8), L = hx(k % 2 ? "#b89c74" : "#a88a64"), D = hx("#7a5e42");
  for (let y = 1; y < 8; y++) { const hw = Math.round(y * 0.75); for (let x = 5 - hw; x <= 5 + hw; x++) put(s, x, y, y === 1 ? SN : x < 5 ? L : x === 5 ? hx("#5a4430") : D); }
  put(s, 5, 0, TIMBER[1]); put(s, 4, 0, TIMBER[2]); put(s, 6, 0, TIMBER[2]); rect(s, 4, 5, 2, 3, hx("#241a14"));
  return outline(s, hx("#20182a"));
}
function cookfire() { const s = spr(5, 3); for (let x = 0; x < 5; x++) put(s, x, 2, x % 2 ? hx("#5a5664") : hx("#3a3644")); put(s, 2, 1, WARM2); put(s, 2, 0, WARM); put(s, 1, 1, WARM); return outline(s, hx("#20182a")); }
function watchtower() {                                        // a timber tower: four legs, a roofed platform, a banner on top
  const s = spr(11, 34), RD = hx("#8d97c0");
  for (let y = 12; y < 34; y++) { put(s, 2, y, TIMBER[2]); put(s, 8, y, TIMBER[1]); if (y % 6 === 0) for (let x = 3; x < 8; x++) put(s, x, y + ((x + y) % 2), TIMBER[0]); }
  for (let y = 8; y < 12; y++) for (let x = 1; x < 10; x++) put(s, x, y, y === 8 ? TIMBER[3] : x < 5 ? TIMBER[2] : TIMBER[1]);
  for (let y = 4; y < 8; y++) for (let x = 0; x < 11; x++) { if (y === 4 && (x < 2 || x > 8)) continue; put(s, x, y, y < 6 ? SN : x < 5 ? hx("#c9d3ea") : RD); }
  for (let y = 0; y < 4; y++) put(s, 5, y, TIMBER[1]); for (let y = 0; y < 2; y++) for (let x = 6; x < 9; x++) put(s, x, y, SAILR);
  put(s, 4, 10, WARM);
  return outline(s, hx("#20182a"));
}
function banner(k) {                                           // a pole and a red-and-white swallowtail
  const s = spr(6, 12);
  for (let y = 0; y < 12; y++) put(s, 0, y, TIMBER[y < 1 ? 3 : 1]);
  for (let y = 1; y < 5; y++) for (let x = 1; x < 6; x++) { if (y === 4 && x === 3 + (k % 2)) continue; if (x === 5 && (y === 2 || y === 3)) continue; put(s, x, y, (y === 2 || y === 3) && x > 1 && x < 4 ? SAILW : SAILR); }
  return outline(s, hx("#20182a"));
}
// the broken ring-fort on the headland: a curtain ring with stepped breaks, fallen blocks, a burnt hall inside, crows
function ringfort() {
  const W0 = 62, H0 = 34, s = spr(W0, H0), cx = 31, cy = 20, rx = 27, ry = 11, WH = 5;
  const G = RP(["#33303e", "#4e4a5a", "#6e6878", "#928c9a", "#b6b0bc"]), CH = RP(["#1a1418", "#2c2224", "#463634"]);
  const gap = (a) => { for (const [g0, g1] of [[0.62, 1.12], [2.35, 2.62], [4.15, 4.42]]) if (a > g0 && a < g1) return true; return false; };
  const ht = (a) => { let m = WH; for (const [g0, g1] of [[0.62, 1.12], [2.35, 2.62], [4.15, 4.42]]) { const d = Math.min(Math.abs(a - g0), Math.abs(a - g1)); if (d < 0.5) m = Math.min(m, 1 + Math.floor(d / 0.17)); } return m; };
  // the far half first, then the burnt hall, then the near half over it
  const ring = (near) => { for (let k = 0; k < 540; k++) {
    const a = k / 540 * Math.PI * 2; if (gap(a)) continue; const sn = Math.sin(a); if ((sn > 0) !== near) continue;
    const hh = ht(a); for (let t = -1; t <= 1; t++) {
      const x = Math.round(cx + Math.cos(a) * (rx + t * 0.8)), y = Math.round(cy + sn * (ry + t * 0.8));
      const top = y - hh; put(s, x, top, (hash(x, 1, 401) < 0.55 ? SN : hash(x, 2, 402) < 0.4 ? hx("#8a7a4a") : G[4]));   // snow and dead grass on the wall top
      if (near || t === 1) for (let j = 1; j <= hh; j++) put(s, x, top + j, (j === hh ? G[0] : (x + ((top + j) >> 1)) % 4 === 0 ? G[1] : Math.cos(a) < -0.3 ? G[3] : G[2]));   // the coursed face, lit west
    } } };
  ring(false);
  for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 11; x <= cx + 11; x++) { const edge = x === cx - 11 || x === cx + 11 || y === cy - 3 || y === cy + 3;   // the burnt hall's footing: charred sills, ash in the drift
    if (edge && hash(x, y, 405) < 0.8) put(s, x, y, CH[1]); else if (!edge && hash(x >> 1, y, 403) < 0.18) put(s, x, y, hx("#8e8a98")); }
  for (const [px, ph] of [[cx - 11, 6], [cx - 4, 3], [cx + 11, 5], [cx + 5, 2], [cx - 11, 4]]) for (let j = 0; j < ph; j++) { put(s, px, cy - 3 - j + (px === cx - 11 && ph === 4 ? 6 : 0), j === ph - 1 ? CH[0] : CH[1]); }   // charred posts still standing
  ring(true);
  for (const [bx, by] of [[cx + 15, cy + 12], [cx + 18, cy + 13], [cx + 16, cy + 9], [cx - 22, cy - 3], [cx + 13, cy - 12], [cx - 9, cy + 13], [cx - 7, cy + 12]]) { put(s, bx, by, G[3]); put(s, bx + 1, by, G[1]); put(s, bx, by + 1, G[0]); }   // fallen blocks
  for (const [qx, qy] of [[cx - 15, cy + 10 - WH - 1], [cx + 20, cy - 7 - WH]]) { put(s, qx, qy, hx("#14121a")); put(s, qx + 1, qy, hx("#14121a")); put(s, qx + 1, qy - 1, hx("#14121a")); }   // crows on the wall
  return outline(s, hx("#262234"));
}
function hut(w, lit, hh = 10) {                                  // an outbuilding: two-plane roof, ridge north-south, a 2x2 window
  const s = spr(w, hh), rh = Math.round(hh * 0.6), mid = Math.floor(w / 2);
  for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) {
    if (y === 0 && (x === 0 || x === w - 1)) continue;
    put(s, x, y, x === mid ? hx("#ffffff") : x < mid ? SN : hx("#9aa4cc"));
  }
  for (let x = 0; x < w; x++) put(s, x, rh - 1, x < mid ? hx("#b9c3e0") : hx("#6c7099"));
  for (let y = rh; y < hh; y++) for (let x = 0; x < w; x++) put(s, x, y, x >= mid + 2 ? TIMBER[1] : x % 3 ? TIMBER[2] : TIMBER[1]);
  rect(s, 2, rh + 1, 2, 2, lit ? WARM : TIMBER[0]); if (lit) put(s, 4, rh + 2, WARM2);
  rect(s, w - 4, rh + 1, 2, hh - rh - 1, hx("#2a1a14"));
  return outline(s, hx("#2a2440"));
}
const SAILR = hx("#b8402e"), SAILW = hx("#ece2cc");
function longship(sailing, f = 0) {                          // 34 x 8 hull; a striped sail when under way
  const LW = 34, s = spr(LW, sailing ? 16 : 8), b = sailing ? 8 : 1;
  for (let x = 3; x < LW - 3; x++) { put(s, x, b + 3, TIMBER[2]); put(s, x, b + 4, TIMBER[1]); put(s, x, b + 5, TIMBER[0]); }
  for (let x = 4; x < LW - 4; x++) put(s, x, b + 2, TIMBER[3]);
  for (let x = 5; x < LW - 5; x += 2) put(s, x, b + 3, [SAILR, hx("#e8c050"), SAILW][((x - 5) / 2) % 3]);   // the shield row
  put(s, 2, b + 2, TIMBER[2]); put(s, 1, b + 1, TIMBER[2]); put(s, 1, b, TIMBER[2]); put(s, 0, b - 1, hx("#d8b060"));  // the dragon prow
  put(s, LW - 3, b + 2, TIMBER[2]); put(s, LW - 2, b + 1, TIMBER[2]); put(s, LW - 2, b, TIMBER[3]);
  put(s, 3, b + 6, TIMBER[0]); put(s, LW - 4, b + 6, TIMBER[0]);
  if (sailing) {
    for (let y = 0; y < 8; y++) for (let x = 11; x < 23; x++) put(s, x, y, (x >> 1) % 2 ? SAILR : SAILW);
    for (let x = 11; x < 23; x++) put(s, x, 7, (x >> 1) % 2 ? hx("#8a2e22") : hx("#c4b89e"));
    const o = f % 4 < 2 ? 1 : 0;                                                                     // oars stroking
    for (let x = 5; x < LW - 6; x += 3) put(s, x + o, b + 6, TIMBER[1]);
  } else {
    for (let x = 8; x < LW - 8; x++) put(s, x, b + 1, (x >> 1) % 2 ? SAILR : SAILW);                 // the sail furled on its yard
    for (let x = 7; x < 12; x++) put(s, x, b, SN);
  }
  return outline(s, hx("#20283e"));
}
function runestone(k) {
  const s = spr(3, 5 + (k % 2)), G = RP(["#4a4658", "#6c6878", "#918c9a", "#b4b0bc"]);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < 3; x++) put(s, x, y, y === 0 ? SN : x === 0 ? G[3] : x === 1 ? G[2] : G[1]);
  put(s, 1, 2, hx("#b04434")); put(s, 1, 3, hx("#8a3428"));
  return outline(s, hx("#262234"));
}
function bridge() {
  const s = spr(26, 16);
  for (let y = 0; y < 14; y++) for (let x = 3; x < 23; x++) put(s, x, y, y % 3 === 2 ? TIMBER[1] : x < 9 ? TIMBER[3] : TIMBER[2]);
  for (let y = 0; y < 14; y++) { put(s, 3, y, TIMBER[0]); put(s, 22, y, TIMBER[0]); }
  for (let x = 3; x < 23; x += 2) put(s, x, 0, SN);
  for (const [x, y] of [[2, 0], [23, 0], [2, 13], [23, 13]]) { put(s, x, y, TIMBER[3]); put(s, x, y + 1, TIMBER[1]); }
  for (let x = 4; x < 22; x++) put(s, x, 14, TIMBER[0]);
  for (const x of [6, 13, 19]) put(s, x, 15, TIMBER[0]);
  return outline(s, hx("#20283e"));
}
function woodpile() { const s = spr(4, 3); rect(s, 0, 1, 4, 2, TIMBER[2]); put(s, 1, 1, TIMBER[3]); put(s, 3, 2, TIMBER[0]); rect(s, 0, 0, 4, 1, SN); return outline(s); }
function post() { const s = spr(1, 3); put(s, 0, 0, SN); put(s, 0, 1, TIMBER[2]); put(s, 0, 2, TIMBER[1]); return outline(s); }
function rack() {
  const s = spr(9, 6);
  for (let y = 0; y < 6; y++) { put(s, 0, y, TIMBER[1]); put(s, 8, y, TIMBER[1]); }
  for (let x = 0; x < 9; x++) put(s, x, 0, TIMBER[2]);
  for (let x = 1; x < 8; x += 2) { put(s, x, 1, hx("#b8ae96")); put(s, x, 2, hx("#8a806c")); }
  return outline(s);
}
function ribs() {
  const s = spr(11, 7), B = hx("#e8e2d0"), Bs = hx("#a8a090");
  for (let i = 0; i < 4; i++) { const x = 1 + i * 3; for (let y = 0; y < 7; y++) put(s, x, y, y ? Bs : B); put(s, x + 1, 0, B); }
  return outline(s);
}


// ---------- the Greenwood's side (palettes from style-greenwood-r2.js) ----------
const RIVG = RP(["#8ccdc0", "#66b4b4", "#4a9ca8", "#37829a"]);
const MEADG = RP(["#467a31", "#558d38", "#68a043", "#7fb04c"]);
const LUSHG = RP(["#38662c", "#467a31", "#558d38", "#68a043", "#7fb04c"]);
const FELLG = RP(["#4a4c38", "#5e6046", "#757656", "#8d8c68", "#a5a27c"]);           // the fell's grey-green bent and moor grass
const BRACK = RP(["#5e3e2a", "#7a5034", "#946640", "#a87c52"]);                        // dead bracken
const HEATH = RP(["#4e3846", "#634656", "#7a5868", "#8e6c7a"]);                        // heather
const FLOORG = RP(["#14261a", "#1b3120", "#243f26"]);
const DIRTG = RP(["#6a4f34", "#80623e", "#987850", "#ae8e62", "#c3a477", "#d5b98d"]);
const SANDG = RP(["#8b7d60", "#a09272", "#b4a684", "#c4b796"]);
const GROCK = RP(["#4b4543", "#635b56", "#7d746b", "#988e82", "#b3a998"]);
const STONEG = RP(["#5e5758", "#776e6c", "#908680", "#a99e94", "#c1b7a8", "#d6ccbc"]);
const THATCH = RP(["#5a4425", "#74572d", "#8f6e37", "#a88645", "#c09f5b", "#d4b876"]);
const WALLG = RP(["#968669", "#b3a17e", "#cdbd98", "#e2d4af"]);
const BARK = RP(["#2e2117", "#45321f", "#5e462c"]);
const OAKP = RP(["#1f3c1e", "#2b5225", "#3a692d", "#4d8236", "#669c41", "#85b552", "#a6ca68"]);
const BEECHP = RP(["#28461f", "#376027", "#4b7a2e", "#629436", "#7eae42", "#9dc556", "#bcd676"]);
const OLDP = RP(["#122a19", "#1a3820", "#244826", "#2f5a2d", "#3e6e34", "#53853e", "#6b9b4b"]);
const YEWP = RP(["#0f2218", "#16301d", "#1f3f24", "#2a502b", "#386334"]);
const pk = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(cl(v) * (ramp.length - 1))))];

// a broadleaf crown (three to five lobes, lit from the west), a 2-px trunk tucked under; the away edges darkened inside
function oakCrown(r, P, seed) {
  const R = Math.ceil(r) + 1, s = spr(R * 2 + 1, R * 2 + 4), lobes = [[0, 0.1 * r, r * 0.8]], n = r > 4.2 ? 5 : 4, a0 = hash(seed, 1, 301) * 6.28;
  for (let k = 0; k < n; k++) { const a = a0 + k * 6.28 / n; lobes.push([Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.36 - r * 0.08, r * (0.5 + hash(seed, k, 302) * 0.14)]); }
  const tx = R + 1; for (let y = R + Math.round(r * 0.5); y < s.h; y++) { put(s, tx, y, y === s.h - 1 ? BARK[0] : BARK[2]); if (r > 4) put(s, tx - 1, y, BARK[1]); }
  for (let j = 0; j < R * 2 + 1; j++) for (let i = 0; i < s.w; i++) {
    const px = i - R, py = j - R; let best = 9, bl = null;
    for (const l of lobes) { const d = Math.hypot(px - l[0], (py - l[1]) * 1.06) / l[2]; if (d < best) { best = d; bl = l; } }
    if (best >= 1) continue;
    const nx = (px - bl[0]) / bl[2] * 0.55 + px / r * 0.45, ny = (py - bl[1]) / bl[2] * 0.55 + py / r * 0.45, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
    const l = nx * -0.62 + ny * -0.5 + nz * 0.6, v = 0.16 + 0.8 * l + (vnoise(i / 1.7, j / 1.7, seed) - 0.5) * 0.3 - (py > r * 0.45 ? 0.12 : 0);
    put(s, i, j, pick(P, v, i, j, 0.5));
  }
  const src = s.c.slice(), at0 = (i, j) => i >= 0 && j >= 0 && i < s.w && j < s.h && src[j * s.w + i];
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c0 = src[j * s.w + i]; if (!c0) continue;
    if (!at0(i, j + 1) || !at0(i + 1, j)) s.c[j * s.w + i] = mix(c0, INK, 0.55); else if (!at0(i, j - 1) || !at0(i - 1, j)) s.c[j * s.w + i] = mix(c0, INK, 0.22); }
  return s;
}
function pine(hg, seed, snowy) {                                  // a fell pine: the spruce's tiers in dark yew greens, a dusting of snow high up
  const w = Math.max(5, Math.round(hg * 0.6) | 1), s = spr(w, hg + 1), cx = (w - 1) / 2, fh = hg - 1, tl = 3;
  for (let r = 0; r < fh; r++) {
    const tier = (r % tl + 1) / tl, hw = Math.max(0.5, (0.32 * tier + 0.68 * (r + 1) / fh) * (w / 2));
    for (let x = 0; x < w; x++) { const dx = x - cx; if (Math.abs(dx) > hw) continue; const side = dx / Math.max(1, hw);
      let col = side < -0.35 ? YEWP[4] : side < 0.2 ? YEWP[3] : YEWP[1];
      if (snowy && r % tl === 0 && side < 0.1 && r < fh * 0.6) col = SNS;
      if (r % tl === tl - 1 && Math.abs(dx) > hw - 1) col = YEWP[0];
      put(s, x, r, col); }
  }
  put(s, Math.round(cx), fh, TRUNK);
  return outline(s, hx("#1c2a20"));
}
function cottage(lit, w = 14, inn = false) {                       // the Greenwood's thatched cottage: two-plane roof, lit west slope, 2x2 windows, the door off-centre
  const hh = inn ? 12 : 11, s = spr(w, hh), rh = inn ? 7 : 6, mid = (w - 1) / 2;
  for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) { if (y === 0 && (x === 0 || x === w - 1)) continue;
    put(s, x, y, Math.abs(x - mid) < 0.6 ? THATCH[5] : y === rh - 1 ? (x < mid ? THATCH[2] : THATCH[0]) : x < mid ? THATCH[3] : THATCH[1]); }
  for (let y = rh; y < hh; y++) for (let x = 0; x < w; x++) put(s, x, y, x === 0 || x === w - 1 ? TIMBER[1] : x > w - 4 ? WALLG[1] : WALLG[2]);
  const dx = w - 5; rect(s, dx, hh - 3, 2, 3, hx("#3a2418")); put(s, dx + 1, hh - 3, hx("#4e3020"));
  for (const wx of [2, 5]) { rect(s, wx, rh + 1, 2, 2, lit ? hx("#ffd870") : hx("#2c2838")); if (lit) put(s, wx, rh + 3, hx("#e8902c")); }
  if (inn) { put(s, w - 1, rh, TIMBER[0]); rect(s, w - 2, rh + 1, 2, 2, hx("#7a2e22")); put(s, w - 2, rh + 2, hx("#c8a040")); }
  put(s, w - 3, 0, hx("#6a4436")); put(s, w - 3, 1, hx("#53342a")); put(s, w - 2, 0, hx("#53342a"));     // the chimney
  return outline(s, hx("#2a2018"));
}
function garden(k) {                                              // a croft's kitchen plot behind the house: rows on dark soil in a wattle fence
  const s = spr(12, 7);
  for (let y = 0; y < 7; y++) for (let x = 0; x < 12; x++) put(s, x, y, x === 0 || x === 11 || y === 0 || y === 6 ? TIMBER[2] : y % 2 ? (k % 2 ? OAKP[4] : OAKP[3]) : hx("#4a3424"));
  return outline(s, hx("#2a2018"));
}
function logpile() { const s = spr(6, 3); rect(s, 0, 0, 6, 3, TIMBER[2]); for (let x = 0; x < 6; x++) put(s, x, 0, TIMBER[3]); for (let x = 0; x < 6; x += 2) put(s, x, 1, hx("#d8a860")); put(s, 5, 2, TIMBER[0]); return outline(s, hx("#2a2018")); }
function clamp() {                                                // a charcoal burner's clamp: a turf dome, a dark vent
  const s = spr(11, 5);
  for (let y = 0; y < 5; y++) { const hw = 2 + y * 0.9; for (let x = 0; x < 11; x++) if (Math.abs(x - 5) <= hw) put(s, x, y, x < 5 ? DIRTG[1] : DIRTG[0]); }
  put(s, 5, 0, hx("#1a1410")); put(s, 4, 0, hx("#2a2018")); put(s, 7, 3, hx("#e8902c"));
  return outline(s, hx("#20180f"));
}
function gateTower(westSide) {                                    // the Ravengate's gutted towers: roofless, broken down toward the road, the sky through a window
  const W0 = 16, H0 = 34, s = spr(W0, H0), top = [3, 2, 2, 3, 2, 2, 4, 4, 5, 8, 9, 9, 12, 14, 16, 18];
  const T = westSide ? top : top.slice().reverse(), lit0 = 4, dark0 = W0 - 4;
  for (let x = 0; x < W0; x++) for (let y = T[x]; y < H0; y++) {
    let c = x < lit0 ? STONEG[4] : x >= dark0 ? STONEG[1] : STONEG[3];
    if ((y + (x >> 2) * 2) % 5 === 0) c = x < lit0 ? STONEG[3] : x >= dark0 ? STONEG[0] : STONEG[2];   // the courses
    if (y === T[x]) c = hash(x, y, 311) < 0.45 ? OAKP[4] : STONEG[5];                                  // grass and lit stone on the broken top
    put(s, x, y, c);
  }
  for (let x = 2; x < W0 - 2; x++) if (T[x] < 7) for (let y = T[x] + 1; y < T[x] + 3; y++) put(s, x, y, y === T[x] + 1 ? hx("#2a2026") : hx("#3e3236"));   // the hollow inside, open to the sky
  for (let x = 0; x < W0 - 1; x++) if (T[x + 1] - T[x] >= 2) for (let y = T[x] + 1; y < T[x + 1]; y++) put(s, x, y, STONEG[2]);   // the break's stepped edge
  const wx = westSide ? 4 : 10; rect(s, wx, 12, 2, 4, hx("#9aa7d2")); put(s, wx, 12, STONEG[1]); put(s, wx + 1, 15, STONEG[5]);   // a window: the sky through it
  put(s, westSide ? 3 : 12, 22, hx("#1c1418")); put(s, westSide ? 3 : 12, 23, hx("#1c1418"));                                    // an arrow slit
  rect(s, westSide ? 11 : 2, H0 - 7, 3, 7, hx("#1c1418")); put(s, westSide ? 11 : 2, H0 - 7, STONEG[2]);                          // a doorway on the road side
  for (const [x, y] of [[0, 13], [1, 14], [0, 15], [1, 16], [2, 17], [0, 19], [1, 20], [1, 24], [0, 25]]) put(s, westSide ? x : W0 - 1 - x, y, OAKP[2 + (y & 1)]);   // ivy
  for (let x = 0; x < W0; x++) put(s, x, H0 - 1, STONEG[0]);
  return outline(s, hx("#262234"));
}
function burrow(k) {                                              // a goblin burrow: a heap of spoil round a dark mouth
  const s = spr(12, 7);
  for (let y = 0; y < 7; y++) { const hw = 2.5 + y * 0.9; for (let x = 0; x < 12; x++) if (Math.abs(x - 5.5) <= hw) put(s, x, y, y < 2 ? DIRTG[4] : x < 5 ? DIRTG[3] : DIRTG[1]); }
  rect(s, 4, 3, 4, 3, hx("#140e0c")); put(s, 4, 3, DIRTG[0]); put(s, 7, 3, DIRTG[0]);
  if (k % 2) { put(s, 10, 5, TIMBER[2]); put(s, 10, 4, TIMBER[1]); }
  return outline(s, hx("#20180f"));
}
function totem(k) {                                               // a goblin totem: a pole, a bone skull, a red rag
  const s = spr(5, 12);
  for (let y = 3; y < 12; y++) put(s, 2, y, y % 3 ? TIMBER[1] : TIMBER[2]);
  rect(s, 1, 0, 3, 3, hx("#e0d8c0")); put(s, 1, 1, hx("#201814")); put(s, 3, 1, hx("#201814")); put(s, 2, 2, hx("#a89e86"));
  for (let y = 4; y < 7; y++) put(s, k % 2 ? 3 : 1, y, hx("#a8382a")); put(s, k % 2 ? 4 : 0, 6, hx("#7a2a20"));
  return outline(s, hx("#20180f"));
}

// the buildings, in units (kind, x, y, args): one table for the bake and the road test
const BUILD = [
  // Frostwake: a Rime hamlet on the shelf above the strand, a hall and longhouses round a yard, boats on the shingle
  ["hall", 27, 18.5], ["long", 32.5, 24.8], ["hut", 20.5, 23.5], ["shed", 20, 30.5], ["well", 25.5, 22.6], ["rack", 19.5, 15.6], ["rack", 34, 14.4],
  ["wood", 33.5, 20.5], ["ship", 13.6, 26.6], ["ship", 14.6, 31.8], ["ribs", 22.8, 35.2],
  // the clan's watch camp under the pass
  ["tower", 97, 70.5], ["tent", 101.5, 67.4], ["tent", 95.4, 67.6], ["tent", 99.4, 71.6], ["fire", 98.6, 69.4], ["banner", 103.6, 70.8],
  // the Ravengate: two gutted towers either side of the road
  ["gateW", 111.6, 88.6], ["gateE", 120.4, 88.6],
  // Ravensfoot, the woodcutters' hamlet: cottages fronting the road, a croft behind each, a well at the branch
  ["cot", 109.6, 114.6], ["cot", 108.4, 121.0], ["cot", 106.6, 127.6], ["inn", 120.6, 116.4], ["cot", 119.2, 122.6], ["cot", 117.6, 128.6],
  ["garden", 104.4, 113.2], ["garden", 103.4, 119.6], ["garden", 101.6, 126.2], ["garden", 125.6, 121.4], ["garden", 124.2, 127.4],
  ["well", 114.8, 130.6], ["logs", 112.2, 109.4], ["logs", 123.6, 112.6], ["clamp", 128.6, 131.2], ["logs", 102.6, 131.4],
  // the Warrens' edge: burrows dug into the hill, spoil, a stake fence, totems, a cook fire
  ["burrow", 187.2, 130.2], ["burrow", 192.4, 134.6], ["burrow", 186.6, 140.4], ["burrow", 196.8, 138.8], ["totem", 177.0, 129.8], ["totem", 184.8, 143.0],
  ["fire", 181.6, 133.2], ["fire", 190.6, 137.2],
];
const KW = { hall: 34, long: 24, hut: 12, shed: 16, well: 7, rack: 9, wood: 4, ship: 34, ribs: 11, tower: 11, tent: 11, fire: 5, banner: 6, gateW: 16, gateE: 16,
  cot: 14, inn: 16, garden: 12, logs: 6, clamp: 11, burrow: 12, totem: 5 };
// the road test: no building, yard or prop stands on a road (footprint: its width, a third of it deep)
export function audit() {
  const rp = [pathInfo(roadPts()), pathInfo(catmull(BRANCH, false, 6))], bad = [];
  for (const [k, ux, uy] of BUILD) { if (k === "ship") continue;
    const hw = KW[k] / 2 + 1, dep = Math.max(3, KW[k] / 3);
    for (let dy = -dep; dy <= 1; dy += 1) for (let dx = -hw; dx <= hw; dx += 1) {
      const x = U(ux) + dx, y = U(uy) + dy, d = Math.min(...rp.map((p) => near(p, x, y).d));
      if (d < 7) { bad.push(`${k} at ${ux},${uy}: ${d.toFixed(1)} px from a road's centre`); dx = 1e9; dy = 1e9; }
    } }
  return bad.length ? bad : ["ok: no building on a road (" + BUILD.length + " checked)"];
}

// ---------- painting ----------
const BASE = new Map();
function bake(sunId) {
  const W = WORLD || buildWorld(); const sun = SUNS[sunId] || SUNS.noon;
  const { land, dL, dW, dI, isk, h, mat, aux, aux2, floe, warm, pk } = W; const N = PW * GH;
  const Ln = Math.hypot(...sun.L), L = sun.L.map((v) => v / Ln);
  const HW = PW >> 1, HH = GH >> 1, sh = new Uint8Array(HW * HH);
  const [ux, uy] = sun.dir, nrm = Math.hypot(ux, uy), sx = ux / nrm, sy = uy / nrm;
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
    const h0 = h[(y * 2) * PW + x * 2]; let px = x * 2, py = y * 2, z = h0;
    for (let k = 0; k < 160; k++) {
      px += sx * 2; py += sy * 2; z += sun.tan * 2;
      if (z > 170 || px < 0 || py < 0 || px >= PW || py >= GH) break;
      if (h[(py | 0) * PW + (px | 0)] > z + 1.5) { sh[y * HW + x] = 1; break; }
    }
  }
  const shRaw = (x, y) => (x < 0 || y < 0 || x >= PW || y >= GH) ? 0 : sh[Math.min(HH - 1, y >> 1) * HW + Math.min(HW - 1, x >> 1)];
  const shadowAt = (x, y) => {
    if (!shRaw(x, y)) return 0;
    for (let k = 1; k <= 3; k++) if (!shRaw(Math.round(x - sx * k), Math.round(y - sy * k))) return bay(x, y) < k / 4 ? 1 : 0;
    return 1;
  };
  const col = new Array(N); const lit = new Float32Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, m = mat[i], wv = warm[i];
    const xm = Math.max(0, x - 2), xp = Math.min(PW - 1, x + 2), ym = Math.max(0, y - 2), yp = Math.min(GH - 1, y + 2);
    let gx = (h[y * PW + xp] - h[y * PW + xm]) / (xp - xm), gy = (h[yp * PW + x] - h[ym * PW + x]) / (yp - ym);
    if (m === M.SNOW || m === M.CLEAR || m === M.YARD) {                     // wind-carved dunes: big soft shapes, NW wind
      const rx = (x * 0.8 + y * 0.6), ry = (-x * 0.6 + y * 0.8), k = (h[i] < 14 ? 1 : 0.35) * (m === M.SNOW ? 1 : 0.25) * (1 - wv);
      const f = (a, b) => 7 * fbm(a / 110, b / 34, 61);
      gx += k * (f(rx + 3, ry) - f(rx - 3, ry)) / 6 * 0.8 - k * (f(rx, ry + 3) - f(rx, ry - 3)) / 6 * 0.6;
      gy += k * (f(rx + 3, ry) - f(rx - 3, ry)) / 6 * 0.6 + k * (f(rx, ry + 3) - f(rx, ry - 3)) / 6 * 0.8;
    }
    const nl = Math.hypot(gx, gy, 1), d = (-gx * L[0] - gy * L[1] + L[2]) / nl;
    const shd = land[i] ? shadowAt(x, y) : (m === M.FLOE && ((x + y) & 1) ? shadowAt(x, y) : 0);
    let t = (sun.warm ? cl((d + 0.02) / 0.72) : cl((d - 0.15) / 0.85)); lit[i] = shd ? 0 : cl(sun.warm ? (d + 0.05) / 0.7 : d);
    if (shd) t = Math.min(t, 0.12);
    let c;
    switch (m) {
      case M.SNOW: c = pick(SNOW3, t * 1.12 - 0.04, x, y, 0.15); break;
      case M.ROCK: {
        const v = fbm(x / 22, (y + ((hash(x >> 1, 0, 65) * 3) | 0)) / 22, 64);
        const cap = pk[i] > 40 ? pk[i] * (0.6 + wv * 0.12) + (v - 0.5) * 14 + (fbm(x / 5, y / 5, 66) - 0.5) * 8 : 40 + wv * 12;   // a snowcap on each fell
        if (h[i] > cap) c = pick(SNOW3, 0.3 + t * 0.75, x, y, 0);
        else if (h[i] > cap - 9 && v > 0.56 && t > 0.3) c = pick(SNOW3, 0.55 + t * 0.5, x, y, 0);
        else c = wv > 0.55 ? pick([GROCK[1], GROCK[2], GROCK[4]], t * 1.1, x, y, 0) : pick(ROCK3, t * 1.1, x, y, 0);
        break; }
      case M.GRAV: c = wv > 0.5 ? pick(SANDG, t, x, y, 0.15) : pick(GRAV2, t, x, y, 0.15); if (wv < 0.3 && dL[i] > 6 && fbm(x / 18, y / 18, 71) > 0.58) c = pick(SNOW3, 0.4 + t * 0.6, x, y, 0); break;
      case M.SHING: c = t > 0.45 ? GRAV[2] : GRAV[1]; break;
      case M.GRASS: c = pick(MEADG, t * 0.9 + (fbm(x / 70, y / 50, 81) - 0.5) * 0.35 + 0.05, x, y, 0.2); break;
      case M.FELL: { const gul = ridged(x / 9, y / 26, 35), sl = Math.hypot(gx, gy), hz = fbm(x / 90, y / 60, 83);
        const brk = sl > 0.22 && gul > 0.8 + (fbm(x / 6, y / 6, 84) - 0.5) * 0.12;                 // bracken down the gullies
        c = brk ? pick(BRACK, t, x, y, 0.2) : hz > 0.7 ? pick(HEATH, t, x, y, 0.2) : pick(FELLG, t * 0.9 + 0.08 + (fbm(x / 80, y / 55, 85) - 0.5) * 0.3, x, y, 0.2); break; }
      case M.WOODF: c = pick(FLOORG, t, x, y, 0.2); break;
      case M.WET: c = pick(LUSHG, 0.45 + t * 0.55, x, y, 0.2); if (hash(x >> 1, y, 87) < 0.06) c = hx("#2f5a4a"); break;
      case M.CLEARG: c = aux[i] < 0.72 ? (t > 0.35 ? DIRTG[3] : DIRTG[2]) : (t > 0.35 ? MEADG[2] : MEADG[1]); break;
      case M.ICE: { const e = aux[i] - 9, fc = aux2[i] + (fbm(x / 4, y / 4, 27) - 0.5) * 0.3;   // a small corrie glacier
        c = fc < -0.2 ? ICE[4] : fc < 0.25 ? ICE[3] : ICE[1]; if (t < 0.25 && c === ICE[4]) c = ICE[3];
        if (e > 0.8 && fc > -0.1) c = fc > 0.25 ? ICE[0] : ICE[2];
        if (y < GH - 2 && mat[i + 2 * PW] !== M.ICE && mat[i + 2 * PW] !== M.ROCK) c = ICE[0]; break; }
      case M.RIVER: { const k = aux2[i], tor = aux[i] >= 5000;
        c = wv > 0.5 ? (k > 0.66 ? RIVG[0] : RIVG[2]) : tor ? (k > 0.6 ? MILK[5] : MILK[3]) : (k > 0.68 ? MILK[4] : MILK[2]); break; }
      case M.ROAD: { const dd = aux[i], s = aux2[i] % 9000, dirt = wv + (fbm(x / 9, y / 9, 88) - 0.5) * 0.3 + (bay(x, y) - 0.5) * 0.12 > 0.5;
        if (dirt) c = t > 0.3 ? DIRTG[3] : DIRTG[2];
        else { c = t > 0.3 ? ROAD[3] : ROAD[2]; if (dd < 5 && Math.abs(dd - 2.6) < 0.55 && fbm(s / 14, dd > 0 ? 1 : 2, 34) < 0.78) c = ROAD[1]; }
        break; }
      case M.CLEAR: c = t > 0.35 ? STOPC[1] : STOPC[0]; break;
      case M.YARD: c = t > 0.35 ? YARDC[1] : YARDC[0]; break;
      case M.FLOE: { const id = floe[i]; c = FLOE[3];
        if (x > 0 && y > 0 && (floe[i - PW] !== id || floe[i - 1] !== id)) c = FLOE[4];
        else if (x < PW - 1 && y < GH - 1 && (floe[i + PW] !== id || floe[i + 1] !== id)) c = FLOE[1];
        break; }
      default: {                                                                                 // the sea in flat bands
        const ni = dI[i] <= dW[i] + 0.5 && dI[i] < 18;
        let iu = 0, iv = 0, iR = 0, ib = 0;
        if (ni) { let bd = 1e9; for (let k = 0; k < ISLES.length; k++) { const s = ISLES[k], e = Math.hypot(x - U(s.x), y - U(s.y)) - U(s.r); if (e < bd) { bd = e; ib = k; } }
          const s = ISLES[ib], a = isleA(s, ib), ex = x - U(s.x), ey = (y - U(s.y)) * 1.2; iR = U(s.r);
          iu = ex * Math.cos(a) + ey * Math.sin(a); iv = -ex * Math.sin(a) + ey * Math.cos(a); }
        const dd = dW[i] + (fbm(x / 28, y / 28, 92) - 0.5) * 7
          + (ni ? (fbm(x / 8, y / 8, 97) - 0.5) * 9 + (iu < 0 ? 3 : -Math.min(7, iu * 0.35)) * sstep(18, 6, dI[i]) : 0);
        const ths = [8, 24, 52], dw = ni ? 2.5 : 1; let b2 = 0; for (const th of ths) if (dd > th) b2++;
        for (let q = 0; q < 3; q++) if (Math.abs(dd - ths[q]) < dw) b2 = q + ((ni ? fbm(x / 3, y / 3, 47) * 0.6 + bay(x, y) * 0.4 : bay(x, y)) < (dd - ths[q] + dw) / (2 * dw) ? 1 : 0);
        c = SEAB[b2];
        let ice = false; if (x > 1 && y > 1) { const up = [i - PW, i - 1, i - PW - 1, i - 2 * PW - 1, i - PW - 2, i - 2 * PW - 2]; ice = up.some((q) => floe[q] >= 0); }
        if (ice) { c = SHELF; break; }
        const q = x < PW - 1 && y < GH - 1 ? (floe[i + PW] >= 0 ? i + PW : floe[i + 1] >= 0 ? i + 1 : -1) : -1;
        if (q >= 0 && aux[q] <= 1) { c = FLOE[4]; break; }
        if (ni) {
          const R = iR, u = iu, v = iv;
          if (dW[i] < 2.2 + (u < 0 ? 1 : 0) && u < R * 0.3 && fbm(x / 5, y / 5, 98) < (u < 0 ? 0.8 : 0.5)) c = FLOE[4];
          else { const w0 = R * 1.8, sp = 1 + (u - w0) * 0.22;
            if (u > w0 && u < w0 + U(3) + R && Math.abs(Math.abs(v) - sp) < 0.6 && (((u + hash(ib, 0, 99) * 4) | 0) % 4) < 3) c = SEA[6]; }
        } else if (dW[i] < 2.2 && fbm(x / 6, y / 6, 93) < 0.76) c = FLOE[4];
        else if (dW[i] >= 4 && dW[i] < 5.2 && ((((x + y) >> 2) + ((fbm(x / 9, y / 9, 94) * 4) | 0)) & 1)) c = SEA[6];
      }
    }
    if (isk[i] >= 0) {                                                                         // a skerry's top: rock by the rock rule, snow on it
      const s = ISLES[isk[i]], R = U(s.r), dl = dL[i], lt = lit[i], ex = x - U(s.x);
      if (dl < 1 + hash(x, y, 95) * 0.7) c = lt > 0.5 ? ROCK[2] : bay(x, y) < 0.6 ? ROCK[0] : ROCK[1];
      else { c = lt > 0.62 ? ROCK[3] : lt > 0.3 ? ROCK[2] : ROCK[1];
        if (ex > R * 0.35 && lt < 0.55) c = ROCK[1];
        if (dl > Math.max(2.2, R * 0.22) && fbm(x / 5, y / 5, 96) > 0.5 - 0.35 * Math.min(1, dl / R) - (lt > 0.3 ? 0.1 : 0)) c = lt > 0.55 ? SNOW[5] : lt > 0.3 ? SNOW[4] : lt > 0.12 ? SNOW[3] : SNOW[2]; }
    }
    if (sun.warm && (land[i] || m === M.FLOE)) {
      if (!shd && lit[i] > 0.3) c = mix(c, sun.lit, 0.42 * sstep(0.3, 0.9, lit[i]) * (1 - 0.35 * wv));
      else c = mix(c, sun.shade, 0.3 - 0.08 * wv);
    } else if (sun.warm) c = mix(c, sun.shade, 0.1);
    else if (shd && land[i]) c = mix(c, sun.shade, 0.18);
    if ((m === M.SNOW || m === M.ROCK) && y < GH - 3 && (h[i] - h[i + 2 * PW]) / 2 > 1 / KP * 0.8) { c = faceCol(x, y, 10, m, wv); if (sun.warm) c = mix(c, sun.shade, 0.25); }
    if ((m === M.SNOW || m === M.ROCK) && h[i] > 22 && x > 3 && y > 3 && x < PW - 4 && y < GH - 4) {
      const lap = 4 * h[i] - h[i - 4] - h[i + 4] - h[i - 4 * PW] - h[i + 4 * PW];
      if (lap > 8 && t > 0.35) c = sun.warm ? mix(SNOW[5], sun.lit, 0.5) : SNOW[5];
    }
    col[i] = c;
  }
  // a river's wet bank: one dark line on its shaded (east) side in the Greenwood
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < PW - 1; x++) { const i = y * PW + x;
    if (mat[i] !== M.RIVER && mat[i] !== M.SEA && mat[i - 1] === M.RIVER && warm[i] > 0.5) col[i] = mix(col[i], hx("#1f3a2a"), 0.6); }
  // road edges: a 1-px lit line on the north-west edge, a 1-px shaded tinted line on the south-east edge
  const isR = (q) => mat[q] === M.ROAD;
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < PW - 1; x++) {
    const i = y * PW + x; if (!isR(i) || aux[i] < 3) continue; const dirt = warm[i] > 0.5;
    if (!isR(i - PW) || !isR(i - 1)) col[i] = dirt ? mix(DIRTG[5], sun.lit, sun.warm ? 0.3 : 0) : sun.warm ? mix(SNOW[5], sun.lit, 0.4) : SNOW[5];
    else if (!isR(i + PW) || !isR(i + 1)) col[i] = mix(dirt ? DIRTG[0] : ROAD[0], sun.shade, sun.warm ? 0.35 : 0.15);
  }
  // stops: 1-px tracks from the trampled patch into the snow / the grass
  STOPS.forEach(([sx0, sy0], k) => { for (let j = 0; j < 3; j++) {
    const a = hash(k, j, 67) * Math.PI * 2; let x = U(sx0) + Math.cos(a) * 18, y = U(sy0) + Math.sin(a) * 16;
    for (let n = 0; n < 16; n++) { x += Math.cos(a) * 1 + (hash(k * 9 + j, n, 68) - 0.5) * 0.8; y += Math.sin(a) * 1; const q = (Math.round(y)) * PW + Math.round(x);
      if (q < 0 || q >= N || (mat[q] !== M.SNOW && mat[q] !== M.WOODF && mat[q] !== M.GRASS) || hash(k, n + j * 30, 69) < 0.15) continue; col[q] = mix(col[q], k ? DIRTG[2] : STOPC[0], 0.8); } } });
  // project: columns, far to near; height lifts, the rise shows as a south face
  const img = new Uint8ClampedArray(PW * PH * 4), own = new Int32Array(PW * PH).fill(-1);
  const setp = (sx0, sy0, c) => { const o = (sy0 * PW + sx0) * 4; img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; img[o + 3] = 255; };
  const scrY = new Int16Array(N);
  for (let x = 0; x < PW; x++) {
    let ymin = PH;
    for (let y = GH - 1; y >= 0; y--) {
      const i = y * PW + x, s = Math.round(y - h[i] * KP); scrY[i] = s;
      if (s >= ymin) continue;
      for (let yy = Math.max(0, s); yy < Math.min(ymin, PH); yy++) {
        if (yy === s) { setp(x, yy, col[i]); own[yy * PW + x] = i; continue; }
        const dep = yy - s, m = mat[i], flen = Math.min(ymin, PH) - s;
        let c = flen < 5 && m !== M.ICE ? col[i] : faceCol(x, yy, dep, m, warm[i]);
        if (sun.warm) c = mix(c, sun.shade, 0.25);
        setp(x, yy, c);
      }
      ymin = s;
    }
  }
  function faceCol(x, yy, dep, m, wv) {
    const R3 = wv > 0.55 ? GROCK : ROCK;
    if (m === M.ICE) return dep % 5 === 3 && hash(x, 3, 83) < 0.5 ? ICE[0] : pick(ICE, 0.55 - dep * 0.03, x, yy);
    if (m === M.GRASS || m === M.WOODF || m === M.WET) return dep < 2 ? MEADG[0] : wv > 0.55 ? GROCK[1] : ROCK[2];   // a grassy lip over an earth / rock step
    if (m === M.FELL) return dep < 2 ? FELLG[1] : R3[2];
    if (m === M.SNOW && dep < 2) return SNOW[3];
    if (dep < 1 + ((hash(x >> 1, 7, 84) * 3) | 0)) return wv > 0.6 ? FELLG[2] : SNOW[3];
    if ((dep === 7 || dep === 15 || dep === 24) && hash(x >> 3, dep, 85) > 0.35) return R3[1];
    return dep > 30 ? R3[1] : R3[2];
  }
  const at = (gx, gy) => { const i = gy * PW + gx; return { sy: scrY[i], i }; };
  const visible = (gx, gy) => { const { sy, i } = at(gx, gy); if (sy < 0 || sy >= PH) return false; const o = own[sy * PW + gx]; return o >= 0 && Math.abs(((o / PW) | 0) - gy) <= 3; };
  const shadowCol = (c) => mix(c, sun.warm ? hx("#3c3470") : hx("#4a5488"), sun.warm ? 0.42 : 0.32);
  const castShadow = (gx, sy0, w, hgt, rows = 1) => {
    const len = Math.round(hgt * sun.long), dx = sun.dir[0] > 0 ? -1 : 1;
    for (let r0 = 0; r0 < rows; r0++) for (let k = 0; k <= len; k++) for (let j = -Math.floor(w / 2); j <= Math.floor(w / 2); j++) {
      if (r0 && sun.long < 1) continue; if (r0 && k > len * (1 - r0 / (rows + 1))) continue;
      const taper = 1 - k / (len + 1) * 0.55; if (Math.abs(j) > w / 2 * taper) continue;
      const xx = gx + j + (sun.long < 1 ? k : dx * k), yy = sy0 - r0 + (sun.long < 1 ? Math.round(k * 0.6) : -((k * 0.18) | 0));
      if (xx < 0 || xx >= PW || yy < 0 || yy >= PH) continue;
      if ((xx + yy) % 2 && k > len * 0.75) continue;
      const o = (yy * PW + xx) * 4; const c = shadowCol([img[o], img[o + 1], img[o + 2]]);
      img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2];
    }
  };
  const stamp = (s, sx0, sy0) => {
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const c = s.c[y * s.w + x]; if (!c) continue; const X = sx0 + x, Y = sy0 + y;
      if (X < 0 || Y < 0 || X >= PW || Y >= PH) continue;
      let cc = c; if (sun.warm) cc = x < s.w * 0.45 === (sun.dir[0] < 0) ? mix(c, sun.lit, 0.25) : mix(c, sun.shade, 0.18);
      setp(X, Y, cc);
    }
  };
  const mirror = sun.dir[0] > 0;
  const items = [];
  const SPP = [OAKP, BEECHP, OLDP, OLDP];
  for (const t of W.TREES) if (visible(t.x, t.y)) items.push({ y: t.y, f: () => {
    const { sy } = at(t.x, t.y);
    if (t.k === "oak") { const deep = W.mat[t.y * PW + t.x] === M.WOODF, r = (deep ? 4.2 : 3.6) + hash(t.s, 4, 62) * 1.4;
      let s = oakCrown(r, deep ? SPP[2 + (t.s & 1)] : SPP[t.s % 3], t.s); if (mirror) s = flipS(s);
      castShadow(t.x, sy, 3, s.h * 0.7); stamp(s, t.x - (s.w >> 1), sy - s.h + 1); return; }
    let s = t.k === "pine" ? pine(t.sz, t.s, W.warm[t.y * PW + t.x] < 0.6) : spruce(t.sz, t.s); if (mirror) s = flipS(s);
    castShadow(t.x, sy, 1, s.h * 0.75); stamp(s, t.x - (s.w >> 1), sy - s.h + 1);
  } });
  const place = (ux0, uy0, s, sh0 = true, rows = 1) => {
    const gx = Math.round(U(ux0)), gy = Math.round(U(uy0));
    items.push({ y: gy, f: () => { const ss = mirror ? flipS(s) : s; const { sy } = at(gx, gy); if (sh0) castShadow(gx, sy, ss.w - 4, ss.h * (rows > 1 ? 0.42 : 0.8), rows); stamp(ss, gx - (ss.w >> 1), sy - ss.h + 1); } });
  };
  const night = sunId !== "noon";
  const MK = { hall: () => longhouse(night, 34, 14), long: () => longhouse(night, 24, 11), hut: () => hut(12, false), shed: () => boatshed(16), well: (k) => (k > 60 ? gwWell() : wellhead()),
    rack: () => rack(), wood: () => woodpile(), ship: () => longship(false), ribs: () => ribs(), tower: () => watchtower(), tent: (k) => tent(k), fire: () => cookfire(), banner: () => banner(1),
    gateW: () => gateTower(true), gateE: () => gateTower(false), cot: (k) => cottage(night && k % 2 === 0), inn: () => cottage(night, 16, true), garden: (k) => garden(k), logs: () => logpile(),
    clamp: () => clamp(), burrow: (k) => burrow(k), totem: (k) => totem(k) };
  BUILD.forEach(([k, bx, by], n) => place(bx, by, MK[k](k === "well" ? bx : n), k !== "ship" && k !== "fire" && k !== "banner", k === "gateW" || k === "gateE" ? 5 : k === "tower" ? 3 : 1));   // tall things throw a broader shadow
  // the Ravengate's curtain: broken runs of wall climbing both shoulders, stepped breaks, grass on the tops, fallen blocks
  const wallRun = (a0, a1, hgt, gaps, seed) => { const L0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
    items.push({ y: Math.round(U(Math.max(a0[1], a1[1]))), f: () => { for (let q = 0; q <= L0; q += 0.25) {
      const f = q / L0; let hh = hgt;
      for (const [g0, g1] of gaps) { if (f > g0 && f < g1) { hh = 0; break; } const dg = Math.min(Math.abs(f - g0), Math.abs(f - g1)); if (dg < 0.12) hh = Math.min(hh, 1 + Math.floor(dg / 0.03)); }
      if (!hh) continue;
      const gx = Math.round(U(a0[0] + (a1[0] - a0[0]) * f)), gy = Math.round(U(a0[1] + (a1[1] - a0[1]) * f)), { sy } = at(gx, gy);
      for (let j = 0; j < hh; j++) { let c = j === hh - 1 ? (hash(gx, seed, 321) < 0.45 ? OAKP[4] : STONEG[5]) : (j + (gx >> 2)) % 4 === 0 ? STONEG[2] : STONEG[3];
        if (sun.warm) c = mix(c, j === hh - 1 ? sun.lit : sun.shade, 0.22); setp(gx, sy - j, c); }
      setp(gx, sy + 1, STONEG[0]);
    } } }); };
  wallRun([109.8, 88.5], [103.6, 90.8], 12, [[0.45, 0.58]], 1); wallRun([100, 92.6], [93.5, 94.2], 9, [[0.55, 1.01]], 2);   // up the west shoulder, on past its top
  wallRun([122.2, 88.5], [129.4, 90.4], 12, [[0.3, 0.4]], 3); wallRun([132.8, 92.4], [138.6, 94.4], 9, [[0.7, 1.01]], 4);
  for (const [bx, by] of [[109.6, 91.2], [108.6, 90.6], [122.8, 91.0], [100.2, 88.6], [127.4, 92.0]]) items.push({ y: Math.round(U(by)), f: () => {
    const gx = Math.round(U(bx)), { sy } = at(gx, Math.round(U(by))); setp(gx, sy, STONEG[4]); setp(gx + 1, sy, STONEG[2]); setp(gx, sy + 1, STONEG[1]); setp(gx + 1, sy + 1, STONEG[0]); setp(gx + 2, sy + 1, STONEG[1]); } });
  // a stake fence across the Warrens' hill, a spring stone
  { const a0 = [175.4, 127.6], a1 = [190, 126.2], L0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
    items.push({ y: Math.round(U(127)), f: () => { for (let q = 0; q <= L0; q += 0.25) { if (q > L0 * 0.55 && q < L0 * 0.68) continue;
      const gx = Math.round(U(a0[0] + (a1[0] - a0[0]) * q / L0)), gy = Math.round(U(a0[1] + (a1[1] - a0[1]) * q / L0)), { sy } = at(gx, gy);
      for (let j = 0; j < 6; j++) setp(gx, sy - j, j === 5 ? (gx % 2 ? TIMBER[3] : TIMBER[0]) : j === 2 ? TIMBER[0] : gx % 2 ? TIMBER[2] : TIMBER[1]); setp(gx, sy + 1, TIMBER[0]); } } }); }
  place(SPRING[0] - 0.4, SPRING[1] - 0.6, boulder());
  items.sort((a, b) => a.y - b.y).forEach((it) => it.f());
  const out = { img, own, scrY, night };
  BASE.set(sunId, out);
  return out;
}
function gwWell() {                                               // the Greenwood's well-head: a stone curb, a timber frame, a little thatch roof
  const s = spr(7, 8);
  for (let x = 0; x < 7; x++) { put(s, x, 0, x === 0 || x === 6 ? null : THATCH[4]); put(s, x, 1, x < 3 ? THATCH[3] : THATCH[1]); }
  for (let y = 2; y < 5; y++) { put(s, 1, y, TIMBER[2]); put(s, 5, y, TIMBER[1]); }
  for (let x = 0; x < 7; x++) { put(s, x, 5, x < 3 ? STONEG[4] : STONEG[3]); put(s, x, 6, x < 3 ? STONEG[3] : STONEG[2]); put(s, x, 7, STONEG[1]); }
  rect(s, 2, 5, 3, 1, hx("#1a2030"));
  return outline(s, hx("#2a2018"));
}

// ---------- the living loop ----------
function animate(base, frame, sunId) {
  const W = WORLD, { mat, dW, aux, aux2 } = W;
  const img = new Uint8ClampedArray(base.img), { own, scrY } = base;
  const ph = frame / FRAMES, TAU = Math.PI * 2;
  const setp = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const o = (y * PW + x) * 4; if (a < 1) c = mix([img[o], img[o + 1], img[o + 2]], c, a); img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
  const warm = sunId !== "noon";
  const sY = (ux0, uy0) => scrY[Math.round(U(uy0)) * PW + Math.round(U(ux0))];
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const i = own[y * PW + x]; if (i < 0) continue; const m = mat[i];
    if (m === M.SEA) {
      const d = dW[i]; if (d < 1.6 || d > 13) continue;
      const gy = (i / PW) | 0, gx = i - gy * PW;
      if (W.dI[i] <= d + 0.5) {
        let bk = 0, bd = 1e9; for (let k = 0; k < ISLES.length; k++) { const s = ISLES[k], e = Math.hypot(gx - U(s.x), gy - U(s.y)) - U(s.r); if (e < bd) { bd = e; bk = k; } }
        const s = ISLES[bk], a = isleA(s, bk), u = (gx - U(s.x)) * Math.cos(a) + (gy - U(s.y)) * 1.2 * Math.sin(a);
        if (u > -U(s.r) * 0.4 || d > 7) continue;
      }
      const front = 13 * (1 - ((ph + fbm(gx / 50, gy / 50, 91) * 0.6) % 1));
      if (Math.abs(d - front) < 0.9 && hash(gx, gy, 92) < 0.75 - d * 0.03) setp(x, y, hx("#e8f2f6"), 0.85);
      else if (d < 3.2 && hash(gx, gy + frame, 93) < 0.35) setp(x, y, hx("#c6dbe4"), 0.7);
    } else if (m === M.RIVER) {
      const tor = aux[i] >= 5000, s = tor ? aux[i] - 5000 : aux[i], spd = tor ? 2 : 1;
      const v = ((s * 0.5 - frame * 1.75 * spd) % 14 + 14) % 14, gy = (i / PW) | 0, gx = i - gy * PW;
      if (v < 2.5 && aux2[i] < 0.75 && hash(gx >> 1, gy >> 1, 94) < 0.6) setp(x, y, hx("#dff2ee"), 0.8);
    }
  }
  // the drifting cloud shadow (fades in and out over the loop, so the loop is seamless)
  const env = Math.sin(ph * Math.PI); const cx0 = U(70) + ph * U(80), cy0 = U(96);
  if (env > 0.05) for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const dx = (x - cx0) / U(46), dy = (y - cy0) / U(24); if (dx * dx + dy * dy > 1.6) continue;
    const v = fbm(x / 60 - ph * 0.8, y / 40, 96) * 1.3 - (dx * dx + dy * dy) * 0.55;
    if (v > 0.34 && bay(x, y) < env * 0.85) setp(x, y, hx("#4c5488"), 0.22);
  }
  // smoke drifting east: Frostwake's hall and longhouse, the camp, the cottages, the charcoal clamp, the Warrens' fires
  for (const [hx0, hy0, ox, oy, k0, big] of [[27, 18.5, 6, -14, 0, 1], [32.5, 24.8, 3, -10, 0.4, 0], [98.6, 69.4, 0, -3, 0.6, 0], [109.6, 114.6, 3, -9, 0.2, 0],
    [120.6, 116.4, 4, -11, 0.7, 0], [117.6, 128.6, 3, -9, 0.45, 0], [128.6, 131.2, 0, -5, 0.1, 1], [181.6, 133.2, 0, -3, 0.3, 0], [190.6, 137.2, 0, -3, 0.85, 0]]) {
    const chim = [Math.round(U(hx0)) + ox, sY(hx0, hy0) + oy];
    for (let k = 0; k < 6; k++) {
      const p = (ph + k / 6 + k0) % 1, r = (big ? 1.8 : 1.3) + p * (big ? 3.6 : 2.6), px = chim[0] + p * 26 + Math.sin(p * 7 + k) * 2, py = chim[1] - 2 - p * 30;
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
        if (i * i + j * j > r * r) continue; if (bay(Math.round(px + i), Math.round(py + j)) > 1.35 - p * 1.1) continue;
        const rim = i * i + j * j > (r - 1) * (r - 1);
        setp(Math.round(px + i), Math.round(py + j), j < -r * 0.3 && i < 0 ? hx("#e2e4ee") : j > r * 0.35 || (rim && i > 0) ? hx("#666888") : hx("#9799b4"), 0.95 - p * 0.25);
      }
    }
  }
  // windows flicker at golden and sunrise: the hall, a longhouse, the inn
  if (warm) for (const [vx, vy, pts] of [[27, 18.5, [[-1, -3], [0, -3], [-9, -3], [-8, -3]]], [32.5, 24.8, [[-1, -3], [0, -3]]], [120.6, 116.4, [[-5, -5], [-4, -5]]], [128.6, 131.2, [[2, -2]]]]) {
    const gx = Math.round(U(vx)), sy = sY(vx, vy), fl = hash(frame, vx, 98) < 0.5 ? WARM : hx("#ffe0a0");
    for (const [dx, dy] of pts) setp(gx + dx, sy + dy, fl);
  }
  // ravens wheeling over the Ravengate (it has its name from them)
  for (let k = 0; k < 4; k++) {
    const a = (ph + k / 4) * TAU * (k % 2 ? -1 : 1), X = Math.round(U(GATE[0]) + Math.cos(a) * (12 + k * 5)), Y = Math.round(sY(GATE[0], GATE[1]) - 40 - k * 3 + Math.sin(a) * 6), up = (frame + k) % 4 < 2, C = hx("#14121a");
    setp(X, Y, C); setp(X - 1, Y + (up ? -1 : 0), C); setp(X + 1, Y + (up ? -1 : 0), C); setp(X - 2, Y + (up ? -2 : 1), C); setp(X + 2, Y + (up ? -2 : 1), C);
  }
  // a longship rowing south along the strand, bobbing
  { const s0 = longship(true, frame), s = sunId === "sunrise" ? flipS(s0) : s0, gx = Math.round(U(8.5)), gy = Math.round(U(64)) + (frame % 8 < 4 ? 0 : 1);
    for (let i = 0; i < 6; i++) { setp(gx + 18 + i * 2, gy + 1 + (i % 2), hx("#9cc2cc"), 0.6 - i * 0.08); setp(gx + 18 + i * 2, gy - 1 - (i % 2), hx("#9cc2cc"), 0.5 - i * 0.08); }
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (c) setp(gx - (s.w >> 1) + x, gy - s.h + 3 + y, warm ? mix(c, SUNS[sunId].lit, 0.15) : c); } }
  // gulls over the strand
  for (let k = 0; k < 3; k++) {
    const a = (ph + k / 3) * TAU, bx = U(18) + Math.cos(a) * U(7 + k), by = U(36) + Math.sin(a) * U(4) - k * 6;
    const up = (frame + k) % 4 < 2, X = Math.round(bx), Y = Math.round(by), C = hx("#f4f6fa"), D = hx("#2a2a3a");
    setp(X, Y, C); setp(X - 1, Y + (up ? -1 : 0), C); setp(X + 1, Y + (up ? -1 : 0), C); setp(X - 2, Y + (up ? -2 : 1), D); setp(X + 2, Y + (up ? -2 : 1), D);
  }
  return img;
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  const base = BASE.get(sun) || bake(sun);
  cv.width = PW; cv.height = PH;
  const img = animate(base, frame % FRAMES, sun);
  cv.getContext("2d").putImageData(new ImageData(img, PW, PH), 0, 0);
}

export const note =
  "The Greyfells and the Ravengate, the land border between the Rimewater and the Greenwood. North of the crest the " +
  "Rime's snow, spruce of the Rimeholt and Frostwake, a clan hamlet on a shelf above its strand with boats on the shingle; " +
  "the clan's watch camp sits under the pass. The road climbs to the Ravengate, the old kingdom's gutted gatehouse: two " +
  "roofless towers either side of the road, broken curtain up both shoulders, ravens. South of it the snow thins to patches " +
  "on the high ground, then fell (bent, bracken, heather), then the Greenwood's meadow and the dark Darkholt, where the " +
  "woodcutters of Ravensfoot live along the road. A branch east leads to the Warrens' first burrows. Frostwake Beck springs " +
  "from a corrie and runs to the strand; another runs north toward the Isa; the Elder rises at a spring on the south flank.";
