// ============ World map rework: THE BARROWFIELDS, the Greenwood's boss seat (high summer), on layout L ============
// Brief: art/briefs/worldmap-look-r2.md, "Level 8 of every chapter is a boss seat". The same hand as
// style-greenwood-fix.js (its helpers are copied here, not imported): a 240 x 160-unit piece of layout-final.js at
// 4 art px a unit (960 x 640), the window x 175..415, y 1030..1190. Stops at L's own places: Wolfrun (215,1050) on
// the Wolfrun, the Barrowfields (290,1115), Bramblewick (378,1172) under Bramble Tarn. The road comes up from
// Bramblewick (south-east), past the seat, and on north-west to Wolfrun's bridge (and on to Thistlecrag).
// THE SEAT: Barrowburgh, the old kings' hill town among their barrows, half ruined and held by the goblin horde:
// a breached curtain with palisade patches, broken and hide-roofed towers, a gatehouse hung with skulls, the
// old keep re-roofed with hides under the horde's great banner, a roofless church, burnt houses beside lived-in
// ones, a well; outside the gate a war camp of hide tents round a trampled muster ground, cook fires, totems,
// skull poles, wolf pens. Around it the barrow field: the great king-barrow with its ditch and kerb at the end of
// a processional avenue of standing stones from the burgh's west postern, long and round barrows, some broken
// open. Water: the Wolfrun across the top (it enters at the patch's edge as a full river), a beck that rises at a
// spring under a rock below the avenue and runs north to the Wolfrun (a seep's rill joins it as a Y), the avenue
// fording it on stepping stones; Bramble Tarn fed from a spring in Brackenholt and draining east; a well in the
// burgh and one on the hamlet green. Fields gone wild by the burgh, still worked round the surviving hamlet.

export const FRAMES = 16;
export const note =
  "The Barrowfields, the Greenwood's boss seat, summer: Barrowburgh, the old kings' walled hill town, " +
  "half ruined and held by the goblin horde (palisades in the breaches, hide roofs on the towers and the " +
  "keep, the horde's banner, burnt houses, a roofless church), a war camp of hide tents, cook fires, totems and " +
  "wolf pens round a trampled muster ground at its gate. West, open rolling meadow with copses and lone oaks. The beck rises at a spring under a rock " +
  "and runs north to the Wolfrun; Bramble Tarn below Brackenholt. Fields gone wild by the burgh, still worked " +
  "round the hamlet that survived. Living: smoke from the camp and the houses, banners, crows, wolves, the " +
  "horde drilling, river flow, cloud shadows. Golden hour: long shadows east off the walls and woods.";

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
const CHAR = R("#1c1714", "#2a221d", "#3a2f27", "#4c3e32");
const TRAMP = R("#5e5034", "#74643f", "#8a784c", "#9e8c5c", "#b0a06e");
const BARG = R("#33502a", "#466a2e", "#5a8234", "#6f973c", "#86aa48", "#9cbb58", "#afc86c");
const DOWNS = R("#62843a", "#74963f", "#88a64a", "#9cb458");
const BONE = hx("#e8e0c8"), BLOOD = hx("#8e2a22"), BLACKC = hx("#2a2228"), GOBG = hx("#5a7a2a");

// ---------- the country, in units (0..240 x 0..160 = L's x 175..415, y 1030..1190) ----------
const STOPS = { wolfrun: [40, 22.5], barrow: [115, 85], bramble: [203, 142] };
const ROAD_W = [[115, 85], [104, 79], [93, 74.5], [82, 71], [71, 68], [60, 64.5], [49, 59], [41, 50.5], [37, 40], [37.5, 30], [39.5, 22.5], [38, 15], [36.5, 8], [35, -6]];
const ROAD_E = [[115, 85], [126, 92], [140, 100], [156, 108], [170, 117], [184, 127], [195, 136], [203, 142], [214, 149], [227, 156], [240, 163], [252, 169]];
const RIVERS = [ // pts, w (units) at the mouth end; hw grows downstream; k 3 = fresh running water
  { id: 0, k: 3, w: 3.1, grow: 0.25, pts: [[104, -6], [96, 0], [87, 5], [76, 8.5], [64, 11], [52, 12.5], [42, 13.3], [30, 14.2], [16, 17], [2, 20], [-8, 22]] },
  { id: 1, k: 3, w: 1.15, src: 0.35, pts: [[82, 63.5], [80.6, 58], [82.2, 53], [80, 48.5], [79.6, 43], [77.6, 38.5], [76.6, 33.5], [73, 29], [71, 24], [67.4, 19.5], [65, 15], [62.6, 11.2]] },
  { id: 2, k: 3, w: 0.55, src: 0.3, pts: [[53.5, 27.5], [57.5, 25.4], [61.5, 26.2], [65.5, 25.6], [68.6, 24.8], [70.8, 24.2]] },
  { id: 3, k: 3, w: 0.75, src: 0.35, pts: [[225, 82], [222.5, 90], [218, 99], [213, 107], [209.5, 113]] },
  { id: 4, k: 3, w: 1.2, src: 0.7, pts: [[218.5, 121.5], [226, 124], [234, 125], [242, 127.5], [252, 131]] },
];
const CONFL = [[1, 0.6, 0.85], [2, 0, 0]]; // beck: past the rill's join (prog 0.78) it is wider by this many px
const TARN = [207, 120, 12, 8];
const SPRINGS = [[82, 64.2, 1.5], [225, 81.4, 1.2]]; // spring pools [x, y, r] (units): each beck's source
const SEEP = [53, 27.5];                               // the rill's head: a wet seep, no pool
const BURGH = { cx: 520, cy: 236, rx: 112, ry: 92 };    // px: the egg's centre and a box round it (the wall line is eggR)
const HILL = [130, 60, 24];                             // units: the low hill under the burgh
const GATE = Math.PI / 2, GATE_HW = 0.135, POSTERN = Math.PI, POSTERN_HW = 0.07;
const BREACH = [ // [angle, half width (rad), "pal" = a goblin palisade fills it | "open" = rubble]
  [0.42, 0.15, "pal"], [2.62, 0.12, "pal"], [-1.22, 0.14, "open"], [-0.25, 0.09, "pal"],
];
const BARROWS = []; // owner, 2026-12-12: "take those out": no barrows; the meadow runs on unbroken (helpers kept, unused)
const longLocal = (bi, x, y) => { // along the ridge (+ toward the head, which faces south), across it
  const b = BARROWS[bi], a = b[6], ca = Math.cos(a), sa = Math.sin(a), dx = x + 0.5 - b[0] * U, dy = y + 0.5 - b[1] * U;
  return [dx * sa + dy * ca, dx * ca - dy * sa];
};
const longHW = (bi, u) => { // half-width: the tail narrow and rounded, the head broad and blunt
  let w = BARROWS[bi][2] * (0.5 + 0.25 * (u + 1));
  if (u < -0.75) w *= Math.sqrt(Math.max(0, 1 - ((u + 0.75) / 0.25) ** 2));
  if (u > 0.9) w *= 0.8 + 0.2 * Math.sqrt(Math.max(0, 1 - ((u - 0.9) / 0.1) ** 2));
  return w;
};
const roundQ = (bi, x, y) => { // a round mound's lumpy unit distance (< 1 inside)
  const [bx, by, brx, bry] = BARROWS[bi], nx = (x + 0.5 - bx * U) / brx, ny = (y + 0.5 - by * U) / bry, a = Math.atan2(ny, nx);
  return Math.hypot(nx, ny) / Math.sqrt(1 + (vn(Math.cos(a) * 2 + bi, Math.sin(a) * 2, 701) - 0.5) * 0.12);
};
const barrowH = (bi, x, y) => { // the mound's height above the meadow, px (0 off it)
  const [bx, by, brx, bry, bk] = BARROWS[bi], m = Math.max(brx, bry) + 3;
  if (Math.abs(x - bx * U) > m || Math.abs(y - by * U) > m) return 0;
  if (bk === "long") {
    const [al, ac] = longLocal(bi, x, y), u = al / bry; if (u <= -1 || u >= 1) return 0;
    const t = Math.abs(ac) / longHW(bi, u); if (t >= 1) return 0;
    return 14 * (0.28 + 0.72 * ((u + 1) / 2) ** 0.9) * (1 - t * t) ** 0.6 * Math.min(1, (1 - u) / 0.07);
  }
  const q = roundQ(bi, x, y); return q < 1 ? bry * 0.5 * (1 - q * q) ** 0.65 : 0;
};
const barrowIn = (bi, x, y) => barrowH(bi, x, y) > 0;
const barrowDoor = (bi) => { // the door's sill, px: the foot of the south flank, or of a long barrow's head
  const [bx, by, , bry, bk, , a] = BARROWS[bi];
  return bk === "long" ? [Math.round(bx * U + Math.sin(a) * bry * 0.96), Math.round(by * U + Math.cos(a) * bry * 0.96)] : [bx * U, Math.round(by * U + bry * 0.95)];
};
const barrowDig = (bi) => { const [bx, by, brx, bry] = BARROWS[bi]; return { cx: bx * U + brx * 0.05, cy: by * U - bry * 0.2, sx: bx * U - brx - 10, sy: by * U + 3 }; };
const KERBS = BARROWS.flatMap(([bx, by, brx, bry, bk], bi) => bk !== "round" ? [] : (bi === 0 ? [0.1, 0.65, 1.12, 2.02, 2.5, 3.05] : [0.3, 1.08, 2.06, 2.84])
  .map((a) => [Math.round(bx * U + Math.cos(a) * (brx + 0.5)), Math.round(by * U + Math.sin(a) * (bry + 0.5))])); // a few big kerb stones at each round mound's foot
const DOORS = BARROWS.map((_, bi) => barrowDoor(bi)), DIGS = BARROWS.map((_, bi) => barrowDig(bi));
const GRB = R("#2c4f24", "#3a6429", "#4a7a30", "#5b8f38", "#6da242", "#84b54f", "#9cc760"); // a mound's grass, flank away to flank toward the sun
const LADDER = [hx("#b07c3e"), hx("#8e602e"), hx("#6e4a26")];
const doorPx = (dx, dy, wide, lx) => { // a stone door seen from the south: two uprights and a lintel round a black opening, a facade's side slabs, a sill
  const ax = Math.abs(dx), lit = (dx < 0) === (lx < 0);
  if (dy < -11 || dy > 2 || ax > (wide ? 10 : 7)) return null;
  if (dy >= 1) return ax <= 3 ? (dy === 1 ? DIRT[1] : DIRT[2]) : ax === 4 && dy === 1 ? ROCK[4] : null;
  if (dy === -11) return ax <= 6 ? INK : null;
  if (dy >= -10 && dy <= -9 && ax <= 6) return ax === 6 ? INK : dy === -10 ? ROCK[5] : ROCK[3];
  if (dy >= -8 && ax <= 3) return dy === -8 ? CHAR[1] : CHAR[0];
  if (dy >= -8 && ax <= 6) return ax === 6 ? INK : ax === 4 ? (lit ? ROCK[3] : ROCK[1]) : lit ? ROCK[5] : ROCK[2];
  if (wide && dy >= -6 && ax >= 7) return ax === 10 || dy === -6 ? INK : lit ? ROCK[4] : ROCK[2];
  return null;
};
// the hamlet is a street village: one lane through it, houses fronting it on both sides, a green with the well, and behind each
// house its croft (garden, orchard, paddock) running back to a hedge; the fields start where the crofts end
const STREET = [[35, 166], [39, 146], [43, 131], [44.5, 125], [45, 119], [50, 107], [57, 94], [64, 81], [70, 70]];
const CROFTS = { w: [23, 28, 33, 38, 43, 48, 53, 58], e: [24, 29, 34, 39, 47, 52, 57], green: [39, 47] }; // slot edges, units along the street from its south end
const CROFT_KIND = (side, k) => [2, 3, 4, 2, 3, 2, 4, 3][(k * 3 + (side ? 1 : 0) * 5) % 8]; // 2 garden, 3 orchard, 4 paddock
const croftLen = (side, k) => (10 + 7 * h2(k, side, 91)) * U; // how far back a croft runs, px: the village's ragged back-line
const streetAt = (sU) => { // a point on the street, units, and its heading
  let r = sU;
  for (let k = 0; k < STREET.length - 1; k++) { const [ax, ay] = STREET[k], [bx, by] = STREET[k + 1], l = Math.hypot(bx - ax, by - ay); if (r <= l || k === STREET.length - 2) { const t = r / l; return [ax + (bx - ax) * t, ay + (by - ay) * t, (bx - ax) / l, (by - ay) / l]; } r -= l; }
};
const AVENUE = [[105, 59], [97, 57], [89, 55.2], [81, 53.6], [73, 52.6], [65, 52], [61.5, 51.6]]; // ends at the king door
const MUSTER = [612, 352, 50, 22];                     // px ellipse
const LANES = [
  [[130, 76], [130.5, 82], [128.5, 88], [124.5, 91.5]], [[130, 76], [130, 66], [130, 62]], [[106, 59], [116, 60], [124, 62]],              // gate lane, up to the keep
  STREET,                                                                                                // the hamlet's street
  [[153, 94], [160, 100], [165, 106]], [[146, 95], [140, 100]],                                         // camp tracks
];
const inStop = (x, y, r = 7) => Object.values(STOPS).some(([sx, sy]) => Math.hypot(x - sx, y - sy) < r);
const inBarrow = (xu, yu, pad = 0) => BARROWS.some(([bx, by, rx, ry]) => Math.hypot((xu - bx) * U / (rx + pad * U), (yu - by) * U / (ry + pad * U)) < 1);
// the curtain's line: an egg on its hill, not an ellipse: wide in the east, pinched in the west, a rounded salient
// thrown out north-east, and the south front a near-straight run (~120 px) with the gate in it
const eggR = (t) => {
  const c = Math.cos(t), s = Math.sin(t), rx = c > 0 ? 108 : 100, ry = (s > 0 ? 84 : 76) * (1 - 0.32 * Math.max(0, -c) ** 2);
  let R = 1 / Math.hypot(c / rx, s / ry);
  const dn = Math.abs(t + 0.78); R += 18 * Math.exp(-((Math.min(dn, TAU - dn) / 0.3) ** 2));
  if (s > 0.05) { const Lf = 64 / s, k = 7; R = -k * Math.log(Math.exp(-R / k) + Math.exp(-Lf / k)); }
  return R;
};
const burghE = (x, y) => { // px: distance to the wall line (negative inside) and the angle
  const dx = x + 0.5 - BURGH.cx, dy = y + 0.5 - BURGH.cy, r = Math.hypot(dx, dy), t = Math.atan2(dy, dx), R = eggR(t);
  return [(r - R) / Math.hypot(1, (eggR(t + 0.01) - eggR(t - 0.01)) / 0.02 / R), t];
};
const eggAt = (t, e = 0) => { const R = eggR(t) + e; return [BURGH.cx + Math.cos(t) * R, BURGH.cy + Math.sin(t) * R]; };
const angD = (a, b) => { let d = Math.abs(a - b) % TAU; return d > Math.PI ? TAU - d : d; };
const wallH = (t) => { // the curtain's height at angle t: 9, stepping down 6 / 3 into each breach
  let h = 9;
  for (const [bt, hw] of BREACH) { const d = angD(t, bt); h = Math.min(h, d < hw ? 0 : d < hw + 0.05 ? 3 : d < hw + 0.1 ? 6 : 9); }
  return h;
};
const breachAt = (t) => BREACH.find(([bt, hw]) => angD(t, bt) < hw);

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

// =============== the geography: built once ===============
let GEO = null;
function buildGeo() {
  const kind = new Uint8Array(N); // 0 land, 3 running water, 4 tarn / spring pool
  const bar = new Uint8Array(N);  // 1 = a gravel bar
  const rD = new Float32Array(N).fill(1e9), rS = new Float32Array(N), rLat = new Float32Array(N), rId = new Uint8Array(N);
  const rLen = RIVERS.map((r) => lineField(r.pts, r.w * U / 2 + 14, rD, rS, rLat, rId, r.id));
  const roadD = new Float32Array(N).fill(1e9);
  lineField(ROAD_W, 16, roadD); lineField(ROAD_E, 16, roadD);
  const laneD = new Float32Array(N).fill(1e9);
  for (const l of LANES) lineField(l, 6, laneD);
  // the hamlet's ground: 1 frontage (trodden), 2 garden, 3 orchard, 4 paddock, 5 a croft's hedge, 6 the green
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
    const lk = Math.hypot((xu - TARN[0]) / TARN[2], (yu - TARN[1]) / TARN[3]) + (fbm(xu * 0.15, yu * 0.15, 13, 2) - 0.5) * 0.3;
    if (lk < 1) k = 4;
    for (const [sx, sy, sr] of SPRINGS) if (Math.hypot(xu - sx, (yu - sy) * 1.3) < sr) k = 4;
    if (!k && rD[i] < 1e8) {
      const r = RIVERS[rId[i]], prog = clamp(rS[i] / rLen[rId[i]]);
      let hw = r.w * U / 2 * (r.src != null ? r.src + (1 - r.src) * Math.sqrt(prog) : 1 + r.grow * prog) + (vn(rS[i] / 14, r.id, 31) - 0.5) * (r.id ? 0.8 : 1.6);
      for (const [id, p0, add] of CONFL) if (id === r.id && add && prog > p0) hw += add * sstep(p0, p0 + 0.05, prog);
      if (rD[i] < hw) k = 3;
    }
    kind[i] = k;
  }
  // a gravel bar on the downstream lip of the beck's mouth, and one inside the Wolfrun's bend (round 3, note 9: shaped by the
  // flow in the river's own frame, rS along it (downstream +), rLat across: a blunt ragged head upstream, a tail tapering
  // downstream, an uneven outline; barE is each bar pixel's depth in from its edge (px), read for the wet edge, the lit and
  // shaded flanks and the top. The water's own pale band against land rings them in shallows.)
  const barE = new Float32Array(N);
  for (const [bx, by, R, Hd, T, seed] of [[59.6, 12.2, 4.4, 5, 11, 47], [84, 6.2, 5.4, 6, 13, 49]]) {
    const ci = Math.round(by * U) * W + Math.round(bx * U), s0 = rS[ci], l0 = rLat[ci], id0 = rId[ci];
    for (let y = Math.floor((by - 6) * U); y < (by + 6) * U; y++) for (let x = Math.floor((bx - 8) * U); x < (bx + 8) * U; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x;
      if (kind[i] !== 3 || rId[i] !== id0) continue;
      const a = rS[i] - s0, c = rLat[i] - l0;
      let hw = a < 0 ? R * Math.sqrt(Math.max(0, 1 - (a / Hd) ** 2)) ** 0.6 : R * Math.max(0, 1 - a / T) ** 1.4;
      hw += (vn(x / 2.5, y / 2.5, seed) - 0.5) * (a < 0 ? 2.2 : 1.2) + (c > 0 ? 0.6 : -0.4) * Math.min(1, Math.max(0, a) / 6); // ragged; the tail leans
      const f = hw - Math.abs(c - Math.max(0, a) * 0.08);
      if (f > 0.7) { bar[i] = seed === 49 ? 2 : 1; kind[i] = 0; barE[i] = f; }
    }
  }
  const water = new Uint8Array(N), land = new Uint8Array(N);
  for (let i = 0; i < N; i++) { water[i] = kind[i] ? 1 : 0; land[i] = kind[i] ? 0 : 1; }
  const dW = dist(land), dL = dist(water);

  // wetness: the spring heads, the seep, the tarn's foot
  const wet = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U, n = (fbm(xu * 0.2, yu * 0.2, 3, 3) - 0.5) * 0.5;
    let w = 0;
    for (const [sx, sy] of SPRINGS) w = Math.max(w, 1 - Math.hypot(xu - sx, (yu - sy) * 1.2) / 5.5 + n);
    w = Math.max(w, 1 - Math.hypot((xu - SEEP[0]) / 5, (yu - SEEP[1]) / 3.5) + n);
    w = Math.max(w, (1 - Math.hypot((xu - 212) / 18, (yu - 123) / 12) + n) * 0.8);
    if (rId[i] === 1 && rD[i] < 9) w = Math.max(w, 0.35 * (1 - rD[i] / 9));
    wet[i] = clamp(w);
  }

  // height (px): a gentle swell, the burgh's low hill, valleys at the water
  const Hh = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i]) continue;
    let h = 8 + 10 * fbm(xu * 0.03, yu * 0.03, 61, 4) + 6 * clamp((xu - 190) / 50) + 5 * clamp((yu - 120) / 40);
    const dh = Math.hypot(xu - HILL[0], (yu - HILL[1]) * 1.15);
    h += 26 * Math.exp(-(dh * dh) / (2 * HILL[2] * HILL[2]));
    h += 4 * fbm(xu * 0.1, yu * 0.1, 62, 3);
    h *= sstep(0, 34, dL[i]) * 0.45 + 0.55;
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

  // what is kept clear of trees and fields: the burgh and its camp, the barrows, the stops, the road
  const busy = (x, y) => {
    const xu = x / U, yu = y / U, [e] = burghE(x, y);
    return e < 26 || Math.hypot((x - 612) / 100, (y - 354) / 52) < 1 || inBarrow(xu, yu, 2.5) || inStop(xu, yu, 9);
  };
  // wood masks: Brackenholt to the east (deep and old toward the edge), a strip north of the Wolfrun, Oakshaw's edge
  const woodK = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 4.2 * U || laneD[i] < 6 || busy(x, y) || dL[i] < 5) continue;
    const n = (fbm(xu * 0.07, yu * 0.07, 9, 3) - 0.5) * 0.45;
    const bh = 1 - Math.hypot((xu - 266) / 64, (yu - 46) / 58) + n;
    const nw = 1 - Math.hypot((xu - 16) / 46, (yu + 8) / 13) + n;
    const sw = 1 - Math.hypot((xu + 6) / 30, (yu - 168) / 22) + n;
    const cop = (1 - Math.hypot((xu - 124) / 12, (yu - 150) / 6.5) + n) * 0.5;
    const cop2 = (1 - Math.hypot((xu - 6) / 7, (yu - 104) / 9) + n) * 0.5;
    const k = Math.max(bh, nw * 0.7, sw * 0.8, cop, cop2);
    if (k > 0.1) woodK[i] = k;
  }

  // fields: worked round the hamlet (1), gone wild by the burgh (2); Voronoi parcels with hedges
  const fieldId = new Int16Array(N).fill(-1), hedge = new Uint8Array(N), fieldKind = new Uint8Array(N);
  const R2 = rng(5), crops = [];
  for (let n = 0; n < 400; n++) { const r = R2(); crops.push({ c: r < 0.26 ? 0 : r < 0.42 ? 1 : r < 0.62 ? 2 : r < 0.9 ? 3 : 4, a: R2() * Math.PI, t: R2() }); }
  const inFields = (xu, yu) => {
    const n = (fbm(xu * 0.06, yu * 0.06, 15, 3) - 0.5) * 0.6;
    if (Math.hypot((xu - 40) / 44, (yu - 132) / 26) + n < 1) return 1;
    if (Math.hypot((xu - 225) / 18, (yu - 152) / 9) + n < 1) return 1;
    if (Math.hypot((xu - 167) / 30, (yu - 128) / 16) + n < 1) return 2;
    if (Math.hypot((xu - 96) / 14, (yu - 128) / 12) + n < 1) return 2;
    return 0;
  };
  // round 3, rule 1: whole plots (14 x 10.5 units = 56 x 42 art px) are the unit. A plot is farmed when its own middle lies in a farm
  // area and enough of it is left once the road, water and wood have cut it, so the farm's outer edge is the plots' hedged edges,
  // never an oval; plots cut by a road, stream or wood are bounded by that; a cut-down remnant (sliver) stays meadow.
  const ca = 0.3, cs = Math.cos(ca), sn = Math.sin(ca), PU = 14, PV = 10.5;
  const cellOf = new Int32Array(N).fill(-1), cellUV = new Float32Array(N * 2), cells = new Map();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, xu = x / U, yu = y / U;
    if (kind[i] || bar[i] || roadD[i] < 6.5 || laneD[i] < 2.5 || woodK[i] || busy(x, y)) continue; // a lane bounds its plots
    if (croft[i]) continue; // the hamlet's frontage, crofts and green
    const wx = xu + (vn(xu * 0.05, yu * 0.05, 16) - 0.5) * 9, wy = yu + (vn(xu * 0.05, yu * 0.05, 17) - 0.5) * 9;
    const u = (wx * cs + wy * sn) / PU, v0 = (-wx * sn + wy * cs) / PV;
    const gu = Math.floor(u), v = v0 + h2(gu, 0, 18) * 0.7, gv = Math.floor(v), key = (gu + 500) * 1000 + gv + 500;
    let c = cells.get(key); if (!c) cells.set(key, c = { n: 0, sx: 0, sy: 0, x0: 1e9, x1: -1, y0: 1e9, y1: -1, gu, gv });
    c.n++; c.sx += xu; c.sy += yu; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
    cellOf[i] = key; cellUV[i * 2] = u; cellUV[i * 2 + 1] = v;
  }
  const full = PU * PV * U * U, ck = (gu, gv) => (gu + 500) * 1000 + gv + 500;
  for (const c of cells.values()) c.fk = c.n > full * 0.15 ? inFields(c.sx / c.n, c.sy / c.n) : 0;
  for (const c of cells.values()) if (!c.fk && c.n > full * 0.3) { // a notch in a farm's edge (a meadow cell with farm on three sides) is farmed too: no staircase
    const ks = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([du, dv]) => cells.get((c.gu + du + 500) * 1000 + c.gv + dv + 500)?.fk || 0).filter(Boolean);
    if (ks.length >= 3) c.fn = ks[0];
  }
  for (const c of cells.values()) { if (c.fn) c.fk = c.fn; c.up = c; c.gn = c.n; c.gx0 = c.x0; c.gx1 = c.x1; c.gy0 = c.y0; c.gy1 = c.y1; }
  // a plot under ~56 x 40 art px (cut down by a road, lane, stream, yard or wood) joins a farmed neighbour with no hedge between,
  // smallest first, until it is big enough; a group still too small stays meadow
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
    const eu = same(su, 0) ? 99 : Math.min(frac(u), 1 - frac(u)) * PU, ev = same(0, sv) ? 99 : Math.min(frac(v), 1 - frac(v)) * PV; // no hedge inside one plot
    const hw = fk === 2 ? 0.75 + (vn(x / 7, y / 7, 19) - 0.5) * 0.6 : 0.42; // wild hedges grow out, and break
    if ((eu < hw || ev < hw) && !(fk === 2 && vn(x / 9, y / 9, 20) > 0.72)) hedge[i] = 1;
  }

  GEO = { croft, stS, stL, barE, laneD, kind, bar, rD, rS, rLat, rId, rLen, roadD, wet, dW, dL, H: Hs, woodK, fieldId, fieldKind, hedge, crops, objs: null };
  GEO.objs = placeObjects(GEO);
  const flow = [], still = [];
  for (let i = 0; i < N; i++) {
    if (kind[i] === 3 && !(Math.abs(i % W - 37.9 * U) < 9 && Math.abs(((i / W) | 0) - 13.4 * U) < 16)) flow.push(i); // none on the bridge deck
    if (kind[i] === 4 && dW[i] >= 3 && h2(i, 0, 91) > 0.992) still.push(i);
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
  const clearOf = (x0, y0, x1, y1) => { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) { const j = at(x, y); if (j >= 0 && (G.roadD[j] < 6 || G.laneD[j] < 1.6)) return false; } return true; };

  // ---- the burgh: the wall (north half early, south half late), towers, the gate, the keep, the church, the houses ----
  const { cx, cy, rx, ry } = BURGH;
  P("wallN", cx, cy, { by: cy - 86 });
  P("wallS", cx, cy, { by: cy + 67 }); // before the south towers and the gate, which stand in front of it
  const ringAt = (t, e = -2) => eggAt(t, e);
  for (const [t, st] of [[-2.05, "hide"], [-1.55, "broken"], [-0.85, "hide"], [0.0, "broken"], [0.95, "whole"], [GATE - 0.2, "gate"], [GATE + 0.2, "gate"], [2.25, "broken"], [3.05, "hide"], [-2.7, "broken"]]) {
    const [x, y] = ringAt(t); P("tower", Math.round(x), Math.round(y) + 2, { st, by: y + 3 + (Math.sin(t) > 0 ? 6 : 0) });
  }
  { const [x, y] = ringAt(GATE); P("gatehouse", Math.round(x), Math.round(y) + 1, { by: y + 8 }); }
  // rubble spilled out of the open breach, and below the palisaded ones
  for (const [bt, , kd] of BREACH) { const [x, y] = ringAt(bt, kd === "open" ? -1 : 4); P("rubble", Math.round(x), Math.round(y) + (Math.sin(bt) > 0 ? 4 : -2), { n: (bt * 100) | 0, by: y + (Math.sin(bt) > 0 ? 10 : 0) }); }
  // inside: the old keep on the crown of the hill (the horde's hall now), the church, houses lived in and burnt, lanes between
  P("keep", cx - 15, cy - 10, { by: cy - 10 }, 22);
  P("church", 446, 266, { by: 266 }, 20);
  P("well", 552, 268, {}, 4); occupied.push([520, 262, 6]);
  P("tent", 548, 236, { w: 12, chief: 1 }, 7);
  for (let gy = cy - 56; gy <= cy + 58; gy += 15) for (let gx = cx - 96; gx <= cx + 96; gx += 17) {
    const row = Math.round((gy - cy) / 15); let x = gx + (row & 1 ? 8 : 0) + Math.round((h2(gx, gy, 41) - 0.5) * 5), y = gy + Math.round((h2(gx, gy, 42) - 0.5) * 4);
    const [e] = burghE(x + 6, y), [e2] = burghE(x, y - 12), [e3] = burghE(x + 13, y - 12);
    if (e > -16 || e2 > -14 || e3 > -14 || Math.abs(x + 6 - cx) < 12 && y > cy + 8 || Math.abs(x + 6 - cx) < 30 && Math.abs(y - cy + 8) < 24 || !free(x + 6, y - 3, 7)) continue;
    if (x < 482 && y > 250) continue;
    const w = 10 + ((h2(x, y, 43) * 5) | 0);
    const dx = [0, -4, 4, -7, 7].find((d) => clearOf(x + d, y - 12, x + d + w - 1, y)); if (dx === undefined) continue; // stepped aside off the lane
    x += dx;
    if (h2(x, y, 44) < 0.4) B("burnt", x, y, { w }); else B("house", x, y, { w, roof: h2(x, y, 45) < 0.5 ? TILE : THATCH, nog: 1, smoke: h2(x, y, 46) < 0.6 });
  }
  P("banner", 534, 270, { c: 0 }); P("banner", 470, 236, { c: 1 }); P("banner", 590, 210, { c: 0 });

  // ---- the gate's approach: skull poles and totems; the camp round the muster ground, fenced with stakes ----
  for (const [x, y, k] of [[509, 312, "skull"], [532, 312, "skull"], [510, 326, "totem"], [531, 326, "skull"], [509, 340, "skull"], [532, 342, "totem"]]) P(k, x, y, {}, 2);
  const [mx, my, mrx, mry] = MUSTER;
  const R4 = rng(77);
  for (const [ring, n0] of [[1.3, 22], [1.75, 26]]) for (let k = 0; k < n0; k++) {
    const a = (k / n0) * TAU + R4() * 0.15 + ring, rr2 = ring + R4() * 0.18;
    const x = Math.round(mx + Math.cos(a) * mrx * rr2), y = Math.round(my + Math.sin(a) * mry * rr2 * 1.1);
    if (x < 548 || G.roadD[at(x, y)] < 14 || G.laneD[at(x, y)] < 4 || !free(x, y, 5.5)) continue;
    const tw = 9 + ((R4() * 5) | 0), paint = R4() < 0.3;
    if (!clearOf(x - (tw >> 1) - 1, y - 8, x + (tw >> 1) + 1, y)) continue;
    P("tent", x, y, { w: tw, paint }, 5.5);
  }
  for (const [x, y] of [[612, 340], [576, 366], [650, 362], [600, 374], [628, 336]]) P("fire", x, y, {}, 3);
  for (const [x, y] of [[612, 318], [660, 340], [566, 340], [646, 384]]) P(R4() < 0.5 ? "totem" : "skull", x, y, {}, 2);
  for (const [x, y, c] of [[612, 314, 0], [568, 322, 1], [664, 356, 0], [588, 390, 1], [628, 392, 0]]) P("banner", x, y, { c }, 2);
  for (const [x, y, prx, pry] of [[712, 330, 17, 9], [722, 360, 14, 8], [700, 388, 12, 7]]) { P("pen", x, y, { rx: prx, ry: pry, by: y - pry }); occupied.push([x, y, prx + 2]); }
  for (let k = 0; k < 22; k++) { const a = -1.75 + k * 0.17, x = Math.round(mx + Math.cos(a) * 118), y = Math.round(my + 4 + Math.sin(a) * 54); if (G.roadD[at(x, y)] < 10 || h2(k, 3, 9) < 0.2) continue; P("stakes", x, y, { n: k }); }

  // ---- the barrow field: big kerb stones round each round mound's foot, the door left clear; the avenue's stepping stones ----
  for (let bi = 0; bi < BARROWS.length; bi++) {
    const [bxu, byu, brx, bry, bk] = BARROWS[bi], bx = bxu * U, by = byu * U;
    occupied.push([bx, by, Math.max(brx, bry) + 4]);
    if (BARROWS[bi][5]) { const d = barrowDig(bi); occupied.push([d.sx, d.sy, 12]); }
  }
  // the springs' rocks (uphill of each pool), the hollow the beck rises in
  const crag = (x, y, s) => { objs.push({ t: "crag", x, y, s, by: y + s * 2 }); occupied.push([x, y, s * 4]); };
  crag(82 * U + 1, 67.6 * U, 0.75); crag(225 * U + 2, 84.6 * U, 0.6); crag(77 * U, 68.5 * U, 0.5);

  // ---- Wolfrun's bridge; the hamlet that survived ----
  P("bridge", 37.9 * U, 13.4 * U, { by: 13.4 * U + 10 });
  { // the street village: houses fronting the street on both sides, the barn, the well on the green, and the crofts' gardens, apples and hay
    const roofs = [THATCH, TILE, THATCH, THATCH, TILE];
    const house = (side, sU, w, barn) => {
      const [xu, yu, tx, ty] = streetAt(sU), px = xu * U, py = yu * U, ex = -ty, ey = tx, sg = side ? 1 : -1;
      for (const off of [5, 7, 9]) {
        const cxp = px + ex * sg * (off + w / 2), cyp = py + ey * sg * (off + w / 2), x = Math.round(cxp - w / 2), y = Math.round(cyp + 6);
        if (clearOf(x, y - 13, x + w, y)) { B(barn ? "barn" : "house", x, y, barn ? { w, roof: THATCH } : { w, roof: roofs[(Math.round(sU) + side) % 5], smoke: 1 }); return; }
      }
    };
    CROFTS.w.slice(0, -1).forEach((e, k) => { if (k !== 2) house(0, e + 2.5, 12 + (k % 3), 0); });
    CROFTS.e.slice(0, -1).forEach((e, k) => { if (e === CROFTS.green[0]) return; if (k === 5) house(1, e + 2.5, 17, 1); else if (k !== 1) house(1, e + 2.5, 12 + (k % 2) * 2, 0); });
    { const [xu, yu, tx, ty] = streetAt(43), x = Math.round(xu * U - ty * 14), y = Math.round(yu * U + tx * 14); P("well", x, y, {}, 4); }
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
  for (const [xu, yu] of [[70, 140]]) { const x = xu * U, y = yu * U; for (let n = 0; n < 3; n++) objs.push({ t: "hay", x: x + n * 7, y: y + (n % 2) * 3, by: y }); }

  // ---- the woods: a dense poisson of crowns, deeper = darker and bigger ----
  const tryTree = (x, y, r, sp, minD) => { if (at(x, y) < 0 || !free(x, y, r * minD)) return false; addTree(x, y, r, sp); return true; };
  for (let n = 0; n < 60000; n++) {
    const x = R3() * W, y = R3() * H - 4, i = at(x, Math.max(0, y)); if (i < 0) continue;
    const k = G.woodK[i]; if (!k) continue;
    if (k < 0.16) { tryTree(x, y, 4.4 + R3() * 2, R3() < 0.5 ? OAK : BEECH, 0.72); continue; }
    const deep = clamp((k - 0.14) / 0.5), r = 4.6 + R3() * 2.2 + deep * 1.6;
    tryTree(x, y, r, deep > 0.35 ? (R3() < 0.12 ? YEW : OLD) : deep > 0.12 ? (R3() < 0.55 ? OLD : OAK) : (R3() < 0.6 ? OAK : BEECH), 0.68);
  }
  const lone = (x, y, r, sp) => { if (at(x, y) < 0 || !free(x, y, r * 0.85)) return false; addTree(x, y, r, sp, { lone: 1 }); return true; };
  const okLand = (j, x, y) => j >= 0 && !G.kind[j] && !G.bar[j] && G.roadD[j] >= 9 && G.laneD[j] >= 4 && !G.croft[j] && !inStop(x / U, y / U, 8) && burghE(x, y)[0] > 12 && !inBarrow(x / U, y / U, 1.5);
  for (let n = 0; n < 4000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (!okLand(i, x, y)) continue;
    if (G.hedge[i] && R3() < (G.fieldKind[i] === 2 ? 0.3 : 0.14)) { // twos and threes along a hedge; scrub thorn on the wild ones
      const wild = G.fieldKind[i] === 2, sp = wild ? (R3() < 0.5 ? ALDER : OAK) : R3() < 0.6 ? OAK : BEECH, m = 2 + (R3() < 0.4 ? 1 : 0);
      for (let q = 0, got = 0; q < 14 && got < m; q++) { const tx = x + (R3() - 0.5) * 26, ty = y + (R3() - 0.5) * 12, j = at(tx, ty); if (j >= 0 && G.hedge[j] && okLand(j, tx, ty) && lone(tx, ty, wild ? 3.6 + R3() * 1.4 : 5.5 + R3() * 1.5, sp)) got++; }
      continue;
    }
    if (G.fieldId[i] >= 0 || G.woodK[i]) continue;
    if (G.wet[i] > 0.4) { if (R3() < 0.06) tryTree(x, y, 3.8 + R3() * 1.6, R3() < 0.5 ? WILLOW : ALDER, 2.2); continue; }
    if (R3() < 0.009) {
      const m = 2 + (R3() < 0.4 ? 1 : 0), sp = R3() < 0.55 ? OAK : BEECH;
      for (let q = 0; q < m; q++) { const a = R3() * TAU, d = q ? 9 + R3() * 4 : 0, tx = x + Math.cos(a) * d, ty = y + Math.sin(a) * d * 0.6, j = at(tx, ty);
        if (!okLand(j, tx, ty) || G.fieldId[j] >= 0) continue; lone(tx, ty, 5.5 + R3() * 1.5, sp); }
    }
  }
  for (let n = 0; n < 9000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (!okLand(i, x, y) || G.fieldId[i] >= 0 || G.woodK[i] || G.wet[i] > 0.4) continue;
    const near = BARROWS.some(([bx, by, brx]) => Math.hypot(x / U - bx, y / U - by) < brx / U + 9);
    if (near && fbm(x * 0.012, y * 0.014, 511, 3) > 0.5 && R3() < 0.05) lone(x, y, 2.6 + R3() * 1.2, R3() < 0.5 ? OLD : ALDER);
  }
  for (const [xu, yu] of [[44, 98], [88, 36], [158, 60], [200, 108], [10, 92], [128, 106]]) lone(xu * U, yu * U, 6.5, OAK);
  // copses where the barrows stood (owner: "take those out"): a knot of crowns in the open meadow, a few strays round it; a beck-side thicket
  for (const [cx, cy, n, kind] of [[54, 42, 15, "oak"], [16, 74, 9, "oak"], [106, 17, 11, "beech"], [182, 22, 8, "oak"], [80, 34, 6, "wet"], [84, 96, 7, "beech"]]) {
    for (let k = 0, got = 0; k < n * 14 && got < n; k++) {
      const a = h2(k, cx, 301) * TAU, d = Math.sqrt(h2(k, cy, 302)) * (got < n - 2 ? 10 + n * 0.9 : 30), x = Math.round(cx * U + Math.cos(a) * d), y = Math.round(cy * U + Math.sin(a) * d * 0.62), j = at(x, y);
      if (!okLand(j, x, y) || G.fieldId[j] >= 0 || G.woodK[j]) continue;
      const v = h2(k, cx + cy, 303), sp = kind === "wet" ? (v < 0.55 ? ALDER : WILLOW) : kind === "beech" ? (v < 0.65 ? BEECH : OAK) : (v < 0.7 ? OAK : v < 0.85 ? BEECH : OLD);
      if (tryTree(x, y, (kind === "wet" ? 4 : 4.8) + h2(k, cx, 304) * 1.8, sp, 0.7)) got++;
    }
  }
  // willows and alders along the Wolfrun, the beck and the tarn
  for (let n = 0; n < 3000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (!okLand(i, x, y)) continue;
    if (G.dL[i] > 5 && G.dL[i] < 11 && R3() < 0.05) lone(x, y, 4.6 + R3() * 1.5, R3() < 0.55 ? WILLOW : ALDER);
  }
  // reeds at the seep, the springs' heads and the tarn's east shore; lilies on the tarn
  for (let n = 0; n < 2400; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0 || G.kind[i] || G.roadD[i] < 8) continue;
    const tarn = G.dL[i] < 5 && Math.hypot(x / U - TARN[0], y / U - TARN[1]) < 16 && x / U > TARN[0] - 2;
    if ((G.wet[i] > 0.55 || tarn) && free(x, y, 1)) objs.push({ t: "reeds", x: x | 0, y: y | 0, by: y, n: (R3() * 1e6) | 0 });
  }
  for (let n = 0; n < 4000; n++) {
    const x = R3() * W, y = R3() * H, i = at(x, y); if (i < 0) continue;
    if (G.kind[i] === 4 && G.dW[i] > 2 && G.dW[i] < 8 && x / U < TARN[0] && y / U > 108 && R3() < 0.25) objs.push({ t: "lily", x: x | 0, y: y | 0, by: y - 1000, n });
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
  const O = new Float32Array(N), OB = new Float32Array(N);
  const disc = (cx, cy, rx, ry, h) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      if (Math.hypot((x - cx) / rx, (y - cy) / ry) < 1) { const i = y * W + x; if (O[i] < h) O[i] = h; }
    }
  };
  const BIN = new Uint8Array(N); // which barrow's mound a pixel is on (+1)
  for (let bi = 0; bi < BARROWS.length; bi++) { // the mounds stand in the occluder map at their own height, so they cast long shadows
    const [bxu, byu, brx, bry] = BARROWS[bi], bx = bxu * U, by = byu * U, m = Math.max(brx, bry) + 3;
    for (let y = Math.max(0, Math.floor(by - m)); y <= Math.min(H - 1, by + m); y++)
      for (let x = Math.max(0, Math.floor(bx - m)); x <= Math.min(W - 1, bx + m); x++) { const h = barrowH(bi, x, y); if (h > 0) { const i = y * W + x; BIN[i] = bi + 1; O[i] = Math.max(O[i], h); OB[i] = Math.max(OB[i], h); } }
    const [dx, dy] = barrowDoor(bi); disc(dx, dy - 1, 7, 1.5, 9);
    if (bi === 0) for (const [kx, ky] of KERBS) disc(kx, ky - 1, 2.5, 1.2, 4);
    if (BARROWS[bi][5]) { const d = barrowDig(bi); disc(d.sx, d.sy, 10, 6, 4); }
  }
  for (let t = -Math.PI; t < Math.PI; t += 0.03) {
    if (angD(t, GATE) < GATE_HW || angD(t, POSTERN) < POSTERN_HW) continue; const h = breachAt(t) ? (breachAt(t)[2] === "pal" ? 7 : 0) : wallH(t); if (!h) continue;
    const [wx, wy] = eggAt(t, -2); disc(wx, wy, 3, 2.5, h);
  }
  for (const o of G.objs) {
    if (o.t === "tree") disc(o.x, o.y + o.r * 0.55, o.r * 0.85, o.r * 0.7, o.r * 1.9 + 2);
    else if (o.t === "house" || o.t === "barn") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, o.t === "barn" ? 9 : 7);
    else if (o.t === "burnt") disc(o.x + o.o.w / 2, o.y - 1, o.o.w / 2 + 1, 2.5, 4);
    else if (o.t === "keep") disc(o.x + 15, o.y - 5, 15, 5, 36);
    else if (o.t === "church") { disc(o.x + 20, o.y - 4, 14, 4, 9); disc(o.x + 5, o.y - 4, 5, 4, 20); }
    else if (o.t === "tower") disc(o.x, o.y - 1, 6, 3, o.o.st === "broken" ? 11 : 18);
    else if (o.t === "gatehouse") disc(o.x, o.y - 2, 13, 3, 16);
    else if (o.t === "tent") disc(o.x, o.y - 2, (o.o.w || 10) / 2, 3, o.o.chief ? 10 : 7);
    else if (o.t === "totem" || o.t === "skull") disc(o.x, o.y, 1, 1, 10);
    else if (o.t === "crag") disc(o.x, o.y - 4 * o.s, 7 * o.s, 4 * o.s, 12 * o.s);
    else if (o.t === "hay") disc(o.x, o.y, 1.6, 1.2, 3);
  }

  // ---- cast shadows: ray toward the sun over height + occluders ----
  const SH = new Uint8Array(N);
  const sx = Lx, sy = Ly, gain = L[2] / lh;
  let top = 0; for (let i = 0; i < N; i++) top = Math.max(top, G.H[i] + O[i]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h0 = G.H[i] + OB[i] + Math.max(0, O[i] - OB[i]) * 0.15, K = Math.min(150, (top - h0) / gain);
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
  { // hard-edged cast shadows, laid away from the sun: every mound 3 px, every standing stone 3 px, the burgh's hill 14 px
    const m = Math.max(Math.abs(Lx), Math.abs(Ly)), ux = Lx / m, uy = Ly / m;
    for (const o of G.objs) if (o.t === "stone") for (let k = 1; k <= 3; k++) for (let w = -1; w <= 1; w++) {
      const qx = Math.round(o.x + w - ux * k), qy = Math.round(o.y - uy * k); if (qx >= 0 && qy >= 0 && qx < W && qy < H && !G.kind[qy * W + qx]) SH[qy * W + qx] = 1;
    }
    for (let y = 110; y < 360; y++) for (let x = 380; x < 690; x++) {
      const i = y * W + x; if (G.kind[i]) continue; const [e] = burghE(x, y); if (e < 10 || e > 40) continue;
      if (burghE(x + Lx * 14, y + Ly * 14)[0] < 9) SH[i] = 1;
    }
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
      const dhl = Math.hypot(xu - HILL[0], (yu - HILL[1]) * 1.15) + (fbm(xu * 0.12, yu * 0.12, 321, 2) - 0.5) * 6;
      const hillT = dhl < 30 ? ((xu - HILL[0]) * Lx + (yu - HILL[1]) * Ly) / Math.max(8, dhl) : 0; // + toward the sun
      const mott = (fbm(x * 0.018, y * 0.018, 71, 3) - 0.5) * 0.5, bv = 0.52 + rel + mott + (dhl < 30 ? (hillT > 0.35 ? 0.14 : hillT < -0.35 ? -0.24 : 0) : 0);
      const [be, bt] = burghE(x, y), mq = Math.hypot((x - MUSTER[0]) / MUSTER[2], (y - MUSTER[1]) / MUSTER[3]) + (fbm(x * 0.05, y * 0.05, 501, 2) - 0.5) * 0.4;
      const camp = Math.min(Math.hypot((x - 612) / 92, (y - 356) / 50), Math.hypot((x - 520) / 20, (y - 318) / 22)) + (fbm(x * 0.04, y * 0.04, 502, 2) - 0.5) * 0.5;
      const w = G.wet[i], wd = G.woodK[i];
      if (G.bar[i]) { // a gravel bar: wet dark rim, flanks lit toward the sun, a few stones; the bigger one a grassy crown
        const e = G.barE[i], gx = G.barE[i + 1] - G.barE[i - 1], gy = G.barE[i + W] - G.barE[i - W], gl = Math.hypot(gx, gy) || 1;
        const lit = -(gx * Lx + gy * Ly) / gl; // outward normal toward the sun: lit
        if (e < 1.7) c = mix(e < 1.2 ? WSAND[1] : WSAND[2], hx("#4f9eac"), lit > 0.3 ? 0.18 : 0.32); // wet edge, darker than the dry top
        else {
          c = pick(WSAND, 0.5 + lit * 0.32 + Math.min(0.12, (e - 1.1) * 0.05) + (h2(x, y, 48) - 0.5) * 0.18, x, y);
          if (G.bar[i] === 2 && e > 3.3 + (vn(x / 2, y / 2, 52) - 0.5) * 1.4) c = pick(LUSH, 0.45 + lit * 0.35, x, y); // a tuft of grass on its crown
          else if (e > 1.6 && h2(x, y, 50) < 0.07) c = WSAND[1]; // a stone, its sunward pixel lit
          else if (e > 1.6 && h2(x - Math.round(Lx * 1.4), y - Math.round(Ly * 1.4), 50) < 0.07) c = WSAND[4];
        }
      }
      else if (be < -3) c = fbm(x * 0.05, y * 0.05, 503, 3) > 0.56 ? pick(MEAD3, 0.3 + rel * 0.6, x, y) : pick(TRAMP, 0.45 + rel * 0.6 + (vn(x / 4, y / 4, 504) - 0.5) * 0.3, x, y);
      else if (mq < 1) c = pick(TRAMP, 0.62 + rel * 0.5 + (mq > 0.85 ? -0.2 : 0) + (vn(x / 3, y / 2, 505) > 0.75 ? -0.18 : 0), x, y);
      else if (camp < 1) c = fbm(x * 0.07, y * 0.07, 506, 2) > 0.55 - (1 - camp) * 0.2 ? pick(TRAMP, 0.35 + rel * 0.5, x, y) : pick(MEAD3, 0.18 + rel * 0.6, x, y);
      else if (wd > 0) c = pick(FLOOR, 0.5, x, y);
      else if (G.croft[i]) { // the hamlet: a trodden frontage along the street, the green, crofts behind hedges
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
        else if (wild) { // gone wild: tussock and seed heads, thistle, a fallen gate's old crop still showing in patches
          const hd2 = h2(x, y, 507);
          c = hd2 > 0.965 ? hx("#c8c08a") : hd2 < 0.006 ? hx("#8a5a86") : pick(WILD, 0.5 + rel * 0.8 + (f.t - 0.5) * 0.35 + (vn(x / 4, y / 3, 508) - 0.5) * 0.45, x, y);
        } else {
          const ramp = [WHEAT, BARLEY, HAY, MEADOW, FALLOW][f.c];
          const st = Math.sin((x * Math.cos(f.a) + y * Math.sin(f.a)) * 1.05) * (f.c === 3 ? 0.03 : 0.11);
          c = pick(ramp, 0.5 + rel * 0.8 + st + (f.t - 0.5) * 0.25 + mott * 0.4 + (f.c === 3 ? 0.12 : 0), x, y);
        }
      } else if (w > 0.45) c = pick(w > 0.7 ? LUSH : WETM, bv + (w > 0.7 ? 0.15 : -0.04) - (vn(x / 5, y / 3, 94) > 0.72 ? 0.2 : 0), x, y);
      else {
        const lush = G.dL[i] < 10 ? 1 : 0;
        c = lush ? pick(LUSH, bv + 0.05, x, y) : pick(MEAD3, 0.44 + (bv - 0.52) * 1.25 + (vn(x / 30, y / 22, 79) - 0.5) * 0.35, x, y);
        if (dhl < 30 && hillT < -0.35 && G.roadD[i] > 6) c = mix(c, INK, 0.12);
      }
      // the burgh's hill: a dark olive scarp under the south and east wall (a lit crest where the wall stands, a stepped foot),
      // a pale lit flank under the north-west, a dry ditch crescent outside the north wall
      if (be >= 0 && be < 24 && !G.bar[i] && G.roadD[i] > 6) {
        const cs = Math.cos(bt), sn = Math.sin(bt), scarp = sn > 0.05 || (cs > 0.3 && sn > -0.8);
        const foot = 8 + (h2(sn > 0.5 ? x >> 3 : y >> 3, 0, 611) > 0.5 ? 2 : 0);
        if (scarp && be < foot) { c = be < 1 ? hx("#c4c27a") : be > foot - 2.5 ? hx("#4e5426") : (vn(x / 3, y / 2, 612) > 0.7 ? hx("#545a2a") : hx("#5c6330")); lk = be < 1 ? 0.9 : 0.25; }
        else if (!scarp && cs < 0.25 && (be < 18 || (be < 21 && (x + y) & 1))) { c = mix(c, hx("#d2d488"), 0.38); lk = 0.85; }
        if (sn < -0.3 && be >= 2 && be < 6 && angD(bt, POSTERN) > 0.12) { c = be < 3 ? hx("#56602e") : hx("#3a4421"); lk = 0.25; }
      }
      if (G.fieldId[i] < 0 && !wd && camp >= 1 && be > 12 && w < 0.45 && BARROWS.some(([bx, by, brx, bry]) => Math.hypot(xu - bx, yu - by) < Math.max(brx, bry) / U + 4) && fbm(x * 0.012, y * 0.014, 511, 3) > 0.47)
        c = pick(DOWNS, 0.4 + rel * 0.9 + (vn(x / 3, y / 2, 512) > 0.7 ? 0.25 : 0), x, y); // rough downland turf among the barrows
      // the barrows: grass hills in the meadow's greens, shaded by their own slope to the sun (lit NW flank, shaded SE flank), the long
      // shadow cast by the ray-march (they stand in the occluder map); a stone door at the south foot says "tomb"
      const nb = BIN[i];
      if (nb) {
        const bi = nb - 1, brx = BARROWS[bi][2], op = BARROWS[bi][5];
        const gx = (barrowH(bi, x + 1, y) - barrowH(bi, x - 1, y)) / 2, gy = (barrowH(bi, x, y + 1) - barrowH(bi, x, y - 1)) / 2;
        const Ln = Math.hypot(L[0], L[1], L[2]), lz = L[2] / Ln;
        const sl = (-gx * L[0] / Ln - gy * L[1] / Ln + lz) / Math.hypot(gx, gy, 1) - lz, bay = ((x & 1) + 2 * (y & 1)) / 4 - 0.375;
        const st = Math.max(-3, Math.min(3, Math.round(sl * 5.5 + bay * 0.7)));
        c = GRB[3 + st]; lk = 0.45 + st * 0.07;
        if ((BIN[i - 1] !== nb || BIN[i + 1] !== nb || BIN[i - W] !== nb || BIN[i + W] !== nb) && st <= 0) c = mix(c, INK, 0.28);
        if (op) { // the goblins' trench, cut from the crown down the north-east flank, its spoil thrown up as a lip
          const d = DIGS[bi], ex = x + 0.5 - d.cx, ey = y + 0.5 - d.cy, ax = ex * 0.8 - ey * 0.6, ac = ex * 0.6 + ey * 0.8, hw = ax > brx * 0.5 ? 2.6 : 3.6;
          if (ax > -7 && ax < brx * 0.72) {
            if (Math.abs(ac) < hw) { const wl = 0.6 * Lx + 0.8 * Ly; c = ac < -hw + 1.6 ? (wl < 0 ? FACE[1] : FACE[3]) : ac > hw - 1.6 ? (wl > 0 ? FACE[1] : FACE[3]) : ax > brx * 0.6 || ax < -5.5 ? CHAR[2] : CHAR[0]; lk = 0.25; }
            else if (Math.abs(ac) < hw + 1.3) { c = DIRT[(x + y) & 1 ? 2 : 1]; lk = 0.4; }
          }
        }
      } else for (let bi = 0; bi < BARROWS.length; bi++) if (BARROWS[bi][5]) { // the spoil heap beside the broken barrow
        const d = DIGS[bi], nx = (x + 0.5 - d.sx) / 10, ny = (y + 0.5 - d.sy) / 6, q = Math.hypot(nx, ny) * (1 + (vn(x / 3, y / 3, 715) - 0.5) * 0.3);
        if (q < 1) { const s = nx * Lx + ny * Ly; c = q < 0.4 && s > -0.15 ? DIRT[3] : s > 0 ? DIRT[4] : DIRT[1]; if (h2(x, y, 716) > 0.9) c = ROCK[3]; if (q > 0.85 && s <= 0) c = mix(c, INK, 0.3); lk = 0.5; }
      }
      for (const [kx, ky] of KERBS) { const ex = x - kx, ey = y - ky; // a kerb stone, 5 x 3: lit top, flank by the sun, dark foot
        if (Math.abs(ex) <= 2 && ey >= -2 && ey <= 0 && !(ey === -2 && Math.abs(ex) === 2)) { c = ey === -2 ? ROCK[5] : ey === 0 ? ROCK[1] : (ex < 0) === (Lx < 0) ? ROCK[4] : ROCK[2]; lk = 0.6; } }
      for (let bi = 0; bi < BARROWS.length; bi++) { // the doors, and the ladder down into the goblins' trench
        const ex = x - DOORS[bi][0], ey = y - DOORS[bi][1];
        if (ex >= -10 && ex <= 10 && ey >= -11 && ey <= 2) { const dc = doorPx(ex, ey, bi === 0 || BARROWS[bi][4] === "long", Lx); if (dc) { c = dc; lk = 0.5; } }
        if (BARROWS[bi][5]) {
          const d = DIGS[bi], lx = x - Math.round(d.cx + 2), ly = y - Math.round(d.cy - 1);
          if (lx >= -1 && lx <= 2 && ly >= -8 && ly <= 1) {
            if (lx === -1 || lx === 2) { c = (lx === -1) === (Lx < 0) ? LADDER[0] : LADDER[2]; lk = 0.6; }
            else if (!(ly & 1) && ly > -8) { c = LADDER[1]; lk = 0.6; }
          }
        }
      }
      // the stops: trampled clearings by the road, never a disc
      for (const [sx, sy] of Object.values(STOPS)) {
        const a = Math.atan2(yu - sy, xu - sx), rr = 5.6 + 1.4 * Math.sin(a * 3 + sx) + 1.1 * vn(Math.cos(a) * 2 + sx, Math.sin(a) * 2, 317);
        const dd = Math.hypot(xu - sx, (yu - sy) * 1.15);
        if (dd < rr && G.kind[i] === 0) c = dd < rr - 1.6 || vn(x / 3, y / 3, 318) > 0.45 ? (vn(x / 6, y / 5, 319) > 0.62 ? MEADOW[3] : hx("#93905a")) : mix(c, hx("#93905a"), 0.5);
      }
      // the road (12 px): dirt, a lit 1-px line on its north-west edge, a shaded one on its south-east
      const rd = G.roadD[i];
      if (rd < 6) {
        const gr = (G.roadD[Math.min(N - 1, i + 1)] - G.roadD[Math.max(0, i - 1)]) + (G.roadD[Math.min(N - 1, i + W)] - G.roadD[Math.max(0, i - W)]);
        c = rd >= 5 ? (gr < -0.25 ? DIRT[5] : gr > 0.25 ? mix(DIRT[0], INK, 0.25) : DIRT[2]) : pick(DIRT, 0.58 + rel * 0.5 + (vn(x / 9, y / 9, 82) > 0.8 ? -0.12 : 0), x, y);
      } else if (G.laneD[i] < 1.6) c = pick(DIRT, 0.62 + rel * 0.5, x, y);
    } else {
      const d = G.dW[i], wob = (vn(x / 16, y / 11, 85) - 0.5) * 7;
      c = k === 3 ? RIV3[band(d, x, y, G.rId[i] ? [1.5, 3.5] : [1.5, 4.5])] : LAKE3[band(d, x, y, [2.5, 9 + wob * 0.5])];
      if (k === 3 && d >= 2 && G.rD[i] < 1e8) {
        const lane = Math.floor((G.rLat[i] + 40) / 3), id = G.rId[i];
        if ((G.rLat[i] + 40) % 3 < 1 && h2(lane, id, 9) > 0.55 && frac(G.rS[i] / 17 + h2(lane, id, 10)) < 0.2) c = RIV3[0];
      }
      if (k === 4 && ((y > 0 && G.kind[i - W] === 0) || (x > 0 && G.kind[i - 1] === 0))) c = hx("#1e3a44");
      lk = 0.55;
      const above = (n) => y - n >= 0 && G.kind[i - n * W] === 0 && !G.bar[i - n * W];
      if (k === 3 && above(1) && G.rId[i] === 0) c = pick(FACE, above(2) ? 0.7 : 0.25, x, y); // the Wolfrun's north bank face
      else if (k === 3 && above(2) && G.rId[i] === 0) c = pick(FACE, 0.15, x, y);
      if (golden && d > 2 && k === 4 && h2(x >> 1, y, 88) > 0.99) c = hx("#f6dc9c");
    }
    F.rgb[i * 3] = c[0]; F.rgb[i * 3 + 1] = c[1]; F.rgb[i * 3 + 2] = c[2]; F.lk[i] = lk; F.sh[i] = k && SH[i] ? 2 : SH[i];
  }

  canopy(F, G, L, SH);

  // ---- what stands, in y order ----
  const side = L[0] < 0 ? 1 : -1, CH = [], WINS = [], FIRES = [], BANNERS = [];
  for (const o of G.objs) {
    const small = o.t === "tent" || o.t === "stone" || o.t === "totem" || o.t === "skull" || o.t === "banner" || o.t === "stakes" || o.t === "well" || o.t === "hay";
    const off = small ? (o.o && o.o.w ? o.o.w / 2 + 3 : 4) : 0; // a small thing's own occluder must not shade it: sample beside it, toward the sun
    const bi = clamp(Math.round(o.by + Ly * off), 0, H - 1) * W + clamp(Math.round((o.x || 0) + Lx * off), 0, W - 1);
    const sh = SH[bi] && o.t !== "bridge" && o.t !== "wallN" && o.t !== "wallS" ? 1 : 0;
    const winsOf = (s, x, y) => { if (golden) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.c[j * s.w + i]; if (c && c[0] === 255 && c[1] === 216) WINS.push([x - s.ox + i, y - s.oy + j]); } };
    if (o.t === "tree") continue;
    else if (o.t === "house" || o.t === "barn") {
      const ho = houseSprite({ ...o.o, t: o.t }, L, golden);
      stamp(F, ho.s, o.x, o.y, sh, side);
      if (ho.chimney && o.o.smoke) CH.push([o.x + ho.chimney[0], o.y + ho.chimney[1] - 1, 0]);
      winsOf(ho.s, o.x, o.y);
    } else if (o.t === "wallN" || o.t === "wallS") drawWall(F, o.t === "wallS", Lx, golden);
    else if (o.t === "burnt") stamp(F, burntSprite(o.o.w, (o.x * 3 + o.y) | 0, L), o.x, o.y, sh, side);
    else if (o.t === "keep") { const s = keepSprite(L, golden); stamp(F, s, o.x, o.y, 0, side); winsOf(s, o.x, o.y); BANNERS.push([o.x + 15, o.y - 50, 2]); CH.push([o.x + 6, o.y - 38, 1]); }
    else if (o.t === "church") stamp(F, churchSprite(L), o.x, o.y, sh, side);
    else if (o.t === "tower") { const s = towerSprite(o.o.st, (o.x + o.y) | 0, L, golden); stamp(F, s, o.x, o.y, 0, side); winsOf(s, o.x, o.y); if (o.o.st === "hide" && h2(o.x, o.y, 3) > 0.4) BANNERS.push([o.x, o.y - 27, (o.x & 1)]); }
    else if (o.t === "gatehouse") { stamp(F, gateSprite(L, golden), o.x, o.y, 0, side); BANNERS.push([o.x, o.y - 30, 0]); }
    else if (o.t === "rubble") stamp(F, rubbleSprite(o.o.n, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "tent") { const s = tentSprite(o.o, L, golden); stamp(F, s, o.x, o.y, sh, side, 0.4); winsOf(s, o.x, o.y); if (o.o.chief) BANNERS.push([o.x, o.y - 18, 1]); }
    else if (o.t === "fire") { stamp(F, fireSprite(), o.x, o.y, 0, side, 0); FIRES.push([o.x, o.y]); CH.push([o.x, o.y - 2, 2]); }
    else if (o.t === "totem") stamp(F, totemSprite((o.x + o.y) | 0, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "skull") stamp(F, skullPoleSprite(L), o.x, o.y, sh, side, 0.5);
    else if (o.t === "banner") { stamp(F, poleSprite(13), o.x, o.y, sh, side, 0.5); BANNERS.push([o.x, o.y - 13, o.o.c]); }
    else if (o.t === "pen") stamp(F, penSprite(o.o.rx, o.o.ry, L), o.x, o.y, 0, side, 0);
    else if (o.t === "stakes") stamp(F, stakesSprite(o.o.n, L), o.x, o.y, sh, side, 0.6);
    else if (o.t === "kerb") stamp(F, kerbSprite(L), o.x, o.y, 0, side, 0);
    else if (o.t === "stone") stamp(F, standingSprite(o.o.h || 6, L), o.x, o.y, sh, side);
    else if (o.t === "step") stamp(F, kerbSprite(L), o.x, o.y, 0, side, 0);
    else if (o.t === "well") stamp(F, wellSprite(L), o.x, o.y, sh, side, 0.7);
    else if (o.t === "crag") stamp(F, loafSprite(o.s, (o.x + o.y) | 0, L), o.x, o.y, sh & 1, side);
    else if (o.t === "bridge") stamp(F, bridgeSprite(L), o.x, o.y, 0, side, 0.6);
    else if (o.t === "hay") stamp(F, haySprite(L), o.x, o.y, sh, side);
    else if (o.t === "lily") { const s = sprite(3, 2, 1, 1); sset(s, 0, 1, LUSH[2]); sset(s, 1, 1, LUSH[3]); sset(s, 1, 0, LUSH[4]); sset(s, 2, 1, LUSH[2]); if (o.n % 7 === 0) sset(s, 1, 0, hx("#f0d8e0")); stamp(F, s, o.x, o.y, 0, side, 0); }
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

// ---- the curtain wall: an extruded ring; the top walk drawn h px up, the face below it (outer on the south, inner on the north) ----
function drawWall(F, south, Lx, golden) {
  const { cx, cy, rx, ry } = BURGH, put = (x, y, c, lk) => { const k = y * W + x; F.rgb[k * 3] = c[0]; F.rgb[k * 3 + 1] = c[1]; F.rgb[k * 3 + 2] = c[2]; F.lk[k] = lk; F.sh[k] = 0; };
  const band = (x, y) => { const [e, t] = burghE(x, y); if (e < -4 || e >= 0 || angD(t, GATE) < GATE_HW || angD(t, POSTERN) < POSTERN_HW) return null; return [e, t]; };
  for (let y = cy - ry - 14; y <= cy + ry + 6; y++) for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    let kmin = -1, B = null;
    for (let k = 0; k <= 10; k++) { const b = band(x, y + k); if (b) { kmin = k; B = b; break; } }
    if (kmin < 0) continue;
    const t = B[1]; if ((Math.sin(t) > 0) !== south) continue;
    const br = breachAt(t), pal = br && br[2] === "pal", h = br ? (pal ? 7 : 0) : wallH(t);
    const TB = band(x, y + h);
    const nx = south ? Math.cos(t) : -Math.cos(t), lit = nx * Lx; // the face's turn toward the sun
    if (TB) { // the top
      const e = TB[0], R0 = eggR(t);
      if (pal) { if (e > -2.6 && e < -0.4) put(x, y, (x & 1) ? TIMBER[3] : TIMBER[2], 0.8); continue; }
      if (!h) { if (h2(x, y, 601) > 0.45) put(x, y, STONE[h2(x, y, 602) > 0.5 ? 4 : 2], 0.6); continue; }
      const merlon = Math.floor((t * R0) / 3) % 2 === 0;
      let c = e > -1.2 ? (h >= 6 ? (merlon ? STONE[5] : STONE[2]) : STONE[4]) : e < -3 ? STONE[3] : STONE[4];
      if (vn(x / 5, y / 4, 603) > 0.74) c = OAK.p[(x + y) & 1 ? 3 : 4]; // grass and ivy on the wall walk
      put(x, y, c, 0.9);
    } else if (kmin <= h) { // the face
      if (pal) { put(x, y, kmin <= 1 ? TIMBER[0] : (x & 1) ? TIMBER[2] : TIMBER[1], 0.5); continue; }
      let v = 0.5 + 0.42 * lit - (kmin <= 1 ? 0.22 : 0) - ((y + (x >> 3)) % 3 === 0 && h2(x >> 2, y, 604) > 0.5 ? 0.12 : 0);
      if (kmin === h - 3 && h2(x >> 1, (t * 9) | 0, 605) > 0.93) v = 0.02; // an arrow slit
      let c = pick(STONE, v, x, y);
      if (vn(x / 4, y / 6, 606) > 0.78 && kmin > 2) c = OAK.p[2 + ((x + y) & 1)]; // ivy down the face
      if (golden && kmin === h - 3 && h2(x >> 1, (t * 9) | 0, 605) > 0.985) c = hx("#ffd870");
      put(x, y, c, clamp(0.35 + lit * 0.5));
    }
  }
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
    const px = (i - s.ox + 0.5) / rx, py = (j - s.oy + 0.5) / ry, q = Math.hypot(px, py);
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
    const p = frac(ph + q / 2), al = Math.sin(Math.PI * p), cx0 = (q ? 700 : 200) + p * 96, cy0 = q ? 480 : 180, shift = p * 96;
    for (let y = cy0 - 80; y < cy0 + 80; y++) for (let x = cx0 - 150; x < cx0 + 150; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const d = Math.hypot((x - cx0) / 150, (y - cy0) / 70) + (fbm((x - shift) * 0.02, y * 0.03, 99 + q, 3) - 0.5) * 0.9 + (1 - al) * 0.6;
      if (d < 0.75 || (d < 0.9 && bay(x, y) < (0.9 - d) / 0.15)) { const j = (y * W + x) * 4; D[j] *= 0.84; D[j + 1] *= 0.86; D[j + 2] *= 0.92; }
    }
  }
  // flow on the Wolfrun and the becks
  const P = 28, GL = hx("#d8f4ec");
  for (const i of G.flow) {
    const id = G.rId[i], s = G.rS[i], lane = Math.floor(G.rLat[i] / 2.5);
    const w = frac(s / P - ph * (id === 0 ? 2 : 1) + h2(lane, id, 3));
    if (w < (id === 0 ? 0.05 : 0.07) && h2(lane, id, 4) > (id === 0 ? 0.5 : 0.4) && G.dW[i] > (id === 0 ? 1.2 : 0.5)) set(i % W, (i / W) | 0, GL, 0.85);
  }
  for (const i of G.still) if (((h2(i, 1, 106) * 16 + f) | 0) % 16 < 3) set(i % W, (i / W) | 0, golden ? hx("#ffe6b0") : hx("#cfeee8"));
  // the spring bubbles in its pool
  for (const [sx, sy] of SPRINGS) { const a = ph * TAU; set(sx * U + Math.cos(a) * 1.5, sy * U + Math.sin(a), GL); set(sx * U - Math.cos(a) * 1.5, sy * U - Math.sin(a), GL, 0.6); }
  // cook fires and the keep's hearth flicker
  const FL = [hx("#ffe08a"), hx("#ffb040"), hx("#e86a20")];
  for (const [x, y] of G.fires) for (let k = 0; k < 3; k++) raw(x - 1 + ((k + f) % 3), y - 1 - (((f >> 1) + k) % 2), FL[(k + f) % 3]);
  // smoke: grey-white from chimneys, heavier and darker from cook fires and the keep
  for (const [cx, cy, kd] of G.chimneys) for (let k = 0; k < 3; k++) {
    const a = frac(ph + k / 3 + (cx % 7) / 7), rise = kd ? 24 : 18, py = cy - 2 - a * rise, px = cx + a * 10 + Math.sin(a * 5 + cx) * 1.2;
    const r = ((kd ? 1.8 : 1.3) + a * (kd ? 3.2 : 2.6)) * (a > 0.6 ? (1 - a) / 0.4 : 1);
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) {
      const d = Math.hypot(xx, yy); if (d >= r) continue;
      const lt = clamp((yy + xx * 0.5) / r + 0.3);
      set(px + xx, py + yy, kd ? mix(hx("#d4cec4"), hx("#7e7872"), lt) : mix(hx("#ece8e0"), hx("#9e9a94"), lt));
    }
  }
  // banners: crude cloth on poles, flapping east; red with a bone mark, black with a red one, the horde's great banner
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
  // wolves pacing their pens
  const WOLF = [hx("#5e5a58"), hx("#8a8682")];
  for (const o of G.objs) if (o.t === "pen") for (let k = 0; k < 3; k++) {
    const a = ph * TAU * (k % 2 ? -1 : 1) + k * 2.1, x = o.x + Math.cos(a) * o.o.rx * 0.55, y = o.y + Math.sin(a) * o.o.ry * 0.5;
    set(x, y, WOLF[0]); set(x + 1, y, WOLF[1]); set(x + (Math.cos(a) > 0 ? 2 : -1), y - 1, WOLF[1]);
  }
  // crows: a wheel over the keep, a pair over the west meadow
  const bird = (x, y, up) => { set(x, y, INK); set(x - 1, y - (up ? 1 : 0), INK); set(x + 1, y - (up ? 1 : 0), INK); set(x - 2, y - (up ? 2 : 0), hx("#3a3238")); set(x + 2, y - (up ? 2 : 0), hx("#3a3238")); };
  for (let k = 0; k < 5; k++) { const a = ph * TAU + k * 1.26; bird(520 + Math.cos(a) * (44 + k * 4), 150 + Math.sin(a) * 20, (f + k) % 4 < 2); }
  for (let k = 0; k < 2; k++) { const a = -ph * TAU + k * 3.1; bird(240 + Math.cos(a) * 30, 140 + Math.sin(a) * 14, (f + k * 2) % 4 < 2); }
  if (golden) for (let k = 0; k < B.wins.length; k++) if (((k * 5 + f) % 16) < 2) { const [x, y] = B.wins[k], j = (y * W + x) * 4; D[j] = 255; D[j + 1] = 240; D[j + 2] = 176; }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  cv.width = W; cv.height = H;
  const B = BAKED[sun] || bake(sun);
  const img = new ImageData(new Uint8ClampedArray(B.img.data), W, H);
  live(img.data, ((frame % FRAMES) + FRAMES) % FRAMES, B);
  cv.getContext("2d").putImageData(img, 0, 0);
}
