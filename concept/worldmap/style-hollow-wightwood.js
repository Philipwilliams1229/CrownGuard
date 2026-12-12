// ============ World map rework, the look round 2: WIGHTWOOD close up (a concept patch, the Hollowfen's boss seat) ============
// Brief: art/briefs/worldmap-look-r2.md ("Level 8 of every chapter is a boss seat"). A real piece of layout-final.js:
// map units x 1215..1455, y 878..1038 at 4 art px a unit (960 x 640 art px). Wightwood is hl3 (1360, 942 -> art
// 580, 256). The black mere (the layout's Wight Pool, drawn here ~4x its sketch size so it can hold the seat) with
// the necromancers' seat on its holm: a gutted keep lit witch-green, a half-fallen curtain wall, roofless houses
// with water in the streets, a church without its spire, grave-rows and opened graves, bone-fires; a causeway in
// from the stop with a broken span mended in timber. Round it the drowned wood: bare grey trunks standing in black
// water, fallen boles, old man's beard, living alders and willows at its edge. The Wight Beck comes down from
// Abbeymere (its south shore on the top edge, a weir at its outlet) into the mere; the mere drains east through a
// timber sluice by the Lode to the sea; the Drown runs out of the Drowned Heart (left edge) past Drownholm. Away from
// the seat, a fen hamlet that hangs on (three cottages on a holm, punts, amber windows), peat cuttings, reed beds.
//
// Made the same way as style-hollow-fix.js (its helpers copied here, nothing imported): fields, flat stepped ramps,
// sprites sculpted per pixel with the tinted one-pixel outline, every sprite casting along the sun's fall. The land
// bakes once per sun; a frame adds flow, surf, mist, cloud shadow, wisps, smoke, green bone-fire smoke, the keep's
// glow, rooks, a punt and the windows.

export const FRAMES = 48;   // 48 frames at 8 fps: the mist drifts one way and comes round with no snap; the rest loops every 12
export const note =
  "Wightwood, the Hollowfen's eighth level and a boss seat: a black mere in a drowned wood (grey dead trunks standing " +
  "in the water, fallen boles, old man's beard, a few living alders and willows at the edge), and on its holm the " +
  "necromancers' seat: a tall gutted keep with witch-green windows and a pale glow at its top, a curtain wall fallen " +
  "in places, roofless houses with water in the streets, a church with its spire gone, grave-rows and opened graves, " +
  "bone-fires with green smoke. A causeway runs in from the level's stop (a trampled clearing, a gibbet and an opened " +
  "graveyard beside it) with a broken span mended in timber and green lanterns. The Wight Beck comes down from " +
  "Abbeymere (top edge) into the mere, which drains east through a timber sluice to the sea; the Drown runs out of the " +
  "Drowned Heart (left) past Drownholm's stop and bridge. A fen hamlet hangs on by the Heart with amber windows and " +
  "punts; peat cuttings and reed beds round it. The Wight Pool is drawn ~4x its layout size.";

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
const TIMBER = [[40, 34, 30], [56, 48, 40], [74, 64, 52]];   // tarred boards: shaded, mid, lit
// a town house: steep slate roof over tarred timber walls, two floors of windows, a door
function townhouse(seed) {
  return memo(`th${seed}`, () => {
    const w = 10 + (seed % 3), rh = 7, h = 16, s = new Spr(w, h, w >> 1, h - 1), rr = P.slate, mid = Math.floor((w - 1) / 2);
    for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) s.set(x, y, x === mid ? rr[3] : x < mid ? rr[y === rh - 1 ? 0 : 2] : rr[y === rh - 1 ? 0 : 1]);
    for (let y = rh - 2; y < rh; y++) for (let x = 0; x < w; x++) if (Math.abs(x - mid) <= (y - rh + 3) * 1.5 - 1) s.set(x, y, x > mid ? TIMBER[0] : TIMBER[1]);
    for (let y = rh; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, y === rh ? TIMBER[0] : y === rh + 4 ? [34, 28, 24] : x === 0 ? TIMBER[2] : x >= w - 2 ? TIMBER[0] : x % 3 === 2 ? mix(TIMBER[1], TIMBER[0], 0.5) : TIMBER[1]);
    windowAt(s, 2, rh + 1, 2, 2, 1); windowAt(s, w - 4, rh + 1, 2, 2, 0.85); windowAt(s, w - 4, rh + 6, 2, 2, 0.9);
    for (let y = rh + 6; y < h; y++) { s.set(2, y, P.bark[0]); s.set(3, y, P.bark[0]); } s.set(2, rh + 6, TIMBER[2]);
    if (seed % 2) { const cx = mid + 2; s.set(cx, 0, P.stone[2]); s.set(cx, 1, P.stone[1]); s.smoke.push([cx, -1]); }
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
function stump() { return memo("stump", () => { const w = 11, h = 15, s = new Spr(w, h, 5, h - 1), St = P.stone;
  const tops = [5, 4, 3, 3, 4, 6, 8, 8, 7, 9, 10];
  for (let x = 0; x < w; x++) { const t = tops[x], nx = (x + 0.5 - w / 2) / (w / 2);
    for (let y = t; y < h; y++) s.set(x, y, y === t ? (hash(x, 9, 806) > 0.5 ? P.willow[4] : St[4]) : nx < -0.6 ? St[4] : nx > 0.5 ? St[1] : nx > 0.1 ? St[2] : St[3]); }
  for (let x = 3; x < 7; x++) s.set(x, tops[x] + 1, P.peat[1]);
  for (let y = 8; y < 10; y++) s.c[y * w + 4] = null;
  for (let x = 0; x < w; x++) for (let y = h - 2; y < h; y++) if (s.get(x, y)) s.set(x, y, mix(s.get(x, y), [40, 60, 52], 0.45));
  return s; }); }


// ---------- the seat's own sprites ----------
const GWIN = [96, 178, 118], GWINF = [30, 46, 40], HOLE = [22, 20, 24];
// a witch-lit window (green), pushed with its flag so the frame lights it at every hour
const windowG = (s, x, y, w = 1, h = 2) => { for (let yy = 0; yy < h; yy++) { for (let xx = 0; xx < w; xx++) s.set(x + xx, y + yy, GWIN); s.set(x + w, y + yy, GWINF); } s.win.push([x, y, 1, w, h, 1]); };
const holeAt = (s, x, y, w = 1, h = 2) => { for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) s.set(x + xx, y + yy, HOLE); };
const BEARD = [[150, 160, 138], [116, 126, 106]];   // old man's beard: pale grey-green lichen hanging off dead limbs
// a dead tree, optionally hung with old man's beard
function deadB(seed, big = 1, beard = false) {
  return memo(`db${seed}${big.toFixed(1)}${beard}`, () => {
    const R = rng(seed + 3), h = Math.round((13 + R() * 6) * big), w = 13, s = new Spr(w, h, 6, h - 1);
    const lean = (R() - 0.5) * 3, B = seed % 3 === 0 ? [P.bark[0], P.bark[1], P.bark[3], P.bone[1], P.bone[2]] : seed % 3 === 1 ? [P.bark[1], P.bone[0], P.bone[1], P.bone[2], P.bone[3]] : P.bone;
    const limb = (x0, y0, x1, y1, thick) => line(s, x0, y0, x1, y1, (x, y, t) => { s.set(x, y, B[thick && t < 0.6 ? 3 : 2]); if (thick && t < 0.7) s.set(x + 1, y, B[1]); });
    limb(6, h - 1, 6 + lean, 4, true);
    limb(6 + lean * 0.6, h * 0.5, 1 + R() * 2, h * 0.22, false);
    limb(6 + lean * 0.7, h * 0.4, 11 - R() * 2, 2 + R() * 3, false);
    if (R() > 0.4) limb(6 + lean, 6, 6 + lean + (R() - 0.5) * 6, 0, false);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (s.get(x, y) && !s.get(x - 1, y)) s.set(x, y, B[4]);
    if (beard) for (let y = 1; y < h * 0.55; y++) for (let x = 0; x < w; x++) if (s.get(x, y) && !s.get(x, y + 1) && hash(x, y, seed + 9) > 0.45) {
      const n = 1 + (hash(x, y, seed + 10) * 3 | 0); for (let k = 1; k <= n; k++) if (!s.get(x, y + k)) s.set(x, y + k, BEARD[k === n ? 1 : 0]); }
    return s;
  });
}
// a fallen bole lying in the water: lit top, a root plate at one end, a snapped branch
function bole(seed) {
  return memo(`bo${seed}`, () => { const R = rng(seed + 17), w = 13 + (R() * 6 | 0), s = new Spr(w, 6, w >> 1, 5), B = P.bone, flip = seed % 2;
    for (let x = 2; x < w; x++) { const X = flip ? w - 1 - x : x; s.set(X, 2, B[4]); s.set(X, 3, B[3]); s.set(X, 4, B[1]); }
    for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) if (hash(x, y, seed) > 0.25) s.set(flip ? w - 1 - x : x, y, y < 2 ? P.bark[3] : P.bark[1]);
    const bx = 5 + (R() * (w - 8) | 0); s.set(flip ? w - 1 - bx : bx, 1, B[3]); s.set(flip ? w - 2 - bx : bx + 1, 0, B[2]);
    return s; });
}
// the seat's keep: a tall tower-house, its west half whole with merlons and a corner turret, its east half fallen in
// steps so the gutted inside shows; witch-green slits, a black rag of a banner on the turret
function seatKeep() {
  return memo("wkeep", () => {
    const w = 46, h = 96, s = new Spr(w, h, 22, h - 1), St = P.stone, X0 = 7, X1 = 40, T = 24;
    const brk = [0, 0, 2, 2, 5, 5, 9, 9, 9, 13, 13, 18, 18, 18, 24, 24, 30, 30];
    const top = (x) => x < 23 ? T + ((x - X0) % 4 < 2 ? 0 : 2) : T + brk[Math.min(brk.length - 1, x - 23)];
    // the back (north) wall still standing behind the break: its inner face, dark
    for (let x = 23; x < X1; x++) for (let y = T + 2; y < top(x); y++) s.set(x, y, y === T + 2 ? St[3] : (x + y) % 7 === 0 ? P.peat[2] : mix(St[1], INK, 0.35));
    for (let x = X0; x < X1; x++) {
      const t = top(x);
      for (let y = t; y < h; y++) {
        let c = x <= X0 + 1 ? St[4] : x >= X1 - 2 ? St[1] : x >= X1 - 4 ? St[2] : St[3];
        if ((y - T) % 6 === 5 && hash(x >> 1, y, 811) > 0.3) c = mix(c, St[1], 0.6);                                       // the courses
        if (y >= h - 4) c = y === h - 4 ? St[4] : x >= X1 - 3 ? St[0] : St[2];                                              // the plinth
        s.set(x, y, c);
      }
      if (x >= 23) { s.set(x, t, hash(x, 1, 812) > 0.35 ? P.willow[4] : St[5]); if (hash(x, 2, 812) > 0.5) s.set(x, t + 1, P.willow[3]); }   // grass on the broken top
      else s.set(x, t, St[5]);
    }
    // the north-west turret, rising over the merlons, its own crenels
    for (let y = 9; y < T + 18; y++) for (let x = 2; x < 14; x++) { const nx = (x + 0.5 - 8) / 6;
      s.set(x, y, y === 9 ? St[5] : nx < -0.5 ? St[4] : nx > 0.45 ? St[1] : nx > 0.1 ? St[2] : St[3]); }
    for (const mx of [2, 6, 10]) for (let y = 7; y < 9; y++) for (let x = mx; x < mx + 2; x++) s.set(x, y, y === 7 ? St[5] : x === mx ? St[4] : St[2]);
    // the banner: a pole on the turret, a black ragged cloth
    for (let y = 0; y < 8; y++) s.set(7, y, P.bark[2]);
    for (let y = 1; y < 5; y++) for (let x = 8; x < 13 - (y === 4 ? 2 : y === 3 ? 1 : 0); x++) s.set(x, y, y === 1 ? [48, 40, 52] : [26, 22, 30]);
    // witch-green slits; dark holes where the light has gone out
    for (const [x, y] of [[7, 16], [12, 38], [20, 38], [16, 54], [11, 70], [21, 70], [29, 50], [16, 26]]) windowG(s, x, y, 1, 3);
    for (const [x, y] of [[30, 64], [34, 58], [27, 78]]) holeAt(s, x, y, 2, 3);
    // the door: a dark round-headed arch in the plinth
    for (let y = h - 10; y < h; y++) for (let x = 17; x < 23; x++) if (!(y === h - 10 && (x === 17 || x === 22))) s.set(x, y, y === h - 10 ? P.peat[1] : HOLE);
    // a buttress on the east corner, stepped
    for (let y = h - 22; y < h; y++) for (let x = X1; x < X1 + 3 + (y > h - 12 ? 2 : 0); x++) s.set(x, y, y === h - 22 || (y === h - 12 && x >= X1 + 3) ? St[4] : St[1]);
    // ivy up the west face
    for (let y = T + 24; y < h - 3; y++) if (hash(y, 3, 813) > 0.35) { s.set(X0, y, P.willow[3]); if (hash(y, 4, 813) > 0.5) s.set(X0 + 1, y, P.willow[2]); }
    s.glow = [7, 9];
    return s;
  });
}
// the gatehouse: two round towers, a dark arch, the portcullis's broken teeth, the east tower broken down
function gatehouse() {
  return memo("wgate", () => {
    const w = 28, h = 26, s = new Spr(w, h, 14, h - 1), St = P.stone;
    for (let y = 7; y < h; y++) for (let x = 8; x < 20; x++) s.set(x, y, y === 7 ? St[5] : y < 10 ? St[3] : St[2]);
    for (let y = 5; y < 7; y++) for (const mx of [9, 13, 17]) for (let x = mx; x < mx + 2; x++) s.set(x, y, y === 5 ? St[5] : St[3]);
    const tower = (x0, t0, broken) => { for (let x = x0; x < x0 + 9; x++) { const nx = (x + 0.5 - x0 - 4.5) / 4.5, t = t0 + (broken ? Math.max(0, x - x0 - 3) * 2 : 0);
      for (let y = t; y < h; y++) s.set(x, y, y === t ? (broken && hash(x, 7, 821) > 0.4 ? P.willow[4] : St[5]) : nx < -0.5 ? St[4] : nx > 0.45 ? St[1] : nx > 0.1 ? St[2] : St[3]); } };
    tower(0, 1, false); tower(19, 5, true);
    for (let y = 12; y < h; y++) for (let x = 11; x < 17; x++) if (!(y === 12 && (x === 11 || x === 16))) s.set(x, y, HOLE);
    for (const x of [12, 14, 15]) for (let y = 13; y < 13 + (x % 3) + 2; y++) s.set(x, y, P.bone[1]);       // the portcullis's teeth
    windowG(s, 4, 10, 1, 2); windowG(s, 23, 14, 1, 2);
    return s;
  });
}
// a roofless house: the wall tops seen from above round a dark rubbly inside, the front wall with empty holes
function shell(seed) {
  return memo(`sh${seed}`, () => {
    const R = rng(seed + 41), w = 11 + (R() * 3 | 0), h = 12, s = new Spr(w, h, w >> 1, h - 1), burnt = seed % 3 === 0;
    const Wl = burnt ? [TIMBER[2], TIMBER[1], TIMBER[0]] : [P.stone[4], P.stone[3], P.stone[1]], top = 5;
    for (let y = 1; y <= top; y++) for (let x = 0; x < w; x++) {
      const edge = x === 0 || x === w - 1 || y === 1;
      s.set(x, y, edge ? (x === w - 1 ? Wl[2] : Wl[0]) : hash(x, y, seed) > 0.72 ? P.willow[2] : P.peat[hash(x, y, seed + 1) > 0.5 ? 2 : 1]);
    }
    s.set(0, 0, Wl[0]); s.set(1, 0, Wl[1]);                                                    // the west gable's stub
    for (let y = top + 1; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, x === 0 ? Wl[0] : x >= w - 2 ? Wl[2] : y === top + 1 ? Wl[0] : Wl[1]);
    const bx = 3 + (R() * (w - 6) | 0);                                                        // the front wall broken down in a step
    for (let x = bx; x < bx + 3; x++) { s.c[(top + 1) * w + x] = P.peat[1]; if (x > bx) s.c[(top + 2) * w + x] = P.peat[1]; }
    holeAt(s, 2, top + 4, 1, 2); holeAt(s, w - 4, top + 4, 1, 2);
    for (let y = h - 3; y < h; y++) s.set(w >> 1, y, HOLE);
    return s;
  });
}
// a house whose slate roof has fallen in: holes to the dark, a rafter showing; its windows dark, now and then a green one
function caveHouse(seed) {
  return memo(`ch${seed}`, () => {
    const w = 10 + (seed % 3), rh = 7, h = 16, s = new Spr(w, h, w >> 1, h - 1), rr = P.slate, mid = Math.floor((w - 1) / 2);
    const rot = seed % 3 === 2, Rf = rot ? P.thatch : rr, n = Rf.length - 1;
    for (let y = 0; y < rh; y++) for (let x = 0; x < w; x++) s.set(x, y, x === mid ? Rf[n] : x < mid ? Rf[y === rh - 1 ? 1 : n - 1] : Rf[y === rh - 1 ? 0 : 1]);
    for (let y = rh - 2; y < rh; y++) for (let x = 0; x < w; x++) if (Math.abs(x - mid) <= (y - rh + 3) * 1.5 - 1) s.set(x, y, x > mid ? TIMBER[0] : TIMBER[1]);
    const hx = mid + 1 + (seed % 2), hy = 1 + (seed % 3);
    for (let y = hy; y < hy + 3; y++) for (let x = hx; x < Math.min(w - 1, hx + 3 - (y === hy ? 1 : 0)); x++) s.set(x, y, y === hy + 1 && x === hx + 1 ? P.bark[2] : HOLE);
    for (let y = rh; y < h; y++) for (let x = 0; x < w; x++) s.set(x, y, y === rh ? TIMBER[0] : x === 0 ? P.wall[1] : x >= w - 2 ? TIMBER[0] : seed % 2 ? P.wall[0] : TIMBER[2]);
    if (seed % 4 === 1) windowG(s, 2, rh + 2, 2, 2); else holeAt(s, 2, rh + 2, 2, 2);
    holeAt(s, w - 4, rh + 2, 2, 2); holeAt(s, w - 4, rh + 6, 2, 2);
    for (let y = rh + 6; y < h; y++) { s.set(2, y, HOLE); s.set(3, y, HOLE); }
    return s;
  });
}
// the church: nave and west tower, the spire gone (a broken stump), the roof fallen in along the south slope
function church() {
  return memo("wchurch", () => {
    const w = 33, h = 30, s = new Spr(w, h, 16, h - 1), St = P.stone, Sl = P.slate;
    const N0 = 9, N1 = 32, ridge = 16;
    for (let y = 12; y < h; y++) for (let x = N0; x < N1; x++) {
      let c;
      if (y < ridge) c = y === 12 ? St[4] : Sl[2];
      else if (y === ridge) c = St[4];
      else if (y < 22) c = x > N1 - 3 ? Sl[0] : Sl[1];
      else if (y === 22) c = Sl[0];
      else c = x > N1 - 3 ? St[1] : St[2];
      s.set(x, y, c);
    }
    for (let y = 13; y < 22; y++) for (let x = 15; x < 27; x++) if (y > ridge - 2 + Math.abs(x - 21) * 0.4 && y < 22) s.set(x, y, (x % 3 === 0 && y > ridge) ? P.bark[2] : HOLE);   // the fallen roof: rafters over the dark
    for (let y = 13; y < 16; y++) for (let x = 19; x < 24; x++) if (y >= 14) s.set(x, y, HOLE);
    for (const [lx, ly] of [[13, 24], [28, 24]]) holeAt(s, lx, ly, 1, 3); windowG(s, 22, 24, 1, 3);
    // the west tower: square, its top broken off in steps, no spire left
    const tt = [4, 4, 4, 5, 7, 7, 9, 9, 10];
    for (let x = 0; x < 9; x++) for (let y = tt[x]; y < h; y++) s.set(x, y, y === tt[x] ? (hash(x, 1, 831) > 0.5 ? P.willow[4] : St[5]) : x === 0 ? St[4] : x > 6 ? St[1] : St[2]);
    holeAt(s, 3, 9, 2, 3);                                                                      // the empty belfry
    for (let y = h - 4; y < h; y++) { s.set(3, y, HOLE); s.set(4, y, HOLE); }
    for (let y = 18; y < h; y++) if (hash(y, 5, 832) > 0.4) s.set(0, y, P.willow[3]);
    return s;
  });
}
function gibbet() {
  return memo("gibbet", () => { const s = new Spr(10, 19, 1, 18);
    for (let y = 2; y < 19; y++) { s.set(0, y, P.bark[3]); s.set(1, y, P.bark[1]); }
    for (let x = 0; x < 8; x++) { s.set(x, 1, P.bark[3]); s.set(x, 2, P.bark[1]); }
    line(s, 2, 7, 5, 3, (x, y) => s.set(x, y, P.bark[2]));
    for (let y = 3; y < 6; y++) s.set(7, y, P.stone[1]);
    for (let y = 6; y < 12; y++) { s.set(6, y, P.stone[2]); s.set(8, y, P.stone[1]); } for (let x = 6; x < 9; x++) { s.set(x, 6, P.stone[3]); s.set(x, 11, P.stone[1]); }
    s.set(7, 8, P.bone[4]); s.set(7, 9, P.bone[2]); s.set(7, 10, P.bone[3]);
    for (let x = 0; x < 3; x++) s.set(x, 18, P.stone[2]);
    return s; });
}
function bonePyre() {
  return memo("pyre", () => { const s = new Spr(9, 5, 4, 4), B = P.bone;
    for (let x = 0; x < 9; x++) s.set(x, 4, x % 2 ? P.bark[0] : B[2]);
    for (let x = 1; x < 8; x++) s.set(x, 3, x % 3 === 0 ? P.bark[1] : B[3]);
    for (let x = 2; x < 7; x++) s.set(x, 2, x % 2 ? B[4] : P.peat[1]);
    for (let x = 3; x < 6; x++) s.set(x, 1, x === 4 ? B[5] : P.bark[1]);
    return s; });
}
function lanternG() { return memo("lantG", () => { const s = new Spr(3, 8, 1, 7); s.set(1, 0, P.bark[0]); s.set(1, 1, GWIN); s.set(0, 1, P.bark[1]); s.set(2, 1, P.bark[1]);
  for (let y = 2; y < 8; y++) s.set(1, y, y === 7 ? P.bark[1] : P.bark[2]); s.win.push([1, 1, 1, 1, 1, 1]); return s; }); }
function openGrave(seed) { return memoSoft(`og${seed}`, () => { const s = new Spr(7, 4, 2, 3);
  for (let x = 0; x < 3; x++) { s.set(x, 0, P.mud[4]); s.set(x, 1, P.peat[0]); s.set(x, 2, P.peat[0]); s.set(x, 3, P.mud[2]); }
  for (const [x, y, c] of [[4, 1, P.mud[4]], [5, 1, P.mud[3]], [4, 2, P.mud[3]], [5, 2, P.mud[2]], [6, 2, P.mud[2]], [4, 3, P.bone[3]]]) s.set(x, y, c);
  if (seed % 2) s.set(5, 0, P.bone[4]); return s; }); }
function peatStack(seed) { return memo(`ps${seed}`, () => { const w = 5 + seed % 3, s = new Spr(w, 4, w >> 1, 3);
  for (let y = 0; y < 4; y++) for (let x = 0; x < w; x++) if (!(y === 0 && (x === 0 || x === w - 1))) s.set(x, y, y === 0 ? P.peat[3] : x === w - 1 ? P.peat[0] : (x + y) % 2 ? P.peat[2] : P.peat[1]);
  return s; }); }
// a sluice gate set across a channel running east: posts north and south, boards between
function sluiceV() { return memo("sluV", () => { const s = new Spr(5, 14, 2, 13);
  for (let y = 0; y < 14; y++) { s.set(0, y, P.bark[3]); s.set(1, y, y % 3 ? P.bark[2] : P.bark[1]); s.set(2, y, P.bark[1]); }
  for (const y of [0, 13]) for (let x = 0; x < 5; x++) s.set(x, y, P.bark[3]);
  return s; }); }

// ---------- the country (art px; map units x 1215..1455, y 878..1038) ----------
const STOPS = [[584, 252], [414, 588]];                       // Wightwood (hl3), Drownholm
const STOP_R = 26;
const CLEARS = [[598, 262, 30], [426, 594, 26]];              // the worn muddy clearing beside each stop, the road along its edge
const ROAD = [[674, -14], [654, 62], [624, 150], [598, 214], [584, 252], [530, 278], [452, 294], [386, 334], [344, 402], [348, 480],
  [380, 548], [414, 588], [406, 624], [398, 662]];
const SPUR = [[584, 262], [580, 302], [575, 338], [570, 380]]; // the causeway in to the seat's gate
const MEND = [336, 370];                                      // the broken span, mended in timber
const BRIDGE = [404, 620];                                    // Drownholm's bridge over the Drown
const HEART = { x: -60, y: 330, rx: 232, ry: 140 };          // the Drowned Heart, its east shore on the left edge
const MERE = { x: 566, y: 436, rx: 146, ry: 86 };             // the black mere (the layout's Wight Pool): its main body, its north shore close under the gate
const ARMS = [{ x: 390, y: 452, rx: 66, ry: 17 }, { x: 500, y: 568, rx: 19, ry: 66 }];   // two arms reaching out into the dead wood, west and south
const LOBES = [MERE, { x: 664, y: 486, rx: 96, ry: 52 }, { x: 452, y: 486, rx: 70, ry: 40 }];   // the sunk end opens into wide water
const ISLE = { x: 566, y: 432, rx: 112, ry: 62 };             // the seat's holm
const ABBEY = { x: 742, y: -24, rx: 80, ry: 40 };             // Abbeymere, its south shore on the top edge
const FLOOD = 1.5;                                            // the drowned wood: the mere's flood out to this (on the flood field)
const CHANNELS = [                                            // [points, width at head, width at tail]
  [[[150, 372], [214, 428], [268, 494], [318, 552], [372, 602], [430, 636], [480, 680]], 14, 18],   // the Drown, out of the Drowned Heart
  [[[726, 20], [722, 38], [704, 62], [690, 92], [698, 124], [726, 148], [740, 174], [732, 202], [706, 230], [690, 262], [688, 294], [674, 318], [656, 340], [644, 354]], 3, 6],   // the Wight Beck, from Abbeymere's seep: three bends
  [[[674, 318], [662, 334], [650, 352], [640, 362]], 2, 3],   // the beck's delta threads
  [[[674, 318], [676, 336], [672, 352], [668, 362]], 2, 3],
  [[[708, 402], [738, 392], [764, 376], [790, 356], [830, 340]], 9, 12],                            // the Lode, out by the sluice to the sea
];
const COAST = [[-20, 852], [80, 930], [168, 1010], [262, 884], [336, 782], [420, 830], [528, 910], [620, 812], [700, 740]];   // [y, x]: sea east of x
const HAMLET = { x: 184, y: 252 };
const LANE = [[214, 268], [262, 276], [326, 300], [386, 334]];   // leaves the hamlet below its cottages, clear of every wall
const laneD = (x, y) => { let m = 1e9; for (let k = 1; k < LANE.length; k++) { const [ax, ay] = LANE[k - 1], [bx, by] = LANE[k], vx = bx - ax, vy = by - ay;
  const t = clamp(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)); m = Math.min(m, Math.hypot(ax + vx * t - x, ay + vy * t - y)); } return m; };
const DRY = [[584, 252, 46, 38], [640, 276, 54, 26], [HAMLET.x, HAMLET.y, 44, 28], [414, 588, 34, 30]];
const WOODS = [[470, 570, 110, 32], [772, 470, 40, 64], [70, 120, 100, 56], [300, 470, 46, 60]];
const POOLS = [[300, 168, 22, 9], [108, 520, 28, 12], [560, 606, 30, 10], [784, 584, 22, 9]];
const qE = (o, x, y) => ((x - o.x) / o.rx) ** 2 + ((y - o.y) / o.ry) ** 2;
const armQ = (x, y) => Math.min(...ARMS.map((o) => qE(o, x, y))) + (fbm(x * 0.04, y * 0.04, 59) - 0.5) * 0.35;
const mereQ = (x, y) => Math.min(armQ(x, y), Math.min(...LOBES.map((o) => qE(o, x, y))) + (fbm(x * 0.011, y * 0.013, 51) - 0.5) * 1.1 + (fbm(x * 0.03, y * 0.034, 52) - 0.5) * 0.3);   // a lobed shore, not an oval   // < 1 the open mere
const floodQ = (x, y) => mereQ(x, y) - (fbm(x * 0.008, y * 0.011, 57) - 0.42) * 2.2 - smoothstep(560, 300, x) * 0.25;
// the drowned wood: a broad ragged tract round the mere, more of it west and south; > 0 inside
const woodZ = (x, y) => 1 - Math.hypot((x - 500) / 330, (y - 450) / 205) + (fbm(x * 0.006, y * 0.008, 61) - 0.5) * 0.9;
const lagoon = (x, y, wz) => fbm(x * 0.022, y * 0.03, 62, 4) + wz * 0.45 > 0.6;   // the black water between the drowned trunks
// the holm: its south-east third sunk under the mere, a bite out of its north-west: a kidney, not an oval
const sunk = (x, y) => { const n = (fbm(x * 0.06, y * 0.06, 54) - 0.5) * 16; return x > 586 + n * 0.5 && y > 436 - n * 0.4 && (x - 586) + (y - 436) * 1.5 > 16 + n; };
const BITE = { x: 470, y: 400, rx: 26, ry: 19 };
const holmQ = (x, y) => qE(ISLE, x, y) + (fbm(x * 0.03, y * 0.03, 53) - 0.5) * 0.3;
const isleQ = (x, y) => holmQ(x, y) + (sunk(x, y) ? 3 : 0) + (qE(BITE, x, y) < 1 + (fbm(x * 0.05, y * 0.05, 55) - 0.5) * 0.6 ? 3 : 0);
const MERE_DK = hex("#0a1210");
const SEEP = { x: 722, y: 30, rx: 6, ry: 4 };                 // the seep pool below the weir, a wet-green patch round it
const dryQ = (x, y) => DRY.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
// the drowned streets of the seat's low east end
const floodSt = (x, y) => x > 590 && y > 420 && y < 446 && isleQ(x, y) < 0.86 && ((y >= 438 && y <= 440) || (x >= 606 && x <= 608));   // the last streets before the sunk end, standing in water
const coastX = (y) => { for (let i = 0; i < COAST.length - 1; i++) { const a = COAST[i], b = COAST[i + 1]; if (y >= a[0] && y <= b[0]) return lerp(a[1], b[1], (y - a[0]) / (b[0] - a[0])); } return 1e9; };
// the peat cuttings: staggered trenches 20-30 x 6, each with a black water strip, a pale lip north and west, turves stacked beside it
const PEATS = (() => { const R = rng(93), out = [];
  for (let t = 0; t < 400 && out.length < 11; t++) { const w = 20 + (R() * 11 | 0), x = 250 + (R() * (170 - w) | 0), y = 115 + (R() * 60 | 0);
    if (x > 326 && x < 378 && y > 150) continue;
    if (out.some(([px, py, pw]) => x < px + pw + 8 && x + w + 8 > px && Math.abs(y - py) < 13)) continue;
    const tv = []; for (let k = 0, n = 3 + (R() < 0.5 ? 1 : 0); k < n; k++) tv.push([R() < 0.5 ? x - 4 + (R() * 3 | 0) - 1 + (R() < 0.5 ? 0 : w + 5) : x + (R() * (w - 2) | 0), R() < 0.5 ? y - 4 : y + 8 + (R() * 2 | 0)]);
    out.push([x, y, w, (R() * 3 | 0) - 1, tv]); }
  return out; })();
const inPeat = (x, y) => { for (const [px, py, pw, sk] of PEATS) { const ox = px + (y - py > 2 ? sk : 0), e0 = (hash(px, y, 95) * 3) | 0, e1 = (hash(px, y, 96) * 3) | 0;
  if (x >= ox + e0 && x < ox + pw - e1 && y >= py && y < py + 6) return { dy: y - py, dx: x - ox - e0, wet: 1 }; } return null; };
const inTurf = (x, y) => PEATS.some(([, , , , tv]) => tv.some(([tx, ty]) => x >= tx && x < tx + 2 && y >= ty && y < ty + 2));

// ---------- field building ----------
function fields() {
  const N = W * H;
  const Hf = new Float32Array(N), kind = new Uint8Array(N), rs = new Float32Array(N).fill(-1), fz = new Float32Array(N), ff = new Float32Array(N);
  const rd = new Float32Array(N).fill(9);
  const road = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, iq = isleQ(x, y);
    const hum = 6 * clamp(1 - iq) ** 0.7 + 3 * clamp(1 - Math.hypot((x - HAMLET.x) / 54, (y - HAMLET.y) / 34)) ** 1.5 + 2.5 * clamp(1 - Math.hypot((x - 584) / 70, (y - 246) / 46)) ** 1.5;
    Hf[i] = 1 + hum + (fbm(x * 0.05, y * 0.05, 7, 3) - 0.5) * 2.2;
    const cx = coastX(y) + (fbm(x * 0.02, y * 0.04, 11) - 0.5) * 30 + (vnoise(x * 0.2, y * 0.2, 12) - 0.5) * 4;
    if (x > cx) kind[i] = 3;
    const e = (o, s, a) => qE(o, x, y) < 1 + (fbm(x * 0.02, y * 0.02, s) - 0.5) * a;
    if (e(HEART, 21, 0.5) || e(ABBEY, 22, 0.4)) kind[i] = 1;
    const m = mereQ(x, y), wz = woodZ(x, y); fz[i] = m; ff[i] = wz;
    if (kind[i] !== 3 && (m < 1 || (wz > 0 && lagoon(x, y, wz))) && !dryQ(x, y)) kind[i] = 1;
    if (iq < 1) kind[i] = floodSt(x, y) ? 1 : 0;
    else if (holmQ(x, y) < 1.2 && x > 560 && y > 420) kind[i] = 1;   // the sunk end: all water now
    if (qE(SEEP, x, y) < 1 + (vnoise(x * 0.3, y * 0.3, 56) - 0.5) * 0.5) kind[i] = 1;
  }
  for (const [px, py, rx, ry] of POOLS) for (let y = Math.max(0, py - ry - 4); y < Math.min(H, py + ry + 4); y++) for (let x = Math.max(0, px - rx - 4); x < Math.min(W, px + rx + 4); x++) {
    const q = ((x - px) / rx) ** 2 + ((y - py) / ry) ** 2; if (q < 1 + (vnoise(x * 0.15, y * 0.15, 31) - 0.5) * 0.7) { const i = y * W + x; if (kind[i] === 0 && isleQ(x, y) > 1) kind[i] = 1; } }
  { const seen = new Uint8Array(N), stack = [];   // no specks of water
    for (let s0 = 0; s0 < N; s0++) { if (kind[s0] !== 1 || seen[s0]) continue;
      const comp = []; stack.push(s0); seen[s0] = 1;
      while (stack.length) { const j = stack.pop(); comp.push(j); const x = j % W;
        for (const k of [j - 1, j + 1, j - W, j + W]) { if (k < 0 || k >= N || seen[k] || kind[k] !== 1) continue; if ((k === j - 1 && x === 0) || (k === j + 1 && x === W - 1)) continue; seen[k] = 1; stack.push(k); } }
      if (comp.length < 120 && !comp.some((j) => isleQ(j % W, (j / W) | 0) < 1 || qE(SEEP, j % W, (j / W) | 0) < 1.5)) for (const j of comp) kind[j] = 0; } }
  const lay = ([pts, w0, w1], tag) => {
    const sp0 = smooth(pts, 10), sp = sp0.map((p, i) => { const a = sp0[Math.max(0, i - 1)], b = sp0[Math.min(sp0.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m = (fbm(i * 0.1, tag * 3.1, 44, 3) - 0.5) * (tag === 1 ? 5 : tag < 4 && tag > 1 ? 1 : 22) * Math.min(1, i / 12, (sp0.length - 1 - i) / 12); return [p[0] - (b[1] - a[1]) / l * m, p[1] + (b[0] - a[0]) / l * m]; });
    const L = [0];
    for (let i = 1; i < sp.length; i++) L.push(L[i - 1] + Math.hypot(sp[i][0] - sp[i - 1][0], sp[i][1] - sp[i - 1][1]));
    const tot = L[L.length - 1];
    for (let i = 0; i < sp.length - 1; i++) {
      const a = sp[i], b = sp[i + 1], wmax = Math.max(w0, w1) * 1.25 + 3;
      const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - wmax)), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + wmax));
      const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - wmax)), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + wmax));
      const ddx = b[0] - a[0], ddy = b[1] - a[1], ll = ddx * ddx + ddy * ddy || 1;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - a[0]) * ddx + (y - a[1]) * ddy) / ll), d = Math.hypot(x - a[0] - t * ddx, y - a[1] - t * ddy);
        const sp_ = L[i] + t * (L[i + 1] - L[i]);
        const w = lerp(w0, w1, sp_ / tot) * (0.85 + 0.3 * vnoise(sp_ * 0.05, tag, 41)) / 2;
        const q = (d + (vnoise(x * 0.3, y * 0.3, 43) - 0.5) * 1.2) / w;
        const j = y * W + x;
        if (q < 2.4) bank[j] = 1;
        if (q < 1 && q < rd[j]) { rd[j] = q; rs[j] = sp_; const open = kind[j] === 1 && (fz[j] < 1 || qE(HEART, x, y) < 1.05 || qE(ABBEY, x, y) < 1.05 || qE(SEEP, x, y) < 1.2);
          if (kind[j] !== 3 && !open) kind[j] = 2; else if (kind[j] === 1) rs[j] = -1; }
      }
    }
  };
  const bank = new Uint8Array(N);
  CHANNELS.forEach((c, k) => lay(c, k));
  for (let j = 0; j < N; j++) if (bank[j] && kind[j] === 1 && fz[j] >= 1.05) { const x = j % W, y = (j / W) | 0; if (qE(HEART, x, y) > 1.1 && qE(ABBEY, x, y) > 1.1) kind[j] = 0; }   // the river keeps its banks through the drowned wood
  // the roads: the King's-era causeway and the spur in to the seat (made ground over the water, save the mended span)
  const pave = (pts, v) => { const sp = smooth(pts, 10);
    for (let i = 0; i < sp.length - 1; i++) { const a = sp[i], b = sp[i + 1];
      for (let y = Math.floor(Math.min(a[1], b[1]) - 9); y <= Math.max(a[1], b[1]) + 9; y++) for (let x = Math.floor(Math.min(a[0], b[0]) - 9); x <= Math.max(a[0], b[0]) + 9; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const ddx = b[0] - a[0], ddy = b[1] - a[1], ll = ddx * ddx + ddy * ddy || 1;
        const t = clamp(((x - a[0]) * ddx + (y - a[1]) * ddy) / ll), d = Math.hypot(x - a[0] - t * ddx, y - a[1] - t * ddy);
        const j = y * W + x; if (d < 6.2) road[j] = Math.max(road[j], d < 5.2 ? 2 : 1) | v; } } };
  pave(ROAD, 0); pave(SPUR, 8);
  for (let j = 0; j < N; j++) if (road[j]) { const x = j % W, y = (j / W) | 0, sp = road[j] & 8, r = road[j] & 7;
    if (kind[j] === 2 && Math.hypot(x - BRIDGE[0], y - BRIDGE[1]) < 30) road[j] = r === 2 ? 4 : 3;
    else if (sp && kind[j] === 1 && y >= MEND[0] && y <= MEND[1]) road[j] = r === 2 ? 6 : 5;
    else { road[j] = r; kind[j] = 0; } }
  return { Hf, kind, rs, rd, road, fz, ff };
}


// ---------- the curtain wall: arcs of a ring round the holm, fallen in places with stepped breaks ----------
const WR = { x: ISLE.x, y: ISLE.y + 2, rx: ISLE.rx * 0.86, ry: ISLE.ry * 0.84 };
const GAPS = [[-Math.PI / 2, 0.15], [0.22, 0.2], [1.95, 0.16], [3.55, 0.18], [0.95, 0.12]];   // [angle, half width]: the gate, then the breaches
const angD = (a, b) => Math.abs((((a - b) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
const wallH = (a) => { let h = 11; for (const [g, hw] of GAPS) { const d = angD(a, g); if (d < hw) return 0; const e = d - hw; if (e < 0.24) h = Math.min(h, 3 + 2 * Math.floor(e / 0.05)); } return h; };
function wallArcs() {
  const out = [], St = P.stone, NA = 16;
  for (let k = 0; k < NA; k++) {
    const a0 = -Math.PI + (k / NA) * 2 * Math.PI, a1 = a0 + 2 * Math.PI / NA, pts = [];
    for (let a = a0; a < a1; a += 0.0025) { const h = wallH(a); if (!h) continue;
      const qx = WR.x + Math.cos(a) * WR.rx, qy = WR.y + Math.sin(a) * WR.ry; if (sunk(qx, qy) || qE(BITE, qx, qy) < 1.25) continue;   // gone under the water, or into the bite
      for (const r of [0.985, 1.01]) pts.push([WR.x + Math.cos(a) * WR.rx * r, WR.y + Math.sin(a) * WR.ry * r, h, a]); }
    if (!pts.length) continue;
    const x0 = Math.floor(Math.min(...pts.map((p) => p[0]))) - 1, x1 = Math.ceil(Math.max(...pts.map((p) => p[0]))) + 1;
    const y0 = Math.floor(Math.min(...pts.map((p) => p[1] - p[2]))) - 1, y1 = Math.ceil(Math.max(...pts.map((p) => p[1]))) + 1;
    const s = new Spr(x1 - x0 + 1, y1 - y0 + 1, 0, y1 - y0);
    pts.sort((p, q) => p[1] - q[1]);
    for (const [fx, fy, h, a] of pts) { const X = Math.round(fx) - x0, Y = Math.round(fy) - y0;
      const vx = Math.sin(a) > 0 ? Math.cos(a) : -Math.cos(a);   // the face we see: the outer one on the south, the inner on the north
      for (let y = Y - h; y <= Y; y++) {
        let c = y <= Y - h + 1 ? (hash(X, y, 841) > 0.62 ? P.willow[3] : y === Y - h ? St[4] : St[3]) : vx < -0.45 ? St[3] : vx > 0.45 ? St[1] : St[2];
        if (y > Y - h + 1 && (Y - y) % 3 === 0 && hash(X >> 1, y, 842) > 0.4) c = mix(c, St[1], 0.5);
        if (y > Y - h + 2 && hash(X, 7, 843) > 0.86 && y < Y - 1) c = P.willow[3];                // ivy
        if (y === Y) c = mix(c, St[0], 0.5);
        s.set(X, y, c); } }
    out.push({ s: outlined(s), x: x0, y: y1 });
  }
  return out;
}

// a stretch of the old wall standing up out of the water: lit top, a pale waterline at its foot
function wallFrag(seed, len, h, slope) { return memo(`wf${seed}`, () => { const St = P.stone, rise = Math.round(Math.abs(slope) * len), s = new Spr(len, h + rise + 1, slope < 0 ? 0 : len - 1, h + rise);
  for (let x = 0; x < len; x++) { const base = h + rise - Math.round((slope < 0 ? x : len - 1 - x) * Math.abs(slope)), end = Math.min(x, len - 1 - x);
    const hh = Math.max(2, h - (end < 2 ? 3 - end : 0) - (hash(x, seed, 881) > 0.8 ? 1 : 0));
    for (let y = base - hh; y <= base; y++) s.set(x, y, y === base ? [150, 160, 146] : y === base - hh ? St[4] : y === base - hh + 1 ? St[3] : (x + y) % 5 === 0 ? St[1] : slope < 0 ? St[2] : St[1]); }
  return outlined(s); }); }
// a drowned house: only its slate ridge above the water, a 1-px pale waterline round its foot
function sunkRoof(seed) { return memo(`sr${seed}`, () => { const w = 11 + (seed % 3) * 2, mid = (w >> 1) + (seed % 2 ? 1 : -1), h = 5 + (seed % 2), s = new Spr(w, h + 1, w >> 1, h), rr = P.slate;
  // a drowned house's ridge breaking the surface: the slopes sag unevenly, slates gone in a gap, weed on the wet courses
  const gap = 2 + (seed * 3) % (w - 4);
  for (let y = 0; y < h; y++) { const sag = (hash(seed, y, 893) < 0.35 ? 1 : 0), lw = y + 1 + (w - 11) / 2 * (y / h) - sag, rw = y + 1 + (w - 11) / 2 * (y / h) - (hash(seed, y, 894) < 0.35 ? 1 : 0);
    for (let x = 0; x < w; x++) { const d = x - mid; if (d < -lw || d > rw) continue; if (y === 0 && Math.abs(d) > 0) continue;
      if (y >= 1 && y <= 2 && x === gap && x !== mid) { s.set(x, y, [36, 40, 38]); continue; }   // slates fallen through: the dark loft
      let c = x === mid ? rr[3] : x < mid ? rr[y === 0 ? 3 : 2] : rr[1];
      if (y >= h - 2 && hash(x, y + seed * 7, 895) < 0.4) c = [62, 74, 52];                     // weed on the courses the water laps
      if (y === 1 && x === mid && seed % 2) c = [92, 104, 72];                                    // moss on the ridge
      s.set(x, y, c); } }
  if (seed % 3 === 1) for (let y = 1; y < h; y++) s.set(mid + 2, y, y % 2 ? P.bark[1] : null);   // rafters through a stripped patch
  if (seed % 3 === 2) { s.set(mid - 3, 0, P.stone[3]); s.set(mid - 3, 1, P.stone[2]); }   // a chimney stub
  for (let x = 0; x < w; x++) if (s.c[(h - 1) * w + x]) s.set(x, h, hash(x, seed, 896) < 0.5 ? [40, 52, 46] : [54, 66, 58]);   // the wet waterline, ragged
  return outlined(s); }); }

// ---------- the bake ----------
const CACHE = {};
function bake(sunId) {
  const S = SUNS[sunId] || SUNS.noon;
  const F = fields(), { Hf, kind, rs, rd, road, fz, ff } = F, N = W * H;
  const water = new Uint8Array(N); for (let i = 0; i < N; i++) water[i] = kind[i] ? 1 : 0;
  const land = new Uint8Array(N); for (let i = 0; i < N; i++) land[i] = kind[i] ? 0 : 1;
  const dW = dist(water), dL = dist(land);
  const sea = new Uint8Array(N); for (let i = 0; i < N; i++) sea[i] = kind[i] === 3 ? 1 : 0;
  const dS = dist(sea);
  const roadM = new Uint8Array(N); for (let i = 0; i < N; i++) roadM[i] = road[i] && road[i] < 5 ? 1 : 0;
  const dR = dist(roadM);
  const img = new Float32Array(N * 3);
  const put = (i, c) => { img[i * 3] = c[0]; img[i * 3 + 1] = c[1]; img[i * 3 + 2] = c[2]; };
  const get = (i) => [img[i * 3], img[i * 3 + 1], img[i * 3 + 2]];
  const lit = new Float32Array(N), reedy = new Float32Array(N);
  // ---- the ground ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const gx = (Hf[i + (x < W - 1 ? 1 : 0)] - Hf[i - (x > 0 ? 1 : 0)]) * 0.5, gy = (Hf[i + (y < H - 1 ? W : 0)] - Hf[i - (y > 0 ? W : 0)]) * 0.5;
    const n = norm3([-gx * 1.4, -gy * 1.4, 1]), r = (n[0] * S.L[0] + n[1] * S.L[1] + n[2] * S.L[2]) / S.L[2];
    lit[i] = r;
    if (kind[i]) continue;
    const relief = clamp((r - 1) * (S.cast ? 1.1 : 2.2), -2.4, 1.6);
    const wet = Math.max(clamp(1 - dW[i] / 26), ff[i] > 0 ? 0.85 : 0), iq = isleQ(x, y);
    const blight = clamp(ff[i] * 1.6 + 0.35);            // the ground dying toward the seat
    const sd = Math.min(...CLEARS.map(([sx, sy, sr]) => Math.hypot(sx - x, sy - y) - sr - 1 - (vnoise(x * 0.07, y * 0.07, 170) - 0.5) * 22 - (vnoise(x * 0.2, y * 0.2, 172) - 0.5) * 6));
    const pe = inPeat(x, y);
    let c;
    if (road[i]) { // the causeway: cobbles in a 3 x 2 bond, a lit line on the north-west edge, a shaded one on the south-east
      const ry = y >> 1, lx = (x + (ry & 1) * 2) % 3, cell = hash(Math.floor((x + (ry & 1) * 2) / 3), ry, 62);
      const nw = !road[i - W] || !road[i - 1], se = !road[i + W] || !road[i + 1];
      if (nw) c = P.road[5];
      else if (se) c = mix(P.road[0], INK, 0.35);
      else if ((y & 1) && (lx === 2 || cell > 0.75)) c = P.road[1];
      else c = P.road[clamp(Math.round(3 + (cell - 0.5) * 1.4 + ((y & 1) ? 0 : 0.4) + relief * 0.3), 2, 4)];
    } else if (dS[i] < 10 + vnoise(x * 0.05, y * 0.05, 71) * 10) { // the drowned shore: silt and mud flats, a little salt grass
      const t = 1.6 + dS[i] * 0.14 + (vnoise(x * 0.12, y * 0.3, 72) - 0.5) * 1.6 + relief * 0.4;
      c = dS[i] > 9 && vnoise(x * 0.08, y * 0.08, 73) > 0.5 ? pickG(P.sedge, t, x, y) : pickG(P.mud, t, x, y);
    } else if (iq < 1) { // the holm: trodden mud and ash, bone-pale grass, a worn lane from the gate to the keep and the yard
      const t = 2.6 + relief * 0.9 + (fbm(x * 0.05, y * 0.05, 181) - 0.5) * 1.4;
      c = mix(pickG(P.mud, t, x, y), pickG(P.bone, t - 0.6, x, y), smoothstep(0.45, 0.7, fbm(x * 0.03, y * 0.04, 182)) * 0.6);
      const lane = Math.min(Math.abs(x - 566 - (y - 380) * 0.15) - 3, Math.abs(y - 418 - (x - 540) * 0.05) - 2.5);
      if (lane < 0 && y > 378) c = mix(c, P.mud[4], 0.55);
      if (iq > 0.9) c = mix(c, P.mud[1], 0.5);                                               // the wet rim under the wall
    } else {
      const rn = fbm(x * 0.022, y * 0.03, 91);
      const rv = rn * 0.9 + wet * 0.5 * (vnoise(x * 0.03, y * 0.03, 94) > 0.4 ? 1 : 0.3) + (vnoise(x * 0.12, y * 0.12, 95) - 0.5) * 0.25 - 0.92 - blight * 0.4;
      const stopClear = sd < 6 || dryQ(x, y) || pe || Math.hypot(x - HAMLET.x, y - HAMLET.y) < 52;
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
        c = mix(c, pickG(P.rust, 2.6 + relief, x, y), smoothstep(0.58, 0.68, rp) * 0.55 * clamp(blight * 1.4));     // turning bracken and deer grass round the mere
        c = mix(c, pickG(P.bone, 2.2 + relief, x, y), smoothstep(0.5, 0.62, fbm(x * 0.04, y * 0.05, 109)) * 0.45 * blight);   // grass gone grey by the seat
        if (dW[i] < 2.5 && vnoise(x * 0.06, y * 0.06, 110) > 0.55) c = mix(c, pickG(P.ochre, 3.5 + relief, x, y), 0.6);
      }
      if (pe) c = pe.dy === 0 || pe.dx === 0 ? mix(P.peat[3], P.ochre[3], 0.35) : pe.dy < 3 ? P.peat[pe.dy === 1 ? 1 : 0] : pe.dy === 3 ? P.fenW[1] : (pe.dx % 9 === 4 && pe.dy === 4) ? P.fenW[3] : MERE_DK;   // a peat cutting: pale lip north and west, cut face, black water
      else if (inTurf(x, y)) c = (x + y) % 2 ? P.peat[2] : P.peat[3];   // turves set out to dry
      { const sq = qE({ x: SEEP.x, y: SEEP.y + 3, rx: 15, ry: 10 }, x, y) + (vnoise(x * 0.2, y * 0.2, 57) - 0.5) * 0.6; if (sq < 1) c = mix(c, sq < 0.45 ? [20, 38, 26] : [34, 56, 34], 0.85); if (sq < 0.9 && hash(x >> 1, y >> 1, 59) > 0.86) c = [16, 28, 22]; }   // the seep's wet green ground
      { const dq = qE({ x: 662, y: 346, rx: 22, ry: 16 }, x, y); if (dq < 1 && vnoise(x * 0.18, y * 0.18, 58) > 0.45) c = mix(c, P.mud[dq < 0.5 ? 2 : 3], 0.7); }   // mud bars in the beck's delta
    }
    if (sd < 0 && !road[i]) {   // a stop: the ground trampled to bare mud in drifts, worn grass between, a ragged edge
      const bare = vnoise(x * 0.06, y * 0.06, 171) - sd * 0.02;
      c = mix(c, bare > 0.62 ? P.mud[3] : P.mud[4], bare > 0.45 ? 0.75 : 0.45);
      if (sd > -2 && bay(x, y) < 0.5) c = mix(c, P.mud[3], 0.2);
    }
    put(i, c);
  }
  // the hamlet's lane: a trodden dirt track to the causeway
  { const sp = smooth(LANE, 10); for (let k = 0; k < sp.length; k++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = Math.round(sp[k][0] + dx), y = Math.round(sp[k][1] + dy); if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (kind[i] || road[i]) continue;
    put(i, dy < 0 ? P.mud[4] : dy > 0 ? P.mud[2] : P.mud[3]); } }
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (kind[i] || road[i]) continue;
    if (reedy[i] > 0 && reedy[i + W] <= 0 && !kind[i + W]) put(i, mix(get(i), INK, 0.45));
    else if (reedy[i] > 0 && reedy[i - W] <= 0 && hash(x, y, 111) > 0.4) put(i, P.reed[6]);
  }
  // ---- the water: flat stepped bands, a 2-px ordered dither at each join; the drowned wood shallow and green ----
  const chanM = new Uint8Array(N); for (let i = 0; i < N; i++) chanM[i] = kind[i] === 2 ? 1 : 0;
  const dC = dist(chanM);
  const BANDS = {
    1: { cut: [1.2, 3.5, 7, 12], col: [[118, 138, 122], P.fenW[5], P.fenW[3], P.fenW[2], P.fenW[1]] },
    2: { cut: [1.2, 3, 5.5, 9], col: [[124, 142, 124], P.chan[4], P.chan[3], P.chan[2], P.chan[1]] },
    3: { cut: [1.5, 6, 14, 26], col: [[178, 188, 176], P.sea[6], P.sea[4], P.sea[3], P.sea[1]] },
  };
  const MERE_DEEP = hex("#0a1210");
  const band = (B, d, x, y) => { const dd = d + (vnoise(x * 0.08, y * 0.08, 160) - 0.5) * 1.8; let k = 0;
    while (k < 4 && dd >= B.cut[k]) k++;
    if (k > 0 && dd - B.cut[k - 1] < 1 && bay(x, y) < 0.5) k--;
    return B.col[k]; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, k = kind[i]; if (!k) continue;
    const d = dL[i]; let c;
    if (k === 2 && dS[i] < 24) c = band(BANDS[3], d + 3, x, y);
    else if (k === 1 && fz[i] > 1.02 && ff[i] > -0.05 && isleQ(x, y) > 1) {               // the drowned wood: shallow, never past the mid band, sedge tussocks
      c = band(BANDS[1], Math.min(d, 5.5), x, y);
      if (vnoise(x * 0.22, y * 0.22, 191) > 0.8 && d > 2) c = hash(x, y, 192) > 0.5 ? P.sedge[2] : P.sedge[1];
    } else if (k === 1 && d > 2.5 && armQ(x, y) < 1) c = bay(x, y) < clamp((d - 2.5) / 3) ? MERE_DEEP : P.fenW[0];   // the arms: black water reaching into the wood
    else if (k === 1 && fz[i] <= 1.02 && d > 16) c = bay(x, y) < clamp((d - 16) / 8) ? MERE_DEEP : P.fenW[0];   // the mere's black heart
    else c = band(BANDS[k], d, x, y);
    if (k === 3 && dC[i] < 26 && d > 2 && d < 20) {
      const v = vnoise(x * 0.06, y * 0.11, 175) + (1 - dC[i] / 26) * 0.3;
      if (v > 0.72) c = P.mud[4]; else if (v > 0.6) c = P.mud[3];
    }
    if (k === 1 && isleQ(x, y) < 0.95) { put(i, y > 0 && !kind[i - W] ? P.bank[1] : hash(x, y, 197) > 0.9 ? P.fenW[3] : P.fenW[1]); continue; }   // water standing in the streets
    const up1 = y > 0 && !kind[i - W], up2 = y > 1 && !kind[i - 2 * W];
    if (k !== 3 && up1) c = road[i - W] ? P.stone[1] : P.bank[2];
    else if (k !== 3 && up2 && kind[i - W]) c = BANDS[k].col[0];
    put(i, c);
  }
  // ---- the causeway's ditch on the fen stretches ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
    if (road[i] || kind[i] || dR[i] > 2.2 || isleQ(x, y) < 1.1) continue;
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 8)) continue;
    put(i, dR[i] < 1.2 ? mix(P.fenW[1], P.peat[1], 0.4) : P.fenW[2]); }
  // ---- Drownholm's bridge over the Drown ----
  { let bx = 0, by = 0, nb = 0; for (let i = 0; i < N; i++) if (road[i] === 3 || road[i] === 4) { bx += i % W; by += (i / W) | 0; nb++; }
    if (nb) { bx /= nb; by /= nb;
      const sp = smooth(ROAD, 10); let best = 1e9, tx = 1, ty = 0;
      for (let k = 0; k < sp.length - 1; k++) { const dd = Math.hypot(sp[k][0] - bx, sp[k][1] - by); if (dd < best) { best = dd; const l = Math.hypot(sp[k + 1][0] - sp[k][0], sp[k + 1][1] - sp[k][1]) || 1; tx = (sp[k + 1][0] - sp[k][0]) / l; ty = (sp[k + 1][1] - sp[k][1]) / l; } }
      let nx = -ty, ny = tx; if (ny < 0) { nx = -nx; ny = -ny; }
      const HL = 10, HW = 8;
      for (let y = Math.floor(by - 22); y <= by + 22; y++) for (let x = Math.floor(bx - 22); x <= bx + 22; x++) {
        if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x;
        const u = (x + 0.5 - bx) * tx + (y + 0.5 - by) * ty, v = (x + 0.5 - bx) * nx + (y + 0.5 - by) * ny;
        if (Math.abs(u) <= HL && Math.abs(v) <= HW) {
          const av = Math.abs(v), cell = hash(Math.floor(u / 3), Math.floor(v / 2), 63);
          const row = Math.floor(v + 40), mortar = (row & 1) && Math.floor(u + 40 + ((row >> 1) & 1) * 1.5) % 3 === 0;
          put(i, av > HW - 0.8 ? mix(P.stone[1], INK, 0.4) : av > HW - 2 ? (v < 0 ? P.stone[5] : P.stone[4]) : av > HW - 3 ? P.road[1]
            : mortar || ((row & 1) && cell > 0.8) ? P.road[1] : P.road[clamp(Math.round(3 + (cell - 0.5) * 1.4 + ((row & 1) ? 0 : 0.4)), 2, 4)]);
        } else if (Math.abs(u) <= HL + 4 && Math.abs(u) > HL && Math.abs(v) <= HW + 2) {
          put(i, Math.abs(u) > HL + 3 || Math.abs(v) > HW + 1 ? mix(P.stone[1], INK, 0.3) : v < -HW + 2 ? P.stone[4] : P.stone[2]);
        } else if (v > HW && v <= HW + 3 && Math.abs(u) <= HL && kind[i]) {
          put(i, Math.abs(u) < 6 - (v - HW) * 0.5 && v > HW + 0.5 ? mix(P.bank[0], INK, 0.3) : P.stone[1]);
        } else if (kind[i] && v > HW + 3 && v < HW + 9 && Math.abs(u - 3) < 7 - (v - HW - 3) * 0.6) {
          put(i, mix(get(i), P.fenW[0], 0.88));
        }
      } } }
  // ---- the mended span: tarred planks laid across the break, the old stone stubs at each end, piles in the water ----
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (road[i] !== 5 && road[i] !== 6) continue;
    const edge = road[i - 1] < 5 || road[i + 1] < 5 || !road[i - 1] || !road[i + 1];
    put(i, edge ? (road[i - 1] && road[i - 1] >= 5 ? P.bark[1] : P.bark[3]) : y % 3 === 0 ? P.bark[0] : (x + (y >> 1)) % 7 === 0 ? P.bark[1] : y % 3 === 1 ? P.thatch[2] : P.bark[3]);
    if (y === MEND[1] && kind[i + W]) for (let k = 1; k <= 3; k++) if (kind[i + k * W] && x % 5 === 0) put(i + k * W, k === 1 ? P.bark[1] : mix(P.bark[0], P.fenW[2], 0.5)); }
  for (let x = 560; x < 600; x++) for (const yy of [MEND[0] - 1, MEND[1] + 1]) { const i = yy * W + x; if (road[i] && road[i] < 5) put(i, yy < MEND[0] ? P.stone[1] : P.stone[4]); }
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
  const items = [], R = rng(4321);
  const nearSpur = (x, y, r) => { const sp = smooth(SPUR, 6); return sp.some(([a, b]) => Math.hypot(a - x, b - y) < r); };
  const free = (x, y, r = 8) => { if (x < 2 || y < 4 || x > W - 2 || y > H + 6) return false; const i = (Math.min(H - 1, y) | 0) * W + (x | 0);
    if (kind[i] || road[i]) return false; if (dW[i] < 2 || dR[i] < 4) return false; if (isleQ(x, y) < 1.1 || dryQ(x, y) || inPeat(x, y)) return false;
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + r)) return false; return true; };
  const onWay = (s, x, y) => { for (let r = 0; r < s.h; r++) for (let c = 0; c < s.w; c++) { if (r < 0 || !s.c[r * s.w + c]) continue;   // any of it over a road?
    const X = x - s.ax + c, Y = y - s.ay + r; if (X >= 0 && Y >= 0 && X < W && Y < H && road[Y * W + X]) return true; } return false; };
  const add = (s, x, y, o = {}) => { const it = { s, x: Math.round(x), y: Math.round(y), ...o };
    if (!o.house && !o.seat && !o.tree && (laneD(x, y) < 6 || onWay(s, it.x, it.y))) return it;   // rule 5: nothing stands on a way
    items.push(it); return it; };
  // the drowned wood: grey trunks standing in the shallows, thinning toward the open mere; fallen boles among them
  for (let gy = 150; gy < 660; gy += 5) for (let gx = (gy / 5) % 2 ? 3 : 0; gx < 860; gx += 7) {
    const x = gx + (R() - 0.5) * 5, y = gy + (R() - 0.5) * 4, i = (y | 0) * W + (x | 0);
    if (x < 0 || y < 0 || x >= W || y >= H || ff[i] < 0 || fz[i] < 1.06 || dC[i] < 9 || isleQ(x, y) < 1.15 || road[i] || dR[i] < 5 || laneD(x, y) < 8 || dryQ(x, y) || nearSpur(x, y, 11)) continue;
    if (STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 6) || kind[i] === 2 || kind[i] === 3) continue;
    const wetI = kind[i] === 1;
    const dens = (0.18 + 0.42 * smoothstep(0, 0.35, ff[i])) * (0.3 + 0.7 * smoothstep(0.3, 0.6, fbm(x * 0.03, y * 0.03, 215))) * smoothstep(1.06, 1.3, fz[i]) * (wetI ? 1 : 0.6);
    if (R() > dens) continue;
    if (R() < 0.06) { add(bole((R() * 8) | 0), x, y, wetI ? { wet: 1, reflect: 1 } : {}); continue; }
    if (!wetI && R() < 0.12) { add(R() < 0.5 ? alder((R() * 12) | 0) : willow((R() * 12) | 0, true), x, y, { tree: 1 }); continue; }   // a living tree on a hummock
    add(deadB((R() * 14) | 0, 0.75 + R() * 0.55, R() < 0.4), x, y, wetI ? { wet: 1, reflect: R() < 0.35, tree: 1 } : { tree: 1 });
  }
  // the edge of the wood: on the wet ground round the flood, living alders and willows among the dead
  for (let gy = -4; gy < H + 12; gy += 4) for (let gx = (gy / 4) % 2 ? 3 : 0; gx < W + 6; gx += 6) {
    const x = gx + (R() - 0.5) * 4, y = gy + (R() - 0.5) * 3, i = (clamp(y, 0, H - 1) | 0) * W + (clamp(x, 0, W - 1) | 0);
    const ring = ff[i] < 0 && ff[i] > -0.2 + (fbm(x * 0.03, y * 0.03, 211) - 0.5) * 0.2;
    let wd = 0; for (const [cx, cy, rx, ry] of WOODS) wd = Math.max(wd, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry));
    wd += (fbm(x * 0.03, y * 0.035, 212) - 0.5) * 0.5;
    if (!ring && wd < 0.35) continue;
    if (!free(x, y, 4) || Math.hypot(x - HAMLET.x, y - HAMLET.y) < 54 || R() < (ring ? 0.45 : 0.3)) continue;
    const r = R(), seed = (R() * 12) | 0;
    add(ring && r < 0.3 ? deadB(seed, 0.9 + R() * 0.3, R() < 0.5) : r < 0.55 ? alder(seed + (R() < 0.5 ? 20 : 0)) : r < 0.85 ? willow(seed, R() < 0.35) : birch(seed % 6), x, y, { tree: 1 });
  }
  { const under = new Uint8Array(N);
    for (const it of items) if (it.tree && !it.wet) for (let yy = -9; yy <= 1; yy++) for (let xx = -6; xx <= 6; xx++) { const px = it.x + xx, py = it.y + yy; if (px >= 0 && py >= 0 && px < W && py < H && xx * xx / 36 + (yy + 4) ** 2 / 30 < 1) under[py * W + px] = 1; }
    for (let i = 0; i < N; i++) if (under[i] && !kind[i] && !road[i]) { img[i * 3] *= 0.6; img[i * 3 + 1] *= 0.64; img[i * 3 + 2] *= 0.66; } }
  // reed tufts by the water, sedge across the open fen
  for (let k = 0; k < 5000; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0);
    if (kind[i] || road[i] || isleQ(x, y) < 1.1 || dryQ(x, y) || inPeat(x, y) || STOPS.some(([sx, sy]) => Math.hypot(sx - x, sy - y) < STOP_R + 8)) continue;
    if (dW[i] < 5 && R() < 0.12) add(tuft((R() * 8) | 0, true), x, y);
    else if (reedy[i] <= 0 && R() < 0.02) add(tuft((R() * 8) | 0, false), x, y);
  }
  // loose willows along the Drown and the beck, a lone dead tree here and there
  for (let k = 0; k < 700; k++) { const x = R() * W, y = R() * H, i = (y | 0) * W + (x | 0); if (!free(x, y, 6)) continue;
    if (items.some((it) => Math.abs(it.x - x) < 9 && Math.abs(it.y - y) < 6)) continue;
    if (dW[i] < 7 && R() < 0.06) add(R() < 0.6 ? willow((R() * 12) | 0, R() < 0.4) : deadB((R() * 12) | 0, 1, R() < 0.3), x, y, { tree: 1 }); }
  // dead trees drowned in the Heart's shallows
  for (let k = 0; k < 300; k++) { const x = R() * 200, y = 180 + R() * 300, i = (y | 0) * W + (x | 0);
    if (kind[i] !== 1 || dL[i] < 2 || dL[i] > 10 || R() < 0.8) continue; add(deadB((R() * 12) | 0, 0.9), x, y, { wet: 1, reflect: 1 }); }
  // ---- the seat ----
  for (const w of wallArcs()) items.push(w);
  const kp = add(seatKeep(), 526, 422, { seat: 1 });
  add(gatehouse(), WR.x, WR.y - WR.ry + 4, { seat: 1 });
  add(church(), 632, 430, { seat: 1 });
  for (const [a, big] of [[Math.PI, 1], [-0.55, 1], [2.55, 1], [0.02, 1]]) add(stump(), WR.x + Math.cos(a) * WR.rx, WR.y + Math.sin(a) * WR.ry + 3);
  // the sunk end: the wall's stubs standing in the water, the drowned houses' ridges inside them
  for (const [a, len, h, sd] of [[0.3, 8, 7, 1], [0.62, 14, 6, 2], [0.98, 18, 8, 3], [1.32, 10, 5, 4]]) { const tx = -Math.sin(a) * WR.rx, ty = Math.cos(a) * WR.ry, sl = clamp(ty / (Math.abs(tx) || 1), -0.8, 0.8);
    add(wallFrag(sd, len, h, sl), WR.x + Math.cos(a) * WR.rx, WR.y + Math.sin(a) * WR.ry + 2, { wet: 1, reflect: 1, isle: 1 }); }
  { const got = [], frag = items.filter((it) => it.wet && it.reflect && it.y > 440 && it.x > 580);   // five drowned ridges, spread over the sunk end
    for (let t = 0; t < 600 && got.length < 5; t++) { const x = 590 + hash(t, 1, 891) * 90, y = 444 + hash(t, 2, 892) * 46;
      if (!sunk(x, y) || qE(WR, x, y) > 0.86 || kind[(y | 0) * W + (x | 0)] !== 1) continue;
      if (got.some(([gx, gy]) => Math.abs(gx - x) < 17 && Math.abs(gy - y) < 10) || frag.some((f) => Math.abs(f.x - x) < 16 && Math.abs(f.y - y) < 9)) continue; got.push([x, y]); }
    got.forEach(([x, y], k) => add(sunkRoof(k), x, y, { wet: 1, reflect: 1, isle: 1 })); }
  // the arms of the mere: dead trunks standing out in them
  for (const o of ARMS) for (let k = 0; k < 60; k++) { const x = o.x + (R() - 0.5) * 2 * o.rx, y = o.y + (R() - 0.5) * 2 * o.ry, i = (y | 0) * W + (x | 0);
    if (x < 0 || y < 0 || x >= W || y >= H || kind[i] !== 1 || dL[i] < 2 || qE(o, x, y) > 1.1 || R() < 0.45 || road[i] || dR[i] < 6) continue;
    if (items.some((it) => it.wet && Math.abs(it.x - x) < 7 && Math.abs(it.y - y) < 4)) continue;
    add(R() < 0.15 ? bole((R() * 8) | 0) : deadB((R() * 14) | 0, 0.7 + R() * 0.5, R() < 0.4), x, y, { wet: 1, reflect: R() < 0.5, tree: 1 }); }
  // the beck's delta: reeds on its mud bars
  for (let k = 0; k < 160; k++) { const x = 662 + (R() - 0.5) * 44, y = 346 + (R() - 0.5) * 30, i = (y | 0) * W + (x | 0);
    if (kind[i] || road[i] || qE({ x: 662, y: 346, rx: 22, ry: 16 }, x, y) > 1 || R() < 0.4) continue; add(tuft((R() * 8) | 0, true), x, y); }
  for (const [g] of GAPS.slice(1)) for (const k of [-1, 1]) { const a = g + k * 0.075, x = WR.x + Math.cos(a) * WR.rx * (1.04 + 0.03 * k), y = WR.y + Math.sin(a) * WR.ry * 1.05 + 2;
    add(cairn(60 + k + Math.round(g * 10), 0.85), x, y, kind[(y | 0) * W + (x | 0)] ? { wet: 1, isle: 1 } : {}); }
  // the houses: roofless shells and fallen-roofed houses along the lanes; nothing where the keep, church, gate and yard stand
  { let n = 0;
    for (const gy of [396, 408, 420, 434, 450, 464, 478]) for (let gx = 466 + (gy % 3) * 5; gx < 672; gx += 13) {
      const x = gx + (hash(gx, gy, 851) - 0.5) * 4, y = gy, i = y * W + (x | 0);
      if (kind[i] || kind[i + 6] || kind[i - 6] || qE(WR, x, y + 2) > 0.74) continue;
      if ((x > 498 && x < 554 && y < 428) || (x > 604 && x < 660 && y < 436 && y > 398) || (x > 546 && x < 590 && y < 404) || (x > 470 && x < 522 && y > 430 && y < 472)) continue;
      if ((x > 552 && x < 582 && y > 412 && y < 432) || (x > 530 && x < 552 && y > 446 && y < 464)) continue;
      add(hash(gx, gy, 852) < 0.55 ? shell(n) : caveHouse(n), x, y, { house: 1 }); n++; } }
  // the yard: grave-rows and opened graves under the keep
  for (let gy = 438; gy < 470; gy += 6) for (let gx = 476; gx < 518; gx += 5) { const x = gx + (gy % 4), y = gy; if (qE(WR, x, y) > 0.76 || kind[y * W + x]) continue;
    add(hash(gx, gy, 861) < 0.35 ? openGrave(gx + gy) : grave(gx * 7 + gy), x, y); }
  // bone-fires: in the yard by the keep, in the square, and at the landing
  const fires = [];
  for (const [x, y] of [[541, 458], [567, 424], [650, 300]]) if (!kind[y * W + x]) { add(bonePyre(), x, y); fires.push([x, y - 3]); }
  // the landing: a gibbet by the stop, a field of opened graves, green lanterns along the causeway
  add(gibbet(), 628, 252);
  for (let gy = 264; gy < 294; gy += 6) for (let gx = 614; gx < 668; gx += 6) { const x = gx + Math.round((hash(gx, gy, 872) - 0.5) * 4), y = gy + Math.round((hash(gx, gy, 873) - 0.5) * 3), i = y * W + x; if (kind[i] || road[i] || dR[i] < 3 || Math.hypot(x - 650, y - 300) < 9 || hash(gx, gy, 874) < 0.35 || Math.hypot((x - 640) / 30, (y - 278) / 16) > 1) continue;
    add(hash(gx, gy, 871) < 0.55 ? openGrave(gx * 3 + gy) : grave(gx + gy * 5), x, y); }
  { const sp = smooth(SPUR, 20); let acc = 0;
    for (let k = 1; k < sp.length; k++) { acc += Math.hypot(sp[k][0] - sp[k - 1][0], sp[k][1] - sp[k - 1][1]); if (acc < 16) continue; acc = 0;
      const [x, y] = sp[k]; if (y < 284 || y > 370) continue; add(lanternG(), x - 11, y); add(lanternG(), x + 11, y + 1); } }
  // the sluices: where the mere drains to the Lode, and the weir at Abbeymere's outlet
  add(sluiceV(), 724, 404);
  add(sluice(), 730, 12);
  // ---- the fen hamlet that hangs on: three cottages on its holm, a well, punts at its staithe, peat stacks ----
  for (const [dx, dy, sd, rf] of [[-16, -8, 1, "thatch"], [6, -14, 3, "slate"], [16, 6, 5, "thatch"]]) add(cottage(sd, rf), HAMLET.x + dx, HAMLET.y + dy, { house: 1 });
  add(wellHead(), HAMLET.x - 8, HAMLET.y + 10);
  add(lantern(), HAMLET.x + 26, HAMLET.y + 8);
  for (let k = 0; k < 3; k++) add(peatStack(k), HAMLET.x + 36 + k * 8, HAMLET.y - 10 + k * 3);
  for (let k = 0; k < 7; k++) { const p = PEATS[(k * 5) % PEATS.length]; add(peatStack(k + 3), p[0] + 4 + (k * 7) % Math.max(1, p[2] - 8), p[1] - 3); }   // stacks drying on the bank above each cut
  { const shore = []; for (let y = HAMLET.y + 6; y < HAMLET.y + 70; y += 2) for (let x = HAMLET.x - 70; x < HAMLET.x + 10; x += 2) { const i = y * W + x; if (kind[i] === 1 && dL[i] > 2 && dL[i] < 4) shore.push([x, y]); }
    shore.sort((a, b) => Math.hypot(a[0] - HAMLET.x, a[1] - HAMLET.y) - Math.hypot(b[0] - HAMLET.x, b[1] - HAMLET.y));
    for (let k = 0; k < 2 && k * 9 < shore.length; k++) add(punt(k), shore[k * 9][0], shore[k * 9][1], { reflect: 1 });
    const st = shore[0]; if (st) for (let k = 0; k < 3; k++) add(post(k), st[0] + 8 + k * 3, st[1] - 3 + k); }
  for (const [x, y] of [[381, 578], [436, 610]]) add(cairn(x, 0.8), x, y);                    // Drownholm's marker stones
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
  for (const it of items) { const s = it.s, x0 = it.x - s.ax;
    if (it.reflect || it.seat) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.c[y * s.w + x]; if (!c) continue;
      const ry = it.y + (s.ay - y) + 1, rx = x0 + x + ((ry >> 1) % 2 ? 1 : 0); if (rx < 0 || ry < 0 || rx >= W || ry >= H) continue; const j = ry * W + rx; if (!kind[j]) continue;
      if (hash(rx, ry, 7) < 0.15) continue; put(j, mix(get(j), c, 0.38)); }
  }
  for (const it of items) if (it.isle) { const s = it.s, rx = s.w * 0.5 + 3.5, ry = 3.2, cx = it.x - s.ax + s.w / 2;
    for (let yy = -4; yy <= 4; yy++) for (let xx = -Math.ceil(rx) - 1; xx <= Math.ceil(rx) + 1; xx++) { const px = Math.round(cx + xx), py = it.y + yy; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      const j = py * W + px; if (!kind[j]) continue; const q = (xx / rx) ** 2 + ((yy - 0.5) / ry) ** 2 + (vnoise(px * 0.5, py * 0.7, 897) - 0.5) * 0.5; if (q > 1) continue;
      put(j, q < 0.45 ? mix(get(j), [26, 36, 32], 0.45) : q < 0.8 ? mix(get(j), [116, 134, 122], 0.28) : mix(get(j), [116, 134, 122], 0.14)); } }
  let glow = null; const seatM = new Uint8Array(N);
  for (const it of items) { const s = it.s, x0 = it.x - s.ax, y0 = it.y - s.ay;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { let c = s.c[y * s.w + x]; if (!c) continue;
      const px = x0 + x, py = y0 + y; if (px < 0 || py < 0 || px >= W || py >= H) continue;
      if (it.wet && py > it.y - 1) c = mix(c, [30, 44, 40], 0.5);
      else if (it.isle && py > it.y - 1 - s.h * 0.4 && !(it.s.ay - y > s.h * 0.4 && hash(px, py, 898) < 0.3)) c = mix(c, hash(px, py, 899) < 0.25 ? [52, 66, 46] : [34, 44, 40], 0.35);   // stone the water laps: darker, wet, a little weed
      if (S.rimSide && s.get(x + S.rimSide, y) && !s.get(x + 2 * S.rimSide, y)) c = mix(c, S.col, 0.45);
      else if (S.rimSide && !s.get(x + S.rimSide, y)) c = mix(c, S.col, 0.2);
      put(py * W + px, c); spr[py * W + px] = x < s.w / 2 === (S.rimSide < 0) ? 1 : 2; if (it.seat || it.house) seatM[py * W + px] = 1; }
    for (const [wx, wy, ...r] of s.win) wins.push([x0 + wx, y0 + wy, ...r]);
    for (const [sx, sy] of s.smoke) smokes.push([x0 + sx, y0 + sy]);
  }
  { const s = kp.s; glow = [kp.x - s.ax + 9, kp.y - s.ay + 5]; }
  // ---- the hour's grade ----
  if (S.warm) {
    for (let i = 0; i < N; i++) { const x = i % W; const sh = spr[i] ? spr[i] === 2 && shadow[i] : shadow[i];
      const m = sh ? S.dim : kind[i] && !spr[i] ? S.water : S.lit, haze = (S.rimSide < 0 ? 1 - x / W : x / W) * 0.07;
      for (let c = 0; c < 3; c++) img[i * 3 + c] = img[i * 3 + c] * m[c] + S.col[c] * haze * (shadow[i] ? 0.4 : 1); }
  }
  const out = new Uint8ClampedArray(N * 4);
  for (let i = 0; i < N; i++) { out[i * 4] = img[i * 3]; out[i * 4 + 1] = img[i * 3 + 1]; out[i * 4 + 2] = img[i * 3 + 2]; out[i * 4 + 3] = 255; }
  // ---- what the frames need ----
  const MP = 96, MW = W + 2 * MP, mistN = new Float32Array(MW * H), merN = new Float32Array(MW * H), mistM = new Float32Array(N), mistO = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < MW; x++) { const X = x - MP;   // the noise that drifts
    mistN[y * MW + x] = smoothstep(0.52, 0.72, fbm(X * 0.0035, y * 0.022, 301, 4)) * smoothstep(0.35, 0.65, fbm(X * 0.012, y * 0.05, 302, 3));
    merN[y * MW + x] = smoothstep(0.42, 0.6, fbm(X * 0.005, y * 0.04, 303, 3)); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, low = clamp(1 - (Hf[i] - 1) / 6);   // where it may lie (fixed)
    mistM[i] = low * (0.35 + 0.65 * smoothstep(0.9, 1.6, isleQ(x, y)));
    mistO[i] = 0.42 * smoothstep(1.9, 1.1, mereQ(x, y)) * smoothstep(0.95, 1.5, isleQ(x, y)); }   // the mere breathes its own mist
  const wisps = []; { const R2 = rng(77); for (let k = 0; k < 8000 && wisps.length < 14; k++) { const x = R2() * W | 0, y = R2() * H | 0, i = y * W + x;
    if (kind[i] !== 1 || dL[i] < 3 || isleQ(x, y) < 1.2 || ff[i] < 0 || wisps.some(([a, b]) => Math.hypot(a - x, b - y) < 60)) continue; wisps.push([x, y, R2() * 6.28]); } }
  return { out, kind, dL, rs, rd, road, mistN, merN, mistM, mistO, MP, MW, wins, smokes, wisps, S, shadow, fires, glow, seatM };
}

// ---------- a frame ----------
function frameInto(d, B, mf) {
  const frame = mf % 12, F12 = 12;   // flow, surf, smoke, glow, birds keep their 12-frame beat; the mist uses the whole loop
  const { kind, dL, rs, rd, S } = B, ph = (frame / F12) * Math.PI * 2;
  const set = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; d[i] = lerp(d[i], c[0], a); d[i + 1] = lerp(d[i + 1], c[1], a); d[i + 2] = lerp(d[i + 2], c[2], a); };
  const warm = S.warm ? S.col : [230, 236, 228];
  const FP = 36, shift = (frame / F12) * FP;
  for (let i = 0; i < W * H; i++) {
    if (kind[i] === 2 && rs[i] >= 0 && rd[i] < 0.7) { const u = ((rs[i] - shift) % FP + FP) % FP, slot = Math.floor(u / 9), lat = Math.floor(rd[i] * 3);
      if (u % 9 < 2.2 && hash(slot, lat + (i % 7), 501) > 0.5) set(i % W, (i / W) | 0, mix(P.chan[5], warm, S.warm ? 0.25 : 0.1), 0.7); }
    else if (kind[i] === 3) { const x = i % W, y = (i / W) | 0, dd = dL[i];
      const u = ((dd + (frame / F12) * 14) % 14 + 14) % 14;
      if (dd > 4 && u < 1 && vnoise(x * 0.08, y * 0.08, 502) > 0.5) set(x, y, mix(P.sea[7], warm, 0.15), 0.6);
      const surf = 1.5 + 1.5 * (0.5 + 0.5 * Math.sin(ph + x * 0.03 + y * 0.02));
      if (dd < surf && hash(x, y, 503 + frame) > 0.35) set(x, y, [196, 204, 196], 0.55);
    }
  }
  // white water under the sluice and the weir
  for (const [fx, fy, dx, dy] of [[730, 401, 1, -0.35], [730, 18, 0, 1]]) for (let k = 0; k < 7; k++) {
    const t = ((k / 7 + frame / F12) % 1), x = Math.round(fx + dx * t * 12 + (hash(k, frame, 511) - 0.5) * 3), y = Math.round(fy + dy * t * 12 + (hash(k, frame, 512) - 0.5) * 2);
    set(x, y, [214, 222, 210], 0.8 - t * 0.5); set(x + 1, y, [170, 186, 172], 0.5 - t * 0.3); }
  // the mist, drifting slowly east: two copies of the noise one period apart cross-fade, so the last frame runs into the first
  const sh = (mf / FRAMES) * B.MP, si = Math.round(sh), t = sh / B.MP, nk = 1 / Math.sqrt((1 - t) ** 2 + t ** 2), mc = S.mist;
  const mistAt = (x, y) => { const ja = y * B.MW + x - si + B.MP, jb = ja + B.MP, i = y * W + x;
    return Math.max(Math.min(1, (B.mistN[ja] * (1 - t) + B.mistN[jb] * t) * nk) * B.mistM[i], Math.min(1, (B.merN[ja] * (1 - t) + B.merN[jb] * t) * nk) * B.mistO[i]); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = mistAt(x, y);
    const aa = a * (0.9 + 0.1 * Math.sin(ph + y * 0.03)) * (B.road[y * W + x] ? 0.5 : 1) * (B.seatM[y * W + x] ? 0.2 : 1); if (aa < 0.05) continue;
    set(x, y, mc, aa > 0.55 ? 0.3 : aa > 0.25 ? 0.2 : (bay(x, y) < 0.5 ? 0.12 : 0.06)); }
  { const cx = 420 + 70 * Math.sin(ph), cy = 300 + 20 * Math.cos(ph);
    for (let y = Math.max(0, cy - 120 | 0); y < Math.min(H, cy + 120); y++) for (let x = Math.max(0, cx - 220 | 0); x < Math.min(W, cx + 220); x++) {
      const q = ((x - cx) / 210) ** 2 + ((y - cy) / 110) ** 2 + (vnoise(x * 0.02, y * 0.03, 601) - 0.5) * 0.6; if (q > 1) continue;
      if ((1 - q) * 1.4 > bay(x, y)) { const i = (y * W + x) * 4; d[i] *= 0.86; d[i + 1] *= 0.87; d[i + 2] *= 0.92; } } }
  // the pale glow over the keep: a hard stepped halo that swells and ebbs, a bright core
  if (B.glow) { const [gx, gy] = B.glow, f = 0.5 + 0.5 * Math.sin(ph), R0 = 12 + 4 * f;
    for (let yy = -20; yy <= 20; yy++) for (let xx = -20; xx <= 20; xx++) { const r = Math.hypot(xx, yy * 1.15); if (r > R0) continue;
      const a = r < R0 * 0.3 ? 0.5 : r < R0 * 0.6 ? 0.2 : (bay(gx + xx, gy + yy) < 0.5 ? 0.12 : 0);
      if (a) set(gx + xx, gy + yy, r < R0 * 0.35 ? [214, 246, 214] : [150, 220, 170], a * (0.7 + 0.3 * f)); }
    set(gx, gy, [236, 255, 236], 0.9); }
  // lit windows: amber ones in the hamlet (lit at golden, or in mist), witch-green ones in the seat at every hour
  for (const [x, y, b, ww = 2, hh = 2, g] of B.wins) {
    const f = 0.85 + 0.15 * hash(x, frame, 701);
    if (g) { const fl = 0.75 + 0.25 * Math.sin(ph * 2 + x * 0.7 + y);
      for (let yy = -1; yy <= hh; yy++) for (let xx = -1; xx <= ww; xx++) if (xx < 0 || yy < 0 || xx >= ww || yy >= hh) set(x + xx, y + yy, [70, 190, 110], (S.lamps > 0.6 ? 0.45 : 0.3) * fl);
      for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) set(x + xx, y + yy, fl > 0.9 ? [200, 255, 210] : [120, 230, 150], 1); continue; }
    const on = S.lamps > 0.6, fog = mistAt(clamp(x, 0, W - 1), clamp(y, 0, H - 1)) > 0.18;
    if (on || fog) for (let yy = -1; yy <= hh; yy++) for (let xx = -1; xx <= ww; xx++) if (xx < 0 || yy < 0 || xx >= ww || yy >= hh) set(x + xx, y + yy, [222, 140, 62], on ? 0.5 * b : 0.32);
    const c = on ? (f > 0.93 ? [255, 236, 150] : [255, 208, 110]) : [206, 144, 62];
    for (let yy = 0; yy < hh; yy++) for (let xx = 0; xx < ww; xx++) set(x + xx, y + yy, c, on ? 1 : 0.8);
  }
  // chimney smoke from the hamlet
  for (const [sx, sy] of B.smokes) for (let k = 0; k < 4; k++) { const age = ((frame / F12) + k / 4) % 1, px = sx + age * 7 + Math.sin(age * 6 + sx) * 1.2, py = sy - age * 16, r = 1.3 + age * 1.8;
    for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const q = (x * x + y * y) / (r * r); if (q > 1) continue;
      const c = y < 0 && x <= 0 ? (S.warm ? [214, 186, 170] : [190, 192, 188]) : (S.warm ? [150, 126, 130] : [150, 154, 152]);
      set(Math.round(px + x), Math.round(py + y), c, (0.7 - age * 0.55) * (q > 0.6 ? 0.6 : 1)); } }
  // the bone-fires: green tongues and green smoke leaning east, a whole cycle per loop
  for (const [fx, fy] of B.fires) {
    for (let k = 0; k < 5; k++) { const hgt = 2 + ((hash(k, frame, 721) * 4) | 0), x = fx - 2 + k;
      for (let y = 0; y < hgt; y++) set(x, fy - y, y === hgt - 1 ? [170, 250, 190] : y > 1 ? [90, 210, 130] : [40, 150, 90], 0.95); }
    for (let k = 0; k < 5; k++) { const age = ((frame / F12) + k / 5) % 1, px = fx + age * 10 + Math.sin(age * 6 + fx) * 1.5, py = fy - 6 - age * 24, r = 1.4 + age * 2.4;
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const q = (x * x + y * y) / (r * r); if (q > 1) continue;
        set(Math.round(px + x), Math.round(py + y), y < 0 && x <= 0 ? [150, 206, 160] : [84, 128, 98], (0.75 - age * 0.6) * (q > 0.6 ? 0.6 : 1)); } } }
  // will-o'-wisps over the drowned wood
  B.wisps.forEach(([wx, wy, p0], k) => { const f = 0.5 + 0.5 * Math.sin(ph * 2 + p0 + k), x = Math.round(wx + Math.sin(ph + p0) * 2), y = Math.round(wy - 4 - Math.sin(ph * 2 + p0));
    for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) { const r = Math.hypot(xx, yy * 1.2); if (r > 5 || bay(x + xx, y + yy) > (1 - r / 5) * (0.5 + 0.5 * f)) continue; set(x + xx, y + yy, [110, 210, 180], 0.3); }
    set(x, y, [220, 255, 240], 0.7 + 0.3 * f); set(x + 1, y, [160, 240, 210], 0.5 * f); set(x, y - 1, [170, 250, 220], 0.4 + 0.5 * f); });
  // rooks: a flock wheeling over the keep, a few over the drowned wood; gulls over the sea. Circling, so the loop closes
  const bird = (x, y, flap, c) => { x = Math.round(x); y = Math.round(y); set(x, y, c); if (flap) { set(x - 1, y - 1, c); set(x + 1, y - 1, c); } else { set(x - 1, y, c); set(x + 1, y, c); set(x - 2, y + 1, c, 0.6); set(x + 2, y + 1, c, 0.6); } };
  for (let k = 0; k < 7; k++) { const a = ph + k * 0.9; bird(540 + Math.cos(a) * (44 + k * 3), 312 + Math.sin(a) * 16 + (k % 3) * 4, (frame + k) % 3 === 0, [24, 20, 26]); }
  for (let k = 0; k < 4; k++) { const a = -ph + k * 1.57; bird(380 + Math.cos(a) * 34, 470 + Math.sin(a) * 12, (frame + k) % 3 === 1, [28, 24, 30]); }
  for (let k = 0; k < 3; k++) { const a = -ph + k * 2.1; bird(880 + Math.cos(a) * 36, 300 + Math.sin(a) * 12, (frame + k) % 4 < 2, [226, 228, 222]); }
  // a punt poled along the Heart's shore below the hamlet and back
  { const x = Math.round(HAMLET.x - 34 + 12 * Math.sin(ph)), y = HAMLET.y + 64;
    if (kind[y * W + x] === 1) { for (let k = -4; k <= 4; k++) { set(x + k, y, P.bark[3]); set(x + k, y + 1, P.bark[1]); set(x + k, y + 2, [20, 30, 26], 0.4); }
      set(x - 1, y - 1, [70, 56, 48]); set(x - 1, y - 2, [96, 80, 60]); set(x - 1, y - 3, [60, 50, 40]); set(x + 3, y - 4, P.bark[2]); set(x + 3, y - 3, P.bark[2]); } }
}

export async function paint(cv, { frame = 0, sun = "noon" } = {}) {
  const B = CACHE[sun] || (CACHE[sun] = bake(sun));
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d"), id = ctx.createImageData(W, H);
  id.data.set(B.out); frameInto(id.data, B, frame % FRAMES); ctx.putImageData(id, 0, 0);
}
