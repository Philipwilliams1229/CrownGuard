// ============ World map rework, PART B: the RIMEWATER, close up (concept round 1) ============
// Brief: art/briefs/worldmap-round1.md (PART B, then "The owner's pick: L"). A real piece of layout L
// (concept/worldmap/layout-l.js): the north fjord coast between the Wolfsound and the Seal Fjord, with the
// Glacier of the Ald calving into its meltwater tarn, the Aldwater leaving it south. Patch = 240 x 160 map units
// from L's (448, 64), 4 art px a unit. Glacier Foot is drawn ~19 units north of L's waypoint (564,229 -> 564,210)
// so the tarn, the snout and the stop all fit with a band of sea kept at the top.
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
const COAST = [[-20, 33], [7, 28], [14, 50], [22, 74], [29, 97], [34, 110], [39, 112], [45, 99], [52, 74], [60, 50], [67, 28],
  [95, 19], [132, 13], [160, 14], [182, 16], [189, 40], [197, 62], [204, 88], [209, 104], [214, 105], [220, 88], [229, 62],
  [236, 38], [244, 18], [262, 16], [262, 210], [-20, 210]];
const ISLES = [{ x: 15, y: 9, r: 5.5 }, { x: 98, y: 6, r: 3.4 }, { x: 197, y: 25, r: 1.7 }, { x: 206, y: 32, r: 1.3 },
  { x: 224, y: 27, r: 2.1 }, { x: 48, y: 20, r: 1.2 }, { x: 213, y: 40, r: 1.0 }];
const RIDGES = [
  { p: [[58, 46], [71, 63], [80, 80], [85, 97]], w: 14, h: 70 },
  { p: [[78, 38], [100, 34], [120, 36], [132, 46], [128, 62]], w: 15, h: 78 },
  { p: [[180, 32], [170, 50], [160, 72], [152, 93], [146, 108]], w: 15, h: 80 },
  { p: [[132, 34], [140, 26], [156, 22], [172, 28], [176, 38]], w: 11, h: 62 },
  { p: [[236, 48], [245, 76]], w: 13, h: 60 },
  { p: [[-6, 56], [4, 80], [8, 98]], w: 11, h: 48 },
  { p: [[150, 150], [172, 156]], w: 9, h: 9 },
];
const GLACIER = [[152, 36], [160, 46], [160, 58], [150, 70], [133, 82], [116, 94], [104, 104], [99, 110]];
const LAKE = { x: 97, y: 117, rx: 12.5, ry: 6.5, lvl: 4 };
const BERGS = [[378, 450, 4], [398, 445, 3], [366, 460, 2.5], [410, 458, 2], [388, 466, 3.5], [352, 452, 2]];
const ALD = [[101, 122], [107, 131], [116, 138], [120, 145], [124, 152], [129, 160], [133, 170]];
const TORRENT = [[88, 72], [81, 83], [72, 94], [64, 101], [58, 104]];
// the gravel fan: apex at the valley mouth, spreading west-south-west to the fjord head
const FAN = { x: 41, y: 113, r: 10, ax: 59, ay: 104, dir: Math.atan2(6.5, -21), len: 23, half: 0.42 };
const YARD = { x: 62, y: 121, rx: 15, ry: 7.5 }, SHINGLE = { x: 44, y: 112.5, rx: 8, ry: 3.2 };
const fanAt = (x, y) => {                                      // r < 1 inside the fan; u along (0 apex), a across (-1..1)
  const dx = x / S - FAN.ax, dy = y / S - FAN.ay, c = Math.cos(FAN.dir), sn = Math.sin(FAN.dir);
  const along = dx * c + dy * sn, lat = -dx * sn + dy * c;
  if (along < -0.5) return { r: 9, u: 0, a: 0 };
  const a = lat / (Math.max(1.2, along) * Math.tan(FAN.half) + 1.2);
  const rag = a < 0 ? (fbm(x / 7, y / 7, 38) - 0.5) * 0.9 + (hash(x >> 2, y >> 2, 36) - 0.5) * 0.25 : 0;  // ragged east (south) side, hard west
  return { r: Math.max(Math.abs(a) + rag, along / (FAN.len * 1.08)), u: cl(along / FAN.len), a };
};
const STOPS = [[27, 126], [108, 145], [204, 128]];
const ROADP = [[-6, 152], [8, 139], [27, 126], [47, 132], [70, 140], [92, 145], [108, 145], [124, 143], [146, 138],
  [168, 133], [186, 130], [204, 128], [222, 120], [246, 107]];
const BRIDGE = [119, 144];
const WOODS = [{ x: 214, y: 148, rx: 32, ry: 14, d: 0.9 }, { x: 60, y: 154, rx: 20, ry: 8, d: 0.75 },
  { x: 8, y: 108, rx: 10, ry: 15, d: 0.7 }, { x: 140, y: 118, rx: 10, ry: 7, d: 0.6 }, { x: 228, y: 96, rx: 9, ry: 10, d: 0.55 },
  { x: 176, y: 112, rx: 9, ry: 6, d: 0.5 }];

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
  const raw = c.getImageData(0, 0, PW, GH).data; const m0 = new Uint8Array(N);
  for (let i = 0; i < N; i++) m0[i] = raw[i * 4] > 127 ? 1 : 0;
  const din = distTo(m0, PW, GH, 0), dout = distTo(m0, PW, GH, 1);
  const land = new Uint8Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, sd = m0[i] ? din[i] : -dout[i];
    const n = (fbm(x / 22, y / 22, 3) - 0.5) * 18 + (fbm(x / 6, y / 6, 4) - 0.5) * 4;
    let l = sd + n > 0;
    for (const s of ISLES) { const r = Math.hypot(x - U(s.x), (y - U(s.y)) * 1.2); if (r < U(s.r) + (fbm(x / 7, y / 7, 9) - 0.5) * 9) l = true; }
    land[i] = l ? 1 : 0;
  }
  const dL = distTo(land, PW, GH, 0), dW = distTo(land, PW, GH, 1);   // into land from water, into water from land

  // 2. heights (px)
  const ridges = RIDGES.map((r) => ({ ...r, pi: pathInfo(r.p) }));
  const gl = pathInfo(catmull(GLACIER, false, 5)), ald = pathInfo(catmull(ALD, false, 4)), tor = pathInfo(catmull(TORRENT, false, 4)), road = pathInfo(roadPts()), foot = pathInfo(catmull([[63, 124], [61, 130], [56, 135], [52, 137]], false, 4));
  const h = new Float32Array(N), mat = new Uint8Array(N), aux = new Float32Array(N), aux2 = new Float32Array(N), gwid = new Float32Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x;
    if (!land[i]) { h[i] = 0; mat[i] = M.SEA; continue; }
    const uy = y / S, high = 1 - sstep(92, 128, uy) * 0.88;
    let hb = 30 * sstep(0, 40, dL[i]) * high + 4 * sstep(0, 10, dL[i]);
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
    const t = near(tor, x, y), tw = U(0.55 + 0.6 * t.t);
    if (t.d < tw + U(5)) { const fl = 40 * Math.pow(1 - t.t, 1.4); if (H > fl) H = H + (fl - H) * sstep(tw + U(5), tw, t.d); }
    // the road's country stays low and even
    const r = near(road, x, y); if (r.d < U(12)) H = H + (Math.min(H, 7 + Math.max(0, r.d - U(2)) * 0.55) - H) * sstep(U(12), U(2), r.d);
    for (const [sx, sy] of STOPS) { const d = Math.hypot(x - U(sx), y - U(sy)); if (d < U(8)) H = H + (Math.min(H, 6) - H) * sstep(U(8), U(5), d); }
    { const f = fanAt(x, y); if (f.r < 1.25) H = H + (Math.min(H, 2 + 5 * f.u) - H) * sstep(1.25, 0.95, f.r); }
    { const e = ((x / S - YARD.x) / (YARD.rx + 3)) ** 2 + ((y / S - YARD.y) / (YARD.ry + 3)) ** 2; if (e < 1) H = H + (Math.min(H, 7) - H) * sstep(1, 0.6, e); }
    h[i] = Math.max(0.5, H);
    if (mat[i] === M.ICE) continue;
    if (le < 1 + (fbm(x / 8, y / 8, 21) - 0.5) * 0.45 + (fbm(x / 26, y / 26, 20) - 0.5) * 0.7) { mat[i] = M.LAKE; h[i] = LAKE.lvl; aux[i] = 1 - le; continue; }
    if (a.d < aw + (fbm(x / 5, y / 5, 22) - 0.5) * 3 && a.s > 10) { mat[i] = M.RIVER; aux[i] = a.s; aux2[i] = a.d / aw; h[i] = LAKE.lvl - 2 * a.t; continue; }
    if (t.d < tw) { mat[i] = M.RIVER; aux[i] = t.s + 5000; aux2[i] = t.d / tw; h[i] = Math.min(h[i], 40 * Math.pow(1 - t.t, 1.4)); continue; }
    mat[i] = M.SNOW;
  }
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
    { const f = fanAt(x, y); if (f.r < 1 && h[i] < 12) { mat[i] = M.FAN; aux[i] = f.u; aux2[i] = f.a; } }
    { const ye = ((x / S - YARD.x) / YARD.rx) ** 2 + ((y / S - YARD.y) / YARD.ry) ** 2 + (fbm(x / 9, y / 9, 37) - 0.5) * 0.7; if (ye < 1) mat[i] = M.YARD; }
    { const se = ((x / S - SHINGLE.x) / SHINGLE.rx) ** 2 + ((y / S - SHINGLE.y) / SHINGLE.ry) ** 2 + (fbm(x / 6, y / 6, 39) - 0.5) * 0.6; if (se < 1) mat[i] = M.SHING; }
    const fp = near(foot, x, y); if (fp.d < U(0.55) + (fbm(x / 3, y / 3, 36) - 0.5) * 2) { mat[i] = M.ROAD; aux[i] = U(1.2); aux2[i] = fp.s; }
    const r = near(road, x, y);
    if (r.d < 6.2 + (fbm(x / 30, y / 30, 33) - 0.5) * 0.8) { mat[i] = M.ROAD; aux[i] = r.d; aux2[i] = r.s; }
    for (const [sx, sy] of STOPS) {
      const d = Math.hypot(x - U(sx), (y - U(sy)) * 1.15) + (fbm(x / 7, y / 7, 34) - 0.5) * 12 + (hash(x >> 2, y >> 2, 35) - 0.5) * 4;
      if (d < 22 && mat[i] !== M.ROAD) { mat[i] = M.CLEAR; aux[i] = d / 22; }
    }
  }
  // rock in a few big faces: a majority filter over the slope mask (no specks)
  { const R0 = 7, ii = new Float32Array((PW + 1) * (GH + 1));
    for (let y = 0; y < GH; y++) { let row = 0; for (let x = 0; x < PW; x++) { row += mat[y * PW + x] === M.ROCK ? 1 : 0; ii[(y + 1) * (PW + 1) + x + 1] = ii[y * (PW + 1) + x + 1] + row; } }
    const box = (x0, y0, x1, y1) => ii[y1 * (PW + 1) + x1] - ii[y0 * (PW + 1) + x1] - ii[y1 * (PW + 1) + x0] + ii[y0 * (PW + 1) + x0];
    for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
      const i = y * PW + x, m = mat[i]; if (m !== M.ROCK && m !== M.SNOW) continue;
      const x0 = Math.max(0, x - R0), y0 = Math.max(0, y - R0), x1 = Math.min(PW, x + R0 + 1), y1 = Math.min(GH, y + R0 + 1);
      const f = box(x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0));
      mat[i] = f > 0.5 ? M.ROCK : M.SNOW;
    } }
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
    const fast = ux > 190 && ux < 232 && uy > 70 + (fbm(x / 18, y / 18, 43) - 0.5) * 22;
    if (fast) {                                                     // 2-3 huge plates, long leads between
      const [d1, d2, id] = vor(x + (fbm(x / 30, y / 30, 42) - 0.5) * 30, y, 120, 61);
      if (d2 - d1 > 4 && dW[i] > 3) { mat[i] = M.FLOE; floe[i] = id; aux[i] = 3; } else mat[i] = M.FAST;
      continue;
    }
    let dens = sstep(40, 0, uy) * (0.35 + 0.85 * fbm(x / 70, y / 50, 44));
    if (ux < 66 && uy > 22) dens *= 0.3;                      // the Wolfsound: the ships' lane, nearly open
    dens = Math.max(dens, sstep(80, 42, uy + (fbm(x / 40, y / 40, 62) - 0.5) * 30) * sstep(176, 196, ux + (fbm(x / 30, y / 30, 60) - 0.5) * 24) * 0.95);     // pack crowding the Seal Fjord's mouth
    const pol = Math.hypot(ux - 207, (uy - 52) * 1.4) + (fbm(x / 12, y / 12, 63) - 0.5) * 6;  // one open polynya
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
    const cx = hash(k, 1, 54) * UW, cy = 92 + hash(k, 2, 55) * 70, n = 1 + Math.floor(hash(k, 3, 56) * 5);
    for (let j = 0; j < n; j++) trees.push([cx + (hash(k, j, 57) - 0.5) * 6, cy + (hash(k, j, 58) - 0.5) * 4, k * 9 + j]);
  }
  const okTree = (tx, ty) => {
    const x = Math.round(U(tx)), y = Math.round(U(ty)); if (x < 2 || x >= PW - 2 || y < 4 || y >= GH - 2) return false;
    const i = y * PW + x, m = mat[i];
    if (m !== M.SNOW || slope[i] > 0.5 || h[i] > 44) return false;
    if (near(road, x, y).d < U(3)) return false;
    for (const [sx, sy] of STOPS) if (Math.hypot(tx - sx, ty - sy) < 8.5) return false;
    if (Math.hypot(tx - 60, ty - 118) < 15 || Math.hypot(tx - BRIDGE[0], ty - BRIDGE[1]) < 7) return false;
    return true;
  };
  const TREES = trees.filter(([x, y]) => okTree(x, y)).map(([x, y, s]) => ({ x: Math.round(U(x)), y: Math.round(U(y)), s, sz: 8 + Math.floor(hash(s, 0, 59) * 5) }));
  WORLD = { land, dL, dW, h, mat, aux, aux2, gwid, glLen: gl.L, floe, crack, slope, TREES };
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
function longhouse(lit) {                                     // 40 x 16: a bowed ridge, snow on the west slope, the east dark
  const W0 = 40, s = spr(W0, 16), RL = hx("#c9d3ea"), RD = hx("#8d97c0"), RDD = hx("#6c7099");
  for (let x = 0; x < W0; x++) {
    const u = (x - (W0 - 1) / 2) / ((W0 - 1) / 2), ridge = Math.round(1 + 2.2 * u * u), eave = 9;   // the ridge bows down to each end
    for (let y = ridge; y <= eave; y++) {
      if ((x === 0 || x === W0 - 1) && y < ridge + 2) continue;
      let c = x < W0 * 0.5 ? (y < (ridge + eave) / 2 ? SN : RL) : (y < (ridge + eave) / 2 ? RL : RD);   // west half lit, east half shaded
      if (x > W0 - 6) c = RD; if (x > W0 - 3) c = RDD;                                         // the east hip, dark
      if (y === ridge) c = x < W0 - 6 ? hx("#ffffff") : RL;                                    // the 1-px ridge
      if (y === eave) c = RDD;                                                                 // the eave's shadow line
      put(s, x, y, c);
    }
  }
  for (let y = 10; y < 15; y++) for (let x = 1; x < W0 - 1; x++) put(s, x, y, x > W0 - 8 ? TIMBER[1] : x % 4 === 0 ? TIMBER[1] : TIMBER[2]);
  rect(s, 19, 11, 2, 4, lit ? WARM : hx("#2a1a14")); if (lit) { put(s, 19, 11, WARM2); }     // the 2-px doorway glow
  for (const wx of [8, 30]) { rect(s, wx, 11, 2, 2, lit ? WARM : TIMBER[0]); if (lit) put(s, wx + 2, 12, WARM2); }
  for (let x = 1; x < W0 - 1; x++) put(s, x, 15, TIMBER[0]);
  put(s, 0, 1, TIMBER[3]); put(s, 1, 0, TIMBER[3]); put(s, W0 - 1, 1, TIMBER[2]); put(s, W0 - 2, 0, TIMBER[2]);   // crossed gable boards
  put(s, 25, 2, hx("#3a3044")); put(s, 26, 2, hx("#3a3044"));                                  // the smoke hole
  return outline(s, hx("#2a2440"));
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
  const { land, dL, dW, h, mat, aux, aux2, gwid, glLen, floe } = W; const N = PW * GH;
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
      case M.ROCK: {
        const v = fbm(x / 22, (y + ((hash(x >> 1, 0, 65) * 3) | 0)) / 22, 64);                 // a solid snow cap, stepped drip edge
        if (h[i] > 26 && v > 0.53 && t > 0.3) c = pick(SNOW3, 0.55 + t * 0.5, x, y, 0);
        else c = pick(ROCK3, t * 1.1, x, y, 0);
        break; }
      case M.GRAV: c = pick(GRAV2, t, x, y, 0.15); if (dL[i] > 6 && fbm(x / 18, y / 18, 71) > 0.58) c = pick(SNOW3, 0.4 + t * 0.6, x, y, 0); break;
      case M.SHING: c = t > 0.45 ? GRAV[2] : GRAV[1]; break;
      case M.FAN: {
        const u = aux[i], a = aux2[i], wpx = (u * FAN.len * Math.tan(FAN.half) + 1.2) * S;
        c = fbm(x / 22, y / 14, 73) > 0.5 ? (t > 0.4 ? GRAV[3] : GRAV[2]) : (t > 0.4 ? GRAV[2] : GRAV[1]);
        if (u > 0.04) for (let j = 0; j < 4; j++) {                                             // 3-4 braided meltwater threads
          const aj = -0.66 + j * 0.42 + 0.17 * Math.sin(u * 8.5 + j * 2.1) + 0.06 * Math.sin(u * 23 + j);
          if (j === 3 && u < 0.35) continue;
          if (Math.abs(a - aj) * wpx < 1.05) { c = MILK[1]; break; }
        }
        break; }
      case M.ICE: {
        const tt = aux[i], lat = aux2[i], al = Math.abs(lat), gw = gwid[i] || 30, sp = tt * glLen;
        c = pick(ICE3, t * 0.82, x, y, 0);
        if (tt < 0.3 && tt < 0.21 + ((x >> 2) & 1) * 0.015) c = pick(SNOW3, 0.45 + t * 0.6, x, y, 0);   // the firn, a stepped lower edge
        if (tt > 0.36) {                                                                         // ogives: arcs widening and bulging toward the snout
          const off = sp - lat * lat * gw * (0.25 + 0.75 * tt);
          for (const [k, ok] of OGIVES) if (Math.abs(off - ok) < 1.6 && hash(k, Math.floor((lat + 1) * 2.2), 66) > 0.22) { c = ICE[1]; break; }
        }
        for (const cm of [-0.33, 0.3]) if (tt > 0.34 && Math.abs(lat - cm) * gw < 1.05) c = ROCK[2];   // two medial moraines
        if (al > 0.9) c = GRAV[2];                                                              // lateral moraines
        for (const [ct, cl0] of CREV) if (Math.abs(sp - ct * glLen) < 1 && Math.abs(lat - cl0) * gw < 3.5) c = ICE[0];   // crevasse dashes
        if (x < PW - 2 && (mat[i + 1] !== M.ICE || mat[i + 2] !== M.ICE) && al > 0.5) c = mix(ICE[0], ROCK[1], 0.35);     // the shaded trench, east edge
        break;
      }
      case M.LAKE: { const k = Math.max(0, aux[i]);
        c = k < 0.07 ? MILK[5] : k < 0.3 ? MILK[4] : k < 0.62 ? MILK[3] : MILK[2];
        if (k < 0.12 && y > 2 && land[i - 2 * PW] && mat[i - 2 * PW] !== M.LAKE) c = hx("#244e5a");   // the waterline under the north bank
        for (const [bx, by, br] of BERGS) { const dx = x - bx, dy = y - by, e = dx * dx / (br * br) + dy * dy / (br * br * 0.5);   // calved bergs off the snout
          if (e < 1 + (hash(x, y, 89) - 0.5) * 0.5) c = dx + dy < -br * 0.3 ? FLOE[4] : dx + dy > br * 0.5 ? FLOE[1] : FLOE[3];
          else if (e < 1.6 && dy > 0 && dx > -1) c = MILK[1]; }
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
        c = FLOE[3];
        if (x > 0 && y > 0 && (floe[i - PW] !== id || floe[i - 1] !== id)) c = FLOE[4];        // the lit upper-left rim
        else if (x < PW - 1 && y < GH - 1 && (floe[i + PW] !== id || floe[i + 1] !== id)) c = FLOE[1];
        break; }
      default: {                                                                                 // the sea in flat bands
        const fan = Math.hypot(x / S - FAN.x, y / S - FAN.y) + (fbm(x / 16, y / 16, 90) - 0.5) * 10;
        const dd = dW[i] * (fan < 16 ? 0.35 + 0.65 * fan / 16 : 1) + (fbm(x / 28, y / 28, 92) - 0.5) * 7;
        if (fan < 14 && dW[i] < 16 && Math.abs(fbm(x / 26, y / 10, 87) - 0.5) < 0.03) { c = GRAV[3]; break; }  // gravel bars off the fan
        const ths = [8, 24, 52]; let b2 = 0; for (const th of ths) if (dd > th) b2++;
        for (let q = 0; q < 3; q++) if (Math.abs(dd - ths[q]) < 1) b2 = q + (bay(x, y) < (dd - ths[q] + 1) / 2 ? 1 : 0);   // 2-px dither at each join
        c = SEAB[b2];
        let ice = false; if (x > 1 && y > 1) { const up = [i - PW, i - 1, i - PW - 1, i - 2 * PW - 1, i - PW - 2, i - 2 * PW - 2]; ice = up.some((q) => floe[q] >= 0); }
        if (ice) { c = SHELF; break; }                                                         // the submerged shelf, lower right
        const q = x < PW - 1 && y < GH - 1 ? (floe[i + PW] >= 0 ? i + PW : floe[i + 1] >= 0 ? i + 1 : -1) : -1;
        if (q >= 0 && aux[q] <= 1) { c = FLOE[4]; break; }                                     // a white collar on the seaward floes
        if (dW[i] < 2.2 && fbm(x / 6, y / 6, 93) < 0.76 && !(mat[i - 1] === M.FAST || mat[i + 1] === M.FAST)) c = FLOE[4];        // the waterline, broken
        else if (dW[i] >= 4 && dW[i] < 5.2 && ((((x + y) >> 2) + ((fbm(x / 9, y / 9, 94) * 4) | 0)) & 1)) c = SEA[6];          // dashed pale line 4-5 px out
      }
    }
    // the time of day: warm on what the sun reaches, cool violet in shade
    if (sun.warm && (land[i] || m === M.FLOE)) {
      if (!shd && lit[i] > 0.3) c = mix(c, sun.lit, 0.42 * sstep(0.3, 0.9, lit[i]));
      else c = mix(c, sun.shade, 0.3);
    } else if (sun.warm) c = mix(c, sun.shade, 0.1);
    else if (shd && land[i]) c = mix(c, sun.shade, 0.18);
    if ((m === M.SNOW || m === M.ROCK) && y < GH - 3 && (h[i] - h[i + 2 * PW]) / 2 > 1 / KP * 0.8) { c = faceCol(x, y, 10, m); if (sun.warm) c = mix(c, sun.shade, 0.25); }
    if ((m === M.SNOW || m === M.ROCK) && h[i] > 22 && x > 3 && y > 3 && x < PW - 4 && y < GH - 4) {   // crests: a lit rim on the ridge line
      const lap = 4 * h[i] - h[i - 4] - h[i + 4] - h[i - 4 * PW] - h[i + 4 * PW];
      if (lap > 8 && t > 0.35) c = sun.warm ? mix(SNOW[5], sun.lit, 0.5) : SNOW[5];
    }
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
        if (sun.warm) c = mix(c, sun.shade, 0.25);
        setp(x, yy, c);
      }
      ymin = s;
    }
  }
  function faceCol(x, yy, dep, m) {
        if (m === M.ICE) return dep % 6 === 4 && hash(x >> 2, 3, 83) < 0.6 ? ICE[0] : ICE[1];       // the ice cliff
        if (m === M.SNOW && dep < 2) return SNOW[3];
        if (dep < 1 + ((hash(x >> 1, 7, 84) * 3) | 0)) return SNOW[3];                              // the snow cap's stepped drip
        if ((dep === 7 || dep === 15 || dep === 24) && hash(x >> 3, dep, 85) > 0.35) return ROCK[1];  // a few strata lines
        return dep > 30 ? ROCK[1] : ROCK[2];                                                          // a crag's face: one mid tone
  }
  const at = (gx, gy) => { const i = gy * PW + gx; return { sy: scrY[i], i }; };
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
  place(61, 120, longhouse(night)); place(73, 117, hut(14, night)); place(52, 117, hut(14, false)); place(67, 125.5, hut(13, false, 9));
  place(76.5, 123.5, rack()); place(50.5, 123.5, ribs());
  place(41.5, 112.4, longship(false), false); place(46.5, 113.6, longship(false), false);
  place(56, 122, woodpile()); place(72, 121.2, woodpile());
  [[86, 137, 0], [190, 121, 1], [128, 150, 0], [16, 132, 1], [21.5, 121, 0], [113, 140, 1], [210, 123, 0]].forEach(([x, y, k]) => place(x, y, runestone(k)));
  items.sort((a, b) => a.y - b.y).forEach((it) => it.f());
  // the bridge sits over the river, drawn last of the ground things
  { const b = bridge(), gx = Math.round(U(BRIDGE[0])), gy = Math.round(U(BRIDGE[1])), { sy } = at(gx, gy); const bb = mirror ? flipS(b) : b; stamp(bb, gx - 13, sy - 8);
    for (let y = 0; y < bb.h; y++) for (let x = 0; x < bb.w; x++) if (bb.c[y * bb.w + x]) { const X = gx - 13 + x, Y = sy - 8 + y; if (X >= 0 && Y >= 0 && X < PW && Y < PH) own[Y * PW + X] = -1; } }
  const out = { img, own, scrY, night };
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
  const chim = [Math.round(U(61)) + 6, scrY[Math.round(U(120)) * PW + Math.round(U(61))] - 14];
  for (let k = 0; k < 6; k++) {
    const p = (ph + k / 6) % 1, r = 1.6 + p * 3.6, px = chim[0] + p * 30 + Math.sin(p * 7 + k) * 2, py = chim[1] - 2 - p * 34;
    for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
      if (i * i + j * j > r * r) continue; if (bay(Math.round(px + i), Math.round(py + j)) > 1.35 - p * 1.1) continue;
      const rim = i * i + j * j > (r - 1) * (r - 1);
      setp(Math.round(px + i), Math.round(py + j), j < -r * 0.3 && i < 0 ? hx("#e2e4ee") : j > r * 0.35 || (rim && i > 0) ? hx("#666888") : hx("#9799b4"), 0.95 - p * 0.25);
    }
  }
  // the steading's light flickers (on at golden / sunrise; a door glow at noon)
  if (true) {
    const gx = Math.round(U(61)), sy = scrY[Math.round(U(120)) * PW + gx];
    const fl = hash(frame, 1, 97) < 0.5 ? WARM : hx("#ffe0a0");
    if (warm) { for (const [dx, dy] of [[-1, -4], [0, -4], [-1, -3], [0, -3], [-12, -4], [-11, -4], [10, -4], [11, -4]]) setp(gx + dx, sy + dy, fl);
      for (let j = -2; j <= 3; j++) for (let i = -4; i <= 4; i++) if (bay(gx + i, sy + j) < 0.25) setp(gx + i, sy + 1 + j, WARM2, 0.35); }
  }
  // a longship rowing up the Wolfsound, bobbing
  { const s0 = longship(true, frame), s = sunId === "sunrise" ? flipS(s0) : s0, gx = Math.round(U(30)), gy = Math.round(U(56)) + (frame % 8 < 4 ? 0 : 1);
    for (let i = -10; i < 12; i++) { const wy = gy + 2 + (i % 3 === 0 ? 1 : 0), wx = gx - 16 - i * 0.0 + i; if (i > 2) continue; setp(wx - 4, wy + Math.abs(i) * 0, hx("#7aa6b8"), 0.6); }
    for (let i = 0; i < 6; i++) { setp(gx + 18 + i * 2, gy + 1 + (i % 2), hx("#9cc2cc"), 0.6 - i * 0.08); setp(gx + 18 + i * 2, gy - 1 - (i % 2), hx("#9cc2cc"), 0.5 - i * 0.08); }
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (c) setp(gx - (s.w >> 1) + x, gy - s.h + 3 + y, warm ? mix(c, SUNS[sunId].lit, 0.15) : c); } }
  // gulls on a loop over the fjord heads
  for (let k = 0; k < 4; k++) {
    const a = (ph + k / 4) * TAU, bx = U(k < 2 ? 40 : 208) + Math.cos(a) * U(9 + k), by = U(k < 2 ? 92 : 88) + Math.sin(a) * U(4) - k * 6;
    const up = (frame + k) % 4 < 2, X = Math.round(bx), Y = Math.round(by), C = hx("#f4f6fa"), D = hx("#2a2a3a");
    setp(X, Y, C); setp(X - 1, Y + (up ? -1 : 0), C); setp(X + 1, Y + (up ? -1 : 0), C); setp(X - 2, Y + (up ? -2 : 1), D); setp(X + 2, Y + (up ? -2 : 1), D);
    setp(X + 1, Y + 5, hx("#5a6690"), 0.4);
  }
  // seals on the fast ice edge and the skerries, lifting their heads now and then
  for (const [ux, uy, k] of [[206, 74, 0], [210, 77, 1], [198, 26.5, 2], [224, 28.5, 3], [216, 80, 4]]) {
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
  "The Rimewater's north fjord coast on layout L: the Wolfsound (left) and the Seal Fjord (right) cut into a frozen " +
  "coast; between them the Glacier of the Ald comes down from its icefield and calves into a milky meltwater tarn, " +
  "from which the Aldwater leaves south for Kingshold. A steading with its beached longship stands on the gravel fan " +
  "at the Wolfsound's head; pack floes crowd the fjord mouths, the Seal Fjord's head is fast ice with seals. The road " +
  "runs Wolfsound, Glacier Foot (bridged over the young Aldwater), Seal Rocks. Moving: surf, meltwater, smoke, a cloud " +
  "shadow, gulls, a longship rowing in, the steading's light, seals.";
