// ============ World map rework, round 1, PART B: the HOLLOWFEN close up (a concept patch) ============
// Brief: art/briefs/worldmap-round1.md (PART B, and "The owner's pick: L"). A real piece of layout L
// (concept/worldmap/layout-l.js): map units x 955..1195, y 975..1135 at 4 art px a unit (960 x 640 art px).
// The east side of the Ald Delta: the Wend's branches fan out through reed and wet ground on the left, the land
// turns to true fen (black pools, willow carr, dead trees, mist) toward the Drowned Heart in the top-right corner;
// the Cairn Water runs out of the Heart past the Cairnfields at the foot of the Barrow Downs (bottom right). Stops:
// the Lichgate, the Reedmaze, the Cairnfields, on the King's-era causeway. The drowned south coast is pulled in at
// the bottom-left corner (in L it lies ~200 units further south: a compression for the concept, said in `note`).
//
// How it is made: every pixel from fields (height, water kind, distance to shore / water, reediness), coloured
// through short hand-picked ramps with Bayer dither only at the steps; sprites (willows, dead trees, houses, the
// chapel, the abbey arcade, cairns) sculpted per pixel, lit upper-left, with the tinted one-pixel outline (C);
// every sprite and the downs cast a shadow along the sun's fall. The land bakes ONCE per sun (cached); a frame
// only adds the moving bits (flow, swell and surf, mist, cloud shadow, wisps, smoke, birds, a punt, windows).

export const FRAMES = 12;
export const note =
  "The Hollowfen where the Ald Delta gives out: on the left the Wend splits into a fan of little channels through " +
  "reed beds and wet ground, running out to a drowned bit of coast (half-sunk roofs, dead trees and old posts in the " +
  "silt); across the middle it turns to true fen, black pools, willow carr and grey dead trees, rust and ochre " +
  "coming into the green; top right the Drowned Heart with an abbey arcade standing in it, the Cairn Water running " +
  "out of it past the Cairnfields under the Barrow Downs (turning bracken, cairns, a stone row). The old causeway " +
  "links the Lichgate (a roofless chapel and its graveyard), the Reedmaze and the Cairnfields, with a stone bridge " +
  "over the Cairn Water; a lived-in fen hamlet sits on its hump with smoke and lit windows. Mist lies in bands over " +
  "the low ground, wisps flicker over the pools. Golden hour: warm light from the west, long shadows east off every " +
  "tree, house and the downs, windows lit. Compressed: in L the coast lies ~200 units further south.";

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
const pickG = (ramp, t, x, y) => { t = clamp(t, 0, ramp.length - 1); let i = Math.floor(t); if (t - i > vnoise(x * 0.55, y * 0.7, 9) * 0.7 + hash(x, y, 8) * 0.3) i++; return ramp[Math.min(ramp.length - 1, i)]; };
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
const STOPS = [[420, 140], [440, 476], [726, 562]];      // the Lichgate, the Reedmaze, the Cairnfields
const STOP_R = 26;
const ROAD = [[478, -14], [452, 54], [421, 140], [404, 232], [418, 340], [440, 476], [520, 486], [610, 500], [680, 528],
  [726, 562], [764, 536], [800, 522], [880, 506], [975, 494]];
const HEART = { x: 1010, y: -40, rx: 260, ry: 160 };       // the Drowned Heart
const MAZE = { x: 532, y: 566, rx: 58, ry: 30 };           // the Reedmaze's mere
const CHANNELS = [                                           // [points, width at head, width at tail]
  [[[150, -20], [96, 50], [44, 112], [8, 180], [-20, 236]], 24, 22],                    // the Wend (west, leaving)
  [[[150, -20], [204, 70], [244, 150], [296, 268], [318, 360], [326, 470], [334, 560], [344, 660]], 15, 14],  // east branch
  [[[44, 112], [86, 176], [120, 252], [138, 340], [150, 430], [178, 520], [214, 590], [236, 660]], 11, 12],
  [[[8, 180], [32, 260], [44, 340], [60, 420], [70, 500]], 8, 9],
  [[[296, 268], [256, 330], [232, 400], [226, 470], [242, 560], [268, 650]], 9, 10],
  [[[120, 252], [168, 292], [206, 330]], 6, 5],
  [[[150, 430], [110, 470], [86, 540]], 6, 7],
  [[[318, 360], [372, 392], [404, 420]], 5, 4],
  [[[204, 70], [252, 52], [300, 30], [342, -20]], 7, 7],
];
const CAIRN = [[[880, 70], [858, 150], [834, 240], [810, 330], [782, 430], [764, 520], [748, 600], [730, 700]], 13, 16];
const COAST = [[-20, 448], [40, 470], [92, 520], [140, 548], [190, 576], [234, 598], [270, 612], [320, 626], [360, 652]];
const HAMLET = { x: 612, y: 268 };

// ---------- field building ----------
function fields() {
  const N = W * H;
  const Hf = new Float32Array(N), kind = new Uint8Array(N), rs = new Float32Array(N).fill(-1);
  const rd = new Float32Array(N).fill(9);  // channel: distance / half-width
  const road = new Uint8Array(N);
  const coastY = (x) => { for (let i = 0; i < COAST.length - 1; i++) { const a = COAST[i], b = COAST[i + 1]; if (x >= a[0] && x <= b[0]) return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return 1e9; };
  // height: the Barrow Downs (bottom right), the hamlet's hump, the Lichgate's knoll, fen hummocks
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const dx = (x - 975) / 290, dy = (y - 668) / 200;
    let downs = clamp(1 - Math.sqrt(dx * dx + dy * dy) + (fbm(x * 0.012, y * 0.012, 3) - 0.5) * 0.5);
    downs = smoothstep(0.08, 0.42, downs) * 22 + downs * 12;
    const hum = 4 * clamp(1 - Math.hypot((x - HAMLET.x) / 66, (y - HAMLET.y) / 44)) ** 1.5;
    const knoll = 6 * clamp(1 - Math.hypot((x - 400) / 90, (y - 128) / 60)) ** 1.5;
    let h = 1 + downs + hum + knoll + (fbm(x * 0.05, y * 0.05, 7, 3) - 0.5) * 2.2;
    // the barrows on the downs: round mounds and one long barrow
    for (const [bx, by, rx, ry, bh] of BARROWS) { const q = ((x - bx) / rx) ** 2 + ((y - by) / ry) ** 2; if (q < 1) h += bh * Math.sqrt(1 - q); }
    Hf[i] = h;
    // the sea (drowned coast)
    const cy = coastY(x) + (fbm(x * 0.04, y * 0.02, 11) - 0.5) * 26 + (vnoise(x * 0.2, y * 0.2, 12) - 0.5) * 4;
    if (y > cy) kind[i] = 3;
    // still waters
    const isle = ((x - 92) / 24) ** 2 + ((y - 604) / 11) ** 2 < 1 + (vnoise(x * 0.2, y * 0.2, 4) - 0.5) * 0.6;
    if (isle) kind[i] = 0, Hf[i] = 3;
    const e = (o, s, a) => ((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2 < 1 + (fbm(x * 0.02, y * 0.02, s) - 0.5) * a;
    if (e(HEART, 21, 0.5) || e(MAZE, 22, 0.7) || e({ x: 586, y: 548, rx: 26, ry: 18 }, 23, 0.7)) kind[i] = 1;
    // the true fen's black water: lagoons in a maze of peat banks, more of it toward the Heart and the east
    const g = clamp((x - 430) / 480) * 0.7 + clamp((300 - y) / 300) * 0.5 * clamp((x - 500) / 300);
    const fw = fbm(x * 0.016, y * 0.024, 24, 4) + (vnoise(x * 0.12, y * 0.12, 25) - 0.5) * 0.06;
    if (x > 440 && fw > 0.69 - g * 0.13 && h < 6 && Math.hypot(x - HAMLET.x, y - HAMLET.y) > 70 && !STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 14)) kind[i] = 1;
  }
  // pools: the real fen pool west of the Reedmaze, then scattered black pools, thicker toward true fen
  const R = rng(91), pools = [[184, 500, 34, 19], [652, 404, 20, 11], [880, 320, 16, 9]];
  for (let k = 0; k < 400 && pools.length < 26; k++) {
    const x = 380 + R() * 560, y = 100 + R() * 470, r = 3 + R() * R() * R() * 26;
    if (R() > 0.25 + clamp((x - 380) / 500) * 0.5 + clamp((300 - y) / 300) * 0.3) continue;
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + r + 10)) continue;
    if (Math.hypot(x - HAMLET.x, y - HAMLET.y) < 70 || Math.hypot(x - 330, y - 120) < 80) continue;
    if (Hf[(y | 0) * W + (x | 0)] > 7) continue;
    if (pools.some(([px, py, pr]) => Math.hypot(px - x, py - y) < pr + r + 16)) continue;
    pools.push([x, y, r * (1.1 + R() * 0.8), r * (0.6 + R() * 0.3)]); if (r > 8 && R() < 0.6) pools.push([x + r * 1.3, y + (R() - 0.5) * r, r * 0.8, r * 0.5]);
  }
  for (let k = 0; k < 30; k++) { // small dark pools between the delta's channels
    const x = 20 + R() * 330, y = 40 + R() * 420, r = 2 + R() * 6;
    if (Math.hypot(x - 420, y - 140) < 90) continue;
    pools.push([x, y, r * 1.5, r * 0.8]);
  }
  for (const [px, py, rx, ry] of pools) {
    for (let y = Math.max(0, py - ry - 4 | 0); y < Math.min(H, py + ry + 4); y++) for (let x = Math.max(0, px - rx - 4 | 0); x < Math.min(W, px + rx + 4); x++) {
      const q = ((x - px) / rx) ** 2 + ((y - py) / ry) ** 2;
      if (q < 1 + (vnoise(x * 0.15, y * 0.15, 31) - 0.5) * 0.7) { const i = y * W + x; if (kind[i] === 0) kind[i] = 1; }
    }
  }
  // channels: the Wend's branches and the Cairn Water
  const lay = ([pts, w0, w1], tag) => {
    const sp0 = smooth(pts, 10), sp = sp0.map((p, i) => { const a = sp0[Math.max(0, i - 1)], b = sp0[Math.min(sp0.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m = (fbm(i * 0.1, tag * 3.1, 44, 3) - 0.5) * 30 * Math.min(1, i / 12, (sp0.length - 1 - i) / 12); return [p[0] - (b[1] - a[1]) / l * m, p[1] + (b[0] - a[0]) / l * m]; });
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
  for (let j = 0; j < N; j++) if (road[j]) { if (kind[j] === 2 && Math.abs((j % W) - 776) < 30) road[j] = road[j] === 2 ? 4 : 3; else kind[j] = 0; }
  return { Hf, kind, rs, rd, road, pools, coastY };
}
const WOODS = [[905, 300, 115, 200], [650, 400, 110, 46], [470, 622, 120, 40], [760, 206, 44, 26], [560, 160, 50, 22]];
const woodD = (x, y) => { let d = 0; for (const [cx, cy, rx, ry] of WOODS) d = Math.max(d, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry)); return d + (fbm(x * 0.03, y * 0.035, 211) - 0.5) * 1.1 + 0.3; };
const BARROWS = [[862, 584, 14, 9, 5], [930, 560, 11, 7, 4], [905, 622, 26, 8, 5], [820, 626, 10, 6, 3.5]];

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
  o.win = s.win.map(([x, y, b]) => [x + 1, y + 1, b]); o.smoke = s.smoke.map(([x, y]) => [x + 1, y + 1]); o.noShade = s.noShade;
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
function cottage(seed, roof = "thatch") {
  return memo(`h${seed}${roof}`, () => {
    const R = rng(seed + 5), w = 12 + (R() * 3 | 0), h = 12, s = new Spr(w, h, w >> 1, h - 1), rr = roof === "slate" ? P.slate : P.thatch;
    const ridge = 1, eave = 6;
    for (let y = ridge; y <= eave; y++) for (let x = 0; x < w; x++) {
      const inset = Math.max(0, ridge + 1 - y); if (x < inset || x >= w - inset) continue;
      const t = y === ridge ? rr.length - 1 : y === eave ? 0 : (rr.length - 1) * (1 - (y - ridge) / (eave - ridge)) * 0.8 + 0.6;
      s.set(x, y, pick(rr, t + (x > w - 3 ? -1 : 0) + (hash(x, y, seed) - 0.5) * 0.8, x, y));
    }
    for (let y = eave + 1; y < h; y++) for (let x = 1; x < w - 1; x++) s.set(x, y, P.wall[x > w - 4 ? 1 : y === eave + 1 ? 2 : 3]);
    s.set(3, h - 2, P.bark[1]); s.set(3, h - 1, P.bark[1]);                 // the door
    const wx = w - 6; s.set(wx, h - 3, [60, 46, 34]); s.win.push([wx, h - 3, 1]); s.win.push([6, h - 3, 0.8]); s.set(6, h - 3, [60, 46, 34]);
    const cx = R() > 0.5 ? 2 : w - 3; s.set(cx, 0, P.stone[2]); s.set(cx, 1, P.stone[3]); s.set(cx + 1, 0, P.stone[1]); s.smoke.push([cx, -1]);
    return s;
  });
}
// the Lichgate's roofless chapel: walls seen from above-front, a west gable with a lancet, the east end fallen
function chapel() {
  return memo("chapel", () => {
    const w = 26, h = 20, s = new Spr(w, h, 13, h - 1), St = P.stone;
    for (let y = 4; y < 14; y++) for (let x = 6; x < 25; x++) {                      // the floor inside: grass and rubble
      const inner = x > 7 && x < 23 && y > 5 && y < 12; s.set(x, y, inner ? pick(P.downs, 2 + hash(x, y, 9) * 1.6, x, y) : St[3 + (y < 5 ? 1 : 0)]);
    }
    for (let x = 6; x < 25; x++) { const top = 13 - (x > 19 ? (hash(x, 1) * 3 | 0) : 0); for (let y = top; y < h; y++) s.set(x, y, St[x > 22 ? 1 : y === top ? 4 : 2]); }
    for (let y = 0; y < h; y++) for (let x = 0; x < 7; x++) {                          // the west gable
      const peak = Math.abs(x - 3) + 0; if (y < peak) continue; s.set(x, y, St[x < 2 ? 4 : x > 5 ? 1 : 3]);
    }
    for (let y = 6; y < 13; y++) s.set(3, y, [24, 22, 26]); s.set(3, 5, [40, 36, 40]);  // the lancet
    for (let x = 12; x < 22; x += 3) for (let y = 15; y < 18; y++) s.set(x, y, [30, 26, 28]);  // windows in the south wall
    return s;
  });
}
function belltower() { return memo("bell", () => { const w = 8, h = 24, s = new Spr(w, h, 4, h - 1);
  for (let y = 4; y < h; y++) for (let x = 1; x < 7; x++) s.set(x, y, P.stone[x === 1 ? 5 : x > 4 ? 1 : y % 5 === 0 ? 2 : 3]);
  for (let y = 0; y < 5; y++) for (let x = 0; x < w; x++) if (Math.abs(x - 3.5) <= y * 0.9) s.set(x, y, P.slate[y === 0 ? 3 : x > 4 ? 0 : 2]);
  s.set(3, 7, [24, 22, 26]); s.set(4, 7, [24, 22, 26]); s.set(3, 8, [24, 22, 26]); s.set(4, 8, [40, 34, 30]);       // the belfry
  s.set(3, 16, [60, 46, 34]); s.win.push([3, 16, 1]); s.set(3, h - 1, P.bark[0]); s.set(3, h - 2, P.bark[0]); return s; }); }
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
function post(seed) { return memo(`p${seed}`, () => { const h = 3 + seed % 3, s = new Spr(2, h, 0, h - 1); for (let y = 0; y < h; y++) { s.set(0, y, P.bark[3]); s.set(1, y, P.bark[1]); } return s; }); }

// ---------- the bake ----------
const CACHE = {};
function bake(sunId) {
  const S = SUNS[sunId] || SUNS.noon;
  const F = fields(), { Hf, kind, rs, rd, road } = F, N = W * H;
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
    const downs = smoothstep(4, 10, h - (fbm(x * 0.03, y * 0.03, 51) - 0.5) * 4);
    let c;
    if (road[i]) { // the causeway: worn flags on a gravel bed, darker verges
      const flag = vnoise(x * 0.05, y * 0.05, 61) > 0.45, edge = road[i] === 1 || road[i] === 3;
      let t = 3 + (hash(x, y, 62) - 0.5) * 0.8 + relief * 0.4;
      if (flag && !edge) { const fx = (x + (Math.floor(y / 3) % 2) * 2) % 4, fy = y % 3; if (fx === 0 || fy === 0) t -= 1.4; else t += 0.5; }
      if (edge) t -= 1.6;
      c = pickG(P.road, t, x, y);
    } else if (dS[i] < 10 + vnoise(x * 0.05, y * 0.05, 71) * 10) { // the drowned shore: silt and mud flats, a little salt grass
      const t = 1.6 + dS[i] * 0.14 + (vnoise(x * 0.12, y * 0.3, 72) - 0.5) * 1.6 + relief * 0.4;
      c = dS[i] > 9 && vnoise(x * 0.08, y * 0.08, 73) > 0.5 ? pickG(P.sedge, t, x, y) : pickG(P.mud, t, x, y);
    } else if (downs > 0.5) { // the Barrow Downs: grass, heather and turning bracken in drifts
      const b = fbm(x * 0.02, y * 0.026, 81) + (vnoise(x * 0.25, y * 0.25, 84) - 0.5) * 0.1, he = fbm(x * 0.03, y * 0.03, 82) + (vnoise(x * 0.25, y * 0.25, 85) - 0.5) * 0.1;
      const t = 3 + relief * 1.3 + (fbm(x * 0.06, y * 0.06, 83) - 0.5) * 1.6 + (hash(x, y, 86) > 0.9 ? 0.9 : 0) - (hash(x, y, 87) > 0.9 ? 0.9 : 0);
      const br = smoothstep(0.5, 0.64, b) * (vnoise(x * 0.5, y * 0.5, 88) > 0.3 ? 1 : 0.4), hm = smoothstep(0.6, 0.74, he) * 0.6;
      c = mix(mix(pickG(P.downs, t, x, y), pickG(P.heather, t * 0.7 + 0.6, x, y), hm), pickG(P.rust, t + 0.6, x, y), br);
    } else {
      // reed ground: dense in the delta, in beds round the water in the fen
      const rn = fbm(x * 0.022, y * 0.03, 91);
      const rv = rn * 0.9 + wet * 0.45 * (vnoise(x * 0.03, y * 0.03, 94) > 0.4 ? 1 : 0.3) + delta * 0.5 + (vnoise(x * 0.12, y * 0.12, 95) - 0.5) * 0.25 - 1.0 - downs;
      const stopClear = STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 4) || Math.hypot(x - HAMLET.x, y - HAMLET.y) < 52 || Math.hypot(x - 380, y - 130) < 64;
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
                const ft = 3.2 + relief + (fbm(x * 0.025, y * 0.03, 103) - 0.5) * 1.6 - wet * 1.2 + (hash(x, y, 102) > 0.93 ? 0.8 : 0) - (hash(x, y, 107) > 0.94 ? 0.9 : 0);
        const am = smoothstep(0.5, 0.7, oc) * 0.85, wm = smoothstep(0.4, 0.8, wet);
        c = mix(mix(pickG(P.fen, ft, x, y), pickG(P.sedge, ft, x, y), wm), pickG(P.ochre, ft - 0.2, x, y), am);
        if (delta > 0.35 && wet < 0.5) c = mix(c, pickG(P.fen, ft + 1, x, y), clamp((delta - 0.35) * 2) * 0.5 * (1 - am));   // the delta's greener wet meadow
        if (hash(x, y, 105) > 0.994) c = pickG(P.ochre, 3.5, x, y);        // tussock tips
        const rp = fbm(x * 0.03, y * 0.04, 108);
        if (delta < 0.5) c = mix(c, pickG(P.rust, 2.6 + relief, x, y), smoothstep(0.64, 0.74, rp) * 0.55);   // deer grass turning
        if (dW[i] < 2.5 && vnoise(x * 0.06, y * 0.06, 110) > 0.55) c = mix(c, pickG(P.ochre, 3.5 + relief, x, y), 0.6);   // a pale sedge rim round the water
        if (h > 7.5 && h < 12 && downs < 0.5) c = mix(c, pickG(P.downs, 3 + relief, x, y), 0.6);
      }
    }
    put(i, c);
  }
  // reed beds stand up: a dark foot on their south edge, pale seed heads along the north edge
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || road[i]) continue;
    if (reedy[i] > 0 && reedy[i + W] <= 0 && !kind[i + W]) put(i, mix([img[i * 3], img[i * 3 + 1], img[i * 3 + 2]], INK, 0.45));
    else if (reedy[i] > 0 && reedy[i - W] <= 0 && hash(x, y, 111) > 0.4) put(i, P.reed[6]);
  }
  // ---- the water ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = kind[i]; if (!k) continue;
    const d = dL[i]; let c;
    if (k === 3) {
      const t = 6.4 - Math.min(6, d * 0.16) + (fbm(x * 0.03, y * 0.08, 121) - 0.5) * 1.6;
      c = pick(P.sea, t, x, y);
      if (d < 7 && vnoise(x * 0.1, y * 0.2, 122) > 0.45) c = mix(c, P.mud[4], 0.5);      // silt shoals
    } else if (k === 2) {
      const q = rd[i], t = 1.6 + (1 - q) * 2.2 + (d < 1.5 ? 1.8 : 0) + (vnoise(x * 0.06, y * 0.2, 131) - 0.5) * 1.2;
      c = pick(P.chan, t, x, y);
      if (dS[i] < 30) c = mix(c, pick(P.sea, 4, x, y), clamp(1 - dS[i] / 30) * 0.7);
    } else {
      const big = Math.min(1, d / 18);
      let t = 4.2 - big * 3 + (fbm(x * 0.02, y * 0.12, 141) - 0.5) * 1.4 * big;
      if (fbm(x * 0.012, y * 0.08, 142) > 0.58 && d > 10) t += 1.3;                  // the pale sky lying on still black water
      c = pick(P.fenW, t, x, y);
      if (d < 1.5) c = mix(c, P.mud[2], 0.5);
    }
    // bank faces: land just north of the water shows a cut peat face
    const up1 = y > 0 && !kind[i - W], up2 = y > 1 && !kind[i - 2 * W];
    if (k !== 3 && up1) c = road[i - W] ? P.stone[1] : P.bank[2];
    else if (k !== 3 && up2 && kind[i - W]) c = mix(c, P.bank[0], 0.6);
    else if (y < H - 1 && !kind[i + W]) c = mix(c, [110, 124, 110], 0.35);           // the lap on the near shore
    put(i, c);
  }
  // lily pads round the Reedmaze's mere and the bigger pools
  { const R = rng(151); for (let k = 0; k < 900; k++) { const x = R() * W | 0, y = R() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 9 || reedy[i] > 0) continue; if (vnoise(x * 0.06, y * 0.06, 152) < 0.55) continue;
    put(i, R() > 0.5 ? P.willowA[4] : P.willow[3]); if (x + 1 < W && kind[i + 1] === 1) put(i + 1, P.willow[2]); } }
  // ---- the bridge over the Cairn Water: deck, parapets, a south face with its arch, the shadow under ----
  for (let i = 0; i < N; i++) if (road[i] >= 3) {
    const x = i % W, y = (i / W) | 0, nEdge = !road[i - W], sEdge = !road[i + W];
    put(i, nEdge ? P.stone[5] : sEdge ? P.stone[1] : pick(P.stone, 3 + (((x >> 1) + (y >> 1)) % 3 === 0 ? -0.8 : 0.2), x, y));
    if (nEdge && y > 0 && kind[i - W]) put(i - W, P.stone[2]);
    if (sEdge) for (let k = 1; k <= 5 && y + k < H; k++) { const j = i + k * W; if (!kind[j] || road[j]) break;
      const ax = Math.abs(x - 768), arch = ax * ax / 16 + k * 1.2 < 5.5;
      put(j, arch ? (k <= 2 ? P.bank[0] : mix(P.chan[0], P.bank[0], 0.5)) : P.stone[k === 1 ? 3 : k < 4 ? 2 : 1]); }
  }
  // ---- relief shade at the cast sun (the downs throw a long shadow east) ----
  const shadow = new Uint8Array(N);
  if (S.cast) {
    const dx = -S.fall[0], dy = -S.fall[1], tanE = 0.3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, h0 = Hf[i];
      for (let k = 2; k < 70; k += 2) { const sx = Math.round(x + dx * k), sy = Math.round(y + dy * k); if (sx < 0 || sy < 0 || sx >= W || sy >= H) break;
        if (Hf[sy * W + sx] > h0 + k * tanE) { shadow[i] = 1; break; } }
      if (lit[i] < 0.35) shadow[i] = 1;
    }
  }
  // ---- the sprites ----
  const items = [], R = rng(1234);
  const free = (x, y, r = 8) => { if (x < 2 || y < 4 || x > W - 2 || y > H + 6) return false; const i = (Math.min(H - 1, y) | 0) * W + (x | 0);
    if (kind[i] || road[i]) return false; if (dW[i] < 2) return false;
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + r)) return false; return true; };
  const add = (s, x, y, o = {}) => items.push({ s, x: Math.round(x), y: Math.round(y), ...o });
  // the willow carr: massed crowns packed on a jittered grid, so the canopy closes and only dark gaps show
  for (let gy = -4; gy < H + 12; gy += 4) for (let gx = (gy / 4) % 2 ? 3 : 0; gx < W + 6; gx += 6) {
    const x = gx + (R() - 0.5) * 4, y = gy + (R() - 0.5) * 3, wd = woodD(x, y);
    if (wd < 0.55 || Hf[(clamp(y, 0, H - 1) | 0) * W + (clamp(x, 0, W - 1) | 0)] > 9) continue;
    if (!free(x, y, 4) || Math.hypot(x - HAMLET.x, y - HAMLET.y) < 54) continue;
    if (wd < 0.62 && R() < 0.5) continue;                                      // a ragged edge
    const r = R(), seed = (R() * 12) | 0;
    add(r < 0.4 ? willow(seed, R() < 0.15) : r < 0.86 ? alder(seed + (R() < 0.5 ? 20 : 0)) : r < 0.93 ? deadTree(seed) : birch(seed % 6), x, y, { tree: 1 });
  }
  // the wood floor: dark under the canopy, only where a wood tree really stands
  { const under = new Uint8Array(N);
    for (const it of items) if (it.tree) for (let yy = -9; yy <= 1; yy++) for (let xx = -6; xx <= 6; xx++) { const px = it.x + xx, py = it.y + yy; if (px >= 0 && py >= 0 && px < W && py < H && xx * xx / 36 + (yy + 4) ** 2 / 30 < 1) under[py * W + px] = 1; }
    for (let i = 0; i < N; i++) if (under[i] && !kind[i] && !road[i]) { img[i * 3] *= 0.6; img[i * 3 + 1] *= 0.64; img[i * 3 + 2] *= 0.66; } }
  // reed tufts on the pools' edges, sedge clumps across the open fen
  for (let k = 0; k < 5000; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] || road[i] || Hf[i] > 8 || STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 4)) continue;
    if (dW[i] < 5 && x > 300 && R() < 0.15) add(tuft((R() * 8) | 0, true), x, y);
    else if (x > 360 && reedy[i] <= 0 && R() < 0.06) add(tuft((R() * 8) | 0, false), x, y);
  }
  // loose trees: willows on the channel banks in the delta, dead trees standing in the fen
  for (let k = 0; k < 900; k++) {
    const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0); if (!free(x, y, 6)) continue;
    if (items.some((it) => Math.abs(it.x - x) < 9 && Math.abs(it.y - y) < 6)) continue;
    if (dW[i] < 7 && R() < (x < 420 ? 0.3 : 0.07)) add(R() < (x < 420 ? 0.6 : 0.3) ? willow((R() * 12) | 0, R() < 0.4) : deadTree((R() * 12) | 0), x, y, { tree: 1 });
    else if (x > 420 && Hf[i] < 6 && R() < 0.025) add(deadTree((R() * 12) | 0, 0.8 + R() * 0.4), x, y, { tree: 1 });
  }
  // dead trees drowned in the pools and the Heart's shallows
  for (let k = 0; k < 400; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 12 || x < 380) continue; if (R() < 0.85) continue; add(deadTree((R() * 12) | 0, 0.9), x, y, { wet: 1 }); }
  // the Lichgate: the chapel, its lychgate by the causeway, graves in the yard
  add(chapel(), 352, 124); add(lychgate(), 396, 160);
  for (let k = 0; k < 22; k++) { const x = 330 + R() * 54, y = 134 + R() * 36; if (Math.hypot(x - 420, y - 140) < STOP_R + 4) continue; add(grave(k), x, y); }
  for (let k = 0; k < 4; k++) add(birch(k), 318 + k * 6, 112 - (k % 2) * 4, { tree: 1 });
  // the hamlet on its hump: five houses, a slate-roofed one, a jetty, peat stacks
  for (const [dx, dy, sd, rf] of [[-26, -10, 1, "thatch"], [-6, -18, 2, "thatch"], [16, -8, 3, "slate"], [-14, 10, 4, "thatch"], [10, 14, 5, "thatch"], [34, 6, 6, "thatch"]])
    add(cottage(sd, rf), HAMLET.x + dx, HAMLET.y + dy, { house: 1 });
  add(belltower(), HAMLET.x + 2, HAMLET.y - 2);
  for (let k = 0; k < 4; k++) add(cairn(40 + k, 0.6), HAMLET.x - 40 + k * 5, HAMLET.y + 26 + (k % 2), { noShade: 0 });
  // the Barrow Downs: cairns on the barrows, a stone row climbing the rise
  for (const [bx, by] of BARROWS) add(cairn(bx, 0.9), bx, by - 2);
  for (let k = 0; k < 7; k++) add(stone(k), 840 + k * 13, 668 - k * 5);
  for (let k = 0; k < 5; k++) add(cairn(60 + k, 0.7 + (k % 2) * 0.3), 950 - k * 34 + R() * 6, 600 + (k % 3) * 18);
  // thorn and gorse on the downs, a lone hawthorn by the stone row
  for (let k = 0; k < 220; k++) { const x = 760 + R() * 200, y = 520 + R() * 130, i = (Math.min(H - 1, y) | 0) * W + (x | 0);
    if (Hf[i] < 10 || !free(x, y, 4) || R() < 0.9 || fbm(x * 0.03, y * 0.03, 230) < 0.5) continue; add(R() < 0.6 ? alder(20 + (k % 6)) : birch(k % 6), x, y, { tree: 1 }); }
  // the Drowned Heart: the abbey arcade and a drowned tower stump
  add(arcade(), 846, 50, { reflect: 1 }); add(cairn(77, 1.2), 905, 66, { reflect: 1 });
  // the drowned coast: half-sunk roofs, old posts in rows, drowned trees
  add(drownedRoof(1), 140, 590, { reflect: 1 }); add(drownedRoof(2), 176, 612, { reflect: 1 });
  for (let k = 0; k < 9; k++) add(post(k), 40 + k * 9, 532 + k * 3.6, { reflect: 1 });
  for (let k = 0; k < 6; k++) add(post(k + 2), 236 + k * 7, 630 - k * 2, { reflect: 1 });
  for (const [x, y] of [[70, 560], [206, 628], [118, 604]]) add(deadTree(x % 12, 0.9), x, y, { reflect: 1 });
  add(cairn(99, 1.1), 96, 604);                              // the skerry's crown
  // withy fences across the delta channels (eel traps)
  for (let k = 0; k < 5; k++) add(post(k), 296 + k * 3, 262 + k);
  items.sort((a, b) => a.y - b.y);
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
    for (const [wx, wy, b] of s.win) wins.push([x0 + wx, y0 + wy, b]);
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
  const mistBase = new Float32Array((W + 64) * H), MW = W + 64;
  for (let y = 0; y < H; y++) for (let x = 0; x < MW; x++) {
    const xx = x - 32, hh = Hf[y * W + clamp(xx, 0, W - 1)];
    const wisp = fbm(xx * 0.0035, y * 0.022, 301, 4), brk = fbm(xx * 0.012, y * 0.05, 302, 3);
    const low = clamp(1 - (hh - 1) / 6);
    mistBase[y * MW + x] = smoothstep(0.52, 0.72, wisp) * smoothstep(0.35, 0.65, brk) * low;
  }
  const wisps = []; { const R2 = rng(77); for (let k = 0; k < 6000 && wisps.length < 16; k++) { const x = R2() * W | 0, y = R2() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 3 || x < 380 || wisps.some(([a, b]) => Math.hypot(a - x, b - y) < 60)) continue; wisps.push([x, y, R2() * 6.28]); } }
  return { out, kind, dL, rs, rd, road, mistBase, MW, wins, smokes, wisps, S, shadow };
}

// ---------- a frame ----------
function frameInto(d, B, frame) {
  const { kind, dL, rs, rd, S } = B, ph = (frame / FRAMES) * Math.PI * 2;
  const set = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = lerp(d[i], c[0], a); d[i + 1] = lerp(d[i + 1], c[1], a); d[i + 2] = lerp(d[i + 2], c[2], a); };
  const warm = S.warm ? S.col : [230, 236, 228];
  // the channels flow: dashes slide downstream, a whole pattern period per loop (seamless)
  const FP = 36, shift = (frame / FRAMES) * FP;
  for (let i = 0; i < W * H; i++) {
    if (kind[i] === 2 && rs[i] >= 0 && rd[i] < 0.7) { const u = ((rs[i] - shift) % FP + FP) % FP, slot = Math.floor(u / 9), lat = Math.floor(rd[i] * 3);
      if (u % 9 < 2.2 && hash(slot, lat + (i % 7), 501) > 0.5) set(i % W, (i / W) | 0, mix(P.chan[5], warm, S.warm ? 0.25 : 0.1), 0.7); }
    else if (kind[i] === 3) { const x = i % W, y = (i / W) | 0, dd = dL[i];
      const u = ((dd + (frame / FRAMES) * 14) % 14 + 14) % 14;
      if (dd > 4 && u < 1 && vnoise(x * 0.08, y * 0.08 + frame * 0, 502) > 0.5) set(x, y, mix(P.sea[7], warm, 0.15), 0.6);
      const surf = 1.5 + 1.5 * (0.5 + 0.5 * Math.sin(ph + x * 0.03 + y * 0.02));
      if (dd < surf && hash(x, y, 503 + frame) > 0.35) set(x, y, [196, 204, 196], 0.55);
    }
  }
  // the mist, breathing east and back; quantised to three steps by the Bayer matrix
  const dx = Math.round(10 * Math.sin(ph)) + 32, mc = S.mist;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = B.mistBase[y * B.MW + x + dx];
    const aa = a * (0.9 + 0.1 * Math.sin(ph + y * 0.03)); if (aa < 0.05) continue;
    set(x, y, mc, aa > 0.55 ? 0.3 : aa > 0.25 ? 0.2 : (bay(x, y) < 0.5 ? 0.12 : 0.06)); }
  // a cloud's shadow drifting over the fen
  { const cx = 560 + 70 * Math.sin(ph), cy = 360 + 20 * Math.cos(ph);
    for (let y = Math.max(0, cy - 120 | 0); y < Math.min(H, cy + 120); y++) for (let x = Math.max(0, cx - 220 | 0); x < Math.min(W, cx + 220); x++) {
      const q = ((x - cx) / 210) ** 2 + ((y - cy) / 110) ** 2 + (vnoise(x * 0.02, y * 0.03, 601) - 0.5) * 0.6; if (q > 1) continue;
      if ((1 - q) * 1.4 > bay(x, y)) { const i = (y * W + x) * 4; d[i] *= 0.86; d[i + 1] *= 0.87; d[i + 2] *= 0.92; } } }
  // lit windows (flickering) and their glow at the warm hours
  for (const [x, y, b] of B.wins) { const f = 0.75 + 0.25 * hash(x, frame, 701), a = S.lamps * b * f;
    set(x, y, [255, 200, 110], clamp(a + 0.2));
    if (S.lamps > 0.6) for (let oy = -4; oy <= 5; oy++) for (let ox = -5; ox <= 5; ox++) { const r = Math.hypot(ox, oy * 1.3); if (!r || r > 5.5) continue;
      if (bay(x + ox, y + oy) < (1 - r / 5.5) * 0.9) set(x + ox, y + oy, [255, 176, 90], 0.4 * f * S.lamps); } }
  // smoke from the chimneys: puffs rising and leaning east, a whole cycle per loop
  for (const [sx, sy] of B.smokes) for (let k = 0; k < 4; k++) { const age = ((frame / FRAMES) + k / 4) % 1, px = sx + age * 7 + Math.sin(age * 6 + sx) * 1.2, py = sy - age * 16, r = 1.3 + age * 1.8;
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
  for (let k = 0; k < 4; k++) { const a = ph + k * 1.57; bird(360 + Math.cos(a) * 46, 70 + Math.sin(a) * 18 + k * 3, (frame + k) % 3 === 0, [30, 26, 30]); }
  for (let k = 0; k < 3; k++) { const a = -ph + k * 2.1; bird(110 + Math.cos(a) * 40, 560 + Math.sin(a) * 14, (frame + k) % 4 < 2, [226, 228, 222]); }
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
