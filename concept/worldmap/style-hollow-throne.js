// ============ World map rework, round 4: DUSTHOLD AND THE THRONE OF DUST (a concept patch) ============
// Brief: art/briefs/worldmap-patches-r4.md, piece 3. Base: style-hollow-r2.js (the approved Hollowfen look: palette,
// water bands, causeway, houses, trees, light and suns copied; the geography and the places replaced).
// Window: layout-final.js map units x 930..1170, y 800..960 at 4 art px a unit (960 x 640 art px); art = (u - 930) * 4,
// (v - 800) * 4. The Hollowfen's LAST level: the Wend runs west out of the Drowned Heart (the bottom-right corner) into
// the Weir Pool, over the Dead Weir and on along the fen's edge to the Throne of Dust, where it bends south for the
// delta. Above it, on its rock over the Dust Mere, Dusthold: the dead king's seat, a gutted castle held by the
// necromancers (witch-lit windows, black banners, grave-rows, a blighted grey dust round it). The causeway comes up
// from the Lichgate (south edge), crosses the Wend by the Dead Weir's hamlet, follows the north bank to the Throne of
// Dust and leaves north-west as the King's Road (its first stop on the Crownlands' open country, Wealdstow's abbey at the
// west edge). Stops (layout -> art): Dead Weir (1080,925) -> (566,470) on the north bank by the weir; the Throne of Dust
// (1010,930) -> (300,466) on the bank inside the Wend's bend; the King's Road (945,880) -> (62,320).
//
// How it is made (as the base): every pixel from fields, coloured through short hand-picked ramps; sprites sculpted
// per pixel, lit upper-left, the tinted one-pixel outline; the land bakes ONCE per sun; a frame adds the moving bits.

export const FRAMES = 48;   // the mist and the cloud take the whole 48-frame loop; everything else repeats every BASE frames
const BASE = 12;
export const CHECKS = {};   // filled at bake: CHECKS.onRoad lists sprites lying over the causeway or a lane
export const note =
  "Dusthold and the Throne of Dust, the Hollowfen's last level. The Wend runs west out of the Drowned Heart (bottom " +
  "right) into the Weir Pool, tumbles over the Dead Weir by a small weir hamlet and its gutted mill, and runs on along " +
  "the fen's edge to the Throne of Dust, where it bends south into the delta. Above it, on a rock over the Dust Mere, " +
  "stands Dusthold, the dead king's seat: a gutted castle with a roofless throne hall, a broken keep, a stepped breach " +
  "in its south wall, held by the necromancers (green witch-light in the windows, black banners, grave-rows by the " +
  "east wall), the ground round it blighted to grey dust and dead trees. A spring under its rock feeds the mere, which " +
  "drains through a sluice to the Wend. The causeway comes up from the Lichgate, crosses the Wend by the weir, follows " +
  "the north bank to the Throne of Dust and leaves north-west as the King's Road into the Crownlands' open country, " +
  "Wealdstow's abbey at the west edge. Willow carr along the Heart's shore, a cottage on its holm, a drowned watchtower; " +
  "mist on the low ground, wisps over the pools.";

const W = 960, H = 640;

// ---------- small helpers ----------
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RAMP = (...a) => a.map(hex);
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x, y, s = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296;
};
const vnoise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y, s, oct = 4) => { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { t += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2; } return t / n; };
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; }; };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bay = (x, y) => BAY[((y & 3) << 2) | (x & 3)];
// a continuous tone t on a ramp, dithered only across the fraction
const pick = (ramp, t, x, y) => { t = clamp(t, 0, ramp.length - 1); let i = Math.floor(t); if (t - i > bay(x, y)) i++; return ramp[Math.min(ramp.length - 1, i)]; };
// for the ground: a clustered, organic threshold (speckle in little clumps, never a screen-door grid)
const pickG = (ramp, t, x, y) => { t = clamp(t, 0, ramp.length - 1); let i = Math.floor(t); if (t - i > vnoise(x * 0.32, y * 0.42, 9) * 0.8 + 0.1) i++; return ramp[Math.min(ramp.length - 1, i)]; };
const smooth = (pts, step = 8) => {
  const n = pts.length, out = [], P = (i) => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < step; k++) {
      const t = k / step, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  out.push(pts[n - 1]); return out;
};
const INK = hex("#241a26");

// ---------- palettes (early autumn fen) ----------
const P = {
  fen: RAMP("#273224", "#303d2a", "#3a4830", "#455436", "#52603c", "#606c44", "#70784c"),
  sedge: RAMP("#283024", "#323c2a", "#3e4830", "#4a5436", "#58603e"),
  ochre: RAMP("#383824", "#4c4a2a", "#625a30", "#786c38", "#8c7e42", "#a0904e"),
  rust: RAMP("#3a2418", "#4e2e1c", "#643a22", "#7a4828", "#8e5832", "#a06a3e", "#b07c4a"),
  heather: RAMP("#32282a", "#433436", "#544240", "#64504a"),
  downs: RAMP("#3a4028", "#4a5030", "#5c6036", "#6e7040", "#82804a", "#949054", "#a49e60"),
  reed: RAMP("#2e2a1e", "#433c26", "#58502e", "#6e6436", "#847840", "#9a8c4c", "#ae9e5c"),
  reedG: RAMP("#283222", "#36422a", "#4a5432", "#5e663a", "#727842"),
  mud: RAMP("#2a2420", "#3a3228", "#4a4032", "#5a503e", "#6c624c", "#80765c"),
  peat: RAMP("#1e1814", "#2a2018", "#36291e", "#443426"),
  road: RAMP("#3e3a32", "#545044", "#6a6654", "#807a66", "#958e76", "#a8a088"),
  fenW: RAMP("#0e1816", "#12201c", "#182822", "#1e3029", "#263a31", "#30443a", "#3e5246"),
  chan: RAMP("#14201c", "#1a2a24", "#22342c", "#2a3e34", "#34483c", "#425444", "#56644c"),
  sea: RAMP("#1a2e36", "#203842", "#28444c", "#305056", "#3a5c5e", "#486a66", "#5a7a70", "#6e8a7a"),
  bank: RAMP("#1a1410", "#2a2018", "#3a2c20"),
  stone: RAMP("#3a3836", "#52504a", "#6a675e", "#827e72", "#9a9586", "#b0aa98"),
  bone: RAMP("#36322e", "#4e4a44", "#6a655c", "#888276", "#a49e90", "#beb8a8"),
  willow: RAMP("#1e281a", "#2a3620", "#384628", "#485630", "#5a6838", "#6e7a40", "#868c4a"),
  willowA: RAMP("#2c2c1a", "#3e3c20", "#545028", "#6c6630", "#847a38", "#9a8e44", "#ae9e52"),
  alder: RAMP("#1c2418", "#26301e", "#323e24", "#3e4a2a", "#4c5830", "#5a6636"),
  birch: RAMP("#4a3a1a", "#66501e", "#846a26", "#a08430", "#b89c3c", "#ccb24e"),
  bark: RAMP("#1e1a16", "#2e2820", "#3e362a", "#504634"),
  thatch: RAMP("#3a2c1a", "#52401e", "#6a5426", "#806830", "#96803e", "#aa944c"),
  wall: RAMP("#5a5446", "#726a58", "#8a826c", "#a29a82", "#b8b096"),
  slate: RAMP("#2a2c30", "#383a40", "#46484e", "#56585c"),
};

// ---------- the suns ----------
const norm3 = (v) => { const l = Math.hypot(...v); return v.map((a) => a / l); };
const SUNS = {
  noon: { L: norm3([-0.55, -0.65, 0.6]), fall: [0.55, 0.42], len: 0.42, warm: 0, cast: false, col: [255, 244, 220],
    shade: [0.6, 0.63, 0.72], lamps: 0.35, mist: hex("#c2cac2") },
  golden: { L: norm3([-0.92, -0.26, 0.3]), fall: [0.97, 0.24], len: 1.5, warm: 1, cast: true, col: hex("#ff9a2e"),
    shade: [0.5, 0.46, 0.72], lamps: 1, mist: hex("#e6b68e"), lit: [1.06, 0.93, 0.76], dim: [0.6, 0.54, 0.78], water: [0.9, 0.82, 0.8], rimSide: -1 },
  sunrise: { L: norm3([0.92, -0.26, 0.3]), fall: [-0.97, 0.24], len: 1.5, warm: 1, cast: true, col: hex("#ffa868"),
    shade: [0.52, 0.46, 0.78], lamps: 0.8, mist: hex("#e2b6b4"), lit: [1.05, 0.92, 0.86], dim: [0.6, 0.54, 0.82], water: [0.92, 0.84, 0.86], rimSide: 1 },
};

// ---------- the country (art px) ----------
const STOPS = [[300, 466], [566, 470], [62, 320]];      // the Throne of Dust, the Dead Weir, the King's Road
const STOP_R = 26;
// the causeway: up from the Lichgate (south edge), over the Wend by the weir, along the north bank, out north-west
const ROAD = [[546, 672], [550, 622], [554, 572], [556, 532], [557, 500], [566, 470], [530, 458], [470, 462], [420, 474],
  [370, 474], [330, 468], [300, 466], [262, 446], [210, 412], [150, 372], [100, 340], [62, 320], [30, 330], [-16, 352]];
const HEART = { x: 1082, y: 652, rx: 244, ry: 152 };      // the Drowned Heart (its west end in the bottom-right corner)
const MAZE = { x: 674, y: 574, rx: 54, ry: 26 };           // the Weir Pool, held by the Dead Weir
const DUST = { x: 404, y: 422, rx: 42, ry: 24 };           // the Dust Mere, under Dusthold
const CHANNELS = [                                           // [points, width at head, width at tail, "x" = no fork bar at its head]
  [[[880, 606], [830, 600], [780, 594], [736, 584], [708, 576]], 18, 20, "x"],                        // the Wend out of the Heart into the Weir Pool
  [[[630, 552], [604, 530], [578, 516], [540, 510], [490, 514], [440, 518], [390, 520], [340, 518], [302, 528], [274, 554],
    [254, 594], [240, 640], [232, 690]], 16, 18, "x"],                                                // over the weir and on west, bending south at the Throne
  [[[268, 566], [244, 584], [222, 606], [208, 634], [200, 660]], 5, 2],                            // a thread leaving the bend into the reed (the delta begins)
];
const CAIRN = [[[-40, -40], [-30, -30]], 1, 1];              // (no Cairn Water here)
const COAST = [];
const HAMLET = { x: 552, y: 584 };                           // the weir hamlet, along the causeway south of the bridge
const LAWN = { x: -900, y: -900, rx: 10, ry: 10 };            // (no flat lawn here: the Crownlands' grass is the calm)
const lawnQ = (x, y) => ((x - LAWN.x) / LAWN.rx) ** 2 + ((y - LAWN.y) / LAWN.ry) ** 2 + (vnoise(x * 0.03, y * 0.03, 161) - 0.5) * 0.5;
const MERES = [[770, 392, 30, 12], [700, 248, 24, 10], [180, 556, 26, 11]];   // fen pools (seeps)
// every water has a source and an end: the Heart spills west as the Wend into the Weir Pool, over the weir and on to the
// delta; a spring under Dusthold's rock feeds the Dust Mere, which drains through a sluice under the causeway into the
// Wend (a Y with a bar); a beck comes in at the north edge off the King's Chase and runs down into the Heart.
const BECKS = [                                               // [points from source to mouth, width at source, at mouth]
  [[[474, 376], [458, 386], [442, 396], [430, 404]], 3, 5],                  // the spring under the rock into the Dust Mere
  [[[414, 446], [418, 466], [424, 488], [432, 506]], 5, 7],                  // the Dust Mere's sluice, under the causeway, into the Wend
  [[[806, -14], [796, 40], [818, 92], [842, 128], [832, 186], [858, 236], [886, 270], [876, 336], [896, 392], [922, 438], [912, 496], [918, 548]], 4, 8],   // the beck off the north into the Heart
];
const SPRING = [476, 374], SEEP = [-200, -200];
const FLUSH = [[84, 104, 56], [100, 124, 62]];   // the wet green flush round a spring
const SLUICES = [1];                                          // becks that leave a mere through a timber sluice (a white fall below)
const BRIDGES = [[556, 512, 13], [424, 476, 7]];             // [x, y, half length]: the weir bridge over the Wend, the sluice bridge
const TOWN = { x: -300, y: -300 };
const MARKET = { x: -300, y: -300, rx: 1, ry: 1 };
const HOLMS = [[934, 588, 14, 7]];                            // a lone cottage on its holm in the Heart
const KEEP = { x: 540, y: 262 };                              // Dusthold's great keep (the inner ward's north-east)
const CASTLE = { x: 482, y: 290 };                            // Dusthold: the middle of its two wards
// two tiers stepping up the rock, NOT an oval: the INNER (upper) ward and the OUTER (lower) ward wrapped round its south
const INNER = [[400, 226], [476, 218], [556, 224], [574, 264], [564, 302], [404, 308], [392, 268]];
const OUTER = [[372, 296], [404, 308], [564, 302], [592, 314], [580, 348], [500, 354], [432, 364], [374, 350]];
const WARD = INNER;
const GATE = { x: 470, y: 306 };                              // the inner gate (between two towers) in the inner south wall
const GATE2 = { x: 440, y: 364 };                             // the outer gatehouse, where the processional way leaves
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j];
  if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const polyD = (P, x, y) => { let d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, ay] = P[j], [bx, by] = P[i], dx = bx - ax, dy = by - ay;
  const t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); d = Math.min(d, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return inPoly(P, x, y) ? -d : d; };
const WEIR = { x: 614, y: 538, ux: -0.72, uy: -0.69, hl: 13 };   // the Dead Weir across the Wend's outlet (u = downstream)
const ABBEY = { x: 44, y: 100 };                              // Wealdstow Abbey at the west edge
const LANES = [
  [[438, 372], [426, 380], [404, 386], [372, 392], [342, 406], [320, 428], [306, 452], [302, 460]],     // the old processional way from the gate to the Throne
  [[562, 588], [584, 588], [604, 590], [622, 594]],                                                      // the hamlet's lane to its staithe on the Weir Pool
  [[56, 316], [50, 280], [46, 240], [44, 200], [44, 154], [46, 118], [48, 104]],                                    // the abbey lane off the King's Road
];
const CLEAR = [ [HAMLET.x, HAMLET.y - 10, 50], [ABBEY.x, ABBEY.y - 6, 40], [SPRING[0], SPRING[1], 10], [626, 512, 22], [664, 366, 62],
  ...HOLMS.map(([x, y, rx]) => [x, y, rx + 6]), ...SLUICES.map((k) => { const [a, b] = BECKS[k][0]; return [lerp(a[0], b[0], 0.34), lerp(a[1], b[1], 0.34), 12]; })];
const clearAt = (x, y, r = 0) => polyD(OUTER, x, y) < 14 + r || polyD(INNER, x, y) < 14 + r || CLEAR.some(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) < cr + r);
const inWard = (x, y) => inPoly(INNER, x, y) || inPoly(OUTER, x, y);
// the blight: grey dust round Dusthold, ragged, fading out into the fen
const blightAt = (x, y) => clamp(clamp(1 - Math.hypot((x - CASTLE.x - 20) / 400, (y - CASTLE.y - 10) / 250)) * 1.35 - 0.38 + (fbm(x * 0.016, y * 0.021, 909) - 0.5) * 1.7 + (vnoise(x * 0.07, y * 0.07, 910) - 0.5) * 0.2);   // fingers and patches, never a disc
// the Crownlands' open country west of the border (no reed, no black water)
const crownAt = (x, y) => smoothstep(250, 170, x + (fbm(x * 0.01, y * 0.012, 919) - 0.5) * 90 + (y > 500 ? (y - 500) * 0.6 : 0));

// ---------- field building ----------
function fields() {
  const N = W * H;
  const Hf = new Float32Array(N), kind = new Uint8Array(N), rs = new Float32Array(N).fill(-1);
  const rd = new Float32Array(N).fill(9);  // channel: distance / half-width
  const road = new Uint8Array(N), D = new Float32Array(N), QI = new Float32Array(N), QO = new Float32Array(N);
  const coastY = (x) => { for (let i = 0; i < COAST.length - 1; i++) { const a = COAST[i], b = COAST[i + 1]; if (x >= a[0] && x <= b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return 1e9; };
  // height: the Barrow Downs (bottom right), the hamlet's hump, the Lichgate's knoll, fen hummocks
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    // Dusthold's rock: two plateaus round the two wards, ragged only OUTWARD (never under a wall), held back by the spring
    const pi = polyD(INNER, x, y), po = Math.min(polyD(OUTER, x, y), pi), keepS = clamp(Math.hypot(x - SPRING[0], y - SPRING[1]) / 40);
    const qI = pi - (fbm(x * 0.05, y * 0.05, 3) - 0.2) * 7 * keepS, qO = po - ((fbm(x * 0.03, y * 0.04, 4) - 0.2) * 15 + (vnoise(x * 0.12, y * 0.12, 5) - 0.5) * 2) * keepS;
    QI[i] = qI; QO[i] = qO; D[i] = clamp(0.2 - qO * 0.004);
    let downs = 6 * smoothstep(4, 2, qO) + 6 * smoothstep(5, 3, qI) + smoothstep(30, 4, qO) * 1.5;   // steep tiers: lower 6, upper 12 over the fen
    const hum = 4 * clamp(1 - Math.hypot((x - HAMLET.x) / 66, (y - HAMLET.y) / 44)) ** 1.5;
    const knoll = 5 * clamp(1 - Math.hypot((x - ABBEY.x) / 90, (y - ABBEY.y) / 60)) ** 1.5 + crownAt(x, y) * 2.5;
    let h = 1 + downs + hum + knoll + (fbm(x * 0.05, y * 0.05, 7, 3) - 0.5) * 2.2;
    Hf[i] = h;
    // the sea (drowned coast)
    const cy = coastY(x) + (fbm(x * 0.04, y * 0.02, 11) - 0.5) * 26 + (vnoise(x * 0.2, y * 0.2, 12) - 0.5) * 4;
    if (y > cy) kind[i] = 3;
    // still waters
    const isle = false;
    if (isle) kind[i] = 0, Hf[i] = 3;
    const e = (o, s, a) => ((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2 < 1 + (fbm(x * 0.02, y * 0.02, s) - 0.5) * a;
    const eq = (o, s, a, f) => ((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2 < 1 + (fbm(x * f, y * f, s) - 0.5) * a + (vnoise(x * 0.16, y * 0.16, s + 5) - 0.5) * 0.18;
    // the meres' shores are drawn by the ground, not a compass: a lobe and a bay each, the Dust Mere's long arm reaching west
    const arm = Math.hypot((x - 356) / 30, (y - 428) / 12) < 1 + (vnoise(x * 0.1, y * 0.1, 27) - 0.5) * 0.5;
    if (e(HEART, 21, 0.5) || eq(MAZE, 22, 1.0, 0.05) || eq(DUST, 23, 1.2, 0.06) || arm) kind[i] = 1;
    // the true fen's black water: lagoons in a maze of peat banks, more of it toward the Heart and the east
    const g = clamp((x - 300) / 600) * 0.6 + clamp((y - 200) / 400) * 0.4 * clamp((x - 400) / 400);
    const fw = fbm(x * 0.016, y * 0.024, 24, 4) + (vnoise(x * 0.12, y * 0.12, 25) - 0.5) * 0.06;
    if (x > 300 && crownAt(x, y) < 0.05 && D[i] < 0.15 && !inWard(x, y) && !(y > 400 + (x - 700) * 0.4 && x > 540) && !(y > 440 && x < 560) && fw > 0.71 - g * 0.12 && h < 6 && lawnQ(x, y) > 1.3 && Math.hypot(x - HAMLET.x, y - HAMLET.y) > 70 && !clearAt(x, y, 12) && !STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 14)) kind[i] = 1;
  }
  // pools: the real fen pool west of the Reedmaze, then scattered black pools, thicker toward true fen
  const pools = [...MERES];
  for (const [px, py, rx, ry] of pools) {
    for (let y = Math.max(0, py - ry - 4 | 0); y < Math.min(H, py + ry + 4); y++) for (let x = Math.max(0, px - rx - 4 | 0); x < Math.min(W, px + rx + 4); x++) {
      const q = ((x - px) / rx) ** 2 + ((y - py) / ry) ** 2;
      if (q < 1 + (vnoise(x * 0.15, y * 0.15, 31) - 0.5) * 0.7) { const i = y * W + x; if (kind[i] === 0) kind[i] = 1; }
    }
  }
  { const seen = new Uint8Array(N), stack = [];
    for (let s0 = 0; s0 < N; s0++) { if (kind[s0] !== 1 || seen[s0]) continue;
      const comp = []; stack.push(s0); seen[s0] = 1;
      while (stack.length) { const j = stack.pop(); comp.push(j); const x = j % W;
        for (const k of [j - 1, j + 1, j - W, j + W]) { if (k < 0 || k >= N || seen[k] || kind[k] !== 1) continue; if ((k === j - 1 && x === 0) || (k === j + 1 && x === W - 1)) continue; seen[k] = 1; stack.push(k); } }
      if (comp.length < 700) for (const j of comp) kind[j] = 0; } }
  // channels: the Wend's branches and the Cairn Water
  const lay = ([pts, w0, w1], tag) => {
    const sp0 = smooth(pts, 10), sp = sp0.map((p, i) => { const a = sp0[Math.max(0, i - 1)], b = sp0[Math.min(sp0.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m = (fbm(i * 0.1, tag * 3.1, 44, 3) - 0.5) * (tag === 20 ? 30 : 9) * Math.min(1, i / 12, (sp0.length - 1 - i) / 12); return [p[0] - (b[1] - a[1]) / l * m, p[1] + (b[0] - a[0]) / l * m]; });
    const L = [0];
    for (let i = 1; i < sp.length; i++) L.push(L[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
    const tot = L[L.length - 1];
    for (let i = 0; i < sp.length - 1; i++) {
      const a = sp[i], b = sp[i + 1], wmax = Math.max(w0, w1) / 2 + 3;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - wmax)), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + wmax));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - wmax)), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + wmax));
      const ddx = b[0] - a[0], ddy = b[1] - a[1], ll = ddx * ddx + ddy * ddy || 1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - a[0]) * ddx + (y - a[1]) * ddy) / ll), d = Math.hypot(x - a[0] - t * ddx, y - a[1] - t * ddy);
        const sp_ = L[i] + t * (L[i + 1] - L[i]);
        const w = lerp(w0, w1, sp_ / tot) * (0.85 + 0.3 * vnoise(sp_ * 0.05, tag, 41)) / 2;
        const q = (d + (vnoise(x * 0.3, y * 0.3, 43) - 0.5) * 1.2) / w;
        const j = y * W + x;
        if (q < 1 && q < rd[j]) { rd[j] = q; rs[j] = sp_; if (kind[j] !== 3 && kind[j] !== 1) kind[j] = 2; else if (kind[j] === 1) rs[j] = -1; }
      }
    }
  };
  CHANNELS.forEach((c, k) => lay(c, k)); lay(CAIRN, 20);
  BECKS.forEach((b, k) => lay(b, 30 + k));
  // bars: a small lens of gravel in the crotch of every fork and where a beck comes in (a Y with a bar, never a T)
  const bar = new Uint8Array(N);
  const nrm = (a, b) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
  CHECKS.bars = [];
  // round 3 (owner: "the little triangles and circles in the rivers need some polish"): a bar is shaped by the flow, a
  // blunt ragged head upstream and a tail tapering downstream (ax, ay points downstream), its outline broken by noise;
  // bar 1 = gravel, 2 = a sedge tuft on the crown of the bigger ones. The water bands ring it with pale shallows.
  const barAt = (cx, cy, ax, ay, rx, ry) => { CHECKS.bars.push([Math.round(cx), Math.round(cy), ax, ay, rx, ry]);
    const head = rx * 0.7, tail = rx * 2.8, wd = ry * 1.6, sd = (cx * 7 + cy * 13) | 0, R = Math.ceil(tail + 2);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const u = (x + 0.5 - cx) * ax + (y + 0.5 - cy) * ay, v = -(x + 0.5 - cx) * ay + (y + 0.5 - cy) * ax;
      const t = (u + head) / (head + tail); if (t < 0 || t > 1) continue;
      const hw = wd * (t < 0.28 ? Math.pow(t / 0.28, 0.45) : Math.pow((1 - t) / 0.72, 0.9)) * (0.82 + 0.4 * vnoise(x * 0.45, y * 0.45, 180 + sd % 7)) + (v > 0 ? 0.3 : -0.1);
      if (Math.abs(v) >= hw) continue;
      const j = y * W + x; if (kind[j] !== 2) continue; kind[j] = 0;
      bar[j] = rx > 4.2 && t > 0.14 && t < 0.5 && Math.abs(v) < hw - 1.2 && hash(x, y, 181) > 0.25 ? 2 : 1; } };
  const dirAt = (P0, skip) => { let best = 1e9, dir = [0, 1], w = 8; for (const c of CHANNELS) { if (c === skip) continue; const p = c[0];
    for (let i = 0; i < p.length - 1; i++) { const d = Math.hypot(p[i][0] - P0[0], p[i][1] - P0[1]); if (d < best) { best = d; dir = nrm(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); w = lerp(c[1], c[2], i / (p.length - 1)); } } } return [dir, w]; };
  for (const c of CHANNELS.slice(1)) { if (c[3]) continue; const p = c[0], [dp, wp] = dirAt(p[0], c), dc = nrm(p[1][0] - p[0][0], p[1][1] - p[0][1]), b = nrm(dp[0] + dc[0], dp[1] + dc[1]);
    const o = Math.min(wp, c[1]) / 2; barAt(p[0][0] + b[0] * o, p[0][1] + b[1] * o, b[0], b[1], 5.5, 2); }   // the island's gravel head, joined to the land point, blunt upstream
  for (const [p, own] of [...[1].map((k) => [BECKS[k][0], null]), ...CHANNELS.filter((c) => c[3] === "in").map((c) => [c[0], c])]) { const n = p.length, Q = p[n - 1], [dp] = dirAt(Q, own), di = nrm(Q[0] - p[n - 2][0], Q[1] - p[n - 2][1]), b = nrm(dp[0] + di[0], dp[1] + di[1]);
    barAt(Q[0] + b[0] * 5, Q[1] + b[1] * 5, b[0], b[1], 4, 1.6); }
  // under each sluice a small plunge pool
  for (const k of SLUICES) { const [a, b] = BECKS[k][0], px = lerp(a[0], b[0], 0.55), py = lerp(a[1], b[1], 0.55);
    for (let y = py - 4 | 0; y <= py + 4; y++) for (let x = px - 5 | 0; x <= px + 5; x++) if (((x - px) / 4.5) ** 2 + ((y - py) / 3.2) ** 2 < 1) kind[y * W + x] = 1; }
  // the holms: little raised islands in the meres, each with a cottage
  for (const [hx, hy, rx, ry] of HOLMS) for (let y = hy - ry - 2; y <= hy + ry + 2; y++) for (let x = hx - rx - 2; x <= hx + rx + 2; x++) {
    if (((x - hx) / rx) ** 2 + ((y - hy) / ry) ** 2 < 1 + (vnoise(x * 0.3, y * 0.3, 47) - 0.5) * 0.5) { const j = y * W + x; kind[j] = 0; Hf[j] += 2.5; } }
  // the seep and the spring each rise in a small dark pool
  for (const [px, py, rx, ry] of [[SEEP[0], SEEP[1] - 1, 4.5, 3], [SPRING[0] - 3, SPRING[1] - 1, 3.5, 2.5]])
    for (let y = py - ry - 1 | 0; y <= py + ry + 1; y++) for (let x = px - rx - 1 | 0; x <= px + rx + 1; x++) if (((x - px) / rx) ** 2 + ((y - py) / ry) ** 2 < 1) kind[y * W + x] = 1;
  // the hamlet's lane: a raised earth track along the lawn's north rim to the causeway
  const lane = new Uint8Array(N);
  for (const LANE of LANES) { const lp = smooth(LANE, 8); for (let i = 0; i < lp.length - 1; i++) { const a = lp[i], b = lp[i + 1], ddx = b[0] - a[0], ddy = b[1] - a[1], ll = ddx * ddx + ddy * ddy || 1;
    for (let y = Math.floor(Math.min(a[1], b[1]) - 3); y <= Math.max(a[1], b[1]) + 3; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - 3); x <= Math.max(a[0], b[0]) + 3; x++) {
      const t = clamp(((x - a[0]) * ddx + (y - a[1]) * ddy) / ll), d = Math.hypot(x - a[0] - t * ddx, y - a[1] - t * ddy); if (d < 1.7) { const j = y * W + x; lane[j] = 1; if (kind[j] === 1) kind[j] = 0; } } } }
  // the causeway: road pixels are made ground (raised), save the bridge over the Cairn Water
  const sp = smooth(ROAD, 10);
  for (let i = 0; i < sp.length - 1; i++) {
    const a = sp[i], b = sp[i + 1];
    for (let y = Math.floor(Math.min(a[1], b[1]) - 9); y <= Math.max(a[1], b[1]) + 9; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - 9); x <= Math.max(a[0], b[0]) + 9; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const ddx = b[0] - a[0], ddy = b[1] - a[1], ll = ddx * ddx + ddy * ddy || 1;
      const t = clamp(((x - a[0]) * ddx + (y - a[1]) * ddy) / ll), d = Math.hypot(x - a[0] - t * ddx, y - a[1] - t * ddy);
      const j = y * W + x;
      if (d < 6.2) road[j] = Math.max(road[j], d < 5.2 ? 2 : 1);
    }
  }
  for (let y = MARKET.y - MARKET.ry - 3; y <= MARKET.y + MARKET.ry + 3; y++) for (let x = MARKET.x - MARKET.rx - 3; x <= MARKET.x + MARKET.rx + 3; x++) {
    const q = ((x - MARKET.x) / MARKET.rx) ** 2 + ((y - MARKET.y) / MARKET.ry) ** 2 + (vnoise(x * 0.3, y * 0.3, 49) - 0.5) * 0.25; if (q < 1) road[y * W + x] = Math.max(road[y * W + x], q < 0.85 ? 2 : 1); }
  for (let j = 0; j < N; j++) if (road[j]) { const x = j % W, y = (j / W) | 0; if (kind[j] === 2 && BRIDGES.some(([bx, by]) => Math.abs(x - bx) < 26 && Math.abs(y - by) < 26)) road[j] = road[j] === 2 ? 4 : 3; else kind[j] = 0; }
  for (let j = 0; j < N; j++) if (lane[j] && road[j]) lane[j] = 0;
  return { Hf, kind, rs, rd, road, pools, coastY, D, bar, lane, QI, QO };
}
const WOODS = [[900, 452, 96, 44], [148, 612, 96, 40], [-50, -30, 150, 96], [716, 330, 56, 30]];   // the Heart's carr, the bend's carr, the King's Chase, a carr east
const woodD = (x, y) => { let d = 0; for (const [cx, cy, rx, ry] of WOODS) d = Math.max(d, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry)); return d + (fbm(x * 0.03, y * 0.035, 211) - 0.5) * 0.55 + 0.22; };
const BARROWS = [];
// the weir hamlet: houses fronting the causeway both sides, each with its croft running back to a hedge
const HOUSES = [[536, 548, 41, "w14"], [536, 566, 42, "gable"], [535, 586, 43, "w10"], [534, 606, 44, "L"], [533, 626, 45, "gable"],
  [571, 556, 46, "gable"], [571, 573, 47, "w10"], [570, 607, 48, "w14"], [569, 626, 49, "gable"]];
const CROFTS = HOUSES.map(([x, y, , f]) => x < 552 ? [x - 31, y - 10, 25, 10] : [x + 6, y - 10, 26, 10]);

// chamfer distance to a mask (1 = source)
function dist(mask) {
  const N = W * H, d = new Float32Array(N);
  for (let i = 0; i < N; i++) d[i] = mask[i] ? 0 : 1e6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 1); if (y > 0) { v = Math.min(v, d[i - W] + 1); if (x > 0) v = Math.min(v, d[i - W - 1] + 1.414); if (x < W - 1) v = Math.min(v, d[i - W + 1] + 1.414); } d[i] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; let v = d[i];
    if (x < W - 1) v = Math.min(v, d[i + 1] + 1); if (y < H - 1) { v = Math.min(v, d[i + W] + 1); if (x < W - 1) v = Math.min(v, d[i + W + 1] + 1.414); if (x > 0) v = Math.min(v, d[i + W - 1] + 1.414); } d[i] = v; }
  return d;
}

// ---------- sprites ----------
class Spr {
  constructor(w, h, ax, ay) { this.w = w; this.h = h; this.ax = ax; this.ay = ay; this.c = new Array(w * h).fill(null); this.win = []; this.smoke = []; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.c[y * this.w + x] : null; }
}
function outlined(s, k = 0.55) {
  const o = new Spr(s.w + 2, s.h + 2, s.ax + 1, s.ay + 1);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.c[(y + 1) * o.w + x + 1] = s.c[y * s.w + x];
  const add = [];
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    if (o.get(x, y)) continue;
    const n = o.get(x - 1, y) || o.get(x + 1, y) || o.get(x, y - 1) || o.get(x, y + 1);
    if (n) add.push([x, y, mix(n.map((v) => v * 0.62), INK, k)]);
  }
  for (const [x, y, c] of add) o.c[y * o.w + x] = c;
  o.win = s.win.map(([x, y, ...r]) => [x + 1, y + 1, ...r]); o.smoke = s.smoke.map(([x, y]) => [x + 1, y + 1]); o.noShade = s.noShade;
  return o;
}
// a lit dome (a tree crown, a reed clump): ramp, centre, radii, light bias
function dome(s, ramp, cx, cy, rx, ry, seed, bias = 0, jag = 0.35) {
  const n = ramp.length - 1;
  for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, q = nx * nx + ny * ny;
    if (q > 1 + (hash(x, y, seed) - 0.5) * jag) continue;
    const lit = -0.62 * nx - 0.68 * ny + 0.25 * Math.sqrt(Math.max(0, 1 - q));
    const t = n * 0.5 + lit * n * 0.42 + bias + (hash(x * 3, y, seed + 1) - 0.5) * 1.1;
    s.set(x, y, pick(ramp, t, x + seed, y));
  }
}
function line(s, x0, y0, x1, y1, f) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1; for (let k = 0; k <= n; k++) { const t = k / n; f(Math.round(lerp(x0, x1, t)), Math.round(lerp(y0, y1, t)), t); } }

const SPR = new Map();
const memo = (key, f) => { if (!SPR.has(key)) SPR.set(key, outlined(f())); return SPR.get(key); };
const memoSoft = (key, f) => { if (!SPR.has(key)) SPR.set(key, outlined(f(), 0.15)); return SPR.get(key); };

function willow(seed, autumn) {
  return memo(`w${seed}${autumn}`, () => {
    const R = rng(seed + 7), w = 15 + (R() * 4 | 0), h = 17 + (R() * 3 | 0), s = new Spr(w, h, w >> 1, h - 1);
    const cx = w / 2, cy = h * 0.42, rx = w / 2 - 0.6, ry = h * 0.36, ramp = autumn ? P.willowA : P.willow;
    for (let y = h - 6; y < h; y++) { s.set(cx - 1, y, P.bark[y > h - 3 ? 1 : 2]); s.set(cx, y, P.bark[1]); }
    dome(s, ramp, cx, cy, rx, ry, seed, 0.3);
    // the hanging streamers: columns drawn down below the dome, darker every other one
    for (let x = 1; x < w - 1; x++) {
      const top = cy + ry * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - cx) / rx) ** 2)) - 3, len = 2 + (hash(x, seed) * 4 | 0);
      for (let y = Math.floor(top); y < top + len && y < h - 1; y++) s.set(x, y, ramp[(x + seed) % 2 ? 2 : 3 + (y < top + 1 ? 1 : 0)]);
    }
    for (let y = 2; y < h - 4; y += 2) for (let x = 2; x < w - 2; x += 3) if (s.get(x, y) && hash(x, y, seed + 5) > 0.55) s.set(x, y + 1, ramp[1]);
    return s;
  });
}
function deadTree(seed, big = 1) {
  return memo(`d${seed}${big}`, () => {
    const R = rng(seed + 3), h = Math.round((13 + R() * 6) * big), w = 13, s = new Spr(w, h, 6, h - 1);
    const lean = (R() - 0.5) * 3, B = P.bone;
    const limb = (x0, y0, x1, y1, thick) => line(s, x0, y0, x1, y1, (x, y, t) => { s.set(x, y, B[thick && t < 0.6 ? 3 : 2]); if (thick && t < 0.7) s.set(x + 1, y, B[1]); });
    limb(6, h - 1, 6 + lean, 4, true);
    limb(6 + lean * 0.6, h * 0.5, 1 + R() * 2, h * 0.22, false);
    limb(6 + lean * 0.7, h * 0.4, 11 - R() * 2, 2 + R() * 3, false);
    if (R() > 0.4) limb(6 + lean, 6, 6 + lean + (R() - 0.5) * 6, 0, false);
    // the lit side: the west pixel of each trunk row brighter
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.get(x, y) && !s.get(x - 1, y)) s.set(x, y, B[4]);
    return s;
  });
}
function alder(seed) {
  return memo(`a${seed}`, () => { const R = rng(seed), w = 10 + (R() * 3 | 0), h = 11 + (R() * 3 | 0), s = new Spr(w, h, w >> 1, h - 1);
    for (let y = h - 4; y < h; y++) s.set(w / 2, y, P.bark[1]);
    dome(s, P.alder, w / 2, h * 0.42, w / 2 - 0.5, h * 0.38, seed, seed >= 20 ? -0.7 : 0.2); return s; });
}
function birch(seed) {
  return memo(`b${seed}`, () => { const w = 8, h = 13, s = new Spr(w, h, 4, h - 1);
    for (let y = h - 6; y < h; y++) s.set(4, y, (y % 3) ? P.bone[5] : P.bone[1]);
    dome(s, P.birch, 4, 4.5, 3.4, 4.2, seed, 0.3); return s; });
}
// the rock rule: stacked loaves, lit top, mid south face, shaded east shoulder
function cairn(seed, big = 1) {
  return memo(`c${seed}${big}`, () => { const R = rng(seed + 11), w = Math.round(9 * big), h = Math.round(8 * big), s = new Spr(w, h, w >> 1, h - 1);
    const loaf = (cx, cy, rx, ry) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; if (nx * nx + ny * ny > 1) continue;
      const t = ny < -0.25 ? 4.6 - (nx > 0.4 ? 1.2 : 0) : nx > 0.45 ? 1.2 : 2.6; s.set(x, y, pick(P.stone, t + (hash(x, y, seed) - 0.5) * 0.6, x, y)); } };
    loaf(w * 0.5, h - 2.5, w * 0.46, 2.4); loaf(w * 0.44 + R(), h - 4.8, w * 0.32, 2); loaf(w * 0.5, h - 6.6, w * 0.18, 1.5);
    return s; });
}
function stone(seed) { return memo(`s${seed}`, () => { const h = 5 + (seed % 3), s = new Spr(3, h, 1, h - 1);
  for (let y = 0; y < h; y++) { s.set(0, y, P.stone[y < 1 ? 5 : 4]); s.set(1, y, P.stone[y < 1 ? 4 : 3]); s.set(2, y, P.stone[y < 1 ? 3 : 1]); } return s; }); }
const WIN = [188, 126, 54], WINF = [64, 54, 46];   // a window's amber, its frame on the shaded side
// a 2x2 window (or a 1x3 lancet) with its darker frame on the east
const windowAt = (s, x, y, w = 2, h = 2, b = 1) => { for (let yy = 0; yy < h; yy++) { for (let xx = 0; xx < w; xx++) s.set(x + xx, y + yy, WIN); s.set(x + w, y + yy, WINF); } s.win.push([x, y, b, w, h]); };
// a cottage, 11-13 px: two-plane roof (lit west slope, dark east slope, a 1-px ridge running back from the gable), the gable wall below
function cottage(seed, roof = "thatch") {
  return memo(`h${seed}${roof}`, () => {
    const R = rng(seed + 5), w = 11 + (R() * 3 | 0), rh = 6, h = 12, s = new Spr(w, h, w >> 1, h - 1), rr = roof === "slate" ? P.slate : P.thatch, n = rr.length - 1;
    const mid = Math.floor((w - 1) / 2);
    for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++)
      s.set(x, y, x === mid ? rr[n] : x < mid ? rr[y === rh - 1 ? n - 3 : n - 1] : rr[y === rh - 1 ? 0 : 1]);
    for (let y = rh - 2; y < rh; y++) for (let x = 0; x < w; x++) if (Math.abs(x - mid) <= (y - rh + 3) * 1.5 - 1) s.set(x, y, x > mid ? P.wall[1] : P.wall[2]);   // the gable's peak under the eave
    for (let y = rh; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, y === rh && Math.abs(x - mid) > 2 ? P.wall[0] : x > w - 3 ? P.wall[1] : P.wall[2]);
    windowAt(s, 1, rh + 2, 2, 2, 1); windowAt(s, w - 5, rh + 2, 2, 2, 0.85);
    for (let y = rh + 3; y < h; y++) s.set(mid, y, P.bark[1]);                       // the door
    const cx = mid + 2 + (R() * 2 | 0); s.set(cx, 0, P.stone[2]); s.set(cx, 1, P.stone[1]); s.smoke.push([cx, -1]);
    return s;
  });
}
// the Lichgate's chapel: a nave 22 long under a steep two-plane slate roof, a west tower rising 8 px over the ridge
function chapel() {
  return memo("chapel", () => {
    const w = 31, h = 26, s = new Spr(w, h, 15, h - 1), St = P.stone, Sl = P.slate;
    const N0 = 8, N1 = 30, ridge = 12;
    for (let y = 8; y < h; y++) for (let x = N0; x < N1; x++) {
      let c;
      if (y < ridge) c = y === 8 ? St[4] : Sl[2];                               // the north slope, its edge light
      else if (y === ridge) c = St[4];                                          // the ridge
      else if (y < 18) c = x > N1 - 3 ? Sl[0] : Sl[1];                          // the south slope
      else if (y === 18) c = Sl[0];                                             // the eave's shadow line
      else c = x > N1 - 3 ? St[1] : St[2];                                      // the south wall, mid grey
      s.set(x, y, c);
    }
    for (let y = 10; y < 18; y++) for (let x = N1 - 3; x < N1; x++) if (x - (N1 - 3) <= (y - 10) * 0.5) s.set(x, y, St[1]);   // the east gable showing
    for (const [lx, ly] of [[14, 20], [19, 20], [24, 20]]) windowAt(s, lx, ly, 1, 3, 0.8);                 // three lancets
    for (const [lx, ly] of [[13, 15], [14, 15], [14, 16], [23, 6 + 8], [22, 14]]) s.set(lx, ly, P.ochre[4]);   // lichen on the slates
    // the west tower: 8 x 8 in plan, its top 8 px over the ridge, a pyramid cap
    for (let y = 4; y < h; y++) for (let x = 0; x < 8; x++) s.set(x, y, x === 0 ? St[3] : x > 5 ? St[1] : St[2]);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) if (Math.abs(x - 3.5) <= y * 0.9 + 0.5) s.set(x, y, y === 0 ? St[4] : x < 4 ? Sl[3] : Sl[0]);
    s.set(3, 7, [24, 22, 26]); s.set(4, 7, [24, 22, 26]); s.set(3, 8, [24, 22, 26]); s.set(4, 8, [24, 22, 26]);   // the belfry
    for (let y = h - 3; y < h; y++) { s.set(3, y, P.bark[0]); s.set(4, y, P.bark[1]); }                         // the door, 2 x 3
    return s;
  });
}
function belltower() { return memo("bell", () => { const w = 8, h = 24, s = new Spr(w, h, 4, h - 1);
  for (let y = 4; y < h; y++) for (let x = 1; x < 7; x++) s.set(x, y, P.stone[x === 1 ? 5 : x > 4 ? 1 : y % 5 === 0 ? 2 : 3]);
  for (let y = 0; y < 5; y++) for (let x = 0; x < w; x++) if (Math.abs(x - 3.5) <= y * 0.9) s.set(x, y, P.slate[y === 0 ? 3 : x > 4 ? 0 : 2]);
  s.set(3, 7, [24, 22, 26]); s.set(4, 7, [24, 22, 26]); s.set(3, 8, [24, 22, 26]); s.set(4, 8, [40, 34, 30]);       // the belfry
  windowAt(s, 2, 15, 2, 2, 1); s.set(3, h - 1, P.bark[0]); s.set(3, h - 2, P.bark[0]); return s; }); }
function lychgate() { return memo("lych", () => { const s = new Spr(9, 8, 4, 7);
  for (let y = 0; y < 4; y++) for (let x = 4 - y - 1 < 0 ? 0 : 0; x < 9; x++) if (Math.abs(x - 4) <= y + 1) s.set(x, y, P.thatch[y === 0 ? 4 : 3 - (x > 5 ? 1 : 0)]);
  for (let y = 4; y < 8; y++) { s.set(1, y, P.bark[3]); s.set(7, y, P.bark[2]); } return s; }); }
function grave(seed) { return memo(`g${seed}`, () => { const cross = seed % 3 === 0, s = new Spr(3, 4, 1, 3);
  if (cross) { s.set(1, 0, P.stone[4]); s.set(0, 1, P.stone[4]); s.set(1, 1, P.stone[3]); s.set(2, 1, P.stone[2]); s.set(1, 2, P.stone[3]); s.set(1, 3, P.stone[2]); }
  else for (let y = 1; y < 4; y++) { s.set(0, y, P.stone[4]); s.set(1, y, P.stone[2]); } return s; }); }
// the abbey arcade standing in the Drowned Heart (openings left empty: the water shows through)
function arcade() {
  return memo("arcade", () => {
    const w = 46, h = 30, s = new Spr(w, h, 20, h - 1), St = P.stone;
    const tops = [0, 4, 2, 7, 11, 9];
    for (let k = 0; k < 5; k++) {
      const x0 = 2 + k * 8, top = 6 + tops[k];
      for (let y = top; y < h; y++) for (let x = x0; x < x0 + 3; x++) s.set(x, y, St[x === x0 ? 5 : x === x0 + 2 ? 1 : 3]);
      if (k < 4) { // the pointed arch over the opening, broken where the pier is low
        const ax = x0 + 5.5, ay = 14 + tops[k] * 0.3;
        for (let x = x0 + 3; x < x0 + 8; x++) { const yy = Math.round(ay - 3.2 + Math.abs(x + 0.5 - ax) * 0.9); if (tops[k + 1] > 8 && x > ax) continue;
          for (let y = yy - 2; y <= yy; y++) s.set(x, y, St[y === yy - 2 ? 4 : 2]); }
      }
    }
    for (let y = 0; y < h; y++) for (let x = 40; x < 45; x++) if (y > (x - 42) ** 2 * 0.5) s.set(x, y, St[x === 40 ? 4 : x > 43 ? 1 : 3]);  // the gable stump
    for (let y = 6; y < 16; y++) s.set(42, y, [22, 28, 26]);
    for (let x = 0; x < w; x++) for (let y = h - 3; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [40, 60, 52], 0.45)); // wet foot
    for (let x = 2; x < 42; x += 2) if (hash(x, 3) > 0.5) s.set(x, 8 + tops[Math.min(5, x >> 3)], P.willow[3]);  // ivy on the tops
    return s;
  });
}
function drownedRoof(seed) { return memo(`dr${seed}`, () => { const w = 11, h = 6, s = new Spr(w, h, 5, h - 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.abs(x - 5) <= y + 1) s.set(x, y, P.thatch[y === 0 ? 3 : x > 6 ? 0 : 2 - (hash(x, y, seed) > 0.7 ? 1 : 0)]);
  s.set(3, 3, [20, 22, 20]); s.set(4, 4, [20, 22, 20]); return s; }); }
function tuft(seed, reed) { return memoSoft(`t${seed}${reed}`, () => { const R = rng(seed + 300), w = reed ? 7 : 5, h = reed ? 8 : 4, s = new Spr(w, h, w >> 1, h - 1), ramp = reed ? P.reed : P.sedge;
  for (let k = 0; k < (reed ? 6 : 4); k++) { const x = 1 + (R() * (w - 2) | 0), top = (R() * (h * 0.5) | 0); for (let y = top; y < h; y++) s.set(x, y, ramp[y === top ? ramp.length - 1 : y > h - 2 ? 2 : 4 - (x > w / 2 ? 1 : 0)]); }
  return s; }); }
function kerb() { return memoSoft("kerb", () => { const s = new Spr(2, 2, 1, 1); s.set(0, 0, P.stone[5]); s.set(1, 0, P.stone[3]); s.set(0, 1, P.stone[2]); s.set(1, 1, P.stone[1]); return s; }); }
function post(seed) { return memo(`p${seed}`, () => { const h = 3 + seed % 3, s = new Spr(2, h, 0, h - 1); for (let y = 0; y < h; y++) { s.set(0, y, P.bark[3]); s.set(1, y, P.bark[1]); } return s; }); }

// ---------- round 2: the causeway town's kit, the punts, the sluices, the ruins ----------
const TIMBER = [[40, 34, 30], [56, 48, 40], [74, 64, 52]];   // tarred boards: shaded, mid, lit
// a town house: tarred timber under slate. Forms: "w10" / "w14" eaves-on (back slope, 1-px ridge, front slope, the west end
// lit), "gable" gable-on (lit west slope, dark east slope, 1-px ridge running back), "L" a 14-wide house with a gable-on wing
function townhouse(seed, form = "w10") {
  return memo(`th${seed}${form}`, () => {
    const L = form === "L", gab = form === "gable", w = form === "w14" || L ? 14 : 10, rh = gab ? 6 : 5, wh = 7, h = rh + wh + (L ? 4 : 0);
    const s = new Spr(w, h, w >> 1, h - 1), rr = P.slate;
    const walls = (x0, x1, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++)
      s.set(x, y, y === y0 ? TIMBER[0] : x === x0 ? TIMBER[2] : x >= x1 - 2 ? TIMBER[0] : (x - x0) % 3 === 2 ? mix(TIMBER[1], TIMBER[0], 0.5) : TIMBER[1]); };
    const gableRoof = (x0, x1, y0, y1) => { const mid = Math.floor((x0 + x1 - 1) / 2);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) s.set(x, y, x === mid ? rr[3] : y === y1 - 1 ? rr[0] : x < mid ? rr[2] : rr[1]);
      for (let y = y1 - 2; y < y1; y++) for (let x = x0; x < x1; x++) if (Math.abs(x - mid) <= (y - y1 + 3) * 1.5 - 1) s.set(x, y, x > mid ? TIMBER[0] : TIMBER[1]); };
    let wy = rh + 2, slots;
    if (gab) { gableRoof(0, w, 0, rh); walls(0, w, rh, h); slots = [2, w - 4]; }
    else {
      const bw = L ? 8 : w;
      for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) s.set(x, y, y === 2 ? rr[3] : y === rh - 1 ? rr[0] : x === 0 ? rr[3] : x === w - 1 ? rr[0] : y < 2 ? rr[2] : rr[1]);
      walls(0, bw, rh, rh + wh);
      if (L) { gableRoof(8, 14, rh - 1, rh + 4); walls(8, 14, rh + 4, h); }
      slots = L ? [2, 5, 10] : w === 14 ? [2, 6, 10] : [2, 6];
    }
    const nW = 1 + (seed % 3);
    slots.slice(0, nW).forEach((x, k) => windowAt(s, x, L && x >= 8 ? rh + 6 : wy, 2, 2, 1 - k * 0.08));
    const dx = gab ? (seed % 2 ? 3 : w - 5) : L ? 6 : w - 3;
    for (let y = (L && dx >= 8 ? h : rh + wh) - 3; y < (L && dx >= 8 ? h : rh + wh); y++) s.set(dx, y, P.bark[0]);
    if (seed % 2 === 0 || form === "w14") { const cx = gab ? Math.floor((w - 1) / 2) + 2 : 3 + (seed % 3) * 2; s.set(cx, 0, P.stone[2]); s.set(cx, 1, P.stone[1]); s.smoke.push([cx, -1]); }
    return s;
  });
}
// the guildhall by the market hall: 22 wide, stone below and tarred timber above, two dormers, a double door
function guildhall() {
  return memo("guild", () => {
    const w = 22, rh = 7, h = 19, s = new Spr(w, h, 11, h - 1), rr = P.slate, St = P.stone;
    for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) s.set(x, y, y === 2 ? rr[3] : y === rh - 1 ? rr[0] : x === 0 ? rr[3] : x === w - 1 ? rr[0] : y < 2 ? rr[2] : rr[1]);
    for (const dx of [5, 15]) { for (let y = 3; y < 6; y++) for (let x = dx - 1; x <= dx + 2; x++) s.set(x, y, y === 3 ? rr[3] : x === dx + 2 ? TIMBER[0] : TIMBER[1]); windowAt(s, dx, 4, 1, 2, 0.9); }
    for (let y = rh; y < h; y++) for (let x = 0; x < w; x++) { const up = y < rh + 5;
      s.set(x, y, y === rh ? TIMBER[0] : up ? (x === 0 ? TIMBER[2] : x >= w - 2 ? TIMBER[0] : x % 4 === 3 ? mix(TIMBER[1], TIMBER[0], 0.5) : TIMBER[1])
        : y === rh + 5 ? St[1] : x === 0 ? St[4] : x >= w - 2 ? St[1] : (y + (x >> 2)) % 3 === 0 ? St[2] : St[3]); }
    for (const x of [2, 7, 13, 18]) windowAt(s, x, rh + 2, 2, 2, 1);
    for (const x of [2, 17]) windowAt(s, x, rh + 8, 2, 2, 0.9);
    for (let y = rh + 7; y < h; y++) for (let x = 9; x < 13; x++) s.set(x, y, y === rh + 7 ? St[2] : x === 11 ? P.bark[1] : P.bark[0]);
    return s;
  });
}
// the market hall: stone, an open arcade below, three windows above, a bell cupola on the ridge
function marketHall() {
  return memo("mhall", () => {
    const w = 19, h = 20, top = 3, rh = 10, s = new Spr(w, h, 9, h - 1), St = P.stone, rr = P.slate, mid = 9;
    for (let y = 0; y < top; y++) for (let x = mid - 1; x <= mid + 1; x++) s.set(x, y, y === 0 ? rr[3] : x === mid + 1 ? St[1] : St[3]);
    s.set(mid, 1, [24, 22, 26]);
    for (let y = top; y < rh; y++) for (let x = 0; x < w; x++) s.set(x, y, x === mid ? rr[3] : x < mid ? rr[y === rh - 1 ? 0 : 2] : rr[y === rh - 1 ? 0 : 1]);
    for (let y = rh; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, y === rh ? St[1] : x === 0 ? St[4] : x >= w - 2 ? St[1] : St[3]);
    for (const wx of [3, 9, 15]) windowAt(s, wx - 1, rh + 2, 2, 2, 1);
    for (const ax of [2, 8, 14]) for (let y = rh + 6; y < h; y++) for (let x = ax; x < ax + 3; x++) s.set(x, y, y === rh + 6 && x !== ax + 1 ? St[2] : [30, 26, 26]);
    return s;
  });
}
function lantern() { return memo("lant", () => { const s = new Spr(3, 8, 1, 7); s.set(1, 0, P.bark[0]); s.set(1, 1, WIN); s.set(0, 1, P.bark[1]); s.set(2, 1, P.bark[1]);
  for (let y = 2; y < 8; y++) s.set(1, y, y === 7 ? P.bark[1] : P.bark[2]); s.win.push([1, 1, 1, 1, 1]); return s; }); }
function stall(seed) { return memo(`st${seed}`, () => { const s = new Spr(7, 5, 3, 4), A = seed % 2 ? P.rust : P.thatch;
  for (let x = 0; x < 7; x++) { s.set(x, 0, x % 2 ? A[5] : P.bone[5]); s.set(x, 1, x % 2 ? A[3] : P.bone[3]); }
  for (let y = 2; y < 5; y++) { s.set(0, y, P.bark[2]); s.set(6, y, P.bark[1]); }
  for (let x = 1; x < 6; x++) { s.set(x, 2, [P.ochre[4], P.birch[4], P.willow[4], P.rust[5], P.ochre[5]][(x + seed) % 5]); s.set(x, 3, P.bark[3]); }
  return s; }); }
function cross() { return memo("cross", () => { const s = new Spr(3, 9, 1, 8), St = P.stone;
  s.set(1, 0, St[5]); s.set(0, 1, St[4]); s.set(1, 1, St[4]); s.set(2, 1, St[2]); for (let y = 2; y < 7; y++) s.set(1, y, St[3]);
  for (let y = 7; y < 9; y++) { s.set(0, y, St[4]); s.set(1, y, St[3]); s.set(2, y, St[1]); } return s; }); }
function wellHead() { return memo("well", () => { const s = new Spr(7, 6, 3, 5), St = P.stone;
  for (let x = 0; x < 7; x++) s.set(x, 0, x < 4 ? P.thatch[4] : P.thatch[2]);
  for (let y = 1; y < 4; y++) { s.set(0, y, P.bark[2]); s.set(6, y, P.bark[1]); } s.set(3, 1, P.bark[3]); s.set(3, 2, P.bark[3]);
  for (let x = 1; x < 6; x++) s.set(x, 3, St[4]); s.set(0, 4, St[4]); for (let x = 1; x < 6; x++) s.set(x, 4, [18, 28, 26]); s.set(6, 4, St[2]);
  for (let x = 0; x < 7; x++) s.set(x, 5, x < 3 ? St[2] : St[1]); return s; }); }
function punt(seed) { return memo(`pu${seed}`, () => { const s = new Spr(11, 3, 5, 2);
  for (let x = 1; x < 10; x++) { s.set(x, 0, P.bark[3]); s.set(x, 1, P.bark[1]); } for (let x = 0; x < 11; x++) s.set(x, 2, P.bark[2]);
  if (seed % 2) for (let x = 0; x < 11; x++) s.set(x, 1, x % 5 === 2 ? P.bark[1] : P.bone[2]);   // the pole laid along her
  return s; }); }
function sluice() { return memo("sluice", () => { const s = new Spr(9, 6, 4, 5);
  for (let y = 0; y < 6; y++) { s.set(0, y, P.bark[3]); s.set(8, y, P.bark[1]); }
  for (let x = 0; x < 9; x++) s.set(x, 1, x < 5 ? P.bark[3] : P.bark[2]);
  for (let y = 2; y < 5; y++) for (let x = 1; x < 8; x++) s.set(x, y, y === 3 ? P.bark[1] : P.bark[2]);
  return s; }); }
// the gutted tower-house in the north mere: roofless, a stepped break in its front, windows open to what lies behind,
// a birch grown up inside, grass and ivy on the wall tops, a broken curtain wall running east
function keep() {
  return memo("keep", () => {
    const w = 46, h = 42, s = new Spr(w, h, 16, h - 1), St = P.stone, X0 = 3, X1 = 28, FT = 15;
    const tops = [0, 0, 1, 1, 1, 3, 3, 4, 4, 7, 7, 10, 10, 13, 13, 13, 9, 9, 6, 6, 3, 3, 2, 1, 1];   // the gutted top: a stepped break
    for (let x = X0; x < X1; x++) { s.set(x, 2, hash(x, 2, 807) > 0.6 ? P.willow[4] : St[4]); s.set(x, 3, St[4]); for (let y = 4; y < 7; y++) s.set(x, y, St[3]); s.set(x, 7, St[2]); }
    for (let y = 2; y < FT; y++) { s.set(X0, y, St[4]); s.set(X0 + 1, y, St[4]); s.set(X0 + 2, y, St[3]); s.set(X1 - 3, y, St[1]); s.set(X1 - 2, y, St[1]); s.set(X1 - 1, y, St[2]); }
    for (let y = 8; y < FT; y++) for (let x = X0 + 3; x < X1 - 3; x++) s.set(x, y, hash(x >> 1, y >> 1, 801) > 0.6 ? P.willow[2] : y < 10 ? P.peat[1] : P.peat[2]);   // the roofless floor: rubble and grass
    for (let y = 8; y < 15; y++) { s.set(13, y, P.bone[4]); s.set(14, y, P.bone[2]); }
    dome(s, P.alder, 13.5, 4.5, 6, 4.6, 5, 0.6, 0.2);                                   // the birch grown up inside, over the back wall
    for (let x = X0; x < X1; x++) { const t = FT + tops[x - X0];
      s.set(x, t, hash(x, 3, 802) > 0.4 ? P.willow[4] : St[5]); if (hash(x, 4, 802) > 0.6) s.set(x, t + 1, P.willow[3]);
      for (let y = t + (s.get(x, t + 1) ? 2 : 1); y < h; y++) s.set(x, y, x <= X0 + 1 ? St[4] : x >= X1 - 3 ? St[1] : (y - FT) % 4 === 3 && hash(x >> 1, y, 803) > 0.35 ? St[2] : St[3]); }
    for (const [wx, wy, ww, wh] of [[7, 21, 3, 4], [20, 19, 3, 4], [9, 29, 3, 4], [15, 35, 4, 7]]) for (let y = wy; y < wy + wh && y < h; y++) for (let x = wx; x < wx + ww; x++) s.c[y * w + x] = null;   // open to what lies behind
    for (let y = FT + 1; y < FT + 20; y++) if (hash(y, 1, 804) > 0.3) { s.set(X0, y, P.willow[3]); if (hash(y, 2, 804) > 0.45) s.set(X0 + 1, y, P.willow[2]); }   // ivy down the west side
    const ct = [28, 28, 28, 28, 29, 29, 29, 31, 31, 31, 34, 34, 35, 36, 36, 38, 39];   // the curtain wall running east, broken down in steps
    for (let k = 0; k < ct.length; k++) { const x = X1 + k, t = ct[k]; s.set(x, t, hash(x, 5, 805) > 0.5 ? P.willow[4] : St[4]); for (let y = t + 1; y < h; y++) s.set(x, y, y === t + 1 ? St[3] : y % 3 === 0 && hash(x >> 1, y, 808) > 0.3 ? St[1] : St[2]); }
    for (let x = 0; x < w; x++) for (let y = h - 3; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [40, 60, 52], 0.45));   // the wet foot
    return s;
  });
}
// a round watchtower stump on the skerry: broken top, a window open to the sky beyond
function stump() { return memo("stump", () => { const w = 14, h = 18, s = new Spr(w, h, 7, h - 1), St = P.stone;
  const top = (x) => Math.round(2 + x * 0.5 + (x === 5 || x === 9 ? 1 : 0));                 // the diagonal break, high on the west
  for (let x = 0; x < w; x++) { const t = top(x), nx = (x + 0.5 - w / 2) / (w / 2);
    for (let y = t; y < h; y++) s.set(x, y, y === t ? (hash(x, 9, 806) > 0.55 ? P.willow[4] : St[5]) : nx < -0.7 ? St[4] : nx > 0.55 ? St[1] : nx > 0.15 ? St[2] : y % 4 === 0 && hash(x, y, 809) > 0.5 ? St[2] : St[3]); }
  for (let x = 2; x < w - 2; x++) { const t = top(x), d = 1 + (x > 3 && x < w - 4 ? 1 : 0); for (let k = 1; k <= d; k++) s.set(x, t + k, k === d && d > 1 ? P.peat[2] : P.peat[0]); }   // the hollow inside: a dark crescent
  for (let y = 10; y < 13; y++) for (let x = 6; x < 8; x++) s.c[y * w + x] = null;          // a 2 x 3 hole, the sea through it
  for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [40, 60, 52], 0.45));
  return s; }); }

// ---------- round 4: Dusthold, the dead king's seat ----------
const WG = [92, 196, 146];                                    // witch-light: a window lit green from within
const windowG = (s, x, y, w = 1, h = 2) => { for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) s.set(x + xx, y + yy, WG); s.win.push([x, y, 1, w, h, 1]); };
// a curtain wall along a run of ground samples [gx, gy, h, tx, ty] (h = height there, 0 = fallen to rubble): every column a
// face (south-facing faces mid, west-facing lit, east-facing shaded), a 3-px cap on top lit on its north / west rim, grass
// on the broken tops. Its own per-pixel heights (s.gz) let the shadow pass throw a true band east of a north-south wall.
function wallPiece(pts, seed) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [gx, gy, h] of pts) { x0 = Math.min(x0, gx - 4); x1 = Math.max(x1, gx + 4); y0 = Math.min(y0, gy - h - 4); y1 = Math.max(y1, gy + 1); }
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.ceil(x1); y1 = Math.ceil(y1);
  const s = new Spr(x1 - x0 + 1, y1 - y0 + 1, 0, y1 - y0), St = P.stone, gz = new Float32Array(s.w * s.h);
  const put = (x, y, c, z) => { if (x < 0 || y < 0 || x >= s.w || y >= s.h) return; s.set(x, y, c); gz[y * s.w + x] = z; };
  for (const [gx, gy, h, tx, ty] of pts) { const X = Math.round(gx) - x0, G = Math.round(gy) - y0;
    if (h < 1) { if (hash(X, G, seed) > 0.3) put(X, G, St[hash(X, 1, seed) > 0.5 ? 3 : 1], 0); if (hash(X, G, seed + 1) > 0.55) put(X, G - 1, St[4], 1); continue; }
    const fx = -ty, tone = 2.9 - fx * 1.2;                     // the face's normal (-ty, tx): west-facing is lit
    for (let r = 0; r <= h; r++) { const y = G - h + r; let t = tone + (hash(X, y, seed + 2) - 0.5) * 0.5;
      if (r === 1) t -= 0.9;                                   // the shadow line under the cap
      if (((Math.round(gy) - h + r) & 3) === 0 && hash(X >> 1, y, seed) > 0.4) t -= 0.8;   // the courses
      if (r >= h - 1) t -= 0.7;                                 // the dark foot
      put(X, y, pick(St, t, X, y), h - r); } }
  for (const [gx, gy, h, tx, ty] of pts) { if (h < 1) continue; let nx = -ty, ny = tx; if (ny > 0) { nx = -nx; ny = -ny; } if (Math.abs(ny) < 0.35 && nx > 0) { nx = -nx; ny = -ny; }
    const X = Math.round(gx) - x0, Y = Math.round(gy) - h - y0;
    for (let k = 0; k < 3; k++) { const px = Math.round(X + nx * k), py = Math.round(Y + ny * k), ld = k === 2 ? 5 : k === 1 ? 4 : Math.abs(ny) < 0.35 ? 2 : 4;
      put(px, py, hash(px, py, seed + 3) > 0.8 ? P.willow[hash(px, 1, seed) > 0.5 ? 4 : 3] : St[ld], h + k * Math.abs(ny)); } }
  const o = outlined(s); o.gz = new Float32Array(o.w * o.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.gz[(y + 1) * o.w + x + 1] = gz[y * s.w + x];
  o.wx = x0; o.wy = y1; return o;
}
// sample a straight run of wall from A to B, its height broken by `brk` [[from, to, depth]] (fractions of the run) in 2-px steps
function wallRun(A, B, h0, brk = []) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]), tx = (B[0] - A[0]) / L, ty = (B[1] - A[1]) / L, out = [];
  for (let k = 0; k <= L * 2; k++) { const f = k / (L * 2); let h = h0;
    for (const [a, b, d] of brk) if (f > a && f < b) { const e = Math.min(f - a, b - f) / (b - a) * 2; h = Math.min(h, h0 - Math.round(d * Math.min(1, e * 3)) * 2 / 2); }
    h = Math.max(0, Math.round(h / 2) * 2 - (h < h0 ? 0 : 0)); out.push([A[0] + tx * f * L, A[1] + ty * f * L, h, tx, ty]); }
  return out;
}
// a round tower: shaded round its curve, a dark hollow crescent in its broken top, arrow slits (witch-lit if `lit`)
function tower(seed, w = 16, h = 30, lit = 1, flag = 0) {
  return memo(`tw${seed}${w}${h}${flag}`, () => { const fh = flag ? 9 : 0, s = new Spr(w, h + fh, w >> 1, h + fh - 1), St = P.stone, R = rng(seed + 91);
    const brk = [R() * 4 | 0, R() * 4 | 0], top = (x) => fh + Math.round(2 + (x < w / 2 ? brk[0] : brk[1]) * (Math.abs(x - w / 2) / (w / 2)) + (hash(x, 3, seed) > 0.8 ? 1 : 0));
    for (let x = 0; x < w; x++) { const t = top(x), nx = (x + 0.5 - w / 2) / (w / 2);
      for (let y = t; y < h + fh; y++) s.set(x, y, y === t ? (hash(x, 9, seed) > 0.55 ? P.willow[4] : St[5]) : nx < -0.65 ? St[4] : nx > 0.6 ? St[1] : nx > 0.2 ? St[2] : ((y - fh) & 3) === 0 && hash(x, y, seed) > 0.5 ? St[2] : St[3]); }
    for (let x = 2; x < w - 2; x++) { const t = top(x); for (let k = 1; k <= 2; k++) s.set(x, t + k, k === 2 ? P.peat[2] : P.peat[0]); }
    for (const [sx, sy] of [[w * 0.4 | 0, fh + 10], [w * 0.4 | 0, fh + 19], [w * 0.7 | 0, fh + 14]]) if (sy < h + fh - 4) { if (lit && hash(sx, sy, seed) > 0.35) windowG(s, sx, sy, 1, 3); else for (let y = sy; y < sy + 3; y++) s.set(sx, y, [24, 22, 26]); }
    for (let x = 0; x < w; x++) for (let y = h + fh - 3; y < h + fh; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.35));
    if (flag) { const px = w >> 1; for (let y = 0; y < fh + 3; y++) s.set(px, y, P.bark[2]);       // a black banner on the tower top
      for (let y = 1; y < 6; y++) for (let x = px + 1; x < px + 6 - (y > 3 ? (x & 1) : 0); x++) s.set(x, y, y === 1 ? [52, 46, 54] : [28, 24, 30]);
      s.set(px + 3, 3, P.bone[4]); }
    return s; });
}
// the throne hall: roofless, both gables standing, the north wall's inner face witch-lit, the throne on its dais at the
// east end, the south wall broken down in steps with tall empty lancets
function throneHall() {
  return memo("thall", () => { const t0 = throneHallLow(), w = t0.w, UP = 16, s = new Spr(w, t0.h + UP, t0.ax, t0.ay + UP), St = P.stone;
    for (let y = 0; y < t0.h; y++) for (let x = 0; x < w; x++) s.c[(y + UP) * w + x] = t0.c[y * w + x];
    s.win = t0.win.map(([x, y, ...r]) => [x, y + UP, ...r]);
    for (const [g0, lit, brk] of [[0, 1, 0], [70, 0, 5]]) for (let x = g0; x < g0 + 8; x++) { const t = Math.round(1 + brk * (x > g0 + 4 ? 1 : 0) + Math.abs(x + 0.5 - (g0 + 4)) * 2.4);   // the gables stand tall
      for (let y = t; y < UP + 6; y++) s.set(x, y, y === t ? St[5] : lit ? (x < g0 + 4 ? St[4] : St[3]) : (x < g0 + 4 ? St[2] : St[1])); }
    windowG(s, 3, 10, 2, 5); windowG(s, 74, 14, 1, 4);                                                                    // a great west lancet, a slit in the east gable
    return s; });
}
function throneHallLow() {
  return (() => { const w = 78, h = 42, s = new Spr(w, h, 40, h - 1), St = P.stone;
    for (const [g0, lit] of [[0, 1], [70, 0]]) for (let x = g0; x < g0 + 8; x++) { const t = Math.round(1 + Math.abs(x + 0.5 - (g0 + 4)) * 1.6);
      for (let y = t; y < h; y++) s.set(x, y, y === t ? St[5] : lit ? (x < g0 + 4 ? St[4] : St[3]) : (x < g0 + 4 ? St[2] : St[1])); }
    for (let x = 8; x < 70; x++) { s.set(x, 7, St[4]); s.set(x, 8, St[3]); for (let y = 9; y < 20; y++) s.set(x, y, (y & 3) === 1 && hash(x >> 1, y, 851) > 0.4 ? St[1] : St[2]); }   // the north wall's inner face
    for (const lx of [16, 26, 36, 46]) windowG(s, lx, 11, 1, 4);                                                          // its witch-lit lancets
    s.c[4 * w + 3] = null; s.c[5 * w + 3] = null; windowG(s, 74, 9, 1, 3);
    for (let y = 20; y < 32; y++) for (let x = 8; x < 70; x++) s.set(x, y, hash(x >> 1, y >> 1, 852) > 0.72 ? P.willow[2] : hash(x, y, 853) > 0.85 ? St[3] : (y < 22 ? P.peat[1] : P.peat[2]));   // the floor: rubble and grass
    for (let y = 22; y < 31; y++) for (let x = 54; x < 66; x++) s.set(x, y, y < 25 ? (x === 54 ? St[4] : St[3]) : y === 25 ? St[1] : x === 54 ? St[3] : St[2]);   // the dais
    for (let y = 12; y < 24; y++) for (let x = 57; x < 63; x++) s.set(x, y, y === 12 ? St[3] : x === 57 ? P.bone[2] : y > 19 ? [22, 20, 24] : [30, 28, 32]);   // the throne, black, its back to the east gable
    s.set(57, 11, St[3]); s.set(62, 11, St[2]); windowG(s, 59, 15, 2, 1);                                               // a cold light on the throne
    const tops = [3, 3, 4, 4, 6, 6, 9, 9, 12, 12, 12, 8, 8, 5, 5, 4, 3, 3, 3, 3, 2, 2, 2, 4, 4, 7, 7, 11, 11, 14, 14, 14, 14, 10, 10, 7, 7, 5, 5, 4, 4, 3, 3, 3];
    for (let x = 8; x < 70; x++) { const t = 22 + tops[Math.min(tops.length - 1, (x - 8) * tops.length / 62 | 0)];
      s.set(x, t, hash(x, 4, 854) > 0.45 ? P.willow[4] : St[5]);
      for (let y = t + 1; y < h; y++) s.set(x, y, (y & 3) === 0 && hash(x >> 1, y, 855) > 0.35 ? St[2] : x > 64 ? St[2] : St[3]); }
    for (const lx of [14, 24, 40, 50]) for (let y = 30; y < h - 3; y++) for (let x = lx; x < lx + 3; x++) if (s.get(x, y) && y > 22 + tops[Math.min(tops.length - 1, (x - 8) * tops.length / 62 | 0)] + 2) s.set(x, y, y < 32 ? St[1] : [26, 24, 28]);   // tall lancets, dark within
    for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.35));
    return s; })();
}
// the gatehouse in the south wall: two half-round towers, the dark arch between them, green braziers either side
function gatehouse() {
  return memo("gate", () => { const w = 26, h = 40, s = new Spr(w, h, 13, h - 1), St = P.stone;
    for (const [x0, cut] of [[0, 3], [16, 6]]) for (let x = x0; x < x0 + 10; x++) { const nx = (x + 0.5 - x0 - 5) / 5, t = 9 + (x - x0 > 5 ? cut : 0) + (hash(x, 1, 861) > 0.8 ? 1 : 0);
      for (let y = t; y < h; y++) s.set(x, y, y === t ? St[5] : nx < -0.6 ? St[4] : nx > 0.55 ? St[1] : nx > 0.15 ? St[2] : St[3]); }
    for (let y = 15; y < h; y++) for (let x = 10; x < 16; x++) s.set(x, y, y === 15 ? St[4] : y === 16 ? St[2] : St[3]);
    for (let y = 26; y < h; y++) for (let x = 11; x < 15; x++) if (y > 27 || (x > 11 && x < 14)) s.set(x, y, y < 29 ? [40, 34, 38] : [18, 16, 20]);   // the arch, black within
    windowG(s, 4, 18, 1, 3); windowG(s, 21, 21, 1, 2);
    for (let y = 0; y < 12; y++) s.set(4, y, P.bark[2]);                                                                  // the black banner
    for (let y = 1; y < 7; y++) for (let x = 5; x < 11 - (y > 4 ? (x & 1) : 0); x++) s.set(x, y, y === 1 ? [52, 46, 54] : [28, 24, 30]);
    s.set(7, 3, P.bone[5]); s.set(8, 4, P.bone[3]);
    for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.35));
    return s; });
}
// the Dead King's Gate: a broken stone arch where the processional way leaves the causeway (one pier stands to its
// springing, the other is a stump; the arch's broken ring hangs from the tall one)
function deadGate() {
  return memo("dgate", () => { const w = 20, h = 22, s = new Spr(w, h, 10, h - 1), St = P.stone;
    for (const [x0, top, lit] of [[1, 4, 1], [14, 13, 0]]) for (let x = x0; x < x0 + 5; x++) for (let y = top; y < h; y++)
      s.set(x, y, y === top ? St[5] : x === x0 ? St[lit ? 4 : 3] : x === x0 + 4 ? St[1] : (y & 3) === 0 ? St[2] : St[3]);
    for (let a = 0; a < 7; a++) { const t = Math.PI * (1 - a / 12), x = Math.round(10 + Math.cos(t) * 6.5), y = Math.round(9 - Math.sin(t) * 6); s.set(x, y, St[4]); s.set(x, y + 1, St[2]); }
    for (const [vx, vy] of [[3, 3], [4, 2]]) s.set(vx, vy, P.willow[4]);
    windowG(s, 3, 9, 1, 2);
    for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.35));
    return s; });
}
// the great keep: a tall square tower over everything, lit west face, mid south face, shaded east shoulder, its crown
// broken in steps, witch-lit lancets, ivy up the west, the black banner on the highest stub
function greatKeep() {
  return memo("gkeep", () => { const w = 36, h = 80, s = new Spr(w, h, 18, h - 1), St = P.stone, WL = 8, EL = 29;
    const tops = [9, 9, 8, 8, 8, 8, 8, 9, 9, 10, 10, 12, 12, 15, 15, 18, 18, 18, 16, 16, 13, 13, 11, 11, 11, 12, 12, 14, 17, 20, 20, 22, 22, 24, 24, 24];
    for (let x = 0; x < w; x++) { const t = tops[x];
      for (let y = t; y < h; y++) { let c;
        if (y === t) c = hash(x, 2, 991) > 0.5 ? P.willow[4] : St[5];
        else if (x < WL) c = x === WL - 1 ? St[5] : ((y & 3) === 0 && hash(x >> 1, y, 992) > 0.4) ? St[3] : St[4];
        else if (x >= EL) c = x === EL ? St[2] : ((y & 3) === 0 && hash(x >> 1, y, 993) > 0.4) ? St[0] : St[1];
        else c = ((y & 3) === 0 && hash(x >> 1, y, 994) > 0.35) ? St[2] : (x === WL || x === EL - 1) ? St[4] : St[3];
        s.set(x, y, c); } }
    for (let x = 2; x < w - 2; x++) { const t = tops[x]; if (t > 14) continue; for (let k = 1; k <= 2; k++) s.set(x, t + k, k === 2 ? P.peat[2] : P.peat[0]); }   // the gutted top: dark within
    for (const [wx, wy, ww, wh] of [[14, 26, 2, 5], [21, 30, 1, 4], [12, 44, 1, 4], [20, 46, 2, 5], [16, 60, 1, 3], [3, 38, 1, 4], [32, 42, 1, 3]]) windowG(s, wx, wy, ww, wh);
    for (let y = 66; y < h; y++) for (let x = 15; x < 21; x++) if (y > 67 || (x > 15 && x < 20)) s.set(x, y, y < 69 ? [40, 34, 38] : [18, 16, 20]);   // the door, black within
    for (let y = 20; y < 62; y++) if (hash(y, 1, 995) > 0.35) { s.set(0, y, P.willow[3]); if (hash(y, 2, 995) > 0.5) s.set(1, y, P.willow[2]); if (y > 40 && hash(y, 3, 995) > 0.6) s.set(2, y, P.willow[3]); }
    const px = 4; for (let y = 0; y < 10; y++) s.set(px, y, P.bark[2]);
    for (let y = 1; y < 7; y++) for (let x = px + 1; x < px + 8 - (y > 4 ? (x & 1) : 0); x++) s.set(x, y, y === 1 ? [52, 46, 54] : [28, 24, 30]);
    s.set(px + 3, 3, P.bone[5]); s.set(px + 4, 4, P.bone[3]);
    for (let x = 0; x < w; x++) for (let y = h - 3; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.35));
    return s; });
}
// a dead town house: a roofless shell (gables, the dark inside, a broken front) or, now and then, one still roofed with a
// witch-lit window
function shell(seed, roofed) {
  return memo(`sh${seed}${roofed}`, () => { const w = 12 + (seed % 3), h = 13, fw = h - 6, s = new Spr(w, h, w >> 1, h - 1), St = P.stone, Sl = P.slate;
    if (roofed) { for (let y = 1; y < fw; y++) for (let x = 0; x < w; x++) s.set(x, y, y === 1 ? Sl[3] : x === 0 ? Sl[3] : x === w - 1 ? Sl[0] : y === fw - 1 ? Sl[0] : (y & 1) ? Sl[2] : Sl[1]); }
    else { const rb = 2 + (seed % 4);
      for (let x = 2; x < w - 2; x++) { s.set(x, 3, St[4]); for (let y = 4; y < fw; y++) s.set(x, y, hash(x, y, seed + 51) > 0.82 ? St[2] : y < 5 ? P.peat[1] : P.peat[2]); }
      for (let x = 0; x < 2; x++) for (let y = 1 + x; y < fw; y++) s.set(x, y, x ? St[3] : St[4]);
      for (let x = w - 2; x < w; x++) for (let y = rb; y < fw; y++) s.set(x, y, x === w - 1 ? St[1] : St[2]); }
    for (let x = 0; x < w; x++) { const t = roofed ? fw : fw + (hash(x >> 1, 1, seed + 52) > 0.55 ? 1 : 0) + (x > w * 0.4 && x < w * 0.75 && seed % 2 ? 2 : 0);
      for (let y = t; y < h; y++) s.set(x, y, y === t && !roofed ? St[4] : x === 0 ? St[4] : x === w - 1 ? St[1] : (y & 3) === 1 && hash(x >> 1, y, seed + 53) > 0.5 ? St[2] : St[3]); }
    for (let y = h - 4; y < h; y++) s.set(w >> 1, y, [24, 22, 26]);
    if (roofed) windowG(s, 2, fw + 2, 1, 2); else s.set(2, fw + 2, [30, 28, 32]);
    for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.35));
    return s; });
}
function brazier() { return memo("braz", () => { const s = new Spr(5, 7, 2, 6); for (let y = 3; y < 7; y++) s.set(2, y, P.bark[1]); s.set(1, 6, P.bark[1]); s.set(3, 6, P.bark[0]);
  for (let x = 0; x < 5; x++) s.set(x, 2, x < 2 ? P.stone[3] : P.stone[1]); windowG(s, 1, 0, 3, 2); return s; }); }
// the Dead Weir's gutted mill: stone walls, half its slate roof fallen in, the broken wheel on its east side
function mill() {
  return memo("mill", () => { const w = 26, h = 22, s = new Spr(w, h, 11, h - 1), St = P.stone, Sl = P.slate;
    for (let y = 9; y < h; y++) for (let x = 0; x < 20; x++) s.set(x, y, y === 9 ? St[1] : x === 0 ? St[4] : x > 17 ? St[1] : (y & 3) === 1 && hash(x >> 1, y, 871) > 0.4 ? St[2] : St[3]);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 12; x++) if (x <= 11 - Math.max(0, y - 6) * 0) s.set(x, y, x === 0 ? Sl[3] : y === 8 ? Sl[0] : y === 3 ? Sl[3] : y < 3 ? Sl[2] : Sl[1]);   // the roof's west half still on
    for (let y = 3; y < 9; y++) for (let x = 12; x < 20; x++) s.set(x, y, y === 3 ? St[4] : y < 5 ? P.peat[0] : P.peat[1]);   // fallen in: the dark inside
    for (const [rx, ry] of [[12, 1], [13, 2], [14, 2], [15, 3]]) s.set(rx, ry, P.bark[1]);                              // a bare rafter
    for (let y = 12; y < 15; y++) { s.c[y * w + 4] = null; s.c[y * w + 5] = null; } windowAt(s, 13, 12, 2, 2, 0.7);
    for (let y = 18; y < h; y++) s.set(9, y, P.bark[0]);
    for (let a = 0; a < 20; a++) { if (a > 14 && a < 18) continue; const t = a / 20 * 6.283, x = Math.round(22 + Math.cos(t) * 3.2), y = Math.round(15 + Math.sin(t) * 4.5); s.set(x, y, a % 3 ? P.bark[2] : P.bark[0]); }
    s.set(22, 15, P.bark[1]); s.set(22, 13, P.bark[1]); s.set(21, 16, P.bark[1]);
    for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [46, 52, 44], 0.4));
    return s; });
}

// ---------- the bake ----------
const CACHE = {};
function bake(sunId) {
  const S = SUNS[sunId] || SUNS.noon;
  const F = fields(), { Hf, kind, rs, rd, road, D, bar, lane, QI, QO } = F, N = W * H;
  const water = new Uint8Array(N); for (let i = 0; i < N; i++) water[i] = kind[i] ? 1 : 0;
  const land = new Uint8Array(N); for (let i = 0; i < N; i++) land[i] = kind[i] ? 0 : 1;
  const dW = dist(water), dL = dist(land);
  const sea = new Uint8Array(N); for (let i = 0; i < N; i++) sea[i] = kind[i] === 3 ? 1 : 0;
  const dS = dist(sea);
  const img = new Float32Array(N * 3);
  const put = (i, c) => { img[i * 3] = c[0]; img[i * 3 + 1] = c[1]; img[i * 3 + 2] = c[2]; };
  const lit = new Float32Array(N);
  const reedy = new Float32Array(N);
  // ---- the ground ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, h = Hf[i];
    const gx = (Hf[i + (x < W - 1 ? 1 : 0)] - Hf[i - (x > 0 ? 1 : 0)]) * 0.5, gy = (Hf[i + (y < H - 1 ? W : 0)] - Hf[i - (y > 0 ? W : 0)]) * 0.5;
    const n = norm3([-gx * 1.4, -gy * 1.4, 1]), r = (n[0] * S.L[0] + n[1] * S.L[1] + n[2] * S.L[2]) / S.L[2];
    lit[i] = r;
    if (kind[i]) continue;
    const relief = clamp((r - 1) * (S.cast ? 1.1 : 2.2), -2.4, 1.6);
    const delta = clamp((470 - x) / 380) * clamp((600 - y * 0.4) / 400 + 0.4);    // how much delta (reed) vs true fen
    const wet = clamp(1 - dW[i] / 26);
    const t2 = QI[i] < 4, t1 = QO[i] < 3, downs = t1 || t2 ? 1 : 0, scarp = false;
    // the rock's faces (the rock rule): a mid south face under each plateau's edge with a lit lip and a dark foot, the
    // east shoulder shaded, the west side lit; nothing pointing at the camera
    let face = 0, fk = 0, fn = 0, side = 0;
    if (!road[i] && !lane[i]) {
      if (!t2) for (let k = 1; k <= 12 && y - k >= 0; k++) if (QI[i - k * W] < 4) { face = 2; fk = k; fn = 12; break; }
      if (!face && !t1) for (let k = 1; k <= 8 && y - k >= 0; k++) if (QO[i - k * W] < 3) { face = 1; fk = k; fn = 8; break; }
      if (face) { const Q = face === 2 ? QI : QO, lim = face === 2 ? 4 : 3, e = i - fk * W;
        if (x > 3 && Q[e - 4] >= lim) side = -1; else if (x < W - 4 && Q[e + 4] >= lim) side = 1; }
      else if (!t1 && !t2) for (let k = 1; k <= 3; k++) { if (x - k >= 0 && QO[i - k] < 3) { face = 3; side = 1; break; } if (x + k < W && QO[i + k] < 3) { face = 3; side = -1; break; } }
    }
    const lq = lawnQ(x, y), sd = Math.min(...STOPS.map(([sx, sy]) => Math.hypot(sx - x, sy - y) - STOP_R - 1 - (vnoise(x * 0.07, y * 0.07, 170) - 0.5) * 22 - (vnoise(x * 0.2, y * 0.2, 172) - 0.5) * 6));
    let c;
    if (face) {
      const St = P.stone, sh = side === 1 ? -1.3 : side === -1 ? 0.9 : 0;
      let t = 2.3 + sh + (hash(x >> 1, y, 972) - 0.5) * 0.7 + ((x * 7 + (y >> 2) * 3) % 11 === 0 ? -0.9 : 0);
      if (face < 3 && fk === 1) t = 4.6 + sh * 0.4; else if (face < 3 && fk === 2) t = 3.6 + sh * 0.5;
      if (face < 3 && fk >= fn - 1) t -= 1.3;
      c = pick(St, t, x, y); if (face < 3 && fk >= fn - 1 && hash(x, y, 973) > 0.6) c = P.willow[2];
    } else if (inWard(x, y) && !road[i] && inPoly(INNER, x, y) === false && inPoly(OUTER, x, y)) {   // the outer ward: dust, rubble, grey grass
      const r = hash(x >> 1, y >> 1, 944); c = r > 0.93 ? P.stone[hash(x, y, 945) > 0.5 ? 3 : 1] : r > 0.86 ? P.fen[3] : pickG(P.bone, 3.0 + relief * 0.6 + (fbm(x * 0.05, y * 0.05, 946) - 0.5) * 1.2, x, y);
    } else if (inWard(x, y) && !road[i]) {   // Dusthold's ward: cracked flags under grey dust, grass in the joints
      const fr = y >> 1, fc = Math.floor((x + (fr & 1) * 3) / 6), cell = hash(fc, fr, 941), j = (x + (fr & 1) * 3) % 6 === 0 || (y & 1) === 0 && cell > 0.6;
      c = j ? (hash(x, y, 942) > 0.6 ? P.fen[3] : P.road[1]) : cell > 0.88 ? P.fen[4] : pick(P.bone, 2.2 + (cell - 0.5) * 1.4 + relief * 0.4, x, y);
    } else if (road[i]) { // the causeway: cobbles in a 3 x 2 bond, a lit line on the north-west edge, a shaded one on the south-east
      const ry = y >> 1, lx = (x + (ry & 1) * 2) % 3, cell = hash(Math.floor((x + (ry & 1) * 2) / 3), ry, 62);
      const nw = !road[i - W] || !road[i - 1], se = !road[i + W] || !road[i + 1];
      if (nw) c = P.road[5];
      else if (se) c = mix(P.road[0], INK, 0.35);
      else if ((y & 1) && (lx === 2 || cell > 0.75)) c = P.road[1];
      else c = P.road[clamp(Math.round(3 + (cell - 0.5) * 1.4 + ((y & 1) ? 0 : 0.4) + relief * 0.3), 2, 4)];
    } else if (bar[i]) {   // a bar: lit rim on the north-west, a wet dark edge on the south-east, gravel with stones, sedge on its crown
      const wN = kind[i - W], wW = kind[i - 1], wS = kind[i + W], wE = kind[i + 1];
      if (wS || (wE && !wN)) c = (x + y) & 1 ? P.mud[1] : P.mud[2];
      else if (wN || wW) c = P.mud[5];
      else if (bar[i] === 2) c = bar[i - W] === 2 ? P.sedge[hash(x, y, 183) > 0.5 ? 4 : 3] : P.sedge[2];
      else { const h = hash(x, y, 182); c = h > 0.86 ? P.stone[4] : h > 0.78 ? P.mud[2] : P.mud[(x + 2 * y) % 3 ? 4 : 3]; }
    } else if (lane[i]) { c = !lane[i - W] || !lane[i - 1] ? P.mud[5] : !lane[i + W] || !lane[i + 1] ? mix(P.mud[2], INK, 0.2) : P.mud[4];   // the hamlet's lane
    } else if (dS[i] < 10 + vnoise(x * 0.05, y * 0.05, 71) * 10) { // the drowned shore: silt and mud flats, a little salt grass
      const t = 1.6 + dS[i] * 0.14 + (vnoise(x * 0.12, y * 0.3, 72) - 0.5) * 1.6 + relief * 0.4;
      c = dS[i] > 9 && vnoise(x * 0.08, y * 0.08, 73) > 0.5 ? pickG(P.sedge, t, x, y) : pickG(P.mud, t, x, y);
    } else if (downs > 0.5) { // the rock's top outside the walls: pale dust and grey grass, rubble
      const r = hash(x >> 1, y >> 1, 947); c = r > 0.9 ? P.stone[3] : mix(pickG(P.bone, 2.0 + relief * 0.8 + (fbm(x * 0.04, y * 0.04, 948) - 0.5) * 1.6, x, y), pickG(P.downs, 2.4 + relief, x, y), smoothstep(0.55, 0.75, fbm(x * 0.03, y * 0.03, 949)) * 0.6);
    } else if (false) {
      const b = fbm(x * 0.02, y * 0.026, 81) + (vnoise(x * 0.25, y * 0.25, 84) - 0.5) * 0.1, he = fbm(x * 0.03, y * 0.03, 82) + (vnoise(x * 0.25, y * 0.25, 85) - 0.5) * 0.1;
      const t = 3 + relief * 1.3 + (fbm(x * 0.03, y * 0.03, 83) - 0.5) * 1.6;
      const br = smoothstep(0.5, 0.64, b) * (vnoise(x * 0.12, y * 0.12, 88) > 0.3 ? 1 : 0.4), hm = smoothstep(0.6, 0.74, he) * 0.6;
      c = mix(mix(pickG(P.downs, t, x, y), pickG(P.heather, t * 0.7 + 0.6, x, y), hm), pickG(P.rust, t + 0.6, x, y), br);
    } else if (scarp) { // the down's north-west scarp: a lit rim, a mid face, a dark foot
      c = D[i] > 0.225 ? P.stone[4] : D[i] < 0.16 ? mix(P.stone[0], INK, 0.2) : hash(x >> 2, y, 971) > 0.75 ? P.stone[1] : P.stone[2];   // Dusthold's rock: a lit lip, a grey face, a dark foot
    } else if (lq < 1) { // the resting place: one calm tone of open fen, relief only
      c = lq > 0.8 && bay(x, y) < (lq - 0.8) * 5 ? P.fen[2] : P.fen[clamp(Math.round(3 + relief * 0.8), 2, 4)];
    } else {
      // reed ground: dense in the delta, in beds round the water in the fen
      const rn = fbm(x * 0.022, y * 0.03, 91);
      const cr = crownAt(x, y);
      const rv = -cr * 3 + rn * 0.9 + wet * 0.45 * (vnoise(x * 0.03, y * 0.03, 94) > 0.4 ? 1 : 0.3) + delta * 0.5 + (vnoise(x * 0.12, y * 0.12, 95) - 0.5) * 0.25 - 1.0 - downs - (D[i] > 0.17 ? 1 : 0);
      const stopClear = sd < 6 || lq < 1.3 || clearAt(x, y, -10) || Math.hypot(x - HAMLET.x, y - HAMLET.y) < 52 || Math.hypot(x - ABBEY.x, y - ABBEY.y) < 60;
      reedy[i] = stopClear ? 0 : rv;
      if (rv > 0 && !stopClear) {
        // reed texture: vertical strokes, ochre heads, green at the foot near water, a shadow row at the bed's south edge
        const col = hash(x, 0, 92), strk = hash(x, Math.floor((y + col * 7) / 4), 93) * 0.5 + 0.25;
        const ramp = wet > 0.75 && strk < 0.35 ? P.reedG : P.reed;
        let t = (ramp.length - 1) * (0.42 + 0.3 * strk) + relief * 0.6 + (rv < 0.05 ? 0.5 : 0) + (fbm(x * 0.04, y * 0.04, 96) - 0.5) * 1.5;
        if ((x + (y >> 2)) % 4 === 0 && strk > 0.4) t -= 0.9;
        c = pickG(ramp, t, x, y);
      } else {
        const oc = fbm(x * 0.008, y * 0.011, 101) + (vnoise(x * 0.3, y * 0.3, 106) - 0.5) * 0.12;
        const ft = 3.2 + relief + (fbm(x * 0.025, y * 0.03, 103) - 0.5) * 1.6 - wet * 1.2;
        const am = smoothstep(0.5, 0.7, oc) * 0.85, wm = smoothstep(0.4, 0.8, wet);
        c = mix(mix(pickG(P.fen, ft, x, y), pickG(P.sedge, ft, x, y), wm), pickG(P.ochre, ft - 0.2, x, y), am);
        if (delta > 0.35 && wet < 0.5) c = mix(c, pickG(P.fen, ft + 1, x, y), clamp((delta - 0.35) * 2) * 0.5 * (1 - am));   // the delta's greener wet meadow
        const rp = fbm(x * 0.03, y * 0.04, 108);
        const rustAt = clamp(1 - Math.hypot(x - 700, y - 330) / 200) * 1.4;   // deer grass turning east of the grave-rows
        if (rustAt > 0) c = mix(c, pickG(P.rust, 2.6 + relief, x, y), smoothstep(0.6, 0.7, rp) * 0.55 * clamp(rustAt));   // deer grass turning
        if (dW[i] < 2.5 && vnoise(x * 0.06, y * 0.06, 110) > 0.55) c = mix(c, pickG(P.ochre, 3.5 + relief, x, y), 0.6);   // a pale sedge rim round the water
        if (D[i] > 0.17) c = mix(c, pickG(P.downs, 2.6 + relief, x, y), 0.6);   // the rock's foot
        if (cr > 0) c = mix(c, pickG(P.downs, 3.4 + relief * 1.2 + (fbm(x * 0.02, y * 0.025, 921) - 0.5) * 1.4, x, y), cr * 0.85);   // the Crownlands' open grass
      }
    }
    { const dsp = Math.hypot(x - SPRING[0], y - SPRING[1]) + (vnoise(x * 0.3, y * 0.3, 191) - 0.5) * 5, dse = Math.hypot(x - SEEP[0], (y - SEEP[1]) * 1.3) + (vnoise(x * 0.3, y * 0.3, 192) - 0.5) * 5;
      if (dsp < 12 && !road[i]) c = dsp < 8 ? FLUSH[1] : FLUSH[0];               // the spring's wet green patch
      if (dse < 13 && !road[i]) c = dse < 8 ? FLUSH[1] : FLUSH[0]; }   // the seep: a wet green flush, standing water at its heart
    { const bl = blightAt(x, y);   // the dust: the fen dead and grey round the dead king's seat
      if (bl > 0.1 && !road[i] && !bar[i] && !lane[i] && !inWard(x, y)) c = mix(c, pickG(P.bone, 1.8 + relief * 0.9 + (fbm(x * 0.03, y * 0.03, 931) - 0.5) * 1.6, x, y), smoothstep(0.1, 0.5, bl) * 0.72); }
    if (sd < 0 && !road[i]) {   // a stop: the ground trampled to bare mud in drifts, worn grass between, a ragged edge
      const bare = vnoise(x * 0.06, y * 0.06, 171) - sd * 0.02;
      c = mix(c, bare > 0.62 ? P.mud[3] : P.mud[4], bare > 0.45 ? 0.6 : 0.32);
      if (sd > -2 && bay(x, y) < 0.5) c = mix(c, P.mud[3], 0.2);
    }
    put(i, c);
  }
  // reed beds stand up: a dark foot on their south edge, pale seed heads along the north edge
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || road[i]) continue;
    if (reedy[i] > 0 && reedy[i + W] <= 0 && !kind[i + W]) put(i, mix([img[i * 3], img[i * 3 + 1], img[i * 3 + 2]], INK, 0.45));
    else if (reedy[i] > 0 && reedy[i - W] <= 0 && hash(x, y, 111) > 0.4) put(i, P.reed[6]);
  }
  // the crofts behind the weir hamlet's houses: vegetable rows, a wattle fence round each, running back from the house
  for (const [gx, gy, gw, gh] of CROFTS)
    for (let y = gy; y < gy + gh; y++) for (let x = gx; x < gx + gw; x++) { const i = y * W + x; if (kind[i] || road[i]) continue;
      const edge = x === gx || y === gy || x === gx + gw - 1 || y === gy + gh - 1;
      put(i, edge ? (y === gy + gh - 1 || x === gx + gw - 1 ? P.bark[1] : P.bark[3]) : (y - gy) % 2 ? P.mud[2] : P.fen[5]); }
  // ---- the water: flat stepped bands (edge line, shallows, mid, deep, deepest), a 2-px ordered dither at each join ----
  const chanM = new Uint8Array(N); for (let i = 0; i < N; i++) chanM[i] = kind[i] === 2 ? 1 : 0;
  const dC = dist(chanM);
  const BANDS = {
    1: { cut: [1.2, 3.5, 7, 12], col: [[118, 138, 122], P.fenW[5], P.fenW[3], P.fenW[2], P.fenW[1]] },
    2: { cut: [1.2, 3, 5.5, 9], col: [[124, 142, 124], P.chan[4], P.chan[3], P.chan[2], P.chan[1]] },
    3: { cut: [1.5, 6, 14, 26], col: [[178, 188, 176], P.sea[6], P.sea[4], P.sea[3], P.sea[1]] },
  };
  const band = (B, d, x, y) => { const dd = d + (vnoise(x * 0.08, y * 0.08, 160) - 0.5) * 1.8; let k = 0;
    while (k < 4 && dd >= B.cut[k]) k++;
    if (k > 0 && dd - B.cut[k - 1] < 1 && bay(x, y) < 0.5) k--;   // the join's dither, at most two pixels
    return B.col[k]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = kind[i]; if (!k) continue;
    const d = dL[i]; let c;
    if (k === 2 && dS[i] < 24) c = band(BANDS[3], d + 3, x, y);                 // a branch running out into the sea
    else c = band(BANDS[k], d, x, y);
    if (k === 3 && dC[i] < 26 && d > 2 && d < 20) {                              // the mouths' bars and shoals
      const v = vnoise(x * 0.06, y * 0.11, 175) + (1 - dC[i] / 26) * 0.3;
      if (v > 0.72) c = P.mud[4]; else if (v > 0.6) c = P.mud[3];
    }
    // bank faces: land just north of the water shows a cut peat face, the pale edge line below it
    const up1 = y > 0 && !kind[i - W], up2 = y > 1 && !kind[i - 2 * W];
    if (k !== 3 && up1) c = road[i - W] ? P.stone[1] : P.bank[2];
    else if (k !== 3 && up2 && kind[i - W]) c = BANDS[k].col[0];
    put(i, c);
  }
  // lily pads round the Reedmaze's mere and the bigger pools
  { const R = rng(151); for (let k = 0; k < 900; k++) { const x = R() * W | 0, y = R() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 9 || reedy[i] > 0) continue; if (vnoise(x * 0.06, y * 0.06, 152) < 0.55) continue;
    put(i, R() > 0.5 ? P.willowA[4] : P.willow[3]); if (x + 1 < W && kind[i + 1] === 1) put(i + 1, P.willow[2]); } }
  // ---- the causeway's ditch: a 2-px dark wet line beside it on the fen stretches ----
  { const dR = dist(road);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
      if (road[i] || kind[i] || dR[i] > 2.2 || D[i] > 0.17) continue;
      if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 8)) continue;
      put(i, dR[i] < 1.2 ? mix(P.fenW[1], P.peat[1], 0.4) : P.fenW[2]); } }
  // ---- the bridge over the Cairn Water: 20 long, 2 px wider than the road each side, pale parapets, abutments, the arch's shadow ----
  for (const [BX, BY, HLb] of BRIDGES) { let bx = 0, by = 0, nb = 0; for (let i = 0; i < N; i++) if (road[i] >= 3 && Math.abs(i % W - BX) < 30 && Math.abs(((i / W) | 0) - BY) < 30) { bx += i % W; by += (i / W) | 0; nb++; }
    if (nb) { bx /= nb; by /= nb;
      const sp = smooth(ROAD, 10); let best = 1e9, tx = 1, ty = 0;
      for (let k = 0; k < sp.length - 1; k++) { const dd = Math.hypot(sp[k][0] - bx, sp[k][1] - by); if (dd < best) { best = dd; const l = Math.hypot(sp[k + 1][0] - sp[k][0], sp[k + 1][1] - sp[k][1]) || 1; tx = (sp[k + 1][0] - sp[k][0]) / l; ty = (sp[k + 1][1] - sp[k][1]) / l; } }
      let nx = -ty, ny = tx; if (ny < 0) { nx = -nx; ny = -ny; }                 // the normal pointing south
      const HL = HLb, HW = 8;
      for (let y = Math.floor(by - 22); y <= by + 22; y++) for (let x = Math.floor(bx - 22); x <= bx + 22; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x;
        const u = (x + 0.5 - bx) * tx + (y + 0.5 - by) * ty, v = (x + 0.5 - bx) * nx + (y + 0.5 - by) * ny;
        if (Math.abs(u) <= HL && Math.abs(v) <= HW) {
          const av = Math.abs(v), cell = hash(Math.floor(u / 3), Math.floor(v / 2), 63);
          const row = Math.floor(v + 40), mortar = (row & 1) && Math.floor(u + 40 + ((row >> 1) & 1) * 1.5) % 3 === 0;
          put(i, av > HW - 0.8 ? mix(P.stone[1], INK, 0.4) : av > HW - 2 ? (v < 0 ? P.stone[5] : P.stone[4]) : av > HW - 3 ? P.road[1]
            : mortar || ((row & 1) && cell > 0.8) ? P.road[1] : P.road[clamp(Math.round(3 + (cell - 0.5) * 1.4 + ((row & 1) ? 0 : 0.4)), 2, 4)]);
        } else if (Math.abs(u) <= HL + 4 && Math.abs(u) > HL && Math.abs(v) <= HW + 2) {   // abutment blocks on the banks
          put(i, Math.abs(u) > HL + 3 || Math.abs(v) > HW + 1 ? mix(P.stone[1], INK, 0.3) : v < -HW + 2 ? P.stone[4] : P.stone[2]);
        } else if (v > HW && v <= HW + 3 && Math.abs(u) <= HL && kind[i]) {          // the south face over the water, the arch in it
          put(i, Math.abs(u) < 6 - (v - HW) * 0.5 && v > HW + 0.5 ? mix(P.bank[0], INK, 0.3) : P.stone[1]);
        } else if (kind[i] && v > HW + 3 && v < HW + 9 && Math.abs(u - 3) < 7 - (v - HW - 3) * 0.6) {   // the arch's dark shadow on the water, south-east
          put(i, mix([img[i * 3], img[i * 3 + 1], img[i * 3 + 2]], P.fenW[0], 0.88));
        }
      } } }
  // ---- the Dead Weir: a stone sill across the Wend's outlet, its lit top, its wet dark downstream face ----
  { const { x: wx, y: wy, ux, uy, hl } = WEIR;
    for (let y = wy - 20; y <= wy + 20; y++) for (let x = wx - 20; x <= wx + 20; x++) { const i = y * W + x, u = (x + 0.5 - wx) * ux + (y + 0.5 - wy) * uy, v = -(x + 0.5 - wx) * uy + (y + 0.5 - wy) * ux;
      if (Math.abs(v) > hl || u < -2 || u > 2.2) continue; if (!kind[i] && Math.abs(v) < hl - 4) continue;
      put(i, u < -0.8 ? P.stone[4] : u < 0.8 ? (hash(x, y, 951) > 0.7 ? P.stone[2] : P.stone[3]) : mix(P.stone[1], P.fenW[1], 0.4)); } }
  // ---- relief shade at the cast sun (the downs throw a long shadow east) ----
  const shadow = new Uint8Array(N);
  if (S.cast) {
    const dx = -S.fall[0], dy = -S.fall[1], tanE = 0.55;   // a low sun, but the rock's shadow kept a short band
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, h0 = Hf[i];
      for (let k = 2; k < 70; k += 2) { const sx = Math.round(x + dx * k), sy = Math.round(y + dy * k); if (sx < 0 || sy < 0 || sx >= W || sy >= H) break;
        if (Hf[sy * W + sx] > h0 + k * tanE) { shadow[i] = 1; break; } }
      if (lit[i] < 0.35 && crownAt(x, y) < 0.02 && blightAt(x, y) < 0.3) shadow[i] = 1;
    }
  }
  // ---- the sprites ----
  const items = [], R = rng(1234);
  const free = (x, y, r = 8) => { if (x < 2 || y < 4 || x > W - 2 || y > H + 6) return false; const i = (Math.min(H - 1, y) | 0) * W + (x | 0);
    if (kind[i] || road[i]) return false; if (dW[i] < 2) return false;
    for (let oy = -14; oy <= 0; oy += 2) for (let ox = -7; ox <= 7; ox += 2) { const xx = (x | 0) + ox, yy = Math.min(H - 1, y | 0) + oy; if (xx >= 0 && yy >= 0 && xx < W && (lane[yy * W + xx] || road[yy * W + xx])) return false; }
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + r)) return false; if (lawnQ(x, y) < 1.15 || clearAt(x, y, r)) return false; return true; };
  const add = (s, x, y, o = {}) => items.push({ s, x: Math.round(x), y: Math.round(y), ...o });
  // the willow carr: massed crowns packed on a jittered grid, so the canopy closes and only dark gaps show
  for (let gy = -4; gy < H + 12; gy += 4) for (let gx = (gy / 4) % 2 ? 3 : 0; gx < W + 6; gx += 6) {
    const x = gx + (R() - 0.5) * 4, y = gy + (R() - 0.5) * 3, wd = woodD(x, y);
    if (wd < 0.55 || Hf[(clamp(y, 0, H - 1) | 0) * W + (clamp(x, 0, W - 1) | 0)] > 9) continue;
    if (!free(x, y, 4) || Math.hypot(x - HAMLET.x, y - HAMLET.y) < 54) continue;
    if (wd < 0.62 && R() < 0.5) continue;                                      // a ragged edge
    const r = R(), seed = (R() * 12) | 0;
    add(crownAt(x, y) > 0.5 ? (r < 0.75 ? alder(seed + (R() < 0.5 ? 20 : 0)) : birch(seed % 6)) : r < 0.4 ? willow(seed, R() < 0.15) : r < 0.86 ? alder(seed + (R() < 0.5 ? 20 : 0)) : r < 0.93 ? deadTree(seed) : birch(seed % 6), x, y, { tree: 1 });
  }
  // the wood floor: dark under the canopy, only where a wood tree really stands
  { const under = new Uint8Array(N);
    for (const it of items) if (it.tree) for (let yy = -9; yy <= 1; yy++) for (let xx = -6; xx <= 6; xx++) { const px = it.x + xx, py = it.y + yy; if (px >= 0 && py >= 0 && px < W && py < H && xx * xx / 36 + (yy + 4) ** 2 / 30 < 1) under[py * W + px] = 1; }
    for (let i = 0; i < N; i++) if (under[i] && !kind[i] && !road[i]) { img[i * 3] *= 0.6; img[i * 3 + 1] *= 0.64; img[i * 3 + 2] *= 0.66; } }
  // reed tufts on the pools' edges, sedge clumps across the open fen
  for (let k = 0; k < 5000; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] || road[i] || lane[i] || lane[Math.min(N - 1, i + 3)] || lane[Math.max(0, i - 3)] || lane[Math.max(0, i - 3 * W)] || lane[Math.min(N - 1, i + 2 * W)] || D[i] > 0.17 || lawnQ(x, y) < 1.15 || clearAt(x, y, 4) || STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 8)) continue;
    const nearR = road[Math.min(N - 1, i + 3)] || road[Math.max(0, i - 3)] || road[Math.max(0, i - 4 * W)] || road[Math.max(0, i - 4 * W + 3)] || road[Math.max(0, i - 4 * W - 3)] || road[Math.min(N - 1, i + 2 * W)] || road[Math.min(N - 1, i + 2 * W + 3)] || road[Math.min(N - 1, i + 2 * W - 3)];   // a tuft's blades would lie on the causeway
    if (dW[i] < 5 && x > 300 && R() < 0.15) { const t = tuft((R() * 8) | 0, true); if (!nearR) add(t, x, y); }
    else if (x > 360 && reedy[i] <= 0 && R() < 0.03) { const t = tuft((R() * 8) | 0, false); if (!nearR) add(t, x, y); }
  }
  // loose trees: willows on the channel banks in the delta, dead trees standing in the fen
  for (let k = 0; k < 900; k++) {
    const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0); if (!free(x, y, 6)) continue;
    if (items.some((it) => Math.abs(it.x - x) < 9 && Math.abs(it.y - y) < 6)) continue;
    const dl = x < 300 && crownAt(x, y) < 0.5;
    if (dW[i] < 7 && R() < (dl ? 0.12 : 0.025)) add(R() < (dl ? 0.6 : 0.3) ? willow((R() * 12) | 0, R() < 0.4) : deadTree((R() * 12) | 0), x, y, { tree: 1 });
    else if (x > 300 && Hf[i] < 6 && R() < 0.01) add(deadTree((R() * 12) | 0, 0.8 + R() * 0.4), x, y, { tree: 1 });
  }
  // dead trees drowned in the pools and the Heart's shallows
  for (let k = 0; k < 400; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 12 || x < 280) continue; if (R() < 0.85) continue; add(deadTree((R() * 12) | 0, 0.9), x, y, { wet: 1 }); }
  // ---- Dusthold, the dead king's seat: towers at the corners, curtain walls broken in steps, the throne hall against the
  // north wall, the keep in the north-east corner, the gatehouse in the south wall, a breach spilling blocks down the rock ----
  const wall = (pts, sd) => { const o = wallPiece(pts, sd); add(o, o.wx, o.wy); };
  const run = (A, B, h, brk, sd) => wall(wallRun(A, B, h, brk), sd);
  // the inner (upper) ward: tall curtain walls broken in steps, towers of different heights, the great keep, the throne hall
  run([408, 225], [476, 218], 18, [[0.55, 0.8, 6]], 901); run([476, 218], [548, 223], 18, [[0.2, 0.36, 4]], 905);
  run([559, 232], [574, 264], 16, [], 906); run([574, 264], [565, 298], 16, [[0.3, 0.8, 9]], 903);
  run([557, 302], [492, 305], 15, [[0.4, 0.62, 7]], 904); run([448, 307], [412, 308], 15, [], 907);
  run([400, 300], [392, 268], 16, [[0.3, 0.6, 6]], 902); run([392, 268], [399, 234], 16, [], 908);
  add(throneHall(), 476, 270);
  add(greatKeep(), KEEP.x, KEEP.y);
  add(tower(1, 18, 54, 1, 1), 401, 231); add(tower(4, 16, 44, 1, 0), 556, 229); add(tower(5, 16, 34, 1, 0), 575, 268);
  add(tower(3, 18, 48, 1, 1), 565, 307); add(tower(2, 16, 40, 1, 0), 405, 312); add(tower(6, 14, 30, 1, 0), 392, 271);
  add(tower(7, 14, 44, 1, 1), 457, 310); add(tower(8, 14, 50, 1, 0), 484, 309);                              // the inner gate's two towers
  // the outer (lower) ward: a lower wall, broken right down on the south-east, its own gatehouse and towers
  run([373, 302], [374, 346], 10, [[0.4, 0.7, 5]], 911); run([378, 351], [426, 363], 10, [[0.5, 0.75, 4]], 912);
  run([454, 361], [500, 354], 10, [], 913); run([500, 354], [576, 348], 10, [[0.15, 0.7, 10]], 914);
  run([582, 344], [591, 318], 10, [[0.3, 0.6, 4]], 915); run([589, 312], [568, 303], 9, [], 916);
  add(tower(11, 14, 28, 1, 0), 372, 300); add(tower(12, 14, 24, 1, 1), 375, 353); add(tower(13, 14, 30, 1, 1), 592, 318); add(tower(14, 14, 22, 1, 0), 580, 351);
  add(gatehouse(), GATE2.x, GATE2.y + 2);
  add(brazier(), 420, 371); add(brazier(), 460, 368);
  for (const [dx, dy, sd, b] of [[516, 364, 81, 0.8], [530, 369, 82, 0.6], [544, 362, 83, 0.6], [524, 377, 84, 0.45], [552, 372, 85, 0.5], [538, 381, 86, 0.4]]) add(cairn(sd, b), dx, dy);   // the breach's fallen blocks
  // the grave-rows: a field of ranks east of the rock, the necromancers' harvest
  for (let r = 0; r < 8; r++) for (let k = 0; k < 14; k++) { const x = 612 + k * 7 + (r & 1) * 3 + (hash(k, r, 961) - 0.5) * 2, y = 330 + r * 8, i = (y | 0) * W + (x | 0);
    if (hash(k, r, 962) < 0.1 || kind[i] || dW[i] < 3 || road[i] || lane[i] || QO[i] < 6) continue; add(grave(k + r * 14), x, y); }
  // the dead town at the rock's foot, along the processional way: house shells, a few still roofed with green light
  { const lp = smooth(LANES[0], 8), fits = (sp, x, y) => { for (let yy = 0; yy < sp.h; yy++) for (let xx = 0; xx < sp.w; xx++) { if (!sp.c[yy * sp.w + xx]) continue;
        const X = x - sp.ax + xx, Y = y - sp.ay + yy; if (X < 0 || Y < 0 || X >= W || Y >= H) return false; const j = Y * W + X;
        for (const o of [0, 1, -1, W, -W]) { const q = clamp(j + o, 0, N - 1); if (road[q] || lane[q]) return false; } if (kind[j] || dW[j] < 2) return false; }
      if (items.some((it) => it.house && Math.abs(it.x - x) < 14 && Math.abs(it.y - y) < 10)) return false; return !STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 6); };
    let acc = 0, n = 0;
    for (let k = 0; k < lp.length - 1 && n < 15; k++) { const [ax, ay] = lp[k], [bx, by] = lp[k + 1], L = Math.hypot(bx - ax, by - ay); acc += L; if (acc < 11) continue; acc = 0;
      const nx = -(by - ay) / L, ny = (bx - ax) / L;
      for (const sg of [-1, 1]) { const sp = shell(n * 7 + 3, n % 4 === 1); let ok = false;
        for (const off of [9, 11, 13, 15, 17, 19]) { const x = Math.round(ax + nx * sg * off), y = Math.round(ay + ny * sg * off) + (ny * sg > 0 ? sp.h - 4 : 2);
          if (fits(sp, x, y)) { add(sp, x, y, { house: 1 }); n++; ok = true; break; } } } } }
  // the blighted dead wood round the rock
  for (let k = 0; k < 900; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0); const bl = blightAt(x, y);
    if (bl < 0.22 || inWard(x, y) || !free(x, y, 6) || D[i] > 0.2 || R() > 0.07 + bl * 0.1) continue;
    if (items.some((it) => Math.abs(it.x - x) < 10 && Math.abs(it.y - y) < 7)) continue; add(deadTree((R() * 12) | 0, 0.8 + R() * 0.5), x, y, { tree: 1 }); }
  // the spring under the rock
  add(cairn(70, 0.8), SPRING[0] + 4, SPRING[1] + 1);
  // the Dead Weir: the gutted mill on the north-east bank, the hamlet along the causeway, its staithe and punts, a well
  add(mill(), 640, 524);
  for (const [x, y, sd, fm] of HOUSES) add(townhouse(sd, fm), x, y, { house: 1 });
  add(wellHead(), 573, 538); add(lantern(), 567, 536); add(lantern(), 541, 536);
  const wetY = (x, y) => { for (let d = 0; d < 14; d++) for (const sg of [1, -1]) { const yy = y + d * sg; if (yy >= 0 && yy < H && kind[yy * W + x] && dL[yy * W + x] >= 2) return yy; } return y; };
  add(punt(1), 638, wetY(638, 592) + 1, { reflect: 1 }); add(punt(4), 650, wetY(650, 596) + 2, { reflect: 1 });
  add(punt(2), 380, wetY(380, 432) + 1, { reflect: 1 });                                                // a punt on the Dust Mere
  // the lone holm in the Heart, the drowned watchtower in its shallows
  HOLMS.forEach(([hx, hy, rx], k) => { add(cottage(30 + k, "thatch"), hx - 1, hy + 2, { house: 1 });
    add(punt(3 + k), hx + rx + 7, wetY(hx + rx + 7, hy + 2) + 1, { reflect: 1 }); });
  add(stump(), 872, 646, { reflect: 1 }); for (const [dx, dy] of [[9, 1], [12, 2], [15, 0]]) add(kerb(), 872 + dx, 646 + dy, { reflect: 1 });
  // the sluices where the Dust Mere drains
  const falls = [];
  for (const k of SLUICES) { const [a, b] = BECKS[k][0], l = Math.hypot(b[0] - a[0], b[1] - a[1]); add(sluice(), lerp(a[0], b[0], 0.32), lerp(a[1], b[1], 0.32) + 2);
    falls.push([lerp(a[0], b[0], 0.36), lerp(a[1], b[1], 0.36), (b[0] - a[0]) / l, (b[1] - a[1]) / l, 1]); }
  // white water all along the weir's foot
  for (let v = -WEIR.hl + 3; v <= WEIR.hl - 3; v += 3) falls.push([WEIR.x + WEIR.ux * 3 + -WEIR.uy * v, WEIR.y + WEIR.uy * 3 + WEIR.ux * v, WEIR.ux, WEIR.uy, 1]);
  // Wealdstow Abbey at the west edge: its church, the bell tower, the grange
  add(chapel(), ABBEY.x, ABBEY.y); add(townhouse(51, "w14"), ABBEY.x + 25, ABBEY.y, { house: 1 }); add(cottage(9), ABBEY.x - 26, ABBEY.y + 22, { house: 1 });
  add(cross(), 96, 306);
  add(deadGate(), 314, 444, { gate: 1 });                                                                         // the Dead King's Gate: a broken arch over the processional way
  for (const [tx, ty, sd] of [[28, 162, 21], [66, 206, 22], [30, 248, 23], [70, 270, 24], [126, 300, 25], [150, 270, 2], [196, 330, 26], [118, 418, 3], [168, 452, 27]]) if (free(tx, ty, 4)) add(alder(sd), tx, ty, { tree: 1 });                                                                               // the King's Road's wayside cross
  items.sort((a, b) => a.y - b.y);
  // rule 5 check (round 3): every placed sprite whose opaque pixels lie on the causeway or a lane, read by the lab
  CHECKS.onRoad = items.map((it) => { const s = it.s; let n = 0;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { if (!s.c[y * s.w + x]) continue; const X = it.x - s.ax + x, Y = it.y - s.ay + y;
      if (X >= 0 && Y >= 0 && X < W && Y < H && (road[Y * W + X] || lane[Y * W + X])) n++; }
    return n ? { x: it.x, y: it.y, w: s.w, h: s.h, n, tags: Object.keys(it).filter((k) => !"sxy".includes(k)).join(",") } : null; }).filter(Boolean);
  // shadows: every sprite pixel thrown along the fall by its height above its base
  const len = S.len;
  for (const it of items) { const s = it.s;
    if (s.gz) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const z = s.gz[y * s.w + x]; if (!s.c[y * s.w + x] || z < 1.5) continue;
        const X = it.x - s.ax + x, G = it.y - s.ay + y + z;
        for (let k = 0; k <= 7; k++) { const zz = z * (0.3 + k * 0.1), px = Math.round(X + S.fall[0] * zz * len), py = Math.round(G + S.fall[1] * zz * len * 0.8); for (const o of [0, 1]) if (px >= 0 && py + o >= 0 && px < W && py + o < H) shadow[(py + o) * W + px] = 2; } }
      continue; }
    for (let x = 0; x < s.w; x++) { let top = -1; for (let y = 0; y < s.h; y++) if (s.c[y * s.w + x]) { top = y; break; } if (top < 0) continue;
      const z = s.ay - top; if (z < 1) continue; const X = it.x - s.ax + x, n = Math.ceil(z * len * 1.1) + 1;
      for (let k = 0; k <= n; k++) { const zz = (k / n) * z; if (!s.c[Math.max(0, Math.round(s.ay - zz)) * s.w + x] && zz > 1.5) continue;
        const px = Math.round(X + S.fall[0] * zz * len), py = Math.round(it.y + S.fall[1] * zz * len * 0.8);
        for (const o of [0, 1]) if (px >= 0 && py + o >= 0 && px < W && py + o < H) shadow[(py + o) * W + px] = 2; } } }
  for (let i = 0; i < N; i++) if (shadow[i]) {
    const m = kind[i] ? [0.75, 0.78, 0.85] : S.shade;
    img[i * 3] *= m[0]; img[i * 3 + 1] *= m[1]; img[i * 3 + 2] *= m[2];
  }
  // reflections, then the sprites
  const wins = [], smokes = [], spr = new Uint8Array(N);
  for (const it of items) { const s = it.s, x0 = it.x - s.ax, y0 = it.y - s.ay;
    if (it.reflect) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (!c) continue;
      const ry = it.y + (s.ay - y) + 1, rx = x0 + x + ((ry >> 1) % 2 ? 1 : 0); if (rx < 0 || ry < 0 || rx >= W || ry >= H) continue; const j = ry * W + rx; if (!kind[j]) continue;
      if (hash(rx, ry, 7) < 0.15) continue; const o = [img[j * 3], img[j * 3 + 1], img[j * 3 + 2]]; put(j, mix(o, c, 0.38)); }
  }
  for (const it of items) { const s = it.s, x0 = it.x - s.ax, y0 = it.y - s.ay;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { let c = s.c[y * s.w + x]; if (!c) continue;
      const px = x0 + x, py = y0 + y; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      if (it.wet && py > it.y - 1) c = mix(c, [30, 44, 40], 0.5);
      if (S.rimSide && s.get(x + S.rimSide, y) && !s.get(x + 2 * S.rimSide, y)) c = mix(c, S.col, 0.45);
      else if (S.rimSide && !s.get(x + S.rimSide, y)) c = mix(c, S.col, 0.2);
      put(py * W + px, c); spr[py * W + px] = x < s.w / 2 === (S.rimSide < 0) ? 1 : 2; }
    for (const [wx, wy, ...r] of s.win) wins.push([x0 + wx, y0 + wy, ...r]);
    for (const [sx, sy] of s.smoke) smokes.push([x0 + sx, y0 + sy]);
  }
  // ---- the hour's grade ----
  if (S.warm) {
    for (let i = 0; i < N; i++) { const x = i % W; const sh = spr[i] ? spr[i] === 2 && shadow[i] : shadow[i];
      const m = sh ? S.dim : kind[i] && !spr[i] ? S.water : S.lit, haze = (S.rimSide < 0 ? 1 - x / W : x / W) * 0.07;
      for (let c = 0; c < 3; c++) img[i * 3 + c] = img[i * 3 + c] * m[c] + S.col[c] * haze * (shadow[i] ? 0.4 : 1); }
  }
  const out = new Uint8ClampedArray(N * 4);
  for (let i = 0; i < N; i++) { out[i * 4] = img[i * 3]; out[i * 4 + 1] = img[i * 3 + 1]; out[i * 4 + 2] = img[i * 3 + 2]; out[i * 4 + 3] = 255; }
  // ---- what the frames need ----
  const MW = W + 64, MH = H + 16, mistBase = new Float32Array(MW * MH);   // 32 px of margin east and west, 8 north and south, for the drift
  for (let yy = 0; yy < MH; yy++) for (let x = 0; x < MW; x++) {
    const xx = x - 32, y = clamp(yy - 8, 0, H - 1), hh = Hf[y * W + clamp(xx, 0, W - 1)];
    const wisp = fbm(xx * 0.0072, y * 0.0105, 301, 3), brk = fbm(xx * 0.018, y * 0.024, 302, 2);   // few, large, rounded banks
    const low = clamp(1 - (hh - 1) / 6);
    const lq = lawnQ(clamp(xx, 0, W - 1), y), lawnMist = 0.4 * smoothstep(1.4, 0.6, lq) * smoothstep(0.46, 0.62, fbm(xx * 0.004, y * 0.045, 303, 3));
    const xc = clamp(xx, 0, W - 1), thin = 0.15 + 0.85 * clamp(Math.min(polyD(OUTER, xc, y), polyD(INNER, xc, y)) / 60);   // thin over Dusthold
    mistBase[yy * MW + x] = Math.max(smoothstep(0.59, 0.72, wisp) * smoothstep(0.36, 0.6, brk) * low, lawnMist) * thin;
  }
  const wisps = []; { const R2 = rng(77); for (let k = 0; k < 6000 && wisps.length < 16; k++) { const x = R2() * W | 0, y = R2() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 3 || x < 280 || wisps.some(([a, b]) => Math.hypot(a - x, b - y) < 60)) continue; wisps.push([x, y, R2() * 6.28]); } }
  return { out, kind, dL, rs, rd, road, mistBase, MW, wins, smokes, wisps, S, shadow, falls };
}

// ---------- a frame ----------
function frameInto(d, B, frame) {
  const { kind, dL, rs, rd, S } = B, f12 = frame % BASE, ph = (f12 / BASE) * Math.PI * 2, phL = (frame / FRAMES) * Math.PI * 2;
  const set = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = lerp(d[i], c[0], a); d[i + 1] = lerp(d[i + 1], c[1], a); d[i + 2] = lerp(d[i + 2], c[2], a); };
  const warm = S.warm ? S.col : [230, 236, 228];
  // the channels flow: dashes slide downstream, a whole pattern period per loop (seamless)
  const FP = 36, shift = (f12 / BASE) * FP;
  for (let i = 0; i < W * H; i++) {
    if (kind[i] === 2 && rs[i] >= 0 && rd[i] < 0.7) { const u = ((rs[i] - shift) % FP + FP) % FP, slot = Math.floor(u / 9), lat = Math.floor(rd[i] * 3);
      if (u % 9 < 2.2 && hash(slot, lat + (i % 7), 501) > 0.5) set(i % W, (i / W) | 0, mix(P.chan[5], warm, S.warm ? 0.25 : 0.1), 0.7); }
    else if (kind[i] === 3) { const x = i % W, y = (i / W) | 0, dd = dL[i];
      const u = ((dd + (f12 / BASE) * 14) % 14 + 14) % 14;
      if (dd > 4 && u < 1 && vnoise(x * 0.08, y * 0.08 + frame * 0, 502) > 0.5) set(x, y, mix(P.sea[7], warm, 0.15), 0.6);
      const surf = 1.5 + 1.5 * (0.5 + 0.5 * Math.sin(ph + x * 0.03 + y * 0.02));
      if (dd < surf && hash(x, y, 503 + frame) > 0.35) set(x, y, [196, 204, 196], 0.55);
    }
  }
  // the mist drifts round a long flat ellipse once a loop (40 px east-west, 12 north-south): a long drift one way, a
  // turn, and back along a different line, so it never stops and the loop's seam is just the next step; at most
  // 20 x 2pi/48 = 2.6 px a frame (it was 10 x 2pi/12 = 5.2 back and forth). Quantised to three steps by the Bayer matrix
  const dx = Math.round(20 * Math.cos(phL)) + 32, dy = Math.round(6 * Math.sin(phL)) + 8, mc = S.mist;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = B.mistBase[(y + dy) * B.MW + x + dx];
    const aa = a * (0.9 + 0.1 * Math.sin(phL + y * 0.03)) * (B.road[y * W + x] ? 0.5 : 1); if (aa < 0.05) continue;
    set(x, y, mc, aa > 0.55 ? 0.3 : aa > 0.25 ? 0.2 : (bay(x, y) < 0.5 ? 0.12 : 0.06)); }
  // a cloud's shadow drifting over the fen
  { const cx = 560 + 70 * Math.sin(phL), cy = 360 + 20 * Math.cos(phL);   // the whole loop: 9 px a frame at most (was 37)
    for (let y = Math.max(0, cy - 120 | 0); y < Math.min(H, cy + 120); y++) for (let x = Math.max(0, cx - 220 | 0); x < Math.min(W, cx + 220); x++) {
      const q = ((x - cx) / 210) ** 2 + ((y - cy) / 110) ** 2 + (vnoise(x * 0.02, y * 0.03, 601) - 0.5) * 0.6; if (q > 1) continue;
      if ((1 - q) * 1.4 > bay(x, y)) { const i = (y * W + x) * 4; d[i] *= 0.86; d[i + 1] *= 0.87; d[i + 2] *= 0.92; } } }
  // lit windows: the amber pane over the mist, and at golden (or in mist) a hard one-tone warm halo, no soft glow
  for (const [x, y, b, ww = 2, hh = 2, g = 0] of B.wins) {
    const f = 0.85 + 0.15 * hash(x, frame, 701), on = S.lamps > 0.6, fog = B.mistBase[(Math.min(H - 1, y) + dy) * B.MW + clamp(x + dx, 0, B.MW - 1)] > 0.18;
    if (g) {   // witch-light: always burning, a cold green that pulses slowly, a hard one-tone halo at golden or in mist
      const p = 0.8 + 0.2 * Math.sin(phL * 2 + x * 0.7);
      if (on || fog) for (let yy = -1; yy <= hh; yy++) for (let xx = -1; xx <= ww; xx++) if (xx < 0 || yy < 0 || xx >= ww || yy >= hh) set(x + xx, y + yy, [70, 170, 120], on ? 0.45 : 0.3);
      for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) set(x + xx, y + yy, p > 0.95 ? [190, 255, 210] : [120, 232, 168], p);
      continue; }
    if (on || fog) for (let yy = -1; yy <= hh; yy++) for (let xx = -1; xx <= ww; xx++) if (xx < 0 || yy < 0 || xx >= ww || yy >= hh) set(x + xx, y + yy, [222, 140, 62], on ? 0.5 * b : 0.32);
    const c = on ? (f > 0.93 ? [255, 236, 150] : [255, 208, 110]) : [206, 144, 62];
    for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) set(x + xx, y + yy, c, on ? 1 : 0.8);
  }
  // smoke from the chimneys: puffs rising and leaning east, a whole cycle per loop
  for (const [sx, sy] of B.smokes) for (let k = 0; k < 4; k++) { const age = ((f12 / BASE) + k / 4) % 1, px = sx + age * 7 + Math.sin(age * 6 + sx) * 1.2, py = sy - age * 16, r = 1.3 + age * 1.8;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const q = (x * x + y * y) / (r * r); if (q > 1) continue;
      const c = y < 0 && x <= 0 ? (S.warm ? [214, 186, 170] : [190, 192, 188]) : (S.warm ? [150, 126, 130] : [150, 154, 152]);
      set(Math.round(px + x), Math.round(py + y), c, (0.7 - age * 0.55) * (q > 0.6 ? 0.6 : 1)); } }
  // will-o'-wisps over the pools: a soft halo and a bright core that flickers and bobs
  B.wisps.forEach(([wx, wy, p0], k) => { const f = 0.5 + 0.5 * Math.sin(ph * 2 + p0 + k), x = Math.round(wx + Math.sin(ph + p0) * 2), y = Math.round(wy - 4 - Math.sin(ph * 2 + p0));
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { const r = Math.hypot(xx, yy * 1.2); if (r > 5 || bay(x + xx, y + yy) > (1 - r / 5) * (0.5 + 0.5 * f)) continue; set(x + xx, y + yy, [110, 210, 180], 0.3); }
    set(x, y, [220, 255, 240], 0.7 + 0.3 * f); set(x + 1, y, [160, 240, 210], 0.5 * f); set(x, y - 1, [170, 250, 220], 0.4 + 0.5 * f);
    set(x, y + 7, [140, 230, 200], 0.35 * f); set(x, y + 8, [110, 200, 170], 0.25 * f); });
  // crows wheeling over the Lichgate, gulls over the drowned coast: circling, so the loop closes
  const bird = (x, y, flap, c) => { x = Math.round(x); y = Math.round(y); set(x, y, c); if (flap) { set(x - 1, y - 1, c); set(x + 1, y - 1, c); } else { set(x - 1, y, c); set(x + 1, y, c); set(x - 2, y + 1, c, 0.6); set(x + 2, y + 1, c, 0.6); } };
  for (let k = 0; k < 4; k++) { const a = ph + k * 1.57; bird(618 + Math.cos(a) * 40, 318 + Math.sin(a) * 14 + k * 3, (frame + k) % 3 === 0, [30, 26, 30]); }
  for (let k = 0; k < 3; k++) { const a = ph * 1 + k * 2.09; bird(KEEP.x + 6 + Math.cos(a) * 30, KEEP.y - 96 + Math.sin(a) * 9, (frame + k) % 3 === 1, [30, 26, 30]); }
  for (const [fx, fy, ux, uy] of B.falls) for (let k = 0; k < 7; k++) for (let l = -1; l <= 1; l++) {   // white water tumbling out under each sluice
    const x = Math.round(fx + ux * k - uy * l), y = Math.round(fy + uy * k + ux * l); if (!kind[y * W + x]) continue;
    if (k < 2 || hash(k * 3 + l, frame, 511) > 0.35 + k * 0.08) set(x, y, [226, 232, 224], k < 2 ? 0.9 : 0.75 - k * 0.07); }
  for (let k = 0; k < 2; k++) { const a = ph + k * 3.14; bird(872 + Math.cos(a) * 14, 610 + Math.sin(a) * 5, (frame + k) % 3 === 2, [30, 26, 30]); }   // two crows over the stump
  for (let k = 0; k < 3; k++) { const a = -ph + k * 2.1; bird(960 - 70 + Math.cos(a) * 40, 560 + Math.sin(a) * 14, (frame + k) % 4 < 2, [226, 228, 222]); }
  // a punt on the Reedmaze's mere, drifting along its north side and back
  { const x = Math.round(MAZE.x - 20 + 16 * Math.sin(ph)), y = MAZE.y - 4;
    for (let k = -4; k <= 4; k++) { set(x + k, y, P.bark[3]); set(x + k, y + 1, P.bark[1]); set(x + k, y + 2, [20, 30, 26], 0.4); }
    set(x - 1, y - 1, [70, 56, 48]); set(x - 1, y - 2, [96, 80, 60]); set(x - 1, y - 3, [60, 50, 40]); set(x + 3, y - 4, P.bark[2]); set(x + 3, y - 3, P.bark[2]); }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  const B = CACHE[sun] || (CACHE[sun] = bake(sun));
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"), id = ctx.createImageData(W, H);
  id.data.set(B.out); frameInto(id.data, B, frame % FRAMES); ctx.putImageData(id, 0, 0);
}
