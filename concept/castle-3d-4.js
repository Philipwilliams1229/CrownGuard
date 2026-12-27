// ============ CASTLE 4 OF FIVE: THE WALLED TOWN (concept, 2026-12-27) ============
// A stout pale rampart in and out along the edge, the gate turned to the road, and a whole crowded town climbing behind it. Built with castle-3d-kit.js; every number is relative to the road's end (gy).
//   PATH = the wall from north to south ([x, y - gy, tower]); TOWN = the height of the ground inside; house() = one house from a seed; fill() crowds them in; then the landmarks (clock tower, great hall, market).
import { inSea, inRiver } from "/src/data/terrain.js";
import { scene, MATS, PAL, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { makeCastle } from "/concept/castle-td-live.js";
import { DAY } from "/src/data/sun.js";
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
PAL.t4wall = hx("1b1722 433d4e 675f6d 90878b b7ada4 d8cdbb ede4d0 fdf8e8"); PAL.t4base = hx("17141d 38333f 575160 787079 9a918f b9afa3 d2c8b6 ebe3cf");
PAL.t4orange = hx("2a0e08 5e2212 8f3718 bb4f20 df6f2e f3934a fcb873 ffdcaa"); PAL.t4rust = hx("260c0a 551a12 7f2a19 a53d22 c85630 e27848 f2a070 fbcda4"); PAL.t4plum = hx("210b10 481822 6c2630 8f3840 b05252 cb7467 e29c86 f5c8b0"); PAL.t4straw = hx("2a1a08 5c3c14 8a5e1f b5842e d6a746 ecc668 f8de92 fff2c4");
PAL.t4cream = hx("2a1c14 6b533f 9c8262 c5aa82 e6d1a6 f6e8c6 fdf5de ffffff"); PAL.t4ochre = hx("2a180a 6a4520 99692c c48f42 e0b25f f0cd84 f9e2ac fff4d2"); PAL.t4rose = hx("2a1414 6b3d36 9a6052 c48772 e0aa8e f0c8ac f9e0ca fff2e4"); PAL.t4sage = hx("141f1c 3c5349 5f7d6c 86a48c abc4a6 ccdcc2 e4ecd9 f8fbf0"); PAL.t4sky = hx("141c2c 3b5068 5b7a94 82a3b8 a9c5d1 cadde2 e2eef0 f8fcfc");
PAL.t4riv = hx("0c2c3c 1d5468 245f72 2b6b7c 347a88 3f8a94 5ba6a8 8cc8c4"); PAL.t4sea = hx("0a1e2c 123448 184a5c 1d5d6e 247684 2f929a 5cbcb8 a8e0d6"); PAL.t4hole = hx("0c0705 170d0a 21130e 2c1a13 38231a 463024 5a4132 6e5342"); PAL.t4char = hx("0e0808 1f1310 33211b 4a3228 624437 7c5a48 987560 b89680"); PAL.t4beam = hx("120806 26130c 3c2014 54301c 6e4327 8b5a36 a97650 c89a72");
// the roofs' own colours, quieter the deeper into the town they stand (0 by the wall, 2 at the back): less colour, less contrast
const T4R = { terra: hx("26100a 582214 85351d ac4b29 cc673a df8854 eeb07d f9d8ae"), brown: hx("200f0b 471d15 6a2c1f 8a3f2c a7563d be735a d59a7f ecc8ad"), slate: hx("14161d 2b303c 424956 5b6370 757d88 929aa1 b2b8bb d6dad8"), thatch: hx("261b0c 4f3a1a 755829 98773c b79855 ceb475 e2ce9a f3e8c6") };
for (const [n, P] of Object.entries(T4R)) for (let k = 0; k < 3; k++) { const mid = P[4], ct = [0.92, 0.8, 0.68][k], st = [1.02, 0.9, 0.76][k]; PAL[`t4${n}${k}`] = P.map((c, i) => { if (!i) return c; const a = c.map((v, m) => mid[m] * 0.94 + (v - mid[m]) * ct), g = a[0] * 0.35 + a[1] * 0.5 + a[2] * 0.15; return a.map((v) => Math.max(0, Math.min(255, Math.round(g + (v - g) * st)))); }); }
const cl = Math.floor;
// calm wall: long pale stones, most joints at rest
MATS.t4wall = (c) => { const h = c.o.sh ?? 4.4, w = c.o.sw ?? 9, row = cl(c.v / h), off = rnd(row, c.seed, 3) * w, k = cl((c.u + off) / w), fu = c.u + off - k * w, fv = c.v - row * h, r = rnd(k, row, c.seed + 5), q = rnd(k * 3, row, c.seed + 9); let t = r < 0.1 ? -1 : r > 0.9 ? 0.6 : 0; if (q > 0.45 && (fv < c.pv || (fu < c.pu && q > 0.6))) t -= 1; const m = lump(c.W[0], c.W[1], 7, 61) * 0.8 + rnd(c.W[0], c.W[1], 62) * 0.2; if (m < (c.o.moss ?? 0.1) * (c.v < 7 ? 2.6 : 1)) return ["moss", t]; return [c.o.pal || "t4wall", t]; };
// tiles: courses with a lip, a few lighter and darker, never busy
// a broken roof: brown rafters and laths over a dark loft, the tiles torn along the rim (HOLES = every bite, in the world)
const HOLES = [], bt = (g, x, y, z, r) => { const c = Math.cos(g.r), q = Math.sin(g.r); g.bite(x, y, z, r); HOLES.push([g.ox + x * c - y * q, g.oy + x * q + y * c, g.z + z, r]); };
const holed = (c) => { for (const b of HOLES) { const dx = c.x - b[0], dy = c.y - b[1], dz = c.z - b[2], q = dx * dx + dy * dy + dz * dz; if (q > (b[3] * 1.15 + 2) ** 2) continue; const k = b[3] * (0.8 + 0.34 * lump(c.x + c.z, c.y * 1.3 + c.z * 0.7, 2.5, 91)), e = Math.sqrt(q) - k; if (e > 1.4) continue; const r = rnd(cl(c.u / 1.3), cl(c.v / 1.6), 77);
  if (e > 0) return e < 0.6 || r < 0.3 ? ["t4beam", r < 0.5 ? 0 : 1.4] : null;
  const f = mod(c.u, 3.6), l = mod(c.v, 4.2); if (f < 1.1) return ["wood", f < 0.55 ? 1 : -0.4]; if (l < 0.65 && rnd(cl(c.u / 3.6), cl(c.v / 4.2), 79) < 0.75) return ["wood", -0.8]; return ["t4hole", l > 3.5 || e > -1 ? -2 : 0]; } return null; };
MATS.t4slate = (c) => holed(c) || MATS.slate(c);
MATS.t4tile = (c) => { const hl = HOLES.length && holed(c); if (hl) return hl; const h = c.o.th ?? 2.1, w = 2, row = cl(c.v / h), fv = c.v - row * h, a = c.u / w + (row % 2 ? 0.5 : 0), k = cl(a), fu = mod(a, 1), r = rnd(k, row, c.seed), p = lump(c.u, c.v, 5, c.seed); return [c.o.pal || "t4orange", (fv < c.pv ? -1 : 0) + (fu < c.pu / w * 0.9 && r > 0.35 ? -0.5 : 0) + (r < 0.07 ? -1 : r > 0.94 ? 1 : 0) + (p > 0.68 ? 0.5 : p < 0.3 ? -0.5 : 0)]; };
// half-timber: posts, a rail, braces at the corners only; the plaster between is plain
MATS.t4timber = (c) => { const L = c.len || 20, H = c.high || 9, x = c.u + L / 2, n = Math.max(2, Math.round(L / 5.2)), st = L / n, f = mod(x, st), v = c.v, b = 0.6, e = Math.min(x, L - x); if (e < 1 || v < 1 || v > H - 0.8 || f < b || f > st - b) return ["t4beam", v > H - 0.8 ? 1 : 0.4]; if (e < st && Math.abs(e / st - (1 - v / H)) < 0.11 && c.o.brace !== 0) return ["t4beam", 0.4]; if (c.o.rail && Math.abs(v - H * 0.45) < 0.5) return ["t4beam", 0.4]; return [c.o.pl || "t4cream", lump(c.W[0], c.W[1], 5, 45) < 0.26 ? -0.7 : 0]; };
MATS.t4plaster = (c) => [c.o.pl || "t4cream", lump(c.W[0], c.W[1], 5, 45) < 0.28 ? -0.7 : 0];
MATS.t4stripe = (c) => [mod(c.u, 3) < 1.5 ? c.o.pal || "red" : "t4cream", 0.6];
MATS.t4beam = (c) => ["t4beam", 0.6];
MATS.t4flat = (c) => [c.o.pal || "t4cream", c.o.t0 || 0];
MATS.t4ground = (c) => { if (c.z < 1 && c.n[2] > 0.72) { const [, t] = MATS.water({ ...c, o: {} }); return ["t4sea", Math.min(2, t) - 0.4]; } const LY = c.y * Math.sin(42 * Math.PI / 180) - GY; if (PATH === COAST && LY > 286 && LY < 440 && c.n[2] > 0.72) { const e = mod(c.y, 3.4) < 0.5 || mod(c.x + cl(c.y / 3.4) * 3, 6) < 0.5; return ["t4base", (e ? -1 : rnd(cl(c.x / 6), cl(c.y / 3.4), 6) > 0.8 ? 0.6 : 0) - 0.3]; } if (c.n[2] > 0.72 && Math.abs(c.x - street(LY)) < 3.4 + lump(c.x, c.y, 4, 8) * 1.4) { const e = mod(c.y, 2.8) < 0.5 || mod(c.x + cl(c.y / 2.8) * 2, 4) < 0.5; return ["earth", (e ? -0.6 : 0.4) + 0.9]; } if (c.n[2] < 0.72) { const [p, t] = MATS.t4wall({ ...c, u: c.x + c.y * 0.6, v: c.z, pu: 0.6, pv: 0.7, seed: 3, o: { sw: 5, sh: 3, moss: PATH === COAST ? 0 : 0.3 } }); return [p === "moss" ? p : "t4base", t]; } const g = lump(c.W[0], c.W[1], 6, 46), k = lump(c.W[0], c.W[1], 13, 47); if (k > 0.66) return ["grass", g > 0.6 ? 0.5 : -0.5]; const s = rnd(c.W[0] >> 2, c.W[1] >> 1, 49); return ["dirt", (g > 0.6 ? 0.5 : 0) + (s < 0.12 ? -1 : s > 0.93 ? 1 : 0)]; };
const CROWN = ["gg.ggg.gg", "gg.ggg.gg", "ggggggggg", "ggggggggg", "ggggggggg"];
MATS.t4banner = (c) => { const L = c.len, H = c.high, x = c.u + L / 2, e = Math.min(x, L - x), tl = (c.o.tail || 0) * (1 - Math.abs(c.u) / (L / 2)), P = (L - 2.2) / 9; if (c.v < tl) return null; if (e < 0.75 || c.v > H - 0.9 || c.v < tl + 0.9) return ["gold", 0]; const E = CROWN[cl((H * 0.56 + 3 * P + (c.o.tail || 0) * 0.3 - c.v) / P)]?.[cl(c.u / P + 4.5)]; return E === "g" ? ["gold", 1] : ["blue", c.u < -L * 0.22 ? 0.4 : c.u > L * 0.22 ? -0.8 : 0]; };
const CLOCK = (c) => { const v = c.v - 4.6, r = Math.hypot(c.u, v); if (r > 4.6) return null; if (r > 3.7) return ["gold", 1]; const a = mod(Math.atan2(c.u, v) * 6 / Math.PI + 0.5, 12); if (r > 2.7 && Math.abs(a - Math.round(a) + (a % 3 < 1 ? 0 : 0) - 0) > 9) return ["ink", 0]; if (Math.abs(c.u) < 0.3 && v > -0.3 && v < 2.9) return ["ink", 0]; if (Math.abs(v + c.u * 0.0) < 0.3 && c.u > -0.3 && c.u < 2.1) return ["ink", 0]; if (r > 3 && (Math.abs(c.u) < 0.3 || Math.abs(v) < 0.3)) return ["ink", 3]; return ["snow", 1]; };

const LAND = [[862, -382], [758, -352, "cone"], [752, -306, "bastion"], [790, -260, "pier"], [750, -220, "cone2"], [748, -168, "bastion"], [754, -96, "round"], [788, -48, "pier"], [748, -8], [806, 34], [757, 90, "round"], [752, 155, "bastion"], [792, 195, "pier"], [757, 229, "cone"], [806, 267, "square"], [862, 280]];
// where the sea comes in to the wall the town runs on down it: a straight sea wall, no pockets
const COAST = [...LAND.slice(0, -2), [751, 270, "square"], [750, 336, "round"], [759, 368], [764, 380], [751, 424, "bastion"], [750, 484, "cone2"], [751, 546, "square"], [750, 640]]; let PATH = LAND;
// where a river runs in: the wall leaves room for a water gate
const RIVER = LAND.flatMap((p) => p[1] === 90 ? [[757, 84, "round"], [764, 122], [768, 132]] : [p]).map((p) => p[1] === 155 ? [752, 176, "bastion"] : p[1] === 195 ? [790, 212, "pier"] : p[1] === 229 ? [757, 242, "cone"] : p[1] === 267 ? [806, 278, "square"] : p[1] === 280 ? [862, 290] : p);
const wallX = (y) => { for (let i = 0; i < PATH.length - 1; i++) { const [ax, ay] = PATH[i], [bx, by] = PATH[i + 1]; if (y >= ay && y < by) return ax + (bx - ax) * (y - ay) / (by - ay); } return 1e9; };
// the ground inside: terraces climbing inward (east) and away (north), from each bay's own wall
let PADS = [];
// the main street winds north and south through the whole town; BASIN is Gullwick's harbour inside the wall
const street = (y) => 806 + 6 * Math.sin(y / 34), BASIN = [767, 352, 864, 396];
const rawH = (x, y) => { const d = x - wallX(y); if (d < 0) return null; if (PATH === COAST && y > 286 && y < 440) return x > BASIN[0] && y > BASIN[1] && y < BASIN[3] ? 0.5 : 6; for (const [px, py, r, h] of PADS) if (Math.hypot((x - px), (y - py) / 0.67) < r) return h; return 4 + Math.max(0, Math.min(4, cl((d - 15) / 26))) * 8; };

// ---- one house ---- g = its frame at the ground (z 0 = the terrace); everything from the seed
const house = (g, s, R, sm) => { const hurt = R.hurt; if (hurt > 1) R.pal = "t4char";
  const r = (k) => rnd(s, k, 401), { w, d, rot, pal, fl } = R, east = mod(rot, 360) < 180, side = east ? "e" : "w", sx = east ? 1 : -1;
  const pl = ["t4cream", "t4cream", "t4ochre", "t4rose", "t4cream", "t4sage", "t4sky"][cl(r(1) * 7)], stoneFoot = r(2) < 0.45, sh = ["green", "blue", "red", "t4beam"][cl(r(3) * 4)];
  const win = (L, v, n, h = 4) => [...Array(n)].map((_, i) => ({ u: n > 1 ? (i - (n - 1) / 2) * (L - 4) / n * 1.0 : 0, v, w: 2.6, h, kind: "window", deep: 0.6, frame: 0.5, fpal: "t4beam", pane: 1.3, unlit: r(30 + i + v * 3) < 0.5 }));
  const on = (f, a) => a.map((q) => ({ on: f, ...q })), nS = w > 17 ? 3 : 2, nE = d > 15 ? 2 : 1, h0 = 9, dx = (r(4) < 0.5 ? -1 : 1) * w * 0.27;
  g.box(0, 0, -10, w + 0.8, d + 0.8, 11.5, { mat: "stone", pal: "t4base" });
  const door = { on: "s", u: dx, v: 0.5, w: 4, h: 7, kind: "door", arch: r(5) < 0.5, deep: 1, frame: 0.7, pal: r(6) < 0.4 ? "blue" : r(6) < 0.6 ? "green" : "wood", fpal: "t4beam" };
  g.box(0, 0, 1, w, d, h0, { mat: stoneFoot ? "stone" : "t4plaster", pal: stoneFoot ? "t4base" : undefined, pl, feat: [door, { ...win(w, 3, 1)[0], on: "s", u: -dx }, ...on(side, win(d, 3, nE))] });
  g.box(dx, d / 2 + 1, 9, 6, 2, 0.7, { mat: "t4tile", whole: 1, pal, top: "t4tile" });
  let z = 1 + h0, W = w, D = d;
  for (let i = 1; i < fl; i++) {
    const j = i === 1 ? 2 : 1.2; W += j; D += j; g.box(0, 0, z, W, D, 1, { mat: "t4beam", top: "t4beam" });
    if (i === 1) for (let k = 0, n = Math.round(W / 3.4); k <= n; k++) g.box(-W / 2 + 0.5 + (k * (W - 1)) / n, D / 2 - 0.2, z - 0.9, 0.8, 1, 1, { mat: "t4beam", top: "t4beam", noline: true });
    g.box(0, 0, z + 1, W, D, 8, { mat: "t4timber", pl, brace: r(7) < 0.7 ? 1 : 0, feat: [...on("s", win(W, 2.4, nS)), ...on(side, win(D, 2.4, nE))] });
    if (i === 1 && r(8) < 0.6) for (const q of win(W, 2.4, nS)) { g.box(q.u, D / 2 + 0.6, z + 2.2, 3.4, 1.2, 1, { mat: "leaf", top: "leaf", noline: true }); g.box(q.u - 0.7, D / 2 + 0.9, z + 3, 0.9, 0.9, 0.6, { mat: "t4flat", pal: r(9) < 0.5 ? "red" : "snow", t0: 1, noline: true }); }
    else if (i === 1) for (const q of win(W, 2.4, nS)) for (const a of [-1, 1]) g.box(q.u + a * 2.1, D / 2 + 0.15, z + 3.2, 1, 0.4, 4.2, { mat: "t4flat", pal: sh, noline: true });
    z += 9;
  }
  const rise = (D / 2 + 1.4) * R.pitch, RW = W + 2.4, RD = D + 3;
  g.gable(0, 0, z, RW, RD, rise, { mat: "t4tile", whole: 1, gmat: "t4beam", pal });
  g.gable(sx * 0.4, 0, z, RW, RD - 2.6, rise - 1.5, { mat: "t4tile", whole: 1, gmat: "t4timber", pl, brace: 0, pal, feat: rise > 11 ? [{ on: side, u: 0, v: 1.6, w: 2.4, h: 3.6, kind: "window", deep: 0.6, frame: 0.5, fpal: "t4beam", pane: 1.2 }] : [] });
  g.box(0, 0, z + rise - 0.7, RW + 0.4, 1.3, 1.1, { mat: "t4tile", whole: 1, top: "t4tile", pal, tone: 0.6, noline: true });
  const nd = Math.abs(rot) < 46 ? R.dorm ?? 0 : 0; for (let i = 0; i < nd; i++) { const u = nd > 1 ? (i - 0.5) * W * 0.5 : (r(12) - 0.5) * W * 0.4, y = RD * 0.27, z1 = z + rise * (1 - (y * 2) / RD) - 1.5, f = g.at(u, y, z1); f.box(0, 0, 0, 4.6, 6, 5, { mat: "t4plaster", pl, feat: [{ on: "s", u: 0, v: 1, w: 2.4, h: 3.4, kind: "window", deep: 0.5, frame: 0.5, fpal: "t4beam", pane: 1.2 }] }); f.at(0, -0.6, 5, 90).gable(0, 0, 0, 8.4, 6.6, 3.8, { mat: "t4tile", whole: 1, gmat: "t4beam", pal }); }
  if (hurt) { bt(g, -sx * W * 0.1, D * 0.2, z + rise * 0.75, 5 + hurt * 1.6); if (hurt > 1) bt(g, sx * W * 0.4, D * 0.35, z + rise * 0.35, 6); }
  if (R.chim) { const cx = -sx * W * (0.2 + 0.2 * r(13)), cy = (r(14) < 0.5 ? 0.12 : -0.16) * RD, ch = z + rise + 3 + r(15) * 4, zb = z + rise * 0.3; g.box(cx, cy, zb, 3, 2.8, ch - zb, { mat: "brick", pal: r(16) < 0.3 ? "t4base" : "t4brown1", top: "ink" }); g.box(cx, cy, ch, 3.8, 3.6, 0.9, { mat: "t4flat", pal: "t4base", t0: 0, top: "t4flat" }); g.cyl(cx, cy, ch + 0.9, 0.8, 1.5, { mat: "t4flat", pal: "t4terra0", top: "ink", noline: true });
  if (r(17) < 0.6) sm.push(g.p(cx, cy, ch + 3)); }
};

// a bell-cast cone of tiles (its skirt never flatter than the camera can see round)
const bell = (g, x, y, z, r, rise, o) => { const k = rise * 0.2, dr = Math.min(r * 0.34, k * 0.92); g.cyl(x, y, z, r, k, { ...o, r2: r - dr, top: o.mat, slope: true }); g.cyl(x, y, z + k, r - dr, rise - k, { ...o, r2: 0.05, slope: true, v0: k }); };
let GY = 0;
// ---- what moves ---- chimney smoke (three baked puffs) and the windmill's sails (16 baked turns)
let PUFF = null, SAIL = null;
const puffs = () => PUFF || (PUFF = [2, 3, 4, 5].map((r) => { const c = document.createElement("canvas"); c.width = c.height = r * 2 + 2; const k = c.getContext("2d"); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const a = x - r - 0.5, b = y - r - 0.5, d = Math.hypot(a, b) + (rnd(x >> 1, y >> 1, r) - 0.5) * 1.6; if (d > r) continue; k.fillStyle = a + b < -r * 0.5 ? "#fbf6ee" : a + b > r * 0.7 ? "#b9b3bd" : "#ddd8d8"; k.fillRect(x, y, 1, 1); } return c; }));
const sails = () => SAIL || (SAIL = [...Array(16)].map((_, f) => { const n = 104, c = document.createElement("canvas"); c.width = c.height = n; const k = c.getContext("2d"), g = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = (x - n / 2 + 0.5) / 2, Yy = (y - n / 2 + 0.5) / 2, X2 = X / 0.93, Y2 = (Yy - X2 * 0.27) / 0.76, r = Math.hypot(X2, Y2); if (r > 27) continue; const a = mod(Math.atan2(Y2, X2) - f * Math.PI / 32, Math.PI / 2), u = r * Math.cos(a), v = r * Math.sin(a); const q = a > Math.PI / 4 ? [r * Math.cos(a - Math.PI / 2), r * Math.sin(a - Math.PI / 2)] : [u, v]; let col = null; if (Math.abs(q[1]) < 0.75 && q[0] < 26.5) col = "#6e4327"; else if (q[0] > 6 && q[0] < 26 && q[1] > 0 && q[1] < 6.4) col = q[1] > 5.7 || mod(q[0], 4) < 0.55 || q[0] > 25.4 ? "#8b5a36" : q[1] > 3 && q[1] < 3.5 ? "#c5aa82" : "#f6e8c6"; if (r < 2) col = "#3c2014"; if (col) g.push([x, y, col]); } const has = new Set(g.map(([x, y]) => y * n + x)); k.fillStyle = "#1c0e08"; for (const [x, y] of g) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has.has((y + b) * n + x + a)) k.fillRect(x + a, y + b, 1, 1); for (const [x, y, q] of g) { k.fillStyle = q; k.fillRect(x, y, 1, 1); } return c; }));
const live = (sm, mill, tier) => (ctx, time) => {
  if (mill) { const [[x, y]] = mill, f = tier > 1 ? 3 : cl(time * 7) % 16; ctx.drawImage(sails()[f], cl(x * 2) / 2 - 26, cl(y * 2) / 2 - 26, 52, 52); }
  if (tier < 3) sm.forEach(([x, y], i) => { for (let k = 0; k < 5; k++) { const p = mod(time * 0.2 + k / 5 + i * 0.29, 1), P = puffs()[Math.min(3, cl(p * 4.4))], w = P.width / 2; ctx.globalAlpha = p < 0.55 ? 0.85 : p < 0.8 ? 0.55 : 0.28; ctx.drawImage(P, cl((x + Math.sin(p * 5 + i) - p * 7 - w / 2) * 2) / 2, cl((y - p * 15 - w / 2) * 2) / 2, w, w); } ctx.globalAlpha = 1; });
};
const plan = (S, { gy, tier, ya, yb }) => {
  GY = gy; HOLES.length = 0; const M = 0.09, sn = S.sn, cs = S.cs, Y = (y) => gy + y, stone = { mat: "t4wall", moss: M }, cap = { mat: "t4flat", pal: "t4wall", t0: 0.4, top: "cap" };
  const flags = [], torches = [], smoke = [], bow = [], bal = [], wiz = [], mas = [], sentry = [], burn = [], perches = [];
  const vis = (p) => p[1] > 34 && p[1] < 548;
  const hallAt = gy > 175 ? [810, -102] : [811, 100];
  PATH = [440, 480, 520, 555].some((y) => y > gy + 230 && inSea(722, y, 0)) ? COAST : [90, 105, 120, 135].some((y) => inRiver(738, gy + y, 0)) ? RIVER : LAND; const END = PATH[PATH.length - 1][1];
  PADS = []; PADS = [[hallAt[0] - 4, hallAt[1] + 8, 38, 16], [826, -20, 16, 12]];
  // ---- the ground inside ----
  const y0 = Math.max(ya - 40, Y(-382)), y1 = Math.min(yb + 60, Y(END)), GW = 240, GH = Math.max(2, cl((y1 - y0) * 2)), hm = new Float32Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) hm[j * GW + i] = rawH(740 + i / 2, y0 + j / 2 - gy) ?? -1;
  const Hg = (x, y) => { const i = Math.round((x - 740) * 2), j = Math.round((y - y0) * 2); if (i < 0 || j < 0 || i >= GW || j >= GH) return null; const h = hm[j * GW + i]; return h < 0 ? null : h; };
  S.field(741, y0, 859, y1, Hg, { mat: "t4ground", max: 38, noline: true });
  S.field(746, Y(-14), 792, Y(40), () => 0.12, { max: 1, noline: true, notuft: true, noshadow: true, mat: (c) => { const X = c.x - 774, Q = c.y - Y(9) / sn, u = X * 0.755 + Q * 0.656, v = -X * 0.656 + Q * 0.755 - 11; if (v < -3 || Math.abs(u) > 19) return null; const row = cl(v / 2.8), a = u / 4 + (row % 2) * 0.5, r = rnd(cl(a), row, 5); if (r < (v - 3) / 15 + Math.max(0, Math.abs(u) - 14) / 7) return null; const e = mod(a, 1) < 0.13 || mod(v / 2.8, 1) < 0.2; return ["t4base", (e ? -1.6 : r > 0.8 ? 0.8 : 0) + 0.2]; } });
  // ---- the wall ----
  const H = 27, T = 10, run = (a, b, i) => {
    const dx = b[0] - a[0], dy = (b[1] - a[1]) / sn, L = Math.hypot(dx, dy), my = Y((a[1] + b[1]) / 2); if (my < ya - 90 || my > yb + 90) return; const rot = Math.atan2(dy, dx) * 180 / Math.PI, g = S.at((a[0] + b[0]) / 2, my, rot);
    g.box(0, 0, 0, L, T, H, { ...stone, sw: 10, sh: 4.6 }); g.box(0, 0.8, 0, L, T, 5, { ...stone, pal: "t4base", sw: 11, sh: 5 });
    if (rot < 100) { for (let k = 0, n = Math.round(L / 4.2); k <= n; k++) g.box(-L / 2 + (k * L) / n, T / 2 + 0.6, H - 3.4, 1.5, 1.6, 2, cap); }
    g.box(0, 0.6, H - 1.4, L, T + 2, 1.6, { ...cap, top: "flags", pal: "t4wall" }); g.merlons(0, 0.6, H + 0.2, L, T + 2, { ...cap, sides: "s", mw: 3.6, gap: 2.6, miss: tier * 0.13 }); g.box(0, -T / 2 + 0.2, H + 0.2, L, 1, 1.4, cap);
    if (tier && rot < 100) for (let k = 0; k < tier; k++) bt(g, (rnd(i, k, 31) - 0.5) * L * 0.8, T / 2 + 2, H + 3 - rnd(i, k, 32) * 5, 4 + tier + rnd(i, k, 33) * 2);
    if (rot < 80 && L > 45) { const n = i * 31; for (const u of i === 6 ? [-L * 0.3] : [-L * 0.3, L * 0.17]) if (rnd(n, u | 0, 3) < 0.75) for (let k = 0; k < 4; k++) g.ball(u + (rnd(n, k, 4) - 0.5) * 3, T / 2 + 0.7, 3 + k * 3.6, 4 - k * 0.5, 1.1, 3.6, { pal: k > 2 ? "moss" : "leaf", noline: true }); for (const u of [-L * 0.02]) { g.box(u, T / 2 + 1, 0, 4, 3.4, 15, { ...stone, sw: 6 }); g.box(u, T / 2 + 0.6, 15, 3.2, 2, 3, cap); } }
    return g;
  };
  for (let i = 0; i < PATH.length - 1; i++) if (i !== 8) { const w = run(PATH[i], PATH[i + 1], i); if (w && (i === 6 || i === 11 || i === 2)) bow.push([S, w, 0, 1, H + 0.2]); }
  for (const [a, b] of [[-168, -96], [90, 155]]) { const y0 = Y(a + 13) - H * cs, y1 = Y(b) - (b < 0 ? 44 : 38); if (y0 > 30 && y1 < 545 && !(PATH === RIVER && a > 0)) sentry.push([751, y0, y1]); }
  // ---- its towers: no two alike ----
  const open = (g, r, h, o = {}) => { g.cyl(0, 0, 0, r + 1.4, 7, { ...stone, pal: "t4base", r2: r, sw: 8 }); g.cyl(0, 0, 0, r, h, { ...stone, sw: 9, feat: (o.slits || [10, 60]).map((on, i) => ({ on, v: h * 0.45 + i * 3, w: 1.3, h: 6, kind: "slit" })) }); g.corbels(0, 0, h - 2, r, cap); g.cyl(0, 0, h, r + 1.8, 2.4, { ...cap, top: "flags" }); g.ring(0, 0, h + 2.4, r + 1.8, { ...cap, miss: tier * 0.13 }); return h + 2.4; };
  const coned = (g, r, h, rise, pal, o = {}) => { g.cyl(0, 0, 0, r + 1.4, 7, { ...stone, pal: "t4base", r2: r, sw: 8 }); g.cyl(0, 0, 0, r, h, { ...stone, sw: 9, feat: [{ on: 15, v: h * 0.4, w: 1.3, h: 6, kind: "slit" }] }); g.corbels(0, 0, h - 2, r, cap); g.cyl(0, 0, h, r + 1.6, 8, { mat: "t4plaster", feat: [-50, -10, 30, 70].map((on) => ({ on, v: 1.8, w: 2.6, h: 4.2, kind: "window", deep: 0.7, frame: 0.6, fpal: "t4beam", pane: 1.3 })) }); g.cyl(0, 0, h + 7.4, r + 2, 0.9, { mat: "t4beam" }); bell(g, 0, 0, h + 8, r + 3.4, rise, { mat: "t4tile", whole: 1, pal, th: 2.3 }); g.ball(0, 0, h + 8 + rise, 0.9, 0.9, 1.3, { mat: "gold" }); return h + 8 + rise + 1; };
  const bastion = (g, w, d, h) => { g.box(0, 0, 0, w + 2, d + 2, 5.5, { ...stone, pal: "t4base", sw: 11 }); g.box(0, 0, 0, w, d, h, { ...stone, sw: 10, sh: 4.8, feat: [{ on: "s", u: -w * 0.25, v: h * 0.45, w: 1.3, h: 6, kind: "slit" }, { on: "s", u: w * 0.25, v: h * 0.45, w: 1.3, h: 6, kind: "slit" }] }); g.corbels(0, 0, h - 2, [w, d], cap); g.box(0, 0, h, w + 3.4, d + 3.4, 2.2, { ...cap, top: "flags" }); g.merlons(0, 0, h + 2.2, w + 3.4, d + 3.4, { ...cap, miss: tier * 0.13 }); return h + 2.2; };
  PATH.forEach(([x, y, k], i) => { if (!k || Y(y) < ya - 60 || Y(y) > yb + 130) return; const s = rnd(i, 7, 7);
    if (k === "round") { const g = S.at(x, Y(y)), z = open(g, 12, 38 + s * 5); wiz.push([S, g, 0, 1, z]); }
    else if (k === "bastion") { const g = S.at(x + 3, Y(y), 24), z = bastion(g, 30, 19, 32 + s * 3); mas.push([S, g, 5, 1, z]); }
    else if (k === "cone") { const g = S.at(x, Y(y)); flags.push([...g.p(0, 0, coned(g, 12.5, 40 + s * 6, 30, "t4terra0")), "pennant"]); }
    else if (k === "cone2") { const g = S.at(x, Y(y)); flags.push([...g.p(0, 0, coned(g, 10.5, 36, 34, "t4terra0")), "pennant"]); }
    else if (k === "square") { const g = S.at(x, Y(y), 30), z = bastion(g, 20, 20, 36); bow.push([S, g, 0, 2, z]); }
    else { const g = S.at(x, Y(y), 35); g.box(0, 0, 0, 13, 13, 33, stone); g.hip(0, 0, 33, 16, 16, 11, { mat: "t4tile", whole: 1, pal: "t4brown0" }); } });
  // ---- a water gate where a river runs in under the wall ----
  const wet = []; for (let y = Y(-300); y < Y(300); y += 2) if (inRiver(738, y, 0)) wet.push(y);
  if (PATH === COAST) wet.push(Y(360), Y(382));
  if (wet.length && Math.abs(wet[0] - gy) > 40) { const yr = (wet[0] + wet[wet.length - 1]) / 2, x = Math.max(751, Math.min(772, wallX(yr - gy) - 10)), f = S.at(x + 1, yr + 6, 44), w = Math.max(24, Math.min(36, (wet[wet.length - 1] - wet[0]) * 1.1)); f.box(0, -2, 0, w + 12, 17, 31, { ...stone, sw: 8, feat: [{ on: "s", u: 0, v: 0, w: w - 2, h: 17, kind: "gate", arch: true, deep: 5, frame: 2.2, fpal: "t4base", up: 5, sillpal: "t4riv" }] }); f.corbels(0, -2, 29, [w + 12, 17], cap); f.box(0, -2, 31, w + 15, 20, 2, { ...cap, top: "flags" }); f.merlons(0, -2, 33, w + 15, 20, { ...cap, miss: tier * 0.13 }); f.box(0, 7, 20.5, 6, 0.6, 9.5, { mat: "cloth" }); }
  // ---- the gate ----
  const g = S.at(774, Y(9), 41), GH0 = 43;
  const gate = () => {
    g.box(0, -3, 0, 56, 28, GH0, { ...stone, sw: 10, sh: 5, feat: [{ on: "s", u: 0, v: 0, w: 26, h: 30, kind: "gate", arch: true, deep: 9, frame: 3, fpal: "t4base", up: 16 }] });
    g.box(0, 11.2, GH0 - 9.5, 56, 0.8, 1, { mat: "gold" }); g.corbels(0, -3, GH0 - 2, [56, 28], cap); g.box(0, -3, GH0, 58, 31, 2.4, { ...cap, top: "flags" }); g.merlons(0, -3, GH0 + 2.4, 58, 31, { ...cap, sides: "sn", miss: tier * 0.13 });
    const zs = []; for (const [x, r, h] of [[-35, 14.5, 51], [35, 15.5, 60]]) { const t = g.at(x, 3); zs.push(open(t, r, h, { slits: x < 0 ? [5, 62] : [-28, 20] })); t.cyl(0, 0, h * 0.62, r + 0.6, 1.2, cap); t.cyl(0, 0, h - 9, r + 0.5, 1, { mat: "gold" }); }
    // the gate captain's chamber behind the bowmen, under the crown's blue
    const k = g.at(0, -10.5, GH0 + 2.4); k.box(0, 0, 0, 30, 12, 13, { ...stone, sw: 7, sh: 4, feat: [-9, 0, 9].map((u) => ({ on: "s", u, v: 4.5, w: 3, h: 6, kind: "window", arch: true, frame: 0.8 })) }); k.box(0, 0, 13, 32, 14, 1.2, cap); k.gable(0, 0, 14.2, 33, 16, 15, { mat: "t4slate", whole: 1, pal: "blue", th: 2.4, gmat: "t4wall" }); k.box(0, 0, 28.8, 33, 1, 1.2, { mat: "gold" }); for (const x of [-16.5, 16.5]) k.ball(x, 0, 30.6, 1.1, 1.1, 1.7, { mat: "gold" });
    g.box(0, 11.8, 33.6, 8.6, 0.7, 10.6, { mat: "t4banner", tail: 0 });
    for (const x of [-35, 35]) g.at(x, 3, 0, x < 0 ? 8 : -22).box(0, x < 0 ? 14.8 : 15.8, x < 0 ? 25 : 32, 9, 0.7, 18, { mat: "t4banner", tail: 3.4, emblem: "crown" });
    torches.push(g.p(-17.5, 12, 15), g.p(17.5, 12, 15)); return zs;
  };
  const [zn, zs] = gate(); bal.push([S, g, -35, 4, zn], [S, g, 35, 4, zs]); bow.unshift([S, g, -12, 5, GH0 + 2.4], [S, g, 12, 5, GH0 + 2.4]);
  flags.push([...g.p(0, -10.5, GH0 + 31), "pennant"]);
  // the horde's work: corners out of the towers and the wall, the banners' stone scorched, the captain's roof holed
  if (tier) { bt(g, -49, 10, 52, 7); bt(g, -20, 11, 47, 4.5); bt(g, 46, 14, 62, 6); }
  if (tier > 1) { bt(g, -46, 14, 34, 7); bt(g, 48, 12, 46, 8); bt(g, 10, -4, GH0 + 28, 8); bt(g, 17, 12, 33, 5); burn.push(g.p(8, -8, GH0 + 24)); }
  if (tier > 2) { bt(g, -44, 14, 14, 7); bt(g, -50, 3, 50, 13); bt(g, 46, 18, 26, 8); bt(g, -14, -4, GH0 + 28, 8); bt(g, -24, 11, 38, 6); }
  // ---- landmarks ----
  const taken = []; const keep = (x, y, r) => taken.push([x, y / sn, r]);
  const at = (x, y, rot) => S.at(x, Y(y), rot, Hg(x, Y(y)) ?? 6);
  { // the clock tower, over the gate
    const c = at(826, -20, 32), h = 62; keep(826, -20, 13); c.box(0, 0, -20, 19, 19, 27, { ...stone, pal: "t4base" }); c.box(0, 0, 0, 16.5, 16.5, h, { ...stone, sw: 8, feat: [{ on: "s", u: 0, v: 20, w: 3, h: 8, kind: "window", arch: true, frame: 0.9 }, { on: "e", u: 0, v: 20, w: 3, h: 8, kind: "window", arch: true, frame: 0.9 }] });
    for (const z of [34, h - 13]) c.box(0, 0, z, 18, 18, 1.4, cap); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.box(a * 8, b * 8, 0, 2.4, 2.4, h, { ...cap });
    c.box(0, 8.6, h - 11, 9.4, 0.8, 9.4, { mat: CLOCK, noline: true }); c.at(0, 0, 0, -90).box(0, 8.6, h - 11, 9.4, 0.8, 9.4, { mat: CLOCK, noline: true });
    c.corbels(0, 0, h - 1, [16.5, 16.5], cap); c.box(0, 0, h, 20, 20, 1.6, cap); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [1, 0]]) c.box(a * 8, b * 8, h + 1.6, 2, 2, 9, { ...cap }); c.box(0, 0, h + 1.6, 11, 11, 9, { mat: "ink", top: "ink" }); c.ball(0, 3, h + 6, 3, 3, 3.4, { mat: "gold" }); if (tier) bt(c, 9, 9, h + 14, 6); if (tier > 1) { bt(c, 4, 6, h + 28, 7); bt(c, -9, 9, h - 16, 5); burn.push(c.p(0, 4, h + 20)); }
    c.box(0, 0, h + 10.6, 20, 20, 1.4, cap); c.hip(0, 0, h + 12, 23, 23, 9, { mat: "t4slate", whole: 1, pal: "blue", th: 2.2, ridge: 9 }); c.ngon(0, 0, h + 18, 7, 24, 8, { r2: 0.05, mat: "t4slate", whole: 1, pal: "blue", th: 2.2 }); c.ball(0, 0, h + 42.5, 1.2, 1.2, 1.6, { mat: "gold" }); flags.push([...c.p(0, 0, h + 43), gy > 130 && gy <= 175 ? "standard" : "pennant"]);
  }
  { // the great hall, the crown's blue roof
    const c = at(...hallAt, 28).at(0, 0, 5), z = 25; for (const k of [-16, 0, 16]) for (const m of [0, 20, 34]) keep(hallAt[0] + k * 0.88 - m * 0.47, hallAt[1] + (k * 0.47 + m * 0.88) * sn, m > 30 ? 10 : 14);
    c.box(0, 0, -20, 50, 27, 23, { ...stone, pal: "t4base" }); c.box(0, 0, 0, 46, 23, z, { ...stone, sw: 8, feat: [...[-14, -4.6, 4.6, 14].map((u) => ({ on: "s", u, v: 7, w: 4, h: 12, kind: "window", arch: "point", frame: 0.9 })), { on: "e", u: 0, v: 0.5, w: 7, h: 12, kind: "door", arch: "point", frame: 1.4, pal: "blue" }] });
    for (const u of [-22, -9.3, 0, 9.3, 22]) { c.box(u, 12.6, 0, 2.6, 3, 15, cap); c.box(u, 12, 15, 2.2, 2, 5, cap); }
    c.box(0, 0, z, 49, 26, 1.4, cap); c.gable(0, 0, z + 1.4, 48, 27, 24, { mat: "t4slate", whole: 1, pal: "blue", gmat: "t4wall", th: 2.4, feat: [{ on: "e", u: 0, v: 5, w: 7, h: 7, kind: "rose", frame: 1 }] }); for (const u of [-24, 24]) { c.gable(u, 0, z + 1.4, 1.6, 29, 26, { ...cap, gmat: "t4flat" }); c.ball(u, 0, z + 28.4, 1.1, 1.1, 1.6, { mat: "gold" }); } c.gable(24.8, 0, z + 1.4, 1, 25, 22.4, { mat: "t4wall", gmat: "t4wall", feat: [{ on: "e", u: 0, v: 5, w: 7, h: 7, kind: "rose", frame: 1 }] });
    for (let u = -22; u <= 22; u += 4) c.box(u, 0, z + 25, 1.4, 0.9, 1.6, { mat: "gold", noline: true }); for (const u of tier ? (tier > 1 ? [0] : [0, 13]) : [-13, 0, 13]) { const f = c.at(u, 9, z + 6); f.box(0, 0, 0, 5, 7, 5.6, { ...cap, feat: [{ on: "s", u: 0, v: 1, w: 2.6, h: 4, kind: "window", arch: "point", deep: 0.6, frame: 0.5 }] }); f.at(0, -1, 5.6, 90).gable(0, 0, 0, 9.5, 6.6, 5, { mat: "t4slate", whole: 1, pal: "blue", gmat: "t4flat" }); }
    if (tier < 3) c.cyl(0, 0, z + 23, 3.4, 8, { mat: "t4beam", feat: [-20, 25, 65].map((on) => ({ on, v: 1.5, w: 1.8, h: 4.6, kind: "window", deep: 0.5, frame: 0.3 })) }); if (tier < 3) c.cone(0, 0, z + 31, 4.8, 13, { mat: "t4slate", whole: 1, pal: "blue", flare: 1 }); flags.push([...c.p(0, 0, z + 43), gy > 175 ? "standard" : "pennant"]);
  }
  { // the market before the hall: striped awnings round a well
    const c = at(hallAt[0] - 12, hallAt[1] + 17, 28); c.cyl(-3, 2, 0, 3.4, 3, { mat: "stone", pal: "t4base", top: "ink" }); for (const x of [-6, 0]) c.box(x, 2, 0, 0.8, 0.8, 8, { mat: "t4beam" }); c.gable(-3, 2, 8, 8, 6, 3.4, { mat: "t4tile", whole: 1, gmat: "t4beam", pal: "t4rust" });
    for (const [ax, ay, bx, by] of [[-26, 12, 0, 16], [0, 16, 25, 9]]) { for (const [x, y] of [[ax, ay], [bx, by]]) c.box(x, y, 0, 0.9, 0.9, 13, { mat: "t4beam" }); for (let i = 1; i < 12; i++) { const t = i / 12, q = c.at(ax + (bx - ax) * t, ay + (by - ay) * t, 12.4 - 10 * t * (1 - t)); q.box(0, 0, 0, 2.4, 0.3, 0.5, { mat: "t4beam", noline: true }); q.box(0, 0, -1.8, 1.4, 0.3, 1.8, { mat: "t4flat", pal: ["red", "t4cream", "blue", "gold"][i % 4], t0: 0.6, noline: true }); } }
    for (const [x, y, p, w] of [[-18, -2, "red", 9], [9, 3, "blue", 9], [20, 0, "green", 8], [-13, 9, "t4orange", 9]]) { for (const a of [-1, 1]) c.box(x + a * (w / 2 - 0.5), y + 3, 0, 0.7, 0.7, 5.6, { mat: "t4beam" }); c.box(x, y - 1, 0, w - 1, 3.4, 3, { mat: "planks", top: "leaf" }); for (let i = 0; i < 4; i++) c.ball(x - w / 2 + 1.6 + i * 2, y - 0.4, 3.4, 1, 1, 0.9, { mat: "t4flat", pal: ["red", "gold", "green", "t4orange"][(i + cl(x + 40)) % 4], t0: 0.5, noline: true }); c.gable(x, y, 5.6, w, 8, 2.4, { mat: "t4stripe", gmat: "t4stripe", pal: p }); }
  }
  if (tier) { const c = S.at(hallAt[0], Y(hallAt[1]), 28, 21); bt(c, -12, 10, 36, 7); if (tier > 1) { bt(c, 10, 6, 44, 10); bt(c, -24, 12, 20, 7); burn.push(c.p(8, 6, 40)); } if (tier > 2) bt(c, -6, 6, 44, 11); }
  if (PATH === COAST) { // the harbour light
    const c = at(829, 330, 20); c.cyl(0, 0, -10, 12, 16, { mat: "stone", pal: "t4base" }); for (let i = 0; i < 5; i++) c.cyl(0, 0, 6 + i * 12.6, 9.6 - i * 0.7, 12.6, { mat: "t4plaster", r2: 8.9 - i * 0.7, pl: i % 2 ? "red" : "t4cream", feat: i % 2 ? [] : [{ on: 15, v: 3, w: 2.4, h: 4, kind: "window", arch: true, frame: 0.6 }] });
    c.corbels(0, 0, 67, 6.4, cap); c.cyl(0, 0, 69, 9, 1.4, { ...cap, top: "planks" }); for (let a = 0; a < 360; a += 30) c.at(0, 0, 70.4, a).box(0, 8.4, 0, 0.7, 0.7, 3.4, { mat: "iron", noline: true }); c.cyl(0, 0, 70.4, 5, 8, { mat: "glow" }); for (let a = 0; a < 360; a += 45) c.at(0, 0, 70.4, a).box(0, 5, 0, 0.8, 0.8, 8, { mat: "iron", noline: true }); c.cyl(0, 0, 78.4, 6.4, 1, { mat: "iron" }); bell(c, 0, 0, 79.4, 6.6, 11, { mat: "t4tile", whole: 1, pal: "red" }); c.ball(0, 0, 91, 1, 1, 1.4, { mat: "gold" });
  }
  if (PATH === COAST) { // the harbour quarter: a basin inside the wall, its quays, boat sheds, nets and yard
    for (let y = 290; y <= 436; y += 12) for (let x = 760; x <= 864; x += 12) keep(x, y, 9);
    const Q = (x, y, r = 0, z = 6) => S.at(x, Y(y), r, z), beam = { mat: "t4beam", top: "t4beam" }, small = { ...beam, noline: true };
    const boat = (x, y, r, L, o = {}) => { const b = Q(x, y, r, o.z ?? 0.5), W = o.w ?? 6; b.box(0, 0, 0, L, W, 2.6, { mat: "planks", pal: o.pal || "wood", top: "t4beam" }); b.ngon(L / 2 + W * 0.29, 0, 0, W * 0.577, 3, 3, { turn: 90, mat: "planks", pal: o.pal || "wood", top: "planks" }); for (const a of [-1, 1]) b.box(0, a * (W / 2 - 0.4), 2.6, L, 0.8, 0.9, { mat: "wood", tone: 0.8, noline: true }); for (const u of [-L * 0.25, L * 0.15]) b.box(u, 0, 2.6, 1.3, W - 1.6, 0.4, { mat: "wood", tone: 1 }); if (o.mast) { b.box(1, 0, 2, 0.9, 0.9, o.mast, small); b.box(-2, 0, 10, 10, 0.8, 0.8, small); b.box(-2, 0, 10.8, 9, 1.6, 2, { mat: "t4flat", pal: "t4cream", t0: 0.4 }); } };
    boat(796, 366, 14, 15, { mast: 24, w: 7 }); boat(822, 378, -12, 12, { pal: "t4sky" }); boat(788, 384, 40, 9, { w: 5 });
    for (const [x, w, p] of [[779, 18, "t4slate0"], [801, 21, "t4brown0"]]) { const f = Q(x, 336, 4); f.box(0, 0, 0, w, 17, 11, { mat: "planks", pal: "wood", feat: [{ on: "s", u: 0, v: 0, w: w - 7, h: 9, kind: "dark", deep: 6, frame: 1, fpal: "t4beam" }] }); f.at(0, 0, 11, 90).gable(0, 0, 0, 20, w + 3, 9, { mat: "t4tile", whole: 1, pal: p, gmat: "planks" }); f.box(0, 14, -2, w - 7, 11, 2.2, { mat: "planks", top: "planks" }); }
    { const f = Q(790, 303, 12); f.box(0, 0, 0, 34, 15, 10, { mat: "stone", pal: "t4base", feat: [-11, 11].map((u) => ({ on: "s", u, v: 3, w: 3, h: 4.4, kind: "window", frame: 0.7, fpal: "t4beam" })).concat({ on: "s", u: 0, v: 0, w: 6, h: 8, kind: "door", arch: true, frame: 0.9, pal: "blue" }) }); f.box(0, 0, 10, 36, 17, 8, { mat: "t4timber", feat: [-12, -4, 4, 12].map((u) => ({ on: "s", u, v: 2.2, w: 2.8, h: 4, kind: "window", frame: 0.5, fpal: "t4beam" })) }); f.gable(0, 0, 18, 39, 20, 11, { mat: "t4tile", whole: 1, pal: "t4slate0", gmat: "t4timber" }); f.box(-13, -2, 22, 3, 3, 12, { mat: "brick", pal: "t4brown0" }); }
    for (const [x, y, r] of [[776, 410, 14], [800, 414, 8]]) { const f = Q(x, y, r); for (const u of [-9, 0, 9]) f.box(u, 0, 0, 1, 1, 11, beam); f.box(0, 0, 10.4, 20, 0.8, 0.8, beam); f.box(0, 0.6, 2, 17, 0.3, 8.6, { noline: true, mat: (c) => mod(c.u + c.v, 2.2) < 0.55 || mod(c.u - c.v, 2.2) < 0.55 || c.v < 0.6 ? ["t4thatch0", 0] : null }); for (const u of [-6, -1, 5]) f.ball(u, 1.2, 9.6, 0.9, 0.9, 0.9, { mat: "t4flat", pal: u > 0 ? "red" : "t4cream", t0: 0.6 }); }
    { const f = Q(826, 408, 20); f.box(0, 0, 0, 7, 7, 2, { mat: "stone", pal: "t4base" }); f.box(0, 0, 2, 2, 2, 22, beam); for (let i = 0; i < 9; i++) f.box(-1.6 - i * 1.5, 0, 18 + i, 2, 1.2, 1.3, small); f.box(-14.4, 0, 14, 0.5, 0.5, 13, small); f.box(-14.4, 0, 9, 5, 4, 5, { mat: "planks", top: "planks" }); }
    for (const [x, y, n] of [[812, 344, 3], [818, 312, 4], [787, 424, 3], [842, 400, 2]]) for (let i = 0; i < n; i++) { const f = Q(x + i * 4.6, y + (i % 2) * 2.4, i * 13); i % 2 ? f.box(0, 0, 0, 4.4, 4, 4, { mat: "planks", top: "planks" }) : f.cyl(0, 0, 0, 1.9, 4.6, { mat: "planks", top: "planks" }); }
    for (let x = 782; x < 850; x += 11) for (const y of [349, 399]) Q(x, y).cyl(0, 0, 0, 0.9, 2.4, { mat: "iron", top: "iron" });
    boat(812, 428, 24, 10, { z: 6, w: 5, pal: "t4sage" });
  }
  const pond = (x, y, r) => { keep(x, y, r + 5); S.field(x - r, Y(y - r), x + r, Y(y + r), (X, YY) => { const e = Math.hypot((X - x) / r, (YY - Y(y)) / (r * 0.6)) + lump(X, YY, 6, 9) * 0.2; return e < 1 ? (Hg(x, Y(y)) ?? 4) + 0.35 : null; }, { max: 40, noshadow: true, mat: (c) => { const e = Math.hypot((c.x - x) / r, (c.y * sn - Y(y)) / (r * 0.6)) + lump(c.x, c.y * sn, 6, 9) * 0.2; return e > 0.86 ? ["t4base", 0.6] : MATS.water(c); } }); };
  const tree = (f, R, gr) => { f.cyl(0, 0, 0, 0.9, 8, { mat: "wood" }); f.ball(0, 0, 7 + R, R, R, R * 1.05, { pal: gr }); f.ball(-R * 0.6, R * 0.4, 6 + R * 0.8, R * 0.7, R * 0.7, R * 0.7, { pal: gr }); f.ball(R * 0.6, R * 0.3, 6.6 + R * 0.8, R * 0.66, R * 0.66, R * 0.7, { pal: gr }); };
  // open places: village greens with a pond, and orchards in rows
  const greens = [[776, -224, 13, 1], [822, -184, 17, 0], [778, -128, 9, 2], [824, -286, 16, 1], [776, 44, 0, 0], [826, 66, gy > 175 ? 17 : 0, 1], [776, 132, gy > 175 ? 11 : 0, 2], [826, 128, gy > 175 ? 15 : 0, 0], [776, 254, PATH === COAST ? 14 : 0, 1], [824, 262, PATH === COAST ? 17 : 0, 0], [822, 480, 16, 0]];
  for (const [x, y, r, k] of greens) if (r) { const pad = (Hg(x, Y(y)) ?? 4); S.field(x - r - 4, Y(y - r), x + r + 4, Y(y + r), (X, YY) => { const h = Hg(X, YY); return h == null || h !== pad || Math.hypot(X - x, (YY - Y(y)) / 0.75) > r + 2 * lump(X, YY, 5, 4) ? null : h + 0.2; }, { mat: "grass", max: 40, noshadow: true, noline: true }); keep(x, y, r); const T = (a, b, q, g2 = "leaf") => { if (x + a - wallX(y + b) > 9) tree(at(x + a, y + b, 0), q, g2); };
    if (k === 0) { for (const a of [-9, 1, 11]) for (const b of [-7, 1, 9]) { const f = at(x + a + (b > 0 ? 2 : 0), y + b, 0); f.cyl(0, 0, 0, 0.7, 5, { mat: "wood" }); f.ball(0, 0, 7.4, 3.7, 3.7, 3.7, { pal: "leaf" }); for (let i = 0; i < 4; i++) f.ball(-2.4 + i * 1.6, 2.9 - (i % 2), 6 + (i * 7 % 4), 0.6, 0.6, 0.6, { mat: "t4flat", pal: "red", t0: 1, noline: true }); } }
    else if (k === 1) { pond(x + 1, y + 1, r * 0.62); T(-r * 0.75, -r * 0.4, 5.6); T(r * 0.8, -r * 0.3, 4.6, "moss"); T(-r * 0.7, r * 0.5, 3.6, "moss"); }
    else { T(0, -1, 6); const f = at(x + 1, y + 5, 14); f.box(0, 0, 2, 7, 1.6, 0.7, { mat: "wood" }); for (const a of [-2.8, 2.8]) f.box(a, 0, 0, 0.7, 1.4, 2, { mat: "t4beam" }); } }
  const millAt = gy > 330 ? [822, -226] : [823, 188]; let mill = null;
  if (Y(millAt[1]) > ya - 40 && Y(millAt[1]) < yb + 80) { // the windmill
    const c = at(...millAt, 24); keep(...millAt, 15); keep(millAt[0] - 9, millAt[1] + 13, 11); keep(millAt[0] + 4, millAt[1] + 15, 9); c.cyl(0, 0, -8, 12, 12, { mat: "stone", pal: "t4base" }); c.cyl(0, 0, 4, 11, 52, { mat: "t4plaster", r2: 7.6, feat: [{ on: 30, v: 2, w: 4, h: 7, kind: "door", arch: true, frame: 0.8, fpal: "t4beam" }, { on: 20, v: 16, w: 2.6, h: 4, kind: "window", frame: 0.6, fpal: "t4beam" }, { on: -40, v: 25, w: 2.6, h: 4, kind: "window", frame: 0.6, fpal: "t4beam" }] });
    c.cyl(0, 0, 17, 14, 1.2, { mat: "t4beam", top: "planks" }); for (let a = 0; a < 360; a += 30) { const f = c.at(0, 0, 18.2, a); f.box(0, 13.4, 0, 0.7, 0.7, 3.4, { mat: "t4beam", noline: true }); f.box(0, 13.4, 3, 7.4, 0.6, 0.7, { mat: "t4beam", noline: true }); } for (let a = 0; a < 360; a += 45) c.at(0, 0, 11, a).box(0, 11.6, 0, 1, 3.4, 6, { mat: "t4beam", noline: true });
    c.cyl(0, 0, 56, 8.6, 1.4, { mat: "t4beam" }); bell(c, 0, 0, 57.4, 9.4, 15, { mat: "t4tile", whole: 1, pal: "t4brown0" }); c.ball(0, 0, 73, 0.9, 0.9, 1.3, { mat: "gold" }); c.box(0, 8.5, 59, 2, 5, 2, { mat: "t4beam" }); mill = [c.p(0, 11.6, 60), 24];
  }
  // ---- the houses, crowded in: biggest first, then whatever still fits ----
  const boxes = [], obb = (x, y, w, d, r) => { const c = Math.cos(r), s = Math.sin(r); return { x, y, a: [[c, s, w / 2], [-s, c, d / 2]] }; };
  const hitO = (p, q) => { for (const [ax, ay] of [...p.a, ...q.a]) { const e = (b) => b.a.reduce((t, [cx, cy, h]) => t + h * Math.abs(cx * ax + cy * ay), 0); if (Math.abs((p.x - q.x) * ax + (p.y - q.y) * ay) > e(p) + e(q)) return false; } return true; };
  // two streets of roofs, one on the wall's side and one at the back, each square to the main street; a block of about 80 units shares its roof
  const BLOCK = { "-5": ["thatch", "brown"], "-4": ["terra", "terra"], "-3": ["brown", "slate"], "-2": ["terra", "brown"], "-1": ["terra", "terra"], 0: ["brown", "terra"], 1: ["terra", "brown"], 2: ["thatch", "slate"], 3: ["terra", "brown"], 4: ["terra", "slate"], 5: ["brown", "terra"], 6: ["terra", "brown"], 7: ["brown", "terra"] };
  let made = 0; for (const [n, wA, wB, dA, dB, gap] of [[1100, 24, 29, 17, 20, 2.2], [1200, 19, 23, 14, 16, 2], [900, 14, 16, 11, 13, 2]]) for (let i = 0; i < n; i++) {
    const s = i * 13 + wA * 1009, r = (k) => rnd(s, k, 77), x = 758 + r(1) * 98, y = -376 + r(2) * (END + 368), w = wA + r(3) * (wB - wA), d = dA + r(4) * (dB - dA), side = x > street(y) ? 1 : 0, blk = cl((y + 30) / 78), base = [26, 20, 32][mod(blk, 3)], rot = (r(5) < 0.62 ? base : base - 90) + (r(6) < 0.12 ? (r(12) - 0.5) * 36 : (r(12) - 0.5) * 5);
    if (Y(y) < ya - 60 || Y(y) > yb + 70) continue; const o = obb(x, y / sn, w + gap, d + gap, rot * Math.PI / 180); let ok = true;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]]) { const [p, q] = o.a, px = o.x + p[0] * p[2] * a + q[0] * q[2] * b, py = (o.y + p[1] * p[2] * a + q[1] * q[2] * b) * sn; if ((px < 850 && (px - wallX(py) < 6 || wallX(py) > 1e8)) || (side ? px - street(py) < 4 : street(py) - px < 4)) { ok = false; break; } }
    if (!ok || taken.some(([a, b, q]) => Math.hypot(x - a, y / sn - b) < q + Math.min(w, d) * 0.55)) continue; if (Math.hypot(x - 773, (y - 9) / sn) < 40 || boxes.some((b) => hitO(o, b))) continue; boxes.push(o); made++;
    const lv = Math.max(0, Math.min(2, cl((x - 776) / 24 + r(13) * 0.5))), kind = (BLOCK[blk] || ["terra", "brown"])[side];
    house(at(x, y, rot), s, { w, d, rot, pal: `t4${kind}${lv}`, fl: wA > 23 ? 2 + (r(7) < 0.3) : wA > 18 ? 2 : 1 + (r(7) < 0.4), pitch: 0.95 + r(9) * 0.4, dorm: wA > 23 ? (r(10) < 0.4 ? 2 : r(10) < 0.65 ? 1 : 0) : wA > 18 && r(10) < 0.25 ? 1 : 0, chim: r(11) < (wA > 18 ? 0.7 : 0.3), hurt: r(20) < [0, 0.1, 0.24, 0.42][tier] ? (tier > 1 && r(21) < 0.5 ? 2 : 1) : 0 }, smoke);
  }
  // trees and gardens in the gaps
  for (let i = 0, n = 0; i < 900 && n < 22; i++) { const r = (k) => rnd(i, k, 911), x = 752 + r(1) * 100, y = -370 + r(2) * 640, R = 3.4 + r(3) * 2.6; if (Y(y) < ya - 40 || Y(y) > yb + 60 || x - wallX(y) < 10 + R || wallX(y) > 1e8 || Math.hypot(x - 774, (y - 9) / sn) < 38 || Math.abs(x - street(y)) < 6 + R || taken.some(([a, b, q]) => Math.hypot(x - a, y / sn - b) < q * 0.75 + R)) continue; const o = obb(x, y / sn, R * 1.5, R * 1.5, 0); if (boxes.some((b) => hitO(o, b))) continue; boxes.push(o); n++; const f = at(x, y, 0); f.cyl(0, 0, 0, 0.9, 8, { mat: "wood" }); const gr = r(4) < 0.75 ? "leaf" : "moss"; f.ball(0, 0, 7 + R, R, R, R * 1.05, { pal: gr }); f.ball(-R * 0.6, R * 0.4, 6 + R * 0.8, R * 0.7, R * 0.7, R * 0.7, { pal: gr }); f.ball(R * 0.6, R * 0.3, 6.6 + R * 0.8, R * 0.66, R * 0.66, R * 0.7, { pal: gr }); }
  // washing lines across the yards
  for (let i = 0, n = 0; i < 500 && n < 7; i++) { const r = (k) => rnd(i, k, 977), x = 762 + r(1) * 76, y = -370 + r(2) * 640, rot = -10 + r(3) * 40; if (Y(y) < ya - 40 || Y(y) > yb + 60 || x - wallX(y) < 20 || Math.abs(x - street(y)) < 14 || wallX(y) > 1e8 || taken.some(([a, b, q]) => Math.hypot(x - a, y / sn - b) < q + 6)) continue; const o = obb(x, y / sn, 15, 4, rot * Math.PI / 180); if (boxes.some((b) => hitO(o, b))) continue; boxes.push(o); n++; const f = at(x, y, rot); for (const a of [-7, 7]) f.box(a, 0, 0, 0.8, 0.8, 10, { mat: "t4beam" }); f.box(0, 0, 9, 14, 0.4, 0.5, { mat: "t4cream", noline: true }); for (let k = 0; k < 4; k++) f.box(-5 + k * 3.3, 0, 9 - 3 - (k % 2) * 1.6, 2.6, 0.4, 3.2 + (k % 2) * 1.6, { mat: "t4flat", pal: ["snow", "red", "t4sky", "t4ochre"][(k + i) % 4], t0: 0.6 }); }
  console.log("houses", made, "solids", S.objs.length);
  const put = (a, n) => { const o = []; for (const [, f, x, y, z] of a.slice().sort((p, q) => Math.abs(p[1].oy - gy / sn) - Math.abs(q[1].oy - gy / sn))) { const at = f.p(x, y, z); if (o.length < n && vis(at)) o.push(S.stand(f, x, y, z)); } return o; };
  return { flags: tier > 2 ? [] : flags, torches, smoke: null, over: live(smoke.filter((_, i) => i % 3 === 0).slice(0, 9), mill, tier), burn, perches, spots: { bow: put(bow, 4), ballista: put(bal, 2), wizard: put(wiz, 2), mason: put(mas, 2).map((p) => [...p, -1]), sentry: sentry.sort((p, q) => Math.abs(p[1] - gy) - Math.abs(q[1] - gy))[0] || null } };
};
// the castle's shadow on the field thins out a little way from the wall (a low eastern sun would lay the whole town across the road, and end at the picture's edge)
const build = (gy, tier, ya, yb) => {
  const X0 = 640, S = scene({ x0: X0, y0: ya, x1: 850, y1: yb, pitch: 42, tufts: (x, y) => (x < 742 || Math.abs(y - GY) > 40 || x > 800) && !inRiver(x - 8, y, 3) && !inSea(738, y, 3) }), info = plan(S, { gy, tier, ya, yb }), R = S.render(), c = R.shade.getContext("2d");
  if (DAY.on && DAY.side > 0) { const im = c.getImageData(0, 0, R.shade.width, R.shade.height), d = im.data; for (let y = 0; y < im.height; y++) for (let x = 0; x < 196; x++) { const k = (y * im.width + x) * 4 + 3; if (d[k]) { const bx = X0 + x / 2, a = Math.max(0, Math.min(1, (bx - 668 + (lump(x, y, 9, 5) - 0.5) * 14) / 52)); d[k] = Math.round(d[k] * Math.round(a * 5) / 5); } } c.putImageData(im, 0, 0); }
  return { R, info };
};
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle({ reach: 0, tufts: false, build });
