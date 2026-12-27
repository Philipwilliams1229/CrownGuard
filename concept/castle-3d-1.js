// ============ TAKE 1: THE CROWN CITADEL (concept, 2026-12-27; built with castle-3d-kit.js, 0 generations) ============
// The storybook royal castle: white-gold stone and royal blue spires climbing a green rocky hill. Laid out from the road's end (gy):
//   the GATE always stands on the road; the KEEP stands on the hill behind it (up the screen), or, where the road ends too near the board's top for it to show, on the hill south of the gate, and the
//   great HALL takes the other hill. The garden BASTION stands before the southern hill; past them the green crags run on with trees and lone watch spires, by seeded chunks.
import { makeCastle3, MATS, PAL, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { DAY } from "/src/data/sun.js";
import { inSea, onSand, inRiver } from "/src/data/terrain.js";
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
PAL.t1stone = hx("271b30 574560 86707f b59c93 d9c6a6 f0e2c0 fbf4df fffef6");
PAL.t1rock = hx("1d1a20 3e3a40 5f5a5c 827b74 a59c8a c2b89d dad1b5 efe8d0");
PAL.t1blue = hx("0a1034 142064 1c3692 2650bc 3570dc 5593ee 8abcf8 c4e2ff");
PAL.t1frame = PAL.t1stone.map((_, i) => PAL.t1stone[Math.max(0, i - 2)]);   // window jambs: the same stone two steps deeper
PAL.t1fall = hx("0a2436 114a6a 1a719a 2f9fbf 57c5d6 96e3e2 d3f7f0 fcfffd");  // only running water wears these colours (the live water finds its pixels by them)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (t) => t * t * (3 - 2 * t);

// ---- surfaces ---- calm coursed ashlar: the joints show in drifts and rest between them
let HURT = 0;   // 0..3: soot creeps over the walls
MATS.t1slate = (c) => MATS.slate(c);
MATS.t1wall = (c) => {
  const h = c.o.sh ?? 3.4, w = c.o.sw ?? 6.4, row = Math.floor(c.v / h), fv = c.v - row * h, U = c.u + (row % 2) * w * 0.5 + (rnd(row, c.seed, 5) - 0.5) * w * 0.4, k = Math.floor(U / w), fu = U - k * w, r = rnd(k, row, c.seed), show = lump(c.u + c.seed * 3.1, c.v * 1.2, 7, 31);
  let t = r < 0.1 ? -0.8 : r > 0.93 ? 0.6 : 0;
  if (show > 0.44) { if (fv < c.pv) t -= 1; else if (fu < c.pu) t -= 1; else if (fv >= h - c.pv && r > 0.5) t += 0.6; } else if (fv < c.pv && r > 0.35) t -= 0.6;
  if (c.v < 3.2) t -= 0.5;
  if (HURT) { const q = lump(c.W[0], c.W[1] * 0.55, 34, 90) * 0.8 + lump(c.W[0], c.W[1], 6, 91) * 0.2; if (q > 0.8 - 0.07 * HURT) t -= q > 0.87 - 0.07 * HURT ? 2 : 1; }
  const m = lump(c.W[0], c.W[1], 6, 61) * 0.7 + rnd(c.W[0], c.W[1], 62) * 0.3; if (m < (c.o.moss ?? 0) * (c.v < 6 ? 1.9 : 1)) return ["moss", t + (rnd(c.W[0] >> 1, c.W[1], 8) < 0.35 ? 1 : 0)];
  return [c.o.pal || "t1stone", t];
};
MATS.t1flag = (c) => { const h = 4.6, w = 6, row = Math.floor(c.v / h), fv = c.v - row * h, U = c.u + (row % 2) * 3, k = Math.floor(U / w), r = rnd(k, row, c.seed); return ["t1stone", (fv < c.pv || U - k * w < c.pu ? -1.6 : r < 0.3 ? -1 : -0.4)]; };
const SN = Math.sin(32 * Math.PI / 180);
const RUN = { x: 0, y0: 1, y1: 0 };   // where the spring runs down the hill (board units, set by the plan)
MATS.t1hill = (c) => {
  { const by = c.y * SN; if (by > RUN.y0 && by < RUN.y1) { const cx = RUN.x + (by - RUN.y0) * 0.17 + Math.sin((by - RUN.y0) * 0.33) * 1.3, w = 2.6 + (by - RUN.y0) * 0.09 + (rnd(Math.round(c.z * 1.4), 3, 66) - 0.5) * 1.3, e = Math.abs(c.x - cx); if (e < w) return ["t1fall", c.n[2] < 0.6 ? (e > w - 0.7 ? 0 : 2) : -1]; if (e < w + 0.9) return ["t1rock", e < w + 0.5 ? -1.4 : 0.6]; } }
  const a = lump(c.x * 2 + c.z, c.y * 1.1 + c.z * 2, 9, 71), b = lump(c.x * 2.4, c.z * 2.6 + c.y, 3.4, 72), g = c.n[2];
  if (g > 0.66 || (g > 0.42 && a > 0.62)) { const b2 = rnd(c.W[0], c.W[1], 47), q = lump(c.W[0], c.W[1], 13, 46); if (b2 < 0.006) return [b2 < 0.002 ? "gold" : b2 < 0.004 ? "snow" : "rose", 3]; return ["grass", (q > 0.64 ? 0.7 : q < 0.32 ? -0.7 : 0) - 0.7 + (b2 > 0.96 ? 1 : b2 < 0.06 ? -1 : 0)]; }
  if (c.n[0] < -0.45 && c.x < 775) return ["t1rock", (a > 0.66 ? 0.8 : a < 0.3 ? -0.8 : 0) + (Math.abs(b - 0.5) < 0.012 ? -1.4 : 0)];   // west cliffs: broad plain planes
  const st = mod(c.z + a * 5, 4.4), k = a * 0.5 + b * 0.5; return ["t1rock", (st < 0.55 ? -1.6 : st > 3.7 ? 0.8 : 0) + (k > 0.6 ? 0.8 : k < 0.38 ? -1 : 0) + 0.3];
};
MATS.t1gold = (c) => ["gold", lump(c.u * 3, c.v * 3, 2, 57) > 0.7 ? 1 : 0.4];
MATS.t1trim = (c) => ["t1stone", 0.7];
MATS.t1spout = () => ["t1fall", 1.4];
MATS.t1pool = (c) => ["t1fall", -1.6];
// a stone gable with a round gilt light in it; a royal banner with a plain gold crown
MATS.t1gable = (c) => { const q = Math.hypot(c.u, c.v - 9); if (q < 2.5) return ["glass", q > 1.1 && q < 1.6 ? -1.5 : 3]; if (q < 3.5) return ["gold", 0.4]; return MATS.t1wall({ ...c, o: { sw: 7.4, sh: 3.8, pal: "t1stone" } }); };
MATS.t1cloth = (c) => { const L = c.len || 8, H = c.high || 14, a = Math.abs(c.u) / (L / 2), cut = L * 0.42 * (1 - a), e = L / 2 - Math.abs(c.u); if (c.v < cut) return null; if (e < 0.8 || c.v < cut + 1.1) return ["gold", -0.2]; const y = c.v - H * 0.5, k = Math.abs(Math.round(c.u / (L * 0.13))); if (k < 3 && y > 0 && y < [4.2, 2, 3.6][k]) return ["gold", y < 0.8 ? -0.6 : 1.2]; const f = Math.sin(c.u * 1.7 + 1); return ["t1blue", f > 0.6 ? 0.7 : f < -0.6 ? -0.8 : 0]; };
MATS.t1dome = (c) => { const an = Math.atan2(c.n[0], c.n[1]), q = mod(an * 12 / (2 * Math.PI), 1); return q < 0.13 ? ["gold", 0] : ["t1blue", mod(c.z, 2.6) < 0.55 ? -1.4 : 0]; };
MATS.t1yard = (c) => { const q = Math.hypot(c.u, c.v) / 25; if (rnd(Math.floor(c.u / 4), Math.floor(c.v / 3.6), 12) < (q - 0.62) * 2.6) return null; return ["t1stone", MATS.t1flag({ ...c, seed: 3 })[1] - 0.8]; };
MATS.t1rock2 = (c) => ["t1rock", 1];
MATS.t1step = (c) => ["t1stone", 0.4];
MATS.t1void = () => null;
// the bastion's court: a gilt and blue compass laid in the flags
MATS.t1court = (c) => { const q = Math.hypot(c.u, c.v), an = Math.atan2(c.v, c.u) + 0.39, k = mod(an * 8 / (2 * Math.PI), 1), pt = Math.abs(k - 0.5) * 2, R = 5 + 9 * pt ** 2.2; if (q < 2.4) return ["gold", 0.4]; if (q < R) return k < 0.5 ? ["t1blue", 0.2] : ["t1blue", -1]; if (Math.abs(q - 15.6) < 0.7) return ["gold", 0]; if (q < 16.8 && q > 14.4) return ["t1blue", -0.6]; return MATS.t1flag(c); };
const ST = { mat: "t1wall", pal: "t1stone", top: "t1flag" }, TR = { mat: "t1trim", pal: "t1stone", top: "t1trim" }, GO = { mat: "t1gold", top: "t1gold" }, BL = { mat: "t1slate", pal: "t1blue" }, CR = { mat: "t1trim", top: "t1trim", pal: "t1stone" };
const box = (f, x, y, z, w, d, h, o) => f.box(x, y, z, w, d, h, { ...ST, ...o });
const cyl = (f, x, y, z, r, h, o) => f.cyl(x, y, z, r, h, { ...ST, ...o });
const oct = (f, x, y, z, r, h, o) => f.ngon(x, y, z, r, h, 8, { ...ST, turn: 22.5, ...o });
const win = (on, v, w = 2.6, h = 6, o = {}) => ({ on, v, w, h, kind: "window", arch: "point", frame: w > 2 ? 0.9 : 0.55, fpal: "t1frame", deep: 0.9, ...o });

// ---- the parts ---- every spire is noted (ROOFS) for the damage
let ROOFS = [];
const finial = (f, x, y, z, k = 1) => { f.cyl(x, y, z - 1.6 * k, 0.8 * k, 2.6 * k, GO); f.ball(x, y, z + 1.7 * k, 1.35 * k, 1.35 * k, 1.35 * k, { mat: "t1gold" }); f.cyl(x, y, z + 2.6 * k, 0.45, 3.4 * k, { ...GO, r2: 0.2 }); };
// a spire: moulded eave, gilt rim, bell-cast slates, dormers at the given angles, a gold finial
const spire = (f, x, y, z, r, rise, o = {}) => {
  f.cyl(x, y, z - 1, r - 0.6, 1.2, TR); f.cyl(x, y, z + 0.1, r + 0.15, 0.7, GO); f.cone(x, y, z + 0.7, r, rise, { ...BL, flare: 1, th: r > 7 ? 2.6 : 2.1, tw: r > 7 ? 2.8 : 2.2 });
  for (const a of o.dorm || []) { const d = f.at(x, y, z, a), dz = rise * 0.17, q = r * 0.5; d.box(0, q, dz, 3, 3.4, 3.6, { ...ST, mat: "t1trim", feat: [{ on: "s", v: 0.6, w: 1.5, h: 2.7, kind: "window", arch: true, frame: 0, deep: 0.4 }] }); d.at(0, q, dz + 3.6, 90).gable(0, 0, 0, 4.4, 4.2, 2.8, { ...BL, gmat: "t1trim", pal: "t1blue" }); }
  ROOFS.push({ f, x, y, z, r, rise, tag: o.tag }); finial(f, x, y, z + 0.7 + rise - 1, r > 7 ? 1.2 : r > 4.5 ? 0.95 : 0.7);
};
// a round tower: battered foot, string courses, windows, corbelled gallery with battlements or a plain moulded head, then its spire
const tower = (f, x, y, z, r, h, o = {}) => {
  const { rise = r * 4, gal = 0, wins = [], strings = [0.42], foot = 5, dorm, body = cyl, gilt = 1 } = o;
  if (foot) f.cyl(x, y, z, r + 1.5, foot, { ...ST, r2: r + 0.1, moss: 0.16 });
  body(f, x, y, z, r, h, { moss: o.moss ?? 0.05, feat: wins }); for (const s of strings) f.cyl(x, y, z + h * s, r + 0.55, 0.9, TR);
  if (gal) { f.corbels(x, y, z + h - 2, r, CR); cyl(f, x, y, z + h, r + gal, 2.4); f.ring(x, y, z + h + 2.4, r + gal, { ...CR, mh: 3.2, t: 1.4, mw: 2.6, n: Math.round((r + gal) * 1.35) }); cyl(f, x, y, z + h + 2.4, r - 0.8, 6, { feat: (o.up || [20, 80, -40]).map((a) => win(a, 1.4, 1.5, 3.6, { frame: 0.4, deep: 0.5 })) }); if (rise) spire(f, x, y, z + h + 8.4, r + 0.6, rise, { dorm }); }
  else { f.cyl(x, y, z + h - 1.4, r + 0.6, 1.6, gilt ? GO : TR); if (rise) spire(f, x, y, z + h + 0.6, r + 1.7, rise, { dorm }); }
};
// a little turret hung on a corner
const bart = (f, x, y, z, r, h, rise, o = {}) => { f.cyl(x, y, z - r * 1.7, 0.4, r * 1.7, { ...ST, r2: r, mat: "t1trim" }); f.cyl(x, y, z - 0.2, r + 0.4, 0.8, GO); cyl(f, x, y, z, r, h, { feat: (o.on || [35]).map((a) => win(a, h * 0.4, 1.3, 3.2, { frame: 0.4, deep: 0.5 })) }); spire(f, x, y, z + h, r + 1, rise); };
const banner = (f, x, y, z, w, h, o = {}) => { f.box(x, y + 0.2, z + h, w + 1.6, 0.9, 0.8, GO); f.box(x, y, z, w, 0.5, h, { mat: "t1cloth", ...o }); };
const bush = (f, x, y, z, r) => { f.ball(x, y, z + r * 0.6, r, r, r * 0.9); f.ball(x + r * 0.8, y + r * 0.3, z + r * 0.4, r * 0.7, r * 0.7, r * 0.6); };

// a wizard's tower: slim, open-topped, a gilt rail of merlons
const wiz = (w, r, h) => { tower(w, 0, 0, 0, r, h, { rise: 0, gilt: 0, foot: 6, strings: [0.34, 0.7], wins: [win(40, h * 0.5, 2.2, 5.6), win(-5, h * 0.24, 1.6, 4.6)] }); w.corbels(0, 0, h - 2, r, CR); cyl(w, 0, 0, h, r + 2, 2.4); w.cyl(0, 0, h + 0.6, r + 2.3, 0.8, GO); w.ring(0, 0, h + 2.4, r + 2, { ...CR, mh: 3.4, t: 1.4, mw: 2.6, n: 11 }); };
// a stair straight up the hill between low walls, a lantern post at its foot and its head
const stair = (S, bx, b0, b1, z0, z1, w = 11) => { const L = (b0 - b1) / S.sn, n = Math.round((z1 - z0) / 1.5), f = S.at(bx, b0, 0, z0), d = L / n; for (let i = 0; i < n; i++) { const y = -(i + 0.5) * d, z = (i + 1) * 1.5; f.box(0, y, z - 6, w, d + 0.05, 6, { ...TR, top: "t1step" }); if (i % 3 === 1) for (const s of [-1, 1]) f.box(s * (w / 2 + 0.9), y, z - 8, 1.8, d * 3.05, 10.4, { ...ST, top: "t1trim" }); } for (const [y, z] of [[0.5, 0], [-L - 0.5, z1 - z0]]) for (const s of [-1, 1]) { f.box(s * (w / 2 + 0.9), y, z - 6, 2.8, 2.8, 12, ST); f.ball(s * (w / 2 + 0.9), y, z + 7.2, 1.3, 1.3, 1.4, { mat: "t1gold" }); } };
// THE GATE: a pointed arch 21 wide between two unequal round towers, turned to the road
const gate = (S, gy) => {
  const g = S.at(768, gy + 9, 42), W = [];
  box(g, 0, 0, 0, 34, 20, 42, { moss: 0.05, feat: [{ on: "s", u: 0, v: 0, w: 21, h: 28, kind: "gate", arch: "point", deep: 8, frame: 2.2, grid: 2.6, up: 17 }] });
  box(g, 0, 10.4, 31.6, 27, 1, 1, GO); g.corbels(0, 0, 40, [30, 20], CR); box(g, 0, 0, 42, 33, 23, 2.2); g.merlons(0, 0, 44.2, 33, 23, { ...CR, sides: "s", mh: 4.4, mw: 3.6, gap: 2.4 });
  banner(g, 0, 11.4, 27.5, 7, 12, { tail: 2.6 });
  tower(g, -22.5, 3, 0, 9.4, 54, { gal: 1.8, rise: 34, foot: 6, strings: [0.36, 0.68], wins: [win(50, 40), win(5, 40), win(42, 24, 1.5, 6, { kind: "slit" })], dorm: [30], up: [10, 60, -40] });
  tower(g, 22.5, 3, 0, 10.4, 58, { gal: 2, rise: 40, foot: 6, strings: [0.34, 0.66], wins: [win(40, 42), win(-10, 42), win(20, 25, 1.5, 6, { kind: "slit" }), win(-40, 30, 1.5, 6, { kind: "slit" })], dorm: [35, -30], up: [20, 70, -30] });
  banner(g.at(22.5, 3, 0, -20), 0, 10.9, 28, 5, 13);
  return g;
};
// THE KEEP: a square body with a rose window and four corner towers, an eight-sided tower through its roof, one soaring spire
const keep = (S, A, z) => {
  const k = S.at(805, A, 36, z - 2), T = S.at(805, A, 0, z - 2);
  tower(T, 22, -26, 0, 7.4, 84, { rise: 36, gal: 1.6, strings: [0.3, 0.6, 0.85], wins: [win(30, 60), win(-20, 74, 2, 5), win(20, 40)], dorm: [20] });
  tower(T, -30, -30, -10, 5.4, 88, { rise: 32, strings: [0.5, 0.8], wins: [win(30, 60, 2, 5), win(5, 76, 2, 5)] });
  box(k, 0, 0, 0, 41, 33, 5, { moss: 0.15 }); 
  box(k, 0, 0, 0, 36, 28, 44, { sw: 7.4, sh: 3.8, feat: [{ on: "s", u: 0, v: 24, w: 12.5, h: 12.5, kind: "rose", frame: 1.5, fpal: "gold", deep: 1 }, win("s", 7, 3, 11, { u: -4.2 }), win("s", 7, 3, 11, { u: 0 }), win("s", 7, 3, 11, { u: 4.2 }), { on: "e", u: 0, v: 3, w: 6, h: 11, kind: "door", arch: "point", frame: 1.4, fpal: "gold" }, win("e", 20, 3.4, 14)] });
  box(k, 0, 0, 20.4, 37.2, 29.2, 1, TR); box(k, 0, 0, 40.4, 37, 29, 0.9, GO); k.corbels(0, 0, 42, [36, 28], CR); box(k, 0, 0, 44, 39.5, 31.5, 2.4); k.merlons(0, 0, 46.4, 39.5, 31.5, { ...CR, mh: 4 });
  for (const y of [-5.6, 5.6]) { box(k, 19, y, 0, 3, 2.2, 32); k.at(19, y, 32, 0).hip(0, 0, 0, 3.4, 2.6, 4, { ...TR, mat: "t1trim" }); }
  banner(k, -11.4, 14.6, 23, 5.4, 15); banner(k, 11.4, 14.6, 23, 5.4, 15);
  k.hip(0, 0, 46.4, 33, 25, 22, { ...BL, ridge: 12 });
  oct(k, 0, 0, 44, 11, 40, { feat: [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [win(i, 24, 2.8, 10)]) }); k.ngon(0, 0, 65, 11.8, 1, 8, { ...TR, turn: 22.5 }); k.ngon(0, 0, 81, 11.6, 0.9, 8, { ...GO, turn: 22.5 });
  k.corbels(0, 0, 82, 11, CR); cyl(k, 0, 0, 84, 13.8, 2.6); k.ring(0, 0, 86.6, 13.8, { ...CR, mh: 3.8, t: 1.6, mw: 3, n: 17 }); cyl(k, 0, 0, 86.6, 9, 10, { feat: [10, 60, -40, 110].map((a) => win(a, 2, 2.2, 6)) });
  spire(k, 0, 0, 97, 11.8, 54, { tag: "keep", dorm: [40, -25] });
  for (const [x, y, r, h, rise, gal, on] of [[-18, -14, 5, 74, 30, 0, [30, 0]], [18, -14, 5.6, 62, 30, 1.4, [-30, 20]], [-18, 14, 5.8, 56, 30, 1.4, [40, 0]], [18, 14, 5.4, 40, 26, 0, [30, -30]]]) tower(k, x, y, 0, r, h, { rise, gal, foot: 5, strings: [0.45], wins: on.flatMap((a, i) => [win(a, h * 0.55 + i * 5, 1.9, 4.6)]) });
  const lk = S.at(774, A + 1, 0, z - 8); wiz(lk, 7.6, 52);   // the lookout: open-topped, a bowman on its floor
  stair(S, 822, A + 34, A + 9, 0, z);
  return { k, lk, tip2: T.p(22, -26, 84 + 8.4 + 36 + 4), tip: k.p(0, 0, 97 + 54 + 5) };
};
// THE GREAT HALL: a long steep roof, a rose window over its doors, buttresses down its side, and the queen's tower
const hall = (S, A, z) => {
  const k = S.at(806, A, 40, z - 2), T = S.at(806, A, 0, z - 2), h = k.at(0, 0, 0, 90), W = 29, H = 32, L = 46;   // h: x runs out of the gable toward us (down-left), y across
  tower(T, 25, -30, 0, 7.6, 48, { rise: 34, gal: 1.8, strings: [0.35, 0.7], wins: [win(25, 34), win(-20, 22, 2, 5)], dorm: [20] });
  tower(T, -12, -34, 0, 5.4, 58, { rise: 30, strings: [0.5, 0.8], wins: [win(30, 44, 2, 5)] });
  h.box(0, 0, 0, L + 5, W + 5, 4, { ...ST, moss: 0.15 });
  h.box(0, 0, 0, L, W, H, { ...ST, sw: 7.4, sh: 3.8, feat: [{ on: "e", u: 0, v: 18.5, w: 12.5, h: 12.5, kind: "rose", frame: 1.5, fpal: "gold", deep: 1 }, { on: "e", u: 0, v: 3.8, w: 8, h: 12, kind: "door", arch: "point", frame: 1.7, fpal: "gold" }, ...[-16, -5.4, 5.4, 16].map((u) => win("n", 10, 3.4, 15, { u }))] });
  h.box(0, 0, H - 1, L + 1, W + 1, 1.2, GO); h.gable(0, 0, H + 0.2, L + 2, W + 3, 30, { ...BL, gmat: "t1gable", th: 2.6, tw: 2.8 });
  for (const x of [-21, -10.7, 0, 10.7]) { h.box(x, -W / 2 - 2, 0, 2.2, 4.6, 20, ST); h.at(x, -W / 2 - 2, 20, 0).hip(0, 0, 0, 2.6, 5, 5, TR); }
  h.box(0, 0, H + 29.4, L + 2.4, 0.9, 1.3, GO); for (const x of [-12, 4]) { const d = h.at(x, -9.5, H + 8, 180); d.box(0, 0, 0, 4.4, 6, 5, { ...TR, feat: [{ on: "s", v: 0.8, w: 2.2, h: 3.8, kind: "window", arch: true, frame: 0, deep: 0.4 }] }); d.at(0, 0, 5, 90).gable(0, 0, 0, 7, 6, 4, { ...BL, gmat: "t1trim" }); }
  tower(h, L / 2 - 0.5, 14.5, 0, 4.8, 46, { rise: 28, foot: 5, wins: [win(60, 34, 1.7, 4.4), win(25, 22, 1.7, 4.4)] }); tower(h, L / 2 - 0.5, -14.5, 0, 4.8, 40, { rise: 26, foot: 5, wins: [win(40, 28, 1.7, 4.4), win(0, 18, 1.7, 4.4)] });
  h.box(L / 2 + 3, 0, 0, 8, 13, 2, TR); h.box(L / 2 + 5, 0, 0, 9, 16, 1, TR);
  h.cyl(-8, 0, H + 26, 3.2, 9, TR); spire(h, -8, 0, H + 35, 4.2, 22);
  return { k, tip: h.p(-8, 0, H + 35 + 22 + 3) };
};
// a round open-topped bastion for a ballista
const drum = (S, bx, by, z, r, h, o = {}) => { const f = S.at(bx, by, 0, z); f.cyl(0, 0, 0, r + 2, 6, { ...ST, r2: r + 0.1, moss: 0.2 }); cyl(f, 0, 0, 0, r, h, { sw: 7, sh: 3.8, moss: 0.08, feat: (o.on || [40, 0]).map((a, i) => win(a, h * 0.42, 2.2, 6)) }); f.cyl(0, 0, h * 0.3, r + 0.6, 1, TR); f.cyl(0, 0, h - 3.6, r + 0.4, 0.8, GO); f.corbels(0, 0, h - 2, r, CR); cyl(f, 0, 0, h, r + 2, 2.6); f.ring(0, 0, h + 2.6, r + 2, { ...CR, mh: 4.2, t: 1.8, mw: 3.4 }); return f; };
// THE GARDEN BASTION: a square terrace seen on its corner, turrets on its corners, a fountain and clipped trees on top
const bastion = (S, A, z = 26, side = 60) => {
  const k = S.at(800, A, 45), s = side, n = (on) => [-23, 0, 23].map((u) => ({ on, u, v: 5, w: 6.5, h: 13, kind: "blind", arch: "point", frame: 1, deep: 1.4 }));
  box(k, 0, 0, 0, s + 4, s + 4, 4, { moss: 0.24 }); box(k, 0, 0, 0, s, s, z, { sw: 7.4, sh: 3.8, moss: 0.09, feat: [...n("s"), ...n("e")] }); box(k, 0, 0, z - 4.4, s + 1, s + 1, 0.9, GO); k.corbels(0, 0, z - 2, [s, s], CR); box(k, 0, 0, z, s + 3, s + 3, 2.4, { top: "t1court" }); k.merlons(0, 0, z + 2.4, s + 3, s + 3, { ...CR, sides: "sew", mh: 4 });
  const e = s / 2 + 1; for (const [x, y, r, h, rise] of [[-e, e, 4.6, 13, 20], [e, e, 5, 8, 15], [e, -e, 4.6, 15, 22]]) bart(k, x, y, z - 4, r, h, rise, { on: [40, -10] });
  for (const u of [-13.4, 13.4]) for (const a of [0, -90]) banner(k.at(0, 0, 0, a), u, e + 0.8, 5.5, 7.4, 17);
  return { k, top: z + 2.4, flat: S.at(800, A, 0, z + 2.4) };
};

const T7 = "/art/maps/greenwood/round1/tone7/tries/", IMG = {}, load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
await Promise.all(["oakA", "oakB", "pine"].flatMap((k) => [0, 1, 2, 3].map(async (i) => { (IMG[k] = IMG[k] || [])[i] = await load(`${T7}${k}/${i}.png`); })));
// a tree standing at (bx, by) on ground z high: its picture gets that much empty foot, so it sorts by where it stands; a hidden ball throws its shadow
const tree = (S, kind, i, bx, by, z) => {
  const im = IMG[kind]?.[i % 4]; if (!im) return; const p = Math.round(z * S.cs * 2), c = document.createElement("canvas"); c.width = im.width; c.height = im.height + p; const x = c.getContext("2d"); x.drawImage(im, 0, 0); S.sprite(c, bx, by, { flip: rnd(i, Math.round(by), 3) > 0.5, sink: 10 });
  const f = S.at(bx, by, 0, z), V = { mat: "t1void", top: "t1void", notuft: true }; if (DAY.on && DAY.elev < 0.5) { kind === "pine" ? f.cyl(0, 0, 0, 13, 54, { ...V, r2: 1 }) : (f.cyl(0, 0, 0, 3, 26, V), f.ball(0, 0, 36, 20, 18, 15, V)); return; }   // a low sun: the whole tree throws it, from the foot up
  f.ball(0, 0, 40, kind === "pine" ? 12 : 22, kind === "pine" ? 12 : 20, 18, { mat: "t1void" });
};

// a palette as the kit lays it under this hour's sun: [in the light, in shade]
const worn = (P) => { const w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((q) => parseInt(DAY.col.slice(q, q + 2), 16) / 255) : [1, 1, 1], b = new Uint8ClampedArray(3), as = (f) => P.map((q) => { q.forEach((v, m) => (b[m] = Math.min(255, f(v, m)))); return [...b]; }); return [as((v, m) => v * (1 + (sun[m] - 1) * 0.3 * w)), as((v, m) => v * (1 - 0.14 * w) + DAY.shade[m] * 0.14 * w)]; };
// running water: every pixel the scene painted in the fall's own colours, repainted in 8 frames (strands sliding down where it drops, slow glints where it lies), so whatever stands before it stays before it
const flow = (I) => {
  const d = I.data, w = I.width, W2 = worn(PAL.t1fall), at = new Map(), L = []; W2.forEach((P, s) => P.forEach((q, i) => at.has(q.join()) || at.set(q.join(), [i, s]))); let a = 1e9, b = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < I.height; y++) for (let x = 280; x < w; x++) { const q = (y * w + x) * 4; if (!d[q + 3] || d[q + 2] < 40) continue; const t = at.get(`${d[q]},${d[q + 1]},${d[q + 2]}`); if (!t || !t[0]) continue; L.push([x, y, ...t]); a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (L.length < 30) return null;
  const f = [...Array(8)].map((_, m) => { const cv = document.createElement("canvas"); cv.width = x1 - a + 1; cv.height = y1 - b + 1; const c = cv.getContext("2d"); for (const [x, y, t, s] of L) { let q; if (t >= 5) { const k = mod(y - m * 3 + Math.floor(rnd(x, 1, 6) * 24), 24); q = (k < 8 ? 7 : k < 15 ? 6 : k < 20 ? 5 : 4); } else { const e = rnd((x + (y % 2) * 3) >> 2, y, 5), k = Math.sin(m * 0.785 + e * 40); q = e < 0.3 && k > 0.35 ? (k > 0.8 ? 6 : 5) : e > 0.85 ? t + 1 : t; } c.fillStyle = `rgb(${W2[s][q]})`; c.fillRect(x - a, y - b, 1, 1); } return cv; });
  return { f, x: 640 + a / 2, y: 0, w: (x1 - a + 1) / 2, h: (y1 - b + 1) / 2, top: b / 2 };
};

const bay = (x, y) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][((y & 3) << 2) | (x & 3)] / 16;
export const PITCH = 32;
export const plan = (S, { gy, tier, ya, yb }) => {
  const up = gy >= 225, KA = up ? gy - 62 : gy + 216, KZ = 34, HA = up ? gy + 132 : gy - 58, HZ = up ? 20 : 16, BA = (up ? HA : KA) + 64;
  // under a low sun its shadow thins out over the field in dithered steps instead of being cut at the painting's edge
  let RR = null; const draw0 = S.render; S.render = () => { const R = RR = draw0(), c = R.shade.getContext("2d"), w = R.shade.width, im = c.getImageData(0, 0, w, R.shade.height), d = im.data; for (let k = 3, i = 0; k < d.length; k += 4, i++) if (d[k]) { const x = i % w, f = (R.x0 + x / 2 - 650) / 78; if (f < 1) d[k] = Math.max(0, Math.round((Math.floor(Math.max(0, f) * 5 + bay(x, Math.floor(i / w))) / 5) * d[k])); } c.putImageData(im, 0, 0); return R; };
  ROOFS = []; HURT = tier;
  // ---- the green hill ---- plateaus [x0, y0, x1, y1, height, fall west, south, north]
  const M = [[776, KA - 24, 860, KA + 6, KZ, 34, 26, 40], [782, HA - 22, 860, HA + 4, HZ, 30, 22, 34]];
  Object.assign(RUN, { x: 799.5, y0: KA + 11, y1: KA + 34 });
  const wet = (x, y) => inSea(Math.min(x, 838), y, 5) || onSand(Math.min(x, 838), y) || inRiver(Math.min(x, 838), y, 6);
  const X0 = 734, RES = 2, Y0 = ya - 20, NX = (852 - X0) * RES, NY = Math.ceil((yb + 80 - Y0) * RES), G = new Float32Array(NX * NY);
  const lo = Math.min(KA, HA, gy) - 60, hi = BA + 24;
  // where the shore reaches the board's edge the hill goes on as a headland, its cliff standing in the surf
  const shore = (y) => inSea(806, Math.min(y, 556), 5) || onSand(806, Math.min(y, 556)), SD = []; for (let j = 0, q = 999; j < NY; j++) { q = shore(Y0 + j / RES) ? 0 : q + 1 / RES; SD[j] = q; } for (let j = NY - 1, q = 999; j >= 0; j--) { q = Math.min(SD[j], q + 1 / RES); SD[j] = q; }
  const WD = []; for (let j = 0, q = 999; j < NY; j++) { q = inRiver(806, Y0 + j / RES, 6) ? 0 : q + 1 / RES; WD[j] = q; } for (let j = NY - 1, q = 999; j >= 0; j--) { q = Math.min(WD[j], q + 1 / RES); WD[j] = q; }
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = X0 + i / RES, y = Y0 + j / RES, wd = WD[j], w = (lump(x, y * 1.4, 13, 21) - 0.5) * 0.7 + (lump(x, y * 1.4, 5, 22) - 0.5) * 0.22; let h = 0; if (inRiver(Math.min(x, 838), y, 6)) continue;
    for (const [a, b, c, d, z, fw, fs, fn] of M) { const dx = x < a ? (a - x) / fw : 0, dy = y < b ? (b - y) / fn : y > d ? (y - d) / fs : 0, e = Math.hypot(dx, dy); if (e < 1.4) h = Math.max(h, z * clamp(1 - e - (e > 0 ? w * Math.min(1, e * 4) : 0))); }
    const far = Math.max(lo - y, y - hi); let calm = 0; if (far > -10) { const q0 = h; h = Math.max(h, clamp((far + 10) / 30) * clamp((x - 752 - 26 * lump(y, 3, 40, 24)) / 30) * (14 + 18 * lump(3, y, 46, 23)) * (1 - w * 0.7) * clamp((wd - 5) / 45)); if (h > q0) calm = 0.62; }
    let sea = 0; const h0 = h; if (SD[j] < 20 && y > BA + 18) h = Math.max(h, clamp((y - BA - 18) / 22) * sm(clamp((20 - SD[j]) / 20)) * (22 + 14 * lump(x, y, 38, 25)) * clamp((x - 735 - 9 * lump(3, y, 11, 26)) / (9 + 14 * lump(y, 4, 17, 27))) * (1 - w * 0.22)); if (h > h0) { sea = 1; calm = 0.12; }
    const L = sea ? 12 : 9, k = Math.floor(h / L), f = h / L - k; G[j * NX + i] = h <= 0 ? 0 : h * calm + (1 - calm) * (k + (f < 0.6 ? f * 0.3 : 0.18 + sm((f - 0.6) / 0.4) * 0.82)) * L; }
  const ground = (x, y) => { const u = (x - X0) * RES, v = (y - Y0) * RES, i = Math.floor(u), j = Math.floor(v); if (i < 0 || j < 0 || i >= NX - 1 || j >= NY - 1) return 0; const a = u - i, b = v - j, k = j * NX + i; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + NX] * (1 - a) + G[k + NX + 1] * a) * b; };
  S.field(X0, Y0, 851, yb + 78, (x, y) => { const h = ground(x, y); return h < 0.35 ? null : h; }, { mat: "t1hill", max: 46 });
  S.at(806, gy - 13, 0).cyl(0, 0, 0, 25, 0.4, { mat: "t1yard", top: "t1yard", noline: true, notuft: true });   // the paved yard between the gate and the stair
  // ---- the castle ----
  const g = gate(S, gy), K = keep(S, KA, KZ), Hh = hall(S, HA, HZ), B = bastion(S, BA);
  const d1 = drum(S, 757, gy - 46, 0, 14.5, 32), d2 = drum(S, 818, gy + 52, 0, 16.5, 34, { on: [40, 5, -35] });
  // curtain from the gate's south tower to the second drum
  { const c = S.at(802, gy + 39, 42); box(c, 0, 0, 0, 38, 7, 26, { moss: 0.1 }); c.corbels(0, 0, 24, [38, 7], CR); box(c, 0, 0, 26, 39, 9, 2); c.merlons(0, 0, 28, 39, 9, { ...CR, sides: "s" }); }
  const dry = ![-14, -4, 4, 12].some((q) => wet(764, gy + 116 + q)), wy = gy + (dry ? 116 : 84), lodge = up || dry;   // a river may run where the tower would stand: it draws in, and the lodge goes
  const w1 = up ? S.at(757, KA - 32, 0, 5) : S.at(764, wy, 0, 0), w2 = S.at(up ? 765 : 753, up ? HA + 13 : KA - 2, 0, up ? 1 : 6); wiz(w1, 7.4, up ? 40 : 38); wiz(w2, 7.4, 40);
  if (!up) { const ex = 810, ey = gy + 57, vx = ex - 764, vy = (ey - wy) / S.sn, L = Math.hypot(vx, vy), c = S.at((764 + ex) / 2, (wy + ey) / 2, Math.atan2(vy, vx) * 180 / Math.PI); box(c, 0, 0, 0, L, 7, 20, { moss: 0.12 }); c.corbels(0, 0, 18, [L, 7], CR); box(c, 0, 0, 20, L, 9, 2); c.merlons(0, 0, 22, L, 9, { ...CR, sides: "ns" }); }
  // the gatekeeper's lodge under the curtain wall
  const lo2 = S.at(764, gy + 53, 34); if (lodge) {
  lo2.box(0, 0, 0, 23, 15, 4, ST); lo2.box(0, 0, 4, 22, 14, 9, { mat: "timber", feat: [{ on: "s", u: 5.5, v: 2.6, w: 3.4, h: 3.8, kind: "window", frame: 0.5, deep: 0.5, fpal: "wood" }] }); lo2.box(-4, 7.2, 0, 5.4, 0.8, 9.4, { ...ST, feat: [{ on: "s", v: 0, w: 3.8, h: 7.6, kind: "door", arch: true, frame: 0, deep: 0.5, pal: "blue" }] }); lo2.gable(0, 0, 13, 26, 18.5, 11, { ...BL, gmat: "timber", th: 2.2 }); box(lo2, 6, -3, 12, 3.6, 3.6, 13); lo2.box(6, -3, 25, 4.6, 4.6, 1, TR);
  for (const [x, y, q] of [[-13.5, 6, 2.2], [12.5, 8, 2.6], [-9.5, 10, 1.6]]) bush(lo2, x, y, 0, q); }
  // ---- the crags beyond ---- trees and lone watch spires by chunks counted from the castle's ends
  const chunk = (n, dir) => { const y0 = dir > 0 ? hi + 72 + n * 62 : lo - 6 - n * 62; if (y0 < ya - 20 || y0 > yb + 90 || [-14, 0, 14].some((q) => inRiver(806, y0 + q, 6))) return; const r = (k) => rnd(n * 9 + k, dir, 101);
    if (n % 3 === (dir > 0 ? 1 : 2)) { const x = 806 + r(1) * 8, f = S.at(x, y0, 0, ground(x, y0) - 2), kind = Math.floor(n / 3) % 3;
      if (kind === 0) tower(f, 0, 0, 0, 6.5, 40 + r(2) * 12, { gal: 1.6, rise: 30, wins: [win(35, 30), win(-10, 20, 2, 5)], dorm: [30], moss: 0.12 });
      else if (kind === 1) {   // a round garden temple: columns under a blue dome
        f.cyl(0, 0, 0, 15, 3, TR); f.cyl(0, 0, 3, 13, 2, TR); cyl(f, 0, 0, 5, 5, 15, { feat: [win(20, 3, 3, 9)] }); for (let q = 0; q < 10; q++) f.at(0, 0, 5, q * 36 + 12).cyl(0, 10.4, 0, 1.3, 15, TR); f.cyl(0, 0, 20, 12.4, 2.4, TR); f.cyl(0, 0, 22.4, 12.8, 0.8, GO); f.ball(0, 0, 23, 10.6, 10.6, 11, { mat: "t1dome" }); f.cyl(0, 0, 33, 2, 3, TR); spire(f, 0, 0, 36, 2.6, 8); }
      else { tower(f, 0, 0, 0, 8, 34, { rise: 0, gilt: 0, wins: [win(30, 18)], moss: 0.16 }); f.corbels(0, 0, 32, 8, CR); cyl(f, 0, 0, 34, 10, 2.4); f.ring(0, 0, 36.4, 10, CR); tower(f, 8, -7, 0, 4.4, 50, { rise: 24, wins: [win(20, 40, 1.7, 4.4)] }); }
      tree(S, "pine", n, 832, y0 + 14, ground(832, y0 + 14)); }
    else { const k = r(3) > 0.5 ? "oakA" : "oakB", x = (dir < 0 ? 822 : 808) + r(4) * 12; tree(S, k, n, x, y0 + 6, ground(x, y0 + 6)); tree(S, "pine", n + 2, (dir < 0 ? 766 : 776) + r(5) * 8, y0 - (dir > 0 && !n ? 2 : 16), ground(778, y0 - 16)); } };
  for (let n = 0; n < 9; n++) { chunk(n, 1); chunk(n, -1); }
  const bow = [S.stand(g, -2, 6, 44.2, 14, 12), S.stand(K.lk, 0, 0.5, 54.4, 16), S.stand(S.at(802, gy + 39, 42), -17, 0.5, 28, 12, 10), S.stand(d2, -12, 3, 36.6, 14, 14)];
  S.stand(B.flat, 8, 34, 0);
  // the hill's far edge melts into the meadow: no line there, tufts over it
  let live = null; const stamps = (c) => { const cv = c.canvas, k = cv.getContext("2d"), I = k.getImageData(0, 0, cv.width, cv.height), d = I.data, w = cv.width, [G1, G2] = worn(PAL.grass), dim = new Set([PAL.grass[0].join(), ...[0, 1, 2].flatMap((i) => [G1[i].join(), G2[i].join()])]), hit = [];
    for (let q = w * 4; q < d.length - w * 4; q += 4) if (d[q + 3] && dim.has(`${d[q]},${d[q + 1]},${d[q + 2]}`) && (!d[q - 1] || !d[q + 7] || !d[q - w * 4 + 3] || !d[q + w * 4 + 3])) hit.push(q);
    // the hill's outer grass thins into the meadow, pixel by pixel
    { const N = 26, far = new Uint8Array(w * cv.height).fill(255), G3 = new Set(G2.map((q) => q.join())), warm = DAY.on ? DAY.warm : 0, sd = warm ? RR.shade.getContext("2d").getImageData(0, 0, w, cv.height) : null, sh0 = sd && sd.data.slice(), Gs = new Set([...G1, ...G2, ...PAL.grass].map((q) => q.join())), hh = cv.height; let ring = []; for (let k2 = 0; k2 < far.length; k2++) if (!d[k2 * 4 + 3]) { far[k2] = 0; ring.push(k2); }
      for (let n = 1; n <= N && ring.length; n++) { const nx = []; for (const k2 of ring) for (const m of [k2 - 1, k2 + 1, k2 - w, k2 + w]) if (m >= 0 && m < far.length && far[m] === 255) { const x = m % w; if (x === 0 || x === w - 1) continue; if (!Gs.has(`${d[m * 4]},${d[m * 4 + 1]},${d[m * 4 + 2]}`)) continue; far[m] = n; nx.push(m); } ring = nx; }
      for (let k2 = 0; k2 < far.length; k2++) { const n = far[k2]; if (!n || n === 255) continue; const x = k2 % w, y = (k2 - x) / w; if (inSea(738, ya + y / 2, 0)) continue; const v = lump(x, y, 9, 33) * 0.55 + rnd(x >> 1, y, 34) * 0.45; const q = k2 * 4, dusk = sd && (G3.has(`${d[q]},${d[q + 1]},${d[q + 2]}`) || (n < 7 && [-7, 7, -7 * w, 7 * w].some((m) => far[k2 + m] === 0 && sh0[(k2 + m) * 4 + 3]))); if (dusk && !G3.has(`${d[q]},${d[q + 1]},${d[q + 2]}`)) { d[q] = G2[4][0]; d[q + 1] = G2[4][1]; d[q + 2] = G2[4][2]; }
        if (v > (n / N) * 1.05) { if (dusk && !sd.data[q + 3]) { sd.data[q] = 14 + DAY.shade[0] * 0.3 * warm; sd.data[q + 1] = 34; sd.data[q + 2] = 26 + DAY.shade[2] * 0.4 * warm; sd.data[q + 3] = 92 + 26 * warm; } d[q + 3] = 0; } } if (sd) RR.shade.getContext("2d").putImageData(sd, 0, 0); }
    // surf at the headland's foot
    for (let y = 1; y < cv.height - 1; y++) if (inSea(738, ya + y / 2, 0) && ya + y / 2 < 720) { let x = 170; while (x < w && !d[(y * w + x) * 4 + 3]) x++; const n = 1 + Math.floor(lump(3, y, 5, 28) * 7); for (let i = 1; i <= n; i++) { const q = (y * w + x - i) * 4, t = PAL.t1fall[i === n ? 5 : rnd(x - i, y, 29) > 0.35 ? 7 : 6]; if (i < 3 || rnd(i, y, 30) > 0.4) { d[q] = t[0]; d[q + 1] = t[1]; d[q + 2] = t[2]; d[q + 3] = 255; } } }
    for (const q of hit) if (!inSea(738, ya + q / 4 / w / 2, 0)) { d[q] = G1[4][0]; d[q + 1] = G1[4][1]; d[q + 2] = G1[4][2]; } k.putImageData(I, 0, 0); live = flow(I); if (live) live.y = ya + live.top; };
  // ---- damage ---- chips, then holes in the slates, then spires gone
  if (tier) { const R0 = ROOFS.filter((q) => q.tag !== "keep" && q.r > 4.4), topple = (q, a) => { for (let u = a; u <= 1.12; u += 0.06) q.f.bite(q.x, q.y, q.z + q.rise * u, Math.max(3.2, q.r * (1.25 - u) * 1.25)); };
    R0.forEach((q, i) => { const v = rnd(i, 5, 9), a = rnd(i, 6, 9) * 2 - 0.4; if (v < [0, 0.3, 0.5, 0.75][tier]) q.f.bite(q.x - Math.sin(a) * q.r * 0.75, q.y + Math.cos(a) * q.r * 0.75, q.z + q.rise * 0.14, q.r * (0.4 + 0.1 * tier)); if (v > [0, 0.9, 0.74, 0.5][tier]) topple(q, 0.62 - 0.12 * tier); });
    const kr = ROOFS.find((q) => q.tag === "keep"); kr.f.bite(-7, 7, kr.z + 9, 3 + tier * 1.6); if (tier > 2) topple(kr, 0.45);
    g.bite(-6, 11, 44, 2 + tier * 1.4); g.bite(22, 13, 30, 1 + tier * 1.4); if (tier > 1) g.bite(-31, 8, 30, 1 + tier * 1.5); d2.bite(-10, 13, 34, 2 + tier * 1.8); d1.bite(-12, 10, 32, 2 + tier * 1.5); K.k.bite(4, 15, 45, 2 + tier * 1.8); Hh.k.bite(10, 4, 46, 1 + tier * 2.2); B.k.bite(-14, 31, 27, 2 + tier * 1.9); if (tier > 1) { B.k.bite(31, 10, 24, 6 + tier); K.k.bite(-15, 15, 14, 4); Hh.k.bite(12, 20, 40, 6); } }
  // ---- the fall ---- a spring breaks out under the keep and drops down the ledges to a pool
  // the spring's mouth: a dark arched drain under the keep, a stone lip, the water over it
  { const gz = Math.max(...[-4, -2, 0, 2, 4].flatMap((m) => [11.5, 13].map((n) => ground(RUN.x + m, KA + n)))), q = S.at(RUN.x, KA + 11, 0, gz); box(q, 0, -8, -10, 14, 16, 21, { feat: [{ on: "s", u: 0, v: 10, w: 7.4, h: 8.4, kind: "dark", arch: true, deep: 6, frame: 1.5, fpal: "t1frame" }] }); box(q, 0, -8, 11, 15.6, 17.4, 1.5, TR); q.box(0, 0.8, -1.3, 10.4, 2.6, 1.4, TR); q.box(0, 0.4, 0, 5.8, 3.6, 0.7, { mat: "t1spout", top: "t1spout", noline: true }); q.box(0, 2.1, -4, 5.8, 0.6, 4.6, { mat: "t1spout", top: "t1spout", noline: true }); }
  { const px = S.at(RUN.x + 4, KA + 34, 0); px.ngon(0, 0, -1, 9.5, 2.4, 9, { mat: "rock", pal: "t1rock", top: "t1rock2" }); px.cyl(0, 0, 0, 7.6, 1.6, { mat: "t1pool", top: "t1pool", noline: true }); }
  const over = (c, t) => { if (live) c.drawImage(live.f[Math.floor(t * 8) % 8], live.x, live.y, live.w, live.h); };
  const perches = [g.p(-12, 11, 48.6), g.p(3, 11, 48.6), d2.p(8, 15, 40), d1.p(-9, 13, 38), B.k.p(-10, 31, 32.4), B.k.p(31, 6, 32.4), K.k.p(-6, 15, 50.4)];
  return { stamps, over, perches, smoke: lodge ? lo2.p(6, -3, 27) : null, burn: [K.k.p(4, 12, 50), Hh.k.p(8, 2, 46), g.p(12, 4, 50)], flags: tier < 3 ? [[...K.tip, "standard"], [...K.tip2, "pennant"]] : [], torches: [g.p(-13.4, 11, 13), g.p(13.4, 11, 13)],
    spots: { bow, ballista: [S.stand(d1, 0, 0, 34.6), S.stand(d2, 2, -2, 36.6, 20)], wizard: [S.stand(w1, 0, 0.5, up ? 42.4 : 40.4), S.stand(w2, 0, 0.5, 42.4)], mason: [[...S.stand(B.flat, -27, 0, 0), 1], [...S.stand(B.flat, 32, -2, 0), -1]], sentry: [808, B.flat.p(0, -22, 0)[1], B.flat.p(0, 33, 0)[1]] } };
};
export const ready = Promise.resolve();
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle3({ pitch: PITCH, plan });
