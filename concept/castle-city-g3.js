// ============ CITIES: THE HILL CITY (Greenwood, the proud one; concept, 2026-12-28; 0 generations) ============
// Two green hills walled in terraces, one behind the gate and one south of it: hill() = rings of pale retaining walls with arcades, stairs, hanging gardens and houses; one carries the small blue-roofed keep (up the screen, or south where
// the road ends too high for it to show), the other the fountain square. The garden hill is hillG(): three straight-sided terraces, one great stair, the rotunda on top. The water runs down: a spring in the crag behind, a level aqueduct, the cistern by the wall, a stepped water stair, the fountain. The gate block is castle-3d-4.js's, lifted whole (GATE, spanGate, the road).
import { inSea, onSand, inRiver, DECOR } from "/src/data/terrain.js";
import { scene, MATS, PAL, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { makeCastle } from "/concept/castle-td-live.js";
import { DAY } from "/src/data/sun.js";
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16))), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (t) => t * t * (3 - 2 * t), SN = Math.sin(42 * Math.PI / 180);
PAL.g3wall = hx("271b30 554660 84707f b39c94 d8c7a9 f0e3c4 fbf5e1 fffef6"); PAL.g3base = hx("201826 443a50 6c5f6e 928389 b4a597 d0c2a6 e6dabd f6eed6"); PAL.g3cstone = PAL.g3wall;
PAL.g3cream = hx("2a1c14 6b533f 9c8262 c5aa82 e6d1a6 f6e8c6 fdf5de ffffff"); PAL.g3ochre = hx("2a180a 6a4520 99692c c48f42 e0b25f f0cd84 f9e2ac fff4d2"); PAL.g3rose = hx("2a1414 6b3d36 9a6052 c48772 e0aa8e f0c8ac f9e0ca fff2e4"); PAL.g3sage = hx("141f1c 3c5349 5f7d6c 86a48c abc4a6 ccdcc2 e4ecd9 f8fbf0"); PAL.g3sky = hx("141c2c 3b5068 5b7a94 82a3b8 a9c5d1 cadde2 e2eef0 f8fcfc");
PAL.g3hole = hx("0c0705 170d0a 21130e 2c1a13 38231a 463024 5a4132 6e5342"); PAL.g3road = hx("2a180d 5a3a1e 7a5229 a3743c c8964f cd9b59 d7ac68 e8c88e"); PAL.g3deep = hx("0b070a 140e11 1e1516 2c1f1b 3c2b22 4f3929 634932 7a5b3f"); PAL.g3char = hx("0e0808 1f1310 33211b 4a3228 624437 7c5a48 987560 b89680"); PAL.g3beam = hx("120806 26130c 3c2014 54301c 6e4327 8b5a36 a97650 c89a72");
PAL.g3crock = hx("1d1a20 3e3a40 5f5a5c 827b74 a59c8a c2b89d dad1b5 efe8d0");
PAL.g3cblue = hx("0a1034 142064 1c3692 2650bc 3570dc 5593ee 8abcf8 c4e2ff");
PAL.g3cframe = PAL.g3cstone.map((_, i) => PAL.g3cstone[Math.max(0, i - 2)]);   // window jambs: the same stone two steps deeper
PAL.g3cfall = hx("0a2436 114a6a 1a719a 2f9fbf 57c5d6 96e3e2 d3f7f0 fcfffd");  // only running water wears these colours (the live water finds its pixels by them)
// the roofs, quieter the deeper into the city they stand
const G3R = { coral: hx("2a1013 5e2526 8c3c36 b65647 d37660 e79a80 f3bfa3 fce2cd"), honey: hx("26170c 543516 80531f ad7830 cb9b4b e0bb70 f0d79a fbefcb"), slate: hx("14161d 2b303c 424956 5b6370 757d88 929aa1 b2b8bb d6dad8") };
for (const [n, P] of Object.entries(G3R)) for (let k = 0; k < 3; k++) { const mid = P[4], ct = [0.92, 0.8, 0.68][k], st = [1.02, 0.9, 0.76][k]; PAL[`g3${n}${k}`] = P.map((c, i) => { if (!i) return c; const a = c.map((v, m) => mid[m] * 0.94 + (v - mid[m]) * ct), g = a[0] * 0.35 + a[1] * 0.5 + a[2] * 0.15; return a.map((v) => Math.max(0, Math.min(255, Math.round(g + (v - g) * st)))); }); }
const cl = Math.floor;
MATS.g3wall = (c) => { const h = c.o.sh ?? 4.4, w = c.o.sw ?? 9, row = cl(c.v / h), off = rnd(row, c.seed, 3) * w, k = cl((c.u + off) / w), fu = c.u + off - k * w, fv = c.v - row * h, r = rnd(k, row, c.seed + 5), q = rnd(k * 3, row, c.seed + 9); let t = r < 0.1 ? -1 : r > 0.9 ? 0.6 : 0; if (q > 0.45 && (fv < c.pv || (fu < c.pu && q > 0.6))) t -= 1; const m = lump(c.W[0], c.W[1], 7, 61) * 0.8 + rnd(c.W[0], c.W[1], 62) * 0.2; if (m < (c.o.moss ?? 0.1) * (c.v < 7 ? 2.6 : 1)) return ["moss", t]; return [c.o.pal || "g3wall", t]; };
// a broken roof: brown rafters and laths over a dark loft, the tiles torn along the rim (HOLES = every bite, in the world)
const HOLES = [], bt = (g, x, y, z, r) => { const c = Math.cos(g.r), q = Math.sin(g.r); g.bite(x, y, z, r); if (g.k) { x *= g.k; y *= g.k; z *= g.k; r *= g.k; } HOLES.push([g.ox + x * c - y * q, g.oy + x * q + y * c, g.z + z, r]); };
const holed = (c) => { for (const b of HOLES) { const dx = c.x - b[0], dy = c.y - b[1], dz = c.z - b[2], q = dx * dx + dy * dy + dz * dz; if (q > (b[3] * 1.15 + 2) ** 2) continue; const k = b[3] * (0.8 + 0.34 * lump(c.x + c.z, c.y * 1.3 + c.z * 0.7, 2.5, 91)), e = Math.sqrt(q) - k; if (e > 1.4) continue; const r = rnd(cl(c.u / 1.3), cl(c.v / 1.6), 77);
  if (e > 0) return e < 0.6 || r < 0.3 ? ["g3beam", r < 0.5 ? 0 : 1.4] : null;
  const f = mod(c.u, 3.6), l = mod(c.v, 4.2); if (f < 1.1) return ["wood", f < 0.55 ? 1 : -0.4]; if (l < 0.65 && rnd(cl(c.u / 3.6), cl(c.v / 4.2), 79) < 0.75) return ["wood", -0.8]; return ["g3hole", l > 3.5 || e > -1 ? -2 : 0]; } return null; };
MATS.g3slate = (c) => holed(c) || MATS.slate(c);
MATS.g3tile = (c) => { const hl = HOLES.length && holed(c); if (hl) return hl; const h = c.o.th ?? 2.1, w = 2, row = cl(c.v / h), fv = c.v - row * h, a = c.u / w + (row % 2 ? 0.5 : 0), k = cl(a), fu = mod(a, 1), r = rnd(k, row, c.seed), p = lump(c.u, c.v, 5, c.seed); return [c.o.pal || "g3orange", (fv < c.pv ? -1 : 0) + (fu < c.pu / w * 0.9 && r > 0.35 ? -0.5 : 0) + (r < 0.07 ? -1 : r > 0.94 ? 1 : 0) + (p > 0.68 ? 0.5 : p < 0.3 ? -0.5 : 0)]; };
// half-timber: posts, a rail, braces at the corners only; the plaster between is plain
MATS.g3timber = (c) => { const L = c.len || 20, H = c.high || 9, x = c.u + L / 2, n = Math.max(2, Math.round(L / 5.2)), st = L / n, f = mod(x, st), v = c.v, b = 0.6, e = Math.min(x, L - x); if (e < 1 || v < 1 || v > H - 0.8 || f < b || f > st - b) return ["g3beam", v > H - 0.8 ? 1 : 0.4]; if (e < st && Math.abs(e / st - (1 - v / H)) < 0.11 && c.o.brace !== 0) return ["g3beam", 0.4]; if (c.o.rail && Math.abs(v - H * 0.45) < 0.5) return ["g3beam", 0.4]; return [c.o.pl || "g3cream", lump(c.W[0], c.W[1], 5, 45) < 0.26 ? -0.7 : 0]; };
MATS.g3plaster = (c) => [c.o.pl || "g3cream", lump(c.W[0], c.W[1], 5, 45) < 0.28 ? -0.7 : 0];
MATS.g3stripe = (c) => [mod(c.u, 3) < 1.5 ? c.o.pal || "red" : "g3cream", 0.6];
MATS.g3beam = (c) => ["g3beam", 0.6];
MATS.g3flat = (c) => [c.o.pal || "g3cream", c.o.t0 || 0];
// the board's own road, carried in under the arch and up the street
MATS.g3road = (c) => { const dy = c.y * Math.sin(42 * Math.PI / 180) - GY, x0 = roadX(dy), a = c.x - x0; if (a < 9 && a < 9 * lump(c.x, dy, 5, 33)) return null;
  const T = GATE.TURN * Math.PI / 180, X = c.x - GATE.MID[0], V = dy / Math.sin(42 * Math.PI / 180), ly = -X * Math.sin(T) + V * Math.cos(T), lx = X * Math.cos(T) + V * Math.sin(T), n = lump(c.x, dy, 4, 38) * 2.5;
  const inn = Math.abs(lx) < GATE.HALF + 1 && ly > -GATE.DEEP - 40 ? -ly - (n - 1.2) * 0.8 : -9;                       // how far in under the vault: the road darkens in four hard steps
  if (inn > 2.6) return ["g3deep", inn > 15 ? -3 : inn > 9.5 ? -2 : inn > 5.6 ? -0.9 : 0.2]; const under = inn > 0 ? -2 : 0;
  const g = lump(c.x, dy * 1.5, 11, 34) * 0.7 + lump(c.x, dy, 4, 35) * 0.3, s = rnd(cl(c.x / 1.5), cl(dy), 36), e = dy > 27.5 + 2 * lump(c.x, 3, 5, 39) && dy < 36 && c.x < footX(dy) + 6; return ["g3road", under + (e ? -1.6 : g > 0.62 ? 1 : g < 0.36 ? -1 : s > 0.985 ? -2 : 0)]; };
const CROWN = ["g...g...g", "g..ggg..g", "gg.ggg.gg", "ggggggggg", "ggggggggg", ".........", "ggggggggg"];
MATS.g3banner = (c) => { const L = c.len, H = c.high, x = c.u + L / 2, e = Math.min(x, L - x), tl = (c.o.tail || 0) * (1 - Math.abs(c.u) / (L / 2)), P = (L - 2.2) / 9; if (c.v < tl) return null; if (e < 0.75 || c.v > H - 0.9 || c.v < tl + 0.9) return ["gold", 0]; const E = CROWN[cl((H * 0.56 + 3 * P + (c.o.tail || 0) * 0.3 - c.v) / P)]?.[cl(c.u / P + 4.5)]; return E === "g" ? ["gold", 1] : ["blue", c.u < -L * 0.22 ? 0.4 : c.u > L * 0.22 ? -0.8 : 0]; };
const SHIELD = (c) => { const x = c.u, v = c.v, H = 15, hw = v > 7 ? 8 : 8 * Math.sqrt(Math.max(0, 1 - ((7 - v) / 7) ** 2)); if (Math.abs(x) > hw) return null; if (Math.abs(x) > hw - 1.3 || v > H - 1.2 || v < 1.1) return ["gold", x < 0 ? 1 : 0]; const E = CROWN[cl((12 - v) / 1.05)]?.[cl(x / 1.05 + 4.5)]; return E === "g" ? ["gold", 1.4] : ["blue", x < 0 ? 0.6 : -0.4]; };
// ============ THE GATE THAT SPANS THE ROAD: ITS NUMBERS (lift this block and `spanGate` below) ============
// Everything is laid out from the arch's FOOT LINE, which crosses the whole road: local x along it (-HALF at the road's north edge .. +HALF at its south edge), y toward the field (0 = the arch's front, -DEEP = its back), z up.
//   TURN     how far it looks left (0 = at the viewer, 90 = flat left).  MID [x, dy from gy] = the foot line's middle, on the road's centre.  ROAD = half the road it must clear, in board units
//   HALF     = ROAD / (sin TURN * sin pitch): the half width that makes the foot line reach from the north verge to the south one: never type it by hand
//   PIER     from the opening's edge out to the middle of each round tower (the tower's near side then stands clear of the road); BACK how far the towers stand behind the front
//   RING     the voussoirs' width, from foot over the crown to foot; DEEP = the tunnel: 45 or more, or daylight shows through its far end. The dark is painted (MATS.g3road on the floor, `dark` on the inner walls: steps by depth behind the face)
//   SPRING + RISE = the crown's height (true units; drawn x cos pitch: 68 -> 50); DECK the walk above it; NT / ST = [radius, height] of the north and south towers
// WALL ENDS: LAND's two points round y 0. South: tower(1)'s middle. North: the BACK corner of the gate's body (local -(HALF + PIER), about -30), never the tower itself: a wall run to the tower would cross the tunnel.  What stood nearer than the gate allows is not moved piece by piece: `warp` slides the whole
//   town north of the gate up by NS and everything south of it down by SS (unwarp is its way back, for the ground's own maths), and the strip between, SQUARE, lies flat at the road's level.
// CREWS: bowmen at (+-16, -5, DECK + 2.4), ballistae on the towers' middles.   PASS (foes walk through): 1 the opening itself, the arch's curve on y 0 closed along the foot line, with the floor before it; 2 the north tower's
//   face up to a troll's head (lower toward the left, where the board's own trees may stand before it), as far right as the north lane is still outside the arch (x where the foot line crosses gy - 21).  All of them come out of g.p, so they follow any new TURN or MID.
const GATE = { TURN: 62, MID: [773, 0], ROAD: 33, PIER: 20, BACK: 10, SPRING: 18, RISE: 50, RING: 7.5, DECK: 84, DEEP: 48, NT: [16, 97], ST: [16.5, 103], NS: 26, SS: 14, SQUARE: 40 };
GATE.HALF = GATE.ROAD / (Math.sin(GATE.TURN * Math.PI / 180) * Math.sin(42 * Math.PI / 180));
const g3warp = (y) => (y < 0 ? y - GATE.NS : y + GATE.SS), unwarp = (y) => (y < -GATE.NS ? y + GATE.NS : y > GATE.SS ? y - GATE.SS : 0);
const footX = (dy) => GATE.MID[0] + (dy / Math.sin(42 * Math.PI / 180)) / Math.tan(GATE.TURN * Math.PI / 180);   // where the foot line is, dy from the road's centre
const inTunnel = (x, dy) => { const T = GATE.TURN * Math.PI / 180, X = x - GATE.MID[0], V = dy / Math.sin(42 * Math.PI / 180), a = X * Math.cos(T) + V * Math.sin(T), b = -X * Math.sin(T) + V * Math.cos(T); return Math.abs(a) < GATE.HALF + 2 && b < 0 && b > -GATE.DEEP; };   // the passage's floor: the road's strip runs on through it, the town's ground keeps out
const roadX = (dy) => Math.min(footX(dy) - 14, 750);                                                    // from here on our own road is laid over the board's
const archZ = (x) => GATE.SPRING + GATE.RISE * Math.sqrt(Math.max(0, 1 - (x / GATE.HALF) ** 2));
let GY = 0;
// ---- one house ---- g = its frame at the ground (z 0 = the terrace); everything from the seed
const house = (g, s, R, sm) => { const hurt = R.hurt; if (hurt > 1) R.pal = "g3char";
  const r = (k) => rnd(s, k, 401), { w, d, rot, pal, fl } = R, east = mod(rot, 360) < 180, side = east ? "e" : "w", sx = east ? 1 : -1;
  const pl = ["g3cream", "g3cream", "g3ochre", "g3rose", "g3cream", "g3sage", "g3sky"][cl(r(1) * 7)], stoneFoot = r(2) < 0.45, sh = ["green", "blue", "red", "g3beam"][cl(r(3) * 4)];
  const win = (L, v, n, h = 4) => [...Array(n)].map((_, i) => ({ u: n > 1 ? (i - (n - 1) / 2) * (L - 4) / n * 1.0 : 0, v, w: 2.6, h, kind: "window", deep: 0.6, frame: 0.5, fpal: "g3beam", pane: 1.3, unlit: r(30 + i + v * 3) < 0.5 }));
  const on = (f, a) => a.map((q) => ({ on: f, ...q })), nS = w > 17 ? 3 : 2, nE = d > 15 ? 2 : 1, h0 = 9, dx = (r(4) < 0.5 ? -1 : 1) * w * 0.27;
  g.box(0, 0, -10, w + 0.8, d + 0.8, 11.5, { mat: "stone", pal: "g3base" });
  const door = { on: "s", u: dx, v: 0.5, w: 4, h: 7, kind: "door", arch: r(5) < 0.5, deep: 1, frame: 0.7, pal: r(6) < 0.4 ? "blue" : r(6) < 0.6 ? "green" : "wood", fpal: "g3beam" };
  g.box(0, 0, 1, w, d, h0, { mat: stoneFoot ? "stone" : "g3plaster", pal: stoneFoot ? "g3base" : undefined, pl, feat: [door, { ...win(w, 3, 1)[0], on: "s", u: -dx }, ...on(side, win(d, 3, nE))] });
  g.box(dx, d / 2 + 1, 9, 6, 2, 0.7, { mat: "g3tile", whole: 1, pal, top: "g3tile" });
  let z = 1 + h0, W = w, D = d;
  for (let i = 1; i < fl; i++) {
    const j = i === 1 ? 2 : 1.2; W += j; D += j; g.box(0, 0, z, W, D, 1, { mat: "g3beam", top: "g3beam" });
    if (i === 1) for (let k = 0, n = Math.round(W / 3.4); k <= n; k++) g.box(-W / 2 + 0.5 + (k * (W - 1)) / n, D / 2 - 0.2, z - 0.9, 0.8, 1, 1, { mat: "g3beam", top: "g3beam", noline: true });
    g.box(0, 0, z + 1, W, D, 8, { mat: r(18) < 0.4 ? "g3timber" : "g3plaster", pl, brace: r(7) < 0.7 ? 1 : 0, feat: [...on("s", win(W, 2.4, nS)), ...on(side, win(D, 2.4, nE))] });
    if (i === 1 && r(8) < 0.6) for (const q of win(W, 2.4, nS)) { g.box(q.u, D / 2 + 0.6, z + 2.2, 3.4, 1.2, 1, { mat: "leaf", top: "leaf", noline: true }); g.box(q.u - 0.7, D / 2 + 0.9, z + 3, 0.9, 0.9, 0.6, { mat: "g3flat", pal: r(9) < 0.5 ? "red" : "snow", t0: 1, noline: true }); }
    else if (i === 1) for (const q of win(W, 2.4, nS)) for (const a of [-1, 1]) g.box(q.u + a * 2.1, D / 2 + 0.15, z + 3.2, 1, 0.4, 4.2, { mat: "g3flat", pal: sh, noline: true });
    z += 9;
  }
  const rise = (D / 2 + 1.4) * R.pitch, RW = W + 2.4, RD = D + 3;
  g.gable(0, 0, z, RW, RD, rise, { mat: "g3tile", whole: 1, gmat: "g3beam", pal });
  g.gable(sx * 0.4, 0, z, RW, RD - 2.6, rise - 1.5, { mat: "g3tile", whole: 1, gmat: "g3timber", pl, brace: 0, pal, feat: rise > 11 ? [{ on: side, u: 0, v: 1.6, w: 2.4, h: 3.6, kind: "window", deep: 0.6, frame: 0.5, fpal: "g3beam", pane: 1.2 }] : [] });
  g.box(0, 0, z + rise - 0.7, RW + 0.4, 1.3, 1.1, { mat: "g3tile", whole: 1, top: "g3tile", pal, tone: 0.6, noline: true });
  const nd = Math.abs(rot) < 46 ? R.dorm ?? 0 : 0; for (let i = 0; i < nd; i++) { const u = nd > 1 ? (i - 0.5) * W * 0.5 : (r(12) - 0.5) * W * 0.4, y = RD * 0.27, z1 = z + rise * (1 - (y * 2) / RD) - 1.5, f = g.at(u, y, z1); f.box(0, 0, 0, 4.6, 6, 5, { mat: "g3plaster", pl, feat: [{ on: "s", u: 0, v: 1, w: 2.4, h: 3.4, kind: "window", deep: 0.5, frame: 0.5, fpal: "g3beam", pane: 1.2 }] }); f.at(0, -0.6, 5, 90).gable(0, 0, 0, 8.4, 6.6, 3.8, { mat: "g3tile", whole: 1, gmat: "g3beam", pal }); }
  if (hurt) { bt(g, -sx * W * 0.1, D * 0.2, z + rise * 0.75, 5 + hurt * 1.6); if (hurt > 1) bt(g, sx * W * 0.4, D * 0.35, z + rise * 0.35, 6); }
  if (R.chim) { const cx = -sx * W * (0.2 + 0.2 * r(13)), cy = (r(14) < 0.5 ? 0.12 : -0.16) * RD, ch = z + rise + 3 + r(15) * 4, zb = z + rise * 0.3; g.box(cx, cy, zb, 3, 2.8, ch - zb, { mat: "brick", pal: r(16) < 0.3 ? "g3base" : "g3brown1", top: "ink" }); g.box(cx, cy, ch, 3.8, 3.6, 0.9, { mat: "g3flat", pal: "g3base", t0: 0, top: "g3flat" }); g.cyl(cx, cy, ch + 0.9, 0.8, 1.5, { mat: "g3flat", pal: "g3terra0", top: "ink", noline: true });
  if (r(17) < 0.6) sm.push(g.p(cx, cy, ch + 3)); }
};

let PUFF = null;
const puffs = () => PUFF || (PUFF = [2, 3, 4, 5].map((r) => { const c = document.createElement("canvas"); c.width = c.height = r * 2 + 2; const k = c.getContext("2d"); for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const a = x - r - 0.5, b = y - r - 0.5, d = Math.hypot(a, b) + (rnd(x >> 1, y >> 1, r) - 0.5) * 1.6; if (d > r) continue; k.fillStyle = a + b < -r * 0.5 ? "#fbf6ee" : a + b > r * 0.7 ? "#b9b3bd" : "#ddd8d8"; k.fillRect(x, y, 1, 1); } return c; }));
// ============ THE KEEP'S KIT ============
// ---- surfaces ---- calm coursed ashlar: the joints show in drifts and rest between them
let HURT = 0;   // 0..3: soot creeps over the walls
MATS.g3cslate = (c) => holed(c) || MATS.slate(c);
MATS.g3cwall = (c) => {
  const h = c.o.sh ?? 3.4, w = c.o.sw ?? 6.4, row = Math.floor(c.v / h), fv = c.v - row * h, U = c.u + (row % 2) * w * 0.5 + (rnd(row, c.seed, 5) - 0.5) * w * 0.4, k = Math.floor(U / w), fu = U - k * w, r = rnd(k, row, c.seed), show = lump(c.u + c.seed * 3.1, c.v * 1.2, 7, 31);
  let t = r < 0.1 ? -0.8 : r > 0.93 ? 0.6 : 0;
  if (show > 0.44) { if (fv < c.pv) t -= 1; else if (fu < c.pu) t -= 1; else if (fv >= h - c.pv && r > 0.5) t += 0.6; } else if (fv < c.pv && r > 0.35) t -= 0.6;
  if (c.v < 3.2) t -= 0.5;
  if (HURT) { const q = lump(c.W[0], c.W[1] * 0.55, 34, 90) * 0.8 + lump(c.W[0], c.W[1], 6, 91) * 0.2; if (q > 0.8 - 0.07 * HURT) t -= q > 0.87 - 0.07 * HURT ? 2 : 1; }
  const m = lump(c.W[0], c.W[1], 6, 61) * 0.7 + rnd(c.W[0], c.W[1], 62) * 0.3; if (m < (c.o.moss ?? 0) * (c.v < 6 ? 1.9 : 1)) return ["moss", t + (rnd(c.W[0] >> 1, c.W[1], 8) < 0.35 ? 1 : 0)];
  return [c.o.pal || "g3cstone", t];
};
MATS.g3cflag = (c) => { const h = 4.6, w = 6, row = Math.floor(c.v / h), fv = c.v - row * h, U = c.u + (row % 2) * 3, k = Math.floor(U / w), r = rnd(k, row, c.seed); return ["g3cstone", (fv < c.pv || U - k * w < c.pu ? -1.6 : r < 0.3 ? -1 : -0.4)]; };
const RUN = { x: 0, y0: 1, y1: 0 };   // where the spring runs down the hill (board units, set by the plan)
MATS.g3chill = (c) => {
  { const by = c.y * SN; if (by > RUN.y0 && by < RUN.y1) { const cx = RUN.x + (by - RUN.y0) * 0.17 + Math.sin((by - RUN.y0) * 0.33) * 1.3, w = 2.6 + (by - RUN.y0) * 0.09 + (rnd(Math.round(c.z * 1.4), 3, 66) - 0.5) * 1.3, e = Math.abs(c.x - cx); if (e < w) return ["g3cfall", c.n[2] < 0.6 ? (e > w - 0.7 ? 0 : 2) : -1]; if (e < w + 0.9) return ["g3crock", e < w + 0.5 ? -1.4 : 0.6]; } }
  const a = lump(c.x * 2 + c.z, c.y * 1.1 + c.z * 2, 9, 71), b = lump(c.x * 2.4, c.z * 2.6 + c.y, 3.4, 72), g = c.n[2];
  if (g > 0.66 || (g > 0.42 && a > 0.62)) { const b2 = rnd(c.W[0], c.W[1], 47), q = lump(c.W[0], c.W[1], 13, 46); if (b2 < 0.006) return [b2 < 0.002 ? "gold" : b2 < 0.004 ? "snow" : "rose", 3]; return ["grass", (q > 0.64 ? 0.7 : q < 0.32 ? -0.7 : 0) - 0.7 + (b2 > 0.96 ? 1 : b2 < 0.06 ? -1 : 0)]; }
  if (c.n[0] < -0.45 && c.x < 775) return ["g3crock", (a > 0.66 ? 0.8 : a < 0.3 ? -0.8 : 0) + (Math.abs(b - 0.5) < 0.012 ? -1.4 : 0)];   // west cliffs: broad plain planes
  const st = mod(c.z + a * 5, 4.4), k = a * 0.5 + b * 0.5; return ["g3crock", (st < 0.55 ? -1.6 : st > 3.7 ? 0.8 : 0) + (k > 0.6 ? 0.8 : k < 0.38 ? -1 : 0) + 0.3];
};
MATS.g3cgold = (c) => ["gold", lump(c.u * 3, c.v * 3, 2, 57) > 0.7 ? 1 : 0.4];
MATS.g3ctrim = (c) => ["g3cstone", 0.7];
MATS.g3cspout = () => ["g3cfall", 1.4];
MATS.g3cpool = (c) => ["g3cfall", -1.6];
// a stone gable with a round gilt light in it; a royal banner with a plain gold crown
MATS.g3cgable = (c) => { const q = Math.hypot(c.u, c.v - 9); if (q < 2.5) return ["glass", q > 1.1 && q < 1.6 ? -1.5 : 3]; if (q < 3.5) return ["gold", 0.4]; return MATS.g3cwall({ ...c, o: { sw: 7.4, sh: 3.8, pal: "g3cstone" } }); };
MATS.g3ccloth = (c) => { const L = c.len || 8, H = c.high || 14, a = Math.abs(c.u) / (L / 2), cut = L * 0.42 * (1 - a), e = L / 2 - Math.abs(c.u); if (c.v < cut) return null; if (e < 0.8 || c.v < cut + 1.1) return ["gold", -0.2]; const y = c.v - H * 0.5, k = Math.abs(Math.round(c.u / (L * 0.13))); if (k < 3 && y > 0 && y < [4.2, 2, 3.6][k]) return ["gold", y < 0.8 ? -0.6 : 1.2]; const f = Math.sin(c.u * 1.7 + 1); return ["g3cblue", f > 0.6 ? 0.7 : f < -0.6 ? -0.8 : 0]; };
MATS.g3cdome = (c) => { const an = Math.atan2(c.n[0], c.n[1]), q = mod(an * 12 / (2 * Math.PI), 1); return q < 0.13 ? ["gold", 0] : ["g3cblue", mod(c.z, 2.6) < 0.55 ? -1.4 : 0]; };
MATS.g3cyard = (c) => { const q = Math.hypot(c.u, c.v) / 25; if (rnd(Math.floor(c.u / 4), Math.floor(c.v / 3.6), 12) < (q - 0.62) * 2.6) return null; return ["g3cstone", MATS.g3cflag({ ...c, seed: 3 })[1] - 0.8]; };
MATS.g3crock2 = (c) => ["g3crock", 1];
MATS.g3cstep = (c) => ["g3cstone", 0.4];
MATS.g3cvoid = () => null;
// the bastion's court: a gilt and blue compass laid in the flags
MATS.g3ccourt = (c) => { const q = Math.hypot(c.u, c.v), an = Math.atan2(c.v, c.u) + 0.39, k = mod(an * 8 / (2 * Math.PI), 1), pt = Math.abs(k - 0.5) * 2, R = 5 + 9 * pt ** 2.2; if (q < 2.4) return ["gold", 0.4]; if (q < R) return k < 0.5 ? ["g3cblue", 0.2] : ["g3cblue", -1]; if (Math.abs(q - 15.6) < 0.7) return ["gold", 0]; if (q < 16.8 && q > 14.4) return ["g3cblue", -0.6]; return MATS.g3cflag(c); };
const ST = { mat: "g3cwall", pal: "g3cstone", top: "g3cflag" }, TR = { mat: "g3ctrim", pal: "g3cstone", top: "g3ctrim" }, GO = { mat: "g3cgold", top: "g3cgold" }, BL = { mat: "g3cslate", pal: "g3cblue" }, CR = { mat: "g3ctrim", top: "g3ctrim", pal: "g3cstone" };
const box = (f, x, y, z, w, d, h, o) => f.box(x, y, z, w, d, h, { ...ST, ...o });
const cyl = (f, x, y, z, r, h, o) => f.cyl(x, y, z, r, h, { ...ST, ...o });
const oct = (f, x, y, z, r, h, o) => f.ngon(x, y, z, r, h, 8, { ...ST, turn: 22.5, ...o });
const win = (on, v, w = 2.6, h = 6, o = {}) => ({ on, v, w, h, kind: "window", arch: "point", frame: w > 2 ? 0.9 : 0.55, fpal: "g3cframe", deep: 0.9, ...o });

// ---- the parts ---- every spire is noted (ROOFS) for the damage
let ROOFS = [];
const finial = (f, x, y, z, k = 1) => { f.cyl(x, y, z - 1.6 * k, 0.8 * k, 2.6 * k, GO); f.ball(x, y, z + 1.7 * k, 1.35 * k, 1.35 * k, 1.35 * k, { mat: "g3cgold" }); f.cyl(x, y, z + 2.6 * k, 0.45, 3.4 * k, { ...GO, r2: 0.2 }); };
// a spire: moulded eave, gilt rim, bell-cast slates, dormers at the given angles, a gold finial
const spire = (f, x, y, z, r, rise, o = {}) => {
  f.cyl(x, y, z - 1, r - 0.6, 1.2, TR); f.cyl(x, y, z + 0.1, r + 0.15, 0.7, GO); f.cone(x, y, z + 0.7, r, rise, { ...BL, flare: 1, th: r > 7 ? 2.6 : 2.1, tw: r > 7 ? 2.8 : 2.2 });
  for (const a of o.dorm || []) { const d = f.at(x, y, z, a), dz = rise * 0.17, q = r * 0.5; d.box(0, q, dz, 3, 3.4, 3.6, { ...ST, mat: "g3ctrim", feat: [{ on: "s", v: 0.6, w: 1.5, h: 2.7, kind: "window", arch: true, frame: 0, deep: 0.4 }] }); d.at(0, q, dz + 3.6, 90).gable(0, 0, 0, 4.4, 4.2, 2.8, { ...BL, gmat: "g3ctrim", pal: "g3cblue" }); }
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
const T7 = "/art/maps/greenwood/round1/tone7/tries/", IMG = {}, load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
await Promise.all(["oakA", "oakB", "pine"].flatMap((k) => [0, 1, 2, 3].map(async (i) => { (IMG[k] = IMG[k] || [])[i] = await load(`${T7}${k}/${i}.png`); })));
// a tree standing at (bx, by) on ground z high: its picture gets that much empty foot, so it sorts by where it stands; a hidden ball throws its shadow
const tree = (S, kind, i, bx, by, z) => {
  const im = IMG[kind]?.[i % 4]; if (!im) return; const p = Math.round(z * S.cs * 2), c = document.createElement("canvas"); c.width = im.width; c.height = im.height + p; const x = c.getContext("2d"); x.drawImage(im, 0, 0); S.sprite(c, bx, by, { flip: rnd(i, Math.round(by), 3) > 0.5, sink: 10 });
  const f = S.at(bx, by, 0, z), V = { mat: "g3cvoid", top: "g3cvoid", notuft: true }; if (DAY.on && DAY.elev < 0.5) { kind === "pine" ? f.cyl(0, 0, 0, 13, 54, { ...V, r2: 1 }) : (f.cyl(0, 0, 0, 3, 26, V), f.ball(0, 0, 36, 20, 18, 15, V)); return; }   // a low sun: the whole tree throws it, from the foot up
  f.ball(0, 0, 40, kind === "pine" ? 12 : 22, kind === "pine" ? 12 : 20, 18, { mat: "g3cvoid" });
};

// a palette as the kit lays it under this hour's sun: [in the light, in shade]
const worn = (P) => { const w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((q) => parseInt(DAY.col.slice(q, q + 2), 16) / 255) : [1, 1, 1], b = new Uint8ClampedArray(3), as = (f) => P.map((q) => { q.forEach((v, m) => (b[m] = Math.min(255, f(v, m)))); return [...b]; }); return [as((v, m) => v * (1 + (sun[m] - 1) * 0.3 * w)), as((v, m) => v * (1 - 0.14 * w) + DAY.shade[m] * 0.14 * w)]; };
// running water: every pixel the scene painted in the fall's own colours, repainted in 8 frames (strands sliding down where it drops, slow glints where it lies), so whatever stands before it stays before it
const flow = (I) => {
  const d = I.data, w = I.width, W2 = worn(PAL.g3cfall), at = new Map(), L = []; W2.forEach((P, s) => P.forEach((q, i) => at.has(q.join()) || at.set(q.join(), [i, s]))); let a = 1e9, b = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < I.height; y++) for (let x = 190; x < w; x++) { const q = (y * w + x) * 4; if (!d[q + 3] || d[q + 2] < 40) continue; const t = at.get(`${d[q]},${d[q + 1]},${d[q + 2]}`); if (!t || !t[0]) continue; L.push([x, y, ...t]); a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } if (L.length < 30) return null;
  const f = [...Array(8)].map((_, m) => { const cv = document.createElement("canvas"); cv.width = x1 - a + 1; cv.height = y1 - b + 1; const c = cv.getContext("2d"); for (const [x, y, t, s] of L) { let q; if (t >= 5) { const k = mod(y - m * 3 + Math.floor(rnd(x, 1, 6) * 24), 24); q = (k < 8 ? 7 : k < 15 ? 6 : k < 20 ? 5 : 4); } else { const e = rnd((x + (y % 2) * 3) >> 2, y, 5), k = Math.sin(m * 0.785 + e * 40); q = e < 0.3 && k > 0.35 ? (k > 0.8 ? 6 : 5) : e > 0.85 ? t + 1 : t; } c.fillStyle = `rgb(${W2[s][q]})`; c.fillRect(x - a, y - b, 1, 1); } return cv; });
  return { f, x: 640 + a / 2, y: 0, w: (x1 - a + 1) / 2, h: (y1 - b + 1) / 2, top: b / 2 };
};

const bay = (x, y) => [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][((y & 3) << 2) | (x & 3)] / 16;
// broken masonry: whole stones gone along their courses, rough dark rubble behind; the caps over a hole are gone (nothing is carved)
const GAPS = [], rb = (g, x, y, z, r) => { const c = Math.cos(g.r), q = Math.sin(g.r); GAPS.push([g.ox + x * c - y * q, g.oy + x * q + y * c, g.z + z, r]); }, inGap = (x, y, z, k = 0, w = 0) => { for (const b of GAPS) if (Math.hypot(x - b[0], y - b[1], z - b[2]) < b[3] * (0.84 + 0.3 * k) + w) return true; return false; };
const rubble = (c, w, h) => { if (!GAPS.length || c.n[2] > 0.5 || !inGap(c.x, c.y, c.z, 1, 9)) return null; const gone = (dr) => { const row = cl(c.v / h) + dr, off = mod(row, 2) * w * 0.5, col = cl((c.u + off) / w), du = (col + 0.5) * w - off - c.u, dz = (row + 0.5) * h - c.v; return inGap(c.x + du * c.n[1], c.y - du * c.n[0], c.z + dz, rnd(row, col, 171), 2); };
  if (!gone(0)) return null; if (!gone(1) && h - mod(c.v, h) < 1.4) return ["g3hole", -1]; if (!gone(-1) && mod(c.v, h) < 0.9) return ["g3wall", 1]; const r2 = cl(c.v / 2.3), o2 = rnd(r2, 5, 172) * 3, k = cl((c.u + o2) / 3), e = mod(c.v, 2.3) < 0.5 || mod(c.u + o2, 3) < 0.5; return e ? ["g3hole", 1] : ["g3base", -1.4 + rnd(k, r2, 173) * 1.2]; };
for (const [n, w, h] of [["g3wall", 9, 4.6], ["g3cwall", 7, 3.6]]) { const M0 = MATS[n]; MATS[n] = (c) => rubble(c, w, h) || M0(c); }
for (const n of ["g3flat", "g3ctrim"]) { const M0 = MATS[n]; MATS[n] = (c) => (GAPS.length && inGap(c.x, c.y, c.z, rnd(cl(c.u / 3), cl(c.v / 2), 173)) ? null : M0(c)); }
// a house drawn k times as large: the same frame, every length multiplied
const big = (g, k) => { const so = (o) => (o && { ...o, ...(o.r2 != null ? { r2: o.r2 * k } : {}), ...(o.feat ? { feat: o.feat.map((q) => ({ ...q, u: (q.u || 0) * k, v: (q.v || 0) * k, w: q.w * k, h: q.h * k })) } : {}) }), six = (n) => (x, y, z, w, d, h, o) => g[n](x * k, y * k, z * k, w * k, d * k, h * k, so(o)); return { k, r: g.r, ox: g.ox, oy: g.oy, z: g.z, box: six("box"), gable: six("gable"), hip: six("hip"), cyl: (x, y, z, r, h, o) => g.cyl(x * k, y * k, z * k, r * k, h * k, so(o)), at: (x, y, z, a) => big(g.at(x * k, y * k, z * k, a), k), p: (x, y, z) => g.p(x * k, y * k, z * k), bite: (x, y, z, r) => g.bite(x * k, y * k, z * k, r * k) }; };
// ---- the city's own surfaces ----
MATS.g3step = () => ["g3wall", 0.5];
MATS.g3step2 = () => ["g3wall", -0.7];
MATS.g3fall = (c) => ["g3cfall", c.u * c.u > 1 && rnd(cl(c.u * 2), cl(c.v), 9) < 0.35 ? 1 : 2.4];
MATS.g3cspout = () => ["g3cfall", 1.4];
MATS.g3chan = (c) => ["g3cfall", c.v < c.o.lat ? -2.7 : -1.5];
MATS.g3falling = (c) => Math.abs(c.u) > 2.5 + rnd(cl(c.v * 1.5), cl(c.u + 9), 66) * 0.8 ? null : ["g3cfall", 1.6];
MATS.g3cpool = () => ["g3cfall", -1.6];
MATS.g3rock2 = () => ["g3crock", 1];
// a terrace seen from above: a flagged lane round the middle of the ring, lawn and flowers either side
MATS.g3terr = (c) => { const q = Math.hypot(c.u, c.v), ln = c.o.lane ?? 0, w = lump(c.u, c.v, 5, 14) * 1.4; if (c.o.sqr && (Math.hypot(c.u - c.o.sqr[0], c.v - c.o.sqr[1]) < c.o.sqr[2] + w || c.v > 0 && Math.abs(c.u) < 7) || c.o.paved && q < 31 + w * 1.6 || Math.abs(q - ln) < 4.4 + w) { const h = 3.6, row = cl(c.v / h), k = cl((c.u + mod(row, 2) * 2.6) / 5.2), fu = c.u + mod(row, 2) * 2.6 - k * 5.2, r = rnd(k, row, 4); return ["g3wall", c.v - row * h < c.pv || fu < c.pu ? -1.7 : r < 0.25 ? -1.1 : -0.5]; } const b = rnd(cl(c.u * 2), cl(c.v * 1.5), 47), g = lump(c.u, c.v, 7, 46); return b < 0.012 ? [b < 0.004 ? "gold" : b < 0.008 ? "snow" : "rose", 3] : ["grass", (g > 0.62 ? 0.4 : g < 0.34 ? -0.7 : -0.1) - 0.6]; };
// a curtain of green hanging over a wall from the garden above: ragged at the foot, lit at the lip, a few blossoms of one colour
MATS.g3vine = (c) => { const H = c.high, d = H - c.v, e = (c.len || 20) / 2 - Math.abs(c.u), dr = 3 + lump(c.u + c.seed * 7, 3, 4.5, 15) * 15 * Math.min(1, e / 4) + rnd(cl(c.u * 1.3), c.seed, 16) * 3; if (d > Math.min(H, dr)) return null; const q = lump(c.W[0], c.W[1], 3, 55) * 0.7 + rnd(c.W[0] >> 1, c.W[1] >> 1, 56) * 0.3, b = rnd(c.W[0] >> 1, c.W[1] >> 1, 57); if (b < 0.035) return [c.o.fl || "rose", 2.4]; return ["leaf", (q > 0.66 ? 1.4 : q > 0.48 ? 0.3 : q > 0.32 ? -0.7 : -1.7) + (d < 2.4 ? 0.7 : dr - d < 1.6 ? -0.8 : 0)]; };
const STEP = { mat: "g3wall", pal: "g3wall", top: "g3step" };

// ============ THE GATE'S OWN ROAD FALLS HERE; THE HILLS ============
// ring i of a hill: an n-sided terrace of circumradius R[i], its floor at Z[i]; angles run from the viewer (0) round to the left (90)
// a wall-walk on the field side of a terrace: broad flags a man can stand on, battlements before and behind, higher than the street inside
const walk = (g, A, z, side, tier, stone, cap) => { const L = side + 4; g.box(0, A - 3.4, z, L, 7.4, 8, { ...stone, feat: [{ on: "s", u: 0, v: 2, w: 1.3, h: 5, kind: "slit" }] }); g.box(0, A - 3.4, z + 8, L, 9, 1.6, { ...cap, top: "flags" }); g.merlons(0, A - 3.4, z + 9.6, side + 1, 9, { ...cap, sides: "ns", miss: tier * 0.13 }); };
const RR3 = [76, 55, 34], ZZ = [19, 39, 58], NN = [14, 12, 10];
const hill = (S, cx, Yc, kind, tier, smoke) => {
  const f = S.at(cx, Yc), rings = kind === "keep" ? 3 : 2, stone = { mat: "g3wall", moss: 0.05, sw: 9, sh: 4.4 }, cap = { mat: "g3flat", pal: "g3wall", t0: 0.5, top: "cap" }, ap = (i) => RR3[i] * Math.cos(Math.PI / NN[i]), P = (a, r, z) => { const g = f.at(0, 0, z, a); return g.at(0, r, 0, 0); };
  const STAIR = kind === "keep" ? { 1: [0, -1], 2: [1, 1] } : { 0: [0, 1], 1: [1, -1] };   // ring: [face, which way it climbs]
  for (let i = 0; i < rings; i++) {
    const n = NN[i], R = RR3[i], z0 = i ? ZZ[i - 1] : 0, h = ZZ[i] - z0, side = 2 * R * Math.sin(Math.PI / n), A = ap(i), feat = [], top = i === rings - 1;
    for (let k = 0; k < n; k++) { const a = mod(k * 360 / n + 180, 360) - 180; if (Math.abs(a) > 115 || STAIR[i]?.[0] === k) continue; if (!i && !k) { feat.push({ on: k, u: 0, v: 0, w: 8, h: 13.5, kind: "gate", arch: true, frame: 1.6, deep: 4, up: 2, grid: 2.6, fpal: "g3base" }); continue; } const s = rnd(k, i, 5 + (kind === "keep")); const m = side > 28 ? [-side / 4 - 1, side / 4 + 1] : side > 20 ? [-side * 0.24, side * 0.24] : [0];
      if (s < 0.6) for (const u of m) feat.push({ on: k, u, v: 1, w: side > 28 ? 8.4 : 6.4, h: h - 6.5, kind: s < 0.3 ? "blind" : "dark", arch: true, frame: 1.2, deep: 2.6, fpal: "g3base" }); else feat.push({ on: k, u: 0, v: h * 0.38, w: 2.6, h: 5.4, kind: "window", arch: true, frame: 0.8, fpal: "g3base" }); }
    if (!i) f.ngon(0, 0, 0, R + 1.6, 4.5, n, { ...stone, pal: "g3base", moss: 0.22 });
    f.ngon(0, 0, z0, R, h, n, { ...stone, pal: "g3wall", feat, top: "g3terr", lane: top ? 0 : (A + (RR3[i + 1] || 0)) / 2 + (i ? 1 : 2), paved: top });
    f.ngon(0, 0, ZZ[i] - 4.6, R + 0.7, 1, n, { ...cap });
    for (let k = 0; k < n; k++) { const a = mod(k * 360 / n + 180, 360) - 180, g = f.at(0, 0, 0, a), st = STAIR[i]?.[0] === k, dir = STAIR[i]?.[1]; if (Math.abs(a) > 128) continue;
      if (!i && a > 40 && a < 130) { walk(g, A, ZZ[0], side, tier, stone, cap); continue; }
      // the rim: battlements on the lowest wall, a low parapet above with green hanging over it; a gap where a stair comes up
      const seg = (u0, u1) => { const L = u1 - u0; if (L < 2) return; if (!i) { g.box((u0 + u1) / 2, A + 0.3, ZZ[i], L, 2.2, 1.5, cap); const m = Math.max(1, Math.round(L / 6)); for (let q = 0; q < m; q++) { if (tier && rnd(q, k, 71) < tier * 0.14) continue; g.box(u0 + (q + 0.5) * L / m, A + 0.3, ZZ[i] + 1.5, 3.6, 2.2, 2.6, cap); } } else { g.box((u0 + u1) / 2, A - 0.2, ZZ[i], L, 1.8, 2.2, cap); } };
      if (st) { const e = side / 2 - 0.5; dir > 0 ? (seg(-e - 0.5, e - 8)) : (seg(-e + 8, e + 0.5)); } else seg(-side / 2, side / 2);
      if (!st && rnd(k, i, 85) < (i ? 0.62 : 0.3)) g.box(0, A + 0.9, ZZ[i] - h + 2, side - 1.5, 1.2, h + 1.4, { mat: "g3vine", top: "leaf", noline: true, noshadow: true, seed: k * 9 + i, fl: ["rose", "purple", "snow", "gold"][cl(rnd(k, i, 83) * 4)] });
      if (st) { const L = side - 6, m = Math.round(h / 1.55), u0 = dir > 0 ? -side / 2 + 1 : side / 2 - 1; for (let q = 0; q < m; q++) { const u = u0 + dir * (q + 0.5) * L / m, zz = (q + 1) * h / m; g.box(u, A + 3, z0 - 0.5, L / m + 0.06, 6, zz + 0.5, STEP); g.box(u, A + 6.2, z0 - 0.5, L / m + 0.06, 1.4, zz + 2.6, { ...stone, top: "cap" }); } g.box(u0 + dir * (L + 2), A + 3, z0, 5, 7.4, h, { ...STEP, feat: [{ on: "s", u: 0, v: 0.5, w: 3, h: 8, kind: "dark", arch: true, frame: 0.6, deep: 1.5 }] }); g.ball(u0 - dir * 0.6, A + 6.2, z0 + 4.4, 1.2, 1.2, 1.3, { mat: "gold" }); g.cyl(u0 - dir * 0.6, A + 6.2, z0, 1.2, 3.4, cap); } }
  }
  return { f, P, ap, rings };
};
// poplars, round trees, a clipped hedge
const poplar = (g, h = 15) => { g.cyl(0, 0, 0, 0.7, 4, { mat: "wood" }); g.ball(0, 0, 2 + h * 0.5, 2.5, 2.5, h * 0.5, { pal: "leaf" }); g.ball(0.6, 0.5, h * 0.4, 2.5, 2.4, h * 0.32, { pal: "leaf" }); };
const round = (g, R, pal = "leaf") => { g.cyl(0, 0, 0, 0.9, 7, { mat: "wood" }); g.ball(0, 0, 6 + R, R, R, R, { pal }); g.ball(-R * 0.6, R * 0.4, 5 + R * 0.8, R * 0.7, R * 0.7, R * 0.7, { pal }); g.ball(R * 0.6, R * 0.3, 5.6 + R * 0.8, R * 0.66, R * 0.66, R * 0.7, { pal }); };
// THE GARDEN HILL: an eight-sided hill in three straight-sided terraces turned so that one face looks down at us and one to the field: AG = how far each wall stands from its ring's middle, ZG = the floors, OF = how far the ring is set back along the stair
const AG = [71, 47, 21], ZG = [15, 31, 50], OF = [0, 0, 10], TN = 22.5;
const hillG = (S, cx, Yc, tier, spring) => {
  const f = S.at(cx, Yc, 0, 0).at(0, 0, 0, TN), stone = { mat: "g3wall", moss: 0.05, sw: 9, sh: 4.4 }, cap = { mat: "g3flat", pal: "g3wall", t0: 0.5, top: "cap" }, C8 = Math.cos(Math.PI / 8), F = (i, k, u, y, z = ZG[i], a = 0) => f.at(0, -OF[i], 0, k * 45).at(u, y, z, a);
  for (let i = 0; i < 3; i++) { const A = AG[i], R = A / C8, z0 = i ? ZG[i - 1] : 0, h = ZG[i] - z0, side = 2 * A * Math.tan(Math.PI / 8), feat = [], n = Math.max(1, cl((side - 3) / 11.5)), st = (side - 3) / n;
    for (const k of [7, 0, 1, 2]) for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * st; if (!k && Math.abs(u) < 9) continue; const dk = rnd(q, k, 31 + i) < 0.3; feat.push({ up: 1.4, grid: 2.4, on: k, u, v: 1, w: Math.min(8, st - 3), h: h - 6, kind: dk ? (i ? "dark" : "gate") : "blind", arch: true, frame: 1.2, deep: 2.6, fpal: "g3base" }); }
    if (!i) f.ngon(0, 0, 0, R + 1.6, 4, 8, { ...stone, pal: "g3base", moss: 0.2 });
    f.ngon(0, -OF[i], z0, R, h, 8, { ...stone, feat, top: "g3terr", lane: i ? 200 : 66, paved: i > 1, sqr: i === 1 ? [-24, 25, 15] : i ? undefined : [0, 0, 0] }); f.ngon(0, -OF[i], ZG[i] - 4, R + 0.8, 1, 8, cap);
    for (const k of [6, 7, 0, 1, 2, 3]) { const g = F(i, k, 0, 0), seg = (a, b) => { const L = b - a; if (L < 2) return; g.box((a + b) / 2, A - 0.2, 0, L, 2.2, 1.6, cap); const m = Math.max(1, Math.round(L / 6.2)); if (!i) for (let q = 0; q < m; q++) { if (tier && rnd(q, k, 71) < tier * 0.14) continue; g.box(a + (q + 0.5) * L / m, A - 0.2, 1.6, 3.7, 2.2, 2.8, cap); } else for (let q = 0; q <= m; q++) g.box(a + 1 + q * (L - 2) / m, A - 0.2, 1.6, 1.4, 1.6, 1.8, cap); if (i) g.box((a + b) / 2, A - 0.2, 3.4, L, 2, 1, cap); };
      if (!i && !spring && (k === 1 || k === 2)) { walk(F(0, k, 0, 0), A, 0, side, tier, stone, cap); continue; }
      if (!k) { seg(-side / 2, -8.6); seg(8.6, side / 2); } else seg(-side / 2, side / 2);
      if (k && rnd(k, i, 88) < 0.4) g.box((rnd(k, i, 89) - 0.5) * side * 0.4, A + 0.9, 2 - h, side * 0.34, 1.2, h + 1, { mat: "g3vine", top: "leaf", noline: true, noshadow: true, seed: k * 9 + i, fl: ["rose", "purple", "snow", "gold"][cl(rnd(k, i, 83) * 4)] }); } }
  // the great stair: one straight flight up every wall, on one line from the field to the rotunda's door
  for (let i = 0; i < 3; i++) { const z0 = i ? ZG[i - 1] : 0, h = ZG[i] - z0, yw = AG[i] - OF[i], run = i ? 17 : 15, m = Math.round(h / 1.7); for (let q = 0; q < m; q++) f.box(0, yw + run - (q + 0.5) * run / m, z0 - 0.5, 12.6, run / m + 0.05, (q + 1) * h / m + 0.5, { mat: "g3wall", pal: "g3wall", top: q % 2 ? "g3step" : "g3step2" });
    for (const s of [-1, 1]) { const N = 5; for (let q = 0; q < N; q++) f.box(s * 7.6, yw + run - (q + 0.5) * run / N, z0, 2.4, run / N + 0.05, (q + 1) * h / N + 1.6, { ...stone, top: "cap" }); if (i) f.box(s * 7.6, yw + run + 0.6, z0, 3.6, 3.6, 5, cap); if (i) f.ball(s * 7.6, yw + run + 0.6, z0 + 6.6, 1.7, 1.7, 1.7, { mat: "g3cgold" }); f.box(s * 7.6, yw - 1, ZG[i], 3.4, 3.4, 5.4, cap); } }
  { // the postern: the stair's foot is shut in a stout little gatehouse, its flanks walled up to the terrace
    const y = AG[0] + 19; for (const s of [-1, 1]) { f.box(s * 9.6, y - 9, 0, 4, 20, 19, stone); f.box(s * 9.6, y - 9, 19, 5, 20, 1.4, cap); const t = f.at(s * 12.6, y, 0, -TN), h = 25; t.cyl(0, 0, 0, 6.2, 5, { ...stone, pal: "g3base", r2: 5.2 }); t.cyl(0, 0, 0, 5.2, h, { ...stone, feat: [{ on: 10, v: 11, w: 1.2, h: 5.6, kind: "slit" }] }); t.corbels(0, 0, h - 2, 5.2, cap); t.cyl(0, 0, h, 6.6, 2, { ...cap, top: "flags" }); t.ring(0, 0, h + 2, 6.6, { ...cap, miss: tier * 0.13 }); }
    f.box(0, y, 0, 19, 8, 22, { ...stone, sw: 7, sh: 4, feat: [{ on: "s", u: 0, v: 0, w: 10.4, h: 15.5, kind: "gate", arch: true, deep: 4, frame: 1.9, fpal: "g3base", up: 1.6, grid: 2.6 }] }); f.box(0, y, 22, 20, 9.6, 1.6, { ...cap, top: "flags" }); f.merlons(0, y, 23.6, 20, 9.6, { ...cap, sides: "ns", miss: tier * 0.13 }); }
  return { f, F, post: f.at(0, AG[0] + 19, 23.6) };
};
// a dome's crown: a plain gilt ball and a spike
const knob = (g, z) => { g.cyl(0, 0, z - 0.6, 1.5, 1.2, GO); g.ball(0, 0, z + 2.2, 2.3, 2.3, 2.3, { mat: "g3cgold" }); g.cyl(0, 0, z + 3.8, 1, 7.5, { ...GO, r2: 0.15 }); };
// the rotunda: steps, a drum with tall windows behind a ring of columns, a ribbed blue dome and a lantern
const rotunda = (g, tier) => { g.cyl(0, 0, 0, 18, 1.6, TR); g.cyl(0, 0, 1.6, 16.6, 1.6, TR); g.cyl(0, 0, 3.2, 15.4, 1.4, TR); cyl(g, 0, 0, 4.6, 10.6, 19, { feat: [{ on: 0, v: 0, w: 6, h: 12, kind: "door", arch: true, frame: 1.2, fpal: "gold", pal: "blue" }, ...[52, 96, -52, -96].map((on) => ({ on, v: 3, w: 3.4, h: 12, kind: "window", arch: true, frame: 0.9, fpal: "g3cframe", deep: 0.9 }))] });
  for (let q = 0; q < 12; q++) { const c = g.at(0, 0, 4.6, q * 30 + 15); c.cyl(0, 13.6, 0, 1.7, 1.2, TR); c.cyl(0, 13.6, 1.2, 1.15, 14.6, TR); c.cyl(0, 13.6, 15.4, 1.3, 1.6, { ...TR, r2: 1.9 }); }
  g.cyl(0, 0, 21.4, 15.6, 2.6, TR); g.cyl(0, 0, 24, 16.2, 0.9, GO); cyl(g, 0, 0, 24.9, 12.4, 3.4, { feat: [-60, -30, 0, 30, 60, 90].map((on) => ({ on, v: 0.6, w: 1.7, h: 2.2, kind: "window", frame: 0.3, deep: 0.5 })) }); g.cyl(0, 0, 28.2, 13, 0.8, GO); g.ball(0, 0, 29, 12.4, 12.4, 13, { mat: "g3cdome" }); g.cyl(0, 0, 40.8, 2.6, 4, { ...TR }); knob(g, 44.8); if (tier > 1) rb(g, -9, 12, 23, 5 + tier); };
// a market stall: striped cloth on four posts over crates
const stall = (g, pal, s) => { for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * 4.2, b * 2.6, 0, 0.8, 0.8, b > 0 ? 7 : 8.6, { mat: "g3beam", top: "g3beam" }); g.box(0, 0.6, 0, 8, 3.4, 3.4, { mat: "planks", top: "planks" }); for (let q = 0; q < 5; q++) g.box(-3 + q * 1.5, 1 + (q % 2) * 0.7, 3.4, 1.2, 1.2, 1, { mat: "g3flat", pal: ["red", "gold", "green"][cl(rnd(q, s, 4) * 3)], t0: 1, noline: true }); for (let q = 0; q < 4; q++) g.box(0, -2.7 + q * 1.9, 9 - q * 0.6, 10.4, 1.95, 0.9, { mat: "g3stripe", top: "g3stripe", pal }); };
// THE KEEP: small, square, the crown's blue
const keep3 = (f, z, tier) => {
  const k = f.at(3, -4, z, 34), W = 27, D = 22, H = 25; g3box(k, 0, 0, 0, W + 3, D + 3, 3, { moss: 0.1 });
  g3box(k, 0, 0, 0, W, D, H, { sw: 7, sh: 3.6, feat: [{ on: "s", u: 0, v: 11, w: 9.5, h: 9.5, kind: "rose", frame: 1.3, fpal: "gold", deep: 1 }, { on: "s", u: 0, v: 0.4, w: 6, h: 8.6, kind: "door", arch: "point", frame: 1.2, fpal: "gold", pal: "blue" }, win("s", 9, 2.6, 8, { u: -8.6 }), win("s", 9, 2.6, 8, { u: 8.6 }), win("e", 9, 2.8, 9, { u: -5 }), win("e", 9, 2.8, 9, { u: 5 })] });
  k.corbels(0, 0, H - 2, [W, D], CR); g3box(k, 0, 0, H, W + 3, D + 3, 2); k.merlons(0, 0, H + 2, W + 3, D + 3, { ...CR, mh: 3.6, mw: 3, gap: 2.4, t: 1.6, miss: tier * 0.12 }); k.hip(0, 0, H + 2, W - 2, D - 2, 14, { ...BL, ridge: 8 });
  oct(k, 0, -1, H, 7.4, 23, { feat: [0, 1, 7, 2, 6].map((i) => win(i, 13, 2.2, 7)) }); k.corbels(0, -1, H + 21, 7.4, CR); cyl(k, 0, -1, H + 23, 9.4, 2.2); k.ring(0, -1, H + 25.2, 9.4, { ...CR, mh: 3.2, t: 1.4, mw: 2.6, n: 13 }); cyl(k, 0, -1, H + 25.2, 6, 7, { feat: [10, 60, -40].map((a) => win(a, 1.4, 1.8, 4.4)) }); spire(k, 0, -1, H + 32.4, 7, 27, { dorm: [35], tag: "keep" });
  for (const [x, y, r, h, rise] of [[-W / 2, D / 2, 4.4, 36, 20], [W / 2, D / 2, 4, 29, 17], [W / 2, -D / 2, 4.6, 46, 22]]) tower(k, x, y, 0, r, h, { rise, foot: 3.5, strings: [0.5], wins: [win(40, h * 0.62, 1.7, 4.4), win(-5, h * 0.5, 1.7, 4.4)] });
  return { k, tip: k.p(0, -1, H + 32.4 + 27 + 5) };
};
const g3box = box;
// THE FOUNTAIN: a wide basin, a stem and a bowl; the water in it is painted live
const fountain = (g) => { g.ngon(0, 0, 0, 9.4, 2.6, 8, { ...TR, turn: 22.5 }); g.cyl(0, 0, 2, 7.6, 0.9, { mat: "g3cpool", top: "g3cpool", noline: true }); g.cyl(0, 0, 2, 1.5, 5, TR); g.cyl(0, 0, 6.6, 1.6, 1.6, { ...TR, r2: 4 }); g.cyl(0, 0, 8.2, 3.5, 0.3, { mat: "g3cpool", top: "g3cspout", noline: true }); g.cyl(0, 0, 8, 0.8, 3, GO); g.ball(0, 0, 11.6, 1.3, 1.3, 1.3, { mat: "g3cgold" }); return g.p(0, 0, 11); };
let JET = null; const jets = () => JET || (JET = [...Array(8)].map((_, f) => { const c = document.createElement("canvas"); c.width = 40; c.height = 40; const k = c.getContext("2d"), P = PAL.g3cfall, put = (x, y, q) => { k.fillStyle = `rgb(${P[q]})`; k.fillRect(Math.round(x), Math.round(y), 1, 1); };
  for (let a = 0; a < 7; a++) { const vx = (a - 3) * 1.05; for (let i = 0; i < 13; i++) { const t = (i + f / 8) / 13; if (t > 1) continue; const x = 20 + vx * t * 4.4, y = 12 - Math.sin(Math.PI * Math.min(1, t * 1.02) * 0.62) * 9 + t * t * 20; if (y > 33 - Math.abs(a - 3) * 0.5) continue; put(x, y, (i + a) % 3 ? 7 : 6); if (t < 0.4) put(x, y + 1, 6); } } for (let i = 0; i < 9; i++) { const q = mod(i / 9 + f / 8, 1); put(20 + (rnd(i, 1, 6) - 0.5) * 26, 30 + (rnd(i, 2, 6) - 0.5) * 7, q > 0.5 ? 7 : 5); } return c; }));
// an arcade carrying a channel: piers and round arches you see through, the water open on top
const aqueduct = (S, ax, ay, bx, by, H, tier) => { const dx = bx - ax, dy = (by - ay) / S.sn, L = Math.hypot(dx, dy), g = S.at((ax + bx) / 2, (ay + by) / 2, Math.atan2(dy, dx) * 180 / Math.PI), n = Math.max(1, Math.round(L / 18)), st = L / n, hw = st / 2 - 2.4, sp = H - 6 - hw, D = 7;
  const face = (c) => { const G = g, co = Math.cos(G.r), si = Math.sin(G.r), x = (c.x - G.ox) * co + (c.y - G.oy) * si + L / 2, m = mod(x, st) - st / 2, up = c.z - sp, d = up > 0 ? Math.hypot(m, up) - hw : Math.abs(m) - hw; if (c.n[2] > 0.5) return ["g3wall", 0.6]; if (d < 2.1 && up > -1) { const a = Math.atan2(Math.max(0, up), m) * 4.2, q = mod(a, 1); return ["g3wall", q < 0.13 ? -1.2 : d > 1.7 ? -0.8 : mod(cl(a), 2) ? 1 : 0.1]; } return MATS.g3wall({ ...c, u: x, v: c.z, seed: 7, o: { sw: 7, sh: 4, moss: 0.05 } }); };
  const o = { mat: face, top: "cap", pal: "g3wall" }; for (let i = 0; i <= n; i++) { const x = -L / 2 + i * st; g.box(x, 0, -1, 4.8, D, sp + 1, o); g.box(x, 0, -1, 6.8, D + 2, 6, { mat: "g3wall", pal: "g3base", moss: 0.2 }); g.box(x, 0, sp - 1.4, 6, D + 1.4, 1.4, CR); }
  for (let i = 0; i < n; i++) for (let k = 0; k < Math.ceil(2 * hw); k++) { const m = -hw + k + 0.5, z = sp + Math.sqrt(Math.max(0, hw * hw - m * m)); g.box(-L / 2 + (i + 0.5) * st + m, 0, z, 1.04, D, H - 5 - z, o); } for (let i = 0; i <= n; i++) g.box(-L / 2 + i * st, 0, sp, 4.9, D, H - 5 - sp, o);
  g.box(0, 0, H - 5, L + 6, D + 1.4, 1.4, CR); g.box(0, 0, H - 3.6, L + 6, D, 2.4, { mat: "g3wall" }); for (const s of [-1, 1]) g.box(0, s * (D / 2 - 0.9), H - 1.2, L + 6, 1.9, 2, CR); g.box(0, 0, H - 1.2, L + 6, D - 3.6, 0.7, { mat: "g3chan", top: "g3chan", lat: -D / 2 + 2.9, noline: true });
  if (tier > 1) rb(g, L * 0.12, 4, H, 4 + tier); return g; };

const plan = (S, { gy, tier, ya, yb }) => {
  GY = gy; HOLES.length = 0; GAPS.length = 0; ROOFS = []; HURT = 0; const sn = S.sn, stone = { mat: "g3wall", moss: 0.05 }, cap = { mat: "g3flat", pal: "g3wall", t0: 0.4, top: "cap" };
  const flags = [], torches = [], smoke = [], bow = [], bal = [], wiz = [], mas = [], sentry = [], burn = [], perches = [], vis = (p) => p[1] > 34 && p[1] < 548;
  const up = gy >= 225, CX = 813, NY = gy - 125, SY = gy + 176, KY = up ? NY : SY, SPR = [834, gy + 102], E = [828, gy + 104], CT = [756, gy + 107], ZA = 45;
  // ---- the green land round the hills, and the crag the water comes from ---- plateaus [x0, y0, x1, y1, height, fall west, south, north]
  const M = [[834, gy + 94, 870, gy + 100, 42, 15, 6, 8], [836, gy + 88, 870, gy + 114, 28, 15, 12, 12]], X0 = 734, RES = 2, Y0 = ya - 20, NX = (852 - X0) * RES, NYY = Math.ceil((yb + 80 - Y0) * RES), G = new Float32Array(NX * NYY), lo = NY - 74, hi = SY + 60;
  const line = (t) => { const d = [], n = NYY; for (let j = 0, q = 999; j < n; j++) { q = t(Y0 + j / RES) ? 0 : q + 1 / RES; d[j] = q; } for (let j = n - 1, q = 999; j >= 0; j--) { q = Math.min(d[j], q + 1 / RES); d[j] = q; } return d; };
  const SD = line((y) => inSea(806, Math.min(y, 556), 5) || onSand(806, Math.min(y, 556))), WD = line((y) => inRiver(806, y, 6));
  for (let j = 0; j < NYY; j++) for (let i = 0; i < NX; i++) { const x = X0 + i / RES, y = Y0 + j / RES, w = (lump(x, y * 1.4, 13, 21) - 0.5) * 0.7 + (lump(x, y * 1.4, 5, 22) - 0.5) * 0.22; let h = 0; if (inRiver(Math.min(x, 838), y, 6)) continue;
    for (const [a, b, c, d, z, fw, fs, fn] of M) { const dx = x < a ? (a - x) / fw : 0, dy = y < b ? (b - y) / fn : y > d ? (y - d) / fs : 0, e = Math.hypot(dx, dy); if (e < 1.4) h = Math.max(h, z * clamp(1 - e - (e > 0 ? w * Math.min(1, e * 4) : 0))); }
    let calm = 0, sea = 0; const far = Math.max(lo - y, y - hi); if (far > -10) { const q0 = h; h = Math.max(h, clamp((far + 10) / 30) * clamp((x - 752 - 26 * lump(y, 3, 40, 24)) / 30) * (14 + 18 * lump(3, y, 46, 23)) * (1 - w * 0.7) * clamp((WD[j] - 5) / 45)); if (h > q0) calm = 0.62; }
    const h0 = h; if (SD[j] < 20 && y > SY + 54) h = Math.max(h, clamp((y - SY - 54) / 22) * sm(clamp((20 - SD[j]) / 20)) * (20 + 12 * lump(x, y, 38, 25)) * clamp((x - 735 - 9 * lump(3, y, 11, 26)) / (9 + 14 * lump(y, 4, 17, 27))) * (1 - w * 0.22)); if (h > h0) { sea = 1; calm = 0.12; }
    if (Math.abs(x - SPR[0]) < 13 && y > SPR[1] - 1 && y < SPR[1] + 26) h = Math.min(h, ZA - 6); const L = sea ? 12 : 9, k = cl(h / L), f = h / L - k; G[j * NX + i] = h <= 0 ? 0 : h * calm + (1 - calm) * (k + (f < 0.6 ? f * 0.3 : 0.18 + sm((f - 0.6) / 0.4) * 0.82)) * L; }
  const ground = (x, y) => { const u = (x - X0) * RES, v = (y - Y0) * RES, i = cl(u), j = cl(v); if (i < 0 || j < 0 || i >= NX - 1 || j >= NYY - 1) return 0; const a = u - i, b = v - j, k = j * NX + i; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + NX] * (1 - a) + G[k + NX + 1] * a) * b; };
  Object.assign(RUN, { x: 0, y0: 1, y1: 0 });
  const rise = (x, y) => { const h = ground(x, y); return h < 0.35 ? null : h; }, TL = 24; for (let y = Y0; y < yb + 78; y += TL) for (let x = X0; x < 846; x += TL) { let m = 0; for (let j = 0; j <= TL * RES + 1; j++) for (let i = 0; i <= TL * RES + 1; i++) m = Math.max(m, G[(Math.round((y - Y0) * RES) + j) * NX + Math.round((x - X0) * RES) + i] || 0); if (m > 0.35) S.field(x, y, Math.min(x + TL, 851), Math.min(y + TL, yb + 78), rise, { mat: "g3chill", max: m + 0.5 }); }
  // the road's own strip (castle-3d-4.js)
  const flat = Math.max(0, (DAY.on ? 0.42 + 0.2 * DAY.elev : 0.7) / Math.hypot(DAY.on ? 0.72 : 0.55, DAY.on ? 0.42 : 0.45, DAY.on ? 0.42 + 0.2 * DAY.elev : 0.7));
  S.road = S.field(736, gy - 80, 859, gy + GATE.SQUARE, (X, by) => { const d = by - gy; if (d < -GATE.SQUARE) return inTunnel(X, d) ? 0.4 : null; return X > roadX(d) && (Math.abs(d) < 31 + 2 * lump(cl(X), d * 2, 9, 37) || X > footX(d) + 6) && (d < 36 || X < 700) ? 0.4 : null; }, { mat: "g3road", max: 6, noline: true, noshadow: true, nolight: DAY.on, tone: DAY.on ? 4.25 * (0.724 - flat) : 0 });
  const open = (g, r, h, o = {}) => { g.cyl(0, 0, 0, r + 1.4, 7, { ...stone, pal: "g3base", r2: r, sw: 8 }); g.cyl(0, 0, 0, r, h, { ...stone, sw: 9, feat: (o.slits || [10, 60]).map((on, i) => ({ on, v: h * 0.45 + i * 3, w: 1.3, h: 6, kind: "slit" })) }); g.corbels(0, 0, h - 2, r, cap); g.cyl(0, 0, h, r + 1.8, 2.4, { ...cap, top: "flags" }); g.ring(0, 0, h + 2.4, r + 1.8, { ...cap, miss: tier * 0.13 }); return h + 2.4; };
  // ============ THE GATE THAT SPANS THE ROAD (numbers and how-to: GATE, above) ============
  const spanGate = () => {
    const { TURN, MID, HALF, PIER, BACK, DECK, DEEP, NT, ST } = GATE, g = S.at(MID[0], gy + MID[1], TURN), W = 2 * (HALF + PIER), tower = (k) => g.at(k * (HALF + PIER), -BACK), co = Math.cos(TURN * Math.PI / 180), si = Math.sin(TURN * Math.PI / 180), ox = MID[0], oy = (gy + MID[1]) / sn;
    // the arch: slices one unit wide hung from the walk, so the vault is really open right through; the stones run on across them (they read the wall's own x, not the slice's)
    const lx = (c) => (c.x - ox) * co + (c.y - oy) * si, Rg = GATE.RING, inner = (c) => { const d = (c.x - ox) * si - (c.y - oy) * co, [q, t] = laid(c, d, c.z); return ["g3deep", (d < 4 ? 2.2 : d < 9 ? 0.6 : d < 15 ? -0.6 : -2) + q * 0 + t]; }, laid = (c, u, v) => { const h = 5, r = cl(v / h), f = v - r * h, m = mod(u + (r % 2) * 4.5, 9); return [0, f < 0.7 || m < 0.7 ? -1 : 0]; };
    // the face: round the opening a ring of big voussoirs, pale and dark by turns, from foot over the crown to foot, a thin shadow line inside it; then the wall's own long stones
    const stones = (c) => { if (c.n[2] > 0.5) return MATS.flags(c); if (c.n[0] * co + c.n[1] * si > 0.8 && (c.x - ox) * co + (c.y - oy) * si > HALF + PIER - 1) return MATS.g3wall({ ...c, u: (c.x - ox) * si - (c.y - oy) * co + 200, v: c.z, seed: 5, o: { ...stone, sw: 10, sh: 5 } }); if (c.n[0] * -si + c.n[1] * co < 0.8) return inner(c); const x = lx(c), z = c.z, up = Math.max(0, z - GATE.SPRING), out = up > 0 ? (Math.hypot(x / HALF, up / GATE.RISE) - 1) * (1 / Math.hypot(x / HALF / HALF, up / GATE.RISE / GATE.RISE)) * Math.hypot(x / HALF, up / GATE.RISE) : Math.abs(x) - HALF;
      const Rw = Rg + 11 * Math.max(0, Math.min(1, (x / HALF) * 1.5)); if (out < Rw) { const a = up > 0 ? Math.atan2(up / GATE.RISE, x / HALF) : 0, along = up > 0 ? (a < Math.PI / 2 ? a : Math.PI - a) * 9.6 + GATE.SPRING / 9 : z / 9, k = cl(along), f = along - k; return out < 0.8 ? ["g3deep", 0] : out > Rw - 0.8 ? ["g3base", -2] : f < 0.09 ? ["g3base", -2.4] : k % 2 ? ["g3wall", 1.6] : ["g3base", out > Rw - 2 ? -1.6 : -1.1]; } return MATS.g3wall({ ...c, u: x + 200, v: z, seed: 5, o: { ...stone, sw: 10, sh: 5 } }); };
    for (let x = -HALF + 0.5; x < HALF; x += 1) { const z = archZ(x); g.box(x, -DEEP / 2, z, 1.04, DEEP, DECK - z, { ...stone, mat: stones, top: "cap", pal: "g3wall" }); }
    for (const k of [-1, 1]) g.box(k * (HALF + PIER / 2), -DEEP / 2, 0, PIER, DEEP, DECK, { ...stone, mat: stones, top: "cap", pal: "g3wall" });
    g.box(0, -DEEP + 1, 0, 2 * HALF + 4, 2, DECK - 4, { mat: () => ["g3deep", -3], top: "cap", noline: true, nolight: true });   // the tunnel's dark far end
    // the raised portcullis: its teeth follow the ring along the whole crown
    for (let x = -HALF + 3; x < HALF - 1; x += 4.4) { const z = archZ(x), l = 11; g.box(x, -1.6, z - l, 1.4, 1, l + 1, { mat: "iron", top: "iron", tone: 1.8 }); g.box(x, -1.6, z - l - 2, 0.7, 0.7, 2, { mat: "iron", tone: 2, noline: true }); } for (let x = -HALF + 6; x < HALF - 4; x += 1.1) g.box(x, -1.8, archZ(x) - 6.4, 1.4, 0.8, 1.1, { mat: "iron", tone: 1, noline: true });
    // the walk above, its band of gold, battlements before and behind
    g.box(0, 0.7, DECK - 7.4, W, 1.4, 1.5, cap); for (let x = -HALF - 8; x <= HALF + 8; x += 5) g.box(x, 1, DECK - 4, 2.2, 2.2, 4, cap); g.box(0, -DEEP / 2, DECK, W, DEEP + 3, 2.4, { ...cap, top: "flags" }); g.merlons(0, -DEEP / 2, DECK + 2.4, W, DEEP + 3, { ...cap, sides: "sn", mw: 4, miss: tier * 0.13 });
    // two stout towers off the road, never the same height
    const zs = [[-1, NT, [240, 250]], [1, ST, [4, 74]]].map(([k, [r, h], slits]) => { const t = tower(k), z = open(t, r, h, { slits: slits.map((a) => a - TURN + 0) }); t.cyl(0, 0, h * 0.58, r + 0.6, 1.2, cap); t.cyl(0, 0, h - 9, r + 0.5, 1, { mat: "gold" }); const b = S.at(...[t.ox, t.oy * sn], k < 0 ? 38 : 30); b.box(0, r + 0.7, h * 0.36, 11, 0.7, h * 0.36, { mat: "g3banner", tail: 4 }); return z; });
    // the gate captain's chamber behind the bowmen, under the crown's blue
    const k = g.at(0, -28, DECK + 2.4); k.box(0, 0, 0, 50, 18, 13, { ...stone, sw: 7, sh: 4, feat: [-15, -5, 5, 15].map((u) => ({ on: "s", u, v: 4.5, w: 3.4, h: 6, kind: "window", arch: true, frame: 0.8 })).concat({ on: "e", u: 0, v: 3.5, w: 3.6, h: 7, kind: "window", arch: true, frame: 0.9 }) }); k.box(0, 0, 13, 52, 20, 1.2, cap); k.gable(0, 0, 14.2, 53, 22, 19, { mat: "g3slate", whole: 1, pal: "blue", th: 2.4, gmat: "g3wall" }); k.box(0, 0, 32.8, 53, 1, 1.2, { mat: "gold" }); for (const x of [-26.5, 26.5]) k.ball(x, 0, 34.6, 1.1, 1.1, 1.7, { mat: "gold" });
    // the crown's shield on the keystone
    g.box(0, 2.4, GATE.SPRING + GATE.RISE - 3.5, 17, 1.4, 15, { mat: SHIELD, noshadow: true });
    torches.push(g.p(-HALF - Rg - 2, 2.5, 66), S.at(tower(1).ox, tower(1).oy * sn, -8).p(0, ST[0] + 1, 34)); flags.push([...k.p(0, 0, 56), "pennant"]);
    bow.unshift([S, g, -17, -5, DECK + 2.4], [S, g, 17, -5, DECK + 2.4]); bal.push([S, tower(-1), 0, 1, zs[0]], [S, tower(1), 0, 1, zs[1]]);
    // the horde's work: corners out of the towers and the walk, the chamber's roof holed; the opening itself always stays clear
    const n = tower(-1), q = tower(1), R1 = NT[0], R2 = ST[0]; if (tier) { rb(n, -6, R1, NT[1] + 2, 7); rb(g, -34, 0, DECK + 4, 5); rb(q, -4, R2 + 1, ST[1] + 2, 7); }
    if (tier > 1) { rb(n, 4, R1, NT[1] * 0.62, 7); rb(q, 6, R2, ST[1] * 0.7, 8); bt(k, 14, 4, 24, 9); rb(g, 33, 0, DECK - 1, 6); burn.push(k.p(12, 3, 20)); }
    if (tier > 2) { rb(n, -9, R1 - 4, NT[1] - 4, 12); rb(n, 2, R1, 16, 7); rb(q, -2, R2, ST[1] * 0.34, 8); bt(k, -15, 4, 24, 9); rb(g, -20, 0, DECK + 3, 6); }
    // foes walk through
    const lane = footX(-21), arc = []; for (let i = 0; i <= 24; i++) { const x = -HALF + (i / 24) * 2 * HALF; arc.push(g.p(x, 0, i === 0 || i === 24 ? GATE.SPRING - 1 : archZ(x))); } const N = g.p(-HALF, 0, 0), E = g.p(HALF, 0, 0);
    return [[[N[0] - 16, gy - 36], N, ...arc, E, [E[0] - 4, E[1] - 3], [E[0] - 14, gy + 37], [N[0] - 16, gy + 37]], [[N[0] - 40, gy - 31], [lane, gy - 31], [lane, gy - 98], [N[0] - 40, gy - 98]]];
  };

  const pass = spanGate();
  for (let i = torches.length - 1; i >= 0; i--) if (torches[i][0] > 815 && torches[i][1] > gy + 20) torches.splice(i, 1);   // the spring house stands before that one
  { // this gate's own dress: two slim stair turrets behind the ballistae, a lantern spire on the chamber, green hanging from the walk
    const g = S.at(GATE.MID[0], gy + GATE.MID[1], GATE.TURN), H2 = GATE.HALF, Z = GATE.DECK + 2.4; tower(g, -H2 - 6, -40, Z, 4.6, 15, { rise: 19, foot: 0, strings: [], wins: [win(30, 6, 1.7, 4.4)] }); tower(g, H2 + 9, -40, Z, 5.2, 19, { rise: 23, foot: 0, strings: [], wins: [win(20, 8, 1.8, 4.6)] });
    const k = g.at(0, -28, Z); k.cyl(0, 0, 31, 2.6, 7, { ...TR }); spire(k, 0, 0, 38, 3.4, 14);
    for (const [a, w] of [[-H2 - 6, 13], [H2 + 4, 10]]) g.box(a, 1.6, GATE.DECK - 26, w, 1.2, 25, { mat: "g3vine", top: "leaf", noline: true, noshadow: true, seed: w, fl: "rose" }); }
  // ---- the two hills ----
  const seen = (y) => y > ya - 110 && y < yb + 150;
  // a house 1.3 times the first ones, in five kinds: broadside, gable to the street, a shop under a striped awning, a town house with a blue corner turret, a hipped hall
  const home = (g, s, R) => { const k = 1.3, q = big(g, k), kind = R.kind; if (kind === "hall") { q.box(0, 0, -6, R.w + 1, R.d + 1, 7.4, { mat: "stone", pal: "g3base" }); q.box(0, 0, 1, R.w, R.d, 12, { mat: "g3wall", sw: 6, sh: 3.4, feat: [{ on: "s", u: 0, v: 0, w: 4.4, h: 7.6, kind: "door", arch: true, frame: 0.8, pal: "blue", fpal: "g3base" }, ...[-1, 1].map((a) => ({ on: "s", u: a * R.w * 0.32, v: 3, w: 2.6, h: 6, kind: "window", arch: true, frame: 0.6, fpal: "g3base" })), ...["w", "e"].map((on) => ({ on, u: 0, v: 3, w: 2.6, h: 6, kind: "window", arch: true, frame: 0.6, fpal: "g3base" }))] }); q.hip(0, 0, 13, R.w + 3, R.d + 3, 9, { mat: "g3tile", pal: R.pal, ridge: R.w * 0.4 }); return; }
    const fr = kind === "front"; house(fr ? big(g.at(0, 0, 0, 90), k) : q, s, { ...R, w: fr ? R.d + 2 : R.w, d: fr ? R.w - 3 : R.d, rot: fr ? R.rot + 90 : R.rot, pitch: 0.95 + rnd(s, 9, 77) * 0.3, chim: rnd(s, 11, 77) < 0.6 }, smoke);
    if (kind === "shop") { for (let j = 0; j < 3; j++) q.box(0, R.d / 2 + 0.9 + j * 1.5, 7.6 - j * 0.7, R.w - 2, 1.6, 0.8, { mat: "g3stripe", top: "g3stripe", pal: s % 2 ? "red" : "blue" }); q.box(-R.w * 0.3, R.d / 2 + 2.6, 0, 3, 2.4, 2.6, { mat: "planks", top: "planks" }); }
    if (kind === "turret") { const x = R.w / 2, y = R.d / 2, h = R.fl * 9 + 6; q.cyl(x, y, 0, 3.4, h, { mat: "g3wall", sw: 5, sh: 3.4, feat: [win(20, h - 6, 1.6, 4), win(20, 7, 1.6, 4)] }); spire(g, x * k, y * k, h * k, 5.4, 15); } };
  const city = (Yc, kind) => { if (!seen(Yc)) return null; const h = hill(S, CX, Yc, kind, tier, smoke), { P, ap, rings } = h, seed = kind === "keep" ? 3 : 11;
    // houses round each terrace, their backs to the wall above
    const row = (i, list) => list.forEach(([a, w, d, fl, pal, o = {}], j) => { const s = seed * 100 + i * 17 + j * 7, r = (i + 1 < rings ? ap(i + 1) : 0) + (!i && a > 40 ? d * 0.5 + 0.6 : d * 0.6 + 2), hurt = rnd(s, 20, 5) < [0, 0.12, 0.3, 0.5][tier] ? (tier > 1 && rnd(s, 21, 5) < 0.5 ? 2 : 1) : 0; home(P(a, r, ZZ[i]), s, { w, d, rot: a, pal, fl, dorm: o.dorm ?? 0, hurt, kind: o.kind }); });
    row(0, [[-28, 17, 12, 2, "g3coral0", { dorm: 1 }], [-4, 15, 11, 1, "g3honey0", { kind: "shop" }], [66, 16, 12, 2, "g3coral0", { dorm: 1 }], ...(up ? [[90, 14, 11, 1, "g3honey0"]] : [])]); row(1, [[-26, 15, 11, 1, "g3coral1"], [38, 14, 11, 1, "g3honey1", { kind: "shop" }], ...(up ? [[70, 14, 10, 2, "g3coral1", { kind: "front" }], [102, 14, 10, 1, "g3slate1"]] : [])]);
    // gardens where no house stands
    for (const [a, i, r] of kind === "keep" ? [[30, 0, 61], [45, 0, 62], ...(up ? [[20, 1, 45]] : [])] : [[24, 0, 60], [38, 0, 66], [70, 0, 61]]) round(P(a, r, ZZ[i]), 4 + rnd(a, 1, 9) * 1.4, rnd(a, 2, 9) < 0.5 ? "leaf" : "moss");
    for (const [a, i, r] of kind === "keep" ? [[80, 0, 62], [112, 0, 60], [52, 1, 43], [70, 2, 27], [100, 2, 27], [-22, 2, 27]] : [[31, 0, 59], [62, 0, 60], [78, 1, 45], [94, 1, 45], [-60, 1, 45]]) poplar(P(a, r, ZZ[i]), 13 + rnd(a, 4, 9) * 5);
    return h; };
  const HK = city(KY, "keep"), HG = seen(up ? SY : NY) ? hillG(S, 818, up ? SY : NY, tier, up) : null, HN = up ? HK : null, HS = up ? null : HK;
  let K = null; if (HK) { K = keep3(HK.f, ZZ[2], tier); }
  if (HG) { const F = HG.F, W = (i, k, u, w, d, fl, pal, kind, dorm = 0) => { const s = 900 + i * 40 + k * 7 + cl(u + 40), hurt = rnd(s, 20, 5) < [0, 0.12, 0.3, 0.5][tier] ? (tier > 1 && rnd(s, 21, 5) < 0.5 ? 2 : 1) : 0; home(F(i, k, u, AG[i + 1] - (OF[i + 1] - OF[i]) * Math.cos(k * Math.PI / 4) + d * 0.65 + 2.2), s, { w, d, rot: TN + k * 45, pal, fl, kind, dorm, hurt }); };
    // the low street: town houses square to it, a garden and the open arches between them
    W(0, 0, -20, 15, 11, 2, "g3coral0", "turret"); W(0, 0, 20.5, 14, 11, 1, "g3honey0", "shop"); W(0, 1, 17.5, 15, 11, 1, "g3coral0", "front"); W(0, 1, -7, 13, 10, 1, "g3slate0", "hall"); W(0, 7, -9, 15, 11, 2, "g3coral0", "front"); W(0, 7, 14, 14, 11, 1, "g3honey0"); if (up) { W(0, 3, 16, 15, 11, 1, "g3coral1"); } if (!up) { for (const [u, y, q] of [[-3, 33, 5], [9, 38, 4.2], [4, 27, 4.4]]) round(F(1, 1, u, y), q, q > 4.5 ? "leaf" : "moss"); W(0, 2, 12, 15, 11, 1, "g3honey1"); W(0, 3, 0, 16, 11, 2, "g3coral1"); W(0, 5, 0, 16, 11, 2, "g3coral1", "", 0); }
    // the middle level: the fountain square on the field's side, houses at its back and right
    W(1, 2, -6, 15, 11, 1, "g3coral1", "shop"); W(1, 7, 4, 15, 11, 1, "g3coral1", "hall"); W(1, 3, 4, 15, 11, 2, "g3honey1");
    for (const [i, k, u, y, r] of [[0, 1, -1, 62, 4.4], [0, 0, 11.6, 63, 3.2], [0, 1, -24, 56, 3], [1, 0, 14, 36, 4.4]]) round(F(i, k, u, y), r, r > 4.1 ? "leaf" : "moss"); for (const [i, k, u, y, h] of [[0, 1, 27, 60, 15], [0, 0, -9.8, 62, 13], [1, 0, 10.4, 41, 15], [2, 0, 9.5, 16, 14], [2, 1, 4, 18, 14], [1, 1, -14, 22, 15]]) poplar(F(i, k, u, y), h);
    stall(F(1, 1, 15, 25, ZG[1], -20), "red", 3); stall(F(1, 1, -9, 19.5, ZG[1], -30), "blue", 5); rotunda(F(2, 0, 0, -2), tier); }
  const wet = []; for (let y = gy - 220; y < gy + 260; y += 2) if (inRiver(744, y, 0)) wet.push(y); const yr = wet.length ? (wet[0] + wet.at(-1)) / 2 : 0, wetS = yr > gy + 60 && yr < gy + 250;
  // ---- the water: out of the rock at the back, level over the arches to the cistern by the wall, down the water stair, into the fountain ----
  let jet = null; { const fo = up ? HG && HG.F(1, 1, 3, 34) : HS && HS.P(78, 43, ZZ[1]), z = ZA; if (fo) { jet = fountain(fo);
    aqueduct(S, CT[0], CT[1], E[0], E[1], z, tier);
    const gz = z + 3.4, c = S.at(SPR[0], SPR[1], 0, gz); c.box(0, -2.6, -22, 16, 5.2, 29.4, { mat: "g3wall", pal: "g3base", moss: 0.2, feat: [{ on: "s", u: 0, v: 22, w: 7.4, h: 5.8, kind: "dark", arch: true, deep: 4.4, frame: 1.2, fpal: "g3wall" }] }); c.box(0, -2.4, 7.4, 17.2, 5.8, 1, TR); c.box(0, 2.7, z - 1 - gz, 6.6, 0.7, gz - z + 1.4, { mat: "g3falling", top: "g3cspout", noline: true }); c.box(0, 1, -1.2, 11, 2.6, 1.3, TR); c.box(0, 0.7, 0, 6, 3.6, 0.7, { mat: "g3cspout", top: "g3cspout", noline: true });
    const tank = (x, y, R, foot) => { const p = S.at(x, y, 0, 0); p.ngon(0, 0, foot, R, z - foot - 0.6, 8, { ...stone, turn: 22.5, pal: foot ? "g3base" : "g3wall", feat: foot ? [] : [0, 1, 7].map((on) => ({ on, u: 0, v: 24, w: 4, h: 12, kind: "blind", arch: true, deep: 1.6, frame: 1, fpal: "g3base" })) }); if (!foot) { p.ngon(0, 0, 0, R + 1.6, 6, 8, { ...stone, turn: 22.5, pal: "g3base", moss: 0.2 }); p.corbels(0, 0, z - 3, R, cap); } p.ngon(0, 0, z - 1.2, R + (foot ? 0 : 1.4), 2.4, 8, { ...TR, turn: 22.5 }); p.cyl(0, 0, z - 1, R - 1.8, 2.5, { mat: "g3cpool", top: "g3cpool", noline: true }); return p; };
    tank(E[0] + 6, E[1], 10, z - 16); tank(CT[0], CT[1], 11, 0);
    g3box(S.at(CT[0], CT[1], 22), 0, 11.4, 22, 8, 0.7, 20, { mat: "g3banner", tail: 3.4 }); { const q = S.at(CT[0], CT[1] + 1, 0), a = Math.atan2(2, 6 / sn); q.box(1.2, 11.6, z - 5, 4.4, 1, 6.6, { mat: "g3fall", top: "g3fall", noline: true }); }
    // the curtain under the arches: from the cistern to the crag, a man's height and a parapet, ivy and slits; the ground on both sides of it is walled in: an orchard behind, kitchen beds before
    { const a = CT, b = [832, E[1]], dx = b[0] - a[0], dy = (b[1] - a[1]) / sn, L = Math.hypot(dx, dy), q = S.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dy, dx) * 180 / Math.PI); q.box(0, -1.4, 0, L, 5.4, 17, { ...stone, moss: 0.12, feat: [-0.32, -0.08, 0.16].map((k) => ({ on: "s", u: k * L, v: 7, w: 1.3, h: 6, kind: "slit" })) }); q.box(0, -1.4, 17, L, 6.6, 1.4, { ...cap, top: "flags" }); q.merlons(0, -1.4, 18.4, L, 6.6, { ...cap, sides: "s", miss: tier * 0.13 }); for (const [k, w, fl] of [[-0.2, 9, "rose"], [0.05, 7, "snow"], [0.27, 8, "purple"]]) q.box(k * L, 1.9, 1, w, 1, 16.4, { mat: "g3vine", top: "leaf", noline: true, noshadow: true, seed: w * 5, fl }); }
    for (const [x, y] of [[784, 88], [797, 88], [810, 88], [798, 76], [811, 76], [815, 65]]) round(S.at(x, gy + y, 0), 3.6 + rnd(x, y, 3) * 0.8, rnd(x, y, 4) < 0.5 ? "leaf" : "moss");
    if (!(wetS && yr < gy + 128)) for (const [x, w] of [[778, 11], [792, 11], [806, 11]]) { const q = S.at(x, gy + 119, 0); q.box(0, 0, 0, w, 9, 1.6, { mat: "g3beam", top: "earth" }); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) q.ball(-w / 2 + 1.6 + j * 2, -3 + i * 3, 2.2, 1, 1, 1.1, { pal: (x + i) % 2 ? "leaf" : "moss", notuft: true }); }
    // the water stair: four basins, each a step lower, a white fall over every lip
    const A = [CT[0] + 2, CT[1] + 6 ], B = [fo.ox - 3, (fo.oy - 9.6) * sn], dx = B[0] - A[0], dy = (B[1] - A[1]) / sn, L = Math.hypot(dx, dy), g = S.at(A[0], A[1], -Math.atan2(dx, dy) * 180 / Math.PI), n = 4, st = L / n, z1 = fo.z + 2.6;
    for (let q = 0; q < n; q++) { const zt = z - 4 - (z - 4 - z1) * q / (n - 1), y = (q + 0.5) * st, dr = q < n - 1 ? (z - 4 - z1) / (n - 1) : 2.6; g.box(0, y, 0, 9, st + 0.1, zt, { ...stone, feat: [-1, 1].map((a) => ({ on: "w", u: a * st * 0.25, v: 6, w: 6.4, h: Math.min(26, zt - 9), kind: "blind", arch: true, deep: 3, frame: 1.1, fpal: "g3base" })) }); g.box(0, y + 0.5, zt, 5, st - 7, 0.9, { mat: "g3cpool", top: "g3cpool", noline: true }); g.box(0, y + st / 2 - 2, zt, 2.6, 4, 1.3, { mat: "g3cspout", top: "g3cspout", noline: true }); for (const a of [-1, 1]) { g.box(a * 3.6, y, zt, 2.2, st + 0.1, 2, CR); g.box(a * 1.9, y + st / 2 - 1.6, zt, 1.4, 3.2, 1.8, CR); } g.box(0, y + st / 2 + 0.4, zt - dr, 4, 0.9, dr + 1.3, { mat: "g3fall", top: "g3fall", noline: true }); } } }
  // ---- walls from the gate to the hills ----
  const run = (a, b, H = 20) => { const dx = b[0] - a[0], dy = (b[1] - a[1]) / sn, L = Math.hypot(dx, dy), g = S.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(dy, dx) * 180 / Math.PI); g.box(0, 0, 0, L, 8, H, { ...stone, sw: 10, sh: 4.6 }); g.box(0, 0, H, L, 10, 1.8, { ...cap, top: "flags" }); g.merlons(0, 0, H + 1.8, L, 10, { ...cap, sides: "ns", miss: tier * 0.13 }); return g; };
  const w1 = run([817, gy + 28], [CT[0] + 5, CT[1] - 5], ZZ[0] + 1); bow.push([S, w1, 6, 0, ZZ[0] + 2.8]);
  // where a river runs in under the city: a low water gate
  if (wet.length && Math.abs(yr - gy) > 50) { const T = 52, w = 42, f = S.at(747, yr - 1, T); f.box(0, -8, 0, w + 14, 16, 31, { ...stone, feat: [{ on: "s", u: 0, v: 0, w, h: 25, kind: "gate", arch: true, deep: 6, frame: 2.4, fpal: "g3base", up: 2.4, grid: 4 }] }); f.corbels(0, -8, 29, [w + 14, 16], cap); f.box(0, -8, 31, w + 17, 19, 2, { ...cap, top: "flags" }); f.merlons(0, -8, 33, w + 17, 19, { ...cap, miss: tier * 0.13 }); f.box(0, 1.1, 26, 7, 0.8, 7, { mat: "g3banner", tail: 0 }); }
  if (HN) { const q = HN.P(129, 71, 0), g = run([q.ox, q.oy * sn], [818, NY - 66], 27); g.box(-10, 4.4, 8, 9, 1, 19, { mat: "g3vine", top: "leaf", noline: true, noshadow: true, seed: 41, fl: "rose" }); }
  // rim towers of the two hills
  for (const h of [HN, HS]) if (h) { const n = h === HN, t = h.P(n ? 114 : 104, 73, 0), z = !n && wetS ? 0 : open(t, 9.4, n ? 38 : 34); if (z) (n ? wiz : bow).push([S, t, 0, 1, z]); const q = h.P(n ? 64 : 38, 73, 0), zz = 30; if (!n && !up) { open(q, 8, zz); (wetS ? bow.unshift.bind(bow) : bow.push.bind(bow))([S, q, 0, 1, zz + 2.4]); } const o = n ? NY : SY; (n ? sentry.push.bind(sentry) : sentry.unshift.bind(sentry))(n ? null : [CX - 70, o - 2 - (ZZ[0] + 9.6) * S.cs, o + 14 - (ZZ[0] + 9.6) * S.cs]); }
  if (HS) { const b = HS.P(23, 74, 0), z = ZZ[0]; b.box(0, 0, 0, 30, 19, 6, { ...stone, pal: "g3base" }); b.box(0, 0, 0, 28, 17, z, { ...stone, feat: [-7, 7].map((u) => ({ on: "s", u, v: 2, w: 6, h: 11, kind: "blind", arch: true, frame: 1, deep: 2, fpal: "g3base" })) }); b.corbels(0, 0, z - 2, [28, 17], cap); b.box(0, 0, z, 31, 20, 1.6, { ...cap, top: "flags" }); b.merlons(0, 0, z + 1.6, 31, 20, { ...cap, sides: "sew", miss: tier * 0.13 }); mas.push([S, b, 5, 0, z + 1.6]); }
  if (HG) { const at = (a, R) => HG.f.at(0, 0, 0, a - TN).at(0, R, 0, -a), A = at(45, 74), a = open(A, 8.6, 26); bow.push([S, A, 0, 1, a]); const B = at(-11, 74), b = open(B, 8.6, 24); wiz.push([S, B, 0, 1, b]); const C = at(90, 69), c = open(C, 10.4, 20); mas.push([S, C, 5, 0, c]); const w = S.stand(HG.post, 0, -1, 0); sentry.push([w[0], w[1] - 1, w[1] + 1]); }
  // ---- the crags beyond ---- wood, a lone spire, vines in rows, a garden temple, by chunks counted from the city's ends
  const chunk = (n, dir) => { const y0 = dir > 0 ? hi + 56 + n * 62 : lo - 4 - n * 62; if (y0 < ya - 20 || y0 > yb + 90 || [-14, 0, 14].some((q) => inRiver(806, y0 + q, 6))) return; const r = (k) => rnd(n * 9 + k, dir, 101);
    if (n % 3 === (dir > 0 ? 1 : 2) && y0 < 544) { const x = 806 + r(1) * 8, f = S.at(x, y0, 0, ground(x, y0) - 2); if (cl(n / 3) % 2 === 0) tower(f, 0, 0, 0, 6, 36 + r(2) * 10, { gal: 1.6, rise: 26, wins: [win(35, 26), win(-10, 16, 2, 5)], dorm: [30], moss: 0.12 }); else { f.cyl(0, 0, 0, 13, 3, TR); for (let q = 0; q < 9; q++) f.at(0, 0, 3, q * 40 + 12).cyl(0, 9.4, 0, 1.2, 14, TR); f.cyl(0, 0, 17, 11.4, 2.4, TR); f.cyl(0, 0, 19.4, 11.8, 0.8, GO); f.ball(0, 0, 20, 9.6, 9.6, 10, { mat: "g3cdome" }); knob(f, 29.8); } tree(S, "pine", n, 834, y0 + 16, ground(834, y0 + 16)); }
    else { const k = r(3) > 0.5 ? "oakA" : "oakB", x = (dir < 0 ? 822 : 810) + r(4) * 12; tree(S, k, n, x, y0 + 6, ground(x, y0 + 6)); tree(S, "pine", n + 2, (dir < 0 ? 766 : 778) + r(5) * 8, y0 - (dir > 0 && !n ? 0 : 16), ground(780, y0 - 16)); } };
  for (let n = 0; n < 9; n++) { chunk(n, 1); chunk(n, -1); }
  // bushes against the foot of the walls and piers
  for (const h of [HK]) if (h) for (const [a, d, q] of [[-14, 79, 3], [47, 79, 3.4], [54, 80, 2.4], [84, 79, 3.2], [100, 79, 2.6]]) { const g = h.P(a, d, 0); g.ball(0, 0, q * 0.7, q * 1.3, q, q, { pal: "leaf", notuft: true }); g.ball(q * 1.2, 0.6, q * 0.5, q * 0.8, q * 0.7, q * 0.7, { pal: "moss", notuft: true }); }
  if (K) { if (tier < 3) flags.push([...K.tip, "pennant"]); if (tier) { const kr = ROOFS.find((q) => q.tag === "keep"); rb(K.k, -6, 7, 34, 3 + tier * 1.7); if (tier > 1) { bt(kr.f, 3, 5, kr.z + 9, 6); burn.push(K.k.p(-3, 6, 36)); } if (tier > 2) for (let u = 0.4; u <= 1.12; u += 0.06) kr.f.bite(kr.x, kr.y, kr.z + kr.rise * u, Math.max(3.2, kr.r * (1.25 - u) * 1.25)); ROOFS.filter((q) => q.tag !== "keep" && q.r > 3.6).forEach((q, i) => { if (rnd(i, 5, 9) < [0, 0.3, 0.5, 0.75][tier]) bt(q.f, q.x, q.y + q.r * 0.75, q.z + q.rise * 0.16, q.r * (0.5 + 0.1 * tier)); }); } }
  let live = null;
  const stamps = (c) => { const cv = c.canvas, k = cv.getContext("2d"), I = k.getImageData(0, 0, cv.width, cv.height), d = I.data, w = cv.width, [G1, G2] = worn(PAL.grass), dim = new Set([PAL.grass[0].join(), ...[0, 1, 2].flatMap((i) => [G1[i].join(), G2[i].join()])]), hit = [];
    for (let q = w * 4; q < d.length - w * 4; q += 4) if (d[q + 3] && dim.has(`${d[q]},${d[q + 1]},${d[q + 2]}`) && (!d[q - 1] || !d[q + 7] || !d[q - w * 4 + 3] || !d[q + w * 4 + 3])) hit.push(q);
    // the hill's outer grass thins into the meadow, pixel by pixel
    { const N = 26, far = new Uint8Array(w * cv.height).fill(255), G3 = new Set(G2.map((q) => q.join())), warm = DAY.on ? DAY.warm : 0, sd = warm ? S.out.shade.getContext("2d").getImageData(0, 0, w, cv.height) : null, sh0 = sd && sd.data.slice(), Gs = new Set([...G1, ...G2, ...PAL.grass].map((q) => q.join())), hh = cv.height; let ring = []; for (let k2 = 0; k2 < far.length; k2++) if (!d[k2 * 4 + 3]) { far[k2] = 0; ring.push(k2); }
      for (let n = 1; n <= N && ring.length; n++) { const nx = []; for (const k2 of ring) for (const m of [k2 - 1, k2 + 1, k2 - w, k2 + w]) if (m >= 0 && m < far.length && far[m] === 255) { const x = m % w; if (x === 0 || x === w - 1) continue; if (!Gs.has(`${d[m * 4]},${d[m * 4 + 1]},${d[m * 4 + 2]}`)) continue; far[m] = n; nx.push(m); } ring = nx; }
      for (let k2 = 0; k2 < far.length; k2++) { const n = far[k2]; if (!n || n === 255) continue; const x = k2 % w, y = (k2 - x) / w; if (inSea(738, ya + y / 2, 0)) continue; const v = lump(x, y, 9, 33) * 0.55 + rnd(x >> 1, y, 34) * 0.45; const q = k2 * 4, dusk = sd && (G3.has(`${d[q]},${d[q + 1]},${d[q + 2]}`) || (n < 7 && [-7, 7, -7 * w, 7 * w].some((m) => far[k2 + m] === 0 && sh0[(k2 + m) * 4 + 3]))); if (dusk && !G3.has(`${d[q]},${d[q + 1]},${d[q + 2]}`)) { d[q] = G2[4][0]; d[q + 1] = G2[4][1]; d[q + 2] = G2[4][2]; }
        if (v > (n / N) * 1.05) { if (dusk && !sd.data[q + 3]) { sd.data[q] = 14 + DAY.shade[0] * 0.3 * warm; sd.data[q + 1] = 34; sd.data[q + 2] = 26 + DAY.shade[2] * 0.4 * warm; sd.data[q + 3] = 92 + 26 * warm; } d[q + 3] = 0; } } if (sd) S.out.shade.getContext("2d").putImageData(sd, 0, 0); }
    // surf at the headland's foot
    for (let y = 1; y < cv.height - 1; y++) if (inSea(738, ya + y / 2, 0) && ya + y / 2 < 720) { let x = 170; while (x < w && !d[(y * w + x) * 4 + 3]) x++; const n = 1 + Math.floor(lump(3, y, 5, 28) * 7); for (let i = 1; i <= n; i++) { const q = (y * w + x - i) * 4, t = PAL.g3cfall[i === n ? 5 : rnd(x - i, y, 29) > 0.35 ? 7 : 6]; if (i < 3 || rnd(i, y, 30) > 0.4) { d[q] = t[0]; d[q + 1] = t[1]; d[q + 2] = t[2]; d[q + 3] = 255; } } }
    for (const q of hit) if (!inSea(738, ya + q / 4 / w / 2, 0)) { d[q] = G1[4][0]; d[q + 1] = G1[4][1]; d[q + 2] = G1[4][2]; } k.putImageData(I, 0, 0); live = flow(I); if (live) live.y = ya + live.top; };
  const sm9 = smoke.filter((p, i) => i % 2 === 0 && vis(p)).slice(0, 8), over = (c, time) => { if (live) c.drawImage(live.f[cl(time * 8) % 8], live.x, live.y, live.w, live.h); if (jet) c.drawImage(jets()[cl(time * 9) % 8], cl(jet[0] * 2) / 2 - 10, cl(jet[1] * 2) / 2 - 6, 20, 20);
    if (tier < 3) sm9.forEach(([x, y], i) => { for (let k = 0; k < 5; k++) { const p = mod(time * 0.2 + k / 5 + i * 0.29, 1), Q = puffs()[Math.min(3, cl(p * 4.4))], w = Q.width / 2; c.globalAlpha = p < 0.55 ? 0.85 : p < 0.8 ? 0.55 : 0.28; c.drawImage(Q, cl((x + Math.sin(p * 5 + i) - p * 7 - w / 2) * 2) / 2, cl((y - p * 15 - w / 2) * 2) / 2, w, w); } c.globalAlpha = 1; }); };
  console.log("solids", S.objs.length);
  const put = (a, n) => { const o = []; for (const [, f, x, y, z] of a.slice().sort((p, q) => Math.abs(p[1].oy - gy / sn) - Math.abs(q[1].oy - gy / sn))) { const at = f.p(x, y, z); if (o.length < n && vis(at)) o.push(S.stand(f, x, y, z)); } return o; };
  return { pass, stamps, flags: tier > 2 ? [] : flags, torches, smoke: null, over, burn, perches, spots: { bow: put(bow, 4), ballista: put(bal, 2), wizard: put(wiz, 2), mason: put(mas, 2).map((p) => [...p, -1]), sentry: sentry.filter((s) => s && s[1] > 30 && s[2] < 545)[0] || null } };
};
// before the picture is taken: what lies wholly off the board is dropped, and the solids are laid nearest first, so a hidden wall costs one depth test and no stonework
const front = (S) => { const near = (q) => { let m = 0; for (const p of q.pts) m += p[1] * S.cs + p[2] * S.sn; return m / q.pts.length; }, l = S.objs.splice(1).filter((q) => q.pts.some((p) => p[0] < 843)).map((q) => [q.kind === "field" ? -1e6 + near(q) : near(q), q]).sort((a, b) => b[0] - a[0]); l.forEach(([, q], i) => { q.id = i + 1; S.objs.push(q); }); };
// the castle's shadow on the field thins out a little way from the wall (a low eastern sun would lay the whole town across the road, and end at the picture's edge)
const ROAD0 = PAL.g3road.map((c) => [...c]);
const build = (gy, tier, ya, yb) => {
  // lab only: the board's own trees and tufts that grow where the gate now stands are felled (in the game, the realm's decor would keep clear of the gate's footprint)
  for (let i = DECOR.length - 1; i >= 0; i--) { const d = DECOR[i]; if (d.x > 722 && d.x > footX(d.y - gy) - 28 && Math.abs(d.y - gy) < 62 || d.x > 712 && d.y < gy - 34 && d.y > gy - 100) DECOR.splice(i, 1); }
  const w = DAY.on ? DAY.warm : 0, sun = DAY.on ? [1, 3, 5].map((q) => parseInt(DAY.col.slice(q, q + 2), 16) / 255) : [1, 1, 1]; PAL.g3road.forEach((c, i) => { for (let m = 0; m < 3; m++) c[m] = Math.min(255, ROAD0[i][m] / (1 + (sun[m] - 1) * 0.3 * w)); });   // the kit warms its own stone under a low sun; the board's road is not warmed, so ours is not either
  const X0 = 640, S = scene({ x0: X0, y0: ya, x1: 850, y1: yb, pitch: 42, tufts: (x, y) => !(y - GY > -38 && y - GY < 29 && x > 733) && !(y - GY >= 29 && y - GY < 38 && x > 790) && !inRiver(x - 8, y, 3) && !inSea(738, y, 3) }), info = plan(S, { gy, tier, ya, yb }), R = S.out = (front(S), S.render());
  const thin = (cv) => { const c = cv.getContext("2d"); if (DAY.side > 0) { const im = c.getImageData(0, 0, cv.width, cv.height), d = im.data; for (let y = 0; y < im.height; y++) for (let x = 0; x < 196; x++) { const k = (y * im.width + x) * 4 + 3; if (d[k]) { const bx = X0 + x / 2, a = Math.max(0, Math.min(1, (bx - 668 + (lump(x, y, 9, 5) - 0.5) * 14) / 52)); d[k] = Math.round(d[k] * Math.round(a * 5) / 5); } } c.putImageData(im, 0, 0); } return cv; };
  if (DAY.on) { thin(R.shade); S.objs[S.road.id] = null; const bare = S.render(), q = thin(bare.shade), a = Math.round((gy - 80 - ya) * 2), h = (80 + GATE.SQUARE) * 2; const c = R.cv.getContext("2d"); R.bare = bare.cv; c.save(); c.globalCompositeOperation = "source-atop"; const m = document.createElement("canvas"); m.width = R.cv.width; m.height = R.cv.height; const k = m.getContext("2d"); k.drawImage(q, 0, a, m.width, h, 0, a, m.width, h); c.drawImage(m, 0, 0); c.restore(); }
  return { R, info };
};
export const { drawCastleGround, drawCastle, drawCastleWorks, bakeCastleRun, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = makeCastle({ reach: 0, tufts: false, build });
export const ready = Promise.resolve();
