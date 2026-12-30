// ============ UNDISCOVERED LAND: THE MAPMAKER'S CHART ============
// (the owner's pick of the round of 2026-12-21, "mapmaker is sick"; art/briefs/map-undiscovered.md. The painter mapVeil.js uses.)
// Undiscovered country is the bare old chart: warm folded parchment with what a mapmaker guessed at, in faded brown ink.
// Discovered country is painted in: wet watercolour soaking into the paper (a dark pigment rim, blots running ahead of it,
// a thin wash behind it where the paper and the pen lines still show through).
//
// How it runs: the chart itself (paper + ink) never changes, so each tile's is worked out once and kept as palette indexes
// (`chartFor`), with the ragged offsets of the paint's edge; `paint` only lays the edge over it, so an opening is cheap.
// Everything is placed in map units from hashed world positions; a tile draws every piece that reaches into it.

const MW = 1520, MH = 1430, TAU = Math.PI * 2;
const hash = (a, b = 0) => {
  let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ 0x9e3779b9) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995) >>> 0;
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
const LAT = new Float32Array(4096); for (let i = 0; i < 4096; i++) LAT[i] = hash(i, 77) * 2 - 1;
// smooth noise, -1..1, one bump a unit
const noise = (x, y) => {
  const ix = Math.floor(x), iy = Math.floor(y); let u = x - ix, v = y - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const r0 = (iy & 63) << 6, r1 = ((iy + 1) & 63) << 6, c0 = ix & 63, c1 = (ix + 1) & 63;
  const a = LAT[r0 | c0], b = LAT[r0 | c1], c = LAT[r1 | c0], d = LAT[r1 | c1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

// ---- the colours: 0 = no paper (off the sheet), 1-8 the land's paper dark to light, 9-16 the sea's, 17.. inks ----
const PAL = ["#14304c",
  "#8a6638", "#a88250", "#bd9862", "#ccaa74", "#d8b984", "#e2c793", "#ead3a3", "#f1dfb6",
  "#7f6840", "#988257", "#aa966a", "#b7a57a", "#c2b188", "#cbbb94", "#d4c6a1", "#ddd1b0",
  "#5b3a20", "#7b5531", "#9c7649"];
const SEA = 8, INK = 17, MID = 18, PALE = 19;
const RGB = PAL.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const pack = (c, a = 255) => ((a << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
const LUT = RGB.map((c) => pack(c));
const WATER = [126, 178, 196];
const DAMP = PAL.map((_, i) => (i > 0 && i < INK ? Math.max(((i - 1) & 8) + 1, i - 1) : i));   // one step wetter

// ---- the pen: little drawings scratched once per sharpness into masks (0 nothing, 1 bare paper, then ink tones) ----
const PEN = { 1: 1.5, 2: 1.05, 4: 0.66 };   // the nib, in map units (broader where the picture is coarser, as a cartographer would)
function plate(px, w, h, ax, ay, draw, shake = 0.75) {
  const W = Math.ceil(w * px), H = Math.ceil(h * px), a = new Uint8Array(W * H), nib = PEN[px];
  // the hand is not a ruler: every line and fill strays together
  const sx = (x, y) => x + shake * noise(x / 5.5 + ax, y / 5.5), sy = (x, y) => y + shake * noise(x / 5.5, y / 5.5 + ay + 9);
  const dot = (x0, y0, r, v) => {
    let x = sx(x0, y0), y = sy(x0, y0);
    x = (x + ax) * px; y = (y + ay) * px; r = Math.max(0.5, r * px);
    for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(W - 1, x + r); i++) if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 <= r * r + 0.15) a[j * W + i] = v;
  };
  // a smooth line through the points, heavy in the middle, light at the ends (t0/t1: the nib's weight there)
  const curve = (p, n = 7) => {
    if (p.length < 3) n = 1;
    const o = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([q(0), q(1)]); }
    }
    o.push(p[p.length - 1]); return o;
  };
  const line = (pts, { v = INK, w = 1, taper = 0.45, sharp = false } = {}) => {
    const p = sharp ? pts : curve(pts); let L = 0; const len = p.map((q, i) => (i ? (L += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1])) : 0));
    for (let i = 1; i < p.length; i++) {
      const d = len[i] - len[i - 1], n = Math.max(1, Math.ceil(d * px * 1.6));
      for (let k = 0; k <= n; k++) { const t = k / n, s = (len[i - 1] + d * t) / (L || 1); dot(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t, (nib * w * (1 - taper * Math.abs(s * 2 - 1) ** 2) * (1 + 0.22 * noise(p[0][0] + s * L / 2.6, p[0][1] + 7))) / 2, v); }
    }
  };
  const fill = (pts, v = 1, sharp = false) => {
    const q = sharp ? pts : curve(pts), p = [];
    q.forEach((a, i) => { const b = q[(i + 1) % q.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)); for (let k = 0; k < n; k++) { const x = a[0] + ((b[0] - a[0]) * k) / n, y = a[1] + ((b[1] - a[1]) * k) / n; p.push([sx(x, y), sy(x, y)]); } });
    for (let j = 0; j < H; j++) {
      const y = (j + 0.5) / px - ay, xs = [];
      for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; if (y1 <= y !== y2 <= y) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)); }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] + ax) * px - 0.5)); i <= Math.min(W - 1, (xs[k + 1] + ax) * px - 0.5); i++) a[j * W + i] = v;
    }
  };
  draw({ line, fill, dot: (x, y, r, v = INK) => dot(x, y, r, v) });
  return { a, W, H, ax: Math.round(ax * px), ay: Math.round(ay * px) };
}
const arc = (cx, cy, rx, ry, a0, a1, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });

// a rounded hill, its shaded side (right, away from the sun) hatched
const hill = (w, h, s) => ({ line, fill }) => {
  const top = [[-w, 0], [-w * 0.72, -h * 0.55], [-w * 0.25, -h * (0.96 + 0.06 * s)], [w * 0.2, -h * 0.93], [w * 0.66, -h * 0.5], [w, 0]];
  fill([...top, [0, h * 0.12]]); line(top, { w: 1.15 });
  const n = Math.round(w / 3.1);
  for (let i = 0; i < n; i++) { const t = i / n, x = w * (0.14 + t * 0.66), y = -h * (0.86 - t * 0.6) + 1.6; line([[x, y], [x + 1.1 + t * 1.6, y + h * 0.24], [x + 1 + t * 2.4, y + h * (0.5 - t * 0.22)]], { v: MID, w: 0.7, taper: 0.8 }); }
  line([[-w * 0.6, -h * 0.12], [-w * 0.34, -h * 0.2]], { v: PALE, w: 0.7 });
};
// a sharp mountain: a ridge line down from the peak, the lee side hatched, snow left bare
const mount = (w, h, s, snow) => ({ line, fill }) => {
  const P = [w * (s - 0.5) * 0.3, -h], L = [[-w, 0], [-w * 0.62, -h * 0.4], [-w * 0.44, -h * 0.47], [-w * 0.2 + P[0] * 0.5, -h * 0.82], P], R = [P, [w * 0.24, -h * 0.66], [w * 0.4, -h * 0.6], [w * 0.7, -h * 0.27], [w, 0]];
  const ridge = [P, [P[0] + w * 0.08, -h * 0.7], [P[0] - w * 0.06, -h * 0.5], [P[0] + w * 0.12, -h * 0.26], [P[0] + w * 0.02, -h * 0.05]];
  fill([...L, ...R.slice(1)], 1, true);
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.7) / 11.4, y = -h * (1 - t), x0 = P[0] + w * 0.07 + (i % 2) * w * 0.05, x1 = P[0] + (w - P[0]) * t * 0.93;
    if (snow && t < 0.34) continue;
    line([[x1, y + 0.6], [(x0 + x1) / 2, y + h * 0.05], [x0 + (x1 - x0) * (0.12 + 0.3 * hash(i, w)), y + h * 0.1]], { v: i % 4 ? MID : INK, w: 0.72, taper: 0.6 });
  }
  if (snow) line([[-w * 0.33, -h * 0.63], [-w * 0.2, -h * 0.54], [-w * 0.1, -h * 0.64], [w * 0.02, -h * 0.54], [w * 0.14, -h * 0.65], [w * 0.27, -h * 0.58]], { v: MID, w: 0.75, sharp: true });
  line(L, { w: 1.1, sharp: true, taper: 0.3 }); line(R, { w: 1.45, sharp: true, taper: 0.3 }); line(ridge, { w: 0.8, sharp: true, v: MID });
};
// a round-headed tree; `clump` puts several together
const tree = (x, y, r, s) => ({ line, fill }) => {
  line([[x, y], [x + 0.3, y - r * 0.9]], { w: 1.2, taper: 0 });
  // a crown of leaf-lobes, round outside, nipped in between; the pen lifts on the sunny side
  const n = 6 + (Math.round(s * 7 + r) & 1), R = (a, k = 1) => { const q = (0.8 + 0.26 * Math.abs(Math.cos((a * n) / 2 + s))) * r * k; return [x + Math.cos(a) * q, y - r * 1.45 + Math.sin(a) * q * 0.9]; };
  const go = (a0, a1, k) => Array.from({ length: 40 }, (_, i) => R(a0 + ((a1 - a0) * i) / 39, k));
  fill(go(0, TAU), 1, true); line(go(-2.2, 3.5), { sharp: true, taper: 0.25, w: 1.25 }); line(go(3.7, 4.0), { sharp: true, w: 0.9 });
  line(go(-0.5, 1.5, 0.72), { sharp: true, v: MID, w: 0.8 }); line(go(-0.2, 1.1, 0.46), { sharp: true, v: MID, w: 0.75 });
  line([[x - r * 0.45, y - r * 1.75], [x - r * 0.2, y - r * 1.95], [x + r * 0.05, y - r * 1.8]], { v: PALE, w: 0.75 });
  line([[x + 1, y + 0.4], [x + r * 0.6, y + 0.9], [x + r * 1.2, y + 0.3]], { v: MID, w: 0.75 });
};
const clump = (list) => (p) => list.forEach(([x, y, r], i) => tree(x, y, r, i)(p));
const pine = (x, y, h) => ({ line, fill }) => {
  const w = h * 0.34;
  line([[x, y], [x, y - h * 0.2]], { w: 1.2, taper: 0 });
  fill([[x, y - h], [x + w, y - h * 0.16], [x - w, y - h * 0.16]], 1, true);
  for (let i = 0; i < 4; i++) { const t = (i + 1) / 4, yy = y - h + h * 0.84 * t; line([[x - w * t, yy], [x - w * t * 0.3, yy - h * 0.07], [x, yy - h * 0.2]], { w: 0.9 }); line([[x, yy - h * 0.2], [x + w * t * 0.35, yy - h * 0.06], [x + w * t, yy]], { w: 1.25 }); line([[x + w * t * 0.2, yy], [x + w * t * 0.7, yy]], { v: MID, w: 0.8 }); }
};
const pines = (list) => (p) => list.forEach((t) => pine(...t)(p));
const tuft = (n, h) => ({ line }) => { for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; line([[t * 3, 0], [t * 5, -h * 0.6], [t * h * 1.5, -h * (1 - Math.abs(t) * 0.7)]], { v: MID, w: 0.8, taper: 0.7 }); } };
const drift = (w) => ({ line }) => { line([[-w, 1], [-w * 0.4, -4], [w * 0.2, -4.6], [w * 0.65, -1.4], [w, 0.6]], { w: 0.95 }); line([[-w * 0.2, 1.5], [w * 0.3, -0.7], [w * 0.8, 3]], { v: MID, w: 0.75 }); line([[-w * 0.75, 4.4], [-w * 0.3, 2.4], [w * 0.1, 3.6]], { v: PALE, w: 0.75 }); };
const reeds = (n) => ({ line, dot }) => {
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 3.1, h = 9 + hash(i, n) * 8, l = (hash(i, 9) - 0.4) * 4; line([[x, 0], [x + l * 0.3, -h * 0.6], [x + l, -h]], { w: 0.85 }); for (let k = 0; k < 4; k++) dot(x + l * (1 - k * 0.06), -h - 0.6 + k * 0.95, 0.95); if (i & 1) line([[x, 0], [x + 3, -h * 0.45], [x + 6, -h * 0.4]], { v: MID, w: 0.7 }); }
  for (const [a, b, y] of [[-n * 2.4, -n * 0.3, 1.6], [n * 0.2, n * 2.6, 2.4], [-n * 1.2, n * 1.1, 4.8]]) line([[a, y], [(a + b) / 2, y + 0.8], [b, y]], { v: MID, w: 0.7 });
};
const dead = (s) => ({ line }) => {
  line([[-1.6, 0], [0, -6], [-1, -12], [1.6 * s, -18]], { w: 1.9, taper: 0.5 }); line([[-0.4, -8], [-5, -12], [-6, -17]], { w: 1.1 }); line([[-4.6, -12], [-9, -13], [-11, -16.5]], { w: 0.8 });
  line([[-0.6, -11], [5, -14], [9, -13.4], [11, -17]], { w: 1.1 }); line([[5, -14], [6.4, -19]], { w: 0.8 }); line([[1, -17], [-1.6, -22]], { w: 0.8 });
  line([[-6, 1], [-1, 0], [5, 1.4]], { v: MID, w: 0.8 });
};
const barrow = ({ line, fill }) => {
  const t = [[-17, 0], [-11, -7.4], [0, -10.4], [11, -7], [17, 0]]; fill(t); line(t, { w: 1.15 });
  fill([[-4, 0], [-4, -6], [4, -6], [4, 0]], INK, true); line([[-5.6, -6.6], [5.6, -6.6]], { w: 2.2, taper: 0 }); line([[-4.6, 0], [-4.6, -6]], { w: 1.8, taper: 0 }); line([[4.6, 0], [4.6, -6]], { w: 1.8, taper: 0 });
  for (let i = 0; i < 3; i++) line([[8 + i * 2.6, -7 + i * 1.6], [9.4 + i * 2.6, -2.5 + i * 0.5]], { v: MID, w: 0.7 });
};
// the crownlands: a watchtower on a rise, a row of poplars, ploughland
const tower = ({ line, fill }) => {
  hill(20, 8, 0.4)({ line, fill });
  const b = [[-4.4, -5], [-4, -22], [4, -22], [4.4, -5]]; fill(b, 1, true); line(b, { sharp: true, taper: 0 });
  const c = [[-5.6, -22], [-5.6, -27], [-3.2, -27], [-3.2, -25], [-1.2, -25], [-1.2, -27], [1.2, -27], [1.2, -25], [3.2, -25], [3.2, -27], [5.6, -27], [5.6, -22], [-5.6, -22]]; fill(c, 1, true); line(c, { sharp: true, taper: 0 });
  for (const y of [-19, -16, -13, -10]) line([[1.4, y], [3.6, y]], { v: MID, w: 0.75, taper: 0 }); line([[-1, -17], [-1, -14]], { w: 1.4, taper: 0 });
  line([[0, -27], [0, -35]], { w: 0.8, taper: 0 }); line([[0, -34.6], [4, -33.6], [7.6, -34.6], [4.6, -31.6], [0, -31.4]], { w: 0.85 });
};
const poplars = ({ line, fill }) => { for (let i = 0; i < 5; i++) { const x = -14 + i * 7, y = i * 0.8, h = 15 + hash(i, 5) * 4, r = [[x, y - 2], [x - 2.5, y - h * 0.45], [x, y - h], [x + 2.5, y - h * 0.45], [x, y - 2]]; line([[x, y], [x, y - 3]], { w: 1, taper: 0 }); fill(r); line(r); line([[x + 1, y - h * 0.7], [x + 1.1, y - h * 0.25]], { v: MID, w: 0.8 }); } };
const plough = ({ line }) => { for (let i = 0; i < 5; i++) line([[-15 + i * 2.2, i * 2.7 - 5], [-2 + i * 1.8, i * 2.7 - 6.6], [12 + i * 1.6, i * 2.7 - 4.6]], { v: i % 2 ? PALE : MID, w: 0.75 }); };
// the sea
const wave = (n) => ({ line }) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 9; line([[x - 5, 0], [x - 1.4, -2.9], [x + 2, -2.4], [x + 2.2, -0.4], [x + 0.9, -0.2]], { v: MID, w: 0.85 }); } };
const ripple = ({ line }) => { line([[-8, 0], [-4, -1.3], [0, 0], [4, 1.1], [8, 0]], { v: PALE, w: 0.8 }); line([[-3, 3.2], [1, 2.2], [5, 3.4]], { v: PALE, w: 0.8 }); };
const wash = (line, a, b, y, n = 5) => { for (let i = 0; i < n; i++) { const x = a + ((b - a) * i) / (n - 1); line([[x - 4, y + (i & 1)], [x, y - 1.4 + (i & 1)], [x + 4, y + (i & 1)]], { v: MID, w: 0.8 }); } };
const serpent = ({ line, fill, dot }) => {
  const hump = (x, r, h) => { const o = arc(x, 0, r, h, 180, 360), i = arc(x, 0, r * 0.5, h * 0.52, 360, 180); fill([...o, ...i], 1, true); line(o, { w: 1.4, taper: 0.1 }); line(i, { w: 1, taper: 0.1 }); for (let k = 1; k < 7; k++) { const a = ((180 + k * 25.7) * Math.PI) / 180; line([[x + Math.cos(a) * r, Math.sin(a) * h], [x + Math.cos(a + 0.09) * (r + 3), Math.sin(a + 0.09) * (h + 3.4)], [x + Math.cos(a + 0.24) * r, Math.sin(a + 0.24) * h]], { w: 0.9, sharp: true, taper: 0 }); line([[x + Math.cos(a) * r * 0.76, Math.sin(a) * h * 0.78], [x + Math.cos(a + 0.12) * r * 0.62, Math.sin(a + 0.12) * h * 0.64]], { v: MID, w: 0.75 }); } };
  hump(2, 13, 17); hump(29, 10, 12);
  line([[43, 1], [45, -7], [51, -11], [56, -9]], { w: 1.6 }); line([[51, -11], [57, -16], [59, -10], [55, -7.4], [51, -10]], { w: 1 });
  const n = [[-21, 0], [-24, -12], [-21, -23], [-27, -29], [-38, -26], [-45, -20.6], [-44, -18], [-36, -18.6], [-32, -18], [-35, -9], [-32, 0]];
  fill(n); line(n, { w: 1.4, taper: 0.1 });
  line([[-44, -18.6], [-38, -21], [-33, -20.5]], { w: 0.9 }); dot(-33.6, -24.6, 1.4); line([[-27, -29], [-22, -35], [-20, -33], [-21, -27]], { w: 1.1 }); line([[-24, -28], [-15, -31], [-20, -23]], { w: 1 });
  line([[-45, -19], [-51, -18], [-54, -21]], { w: 0.8 }); line([[-51, -18], [-54, -15.6]], { w: 0.8 });
  for (let i = 0; i < 5; i++) line([[-33 + i * 0.4, -3 - i * 3.4], [-29 + i * 0.3, -1.6 - i * 3.6]], { v: MID, w: 0.8 });
  wash(line, -40, 52, 3, 9); wash(line, -24, 34, 7, 5);
};
const whale = ({ line, fill, dot }) => {
  const b = [[-30, 0], [-31, -9], [-22, -17], [-6, -18], [10, -11], [22, -5], [29, -11], [28, -20], [34, -15], [42, -20], [38, -9], [30, -2], [20, 2]];
  fill(b); line(b, { w: 1.35, taper: 0.1 }); dot(-20, -8, 1.3); line([[-31, -5], [-24, -4.4], [-17, -6.4]], { w: 0.9 });
  for (let i = 0; i < 6; i++) line([[-6 + i * 4.4, -15 + i * 2], [-4 + i * 4.4, -9 + i * 1.5]], { v: MID, w: 0.75 });
  line([[-17, -19], [-18, -27], [-23, -32], [-28, -29]], { w: 0.95 }); line([[-16, -19], [-15, -28], [-10, -33], [-5, -29.6]], { w: 0.95 }); line([[-16.5, -21], [-16.6, -31]], { v: MID, w: 0.8 });
  wash(line, -36, 26, 3, 8);
};
const ship = ({ line, fill }) => {
  const h = [[-17, -9], [-13, 0], [10, 0.6], [17, -11], [10.6, -10], [9, -6], [-9, -6], [-10, -10], [-17, -9]]; fill(h, 1, true); line(h, { sharp: true, taper: 0, w: 1.2 });
  line([[-11, -3], [11, -2.8]], { v: MID, w: 0.8 }); line([[0, -6], [0, -36]], { w: 1.2, taper: 0 });
  const s = [[-10, -31], [0, -32.4], [11, -31], [14, -21], [11, -11], [0, -9.4], [-9, -11], [-5, -21], [-10, -31]]; fill(s); line(s, { w: 1.2, taper: 0.1 });
  for (let i = 0; i < 4; i++) line([[7.4 + i * 1.2, -29 + i * 3], [10 - i * 0.2, -26 + i * 3.4]], { v: MID, w: 0.8 }); line([[-3, -21], [4, -22], [10, -20.6]], { v: MID, w: 0.8 });
  line([[0, -36], [-5, -37.4], [-10, -35.6], [-5, -34.2], [0, -34]], { w: 0.9 }); wash(line, -20, 22, 3, 6);
};
// the far isle: a smoking mountain and what is said to live there
const drake = ({ line, fill, dot }) => {
  const m = [[-2, 18], [12, -6], [22, -26], [27, -23], [32, -26], [38, -24], [49, -4], [64, 18]]; fill(m, 1, true); line(m, { sharp: true, w: 1.3, taper: 0.1 });
  for (let i = 0; i < 7; i++) line([[39 + i * 3, -20 + i * 5], [36 + i * 2, -13 + i * 4.4], [37 + i * 2, -7 + i * 3.4]], { v: MID, w: 0.8 });
  line([[27, -29], [22, -36], [29, -41], [22, -48], [30, -54]], { v: MID, w: 1 }); line([[33, -28], [37, -36], [43, -40], [39, -47], [46, -52]], { v: MID, w: 1 });
  // a bat's wing: the arm up to the wrist, long fingers fanned from it, the skin hung in scallops between their tips
  const wing = (sh, el, wr, tips, root) => {
    const sk = [sh, el, wr, tips[0]];
    [...tips, root].forEach((b, i, all) => { if (!i) return; const a = all[i - 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; for (const t of [0.25, 0.5, 0.75]) { const k = 0.34 * 4 * t * (1 - t) * 0.8; sk.push([a[0] + (b[0] - a[0]) * t + (wr[0] - mx) * k, a[1] + (b[1] - a[1]) * t + (wr[1] - my) * k]); } sk.push(b); });
    fill(sk, 1, true); line([...sk.slice(3)], { sharp: true, w: 1, taper: 0.1 });
    for (const t of tips.slice(1)) line([wr, [(wr[0] + t[0]) / 2 + (t[1] - wr[1]) * 0.07, (wr[1] + t[1]) / 2 - (t[0] - wr[0]) * 0.07], t], { v: MID, w: 0.9 });
    line([sh, el, wr], { sharp: true, w: 1.9, taper: 0 }); line([wr, tips[0]], { w: 1.5 }); line([wr, [wr[0] - 2.5, wr[1] - 5]], { w: 1.1 });
  };
  // a limb or a body: a line with a thickness along it, inked both sides
  const tube = (sp, R) => { const L = [], Q = []; sp.forEach(([x, y], i) => { const a = sp[Math.max(0, i - 1)], b = sp[Math.min(sp.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / d) * R[i], ny = ((b[0] - a[0]) / d) * R[i]; L.push([x + nx, y + ny]); Q.push([x - nx, y - ny]); }); fill([...L, ...Q.slice().reverse()], 1); line(L, { w: 1.2, taper: 0.2 }); line(Q, { w: 1.2, taper: 0.2 }); return [L, Q]; };
  wing([-27, -9], [-19, -25], [-10, -38], [[14, -52], [15, -35], [8, -21], [-2, -11]], [-15, -4]);
  // the tail, looped round behind him to a spade; the hind leg; the body and the arched neck in one
  tube([[-16, 4], [-6, 10], [2, 17], [-6, 21.5], [-20, 20.5], [-32, 21], [-42, 17]], [5, 3.6, 2.6, 2, 1.7, 1.3, 0.8]);
  const sp = [[-41, 17], [-50, 19], [-45, 14], [-48, 8], [-39, 14]]; fill(sp, 1, true); line([...sp, sp[0]], { sharp: true, w: 1, taper: 0 });
  const [back, belly] = tube([[-12, 5], [-19, 1], [-28, -1], [-36, -4], [-42, -12], [-43, -22], [-47, -30], [-54, -33]], [3.5, 6.4, 7.2, 6.4, 4.8, 3.7, 3.1, 2.8]);
  const under = back[3][0] < belly[3][0] ? back : belly, top = under === back ? belly : back;
  for (let i = 2; i < 6; i++) for (const t of [0, 0.5]) { const x = under[i][0] + (under[i + 1][0] - under[i][0]) * t, y = under[i][1] + (under[i + 1][1] - under[i][1]) * t, X = top[i][0] + (top[i + 1][0] - top[i][0]) * t, Y = top[i][1] + (top[i + 1][1] - top[i][1]) * t; line([[x, y], [x + (X - x) * 0.42, y + (Y - y) * 0.42 + 0.8]], { v: MID, w: 0.75 }); }
  for (let i = 3; i < 7; i++) line([[top[i][0], top[i][1]], [top[i][0] + 4, top[i][1] - 2.6], [top[i][0] + 0.6, top[i][1] - 4.4]], { sharp: true, w: 0.95, taper: 0.1 });
  const claw = (x, y) => { for (const d of [-3.4, -1.2, 1.2]) line([[x, y], [x + d - 1, y + 2.6]], { w: 0.95 }); };
  tube([[-18, 3], [-22, 9], [-18, 13], [-22, 18]], [4.6, 3.2, 1.9, 1.4]); claw(-22, 18);
  tube([[-35, 0], [-39, 7], [-36, 12], [-40, 17]], [3.6, 2.3, 1.6, 1.3]); claw(-40, 17);
  // the head: brow, snout, an open jaw, swept horns, a breath of fire
  const jaw = [[-52, -30], [-58, -26.6], [-65, -25.4], [-59, -29.4], [-54, -32]]; fill(jaw, 1, true); line(jaw, { sharp: true, w: 1.05, taper: 0.1 });
  const hd = [[-49, -31], [-48, -36], [-52, -39.4], [-57, -38.6], [-61, -36], [-66, -35.4], [-68, -32.6], [-65, -31.4], [-59, -31.6], [-54, -31]]; fill(hd, 1, true); line([...hd, hd[0]], { sharp: true, w: 1.15, taper: 0 });
  dot(-55.6, -35.6, 1); dot(-65.6, -33.8, 0.6); line([[-51, -39], [-45, -43], [-38, -43.5]], { w: 1.35 }); line([[-49, -36.5], [-43.5, -39], [-38, -38.4]], { w: 1.1 });
  for (const x of [-64, -61.4, -58.8]) line([[x, -31.4], [x - 0.5, -29.6]], { w: 0.8 });
  wing([-31, -8], [-33, -28], [-29, -44], [[-2, -58], [-3, -40], [-9, -25], [-15, -12]], [-20, -3]);
};
// (its colours by part, so the same rose is drawn in ink on the chart and in paint on the finished map)
const ROSE_INK = { ring: INK, ring2: MID, tick: MID, lit: 1, edge: INK, p8: PALE, p4: MID, p1: INK, hub: INK, hub2: 1, crown: 1, crownEdge: INK };
const ROSE_PAINT = { ring: 23, ring2: 22, tick: 23, lit: 25, edge: 20, p8: 22, p4: 27, p1: 26, hub: 20, hub2: 24, crown: 24, crownEdge: 20 };
const roseIn = (C) => ({ line, fill, dot }) => {
  const ring = (r, o) => line(arc(0, 0, r, r, 0, 360, 72), { sharp: true, taper: 0, ...o });
  ring(50, { w: 1.3, v: C.ring }); ring(46.5, { w: 0.7, v: C.ring2 }); ring(20, { w: 0.8, v: C.ring2 }); ring(17.6, { w: 0.7, v: C.ring2 });
  for (let i = 0; i < 72; i++) if (i % 2) { const a = (i / 72) * TAU; line([[Math.cos(a) * 47.6, Math.sin(a) * 47.6], [Math.cos(a) * 49, Math.sin(a) * 49]], { w: 1.7, taper: 0, v: C.tick }); }
  // the points: the short four first, each with a lit and an inked half
  const pt = (a, R, w, v) => { const c = Math.cos(a), s = Math.sin(a), P = (r, o) => [c * r - s * o, s * r + c * o]; fill([[0, 0], P(w * 1.05, -w), P(R, 0)], C.lit, true); fill([[0, 0], P(w * 1.05, w), P(R, 0)], v, true); line([[0, 0], P(w * 1.05, -w), P(R, 0), P(w * 1.05, w), [0, 0]], { sharp: true, taper: 0, w: 0.85, v: C.edge }); };
  for (let i = 0; i < 8; i++) pt((i + 0.5) * (TAU / 8), 30, 3.4, C.p8);
  for (let i = 0; i < 4; i++) pt((i + 0.5) * (TAU / 4), 41, 6, C.p4);
  for (let i = 0; i < 4; i++) pt(i * (TAU / 4) - TAU / 4, i ? 57 : 60, 8, C.p1);
  dot(0, 0, 3.4, C.hub); dot(0, 0, 1.9, C.hub2);
  // north wears a crown
  const c = [[-7, -62], [-8.6, -72], [-4, -67.6], [0, -75], [4, -67.6], [8.6, -72], [7, -62], [-7, -62]]; fill(c, C.crown, true); line(c, { sharp: true, taper: 0, w: 1.2, v: C.crownEdge }); for (const [x, y, r] of [[-8.6, -72.6, 1.3], [0, -75.6, 1.5], [8.6, -72.6, 1.3]]) dot(x, y, r, C.crownEdge);
};
const ART = {   // name: [w, h, anchor x, anchor y, draw]
  h0: [44, 20, 22, 17, hill(19, 13, 0)], h1: [60, 24, 30, 21, hill(27, 17, 1)], h2: [32, 15, 16, 12, hill(13, 9, 0.5)],
  h3: [72, 26, 36, 22, (p) => { hill(17, 12, 1)({ ...p, line: (a, o) => p.line(a.map(([x, y]) => [x + 15, y - 4]), o), fill: (a, v, s) => p.fill(a.map(([x, y]) => [x + 15, y - 4]), v, s) }); hill(22, 14, 0)({ ...p, line: (a, o) => p.line(a.map(([x, y]) => [x - 9, y + 1]), o), fill: (a, v, s) => p.fill(a.map(([x, y]) => [x - 9, y + 1]), v, s) }); }],
  t0: [44, 34, 22, 30, clump([[-9, -6, 7], [4, -8, 8], [-14, 0, 6.4], [0, 1, 7.4], [13, 0, 6.8]])], t1: [34, 26, 17, 23, clump([[-6, -3, 6.4], [6, -2, 6.8], [0, 1.4, 6]])], t2: [22, 26, 11, 23, clump([[0, 0, 8.4]])],
  g0: [22, 14, 11, 12, tuft(5, 8)], g1: [16, 10, 8, 8, tuft(4, 6)],
  m0: [58, 48, 29, 45, mount(25, 40, 0.7, true)], m1: [78, 60, 39, 57, mount(35, 53, 0.3, true)], m2: [44, 34, 22, 31, mount(18, 27, 0.5, false)], m3: [62, 44, 31, 41, mount(27, 36, 0.8, false)],
  p0: [34, 30, 17, 27, pines([[-8, -3, 20], [7, -2, 22], [0, 1, 17]])], p1: [16, 24, 8, 21, pines([[0, 0, 18]])], p2: [48, 32, 24, 28, pines([[-15, -3, 18], [-4, -5, 22], [10, -4, 20], [-10, 1, 17], [3, 1.4, 18], [17, 1, 16]])],
  d0: [44, 16, 22, 8, drift(19)], d1: [32, 14, 16, 7, drift(13)],
  r0: [34, 32, 17, 23, reeds(5)], r1: [24, 30, 12, 23, reeds(3)], r2: [46, 32, 23, 23, reeds(8)],
  x0: [30, 30, 15, 26, dead(1)], x1: [30, 30, 15, 26, dead(-1)], b0: [42, 18, 21, 15, barrow],
  c0: [48, 46, 24, 40, tower], c1: [38, 28, 19, 22, poplars], c2: [40, 20, 20, 9, plough],
  w0: [34, 10, 17, 6, wave(3)], w1: [16, 10, 8, 6, wave(1)], w2: [22, 10, 11, 4, ripple],
  serpent: [122, 54, 60, 40, serpent], whale: [84, 48, 40, 38, whale], ship: [48, 50, 24, 41, ship], drake: [138, 84, 70, 60, drake], rose: [126, 142, 63, 81, roseIn(ROSE_INK), 0.2],
};
const PLATES = {};
const plateOf = (n, px) => (PLATES[n + px] ??= plate(px, ...ART[n]));

// ---- what the mapmaker guessed: a coast that is roughly there, on a 4-unit grid, once ----
const GS = 4, GW = MW / GS + 2, GH = Math.ceil(MH / GS) + 2;
let GUESS = null;
const ROSE = [1412, 1196], SETS = [["rose", ...ROSE, 78], ["serpent", 1270, 92, 66], ["ship", 1424, 905, 46], ["serpent", 512, 1328, 66], ["ship", 116, 1180, 46], ["whale", 430, 96, 52], ["drake", 258, 205, 96], ["whale", 1040, 1004, 0], ["ship", 1140, 1370, 0]];
const guess = (gx, gy) => {
  const x = Math.max(0, Math.min(GW - 1.001, gx / GS)), y = Math.max(0, Math.min(GH - 1.001, gy / GS)), i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * GW + i, a = GUESS.a;
  return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + GW] * (1 - u) + a[k + GW + 1] * u) * v;
};
function survey(coast, land) {
  const a = new Float32Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    const x = i * GS, y = j * GS, X = x + 30 * noise(x / 150 + 9, y / 150) + 13 * noise(x / 47, y / 47 + 5), Y = y + 30 * noise(x / 140, y / 140 + 31) + 13 * noise(x / 51 + 17, y / 51);
    let s = 0; for (const [p, q] of [[0, 0], [15, 5], [-15, -5], [5, -15], [-5, 15]]) s += Math.max(-60, Math.min(60, coast(X + p, Y + q)));
    a[j * GW + i] = s / 5 + 6 + 9 * noise(x / 70 + 40, y / 70) + 3.5 * noise(x / 19, y / 19 + 60);
  }
  GUESS = { a, dots: [], bits: [] };
  // the lines along the coast: walk each level's contour, cell by cell, joined end to end
  const trace = (lv) => {
    const segs = new Map(), at = (i, j) => a[j * GW + i] - lv, runs = [];
    for (let j = 0; j < GH - 1; j++) for (let i = 0; i < GW - 1; i++) {
      const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], P = [];
      const e = (p, q, x0, y0, dx, dy, id) => { if (p > 0 !== q > 0) { const t = p / (p - q); P.push([(x0 + dx * t) * GS, (y0 + dy * t) * GS, id]); } };
      e(c[0], c[1], i, j, 1, 0, `h${i},${j}`); e(c[1], c[2], i + 1, j, 0, 1, `v${i + 1},${j}`); e(c[3], c[2], i, j + 1, 1, 0, `h${i},${j + 1}`); e(c[0], c[3], i, j, 0, 1, `v${i},${j}`);
      for (let k = 0; k + 1 < P.length; k += 2) for (const [p, q] of [[P[k], P[k + 1]], [P[k + 1], P[k]]]) { if (!segs.has(p[2])) segs.set(p[2], []); segs.get(p[2]).push(q); }
    }
    const done = new Set();
    for (const [id, n] of segs) {
      if (done.has(id)) continue;
      const run = []; let cur = id, next = n[0];
      while (next && !done.has(cur)) { done.add(cur); run.push([next[0], next[1]]); cur = next[2]; next = segs.get(cur)?.find((q) => !done.has(q[2])); }
      if (run.length > 6) runs.push(run);
    }
    return runs;
  };
  // evenly along a run: f(x, y, how far, normal)
  const walk = (run, step, f) => { let s = 0, want = 0; for (let i = 1; i < run.length; i++) { const [x0, y0] = run[i - 1], [x1, y1] = run[i], d = Math.hypot(x1 - x0, y1 - y0); if (d > 12 || !d) continue; while (want < s + d) { const t = (want - s) / d; f(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, want); want += step; } s += d; } };
  const D = GUESS.dots;   // [x, y, radius, tone, length to the left/right]
  for (const r of trace(0)) walk(r, 0.8, (x, y, s) => { if (s % 11 < 6.4) D.push([x, y, 0.92, INK, 0]); });
  for (const r of trace(-7)) walk(r, 0.8, (x, y, s) => { if (noise(s / 21, 3) > -0.45) D.push([x, y, 0.42, MID, 0]); });
  for (const r of trace(-14.5)) walk(r, 0.8, (x, y, s) => { if (noise(s / 17, 8) > 0) D.push([x, y, 0.4, PALE, 0]); });
  // what stands on it, row by row down the sheet
  const B = GUESS.bits, clear = (x, y, r) => SETS.every(([, sx, sy, sr]) => !sr || Math.hypot(x - sx, (y - sy + sr * 0.3) * 1.15) > sr + r);
  const PICK = { greenwood: ["h0", "t0", "t0", "h1", "t1", "t2", "g0", "h2", "t0", "g1", "h3"], rime: ["m0", "p0", "m1", "d0", "p2", "m1", "p1", "d1", "m0", "p0"], hollow: ["r0", "x0", "r2", "b0", "r1", "x1", "r0", "g0", "h2", "r2"], iron: ["h1", "c1", "h3", "c2", "t1", "h0", "c0", "g0", "c1", "h2", "c2"], "": ["m2", "m3", "h0", "m2", "t2", "h2"] };
  for (let row = 0; row * 25 < MH; row++) for (let col = -1; col * 47 < MW; col++) {
    const k = row * 97 + col, x = col * 47 + (row & 1 ? 23 : 0) + (hash(k, 1) - 0.5) * 24, y = row * 25 + (hash(k, 2) - 0.5) * 13, g = guess(x, y);
    if (x < 44 || y < 58 || x > MW - 44 || y > MH - 40 || !clear(x, y, 14)) continue;
    if (g > 15) {
      const bare = noise(x / 95 + 3, y / 80) - 0.3 + hash(k, 3) * 0.45; if (bare > 0.42) continue;   // where he had nothing to go on
      const kind = land(x, y), list = PICK[kind], run = noise(x / 60 + 50, y / 55 + (kind.length || 9)) * 0.5 + 0.5;   // like stands with like
      const n = list[Math.min(list.length - 1, Math.floor((run * 0.75 + hash(k, 4) * 0.25) * list.length))];
      B.push([n, x, y]);
    } else if (g < -24 && hash(k, 5) < 0.4) B.push([hash(k, 6) < 0.35 ? "w0" : hash(k, 6) < 0.6 ? "w1" : "w2", x, y]);
  }
  for (const [n, x, y] of SETS) B.push([n, x, y]);
  B.sort((p, q) => p[2] - q[2]);
}

// ---- one tile of the chart ----
const KEEP = 10, CHARTS = new Map();   // (KEEP sharp ones; the coarse nine, which stand in for every other, always)
const EDGE = 9;   // the sheet's own ragged edge, in from the map's
function chartFor(px, x0, y0, S, coast, land) {
  const key = `${px}|${x0}|${y0}`; let t = CHARTS.get(key);
  if (t) { CHARTS.delete(key); CHARTS.set(key, t); return t; }
  if (!GUESS) survey(coast, land);
  const N = S * S, paper = new Uint8Array(N), idx = new Uint8Array(N), side = S / px, X0 = Math.round(x0 * px), Y0 = Math.round(y0 * px);
  const RINGS = [[640, 520, 34], [985, 845, 27], [330, 860, 30], [1130, 330, 25]].filter(([x, y]) => x > x0 - 50 && x < x0 + side + 50 && y > y0 - 50 && y < y0 + side + 50);   // where a cup stood
  const VF = [380, 760, 1140].filter((f) => f > x0 - 2 && f < x0 + side + 2), HF = [477, 953].filter((f) => f > y0 - 2 && f < y0 + side + 2);
  // slow things on a 4-px grid: light (mottle, folds, age), the guessed coast
  const q = 4, gn = S / q + 2, slow = new Float32Array(gn * gn), sea = new Float32Array(gn * gn);
  for (let j = 0; j < gn; j++) for (let i = 0; i < gn; i++) {
    const x = x0 + (i * q) / px, y = y0 + (j * q) / px, d = Math.min(x, y, MW - x, MH - y);
    let v = 6 + 1.05 * noise(x / 120, y / 105 + 4) + 0.7 * noise(x / 37 + 8, y / 33) + 0.4 * noise(x / 11, y / 10 + 7);
    v -= Math.max(0, 1 - d / 95) * 2.1;
    // the folds: three across, two down; one side catches the light, the other falls away
    for (const f of [380, 760, 1140]) { const e = x - f; if (Math.abs(e) < 46) v += (e < 0 ? 0.5 : -0.62) * (1 - Math.abs(e) / 46); }
    for (const f of [477, 953]) { const e = y - f; if (Math.abs(e) < 46) v += (e < 0 ? 0.45 : -0.6) * (1 - Math.abs(e) / 46); }
    slow[j * gn + i] = v; sea[j * gn + i] = guess(x, y);
  }
  const tooth = new Float32Array(S), tn = px === 4 ? 2 : 1;   // the paper's grain: half a unit at its finest
  for (let y = 0; y < S; y++) {
    if (y % tn === 0) for (let x = 0; x < S; x += tn) { const wx = x0 + (x + tn / 2) / px, wy = y0 + (y + tn / 2) / px; tooth[x] = 0.34 * noise(wx * 1.15, wy * 1.15) + 0.26 * noise(wx / 3.1 + 5, wy / 2.7); if (tn > 1) tooth[x + 1] = tooth[x]; }
    const wy = y0 + (y + 0.5) / px, gj = (y / q) | 0, v = (y % q) / q, by = ((Y0 + y) & 3) << 2;
    for (let x = 0; x < S; x++) {
      const wx = x0 + (x + 0.5) / px; if (wx > MW || wy > MH) continue;
      const k = gj * gn + (x >> 2), u = (x & 3) / q, A = (a) => (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + gn] * (1 - u) + a[k + gn + 1] * u) * v;
      const b = BAYER[by | ((X0 + x) & 3)] - 0.5, d = Math.min(wx, wy, MW - wx, MH - wy);
      let l = A(slow) + tooth[x], ink = 0;
      if (d < 16) {   // the deckle
        const e = d - EDGE - 3.2 * noise(wx / 17, wy / 17) - 1.6 * noise(wx / 5, wy / 5);
        if (e < 0) { idx[y * S + x] = paper[y * S + x] = 0; continue; }
        if (e < 1.3) l -= 4; else if (e < 3.4) l -= 1.4;
      }
      if (RINGS.length) for (const [rx, ry, rr] of RINGS) { const ex = wx - rx, ey = wy - ry; if (ex * ex + ey * ey < 2500) { const e = Math.abs(Math.hypot(ex, ey) - rr - 1.5 * noise(wx / 13, wy / 13)); if (e < 1.5 + noise(wx / 21, wy / 21)) l -= 1.1; else if (e < 3.4) l -= 0.35; } }
      if (VF.length) for (const f of VF) { if (Math.abs(wx - f) > 2) continue; const e = wx - f - 0.8 * noise(3, wy / 23); if (e > -0.9 && e < 0.9) l += e < 0 ? 0.9 : -1.7; }
      if (HF.length) for (const f of HF) { if (Math.abs(wy - f) > 2) continue; const e = wy - f - 0.8 * noise(wx / 23, 9); if (e > -0.9 && e < 0.9) l += e < 0 ? 0.9 : -1.7; }
      const g = A(sea); let c = Math.max(1, Math.min(8, Math.round(l + b * 0.16)));
      if (g < 2 && (g < -5 || g + b * 1.5 + 1.8 * noise(wx / 3, wy / 3 + 20) < -1)) c += SEA;
      paper[y * S + x] = idx[y * S + x] = c;
      // the ruled border: a hairline, then a ladder of ink and bare paper
      if (d < 31 && d > 19) {
        const along = wx < 31 || wx > MW - 31 ? (wy < 25 || wy > MH - 25 ? 0 : wy) : wx, e = d - 25;
        if (Math.abs(e - 4.6) < 0.45 || Math.abs(e + 2.4) < 0.5 || Math.abs(e - 2.4) < 0.5) ink = MID; else if (Math.abs(e) < 2 && (along / 38) & 1) ink = noise(wx / 3, wy / 3) > 0.72 ? 0 : MID;
        if (ink) idx[y * S + x] = ink;
      }
    }
  }
  const put = (i, v) => { if (paper[i]) idx[i] = v; };
  const spot = (x, y, r, v) => {
    x = (x - x0) * px; y = (y - y0) * px; r = Math.max(0.55, r * px);
    if (x < -r || y < -r || x > S + r || y > S + r) return;
    for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(S - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(S - 1, x + r); i++) if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 <= r * r + 0.1) put(j * S + i, v);
  };
  // fibres in the paper, and the odd fleck
  for (let j = Math.floor(y0 / 15) - 1; j * 15 < y0 + side + 15; j++) for (let i = Math.floor(x0 / 15) - 1; i * 15 < x0 + side + 15; i++) {
    const h = j * 307 + i, d = hash(h, 31); if (d > 0.5) continue;
    let x = (i + hash(h, 32)) * 15, y = (j + hash(h, 33)) * 15, a = hash(h, 34) * TAU, n = d < 0.09 ? 2 : 6 + hash(h, 35) * 14, up = hash(h, 36) < 0.6 ? 1 : -1;
    for (let k = 0; k < n; k++) {
      const X = Math.floor((x - x0) * px), Y = Math.floor((y - y0) * px), w = px === 4 ? 2 : 1;
      for (let v = 0; v < w; v++) for (let u = 0; u < w; u++) if (X + u >= 0 && Y + v >= 0 && X + u < S && Y + v < S) { const o = (Y + v) * S + X + u, c = paper[o]; if (c && idx[o] === c) { const b = c > SEA ? SEA : 0; idx[o] = b + Math.max(1, Math.min(8, c - b + (d < 0.09 ? -3 : up))); } }
      x += Math.cos(a) * 0.5; y += Math.sin(a) * 0.5; a += (hash(h, 40 + k) - 0.5) * 0.7;
    }
  }
  // the rhumb lines from the compass, over the sea only
  for (let k = 0; k < 32; k++) {
    const a = (k / 32) * TAU, dx = Math.cos(a), dy = Math.sin(a), st = 0.7 / px;
    // the stretch of it that crosses this tile
    let s0 = 56, s1 = 1900;
    for (const [o, d, lo] of [[ROSE[0], dx, x0], [ROSE[1], dy, y0]]) { if (Math.abs(d) < 1e-9) { if (o < lo || o > lo + side) s1 = 0; continue; } const p = (lo - o) / d, q = (lo + side - o) / d; s0 = Math.max(s0, Math.min(p, q)); s1 = Math.min(s1, Math.max(p, q)); }
    for (let n = Math.ceil(s0 / st); n * st < s1; n++) { const s = n * st, x = ROSE[0] + dx * s, y = ROSE[1] + dy * s, X = Math.floor((x - x0) * px), Y = Math.floor((y - y0) * px); if (X < 0 || Y < 0 || X >= S || Y >= S) continue; if ((k % 2 === 0 || s % 9 < 5) && Math.min(x, y, MW - x, MH - y) > 31 && guess(x, y) < -17) put(Y * S + X, PALE); }
  }
  const nib = PEN[px] / 0.8;
  for (const [x, y, r, v] of GUESS.dots) if (Math.min(x, y, MW - x, MH - y) > 31) spot(x, y, r * (px === 4 ? 1 : nib * 0.78), v);
  for (const [n, x, y] of GUESS.bits) {
    const [w, h, ax, ay] = ART[n]; if (x - ax > x0 + side || x - ax + w < x0 || y - ay > y0 + side || y - ay + h < y0) continue;
    const p = plateOf(n, px), sx = Math.round(x * px) - p.ax - X0, sy = Math.round(y * px) - p.ay - Y0;
    for (let j = Math.max(0, -sy); j < Math.min(p.H, S - sy); j++) for (let i = Math.max(0, -sx); i < Math.min(p.W, S - sx); i++) { const v = p.a[j * p.W + i]; if (v) { const o = (sy + j) * S + sx + i; put(o, v === 1 ? paper[o] : v); } }
  }
  t = { idx, paper, rag: null };
  CHARTS.set(key, t);
  let n = 0; for (const k of CHARTS.keys()) if (k[0] !== "1") n++;
  for (const k of CHARTS.keys()) { if (n <= KEEP) break; if (k[0] !== "1") { CHARTS.delete(k); n--; } }
  return t;
}
// the paint's edge in this tile: rag = how far it strays, bd/br = the nearest blot (how far off its middle, how big)
const AHEAD = 30, CELL = 11;
function rags(t, px, x0, y0, S) {
  if (t.rag) return t;
  const rag = new Int8Array(S * S), grain = new Int8Array(S * S), bd = new Uint8Array(S * S).fill(255), br = new Uint8Array(S * S), side = S / px;
  // (the broad strays on a 4-px grid, the fine ones pixel by pixel)
  const q = 4, gn = S / q + 1, A = new Float32Array(gn * gn), B = new Float32Array(gn * gn);
  for (let j = 0; j < gn; j++) for (let i = 0; i < gn; i++) { const x = x0 + (i * q) / px, y = y0 + (j * q) / px; A[j * gn + i] = 36.8 * noise(x / 23, y / 23 + 70) + 25.6 * noise(x / 10 + 33, y / 10); B[j * gn + i] = 60 * noise(x / 7.5 + 90, y / 7.5); }
  for (let y = 0; y < S; y++) {
    const wy = y0 + (y + 0.5) / px, v = (y & 3) / q, r = (y >> 2) * gn;
    for (let x = 0; x < S; x++) {
      const wx = x0 + (x + 0.5) / px, k = r + (x >> 2), u = (x & 3) / q, m = (a) => (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + gn] * (1 - u) + a[k + gn + 1] * u) * v, o = y * S + x, fine = noise(wx / 2.3, wy / 2.3);
      rag[o] = m(A) + 12 * noise(wx / 5.2 + 12, wy / 5.2) + 5 * fine; grain[o] = m(B) + 55 * fine;
    }
  }
  for (let j = Math.floor(y0 / CELL) - 1; j * CELL < y0 + side + CELL; j++) for (let i = Math.floor(x0 / CELL) - 1; i * CELL < x0 + side + CELL; i++) {
    const k = j * 211 + i; if (hash(k, 21) > 0.5) continue;
    const R = 0.9 + 5.6 * hash(k, 22) ** 2.6; if (R < 1.9) continue;   // (smaller ones read as green specks)
    const cx = (i + hash(k, 23)) * CELL, cy = (j + hash(k, 24)) * CELL, m = (R + 5) * 1.3;
    for (let y = Math.max(0, Math.floor((cy - m - y0) * px)); y < Math.min(S, (cy + m - y0) * px); y++) for (let x = Math.max(0, Math.floor((cx - m - x0) * px)); x < Math.min(S, (cx + m - x0) * px); x++) {
      const wx = x0 + (x + 0.5) / px - cx, wy = y0 + (y + 0.5) / px - cy, o = y * S + x, d = Math.hypot(wx, wy) * (1 + 0.22 * noise(Math.atan2(wy, wx) * 1.4 + k, k * 0.37)), D = Math.min(250, d * 12);
      if (D - R * 12 < bd[o] - br[o] * 1.0 || bd[o] === 255) { bd[o] = D; br[o] = R * 12; }
    }
  }
  return Object.assign(t, { rag, grain, bd, br });
}

// ---- the compass rose, painted: it stays on the finished map (owner, 2026-12-21: "leave the compass rose even after discovered") ----
// drawn on the real map at the very spot the chart inks it, so the paint reaching it simply colours it in
const ROSE_COLS = { 20: "#0c1424", 22: "#a87c34", 23: "#dcb04c", 24: "#f6d878", 25: "#f0e4c4", 26: "#2b4c8e", 27: "#4a72b8" };
// its picture at `px` art px a unit: { px, W, H, ax, ay, o (pixels) }. Slow (it held the page up for a few frames the first time the
// rose came into view), so it is worked out with the tiles (mapVeil.js roseAt)
function rose(px) {
  const [w, h, ax, ay] = ART.rose, p = plate(px, w, h, ax, ay, roseIn(ROSE_PAINT), 0.2), o = new Uint32Array(p.W * p.H);
  for (let i = 0; i < o.length; i++) if (p.a[i]) { const s = ROSE_COLS[p.a[i]]; o[i] = pack([1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16))); }
  return { px, W: p.W, H: p.H, ax: p.ax, ay: p.ay, o };
}
export function drawRose(g, z, ox, oy, px, at) {   // at(px, inView): its picture, or null while it is still to come
  const [w, h] = ART.rose, inView = !(ox + (ROSE[0] + w) * z < 0 || oy + (ROSE[1] + h) * z < 0 || ox + (ROSE[0] - w) * z > g.canvas.width || oy + (ROSE[1] - h) * z > g.canvas.height), r = at(px, inView);
  if (!inView || !r) return;
  const k = z / r.px, x = Math.round(ox + (Math.round(ROSE[0] * r.px) - r.ax) * k), y = Math.round(oy + (Math.round(ROSE[1] * r.px) - r.ay) * k);
  g.imageSmoothingEnabled = z < r.px * 1.05;
  g.drawImage(r.cv, x, y, Math.round(r.W * k), Math.round(r.H * k));
}

export default {
  name: "chart", reach: 26,
  // what stands in for a hidden tile for a frame or two while it is being drawn
  blank: "#ddc293",
  warm(coast, land) { if (!GUESS) survey(coast, land); },
  // the map is shut. The coarse sheets' ink stays (9 tiles, 4.7 MB): it is most of what a tile costs, so the map opens again at once
  drop() { for (const [k, t] of CHARTS) if (k[0] === "1") t.rag = t.grain = t.bd = t.br = null; else CHARTS.delete(k); },
  rose,
  paint(ctx, env) { ctx.putImageData(this.picture(env), 0, 0); },
  picture({ x0, y0, px, S, F, coast, land }) {
    const t = chartFor(px, x0, y0, S, coast, land), { idx, paper } = t;
    const im = new ImageData(S, S), out = new Uint32Array(im.data.buffer);
    // the distance to discovered land, on a 4-px grid
    const q = 4, gn = S / q + 1, f = new Float32Array(gn * gn); let lo = 1e9;
    for (let j = 0; j < gn; j++) for (let i = 0; i < gn; i++) { const v = F(x0 + (i * q) / px, y0 + (j * q) / px); f[j * gn + i] = v; if (v < lo) lo = v; }
    if (lo > AHEAD + 10) { for (let i = 0; i < out.length; i++) if (idx[i]) out[i] = LUT[idx[i]]; return im; }
    rags(t, px, x0, y0, S);
    const { rag, grain, bd, br } = t, rim = px === 1 ? 1.9 : 1.25, X0 = Math.round(x0 * px), Y0 = Math.round(y0 * px);
    const deep = pack([20, 40, 52], 142), edge = pack([24, 48, 58], 112), tide = pack([34, 42, 56], 74), soft = pack([26, 32, 48], 84);
    for (let gj = 0; gj < gn - 1; gj++) for (let gi = 0; gi < gn - 1; gi++) {
      const k = gj * gn + gi, a = f[k], b = f[k + 1], c = f[k + gn], d = f[k + gn + 1], mn = Math.min(a, b, c, d), mx = Math.max(a, b, c, d);
      if (mx < -26) continue;
      // over real water the thin wash is pale blue, not paper (which goes to mud on the deep)
      const wet = mn < 4 && coast(x0 + ((gi + 0.5) * q) / px, y0 + ((gj + 0.5) * q) / px) < 0;
      for (let v = 0; v < q; v++) for (let u = 0; u < q; u++) {
        const x = gi * q + u, y = gj * q + v, o = y * S + x, i = idx[o];
        if (!i) continue;
        if (mn > AHEAD + 10) { out[o] = LUT[i]; continue; }
        const U = u / q, V = v / q, F0 = (a * (1 - U) + b * U) * (1 - V) + (c * (1 - U) + d * U) * V;
        let e = F0 + rag[o] / 8, blot = false;
        // blots run ahead of the paint and swell as it nears
        if (e > 0 && bd[o] !== 255) { const r = (br[o] / 12) * Math.min(1.1, 1.15 - F0 / AHEAD), w = bd[o] / 12 - r; if (r > 0.45 && w < e) { e = w < 0 ? w : Math.max(w, 1.4 + (w * 2.6) / Math.min(2.2, r)); blot = w < 0; } }
        const by = BAYER[(((Y0 + y) & 3) << 2) | ((X0 + x) & 3)];
        if (e > 0) { out[o] = LUT[e < 1.1 ? DAMP[DAMP[i]] : e < 3.2 + by * 2.4 ? DAMP[i] : i]; continue; }
        const g = grain[o] / 100, h = -e;
        if (blot) { out[o] = h < rim * 0.8 ? edge : pack(RGB[i], i >= INK ? 170 : h + g < 2.6 ? 96 : 140); continue; }   // a drop: thin colour, its edge dried darker
        if (h < rim * (1 + g * 0.6)) { out[o] = deep; continue; }
        if (h < rim * 2 + g * 1.6) { out[o] = soft; continue; }
        // the thin wash behind: the paper through it, less and less, and the pen lines longest of all
        const w = h + g * 6 + (by - 0.5) * 3.4, pen = i >= INK;
        const alpha = w < 5.5 ? 132 : w < 10 ? 84 : w < 15.5 ? 40 : 0;
        if (Math.abs(h + g * 2.2 - 9.6) < 0.42 && rag[o] > -4 && h > 6) { out[o] = tide; continue; }
        if (pen && w < 18) { out[o] = pack(RGB[i], w < 6 ? 200 : w < 11 ? 140 : 72); continue; }
        if (alpha) out[o] = wet ? pack(WATER, alpha * 0.8) : pack(RGB[i], alpha);
      }
    }
    return im;
  },
};
