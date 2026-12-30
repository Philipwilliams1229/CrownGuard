// ============ TAKE 3: THE MOUNTAIN GATE (concept, 2026-12-27; built with castle-3d-kit.js, 0 generations) ============
// A stronghold carved in a living cliff: a colossal doorway between two stone knights, shields at their sides, hands on their swords, lit galleries, waterfalls into pools, pines on the ledges, blue spires growing out of the crag.
// Everything is laid out from gy (the road's end). North of the mountain and south of its pool the crags go on in chunks (150 units each) counted from gy: "citadel" (the spires, when the gate stands too near the board's top for them), "gorge" (two crags, a bridge, a fall), "gallery" (lit windows cut in the rock), "watch" (the great stair and its tower), "wild" (rock and pines).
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
// smooth carved stone for the trims: broad quiet planes, a few cracks, rain streaks, moss where rain sits
MATS.t3carve = (c) => { if (c.n[2] > 0.8 && lump(c.W[0], c.W[1], 4, 33) > 0.66) return ["t3turf", 0]; const k = lump(c.W[0] * 0.8, c.W[1] * 1.1, 9, 31), cr = Math.abs(lump(c.x * 3 + c.z, c.z * 1.6, 8, 32) - 0.5); return [c.o.pal || "t3carv", (k > 0.74 ? 0.5 : k < 0.2 ? -0.6 : 0) + (cr < 0.012 ? -1.4 : 0) + (c.o.vy ? 0 : lump(c.W[0] * 1.6, c.W[1] * 0.1, 3, 35) > 0.84 ? -0.8 : 0)]; };
MATS.t3wall = (c) => { const m = MATS.ashlar({ ...c, o: { ...c.o, pal: c.o.wpal || "t3carv", moss: 0 } }); return lump(c.W[0], c.W[1], 7, 37) < (c.o.ivy ?? 0) ? ["t3turf", rnd(c.W[0] >> 1, c.W[1] >> 1, 38) > 0.6 ? 0.4 : -1] : [m[0], m[1] * 0.75]; };
MATS.t3pine = (c) => { const w = 2.1, a = Math.floor(c.u / w), f = Math.abs(mod(c.u / w, 1) - 0.5) * 2, v = c.v; if (v < f * 1.5 + rnd(a, 2, c.seed) * 0.8 - 0.2) return null; const r = rnd(a, Math.floor(v / 1.5), c.seed); return ["t3pine", (v < 1.6 + f ? 1 : v > 3.6 ? -1.3 : 0) + (f > 0.72 ? -0.8 : 0) + (r > 0.8 ? 0.8 : r < 0.18 ? -0.8 : 0)]; };
MATS.t3fall = (c) => { const r = lump(c.u * 2.6, c.z * 0.16, 1.2, 41), e = Math.abs(c.u) / ((c.len || 10) / 2); if (c.n[2] < 0.5 && Math.abs(c.n[0]) > 0.8) return null; if (e > 0.9 + 0.12 * Math.sin(c.z * 0.35 + (c.u > 0 ? 2 : 0))) return null; return ["t3fall", r > 0.6 ? 1 : r < 0.33 ? -1.4 : 0]; };
MATS.t3pool = (c) => { const g = lump(c.W[0] * 0.6, c.W[1] * 2.2, 7, 52), d = Math.hypot(c.u, c.v) / (c.o.rad || 20); return ["t3pool", (d > 0.86 ? 1.4 : d > 0.7 ? 0.5 : -0.5) + (g > 0.72 ? 1.6 : g < 0.3 ? -0.8 : 0)]; };
MATS.t3none = () => null;
// the spires' slates, and what a blow leaves of them: torn slates round a dark hole, brown rafters running up it and laths across; above o.snap (world height) only splintered rafters stand
const HOLES = []; PAL.t3hole = hx("0d0910 191018 251820 33222a 3f2c33 4a363c 554046 604b50");
MATS.t3slate = (c) => {
  let e = 9; for (const b of HOLES) { const q = Math.hypot(c.x - b[0], c.y - b[1], c.z - b[2]) - b[3] * (0.82 + 0.3 * lump(c.x + c.z, c.y * 1.3 + c.z * 0.7, 2.5, 91)); if (q < e) e = q; }
  const an = Math.atan2(-c.n[0], c.n[1]), R = Math.abs(an) > 0.02 ? Math.abs(c.u / an) : 6, N = Math.round(c.o.rr * 1.1 + 5), a = ((an + Math.PI) / (2 * Math.PI)) * N, k = Math.floor(a), sp = (2 * Math.PI * R) / N, x = (a - k - 0.5) * sp, on = Math.abs(x) < Math.max(0.3, Math.min(0.62, sp * 0.2)), snap = c.o.snap ?? 1e9, up = c.z - snap - 1.6 * rnd(Math.floor(c.u / 1.4), 3, c.seed);
  if (up > 0) e = -2; else if (up > -1.6) e = Math.min(e, 0.5);
  if (e > 1.4) return MATS.slate(c); if (e > 0) { const r = rnd(Math.floor(c.u / 1.3), Math.floor(c.v / 1.6), 77); return r < 0.4 ? ["wood", -0.5] : ["blue", r > 0.75 ? 1.8 : -1.5]; }
  if (on) return up > 5 + rnd(k, 9, c.seed) * 9 ? null : ["wood", x < 0 ? 0.4 : -1]; if (up < 4 && mod(c.v, 4.2) < 0.75 && rnd(k, Math.floor(c.v / 4.2), 79) < 0.85) return ["wood", -0.8]; return up > 2 ? null : ["t3hole", mod(c.v, 4.2) > 3.3 ? -1.5 : 0];
};

// ---- solids of my own: any convex block from its planes [nx, ny, nz, distance, name] in the frame's own axes ----
const solid = (g, planes, box, o) => { const k = g.K || 1, [x, y, z, w, d, h] = box.map((v) => v * k); if (k !== 1) planes = planes.map((p) => [p[0], p[1], p[2], p[3] * k, p[4]]); const q = (g.raw || g).box(x, y, z, 1, 1, 1, g.K ? { nolight: 1, pal: "t3carv", ...o } : o), W = (a, b, e) => [q.ox + a * q.c - b * q.s, q.oy + a * q.s + b * q.c, q.oz + e]; q.planes = planes; q.ctr = { x, y, z, w, d, h }; q.pts = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [0, h].map((e) => W(x + (a * w) / 2, y + (b * d) / 2, z + e)))); return q; };
// one block of living rock: 5-7 leaning sides, broken upper corners, a flat (or tilted) turf top
const LEFT = 470; let SEED = 1;   // LEFT: how far west the picture runs, room for the mountain's shadow under a low eastern sun; it thins away in dots before its edge
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], thin = (R) => { const k = R.shade.getContext("2d"), w = Math.min(R.shade.width, 340), I = k.getImageData(0, 0, w, R.shade.height), d = I.data; for (let i = 3; i < d.length; i += 4) if (d[i]) { const q = i >> 2, x = q % w, y = (q / w) | 0; if ((x - 10) / 310 < (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16) d[i] = 0; } k.putImageData(I, 0, 0); return R; };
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
  const e = Math.min(z, o.deep ?? 34); g.cyl(x, y, z - e, r, h + e, { mat: "t3wall", pal: "t3carv", sw: r > 14 ? 8 : 5.5, sh: r > 14 ? 4.4 : 3.2, ivy: 0.1, feat: (o.feat || []).map((f) => ({ ...f, v: f.v + e })), top: "flags" }); g.corbels(x, y, z + h - 2, r, { pal: "t3carv" }); g.cyl(x, y, z + h, r + 1.8, 2.6, { mat: "t3carve" }); g.cyl(x, y, z + h + 2.6, r + 1.2, 1, { mat: "gold" }); g.cone(x, y, z + h + 3.6, r + 3, up, { mat: "t3slate", rr: r + 3, whole: 1, snap: o.snap ? z + h + 3.6 + o.snap : undefined, flare: 1, th: r > 14 ? 3 : 2.4 }); if (!o.snap) { g.cyl(x, y, z + h + 3 + up, 0.5, 4, { mat: "gold" }); g.ball(x, y, z + h + 4 + up, 1.2, 1.2, 1.2, { mat: "gold" }); } };
const win = (on, u, v, w, h, o = {}) => ({ on, u, v, w, h, kind: "window", arch: "point", deep: 1.4, frame: 0.9, ...o });

// a flat shape stood upright: a convex outline [[x, z], ...] (counter-clockwise from the front) d thick, its front at y
const slab = (g, poly, x, y, z, d, o = {}) => { const pl = [[0, 1, 0, y, "s"], [0, -1, 0, -(y - d), "n"]], xs = poly.map((p) => p[0]), zs = poly.map((p) => p[1]); poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], a = q[1] - p[1], b = p[0] - q[0], L = Math.hypot(a, b); pl.push([a / L, 0, b / L, (a * (x + p[0]) + b * (z + p[1])) / L, i]); }); const q = solid(g, pl, [x, y - d / 2, z, 2 * Math.max(...xs.map(Math.abs)), d, Math.max(...zs)], { nolight: 1, pal: "t3carv", ...o }); q.o.fr = q; q.o.poly = poly; return q; };
const KITE = [[0, 0], [4.6, 7.5], [7, 17], [7, 25], [4, 29.4], [-4, 29.4], [-7, 25], [-7, 17], [-4.6, 7.5]], SCROWN = ["#...#...#", "##.###.##", "#########", "#########", ".#######.", ".#######."];
MATS.t3plate = (c) => ["t3carv", 0];                                                                                   // quiet stone: only its own light
MATS.t3tab = (c) => { const w = 5, f = mod(c.u / w + 0.5, 1); return ["t3carv", f < 0.2 ? -2.6 : f < 0.36 ? -1.2 : f > 0.8 ? 0.8 : 0]; };   // a tabard's few deep folds
MATS.t3shield = (c) => { const o = c.o, q = o.fr; if (Math.abs(c.n[2]) > 0.2) return ["gold", 0]; const x = (c.x - q.ox) * q.c + (c.y - q.oy) * q.s - q.ctr.x, z = c.z - q.oz - q.ctr.z; let e = 99; o.poly.forEach((p, i) => { const r = o.poly[(i + 1) % o.poly.length], a = r[1] - p[1], b = p[0] - r[0]; e = Math.min(e, (a * (p[0] - x) + b * (p[1] - z)) / Math.hypot(a, b)); }); if (e < 1.1) return ["gold", 0.4]; if (e < 1.6) return ["blue", -1.6]; const i = Math.floor(x / 0.95 + 4.5), j = Math.floor((23.4 - z) / 1.15); if (SCROWN[j]?.[i] === "#") return ["gold", 1.6]; return ["blue", x < 0 ? 0.9 : -0.5]; };
// ---- a knight of stone ---- about 90 tall, in plate: a great helm with a T of shadow and a small gold crown, round pauldrons, a tabard, a kite shield on the outer arm (side s), the other gauntlet on the pommel of a sword stood point down
const knight = (G, X, Y, s) => {
  const g = G.at(X, Y), N = { nolight: 1, pal: "t3carv" }, P = { ...N, mat: "t3plate", top: "t3plate" }, D = { ...P, tone: -1.5 }, Au = { ...N, mat: "gold", top: "gold" }, z = 7;
  g.box(0, 2.6, 0, 19, 17, 3, { mat: "t3wall", top: "t3carve", sw: 7, pal: "t3carv" }); g.box(0, 2.6, 3, 17, 15, 4, { mat: "t3wall", top: "t3carve", sw: 7, pal: "t3carv" });
  for (const k of [-1, 1]) { g.cyl(k * 4.3, 0, z, 3.3, 24, { ...P, r2: 3.8 }); g.ball(k * 4.3, 1.6, z + 19, 3.9, 3.4, 3.4, P); g.box(k * 4.6, 3.2, z, 5, 6.4, 3.4, P); solid(g, [[1, 0, 0, k * 4.6 + 2.5, 0], [-1, 0, 0, -(k * 4.6 - 2.5), 1], [0, 0.6, 0.8, 0.6 * 11 + 0.8 * z + 0.4, 2], [0, -1, 0, -6, 3], [0, 0, 1, z + 3.4, "top"], [0, 0, -1, -z, "foot"]], [k * 4.6, 8.5, z, 5, 6, 4], P); }
  g.box(0, -5, z, 15, 2, 60, { ...D, tone: -2.4 });                                                                       // the cloak behind, all shadow
  g.cyl(0, 0, z + 17.4, 10.2, 1.8, { ...Au, tone: -0.4 }); g.cyl(0, 0, z + 19, 10, 22, { ...N, mat: "t3tab", r2: 6.4, top: "t3plate" });                    // the tabard's skirt and gold hem
  g.cyl(0, 0, z + 41, 6.7, 2.8, { ...Au, tone: -0.2 }); g.cyl(0, 0, z + 43.8, 6.2, 13, { ...P, r2: 9.4 }); g.ball(0, 0, z + 56.8, 9.4, 7.6, 5.4, P);        // belt, breastplate
  g.cyl(0, 0, z + 60, 5.6, 2.6, { ...P, r2: 4.6 }); g.cyl(0, 0, z + 62, 3.4, 5, { ...N, mat: "plain", pal: "t3nich", tone: -1.5 });                                                          // gorget, the dark of the neck
  for (const k of [-1, 1]) { g.cyl(k * 11.6, 0, z + 48.6, 4.6, 5, { ...D, tone: -0.7, r2: 5.8 }); g.ball(k * 11.4, 0, z + 55.4, 7, 6.6, 6.2, P); g.cyl(k * 11.4, 0, z + 53.4, 7.1, 1.1, { ...Au, tone: -0.1 }); }   // pauldrons
  g.cyl(0, 0.4, z + 65.4, 5, 11.6, { ...P, r2: 5.3, feat: [{ on: 0, u: 0, v: 6, w: 8, h: 2, kind: "slit", deep: 1.2, frame: 0 }, { on: 0, u: 0, v: 0.8, w: 1.9, h: 6.6, kind: "slit", deep: 1.2, frame: 0 }] }); g.ball(0, 0.4, z + 77, 5.2, 5.2, 3.6, P);    // the great helm
  g.cyl(0, 0.4, z + 75.6, 5.8, 2.3, { ...Au, r2: 6, tone: 0.3 }); for (let i = 0; i < 6; i++) g.at(0, 0.4, 0, i * 60).ngon(0, 5, z + 77.6, 1.9, 4, 4, { ...Au, r2: 0.2, turn: 45, tone: 0.6 });
  const u = -s * 2.4, sy = 13; // the sword, and the arm that rests on it
  slab(g, [[0, 0], [2.6, 5], [2.6, 38], [-2.6, 38], [-2.6, 5]], u, sy, z, 1.6, { mat: "iron", tone: 1 }); g.box(u, sy + 0.1, z + 8, 1, 0.8, 29, { ...N, mat: "iron", pal: "iron", tone: -1.4 }); g.box(u, sy - 0.8, z + 37.4, 13, 2.8, 2.6, Au); g.box(u, sy - 0.8, z + 40, 2.2, 2.2, 6, { ...N, mat: "wood", pal: "wood" }); g.ball(u, sy - 0.8, z + 47.6, 2.4, 2.2, 2.3, Au);
  beam(g, [-s * 12, 0, z + 53], [-s * 13.2, 3.4, z + 42.5], 5.6, 5.6, { ...P, tone: -0.5 }); g.ball(-s * 13.2, 3.4, z + 42, 3.9, 3.9, 3.7, P); beam(g, [-s * 12.6, 4.4, z + 42.4], [u - s * 1.6, sy - 1.6, z + 48.4], 4.8, 4.8, P); g.ball(u - s * 0.4, sy - 1, z + 49, 3.6, 3, 2.6, { ...P, tone: 0.6 });
  beam(g, [s * 12, 0, z + 53], [s * 14.4, 2, z + 41], 5.6, 5.6, { ...P, tone: -0.5 }); g.ball(s * 14.2, 2, z + 41, 3.9, 3.9, 3.7, P); beam(g, [s * 14, 2.4, z + 41], [s * 11.6, 8, z + 37], 5, 5, P); slab(g.at(s * 11.2, 9.4, 0, 0), KITE, 0, 1.4, z + 17, 2.4, { mat: "t3shield" });   // the shield arm, the shield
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
  const draw0 = S.render; S.render = () => thin(draw0()); SEED = 1; HOLES.length = 0; const wets = (WETS = []); let wet = []; const G = S.at(782, gy - 3, 36), high = gy < 190, FH = gy < 150 ? 98 : 104, flags = [], torches = [], perches = [], miss = [0, 0.14, 0.3, 0.45][tier];
  // ground: the paved court, two steps
  G.box(0, 24, 0, 44, 20, 1.2, { mat: "t3wall", top: "flags", pal: "t3carv", sw: 7, sh: 5 }); G.box(0, 20, 0, 37, 14, 2.6, { mat: "t3wall", top: "flags", pal: "t3carv" });
  // the carved front
  G.box(0, -9, 0, 94, 18, FH, { mat: "t3wall", wpal: "t3rock", tone: -0.7, sw: 10, sh: 5.4, pal: "t3nich", fpal: "t3carv", feat: [...[-31, 31].map((u) => ({ on: "s", u, v: 7, w: 31, h: FH - 10, kind: "blind", arch: true, deep: 5, frame: 1.6 })), win("s", 0, 56, 7, 32, { deep: 2 }), win("s", -9, 56, 5, 24, { deep: 2 }), win("s", 9, 56, 5, 24, { deep: 2 })] });
  G.box(0, 7, 0, 36, 14, 48, { mat: "t3wall", wpal: "t3rock", fpal: "t3carv", sw: 8, sh: 4.6, pal: "t3carv", feat: [{ on: "s", u: 0, v: 2.6, w: 22, h: 34, kind: "gate", arch: "point", deep: 9, frame: 2.6, up: 19, grid: 3 }, { on: "s", u: 0, v: 2.6, w: 29, h: 41, kind: "blind", arch: "point", deep: 0.9, frame: 1.4 }] });
  for (const s of [-1, 1]) { G.box(s * 16.6, 13.4, 0, 4, 4, 44, { mat: "t3carve" }); G.box(s * 16.6, 13.4, 0, 5.4, 5.4, 5, { mat: "t3carve" }); G.box(s * 16.6, 13.4, 42, 5.4, 5.4, 3, { mat: "t3carve", top: "t3carve" }); }
  G.corbels(0, 7, 46, [36, 14], { pal: "t3carv" }); G.box(0, 8, 48, 40, 17, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); G.box(0, 8, 47.4, 40.6, 17.6, 0.9, { mat: "gold" }); G.merlons(0, 8, 50.4, 40, 17, { mh: 5.4, miss, pal: "t3carv", sides: "sw", mw: 4, gap: 2.8 });
  for (const s of [-1, 1]) G.box(s * 14.6, 0.9, 60, 5.6, 0.7, FH - 66, { mat: "cloth", tail: 3.4, tone: 0.4 });
  knight(G, -31, 4, -1); knight(G, 31, 4, 1);
  // cornice and the high terrace
  G.corbels(0, -9, FH - 3, [94, 18], { pal: "t3carv" }); G.box(0, -10, FH, 97, 26, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); G.box(0, -10, FH - 0.6, 97.6, 26.6, 0.9, { mat: "gold" }); G.merlons(0, -10, FH + 2.4, 97, 26, { miss, pal: "t3carv", sides: "sw", mw: 4.4, gap: 2.8, mh: 5.6, lo: 2.4 });
  G.cyl(37, -8, FH - 16, 14.6, 18, { mat: "t3wall", wpal: "t3rock", pal: "t3carv", top: "flags" }); G.corbels(37, -8, FH, 14.6, { pal: "t3carv" }); G.cyl(37, -8, FH + 2, 16, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); G.ring(37, -8, FH + 4.4, 16, { miss, pal: "t3carv", mh: 4.6 });
  // living rock round it: it was here first
  rock(G, -51, -9, 0, 9.5, 74, { lean: 0.05 }); rock(G, -53, -19, 0, 14, 124, { lean: 0.07 }); rock(G, -63, -26, 0, 13, 58); rock(G, -46, -33, 0, 18, 142, { lean: 0.08 }); rock(G, -66, -42, 0, 18, 92); rock(G, -72, -30, 0, 9, 26); rock(G, -54, -56, 0, 20, 118);
  rock(G, -22, -36, 100, 13, 22, { lean: 0.2 }); rock(G, 6, -34, 98, 12, 16, { lean: 0.25 }); rock(G, 20, -46, 0, 30, 122); rock(G, -10, -50, 0, 26, 134);
  rock(G, 55, -12, 0, 13, 104, { lean: 0.05 }); rock(G, 60, -24, 0, 15, 140); rock(G, 73, -22, 0, 17, 122); rock(G, 53, -46, 0, 26, 156); rock(G, 77, -46, 0, 24, 176); rock(G, -30, -70, 0, 26, 110);
  // the citadel on top
  spire(G, 16, -52, 112, 18, 70, 46, { feat: [win(-10, 0, 44, 4.4, 13), win(24, 0, 44, 4.4, 13), win(58, 0, 44, 4.4, 13), win(7, 0, 16, 3, 8), win(42, 0, 20, 3, 8)] });
  spire(G, -21, -44, 118, 10, 42, 32, { snap: tier > 2 ? 11 : 0, feat: [win(6, 0, 27, 3, 8), win(50, 0, 27, 3, 8), win(28, 0, 10, 2, 5)] }); spire(G, 41, -38, 132, 7.6, 34, 25, { feat: [win(20, 0, 20, 2.6, 7)] }); spire(G, 0, -39, 110, 5.4, 32, 19, { snap: tier > 1 ? 6 : 0, feat: [win(15, 0, 20, 2, 5)] });
  // the falls: from the high rock to the carved spout, and from its mouth into the pool
  const P = S.at(832, gy + 30, 30); rock(P, -2, -14, 0, 16, 50, { lean: 0.05 }); rock(P, 17, -10, 0, 12, 66, { lean: 0.05 }); rock(P, 2, -30, 0, 15, 118, { lean: 0.04, chips: 0 });
  fall(P, 2, -14.4, 64, 8, 53.4); rock(P, 2, -23, 0, 8.6, 117.6, { lean: 0.02, chips: 0, seed: 571 }); spring(P, 2, -13.7, 118, 8, 11, 41); P.box(0, -8, 44, 19, 14, 19, { mat: "t3wall", pal: "t3carv", feat: [{ on: "s", u: 0, v: 2, w: 12, h: 11, kind: "dark", arch: true, deep: 5, frame: 1.8 }] }); P.corbels(0, -8, 61, [19, 14], { pal: "t3carv" }); P.box(0, -8, 63, 22, 17, 2, { mat: "t3carve", top: "flags", pal: "t3carv" }); P.merlons(0, -8, 65, 22, 17, { miss, pal: "t3carv", sides: "swe" });
  fall(P, 0, 1.2, 1, 10, 46); pool(S, 831, gy + 41, 28, 5);
  // the low wall and the south bastion
  const Wl = S.at(748, gy + 50), Wd = S.depth(38); Wl.box(0, 0, 0, 19, Wd, 6, { mat: "t3wall", wpal: "t3rock", pal: "t3carv", top: "flags" }); Wl.box(-8.4, 0, 6, 2, Wd, 2.6, { mat: "t3carve", top: "t3carve" }); Wl.box(-8.4, Wd / 2 - 1.6, 0, 4.4, 4.4, 13, { mat: "t3wall", sw: 4 }); Wl.box(-8.4, Wd / 2 - 1.6, 13, 5.4, 5.4, 1.4, { mat: "t3carve", top: "iron" }); Wl.box(-8.4, -Wd / 2 + 1.6, 0, 3.6, 3.6, 11, { mat: "t3wall", sw: 4 });
  for (const [x, y, r, h] of [[-11, 12, 3.6, 4], [-10.5, -10, 3, 3], [-7, 45, 5, 6], [-10, 38, 3, 3], [-3, 52, 3.4, 3]]) rock(Wl, x, y, 0, r, h, { bare: r < 4 ? 1 : 0, chips: 1 });
  for (const [x, y, z] of [[821, 63, 0], [829, 65, 0], [825, 64, 4], [833, 69, 0]]) S.at(x, gy + y, 12).box(0, 0, z, 7, 5, 4, { mat: "t3carve", top: "t3carve" });   // the masons' cut stone
  const B = S.at(763, gy + 74); B.cyl(0, 0, 0, 16.4, 3, { mat: "t3carve" }); B.cyl(0, 0, 0, 15, 30, { mat: "t3wall", wpal: "t3rock", pal: "t3carv", ivy: 0.2, top: "flags", feat: [{ on: 34, u: 0, v: 13, w: 1.5, h: 7, kind: "slit", lit: 1 }, { on: -30, u: 0, v: 13, w: 1.5, h: 7, kind: "slit", lit: 1 }] }); B.corbels(0, 0, 28, 15, { pal: "t3carv" }); B.cyl(0, 0, 30, 16.6, 2.4, { mat: "t3carve", top: "flags", pal: "t3carv" }); B.ring(0, 0, 32.4, 16.6, { miss, pal: "t3carv" }); B.box(0, 15.6, 9, 7, 0.7, 16, { mat: "cloth", tail: 3 });
  if (tier < 3 && !high) flags.push([...G.p(16, -52, tier > 1 ? 214 : 236), "standard"]); if (tier < 1) flags.push([...G.p(-21, -44, 200), "pennant"]); torches.push(G.p(-14.6, 16.4, 17), G.p(14.6, 16.4, 17), Wl.p(-8.4, Wd / 2 - 1.6, 15));
  for (const [x, y, z, h] of [[-55, -20, 123, 28], [-63, -26, 57, 25], [-66, -42, 91, 32], [-47, -36, 141, 30], [-32, -34, 141, 20], [75, -20, 121, 30], [62, -22, 139, 24], [55, -11, 103, 21], [75, -44, 175, 30], [27, -33, 121, 18]]) pine(G, x, y, z, h, x + 90);
  // the blows it has taken
  const hurt = [], blow = (x, y, z, r) => { const c = Math.cos(G.r), q = Math.sin(G.r); G.bite(x, y, z, r); HOLES.push([G.ox + x * c - y * q, G.oy + x * q + y * c, G.z + z, r]); }; if (tier > 0) { blow(-47, 3, FH + 3, 8); blow(-27, -36, 172, 8); blow(19, 15, 52, 5); B.bite(12, 9, 36, 7); }
  if (tier > 1) { blow(6, -38, 200, 11); blow(-18, -36, 182, 9); blow(12, 4, FH, 6); blow(35, 9, 92, 3.4); hurt.push(G.p(6, -38, 198), G.p(-42, -8, FH + 2)); }
  if (tier > 2) { blow(24, -34, 176, 10); blow(12, -40, 214, 13); blow(43, -31, 172, 8); blow(-47, 1, FH - 6, 11); blow(-4, 2, FH, 7);  blow(-46, 8, 64, 4.5); blow(47, 12, 44, 4); B.bite(-10, 12, 32, 8); hurt.push(G.p(-20, -38, 178), B.p(10, 8, 30)); }
  // the crags that go on north and south of it
  for (let k = 0; k < 6; k++) { const f = gy + (high ? 238 : 196) + k * 150; if (f - 170 < yb) chunk(S, f, high && !k ? "citadel" : ["gorge", "gallery", "watch"][k % 3], 1000 + k * 97, { flags, torches, perches, tier }); } for (let k = 0; k < 6; k++) { const f = gy - 122 - k * 150; if (f + 50 > ya && f - 170 < yb) chunk(S, f, ["wild", "gorge", "watch", "gallery"][k % 4], 3000 + k * 97, { flags, torches, perches }); }
  // where the sea comes up to the crags: a bank of its own rock, the tide at its foot
  for (let y = Math.max(ya, gy + 80), i = 0; y < yb; y += 5, i++) if (inSea(735, y, 0) || onSand(735, y)) { const wetS = inSea(735, y, 0), r = 5 + rnd(i, 1, 9) * 4; rock(S.at(744 + rnd(i, 2, 9) * 4, y + 3), 0, 0, 0, r, wetS ? 6 + rnd(i, 3, 9) * 9 : 3 + rnd(i, 3, 9) * 4, { seed: 9000 + i * 7, notuft: 1, chips: 1, bare: rnd(i, 4, 9) > 0.7 ? 1 : 0 }); if (wetS && i % 3 === 0) rock(S.at(737 + rnd(i, 5, 9) * 3, y), 0, 0, 0, 3, 3, { seed: 9500 + i, notuft: 1, bare: 1, chips: 1 }); }
  const st = (g, x, y, z) => S.stand(g, x, y, z);
  const spots = { bow: [st(G, -8, 11.6, 50.4), st(G, 8.5, 11.6, 50.4), st(G, 11, -2, FH + 2.4), st(G, -17, -2, FH + 2.4)], ballista: [st(B, 0, 2, 32.4), st(G, 37, -7, FH + 4.4)], wizard: [st(G, -35, -3, FH + 2.4), st(P, 0, -6, 65)], mason: [[...S.at(789, gy + 34).p(0, 0, 0), 1], [...S.at(797, gy + 72).p(0, 0, 0), 1]], sentry: [746, gy + 34 - 6 * S.cs, st(Wl, -2, S.depth(17), 6)[1]] };
  return { flags, torches, spots, burn: hurt, perches: [G.p(-20, 2, 112), G.p(20, 2, 112), G.p(-14, 9, 56), G.p(14, 9, 56)], stamps: (c) => { for (const [x, y] of hurt) soot(c, x, y); wet = water(c, wets, ya); }, over: (ctx, time) => { for (const f of wet) ctx.drawImage(f.cv, 0, (Math.floor(time * 12 + f.k) % FALLS) * f.h, f.w, f.h, f.x, f.y, f.w / 2, f.h / 2); } };
};
const soot = (c, x, y) => { const k = c.canvas, m = c.getTransform(), X = Math.round(x * 2 + m.e), Y = Math.round(y * 2 + m.f), q = k.getContext("2d"), w = 44, h = 60, I = q.getImageData(X - 22, Y - 46, w, h), d = I.data; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = (j * w + i) * 4, r = Math.hypot((i - 22) / 20, (j - 40) / (j < 40 ? 40 : 16)); if (d[e + 3] && r < 0.6 + 0.4 * lump(i + X, j + Y, 7, 66)) { const f = r < 0.4 ? 0.5 : (i + j) & 1 ? 0.62 : 0.8; for (let b = 0; b < 3; b++) d[e + b] *= f; } } q.putImageData(I, X - 22, Y - 46); };
// ---- the crags beyond ---- each a cliff about 100 high whose foot is at f, with its own pool or steps before it
const chunk = (S, f, kind, seed, I) => {
  SEED = seed; const C = S.at(792, f, 30), w = (dx, dy, r, h, o) => rock(S.at(792 + dx, f + dy, 30), 0, 0, 0, r, h, o);
  if (kind === "gorge") {
    w(-30, -10, 16, 66, { lean: 0.07 }); w(-38, -4, 11, 34); w(-22, -20, 17, 82); w(30, -8, 19, 88, { lean: 0.07 }); w(44, -14, 18, 108); w(18, -4, 9, 40); w(3, -26, 22, 98, { lean: 0.03, chips: 0, ry: 1 }); w(-46, -1, 6, 12);
    fall(S.at(794, f - 12, 12), 0, 0, 0, 12, 97.4); const q = S.at(794, f - 12, 12); rock(q, 0, -10, 0, 10, 97.6, { lean: 0.02, chips: 0, seed: seed + 71 }); spring(q, 0, 0.7, 98, 12, 15, seed); pool(S, 797, f + 1, 27, seed);
    const b = S.at(794, f - 7, 6, 0); for (let i = 0; i < 11; i++) { const a = Math.PI * (i / 10), q = Math.PI * ((i + 1) / 10); if (i < 10) beam(b, [-19 * Math.cos(a), 0, 38 + 15 * Math.sin(a)], [-19 * Math.cos(q), 0, 38 + 15 * Math.sin(q)], 4, 8, { mat: "t3carve", tone: i % 2 ? 0.4 : 0 }); }
    for (const s of [-1, 1]) { b.box(s * 21, 0, 0, 8, 7.4, 55, { mat: "t3wall", ivy: 0.1 }); b.box(s * 21, 0, 36, 9.4, 8.8, 2, { mat: "t3carve", top: "t3carve" }); } b.box(0, 0, 54.4, 56, 9, 2.6, { mat: "t3wall", top: "flags" }); b.merlons(0, 0, 57, 56, 9, { pal: "t3carv", sides: "ns", mw: 3.4, gap: 3 });
    for (const [x, y, h] of [[-30, -10, 24], [-37, -4, 18], [44, -14, 30], [32, -10, 24], [-19, -22, 28]]) { const z = { "-30": 66, "-37": 34, 44: 108, 32: 88, "-19": 82 }[x]; pine(S.at(792 + x, f + y, 0), 0, 0, z - 1, h, seed + x); } pine(S.at(781, f - 31), 0, 0, 97, 19, seed); pine(S.at(812, f - 27), 0, 0, 97, 14, seed + 1);
  } else if (kind === "citadel") {                                                                                         // where the gate stands too near the board's top for its spires, they crown this crag
    w(-34, -8, 14, 34); w(-24, -20, 17, 62); w(-6, -16, 18, 50); w(12, -22, 20, 70); w(34, -10, 18, 58); w(44, -18, 18, 76); w(-44, -2, 8, 16); w(6, -4, 9, 26);
    const K = (x, z, y = 0) => C.at(x, y).p(0, 0, z);
    spire(C, 20, -20, 70, 16, 42, 42, { deep: 99, feat: [win(-10, 0, 20, 4, 12), win(24, 0, 20, 4, 12), win(58, 0, 20, 4, 12), win(24, 0, 2, 3, 8)] }); spire(C, -16, -16, 60, 9.6, 34, 30, { deep: 99, feat: [win(6, 0, 19, 3, 8), win(50, 0, 19, 3, 8)] }); spire(C, 3, -8, 48, 6, 30, 21, { deep: 99, feat: [win(20, 0, 17, 2.2, 6)] }); spire(C, 40, -6, 58, 7.6, 28, 25, { deep: 99, feat: [win(20, 0, 15, 2.6, 7)] });
    { const q = S.at(783, f - 1, 14); fall(q, 0, 0, 0, 9, 45.4); rock(q, 0, -9, 0, 9, 45.6, { lean: 0.02, chips: 0, seed: seed + 71 }); spring(q, 0, 0.7, 46, 9, 9, seed); } w(-7, -5, 11, 46, { chips: 0, lean: 0.03 }); pool(S, 785, f + 9, 22, seed); if (I.tier < 3) I.flags.push([...C.p(20, -20, 160), "standard"]); if (I.tier < 1) I.flags.push([...C.p(-16, -16, 130), "pennant"]);
    for (const [x, y, z, h] of [[-34, -8, 33, 26], [-27, -23, 61, 26], [34, -8, 57, 20], [47, -17, 75, 28], [-44, -2, 15, 14]]) pine(S.at(792 + x, f + y), 0, 0, z, h, seed + x);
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
// a fall's source: a spring out of a dark cleft in a rock, a little stream winding between stones to the edge, a rounded lip broken by rocks and foam. (x, y) = the lip, z = the turf's height, w = the fall's width, L = the stream's length
MATS.t3foam = (c) => ["t3fall", rnd(c.W[0] >> 1, c.W[1] >> 1, 45) > 0.35 ? 3 : 0];
const spring = (g, x, y, z, w, L, s) => {
  const W = { mat: "t3pool", top: "t3pool", rad: 40, nolight: 1, noline: 1, notuft: 1, noshadow: 1 }, F = { mat: "t3foam", top: "t3foam", nolight: 1, noline: 1, notuft: 1, noshadow: 1 }, at = (k) => x + Math.sin(k * 3.4 + s) * 2.2 * k * (1 - k * 0.35) * 1.6, n = Math.round(L / 1.2), X = at(1), Y = y - L;
  for (let i = 0; i <= n; i++) { const k = i / n; const r = (w / 2) * (0.96 - k * 0.42); g.cyl(at(k), Math.min(y - r * 0.92, y - 1 - k * (L - 1)), z - 1, r, 1.5, W); }
  g.ball(x, y - 0.6, z - 1.2, w / 2, 2, 2.2, { ...F, mat: "t3fall" }); for (const [u, r] of [[-0.4, 1.3], [-0.12, 0.8], [0.14, 1.1], [0.42, 1.4]]) g.ball(x + u * w, y + 0.6, z - 0.4, r * 1.3, 1.2, r, F);
  for (const [u, r] of [[-0.2, 1.5], [0.3, 1.1]]) rock(g, x + u * w, y - 0.9, z - 1, r, 2.6, { chips: 1, bare: 1, seed: s + 5 + r * 10, notuft: 1 });
  for (let i = 0; i < n + 2; i++) for (const e of [-1, 1]) { const k = i / (n + 1), r = 1 + rnd(s, i, e + 3) * 1.1; if (rnd(s, i, e + 7) < 0.25) continue; rock(g, at(k) + e * ((w / 2) * (1 - k * 0.42) + 0.6 + rnd(s, i, e) * 0.7), y - 0.6 - k * (L - 1), z - 0.6, r, 1.4 + rnd(s, i, e + 5) * 1.6, { chips: 1, bare: rnd(s, i, e + 9) > 0.3 ? 1 : 0, drip: 0.8, seed: s * 7 + i * 13 + e, notuft: 1 }); }
  g.box(X, Y - 3.5, z - 1, w * 0.95 + 3, 7, 11, { mat: "t3rock", top: "t3rock", bare: 0, whole: 1, notuft: 1, seed: s + 3, pal: "t3rock", feat: [{ on: "s", u: 0, v: 0.6, w: w * 0.72, h: 8, kind: "dark", arch: "point", deep: 4, frame: 0 }] });                            // the cleft
  rock(g, X - w * 0.5 - 2.6, Y - 2.4, z - 1, 4.2, 10, { seed: s + 21 }); rock(g, X + w * 0.5 + 2.8, Y - 2.6, z - 1, 4.4, 13, { seed: s + 33 }); rock(g, X - 0.6, Y - 5, z + 7, 6.4, 7.5, { seed: s + 47, drip: 3 }); g.ball(X, Y + 0.6, z + 0.8, w * 0.3, 1.2, 0.9, F);
  const a = g.p(X, Y, z), b = g.p(x, y, z); WETS.push([Math.min(a[0], b[0]) - w, a[1] - 3, Math.max(a[0], b[0]) + w, b[1] + 1, [0, 0, 0]]);
};
const litOf = (P) => { const w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((q) => parseInt(DAY.col.slice(q, q + 2), 16) / 255) : [1, 1, 1]; return P.map((c, t) => { const o = new Uint8ClampedArray(3); c.forEach((v, m) => (o[m] = Math.min(255, t ? v * (1 + (sun[m] - 1) * 0.3 * w) : v))); return o; }); };
const water = (c, wets, ya) => {
  const WET = []; const src = c.canvas, F = litOf(PAL.t3fall), P = litOf(PAL.t3pool), key = (q) => (q[0] << 16) | (q[1] << 8) | q[2], fk = new Map(F.slice(1).map((q, i) => [key(q), i + 1])), pk = new Map(P.slice(1).map((q, i) => [key(q), i + 1])), k2 = src.getContext("2d");
  wets.forEach(([x0, y0, x1, y1, pl], n) => {
    const X = Math.max(0, Math.floor((x0 - LEFT) * 2)), Y = Math.max(0, Math.floor((y0 - ya) * 2)), w = Math.min(src.width, Math.ceil((x1 - LEFT) * 2)) - X, h = Math.min(src.height, Math.ceil((y1 - ya) * 2)) - Y; if (w < 4 || h < 4) return;
    const d = k2.getImageData(X, Y, w, h).data, cv = document.createElement("canvas"); cv.width = w; cv.height = h * FALLS; const x = cv.getContext("2d"), im = x.createImageData(w, h * FALLS), o = im.data;
    for (let f = 0; f < FALLS; f++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = (j * w + i) * 4; if (!d[q + 3]) continue; const kk = key([d[q], d[q + 1], d[q + 2]]), t0 = pl ? pk.get(kk) : fk.get(kk); if (t0 === undefined) continue; let t, C;
      if (pl) { C = P; const dx = (i + X) / 2 + LEFT - pl[0], dy = ((j + Y) / 2 + ya - pl[1]) * 2, r = Math.hypot(dx, dy), ph = f / FALLS; t = t0; const ring = mod(r / 9 - ph, 1); if (r < pl[2]) { if (r < 5 + 3 * rnd(i >> 1, j, f)) { C = F; t = rnd(i >> 1, j >> 1, f + 7) > 0.4 ? 7 : 5; } else if (ring < 0.13 && rnd(i >> 2, j, 3) > r / pl[2] * 0.7) t = Math.min(7, t0 + 2); else if (ring > 0.9) t = Math.max(2, t0 - 1); } else if (rnd(i >> 2, j >> 1, 9 + n) > 0.965) t = 5 + (f + (i >> 2)) % FALLS % 3; }
      else { C = F; const co = i >> 1, y = mod(j - f * 6, 48), a = rnd(i, Math.floor(y / 12 + rnd(i, 8)) % 4, n), b = rnd(co, Math.floor(y / 6) % 8, n + 40), m = rnd(co, 5, n); t = 5 + (a > 0.62 ? 1.4 : a < 0.24 ? -1.3 : 0) + (b > 0.88 ? 1 : b < 0.1 ? -1 : 0) + (m > 0.7 ? 0.7 : m < 0.28 ? -1.3 : 0); if (j > h - 18 - 5 * rnd(i, f, n)) t += 1.6; t = Math.max(2, Math.min(7, Math.round(t))); }
      const e = ((f * h + j) * w + i) * 4; o[e] = C[t][0]; o[e + 1] = C[t][1]; o[e + 2] = C[t][2]; o[e + 3] = 255; }
    x.putImageData(im, 0, 0); WET.push({ cv, w, h, x: LEFT + X / 2, y: ya + Y / 2, k: n * 3 });
  });
  return WET;
};
const pool = (S, bx, by, r, s) => { const p = S.at(bx, by); p.cyl(0, 0, 0, r, 1.4, { mat: "t3rock", bare: 1, top: "t3pool", rad: r, notuft: 1, nolight: 1 }); const at = WETS.at(-1), fx = (at[0] + at[2]) / 2; WETS.push([bx - r - 2, by - r * S.sn - 3, bx + r + 2, by + r * S.sn + 3, [fx, at[3] - 5, 22]]); for (let i = 0; i < 15; i++) { const a = -0.35 + (i / 14) * 3.9, k = 2.4 + rnd(s, i) * 3.4; rock(p, Math.cos(a) * r, Math.sin(a) * r, 0, k, 1.8 + rnd(s, i, 2) * 3.4, { chips: 1, tilt: 0.1, bare: rnd(s, i, 3) > 0.45 ? 1 : 0, drip: 1 }); } };
export const PLAN = plan, PITCH = 28;
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle3({ pitch: PITCH, plan, x0: LEFT });
