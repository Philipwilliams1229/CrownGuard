// ============ VARIATION 2: TODAY'S CASTLE, LOOSER (concept, 2026-12-27; 0 PixelLab generations) ============
// A castle down the whole right edge, seen from above, in few big shapes: two great round gate towers shouldering a deep gate, one big open tower every WALL_STEP along the wall, a keep with one
// great blue roof behind the gate, and behind the high wall a low green ward (a hall, a stable, a well, trees). The keep alone wears the blue: everything in the ward is slate or thatch.
// Everything is placed from `gy` outward and always built whole (the scene clips it), so the land past the board meets it with no seam.
import { makeCastle } from "/concept/castle-td-live.js";
import { TOPS, P, PAL, rnd, lump, stamp, ART, KEY } from "/concept/castle-td-kit.js";
import { DAY } from "/src/data/sun.js";

const FAR = 760;                                             // how far the wall runs each way from the gate
const WALL = { x0: 746, x1: 774, h: 10 };                    // the outer wall's walk
const TW = { x: 764, r: 27, h: 18 }, WALL_STEP = 182;        // the wall's towers
const GT = { x: 764, r: 30, h: 21, n: -58, s: 63 };          // the gate towers (n, s from gy)
const GATE = { nose: 736, deck: 760, h: 16, half: 27, cheek: 10 };
const KEEP = { x0: 790, x1: 858, n: -37, s: 31, h: 27, cx: 821, r: 24 };
const WARD = 0.5;

// the ward's ground: a trodden yard, darker and lower than the pale walks, a few setts showing through
TOPS.td2ward = (o, x, y) => {
  // olive-grey earth, never the road's orange
  // a worn patch of grass under each tree north of the gate, its edge broken up
  for (const k of [0, 2, 4]) { const u = (x / 2 - 834) / 27, v = (y / 2 - (o.gy - WALL_STEP * k - 97)) / 19, e = Math.hypot(u, v) + (lump(x + 40, y, 15) - 0.5) * 0.42 + (rnd(x >> 1, y >> 1, 23) - 0.5) * 0.16;
    if (e < 0.86) { const g = lump(x + 90, y, 24), q = rnd(x >> 1, y >> 1, 12); return q > 0.99 ? [P.gold, 6] : [P.grass, e > 0.76 ? 3 : q < 0.04 ? 6 : g > 0.62 ? 5 : 4]; } if (e < 0.93) return [P.floor, 2]; }
  const b = lump(x, y, 30) + (rnd(x >> 1, y >> 1, 4) - 0.5) * 0.07, row = Math.floor(y / 9), q = Math.floor((x + (row & 1) * 6) / 12), set = rnd(q, row, 17) < 0.09 && lump(x, y, 40) > 0.62;
  if (set) { const fx = (x + (row & 1) * 6) % 12, fy = ((y % 9) + 9) % 9; if (fx > 1 && fy > 1) return [P.cobble, fy < 3 ? 6 : 5]; if (fx > 0 && fy > 0) return [P.cobble, 3]; }
  return [P.floor, b > 0.74 ? 4 : 3];
};
TOPS.td2water = (o, x, y) => [P.roof, rnd(x >> 1, y >> 1, 3) < 0.12 ? 5 : 2];
// inside a roof broken open: dark, with charred beams across
TOPS.td2hole = (o, x, y) => { const b = (x + Math.floor(rnd(Math.floor(y / 14), 3) * 5)) % 13, c = (y + 3) % 17; return b < 2 ? [P.wood, b ? 1 : 3] : c < 2 ? [P.wood, c ? 1 : 2] : [P.dark, rnd(x >> 1, y >> 1, 9) < 0.25 ? 3 : 1]; };
TOPS.td2thatch = (o, x, y) => [P.gold, 3];

// ---- drawn on afterwards ----
const px = (c, x, y, pal, t) => { const q = PAL[pal][t]; c.fillStyle = `rgb(${q})`; c.fillRect(x / 2, y / 2, 0.5, 0.5); };
// a tree from above: a crown of round leaf masses, each lit toward the sun; its shadow lies on the grass
const tree = (c, x, y, r, seed) => {
  const X = Math.round(x * 2), Y = Math.round(y * 2), R = r * 2, L = DAY.on ? DAY.L : [-0.62, -0.62], F = DAY.on ? DAY.fall : [0.88, 0.47], len = DAY.on ? 0.34 + 0.42 * DAY.len : 0.5;
  const lobes = [[0, -R * 0.08, R * 0.6]]; const n = 9; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(seed, i) * 0.6; lobes.push([Math.cos(a) * R * 0.64, Math.sin(a) * R * 0.6, R * (0.33 + rnd(seed, i, 2) * 0.12)]); }
  const at = (i, j) => { let b = -1, bh = -9; lobes.forEach(([a, d, q], k) => { const e = Math.hypot(i - a, j - d) + (rnd((i + 99) >> 1, (j + 99) >> 1, seed + k) - 0.5) * 2.6; if (e < q) { const h = (1 - e / q) * 0.8 + (k ? 0 : 0.35); if (h > bh) { bh = h; b = k; } } }); return b; };
  const s = R * len * 0.9; c.fillStyle = "rgba(14,44,18,0.42)";
  for (let j = -R * 1.2 | 0; j < R * 1.2; j++) for (let i = -R * 1.2 | 0; i < R * 1.2; i++) if (at(i, j) >= 0) { const ox = Math.round(i + F[0] * s), oy = Math.round(j + F[1] * s + 3); if (at(ox, oy) < 0 && at(i + 1, j) >= 0) c.fillRect((X + ox) / 2, (Y + oy) / 2, 0.5, 0.5); }
  for (let j = -R * 1.2 | 0; j <= R * 1.2; j++) for (let i = -R * 1.2 | 0; i <= R * 1.2; i++) {
    const k = at(i, j); if (k < 0) continue; const edge = at(i + 1, j) < 0 || at(i - 1, j) < 0 || at(i, j + 1) < 0 || at(i, j - 1) < 0;
    const [a, d, q] = lobes[k], u = ((i - a) * L[0] + (j - d) * L[1]) / q, w = (i * L[0] + j * L[1]) / R, v = u * 0.75 + w * 0.7 + (rnd((i + 200) >> 1, (j + 200 + ((i >> 1) & 1)) >> 1, seed) - 0.5) * 0.5;
    px(c, X + i, Y + j, "grass", edge ? 0 : v > 0.74 ? 6 : v > 0.36 ? 5 : v > -0.04 ? 4 : v > -0.42 ? 3 : v > -0.8 ? 2 : 1);
  }
};
// a roof broken open: a ragged hole down to h, charred beams across the dark
const hole = (S, x, y, r, h, seed) => S.poly([...Array(13)].map((_, i) => { const a = (i / 13) * 6.283, q = r * (0.68 + 0.42 * rnd(i, seed, 5)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]; }), h, { top: "td2hole", set: true, seed });
const slit = (c, x, y, lit) => stamp(c, x, y, lit ? ["####", "#GG#", "#yG#", "#yG#", "#GG#", "#gg#", "####"] : ["###", "#k#", "#k#", "#k#", "#k#", "###"], KEY);

// the keep's own cloth, on its short south face: blue, gold hemmed, the crown, a swallowtail
const BANNER = [...Array(34)].map((_, j) => [...Array(19)].map((_, i) => { const e = Math.min(i, 18 - i), tail = 33 - Math.max(0, 7 - Math.abs(i - 9)) ; if (j > tail) return "."; if (j === 0 || e === 0 || j >= tail - 1) return j === 0 ? "G" : "g"; const c = ART.crown[j - 11]?.[i - 5]; return c && c !== "." ? c : i < 6 ? "t" : i > 14 ? "r" : "s"; }).join(""));
const plan = (S, { gy, tier }) => {
  const miss = [0, 0.16, 0.32, 0.5][tier], T = (n) => tier >= n, late = [], flags = [], windows = [], burn = [], perches = [];
  const m = { miss, len: 8.5, gap: 5 }, rg = (r) => ({ miss, n: Math.round((2 * Math.PI * r) / 14.5), th: 5.5 });
  // the ward, low, and the wall, high
  S.box(WALL.x1 - 4, gy - FAR, 860, gy + FAR, WARD, { top: "td2ward", gy, seed: 3 });
  S.box(WALL.x0, gy - FAR, WALL.x1, gy + FAR, WALL.h, { seed: 7, w: 24, fw: 13 });
  S.box(WALL.x1 - 2.5, gy - FAR, WALL.x1, gy + FAR, WALL.h + 1.5, { seed: 8, top: "slab", topBase: -1, face: "plain" });
  S.merlons(WALL.x0, gy + 60, WALL.x0 + 5, gy + FAR, WALL.h, m); S.merlons(WALL.x0, gy - FAR, WALL.x0 + 5, gy - 60, WALL.h, m);
  // ---- the wall's towers, and the ward stretch by stretch ----
  for (let k = 1; k <= 4; k++) for (const s of [-1, 1]) {
    const y = gy + s * WALL_STEP * k; S.disc(TW.x, y, TW.r, TW.h, { band: 8, seed: 40 + k * 2 + s }); S.ring(TW.x, y, TW.r, TW.h, rg(TW.r));
    S.moss(TW.x - 22, y - 22, TW.x + 22, y + 22, 0.07);
    if (!T(3) && (tier < 2 || s < 0)) flags.push([...S.at(TW.x + 21, y + 10, TW.h + 4), "pennant"]);
    // k-th stretch: its middle between this tower and the one before it (or the gate)
    const c = gy + s * (WALL_STEP * (k - 1)), odd = (k + (s > 0 ? 1 : 0)) % 2;
    ward(S, c, s, odd, k, late, windows, tier);
    // a stair from the ward up to the walk, along the wall's inner side
    const sy = s > 0 ? c + 96 : c - 122; for (let i = 0; i < 7; i++) S.box(WALL.x1 - 0.5, sy + i * 3.4, WALL.x1 + 8, sy + i * 3.4 + 3.4, 1.4 + i * 1.35, { top: "slab", face: "courses", topBase: i % 2 ? 0 : -1, seed: 60 });
    for (const q of [122, 136, 150]) perches.push([...S.at(WALL.x0 + 3, c + s * (q - 10), WALL.h + 5)]);
  }
  // ---- the keep: a square court of battlements, a turret at each corner, one great roof ----
  const kn = gy + KEEP.n, ks = gy + KEEP.s, { x0, x1, h, cx, r } = KEEP, cy = (kn + ks) / 2;
  S.box(x0 - 2.5, kn - 2, x1, ks + 3, 7, { top: "slab", seed: 90 });
  S.box(x0, kn, x1, ks, h, { band: 9, seed: 91, w: 18 });
  S.merlons(x0, kn, x0 + 4, ks, h, m); S.merlons(x0, kn, x1, kn + 4, h, m); S.merlons(x0, ks - 4, x1, ks, h, m);
  S.disc(cx, cy, r - 3, h + 5, { seed: 92 }); S.cone(cx, cy, r, h + 5, 12, { trim: "gold", sides: 12, seed: 93 });
  for (const y of [kn + 4, ks - 11.5]) { S.disc(x0 + 4, y, 9, h + 8, { seed: 94, band: 6 }); if (!T(3) || y > cy) S.cone(x0 + 4, y, 10.5, h + 8, 5, { trim: "gold", sides: 8, seed: 95 }); }
  // ---- the gate, and its two towers ----
  for (const d of [GT.n, GT.s]) { S.disc(GT.x, gy + d, GT.r, GT.h, { band: 8, seed: d < 0 ? 101 : 102, w: 24 }); S.ring(GT.x, gy + d, GT.r, GT.h, { ...rg(GT.r), high: 5.5 }); S.moss(GT.x - 25, gy + d - 25, GT.x + 25, gy + d + 25, 0.06); }
  S.gate({ gy, ...GATE, east: x0, deep: 13, cloth: !T(3) });
  for (const y of [gy - 32, gy + 32]) { S.disc(741, y, 3.4, GATE.h + 2.5, { top: "iron", face: "iron", seed: 5 }); S.disc(741, y, 2.2, GATE.h + 2.6, { top: "td2hole", face: "iron", seed: 5 }); }
  if (!T(3)) { flags.push([...S.at(cx, cy, h + 17), "standard"]); }
  // ---- hurt ----
  if (T(1)) { S.crater(749, gy + 107, 8, 5, 3); S.crater(745, gy - 72, 8, 13, 5); S.crater(TW.x - 20, gy - WALL_STEP + 8, 8, 9, 6); }
  if (T(2)) { S.crater(747, gy + 78, 13, 11, 8); S.crater(751, gy - 102, 10, 4, 9); S.crater(TW.x - 14, gy + WALL_STEP - 8, 13, 9, 10); S.crater(x0 + 40, ks - 1, 8, h - 6, 11);
    hole(S, cx - 9, cy + 9, 10, h + 7, 12); burn.push([...S.at(cx - 8, cy + 9, h + 5)]); }
  if (T(3)) { S.crater(750, gy - 60, 15, 12, 14); for (const d of [-1, 1]) S.crater(757, gy + d * (WALL_STEP + 72), 15, 2, 15); S.crater(TW.x + 6, gy - WALL_STEP - 8, 16, 8, 16); hole(S, cx + 5, cy - 3, 14, h + 9, 17); S.disc(x0 + 4, kn + 4, 6.5, h + 5, { top: "td2hole", set: true, seed: 18 }); S.crater(x0 + 24, kn + 3, 7, h - 5, 18);
    burn.push([...S.at(cx + 5, cy - 3, h + 4)], ...[-1, 1].map((d) => S.at(757, gy + d * (WALL_STEP + 72), 3))); }
  // windows in the keep's south face
  for (const [x, z] of [[804, 17], [833, 17]]) { const p = S.at(x, ks, z); late.push((c) => slit(c, p[0], p[1], tier < 3)); windows.push([p[0] + 1, p[1] + 2]); }
  if (!T(3)) { const p = S.at(814, ks, h - 1); late.push((c) => stamp(c, p[0], p[1], BANNER, KEY)); }
  return { flags, windows, burn, perches, torches: [gy - 32, gy + 32].map((y) => { const p = S.at(741, y, GATE.h + 3); return [p[0], p[1] + 1]; }), stamps: (c) => late.forEach((f) => f(c)) };
};

// one stretch of the ward, from c (the gate or a tower) outward along s; `odd` picks which of the two it is
const ward = (S, c, s, odd, k, late, windows, tier) => {
  const Y = (a) => c + s * a, span = (a, b) => [Math.min(Y(a), Y(b)), Math.max(Y(a), Y(b))];
  if (odd) {                                                 // the great hall, and an old tree
    const [a, b] = span(136, 172); S.box(806, a, 860, b, 13, { seed: 120 + k }); S.gable(804, a - 2, 862, b + 2, 13, 9, "x", { pal: "slate", seed: 121 + k });
    S.box(822, a + 7, 828, a + 13, 27, { seed: 122, top: "slab" }); S.box(823.5, a + 8.5, 826.5, a + 11.5, 27.2, { top: "td2hole" });
    if (tier >= 2) hole(S, 820, b - 9, 9, 14.5, 4);
    for (const x of [812, 826]) { const p = S.at(x, b, 9); late.push((q) => slit(q, p[0], p[1], tier < 3)); windows.push([p[0] + 1, p[1] + 2]); }
    if (s < 0) late.push((q) => tree(q, 834, Y(97) - 5, 10.5, 7 + k * 3 + s));
  } else {                                                   // the well, and the stable with its hay
    const y = Y(86), x = 826; S.disc(x, y, 8.5, 4, { top: "slab", seed: 130 }); S.disc(x, y, 5.5, 2, { top: "td2water", set: true, face: "plain" }); S.box(x - 10, y - 0.75, x + 10, y + 0.75, 5.5, { top: "planks", face: "wood" }); S.box(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 6, { top: "iron", face: "iron" });
    const [a, b] = span(140, 170); S.box(814, a, 860, b, 9, { face: "wood", seed: 131 + k }); S.gable(812, a - 2, 862, b + 2, 9, 7, "x", { pal: "wood", seed: 132 + k });
    S.box(800, a + 13, 808, a + 21, 5, { top: "hay", face: "dirt" });
  }
};

const inside = (list, lo, hi) => list.filter(([, y]) => y >= lo && y <= hi);
const spots = (gy) => {
  const L = 0.22, tops = [1, -1, 2, -2, 3, -3].map((k) => [TW.x + L * TW.h, gy + k * WALL_STEP - TW.h + 10]), walk = [-1, 1, 2, -2, 3, -3].map((k) => [761 + 2, gy + Math.sign(k) * (122 + (Math.abs(k) - 1) * WALL_STEP) - WALL.h]);
  const yard = [1, -1, 2, -2, 3, -3].map((k) => [806, gy + Math.sign(k) * (122 + (Math.abs(k) - 1) * WALL_STEP), 1]);
  const beat = inside(yard, 40, 520)[0]?.[1] ?? gy + 122;
  return {
    bow: [[779, gy - 24], [779, gy + 5], ...inside(walk, 30, 550).slice(0, 2)],
    ballista: [GT.n, GT.s].map((d) => [GT.x + L * GT.h + 1, gy + d - GT.h + 10]),
    wizard: inside(tops, 34, 550).slice(0, 2), mason: inside(yard, 30, 545).slice(0, 2).map(([x, y, d]) => [Math.abs(y - beat) < 1 ? x : 793, y, d]), sentry: [790, beat - 24, beat + 10],
  };
};
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle({ plan, spots, nose: GATE.nose, reach: 30 });
