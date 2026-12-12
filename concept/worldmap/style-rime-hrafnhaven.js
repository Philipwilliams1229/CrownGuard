// ============ World map rework, round 4 patch 9: HRAFNHAVEN and the north-west fjord coast (the Rimewater) ============
// Brief: art/briefs/worldmap-patches-r4.md (piece 9). Base: style-rime-r2.js (the approved Rimewater look): its palette,
// water, road, longhouses, spruce, light, sun handling and helpers are kept; the geography and the places are new.
// Window: layout-final's (180, 110) .. (420, 270), i.e. the brief's 180..420 x 90..250 nudged 20 units SOUTH so the
// Frostmere stop (295,262) falls inside. 240 x 160 units, 4 art px a unit; patch-local (0,0) = layout (180,110).
// Geography from layout-final: the west coast running north-east to the Hrafn Fjord's mouth, the Hrafn Fjord winding
// south to its head (layout 296,222), Frostmere (layout 312,247) south-east of the head, the stops Frostmere (295,262)
// and Runestead (385,228), the road from Whalebone Bay (south-west, off the patch) through both and on east to the
// Wolfsound. Drawn with intent:
//   - the north coast east of the fjord is drawn ~10 units SOUTH of the layout's line (layout y ~100, here ~115) so a
//     band of sea shows along the top, as the base patch keeps one;
//   - the fjord is a winding trough of near-even width (two dog-legs, an islet partway, a side arm west),
//     not the layout's wedge; its mouth is the layout's, its head the layout's;
//   - Hrafnhaven (layout 286,128, a port in the fjord's mouth) stands on the fjord's EAST shore just inside the mouth
//     (~layout 310-330, 130-160): a clan port built along its street, the clan hall at the street's head, boat sheds
//     and two jetties on the shore, the fleet moored, a palisade on the landward side, a beacon tower on the west head;
//   - Frostmere has an inflow (a torrent from a corrie under the Hrafn massif, bridged where the port road crosses) and
//     an outflow (a short river north to the fjord's head, ending in a gravel delta); ice lies on its shaded north shore;
//   - a fishing steading on Frostmere's west shore, a steading at Runestead with a cairn by the stop.
// The rules that bite (worldmap-look-r3.md): no building on a road (CHECK() below, run by node), every water has a
// source and an end, nothing in water is a clean shape, no standing stones / rune stones / circles.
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
const STOPC = RP(["#8c97c2", "#a6b1d6"]), YARDC = RP(["#7a7280", "#9c94a0"]);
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
// ---------- the geography (patch units; layout (180,110) is 0,0) ----------
// the land: the west coast up to the fjord's mouth, then the north coast east (a band of sea kept at the top)
const COAST = [[-20, 176], [-20, 150], [-6, 150], [0, 131], [9, 119], [16, 110], [18, 96], [27, 85], [38, 73], [51, 61],
  [63, 49], [75, 37], [87, 29], [99, 23], [111, 19], [124, 14], [137, 11], [150, 9], [163, 8], [176, 7], [189, 5], [203, 6],
  [216, 7], [229, 4], [244, 3], [262, 5], [262, 176]];
// the Hrafn Fjord: a winding trough of near-even width, two dog-legs; a narrow side arm west
const FJORDS = [
  { id: 1, p: [[112, -8], [113, 6], [110, 18], [105, 30], [104, 42], [110, 54], [118, 64], [117, 76], [111, 88], [112, 99], [115, 106]],
    w: [8, 8, 7.6, 7.2, 7, 6.8, 6.6, 6.4, 6.2, 5.8, 5.2] },
  { id: 2, p: [[106, 46], [100.4, 47.2], [96, 50.4], [94, 55], [90.8, 59.4], [87.6, 62.6]], w: [3.1, 2.9, 2.8, 2.7, 2.4, 2.0] },
];
const ISLES = [{ x: 22, y: 44, r: 4.4 }, { x: 41, y: 21, r: 3 }, { x: 11, y: 72, r: 2.2 }, { x: 59, y: 31, r: 1.6 },
  { x: 30, y: 61, r: 1.3 }, { x: 71, y: 11, r: 2 }, { x: 8, y: 16, r: 1.4 }, { x: 48, y: 50, r: 1.0 }, { x: 33, y: 8, r: 1.1 },
  { x: 117.6, y: 70.5, r: 1.5, a: 1.66 }];                       // the last: the islet partway up the fjord, lying along it
// hanging valleys: becks from a snow corrie to a fall off a wall (the last point lies in the water)
const BECKS = [
  { p: [[74, 73], [78, 70], [81.6, 67.4], [85, 65.2], [87.4, 64.2]], src: [72, 75, 3.2, 1.8] },   // into the side arm's head
  { p: [[94, 93], [98.5, 91], [102.5, 89.4], [107, 88.6]], src: [92, 94, 3, 1.7] },               // off the fjord's west wall
  { p: [[199, 15], [200, 11], [201, 7.5], [202, 3.5]], src: [198, 18, 3.2, 1.8] },                // off the north cliffs into the sea
];
// Frostmere: fed by a torrent from a corrie under the Hrafn massif, drained north by a short river to the fjord's head
const LAKE = { x: 132, y: 137, rx: 16, ry: 9, lvl: 6 };
const INFLOW = [[181, 103], [175, 109.5], [170, 115.4], [166.6, 121.4], [162.4, 124.2], [157, 124.8], [153, 124.9], [149, 126.2], [145.4, 129.4], [142.5, 132.5]];
const CIRQUE = [183.4, 100.6, 4.2, 2.4];
const OUTFLOW = [[125, 129.5], [122, 124], [120, 119], [118, 114], [116.4, 109.6]];
const DELTA = { ax: 119.6, ay: 119.5, dir: Math.atan2(-10, -3.4), len: 14.5, half: 0.66 };   // the fjord's head: a gravel delta
const FAN = { x: -99, y: -99, r: 0, ax: -99, ay: -99, dir: 0, len: 1, half: 0.4 };          // (the base's fan: none here)
const fanAt = (x, y, F = FAN) => {                             // r < 1 inside the fan; u along (0 apex), a across (-1..1)
  const dx = x / S - F.ax, dy = y / S - F.ay, c = Math.cos(F.dir), sn = Math.sin(F.dir);
  const along = dx * c + dy * sn, lat = -dx * sn + dy * c;
  if (along < -0.5) return { r: 9, u: 0, a: 0 };
  const a = lat / (Math.max(1.2, along) * Math.tan(F.half) + 1.2);
  const rag = a < 0 ? (fbm(x / 7, y / 7, 38) - 0.5) * 0.9 + (hash(x >> 2, y >> 2, 36) - 0.5) * 0.25 : 0;
  const front = along / (F.len * 1.08) + a * a * 0.3 + (fbm(x / 6, y / 6, 39) - 0.5) * 0.18;   // a rounded, ragged front, not a straight cut
  return { r: Math.max(Math.abs(a) + rag, front), u: cl(along / F.len), a };
};
const RIDGES = [
  { p: [[20, 104], [36, 88], [52, 75], [62, 60], [72, 46]], w: 12, h: 58 },               // the west head's spine
  { p: [[146, 84], [162, 71], [180, 63], [198, 70], [212, 86]], w: 16, h: 80 },          // the Hrafn massif
  { p: [[150, 31], [170, 25], [192, 23], [214, 29], [232, 41]], w: 13, h: 66 },          // the north sea-cliffs
  { p: [[226, 58], [244, 74]], w: 12, h: 58 },
  { p: [[160, 46], [172, 52]], w: 8, h: 34 },
];
// the road: in from Whalebone Bay (south), the Frostmere stop, round the mere's south shore, Runestead, out east to the
// Wolfsound; the port road branches north at the mere, crosses the torrent and runs up the fjord's east side to the port
const STOPS = [[115, 152], [205, 118]];
const ROADP = [[93, 170], [104, 159], [115, 152], [127, 151.5], [140, 151], [152, 148], [166, 140], [180, 131], [193, 123.5],
  [205, 118], [222, 111], [246, 101]];
const PORTP = [[152, 148], [156, 141], [157, 134], [157, 128.5], [157, 124.5], [157, 120.5], [156.4, 116], [152.6, 110], [146, 104], [138.6, 97.6], [133.2, 90], [130, 82],
  [129, 74], [131, 64], [132, 54], [132, 46], [133, 38], [134, 31], [134.8, 23.6]];
const portPts = () => catmull(PORTP, false, 6);
const LANES = [[[212.6, 115.8], [212.8, 118.2], [213, 120.4]], [[107, 150.8], [106, 147], [105.2, 143.8]]];   // to the steadings' doors
const TOWN = { x: 129, y: 32, rx: 16, ry: 15 }, MERE = { x: 104, y: 143, rx: 9.5, ry: 5 }, RUNE = { x: 213.4, y: 123.6, rx: 11, ry: 4.6 };
const WOODS = [{ x: 55, y: 150, rx: 34, ry: 12, d: 0.8 }, { x: 178, y: 157, rx: 36, ry: 7, d: 0.85 }, { x: 232, y: 136, rx: 14, ry: 14, d: 0.75 },
  { x: 86, y: 119, rx: 10, ry: 8, d: 0.6 }, { x: 60, y: 108, rx: 12, ry: 9, d: 0.5 }, { x: 160, y: 104, rx: 9, ry: 6, d: 0.45 }];
// every building, sprite and anchor (x, y = the sprite's foot, in units); the same list is drawn and checked
const BUILD = [
  // Hrafnhaven, along its street (the port road's last stretch), the clan hall at the street's head
  { k: "hall", x: 136.5, y: 19.4, w: 40, d: 3.2 },
  { k: "house", x: 126, y: 44, w: 26, d: 2.8, lit: 1 }, { k: "house", x: 127, y: 36.4, w: 28, d: 3, lit: 0 }, { k: "house", x: 128.2, y: 28.6, w: 24, d: 2.8, lit: 1 },
  { k: "house", x: 139.6, y: 42.4, w: 26, d: 2.8, lit: 1 }, { k: "house", x: 140.6, y: 34.6, w: 28, d: 3, lit: 1 }, { k: "hut", x: 141, y: 26.6, w: 14, d: 2.5 },
  { k: "shed", x: 118.6, y: 31.2, w: 18, d: 2.2 }, { k: "shed", x: 117.8, y: 39.4, w: 16, d: 2.2 }, { k: "shed", x: 119.6, y: 46.8, w: 16, d: 2.2 },
  { k: "rack", x: 122, y: 51, w: 9, d: 1.5 }, { k: "rack", x: 146.4, y: 38.4, w: 9, d: 1.5 }, { k: "well", x: 130, y: 23.6, w: 7, d: 1.6 },
  { k: "wood", x: 123.8, y: 40.2, w: 4, d: 1 }, { k: "wood", x: 145.4, y: 30, w: 4, d: 1 },
  { k: "tower", x: 139.2, y: 53.4, w: 11, d: 2.4 }, { k: "beacon", x: 92, y: 34.5, w: 11, d: 2.4 },
  // the fishing steading on Frostmere's west shore
  { k: "house", x: 104.6, y: 141.6, w: 30, d: 3, lit: 1 }, { k: "hut", x: 96.6, y: 141.2, w: 12, d: 2.4 }, { k: "rack", x: 99.4, y: 146.4, w: 9, d: 1.5 },
  { k: "well", x: 109.6, y: 146.2, w: 7, d: 1.6 },
  // the steading at Runestead
  { k: "house", x: 213.4, y: 124.2, w: 30, d: 3, lit: 1 }, { k: "hut", x: 204.6, y: 126.4, w: 12, d: 2.4 }, { k: "hut", x: 221.8, y: 123, w: 12, d: 2.4 },
  { k: "rack", x: 219.4, y: 128.2, w: 9, d: 1.5 }, { k: "wood", x: 208.6, y: 126.8, w: 4, d: 1 }, { k: "cairn", x: 199, y: 113, w: 7, d: 1.5 },
];
const BRIDGE_T = [0.26, 0.315];                                 // the port road's arc fraction over the torrent (filled in at bake)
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


// the corries: each lies down its beck's slope, its low end (the lip) on the beck's first point
const CORRIES = [[CIRQUE, INFLOW], ...BECKS.map((b) => [b.src, b.p])].map(([[cx0, cy0, rx, ry], p]) => {
  const [lx, ly] = p[0], [bx, by] = p[1], dl = Math.hypot(bx - lx, by - ly) || 1, dx = (bx - lx) / dl, dy = (by - ly) / dl, R = rx * 0.95;
  return { cx: lx - dx * R, cy: ly - dy * R, rx: R, ry: ry * 1.25, dx, dy, lx, ly };
});
// note 9: a skerry is never a circle. It lies along the drift (blunt, ragged head into the current, a tail tapering
// downstream), lobed, with a shallows skirt that blends into the sea, a dark wet rim, snow-capped rock on top.
const isleA = (s, k) => s.a ?? (0.15 + (k % 3) * 0.15);
const isleIn = (s, k, x, y) => {
  const a = isleA(s, k), ca = Math.cos(a), sa = Math.sin(a), dx = x - U(s.x), dy = (y - U(s.y)) * 1.2, R = U(s.r);
  let u = dx * ca + dy * sa; const v = -dx * sa + dy * ca, th = Math.atan2(v, u);
  u = u > 0 ? u / 1.7 : u / 0.95;
  const vv = v * (u > 0 ? 1 + u / (R * 1.4) : 1);
  const lob = 1 + 0.2 * Math.sin(2 * th + k * 1.7) + 0.07 * Math.sin(3 * th + k * 2.9) + 0.1 * Math.sin(5 * th + k * 0.8) + 0.06 * Math.sin(7 * th + k * 2.3);
  return Math.hypot(u, vv) < R * lob + ((fbm(x / 7, y / 7, 9) - 0.5) * 9 + (fbm(x / 3, y / 3, 19) - 0.5) * 3) * Math.max(0.5, Math.min(1, R / U(3)));
};
const lakeE = (x, y) => {                                        // Frostmere's shore: lobed (a bay north-west at the outflow, a point south-east), never an oval
  const dx = (x - U(LAKE.x)) / U(LAKE.rx), dy = (y - U(LAKE.y)) / U(LAKE.ry), th = Math.atan2(dy, dx);
  const lob = 1 + 0.13 * Math.sin(2 * th + 0.9) + 0.09 * Math.sin(3 * th + 2.4) + 0.06 * Math.sin(5 * th + 0.3) + 0.035 * Math.sin(7 * th + 1.7);
  return (dx * dx + dy * dy) / (lob * lob);
};
const ell = (x, y, E, k = 3) => ((x / S - E.x) / (E.rx + k)) ** 2 + ((y / S - E.y) / (E.ry + k)) ** 2;

// ---------- the world (sun-independent), built once ----------
const M = { SEA: 0, LAKE: 1, RIVER: 2, SNOW: 3, ROCK: 4, GRAV: 5, ICE: 6, ROAD: 7, CLEAR: 8, FAST: 9, FLOE: 10, FAN: 11, YARD: 12, SHING: 13 };
let WORLD = null;
function buildWorld() {
  const N = PW * GH;
  const cv = document.createElement("canvas"); cv.width = PW; cv.height = GH;
  const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.beginPath();
  catmull(COAST, true, 10).forEach(([x, y], i) => (i ? c.lineTo(U(x), U(y)) : c.moveTo(U(x), U(y)))); c.closePath(); c.fill();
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
  const dFj = distTo(fjAny, PW, GH, 1);
  const land = new Uint8Array(N), isl = new Uint8Array(N), isk = new Int16Array(N).fill(-1);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x, sd = m0[i] ? din[i] : -dout[i];
    const calm = 0.3 + 0.7 * sstep(10, 44, dFj[i]);
    const n = ((fbm(x / 22, y / 22, 3) - 0.5) * 18 + (fbm(x / 6, y / 6, 4) - 0.5) * 4) * calm;
    let l = sd + n > 0;
    if (fj[i]) l = false;
    if (!l) for (let k = 0; k < ISLES.length; k++) if (isleIn(ISLES[k], k, x, y)) { l = true; isl[i] = 1; isk[i] = k; break; }
    land[i] = l ? 1 : 0;
  }
  const dL = distTo(land, PW, GH, 0), dW = distTo(land, PW, GH, 1);
  const dI = distTo(isl, PW, GH, 1);

  // heights (px)
  const ridges = RIDGES.map((r) => ({ ...r, pi: pathInfo(r.p) }));
  const out = pathInfo(catmull(OUTFLOW, false, 4)), inf = pathInfo(catmull(INFLOW, false, 4)), road = pathInfo(roadPts()), port = pathInfo(portPts());
  const becks = BECKS.map((b) => pathInfo(catmull(b.p, false, 4))), lanes = LANES.map((l) => pathInfo(catmull(l, false, 4)));
  const h = new Float32Array(N), mat = new Uint8Array(N), aux = new Float32Array(N), aux2 = new Float32Array(N), gwid = new Float32Array(N);
  for (let y = 0; y < GH; y++) for (let x = 0; x < PW; x++) {
    const i = y * PW + x;
    if (!land[i]) { h[i] = 0; mat[i] = M.SEA; continue; }
    const uy = y / S, high = 1 - sstep(112, 142, uy) * 0.85;
    const fk = 1 - sstep(14, 46, dFj[i]);
    let hb = 30 * (1 + 0.3 * fk) * sstep(0, 40 - 20 * fk, dL[i]) * high + 4 * sstep(0, 10, dL[i]);
    hb += (fbm(x / 46, y / 46, 5) - 0.5) * 16 * high + (fbm(x / 14, y / 14, 6) - 0.5) * 2.5;
    let hm = 0;
    for (const r of ridges) {
      const q = near(r.pi, x, y), w = U(r.w); if (q.d > w) continue;
      const k = Math.pow(1 - q.d / w, 1.35) * (0.6 + 0.75 * ridged(x / 34, y / 34, 11)) * (0.7 + 0.3 * Math.sin(q.t * 9.4 + 1));
      hm = Math.max(hm, r.h * k);
    }
    let H = Math.max(hb, hm + hb * 0.25);
    H += (ridged(x / 40, y / 40, 12) - 0.55) * Math.min(8, H * 0.14);
    // the mere's basin
    const le = lakeE(x, y);
    if (le < 3.2) H = H + (LAKE.lvl + 3 + le * 2 - H) * sstep(3.2, 1.2, le);
    // the outflow and the torrent cut down
    const a = near(out, x, y), aw = U(1.2 + 0.6 * a.t), alv = LAKE.lvl * (1 - a.t) + 1;
    if (a.d < aw + U(13)) H = H + (Math.min(H, alv + 0.5 + Math.max(0, a.d - aw) * 0.9) - H) * sstep(aw + U(13), aw, a.d);
    const t = near(inf, x, y), tw = U(0.55 + 0.55 * t.t);
    if (t.d < tw + U(13)) { const fl = LAKE.lvl + 34 * Math.pow(1 - t.t, 1.4) + Math.max(0, t.d - tw) * 0.9; if (H > fl) H = H + (fl - H) * sstep(tw + U(13), tw, t.d); }
    // the roads' country stays low and even
    // the road lies ON the snow: no cutting, only a light easing of the cross-slope (at most 2.5 units, spread wide)
    for (const rd of [road, port]) { const r = near(rd, x, y); if (r.d < U(14)) H -= Math.min(2.5, Math.max(0, H - 7) * 0.12) * sstep(U(14), U(3), r.d); }
    for (const [sx, sy] of STOPS) { const d = Math.hypot(x - U(sx), y - U(sy)); if (d < U(8)) H = H + (Math.min(H, 6) - H) * sstep(U(8), U(5), d); }
    { const f = fanAt(x, y, DELTA); if (f.r < 1.3) H = H + (Math.min(H, 1.5 + 3 * (1 - f.u)) - H) * sstep(1.3, 0.95, f.r); }
    for (const [E, top] of [[TOWN, 7], [MERE, 7], [RUNE, 7]]) { const e = ell(x, y, E); if (e < 1.9) H = H + (Math.min(H, top + Math.max(0, e - 0.6) * 12) - H) * sstep(1.9, 0.6, e); }
    h[i] = Math.max(0.5, H);
    if (le < 1 + (fbm(x / 8, y / 8, 21) - 0.5) * 0.45 + (fbm(x / 26, y / 26, 20) - 0.5) * 0.4) { mat[i] = M.LAKE; h[i] = LAKE.lvl; aux[i] = Math.max(0, 1 - le); continue; }
    if (a.d < aw + (fbm(x / 5, y / 5, 22) - 0.5) * 3 && le > 0.8) { mat[i] = M.RIVER; aux[i] = a.s; aux2[i] = a.d / aw; h[i] = Math.min(h[i], alv); continue; }
    if (t.d < tw && t.s > 6) { mat[i] = M.RIVER; aux[i] = t.s + 5000; aux2[i] = t.d / tw; h[i] = Math.min(h[i], LAKE.lvl + 34 * Math.pow(1 - t.t, 1.4)); continue; }
    { let ice = false;                                          // the small hanging glaciers the becks and the torrent spring from
      for (let k = 0; k < CORRIES.length; k++) { const C = CORRIES[k], du = x / S - C.cx, dv = y / S - C.cy;
        const u = du * C.dx + dv * C.dy, v = -du * C.dy + dv * C.dx, th = Math.atan2(v / C.ry, u / C.rx);
        const lob = 1 + 0.16 * Math.sin(2 * th + k * 1.9) + 0.1 * Math.sin(3 * th + k * 0.7) + 0.06 * Math.sin(5 * th + k * 2.6);
        const tw2 = u > 0 ? 1 + 0.9 * u / C.rx : 1;
        const e = Math.hypot(u / C.rx, v * tw2 / C.ry) / lob + (fbm(x / 5, y / 5, 24) - 0.5) * 0.3 + (fbm(x / 2.5, y / 2.5, 28) - 0.5) * 0.22;
        const lipD = Math.hypot(x / S - C.lx, y / S - C.ly);
        if (lipD < 0.55) { mat[i] = M.RIVER; aux[i] = 5000; aux2[i] = lipD / 0.55; ice = true; break; }
        if (e < 1) { mat[i] = M.ICE; aux[i] = 9 + e; aux2[i] = v / C.ry - u / C.rx * 0.35 + (k % 2 ? 0.2 : -0.2); ice = true; break; }
        if (e < 1.38 + (u < 0 ? 0.25 : 0) && (u < C.rx * 0.35 || lipD < 1.4) && fbm(x / 3, y / 3, 25) > (lipD < 1.4 ? 0.2 : 0.38)) { mat[i] = M.ROCK; ice = true; break; }
        if (e < 1.7 && u < 0 && fbm(x / 6, y / 6, 26) > 0.55) { mat[i] = M.SNOW; h[i] += 1.5; ice = true; break; } }
      if (ice && mat[i] !== M.SNOW) continue; }
    { let bk = false;
      for (const b of becks) { const q = near(b, x, y), bw = U(0.4 + 0.4 * q.t); if (q.d < bw) { mat[i] = M.RIVER; aux[i] = q.s + 5000; aux2[i] = q.d / bw; bk = true; break; } }
      if (bk) continue; }
    mat[i] = M.SNOW;
  }
  const jrock = new Uint8Array(N);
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
    const rdd = Math.min(near(road, x, y).d, near(port, x, y).d, near(inf, x, y).d + U(2)), verge = rdd < U(9) ? 0.9 * sstep(U(9), U(5), rdd) : 0;   // a snow verge either side of the road
    if (h[i] > 12 && (slope[i] > 0.95 + verge + (n - 0.5) * 0.7 || (slope[i] > 0.5 + verge && gul > 0.86))) mat[i] = M.ROCK;
    else if (dL[i] < 5 + n * 5 && h[i] < 9) mat[i] = M.GRAV;
    else if (dL[i] < 4 && h[i] >= 9) mat[i] = M.ROCK;
    { const f = fanAt(x, y, DELTA); if (f.r < 1 && h[i] < 10) { mat[i] = M.FAN; aux[i] = f.u + 10; aux2[i] = f.a; } }
    for (const [E, s1, s2] of [[TOWN, 37, 41], [MERE, 29, 30], [RUNE, 41, 42]]) {
      if (ell(x, y, E, 0) > 1.3) continue;                                   // trampled ground round each building and between them
      // a tight doorstep round each building, a wide yard before the hall, and footpaths from each door to the street
      let ye = 9; const ux = x / S, uy = y / S;
      for (const b of BUILD) { const hall = b.k === "hall", dd = Math.hypot((ux - b.x) / (b.w / 8 + (hall ? 3.6 : 0.9)), (uy - b.y + b.d * 0.5 - (hall ? 1.6 : 0)) / (b.d * 0.5 + (hall ? 3.4 : 0.7))); if (dd < ye) ye = dd; }
      ye += (fbm(x / 9, y / 9, s1) - 0.5) * 0.5 + (fbm(x / 4, y / 4, s2) - 0.5) * 0.3;
      let path = false;
      if (E === TOWN) for (const b of BUILD) { if (b.k === "hall" || ell(b.x * S, b.y * S, TOWN, 0) > 1.3) continue;
        const sx = 133.4, x0 = Math.min(b.x, sx), x1 = Math.max(b.x, sx), py = b.y + 0.4 + 0.35 * Math.sin(ux * 0.9 + b.y);
        if (ux > x0 && ux < x1 && Math.abs(uy - py) < 0.5 + (fbm(x / 3, y / 3, s2) - 0.5) * 0.5) { path = true; break; } }
      if (path || ye < 0.75 || (ye < 1.05 && bay(x, y) > (ye - 0.75) / 0.3)) mat[i] = M.YARD;
    }
    lanes.forEach((ln, k) => { const ve = near(ln, x, y); if (ve.d < U(0.65) + (fbm(x / 3, y / 3, 45 + k) - 0.5) * 2) { mat[i] = M.ROAD; aux[i] = U(1.2); aux2[i] = ve.s; } });
    for (const rd of [road, port]) { const r = near(rd, x, y);
      if (r.d < 6.2 + (fbm(x / 30, y / 30, 33) - 0.5) * 0.8) { mat[i] = M.ROAD; aux[i] = r.d; aux2[i] = r.s + (rd === port ? 3000 : 0); } }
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
  // sea ice: floes and brash out at sea thinning to open water, the fjord's lane nearly open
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
    const ux = x / S, uy = y / S;
    let dens = sstep(62, 4, uy + ux * 0.25) * (0.35 + 0.85 * fbm(x / 70, y / 50, 44));
    if (fj[i] === 1) dens *= 0.22;                                 // the Hrafn Fjord: the ships' lane, nearly open
    if (fj[i] === 2) dens = 0.22 + 0.12 * fbm(x / 20, y / 20, 68);   // the side arm: open water, a little brash drifted in
    if (uy < 20 && ux > 150) dens = Math.max(dens, 0.5 * fbm(x / 30, y / 30, 66));   // brash along the north cliffs
    if (dens < 0.1) continue;
    const zone = dens > 0.62 ? 2 : dens > 0.34 ? 1 : 0;
    if (Math.abs(dens - 0.62) < 0.015 || Math.abs(dens - 0.34) < 0.015) continue;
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
  for (let k = 0; k < 170; k++) {                                // copses and strays on the low ground
    const cx = hash(k, 1, 54) * UW, cy = 100 + hash(k, 2, 55) * 64, n = 1 + Math.floor(hash(k, 3, 56) * 5);
    for (let j = 0; j < n; j++) trees.push([cx + (hash(k, j, 57) - 0.5) * 6, cy + (hash(k, j, 58) - 0.5) * 4, k * 9 + j]);
  }
  const okTree = (tx, ty) => {
    const x = Math.round(U(tx)), y = Math.round(U(ty)); if (x < 2 || x >= PW - 2 || y < 4 || y >= GH - 2) return false;
    const i = y * PW + x, m = mat[i];
    if (m !== M.SNOW || slope[i] > 0.5 || h[i] > 44) return false;
    if (near(road, x, y).d < U(3) || near(port, x, y).d < U(3)) return false;
    for (const [sx, sy] of STOPS) if (Math.hypot(tx - sx, ty - sy) < 8.5) return false;
    for (const E of [TOWN, MERE, RUNE]) if (((tx - E.x) / (E.rx + 4)) ** 2 + ((ty - E.y) / (E.ry + 4)) ** 2 < 1) return false;
    for (const b of BUILD) if (Math.hypot(tx - b.x, ty - b.y) < b.w / 8 + 3) return false;
    if (Math.hypot(tx - 156.5, ty - 124.6) < 6) return false;      // the bridge
    return true;
  };
  const TREES = trees.filter(([x, y]) => okTree(x, y)).map(([x, y, s]) => ({ x: Math.round(U(x)), y: Math.round(U(y)), s, sz: 8 + Math.floor(hash(s, 0, 59) * 5) }));
  WORLD = { jrock, fj, land, dL, dW, dI, isk, h, mat, aux, aux2, gwid, glLen: 1, floe, crack, slope, TREES, port };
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

function cairn() {                                             // a waymark cairn: stacked stones, snow on top, lit west
  const s = spr(7, 7), G = RP(["#3a3644", "#5a5464", "#7c7686", "#a29cac"]), rows = [[3, 3], [2, 4], [2, 4], [1, 5], [1, 5], [0, 6], [0, 6]];
  rows.forEach(([a, b], y) => { for (let x = a; x <= b; x++) put(s, x, y, y === 0 || (y === 1 && x < 4) ? SN : (y === 2 || y === 4) && (x + y) % 3 === 0 ? G[0] : x < 3 ? G[3] : x < 5 ? G[2] : G[1]); });
  return outline(s, hx("#262234"));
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
          if (Math.abs(a - aj) * wpx < (dl ? 1.3 : 1.05)) { c = MILK[1]; break; }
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
        // Frostmere: shore ice on the shaded north side, plates split by a few cracks, a dark wet edge to the open water
        const ux = x / S, uy = y / S, ib = (0.46 + (fbm(x / 10, y / 10, 81) - 0.5) * 0.4) * sstep(LAKE.y + 3, LAKE.y - 3, uy);
        if (k < ib && Math.hypot(ux - 125, uy - 129.5) > 3.2 && Math.hypot(ux - 142.5, uy - 132.5) > 2.6) {
          c = k > ib - 0.06 ? FLOE[1] : k < 0.05 ? FLOE[4] : FLOE[3];
          if (k < ib - 0.06 && Math.abs(fbm(x / 16, y / 6, 82) - 0.5) < 0.022) c = FLOE[2]; }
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
        { const f = fanAt(x, y, DELTA);                                                            // the delta's toe runs out under the water: wet gravel, threads, a shallows ring
          if (f.u > 0.3 && f.r < 1.4) {
            const wpx = (f.u * DELTA.len * Math.tan(DELTA.half) + 1.2) * S;
            if (f.r < 1) { c = f.r > 0.88 ? GRAV[1] : (t > 0.4 ? GRAV[2] : GRAV[1]);
              for (let j = 0; j < 3; j++) { const aj = -0.55 + j * 0.55 + 0.16 * Math.sin(f.u * 9 + j * 2.3); if (Math.abs(f.a - aj) * wpx < 1.3) { c = SEAB[0]; break; } }
              break; }
            if (f.r < 1.12 || (f.r < 1.2 && bay(x, y) > (f.r - 1.12) / 0.08)) { c = SHELF; break; } } }
        const fan =Math.hypot(x / S - FAN.x, y / S - FAN.y) + (fbm(x / 16, y / 16, 90) - 0.5) * 10;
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
    if (Z.sy - A.sy < 10 || Math.abs(Z.gx - A.gx) > (Z.sy - A.sy) * 0.6) continue;   // only where a wall faces us; elsewhere                                                     // no wall to fall off here: the beck runs in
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
  const shadowCol = (c) => mix(c, sun.warm ? hx("#3c3470") : hx("#4a5488"), sun.warm ? 0.42 : 0.32);
  const castShadow = (gx, sy0, w, hgt) => {
    const len = Math.round(hgt * sun.long), dx = sun.dir[0] > 0 ? -1 : 1;
    for (let k = 0; k <= len; k++) for (let j = -Math.floor(w / 2); j <= Math.floor(w / 2); j++) {
      const taper = 1 - k / (len + 1) * 0.55; if (Math.abs(j) > w / 2 * taper) continue;
      const xx = gx + j + (sun.long < 1 ? k : dx * k), yy = sy0 + (sun.long < 1 ? Math.round(k * 0.6) : -((k * 0.18) | 0));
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
  const place = (ux0, uy0, s, sh0 = true, flip = true) => {
    const gx = Math.round(U(ux0)), gy = Math.round(U(uy0));
    items.push({ y: gy, f: () => { const ss = mirror && flip ? flipS(s) : s; const { sy } = at(gx, gy); if (sh0) castShadow(gx, sy, ss.w - 4, ss.h * 0.8); stamp(ss, gx - (ss.w >> 1), sy - ss.h + 1); } });
  };
  const night = sunId !== "noon";
  for (const b of BUILD) {
    const L = night && b.lit;
    if (b.k === "hall") place(b.x, b.y, longhouse(night));
    else if (b.k === "house") place(b.x, b.y, longhouse(L, b.w, b.w >= 28 ? 12 : 11));
    else if (b.k === "hut") place(b.x, b.y, hut(b.w, night && b.w > 12));
    else if (b.k === "shed") place(b.x, b.y, boatshed(b.w), true, false);     // the mouth always faces the fjord (west)
    else if (b.k === "rack") place(b.x, b.y, rack());
    else if (b.k === "well") place(b.x, b.y, wellhead());
    else if (b.k === "wood") place(b.x, b.y, woodpile());
    else if (b.k === "tower" || b.k === "beacon") place(b.x, b.y, watchtower());
    else if (b.k === "cairn") place(b.x, b.y, cairn());
  }
  { const gx = Math.round(U(136.5)), gy = Math.round(U(19.4)), gx2 = gableX();                 // carved gable-ends on the clan hall
    items.push({ y: gy + 1, f: () => { const { sy } = at(gx, gy); for (const ex of [-19, 18]) stamp(gx2, gx + ex - 2, sy - 16); } }); }
  for (const [bx, by, k] of [[131.2, 18.6, 0], [142, 18.8, 1], [93.6, 34.8, 0]]) place(bx, by, banner(k), false);
  // the palisade on the port's landward side, a run of stakes from the cliff foot to the tower by the road
  { const ST = RP(["#2a1c14", "#4a3020", "#6e4c32", "#8e6a48"]);
    const run = (a0, a1) => { const L0 = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
      items.push({ y: Math.round(U((a0[1] + a1[1]) / 2)), f: () => { for (let q = 0; q <= L0; q += 0.25) {
        const gx = Math.round(U(a0[0] + (a1[0] - a0[0]) * q / L0)), gy = Math.round(U(a0[1] + (a1[1] - a0[1]) * q / L0)), { sy } = at(gx, gy);
        for (let j = 0; j < 8; j++) setp(gx, sy - j, j === 7 ? (gx % 2 ? SN : ST[3]) : j === 2 ? ST[0] : gx % 2 ? ST[2] : ST[3]); setp(gx, sy - 8, ST[0]); setp(gx, sy + 1, ST[0]);
      } } }); };
    run([149, 17], [150.5, 30]); run([150.5, 30], [149.6, 44]); run([149.6, 44], [141.6, 52.6]); }
  items.sort((a, b) => a.y - b.y).forEach((it) => it.f());
  // jetties: planks lying on the water from the shore out west, posts along them; longships moored alongside
  const jetty = (A, B) => { const L0 = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L0, uy = (B[1] - A[1]) / L0;
    for (let a = 0; a <= L0; a += 0.06) for (let c = -0.75; c <= 0.75; c += 0.12) {
      const gx = Math.round(U(A[0] + ux * a - uy * c)), gy = Math.round(U(A[1] + uy * a + ux * c)); if (gx < 0 || gy < 0 || gx >= PW || gy >= GH) continue;
      const Y = Math.round(gy - 0.5 * KP) - 1, edge = Math.abs(c) > 0.6, plank = Math.round(a * 4) % 2;
      setp(gx, Y, edge ? (c > 0 ? TIMBER[0] : TIMBER[1]) : plank ? TIMBER[2] : TIMBER[3]); own[Y * PW + gx] = -1;
      if (edge && Math.round(a * 4) % 6 === 0) { setp(gx, Y + 1, hx("#20303e")); setp(gx, Y + 2, hx("#20303e")); }
    } };
  const moor = (ux0, uy0, s) => { const gx = Math.round(U(ux0)), y0 = Math.round(U(uy0) - 0.5 * KP), ss = mirror ? flipS(s) : s;
    for (let x = 1; x < ss.w - 1; x++) if (hash(x, 3, 70) < 0.7) setp(gx - (ss.w >> 1) + x, y0 + 1, mix(SEA[2], hx("#0a1424"), 0.4));   // its dark reflection
    stamp(ss, gx - (ss.w >> 1), y0 - ss.h + 2); for (let y = 0; y < ss.h; y++) for (let x = 0; x < ss.w; x++) if (ss.c[y * ss.w + x]) { const X = gx - (ss.w >> 1) + x, Y = y0 - ss.h + 2 + y; if (X >= 0 && Y >= 0 && X < PW && Y < PH) own[Y * PW + X] = -1; } };
  jetty([114.6, 34.2], [108.2, 34.6]); jetty([113.6, 42.6], [107.4, 43.2]);
  moor(108.6, 32.6, longship(false)); moor(107.8, 41.0, longship(false)); moor(110.6, 25.4, longship(false));
  moor(123.6, 139.8, skiff()); moor(126.6, 142.2, skiff());          // skiffs on Frostmere by the steading
  // the bridge: the port road carried over the torrent, its deck the road continued (same line, same width)
  { const P = W.port, n = Math.ceil(P.L); let a0 = -1, a1 = -1;
    const pt = (s) => { let k = 1; while (k < P.len.length - 1 && P.len[k] < s) k++; const t = (s - P.len[k - 1]) / (P.len[k] - P.len[k - 1] || 1);
      return [P.P[k - 1][0] + (P.P[k][0] - P.P[k - 1][0]) * t, P.P[k - 1][1] + (P.P[k][1] - P.P[k - 1][1]) * t, Math.atan2(P.P[k][1] - P.P[k - 1][1], P.P[k][0] - P.P[k - 1][0])]; };
    for (let s = 0; s < n; s++) { const [x, y] = pt(s), q = Math.round(y) * PW + Math.round(x); if (mat[q] === M.RIVER && Math.abs(y / S - 124.5) < 4) { if (a0 < 0) a0 = s; a1 = s; } }
    if (a0 >= 0) { a0 -= 7; a1 += 7;
      const [xa, ya] = pt(a0), [xb, yb] = pt(a1), sa = scrY[Math.round(ya) * PW + Math.round(xa)], sb = scrY[Math.round(yb) * PW + Math.round(xb)];
      const ya0 = Math.round(ya), yb0 = Math.round(yb);
      for (let s = a0; s <= a1; s += 0.5) { const [x, y, ang] = pt(s), f = (s - a0) / (a1 - a0), nx = -Math.sin(ang), ny = Math.cos(ang);
        const lift = (sa - ya0) + (sb - yb0 - (sa - ya0)) * f - 1;                 // the deck's screen lift: the banks' lift, carried across
        for (let c = -7.5; c <= 7.5; c += 0.5) { const X = Math.round(x + nx * c), Y = Math.round(y + ny * c + lift); if (X < 0 || Y < 0 || X >= PW || Y >= PH) continue;
          const e = Math.abs(c); let col0 = e > 6.6 ? (c < 0 ? TIMBER[3] : TIMBER[0]) : e > 5.8 ? TIMBER[1] : (Math.round(s) % 3 === 0 ? TIMBER[1] : c < 0 ? TIMBER[3] : TIMBER[2]);
          if (e > 6.6 && Math.round(s) % 2 && c < 0) col0 = SN;
          setp(X, Y, sun.warm ? mix(col0, c < 0 === (sun.dir[0] < 0) ? sun.lit : sun.shade, 0.2) : col0); own[Y * PW + X] = -1;
          if (c > 7 && f > 0.15 && f < 0.85) for (let j = 1; j <= 2; j++) if (Y + j < PH) { setp(X, Y + j, hx("#1c2a36")); own[(Y + j) * PW + X] = -1; }   // the deck's shadow on the water
        } }
      for (const f of [0, 1]) { const [x, y, ang] = pt(f ? a1 : a0), nx = -Math.sin(ang), ny = Math.cos(ang), lift = f ? sb - yb0 : sa - ya0;   // abutment blocks
        for (const c of [-8, 8]) for (let j = 0; j < 3; j++) { const X = Math.round(x + nx * c), Y = Math.round(y + ny * c + lift) + j; if (X >= 0 && Y >= 0 && X < PW && Y < PH) setp(X, Y, j ? ROCK[1] : ROCK[3]); } }
    } }
  const out = { img, own, scrY, night, falls };
  BASE.set(sunId, out);
  return out;
}

// ---------- the living loop ----------
function animate(base, frame, sunId) {
  const W = WORLD, { mat, dW, aux, aux2 } = W;
  const img = new Uint8ClampedArray(base.img), { own, scrY } = base;
  const ph = frame / FRAMES, TAU = Math.PI * 2;
  const setp = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= PW || y >= PH) return; const o = (y * PW + x) * 4; if (a < 1) c = mix([img[o], img[o + 1], img[o + 2]], c, a); img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; };
  const warm = sunId !== "noon";
  const sY = (ux, uy) => scrY[Math.round(U(uy)) * PW + Math.round(U(ux))];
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
      const calm = W.fj[i] ? 0.5 : 1;                                       // the fjord's water: a gentler wash than the open sea
      const front = 13 * (1 - ((ph + fbm(gx / 50, gy / 50, 91) * 0.6) % 1));
      if (Math.abs(d - front) < 0.9 && hash(gx, gy, 92) < (0.75 - d * 0.03) * calm) setp(x, y, hx("#e8f2f6"), 0.85);
      else if (d < 3.2 && hash(gx, gy + frame, 93) < 0.35 * calm) setp(x, y, hx("#c6dbe4"), 0.7);
    } else if (m === M.RIVER) {
      const tor = aux[i] >= 5000, s = tor ? aux[i] - 5000 : aux[i], spd = tor ? 3 : 1;
      const v = ((s * 0.5 - frame * 1.75 * spd) % 14 + 14) % 14, gy = (i / PW) | 0, gx = i - gy * PW;
      if (v < 2.5 && aux2[i] < 0.75 && hash(gx >> 1, gy >> 1, 94) < 0.6) setp(x, y, hx("#dff2ee"), 0.8);
    } else if (m === M.LAKE && aux[i] > 0.25) {
      const gy = (i / PW) | 0, gx = i - gy * PW;
      if (Math.sin(gy * 0.55 + gx * 0.05 + Math.sin(gx * 0.08) * 2 - ph * TAU) > 0.93 && hash(gx >> 1, gy, 95) < 0.45) setp(x, y, hx("#d6efe8"), 0.55);
    }
  }
  // the drifting cloud shadow (fades in and out over the loop, so the loop is seamless)
  const env = Math.sin(ph * Math.PI); const cx0 = U(150) + ph * U(70), cy0 = U(80);
  if (env > 0.05) for (let y = 0; y < PH; y += 1) for (let x = 0; x < PW; x++) {
    const dx = (x - cx0) / U(46), dy = (y - cy0) / U(24); if (dx * dx + dy * dy > 1.6) continue;
    const v = fbm(x / 60 - ph * 0.8, y / 40, 96) * 1.3 - (dx * dx + dy * dy) * 0.55;
    if (v > 0.34 && bay(x, y) < env * 0.85) setp(x, y, hx("#4c5488"), 0.22);
  }
  // smoke from the hall, the houses and the steadings, drifting east on the wind
  for (const [hx0, hy0, ox, oy, k0] of [[136.5, 19.4, 6, -15, 0], [127, 36.4, 3, -11, 0.35], [140.6, 34.6, 3, -11, 0.7], [104.6, 141.6, 4, -11, 0.2], [213.4, 124.2, 4, -11, 0.55]]) {
    const chim = [Math.round(U(hx0)) + ox, sY(hx0, hy0) + oy];
    for (let k = 0; k < 6; k++) {
      const p = (ph + k / 6 + k0) % 1, r = 1.6 + p * 3.6, px = chim[0] + p * 30 + Math.sin(p * 7 + k) * 2, py = chim[1] - 2 - p * 34;
      for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) {
        if (i * i + j * j > r * r) continue; if (bay(Math.round(px + i), Math.round(py + j)) > 1.35 - p * 1.1) continue;
        const rim = i * i + j * j > (r - 1) * (r - 1);
        setp(Math.round(px + i), Math.round(py + j), j < -r * 0.3 && i < 0 ? hx("#e2e4ee") : j > r * 0.35 || (rim && i > 0) ? hx("#666888") : hx("#9799b4"), 0.95 - p * 0.25);
      }
    }
  }
  // windows flicker at golden and sunrise
  if (warm) for (const b of BUILD) { if (!(b.k === "hall" || (b.k === "house" && b.lit))) continue;
    const gx = Math.round(U(b.x)), sy = sY(b.x, b.y), fl = hash(frame, Math.round(b.x * 7), 98) < 0.5 ? WARM : hx("#ffe0a0");
    const hh = b.k === "hall" ? 16 : b.w >= 28 ? 12 : 11, eave = Math.round(9 * hh / 16), dx0 = Math.round(b.w / 2) - 1 - (b.w >> 1);
    for (const ox of [dx0, Math.round(b.w * 0.2) - (b.w >> 1), Math.round(b.w * 0.75) - (b.w >> 1)]) { const X = gx + ox, Y = sy - hh + 1 + eave + 2; setp(X, Y, fl); setp(X + 1, Y, fl); }
  }
  // the falls: bright dashes running down
  for (const [X, Y, k] of base.falls) if ((k - frame + 64) % 4 === 0) setp(X, Y, hx("#ffffff"));
  // the beacon on the west head: a fire in its cage at golden and sunrise
  if (warm) { const gx = Math.round(U(92)), sy = sY(92, 34.5), fl = (frame % 4) < 2; setp(gx - 1, sy - 24, fl ? WARM : WARM2); setp(gx, sy - 24, WARM); setp(gx, sy - 25, fl ? hx("#ffe0a0") : WARM); }
  // a longship rowing in from the sea up the fjord, bobbing (it moves a little and comes back: a seamless loop)
  { const s0 = longship(true, frame), s = sunId === "sunrise" ? flipS(s0) : s0, drift = Math.round(Math.sin(ph * TAU) * 3);
    const gx = Math.round(U(109)) + drift, gy = Math.round(U(14)) + (frame % 8 < 4 ? 0 : 1);
    for (let i = 0; i < 6; i++) { setp(gx + 18 + i * 2, gy + 1 + (i % 2), hx("#9cc2cc"), 0.6 - i * 0.08); setp(gx - 18 - i * 2, gy + 1 + (i % 2), hx("#9cc2cc"), 0.5 - i * 0.08); }
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (c) setp(gx - (s.w >> 1) + x, gy - s.h + 3 + y, warm ? mix(c, SUNS[sunId].lit, 0.15) : c); } }
  // gulls on loops over the port and the fjord's mouth
  for (let k = 0; k < 5; k++) {
    const a = (ph + k / 5) * TAU * (k % 2 ? -1 : 1), bx = U(k < 3 ? 112 : 60) + Math.cos(a) * U(8 + k), by = U(k < 3 ? 22 : 30) + Math.sin(a) * U(4) - k * 5;
    const up = (frame + k) % 4 < 2, X = Math.round(bx), Y = Math.round(by), C = hx("#f4f6fa"), D = hx("#2a2a3a");
    setp(X, Y, C); setp(X - 1, Y + (up ? -1 : 0), C); setp(X + 1, Y + (up ? -1 : 0), C); setp(X - 2, Y + (up ? -2 : 1), D); setp(X + 2, Y + (up ? -2 : 1), D);
    setp(X + 1, Y + 5, hx("#5a6690"), 0.4);
  }
  // seals on the skerries, lifting their heads now and then
  for (const [ux, uy, k] of [[22, 46.6, 0], [59, 32.2, 1], [22, 41, 2], [41, 19.6, 3], [71, 10, 4]]) {
    const X = Math.round(U(ux)), Y = sY(ux, uy), up = (frame + k * 3) % 8 < 2;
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

// the rule test (worldmap-look-r3.md note 5): no building's footprint on a road. Runs in node: `node -e` imports CHECK.
export function CHECK() {
  const roads = [pathInfo(catmull(ROADP, false, 6)), pathInfo(portPts())], bad = [];
  for (const b of BUILD) {
    const hw = b.w / 8, x0 = b.x - hw, x1 = b.x + hw, y0 = b.y - b.d, y1 = b.y;
    let worst = 1e9;
    for (let uy = y0; uy <= y1; uy += 0.25) for (let ux = x0; ux <= x1; ux += 0.25) for (const r of roads) worst = Math.min(worst, near(r, U(ux), U(uy)).d / S);
    if (worst < 6.2 / S + 0.4) bad.push(`${b.k} at ${b.x},${b.y}: ${worst.toFixed(2)} units from a road's centre line`);
  }
  for (const [sx, sy] of STOPS) for (const b of BUILD) if (Math.hypot(b.x - sx, b.y - sy) < 7) bad.push(`${b.k} at ${b.x},${b.y} in the stop at ${sx},${sy}`);
  return bad;
}

export const note =
  "Hrafnhaven and the north-west fjord coast: the Hrafn Fjord winds south from the sea to its head as a trough of near-even " +
  "width (two dog-legs, an islet partway, a side arm west, becks falling off its walls from corrie ice). Hrafnhaven, " +
  "the clan port, stands on the fjord's east shore inside the mouth, built along its street with the clan hall at the head, " +
  "boat sheds and two jetties on the shore, the fleet moored, a palisade inland and a beacon on the west head. Frostmere lies " +
  "south-east of the fjord's head: a torrent from the Hrafn massif feeds it (bridged by the port road), a short river drains it " +
  "into the fjord over a gravel delta, ice on its shaded shore, a fishing steading on its west side. The road runs from " +
  "Whalebone Bay through the Frostmere stop and Runestead east to the Wolfsound.";
