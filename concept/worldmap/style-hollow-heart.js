// ============ World map rework, round 4: THE DROWNED HEART, the Hollowfen's great lake (a concept patch) ============
// Brief: art/briefs/worldmap-patches-r4.md (piece 6). Base: style-hollow-r2.js (its palette, water bands, causeway,
// houses, trees, light, suns and helpers, copied unchanged). Window: layout-final map units x 1110..1350, y 890..1050
// (the brief's 1090..1330, 880..1040 nudged 20 east and 10 south so Drownholm and its river stand inside the frame),
// at 4 art px a unit (960 x 640 art px).
//
// The geography (layout-final): the Drowned Heart (1200,960, rx 58, ry 36) fills the west and middle. It is fed by the
// Wight Beck, which comes in at the east edge out of the Wight Pool and runs through the drowned dead wood of Wightwood,
// and by a spring beck from the north-west rise. It drains three ways, as a fen lake does: the Wend west over an old
// stone weir (toward the Dead Weir and Dusthold), the Cairn Water south (toward the Cairnfields), and the Drown east,
// which splits round the holm of Drownholm (the level stop) and runs out at the south-east corner to the sea. The
// causeway road comes in from Wightwood (hl3, just off the east edge), crosses the Drown's two arms by two stone
// bridges through Drownholm, and leaves south-west for the Barrowdowns. Barrowholt's carr lies along the south edge.
// The lake drowned an old town: its church tower and roofs stand in the water, a gutted tower-house on an island is
// reached by a broken causeway of stepping stones, a watchtower stump stands on a headland on the north shore.
//
// Made as the base is: fields, ramps with dither only at the steps, sprites sculpted per pixel with the tinted
// one-pixel outline, a shadow along the sun's fall; the land bakes once per sun, a frame adds the moving bits.

export const FRAMES = 48;   // the mist and the cloud take the whole 48-frame loop; everything else repeats every BASE frames
const BASE = 12;
export const CHECKS = {};   // filled at bake: CHECKS.onRoad lists sprites lying over the causeway or a lane
export const note =
  "The Drowned Heart, the Hollowfen's great lake. It drowned an old town long ago: the church tower and a few roofs " +
  "still stand in the water, and a gutted tower-house sits on an island at the lake's middle, reached by a broken " +
  "causeway of stepping stones; a watchtower stump stands on a headland on the north shore. The Wight Beck comes in " +
  "from the east through the dead drowned trees of Wightwood, a spring beck from the rise in the north-west. The lake " +
  "drains three ways: the Wend west over an old stone weir, the Cairn Water south, and the Drown east, which splits " +
  "round Drownholm, a causeway town on its holm between two stone bridges, with a market on the road, a bell tower " +
  "and staithes with punts. A fishing hamlet with a jetty sits on the east shore at the Drown's head. Mist lies over " +
  "the water and the low ground and drifts slowly round; wisps over the pools, crows over the ruins. Golden hour: " +
  "warm light from the west, long shadows east, windows lit. Window: map units 1110..1350, 890..1050 (the brief's " +
  "window nudged 20 east and 10 south to hold Drownholm).";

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


// ---------- the country (art px; map unit (u, v) -> ((u - 1110) * 4, (v - 890) * 4)) ----------
const STOPS = [[846, 556]];                                   // Drownholm (layout 1320,1030): its market on the causeway
const STOP_R = 16;
const ROAD = [[1004, 172], [968, 250], [926, 330], [888, 408], [862, 476], [850, 518], [846, 556], [840, 598], [828, 634], [812, 668]];
// the lake: lobes of one body, its outline broken by noise, two headlands cut into it
const LOBES = [[360, 282, 232, 140], [196, 246, 96, 62], [470, 330, 118, 66], [296, 374, 118, 52], [520, 206, 66, 44], [250, 192, 80, 46]];
const CAPES = [[446, 142, 52, 25], [128, 318, 42, 30], [566, 396, 36, 22], [404, 418, 30, 16]];   // + a reed point in the south-east, a spit in the south      // the watchtower's headland, the carr's point
const lakeQ = (x, y) => { let q = 9; for (const [cx, cy, rx, ry] of LOBES) q = Math.min(q, ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2);
  return q + (fbm(x * 0.011, y * 0.015, 21) - 0.5) * 0.8 + (fbm(x * 0.04, y * 0.05, 26, 2) - 0.5) * 0.22 + (vnoise(x * 0.09, y * 0.09, 22) - 0.5) * 0.06; };
const capeIn = (x, y) => CAPES.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 + (vnoise(x * 0.12, y * 0.12, 23) - 0.5) * 0.5);
// islands: an uneven outline (a radius that wanders round the compass), never an oval
const ISLES = [[318, 292, 52, 22, 0], [520, 374, 17, 8, 1], [172, 332, 14, 7, 2], [234, 198, 26, 8, 3]];   // the keep's, two holm cottages, a reed island
const isleIn = ([cx, cy, rx, ry, s], x, y, pad = 0) => { const a = Math.atan2((y - cy) / ry, (x - cx) / rx), q = Math.hypot((x - cx) / (rx + pad), (y - cy) / (ry + pad));
  return q < 1 + 0.26 * Math.sin(2 * a + s * 1.7) + 0.16 * Math.sin(3 * a + s * 2.9 + 1) + (vnoise(x * 0.18, y * 0.18, 40 + s) - 0.5) * 0.3; };
const KEEP = { x: 306, y: 298 };                              // the gutted tower-house on the island
const CHURCH = { x: 470, y: 262 };                            // the drowned church tower
const RIVERS = [                                              // [points, width at head, width at tail]: out of the lake, downstream
  [[[118, 238], [94, 214], [68, 190], [40, 166], [10, 148], [-24, 130]], 26, 16],                                    // the Wend, west
  [[[566, 318], [606, 338], [628, 378], [672, 404], [694, 446], [736, 466], [760, 500]], 26, 17],                                // the Drown, east
  [[[760, 500], [800, 492], [850, 498], [900, 518], [938, 554], [956, 596], [968, 626]], 13, 12],                    // its north arm
  [[[760, 500], [770, 544], [792, 584], [828, 606], [880, 616], [930, 622], [968, 626]], 13, 12],                    // its south arm
  [[[968, 626], [984, 642], [1000, 660]], 17, 17],                                                                    // the Drown again, out
  [[[300, 408], [272, 450], [284, 496], [252, 536], [258, 584], [226, 624], [216, 664]], 26, 15],                                // the Cairn Water, south
];
const BECKS = [                                               // [points from source to mouth, width at source, at mouth]
  [[[990, 108], [930, 116], [868, 132], [806, 146], [744, 154], [690, 166], [640, 180], [592, 194], [552, 206]], 9, 11],   // the Wight Beck, in from the Wight Pool
  [[[156, 46], [170, 72], [196, 98], [224, 122], [242, 146], [254, 170]], 3, 6],                                    // the spring beck from the rise
];
const SPRING = [153, 41];
const FLUSH = [[84, 104, 56], [100, 124, 62]];
const WEIR = { k: 0, t: 0.4 };                                // the old stone weir across the Wend, a fraction along it
const TOWN = { x: 856, y: 556 };                              // Drownholm on its holm
const HAMLET = { x: 652, y: 246 };                            // the fishing hamlet on the east shore
const LAWN = { x: -999, y: -999, rx: 1, ry: 1 };            // no calm lawn here: the base's flat oval read as a sticker in this open country
const lawnQ = (x, y) => ((x - LAWN.x) / LAWN.rx) ** 2 + ((y - LAWN.y) / LAWN.ry) ** 2 + (vnoise(x * 0.03, y * 0.03, 161) - 0.5) * 0.5;
const LANES = [[[930, 320], [870, 300], [800, 282], [736, 264], [692, 254], [650, 250], [612, 252]],   // the hamlet's lane, to its jetty
  [[866, 562], [890, 567], [914, 574], [930, 580]]];                                                    // Drownholm's back lane to the east staithe
const CLEAR = [[TOWN.x, TOWN.y, 92], [HAMLET.x, HAMLET.y - 4, 50], [SPRING[0], SPRING[1], 10], [436, 140, 26]];
const clearAt = (x, y, r = 0) => CLEAR.some(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) < cr + r);
const BRIDGES = [];                                           // [x, y, half length]: found where the causeway meets running water

// ---------- field building ----------
function fields() {
  const N = W * H;
  const Hf = new Float32Array(N), kind = new Uint8Array(N), rs = new Float32Array(N).fill(-1);
  const rd = new Float32Array(N).fill(9);
  const road = new Uint8Array(N), lake = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const knoll = 5 * clamp(1 - Math.hypot((x - 150) / 110, (y - 18) / 60)) ** 1.5;          // the rise the spring comes out of
    const hum = 3 * clamp(1 - Math.hypot((x - TOWN.x) / 96, (y - TOWN.y) / 48)) ** 1.5 + 3 * clamp(1 - Math.hypot((x - HAMLET.x) / 60, (y - HAMLET.y) / 36)) ** 1.5;
    Hf[i] = 1 + knoll + hum + (fbm(x * 0.05, y * 0.05, 7, 3) - 0.5) * 2.2;
    if (lakeQ(x, y) < 1 && !capeIn(x, y)) { kind[i] = 1; lake[i] = 1; }
    // the fen's black water: lagoons in a maze of peat banks, thicker toward Wightwood and the east
    const fw = fbm(x * 0.016, y * 0.024, 24, 4) + (vnoise(x * 0.12, y * 0.12, 25) - 0.5) * 0.06;
    if (fw > 0.72 - 0.07 * clamp((x - 560) / 300) && lawnQ(x, y) > 1.3 && !clearAt(x, y, 14) && !STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 20)) kind[i] = 1;
  }
  // the lake's outline cleaned: a majority filter twice (no thin claws or one-pixel spits), then no speck of land in it
  for (let pass = 0; pass < 2; pass++) { const L0 = lake.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) n += L0[i + dy * W + dx];
      if (!L0[i] && n >= 6 && !capeIn(x, y)) { lake[i] = 1; kind[i] = 1; } else if (L0[i] && n <= 3) { lake[i] = 0; kind[i] = 0; } } }
  { const seen = new Uint8Array(N), stack = [];
    for (let s0 = 0; s0 < N; s0++) { if (lake[s0] || seen[s0]) continue; const comp = []; stack.push(s0); seen[s0] = 1; let edge = false;
      while (stack.length) { const j = stack.pop(); comp.push(j); const x = j % W, y = (j / W) | 0; if (x === 0 || y === 0 || x === W - 1 || y === H - 1) edge = true;
        for (const k of [j - 1, j + 1, j - W, j + W]) { if (k < 0 || k >= N || seen[k] || lake[k]) continue; if ((k === j - 1 && x === 0) || (k === j + 1 && x === W - 1)) continue; seen[k] = 1; stack.push(k); } }
      if (!edge && comp.length < 400) for (const j of comp) { lake[j] = 1; kind[j] = 1; } } }
  { const seen = new Uint8Array(N), stack = [];
    for (let s0 = 0; s0 < N; s0++) { if (kind[s0] !== 1 || seen[s0]) continue;
      const comp = []; stack.push(s0); seen[s0] = 1;
      while (stack.length) { const j = stack.pop(); comp.push(j); const x = j % W;
        for (const k of [j - 1, j + 1, j - W, j + W]) { if (k < 0 || k >= N || seen[k] || kind[k] !== 1) continue; if ((k === j - 1 && x === 0) || (k === j + 1 && x === W - 1)) continue; seen[k] = 1; stack.push(k); } }
      if (comp.length < 700) for (const j of comp) kind[j] = 0; } }
  // running water: the three outflows and the two becks
  const lay = ([pts, w0, w1], tag) => {
    const sp0 = smooth(pts, 10), sp = sp0.map((p, i) => { const a = sp0[Math.max(0, i - 1)], b = sp0[Math.min(sp0.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m = (fbm(i * 0.1, tag * 3.1, 44, 3) - 0.5) * 9 * Math.min(1, i / 12, (sp0.length - 1 - i) / 12); return [p[0] - (b[1] - a[1]) / l * m, p[1] + (b[0] - a[0]) / l * m]; });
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
        const f = sp_ / tot, w = lerp(w0, w1, Math.sqrt(f)) * (0.88 + 0.24 * vnoise(sp_ * 0.05, tag, 41)) / 2;   // wide at the lake, narrowing smoothly
        const q = (d + (vnoise(x * 0.3, y * 0.3, 43) - 0.5) * 1.2) / w;
        const j = y * W + x;
        if (q < 1 && q < rd[j]) { rd[j] = q; rs[j] = sp_; if (kind[j] !== 1) kind[j] = 2; else if (!lake[j]) kind[j] = 2; else rs[j] = -1; }
      }
    }
    return sp;
  };
  const RSP = RIVERS.map((r, k) => lay(r, k));
  BECKS.forEach((b, k) => lay(b, 30 + k));
  // islands in the lake: raised, an uneven outline
  for (const I of ISLES) { const [cx, cy, rx, ry] = I; for (let y = Math.floor(cy - ry * 1.6 - 2); y <= cy + ry * 1.6 + 2; y++) for (let x = Math.floor(cx - rx * 1.5 - 2); x <= cx + rx * 1.5 + 2; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H || !isleIn(I, x, y)) continue; const j = y * W + x; kind[j] = 0; lake[j] = 0; Hf[j] += 2.5; } }
  // bars: shaped by the flow, a blunt ragged head upstream and a tail tapering downstream; 2 = a sedge tuft on the bigger ones
  const bar = new Uint8Array(N);
  CHECKS.bars = [];
  const barAt = (cx, cy, ax, ay, rx, ry) => { CHECKS.bars.push([Math.round(cx), Math.round(cy), ax, ay, rx, ry]);
    const head = rx * 0.7, tail = rx * 2.8, wd = ry * 1.6, sd = (cx * 7 + cy * 13) | 0, R = Math.ceil(tail + 2);
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const u = (x + 0.5 - cx) * ax + (y + 0.5 - cy) * ay, v = -(x + 0.5 - cx) * ay + (y + 0.5 - cy) * ax;
      const t = (u + head) / (head + tail); if (t < 0 || t > 1) continue;
      const hw = wd * (t < 0.28 ? Math.pow(t / 0.28, 0.45) : Math.pow((1 - t) / 0.72, 0.9)) * (0.82 + 0.4 * vnoise(x * 0.45, y * 0.45, 180 + sd % 7)) + (v > 0 ? 0.3 : -0.1);
      if (Math.abs(v) >= hw) continue;
      const j = y * W + x; if (kind[j] !== 2) continue; kind[j] = 0;
      bar[j] = rx > 4.2 && t > 0.14 && t < 0.5 && Math.abs(v) < hw - 1.2 && hash(x, y, 181) > 0.25 ? 2 : 1; } };
  const nrm = (a, b) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
  { const b = nrm(0.98 + 0.22, -0.16 + 0.97); barAt(762 + b[0] * 5, 502 + b[1] * 5, b[0], b[1], 6, 2.6); }   // the holm's gravel head, at the fork
  { const b = nrm(0.3, 0.95); barAt(958, 602, b[0], b[1], 5, 2); }                                                // its tail, where the arms meet
  { const b = nrm(0.86, 0.5); barAt(648, 392, b[0], b[1], 5.5, 2.2); }                                           // an eyot in the Drown
  { const b = nrm(0.24, 0.97); barAt(279, 474, b[0], b[1], 5, 2); }                                              // a gravel bar in the Cairn Water
  { const b = nrm(-0.8, -0.6); barAt(84, 200, b[0], b[1], 4.5, 1.8); }                                            // below the weir
  // the spring rises in a small dark pool
  for (let y = SPRING[1] - 4; y <= SPRING[1] + 4; y++) for (let x = SPRING[0] - 5; x <= SPRING[0] + 5; x++) if (((x - SPRING[0]) / 3.5) ** 2 + ((y - SPRING[1]) / 2.5) ** 2 < 1) kind[y * W + x] = 1;
  // the lanes: raised earth tracks
  const lane = new Uint8Array(N);
  for (const LANE of LANES) { const lp = smooth(LANE, 8); for (let i = 0; i < lp.length - 1; i++) { const a = lp[i], b = lp[i + 1], ddx = b[0] - a[0], ddy = b[1] - a[1], ll = ddx * ddx + ddy * ddy || 1;
    for (let y = Math.floor(Math.min(a[1], b[1]) - 3); y <= Math.max(a[1], b[1]) + 3; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - 3); x <= Math.max(a[0], b[0]) + 3; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const t = clamp(((x - a[0]) * ddx + (y - a[1]) * ddy) / ll), d = Math.hypot(x - a[0] - t * ddx, y - a[1] - t * ddy); if (d < 1.7) { const j = y * W + x; lane[j] = 1; if (kind[j] === 1) kind[j] = 0; } } } }
  // the causeway: road pixels are made ground (raised), save where it bridges running water
  const sp = smooth(ROAD, 10);
  BRIDGES.length = 0;
  { let run = null; const at = (p) => { const x = Math.round(p[0]), y = Math.round(p[1]); return x >= 0 && y >= 0 && x < W && y < H && kind[y * W + x] === 2; };
    for (let k = 0; k < sp.length; k++) { const w = at(sp[k]);
      if (w && !run) run = { a: k, len: 0 }; else if (w && run) run.len += Math.hypot(sp[k][0] - sp[k - 1][0], sp[k][1] - sp[k - 1][1]);
      if ((!w || k === sp.length - 1) && run) { const m = sp[Math.round((run.a + k - 1) / 2)]; BRIDGES.push([m[0], m[1], Math.max(9, run.len / 2 + 4)]); run = null; } } }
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
  { const [mx, my] = STOPS[0];   // the market: the causeway widened on the holm
    for (let y = my - 14; y <= my + 14; y++) for (let x = mx - 18; x <= mx + 18; x++) {
      const q = ((x - mx) / 13) ** 2 + ((y - my) / 9) ** 2 + (vnoise(x * 0.3, y * 0.3, 49) - 0.5) * 0.25; if (q < 1) road[y * W + x] = Math.max(road[y * W + x], q < 0.85 ? 2 : 1); } }
  for (let j = 0; j < N; j++) if (road[j]) { const x = j % W, y = (j / W) | 0; if (kind[j] === 2 && BRIDGES.some(([bx, by, hl]) => Math.abs(x - bx) < hl + 12 && Math.abs(y - by) < hl + 12)) road[j] = road[j] === 2 ? 4 : 3; else { kind[j] = 0; lake[j] = 0; } }
  for (let j = 0; j < N; j++) if (lane[j] && road[j]) lane[j] = 0;
  return { Hf, kind, rs, rd, road, bar, lane, lake, RSP };
}
const WOODS = [[900, 50, 150, 96], [640, 694, 250, 112], [66, 420, 96, 70], [60, 40, 70, 36], [960, 420, 60, 90]];   // Wightwood (dead), Barrowholt, the west carr, the rise's spinney, the east carr
const woodD = (x, y) => { let d = 0; for (const [cx, cy, rx, ry] of WOODS) d = Math.max(d, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry)); return d + (fbm(x * 0.03, y * 0.035, 211) - 0.5) * 0.55 + 0.22; };
const deadWood = (x, y) => Math.hypot((x - 880) / 170, (y - 60) / 110) < 1;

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


// a slate roof's ridge just out of the water (the drowned street): lit west slope, dark east slope, a gap where slates fell
function drownedSlate(seed) { return memo(`ds${seed}`, () => { const w = 12, h = 5, s = new Spr(w, h, 6, h - 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.abs(x - 5.5) <= y * 1.3 + 0.8) s.set(x, y, y === 0 ? P.slate[3] : x < 6 ? P.slate[2] : P.slate[0]);
  s.set(3 + seed % 4, 3, [20, 24, 22]); s.set(4 + seed % 4, 3, [20, 24, 22]); s.set(5 + seed % 3, 2, P.ochre[3]); return s; }); }
// a sprite cut off at the waterline (the drowned church tower): only the rows above `keep` are drawn
function sunk(s, keepRows, key) {
  return SPR.get(key) || (SPR.set(key, (() => { const o = new Spr(s.w, keepRows, s.ax, keepRows - 1);
    for (let y = 0; y < keepRows; y++) for (let x = 0; x < s.w; x++) o.c[y * s.w + x] = s.c[y * s.w + x];
    o.win = s.win.filter(([, wy, , , wh = 2]) => wy + wh <= keepRows); o.smoke = []; return o; })()), SPR.get(key));
}

// ---------- the bake ----------
const CACHE = {};
function bake(sunId) {
  const S = SUNS[sunId] || SUNS.noon;
  const F = fields(), { Hf, kind, rs, rd, road, bar, lane, lake, RSP } = F, N = W * H;
  const water = new Uint8Array(N); for (let i = 0; i < N; i++) water[i] = kind[i] ? 1 : 0;
  const land = new Uint8Array(N); for (let i = 0; i < N; i++) land[i] = kind[i] ? 0 : 1;
  const dW = dist(water), dL = dist(land), dLake = dist(lake), dR = dist(road);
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
    const wet = clamp(1 - dW[i] / 26);
    const lq = lawnQ(x, y), sd = Math.min(...STOPS.map(([sx, sy]) => Math.hypot(sx - x, sy - y) - STOP_R - 1 - (vnoise(x * 0.07, y * 0.07, 170) - 0.5) * 14 - (vnoise(x * 0.2, y * 0.2, 172) - 0.5) * 5));
    let c;
    if (road[i]) { // the causeway: cobbles in a 3 x 2 bond, a lit line on the north-west edge, a shaded one on the south-east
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
    } else if (lane[i]) { c = !lane[i - W] || !lane[i - 1] ? P.mud[5] : !lane[i + W] || !lane[i + 1] ? mix(P.mud[2], INK, 0.2) : P.mud[4];
    } else if (lq < 1) { // the resting place: one calm tone of open fen, relief only
      c = lq > 0.8 && bay(x, y) < (lq - 0.8) * 5 ? P.fen[2] : P.fen[clamp(Math.round(3 + relief * 0.8), 2, 4)];
    } else {
      const delta = clamp((150 - x) / 150) * clamp((380 - y) / 240);    // reed toward the Wend's outfall
      const rn = fbm(x * 0.022, y * 0.03, 91);
      const rv = rn * 0.9 + wet * 0.5 * (vnoise(x * 0.03, y * 0.03, 94) > 0.4 ? 1 : 0.3) + delta * 0.5 + (vnoise(x * 0.12, y * 0.12, 95) - 0.5) * 0.25 - 1.0;
      const stopClear = sd < 6 || lq < 1.3 || clearAt(x, y, -16) || dR[i] < 3;
      reedy[i] = stopClear ? 0 : rv;
      if (rv > 0 && !stopClear) {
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
        const rp = fbm(x * 0.03, y * 0.04, 108);
        const rustAt = clamp(1 - Math.hypot(x - 880, y - 70) / 200) * 1.6 + clamp(1 - Math.hypot(x - 620, y - 660) / 200) * 1.2;   // only in Wightwood and toward Barrowholt
        if (rustAt > 0) c = mix(c, pickG(P.rust, 2.6 + relief, x, y), smoothstep(0.6, 0.7, rp) * 0.55 * clamp(rustAt));
        if (dW[i] < 2.5 && vnoise(x * 0.06, y * 0.06, 110) > 0.55) c = mix(c, pickG(P.ochre, 3.5 + relief, x, y), 0.6);   // a pale sedge rim round the water
      }
    }
    { const dsp = Math.hypot(x - SPRING[0], y - SPRING[1]) + (vnoise(x * 0.3, y * 0.3, 191) - 0.5) * 5;
      if (dsp < 12 && !road[i]) c = dsp < 8 ? FLUSH[1] : FLUSH[0]; }   // the spring's wet green patch
    if (sd < 0 && !road[i]) {   // the stop: ground trampled to bare mud at the market's edge
      const bare = vnoise(x * 0.06, y * 0.06, 171) - sd * 0.02;
      c = mix(c, bare > 0.62 ? P.mud[3] : P.mud[4], bare > 0.45 ? 0.6 : 0.32);
    }
    put(i, c);
  }
  // reed beds stand up: a dark foot on their south edge, pale seed heads along the north edge
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || road[i]) continue;
    if (reedy[i] > 0 && reedy[i + W] <= 0 && !kind[i + W]) put(i, mix([img[i * 3], img[i * 3 + 1], img[i * 3 + 2]], INK, 0.45));
    else if (reedy[i] > 0 && reedy[i - W] <= 0 && hash(x, y, 111) > 0.4) put(i, P.reed[6]);
  }
  // yards and gardens behind the houses: vegetable rows, a wattle fence round each
  const YARDS = [[614, 212, 14, 8], [650, 212, 14, 8], [622, 278, 12, 8], [680, 278, 12, 8], [880, 582, 14, 8], [902, 586, 12, 8], [800, 520, 12, 8]];
  for (const [gx, gy, gw, gh] of YARDS)
    for (let y = gy; y < gy + gh; y++) for (let x = gx; x < gx + gw; x++) { const i = y * W + x; if (kind[i] || road[i] || lane[i]) continue;
      const edge = x === gx || y === gy || x === gx + gw - 1 || y === gy + gh - 1;
      put(i, edge ? (y === gy + gh - 1 || x === gx + gw - 1 ? P.bark[1] : P.bark[3]) : (y - gy) % 2 ? P.mud[2] : P.fen[5]); }
  CHECKS.yards = YARDS.filter(([gx, gy, gw, gh]) => { for (let y = gy; y < gy + gh; y++) for (let x = gx; x < gx + gw; x++) if (road[y * W + x] || lane[y * W + x]) return true; return false; });
  // ---- the water: flat stepped bands (edge line, shallows, mid, deep, deepest), a 2-px ordered dither at each join ----
  const BANDS = {
    1: { cut: [1.2, 3.5, 7, 13, 26], col: [[118, 138, 122], P.fenW[5], P.fenW[4], P.fenW[3], P.fenW[2], P.fenW[1]] },
    2: { cut: [1.2, 3, 5.5, 9], col: [[124, 142, 124], P.chan[4], P.chan[3], P.chan[2], P.chan[1]] },
  };
  const band = (B, d, x, y) => { const dd = d + (vnoise(x * 0.08, y * 0.08, 160) - 0.5) * 1.8; let k = 0;
    while (k < B.cut.length && dd >= B.cut[k]) k++;
    if (k > 0 && dd - B.cut[k - 1] < 1 && bay(x, y) < 0.5) k--;
    return B.col[k]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = kind[i]; if (!k) continue;
    const d = dL[i];
    // a river leaving the lake keeps the lake's bands for its first stretch, so the mouth widens with no seam
    let c = k === 2 && dLake[i] < 18 ? (dLake[i] < 9 || bay(x, y) < 1 - (dLake[i] - 9) / 9 ? band(BANDS[1], Math.min(d, 12), x, y) : band(BANDS[2], d, x, y)) : band(BANDS[k], d, x, y);
    const up1 = y > 0 && !kind[i - W], up2 = y > 1 && !kind[i - 2 * W];   // bank faces: a cut peat face, the pale edge line below it
    if (up1) c = road[i - W] ? P.stone[1] : P.bank[2];
    else if (up2 && kind[i - W]) c = BANDS[k].col[0];
    put(i, c);
  }
  // the weir across the Wend: a lit stone sill, its shaded downstream face
  const weirs = [];
  { const sp = RSP[WEIR.k], m = Math.round(sp.length * WEIR.t), a = sp[m - 1], b = sp[m + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, [wx, wy] = sp[m];
    for (let y = Math.floor(wy - 16); y <= wy + 16; y++) for (let x = Math.floor(wx - 16); x <= wx + 16; x++) { const i = y * W + x; if (x < 0 || y < 0 || kind[i] !== 2) continue;
      const u = (x + 0.5 - wx) * ux + (y + 0.5 - wy) * uy; if (u < -1.5 || u > 1.5) continue; put(i, u < -0.5 ? P.stone[5] : u < 0.5 ? P.stone[3] : P.stone[1]); }
    weirs.push([wx + ux * 2.5, wy + uy * 2.5, ux, uy, 9]); }
  // lily pads in the lake's quiet shallows
  { const R = rng(151); for (let k = 0; k < 2600; k++) { const x = R() * W | 0, y = R() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 9) continue; if (vnoise(x * 0.06, y * 0.06, 152) < 0.58) continue;
    put(i, R() > 0.5 ? P.willowA[4] : P.willow[3]); if (x + 1 < W && kind[i + 1] === 1) put(i + 1, P.willow[2]); } }
  // the hamlet's jetty: planks out over the shallows
  for (let x = 584; x < 612; x++) for (const y of [250, 251]) { const i = y * W + x; if (!kind[i]) continue; put(i, y === 250 ? [150, 140, 112] : P.bark[2]); if (x % 5 === 0) put(i + W, P.bark[0]); }
  // ---- the causeway's ditch: a 2-px dark wet line beside it on the fen stretches ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
    if (road[i] || kind[i] || lane[i] || dR[i] > 2.2 || clearAt(x, y, -40)) continue;
    put(i, dR[i] < 1.2 ? mix(P.fenW[1], P.peat[1], 0.4) : P.fenW[2]); }
  // ---- the bridges: the road continued, 2 px wider each side, pale parapets, abutments, the arch's shadow ----
  for (const [BX, BY, HLb] of BRIDGES) {
    const sp = smooth(ROAD, 10); let best = 1e9, tx = 1, ty = 0, bx = BX, by = BY;
    for (let k = 0; k < sp.length - 1; k++) { const dd = Math.hypot(sp[k][0] - bx, sp[k][1] - by); if (dd < best) { best = dd; const l = Math.hypot(sp[k + 1][0] - sp[k][0], sp[k + 1][1] - sp[k][1]) || 1; tx = (sp[k + 1][0] - sp[k][0]) / l; ty = (sp[k + 1][1] - sp[k][1]) / l; } }
    let nx = -ty, ny = tx; if (nx < 0) { nx = -nx; ny = -ny; }                    // the normal pointing east (the road runs north-south here)
    const HL = HLb, HW = 8;
    for (let y = Math.floor(by - HL - 12); y <= by + HL + 12; y++) for (let x = Math.floor(bx - HL - 12); x <= bx + HL + 12; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x;
      const u = (x + 0.5 - bx) * tx + (y + 0.5 - by) * ty, v = (x + 0.5 - bx) * nx + (y + 0.5 - by) * ny;
      if (Math.abs(u) <= HL && Math.abs(v) <= HW) {
        const av = Math.abs(v), cell = hash(Math.floor(u / 3), Math.floor(v / 2), 63);
        const row = Math.floor(u + 40), mortar = (row & 1) && Math.floor(v + 40 + ((row >> 1) & 1) * 1.5) % 3 === 0;
        put(i, av > HW - 0.8 ? mix(P.stone[1], INK, 0.4) : av > HW - 2 ? (v < 0 ? P.stone[5] : P.stone[4]) : av > HW - 3 ? P.road[1]
          : mortar || ((row & 1) && cell > 0.8) ? P.road[1] : P.road[clamp(Math.round(3 + (cell - 0.5) * 1.4 + ((row & 1) ? 0 : 0.4)), 2, 4)]);
      } else if (Math.abs(u) <= HL + 4 && Math.abs(u) > HL && Math.abs(v) <= HW + 2) {   // abutment blocks on the banks
        put(i, Math.abs(u) > HL + 3 || Math.abs(v) > HW + 1 ? mix(P.stone[1], INK, 0.3) : v < -HW + 2 ? P.stone[4] : P.stone[2]);
      } else if (v > HW && v <= HW + 2 && Math.abs(u) <= HL && kind[i]) {           // the east face over the water, the arch in it
        put(i, Math.abs(u) < 5 && v > HW + 0.5 ? mix(P.bank[0], INK, 0.3) : P.stone[1]);
      } else if (kind[i] && v > HW + 2 && v < HW + 8 && Math.abs(u - 2) < 6 - (v - HW - 2) * 0.6) {   // the arch's shadow on the water, downstream
        put(i, mix([img[i * 3], img[i * 3 + 1], img[i * 3 + 2]], P.fenW[0], 0.88));
      }
    } }
  // ---- relief shade at the cast sun ----
  const shadow = new Uint8Array(N);
  if (S.cast) {
    const dx = -S.fall[0], dy = -S.fall[1], tanE = 0.3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, h0 = Hf[i];
      for (let k = 2; k < 40; k += 2) { const sx = Math.round(x + dx * k), sy = Math.round(y + dy * k); if (sx < 0 || sy < 0 || sx >= W || sy >= H) break;
        if (Hf[sy * W + sx] > h0 + k * tanE) { shadow[i] = 1; break; } }
      if (lit[i] < 0.35) shadow[i] = 1;
    }
  }
  // ---- the sprites ----
  const items = [], R = rng(1234);
  const free = (x, y, r = 8) => { if (x < 2 || y < 4 || x > W - 2 || y > H + 6) return false; const i = (Math.min(H - 1, y) | 0) * W + (x | 0);
    if (kind[i] || road[i] || lane[i]) return false; if (dW[i] < 2 || dR[i] < r + 6) return false;
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + r)) return false; if (lawnQ(x, y) < 1.15 || clearAt(x, y, r)) return false; return true; };
  const add = (s, x, y, o = {}) => items.push({ s, x: Math.round(x), y: Math.round(y), ...o });
  // the carrs: massed crowns on a jittered grid; Wightwood is a drowned wood of grey dead trees among the alders
  for (let gy = -4; gy < H + 12; gy += 4) for (let gx = (gy / 4) % 2 ? 3 : 0; gx < W + 6; gx += 6) {
    const x = gx + (R() - 0.5) * 4, y = gy + (R() - 0.5) * 3, wd = woodD(x, y), dead = deadWood(x, y);
    if (wd < 0.55 || !free(x, y, 4)) continue;
    if (wd < 0.62 && R() < 0.5) continue;
    if (dead && R() < 0.45) continue;                                          // the dead wood stands open: water shows between the trunks
    const r = R(), seed = (R() * 12) | 0;
    add(dead ? (r < 0.6 ? deadTree(seed, 0.9 + R() * 0.4) : alder(seed + 20)) : r < 0.4 ? willow(seed, R() < 0.15) : r < 0.86 ? alder(seed + (R() < 0.5 ? 20 : 0)) : r < 0.93 ? deadTree(seed) : birch(seed % 6), x, y, { tree: 1 });
  }
  { const under = new Uint8Array(N);
    for (const it of items) if (it.tree) for (let yy = -9; yy <= 1; yy++) for (let xx = -6; xx <= 6; xx++) { const px = it.x + xx, py = it.y + yy; if (px >= 0 && py >= 0 && px < W && py < H && xx * xx / 36 + (yy + 4) ** 2 / 30 < 1) under[py * W + px] = 1; }
    for (let i = 0; i < N; i++) if (under[i] && !kind[i] && !road[i]) { img[i * 3] *= 0.6; img[i * 3 + 1] *= 0.64; img[i * 3 + 2] *= 0.66; } }
  // reed tufts on the water's edges, sedge clumps across the open fen
  for (let k = 0; k < 6000; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] || road[i] || lane[i] || dR[i] < 9 || lawnQ(x, y) < 1.15 || clearAt(x, y, 4) || STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 8)) continue;
    if (dW[i] < 5 && R() < 0.15) add(tuft((R() * 8) | 0, true), x, y);
    else if (reedy[i] <= 0 && R() < 0.012) add(tuft((R() * 8) | 0, false), x, y);
  }
  // loose trees: willows and dead trees on the banks, in twos and threes
  for (let k = 0; k < 900; k++) {
    const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0); if (!free(x, y, 6)) continue;
    if (items.some((it) => Math.abs(it.x - x) < 9 && Math.abs(it.y - y) < 6)) continue;
    if (dW[i] < 7 && R() < 0.05) { add(R() < 0.55 ? willow((R() * 12) | 0, R() < 0.4) : deadTree((R() * 12) | 0), x, y, { tree: 1 });
      if (R() < 0.6 && free(x + 8, y + 3, 6)) add(alder(((R() * 6) | 0) + 20), x + 8, y + 3, { tree: 1 }); }
    else if (Hf[i] < 6 && R() < 0.003) add(deadTree((R() * 12) | 0, 0.8 + R() * 0.4), x, y, { tree: 1 });
  }
  // drowned trees standing in the shallows, thickest by Wightwood where the beck spills in
  for (let k = 0; k < 900; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 10) continue; if (R() < (deadWood(x, y) || x > 500 && y < 240 ? 0.6 : 0.93)) continue; add(deadTree((R() * 12) | 0, 0.9), x, y, { wet: 1, reflect: 1 }); }
  // ---- Drownholm: tarred timber and slate both sides of the causeway on its holm, the market at its middle with the
  // hall, the cross and the well, a back lane to the east staithe, the bell tower at the holm's west end, punts at the staithes
  const wetY = (x, y) => { for (let d = 0; d < 12; d++) for (const sg of [1, -1]) { const yy = y + d * sg; if (yy >= 0 && yy < H && kind[yy * W + x] && dL[yy * W + x] >= 2) return yy; } return y; };
  const rsp = smooth(ROAD, 10), rx = (yy) => { for (let k = 0; k < rsp.length - 1; k++) { const a = rsp[k], b = rsp[k + 1]; if ((a[1] - yy) * (b[1] - yy) <= 0 && a[1] !== b[1]) return lerp(a[0], b[0], (yy - a[1]) / (b[1] - a[1])); } return TOWN.x; };
  for (const [yy, dx, sd, fm] of [
    [522, -15, 11, "w10"], [533, -16, 12, "gable"], [544, -28, 13, "w14"], [578, -26, 14, "gable"], [590, -15, 15, "w14"],    // west, on the road
    [524, -38, 16, "w10"], [566, -42, 17, "L"], [586, -40, 18, "w10"],                                                         // west, behind
    [522, 19, 19, "w14"], [534, 15, 20, "gable"], [590, 16, 21, "w10"],                                                       // east, on the road
    [556, 50, 22, "gable"], [558, 66, 23, "w10"], [560, 82, 24, "w14"]])                                                      // north of the back lane
    add(townhouse(sd, fm), rx(yy) + dx, yy, { house: 1 });
  add(marketHall(), rx(552) + 30, 552, { house: 1 });
  add(cross(), rx(568) - 17, 570); add(wellHead(), rx(546) + 18, 546); add(stall(1), rx(552) - 21, 554); add(stall(2), rx(568) + 20, 570);
  for (const [yy, dx] of [[516, -11], [516, 11], [598, -11], [598, 11], [541, -11], [574, 12]]) add(lantern(), rx(yy) + dx, yy);
  add(belltower(), 786, 548, { house: 1 }); for (let k = 0; k < 10; k++) add(grave(k), 774 + (k % 5) * 6, 556 + ((k / 5) | 0) * 6 + (k % 2));
  add(punt(1), 824, wetY(824, 507) + 1, { reflect: 1 }); add(punt(2), 880, wetY(880, 512) + 1, { reflect: 1 });
  add(punt(3), 936, wetY(936, 594) + 1, { reflect: 1 }); add(punt(4), 868, wetY(868, 610) + 1, { reflect: 1 });
  // ---- the fishing hamlet on the east shore at the Drown's head: cottages along its lane, a well, punts at the jetty, eel traps
  for (const [x, y, sd, rf] of [[622, 236, 1, "thatch"], [642, 234, 2, "thatch"], [664, 237, 3, "slate"], [688, 241, 4, "thatch"], [630, 270, 5, "thatch"], [660, 271, 6, "thatch"], [694, 270, 7, "slate"]])
    add(cottage(sd, rf), x, y, { house: 1 });
  add(wellHead(), 676, 260);
  add(punt(5), 594, wetY(594, 256) + 1, { reflect: 1 }); add(punt(6), 600, wetY(600, 244) + 1, { reflect: 1 });
  for (let k = 0; k < 6; k++) add(post(k), 606 + k * 4, 330 + k * 3, { reflect: 1 });    // an eel weir across the Drown's head
  // ---- the lake's ruins: the gutted tower-house on its island, fallen blocks, a birch and alders on the island's tail;
  // the broken causeway of stepping stones to the south shore; the drowned church tower and roofs; the watchtower stump
  add(keep(), KEEP.x, KEEP.y, { reflect: 1 });
  for (const [dx, dy, sd] of [[34, 2, 61], [-14, 4, 62], [40, 5, 63]]) add(cairn(sd, 0.5), KEEP.x + dx, KEEP.y + dy, { reflect: 1 });
  add(alder(23), 352, 296, { tree: 1 }); add(birch(2), 360, 300, { tree: 1 }); add(alder(25), 272, 294, { tree: 1 });
  for (let k = 0; k < 13; k++) { if (k === 4 || k === 5 || k === 9) continue; const t = k / 12; add(kerb(), lerp(296, 262, t) + (k % 2), lerp(316, 412, t), { reflect: 1 }); }
  add(sunk(belltower(), 20, "bellsunk"), CHURCH.x, CHURCH.y, { reflect: 1, wet: 1 });
  for (const [dx, dy, k] of [[-30, 22, 1], [-16, 25, 2], [14, 28, 3], [28, 31, 4]]) add(drownedSlate(k), CHURCH.x + dx, CHURCH.y + dy, { reflect: 1 });   // the drowned street's roofs, in a row
  for (let k = 0; k < 7; k++) add(post(k + 3), CHURCH.x - 40 + k * 6, CHURCH.y + 44 + (k % 3), { reflect: 1 });   // the drowned street's fence line
  add(stump(), 436, 146, { reflect: 1 }); for (const [dx, dy] of [[9, 1], [12, 3], [-8, 2]]) add(kerb(), 436 + dx, 146 + dy);
  // lone fen cottages on their holms, each with a punt drawn up; the reed island with its dead tree
  for (const [k, cx, cy, rr] of [[1, 520, 374, 17], [2, 172, 332, 14]]) { add(cottage(30 + k, k === 1 ? "slate" : "thatch"), cx - 1, cy + 3, { house: 1 });
    add(punt(7 + k), cx + rr + 6, wetY(cx + rr + 6, cy + 3) + 1, { reflect: 1 }); add(cairn(50 + k, 0.5), cx - rr + 4, cy + 3); }
  add(deadTree(5, 1.1), 236, 200, { tree: 1 }); for (let k = 0; k < 6; k++) add(tuft(k, true), 216 + k * 7, 198 + (k % 2) * 3);
  // the spring: water out from under a rock
  add(cairn(70, 0.7), SPRING[0] + 2, SPRING[1] + 1);
  items.sort((a, b) => a.y - b.y);
  // rule 5 check: every placed sprite whose opaque pixels lie on the causeway or a lane
  CHECKS.onRoad = items.map((it) => { const s = it.s; let n = 0;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { if (!s.c[y * s.w + x]) continue; const X = it.x - s.ax + x, Y = it.y - s.ay + y;
      if (X >= 0 && Y >= 0 && X < W && Y < H && (road[Y * W + X] || lane[Y * W + X])) n++; }
    return n ? { x: it.x, y: it.y, w: s.w, h: s.h, n, tags: Object.keys(it).filter((k) => !"sxy".includes(k)).join(",") } : null; }).filter(Boolean);
  CHECKS.bridges = BRIDGES.map((b) => b.map(Math.round));
  // shadows: every sprite pixel thrown along the fall by its height above its base
  const len = S.len;
  for (const it of items) { const s = it.s;
    for (let x = 0; x < s.w; x++) { let top = -1; for (let y = 0; y < s.h; y++) if (s.c[y * s.w + x]) { top = y; break; } if (top < 0) continue;
      const z = s.ay - top; if (z < 1) continue; const X = it.x - s.ax + x, n = Math.ceil(z * len * 1.1) + 1;
      for (let k = 0; k <= n; k++) { const zz = (k / n) * z; if (!s.c[Math.max(0, Math.round(s.ay - zz)) * s.w + x] && zz > 1.5) continue;
        const px = Math.round(X + S.fall[0] * zz * len), py = Math.round(it.y + S.fall[1] * zz * len * 0.8);
        if (px >= 0 && py >= 0 && px < W && py < H) shadow[py * W + px] = 2; } } }
  for (let i = 0; i < N; i++) if (shadow[i]) {
    const m = kind[i] ? [0.75, 0.78, 0.85] : S.shade;
    img[i * 3] *= m[0]; img[i * 3 + 1] *= m[1]; img[i * 3 + 2] *= m[2];
  }
  // reflections, then the sprites
  const wins = [], smokes = [], spr = new Uint8Array(N);
  for (const it of items) { const s = it.s, x0 = it.x - s.ax;
    if (it.reflect) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (!c) continue;
      const ry = it.y + (s.ay - y) + 1, rx2 = x0 + x + ((ry >> 1) % 2 ? 1 : 0); if (rx2 < 0 || ry < 0 || rx2 >= W || ry >= H) continue; const j = ry * W + rx2; if (!kind[j]) continue;
      if (hash(rx2, ry, 7) < 0.15) continue; const o = [img[j * 3], img[j * 3 + 1], img[j * 3 + 2]]; put(j, mix(o, c, 0.38)); }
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
    const xx = x - 32, y = clamp(yy - 8, 0, H - 1), j = y * W + clamp(xx, 0, W - 1), hh = Hf[j];
    const wisp = fbm(xx * 0.0035, y * 0.022, 301, 4), brk = fbm(xx * 0.012, y * 0.05, 302, 3);
    const low = clamp(1 - (hh - 1) / 6) * (lake[j] ? 0.55 : 1);   // thinner over open water, so the lake reads as water
    const lq = lawnQ(clamp(xx, 0, W - 1), y), lawnMist = 0.4 * smoothstep(1.4, 0.6, lq) * smoothstep(0.46, 0.62, fbm(xx * 0.004, y * 0.045, 303, 3));
    mistBase[yy * MW + x] = Math.max(smoothstep(0.5, 0.72, wisp) * smoothstep(0.35, 0.65, brk) * low, lawnMist);
  }
  const wisps = []; { const R2 = rng(77); for (let k = 0; k < 8000 && wisps.length < 12; k++) { const x = R2() * W | 0, y = R2() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 3 || dL[i] > 14 || wisps.some(([a, b]) => Math.hypot(a - x, b - y) < 70)) continue; wisps.push([x, y, R2() * 6.28]); } }
  const glints = []; { const R3 = rng(91); for (let k = 0; k < 6000 && glints.length < 90; k++) { const x = R3() * W | 0, y = R3() * H | 0;
    if (!lake[y * W + x] || dL[y * W + x] < 16 || glints.some(([a, b]) => Math.abs(a - x) < 24 && Math.abs(b - y) < 10)) continue; glints.push([x, y, R3() * 6.28, 2 + (R3() * 3 | 0)]); } }
  return { out, kind, dL, rs, rd, road, mistBase, MW, wins, smokes, wisps, glints, weirs, S, shadow };
}

// ---------- a frame ----------
function frameInto(d, B, frame) {
  const { kind, dL, rs, rd, S } = B, f12 = frame % BASE, ph = (f12 / BASE) * Math.PI * 2, phL = (frame / FRAMES) * Math.PI * 2;
  const set = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = lerp(d[i], c[0], a); d[i + 1] = lerp(d[i + 1], c[1], a); d[i + 2] = lerp(d[i + 2], c[2], a); };
  const warm = S.warm ? S.col : [230, 236, 228];
  // the rivers flow: dashes slide downstream, a whole pattern period per loop (seamless)
  const FP = 36, shift = (f12 / BASE) * FP;
  for (let i = 0; i < W * H; i++) {
    if (kind[i] === 2 && rs[i] >= 0 && rd[i] < 0.7) { const u = ((rs[i] - shift) % FP + FP) % FP, slot = Math.floor(u / 9), lat = Math.floor(rd[i] * 3);
      if (u % 9 < 2.2 && hash(slot, lat + (i % 7), 501) > 0.5) set(i % W, (i / W) | 0, mix(P.chan[5], warm, S.warm ? 0.25 : 0.1), 0.7); }
  }
  // the lake: slow glints on the open water, each swelling and fading once a loop
  for (const [gx, gy, p0, gl] of B.glints) { const a = Math.sin(phL + p0); if (a < 0.55) continue;
    for (let k = 0; k < gl; k++) set(gx + k, gy, mix(P.fenW[6], warm, S.warm ? 0.35 : 0.15), (a - 0.55) * 1.4); }
  // the mist drifts round a long flat ellipse once a loop (40 px east-west, 12 north-south): no stop, no seam
  const dx = Math.round(20 * Math.cos(phL)) + 32, dy = Math.round(6 * Math.sin(phL)) + 8, mc = S.mist;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = B.mistBase[(y + dy) * B.MW + x + dx];
    const aa = a * (0.9 + 0.1 * Math.sin(phL + y * 0.03)) * (B.road[y * W + x] ? 0.5 : 1); if (aa < 0.05) continue;
    set(x, y, mc, aa > 0.55 ? 0.3 : aa > 0.25 ? 0.2 : (bay(x, y) < 0.5 ? 0.12 : 0.06)); }
  // a cloud's shadow drifting over the lake
  { const cx = 480 + 70 * Math.sin(phL), cy = 330 + 20 * Math.cos(phL);
    for (let y = Math.max(0, cy - 120 | 0); y < Math.min(H, cy + 120); y++) for (let x = Math.max(0, cx - 220 | 0); x < Math.min(W, cx + 220); x++) {
      const q = ((x - cx) / 210) ** 2 + ((y - cy) / 110) ** 2 + (vnoise(x * 0.02, y * 0.03, 601) - 0.5) * 0.6; if (q > 1) continue;
      if ((1 - q) * 1.4 > bay(x, y)) { const i = (y * W + x) * 4; d[i] *= 0.86; d[i + 1] *= 0.87; d[i + 2] *= 0.92; } } }
  // lit windows: the amber pane over the mist, and at golden (or in mist) a hard one-tone warm halo
  for (const [x, y, b, ww = 2, hh = 2] of B.wins) {
    const f = 0.85 + 0.15 * hash(x, frame, 701), on = S.lamps > 0.6, fog = B.mistBase[(Math.min(H - 1, y) + dy) * B.MW + clamp(x + dx, 0, B.MW - 1)] > 0.18;
    if (on || fog) for (let yy = -1; yy <= hh; yy++) for (let xx = -1; xx <= ww; xx++) if (xx < 0 || yy < 0 || xx >= ww || yy >= hh) set(x + xx, y + yy, [222, 140, 62], on ? 0.5 * b : 0.32);
    const c = on ? (f > 0.93 ? [255, 236, 150] : [255, 208, 110]) : [206, 144, 62];
    for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) set(x + xx, y + yy, c, on ? 1 : 0.8);
  }
  // smoke from the chimneys: puffs rising and leaning east, a whole cycle per loop
  for (const [sx, sy] of B.smokes) for (let k = 0; k < 4; k++) { const age = ((f12 / BASE) + k / 4) % 1, px = sx + age * 7 + Math.sin(age * 6 + sx) * 1.2, py = sy - age * 16, r = 1.3 + age * 1.8;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const q = (x * x + y * y) / (r * r); if (q > 1) continue;
      const c = y < 0 && x <= 0 ? (S.warm ? [214, 186, 170] : [190, 192, 188]) : (S.warm ? [150, 126, 130] : [150, 154, 152]);
      set(Math.round(px + x), Math.round(py + y), c, (0.7 - age * 0.55) * (q > 0.6 ? 0.6 : 1)); } }
  // will-o'-wisps over the pools and the lake's dead shallows
  B.wisps.forEach(([wx, wy, p0], k) => { const f = 0.5 + 0.5 * Math.sin(ph * 2 + p0 + k), x = Math.round(wx + Math.sin(ph + p0) * 2), y = Math.round(wy - 4 - Math.sin(ph * 2 + p0));
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { const r = Math.hypot(xx, yy * 1.2); if (r > 5 || bay(x + xx, y + yy) > (1 - r / 5) * (0.5 + 0.5 * f)) continue; set(x + xx, y + yy, [110, 210, 180], 0.3); }
    set(x, y, [220, 255, 240], 0.7 + 0.3 * f); set(x + 1, y, [160, 240, 210], 0.5 * f); set(x, y - 1, [170, 250, 220], 0.4 + 0.5 * f);
    set(x, y + 7, [140, 230, 200], 0.35 * f); set(x, y + 8, [110, 200, 170], 0.25 * f); });
  // white water over the weir, across the Wend's whole width
  for (const [fx, fy, ux, uy, hw] of B.weirs) for (let k = 0; k < 6; k++) for (let l = -hw; l <= hw; l++) {
    const x = Math.round(fx + ux * k - uy * l), y = Math.round(fy + uy * k + ux * l); if (x < 0 || y < 0 || x >= W || y >= H || kind[y * W + x] !== 2) continue;
    if (k < 1 || hash(k * 3 + l + 40, frame % BASE, 511) > 0.3 + k * 0.1) set(x, y, [226, 232, 224], k < 1 ? 0.85 : 0.7 - k * 0.08); }
  // crows wheeling over the keep, the drowned church and Wightwood: circling, so the loop closes
  const bird = (x, y, flap, c) => { x = Math.round(x); y = Math.round(y); set(x, y, c); if (flap) { set(x - 1, y - 1, c); set(x + 1, y - 1, c); } else { set(x - 1, y, c); set(x + 1, y, c); set(x - 2, y + 1, c, 0.6); set(x + 2, y + 1, c, 0.6); } };
  for (let k = 0; k < 3; k++) { const a = ph + k * 2.09; bird(KEEP.x + 6 + Math.cos(a) * 26, KEEP.y - 50 + Math.sin(a) * 9, (frame + k) % 3 === 1, [30, 26, 30]); }
  for (let k = 0; k < 2; k++) { const a = -ph + k * 3.14; bird(CHURCH.x + Math.cos(a) * 16, CHURCH.y - 28 + Math.sin(a) * 6, (frame + k) % 3 === 0, [30, 26, 30]); }
  for (let k = 0; k < 4; k++) { const a = ph + k * 1.57; bird(860 + Math.cos(a) * 44, 40 + Math.sin(a) * 16 + k * 3, (frame + k) % 3 === 2, [30, 26, 30]); }
  // a punt poled along the lake's east shallows and back
  { const x = Math.round(540 + 18 * Math.sin(ph)), y = 300;
    for (let k = -4; k <= 4; k++) { set(x + k, y, P.bark[3]); set(x + k, y + 1, P.bark[1]); set(x + k, y + 2, [20, 30, 26], 0.4); }
    set(x - 1, y - 1, [70, 56, 48]); set(x - 1, y - 2, [96, 80, 60]); set(x - 1, y - 3, [60, 50, 40]); set(x + 3, y - 4, P.bark[2]); set(x + 3, y - 3, P.bark[2]); }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  const B = CACHE[sun] || (CACHE[sun] = bake(sun));
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"), id = ctx.createImageData(W, H);
  id.data.set(B.out); frameInto(id.data, B, frame % FRAMES); ctx.putImageData(id, 0, 0);
}
