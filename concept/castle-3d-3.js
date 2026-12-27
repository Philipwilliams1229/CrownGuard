// ============ TAKE 3: THE MOUNTAIN GATE (concept, 2026-12-27; built with castle-3d-kit.js, 0 generations) ============
// A stronghold carved in a living cliff: a colossal doorway between two stone kings leaning on their swords, lit galleries, waterfalls into pools, pines on the ledges, blue spires growing out of the crag.
// Everything is laid out from gy (the road's end). North of the mountain and south of its pool the crags go on in chunks (150 units each) counted from gy: "gorge" (two crags, a bridge, a fall), "gallery" (lit windows cut in the rock), "watch" (the great stair and its tower), "wild" (rock and pines).
import { makeCastle3, MATS, PAL, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { DAY } from "/src/data/sun.js";
import { inSea, onSand } from "/src/data/terrain.js";
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
Object.assign(PAL, {
  t3rock: hx("1a1826 34324a 504f69 6f6f85 918f9d b2adaf d2c9bb efe6d0"), t3carv: hx("221a24 4a3f4e 71646e 978a8a bbae9f d8cbb2 ece1c8 fbf5e2"),
  t3nich: hx("14121f 221e30 332d43 464057 5c566a 777080 94909a b4b0b4"), t3pine: hx("0a1a14 0f2e1e 17452a 216037 2f7d40 4a9c4a 73bb58 a6d873"), t3turf: hx("14260f 214a1a 306826 43872e 58a336 74bf42 95d355 b9e47c"),
  t3fall: hx("123047 2c6c97 4190b8 66b1d0 8fcde0 b8e4ec dcf5f5 fdffff"), t3pool: hx("0d2740 14466b 1b638b 2783a6 3fa3ba 68c3c9 a3e1da e2f9f2"),
});

// ---- surfaces ----
// chiselled rock: big slanting facets (a lit upper-left lip, a dark lower-right crack), some run together; bedding lines; turf hanging over the top edge
const facet = (u, v, w, h, s) => { const U = u / w, V = v / h + 0.35 * Math.sin(U * 1.3 + s), i = Math.floor(U), j = Math.floor(V); let a = 9, b = 9, A = null, B = null; for (let y = j - 1; y <= j + 1; y++) for (let x = i - 1; x <= i + 1; x++) { const p = x + 0.15 + 0.7 * rnd(x, y, s), q = y + 0.15 + 0.7 * rnd(x, y, s + 5), d = Math.abs(p - U) * 0.75 + Math.abs(q - V) * 0.6 + 0.25 * Math.hypot(p - U, q - V), c = [p, q, rnd(x, y, s + 9)]; if (d < a) { b = a; B = A; a = d; A = c; } else if (d < b) { b = d; B = c; } } return { r: A[2], e: b - a, r2: B[2], dx: B[0] - A[0], dy: B[1] - A[1] }; };
const turfAt = (c, deep) => rnd(Math.floor(c.W[0] / 2), 3, c.seed) * deep + rnd(c.W[0], 5, c.seed) * 1.2;
const turf = (c) => { const g = lump(c.W[0], c.W[1], 9, 46), b = rnd(c.W[0], c.W[1], 47); return b < 0.006 ? [b < 0.003 ? "gold" : "snow", 2] : ["t3turf", (g > 0.62 ? 0.7 : g < 0.32 ? -0.8 : 0) + (b > 0.94 ? 1 : b < 0.07 ? -1 : 0)]; };
MATS.t3rock = (c) => {
  const s = c.seed + Math.round((c.n[0] * 7 + c.n[1] * 3) * 2), o = c.o;
  if (c.n[2] > 0.55) return o.bare ? [o.pal || "t3rock", 0.4] : turf(c);
  if (o.tz && !o.bare && o.tz - c.z < turfAt(c, o.drip ?? 3.2)) return ["t3turf", o.tz - c.z < 1 ? 0.8 : -0.6];
  const f = facet(c.u + 40, c.v + 7, o.fw ?? 8, o.fh ?? 13, s); let t = f.r < 0.26 ? -1 : f.r > 0.78 ? 0.9 : 0;
  const same = Math.abs(f.r - f.r2) < 0.16, L = 0.055; if (f.e < L * 2 && !same) { const down = f.dx * 0.8 - f.dy; t += f.e < L && down > 0 ? -2 : down < 0 ? (f.e < L * 1.2 ? 1 : 0) : -0.5; }
  const bed = mod(c.v + 1.6 * lump(c.u * 1.2, s, 7, 21) + s, 17); if (bed < 0.55 && lump(c.u + s * 3, c.v, 9, 23) > 0.42) t -= 1.5; else if (bed < 1.2 && lump(c.u + s * 3, c.v, 9, 23) > 0.5) t += 0.7;
  if (!o.bare && o.tz) { const col = Math.floor(c.u / 1.1 + 0.35 * Math.sin(c.z * 0.5)), q = rnd(col, 9, s); if (q > 0.86 && o.tz - c.z < 6 + rnd(col, 10, s) * 17) { const lf = rnd(Math.floor(c.u * 2), Math.floor(c.z / 1.4), s); if (lf > 0.22) return ["t3turf", lf > 0.75 ? 0.2 : -1.2]; } }   // vines let down from the turf
  return [o.pal || "t3rock", t];
};
// smooth carved stone for the statues: broad quiet planes, a few cracks, rain streaks, moss where rain sits
MATS.t3carve = (c) => { if (c.n[2] > 0.8 && lump(c.W[0], c.W[1], 4, 33) > 0.66) return ["t3turf", 0]; const k = lump(c.W[0] * 0.8, c.W[1] * 1.1, 9, 31), cr = Math.abs(lump(c.x * 3 + c.z, c.z * 1.6, 8, 32) - 0.5); return [c.o.pal || "t3carv", (k > 0.74 ? 0.5 : k < 0.2 ? -0.6 : 0) + (cr < 0.012 ? -1.4 : 0) + (c.o.vy ? 0 : lump(c.W[0] * 1.6, c.W[1] * 0.1, 3, 35) > 0.84 ? -0.8 : 0)]; };
MATS.t3wall = (c) => { const m = MATS.ashlar({ ...c, o: { ...c.o, pal: c.o.wpal || "t3carv", moss: 0 } }); return lump(c.W[0], c.W[1], 7, 37) < (c.o.ivy ?? 0) ? ["t3turf", rnd(c.W[0] >> 1, c.W[1] >> 1, 38) > 0.6 ? 0.4 : -1] : [m[0], m[1] * 0.75]; };
// a statue's cloth: long hard folds; and the spotted fur of a king's mantle
MATS.t3fold = (c) => { const w = c.o.fold ?? 3.4, k = Math.floor(c.u / w), f = mod(c.u / w + 0.12 * Math.sin(c.v * 0.13 + k), 1), r = rnd(k, 3, c.seed), m = MATS.t3carve(c); if (m[0] !== (c.o.pal || "t3carv")) return m; return [m[0], (f < 0.2 ? -1.3 : f < 0.36 ? -0.4 : f > 0.8 ? 0.7 : 0.2) + (r > 0.7 ? 0.4 : r < 0.2 ? -0.4 : 0) + m[1] * 0.6]; };
MATS.t3fur = (c) => { const X = mod(c.u + 40, 3.4), Y = mod(c.v + (Math.floor((c.u + 40) / 3.4) % 2) * 1.8, 3.6); return X > 1.2 && X < 2.2 && Y > 1 && Y < 2.6 ? ["t3carv", -2.4] : ["t3carv", 1.2]; };
MATS.t3pine = (c) => { const w = 2.1, a = Math.floor(c.u / w), f = Math.abs(mod(c.u / w, 1) - 0.5) * 2, v = c.v; if (v < f * 1.5 + rnd(a, 2, c.seed) * 0.8 - 0.2) return null; const r = rnd(a, Math.floor(v / 1.5), c.seed); return ["t3pine", (v < 1.6 + f ? 1 : v > 3.6 ? -1.3 : 0) + (f > 0.72 ? -0.8 : 0) + (r > 0.8 ? 0.8 : r < 0.18 ? -0.8 : 0)]; };
MATS.t3fall = (c) => { const r = lump(c.u * 2.6, c.z * 0.16, 1.2, 41), e = Math.abs(c.u) / ((c.len || 10) / 2); if (c.n[2] < 0.5 && Math.abs(c.n[0]) > 0.8) return null; if (e > 0.9 + 0.12 * Math.sin(c.z * 0.35 + (c.u > 0 ? 2 : 0))) return null; return ["t3fall", r > 0.6 ? 1 : r < 0.33 ? -1.4 : 0]; };
MATS.t3pool = (c) => { const g = lump(c.W[0] * 0.6, c.W[1] * 2.2, 7, 52), d = Math.hypot(c.u, c.v) / (c.o.rad || 20); return ["t3pool", (d > 0.86 ? 1.4 : d > 0.7 ? 0.5 : -0.5) + (g > 0.72 ? 1.6 : g < 0.3 ? -0.8 : 0)]; };
MATS.t3none = () => null;

// ---- solids of my own: any convex block from its planes [nx, ny, nz, distance, name] in the frame's own axes ----
const solid = (g, planes, box, o) => { const k = g.K || 1, [x, y, z, w, d, h] = box.map((v) => v * k); if (k !== 1) planes = planes.map((p) => [p[0], p[1], p[2], p[3] * k, p[4]]); const q = (g.raw || g).box(x, y, z, 1, 1, 1, g.K ? { nolight: 1, pal: "t3carv", ...o } : o), W = (a, b, e) => [q.ox + a * q.c - b * q.s, q.oy + a * q.s + b * q.c, q.oz + e]; q.planes = planes; q.ctr = { x, y, z, w, d, h }; q.pts = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [0, h].map((e) => W(x + (a * w) / 2, y + (b * d) / 2, z + e)))); return q; };
// one block of living rock: 5-7 leaning sides, broken upper corners, a flat (or tilted) turf top
let SEED = 1;
const rock = (g, x, y, z, r, h, o = {}) => {
  const s = o.seed ?? SEED++ * 31, n = 5 + Math.floor(rnd(s, 1) * 3), pl = [], ry = o.ry ?? 0.86; const lean = Math.min(o.lean ?? 0.16, (0.32 * r) / h);
  for (let i = 0; i < n; i++) { const a = ((i + 0.55 * (rnd(s, i, 2) - 0.5) + rnd(s, 7)) / n) * 2 * Math.PI, ap = r * (0.8 + 0.2 * rnd(s, i, 3)), sl = lean * (0.25 + 1.3 * rnd(s, i, 4)), L = Math.hypot(1, sl), c = Math.cos(a), k = Math.sin(a), R = ap * Math.hypot(c, k * ry); pl.push([c / L, k / L, sl / L, (c * x + k * y + R + sl * z) / L, i]); }
  for (let i = 0; i < (o.chips ?? 2); i++) { const a = rnd(s, i, 6) * 2 * Math.PI, c = Math.cos(a), k = Math.sin(a), nz = 0.75 + rnd(s, i, 8) * 0.5, L = Math.hypot(1, nz), p = r * (0.42 + 0.3 * rnd(s, i, 9)); pl.push([c / L, k / L, nz / L, (c * x + k * y + p + nz * (z + h)) / L, 8 + i]); }
  const t = o.tilt ? o.tilt : 0, ta = rnd(s, 12) * 6.28, tl = Math.hypot(1, t); pl.push([Math.cos(ta) * t / tl, Math.sin(ta) * t / tl, 1 / tl, (Math.cos(ta) * t * x + Math.sin(ta) * t * y + z + h) / tl, t ? 12 : "top"], [0, 0, -1, -z, "foot"]);
  const q = solid(g, pl, [x, y, z, r * 2.7, r * 2.7, h + r * t], { mat: "t3rock", top: "t3rock", notuft: false, whole: 1, ...o, seed: s }); q.o.tz = q.oz + z + h; return q;
};
// a beam from a to b (arms, blades): w wide (across), t thick
const beam = (g, a, b, w, t, o = {}) => { const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d), ax = d.map((v) => v / L); let sd = [ax[1], -ax[0], 0], sl = Math.hypot(...sd); if (sl < 0.05) { sd = [1, 0, 0]; sl = 1; } sd = sd.map((v) => v / sl); const up = [sd[1] * ax[2] - sd[2] * ax[1], sd[2] * ax[0] - sd[0] * ax[2], sd[0] * ax[1] - sd[1] * ax[0]], m = a.map((v, i) => (v + b[i]) / 2), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], pl = []; [[ax, L / 2], [sd, w / 2], [up, t / 2]].forEach(([n, k], i) => { pl.push([...n, dot(n, m) + k, i * 2], [-n[0], -n[1], -n[2], -dot(n, m) + k, i * 2 + 1]); }); const e = Math.max(w, t); return solid(g, pl, [m[0], m[1], Math.min(a[2], b[2]) - e / 2, Math.abs(d[0]) + e * 1.5, Math.abs(d[1]) + e * 1.5, Math.abs(d[2]) + e], { mat: "t3carve", ...o }); };
// a wedge that narrows downward (beards, blade points): top w x d at z + h, a line at z
const wedge = (g, x, y, z, w, d, h, o = {}) => { const k = w / 2 / h, L = Math.hypot(1, k), K = Math.hypot(1, d / 2 / h), m = d / 2 / h; return solid(g, [[1 / L, 0, -k / L, (x - k * z) / L, 0], [-1 / L, 0, -k / L, (-x - k * z) / L, 1], [0, 1 / K, -m / K, (y - m * z) / K, 2], [0, -1 / K, -m / K, (-y - m * z) / K, 3], [0, 0, 1, z + h, "top"]], [x, y, z, w, d, h], { mat: "t3carve", top: "t3carve", ...o }); };

const pine = (g, x, y, z, h, s = 1) => { const n = Math.max(4, Math.round(h / 4.6)), R = h * 0.27; g.cyl(x, y, z - 1, h * 0.035 + 0.3, h * 0.25, { mat: "wood", notuft: 1 }); for (let i = 0; i < n; i++) { const k = i / n, r = R * (1 - k * 0.86) * (0.92 + 0.16 * rnd(s, i, 4)), q = h * 0.13 + k * h * 0.76, rise = Math.min(h * (1 - (0.13 + k * 0.76)), (h / n) * 2.1); g.cone(x + (rnd(s, i, 5) - 0.5) * 0.5, y, z + q, r, rise, { mat: "t3pine", seed: s * 13 + i, th: 90, notuft: 1 }); } };
const spire = (g, x, y, z, r, h, up, o = {}) => { // a carved round tower with a blue spire: its shaft, a gold-banded gallery, the slates
  const e = Math.min(z, 34); g.cyl(x, y, z - e, r, h + e, { mat: "t3wall", pal: "t3carv", sw: r > 14 ? 8 : 5.5, sh: r > 14 ? 4.4 : 3.2, ivy: 0.1, feat: (o.feat || []).map((f) => ({ ...f, v: f.v + e })), top: "flags" }); g.corbels(x, y, z + h - 2, r, { pal: "t3carv" }); g.cyl(x, y, z + h, r + 1.8, 2.6, { mat: "t3carve" }); g.cyl(x, y, z + h + 2.6, r + 1.2, 1, { mat: "gold" }); g.cone(x, y, z + h + 3.6, r + 3, up, { flare: 1, th: r > 14 ? 3 : 2.4 }); g.cyl(x, y, z + h + 3 + up, 0.5, 4, { mat: "gold" }); g.ball(x, y, z + h + 4 + up, 1.2, 1.2, 1.2, { mat: "gold" }); };
const win = (on, u, v, w, h, o = {}) => ({ on, u, v, w, h, kind: "window", arch: "point", deep: 1.4, frame: 0.9, ...o });

// a beard: one leaning block, broad at the chin, forward and to a point below
const beard = (g, z1, z0, w, y1, y0) => { const H = z1 - z0, a = y0 - y1, L = Math.hypot(H, a), sl = (w - 0.9) / H, M = Math.hypot(1, sl), pl = [[0, H / L, a / L, (H * y1 + a * z1) / L, 0]]; for (const s of [-1, 1]) { pl.push([s / M, 0, -sl / M, (w - sl * z1) / M, 1 + s]); const q = Math.hypot(1, 1, 0.3); pl.push([(s * 0.8) / q, 1 / q, (a / H) / q, 0, 4 + s]); const e = pl.at(-1), wm = (w + 0.9) / 2, zm = (z0 + z1) / 2, ym = (y0 + y1) / 2; e[3] = e[0] * s * wm * 0.62 + e[1] * ym + e[2] * zm; } pl.push([0, 0, 1, z1, "top"], [0, 0, -1, -z0, "foot"], [0, -1, 0, 0, 9]); return solid(g, pl, [0, 9, z0, w * 2.4, 20, H], { mat: "t3fold", top: "t3carve", fold: 2.1, tone: 1.1 }); };
const scaled = (g, k) => ({ K: k, raw: g, at: (x, y, z = 0, r = 0) => scaled(g.at(x * k, y * k, z * k, r), k), p: (x, y, z) => g.p(x * k, y * k, z * k), box: (x, y, z, w, d, h, o) => g.box(x * k, y * k, z * k, w * k, d * k, h * k, { nolight: 1, pal: "t3carv", ...o }), ngon: (x, y, z, r, h, n, o = {}) => g.ngon(x * k, y * k, z * k, r * k, h * k, n, { nolight: 1, pal: "t3carv", ...o, ...(o.r2 !== undefined && { r2: o.r2 * k }) }), cyl: (x, y, z, r, h, o = {}) => g.cyl(x * k, y * k, z * k, r * k, h * k, { nolight: 1, top: "t3carve", pal: "t3carv", ...o, ...(o.r2 !== undefined && { r2: o.r2 * k }) }), ball: (x, y, z, a, b, c, o) => g.ball(x * k, y * k, z * k, a * k, b * k, c * k, { nolight: 1, ...o }) });
// ---- a king of stone ---- about 92 tall, in robes and a crown, both hands on the pommel of his sword, its point between his feet; no face, only the shadow under the crown
const king = (G, X, Y, k) => {
  const g = scaled(G.at(X, Y, 0, 0), 1.12), C = { mat: "t3carve", tone: 0.35 }, D = { mat: "t3carve", tone: -0.6 }, W = { mat: "t3wall", sw: 7, sh: 4 };
  g.box(0, 0, 0, 25, 21, 4, { ...W, top: "t3carve" }); g.box(0, 0, 4, 22, 18, 5, { ...W, top: "t3carve" }); g.box(0, 0, 9, 24, 20, 1.6, { ...C, top: "t3carve" });
  const z = 10.6; // the feet
  for (const s of [-1, 1]) g.box(s * 4.6, 7.6, z, 4.4, 6, 2.6, C);
  g.cyl(0, -3, z, 13.4, 58, { mat: "t3fold", tone: -1, r2: 10.4, fold: 4.4 });                                      // the cloak
  g.cyl(0, 0, z, 11.4, 44, { mat: "t3fold", tone: 0.3, r2: 7.2 }); g.cyl(0, 0, z + 1.2, 11.7, 1.8, { mat: "gold", tone: -0.4, r2: 11.5 });   // the robe, its folds and its golden hem
  g.cyl(0, 0, z + 42, 7.9, 3.2, { mat: "gold", tone: -0.4 }); g.cyl(0, -0.4, z + 45, 7.4, 16, { ...C, r2: 10 });        // the belt, the breast
  g.cyl(0, -2, z + 52, 12.8, 5.5, { mat: "t3fur", r2: 11.4, top: "t3fur" }); g.cyl(0, -2, z + 57.5, 11.4, 5.5, { mat: "t3fur", r2: 5.6 }); g.cyl(0, -2, z + 50.8, 12.6, 1.5, { mat: "gold", tone: -0.2, r2: 12.9 });   // the ermine mantle and its hem
  for (const s of [-1, 1]) { beam(g, [s * 11.6, -0.6, z + 54], [s * 15.4, 3, z + 41.5], 4.8, 5.4, { ...C, tone: s > 0 ? 0.1 : 0.4 }); beam(g, [s * 15.6, 2, z + 41.6], [s * 3.2, 11.2, z + 44], 4, 4.4, { ...C, tone: 0.6 }); beam(g, [s * 8.4, 7.4, z + 42.9], [s * 5.8, 9.4, z + 43.7], 5, 5.4, { mat: "gold", tone: -0.4 }); }   // sleeves, cuffs
  const sy = 12.2; // the sword
  g.box(0, sy, z + 7, 4.6, 1.5, 28, { mat: "iron", top: "iron", tone: 0.8 }); g.box(0, sy + 0.7, z + 9, 0.9, 0.6, 25, { mat: "iron", tone: -1.2 }); wedge(g, 0, sy, z + 0.4, 4.6, 1.5, 6.6, { mat: "iron", tone: 0.8 });
  for (const s of [-1, 1]) { g.box(s * 3.8, sy, z + 34.6, 6, 2.2, 2.4, { mat: "gold" }); g.ball(s * 7, sy, z + 35.8, 1.7, 1.7, 1.7, { mat: "gold", tone: 0.5 }); } g.box(0, sy, z + 34.4, 4, 3, 3.6, { mat: "gold" }); g.box(0, sy, z + 38, 2, 2, 5, { mat: "wood", pal: "wood" });
  g.box(-1.9, sy + 0.2, z + 41, 4.6, 5, 4.6, C); g.box(1.9, sy + 0.8, z + 42.6, 4.6, 5, 4.4, C); g.ball(0, sy, z + 48.6, 1.9, 1.9, 1.9, { mat: "gold" });       // hands one over the other, the pommel
  const h = z + 62, F = { mat: "t3carve", noline: 0 }; // the head: long hair, a deep shadow under the brow, a nose, and the beard lying over the breast
  g.cyl(0, -2, h - 8, 7.6, 23, { mat: "t3fold", tone: -1.3, r2: 6.6, fold: 2.6 }); g.cyl(0, 0.6, h - 4, 4.6, 16, { ...F, vy: 1, r2: 5.8, tone: 0.5 }); g.cyl(0, 0.7, h + 8.4, 6, 3, { mat: "t3carve", pal: "t3nich", tone: -1.2 });
  g.box(0, 6, h + 4.4, 1.7, 2, 4.4, { ...F, tone: 0.9 });
  for (const s of [-1, 1]) beam(g, [s * 6, 1, h + 11], [s * 7.6, 3.4, h - (k ? 9 : 6)], 2.4, 5, { ...F, tone: -0.3 });
  k ? beard(g, h + 5, h - 15, 6.2, 6, 17.4) : beard(g, h + 5, h - 6.6, 5.4, 5.8, 13);
  for (const s of [-1, 1]) beam(g, [s * 0.3, 7.4, h + 4.4], [s * 4.3, 6.2, h + 2.2], 1.6, 2, { ...F, tone: 1.6 });
  g.box(0, 1.6, h + 11.6, 11.8, 9.6, 2, { ...F, tone: 0.4 });
  const c = h + 13; g.ngon(0, -0.2, c, 7.6, 4, 8, { mat: "gold", r2: 8.2, turn: 22.5, top: "plain", pal: "blue", tone: 0 }); g.ngon(0, -0.2, c - 0.2, 8, 1, 8, { mat: "gold", tone: 1, turn: 22.5 });
  for (let i = 0; i < 8; i++) { const f = g.at(0, -0.2, 0, i * 45), H = k && !(i % 2) ? 7 : 4.6; f.ngon(0, 7.2, c + 3.6, 2.5, H, 4, { mat: "gold", r2: 0.15, tone: 0.3, turn: 45 }); }
  g.ball(0, 7.8, c + 2.4, 1.5, 1, 1.5, { mat: "plain", pal: k ? "blue" : "red", tone: 1 });
};

// ---- the map's own big pines at the crags' feet ---- (the approved pictures, turned to the level's sun as the maps' trees are)
const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const TREES = await Promise.all([["pine", 0], ["pine", 1], ["pine", 2], ["pine", 3]].map(([k, i]) => Promise.all([load(`/art/maps/greenwood/round1/tone7/tries/${k}/${i}.png`), load(`/art/maps/greenwood/round1/normals/${k}/${i}.png`)])));
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((n) => n / l); }, PAINTED = unit([-0.6, 0.62, 0.5]);
const tree = ([im, nm]) => { const f = DAY.on && DAY.side > 0, mk = (p) => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const k = c.getContext("2d", { willReadFrequently: true }); k.drawImage(p, 0, 0); return c; }, c = mk(im); if (DAY.on && nm) { const k = c.getContext("2d"), I = k.getImageData(0, 0, c.width, c.height), d = I.data, n = mk(nm).getContext("2d").getImageData(0, 0, c.width, c.height).data, L = unit([DAY.L[0] * (f ? -1 : 1), -DAY.L[1], DAY.L[2]]); for (let q = 0; q < d.length; q += 4) if (d[q + 3] && n[q + 3]) { const v = unit([n[q] / 127.5 - 1, n[q + 1] / 127.5 - 1, n[q + 2] / 127.5 - 1]), t = (a) => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], m = Math.round(Math.max(0.4, Math.min(1.45, 1 + 1.1 * (t(L) - t(PAINTED)))) * 10) / 10; for (let b = 0; b < 3; b++) d[q + b] *= m; } k.putImageData(I, 0, 0); } return [c, f]; };
const bigPine = (S, bx, by, i) => { if (!TREES[i]?.[0]) return; const [c, flip] = tree(TREES[i]); S.sprite(c, bx, by, { flip }); S.at(bx, by).cone(0, 0, 8, 15, 56, { mat: "t3none", notuft: 1 }); };

// ---- the mountain itself ----
const FALLS = 8;
const plan = (S, { gy, tier, ya, yb }) => {
  SEED = 1; const wets = (WETS = []); let wet = []; const G = S.at(777, gy + 2, 36), flags = [], torches = [], perches = [], miss = [0, 0.14, 0.3, 0.45][tier];
  // ground: the paved court, two steps
  G.box(0, 18, 0, 46, 20, 1.2, { mat: "t3wall", top: "flags", pal: "t3carv", sw: 7, sh: 5 }); G.box(0, 14, 0, 38, 14, 2.6, { mat: "t3wall", top: "flags", pal: "t3carv" });
  // the carved front
  G.box(0, -9, 0, 80, 18, 104, { mat: "t3wall", wpal: "t3rock", tone: -0.7, sw: 10, sh: 5.4, pal: "t3nich", fpal: "t3carv", feat: [...[-29, 29].map((u) => ({ on: "s", u, v: 8, w: 27, h: 95, kind: "blind", arch: true, deep: 5, frame: 1.6 })), win("s", 0, 56, 7, 32, { deep: 2 }), win("s", -9, 56, 5, 24, { deep: 2 }), win("s", 9, 56, 5, 24, { deep: 2 })] });
  G.box(0, 4, 0, 36, 8, 48, { mat: "t3wall", wpal: "t3rock", fpal: "t3carv", sw: 8, sh: 4.6, pal: "t3carv", feat: [{ on: "s", u: 0, v: 2.6, w: 22, h: 34, kind: "gate", arch: "point", deep: 9, frame: 2.6, up: 19, grid: 3 }, { on: "s", u: 0, v: 2.6, w: 29, h: 41, kind: "blind", arch: "point", deep: 0.9, frame: 1.4 }] });
  for (const s of [-1, 1]) { G.box(s * 16.6, 7.4, 0, 4, 4, 44, { mat: "t3carve" }); G.box(s * 16.6, 7.4, 0, 5.4, 5.4, 5, { mat: "t3carve" }); G.box(s * 16.6, 7.4, 42, 5.4, 5.4, 3, { mat: "t3carve", top: "t3carve" }); }
  G.corbels(0, 4, 46, [36, 8], { pal: "t3carv" }); G.box(0, 4, 48, 40, 12, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); G.box(0, 4, 47.4, 40.6, 12.6, 0.9, { mat: "gold" }); G.merlons(0, 4, 50.4, 40, 12, { miss, pal: "t3carv", sides: "sw", mw: 4, gap: 2.8 });
  for (const s of [-1, 1]) G.box(s * 15.4, 0.9, 60, 6.4, 0.7, 38, { mat: "cloth", tail: 3.4, tone: 0.4 });
  king(G, -29, 5, 1); king(G, 29, 5, 0);
  // cornice and the high terrace
  G.corbels(0, -9, 101, [80, 18], { pal: "t3carv" }); G.box(0, -10, 104, 84, 26, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); G.box(0, -10, 103.4, 84.6, 26.6, 0.9, { mat: "gold" }); G.merlons(0, -10, 106.4, 84, 26, { miss, pal: "t3carv", sides: "sw", mw: 4.4, gap: 3 });
  G.cyl(31, -8, 88, 14.6, 18, { mat: "t3wall", wpal: "t3rock", top: "flags" }); G.corbels(31, -8, 104, 14.6, { pal: "t3carv" }); G.cyl(31, -8, 106, 16, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); G.ring(31, -8, 108.4, 16, { miss, pal: "t3carv" });
  // living rock round it: it was here first
  rock(G, -45, -9, 0, 9.5, 74, { lean: 0.05 }); rock(G, -47, -19, 0, 14, 124, { lean: 0.07 }); rock(G, -57, -26, 0, 13, 58); rock(G, -40, -33, 0, 18, 142, { lean: 0.08 }); rock(G, -60, -42, 0, 18, 92); rock(G, -66, -30, 0, 9, 26); rock(G, -48, -56, 0, 20, 118);
  rock(G, -22, -36, 100, 13, 22, { lean: 0.2 }); rock(G, 6, -34, 98, 12, 16, { lean: 0.25 }); rock(G, 20, -46, 0, 30, 122); rock(G, -10, -50, 0, 26, 134);
  rock(G, 50, -12, 0, 13, 104, { lean: 0.05 }); rock(G, 55, -24, 0, 15, 140); rock(G, 68, -22, 0, 17, 122); rock(G, 48, -46, 0, 26, 156); rock(G, 72, -46, 0, 24, 176); rock(G, -30, -70, 0, 26, 110);
  // the citadel on top
  spire(G, 16, -52, 112, 18, 70, 46, { feat: [win(-10, 0, 44, 4.4, 13), win(24, 0, 44, 4.4, 13), win(58, 0, 44, 4.4, 13), win(7, 0, 16, 3, 8), win(42, 0, 20, 3, 8)] });
  spire(G, -21, -44, 118, 10, 42, 32, { feat: [win(6, 0, 27, 3, 8), win(50, 0, 27, 3, 8), win(28, 0, 10, 2, 5)] }); spire(G, 41, -38, 132, 7.6, 34, 25, { feat: [win(20, 0, 20, 2.6, 7)] }); spire(G, 0, -39, 110, 5.4, 32, 19, { feat: [win(15, 0, 20, 2, 5)] });
  // the falls: from the high rock to the carved spout, and from its mouth into the pool
  const P = S.at(824, gy + 30, 30); rock(P, -2, -14, 0, 16, 50, { lean: 0.05 }); rock(P, 17, -10, 0, 12, 66, { lean: 0.05 }); rock(P, -15, -11, 0, 9, 34); rock(P, 2, -30, 0, 15, 118, { lean: 0.04, chips: 0 });
  fall(P, 2, -14.4, 64, 8, 54); P.box(2, -24, 112, 7.6, 20, 6.4, { mat: "t3fall", top: "t3pool", rad: 40, nolight: 1, noline: 1 }); P.box(0, -8, 44, 19, 14, 19, { mat: "t3wall", pal: "t3carv", feat: [{ on: "s", u: 0, v: 2, w: 12, h: 11, kind: "dark", arch: true, deep: 5, frame: 1.8 }] }); P.corbels(0, -8, 61, [19, 14], { pal: "t3carv" }); P.box(0, -8, 63, 22, 17, 2, { mat: "t3carve", top: "flags", pal: "t3carv" }); P.merlons(0, -8, 65, 22, 17, { miss, pal: "t3carv", sides: "swe" });
  fall(P, 0, 1.2, 1, 10, 46); pool(S, 823, gy + 41, 28, 5);
  // the low wall and the south bastion
  const Wl = S.at(749, gy + 47), Wd = S.depth(33); Wl.box(0, 0, 0, 19, Wd, 6, { mat: "t3wall", wpal: "t3rock", pal: "t3carv", top: "flags" }); Wl.box(-8.4, 0, 6, 2, Wd, 2.6, { mat: "t3carve", top: "t3carve" }); Wl.box(-8.4, Wd / 2 - 1.6, 0, 4.4, 4.4, 13, { mat: "t3wall", sw: 4 }); Wl.box(-8.4, Wd / 2 - 1.6, 13, 5.4, 5.4, 1.4, { mat: "t3carve", top: "iron" }); Wl.box(-8.4, -Wd / 2 + 1.6, 0, 3.6, 3.6, 11, { mat: "t3wall", sw: 4 });
  for (const [x, y, r, h] of [[-11, 12, 3.6, 4], [-10.5, -10, 3, 3], [-6, 39, 5, 6], [1, 42, 4, 3.6], [-12, 36, 2.6, 2]]) rock(Wl, x, y, 0, r, h, { bare: r < 4 ? 1 : 0, chips: 1 });
  for (const [x, y, z] of [[821, 63, 0], [829, 65, 0], [825, 64, 4], [833, 69, 0]]) S.at(x, gy + y, 12).box(0, 0, z, 7, 5, 4, { mat: "t3carve", top: "t3carve" });   // the masons' cut stone
  const B = S.at(770, gy + 64); B.cyl(0, 0, 0, 16.4, 3, { mat: "t3carve" }); B.cyl(0, 0, 0, 15, 30, { mat: "t3wall", wpal: "t3rock", pal: "t3carv", ivy: 0.2, top: "flags", feat: [{ on: 34, u: 0, v: 13, w: 1.5, h: 7, kind: "slit", lit: 1 }, { on: -30, u: 0, v: 13, w: 1.5, h: 7, kind: "slit", lit: 1 }] }); B.corbels(0, 0, 28, 15, { pal: "t3carv" }); B.cyl(0, 0, 30, 16.6, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); B.ring(0, 0, 32.4, 16.6, { miss, pal: "t3carv" }); B.box(0, 15.6, 9, 7, 0.7, 16, { mat: "cloth", tail: 3 });
  if (tier < 3) flags.push([...G.p(16, -52, tier > 1 ? 214 : 236), "standard"]); if (tier < 1) flags.push([...G.p(-21, -44, 200), "pennant"]); torches.push(G.p(-14.6, 10.4, 16), G.p(14.6, 10.4, 16), Wl.p(-8.4, Wd / 2 - 1.6, 15));
  for (const [x, y, z, h] of [[-49, -20, 123, 28], [-57, -26, 57, 25], [-60, -42, 91, 32], [-41, -36, 141, 30], [-32, -34, 141, 20], [70, -20, 121, 30], [57, -22, 139, 24], [50, -11, 103, 21], [70, -44, 175, 30], [27, -33, 121, 18]]) pine(G, x, y, z, h, x + 90);
  // the blows it has taken
  const hurt = []; if (tier > 0) { G.bite(-41, 3, 107, 8); G.bite(-27, -36, 172, 8); G.bite(19, 9, 52, 5); B.bite(12, 9, 36, 7); }
  if (tier > 1) { G.bite(6, -38, 200, 11); G.bite(-18, -36, 182, 9); G.bite(2, -33, 152, 7); G.bite(16, 4, 98, 6); G.bite(21, 12, 100, 6); hurt.push(G.p(6, -38, 198), G.p(-36, -8, 106)); }
  if (tier > 2) { G.bite(24, -34, 176, 10); G.bite(12, -40, 214, 13); G.bite(-21, -40, 194, 13); G.bite(43, -31, 172, 8); G.bite(-41, 1, 98, 12); G.bite(4, 2, 104, 8); G.bite(1, -38, 156, 12); G.bite(0, -39, 168, 6); G.bite(40, 12, 70, 5); B.bite(-10, 12, 32, 8); hurt.push(G.p(-20, -38, 178), B.p(10, 8, 30)); }
  // the crags that go on north and south of it
  for (let k = 0; k < 6; k++) { const f = gy + 196 + k * 150; if (f - 170 < yb) chunk(S, f, ["gorge", "gallery", "watch"][k % 3], 1000 + k * 97, { flags, torches, perches }); } for (let k = 0; k < 6; k++) { const f = gy - 122 - k * 150; if (f + 50 > ya && f - 170 < yb) chunk(S, f, ["wild", "gorge", "watch", "gallery"][k % 4], 3000 + k * 97, { flags, torches, perches }); }
  // where the sea comes up to the crags: a bank of its own rock, the tide at its foot
  for (let y = Math.max(ya, gy + 80), i = 0; y < yb; y += 5, i++) if (inSea(735, y, 0) || onSand(735, y)) { const wetS = inSea(735, y, 0), r = 5 + rnd(i, 1, 9) * 4; rock(S.at(744 + rnd(i, 2, 9) * 4, y + 3), 0, 0, 0, r, wetS ? 6 + rnd(i, 3, 9) * 9 : 3 + rnd(i, 3, 9) * 4, { seed: 9000 + i * 7, notuft: 1, chips: 1, bare: rnd(i, 4, 9) > 0.7 ? 1 : 0 }); if (wetS && i % 3 === 0) rock(S.at(737 + rnd(i, 5, 9) * 3, y), 0, 0, 0, 3, 3, { seed: 9500 + i, notuft: 1, bare: 1, chips: 1 }); }
  const st = (g, x, y, z) => S.stand(g, x, y, z);
  const spots = { bow: [st(G, -5.5, 5, 50.4), st(G, -3, -6, 106.4), st(G, 11, -6, 106.4), st(G, -17, -6, 106.4)], ballista: [st(B, 0, 2, 32.4), st(G, 31, -7, 108.4)], wizard: [st(G, -32, -7, 106.4), st(P, 0, -6, 65)], mason: [[...S.at(790, gy + 32).p(0, 0, 0), 1], [...S.at(797, gy + 69).p(0, 0, 0), 1]], sentry: [747, gy + 34 - 6 * S.cs, st(Wl, -2, S.depth(13), 6)[1] + 2] };
  return { flags, torches, spots, burn: hurt, perches: [G.p(-20, 2, 112), G.p(20, 2, 112), G.p(-14, 9, 56), G.p(14, 9, 56)], stamps: (c) => { for (const [x, y] of hurt) soot(c, x, y); wet = water(c, wets, ya); }, over: (ctx, time) => { for (const f of wet) ctx.drawImage(f.cv, 0, (Math.floor(time * 12 + f.k) % FALLS) * f.h, f.w, f.h, f.x, f.y, f.w / 2, f.h / 2); } };
};
const soot = (c, x, y) => { const k = c.canvas, m = c.getTransform(), X = Math.round(x * 2 + m.e), Y = Math.round(y * 2 + m.f), q = k.getContext("2d"), w = 44, h = 60, I = q.getImageData(X - 22, Y - 46, w, h), d = I.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = (j * w + i) * 4, r = Math.hypot((i - 22) / 20, (j - 40) / (j < 40 ? 40 : 16)); if (d[e + 3] && r < 0.6 + 0.4 * lump(i + X, j + Y, 7, 66)) { const f = r < 0.4 ? 0.5 : (i + j) & 1 ? 0.62 : 0.8; for (let b = 0; b < 3; b++) d[e + b] *= f; } } q.putImageData(I, X - 22, Y - 46); };
// ---- the crags beyond ---- each a cliff about 100 high whose foot is at f, with its own pool or steps before it
const chunk = (S, f, kind, seed, I) => {
  SEED = seed; const C = S.at(792, f, 30), w = (dx, dy, r, h, o) => rock(S.at(792 + dx, f + dy, 30), 0, 0, 0, r, h, o);
  if (kind === "gorge") {
    w(-30, -10, 16, 66, { lean: 0.07 }); w(-38, -4, 11, 34); w(-22, -20, 17, 82); w(30, -8, 19, 88, { lean: 0.07 }); w(44, -14, 18, 108); w(18, -4, 9, 40); w(3, -26, 22, 98, { lean: 0.03, chips: 0, ry: 1 }); w(-46, -1, 6, 12);
    fall(S.at(794, f - 12, 12), 0, 0, 0, 12, 96); S.at(794, f - 12, 12).box(0, -12, 92, 11, 24, 6.4, { mat: "t3fall", top: "t3pool", rad: 40, nolight: 1, noline: 1 }); pool(S, 797, f + 1, 27, seed);
    const b = S.at(794, f - 7, 6, 0); for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10), q = Math.PI * ((i + 1) / 10); if (i < 10) beam(b, [-19 * Math.cos(a), 0, 38 + 15 * Math.sin(a)], [-19 * Math.cos(q), 0, 38 + 15 * Math.sin(q)], 4, 8, { mat: "t3carve", tone: i % 2 ? 0.4 : 0 }); }
    for (const s of [-1, 1]) { b.box(s * 21, 0, 0, 8, 7.4, 55, { mat: "t3wall", ivy: 0.1 }); b.box(s * 21, 0, 36, 9.4, 8.8, 2, { mat: "t3carve", top: "t3carve" }); } b.box(0, 0, 54.4, 56, 9, 2.6, { mat: "t3wall", top: "flags" }); b.merlons(0, 0, 57, 56, 9, { pal: "t3carv", sides: "ns", mw: 3.4, gap: 3 });
    for (const [x, y, h] of [[-30, -10, 24], [-37, -4, 18], [44, -14, 30], [32, -10, 24], [-19, -22, 28]]) { const z = { "-30": 66, "-37": 34, 44: 108, 32: 88, "-19": 82 }[x]; pine(S.at(792 + x, f + y, 0), 0, 0, z - 1, h, seed + x); } pine(S.at(786, f - 34), 0, 0, 97, 19, seed); pine(S.at(807, f - 30), 0, 0, 97, 15, seed + 1);
  } else if (kind === "gallery") {
    w(-33, -4, 13, 70, { lean: 0.05 }); w(-42, 0, 8, 26); w(25, 4, 7, 34); w(-24, -20, 18, 96, { lean: 0.06 }); w(0, -20, 24, 112, { lean: 0.05 }); w(28, -4, 17, 84, { lean: 0.06 }); w(42, -2, 16, 58); w(40, -20, 20, 118);
    const g = C.at(-2, 2); g.box(0, -6, 0, 46, 14, 74, { mat: "t3wall", tone: -0.3, pal: "t3carv", sw: 8, sh: 4.6, ivy: 0.12, feat: [...[-14.5, 0, 14.5].map((u) => win("s", u, 30, 8, 19, { deep: 2, frame: 1.4 })), ...[-16.5, -5.5, 5.5, 16.5].map((u) => win("s", u, 57, 4.4, 10, { frame: 1 })), { on: "s", u: 0, v: 0, w: 9, h: 15, kind: "door", arch: "point", deep: 2, frame: 1.6 }, ...[-14.5, 14.5].map((u) => win("s", u, 7, 3.4, 8))] });
    for (const u of [-22, -7.3, 7.3, 22]) { g.box(u, 1.8, 0, 2.6, 2.4, 72, { mat: "t3carve" }); } g.corbels(0, -6, 24, [46, 14], { pal: "t3carv" }); g.box(0, 0, 26, 50, 9, 2, { mat: "t3carve", top: "flags" }); g.merlons(0, 0, 28, 50, 9, { pal: "t3carv", sides: "sw", mw: 2.6, gap: 2.2, mh: 3.4, t: 1.4 });
    g.box(0, -5, 52, 48, 15, 1.6, { mat: "gold", tone: -0.4 }); g.box(0, -6, 73, 50, 17, 2.4, { mat: "t3carve", top: "flags" }); for (const [x, y, r, q] of [[-17, -6, 11, 13], [-3, -7, 12, 20], [13, -7, 12, 12]]) rock(g, x, y, 75, r, q, { lean: 0.25, drip: 4.5 }); pine(g, -17, -6, 87, 18, seed); pine(g, 14, -7, 86, 22, seed + 3); for (const s of [-7.3, 7.3]) g.box(s, 3.3, 52, 4, 0.6, 18, { mat: "cloth", emblem: "none", tail: 2 });
    spire(C, 32, 2, 0, 9, 78, 30, { feat: [win(20, 0, 62, 2.6, 8), win(20, 0, 34, 2.4, 6)] }); I.torches.push(g.p(-7.6, 2.2, 10), g.p(7.6, 2.2, 10)); I.flags.push([...C.p(32, 2, 114), "pennant"]);
    for (const [x, y, z, h] of [[-34, -8, 59, 25], [-42, -2, 21, 17], [-24, -20, 95, 28], [2, -20, 111, 30], [42, -20, 117, 26], [43, -2, 57, 24]]) pine(S.at(792 + x, f + y), 0, 0, z, h, seed + x);
    g.box(0, 6, 0, 18, 10, 1.4, { mat: "t3wall", top: "flags" });
  } else if (kind === "wild") {
    w(-34, -8, 15, 46); w(-24, -18, 17, 78); w(-4, -10, 19, 64); w(4, -22, 22, 104); w(28, -8, 18, 88); w(44, -14, 18, 112); w(-44, -2, 8, 16); w(12, -1, 9, 26);
    for (const [x, y, z, h] of [[-34, -8, 45, 27], [-25, -18, 77, 24], [-4, -10, 63, 22], [2, -23, 103, 30], [28, -8, 87, 26], [44, -14, 111, 28]]) pine(S.at(792 + x, f + y), 0, 0, z, h, seed + x);
  } else {
    w(-32, -8, 15, 44, { lean: 0.07 }); w(-22, -18, 17, 74); w(-4, -8, 19, 60, { lean: 0.06 }); w(4, -20, 21, 96, { lean: 0.05 }); w(26, -8, 17, 84, { lean: 0.05 }); w(44, -4, 16, 46); w(42, -18, 18, 104); w(-43, -2, 8, 16); w(36, 3, 8, 16);
    const X = 11; for (let i = 0; i < 11; i++) { const y = 21 - i * 2.9, H = 2.6 + i * 3.9; C.box(X, y, 0, 17, 3.3, H, { mat: "t3wall", wpal: "t3rock", top: "t3carve", pal: "t3carv", sw: 6, sh: 3.9, tone: -0.3 }); C.box(X, y + 1.5, H - 0.7, 17, 0.9, 0.8, { mat: "t3carve", tone: 0.9, top: "t3carve" }); for (const s of [-1, 1]) { C.box(X + s * 9.8, y, 0, 2.8, 3.3, H + 3.2, { mat: "t3wall", wpal: "t3rock", top: "t3carve", pal: "t3carv", seed: 77 }); if (i % 5 === 0) { C.box(X + s * 9.8, y, H + 3.2, 2, 2, 5, { mat: "t3carve" }); C.ball(X + s * 9.8, y, H + 9.6, 1.5, 1.5, 1.7, { mat: "glow" }); } } }   // the great stair, lamps on its walls
    C.box(X, -15, 0, 23, 13, 64, { mat: "t3wall", pal: "t3carv", feat: [{ on: "s", u: 0, v: 41.6, w: 8, h: 14, kind: "door", arch: "point", deep: 2, frame: 1.6 }] }); C.gable(X, -15, 64, 27, 17, 12, { gmat: "t3wall", pal: "blue" });
    spire(C, 4, -30, 88, 12, 36, 34, { feat: [win(4, 0, 20, 3, 9), win(44, 0, 20, 3, 9)] }); I.flags.push([...C.p(4, -30, 166), "pennant"]); I.torches.push(C.p(X - 7, -8, 50), C.p(X + 7, -8, 50));
    for (const [x, y, z, h] of [[-32, -8, 43, 26], [-23, -18, 73, 28], [44, -4, 45, 26], [42, -18, 103, 28], [-44, -2, 15, 15]]) pine(S.at(792 + x, f + y), 0, 0, z, h, seed + x);
  }
  bigPine(S, 829 + rnd(seed, 60) * 7, f + 26 + rnd(seed, 61) * 6, Math.floor(rnd(seed, 62) * 4)); if (kind !== "gorge") bigPine(S, 754 + rnd(seed, 63) * 5, f + 25 + rnd(seed, 64) * 5, Math.floor(rnd(seed, 65) * 4));
  for (let i = 0; i < 6; i++) { const x = 742 + rnd(seed, i, 1) * 96, r = 2 + rnd(seed, i, 2) * 3; rock(S.at(x, f + 16 + rnd(seed, i, 3) * 26), 0, 0, 0, r, r * 0.8, { chips: 1, tilt: 0.15, drip: 1, bare: rnd(seed, i, 4) > 0.5 ? 1 : 0 }); }
};
// ---- moving water ---- after the bake the water's own pixels are found again (their eight colours are nobody else's) and each stretch gets FALLS frames
let WETS = []; const fall = (g, x, y, z, w, h) => { g.box(x, y, z, w, 1.4, h, { mat: "t3fall", top: "t3fall", noline: 1, nolight: 1, noshadow: 1 }); const a = g.p(x, y, z), b = g.p(x, y, z + h); WETS.push([a[0] - w / 2 - 4, b[1] - 5, a[0] + w / 2 + 4, a[1] + 5]); };
const litOf = (P) => { const w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((q) => parseInt(DAY.col.slice(q, q + 2), 16) / 255) : [1, 1, 1]; return P.map((c, t) => { const o = new Uint8ClampedArray(3); c.forEach((v, m) => (o[m] = Math.min(255, t ? v * (1 + (sun[m] - 1) * 0.3 * w) : v))); return o; }); };
const water = (c, wets, ya) => {
  const WET = []; const src = c.canvas, F = litOf(PAL.t3fall), P = litOf(PAL.t3pool), key = (q) => (q[0] << 16) | (q[1] << 8) | q[2], fk = new Map(F.slice(1).map((q, i) => [key(q), i + 1])), pk = new Map(P.slice(1).map((q, i) => [key(q), i + 1])), k2 = src.getContext("2d");
  wets.forEach(([x0, y0, x1, y1, pl], n) => {
    const X = Math.max(0, Math.floor((x0 - 640) * 2)), Y = Math.max(0, Math.floor((y0 - ya) * 2)), w = Math.min(src.width, Math.ceil((x1 - 640) * 2)) - X, h = Math.min(src.height, Math.ceil((y1 - ya) * 2)) - Y; if (w < 4 || h < 4) return;
    const d = k2.getImageData(X, Y, w, h).data, cv = document.createElement("canvas"); cv.width = w; cv.height = h * FALLS; const x = cv.getContext("2d"), im = x.createImageData(w, h * FALLS), o = im.data;
    for (let f = 0; f < FALLS; f++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = (j * w + i) * 4; if (!d[q + 3]) continue; const kk = key([d[q], d[q + 1], d[q + 2]]), t0 = pl ? pk.get(kk) : fk.get(kk); if (t0 === undefined) continue; let t, C;
      if (pl) { C = P; const dx = (i + X) / 2 + 640 - pl[0], dy = ((j + Y) / 2 + ya - pl[1]) * 2, r = Math.hypot(dx, dy), ph = f / FALLS; t = t0; const ring = mod(r / 9 - ph, 1); if (r < pl[2]) { if (r < 5 + 3 * rnd(i >> 1, j, f)) { C = F; t = rnd(i >> 1, j >> 1, f + 7) > 0.4 ? 7 : 5; } else if (ring < 0.13 && rnd(i >> 2, j, 3) > r / pl[2] * 0.7) t = Math.min(7, t0 + 2); else if (ring > 0.9) t = Math.max(2, t0 - 1); } else if (rnd(i >> 2, j >> 1, 9 + n) > 0.965) t = 5 + (f + (i >> 2)) % FALLS % 3; }
      else { C = F; const co = i >> 1, y = mod(j - f * 6, 48), a = rnd(i, Math.floor(y / 12 + rnd(i, 8)) % 4, n), b = rnd(co, Math.floor(y / 6) % 8, n + 40), m = rnd(co, 5, n); t = 5 + (a > 0.62 ? 1.4 : a < 0.24 ? -1.3 : 0) + (b > 0.88 ? 1 : b < 0.1 ? -1 : 0) + (m > 0.7 ? 0.7 : m < 0.28 ? -1.3 : 0); if (j > h - 18 - 5 * rnd(i, f, n)) t += 1.6; t = Math.max(2, Math.min(7, Math.round(t))); }
      const e = ((f * h + j) * w + i) * 4; o[e] = C[t][0]; o[e + 1] = C[t][1]; o[e + 2] = C[t][2]; o[e + 3] = 255; }
    x.putImageData(im, 0, 0); WET.push({ cv, w, h, x: 640 + X / 2, y: ya + Y / 2, k: n * 3 });
  });
  return WET;
};
const pool = (S, bx, by, r, s) => { const p = S.at(bx, by); p.cyl(0, 0, 0, r, 1.4, { mat: "t3rock", bare: 1, top: "t3pool", rad: r, notuft: 1, nolight: 1 }); const at = WETS.at(-1), fx = (at[0] + at[2]) / 2; WETS.push([bx - r - 2, by - r * S.sn - 3, bx + r + 2, by + r * S.sn + 3, [fx, at[3] - 5, 22]]); for (let i = 0; i < 15; i++) { const a = -0.35 + (i / 14) * 3.9, k = 2.4 + rnd(s, i) * 3.4; rock(p, Math.cos(a) * r, Math.sin(a) * r, 0, k, 1.8 + rnd(s, i, 2) * 3.4, { chips: 1, tilt: 0.1, bare: rnd(s, i, 3) > 0.45 ? 1 : 0, drip: 1 }); } };
export const PLAN = plan, PITCH = 28;
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle3({ pitch: PITCH, plan });
