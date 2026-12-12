// ============ World map rework, PART B round 2: KESTREL HEAD close up (the Crownlands' 8th level) ============
// Brief: art/briefs/worldmap-look-r2.md (the owner: "love the lil city ... a medium sized one for level 8"),
// THE ONE MAP rules of art/briefs/worldmap-patch-fixes.md. Same hand as concept/worldmap/style-crown-fix.js
// (Kingshold): its helpers are COPIED here (not imported), its water bands, paved road, cottages, town wall,
// autumn trees, hedged fields, suns and loop.
// A real piece of layout L (concept/worldmap/layout-final.js): map units x 540..780, y 900..1060 (240 x 160) at
// 4 art px a unit. Kestrel Head, a sea port: open sea (the Kestrel Water, brought up the bottom of the frame: the
// layout's Kestrel Creek would have to widen into a sea inlet reaching ~y 1020 here) with a foam line on every shore;
// a harbour basin opening through a 52-px mouth between two stone moles (a light on the west tip), a reef beside the
// mouth, a stone quay with a crane and warehouses, three castled war cogs moored bow-on and one riding at anchor in the
// roads; a half-ring of town wall (one north gate, a tower at each end at the water), the church and the guild hall on
// the market square (a cross and a well), a suburb up the King's Road, a watermill on the Kestrel Beck (rising at a
// spring under a rock), a ropewalk, salt pans skewed to the west shore and net racks; the Marshal's sea-keep on its
// rock over the harbour; east of it the red sandstone cliffs of Kestrel Head with the beacon and the gutted sea-fort.
// The Marchbrook (the Greenwood border) comes in at the top edge, is forded by the Greenwood lane and meets the sea over
// a bar; the Thorn Water comes past Ironford (the ford) to its own mouth east of the Head; the beck enters the basin's
// corner over a bar. Ford
// Mere has a beck in and a stream out (bridged by the road from Ironmouth). The road runs (from the east edge,
// Ironmouth) Gallows Cross, Ironford, Kestrel Head, and leaves by the top edge for Greyhelm (ir4).
//
// HOW IT IS PAINTED: as style-crown-fix.js (height field, materials, water map; cast shadows along the sun; the
// oblique voxel projection; sculpted sprites in depth order; the living loop stamped over a still baked per sun).

export const FRAMES = 16;
export const DBG = {};   // lab checks only

const S = 4;                     // art px per map unit
const W = 960, H = 640;          // the patch, in art px
const WY0 = -40, WY1 = 720;      // world rows sampled (low country: little rises above the frame)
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

// ---------------------------------------------------------------- the geography (patch units: u = x - 540, v = y - 900)
// the sea (the Kestrel Water, brought up to the town: see note) south of one coast line; the harbour basin at its head,
// closed by two stone moles with a 52-px mouth; a reef of rocks beside the mouth; Kestrel Head a cliffed headland
const BASIN = { u: 110, v: 105, rx: 22, ry: 9 };
const COAST = polyInfo([[-8, 128], [20, 126], [45, 129], [62, 125], [76, 121], [82, 117], [86, 112], [89, 108], [93, 104], [110, 103], [127, 104], [130, 109], [133, 117], [138, 125], [146, 128], [153, 124], [158, 121], [172, 123], [195, 127], [220, 122], [248, 126]]);
const coastY = (u) => yAtX(COAST.pts, clamp(u, -7.9, 247.9));
// the harbour inside the moles: the west mole, the mouth, the east mole, the quay
const HARB = [[87.5, 108.5], [94, 113], [100, 116], [104.5, 117.6], [117.5, 117.6], [122.5, 115], [126.5, 110], [127.5, 104], [110, 99], [88, 103]];
const MOLES = [polyInfo([[87.5, 108.5], [94, 113], [100, 116], [104.5, 117.6]]), polyInfo([[127.5, 104], [126.5, 110], [122.5, 115], [117.5, 117.6]])];
const REEF = [{ u: 121.2, v: 121.4, r: 1.3 }, { u: 124.6, v: 123.6, r: 1.6 }, { u: 128.4, v: 122.2, r: 1.1 }, { u: 126.2, v: 126.4, r: 0.9 }];
// round 3, note 9: a bar is shaped by the flow (a blunt ragged head upstream, a tail tapering downstream), not an oval;
// `a` = the flow's heading (u, v), `grass` = a marram tuft on its head
const BARS = [{ u: 79.5, v: 121.0, rx: 2.5, ry: 1.75, a: [0.05, 1], grass: 1 }, { u: 157.4, v: 124.0, rx: 2.6, ry: 1.85, a: [0.29, 0.96], grass: 1, bend: -1 }, { u: 129.7, v: 107.4, rx: 1.25, ry: 0.8, a: [-0.31, 0.95] }];
// where (u, v) lies against a bar: p along the flow (-0.75 the head .. 1.35 the tail's tip), q across (< 1 = on it), r the
// egg-shaped distance used for its ring of shallows (stretched downstream)
const barAt = (b, u, v) => {
  const du = u - b.u, dv = v - b.v, p = (du * b.a[0] + dv * b.a[1]) / b.rx, n = (-du * b.a[1] + dv * b.a[0]) / b.ry - 0.3 * Math.max(0, p) ** 2 * (b.bend || 1);   // the tail swings with the current
  const wn = p < 0 ? Math.sqrt(Math.max(0, 1 - (p / 0.75) ** 2)) : Math.max(0, 1 - (p / 1.5) ** 1.4) * Math.max(0, 1 - p / 1.5) ** 0.5;
  const rag = (fbm(u * 1.9 + b.u, v * 1.9, 2) - 0.5) * (p < 0 ? 0.65 : 0.4) + (hash(Math.round(u * 4), Math.round(v * 4)) - 0.5) * 0.14;
  return { p, q: wn > 0.02 && p < 1.5 ? Math.abs(n) / wn + rag : 9, r: Math.hypot(p < 0 ? p / 0.75 : p / 2.4, n) + rag * 0.5 };
};
const ANCHOR = { u: 111, v: 131 };   // the cog riding in the roads outside the moles
// rivers (k 1) and becks (k 4): each with its half-width along its own length s
const SPRING = { u: 148, v: 34 };
const RIVERS = [
  { name: "the Marchbrook", k: 1, P: polyInfo([[44, -14], [50, 12], [58, 36], [64, 58], [72, 80], [77, 98], [79.5, 110], [80, 120]]), hw: () => 1.15, off: 0 },
  { name: "the Thorn Water", k: 1, P: polyInfo([[214, -14], [202, 10], [188, 28], [176, 40], [172, 45], [166, 54], [158, 68], [152, 84], [152, 100], [154, 112], [157, 122]]), hw: () => 1.35, off: 1000 },
  { name: "the Kestrel Beck", k: 4, P: polyInfo([[SPRING.u, SPRING.v], [145, 42], [142, 50], [139, 57], [137, 66], [136, 74], [134, 84], [134, 93], [133.4, 100], [131.6, 105.5]]), hw: (s) => 0.4 + 0.55 * sstep(0, 50, s) + 1.0 * Math.exp(-(((s - 36) / 5) ** 2)), off: 3000 },   // the millpond above the mill
  { name: "Ford Mere's beck in", k: 4, P: polyInfo([[248, 20], [234, 31], [224, 42], [217, 51]]), hw: (s) => 0.7 + 0.35 * sstep(0, 30, s), off: 4000 },
  { name: "Ford Mere's stream out", k: 4, P: polyInfo([[216, 61], [222, 70], [229, 79], [236, 91], [248, 104]]), hw: () => 1.05, off: 5000 },
];
// rule (round 3, note 2): a river meets the sea by WIDENING smoothly over its last 12 units, shallowing as it goes,
// so the banks run out into the shore with no neck or square step (the Marchbrook and the Thorn Water)
for (const R of RIVERS.slice(0, 2)) { const L = R.P.L[R.P.L.length - 1], b = R.hw; R.mouthL = L; R.hw = (s) => b(s) + 3.4 * sstep(L - 12, L, s) ** 1.6; }
const MERE = { u: 210, v: 56, rx: 10, ry: 6 };
const CASTLE = { u: 123.5, v: 99.5, r: 6 };   // the Marshal's sea-keep on its rock over the harbour mouth
const CAMP = [88, 65];                         // his muster camp outside the north gate
const BLUFF = { u: 141, v: 119, rx: 10.5, ry: 7.5 };
const CITY = { u: 108, v: 88, rx: 22, ry: 15 };
// salt pans skewed along the west shore: [u, v, kind] (1 white with salt, 0 dark with brine, 0.5 filling)
const PANS = [[58.5, 120.2, 1], [61.6, 119.2, 0], [64.7, 118.2, 1], [60, 122.6, 0.5], [63.1, 121.6, 1], [66.2, 120.6, 0], [67.8, 117.2, 1]];
const PAN_A = -0.32, inPan = (u, v) => { for (const [pu, pv, k] of PANS) { const du = u - pu, dv = v - pv, a = du * Math.cos(PAN_A) + dv * Math.sin(PAN_A), b = -du * Math.sin(PAN_A) + dv * Math.cos(PAN_A); if (Math.abs(a) < 1.5 && Math.abs(b) < 1.1) return Math.abs(a) > 1.22 || Math.abs(b) > 0.86 ? -1 : k; } return null; };
const SALT = [[55, 117], [69, 113], [71, 120], [57, 125]];
const MILL = { u: 136.4, v: 72 };          // the wheel on the beck, the weir just below it
const STOPS = { gallowscross: [195, 95], ir3: [172, 45], kestrel: [108, 63] };
const ROAD = [   // the King's Road: in from Ironmouth (the east edge), Gallows Cross, Ironford's ford, Kestrel Head, north to Greyhelm
  polyInfo([[246, 73], [236, 76], [226, 78.5], [210, 86], [195, 95]]),
  polyInfo([[195, 95], [187, 81], [181, 66], [176, 54], [172, 45]]),
  polyInfo([[172, 45], [164, 41], [152, 46], [144, 53.5], [134, 57], [122, 60], [108, 63]]),
  polyInfo([[108, 63], [106, 50], [102, 32], [97, 16], [93, 0], [91, -14]]),
];
const LANES = [
  polyInfo([[108, 63], [108, 73]]),                                              // the stop to the north gate
  polyInfo([[108, 73], [108, 97]]),                                              // the high street to the quay
  polyInfo([[87, 90.5], [129, 90.5]]),                                               // the cross street
  polyInfo([[-6, 98], [20, 94], [44, 90], [62, 86], [73, 82], [82, 77], [92, 72.5], [100, 70.5], [105, 68.6], [108, 68]]),   // the Greenwood lane (joins the King's Road north of the gate towers), over the Marchbrook ford
  polyInfo([[195, 95], [194, 108], [192, 121]]),          // Gallows Cross south to the delta
  polyInfo([[139, 58], [142, 70], [143, 85], [142, 100], [140, 112]]),                                  // up onto Kestrel Head
];
const BRIDGES = [  // small stone bridges where the road meets a beck
  { u: 139.6, v: 55.0, half: 2.6 },
  { u: 227.4, v: 78.1, half: 2.8 },
];
const FORDS = [ { a: [166.5, 40.5], b: [176.5, 50] }, { a: [69.5, 83.6], b: [76, 80.5] } ];   // Ironford; the lane over the Marchbrook
const FIELDS = [   // patch-unit quads, kinds stubble | plough | green | pasture
  { k: "stubble", p: [[60, 12], [86, 8], [90, 26], [64, 30]], rows: 0.25 },
  { k: "plough", p: [[66, 32], [92, 28], [96, 44], [70, 48]], rows: -0.2 },
  { k: "green", p: [[84, 47], [100, 46], [101.5, 57], [85, 58]], rows: 0.1 },          // the kitchen gardens under the wall, one plot (rule 1: no slivers)
  { k: "plough", p: [[116, 8], [142, 6], [144, 22], [118, 26]], rows: 1.1 },
  { k: "pasture", p: [[186, 34], [203, 31], [205, 45], [190, 49]], rows: 0 },
  { k: "stubble", p: [[166, 100], [188, 102], [187, 116], [168, 116]], rows: 1.2 },
  { k: "plough", p: [[200, 103], [228, 100], [229, 115], [202, 117]], rows: 0.3 },
  { k: "pasture", p: [[10, 102], [34, 98], [36, 117], [12, 120]], rows: 0 },
  { k: "stubble", p: [[38, 100], [60, 97], [62, 112], [40, 116]], rows: 0.2 },
];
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
  sp.fp = [W2, d];   // ground footprint (art px) for the road-overlap check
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
  const sp = new Sp(w + 2, wh + r + cone + 6, r + 1, wh + r + cone + 4), base = wh + r + cone + 3;
  sp.fp = [w, r * 2]; sp.fpc = 1;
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
    const t = 0.45 + 0.35 * tb; sp.set(x + 1, 3, grade(pick(WALL_STONE, t - 0.1, x, 0), t)); sp.set(x + 1, 2, grade(WALL_STONE[4], 0.85));
    if (x % 3 !== 2) sp.set(x + 1, 1, grade(WALL_STONE[4], 0.85));
  }
  sp.outline(0.6); return sp;
};
// the keep: a great square tower block with corner turrets
const KEEP_ROOF = ["#28324a", "#384868", "#4e6690", "#6a84ac", "#8aa2c4"].map(hex);   // the keep's slate-blue roof
const keep = (w = 34, d = 18, wh = 30) => {
  const sp = new Sp(w + 14, d + wh + 34, 7, d + wh + 30), top = 22;
  const fL = lightOf(0, 1, 0.1), eL = lightOf(1, 0, 0.1), tL = lightOf(0, 0, 1);
  for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) {
    const inner = x > 1 && x < w - 2 && y > 1 && y < d - 2;
    if (inner) {   // a lead-and-slate hipped roof inside the parapet walk
      const hx = (x - w / 2) / (w / 2 - 2), hy = (y - d / 2) / (d / 2 - 2), nx = Math.abs(hx) > Math.abs(hy) * 1.6 ? Math.sign(hx) : 0, ny = nx ? 0 : Math.sign(hy) || -1;
      const t = 0.3 + 0.5 * lightOf(nx * 0.7, ny * 0.7, 0.7) + (hash(x, y) - 0.5) * 0.1; sp.set(x + 7, top + y, grade(pick(KEEP_ROOF, t, x, y, 0.3), t));
    } else { const t = (y < 2 || x < 2) ? 0.92 : 0.6 + 0.2 * tL; sp.set(x + 7, top + y, grade(pick(WALL_STONE, t, x, y, 0.1), t)); }
  }
  for (let y = 0; y < wh; y++) for (let x = 0; x < w; x++) { const t = (x < 3 ? 0.82 : x >= w - 3 ? 0.2 : 0.56) + ((y % 4 === 3 && (x + (y >> 2)) % 5 === 0) ? -0.12 : 0); sp.set(x + 7, top + d + y, grade(pick(WALL_STONE, t, x, y, 0.1), t)); }
  for (let x = 0; x < w; x += 2) sp.set(x + 7, top - 1, grade(WALL_STONE[4], 0.9));
  sp.win = [];
  for (let x = 4; x < w - 3; x += 5) for (const yy of [7, 16]) { sp.set(x + 7, top + d + yy, WIN_DARK); sp.set(x + 7, top + d + yy + 1, WIN_DARK); sp.win.push([x + 7, top + d + yy]); }
  sp.top = [7 + (w >> 1), top - 2];
  sp.outline(0.6);
  return sp;
};
const BANNER_BLUE = hex("#2c4a9a"), BANNER_GOLD = hex("#e8b830");

// ---------------------------------------------------------------- Kestrel's own materials and small sprites
MAT.MUD = 20; MAT.SAND = 21; MAT.SALTP = 22; MAT.SANDST = 23;
RAMP[MAT.MUD] = ["#2a2420", "#3c3328", "#4e4434", "#625640", "#76684c"].map(hex);
RAMP[MAT.SAND] = ["#6e6450", "#8c8064", "#a89a78", "#c2b48e", "#d6caa2"].map(hex);
RAMP[MAT.SALTP] = ["#4a4844", "#6e7676", "#98a8aa", "#c4d0d0", "#eaeee8"].map(hex);
MAT.BARG = 24; RAMP[MAT.BARG] = RAMP[MAT.SAND];   // a river or sea bar: sand and gravel
RAMP[MAT.SANDST] = ["#3a2220", "#5a3428", "#7c4a34", "#9c6444", "#b88058"].map(hex);   // Kestrel Head's red sandstone
// a stacked-loaf rock (the rock rule): lit top, mid south face, shaded east shoulder, outline C
const rockSprite = (w, h, seed) => {
  const sp = new Sp(w + 2, h + 2, (w >> 1) + 1, h);
  const topH = Math.max(2, Math.round(h * 0.45));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x + 0.5 - w / 2) / (w / 2), inset = y < topH ? Math.round((1 - y / topH) * 1.6) : y === h - 1 ? 1 : 0;
    if (Math.abs(dx) * (w / 2) > w / 2 - inset - (hash(x + seed, y) < 0.15 ? 1 : 0)) continue;
    const east = dx > 0.34, top = y < topH;
    let t = top ? (east ? 0.5 : 0.82) : east ? 0.18 : 0.45;
    if (!top && y === topH && !east) t = 0.58;
    sp.set(x + 1, y + 1, grade(RAMP[MAT.ROCK][Math.round(t * 4)], t));
  }
  sp.outline(0.6); return sp;
};
// the old sea-fort on Kestrel Head, gutted: a broken drum tower (roofless, its inside dark), an L of curtain ending in
// a stepped break, ivy on the wall tops, a thorn grown inside, a pile of fallen blocks
const ruinSprite = () => {
  const sp = new Sp(46, 40, 16, 37), base = 36;
  const ST = (t) => WALL_STONE[Math.round(clamp(t * 4, 0, 4))];
  const IVY = ["#2a3420", "#3e4a26", "#56602e"].map(hex);
  // the curtain, running east from the tower: its face 7 high, broken in steps toward the east end
  for (let x = 20; x < 42; x++) {
    const brk = x < 31 ? 7 : x < 35 ? 5 : x < 38 ? 3 : 1;
    for (let y = 0; y < brk; y++) { const t = 0.3 + 0.5 * lightOf(0, 1, 0.1) + ((y % 3 === 1 && (x + y) % 4 === 0) ? -0.12 : 0); sp.set(x, base - 1 - y, grade(ST(t), t)); }
    const ty = base - 1 - brk; sp.set(x, ty, grade(ST(0.75), 0.8)); sp.set(x, ty - 1, grade(ST(0.62), 0.7));
    if ((x * 5) % 7 < 3 && x < 33) sp.set(x, ty - 1, grade(IVY[(x % 3)], 0.6));
    if (x === 26) for (let y = 2; y < 5; y++) sp.set(x, base - 1 - y, WIN_DARK);          // an arrow slit
  }
  // the drum tower, r 7, its top broken lower toward the east, the dark inside showing over the near rim
  const r = 7, cx = 13;
  for (let x = -r; x <= r; x++) {
    const nx = x / (r + 0.5), b = lightOf(nx, Math.sqrt(1 - nx * nx), 0.05);
    const top = 20 - Math.max(0, x) * 1.1 - (hash(x + 3, 7) < 0.4 ? 1 : 0) - (x > 3 ? 3 : 0);
    for (let y = 0; y < top; y++) {
      const t = 0.3 + 0.55 * b + ((y % 4 === 0 && (x + y) % 3) ? -0.06 : 0);
      sp.set(cx + x, base - y, grade(ST(t), t));
    }
    sp.set(cx + x, base - Math.ceil(top), grade(IVY[1 + ((x & 1))], 0.6));
    if (Math.abs(x) < r - 1) for (let y = 1; y < 3; y++) sp.set(cx + x, base - Math.ceil(top) - y, grade(hex("#1c1618"), 0.2));   // the gutted inside, seen over the near rim
    sp.set(cx + x, base - Math.ceil(top) - 3, grade(ST(0.7), 0.7));                                                            // the far rim
  }
  for (const [x, y] of [[-2, 11], [-1, 11], [-2, 12], [-1, 12], [-2, 13], [-1, 13]]) sp.set(cx + x, base - y, hex("#1c1618"));   // a window, the sky gone dark inside
  // a thorn grown in the tower, fallen blocks at its foot
  const th = treeSprite("thorn", 0.5, 71);
  for (let y = 0; y < th.h; y++) for (let x = 0; x < th.w; x++) if (th.on(x, y)) { const i = y * th.w + x; sp.set(cx - 3 + x, base - 24 + y, [th.c[i * 3], th.c[i * 3 + 1], th.c[i * 3 + 2]]); }
  for (const [x, y, s] of [[22, 0, 2], [25, 1, 3], [29, 0, 2], [38, 0, 2], [41, 1, 2]]) for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s + 1; xx++) { const t = yy === 0 ? 0.75 : xx === s ? 0.2 : 0.45; sp.set(x + xx, base + 1 - y - (s - yy), grade(ST(t), t)); }
  sp.outline(0.6); return sp;
};
// the treadwheel crane on the quay: a stone foot, a timber post and jib, a bale on the rope
const craneSprite = () => {
  const sp = new Sp(18, 26, 5, 24), TB = WALL_TIMBER;
  for (let y = 19; y < 24; y++) for (let x = 2; x < 9; x++) { const t = y === 19 ? 0.78 : x > 6 ? 0.22 : 0.48; sp.set(x, y, grade(WALL_STONE[Math.round(t * 4)], t)); }
  for (let y = 2; y < 19; y++) { sp.set(5, y, grade(TB[3], 0.7)); sp.set(6, y, grade(TB[1], 0.3)); }
  for (let k = 0; k < 11; k++) { sp.set(6 + k, 3 + (k >> 2), grade(TB[k < 2 ? 3 : 2], 0.6)); }
  for (let y = 6; y < 12; y++) sp.set(16, y, grade(hex("#3a3030"), 0.3));
  for (let y = 12; y < 15; y++) for (let x = 15; x < 18; x++) sp.set(x, y, grade(hex(x === 17 ? "#6a5032" : "#a07c4c"), 0.5));
  sp.outline(0.55); return sp;
};
// small things on the ground: a market cross, a well-head, the gibbet at Gallows Cross, net racks
const miniSprite = (kind) => {
  if (kind === "cross") { const sp = new Sp(7, 11, 3, 10); for (let x = 1; x < 6; x++) for (let y = 8; y < 10; y++) sp.set(x, y, grade(WALL_STONE[y === 8 ? 4 : 2], 0.6)); for (let y = 1; y < 8; y++) sp.set(3, y, grade(WALL_STONE[3], 0.7)); for (let x = 2; x < 5; x++) sp.set(x, 3, grade(WALL_STONE[3], 0.7)); sp.outline(0.55); return sp; }
  if (kind === "well") { const sp = new Sp(8, 10, 4, 8); for (let x = 1; x < 7; x++) for (let y = 6; y < 9; y++) sp.set(x, y, grade(WALL_STONE[y === 6 ? 4 : x > 4 ? 1 : 2], 0.6)); for (let x = 2; x < 6; x++) sp.set(x, 6, hex("#1a1a24")); for (const x of [1, 6]) for (let y = 2; y < 6; y++) sp.set(x, y, grade(WALL_TIMBER[2], 0.5)); for (let x = 0; x < 8; x++) sp.set(x, 1, grade(ROOF_TILE[x < 4 ? 3 : 1], 0.6)); sp.outline(0.55); return sp; }
  if (kind === "gibbet") { const sp = new Sp(9, 18, 2, 17); for (let y = 2; y < 17; y++) { sp.set(2, y, grade(WALL_TIMBER[2], 0.6)); sp.set(3, y, grade(WALL_TIMBER[0], 0.2)); } for (let x = 2; x < 8; x++) sp.set(x, 2, grade(WALL_TIMBER[2], 0.6)); for (let y = 3; y < 6; y++) sp.set(7, y, hex("#2a2a30")); for (let y = 6; y < 9; y++) for (const x of [6, 7]) sp.set(x, y, hex(y === 6 ? "#4a4a52" : "#22222a")); sp.outline(0.5); return sp; }
  // net racks: posts with brown nets hung between
  const sp = new Sp(16, 8, 1, 7);
  for (let x = 0; x < 15; x++) { const post = x % 5 === 0; for (let y = post ? 1 : 2; y < (post ? 7 : 5); y++) sp.set(x + 1, y, post ? grade(WALL_TIMBER[1], 0.4) : grade(hex((x + y) & 1 ? "#6a5a44" : "#8a7656"), 0.5)); }
  sp.outline(0.45); return sp;
};
// ships: a cog with or without a sail, and the small fishing boats
const MARSHAL_RED = hex("#8a2222"), MARSHAL_DARK = hex("#26222a");
const shipSprite = (len, sail, mast = 11, war = false) => {
  const sp = new Sp(len + 4, 22, 2, 18);
  for (let x = 0; x < len; x++) { const yb = 17 - Math.round(Math.sin((x / (len - 1)) * Math.PI) * (len > 12 ? 2.2 : 1.4)); for (let y = 13 + (len > 12 ? 0 : 1); y <= yb; y++) { const t = 0.25 + 0.4 * (y === 13 || (len <= 12 && y === 14) ? 1 : 0.3) + (x === 0 || x === len - 1 ? -0.1 : 0); sp.set(x + 2, y, grade(pick(WALL_TIMBER, t, x, y), t)); } }
  if (mast) for (let y = 13 - mast; y < 13; y++) sp.set(2 + (len >> 1), y, grade(WALL_TIMBER[1], 0.3));
  const SAIL = war ? ["#3a1414", "#5e1c1c", "#8a2626", "#a83a30", "#c45040"] : ["#6a5a48", "#a08e74", "#c8b898", "#e0d2b2", "#f0e6cc"];
  if (sail) for (let y = 3; y < 11; y++) for (let x = -3; x <= 3; x++) { const t = 0.5 + 0.35 * lightOf(0, 1, 0.3) + (x === 3 ? -0.15 : 0); sp.set(2 + (len >> 1) + x, y, grade(pick(SAIL.map(hex), t, x, y), t)); }
  if (war) {   // a war cog: fore- and aftcastles with crenels, the sail furled on its yard, the Marshal's pennant
    for (const x0 of [0, len - 5]) for (let x = x0; x < x0 + 5; x++) for (let y = 9; y < 13; y++) { const t = y === 9 ? ((x & 1) ? 0.75 : -1) : x === x0 + 4 ? 0.2 : 0.45; if (t >= 0) sp.set(x + 2, y, grade(pick(WALL_TIMBER, t, x, y), t)); }
    if (!sail) for (let x = -4; x <= 4; x++) { sp.set(2 + (len >> 1) + x, 3, grade(SAIL.map(hex)[x < 2 ? 3 : 1], 0.6)); sp.set(2 + (len >> 1) + x, 4, grade(hex(SAIL[1]), 0.3)); }
    for (let x = 1; x < 5; x++) sp.set(2 + (len >> 1) + x, 13 - mast - 1 + (x > 2 ? 1 : 0), MARSHAL_RED);
  }
  sp.outline(0.6); return sp;
};

// a war cog seen from above, moored bow-on (hull 30 x 8): fore- and aftcastles, a mast of 14, the red sail furled on its
// 12 x 4 yard, the Marshal's pennant at the masthead
const cogTop = (len = 30) => {
  const sp = new Sp(16, len + 18, 8, len + 16), y0 = 16, TB = (t) => WALL_TIMBER[Math.round(clamp(t * 4, 0, 4))];
  for (let y = 0; y < len; y++) {
    const t = y / (len - 1), hw = Math.min(4, 0.6 + t * 9, 1.2 + (1 - t) * 14);
    for (let x = -4; x <= 4; x++) {
      if (Math.abs(x + 0.5) > hw) continue;
      const edgeW = x + 0.5 < -hw + 1.1, edgeE = x + 0.5 > hw - 1.1, castle = t < 0.18 || t > 0.8;
      let tt = edgeW ? 0.78 : edgeE ? 0.12 : castle ? 0.72 : 0.5 - ((y & 1) ? 0.06 : 0);
      if (castle && (y === Math.round(len * 0.18) || y === Math.round(len * 0.8))) tt = 0.15;
      sp.set(8 + x, y0 + y, grade(TB(tt), tt));
    }
  }
  const ym = y0 + Math.round(len * 0.45);
  for (let y = ym - 14; y <= ym; y++) sp.set(8, y, grade(WALL_TIMBER[1], 0.3));
  for (let y = 0; y < 4; y++) for (let x = -6; x < 6; x++) { const tt = y === 0 ? 0.85 : y === 3 ? 0.2 : x < 0 ? 0.62 : 0.45; sp.set(8 + x, ym - 13 + y, grade(["#3a1414", "#5e1c1c", "#8a2626", "#a83a30", "#c45040"].map(hex)[Math.round(tt * 4)], tt)); }
  for (let x = 1; x < 6; x++) sp.set(8 + x, ym - 15 + (x > 3 ? 1 : 0), MARSHAL_RED);
  sp.outline(0.6); return sp;
};

// ---------------------------------------------------------------- build the still land (cached per sun)
const cache = new Map();
function build(sunId) {
  SUN = SUNS[sunId] || SUNS.noon;
  WINDOWS = []; CHIMNEYS = []; BANNERS = []; LAMPS = [];
  const Hf = new Float32Array(W * WR), mat = new Uint8Array(W * WR), wat = new Uint8Array(W * WR), dep = new Float32Array(W * WR), along = new Float32Array(W * WR);
  const tone = new Float32Array(W * WR);
  const I = (x, wy) => (wy - WY0) * W + x;

  // --- heights, water, materials
  for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
    const u = x / S, v = wy / S, i = I(x, wy);
    let wk = 0, d = 0, s = 0, mud = 0, isle = 0, wd = 99;
    const jit = (fbm(u / 5, v / 5, 2) - 0.5) * 1.2;
    // the sea, the harbour basin inside the moles, the reef, the river bars
    const bas = Math.hypot((u - BASIN.u) / BASIN.rx, (v - BASIN.v) / BASIN.ry) + jit * 0.05;
    const cy = coastY(u) + jit * 0.5, dco = Math.min(nearest(COAST, u, v)[0], Math.abs(v - coastY(u)));   // the coast's bbox ends a few rows out: past it, the plain drop
    const inHarb = inPoly(HARB, u, v);
    if (bas < 1 || (v > cy && inHarb)) { wk = 2; d = 5.2 + clamp(1 - bas) * 3; s = 8000; }
    else if (v > cy) { wk = 2; d = Math.max(dco, 23 * (1 - Math.hypot(u - 111, (v - 117.6) * 1.2) / 20)); s = 9000; }   // a dredged channel runs out through the mouth
    wd = v > cy || bas < 1 ? -1 : Math.min(dco, (bas - 1) * BASIN.ry);
    let mole = 0;
    for (const M of MOLES) { const [dmo] = nearest(M, u, v); if (dmo < 1) mole = 1; else if (wk === 2 && s === 9000 && dmo < 3) d = Math.min(d, (dmo - 1) * (dmo - 1) * 6); }
    if (mole) { wk = 0; }
    // the reef: ragged rocks (the loaves are sprites on top); a foam collar on the swell's side (south), a pale wake inshore
    for (const r of REEF) {
      const dv = v - r.v, rr = Math.hypot(u - r.u, dv * (dv > 0 ? 1.5 : 1.1)) / r.r + (fbm(u * 1.6 + r.u, v * 1.6, 2) - 0.5) * 0.45;
      if (rr < 1) { wk = 0; isle = 2; }
      else if (wk === 2 && dv > 0 && rr < 2.2) d = Math.min(d, (rr - 1) * (rr - 1) * 4);
      else if (wk === 2 && dv <= 0 && Math.abs(u - r.u) < r.r * (1.1 + dv / (r.r * 4))) d = Math.min(d, Math.max(0.6, d * 0.35, 0.6 + (rr - 1) * 0.9));
    }
    let bq = 9, barG = 0, barR = 9;
    for (const b of BARS) { const o = barAt(b, u, v); barR = Math.min(barR, o.r); if (o.q < 1 && o.q < bq) { wk = 0; isle = 1; bq = o.q; barG = b.grass && o.p < 0.05 && o.q < 0.4 + (fbm(u * 3, v * 3, 2) - 0.5) * 0.4 ? 1 : 0; } }
    const ck = Math.hypot(u - CASTLE.u, (v - CASTLE.v) * 1.15) / CASTLE.r + (fbm(u / 2.5, v / 2.5, 2) - 0.5) * 0.18;
    if (ck < 1.05) { wk = 0; }
    // rivers and becks
    for (const R of RIVERS) {
      const [dr, sr] = nearest(R.P, u, v); if (dr > 6) continue;
      const hw = R.hw(sr), j = (fbm(u / 4 + R.off, v / 4, 2) - 0.5) * 0.35;
      wd = Math.min(wd, dr - hw);
      if (!wk && !isle && !mole && ck >= 1.05 && dr < hw + j) { wk = R.k; d = (hw + j - dr) * (R.mouthL ? 1 - 0.55 * sstep(R.mouthL - 12, R.mouthL, sr) : 1); s = sr + R.off; }
      if (wk === 2 && s === 9000 && R.mouthL && sr > R.mouthL - 0.5 && dr < hw + 2.5) d = Math.max(d, 1.2 + 0.4 * (hw + 2.5 - dr));   // no surf line across a river's mouth
    }
    if (wk && barR < 2.4) d = Math.min(d, Math.max(0.5, (barR - 0.9) * (barR - 0.9) * 2.2));   // the bar's ring of shallows, no foam
    const dm = Math.hypot((u - MERE.u) / MERE.rx, (v - MERE.v) / MERE.ry) + (fbm(u / 3, v / 3, 2) - 0.5) * 0.22;
    if (dm < 1) { wk = 3; d = (1 - dm) * 4; mud = 0; }
    wd = Math.min(wd, (dm - 1) * MERE.ry);
    // land height: low rolling country falling toward the delta in the south
    let h = 7 + 3.5 * fbm(u / 30, v / 30, 3) + 2 * sstep(90, 10, v) * fbm(u / 14 + 5, v / 14, 2);
    const br = Math.hypot((u - BLUFF.u) / BLUFF.rx, (v - BLUFF.v) / BLUFF.ry) + (fbm(u / 2.5, v / 2.5, 2) - 0.5) * 0.22;
    const bluff = sstep(1.0, 0.8, br);
    h += 34 * bluff + 5 * sstep(0.8, 0.2, br);
    const cr = Math.hypot((u - CITY.u) / CITY.rx, (v - CITY.v) / CITY.ry);
    if (cr < 1.05) h = lerp(h, 9, sstep(1.05, 0.95, cr));
    if (!wk && bluff < 0.5) h = Math.min(h, 3.5 + Math.max(0, wd) * 3);
    if (bluff > 0.3 && !wk) { wk = 0; }
    if (ck < 1.15) h = Math.max(h, 6 + 24 * sstep(1.0, 0.9, ck) + 3 * sstep(0.85, 0.4, ck));
    if (wk) h = 0; if (isle) h = isle === 2 ? 2.2 : 0.9 + 1.3 * clamp(1 - bq); if (mole) h = 5;
    Hf[i] = h; wat[i] = wk; dep[i] = d; along[i] = s;
    // materials
    let m = MAT.GRASS;
    const n1 = fbm(u / 9, v / 9, 3), n3 = fbm(u / 1.6 + 7, v / 1.6, 2);
    if (n1 > 0.64 && n3 > 0.64) m = MAT.BRACK;
    tone[i] = n3;
    if (bluff > 0.5) m = n3 > 0.52 ? MAT.BRACK : MAT.MOOR;
    if (isle === 2) m = MAT.ROCK;
    if (isle === 1) { m = barG ? MAT.GRASS : MAT.BARG; tone[i] = bq > 0.74 ? 0 : hash(Math.round(u * 4), Math.round(v * 4)) < 0.09 ? 0.12 : 0.55 + (n3 - 0.5) * 0.3; }   // wet rim, a few stones, gravel
    if (mole) { m = MAT.QUAY; tone[i] = 0.5; }
    if (Math.hypot(u - SPRING.u, (v - SPRING.v) * 1.3) < 3.2 + (n3 - 0.5) * 2) { m = MAT.GREEN; tone[i] = 0.75; }   // the wet green flush round the spring
    if (cr < 0.97 && !wk && ck >= 1.05) m = MAT.PAVE;
    if (ck < 1.05) m = MAT.ROCK;
    { const pk = wk ? null : inPan(u, v); if (pk !== null) { m = MAT.SALTP; tone[i] = pk; h = Math.min(h, 2.5); Hf[i] = h; } }
    mat[i] = m;
  }
  const HAt = (x, wy) => { x = clamp(Math.round(x), 0, W - 1); wy = clamp(Math.round(wy), WY0, WY1 - 1); return Hf[I(x, wy)]; };
  // fields
  for (const f of FIELDS) {
    const xs = f.p.map((p) => p[0] * S), ys = f.p.map((p) => p[1] * S), poly = f.p.map((p) => [p[0] * S, p[1] * S]);
    for (let wy = Math.floor(Math.min(...ys)); wy <= Math.max(...ys); wy++) for (let x = Math.max(0, Math.floor(Math.min(...xs))); x <= Math.min(W - 1, Math.max(...xs)); x++) {
      if (wy < WY0 || wy >= WY1 || !inPoly(poly, x, wy)) continue;
      const i = I(x, wy); if (wat[i] || mat[i] === MAT.MUD) continue;
      mat[i] = f.k === "stubble" ? MAT.STUB : f.k === "plough" ? MAT.PLOU : f.k === "green" ? MAT.GREEN : MAT.PAST;
      const row = ((x * Math.cos(f.rows) + wy * Math.sin(f.rows)) % 4 + 4) % 4; tone[i] = (f.k === "plough" ? (row < 1.3 ? 0.25 : row < 2.6 ? 0.5 : 0.62) : f.k === "stubble" ? (row < 1 ? 0.36 : 0.55) : 0.45 + (row < 1 ? -0.1 : 0.04));
      Hf[i] = Math.min(Hf[i], 11);
    }
  }
  // roads and lanes (paved road with its two edge lines; earth lanes)
  const paintRoad = (P, half, mm) => {
    for (let wy = Math.max(WY0, Math.floor(P.bb[1] * S)); wy < Math.min(WY1, P.bb[3] * S); wy++) for (let x = Math.max(0, Math.floor(P.bb[0] * S)); x < Math.min(W, P.bb[2] * S); x++) {
      const u = x / S, v = wy / S; const [d] = nearest(P, u, v); if (d > half + 0.25) continue;
      const i = I(x, wy); if (wat[i]) continue;
      if (mat[i] === mm && tone[i] > -1 && d > half) continue;
      let tn = (hash((x >> 1) + ((wy >> 2) & 1), wy >> 1) - 0.5) * 0.16;
      if (d > half) tn = nearest(P, u - 0.3, v - 0.3)[0] < d ? -1 : -2;
      mat[i] = mm; tone[i] = tn;
    }
  };
  for (const [su, sv] of [...Object.values(STOPS), CAMP]) for (let wy = Math.round((sv - 7) * S); wy < (sv + 7) * S; wy++) for (let x = Math.max(0, Math.round((su - 7) * S)); x < Math.min(W, (su + 7) * S); x++) {
    const u = x / S, v = wy / S, i = I(x, wy); if (wy < WY0 || wy >= WY1 || wat[i]) continue;
    const r = Math.hypot((u - su) / 5.6, (v - sv) / 4.4) + (fbm(u / 1.6, v / 1.6 + 40, 2) - 0.5) * 0.7;
    if (r < 1 && mat[i] !== MAT.PAVE && mat[i] !== MAT.QUAY) { mat[i] = MAT.TRAMP; tone[i] = r < 0.6 ? 0.55 : 0.4; }
  }
  for (const P of ROAD) paintRoad(P, 1.5, MAT.ROAD);
  for (const P of LANES) paintRoad(P, 0.75, P === LANES[0] || P === LANES[1] || P === LANES[2] ? MAT.ROAD : MAT.LANE);
  // the quay round the basin's town side; grass banks elsewhere
  for (let wy = 0; wy < 680; wy++) for (let x = 0; x < W; x++) {
    const i = I(x, wy); if (wat[i] || mat[i] === MAT.MUD || mat[i] === MAT.SAND) continue;
    const u = x / S, v = wy / S;
    let near = 99, nk = 0; for (let k = 1; k <= 5 && near > k; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) { const xx = x + dx, yy = wy + dy; if (xx >= 0 && xx < W && yy < WY1 && wat[I(xx, yy)] && dep[I(xx, yy)] > 0.3) { near = Math.min(near, k); nk = wat[I(xx, yy)]; } }
    const town = Math.hypot((u - CITY.u) / CITY.rx, (v - CITY.v) / CITY.ry) < 1.12 && u < 124;
    if (town && nk === 2 && near <= 3 && mat[i] !== MAT.ROCK) { mat[i] = MAT.QUAY; Hf[i] = Math.max(Hf[i], 6); }
    else if (near <= 2 && (mat[i] === MAT.GRASS || mat[i] === MAT.MOOR || mat[i] === MAT.BRACK || mat[i] === MAT.PAST)) mat[i] = MAT.BANK;
  }

  // --- objects
  const objs = [];
  const stopClear = (u, v, r = 7.5) => [...Object.values(STOPS), CAMP].some(([a, b]) => Math.hypot(u - a, v - b) < r);
  const roadNear = (u, v, r) => ROAD.some((P) => nearest(P, u, v)[0] < r) || LANES.some((P) => nearest(P, u, v)[0] < r - 0.6);
  const landAt = (u, v) => { const x = Math.round(u * S), wy = Math.round(v * S); if (x < 0 || x >= W || wy < WY0 || wy >= WY1) return false; const i = I(x, wy); return !wat[i] && mat[i] !== MAT.MUD && mat[i] !== MAT.SAND && mat[i] !== MAT.SALTP; };
  const waterNear = (u, v, r) => { for (let a = 0; a < 6.28; a += 0.8) if (!landAt(u + Math.cos(a) * r, v + Math.sin(a) * r)) return true; return !landAt(u, v); };
  const inCity = (u, v, k = 1) => Math.hypot((u - CITY.u) / CITY.rx, (v - CITY.v) / CITY.ry) < k;
  const add = (sp, u, v, o = {}) => objs.push({ sp, X: u * S, Y: v * S, ...o });
  const place = (kind, u, v, s = rnd()) => add(treeSprite(kind, s, (u * 131 + v * 71) | 0), u, v);
  const fieldAt = (u, v) => FIELDS.some((f) => inPoly(f.p, u, v));
  const busy = (u, v) => Math.hypot(u - MILL.u, v - MILL.v) < 5 || (u > 117 && u < 137 && v > 48 && v < 55) || Math.hypot(u - 137, v - 119) < 7;
  RNG = 12345;
  const woods = [
    { u: 150, v: -2, rx: 30, ry: 12, kinds: ["larch", "beech", "oak", "larch2", "beech"], n: 1 },       // Gallows Holt
    { u: 18, v: 52, rx: 22, ry: 44, kinds: ["oak", "beech", "oak", "larch"], n: 1 },                     // the Greenwood's edge over the Marchbrook
    { u: 12, v: 142, rx: 14, ry: 18, kinds: ["beech", "oak", "oak"], n: 1 },
    { u: 147, v: 116, rx: 4.5, ry: 4, kinds: ["beech", "thorn"], n: 1 },                                  // a hanger on the Head's lee
    { u: 233, v: 112, rx: 8, ry: 9, kinds: ["beech", "oak", "larch"], n: 1 },
    { u: 222, v: 160, rx: 22, ry: 8, kinds: ["beech", "oak", "pine"], n: 1 },
    { u: 236, v: 44, rx: 9, ry: 8, kinds: ["larch", "pine", "larch2"], n: 1 },
  ];
  for (const wd of woods) {
    const step = 1.55;
    for (let v = wd.v - wd.ry; v <= wd.v + wd.ry; v += step * 0.8) for (let u = wd.u - wd.rx; u <= wd.u + wd.rx; u += step) {
      const uu = u + (rnd() - 0.5) * step * 0.9, vv = v + (rnd() - 0.5) * step * 0.7;
      const r = Math.hypot((uu - wd.u) / wd.rx, (vv - wd.v) / wd.ry) + (fbm(uu / 6, vv / 6, 2) - 0.5) * 0.7;
      if (r > 1 || (r > 0.8 && rnd() < 0.5)) continue;
      if (uu < -2 || uu > 242 || !landAt(uu, vv) || waterNear(uu, vv, 1.8) || stopClear(uu, vv) || roadNear(uu, vv, 2.4) || fieldAt(uu, vv) || inCity(uu, vv, 1.25) || busy(uu, vv)) continue;
      const kind = wd.kinds[Math.min(wd.kinds.length - 1, (fbm(uu / 5 + 3, vv / 5, 2) * wd.kinds.length * 1.1 + rnd() * 0.9) | 0)];
      place(kind, uu, vv, 0.3 + rnd() * 0.7);
    }
  }
  // lone trees in twos and threes, alders along the water
  for (let k = 0; k < 300; k++) {
    const u = rnd() * 244 - 2, v = rnd() * 175 - 5;
    if (!landAt(u, v) || stopClear(u, v) || roadNear(u, v, 2.4) || fieldAt(u, v) || inCity(u, v, 1.3) || busy(u, v) || inPoly(SALT, u, v)) continue;
    const nearW = waterNear(u, v, 3.5);
    if (!nearW && rnd() < 0.55) continue;
    if (nearW && waterNear(u, v, 1.6)) continue;
    const kind = nearW ? "oak" : ["beech", "larch", "oak", "thorn"][(rnd() * 4) | 0];
    place(kind, u, v);
    if (!nearW && rnd() < 0.6) { const u2 = u + 1.6 + rnd(), v2 = v + (rnd() - 0.5) * 1.6; if (landAt(u2, v2) && !roadNear(u2, v2, 2.4) && !fieldAt(u2, v2) && !stopClear(u2, v2)) place(kind, u2, v2); }
  }
  // bare thorn hedges round every field
  for (const f of FIELDS) for (let e = 0; e < 4; e++) {
    const a = f.p[e], b = f.p[(e + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0; t < L; t += 1.15 + rnd() * 0.5) {
      const u = lerp(a[0], b[0], t / L), v = lerp(a[1], b[1], t / L);
      if (!landAt(u, v) || roadNear(u, v, 1.9) || stopClear(u, v, 6.5) || rnd() < 0.08) continue;
      place(rnd() < 0.06 ? "oak" : "thorn", u, v, rnd() * 0.6);
    }
  }

  // Kestrel Head: the half-ring of wall on the landward side (open to the basin), its north gate and the end towers
  const WN = 56, wallPts = [];
  for (let k = 0; k <= WN; k++) { const a = ((160 + (220 * k) / WN) * Math.PI) / 180; wallPts.push([CITY.u + Math.cos(a) * CITY.rx, CITY.v + Math.sin(a) * CITY.ry, a]); }
  // each end of the arc runs straight down to the water's edge, so the wall closes on the basin and the quay stays open
  for (const end of [0, 1]) { const [eu, ev] = end ? wallPts.at(-1) : wallPts[0], ext = [];
    for (let j = 1; j < 14; j++) { const p = [eu + (end ? -0.12 : 0.12) * j, ev + j * 0.9, end ? 0 : Math.PI]; if (Math.hypot(p[0] - CASTLE.u, (p[1] - CASTLE.v) * 1.15) < CASTLE.r * 0.8) break; ext.push(p); if (!landAt(p[0], p[1] + 0.6)) break; }
    if (end) wallPts.push(...ext); else wallPts.unshift(...ext.reverse()); }
  const onLand = wallPts.map(([u, v]) => landAt(u, v));
  let gateK = 0; for (let k = 0; k < wallPts.length; k++) if (Math.abs(wallPts[k][0] - CITY.u) < Math.abs(wallPts[gateK][0] - CITY.u) && wallPts[k][1] < CITY.v) gateK = k;
  let firstK = onLand.indexOf(true), lastK = onLand.lastIndexOf(true);
  for (let k = firstK; k < lastK; k++) {
    if (!onLand[k] || !onLand[k + 1] || k === gateK || k === gateK - 1) continue;
    const [u0, v0, a0] = wallPts[k], [u1, v1] = wallPts[k + 1];
    const len = Math.max(3, Math.round(Math.hypot(u1 - u0, v1 - v0) * S)), steps = Math.max(1, Math.round(len / 3));
    for (let j = 0; j < steps; j++) { const t = (j + 0.5) / steps; add(wallPiece(3, 8, Math.cos(a0), Math.sin(a0)), lerp(u0, u1, t) - 0.375, lerp(v0, v1, t), { wall: 1, wban: k % 14 === 7 && j === 0 }); }
  }
  for (const k of [firstK, lastK]) add(tower(4, 15, ROOF_SLATE, { win: true, cone: 9 }), wallPts[k][0], wallPts[k][1] + 0.2, { ctower: 1 });
  { const [gu, gv] = wallPts[gateK]; for (const du of [-2.5, 2.5]) add(tower(4, 16, ROOF_SLATE, { win: true, cone: 9 }), gu + du - 0.4, gv + 0.2, du < 0 ? { ctower: 1 } : {}); }
  // the market square: a cross and a well; St Ives' church to its west, the guild hall to its east
  add(miniSprite("cross"), 106.6, 84.6); add(miniSprite("well"), 110, 87.2);
  add(house(28, 9, 11, ROOF_SLATE, WALL_STONE, { rise: 5, door: false }), 91.5, 85, { big: 1 });
  add(tower(4, 24, ROOF_SLATE, { cone: 15, win: true }), 91.2, 86, { spire: 1 });
  { const gh = house(22, 8, 9, ROOF_TILE, WALL_TIMBER, { rise: 4, chimney: true }); gh.smoke = 1; add(gh, 112.5, 84, { big: 1 }); }
  // houses: jittered rows, leaving the high street, the cross street and the square open
  RNG = 777;
  for (let v = 75.5; v < 93; v += 2.2) for (let u = CITY.u - CITY.rx + 1.5; u < CITY.u + CITY.rx - 1; u += 2.35 + rnd() * 0.6) {
    if (!inCity(u + 1.2, v, 0.93) || waterNear(u + 1.2, v + 0.5, 1.6)) continue;
    if (Math.abs(u + 1.2 - CITY.u) < 2.3) continue;
    if (Math.abs(v - 90.5) < 1.4) continue;
    if (Math.hypot(u + 1.2 - 108, v - 85.5) < 4.2) continue;
    if (u > 88 && u < 101.5 && v > 79 && v < 88) continue;
    if (u > 110 && u < 119.5 && v > 79 && v < 87) continue;
    if (Math.hypot(u + 1.2 - CASTLE.u, v - CASTLE.v) < 8.5) continue;
    if (rnd() < 0.03) continue;
    const gable = rnd() < 0.3, w = gable ? 8 + ((rnd() * 2) | 0) : 9 + ((rnd() * 4) | 0), dd = gable ? 6 : 4 + ((rnd() * 2) | 0), wh = 4 + ((rnd() * 2) | 0);
    const roof = rnd() < 0.55 ? ROOF_TILE : ROOF_SLATE;
    add(house(w, dd, wh, roof, rnd() < 0.55 ? WALL_LIME : rnd() < 0.5 ? WALL_TIMBER : WALL_STONE, { chimney: rnd() < 0.3, ol: 0.38, gable }), u + (rnd() - 0.5) * 0.8, v + (rnd() - 0.5) * 0.6, { town: 1 });
  }
  // the warehouses on the quay, gable-on to the water, a gap where the high street comes down
  for (const [u, v, roof, wall] of [[94.6, 96.6, ROOF_SLATE, WALL_STONE], [99.6, 95.6, ROOF_TILE, WALL_TIMBER], [111.2, 94.9, ROOF_SLATE, WALL_STONE], [116.2, 95.4, ROOF_TILE, WALL_LIME]]) add(house(17, 7, 7, roof, wall, { rise: 3, ol: 0.45, door: true }), u, v, { big: 1 });
  add(craneSprite(), 104.4, 96.6);
  { const lt = tower(2, 9, ROOF_SLATE, { flat: true, win: true }); add(lt, 104.2, 117.4, { harbour: 1 }); }      // the beacon light on the west mole's tip
  // the watermill on the beck, its race and weir; the ropewalk; salt pans and net racks on the shore
  { const ml = house(18, 8, 8, ROOF_THATCH, WALL_LIME, { rise: 4, chimney: true }); add(ml, MILL.u - 5.6, MILL.v + 0.4, { big: 1 }); }
  { const rw = house(64, 4, 3, ROOF_TILE, WALL_TIMBER, { rise: 2, ol: 0.45, door: false }); add(rw, 119, 52.8); }
  add(miniSprite("nets"), 86.5, 104.5); add(miniSprite("nets"), 85.5, 107.5);
  add(miniSprite("gibbet"), 199, 91.6);
  { const ss = house(12, 6, 5, ROOF_THATCH, WALL_TIMBER, { ol: 0.45, chimney: true }); ss.smoke = 1; add(ss, 70.5, 113.5, { hamlet: 1 }); }   // the salt boiling house
  // the spring: a rock outcrop with the beck rising at its foot
  // the reef's rocks by the rock rule (note 9): a stacked loaf on each wet ledge, its lit top, south face, dark east shoulder
  REEF.forEach((r, k) => { const w = Math.round(r.r * 2 * S * 0.8), h = Math.max(4, Math.round(w * (0.5 + 0.12 * (k % 2)))); add(rockSprite(w, h, 11 + k * 7), r.u - 0.15 * (k % 2), r.v + r.r * 0.45); });
  add(rockSprite(14, 8, 3), SPRING.u + 1.5, SPRING.v - 0.8); add(rockSprite(9, 6, 9), SPRING.u + 4.5, SPRING.v + 0.6);
  // the suburb up the King's Road and along the Ironford road; fishermen's cottages outside the west wall
  RNG = 4242;
  let CK = 0;
  const hedge = (wpx, hpx) => { const sp = new Sp(wpx + 2, hpx + 2, 1, hpx); for (let x = 0; x < wpx; x++) for (const y of [0, hpx - 1]) if ((x * 7 + y) % 9) sp.set(x + 1, y, grade(RAMP[MAT.GRASS][y ? 0 : 1], 0.4)); for (let y = 0; y < hpx; y++) for (const x of [0, wpx - 1]) sp.set(x + 1, y, grade(RAMP[MAT.GRASS][0], 0.4)); return sp; };
  const cottage = (u, v, roof, wall, ch) => {
    const k = CK++ % 6, gable = k === 1 || k === 4, L = k === 3, w = gable ? 9 : k % 2 ? 14 : 10;
    add(house(w, 7, 5, roof, wall, { chimney: ch, ol: 0.45, gable, lean: !gable && k % 2 === 0 ? 4 : 0 }), u, v, { hamlet: 1 });
    if (L) add(house(7, 7, 5, roof, wall, { ol: 0.45, gable: true, door: false }), u - w / (2 * S) + 0.6, v + 1.6, { hamlet: 1 });
    else if (gable || k % 2) add(hedge(9, 6), u - w / (2 * S) - 1.6, v + 0.4);
  };
  for (const [u, v] of [[98.5, 47.5], [97.4, 41], [95.8, 34], [94.5, 26.5], [110, 49], [108.6, 41.5], [106.5, 34], [104.8, 27], [116.5, 47.5], [83.5, 86.5], [80.5, 91.5], [86.4, 95.6], [126.5, 63.4], [130.6, 66.5]]) {
    if (stopClear(u, v, 6.8)) continue;
    cottage(u, v, rnd() < 0.5 ? ROOF_TILE : ROOF_THATCH, rnd() < 0.5 ? WALL_TIMBER : WALL_LIME, rnd() < 0.5);
  }
  // Ironford: a hamlet at the ford; a farmstead on the Mere; a cot at Gallows Cross
  for (const [u, v] of [[178, 39], [183.5, 41.5], [166, 34.5], [160.5, 50.5]]) cottage(u, v, ROOF_THATCH, rnd() < 0.5 ? WALL_TIMBER : WALL_LIME, true);
  for (const [u, v] of [[190, 66]]) {
    add(house(14, 7, 5, ROOF_THATCH, WALL_LIME, { chimney: true, ol: 0.45 }), u, v, { hamlet: 1 });
    add(house(22, 9, 8, ROOF_TILE, WALL_TIMBER, { ol: 0.45, door: false, rise: 4 }), u + 3.6, v - 3.4, { hamlet: 1 });
    const rick = new Sp(7, 7, 3, 6); blob(rick, 3.5, 3.5, 2.6, 2.4, ROOF_THATCH, { seed: u, rag: 0.2, tex: 0.1 }); rick.outline(0.5); add(rick, u - 2.6, v - 1.5);
  }
  cottage(203.5, 99.5, ROOF_THATCH, WALL_TIMBER, true);
  // the Marshal's sea-keep on its rock over the harbour: a ring wall on the lip, the keep, a round donjon, two turrets
  for (let k = 0; k < 20; k++) {
    const a = (k / 20) * 6.283, u = CASTLE.u + Math.cos(a) * CASTLE.r * 0.74, v = CASTLE.v + Math.sin(a) * CASTLE.r * 0.62;
    add(wallPiece(5, 7, Math.cos(a), Math.sin(a)), u - 0.6, v, { wall: 1 });
  }
  { const kp = keep(28, 14, 26); kp.chim = [kp.top[0] - 5, kp.top[1] + 6]; kp.smoke = 1; add(kp, CASTLE.u - 2.2, CASTLE.v + 2.2, { keep: 1 }); }
  add(tower(4, 40, ROOF_SLATE, { cone: 12, win: true }), CASTLE.u + 3.4, CASTLE.v + 0.4, { spire: 1 });
  for (const [du, dv] of [[-4.6, -2.4], [3.8, 3.4]]) add(tower(3, 22, ROOF_SLATE, { cone: 8, win: true }), CASTLE.u + du, CASTLE.v + dv, { ctower: 1 });
  // the muster camp: the Marshal's tents in rows, a standard, a cook fire
  const tent = (red) => { const sp = new Sp(11, 9, 5, 8); const C = red ? ["#3a1616", "#5e2020", "#8a2c28", "#a84034", "#bc5846"].map(hex) : ["#5a5040", "#807460", "#a49478", "#c2b292", "#d8cca8"].map(hex);
    for (let y = 1; y < 8; y++) { const hw = (y / 7) * 4.5; for (let x = -Math.ceil(hw); x <= Math.ceil(hw); x++) { if (Math.abs(x) > hw + 0.3) continue; const t = x < 0 ? 0.3 + 0.55 * lightOf(-0.7, 0.3, 0.6) : x === 0 ? 0.8 : 0.1 + 0.4 * lightOf(0.7, 0.3, 0.6); sp.set(5 + x, y, grade(C[Math.round(clamp(t * 4, 0, 4))], t)); } }
    for (let y = 5; y < 8; y++) sp.set(5, y, hex("#221a1a")); sp.outline(0.55); return sp; };
  RNG = 515;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const u = CAMP[0] - 5.5 + c * 3.4 + (r & 1) * 1.4, v = CAMP[1] - 3 + r * 2.8; if (Math.hypot(u - CAMP[0], v - CAMP[1]) < 1.8) continue; add(tent(rnd() < 0.45), u, v); }
  { const pole = new Sp(3, 4, 1, 3); for (let y = 0; y < 3; y++) pole.set(1, y, grade(WALL_TIMBER[1], 0.3)); add(pole, CAMP[0], CAMP[1] + 0.2, { campban: 1 });
    const fire = new Sp(5, 3, 2, 2); for (let x = 0; x < 5; x++) fire.set(x, 2, grade(WALL_STONE[1], 0.4)); fire.set(2, 1, hex("#ff9a3a")); fire.set(1, 1, hex("#c85a20")); fire.chim = [2, 1]; fire.smoke = 1; add(fire, CAMP[0] + 2.4, CAMP[1] + 2.2); }
  // Kestrel Head: the gutted sea-fort and the beacon
  add(ruinSprite(), 134, 120, { ruin: 1 });
  { const bea = new Sp(11, 24, 5, 22);
    for (let y = 8; y < 23; y++) for (let x = 1; x < 10; x++) { const nx = (x - 5) / 4.5, t = 0.3 + 0.55 * lightOf(nx, 0.6, 0.2) + (hash(x, y) - 0.5) * 0.15; if (Math.abs(nx) <= 1 - (16 - y) * 0.02) bea.set(x, y, grade(pick(WALL_STONE, t, x, y), t)); }
    for (let x = 1; x < 10; x++) { bea.set(x, 7, grade(hex("#2a2424"), 0.3)); if (x % 2) bea.set(x, 6, grade(hex("#3a3030"), 0.3)); }
    bea.outline(0.6); add(bea, 143.4, 121.4, { beacon: 1 }); }

  // --- shadows (world space): terrain marched toward the sun, then every object's silhouette cast along the fall
  const sh = new Float32Array(W * WR);
  {
    const Lx = SUN.L[0], Ly = SUN.L[1], Lz = SUN.L[2], hl = Math.hypot(Lx, Ly), dx = Lx / hl, dy = Ly / hl, rise = Lz / hl;
    const steps = SUN.len > 1 ? 120 : 40;
    for (let wy = WY0; wy < WY1; wy++) for (let x = 0; x < W; x++) {
      const h0 = Hf[I(x, wy)]; let s = 0;
      for (let k = 1; k <= steps; k++) {
        const t = k * 2, xx = Math.round(x + dx * t), yy = Math.round(wy + dy * t);
        if (xx < 0 || xx >= W || yy < WY0 || yy >= WY1) break;
        if (Hf[I(xx, yy)] > h0 + t * rise + 3) { s = 1; break; }
      }
      sh[I(x, wy)] = s;
    }
    const fx = SUN.fall[0], fy = SUN.fall[1], k = SUN.len;
    for (const o of objs) {
      const sp = o.sp, x0 = o.X - sp.ax;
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
      const shade = sh[i], wk = wat[i];
      for (let sy = Math.max(0, top); sy < Math.min(ybuf, H); sy++) {
        const run = Math.min(ybuf, H) - top, isFace = sy > top && run >= 4;
        let c, t;
        if (wk && !isFace) {
          // shelving water: pale shallows, dark channel; the basin dredged deep, the rills barely wet
          const dd = dep[i], k = wk === 2 ? (along[i] === 9000 ? clamp(dd / 26) : clamp(dd / 6.5)) : wk === 3 ? clamp(dd / 3.2) : wk === 4 ? clamp(dd / 1.2) * 0.45 : clamp(dd / 2.6);
          let idx = 1 + k * 5 + (bay(x, sy) - 0.5) * 0.9 + (fbm(x / 22, wy / 9, 2) - 0.5) * 0.9;
          if (wk === 2 && dd < 0.3) idx = 1.4 + (bay(x, sy) - 0.5) * 0.6;
          if (shade) idx += 0.8;
          c = WATER[clamp(Math.round(idx), 1, 6)]; t = 0.6 - (shade ? 0.3 : 0);
          if (wy > WY0 + 3 && !wat[I(x, wy - 2)] && mat[I(x, wy - 2)] !== MAT.MUD) c = mix(c, WATER[6], 0.35);
          // the open sea: a broken foam line on every shore, mole and reef
          if (wk === 2 && along[i] === 9000 && dd < 0.45 && ((x + (sy >> 1)) % 7) < 5) c = mix(c, [236, 240, 232], 0.75);
          else if (wk === 2 && along[i] === 9000 && dd > 0.45 && dd < 0.9 && ((x + sy * 2) % 11) < 3) c = mix(c, WATER[1], 0.5);
          c = grade(c, t);
          if (shade && SUN.warm) c = mix(c, [24, 34, 60], 0.3);   // a cast shadow on the water is darker, never paler
          if (SUN.warm && !shade) {
            c = mix(c, [236, 150, 96], 0.12 * SUN.warm);
            if (hash(x >> 1, sy) < 0.012 * SUN.warm) c = mix(c, [255, 214, 150], 0.7);
          }
          wpx.push(sy * W + x, wk, dep[i], along[i], wy);
        } else {
          const m = wk ? MAT.EARTH : mat[i];
          let R = RAMP[m] || RAMP[MAT.GRASS];
          const u = x / S, v = wy / S;
          if (isFace) {
            const head = Math.hypot((u - BLUFF.u) / BLUFF.rx, (v - BLUFF.v) / BLUFF.ry) < 1.3;
            const fm = m === MAT.QUAY || m === MAT.PAVE ? MAT.QUAY : head ? MAT.SANDST : (h > 22 || m === MAT.ROCK) ? MAT.ROCK : MAT.EARTH;
            R = RAMP[fm];
            const gl = Math.hypot(gx, gy) || 1, fb = 0.35 + 0.55 * (-gx / gl) * SUN.L[0] / Math.hypot(SUN.L[0], SUN.L[1]) - (SUN.warm ? 0 : 0.05);
            const strata = (fm === MAT.SANDST && ((sy + (x >> 3)) % 4 === 0)) ? -0.12 : 0;
            t = 0.18 + 0.5 * fb + strata + (hash(x, sy) - 0.5) * 0.08 - (shade ? 0.25 : 0) - (sy - top) * 0.004;
            // the keep's rock by the rock rule: a mid south face, a dark east return, nothing else
            if (fm === MAT.ROCK && Math.hypot(u - CASTLE.u, v - CASTLE.v) < CASTLE.r * 1.6) t = (gx / gl < -0.4 ? 0.1 : 0.46) + (hash(x >> 1, sy >> 1) - 0.5) * 0.08 + (((sy + (x >> 2)) % 5 === 0) ? -0.06 : 0) - (shade ? 0.12 : 0);
            if (sy === top + 1 && run >= 6) t += 0.2;
          } else {
            const mm = m;
            t = 0.2 + 0.58 * b;
            if (mm === MAT.GRASS || mm === MAT.MOOR || mm === MAT.BRACK) t += (tone[i] - 0.5) * 0.1 + (fbm(x / 16, wy / 16, 2) - 0.5) * 0.32;
            else if (mm === MAT.ROAD || mm === MAT.LANE) t = tone[i] === -1 ? 0.12 + 0.2 * b : tone[i] === -2 ? 0.78 + 0.25 * b : 0.4 + 0.36 * b + tone[i];
            else if (mm === MAT.TRAMP) t = 0.42 + 0.3 * b + (tone[i] - 0.5) * 0.25;
            else if (mm === MAT.STUB || mm === MAT.PLOU || mm === MAT.GREEN || mm === MAT.PAST) t += (tone[i] - 0.5) * 1.1;
            else if (mm === MAT.PAVE) t += ((x % 6 === 0 || wy % 4 === 0) ? -0.1 : 0) + (hash(x >> 2, wy >> 1) - 0.5) * 0.12;
            else if (mm === MAT.MUD) t = 0.3 + 0.2 * b + (tone[i] === 1 ? 0.2 : (tone[i] - 0.5) * 0.3);
            else if (mm === MAT.ROCK && Math.hypot(u - CASTLE.u, v - CASTLE.v) < CASTLE.r * 1.6) t = 0.8 + (hash(x >> 1, wy >> 1) - 0.5) * 0.1;   // the rock's light warm top shelf
            else if (mm === MAT.BARG) t = tone[i] === 0 ? 0.08 + 0.18 * b : tone[i] === 0.12 ? 0.14 + 0.2 * b : 0.24 + 0.6 * b + (tone[i] - 0.5) * 0.5;
            else if (mm === MAT.SALTP) { if (tone[i] < 0) { R = RAMP[MAT.EARTH]; t = 0.45 + 0.2 * b; } else t = 0.22 + 0.74 * tone[i]; }
            else t += (hash(x, wy) - 0.5) * 0.06;
            if (shade) t -= 0.32 * shade;
          }
          c = grade(pick(R, t, x, sy, 0.22), t);
          if (m === MAT.MUD && tone[i] === 1 && !shade) c = mix(c, [130, 146, 146], 0.2);      // the wet sheen on the mud
          if (shade && SUN.warm) c = mix(c, [40, 30, 78], 0.18 * SUN.cool);
        }
        const o = (sy * W + x) * 4; pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; pix[o + 3] = 255; depth[sy * W + x] = wy;
      }
      ybuf = Math.max(0, top);
      if (ybuf <= 0) break;
    }
  }
  // outline C on the land: where a nearer rise stands in front of farther ground
  for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) {
    const d0 = depth[y * W + x], d1 = depth[(y - 1) * W + x];
    if (d0 - d1 > 24) { const o = ((y - 1) * W + x) * 4; const c = mix([pix[o], pix[o + 1], pix[o + 2]], INK, 0.55); pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; }
  }
  // the water's pale edge line where it meets mud or land (one pixel, broken)
  for (let k = 0; k < wpx.length; k += 5) {
    const idx = wpx[k], x = idx % W, y = (idx / W) | 0; if (wpx[k + 1] === 2 && wpx[k + 2] < 0.3) continue;
    const ab = idx - W; if (y > 0 && depth[ab] !== 1e9 && !wat[I(x, depth[ab])] && hash(x >> 2, y) > 0.2) { const o = idx * 4; const c = mix([pix[o], pix[o + 1], pix[o + 2]], [222, 232, 226], 0.5); pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; }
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
  // check (rule 5): no building's footprint on a road or lane
  DBG.hits = [];
  for (const o of objs) if (o.sp.fp) {
    const [fw, fd] = o.sp.fp, x0 = (o.X - (o.sp.fpc ? fw / 2 : 1)) / S, y1 = o.Y / S + (o.sp.fpc ? fd / (2 * S) : 0), y0 = y1 - fd / S;
    for (let u = x0; u <= x0 + fw / S + 1e-6; u += 0.25) for (let v = y0; v <= y1 + 1e-6; v += 0.25) {
      const r = ROAD.some((P) => nearest(P, u, v)[0] < 1.5), l = LANES.some((P) => nearest(P, u, v)[0] < 0.75);
      if (r || l) { DBG.hits.push([+(o.X / S).toFixed(1), +(o.Y / S).toFixed(1), r ? "road" : "lane", fw, fd]); u = 1e9; break; }
    }
  }
  for (const o of objs) {
    const [x0, y0] = blit(o.sp, o.X, o.sy);
    if (o.keep) BANNERS.push([x0 + o.sp.top[0], y0 + o.sp.top[1], 2]);
    if (o.wban) BANNERS.push([x0 + 2, y0 + 1, 0]);
    if (o.campban) BANNERS.push([x0 + 1, y0, 0]);
    if (o.beacon) LAMPS.push([x0 + 5, y0 + 5]);
    if (o.harbour) LAMPS.push([x0 + o.sp.top[0], y0 + o.sp.top[1] + 1, 1]);
  }
  // ford stones across the river where the road wades it
  for (const F of FORDS) {
    const L = Math.hypot(F.b[0] - F.a[0], F.b[1] - F.a[1]) * S;
    for (let k = 0; k <= L; k += 3) {
      const x = Math.round(lerp(F.a[0], F.b[0], k / L) * S), wy = Math.round(lerp(F.a[1], F.b[1], k / L) * S);
      if (!wat[I(x, wy)]) continue;
      for (const [dx, dy, c] of [[0, 0, WALL_STONE[4]], [1, 0, WALL_STONE[3]], [0, 1, WALL_STONE[2]], [1, 1, WALL_STONE[1]]]) { const o = ((wy + dy) * W + x + dx) * 4, cc = grade(c, dy ? 0.4 : 0.8); pix[o] = cc[0]; pix[o + 1] = cc[1]; pix[o + 2] = cc[2]; }
    }
  }
  // bridges: small stone humpbacks where the road crosses a beck
  for (const br of BRIDGES) {
    const cx = br.u * S, cy = br.v * S, half = br.half * S, deckH = 5;
    for (let x = Math.round(cx - half); x <= cx + half; x++) {
      const t = (x - cx) / half, hump = Math.round((1 - t * t) * 2), base = Math.round(cy - deckH - hump);
      for (let y = -5; y <= 0; y++) {
        const edge = y === -5 || y === 0, c = edge ? grade(pick(WALL_STONE, 0.65, x, y), 0.7) : grade(pick(RAMP[MAT.ROAD], 0.5 + (hash(x >> 1, y) - 0.5) * 0.3, x, y), 0.6);
        const o = ((base + y) * W + x) * 4; pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2];
      }
      const o2 = ((base - 6) * W + x) * 4, cp = grade(WALL_STONE[3], 0.7); pix[o2] = cp[0]; pix[o2 + 1] = cp[1]; pix[o2 + 2] = cp[2];
      const faceB = Math.round(cy + 1);
      for (let y = base + 1; y <= faceB; y++) {
        const archTop = faceB - Math.round(Math.sqrt(Math.max(0, 1 - t * t / 0.36)) * (deckH + 1));
        const inArch = Math.abs(t) < 0.6 && y > archTop + 1;
        let c;
        if (inArch) c = grade(mix(WATER[6], INK, 0.4), 0.2);
        else { const tt = 0.3 + 0.55 * lightOf(0, 1, 0.1) + (((x >> 2) + y) % 3 === 0 ? -0.1 : 0) + (y === base + 1 ? -0.15 : 0); c = grade(pick(WALL_STONE, tt, x, y), tt); }
        const o = (y * W + x) * 4; pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2];
      }
      const ob = ((faceB + 1) * W + x) * 4, ci = mix([pix[ob], pix[ob + 1], pix[ob + 2]], INK, 0.5); pix[ob] = ci[0]; pix[ob + 1] = ci[1]; pix[ob + 2] = ci[2];
    }
    for (const sx of [Math.round(cx - half) - 1, Math.round(cx + half) + 1]) for (let y = Math.round(cy - deckH - 5); y <= cy + 1; y++) { const o = (y * W + sx) * 4, c = mix([pix[o], pix[o + 1], pix[o + 2]], INK, 0.5); pix[o] = c[0]; pix[o + 1] = c[1]; pix[o + 2] = c[2]; }
  }
  // ships: two cogs at the quay, fishing boats in the basin and lying on the mud at low water
  const SHIPS = [[cogTop(30), 96.2, 105.2], [cogTop(32), 102.2, 105.6], [cogTop(30), 115.4, 104.8], [shipSprite(9, false, 6), 92.4, 110.6], [shipSprite(9, false, 6), 84.6, 115.6], [shipSprite(8, false, 0), 82.2, 114.2]];
  for (const [sp, u, v] of SHIPS) blit(sp, u * S, v * S - HAt(u * S, v * S) * KZ);
  // the mill wheel's place and the weir under it (for the loop)
  const millX = Math.round(MILL.u * S), millY = Math.round(MILL.v * S - HAt(MILL.u * S, MILL.v * S) * KZ);
  return { pix, wpx, windows: WINDOWS.slice(), chim: CHIMNEYS.slice(), banners: BANNERS.slice(), lamps: LAMPS.slice(), ship: cogTop(32), mill: [millX, millY], sun: SUN };
}

// ---------------------------------------------------------------- the living loop
const put = (d, x, y, c, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = lerp(d[o], c[0], a); d[o + 1] = lerp(d[o + 1], c[1], a); d[o + 2] = lerp(d[o + 2], c[2], a); };
function animate(d, B, f) {
  SUN = B.sun;
  const ph = f / FRAMES;
  // water: flow dashes slide downstream (one period per loop); the surf laps every shore, the swell rolls in
  const wp = B.wpx;
  for (let k = 0; k < wp.length; k += 5) {
    const idx = wp[k], wk = wp[k + 1], dd = wp[k + 2], s = wp[k + 3], x = idx % W, y = (idx / W) | 0;
    if (wk === 1 || wk === 4) {
      const lane = Math.round(dd * 2.2), per = 12, spd = s >= 3000 ? 1 : 2, pos = ((s * 1.6 - ph * per * spd + lane * 3.7 + hash(lane, 3) * per) % per + per) % per;
      if (pos < (wk === 4 ? 1.6 : 2.2) && hash(lane, (s * 1.6 / per) | 0) > 0.45 && dd > 0.6) put(d, x, y, [190, 222, 218], wk === 4 ? 0.55 : 0.4);
    } else if (wk === 2 && dd > 0.3) {
      if (dd < 1.4) { const wave = (dd * 0.8 + ph * 2) % 1; if (wave < 0.22) put(d, x, y, [226, 236, 232], (1 - dd / 1.4) * 0.55); }
      else if (s === 9000 && dd < 12 && ((dd / 3 + ph * 2) % 1) < 0.07 && hash(x >> 2, y) > 0.35) put(d, x, y, [200, 226, 222], 0.32 * (1 - dd / 12));   // the swell rolls in, sets of crests toward the shore
      else if (((x + y * 3 + f * 2) % 41) === 0 && hash(x >> 3, y >> 2) > 0.6) put(d, x, y, [170, 206, 206], 0.55);
    }
  }
  // the mill wheel turning in its race, the white fall over the weir below it
  { const [mx, my] = B.mill;
    for (let a = 0; a < 6.283; a += 0.25) { put(d, mx + Math.round(Math.cos(a) * 4), my - 4 + Math.round(Math.sin(a) * 4), [58, 40, 30], 1); }
    for (let s = 0; s < 4; s++) { const a = ph * 6.283 / 2 + s * Math.PI / 4; for (let r = -4; r <= 4; r++) put(d, mx + Math.round(Math.cos(a) * r), my - 4 + Math.round(Math.sin(a) * r), [104, 76, 52], 1); }
    put(d, mx, my - 4, [40, 30, 26], 1);
    for (let x = -4; x <= 4; x++) for (let y = 4; y < 7; y++) if (hash(x + f, y) > 0.35) put(d, mx + x, my + y, [236, 242, 240], 0.85); }
  // a cloud shadow drifting east: it thickens in and thins out over the loop, so the loop never jumps
  const cfade = Math.sin(Math.PI * ph) ** 2, ccx = 300 + f * 9, ccy = 300;
  if (cfade > 0.05) for (let y = ccy - 70; y < ccy + 70; y++) for (let x = ccx - 150; x < ccx + 150; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const r = ((x - ccx) / 150) ** 2 + ((y - ccy) / 70) ** 2 + (fbm(x / 30, y / 20, 2) - 0.5) * 0.7;
    if (r < 1 && bay(x, y) < (0.55 * (1 - r) + 0.2) * cfade) { const o = (y * W + x) * 4; d[o] *= 0.84; d[o + 1] *= 0.85; d[o + 2] *= 0.9; }
  }
  // chimney smoke: about one house in six, plus the guild hall, the mill and the salt house; two solid tones, drifting east
  const SM_L = SUN.warm ? [232, 206, 186] : [214, 212, 206], SM_D = SUN.warm ? [176, 150, 146] : [160, 158, 158];
  for (let c = 0; c < B.chim.length; c++) {
    const [cx, cy, force] = B.chim[c];
    if (!force && hash(c, 3) > 0.2) continue;
    for (let k = 0; k < 3; k++) {
      const a = (ph + k / 3 + hash(c, 1) / 3) % 1, pw = a < 0.33 ? 3 : a < 0.66 ? 4 : 5, phh = a < 0.33 ? 3 : 4;
      const x0 = Math.round(cx + a * 10 - pw / 2), y0 = Math.round(cy - 3 - a * 15);
      for (let yy = 0; yy < phh; yy++) for (let xx = 0; xx < pw; xx++) {
        if ((xx === 0 || xx === pw - 1) && (yy === 0 || yy === phh - 1) && pw > 3) continue;
        put(d, x0 + xx, y0 + yy, xx + yy < (pw + phh) / 2 ? SM_L : SM_D, 0.82);
      }
    }
  }
  // the beacon's fire and the harbour light
  for (const [lx, ly, small] of B.lamps) {
    if (small) { const on = SUN.lamps || hash(f, 5) > 0.5; put(d, lx, ly, on ? [255, 222, 120] : [190, 120, 60], 1); put(d, lx - 1, ly, [255, 170, 80], 0.6); put(d, lx + 1, ly, [255, 170, 80], 0.6);
      if (SUN.lamps) for (let yy = -5; yy <= 5; yy++) for (let xx = -7; xx <= 7; xx++) { const rr = (xx / 7) ** 2 + (yy / 5) ** 2; if (rr < 1 && bay(lx + xx, ly + yy) < (1 - rr) * 0.4) put(d, lx + xx, ly + yy, [255, 190, 110], 0.25); } continue; }
    for (let k = 0; k < 9; k++) { const fx = lx - 2 + (k % 5), fy = ly - 1 - ((k * 7 + f) % 4) - (k > 4 ? 1 : 0); put(d, fx, fy, hash(k, f) > 0.5 ? [255, 210, 90] : [240, 110, 40], 0.95); }
    for (let yy = -9; yy <= 9; yy++) for (let xx = -12; xx <= 12; xx++) { const r = (xx / 12) ** 2 + (yy / 9) ** 2; if (r < 1 && bay(lx + xx, ly + yy) < (1 - r) * 0.45) put(d, lx + xx, ly + yy, [255, 170, 80], 0.25); }
    for (let k = 0; k < 3; k++) { const a = (ph + k / 3) % 1; put(d, lx + a * 6, ly - 6 - a * 14, [120, 110, 110], 0.5 * (1 - a)); put(d, lx + a * 6 + 1, ly - 6 - a * 14, [120, 110, 110], 0.4 * (1 - a)); }
  }
  // banners on the gate, the end tower and the church: the crown's blue with gold
  // the Lord Marshal's colours on every tower, along the wall, on the keep and over his camp: oxblood, an iron bar
  for (const [bx, by, big] of B.banners) {
    if (big === 2) {   // the Marshal's great banner on the keep: 6 x 8, hung from a crossbar, its tail stirring
      for (let y = by - 12; y < by; y++) put(d, bx, y, [60, 44, 40], 1);
      for (let x = -3; x <= 4; x++) put(d, bx + x, by - 12, [70, 52, 44], 1);
      for (let y = 0; y < 8; y++) for (let x = -2; x <= 3; x++) { const sw = y > 4 ? Math.round(Math.sin(ph * 6.283 + y * 0.8) * 0.7) : 0; put(d, bx + x + sw, by - 11 + y, (y === 3 || y === 4) && x > -2 && x < 3 ? MARSHAL_DARK : x === 3 ? [110, 30, 30] : MARSHAL_RED, 1); }
      continue;
    }
    const L = 4, ph0 = 6, hh = 3;
    for (let y = by - ph0; y < by; y++) put(d, bx, y, [60, 44, 40], 1);
    for (let x = 1; x <= L; x++) for (let y = 0; y < hh; y++) {
      const wave = Math.round(Math.sin(x * 1.3 - ph * 6.283 * 2 + bx * 0.1) * 0.6);
      put(d, bx + x, by - ph0 + y + wave, (y === hh - 2 && x > 1 && x < L) ? MARSHAL_DARK : MARSHAL_RED, 1);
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
  // a cog rides at anchor in the roads outside the moles: she swings on her cable and lifts on the swell
  {
    const sp = B.ship, sw = Math.sin(ph * 6.283), sx = Math.round(ANCHOR.u * S + sw * 1.5), sy = ANCHOR.v * S + Math.round(Math.sin(ph * 6.283 * 2) * 0.6);
    for (let k = 0; k < 6; k++) { const a = (ph + k / 6) % 1, side = k & 1 ? 1 : -1; put(d, sx + side * (5 + a * 4), sy - 30 + a * 6, [220, 234, 232], 0.6 * (1 - a)); }
    for (let x = -4; x <= 4; x++) put(d, sx + x, sy + 1, [40, 60, 80], 0.35);
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) { const i = y * sp.w + x; if (sp.a[i]) put(d, sx - sp.ax + x, sy - sp.ay + y, [sp.c[i * 3], sp.c[i * 3 + 1], sp.c[i * 3 + 2]], 1); }
  }
  // gulls over the harbour, crows over Gallows Holt and the fort, and a kestrel hanging over the Head
  const flock = (cx, cy, rx, ry, n, col, spd) => {
    for (let k = 0; k < n; k++) {
      const a = ph * 6.283 * spd + k * 0.55, x = cx + Math.cos(a) * rx + hash(k, 1) * 10, y = cy + Math.sin(a) * ry + hash(k, 2) * 8, up = ((f + k) & 2) === 0;
      put(d, x, y, col); put(d, x - 1, y - (up ? 1 : 0), col); put(d, x + 1, y - (up ? 1 : 0), col);
      if (up) { put(d, x - 2, y - 1, col, 0.8); put(d, x + 2, y - 1, col, 0.8); }
    }
  };
  flock(430, 590, 40, 14, 4, [240, 240, 236], -1);
  flock(600, 30, 34, 12, 5, [34, 26, 32], 1);
  { const kx = 556, ky = 400 + Math.round(Math.sin(ph * 6.283) * 1), up = f & 1, KC = [120, 70, 40];
    put(d, kx, ky, KC); put(d, kx, ky + 1, [90, 56, 36]); put(d, kx - 1, ky - up, KC); put(d, kx + 1, ky - up, KC); put(d, kx - 2, ky - up * 2 + 1, KC, 0.9); put(d, kx + 2, ky - up * 2 + 1, KC, 0.9); }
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
  "KESTREL HEAD, the Crownlands' 8th level and MID-CHAPTER BOSS SEAT: the Lord Marshal's sea-keep on its rock over the harbour mouth, his one great oxblood banner on the keep and a few along the wall, a war fleet of castled cogs at the quay (one more at anchor under red sail), his muster camp outside the north gate. Round 2 (the owner asked for a medium-sized town). Map units 540-780 x 900-1060 of layout L. " +
  "The port at the Kestrel Creek's head: a harbour basin with a stone quay, a crane, warehouses, cogs and fishing boats; a half-ring of wall " +
  "on the landward side with its north gate and a tower at each end where it meets the water; the church and the guild hall on the market " +
  "square (a cross, a well); a suburb up the King's Road; a watermill on the Kestrel Beck, which rises at a spring under a rock; a ropewalk, " +
  "salt pans skewed to the shore and net racks. The basin opens to the open sea (brought up the frame: the layout's Kestrel Creek must become a sea inlet here) between two moles, a reef beside the mouth, one more war cog at anchor in the roads; east of it the red sandstone " +
  "bluff of Kestrel Head with its beacon and the gutted sea-fort. The Marchbrook (the Greenwood border) is forded by the Greenwood lane; the " +
  "King's Road comes from Ironmouth by Gallows Cross (a gibbet), bridges Ford Mere's stream, wades the Thorn Water at Ironford, bridges the " +
  "beck and runs north out of the patch toward Greyhelm.";
