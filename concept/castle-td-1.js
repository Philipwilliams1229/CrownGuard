// ============ THE CASTLE FROM ABOVE, VARIATION 1: TODAY'S CASTLE, FIXED (concept, 2026-12-27; 0 PixelLab generations) ============
// Today's plan (src/render/castle.js, src/data/castle.js) redrawn on the shared kit (castle-td-kit.js: one camera, heights only). West to east: a footing, the outer battlement and the crews' walk (9 high),
// the inner wall with its own battlement and the sentry's walk (16), the castle's green behind it. Square open towers stand across the outer walk at today's places (wallDrums), each with a small stair turret
// under a blue roof at its back corner; the gate block between two bigger towers, mirrored about the gate; the keep behind it, a hipped blue roof inside its battlement, with the standard.
// Everything is laid from `gy` and the drum list, over one fixed stretch (Y0..Y1), so the run past the board is the same drawing and meets it. Every piece names its seed for the same reason.
import { W, H } from "/src/data/constants.js";
import { inRiver } from "/src/data/terrain.js";
import { wallDrums, wallSlots } from "/src/data/castle.js";
import { makeCastle } from "/concept/castle-td-live.js";
import { stamp, KEY, ART, TOPS, P, PAL, rnd, lump } from "/concept/castle-td-kit.js";

const Y0 = -230, Y1 = 800;
const WALK = 9, INNER = 16, TW = 19, GT = 23, GATE = 15, KEEP = 27;            // the heights
const XW = 741, XT = 735, XI = 790, XC = 821;                                  // outer battlement, towers' west face, inner wall, the green behind
const GH = 46, GD = 40;                                                        // the gate block's half, a gate tower's depth: towers at gy -86..-46 and 46..86
const TN = 32, TS = 7;                                                         // a wall tower's plan: foot - TN .. foot + TS

TOPS.td1dark = (o, x, y) => [P.dark, rnd(x >> 1, y >> 1, 4) < 0.15 ? 2 : 1];
TOPS.td1lid = (o, x, y) => { const d = Math.hypot(x + 0.5 - o.cx, y + 0.5 - o.cy); return d > o.r - 1.6 ? [P.iron, 4] : [P.wood, Math.floor((y - o.cy + 40) / 3) % 3 === 0 ? 3 : 5]; };
TOPS.td1crate = (o, x, y) => { const a = Math.min(x - o.bx * 2, (o.bx + o.bw) * 2 - 1 - x, y - o.by * 2, (o.by + o.bd) * 2 - 1 - y); return [P.wood, a < 2 ? 6 : (y & 3) === 0 ? 3 : 4]; };
TOPS.td1coal = (o, x, y) => (rnd(x, y, 6) < 0.4 ? [P.gold, 3] : [P.red, rnd(x, y, 7) < 0.5 ? 2 : 4]);
// the bailey behind the walls: trodden earth and setts, grass creeping over it in lumps
TOPS.td1bailey = (o, x, y) => { const g = lump(x, y, 26) + (rnd(x >> 1, y >> 1, 12) - 0.5) * 0.12; if (g > 0.5) return [P.grass, g < 0.54 ? 2 : lump(x + 90, y, 7) > 0.72 ? 5 : 4]; return [P.floor, g > 0.46 ? 3 : rnd(x >> 1, y >> 1, 9) < 0.03 ? 3 : 4]; };
TOPS.td1scorch = (o, x, y) => { const g = lump(x, y, 6) * 0.7 + rnd(x >> 1, y >> 1, 15) * 0.3; return g > 0.6 ? [P.floor, 3] : g > 0.34 ? [P.floor, 2] : [P.dark, 5]; };
TOPS.td1rubble = (o, x, y) => { const g = rnd(x >> 2, y >> 1, 19); return [P.stone, g > 0.72 ? 4 : g > 0.35 ? 3 : 2]; };
// a river running in under the wall: dark water and the iron bars' feet
TOPS.td1grate = (o, x, y) => (y % 6 < 2 && x > 1478 ? [P.iron, y % 6 ? 3 : 6] : [P.slate, x > 1480 ? 1 : 2]);
TOPS.td1char = (o, x, y) => [P.wood, rnd(x >> 1, y >> 1, 3) < 0.4 ? 1 : 2];

// the wall towers' feet: today's on the board, and the same step on past it
const drums = (gy) => {
  const d = wallDrums(gy), out = [...d]; let a = Math.min(gy - 66.5, ...d), b = Math.max(gy + 45.5, ...d);
  while ((a -= 105) > Y0 + 20) out.push(a); while ((b += 105) < Y1) out.push(b);
  return out.sort((p, q) => p - q);
};
const plan = (S, { gy, tier }) => {
  const D = drums(gy), info = { flags: [], torches: [], windows: [], burn: [], perches: [], smoke: null }, later = [];
  const miss = [0, 0.14, 0.32, 0.5][tier]; let sd = 1; const seed = () => (sd += 17);
  const flat = (o) => ({ seed: seed(), ...o });
  const barrel = (x, y, z, r = 3) => S.disc(x, y, r, z + 5, { top: "td1lid", face: "wood", seed: 3 });
  const crate = (x, y, z, w = 7, h = 5) => S.box(x, y, x + w, y + w, z + h, { top: "td1crate", face: "wood", bx: x, by: y, bw: w, bd: w, seed: 4 });
  const basket = (x, y, z) => { S.disc(x, y, 2.6, z + 3, { top: "iron", face: "iron" }); S.disc(x, y, 1.7, z + 3.4, { top: "td1coal", face: "iron" }); if (tier < 3) { const p = S.at(x, y, z + 3); info.torches.push([p[0], p[1] + 0.5]); } };
  const ragged = (x, y, r, k, n = 13, lo = 0.72) => [...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2, q = r * (lo + (1.08 - lo) * rnd(i, k, 9)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  // a breach: the wall down to a heap, soot round it, its blocks lying about
  const blocks = (x, y, r, z, n, k) => { for (let i = 0; i < n; i++) { const a = rnd(i, k, 1) * 6.28, q = r * Math.sqrt(rnd(i, k, 2)), w = 2 + rnd(i, k, 3) * 4, d = 2 + rnd(i, k, 4) * 3, u = x + Math.cos(a) * q, v = y + Math.sin(a) * q; if (u - w / 2 < 737) continue; S.box(u - w / 2, v - d / 2, u + w / 2, v + d / 2, z + 1 + rnd(i, k, 5) * 3.5, { top: "slab", face: "plain", topBase: rnd(i, k, 6) < 0.5 ? -1 : 0, seed: i * 7 }); } };
  // (cx0..cy1: the floor the soot may lie on)
  const breach = (x, y, r, z, soot, k, [cx0, cy0, cx1, cy1]) => { S.poly(ragged(x, y, r * 1.45, k + 5, 17, 0.6).map(([a, b]) => [Math.min(cx1, Math.max(a, cx0)), Math.min(cy1, Math.max(b, cy0))]), soot + 0.1, { top: "td1scorch", face: "plain", seed: 2 }); S.poly(ragged(x, y, r, k), z, { set: true, top: "td1rubble", face: "courses", seed: 3 }); blocks(x, y, r * 0.8, z, Math.round(r * 1.5), k); };
  // a turret that has lost its roof: broken walls round a black shaft, two rafters left
  const open = (x, y, r, z) => { S.poly(ragged(x, y, r - 2.2, 41, 11, 0.8), z - 5, { set: true, top: "td1dark", face: "courses" }); for (const [a, b] of [[-0.5, 1.2], [2.2, 0.8]]) S.box(x + a, y - r * 0.9, x + a + 1.6, y + r * 0.5 * b, z - 1, { top: "td1char", face: "wood" }); blocks(x, y, r, z, 5, 17); };
  // a roof broken open: a ragged hole down into the dark, burnt rafters across it
  const hole = (x, y, r, z, s) => {
    const pts = [...Array(11)].map((_, i) => { const a = (i / 11) * Math.PI * 2, q = r * (0.7 + 0.5 * rnd(i, s, 9)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
    S.poly(pts, z, { set: true, top: "td1dark", face: "plain" });
    for (const k of [-0.45, 0.25]) S.box(x + k * r - 0.7, y - r * 0.8, x + k * r + 0.7, y + r * 0.6, z + 3, { top: "td1char", face: "wood" });
  };
  // ---- the outer wall and its walk ----
  for (const [a, b] of [[Y0, gy - 30], [gy + 30, Y1]]) S.box(XW - 3, a, XW + 1, b, 4, flat({ top: "slab", topBase: -1 }));   // the battered step along its foot
  S.box(XW, Y0, XI + 1, Y1, WALK, flat({ w: 23, topBase: -1 }));
  // ---- the inner wall, its battlement, its walk; the green behind ----
  S.box(XC, Y0, W + 14, Y1, 1.5, flat({ top: "td1bailey" }));
  S.box(XI, Y0, XC, Y1, INNER, flat({ w: 19 }));
  const stops = [];                                                             // where a battlement stops for a tower, [from, to]
  for (const f of D) stops.push([f - TN, f + TS]);
  stops.push([gy - GH - GD, gy + GH + GD]); stops.sort((a, b) => a[0] - b[0]);
  const runs = []; let at = Y0; for (const [a, b] of stops) { if (a > at) runs.push([at, a]); at = Math.max(at, b); } if (at < Y1) runs.push([at, Y1]);
  for (const [a, b] of runs) S.merlons(XW, a, XW + 5, b, WALK, { miss });
  // a stair from the walk up to the inner wall in every stretch, against its face; its battlement leaves a gap at the head
  const stairs = runs.filter(([a, b]) => b - a > 60).map(([a, b]) => a + (b - a) * 0.5 - 4), cuts = [gy, ...stairs].sort((p, q) => p - q), bits = []; at = Y0;
  for (const c of cuts) { const [u, v] = c === gy ? [gy - 36, gy + 36] : [c - 7, c + 3]; bits.push([at, u]); at = v; } bits.push([at, Y1]);
  for (const c of stairs) for (let i = 0; i < 8; i++) S.box(782, c - 4 + i * 2.5 - (i ? 0 : 3), 791.5, c - 1.5 + i * 2.5, INNER - 0.5 - i * 0.85, { top: "slab", face: "plain", topBase: i % 2 ? -1 : 0, seed: 14 });
  for (const [a, b] of bits) S.merlons(XI, a, XI + 4.5, b, INNER, { miss, len: 7, gap: 4 });
  for (const [a, b] of [[Y0, gy - 34], [gy + 34, Y1]]) { S.box(XC - 3, a, XC, b, INNER + 1.5, flat({ top: "slab", face: "plain", over: INNER * 2 })); }
  // ---- a wall tower ---- open floor for a crew, a trapdoor, the stair turret at the back
  const tower = (f, i) => {
    const a = f - TN, b = f + TS, x1 = XI + 2, h = TW;
    S.box(XT, a, x1, b, h, flat({ w: 17, band: 5 }));
    const m = { miss, len: 6.5, gap: 4 };
    S.merlons(XT, a, XT + 5, b, h, m); S.merlons(XT + 5, a, x1, a + 4.5, h, m); S.merlons(XT + 5, b - 4.5, x1, b, h, m); S.merlons(x1 - 4.5, a + 14, x1, b - 4.5, h, m);
    S.disc(785, a + 9, 8, h + 8, flat({ fw: 9 }));
    if (!(tier === 3 && i % 2)) { S.cone(785, a + 9, 9.5, h + 8, 5, { trim: "gold", sides: 8, seed: 9 }); if (tier === 2 && i % 3 === 0) hole(787, a + 11, 4.5, h + 4, i); } else open(785, a + 9, 8, h + 8);
    const p = S.at(785, a + 9, h + 13); if (tier < 2 + (i % 2)) later.push((c) => stamp(c, p[0] - 1.25, p[1] - 1.5, ART.finial, KEY));
    // what lies about: on the walk below it, clear of the crews (x 780 on)
    if (i % 3 === 0) { barrel(785, b + 9, WALK); barrel(786, b + 15, WALK, 2.6); } else if (i % 3 === 1) crate(782, b + 8, WALK);
    // its door on to the walk below, and a slit
    const q = S.at(781, b, WALK); later.push((c) => stamp(c, q[0] - 3, q[1] - 6, DOOR, KEY));
    if (i % 3 === 1) S.ivy(747, b - h - 5, 24, 17, 3);
  };
  D.forEach(tower);
  // ---- the gate block and its two towers ----
  S.box(757, gy - GH, XI + 4, gy + GH, GATE, flat({ w: 21 }));
  S.gate({ gy, nose: 737, deck: 757, east: XI + 4, half: 27, cheek: GH - 27, h: GATE, cloth: tier < 3, deep: 14 });
  for (const s of [-1, 1]) {
    const a = s < 0 ? gy - GH - GD : gy + GH, b = a + GD, x1 = XI + 4, h = GT, m = { miss, len: 7, gap: 4.2 };
    S.box(XT - 1, a, x1, b, h, flat({ w: 19, band: 7 }));
    S.merlons(XT - 1, a, XT + 4.5, b, h, m); S.merlons(XT + 4.5, a, x1, a + 5, h, m); S.merlons(XT + 4.5, b - 5, x1, b, h, m); S.merlons(x1 - 5, a + 5, x1, b - 5, h, m);
    // stair turret: round, at the back corner away from the gate, so the pair mirror
    const ty = s < 0 ? a + 9 : b - 9; S.disc(791, ty, 8, h + 9, flat({ fw: 9 }));
    if (tier < 3 || s > 0) { S.cone(791, ty, 9.5, h + 9, 4.5, { trim: "gold", sides: 8, seed: 5 }); const p = S.at(791, ty, h + 13.5); later.push((c) => stamp(c, p[0] - 1.25, p[1] - 1.5, ART.finial, KEY)); if (tier === 2 && s < 0) hole(793, ty + 2.5, 4.5, h + 5, 4 + s); } else open(791, ty, 8, h + 9);
    if (tier < 2 + (s > 0)) S.box(XT - 1.5, (a + b) / 2 - 6, XT + 8, (a + b) / 2 + 6, h + 5.5, { top: "cloth", face: "cloth", x0: XT - 1.5, y0: (a + b) / 2 - 6, x1: XT + 8, y1: (a + b) / 2 + 6 });
    // the square post at the mouth, its fire basket
    const c = gy + s * 32; S.box(736, c - 5.5, 747, c + 5.5, 19, flat({ top: "slab", band: 4 })); basket(741.5, c, 19);
  }
  // ---- the keep ---- a long pitched roof inside its battlement running off the board, a great round tower at its head with the standard
  const ka = gy - 36, kb = gy + 36, kx = XI + 3, cx = 811;
  S.box(kx, ka, W + 14, kb, KEEP, flat({ w: 17, band: 9 }));
  const km = { miss, len: 6.5, gap: 4 };
  S.merlons(kx, ka, kx + 4.5, kb, KEEP, km); S.merlons(kx + 4.5, ka, W + 14, ka + 4.5, KEEP, km); S.merlons(kx + 4.5, kb - 4.5, W + 14, kb, KEEP, km);
  S.box(cx + 4, gy - 19, W + 14, gy + 19, KEEP + 3, flat({ face: "plain" })); S.gable(cx + 4, gy - 21, W + 14, gy + 21, KEEP + 3, 10, "x", { trim: "gold", seed: 21 });
  S.disc(cx, gy, 16, KEEP + 8, flat({ fw: 11 })); S.cone(cx, gy, 18.5, KEEP + 8, 9, { trim: "gold", sides: 10, seed: 23 });
  if (tier > 1) hole(cx + 5, gy + 8, 6 + tier, KEEP + 2, 8);
  if (tier < 3) { const p = S.at(cx, gy, KEEP + 17); info.flags.push([p[0], p[1] + 1, "standard"]); }
  // the bailey: a hall's roof and a few trees, by today's drum places
  D.forEach((f, i) => { if (Math.abs(f - gy) < 90) return; if (i % 2) { S.box(828, f - 30, W + 14, f + 6, 11, flat({ face: "plain" })); S.gable(826, f - 32, W + 14, f + 8, 11, 8, "x", { trim: "gold", seed: 31 }); } else for (const [dx, dy, r] of [[8, -22, 8], [14, -8, 9], [6, 4, 5.5]]) later.push((c) => tree(c, XC + 4 + dx, f + dy, r)); });
  // ---- damage ----
  const walk = [745, Y0, 789, Y1];
  if (tier) breach(745, gy - 122, 6 + tier * 2.5, tier < 2 ? 5 : 3, WALK, 3, walk);
  if (tier > 1) { breach(744, gy + 100, 8 + tier * 2, 3, WALK, 5, walk); breach(796, gy - 154, 7 + tier * 2, WALK + 1, INNER, 7, [791, Y0, 817, Y1]); }
  if (tier > 2) { breach(741, gy + 62, 9, 8, GT, 9, [742, gy + 51, 785, gy + 80]); breach(745, gy + 178, 12, 3, WALK, 13, walk); breach(797, gy + 35, 9, INNER + 1, KEEP, 11, [798, gy - 30, 838, gy + 31]); }
  info.burn = tier > 2 ? [S.at(791, gy - GH - GD + 9, GT + 5), S.at(826, gy + 12, KEEP + 2)] : tier > 1 ? [S.at(822, gy + 8, KEEP + 4)] : [];
  // ---- a river running in under the wall ---- a barred mouth at its foot between two low piers
  let wet = null; for (let y = 0; y <= H + 1; y++) { const w = y <= H && Math.abs(y - gy) > 60 && inRiver(740, y, 0); if (w && wet == null) wet = y; else if (!w && wet != null) { S.dig(737, wet, 743, y, 0.5, { top: "td1grate" }); for (const q of [wet - 5, y]) S.box(736, q, 744, q + 5, 8, { top: "slab", seed: 6 }); wet = null; } }
  info.stamps = (c) => { for (const f of later) f(c); };
  return info;
};
// a tree from above: a round crown of leaf clumps, lit from the upper left, its shade beside it
const tree = (c, x, y, r) => {
  const R = r * 2, X = Math.round(x * 2), Y = Math.round(y * 2), put = (i, j, q) => { c.fillStyle = `rgb(${q})`; c.fillRect((X + i) / 2, (Y + j) / 2, 0.5, 0.5); };
  // clumps: a ring of eight round the edge, five nearer the middle and higher, one on top; the highest over a spot owns it
  const K = []; for (let k = 0; k < 8; k++) { const a = (k / 8 + rnd(X, k, 3) * 0.05) * Math.PI * 2; K.push([Math.cos(a) * R * 0.68, Math.sin(a) * R * 0.68, R * (0.3 + rnd(X, k, 4) * 0.08), 0]); }
  for (let k = 0; k < 5; k++) { const a = (k / 5 + 0.07) * Math.PI * 2; K.push([Math.cos(a) * R * 0.36, Math.sin(a) * R * 0.36, R * 0.33, 1]); } K.push([-R * 0.08, -R * 0.1, R * 0.32, 2]);
  const own = (i, j) => { let b = null; for (const k of K) if (Math.hypot(i - k[0], j - k[1]) < k[2]) b = k; return b || (Math.hypot(i, j) < R * 0.7 ? K[0].concat("in") : null); };
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (own(i, j)) put(i + 6, j + 4, PAL.grass[1]);
  for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
    const k = own(i, j); if (!k) continue; if (!own(i - 1, j) || !own(i + 1, j) || !own(i, j - 1) || !own(i, j + 1)) { put(i, j, PAL.grass[0]); continue; }
    if (k[4]) { put(i, j, PAL.grass[2]); continue; }
    const l = (-(i - k[0]) - (j - k[1])) / (k[2] * 1.4) - (i + j) / (R * 2.4) + (rnd((X + i) >> 1, (Y + j) >> 1, 5) - 0.5) * 0.5; put(i, j, PAL.grass[Math.min(6, (l > 0.8 ? 5 : l > 0.1 ? 4 : l > -0.55 ? 3 : 2) + (k[3] === 2 && l > 0.6 ? 1 : 0))]);
  }
};
const DOOR = [".########.", "##acccca##", "#ackkkkca#", "#ckwwwwkc#", "#ckwxxwkc#", "#ckwxxwkc#", "#ckwxxwkc#", "#ckwgxwkc#", "#ckwxxwkc#", "#ckwxxwkc#", "#ckwxxwkc#", "#ckkkkkkc#"];

const spots = (gy) => {
  // today's walk slots, but none against a gate tower: feet clear of it from its top to 14 below its face's foot
  const near = (a) => (y) => y > gy + a - GT - 5 && y < gy + a + GD - WALK + 14, bad = [near(-GH - GD), near(GH)];
  const slots = wallSlots(gy).map((s) => wallDrums(gy).reduce((y, f) => (y > f - 64 && y < f - 48 ? f - 64 : y), s + 5)).filter((y) => !bad.some((f) => f(y)));
  const decks = wallDrums(gy).filter((f) => f >= 60).sort((p, q) => Math.abs(p - gy) - Math.abs(q - gy)).map((f) => f - 28);
  const n = slots.filter((y) => y < gy), s = slots.filter((y) => y > gy), B = [], Z = [], M = [];
  for (let i = 0; B.length < 2 && (n.length || s.length); i++) { const q = i % 2 ? s : n; if (q.length) B.push([774, q.shift()]); }
  while (Z.length < 2 && decks.length) Z.push([763, decks.shift()]);
  while (B.length < 2 && decks.length) B.push([765, decks.shift()]);                       // a short wall: up on to a tower
  const free = (y, d) => ![...B, ...Z].some((b) => Math.abs(b[1] - y) < d) && !M.some((m) => Math.abs(m - y) < 26);
  for (const y of [...slots].reverse()) if (M.length < 2 && free(y, 30)) M.push(y);
  // (a river board with every slot taken: the middle of a stretch of walk nobody stands on)
  const all = [gy - 66.5, gy + 45.5, ...wallDrums(gy)].sort((p, q) => p - q);
  for (let i = 1; i < all.length && M.length < 2; i++) { const y = all[i] - 66; if (!(all[i] > gy && all[i - 1] < gy) && all[i] - all[i - 1] > 80 && all[i] > 90 && !bad.some((f) => f(y)) && free(y, 24)) M.push(y); }
  while (M.length < 2 && decks.length) M.push(decks.pop());                               // or an empty tower top
  const s0 = gy + 60, s1 = Math.min(H - 14, gy + 190), n1 = gy - 95, n0 = Math.max(34, gy - 215);
  return {
    bow: [[776, gy - 38], [776, gy + 12], ...B], ballista: [[763, gy - 82], [763, gy + 50]], wizard: Z, mason: M.map((y) => [765, y, 1]),
    sentry: s1 - s0 > n1 - n0 ? [813, s0, s1] : [813, n0, n1],
  };
};
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle({ plan, spots });
