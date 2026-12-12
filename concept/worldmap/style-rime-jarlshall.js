// ============ World map rework, round 4 patches: JARLSHALL and the Jarl's Fjord (the Rimewater's last level) ============
// Brief: art/briefs/worldmap-patches-r4.md (piece 2). Base: style-rime-r2.js (palette, water, road, sprites, light, suns,
// loop all kept); the geography and the places are new. Patch = 240 x 160 map units from layout-final's (940, 220), 4 art
// px a unit. In it: the Jarl's Fjord winding west from the bay under the Hoarfirth's north headland to a gravel head;
// Jarlshall (layout 1060,300 drawn at 1058,313: on the fjord's north wall) as a long squared rock shelf walled on its
// landward side only (straight north palisade, corner towers, a gate reached by a ramp; the cliff is its south wall);
// the shore town and the fleet below it; Skaldhold (1090,238) as a small hold on its lane; the Drake rising from a corrie
// glacier on the Ice Crown and running north-west out of the patch, a steading in its valley; a gutted watch tower on
// the headland; the stop jarlsfjord at 1107.4,324 (nudged 2.6 units west, 6 north, off the fjord's shore).
//
// How it is made (all per-pixel at bake, no images):
//   1. A land mask (L's coast, smoothed, edges roughened by noise) and two distance fields (into land / water).
//   2. A height field: a rise from every shore (fjord walls), ridges built of ridged noise, the glacier and its
//      valley carved in, the tarn basin and the rivers cut down; the south lowland stays low (the road's country).
//   3. Materials (snow, rock by slope, gravel shores and the braided fan, glacier ice with crevasse arcs and
//      moraines, shelving sea, milky glacial water, pack floes and fast ice, the road and the stops' clearings),
//      lit from the level's sun on the height field's normals, quantised to ramps with a 4x4 Bayer dither.
//   4. Terrain shadows ray-marched at half resolution toward the sun (long at golden / sunrise).
//   5. An oblique projection (each column painted far to near, height lifts a pixel by KP): south faces of
//      crags, fjord walls and the ice cliff appear as faces in their mid tone with strata.
//   6. Sprites with the tinted one-pixel outline (outline C): snow-laden spruce, the steading, the longships,
//      rune stones, the bridge; each casts its shadow along the sun.
//   7. The living loop: surf, the river's flow, smoke, a drifting cloud shadow, gulls, a longship rowing, the
//      steading's light. Base cached per sun; a frame only adds the moving bits.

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
// the Jarl's Fjord country (patch-local units; layout-final's (940,220) is 0,0). The sea lies east, the Hoarfirth's
// mouth in the south-east corner beyond the headland, the Ice Crown and the Drakefells west.
const COAST = [[-20, -20], [148, -20], [152, -6], [160, 6], [170, 15], [178, 26], [186, 37], [194, 50], [199, 62], [206, 76],
  [209, 90], [205, 102], [198, 112], [188, 120], [176, 124], [166, 130], [166, 135], [180, 135], [198, 134], [214, 135],
  [228, 138], [222, 143], [208, 148], [196, 154], [186, 162], [176, 176], [168, 200], [-20, 200]];
// the Jarl's Fjord: a winding trough west from the bay under the headland, a dog-leg under the hall, a gravel head
const FJORDS = [
  { id: 1, p: [[190, 127], [178, 126], [166, 121.5], [156, 122], [146, 119], [137, 114.5], [128, 110.6], [118, 112.4], [108, 117], [98, 116.4], [90, 111.4], [84, 106.8], [80.5, 104.5]],
    w: [8.5, 7.6, 6.9, 6.7, 6.4, 5.8, 5.4, 5.2, 5.2, 5, 4.7, 4.3, 3.8] },
];
const ISLES = [{ x: 182, y: 8, r: 2 }, { x: 189, y: 24, r: 1.2 }, { x: 214, y: 82, r: 1.8 }, { x: 213, y: 95, r: 1.0 },
  { x: 234, y: 146, r: 1.3 }, { x: 203, y: 48, r: 1.1 }];
// hanging valleys: becks from a snow cirque to a fall off the fjord wall (the last point lies in the water)
const BECKS = [
  { p: [[98, 130], [100, 126], [102, 122], [104, 120.5]], src: [97, 131, 3.2, 1.8] },
  { p: [[132, 129], [133, 125], [134, 122], [135, 120]], src: [131.5, 130, 3, 1.7] },
  { p: [[88, 92], [89, 98], [90, 104], [90.5, 108]], src: [87.5, 91, 3.2, 1.8] },
];
const CIRQUE = [49, 106, 4.4, 2.5];                             // the Drake springs from a corrie glacier on the Ice Crown
const DRAKE_LIP = [[45, 100], [40, 89]];
const SEALBECK = [[66, 117.5], [70, 114], [73.5, 111], [76.5, 108.5]];   // the Head Beck: a spring under a rock, into the fjord's head
// the shore town on the lane under the hall, and its yard
const VLANE = [[166.2, 92.5], [160, 96.2], [153, 98.8], [146, 100.4], [139, 101.2]];
const VYARD = { x: 152, y: 102.5, rx: 15, ry: 5 };
const FORT = { x: 203, y: 144 };                                  // the broken tower on the headland
// Jarlshall (the chapter's last level): the jarl's hall on a long squared rock shelf over the fjord, walled on its
// landward side only (a straight palisade with corner towers, the cliff its south wall); NOT a ring
const JARL = { x: 118, y: 93.2, r: 16, sx: 1.32 }, JEAST = { x: 136, y: 23, rx: 10, ry: 5 }, CAMP = { x: 103, y: 78.6, rx: 7.5, ry: 2.6 };
const BUTT = [103, 111, 121, 131];                                // buttresses on the rock's south face
const knollD = (x, y) => {                                        // distance (units) to the hall's shelf: a squared superellipse
  const ux = x / S, uy = y / S, dx = Math.abs(ux - JARL.x) / JARL.sx, dy = Math.abs(uy - JARL.y) * 1.9;
  let d = Math.pow(dx ** 3.2 + dy ** 3.2, 1 / 3.2) + (fbm(x / 10, y / 10, 26) - 0.5) * (uy > JARL.y ? 0.5 : 1.4);
  if (uy > JARL.y) for (const b of BUTT) d -= 2.2 * Math.exp(-(((ux - b) / 1.6) ** 2));
  return d;
};
const RAMP = [[121, 80.2], [120.7, 82.4], [120.4, 84.4], [120.2, 86.4]];
const JLANE = [[150, 17.8], [144, 20.4], [138, 22.6], [131, 23.4]];        // Skaldhold's lane
const BLANE = [[164.6, 70], [154, 73.4], [144, 76.4], [134, 78.6], [125, 79.8], [121, 80.2]];   // the hall's lane from the road to its gate ramp
const RIDGES = [
  { p: [[-8, 112], [20, 120], [48, 134], [74, 150], [86, 164]], w: 24, h: 104 },      // the Ice Crown
  { p: [[34, 126], [62, 122], [84, 130], [96, 140]], w: 16, h: 78 },
  { p: [[-14, 30], [6, 38], [18, 46]], w: 17, h: 82 },                                  // the Drakefells' end
  { p: [[56, 22], [74, 40], [84, 58], [90, 72]], w: 19, h: 94 },                       // the fell behind the hall
  { p: [[60, -8], [90, 4], [110, 2]], w: 15, h: 70 },
  { p: [[0, 72], [10, 88], [14, 102]], w: 13, h: 72 },
  { p: [[100, 146], [126, 146], [150, 156]], w: 14, h: 56 },                            // the fjord's south fell
  { p: [[106, 38], [120, 50], [130, 64]], w: 12, h: 54 },
];
const GLACIER = [[-400, -400], [-390, -390], [-380, -380]];
const LAKE = { x: -400, y: -400, rx: 12.5, ry: 6.5, lvl: 4 };
// note 9: a skerry is never a circle. It lies along the drift (blunt, ragged head into the current, a tail tapering
// downstream), lobed, with a shallows skirt that blends into the sea, a dark wet rim, snow-capped rock on top.
const isleA = (s, k) => s.a ?? (0.15 + (k % 3) * 0.15);              // the drift runs east-south-east along the coast
const isleIn = (s, k, x, y) => {
  const a = isleA(s, k), ca = Math.cos(a), sa = Math.sin(a), dx = x - U(s.x), dy = (y - U(s.y)) * 1.2, R = U(s.r);
  let u = dx * ca + dy * sa; const v = -dx * sa + dy * ca, th = Math.atan2(v, u);
  u = u > 0 ? u / 1.7 : u / 0.95;
  const vv = v * (u > 0 ? 1 + u / (R * 1.4) : 1);
  const lob = 1 + 0.2 * Math.sin(2 * th + k * 1.7) + 0.07 * Math.sin(3 * th + k * 2.9) + 0.1 * Math.sin(5 * th + k * 0.8) + 0.06 * Math.sin(7 * th + k * 2.3);
  return Math.hypot(u, vv) < R * lob + ((fbm(x / 7, y / 7, 9) - 0.5) * 9 + (fbm(x / 3, y / 3, 19) - 0.5) * 3) * Math.max(0.5, Math.min(1, R / U(3)));
};
// the corries: each lies down its beck's slope, its low end (the lip) on the beck's first point
// the corries: each lies down its beck's slope, its low end (the lip) on the beck's first point
const CORRIES = [[CIRQUE, DRAKE_LIP], ...BECKS.map((b) => [b.src, b.p])].map(([[cx0, cy0, rx, ry], p]) => {
  const [lx, ly] = p[0], [bx, by] = p[1], dl = Math.hypot(bx - lx, by - ly) || 1, dx = (bx - lx) / dl, dy = (by - ly) / dl, R = rx * 0.95;
  return { cx: lx - dx * R, cy: ly - dy * R, rx: R, ry: ry * 1.25, dx, dy, lx, ly };
});
const BERGS = [];
const ALD = [[-400, -400], [-399, -399], [-398, -398]];
// the Drake: from its corrie's lip north-west down its own valley between the Drakefells and the fell behind the hall
const TORRENT = [[45, 100], [40, 89], [37.5, 80], [32.5, 72.5], [33.5, 62], [29, 52], [25, 42.5], [17.5, 32], [13, 21], [5.5, 11], [-1, 2.5], [-8, -8]];
const FAN = { x: -400, y: -400, r: 1, ax: -400, ay: -400, dir: 0, len: 1, half: 0.4 };
const DELTA = { ax: 73.2, ay: 111.2, dir: Math.atan2(-4.5, 5.5), len: 8.5, half: 0.62 };   // the fjord's head: a gravel delta
const YARD = { x: 42.5, y: 69, rx: 7, ry: 3.4 }, SHINGLE = { x: 143, y: 111.4, rx: 6.5, ry: 1.8 };   // the Drake steading; the strand under the drawn-up ships
const fanAt = (x, y, F = FAN) => {                             // r < 1 inside the fan; u along (0 apex), a across (-1..1)
  const FAN = F, dx = x / S - FAN.ax, dy = y / S - FAN.ay, c = Math.cos(FAN.dir), sn = Math.sin(FAN.dir);
  const along = dx * c + dy * sn, lat = -dx * sn + dy * c;
  if (along < -0.5) return { r: 9, u: 0, a: 0 };
  const a = lat / (Math.max(1.2, along) * Math.tan(FAN.half) + 1.2);
  const rag = a < 0 ? (fbm(x / 7, y / 7, 38) - 0.5) * 0.9 + (hash(x >> 2, y >> 2, 36) - 0.5) * 0.25 : 0;  // ragged east (south) side, hard west
  return { r: Math.max(Math.abs(a) + rag, along / (FAN.len * 1.08)), u: cl(along / FAN.len), a };
};
const STOPS = [[150, 18], [168, 104]];
const ROADP = [[104, -8], [118, 2], [134, 11], [150, 18], [157, 30], [161, 46], [163.4, 62], [165.2, 78], [166.2, 92.5], [167.4, 104]];
const BRIDGE = [-400, -400];
const JET = [148.6, 111.2, 149.4, 116.2];   // the jetty, shore end then water end
const WOODS = [{ x: 118, y: 156, rx: 30, ry: 6, d: 0.85 }, { x: 30, y: 58, rx: 7, ry: 16, d: 0.6 }, { x: 121, y: 33, rx: 11, ry: 6, d: 0.55 },
  { x: 152, y: 141, rx: 12, ry: 5, d: 0.7 }, { x: 182, y: 72, rx: 8, ry: 9, d: 0.5 }, { x: 68, y: 100, rx: 7, ry: 5, d: 0.5 }];

// nearest point on a polyline (px): distance, arc length, side, t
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
const M = { SEA: 0, LAKE: 1, RIVER: 2, SNOW: 3, ROCK: 4, GRAV: 5, ICE: 6, ROAD: 7, CLEAR: 8, FAST: 9, FLOE: 10, FAN: 11, YARD: 12, SHING: 13 };
let WORLD = null;
function buildWorld() {
  const N = PW * GH;
  // 1. land mask from the smoothed coast, then roughened
  const cv = document.createElement("canvas"); cv.width = PW; cv.height = GH;
  const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.beginPath();
  catmull(COAST, true, 10).forEach(([x, y], i) => (i ? c.lineTo(U(x), U(y)) : c.moveTo(U(x), U(y)))); c.closePath(); c.fill();
  // the fjords: troughs carved along a centre line, the width eased point to point, the walls wobbling a little
  const fjC = document.createElement("canvas"); fjC.width = PW; fjC.height = GH; const fc = fjC.getContext("2d");
  for (const f of FJORDS) {
    const STEP = 24, P = catmull(f.p, false, STEP);
    P.forEach(([x, y], q) => {
      const seg = Math.min(f.w.length - 2, Math.floor(q / STEP)), t = q >= (f.p.length - 1) * STEP ? 1 : (q % STEP) / STEP;
      const w = f.w[seg] + (f.w[seg + 1] - f.w[seg]) * t + (fbm(x / 9, y / 9, 2) - 0.5) * 1.2;
      for (const cc of [c, fc]) { cc.fillStyle = cc === c ? "#000" : (f.id === 1 ? "#f00" : "#0f0"); cc.beginPath(); cc.arc(U(x), U(y), U(w), 0, Math.PI * 2); cc.fill(); }
    });
  }
  const raw = c.getImageData(0, 0, PW, GH).data, fraw = fc.getImageData(0, 0, PW, GH).data; const m0 = new Uint8Array(N), fj = new Uint8Array(N);
  for (let i = 0; i < N; i++) { m0[i] = raw[i * 4] > 127 ? 1 : 0; fj[i] = fraw[i * 4] > 127 ? 1 : fraw[i * 4 + 1] > 127 ? 2 : 0; }
  const din = distTo(m0, PW, GH, 0), dout = distTo(m0, PW, GH, 1);
  const fjAny = new Uint8Array(N); for (let i = 0; i < N; i++) fjAny[i] = fj[i] ? 1 : 0;
  const dFj = distTo(fjAny, PW, GH, 1);                          // how far a pixel stands from fjord water
  const land = new Uint8Array(N), isl = new Uint8Array(N), isk = new Int16Array(N).fill(-1);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, sd = m0[i] ? din[i] : -dout[i];
    const calm = 0.3 + 0.7 * sstep(10, 44, dFj[i]);              // fjord walls stay near parallel: little wobble there
    const n = ((fbm(x / 22, y / 22, 3) - 0.5) * 18 + (fbm(x / 6, y / 6, 4) - 0.5) * 4) * calm;
    let l = sd + n > 0;
    if (!l) for (let k = 0; k < ISLES.length; k++) if (isleIn(ISLES[k], k, x, y)) { l = true; isl[i] = 1; isk[i] = k; break; }
    land[i] = l ? 1 : 0;
  }
  const dL = distTo(land, PW, GH, 0), dW = distTo(land, PW, GH, 1);   // into land from water, into water from land
  const dI = distTo(isl, PW, GH, 1);                                 // how far a sea pixel stands from a skerry

  // 2. heights (px)
  const ridges = RIDGES.map((r) => ({ ...r, pi: pathInfo(r.p) }));
  const gl = pathInfo(catmull(GLACIER, false, 5)), ald = pathInfo(catmull(ALD, false, 4)), tor = pathInfo(catmull(TORRENT, false, 4)), road = pathInfo(roadPts()), becks = [...BECKS.map((b) => pathInfo(catmull(b.p, false, 4))), pathInfo(catmull(SEALBECK, false, 4))], vlane = pathInfo(catmull(VLANE, false, 4)), jlane = pathInfo(catmull(JLANE, false, 4)), blane = pathInfo(catmull(BLANE, false, 4)), ramp = pathInfo(RAMP), foot = pathInfo(catmull([[48.5, 69.5], [52, 72], [55, 76]], false, 4));
  const h = new Float32Array(N), mat = new Uint8Array(N), aux = new Float32Array(N), aux2 = new Float32Array(N), gwid = new Float32Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x;
    if (!land[i]) { h[i] = 0; mat[i] = M.SEA; continue; }
    const uy = y / S, high = 1 - sstep(124, 172, x / S) * 0.8;
    const fk = 1 - sstep(14, 46, dFj[i]);                       // near a fjord: steep parallel walls
    let hb = 30 * (1 + 0.3 * fk) * sstep(0, 40 - 20 * fk, dL[i]) * high + 4 * sstep(0, 10, dL[i]);
    hb += (fbm(x / 46, y / 46, 5) - 0.5) * 16 * high + (fbm(x / 14, y / 14, 6) - 0.5) * 2.5;
    let hm = 0;
    for (const r of ridges) {
      const q = near(r.pi, x, y), w = U(r.w); if (q.d > w) continue;
      const k = Math.pow(1 - q.d / w, 1.35) * (0.6 + 0.75 * ridged(x / 34, y / 34, 11)) * (0.7 + 0.3 * Math.sin(q.t * 9.4 + 1));
      hm = Math.max(hm, r.h * k);
    }
    let H = Math.max(hb, hm + hb * 0.25);
    H += (ridged(x / 40, y / 40, 12) - 0.55) * Math.min(8, H * 0.14);                        // gullies and spurs
    // the glacier's valley and ice
    const g = near(gl, x, y), gw = U(g.t < 0.2 ? 9 + g.t * 6 : 10.2 - 4.5 * g.t) + (fbm(x / 9, y / 9, 13) - 0.5) * 10 + (fbm(x / 30, y / 30, 14) - 0.5) * 14;
    const gs = 26 * Math.pow(1 - g.t, 1.1) + 9;
    if (g.d < gw + U(8)) { const k = sstep(gw + U(8), gw, g.d); if (H > gs) H = H + (gs + 5 - H) * k * 0.85; else H = H + (gs - H) * k * 0.5; }
    if (g.d < gw && g.t < 0.995 && (g.t > 0.004 || g.d < gw * 0.8)) { H = gs + 2.5 * (1 - (g.d / gw) ** 2) + (fbm(x / 12, y / 12, 15) - 0.5) * 3; mat[i] = M.ICE; aux[i] = g.t; aux2[i] = (g.d / gw) * g.side; gwid[i] = gw; }
    // the tarn's basin
    const le = ((x - U(LAKE.x)) / U(LAKE.rx)) ** 2 + ((y - U(LAKE.y)) / U(LAKE.ry)) ** 2;
    if (le < 3.2) H = H + (LAKE.lvl + 3 + le * 2 - H) * sstep(3.2, 1.2, le);
    // rivers cut down
    const a = near(ald, x, y), aw = U(1.3 + 0.5 * a.t);
    if (a.d < aw + U(7)) H = H + (LAKE.lvl - 2 * a.t + 1.5 - H) * sstep(aw + U(7), aw, a.d);
    const t = near(tor, x, y), tw = U(0.5 + 1.9 * Math.min(1, t.t * 1.5));
    if (t.d < tw + U(9)) { const fl = 34 * Math.pow(1 - t.t, 1.4) + 3; if (H > fl) H = H + (fl - H) * sstep(tw + U(9), tw, t.d); }
    // the road's country stays low and even
    const r = near(road, x, y); if (r.d < U(12)) H = H + (Math.min(H, 7 + Math.max(0, r.d - U(2)) * 0.55) - H) * sstep(U(12), U(2), r.d);
    for (const [sx, sy] of STOPS) { const d = Math.hypot(x - U(sx), y - U(sy)); if (d < U(8)) H = H + (Math.min(H, 6) - H) * sstep(U(8), U(5), d); }
    { const f = fanAt(x, y, DELTA); if (f.r < 1.3) H = H + (Math.min(H, 1.5 + 3 * (1 - f.u)) - H) * sstep(1.3, 0.95, f.r); }
    
    { const e = ((x / S - VYARD.x) / (VYARD.rx + 3)) ** 2 + ((y / S - VYARD.y) / (VYARD.ry + 3)) ** 2; if (e < 1) H = H + (Math.min(H, 5) - H) * sstep(1, 0.6, e); }
    { const d = knollD(x, y);                                     // the jarl's rock: a plinth with a stepped foot, a flat top
      if (d < JARL.r + 16) H = H + (Math.min(H, 8) - H) * sstep(JARL.r + 16, JARL.r + 3, d) * (y / S > JARL.y ? 1 : 0.85);
      if (d < JARL.r + 4) H = Math.max(H, 4 + 3 * sstep(JARL.r + 1.6, JARL.r + 1.3, d) + 30 * sstep(JARL.r + 0.5, JARL.r + 0.1, d));
      const q = near(ramp, x, y); if (q.d < U(1.5) && d < JARL.r + 3.5) { H = 5 + 30 * q.t; } }
    { const e = ((x / S - CAMP.x) / (CAMP.rx + 3)) ** 2 + ((y / S - CAMP.y) / (CAMP.ry + 3)) ** 2; if (e < 1) H = H + (Math.min(H, 5) - H) * sstep(1, 0.6, e); }
    // Skaldhold sits on the slope as it lies (no cut bowl)
    { const e = Math.hypot(x / S - FORT.x, (y / S - FORT.y) * 1.3); if (e < 9) H = H + (Math.min(H, 9) - H) * sstep(9, 5, e); }
    h[i] = Math.max(0.5, H);
    if (mat[i] === M.ICE) continue;
    { const ge = (1 - g.t) * gl.L, de = Math.hypot(x - U(GLACIER[GLACIER.length - 1][0]), y - U(GLACIER[GLACIER.length - 1][1]));   // round 3: the snout stands in the tarn
      if ((ge < U(4.5) && g.d < gw + U(1.6)) || de < gw + U(2) || (le < 1.6 && de < U(11))) { mat[i] = M.LAKE; h[i] = LAKE.lvl; aux[i] = Math.min(Math.max(0, 1 - le), 0.02 + de / U(20)); continue; } }
    if (le < 1 + (fbm(x / 8, y / 8, 21) - 0.5) * 0.45 + (fbm(x / 26, y / 26, 20) - 0.5) * 0.7) { mat[i] = M.LAKE; h[i] = LAKE.lvl; aux[i] = Math.min(1 - le, 0.02 + Math.hypot(x - U(GLACIER[GLACIER.length - 1][0]), y - U(GLACIER[GLACIER.length - 1][1])) / U(20)); continue; }
    if (a.d < aw + (fbm(x / 5, y / 5, 22) - 0.5) * 3 && a.s > 10) { mat[i] = M.RIVER; aux[i] = a.s; aux2[i] = a.d / aw; h[i] = LAKE.lvl - 2 * a.t; continue; }
    if (t.d < tw + (fbm(x / 5, y / 5, 23) - 0.5) * 2.5) { mat[i] = M.RIVER; aux[i] = t.s + 5000; aux2[i] = t.d / tw; h[i] = Math.min(h[i], 34 * Math.pow(1 - t.t, 1.4) + 3); continue; }
    { let ice = false;                                          // the small hanging glaciers the becks and the torrent spring from
      for (let k = 0; k < CORRIES.length; k++) { const C = CORRIES[k], du = x / S - C.cx, dv = y / S - C.cy;   // note 9: a lobed bowl lying down the slope, never an oval
        const u = du * C.dx + dv * C.dy, v = -du * C.dy + dv * C.dx, th = Math.atan2(v / C.ry, u / C.rx);
        const lob = 1 + 0.16 * Math.sin(2 * th + k * 1.9) + 0.1 * Math.sin(3 * th + k * 0.7) + 0.06 * Math.sin(5 * th + k * 2.6);
        const tw = u > 0 ? 1 + 0.9 * u / C.rx : 1;                                          // narrowing to the lip downhill
        const e = Math.hypot(u / C.rx, v * tw / C.ry) / lob + (fbm(x / 5, y / 5, 24) - 0.5) * 0.3 + (fbm(x / 2.5, y / 2.5, 28) - 0.5) * 0.22;
        const lipD = Math.hypot(x / S - C.lx, y / S - C.ly);
        if (lipD < 0.55) { mat[i] = M.RIVER; aux[i] = 5000; aux2[i] = lipD / 0.55; ice = true; break; }   // the beck breaks out through the lip
        if (e < 1) { mat[i] = M.ICE; aux[i] = 9 + e; aux2[i] = v / C.ry - u / C.rx * 0.35 + (k % 2 ? 0.2 : -0.2); ice = true; break; }
        if (e < 1.38 + (u < 0 ? 0.25 : 0) && (u < C.rx * 0.35 || lipD < 1.4) && fbm(x / 3, y / 3, 25) > (lipD < 1.4 ? 0.2 : 0.38)) { mat[i] = M.ROCK; ice = true; break; }   // the broken rim: rock uphill, a lip at the outflow
        if (e < 1.7 && u < 0 && fbm(x / 6, y / 6, 26) > 0.55) { mat[i] = M.SNOW; h[i] += 1.5; ice = true; break; } }   // drifted snow on the headwall
      if (ice && mat[i] !== M.SNOW) continue; }
    { let bk = false;                                           // becks: thin at the source, wider toward the fall
      for (const b of becks) { const q = near(b, x, y), bw = U(0.4 + 0.4 * q.t); if (q.d < bw) { mat[i] = M.RIVER; aux[i] = q.s + 5000; aux2[i] = q.d / bw; bk = true; break; } }
      if (bk) continue; }
    mat[i] = M.SNOW;
  }
  const jrock = new Uint8Array(N), jrockM = [];                 // the jarl's rock keeps its faces through the filter
  // slope-driven rock, shores, the fan, the road
  const slope = new Float32Array(N);
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < PW - 1; x++) {
    const i = y * PW + x;
    slope[i] = Math.hypot(h[i + 1] - h[i - 1], h[i + PW] - h[i - PW]) / 2;
  }
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x;
    if (mat[i] !== M.SNOW) continue;
    const n = fbm(x / 10, y / 10, 31);
    const gul = ridged(x / 9, y / 26, 35);
    if (h[i] > 12 && (slope[i] > 0.95 + (n - 0.5) * 0.7 || (slope[i] > 0.5 && gul > 0.86))) mat[i] = M.ROCK;
    else if (dL[i] < 5 + n * 5 && h[i] < 9) mat[i] = M.GRAV;
    else if (dL[i] < 4 && h[i] >= 9) mat[i] = M.ROCK;
    { const f = fanAt(x, y, DELTA); if (f.r < 1 && h[i] < 10) { mat[i] = M.FAN; aux[i] = f.u + 10; aux2[i] = f.a; } }
    { const ye = ((x / S - YARD.x) / YARD.rx) ** 2 + ((y / S - YARD.y) / YARD.ry) ** 2 + (fbm(x / 26, y / 26, 37) - 0.5) * 1.3 + (fbm(x / 7, y / 7, 38) - 0.5) * 0.5; if (ye < 0.62 || (ye < 1 && bay(x, y) > (ye - 0.62) / 0.38)) mat[i] = M.YARD; }
    { const se = ((x / S - SHINGLE.x) / SHINGLE.rx) ** 2 + ((y / S - SHINGLE.y) / SHINGLE.ry) ** 2 + (fbm(x / 6, y / 6, 39) - 0.5) * 0.6; if (se < 1) mat[i] = M.SHING; }
    { const d = knollD(x, y); if (d < JARL.r - 0.6) mat[i] = M.YARD; else if (d < JARL.r + 2.5 && y > U(JARL.y) - U(3)) { mat[i] = M.ROCK; jrock[i] = 1; } }
    { const q = near(ramp, x, y); if (q.d < U(1.25) && knollD(x, y) < JARL.r + 3.5) { mat[i] = M.ROAD; aux[i] = q.d; aux2[i] = q.s; jrock[i] = 2; } }
    { const ye = ((x / S - CAMP.x) / CAMP.rx) ** 2 + ((y / S - CAMP.y) / CAMP.ry) ** 2 + (fbm(x / 20, y / 20, 30) - 0.5) * 1.2 + (fbm(x / 6, y / 6, 32) - 0.5) * 0.5; if (ye < 0.6 || (ye < 1 && bay(x, y) > (ye - 0.6) / 0.4)) mat[i] = M.YARD; }
    { const ve = near(blane, x, y); if (ve.d < U(0.65) + (fbm(x / 3, y / 3, 31) - 0.5) * 2) { mat[i] = M.ROAD; aux[i] = U(1.2); aux2[i] = ve.s; } }
    { const ye = ((x / S - JEAST.x) / JEAST.rx) ** 2 + ((y / S - JEAST.y) / JEAST.ry) ** 2 + (fbm(x / 22, y / 22, 29) - 0.5) * 1.4 + (fbm(x / 6, y / 6, 30) - 0.5) * 0.6; if (ye < 0.5 || (ye < 0.85 && bay(x, y) > (ye - 0.5) / 0.35)) mat[i] = M.YARD; }   // a trampled yard with a broken, dithered edge
    { const ve = near(jlane, x, y); if (ve.d < U(0.65) + (fbm(x / 3, y / 3, 28) - 0.5) * 2) { mat[i] = M.ROAD; aux[i] = U(1.2); aux2[i] = ve.s; } }
    { const ye = ((x / S - VYARD.x) / VYARD.rx) ** 2 + ((y / S - VYARD.y) / VYARD.ry) ** 2 + (fbm(x / 26, y / 26, 41) - 0.5) * 1.3 + (fbm(x / 7, y / 7, 42) - 0.5) * 0.5; if (ye < 0.62 || (ye < 1 && bay(x, y) > (ye - 0.62) / 0.38)) mat[i] = M.YARD; }
   // the beck's little delta
    { const ve = near(vlane, x, y); if (ve.d < U(0.6) + (fbm(x / 3, y / 3, 45) - 0.5) * 2) { mat[i] = M.ROAD; aux[i] = U(1.2); aux2[i] = ve.s; } }
    const fp = near(foot, x, y); if (fp.d < U(0.55) + (fbm(x / 3, y / 3, 36) - 0.5) * 2) { mat[i] = M.ROAD; aux[i] = U(1.2); aux2[i] = fp.s; }
    const r = near(road, x, y);
    if (r.d < 6.2 + (fbm(x / 30, y / 30, 33) - 0.5) * 0.8) { mat[i] = M.ROAD; aux[i] = r.d; aux2[i] = r.s; }
    for (const [sx, sy] of STOPS) {
      const d = Math.hypot(x - U(sx), (y - U(sy)) * 1.15) + (fbm(x / 7, y / 7, 34) - 0.5) * 12 + (hash(x >> 2, y >> 2, 35) - 0.5) * 4;
      if (d < 22 && mat[i] !== M.ROAD) { mat[i] = M.CLEAR; aux[i] = d / 22; }
    }
  }
  for (let i = 0; i < N; i++) if (jrock[i]) jrockM.push(i);
  // rock in a few big faces: a majority filter over the slope mask (no specks)
  { const R0 = 7, ii = new Float32Array((PW + 1) * (GH + 1));
    for (let y = 0; y < GH; y++) { let row = 0; for (let x = 0; x < PW; x++) { row += mat[y * PW + x] === M.ROCK ? 1 : 0; ii[(y + 1) * (PW + 1) + x + 1] = ii[y * (PW + 1) + x + 1] + row; } }
    const box = (x0, y0, x1, y1) => ii[y1 * (PW + 1) + x1] - ii[y0 * (PW + 1) + x1] - ii[y1 * (PW + 1) + x0] + ii[y0 * (PW + 1) + x0];
    for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
      const i = y * PW + x, m = mat[i]; if (m !== M.ROCK && m !== M.SNOW) continue;
      const x0 = Math.max(0, x - R0), y0 = Math.max(0, y - R0), x1 = Math.min(PW, x + R0 + 1), y1 = Math.min(GH, y + R0 + 1);
      const f = box(x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0));
      mat[i] = f > 0.5 ? M.ROCK : M.SNOW;
    }
    for (const i of jrockM) mat[i] = jrock[i] === 2 ? M.ROAD : M.ROCK; }
  // sea ice: fast ice as a few huge plates with long leads, then floes, then brash thinning into open water
  const floe = new Int32Array(N).fill(-1), crack = new Uint8Array(N);
  const vor = (x, y, C, sd) => {                                   // nearest two jittered seeds of a C-px cell grid
    const cx0 = Math.floor(x / C), cy0 = Math.floor(y / C); let d1 = 1e9, d2 = 1e9, id = 0;
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const cx = cx0 + k, cy = cy0 + j, sx = (cx + 0.15 + hash(cx, cy, sd) * 0.7) * C, sy = (cy + 0.15 + hash(cx, cy, sd + 1) * 0.7) * C;
      const d = Math.abs(x - sx) + Math.abs(y - sy) * 0.9 + Math.max(Math.abs(x - sx), Math.abs(y - sy)) * 0.6;   // angular plates
      if (d < d1) { d2 = d1; d1 = d; id = cy * 4096 + cx + sd * 1e6; } else if (d < d2) d2 = d;
    }
    return [d1, d2, id];
  };
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x; if (land[i]) continue;
    const ux = x / S, uy = y / S;
    const fast = fj[i] === 2 && uy > 70 + (fbm(x / 18, y / 18, 43) - 0.5) * 6 && uy < 96 + (fbm(x / 14, y / 14, 46) - 0.5) * 4;
    if (fast) {                                                     // three plates, two long leads across and one down the side arm
      const c1 = 79 + (fbm(x / 14, 3, 64) - 0.5) * 5 + (ux - 214) * 0.25, c2 = 88.5 + (fbm(x / 14, 5, 65) - 0.5) * 5 - (ux - 214) * 0.2;
      const lead = Math.min(Math.abs(uy - c1), Math.abs(uy - c2)) * S, id = uy < c1 ? 1 : uy < c2 ? 2 : 3, side = ux > 220 && uy < c2 ? 4 : id;
      if (lead > 2.2 && !(ux > 219 && ux < 220.4 && uy < c2) && dW[i] > 3) { mat[i] = M.FLOE; floe[i] = 9000 + side; aux[i] = 3; } else mat[i] = M.FAST;
      continue;
    }
    let dens = sstep(40, 0, uy) * (0.35 + 0.85 * fbm(x / 70, y / 50, 44));
    if (fj[i] === 1) dens *= 0.3;                               // the Wolfsound: the ships' lane, nearly open
    if (fj[i] === 2 && uy > 95) dens = 0;                         // the Seal Fjord's head: open water at the jetty
    else if (fj[i] === 2) dens = Math.max(dens, 0.95 * sstep(44, 66, uy + (fbm(x / 40, y / 40, 62) - 0.5) * 16));   // pack crowding in ahead of the fast ice
    const pol = Math.hypot(ux - 210, (uy - 40) * 1.4) + (fbm(x / 12, y / 12, 63) - 0.5) * 6;  // one open polynya
    if (pol < 8) dens = 0; else if (pol < 13) dens *= sstep(8, 13, pol);
    if (dens < 0.1) continue;
    const zone = dens > 0.62 ? 2 : dens > 0.34 ? 1 : 0;
    if (Math.abs(dens - 0.62) < 0.015 || Math.abs(dens - 0.34) < 0.015) continue;    // a lead between the zones
    const wx = x + (fbm(x / 26, y / 26, 47) - 0.5) * 10, wy = y + (fbm(x / 26, y / 26, 48) - 0.5) * 10;
    const C = zone === 2 ? 34 : zone === 1 ? 22 : 7;
    const [d1, d2, id] = vor(wx, wy, C, 39 + zone * 3);
    const keep = zone ? hash(id, 7, 45) < 0.35 + dens * 0.6 : hash(id, 7, 45) < dens * 1.4;
    const lead = zone === 2 ? 10 : zone === 1 ? 13 : 3, shrink = zone ? 0 : hash(id, 3, 49) * C * 0.45;
    if (keep && d2 - d1 > lead + shrink && dW[i] > 3) { mat[i] = M.FLOE; floe[i] = id; aux[i] = zone; }
  }
  // trees
  const trees = [];
  for (const w of WOODS) for (let gy0 = w.y - w.ry; gy0 < w.y + w.ry; gy0 += 1.05) for (let gx0 = w.x - w.rx; gx0 < w.x + w.rx; gx0 += 1.35) {
    const k = Math.round(gx0 * 31 + gy0 * 97), tx = gx0 + (hash(k, 1, 51) - 0.5) * 1.1, ty = gy0 + (hash(k, 2, 52) - 0.5) * 0.9;
    const e = ((tx - w.x) / w.rx) ** 2 + ((ty - w.y) / w.ry) ** 2 + (fbm(tx / 6, ty / 6, 50) - 0.5) * 0.9;
    if (e < 1 && hash(k, 3, 53) < w.d * (e < 0.6 ? 1 : 0.7)) trees.push([tx, ty, k]);
  }
  for (let k = 0; k < 220; k++) {                                // copses and strays on the low ground
    const cx = hash(k, 1, 54) * UW, cy = 6 + hash(k, 2, 55) * 156, n = 1 + Math.floor(hash(k, 3, 56) * 5);
    for (let j = 0; j < n; j++) trees.push([cx + (hash(k, j, 57) - 0.5) * 6, cy + (hash(k, j, 58) - 0.5) * 4, k * 9 + j]);
  }
  const okTree = (tx, ty) => {
    const x = Math.round(U(tx)), y = Math.round(U(ty)); if (x < 2 || x >= PW - 2 || y < 4 || y >= GH - 2) return false;
    const i = y * PW + x, m = mat[i];
    if (m !== M.SNOW || slope[i] > 0.5 || h[i] > 44) return false;
    if (near(road, x, y).d < U(3)) return false;
    for (const [sx, sy] of STOPS) if (Math.hypot(tx - sx, ty - sy) < 8.5) return false;
    if (Math.hypot(tx - YARD.x, ty - YARD.y) < 10 || knollD(U(tx), U(ty)) < JARL.r + 6 || Math.hypot(tx - JEAST.x, ty - JEAST.y) < 14 || Math.hypot(tx - CAMP.x, ty - CAMP.y) < 11 || Math.hypot(tx - VYARD.x, ty - VYARD.y) < 18 || Math.hypot(tx - FORT.x, ty - FORT.y) < 8 || Math.hypot(tx - 72, ty - 112) < 6 || Math.hypot(tx - 64.5, ty - 118.5) < 4) return false;
    return true;
  };
  const TREES = trees.filter(([x, y]) => okTree(x, y)).map(([x, y, s]) => ({ x: Math.round(U(x)), y: Math.round(U(y)), s, sz: 8 + Math.floor(hash(s, 0, 59) * 5) }));
  WORLD = { jrock, fj, land, dL, dW, dI, isk, h, mat, aux, aux2, gwid, glLen: gl.L, floe, crack, slope, TREES };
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
// the gutted watch tower on the headland: a roofless square stone tower broken down in steps toward the east, light
// through its upper windows, a fallen wall stub and blocks at its foot, snow and dead grass on the broken tops
function brokenTower() {
  const W0 = 30, H0 = 36, s = spr(W0, H0), G = RP(["#33303e", "#4e4a5a", "#6e6878", "#928c9a", "#b6b0bc"]), GR = hx("#8a7a4a");
  const x0 = 4, x1 = 19, base = H0 - 2, E = 3;                                     // the tower: south face x0..x1-E, east return x1-E..x1
  const top = (x) => (x < 9 ? 3 : x < 12 ? 6 : x < 14 ? 11 : x < 16 ? 15 : 19) + (hash(x, 1, 411) < 0.3 ? 1 : 0);   // stepped break, high west
  for (let x = x0; x <= x1; x++) { const t = top(x);
    for (let y = t; y <= base; y++) {
      let c = x === x0 ? G[4] : x <= x0 + 1 ? G[3] : x > x1 - E ? G[1] : G[2];                    // lit west edge, mid south face, shaded east return
      if (x <= x1 - E && (y + (x >> 2)) % 6 === 0 && x > x0 + 1) c = G[1];                       // coursing
      if (y === t) c = hash(x, y, 412) < 0.55 ? SN : GR;                                         // snow and dead grass on the broken top
      if (y === t + 1 && x > x1 - E) c = G[0];
      put(s, x, y, c);
    }
  }
  for (const [wx, wy] of [[7, 10], [12, 14]]) for (let j = 0; j < 4; j++) { put(s, wx, wy + j, j < 3 ? SNOW[4] : G[0]); put(s, wx + 1, wy + j, j < 3 ? SNOW[3] : G[0]); }   // sky through the roofless upper windows
  put(s, 9, 21, G[0]); put(s, 9, 22, G[0]); put(s, 9, 23, G[0]);                               // a slit
  rect(s, 10, base - 5, 3, 6, hx("#1a1620")); put(s, 10, base - 6, G[1]); put(s, 11, base - 6, G[1]); put(s, 12, base - 6, G[1]);   // the doorway
  for (let x = x1 + 1; x < x1 + 8; x++) { const t = base - 6 + Math.max(0, x - x1 - 2) + (x % 3 === 0 ? 1 : 0);    // the curtain stub, broken down to the east
    for (let y = t; y <= base; y++) put(s, x, y, y === t ? (hash(x, 3, 413) < 0.5 ? SN : GR) : y > base - 1 ? G[1] : G[2]); }
  for (const [bx, by] of [[x1 + 9, base], [x1 + 8, base - 1], [x1 + 4, base + 1], [1, base], [2, base + 1], [x1 + 10, base - 2]]) { put(s, bx, by, G[3]); put(s, bx + 1, by, G[1]); }   // fallen blocks
  for (const [gx, gy] of [[x0 - 1, base], [x0 + 3, base + 1], [x1 - 1, base + 1]]) put(s, gx, gy, GR);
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

// ---------- painting ----------
const BASE = new Map();
function bake(sunId) {
  const W = WORLD || buildWorld(); const sun = SUNS[sunId] || SUNS.noon;
  const { jrock, land, dL, dW, dI, isk, h, mat, aux, aux2, gwid, glLen, floe } = W; const N = PW * GH;
  const Ln = Math.hypot(...sun.L), L = sun.L.map((v) => v / Ln);
  // terrain shadow at half resolution
  const HW = PW >> 1, HH = GH >> 1, sh = new Uint8Array(HW * HH);
  const [ux, uy] = sun.dir, nrm = Math.hypot(ux, uy), sx = ux / nrm, sy = uy / nrm;
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) {
    const h0 = h[(y * 2) * PW + x * 2]; let px = x * 2, py = y * 2, z = h0;
    for (let k = 0; k < 160; k++) {
      px += sx * 2; py += sy * 2; z += sun.tan * 2;
      if (z > 104 || px < 0 || py < 0 || px >= PW || py >= GH) break;
      if (h[(py | 0) * PW + (px | 0)] > z + 1.5) { sh[y * HW + x] = 1; break; }
    }
  }
  const shRaw = (x, y) => (x < 0 || y < 0 || x >= PW || y >= GH) ? 0 : sh[Math.min(HH - 1, y >> 1) * HW + Math.min(HW - 1, x >> 1)];
  const shadowAt = (x, y) => {                                     // 2-px stairs; a 3-px ordered dither band at the far edge
    if (!shRaw(x, y)) return 0;
    for (let k = 1; k <= 3; k++) if (!shRaw(Math.round(x - sx * k), Math.round(y - sy * k))) return bay(x, y) < k / 4 ? 1 : 0;
    return 1;
  };
  if (!OGIVES.length) { let sp = 0.4 * glLen; for (let k = 0; k < 7; k++) { OGIVES.push([k, sp]); sp += 15 + 30 * k / 6; } }
  // ground colours
  const col = new Array(N); const lit = new Float32Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, m = mat[i];
    const xm = Math.max(0, x - 2), xp = Math.min(PW - 1, x + 2), ym = Math.max(0, y - 2), yp = Math.min(GH - 1, y + 2);
    let gx = (h[y * PW + xp] - h[y * PW + xm]) / (xp - xm), gy = (h[yp * PW + x] - h[ym * PW + x]) / (yp - ym);
    if (m === M.SNOW || m === M.CLEAR || m === M.YARD) {                     // wind-carved dunes: big soft shapes, NW wind
      const rx = (x * 0.8 + y * 0.6), ry = (-x * 0.6 + y * 0.8), k = (h[i] < 14 ? 1 : 0.35) * (m === M.SNOW ? 1 : 0.25);
      const f = (a, b) => 7 * fbm(a / 110, b / 34, 61);
      gx += k * (f(rx + 3, ry) - f(rx - 3, ry)) / 6 * 0.8 - k * (f(rx, ry + 3) - f(rx, ry - 3)) / 6 * 0.6;
      gy += k * (f(rx + 3, ry) - f(rx - 3, ry)) / 6 * 0.6 + k * (f(rx, ry + 3) - f(rx, ry - 3)) / 6 * 0.8;
    }
    const nl = Math.hypot(gx, gy, 1), d = (-gx * L[0] - gy * L[1] + L[2]) / nl;
    const shd = land[i] ? shadowAt(x, y) : (m === M.FLOE && ((x + y) & 1) ? shadowAt(x, y) : 0);   // over fjord ice, never solid
    let t = (sun.warm ? cl((d + 0.02) / 0.72) : cl((d - 0.15) / 0.85)); lit[i] = shd ? 0 : cl(sun.warm ? (d + 0.05) / 0.7 : d);
    if (shd) t = Math.min(t, 0.12);                                   // one flat shade tone; rock already in shade stays as it is
    let c;
    switch (m) {
      case M.SNOW: c = pick(SNOW3, t * 1.12 - 0.04, x, y, 0.15); break;
      case M.ROCK: { if (jrock[i] === 1) { c = t > 0.35 ? ROCK[2] : ROCK[1]; break; }
        const v = fbm(x / 22, (y + ((hash(x >> 1, 0, 65) * 3) | 0)) / 22, 64);                 // a solid snow cap, stepped drip edge
        if (h[i] > 26 && v > 0.53 && t > 0.3) c = pick(SNOW3, 0.55 + t * 0.5, x, y, 0);
        else c = pick(ROCK3, t * 1.1, x, y, 0);
        break; }
      case M.GRAV: c = pick(GRAV2, t, x, y, 0.15); if (dL[i] > 6 && fbm(x / 18, y / 18, 71) > 0.58) c = pick(SNOW3, 0.4 + t * 0.6, x, y, 0); break;
      case M.SHING: c = t > 0.45 ? GRAV[2] : GRAV[1]; break;
      case M.FAN: {
        const dl = aux[i] >= 10, F = dl ? DELTA : FAN, u = dl ? aux[i] - 10 : aux[i], a = aux2[i], wpx = (u * F.len * Math.tan(F.half) + 1.2) * S;
        c = fbm(x / 22, y / 14, 73) > 0.5 ? (t > 0.4 ? GRAV[3] : GRAV[2]) : (t > 0.4 ? GRAV[2] : GRAV[1]);
        if (u > 0.04) for (let j = 0; j < (dl ? 3 : 4); j++) {                                  // braided meltwater threads
          const aj = dl ? -0.55 + j * 0.55 + 0.16 * Math.sin(u * 9 + j * 2.3) : -0.66 + j * 0.42 + 0.17 * Math.sin(u * 8.5 + j * 2.1) + 0.06 * Math.sin(u * 23 + j);
          if (!dl && j === 3 && u < 0.35) continue;
          if (Math.abs(a - aj) * wpx < 1.05) { c = MILK[1]; break; }
        }
        break; }
      case M.ICE: {
        if (aux[i] >= 9) { const e = aux[i] - 9, fc = aux2[i] + (fbm(x / 4, y / 4, 27) - 0.5) * 0.3;   // a small corrie glacier: a lit facet, a mid one, a shaded one
          c = fc < -0.2 ? ICE[4] : fc < 0.25 ? ICE[3] : ICE[1]; if (t < 0.25 && c === ICE[4]) c = ICE[3];
          if (e > 0.8 && fc > -0.1) c = fc > 0.25 ? ICE[0] : ICE[2];                                                     // its shaded edge
          if (y < GH - 2 && mat[i + 2 * PW] !== M.ICE && mat[i + 2 * PW] !== M.ROCK) c = ICE[0]; break; }   // its snout, dark
        // round 2: the first pass's glacier, as the owner preferred it
        const tt = aux[i], lat = aux2[i], al = Math.abs(lat), along = tt * 520;
        const n1 = fbm(x / 5, y / 5, 71);
        c = pick(ICE, 0.25 + t * 0.75 + (n1 - 0.5) * 0.15, x, y);
        const arc = along - lat * lat * 26 * (0.6 + tt) + fbm(x / 14, y / 14, 74) * 9;            // crevasses concave downstream
        const fall = (tt > 0.16 && tt < 0.34) || tt > 0.84, zone = fall || al > 0.66;
        const crev = zone && (((arc % 7.5) + 7.5) % 7.5) < (fall ? 1.3 : 0.9) && fbm(x / 5, y / 5, 75) > (fall ? 0.38 : 0.5);
        if (!zone && tt > 0.36 && (((arc % 26) + 26) % 26) < 8) c = pick(ICE, 0.12 + t * 0.7, x, y);    // ogive bands below the icefall
        if (crev) c = (fbm(x / 3, y / 3, 76) > 0.5 ? ICE[0] : hx("#3d6a96"));
        if (al > 0.8 && al < 0.95 && hash(x >> 1, y >> 1, 76) < 0.7) c = pick(ROCK, 0.35 + t * 0.4, x, y);     // lateral moraines
        if (Math.abs(lat - 0.05) < 0.05 && tt > 0.3 && hash(x, y >> 1, 77) < 0.6) c = pick(ROCK, 0.45 + t * 0.3, x, y); // medial moraine
        if (tt < 0.3 && bay(x, y) * 0.18 + 0.12 > tt) c = pick(SNOW, 0.35 + t * 0.62, x, y);      // the firn: the icefield's snow
        break;
      }
      case M.LAKE: { const k = Math.max(0, aux[i]);
        c = k < 0.07 ? MILK[5] : k < 0.3 ? MILK[4] : k < 0.62 ? MILK[3] : MILK[2];
        if (k < 0.12 && y > 2 && land[i - 2 * PW] && mat[i - 2 * PW] !== M.LAKE) c = hx("#244e5a");   // the waterline under the north bank
        for (let bk = 0; bk < BERGS.length; bk++) { const [bx, by, br] = BERGS[bk], dx = x - bx, dy = (y - by) * 1.41;   // calved bergs off the snout (note 9: faceted, never ovals)
          const th = Math.atan2(dy, dx), rr = br * (1 + 0.28 * Math.sin(3 * th + bk * 2.1) + 0.16 * Math.sin(5 * th + bk * 1.3)) + 0.6, d = Math.hypot(dx, dy);
          if (d < rr) { const cr = dx * 0.55 - dy * 0.35 + (bk % 2 ? 0.4 : -0.4);                         // a crease splits a lit plane from a shaded one
            c = d > rr - 1 && dy > 0 ? hx("#3d6a96") : cr < -br * 0.15 ? FLOE[4] : cr < br * 0.35 ? FLOE[3] : FLOE[1]; }   // dark wet waterline below
          else if (d < rr + 1.6 && bay(x, y) < 0.75) c = dy > 0 && dx > -1 ? MILK[1] : MILK[4];             // a pale meltwater skirt, the shadow down-right
        }
        break; }
      case M.RIVER: {
        const k = aux2[i], tor = aux[i] >= 5000;
        c = tor ? (k > 0.6 ? MILK[5] : MILK[3]) : (k > 0.68 ? MILK[4] : MILK[2]);
        break;
      }
      case M.ROAD: {                                                                             // packed snow, two sledge ruts
        const dd = aux[i], s = aux2[i];
        c = t > 0.3 ? ROAD[3] : ROAD[2];
        if (dd < 5 && Math.abs(dd - 2.6) < 0.55 && fbm(s / 14, dd > 0 ? 1 : 2, 34) < 0.78) c = ROAD[1];
        break;
      }
      case M.CLEAR: c = t > 0.35 ? STOPC[1] : STOPC[0]; break;
      case M.YARD: c = t > 0.35 ? YARDC[1] : YARDC[0]; break;
      case M.FAST: c = SEA[1]; break;                                                           // a lead in the fast ice
      case M.FLOE: {
        const id = floe[i];
        const fst = aux[i] === 3;                                                               // fast ice: a step bluer than the snow, so the fjord reads
        c = fst ? FLOE[2] : FLOE[3];
        if (x > 0 && y > 0 && (floe[i - PW] !== id || floe[i - 1] !== id)) c = fst ? FLOE[3] : FLOE[4];        // the lit upper-left rim
        else if (x < PW - 1 && y < GH - 1 && (floe[i + PW] !== id || floe[i + 1] !== id)) c = FLOE[1];
        break; }
      default: {                                                                                 // the sea in flat bands
        const fan = Math.hypot(x / S - FAN.x, y / S - FAN.y) + (fbm(x / 16, y / 16, 90) - 0.5) * 10;
        const ni = dI[i] <= dW[i] + 0.5 && dI[i] < 18;                                          // nearest land is a skerry (note 9)
        let iu = 0, iv = 0, iR = 0, ib = 0;
        if (ni) { let bd = 1e9; for (let k = 0; k < ISLES.length; k++) { const s = ISLES[k], e = Math.hypot(x - U(s.x), y - U(s.y)) - U(s.r); if (e < bd) { bd = e; ib = k; } }
          const s = ISLES[ib], a = isleA(s, ib), ex = x - U(s.x), ey = (y - U(s.y)) * 1.2; iR = U(s.r);
          iu = ex * Math.cos(a) + ey * Math.sin(a); iv = -ex * Math.sin(a) + ey * Math.cos(a); }
        const dd = dW[i] + (fbm(x / 28, y / 28, 92) - 0.5) * 7
          + (ni ? (fbm(x / 8, y / 8, 97) - 0.5) * 9 + (iu < 0 ? 3 : -Math.min(7, iu * 0.35)) * sstep(18, 6, dI[i]) : 0);   // the shallows drawn out down the drift
        if (false && Math.abs(fbm(x / 26, y / 10, 87) - 0.5) < 0.03) { c = GRAV[3]; break; }  // gravel bars off the fan
        const ths = [8, 24, 52], dw = ni ? 2.5 : 1; let b2 = 0; for (const th of ths) if (dd > th) b2++;
        for (let q = 0; q < 3; q++) if (Math.abs(dd - ths[q]) < dw) b2 = q + ((ni ? fbm(x / 3, y / 3, 47) * 0.6 + bay(x, y) * 0.4 : bay(x, y)) < (dd - ths[q] + dw) / (2 * dw) ? 1 : 0);   // dither at each join (wider round a skerry: it blends)
        c = SEAB[b2];
        let ice = false; if (x > 1 && y > 1) { const up = [i - PW, i - 1, i - PW - 1, i - 2 * PW - 1, i - PW - 2, i - 2 * PW - 2]; ice = up.some((q) => floe[q] >= 0); }
        if (ice) { c = SHELF; break; }                                                         // the submerged shelf, lower right
        const q = x < PW - 1 && y < GH - 1 ? (floe[i + PW] >= 0 ? i + PW : floe[i + 1] >= 0 ? i + 1 : -1) : -1;
        if (q >= 0 && aux[q] <= 1) { c = FLOE[4]; break; }                                     // a white collar on the seaward floes
        if (ni) {                                                                               // a skerry: foam collar upstream, a short wake down the drift, no ring
          const bk = ib, R = iR, u = iu, v = iv;
          if (dW[i] < 2.2 + (u < 0 ? 1 : 0) && u < R * 0.3 && fbm(x / 5, y / 5, 98) < (u < 0 ? 0.8 : 0.5)) c = FLOE[4];
          else { const w0 = R * 1.8, sp = 1 + (u - w0) * 0.22;                                   // two thin wake lines spreading behind the tail
            if (u > w0 && u < w0 + U(3) + R && Math.abs(Math.abs(v) - sp) < 0.6 && (((u + hash(bk, 0, 99) * 4) | 0) % 4) < 3) c = SEA[6]; }
        } else if (dW[i] < 2.2 && fbm(x / 6, y / 6, 93) < 0.76 && !(mat[i - 1] === M.FAST || mat[i + 1] === M.FAST)) c = FLOE[4];        // the waterline, broken
        else if (dW[i] >= 4 && dW[i] < 5.2 && ((((x + y) >> 2) + ((fbm(x / 9, y / 9, 94) * 4) | 0)) & 1)) c = SEA[6];          // dashed pale line 4-5 px out
      }
    }
    if (isk[i] >= 0) {                                                                         // note 9: a skerry's top is rock by the rock rule, snow on it
      const s = ISLES[isk[i]], R = U(s.r), dl = dL[i], lt = lit[i], ex = x - U(s.x);
      if (dl < 1 + hash(x, y, 95) * 0.7) c = lt > 0.5 ? ROCK[2] : bay(x, y) < 0.6 ? ROCK[0] : ROCK[1];   // the darker wet edge at the waterline, a step darker than the rock above
      else {
        c = lt > 0.62 ? ROCK[3] : lt > 0.3 ? ROCK[2] : ROCK[1];
        if (ex > R * 0.35 && lt < 0.55) c = ROCK[1];                                              // the shaded shoulder
        if (dl > Math.max(2.2, R * 0.22) && fbm(x / 5, y / 5, 96) > 0.5 - 0.35 * Math.min(1, dl / R) - (lt > 0.3 ? 0.1 : 0)) c = lt > 0.55 ? SNOW[5] : lt > 0.3 ? SNOW[4] : lt > 0.12 ? SNOW[3] : SNOW[2];
      }
    }
    // the time of day: warm on what the sun reaches, cool violet in shade
    if (sun.warm && (land[i] || m === M.FLOE)) {
      if (!shd && lit[i] > 0.3) c = mix(c, sun.lit, 0.42 * sstep(0.3, 0.9, lit[i]));
      else c = mix(c, sun.shade, 0.3);
    } else if (sun.warm) c = mix(c, sun.shade, 0.1);
    else if (shd && land[i]) c = mix(c, sun.shade, 0.18);
    if (!jrock[i] && (m === M.SNOW || m === M.ROCK) && y < GH - 3 && (h[i] - h[i + 2 * PW]) / 2 > 1 / KP * 0.8) { c = faceCol(x, y, 10, m); if (sun.warm) c = mix(c, sun.shade, 0.25); }
    if (!jrock[i] && (m === M.SNOW || m === M.ROCK) && h[i] > 22 && x > 3 && y > 3 && x < PW - 4 && y < GH - 4) {   // crests: a lit rim on the ridge line
      const lap = 4 * h[i] - h[i - 4] - h[i + 4] - h[i - 4 * PW] - h[i + 4 * PW];
      if (lap > 8 && t > 0.35) c = sun.warm ? mix(SNOW[5], sun.lit, 0.5) : SNOW[5];
    }
    if (land[i] && m === M.SNOW && y > U(JARL.y)) { const d = knollD(x, y); if (d > JARL.r + 2.4 && d < JARL.r + 4.6) { const hq = hash(x, y, 88); if (hq < 0.07) c = ROCK[1]; else if (hq < 0.13) c = ROCK[2]; } }   // scree at the plinth's foot
    col[i] = c;
  }
  // road edges: a 1-px lit line on the north-west edge, a 1-px shaded tinted line on the south-east edge
  const isR = (q) => mat[q] === M.ROAD;
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < PW - 1; x++) {
    const i = y * PW + x; if (!isR(i) || aux[i] < 3) continue;
    if (!isR(i - PW) || !isR(i - 1)) col[i] = sun.warm ? mix(SNOW[5], sun.lit, 0.4) : SNOW[5];
    else if (!isR(i + PW) || !isR(i + 1)) col[i] = mix(ROAD[0], sun.shade, sun.warm ? 0.35 : 0.15);
  }
  // stops: 1-px tracks from the trampled patch into the road
  STOPS.forEach(([sx0, sy0], k) => { for (let j = 0; j < 3; j++) {
    const a = hash(k, j, 67) * Math.PI * 2; let x = U(sx0) + Math.cos(a) * 18, y = U(sy0) + Math.sin(a) * 16;
    for (let n = 0; n < 16; n++) { x += Math.cos(a) * 1 + (hash(k * 9 + j, n, 68) - 0.5) * 0.8; y += Math.sin(a) * 1; const q = (Math.round(y)) * PW + Math.round(x);
      if (q < 0 || q >= N || mat[q] !== M.SNOW || hash(k, n + j * 30, 69) < 0.15) continue; col[q] = mix(col[q], STOPC[0], 0.8); } } });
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
        const dep = yy - s, m = mat[i], flen = Math.min(ymin, PH) - s;                            // the face
        let c = flen < 5 && m !== M.ICE ? col[i] : faceCol(x, yy, dep, m);                       // a short step is the slope itself
        if (jrock[i] === 1) {                                                                       // the jarl's plinth, by the rock rule
          const gx = x / S, east = gx > JARL.x + JARL.r * JARL.sx * 0.8, bw = BUTT.some((b) => gx > b - 1.5 && gx < b - 0.7), bb = BUTT.some((b) => Math.abs(gx - b) < 1.6);
          const foot = flen - dep <= 3;                                                             // the stepped foot: a lighter course
          c = dep < 2 ? SNOW[4] : dep < 2 + ((hash(x >> 2, 9, 86) * 2) | 0) ? SNOW[2] : east ? ROCK[0] : foot ? (bw ? ROCK[3] : ROCK[2]) : bw ? ROCK[3] : bb ? mix(ROCK[1], ROCK[2], 0.5) : (dep === 7 && hash(x >> 3, 8, 87) > 0.4 ? ROCK[0] : ROCK[1]);
        }
        if (sun.warm) c = mix(c, sun.shade, 0.25);
        setp(x, yy, c);
      }
      ymin = s;
    }
  }
  function faceCol(x, yy, dep, m) {
        if (m === M.ICE) return dep % 5 === 3 && hash(x, 3, 83) < 0.5 ? ICE[0] : pick(ICE, 0.55 - dep * 0.03, x, yy);   // the ice cliff (first pass)
        if (m === M.SNOW && dep < 2) return SNOW[3];
        if (dep < 1 + ((hash(x >> 1, 7, 84) * 3) | 0)) return SNOW[3];                              // the snow cap's stepped drip
        if ((dep === 7 || dep === 15 || dep === 24) && hash(x >> 3, dep, 85) > 0.35) return ROCK[1];  // a few strata lines
        return dep > 30 ? ROCK[1] : ROCK[2];                                                          // a crag's face: one mid tone
  }
  const at = (gx, gy) => { const i = gy * PW + gx; return { sy: scrY[i], i }; };
  // the becks' falls: where a beck drops off the fjord wall, a white fall joined screen point to screen point, a foam pool at its foot
  const falls = [];
  const FALL = MILK[5], FALL2 = MILK[3], FOAM = hx("#e8f4f2");
  for (const b of BECKS.map((q) => q.p)) {
    const P = catmull(b, false, 24); { const [ax, ay] = P[P.length - 2], [bx, by] = P[P.length - 1], dl = Math.hypot(bx - ax, by - ay) || 1;   // run on into the water
      for (let k = 1; k < 40; k++) P.push([bx + (bx - ax) / dl * 0.25 * k, by + (by - ay) / dl * 0.25 * k]); }
    const sc = P.map(([ux0, uy0]) => { const gx = Math.round(U(ux0)), gy = Math.round(U(uy0)), i = gy * PW + gx; return { gx, i, sy: scrY[i], wet: !land[i] }; });
    const w0 = sc.findIndex((q) => q.wet); if (w0 < 1) continue;
    let b0 = w0; while (b0 > 0 && Math.hypot(P[b0][0] - P[w0][0], P[b0][1] - P[w0][1]) < 4.6) b0--;   // the lip, a few steps back from the water
    const A = sc[b0], Z = sc[w0], n = Math.max(Math.abs(Z.sy - A.sy), Math.abs(Z.gx - A.gx), 1);
    const pts = []; for (let q = 0; q <= n; q++) pts.push([Math.round(A.gx + (Z.gx - A.gx) * q / n), Math.round(A.sy + (Z.sy - A.sy) * q / n) - 1, q]);
    for (const [X, Y, q] of pts) for (let dx = -6; dx <= 6; dx++) {                       // a dark wet rock face behind the fall, 12 px wide
      if (Y < 0 || Y >= PH || X + dx < 0 || X + dx >= PW) continue; const e = Math.abs(dx) + (q < 2 ? 3 : 0) + hash(X + dx, Y, 89) * 1.5; if (e > 6.5) continue;
      setp(X + dx, Y, Math.abs(dx) > 4 ? ROCK[1] : ROCK[0]); own[Y * PW + X + dx] = -1; }
    for (const [X, Y, q] of pts) { if (Y < 0 || Y >= PH) continue;                         // the fall: two white, one pale blue
      setp(X - 1, Y, hx("#ffffff")); setp(X, Y, q % 4 === 1 ? FALL : hx("#ffffff")); setp(X + 1, Y, MILK[4]); falls.push([X - 1, Y, q], [X, Y, q]); }
    for (let j = -2; j <= 4; j++) for (let q = -7; q <= 7; q++) {                          // a ring of dark open water, then the foam fan
      const X = Z.gx + q, Y = Z.sy + j, e = (q / (q > 0 ? 7.5 : 6)) ** 2 + ((j - 1) / 3) ** 2 + (hash(X >> 1, Y, 91) - 0.5) * 0.55;   // note 9: ragged, not an oval
      if (X < 0 || X >= PW || Y < 0 || Y >= PH || e > 1) continue;
      const foam = (q / 3.4) ** 2 + ((j - 0.5) / 1.6) ** 2 + (hash(X, Y, 92) - 0.5) * 0.7 < 1; setp(X, Y, foam ? (bay(X, Y) < 0.85 ? FOAM : hx("#ffffff")) : SEA[1]); own[Y * PW + X] = -1; }
  }
  const visible = (gx, gy) => { const { sy, i } = at(gx, gy); if (sy < 0 || sy >= PH) return false; const o = own[sy * PW + gx]; return o >= 0 && Math.abs(((o / PW) | 0) - gy) <= 3; };
  // sprite shadows, then sprites (back to front)
  const shadowCol = (c) => mix(c, sun.warm ? hx("#3c3470") : hx("#4a5488"), sun.warm ? 0.42 : 0.32);
  const castShadow = (gx, sy0, w, hgt) => {
    const len = Math.round(hgt * sun.long), dx = sun.dir[0] > 0 ? -1 : 1;                       // away from the sun
    for (let k = 0; k <= len; k++) for (let j = -Math.floor(w / 2); j <= Math.floor(w / 2); j++) {
      const taper = 1 - k / (len + 1) * 0.55; if (Math.abs(j) > w / 2 * taper) continue;
      const xx = gx + j + (sun.long < 1 ? k : dx * k), yy = sy0 + (sun.long < 1 ? Math.round(k * 0.6) : -((k * 0.18) | 0)) + (sun.long < 1 ? 0 : 0);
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
  for (const t of W.TREES) if (visible(t.x, t.y)) items.push({ y: t.y, f: () => {
    let s = spruce(t.sz, t.s); if (mirror) s = flipS(s); const { sy } = at(t.x, t.y);
    castShadow(t.x, sy, 1, s.h * 0.75); stamp(s, t.x - (s.w >> 1), sy - s.h + 1);
  } });
  const place = (ux0, uy0, s, sh0 = true) => {
    const gx = Math.round(U(ux0)), gy = Math.round(U(uy0));
    items.push({ y: gy, f: () => { const ss = mirror ? flipS(s) : s; const { sy } = at(gx, gy); if (sh0) castShadow(gx, sy, ss.w - 4, ss.h * 0.8); stamp(ss, gx - (ss.w >> 1), sy - ss.h + 1); } });
  };
  const night = sunId !== "noon";
  const run = (a0, a1, hgt = 8) => { const ST = RP(["#2a1c14", "#4a3020", "#6e4c32", "#8e6a48"]), L0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);   // a straight run of stakes
    items.push({ y: Math.round(U((a0[1] + a1[1]) / 2)), f: () => { for (let q = 0; q <= L0; q += 0.25) {
      const gx = Math.round(U(a0[0] + (a1[0] - a0[0]) * q / L0)), gy = Math.round(U(a0[1] + (a1[1] - a0[1]) * q / L0)), { sy } = at(gx, gy);
      for (let j = 0; j < hgt; j++) setp(gx, sy - j, j === hgt - 1 ? (gx % 2 ? SN : ST[3]) : j === 2 ? ST[0] : gx % 2 ? ST[2] : ST[3]); setp(gx, sy - hgt, ST[0]); setp(gx, sy + 1, ST[0]);
    } } }); };
  // the Drake steading, alone in the river's valley under the Drakefells
  place(YARD.x, YARD.y - 1, longhouse(night)); place(YARD.x + 6, YARD.y + 1.8, hut(12, false)); place(YARD.x - 6.2, YARD.y + 1.6, rack()); place(YARD.x + 2.6, YARD.y + 2.6, woodpile());
  // Skaldhold: a small hold on its lane off the road, the skald's long hall, a well
  place(135, 19.4, longhouse(night, 30, 13)); place(126.6, 21.2, hut(12, night)); place(138.6, 27.6, longhouse(false, 26, 11));
  place(130.2, 28.2, hut(12, false)); place(133.6, 26.6, wellhead()); place(145.4, 25.4, rack()); place(124.5, 25.8, woodpile());
  // Jarlshall (the chapter's last level): the great hall on the squared shelf over the fjord, walled on the landward side
  { const J = JARL;
    const wl = 99.4, wr = 136.8, wy = 86.4;                                       // the north wall: two runs with the gate between
    run([wl, wy], [116.6, wy]); run([123.4, wy], [wr, wy]); run([wl, wy], [wl - 1.4, 92.2]); run([wr, wy], [wr + 1.4, 92.2]);
    place(120, wy + 0.4, gatehouse(), false);
    place(wl + 0.2, wy + 0.6, watchtower()); place(wr - 0.2, wy + 0.6, watchtower());
    place(110.2, 89.4, longhouse(false, 26, 11)); place(127.8, 89.2, longhouse(night, 26, 11));
    place(103.6, 93.6, longhouse(night, 30, 13)); place(132.6, 94, longhouse(false, 30, 13));
    place(J.x, J.y + 2.4, longhouse(night, 72, 26));                              // the jarl's great hall, the biggest roof in the north
    { const gx = Math.round(U(J.x)), gy = Math.round(U(J.y + 2.4)), gx2 = gableX();          // carved crossed gable-ends over the hall's ridge
      items.push({ y: gy + 1, f: () => { const { sy } = at(gx, gy); for (const ex of [-35, 35]) stamp(gx2, gx + ex - 3, sy - 25); } }); }
    place(100.6, 98.4, hut(12, night)); place(136.2, 98.6, hut(12, false)); place(113.4, 99.6, wellhead());
    for (const [bx, by, k] of [[-11.5, 4.2, 0], [11.8, 4.4, 1], [-4, -5.4, 1], [4, -5.4, 0], [-16.6, 6, 1], [16.8, 6, 0]]) place(J.x + bx, J.y + by, banner(k), false);
    // the host camped on the terrace behind the hall
    [[-4.8, -0.6, 0], [-1.6, -1.2, 1], [1.8, -0.9, 0], [4.9, -0.4, 1], [-2.9, 1.2, 1], [1.4, 1.3, 0]].forEach(([dx, dy, k]) => place(CAMP.x + dx, CAMP.y + dy, tent(k)));
    place(CAMP.x - 0.3, CAMP.y + 0.2, cookfire(), false); place(CAMP.x + 7.4, CAMP.y - 1.4, banner(1), false);
  }
  // the shore town on its lane: longhouses both sides, boat sheds on the strand, racks, a well
  place(149.6, 97.0, longhouse(night, 26, 11)); place(157.6, 94.4, longhouse(false, 24, 11));
  place(150.6, 104.6, longhouse(night, 28, 12)); place(158.4, 102.8, longhouse(false, 24, 11)); place(162.8, 99.6, hut(11, night, 9));
  place(141.4, 105.8, boatshed(16)); place(155.4, 108.4, boatshed(18)); place(162, 106.6, boatshed(16));
  place(155, 102, wellhead()); place(144.2, 104.4, rack());
  place(SHINGLE.x - 4.6, SHINGLE.y + 0.5, longship(false), false); place(SHINGLE.x + 4.4, SHINGLE.y + 0.9, longship(false), false);
  // the fleet moored in the fjord
  for (const [fx, fy] of [[152.5, 117.6], [162.5, 119.6], [172.5, 122.4], [157.5, 123.6], [167.5, 126.2], [131, 113.6]]) place(fx, fy, longship(false), false);
  place(65.6, 115.6, boulder());                                     // the Head Beck's spring under its rock
  place(FORT.x, FORT.y + 1.5, brokenTower());
  [[155, 13, 0], [173.6, 103.4, 1], [144, 30.5, 0], [158.6, 111.8, 1], [51, 74, 0]].forEach(([x, y, k]) => place(x, y, runestone(k)));
  items.sort((a, b) => a.y - b.y).forEach((it) => it.f());
  { // the jetty: planks lying on the water from the strand out into the fjord, posts along it, a skiff tied up
    const A = [JET[0], JET[1]], B = [JET[2], JET[3]], L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L0, uy = (B[1] - A[1]) / L0;
    for (let a = 0; a <= L0; a += 0.06) for (let c = -0.75; c <= 0.75; c += 0.12) {
      const gx = Math.round(U(A[0] + ux * a - uy * c)), gy = Math.round(U(A[1] + uy * a + ux * c)); if (gx < 0 || gy < 0 || gx >= PW || gy >= GH) continue;
      const Y = Math.round(gy - 0.5 * KP) - 1, edge = Math.abs(c) > 0.6, plank = Math.round(a * 4) % 2;
      setp(gx, Y, edge ? (c > 0 ? TIMBER[0] : TIMBER[1]) : plank ? TIMBER[2] : TIMBER[3]); own[Y * PW + gx] = -1;
      if (edge && Math.round(a * 4) % 6 === 0) { setp(gx, Y + 1, hx("#20303e")); setp(gx, Y + 2, hx("#20303e")); }
    }
    const b2 = skiff(), bg = Math.round(U(JET[2] + 2.2)), by0 = Math.round(U(JET[3] - 0.8) - 0.5 * KP); stamp(mirror ? flipS(b2) : b2, bg - 6, by0 - 3); }
  const out = { img, own, scrY, night, falls };
  BASE.set(sunId, out);
  return out;
}

// ---------- the living loop ----------
function animate(base, frame, sunId) {
  const W = WORLD, { mat, dW, aux, aux2, land } = W;
  const img = new Uint8ClampedArray(base.img), { own, scrY } = base;
  const ph = frame / FRAMES, TAU = Math.PI * 2;
  const setp = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const o = (y * PW + x) * 4; if (a < 1) c = mix([img[o], img[o + 1], img[o + 2]], c, a); img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
  const warm = sunId !== "noon";
  // surf, river flow (only where the ground pixel is what shows)
  for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
    const i = own[y * PW + x]; if (i < 0) continue; const m = mat[i];
    if (m === M.SEA) {
      const d = dW[i]; if (d < 1.6 || d > 13) continue;
      const gy = (i / PW) | 0, gx = i - gy * PW;
      if (W.dI[i] <= d + 0.5) {                                                 // note 9: round a skerry the surf breaks on its upstream side only, no ring
        let bk = 0, bd = 1e9; for (let k = 0; k < ISLES.length; k++) { const s = ISLES[k], e = Math.hypot(gx - U(s.x), gy - U(s.y)) - U(s.r); if (e < bd) { bd = e; bk = k; } }
        const s = ISLES[bk], a = isleA(s, bk), u = (gx - U(s.x)) * Math.cos(a) + (gy - U(s.y)) * 1.2 * Math.sin(a);
        if (u > -U(s.r) * 0.4 || d > 7) continue;
      }
      const front = 13 * (1 - ((ph + fbm(gx / 50, gy / 50, 91) * 0.6) % 1));
      if (Math.abs(d - front) < 0.9 && hash(gx, gy, 92) < 0.75 - d * 0.03) setp(x, y, hx("#e8f2f6"), 0.85);
      else if (d < 3.2 && hash(gx, gy + frame, 93) < 0.35) setp(x, y, hx("#c6dbe4"), 0.7);
    } else if (m === M.RIVER) {
      const tor = aux[i] >= 5000, s = tor ? aux[i] - 5000 : aux[i], spd = tor ? 3 : 1;
      const v = ((s * 0.5 - frame * 1.75 * spd) % 14 + 14) % 14, gy = (i / PW) | 0, gx = i - gy * PW;
      if (v < 2.5 && aux2[i] < 0.75 && hash(gx >> 1, gy >> 1, 94) < 0.6) setp(x, y, hx("#dff2ee"), 0.8);
    } else if (m === M.LAKE) {
      const gy = (i / PW) | 0, gx = i - gy * PW;
      if (Math.sin(gy * 0.55 + gx * 0.05 + Math.sin(gx * 0.08) * 2 - ph * TAU) > 0.93 && hash(gx >> 1, gy, 95) < 0.45) setp(x, y, hx("#d6efe8"), 0.55);
    }
  }
  // the drifting cloud shadow (fades in and out over the loop, so the loop is seamless)
  const env = Math.sin(ph * Math.PI); const cx0 = U(60) + ph * U(70), cy0 = U(70);
  if (env > 0.05) for (let y = 0; y < PH; y += 1) for (let x = 0; x < PW; x++) {
    const dx = (x - cx0) / U(46), dy = (y - cy0) / U(24); if (dx * dx + dy * dy > 1.6) continue;
    const v = fbm(x / 60 - ph * 0.8, y / 40, 96) * 1.3 - (dx * dx + dy * dy) * 0.55;
    if (v > 0.34 && bay(x, y) < env * 0.85) setp(x, y, hx("#4c5488"), 0.22);
  }
  // smoke from the longhouse, drifting east on the wind
  for (const [hx0, hy0, ox, oy, k0] of [[YARD.x, YARD.y - 1, 6, -14, 0], [135, 19.4, 4, -11, 0.5], [JARL.x, JARL.y + 2.4, 10, -23, 0.75], [103.6, 93.6, 4, -11, 0.15], [150.6, 104.6, 4, -10, 0.3], [157.6, 94.4, 3, -9, 0.85], [CAMP.x - 0.3, CAMP.y + 0.2, 0, -3, 0.6]]) {
  const chim = [Math.round(U(hx0)) + ox, scrY[Math.round(U(hy0)) * PW + Math.round(U(hx0))] + oy];
  for (let k = 0; k < 6; k++) {
    const p = (ph + k / 6 + k0) % 1, r = 1.6 + p * 3.6, px = chim[0] + p * 30 + Math.sin(p * 7 + k) * 2, py = chim[1] - 2 - p * 34;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
      if (i * i + j * j > r * r) continue; if (bay(Math.round(px + i), Math.round(py + j)) > 1.35 - p * 1.1) continue;
      const rim = i * i + j * j > (r - 1) * (r - 1);
      setp(Math.round(px + i), Math.round(py + j), j < -r * 0.3 && i < 0 ? hx("#e2e4ee") : j > r * 0.35 || (rim && i > 0) ? hx("#666888") : hx("#9799b4"), 0.95 - p * 0.25);
    }
  }
  }
  // the steading's light flickers (on at golden / sunrise; a door glow at noon)
  if (true) {
    const gx = Math.round(U(YARD.x)), sy = scrY[Math.round(U(YARD.y - 1)) * PW + gx];
    const fl = hash(frame, 1, 97) < 0.5 ? WARM : hx("#ffe0a0");
    if (warm) { for (const [dx, dy] of [[-1, -4], [0, -4], [-1, -3], [0, -3], [-12, -4], [-11, -4], [10, -4], [11, -4]]) setp(gx + dx, sy + dy, fl);
      for (let j = -2; j <= 3; j++) for (let i = -4; i <= 4; i++) if (bay(gx + i, sy + j) < 0.25) setp(gx + i, sy + 1 + j, WARM2, 0.35); }
  }
  // the village's windows flicker at golden and sunrise
  if (warm) for (const [vx, vy, pts] of [[JARL.x, JARL.y + 2.4, [[-1, -9], [0, -9], [-1, -8], [0, -8], [-22, -9], [-21, -9], [18, -9], [19, -9]]], [103.6, 93.6, [[-1, -4], [0, -4]]], [149.6, 97.0, [[-1, -3], [0, -3]]], [150.6, 104.6, [[-1, -3], [0, -3]]]]) {
    const gx = Math.round(U(vx)), sy = scrY[Math.round(U(vy)) * PW + gx], fl = hash(frame, vx, 98) < 0.5 ? WARM : hx("#ffe0a0");
    for (const [dx, dy] of pts) setp(sunId === "sunrise" ? gx - dx - 1 : gx + dx, sy + dy, fl);
  }
  // the falls: bright dashes running down
  for (const [X, Y, k] of base.falls) if ((k - frame + 64) % 4 === 0) setp(X, Y, hx("#ffffff"));
  // crows wheeling over the broken ring-fort
  for (let k = 0; k < 3; k++) {
    const a = (ph + k / 3) * TAU * (k === 1 ? -1 : 1), X = Math.round(U(FORT.x) + Math.cos(a) * (10 + k * 4)), Y = Math.round(scrY[Math.round(U(FORT.y)) * PW + Math.round(U(FORT.x))] - 22 - k * 3 + Math.sin(a) * 5), up = (frame + k) % 4 < 2, C = hx("#14121a");
    setp(X, Y, C); setp(X - 1, Y + (up ? -1 : 0), C); setp(X + 1, Y + (up ? -1 : 0), C);
  }
  // a longship rowing up the Wolfsound, bobbing
  { const s0 = longship(true, frame), s = sunId === "sunrise" ? flipS(s0) : s0, gx = Math.round(U(184)), gy = Math.round(U(129.5)) + (frame % 8 < 4 ? 0 : 1);
    for (let i = -10; i < 12; i++) { const wy = gy + 2 + (i % 3 === 0 ? 1 : 0), wx = gx - 16 - i * 0.0 + i; if (i > 2) continue; setp(wx - 4, wy + Math.abs(i) * 0, hx("#7aa6b8"), 0.6); }
    for (let i = 0; i < 6; i++) { setp(gx + 18 + i * 2, gy + 1 + (i % 2), hx("#9cc2cc"), 0.6 - i * 0.08); setp(gx + 18 + i * 2, gy - 1 - (i % 2), hx("#9cc2cc"), 0.5 - i * 0.08); }
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (c) setp(gx - (s.w >> 1) + x, gy - s.h + 3 + y, warm ? mix(c, SUNS[sunId].lit, 0.15) : c); } }
  // gulls on a loop over the fjord heads
  for (let k = 0; k < 4; k++) {
    const a = (ph + k / 4) * TAU, bx = U(k < 2 ? 150 : 204) + Math.cos(a) * U(9 + k), by = U(k < 2 ? 112 : 40) + Math.sin(a) * U(4) - k * 6;
    const up = (frame + k) % 4 < 2, X = Math.round(bx), Y = Math.round(by), C = hx("#f4f6fa"), D = hx("#2a2a3a");
    setp(X, Y, C); setp(X - 1, Y + (up ? -1 : 0), C); setp(X + 1, Y + (up ? -1 : 0), C); setp(X - 2, Y + (up ? -2 : 1), D); setp(X + 2, Y + (up ? -2 : 1), D);
    setp(X + 1, Y + 5, hx("#5a6690"), 0.4);
  }
  // seals on the fast ice edge and the skerries, lifting their heads now and then
  for (const [ux, uy, k] of [[221, 59, 0], [232, 97, 1], [200, 17.5, 2], [228, 153.5, 3], [223, 61.5, 4]]) {
    const X = Math.round(U(ux)), Y = scrY[Math.round(U(uy)) * PW + X], up = (frame + k * 3) % 8 < 2;
    setp(X, Y, hx("#3a3644")); setp(X + 1, Y, hx("#4c4858")); setp(X + 2, Y, hx("#3a3644")); setp(X - 1 + (up ? 0 : 1), Y - (up ? 1 : 0), hx("#5a5668")); setp(X + 1, Y - 1, hx("#6a6678"), 0.5);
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
  "Jarlshall and the Jarl's Fjord, the Rimewater's last level: the jarl's great hall on a squared rock shelf above a winding " +
  "fjord, walled only on its landward side (a straight palisade, corner towers, a ramp to the gate), the host's tents " +
  "behind it, a shore town on its lane with boat sheds, a jetty and the fleet moored in the fjord. Skaldhold is a small " +
  "hold on the road north; the Drake springs from a corrie glacier on the Ice Crown and runs north-west past a lone " +
  "steading; becks fall off the fjord walls; a gutted watch tower stands on the Hoarfirth's north headland.";
