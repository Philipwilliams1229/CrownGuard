// ============ CASTLE 2: THE LAKE CASTLE (concept, 2026-12-27; 0 generations: everything but the wood's own trees is drawn by this code) ============
// A weathered grey castle with teal roofs standing in its own lake: a drawbridge on chains from the road's end to the gate, a great keep, a hall over a water gate, a works yard, boats, lilies, reeds, swans.
// Wards are placed from the road's end (gy) by layout(): the keep north of the gate when there is room, else south; the yard always where the lower board shows it.
// THE WATER is painted here, not by the kit: a looping set of frames (waterOf) made from two distances, to the shore and to the castle's own feet (every solid that touches z 0), with the castle's picture mirrored about those feet.
//   It lies in the GROUND pass, so foes and the kit's cast shadows fall on it; the drawbridge's deck is moved to the ground pass too (walkers' feet stay on top of it).
import { makeCastle3, MATS, PAL, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { REALM } from "/src/data/maps.js";
import { DAY } from "/src/data/sun.js";
import { H } from "/src/data/constants.js";
import { COAST, seaDepthAt, inSea, inRiver } from "/src/data/terrain.js";

const PITCH = 38, SN = Math.sin((PITCH * Math.PI) / 180), CS = Math.cos((PITCH * Math.PI) / 180);
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
const pic = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "/art/maps/greenwood/round1/tone7/tries/" + src + ".png"; });
const TREE = Object.fromEntries(await Promise.all(["pine/0", "pine/1", "pine/2", "oakA/0", "oakA/2", "oakB/1", "willow/0", "willow/2"].map(async (n) => [n, await pic(n)])));

// ---- colours and surfaces ----
Object.assign(PAL, {
  t2stone: hx("10151b 28303b 434e59 616d74 87918f abb1a8 ced0c0 eeecd9"), t2pale: hx("141a20 303a44 505c66 737f84 9ca5a1 c0c5b9 dfe0d0 f8f6e6"), t2wet: hx("08161a 122a30 1f4044 2f5654 456d63 618674 86a58a adc4a2"),
  t2roof: hx("06181c 0b2f36 11484c 176661 22877b 3fae98 7bd0b2 bfeed2"), t2deck: hx("180e0a 33211a 54382a 78523a 9c7150 bd9068 d8b088 eed0ac"), t2lead: hx("0c1218 1d2a34 304350 47606b 658288 8aa6a5 b2c9c0 d8e6da"),
});
PAL.t2hole = hx("0a0808 130e0d 1c1513 271d19 32261f 3f3027 4e3c30 5e4a3b"); PAL.t2rub = hx("0b1014 182026 252f37 34414a 45545c 5c6b70 87928f bdc3b6");
// ---- damage ---- HOLES: balls [x, y, z, r] (world). Nothing is carved: the surfaces themselves know them. Whole stones are gone and rough dark rubble courses stand behind; roofs show rafters over the dark, torn along the rim; trims and merlons there are gone
const HOLES = [], hole = (g, x, y, z, r) => { const a = Math.cos(g.r), b = Math.sin(g.r); HOLES.push([g.ox + x * a - y * b, g.oy + x * b + y * a, g.z + z, r]); };
const inHole = (x, y, z, k = 0, grow = 0) => { for (const b of HOLES) if (Math.hypot(x - b[0], y - b[1], z - b[2]) < b[3] * (0.84 + 0.3 * k) + grow) return true; return false; };
const broken = (c) => {                                                       // null: whole; else [palette, tone]
  if (!HOLES.length || c.n[2] > 0.5) return null; let near = false; for (const b of HOLES) if (Math.hypot(c.x - b[0], c.y - b[1], c.z - b[2]) < b[3] + 9) near = true; if (!near) return null;
  const w = c.o.sw ?? 5.5, h = c.o.sh ?? 3, gone = (dr) => { const row = Math.floor(c.v / h) + dr, off = mod(row, 2) * w * 0.5, col = Math.floor((c.u + off) / w), du = (col + 0.5) * w - off - c.u, dz = (row + 0.5) * h - c.v; return inHole(c.x + du * c.n[1], c.y - du * c.n[0], c.z + dz, rnd(row, col, 171), 2); };
  const fv = mod(c.v, h); if (!gone(0)) return fv > h - c.pv * 1.1 && gone(1) ? [c.o.pal || "t2stone", 1.6] : null;   // the lit lip of the stones left under the breach
  if (fv > h - 1.1 && !gone(1)) return ["t2rub", -3]; const H1 = 1.9, r = Math.floor(c.v / H1), W1 = 3.1, k = Math.floor(c.u / W1 + (r % 2) * 0.5), fu = mod(c.u / W1 + (r % 2) * 0.5, 1) * W1, f = c.v - r * H1, q = rnd(k, r, 172); return ["t2rub", f < c.pv || fu < c.pu ? -2.6 : q < 0.3 ? -1.9 : q > 0.8 ? -0.4 : -1.2];
};
const ivyOn = (c) => { const v = c.o.ivy; if (!v) return null; const [amt, top] = v, k = lump(c.W[0] + c.z * 0.3, c.z * 2, 9, 31) * 0.7 + lump(c.W[0], c.W[1], 3, 32) * 0.3, lim = amt * (1 - c.z / top); if (c.z > top || k > lim) return null; const q = rnd(c.W[0] >> 1, c.W[1] >> 1, 33); return ["leaf", (lim - k < 0.05 ? -1.4 : 0) + (q > 0.72 ? 1.6 : q > 0.4 ? 0.2 : -1)]; };
MATS.t2wall = (c) => {
  const bk = broken(c); if (bk) return bk; const i = ivyOn(c); if (i) return i; let [p, t] = MATS.stone(c); const z = c.z + (lump(c.W[0], 3, 7, 34) - 0.5) * 3;
  if (z < 1.2) return ["t2wet", t - 1.2]; if (z < 4) return ["t2wet", t];                              // where the lake laps: dark, green
  if (p !== "moss") { const s = lump(c.W[0] * 1.6, c.W[1] * 0.12, 3, 35); if (s > 0.8 && c.high && c.v > c.high * 0.45) t -= 0.8; const g = lump(c.W[0], c.W[1], 22, 36); if (g > 0.7) t += 0.45; else if (g < 0.28) t -= 0.45; }
  return [p, t];
};
MATS.t2trim = (c) => (HOLES.length && inHole(c.x, c.y, c.z, rnd(Math.floor(c.u / 3), Math.floor(c.v / 2), 173)) ? null : MATS.ashlar(c)); MATS.t2lip = (c) => (HOLES.length && inHole(c.x, c.y, c.z, 0.5) ? null : MATS.cap(c));
MATS.t2slate = (c) => {
  if (HOLES.length) { const k = lump(c.W[0], c.W[1], 5, 174) * 0.7 + rnd(c.W[0] >> 2, c.W[1] >> 2, 175) * 0.3; if (inHole(c.x, c.y, c.z, k)) { const cone = c.high && c.len === 0, f = cone ? mod(Math.atan2(c.n[0], c.n[1]) * 5, 1) * 3 : mod(c.u, 3.4), up = !inHole(c.x, c.y, c.z + 1.6, k); if (f < 1) return ["wood", f < 0.5 ? 0.8 : -0.6]; if (mod(c.v, 4.4) < 0.65) return ["wood", -1.2]; return ["t2hole", up ? -2.5 : -0.6]; }
    if (inHole(c.x, c.y, c.z, k, 1.3)) { const r = rnd(Math.floor(c.u / 1.3), Math.floor(c.v / 1.6), 176); if (r < 0.62) return r < 0.3 ? ["wood", 0.4] : ["t2roof", r > 0.5 ? 1.8 : -1.8]; } }
  return MATS.slate(c);
};
MATS.t2raft = (c) => { if (c.n[2] > 0.95) return null; const a = Math.atan2(c.n[0], c.n[1]) * 2.4 + 0.2, i = Math.floor(a), f = a - i; return f < 0.42 && c.v < c.high * (0.25 + 0.35 * rnd(i, 4, 177)) ? ["wood", f < 0.22 ? 1.2 : -0.5] : c.v < 2.2 && f < 0.9 && rnd(i, 5, 178) > 0.4 ? ["wood", -0.8] : null; };
MATS.t2apron = (c) => { const e = (c.x - 733.5) / 15 + (lump(c.W[0], c.W[1], 9, 181) - 0.5) * 1.1 + (rnd(c.W[0] >> 1, c.W[1], 182) - 0.5) * 0.25; if (c.n[2] > 0.5 && e < 0.26) return ["dirt", lump(c.W[0], c.W[1], 8, 183) > 0.6 ? 0 : -0.5]; const q = MATS.ashlar({ ...c, o: { pal: "t2pale", sw: 7.5, sh: 6 } }); q[1] = Math.min(0.4, q[1]) - 0.6; return e < 0.45 && q[1] < -1 ? ["dirt", -1.2] : q; };
MATS.t2dark = () => ["t2hole", -1.4];
MATS.t2lamp = () => ["glass", 1.5];
MATS.t2deck = (c) => { const k = Math.floor(c.v / 2.2), f = c.v - k * 2.2, r = rnd(k, c.seed, 5); return [c.o.pal || "t2deck", (f < c.pv ? -2 : 0) + (r < 0.3 ? -0.8 : r > 0.75 ? 0.8 : 0) + (Math.abs(Math.abs(c.u) - 13) < 0.3 && f > 0.9 && f < 1.7 ? -1.6 : 0) + (lump(c.u * 0.8, c.v * 5, 3, 38) > 0.78 ? -0.7 : 0)]; };
MATS.t2yard = (c) => { const g = lump(c.W[0], c.W[1] * 1.4, 13, 39) * 0.7 + lump(c.W[0], c.W[1] * 1.4, 4, 40) * 0.2 + rnd(c.W[0] >> 1, c.W[1], 41) * 0.1; return g > 0.62 ? ["grass", rnd(c.W[0], c.W[1], 47) > 0.9 ? 1 : 0] : MATS.cobble({ ...c, o: { pal: "t2stone" } }); };
const WALL = { mat: "t2wall", pal: "t2stone", top: "flags", moss: 0.1 }, CAP = { pal: "t2pale", mat: "t2trim", top: "t2lip" }, ROOF = { mat: "t2slate", pal: "t2roof", moss: 0.04 }, WOOD = { mat: "wood", top: "wood", pal: "wood" };
const win = (on, u, v, w = 3.4, h = 8, o = {}) => ({ on, u, v, w, h, kind: "window", arch: true, frame: 1, fpal: "t2pale", ...o });
const slit = (on, v, o = {}) => ({ on, v, w: 1.4, h: 6, kind: "slit", frame: 0.7, fpal: "t2pale", ...o });

// ---- the parts ----
const finial = (g, x, y, z, k = 1) => { g.cyl(x, y, z - 1.5, 0.9 * k, 2.5, { mat: "gold", top: "gold", r2: 0.5 * k }); g.ball(x, y, z + 2 * k, 1.3 * k, 1.3 * k, 1.3 * k, { mat: "gold" }); g.cyl(x, y, z + 2.5 * k, 0.45, 5 * k, { mat: "gold", r2: 0.1 }); };
// a round tower on the lake bed: battered foot, string courses, a wider head on corbels; roof: a cone's rise, or 0 = an open top with battlements
const tower = (g, x, y, r, h, o = {}) => {
  const { z = 0, roof = 0, feat = [], miss = 0, ivy, bands = [0.42], big = r > 11 } = o, S3 = { ...WALL, sw: big ? 6.4 : 5, sh: big ? 3.4 : 2.8, ivy };
  if (!z) { g.cyl(x, y, 0, r + 2.2, 7, { ...S3, r2: r + 0.2 }); g.cyl(x, y, 6.6, r + 0.9, 1.1, CAP); }
  g.cyl(x, y, z, r, h, { ...S3, feat }); for (const b of bands) g.cyl(x, y, z + h * b, r + 0.6, 1.1, CAP);
  g.corbels(x, y, z + h - 2, r, CAP); g.cyl(x, y, z + h, r + 1.9, roof ? 4.5 : 3, { ...S3, ivy: null, top: "flags" }); g.cyl(x, y, z + h, r + 2.3, 0.9, CAP);
  if (roof) { const zr = z + h + 4.5, R1 = r + 3.6, cut = o.cut; if (!cut) { g.cone(x, y, zr, R1, roof, { ...ROOF, flare: 1 }); finial(g, x, y, z + h + 4 + roof, r > 9 ? 1.1 : 0.8); }
    else { const L = roof * 0.8, R2 = R1 * 0.58, Rc = R2 * (1 - cut); g.cyl(x, y, zr, R1, roof * 0.2, { ...ROOF, r2: R1 * 0.58, slope: true, top: "t2slate" }); g.cyl(x, y, zr + roof * 0.2, R2, L * cut, { ...ROOF, r2: Rc, slope: true, v0: roof * 0.2, top: "t2dark" }); g.cyl(x, y, zr + roof * 0.2 + L * cut - 0.6, Rc - 0.2, Math.min(L * (1 - cut), 11), { mat: "t2raft", top: "t2raft", r2: Rc * 0.55, slope: true, noshadow: 1 }); } } else g.ring(x, y, z + h + 3, r + 1.9, { ...CAP, miss });
  return z + h + (roof ? 4.5 + roof + 8 : 3);
};
const frameOf = (S, ax, ay, bx, by) => { const dx = bx - ax, dy = (by - ay) / SN; return [S.at((ax + bx) / 2, (ay + by) / 2, (Math.atan2(dy, dx) * 180) / Math.PI), Math.hypot(dx, dy)]; };
const curtain = (S, ax, ay, bx, by, h, o = {}) => {
  const [g, L] = frameOf(S, ax, ay, bx, by), d = o.d ?? 9; g.box(0, 0, 0, L, d + 3, 5, { ...WALL, sw: 6.5, sh: 3.4 }); g.box(0, 0, 4.6, L, d + 1.6, 1, CAP); g.box(0, 0, 0, L, d, h, { ...WALL, ivy: o.ivy, feat: o.feat }); g.corbels(0, 0, h - 2, [L, d], CAP); g.box(0, 0, h, L, d + 2.4, 1.6, { ...CAP, top: "flags" }); g.merlons(0, 0, h + 1.6, L, d + 2.4, { ...CAP, sides: "ns", miss: o.miss });
  return [g, L];
};
const buttress = (g, x, y, h, w = 3.2) => { g.box(x, y + 1.8, 0, w, 3.6, h * 0.55, WALL); g.box(x, y + 1.8, h * 0.55, w + 0.6, 4, 0.8, CAP); g.box(x, y + 1, h * 0.55, w, 2, h * 0.38, WALL); g.gable(x, y + 0.9, h * 0.93, w + 0.6, 3, 2, { ...ROOF, gmat: "ashlar", pal: "t2pale", mat: "ashlar" }); };
const chimney = (g, x, y, z, h) => { g.box(x, y, z, 4, 4, h, { ...WALL, moss: 0 }); g.box(x, y, z + h, 5.2, 5.2, 1.2, CAP); for (const k of [-1.1, 1.1]) g.cyl(x + k, y, z + h + 1.2, 0.9, 2.2, { mat: "plain", pal: "clay", top: "plain" }); return g.p(x, y, z + h + 4); };
// a dormer on a roof slope that faces y+: its front stands at (x, y), foot z
const dormer = (g, x, y, z, w = 6) => { g.box(x, y - 5, z - 3, w, 10, 9.5, { ...WALL, pal: "t2pale", moss: 0, sw: 3, sh: 2, feat: [{ on: "s", u: 0, v: 4, w: w - 3.2, h: 4.8, kind: "window", arch: true, frame: 0.6, fpal: "t2pale" }] }); const q = g.at(x, y - 5, z + 6.3, 90); q.gable(0, 0, 0, 12.4, w + 2.4, w * 0.8, { ...ROOF, th: 1.8, gmat: "t2wall" }); finial(g, x, y + 1, z + 6.3 + w * 0.8, 0.45); };
const lamp = (g, x, y, z, h = 12) => { g.box(x, y, z, 1.1, 1.1, h, WOOD); g.box(x, y + 1.4, z + h - 1, 0.7, 3.4, 0.7, WOOD); g.box(x, y + 2.8, z + h - 4.6, 2, 2, 2.8, { mat: "t2lamp", top: "iron", nolight: 1 }); g.cone(x, y + 2.8, z + h - 1.9, 1.8, 1.7, { mat: "iron" }); return g.p(x, y + 2.8, z + h - 3); };
const barrel = (g, x, y, z) => { g.cyl(x, y, z, 1.7, 1.8, { ...WOOD, r2: 2.1 }); g.cyl(x, y, z + 1.8, 2.15, 0.5, { mat: "iron" }); g.cyl(x, y, z + 2.3, 2.1, 1.8, { ...WOOD, r2: 1.7 }); };
const crate = (g, x, y, z, s = 4, r = 12) => g.at(x, y, z, r).box(0, 0, 0, s, s, s * 0.85, { mat: "planks", top: "planks", pw: 1.3 });
const rocks = (g, l) => l.forEach(([x, y, r, k = 0.7], i) => g.ball(x, y, 0, r, r * 0.8, r * k, { mat: "rock", pal: "rock", moss: 0.42, seed: 40 + i }));

// ---- THE GATE ---- its frame looks down-left; the bridge runs from its sill to a stone landing on the road's shore
const GATE = { x: 786, y: -16, rot: 50, len: 32 };
const gate = (S, gy, tier, I) => {
  const g = S.at(GATE.x, gy + GATE.y, GATE.rot), miss = [0, 0.3, 0.5, 0.7][tier], L = GATE.len, w = 38;
  g.box(0, 0, 0, 56, 28, 6, { ...WALL, sw: 7, sh: 3.6 });
  g.box(0, 0, 0, 54, 24, 50, { ...WALL, sw: 6.4, sh: 3.4, ivy: [0.35, 30], feat: [{ on: "s", u: 0, v: 3, w: 30, h: 33, kind: "gate", arch: true, deep: 6, frame: 2.6, fpal: "t2pale", sillpal: "t2deck", up: 20 }] });
  g.box(0, 12.4, 39, 46, 1.4, 1.2, CAP); g.corbels(0, 0, 48, [54, 24], CAP); g.box(0, 0, 50, 56, 27, 2, { ...CAP, top: "flags" }); g.merlons(0, 0, 52, 56, 27, { ...CAP, sides: "ns", miss });
  const tl = tower(g, -38, -4, 14, 56, { feat: [slit(8, 16), slit(-28, 30), win(6, 0, 38, 3, 7)], miss, ivy: [0.62, 46] }), tr = tower(g, 37, 0, 11.6, 76, { roof: 38, cut: tier > 2 ? 0.42 : 0, feat: [slit(38, 18), win(30, 0, 34, 3.2, 8), slit(62, 46), win(40, 0, 61, 3, 7), win(-4, 0, 61, 3, 7)], bands: [0.42, 0.72] });
  // the bridge: a leaf of planks between two beams, on the gate's sill and the landing's step
  const y0 = 12.5, y1 = y0 + L, my = (y0 + y1) / 2;
  g.box(0, my, 1.4, w, L, 1.5, { mat: "t2deck", top: "t2deck", pal: "t2deck", seed: 5 }); for (const s of [-1, 1]) { g.box(s * (w / 2), my, 1.2, 1.5, L, 3, { ...WOOD, pal: "t2deck" }); for (const k of [0.32, 0.86]) g.box(s * (w / 2), y0 + L * k, 1.1, 2, 1.6, 3.4, { mat: "iron" }); g.box(s * 11, my, 0.2, 1.6, L, 1.4, WOOD); }
  // the landing: a stone apron as wide as the road, its dirt trodden in, a low kerb along the water and a bollard at each end; every lane comes onto stone
  const A = S.at(0, gy, 0), dp = 31.5 / SN, AP = { mat: "t2apron", top: "t2apron", pal: "t2pale", noshadow: 1, notuft: 1 }; g.box(0, y1 + 1, 0, w + 5, 9, 1.4, AP); A.box(743, 0, 0, 19, dp * 2, 1.4, AP);
  A.box(752, -dp * 0.68, 0, 2.4, dp * 0.64, 3.8, CAP); A.box(752, dp * 0.76, 0, 2.4, dp * 0.48, 3.8, CAP); A.box(746, -dp + 1.2, 0, 12, 2.4, 3.8, CAP); A.box(746, dp - 1.2, 0, 13, 2.4, 3.8, CAP);
  for (const k of [-1, 1]) { const bx = k < 0 ? 745 : 751.6; A.box(bx, k * (dp - 1.6), 0, 4.8, 5.4, 7.5, CAP); A.box(bx, k * (dp - 1.6), 7.5, 5.8, 6.4, 1, CAP); A.ngon(bx, k * (dp - 1.6), 8.5, 3.5, 2.6, 4, { r2: 0.01, mat: "ashlar", pal: "t2pale", turn: 45 }); }
  // the chain house over the arch, and the crown's cloth
  for (const s of [-1, 1]) { g.box(s * 20.8, 13, 33, 3.4, 3, 4.4, CAP); g.box(s * 20.8, 14.6, 34.2, 1.4, 0.6, 1.8, { mat: "iron" }); I.torches.push(g.p(s * 19.4, 14, 20)); }
  g.box(0, 13.4, 37.4, 7, 0.5, 13, { mat: "cloth", tail: 3, noshadow: 1 });
  rocks(g, [[-52, 6, 3.6], [-54, 1, 2.4], [49, 11, 4.4], [53, 6, 2.8]]);
  I.chains = [-1, 1].map((s) => [g.p(s * 20.8, 15, 35), g.p(s * (w / 2 + 0.2), y0 + L * 0.86, 4.6)]); I.deck = [[-w / 2 - 1, y0 + 8], [w / 2 + 1, y0 + 8], [w / 2 + 1, y1], [-w / 2 - 1, y1]].map(([x, y]) => g.p(x, y, 2.6)); I.land = [[733.5, -dp], [752.6, -dp], [752.6, dp], [733.5, dp]].map(([x, y]) => A.p(x, y, 1.4)); I.land2 = [[-w / 2 - 2.5, y1 - 3], [w / 2 + 2.5, y1 - 3], [w / 2 + 2.5, y1 + 5.5], [-w / 2 - 2.5, y1 + 5.5]].map(([x, y]) => g.p(x, y, 1.4));
  I.bow.push(S.stand(g, 4, 7, 52, 14)); I.bal.push(S.stand(g, -42, -6, tl, 16)); if (layout(gy).keep > gy) I.flags.push([...g.p(37, 0, tr - 7), "pennant"]);   // (with the keep behind it, it would hide the keep's great cloth) I.perches.push(g.p(-15, 13, 56), g.p(17, 13, 56));
  if (tier) { hole(g, 23, 13, 53, 5 + tier); hole(g, -48, 8, 52, 4 + tier * 1.5); } if (tier > 1) { hole(g, 40, 13, 52, 4 + tier); hole(g, -21, 13, 26, 3 + tier); I.burn.push(g.p(35, 6, 84)); if (tier < 3) hole(g, 33, 8, 90, 6.5); }
};

// ---- THE KEEP ----
const keep = (S, by, tier, I, low) => {
  const K = S.at(808, by, 38), miss = [0, 0.25, 0.5, 0.7][tier], h = 88;
  K.box(0, 0, 0, 50, 46, 5, { ...WALL, sw: 8, sh: 4 }); K.box(0, 0, 5, 47, 43, 5, { ...WALL, sw: 8, sh: 4 }); K.box(0, 0, 10, 48, 44, 1.2, CAP);
  K.box(0, 0, 0, 44, 40, h, { ...WALL, sw: 7, sh: 3.7, ivy: [0.7, 60], feat: [win("s", -10, 24, 3.6, 10), win("s", 10, 24, 3.6, 10), win("s", -10, 60, 4, 12, { pane: 2 }), win("s", 10, 60, 4, 12, { pane: 2 }), win("e", -9, 24, 3.6, 10), win("e", 8, 42, 3.6, 10), win("e", -9, 62, 4, 12, { pane: 2 }), slit("s", 14, { u: 0 })] });
  for (const z of [38, 56]) K.box(0, 0, z, 45.6, 41.6, 1.2, CAP);
  for (const x of [-15.5, 15.5]) buttress(K, x, 20, 36, 3.6);
  // the bay window under its own little roof
  K.ngon(0, 21, 34, 1.5, 5, 8, { ...CAP, r2: 7, turn: 22.5 }); K.ngon(0, 21, 39, 7, 14, 8, { ...WALL, moss: 0, turn: 0, feat: [0, 1, 7].map((i) => win(i, 0, 3, 3, 8)) }); K.ngon(0, 21, 38.6, 7.6, 1, 8, CAP); K.ngon(0, 21, 53, 7.8, 1.2, 8, CAP); K.ngon(0, 21, 54.2, 8.6, 11, 8, { ...ROOF, r2: 0.01 }); finial(K, 0, 21, 65, 0.7);
  K.corbels(0, 0, h - 2, [44, 40], CAP); K.box(0, 0, h, 48, 44, 5, { ...WALL, moss: 0 }); K.box(0, 0, h, 48.8, 44.8, 1, CAP); K.merlons(0, 0, h + 5, 48, 44, { ...CAP, miss });
  // the great roof
  K.box(0, -6.5, h + 5, 36, 25, 5, { ...WALL, moss: 0 }); K.hip(0, -6.5, h + 10, 40, 29, 36, { ...ROOF, ridge: 13 }); for (const x of [-6.5, 6.5]) finial(K, x, -6.5, h + 46, 0.9); K.box(0, -6.5, h + 45.4, 13, 1.2, 1.4, { mat: "gold", top: "gold" });
  for (const x of [-8.5, 8.5]) dormer(K, x, 6.6, h + 14.4, 7); const sm = chimney(K, 13, -8, h + 22, 24);
  I.bow.push(S.stand(K, -1, 14.5, h + 5, 14));
  // its towers: no two alike
  const t1 = tower(K, -23, 20, 8.4, 104, { roof: 34, cut: tier > 1 ? 0.46 - (tier - 2) * 0.14 : 0, feat: [slit(14, 20), win(4, 0, 46, 2.6, 7), slit(14, 66), win(-2, 0, 90, 2.8, 7), win(60, 0, 90, 2.8, 7), win(-60, 0, 90, 2.8, 7)], bands: [0.36, 0.62, 0.84], ivy: [0.5, 40] });
  K.cyl(22, 20, 58, 1, 8, { ...CAP, r2: 6.4 }); const t2 = tower(K, 22, 20, 6.4, 32, { z: 66, roof: 24, cut: tier > 2 ? 0.4 : 0, feat: [win(38, 0, 16, 2.4, 6), win(-38, 0, 16, 2.4, 6)], bands: [0.3] });
  const t3 = tower(K, 10, -17, 7.5, 58, { z: 84, roof: 32, feat: [win(38, 0, 44, 2.6, 7), win(-30, 0, 44, 2.6, 7)], bands: [0.6] });
  K.box(0, 22.6, 66, 9, 0.5, 19, { mat: "cloth", tail: 4, noshadow: 1 });
  rocks(K, [[-34, 26, 5.5], [-39, 20, 3.4], [2, 30, 4.4], [-8, 31, 2.6], [28, 28, 5], [33, 23, 3]]);
  I.flags.push([...K.p(10, -17, t3 - 8.5), "standard"], ...(low || tier > 1 ? [] : [[...K.p(-23, 20, t1 - 8), "pennant"]])); I.stacks.push(sm); I.perches.push(K.p(-10, 22, h + 9), K.p(9, 22, h + 9));
  if (tier) { hole(K, 14, 22, h + 4, 5 + tier); hole(K, -1, 0.4, h + 29, 4.6 + tier * 0.7); } if (tier > 1) { hole(K, 22, 6, 46, 4 + tier * 1.5); hole(K, -24, 27, 66, 3.5 + tier); hole(K, 22, 26, 76, 3 + tier); I.burn.push(K.p(-1, 2, h + 26)); } if (tier > 2) { hole(K, -12, 20, 48, 5); hole(K, 11, -2, h + 27, 5); I.burn.push(K.p(-23, 20, 118)); }
};
// the keep's lake tower (a wizard's) and the wall that ties it in
const lakeTower = (S, by, tier, I, dy) => {
  curtain(S, 766, by - 40 + dy, 790, by - 26 + dy, 34, { miss: [0, 0.3, 0.5, 0.7][tier], ivy: [0.5, 30] });
  const g = S.at(764, by - 42 + dy, 0), t = tower(g, 0, 0, 11, 46, { feat: [slit(20, 14), win(4, 0, 28, 2.8, 7), slit(-34, 24)], miss: [0, 0.2, 0.5, 0.7][tier] }); I.wiz.push(S.stand(g, 0, 1, t)); rocks(g, [[-11, 9, 4.2], [-15, 4, 2.6], [8, 13, 3]]); if (tier) hole(g, -7, 9, 46, 2.5 + tier * 1.6);
};

// ---- THE HALL OVER THE WATER GATE ----
const hall = (S, by, tier, I) => {
  const miss = [0, 0.3, 0.5, 0.7][tier], [c, L] = curtain(S, 770, by + 2, 852, by + 37, 27, { miss, ivy: [0.55, 24], feat: [{ on: "s", u: -17, v: 0, w: 15, h: 17, kind: "gate", arch: true, deep: 7, frame: 2.2, fpal: "t2pale", up: 11 }, slit("s", 12, { u: -33 }), slit("s", 13, { u: 6 })] });
  buttress(c, -3, 4.5, 24); buttress(c, 14, 4.5, 24); for (const k of [-27.5, -6.6]) I.torches.push(c.p(k, 6, 13)); I.bow.push(S.stand(c, -22, 1, 28.6, 14), S.stand(c, -5, 1, 28.6, 14)); I.perches.push(c.p(6, 5, 33), c.p(-30, 5, 33));
  I.boats.push([761, by + 33, 1]);
  // the hall: tall lit windows over the wall, a steep roof with dormers, a lantern on the ridge
  const h = S.at(822, by + 1, 34.5), W = 68, D = 28, z = 50;
  h.box(0, 0, 0, W, D, z, { ...WALL, moss: 0.05, feat: [-24, -12, 0, 12].map((u) => win("s", u, 25, 4.4, 17, { pane: 2.1 })) }); for (const x of [-30, -18, -6, 6, 18]) { h.box(x, D / 2 + 1, 0, 2.4, 2.4, z - 6, WALL); h.box(x, D / 2 + 0.7, z - 6, 2.8, 1.8, 1.2, CAP); }
  h.corbels(0, 0, z - 2.6, [W, D], CAP); h.box(0, 0, z - 0.6, W + 2, D + 2.4, 1.2, CAP); h.gable(0, 0, z + 0.6, W, D + 6, 27, { ...ROOF, gmat: "t2wall" }); for (const x of [-24, -9, 6]) dormer(h, x, 12.8, z + 6.8, 6.6);
  h.box(0, 0, z + 27.2, W + 1, 1.4, 1.4, { mat: "ashlar", pal: "t2lead", top: "cap" }); h.ngon(-16, 0, z + 25, 4.2, 9, 6, { ...WALL, moss: 0, feat: [0, 1, 5].map((i) => ({ on: i, v: 3.4, w: 2, h: 4.6, kind: "window", arch: true, frame: 0.4, fpal: "t2pale" })) }); h.ngon(-16, 0, z + 34, 5.6, 17, 6, { ...ROOF, r2: 0.01 }); finial(h, -16, 0, z + 51, 0.8); finial(h, -W / 2 + 0.4, 0, z + 28, 0.8);
  I.stacks.push(chimney(h, 4, -6, z + 14, 24));
  const g = S.at(766, by - 2, 0), t = tower(g, 0, 0, 12, 33, { feat: [slit(26, 12), win(2, 0, 19, 3, 7), slit(-32, 13)], miss, ivy: [0.45, 26] }); I.wiz.push(S.stand(g, 0, 1, t));
  rocks(g, [[-15, 10, 4.6], [-18, 3, 2.8], [6, 18, 3.6], [11, 17, 2.4]]);
  if (tier) { hole(c, 4, 6, 28, 4 + tier); hole(h, 17, 9, z + 13.6, 5 + tier * 0.8); } if (tier > 1) { hole(h, -1.5, 6, z + 18, 5 + tier * 0.6); hole(g, -5, 12, 34, 3 + tier * 1.4); hole(c, -33, 6, 20, 2.5 + tier); I.burn.push(h.p(-1.5, 7, z + 15)); } if (tier > 2) hole(h, -26, 5, z + 19.5, 5);
};

// ---- THE WORKS YARD ---- a low terrace in the water: the masons, the sentry's beat, a crane, a well, a jetty
const yard = (S, by, tier, I, jetty) => {
  const miss = [0, 0.3, 0.5, 0.7][tier], RT = 34, g = S.at(824, by, RT), W = 66, D = 62, z = 11, top = (x, y) => { const Y = (y + z * CS) / SN - by / SN, X = x - 824, r = (RT * Math.PI) / 180; return [X * Math.cos(r) + Y * Math.sin(r), -X * Math.sin(r) + Y * Math.cos(r), z]; };
  g.box(0, 0, 0, W + 3, D + 3, 4.6, { ...WALL, sw: 7, sh: 3.6 }); g.box(0, 0, 4.4, W + 1.4, D + 1.4, 1, CAP); g.box(0, 0, 0, W, D, z, { ...WALL, top: "t2yard", ivy: [0.4, 12], feat: [{ on: "s", u: -2, v: 2.4, w: 7, h: 8, kind: "door", arch: true, deep: 1.6, frame: 1, fpal: "t2pale" }] });
  g.merlons(0, 0, z, W, D, { ...CAP, sides: "sw", mh: 3.4, lo: 1.5, miss });
  const c = S.at(786, by + 3, 0), t = tower(c, 0, 0, 14.4, 30, { feat: [slit(30, 11), win(-4, 0, 17, 3, 7), slit(-42, 12)], miss, ivy: [0.5, 24] }); I.bal.push(S.stand(c, 0, 2, t)); rocks(c, [[-15, 9, 4.6], [-18, 3, 2.8], [6, 18, 3.2]]);
  I.sentry = [811, by - 27, by + 5]; S.stand(g, ...top(811, by + 5), 20, 30);
  for (const [x, y] of [[830, by - 24], [831, by + 2]]) { I.mason.push([...g.p(...top(x, y)), -1]); } crate(g, ...top(836, by - 10), 5, 20); crate(g, ...top(829, by - 11), 4, 50); barrel(g, ...top(797, by - 13)); barrel(g, ...top(801, by - 17));
  // the jetty before the yard's little door: planks on piles, a lamp at its head, boats either side
  if (jetty) { const J = 30, jy = D / 2 + J / 2; g.box(-2, jy, 2, 9, J, 1.2, { mat: "t2deck", top: "t2deck", pal: "t2deck" }); for (const x of [-6.2, 2.2]) for (const k of [0.3, 0.65, 0.98]) { g.cyl(x, D / 2 + J * k, 0, 1, 6, { ...WOOD, pal: "t2deck", top: "wood" }); } I.windows.push(lamp(g, 2.2, D / 2 + J - 1, 3, 13)); barrel(g, -4, D / 2 + 9, 3.2); crate(g, 0.4, D / 2 + 14, 3.2, 3.6, 8);
  I.boats.push([...g.p(-17, D / 2 + 27, 0), 0]); } 
  if (tier) hole(g, 12, 31, 10, 3 + tier); if (tier > 1) hole(c, 8, 13, 31, 3.5 + tier); if (tier > 2) hole(c, -9, 11, 16, 4.5);
};
// ---- a rowing boat, side on: drawn once in art pixels ---- kind 1: with a net and a lantern pole
const boatPic = (kind) => { const cv = document.createElement("canvas"); cv.width = 46; cv.height = 34; const c = cv.getContext("2d"), W = PAL.wood, A = 19, B = 5.4, cy = 17, put = (x, y, q) => { c.fillStyle = `rgb(${q})`; c.fillRect(23 + x, y, 1, 1); };
  for (let x = -A; x <= A; x++) { const u = Math.abs(x) / A, hw = B * (1 - u ** 2.6), yc = cy - 3.2 * u * u, y0 = Math.round(yc - hw), y1 = Math.round(yc + hw), d = Math.round(6.5 * (1 - u ** 3.4)); for (let y = y0; y <= y1; y++) put(x, y, y === y0 ? W[5] : y < y0 + 2 ? W[4] : y > y1 - 1 ? W[6] : W[Math.abs(x) % 5 === 2 ? 1 : 2]); for (let y = y1 + 1; y <= y1 + d; y++) put(x, y, y === y1 + 1 ? W[5] : y === y1 + d ? W[1] : (y - y1) % 3 === 0 ? W[2] : W[x < 4 ? 4 : 3]); put(x, y0 - 1, W[0]); put(x, y1 + d + 1, W[0]); }
  for (const x of [-8, 1, 9]) for (let y = 12; y < 21; y++) for (let k = 0; k < 3; k++) put(x + k, y, W[k === 0 ? 6 : k === 1 ? 5 : 1]);
  for (let k = 0; k < 24; k++) put(-13 + k, 14 + Math.round(k * 0.16), W[k % 9 ? 6 : 7]); if (kind) { for (let y = 1; y < 15; y++) { put(13, y, W[4]); put(14, y, W[1]); } for (let y = 3; y < 7; y++) for (let x = 10; x < 13; x++) put(x, y, y === 3 ? PAL.iron[2] : PAL.glass[6]); for (let i = 0; i < 26; i++) { const x = -7 + Math.floor(rnd(i, 1, 9) * 8), y = 13 + Math.floor(rnd(i, 2, 9) * 6); put(x, y, PAL.hay ? PAL.gold[4] : [176, 164, 120]); } }
  return cv; };
const BOATS = [boatPic(0), boatPic(1)];

// the harbour light, where the lake opens into the sea
const beacon = (S, x, y, tier, I) => {
  const g = S.at(x, y, 0); rocks(g, [[0, 6, 15, 0.3], [-13, 9, 7, 0.6], [12, 11, 6, 0.6], [-18, 3, 4, 0.6], [17, 3, 6.5, 0.6], [4, 17, 5, 0.6], [-6, 17, 3.4, 0.6]]);
  g.cyl(0, 0, 2, 10.5, 7, { ...WALL, r2: 9 }); g.cyl(0, 0, 6, 8.6, 34, { ...WALL, sw: 5, sh: 2.8, r2: 7, ivy: [0.35, 24], feat: [{ on: 24, v: 2, w: 5, h: 9, kind: "door", arch: true, deep: 1.2, frame: 1, fpal: "t2pale" }, win(-6, 0, 20, 2.6, 6)] }); g.cyl(0, 0, 9, 9.2, 1, CAP); g.corbels(0, 0, 38, 7, CAP); g.cyl(0, 0, 40, 10, 2, { ...CAP, top: "flags" }); g.ring(0, 0, 42, 10, { ...CAP, t: 1.2, mh: 2.6, mw: 1.2, miss: [0, 0.3, 0.6, 0.8][tier] });
  g.cyl(0, 0, 42, 4.4, 9, { mat: tier > 2 ? "iron" : "glow", nolight: 1 }); for (let i = 0; i < 8; i++) g.at(0, 0, 42, i * 45).box(0, 4.6, 0, 0.9, 0.9, 9, { mat: "iron" }); g.cone(0, 0, 51, 6.6, 11, { ...ROOF, flare: 1 }); finial(g, 0, 0, 62, 0.8); if (tier < 3) I.windows.push(g.p(0, 4, 46), g.p(0, 4, 47)); if (tier > 1) hole(g, -4, 7, 30, 3 + tier);
};
// ---- where everything stands ----
const layout = (gy) => gy < 200 ? { keep: gy + 118, hall: gy + 178, yard: gy + 248, tie: 1, lt: 22 } : gy < 335 ? { keep: gy - 54, hall: gy + 77, yard: gy + 149, lt: 0 } : { hall: gy - 232, keep: gy - 54, yard: gy + 52, tie: 1, lt: 0 };
const spanOf = (gy) => { const l = layout(gy), n = Math.min(gy, l.keep ?? 1e9, l.hall ?? 1e9), s = Math.max(gy + 20, l.keep ?? 0, l.hall ?? 0, l.yard ?? 0); return [n - 150, s + 130]; };
// ---- the lake ---- > 0 = water, about how far (units) from its shore. Never into the sea's sand
const lakeAt = (gy, isles) => { const [n, s0] = spanOf(gy), sea = COAST && COAST.edge === "bottom"; return (x, y) => {
  let s = s0; if (sea) { s = 2000; if (inSea(Math.min(x, 746), y, 1)) return 60; }
  const near = Math.max(0, 1 - Math.abs(y - gy) / 40), w = (lump(x, y, 21, 101) - 0.5) * 9 + (lump(x, y, 8, 102) - 0.5) * 4, far = Math.max(0, Math.min(1, Math.max(n + 110 - y, y - s0 + 100) / 50)), cove = (lump(y, 7, 38, 104) - 0.35) * 34 * far, bay = Math.max(-5, Math.min(5.5, (lump(y, 9, 17, 105) - 0.5) * 26 + (lump(y, 5, 7, 106) - 0.5) * 5)), xs = 743 + (w * 0.5 + bay + cove) * (1 - near), a = x - xs, b = y - n - (840 - x) * 0.32 + 16 + w * 1.4, c = s - y - (840 - x) * 0.3 + 14 + w * 1.4; const R = 34, q = (d) => Math.max(0, R - d);
  let f = Math.min(a, b, c, R - Math.hypot(q(a), q(b)), R - Math.hypot(q(a), q(c))); for (const [ix, iy, r] of isles) f = Math.min(f, Math.hypot((x - ix), (y - iy) / 0.62) - r + w * 0.4); return f; }; };

// the wood where the lake ends, trees on the islet and along the shore
const wood = (S, gy, I, f, ya, yb) => {
  const put = (n, x, y, o) => { if (TREE[n]) { S.sprite(TREE[n], x, y, { sink: 6, ...o }); I.trees.push([x, y, TREE[n].width / 4]); } }, ok = (x, y, m = 5) => f(x, y) < -m && !inRiver(x, y, 10) && !(COAST && inSea(x, y, COAST.sand + 6));
  for (const [ix, iy, r] of I.isles) put(gy < 335 ? "willow/0" : "pine/1", ix + 2, iy + 3, {}); const [n, s] = spanOf(gy), set = ["pine/0", "oakA/0", "pine/2", "oakB/1", "pine/1", "oakA/2"];
  for (let y = Math.max(ya - 20, -170), r = 0; y < yb + 60; y += 17, r++) if (y < n + 4 || y > s - 4) for (let x = 768 + (r % 2) * 14; x < 856; x += 30) { const i = Math.floor(rnd(r, x, 131) * 6), X = x + rnd(r, x, 132) * 10, Y = y + rnd(r, x, 133) * 8, e = f(X, Y); if (ok(X, Y, 7) && (e < -12 || rnd(r, x, 134) > 0.3)) put(set[i], X, Y, { flip: rnd(r, x, 135) > 0.5 }); }
};
let LAST = null, WET = () => false;
const plan = (S, { gy, tier, ya, yb }) => {
  const I = { flags: [], torches: [], burn: [], perches: [], bow: [], bal: [], wiz: [], mason: [], sentry: null, smoke: null, stacks: [], windows: [], isles: [], trees: [], boats: [] }, l = layout(gy), sp = spanOf(gy); if (gy < 200) { if (!COAST) I.isles.push([812, sp[1] - 48, 16]); } else if (gy < 335) I.isles.push([824, sp[1] - 26, 17]); else I.isles.push([806, sp[0] + 58, 18]); const f = lakeAt(gy, I.isles); WET = (x, y) => f(x, y) > 0;
  HOLES.length = 0; gate(S, gy, tier, I); keep(S, l.keep, tier, I, l.keep > gy); lakeTower(S, l.keep, tier, I, l.lt); hall(S, l.hall, tier, I); if (l.yard) yard(S, l.yard, tier, I, true);
  if (l.tie) curtain(S, 808, gy + 8, 856, gy + 29, 30, { miss: [0, 0.3, 0.5, 0.7][tier], ivy: [0.4, 26] });
  wood(S, gy, I, f, ya, yb); for (const [x, y, k] of I.boats) S.sprite(BOATS[k], x, y + 3, { sink: 0 });
  if (COAST && COAST.edge === "bottom") beacon(S, 806, l.yard + 124, tier, I);
  for (let y = 14, i = 0; y < 550; y += 34, i++) { const Y = y + rnd(i, 7, 191) * 18; if (Math.abs(Y - gy) < 46 || (COAST && inSea(746, Y, COAST.sand + 8)) || rnd(i, 8, 191) < 0.25) continue; let x = 732; while (x < 800 && f(x, Y) < 1) x += 0.5; if (x < 775 && !inRiver(x, Y, 8)) rocks(S.at(x + 1, Y), [[0, 0, 2.6 + rnd(i, 9, 191) * 1.8, 0.75], [3.4, 2.5, 1.7, 0.6]].slice(0, rnd(i, 3, 191) > 0.4 ? 2 : 1)); }
  while (I.wiz.length < 2) I.wiz.push(I.bow[0]); while (I.bal.length < 2) I.bal.push(I.bal[0]); if (tier > 2) I.flags = [];
  LAST = { I, f, gy, tier, ya, yb, S }; const me = LAST;
  return { ...I, spots: { bow: I.bow, ballista: I.bal, wizard: I.wiz, mason: I.mason, sentry: I.sentry }, stamps: (c) => finish(c, me), over: live(me) };
};

// ============ THE WATER ============ art pixels from (X0, ya); W0 wide
const X0 = 700, W0 = 300, NF = 16;
const SEA = hx("143c4e 1a495b 296075 247080 1c8582 1a9f94 1aac9e 52bd9a 8fdcc4 d4fffd"), BANK = hx("2c1a10 52371f 785d40 9a7a50"), LIP = hx("14321a 1f5226 33782e 4f9a34 7abf45");
const feetOf = (S, ya, h, boats) => {                                                 // everything that stands on the lake bed, as it lies on the water
  const cv = document.createElement("canvas"); cv.width = W0; cv.height = h; const c = cv.getContext("2d", { willReadFrequently: true }); c.scale(2, 2); c.translate(-X0, -ya); c.fillStyle = "#000";
  for (const q of S.objs) { if (!q || q.o.dry) continue; if (q.kind === "cyl") { if (q.z0 > 0.3) continue; c.beginPath(); c.ellipse(q.cx, q.cy * SN, q.r1, q.r1 * SN, 0, 0, 7); c.fill(); } else if (q.kind === "ball") { if (q.cz > q.rz * 0.5) continue; c.beginPath(); c.ellipse(q.cx, q.cy * SN, q.rx, q.ry * SN, 0, 0, 7); c.fill(); } else if (q.kind === "hull") { const p = q.pts.filter((a) => a[2] < 0.3).map((a) => [a[0], a[1] * SN]); if (p.length < 3) continue; const mx = p.reduce((a, b) => a + b[0], 0) / p.length, my = p.reduce((a, b) => a + b[1], 0) / p.length; p.sort((a, b) => Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx)); c.beginPath(); p.forEach((a) => c.lineTo(...a)); c.fill(); } }
  for (const [x, y] of boats) { c.beginPath(); c.ellipse(x, y - 1, 8, 1.6, 0, 0, 7); c.fill(); } const d = c.getImageData(0, 0, W0, h).data, m = new Uint8Array(W0 * h); for (let k = 0; k < m.length; k++) m[k] = d[k * 4 + 3] > 127 ? 1 : 0; return m;
};
const away = (m, w, h, cap = 90) => { const d = new Float32Array(w * h); for (let k = 0; k < d.length; k++) d[k] = m[k] ? 0 : cap; const R = 1.41; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; let v = d[k]; if (x) v = Math.min(v, d[k - 1] + 1); if (y) { v = Math.min(v, d[k - w] + 1); if (x) v = Math.min(v, d[k - w - 1] + R); if (x < w - 1) v = Math.min(v, d[k - w + 1] + R); } d[k] = v; } for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const k = y * w + x; let v = d[k]; if (x < w - 1) v = Math.min(v, d[k + 1] + 1); if (y < h - 1) { v = Math.min(v, d[k + w] + 1); if (x) v = Math.min(v, d[k + w - 1] + R); if (x < w - 1) v = Math.min(v, d[k + w + 1] + R); } d[k] = v; } return d; };
// the castle's colours as the water gives them back
const MIR = { stone: hx("0f3343 17485a 215d6c 33757d 4c8f8f 6fab9f"), roof: hx("0a3440 0f4b52 14635f 1f8073 2f9d89 4fb59a"), glow: hx("7a5a34 a87c3e d0a24c f2cc70"), cloth: hx("16366c 2450a0 3a72c4 d0a048") };
const mirror = (r, g, b) => { const l = (r * 0.35 + g * 0.5 + b * 0.15) / 255; if (r > 225 && g > 140 && b < 165 && r > b + 80) return MIR.glow[Math.min(3, Math.floor((g / 255) * 4))]; if (b > r + 45 && b > g + 25) return MIR.cloth[Math.min(2, Math.floor(l * 5))]; const R = g > r * 1.22 && g > 40 ? MIR.roof : MIR.stone; return R[Math.max(0, Math.min(5, Math.floor(l * 6.2)))]; };

const finish = (c, me) => {
  const cv = c.canvas, { I, S, ya, yb, f, gy } = me, h = Math.round((yb - ya) * 2), ox = (X0 - 640) * 2;
  // the deck and the landing go down to the ground pass
  const gd = document.createElement("canvas"); gd.width = cv.width; gd.height = cv.height; const g = gd.getContext("2d"), raw = new Path2D(); for (const P of [I.deck, I.land, I.land2]) { P.forEach((p, i) => raw[i ? "lineTo" : "moveTo"](...p)); raw.closePath(); }
  g.save(); g.scale(2, 2); g.translate(-640, -ya); g.clip(raw); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0); g.restore();
  // the trodden dirt melts into the road's own
  for (let y = Math.round((gy - 32 - ya) * 2); y < (gy + 34 - ya) * 2; y++) for (let x = 185; x < 201; x++) { const e = (x - 187) / 12 + (lump(x, y, 5, 184) - 0.5) * 0.9; if (x < 188 || e < 0.35 || y > (gy + 30.5 - ya) * 2) { const q = g.getImageData(x, y, 1, 1).data; if (x < 189 || q[0] > q[2] + 40 || (y > (gy + 30.5 - ya) * 2 && q[0] + q[1] + q[2] < 190)) g.clearRect(x, y, 1, 1); } }
  g.save(); g.globalCompositeOperation = "destination-over"; g.scale(2, 2); g.translate(-640, -ya); g.fillStyle = "rgba(16,52,28,0.42)"; g.beginPath(); for (const [x, y, r] of I.trees) { g.moveTo(x + r * 0.72, y - 1); g.ellipse(x, y - 1, r * 0.72, r * 0.26, 0, 0, 7); } g.fill(); g.restore(); me.under = gd;
  const pic0 = cv.getContext("2d", { willReadFrequently: true }).getImageData(ox, 0, Math.min(W0, cv.width - ox), h);
  c.save(); c.globalCompositeOperation = "destination-out"; c.fill(raw); c.restore();
  // the chains: links in turn, a little slack
  for (const [a, b] of I.chains) { const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5); for (const pass of [0, 1]) for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round((a[0] + (b[0] - a[0]) * t) * 2) / 2, y = Math.round((a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * 2.6) * 2) / 2; if (!pass) { c.fillStyle = "#0b0c12"; c.fillRect(x - 0.5, y - 0.5, 2, 2); } else { c.fillStyle = i % 2 ? "#676e7d" : "#b6bdc5"; c.fillRect(x, y, i % 2 ? 0.5 : 1, i % 2 ? 1 : 0.5); if (!(i % 2)) { c.fillStyle = "#484d5c"; c.fillRect(x, y + 0.5, 1, 0.5); } } } }
  me.water = waterOf(me, pic0, h);
};
const waterOf = (me, src, h) => { const { S, f, ya, gy, I } = me;
  const n = W0 * h, feet = feetOf(S, ya, h, I.boats), wet = new Uint8Array(n), riv = new Uint8Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < W0; x++) { const X = X0 + x / 2, Y = ya + y / 2, k = y * W0 + x; if (X < 725) { if (COAST && inSea(X, Y, -7)) riv[k] = 1; continue; } if (f(X, Y) > 0) { if (COAST && X < 743 + (lump(x, y, 5, 161) - 0.5) * 7 && inSea(X, Y, 0)) { if (inSea(X, Y, -7)) riv[k] = 1; } else wet[k] = 1; } else if (inRiver(X, Y, 0)) riv[k] = 1; }
  const land = wet.map((v, k) => (v || riv[k] ? 0 : 1)), dl = away(land, W0, h), dw = away(wet, W0, h, 20), df = away(feet, W0, h), base = new Int16Array(n).fill(-1);
  for (let x = 0; x < W0; x++) { let b = -1; for (let y = 0; y < h; y++) { const k = y * W0 + x; if (feet[k]) b = y; else base[k] = b; } }
  let best = 0; for (let y = 60; y < h - 60; y += 4) for (let x = 90; x < W0 - 60; x += 4) { const k = y * W0 + x, Y = ya + y / 2, X = X0 + x / 2; if (!wet[k] || Y < 40 || Y > 515) continue; let dry = false; for (let j = -26; j <= 26 && !dry; j += 4) for (let i = -28; i <= 28; i += 4) { const m = ((y + j) * src.width + x + i) * 4; if (src.data[m + 3]) { dry = true; break; } } if (dry) continue; if (I.trees.some(([a, b, r]) => Math.abs(a - X) < r + 10 && Y < b + 8 && Y > b - 70) || I.boats.some(([a, b]) => Math.hypot(a - X, b - Y) < 24)) continue; const v = Math.min(dl[k], 46) - Math.abs(Y - gy) * 0.02 + 6; if (v > best) { best = v; me.swan = [X, Y]; } }
  const shoal = Float32Array.from({ length: h }, (_, y) => { if (!COAST) return -1; const q = seaDepthAt(746, ya + y / 2); return q > 0 ? q * 0.72 : q > -40 ? -q * 1.5 : -1; });
  const SW = src.width, frames = [];
  for (let F = 0; F < NF; F++) {
    const cv = document.createElement("canvas"); cv.width = W0; cv.height = h; const c = cv.getContext("2d"), im = c.createImageData(W0, h), d = im.data, ph = (F / NF) * Math.PI * 2, put = (k, q, a = 255) => { d[k * 4] = q[0]; d[k * 4 + 1] = q[1]; d[k * 4 + 2] = q[2]; d[k * 4 + 3] = a; };
    for (let y = 0; y < h; y++) for (let x = 0; x < W0; x++) { const k = y * W0 + x; if (feet[k] && wet[k]) { put(k, SEA[0]); continue; }
      if (!wet[k]) { if (riv[k]) continue; const q = dw[k]; if (q > 7.5) continue; if (COAST && inSea(X0 + x / 2, ya + y / 2, COAST.sand + 2)) { if (q <= 2) put(k, [191, 147, 82]); else if (q <= 4) put(k, [209, 161, 97]); continue; } const r = rnd(x, y, 111), e = lump(x, y, 7, 112) * 3; if (q <= 1.5) put(k, BANK[0]); else if (q <= 3 + e * 0.5) put(k, BANK[r < 0.2 ? 1 : r > 0.85 ? 3 : 2]); else if (Math.abs(ya + y / 2 - gy) < 29) continue; else if (q <= 5 + e * 0.6) put(k, LIP[r < 0.4 ? 0 : 1]); else if (q <= 6 + e && r < 0.55) put(k, LIP[r < 0.2 ? 2 : r < 0.4 ? 3 : 1]); continue; }
      const s = dl[k], w = df[k], nz = lump(x * 0.55, y * 1.5, 7, 113) - 0.5, n2 = lump(x * 0.3 + Math.sin(ph) * 1.1, y * 1.7 + Math.cos(ph) * 0.8, 4, 114) - 0.5, dep = Math.min(s, shoal[y] >= 0 ? shoal[y] + x * 0.55 - 45 * 1.1 : 1e9) + nz * 13 + n2 * 9; let q = dep < 5 ? SEA[7] : dep < 11 ? SEA[6] : dep < 16 ? SEA[5] : dep < 23 ? SEA[4] : dep < 28 ? SEA[3] : dep < 40 ? SEA[2] : dep < 46 && n2 > 0 ? SEA[2] : SEA[1]; if (dep >= 46 && n2 < -0.33) q = SEA[0];
      // the castle standing on its head in the lake, broken by the ripples
      const b = base[k], t = b >= 0 ? y - b : 1e9; if (t < 170 && w > 1.5) { const A = Math.min(2.6, 0.5 + t * 0.035), sx = x + Math.round(A * Math.sin(y * 0.62 + ph + lump(x, y, 14, 115) * 5)), sy = b - Math.round(t * 0.96); const gap = lump(x * 0.22 + Math.sin(ph + y * 0.3) * 0.7, y * 1.25, 3, 116) < 0.27 + t * 0.0034; if (!gap && sx >= 0 && sx < SW && sy >= 0) { const m = (sy * SW + sx) * 4; if (src.data[m + 3]) q = mirror(src.data[m], src.data[m + 1], src.data[m + 2]); } }
      // the lap at the walls and at the shore
      const lap = Math.sin(ph + lump(x, y, 16, 117) * 9), br = lump(x * 0.9, y * 0.9, 3, 118); if (w <= 1.2) q = br > 0.3 ? SEA[9] : SEA[8]; else if (w <= 2.2 && br > 0.62) q = SEA[8]; else if (w > 3 && w < 4.2 + lap && w > 3 + lap && br > 0.42) q = SEA[8];
      if (s <= 1.2) q = br > 0.22 ? SEA[9] : SEA[8]; else if (s <= 2.4 && br > 0.66) q = SEA[8]; else if (s > 4 + lap * 1.6 && s <= 5.1 + lap * 1.6 && br > 0.5) q = SEA[8];
      put(k, q); }
    c.putImageData(im, 0, 0); decorate(c, { swan: me.swan, h, ya, gy, dl, df, wet, F, ph }); frames.push(cv);
  }
  return frames;
};
// what lies in and on the water: stones under the shallows, glints, lilies, reeds
const decorate = (c, { swan, h, ya, gy, dl, df, wet, F, ph }) => {
  const at = (x, y) => (x < 0 || y < 0 || x >= W0 || y >= h ? -1 : Math.round(y) * W0 + Math.round(x)), dot = (x, y, w, q) => { c.fillStyle = `rgb(${q})`; c.fillRect(Math.round(x), Math.round(y), w, 1); };
  for (let i = 0; i < h * 0.5; i++) { const x = 50 + rnd(i, 1, 121) * (W0 - 60), y = rnd(i, 2, 121) * h, k = at(x, y); if (k < 0 || !wet[k] || df[k] < 8) continue; const s = dl[k];
    if (s > 5 && s < 26 && i % 3 === 0) { const r = 2 + Math.floor(rnd(i, 3) * 4); for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(1 - (j / (r + 0.5)) ** 2) * r * 1.4); dot(x - w, y + j * 0.8, w * 2, j < -r * 0.2 ? [103, 180, 145] : j < r * 0.6 ? [78, 137, 114] : [46, 106, 100]); } }
    else if (s > 9 && (i % 3 === 1 || (COAST && x < 170 && inSea(746, ya + y / 2, 0)))) { const p = Math.sin(ph + rnd(i, 4) * 7), L = Math.round((5 + rnd(i, 5) * 12) * (0.35 + 0.65 * Math.max(0, p))), dx = Math.round(Math.cos(ph + i) * 1.5); if (p > -0.2) for (let j = 0; j < L; j++) { const u = j / L - 0.5, kk = at(x + j + dx, y + u * u * 7); if (kk > 0 && wet[kk] && df[kk] > 3) dot(x + j + dx, y + u * u * 7, 1, p > 0.75 ? SEA[9] : p > 0.3 ? SEA[8] : [63, 150, 160]); } } }
  const G = [[18, 58, 44], [31, 98, 52], [62, 140, 58], [112, 184, 72], [168, 216, 98]];
  for (let i = 0; i < h / 26; i++) { const x0 = 70 + rnd(i, 1, 141) * (W0 - 90), y0 = 20 + rnd(i, 2, 141) * (h - 40), k = at(x0, y0); if (COAST && inSea(746, ya + y0 / 2, 14)) continue; if (k < 0 || !wet[k] || df[k] < 22 || dl[k] < 9 || dl[k] > 58) continue; const n = 4 + Math.floor(rnd(i, 3, 141) * 8);
    for (let j = 0; j < n; j++) { const x = Math.round(x0 + (rnd(i, j, 142) - 0.5) * 44), y = Math.round(y0 + (rnd(i, j, 143) - 0.5) * 24 + Math.sin(ph + j * 1.7 + i) * 0.6), q = at(x, y), a = 3 + Math.floor(rnd(i, j, 144) * 3), b = a > 4 ? 2 : 1.5; if (swan && Math.hypot(X0 + x / 2 - swan[0] - 2, (ya + y / 2 - swan[1] - 4) * 1.4) < 21) continue; if (q < 0 || !wet[q] || df[q] < 9 || dl[q] < 6) continue;
      for (let v = -3; v <= 3; v++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (v / (b + 0.5)) ** 2)) * a); if (!w) continue; dot(x - w, y + v + 1, w * 2, G[0]); } for (let v = -3; v <= 3; v++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (v / (b + 0.5)) ** 2)) * a); if (!w) continue; dot(x - w, y + v, w * 2, v < 0 ? G[4] : G[3]); dot(x, y + v, w, G[2]); } if (j % 2) dot(x + 1, y, a, [28, 96, 110]);
      if (rnd(i, j, 145) > 0.62) { const pk = rnd(i, j, 146) > 0.5; dot(x - 2, y - 2, 4, pk ? [214, 96, 150] : [205, 214, 230]); dot(x - 1, y - 3, 3, pk ? [250, 170, 205] : [255, 255, 255]); dot(x, y - 2, 1, [250, 208, 72]); } } }
  for (let y = 6; y < h - 2; y += 3) for (let x = 60; x < W0 - 4; x += 3) { const k = y * W0 + x, m = lump(x, y, 24, 151); if (!wet[k] || dl[k] > 9 || dl[k] < 2 || df[k] < 26 || m < 0.56 || rnd(x, y, 152) > (m - 0.5) * 3.4) continue; if (Math.abs(ya + y / 2 - gy) < 24 || (COAST && inSea(746, ya + y / 2, COAST.sand + 3))) continue; const H1 = 8 + Math.floor(rnd(x, y, 153) * 13), lean = (rnd(x, y, 154) - 0.5) * 5, sw = Math.sin(ph + x * 0.12) * 0.9, t = 1 + Math.floor(rnd(x, y, 155) * 4); dot(x - 1, y, 3, SEA[8]); for (let j = 0; j < H1; j++) { const u = j / H1; dot(x + (lean + sw) * u * u, y - j, 1, G[Math.min(4, t + (u > 0.7 ? 1 : 0) - (u < 0.2 ? 1 : 0))]); } if (rnd(x, y, 156) > 0.7) for (let j = 0; j < 4; j++) dot(x + lean + sw, y - H1 - j + 1, 2, j ? [122, 72, 34] : [70, 38, 20]); }
};

// ---- swans ---- two of them, idling to and fro on the widest open water, each with its own picture under it
const SWAN = ["...oooo.............", "..owwwwo............", ".yywwwwo............", ".yyooowwo...........", "....oowwo...........", "...owwwo....oo......", "...owwo....owwoo....", "...owwo..oowwwwwo...", "...owwwoowwwwvwwwoo.", "...owwwwwwwwwwvvwwwo", "....owwwwwwwwvvwwwo.", "....owwwwwwvvvwwoo..", ".....ovvvvvvvvvo...."], SC = { o: "#35506a", w: "#ffffff", v: "#c4d4de", y: "#f08a24" };
const swan = (c, x, y, dir) => { x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2; const X = (i) => x + (dir < 0 ? i - 10 : 9 - i) / 2; for (let j = 0; j < 9; j++) for (let i = 0; i < 20; i++) { const q = SWAN[12 - j][i]; if (q === "." || q === "o" || (j * 3 + i) % 4 === 0) continue; c.fillStyle = "rgba(176,216,220,0.38)"; c.fillRect(X(i), y + 0.5 + j / 2, 0.5, 0.5); } SWAN.forEach((r, j) => [...r].forEach((q, i) => { if (q === ".") return; c.fillStyle = SC[q]; c.fillRect(X(i), y + (j - 12) / 2, 0.5, 0.5); })); c.fillStyle = "#d4fffd"; for (let i = 4; i < 17; i += 1) if (i % 5) c.fillRect(X(i), y + 0.5, 0.5, 0.5); };
const drift = (t, w, T) => { const p = mod(t / T, 2), a = p < 1 ? p : 2 - p; return [(a - 0.5) * w, p < 1 ? 1 : -1]; };
const puff = (c, x, y, r, a) => { c.globalAlpha = a; for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(1 - (j / (r + 0.4)) ** 2) * r); c.fillStyle = j < 0 ? "#e8ecea" : "#ccd4d4"; c.fillRect(Math.round(x * 2) / 2 - w / 2, Math.round(y * 2) / 2 + j / 2, w, 0.5); } c.globalAlpha = 1; };
const live = (me) => (c, t) => { if (me.tier < 3) me.I.stacks.forEach(([x, y], n) => { for (let i = 13; i >= 0; i--) { const p = mod(t * 0.11 + i / 14 + n * 0.37, 1); puff(c, x - p * p * 15 + Math.sin(p * 9 - t * 1.1) * p * 2, y - p * 24, Math.round(1.6 + p * 5 + (i % 3) * 0.7), 0.62 * (1 - p)); } }); const s = me.swan; if (!s) return; const [a, d] = drift(t, 13, 9), [b, e] = drift(t + 5, 10, 11); swan(c, s[0] + a, s[1] + Math.sin(t * 1.4) * 0.5, d); swan(c, s[0] + 5 + b, s[1] + 11 + Math.sin(t * 1.4 + 2) * 0.5, e); };

const Kit = makeCastle3({ pitch: PITCH, plan, tufts: (x, y) => !WET(x, y) });
const none = document.createElement("canvas").getContext("2d"); none.canvas.width = none.canvas.height = 1;
const frameAt = (t) => mod(Math.floor(t * 7), NF);
export const { drawCastle, drawCastleWorks, resetWorksBakes, resetCastleBakes, piece, blockEdges, finishStone, bakeMs } = Kit;
export const drawCastleGround = (ctx, time, hp) => { Kit.drawCastleGround(none, time, hp); const L = LAST; if (L?.water) ctx.drawImage(L.water[frameAt(time)], X0, L.ya, W0 / 2, L.yb - L.ya); if (L && !L.shade) { const cv = document.createElement("canvas"); cv.width = 424; cv.height = (L.yb - L.ya) * 2; const c = cv.getContext("2d", { willReadFrequently: true }); c.scale(2, 2); c.translate(-640, -L.ya); Kit.drawCastleGround(c, time, hp); const im = c.getImageData(0, 0, 424, cv.height), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let y = 0; y < cv.height; y++) for (let x = 0; x < 150; x++) if (x / 150 < (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16) im.data[(y * 424 + x) * 4 + 3] = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.putImageData(im, 0, 0); L.shade = cv; } if (L?.shade) ctx.drawImage(L.shade, 640, L.ya, 212, L.yb - L.ya); if (L?.under) ctx.drawImage(L.under, 640, L.ya, L.under.width / 2, L.under.height / 2); };
export const bakeCastleRun = (ya, yb) => { const keepLast = LAST, wet = WET, R = Kit.bakeCastleRun(ya, yb), L = LAST; LAST = keepLast; WET = wet; if (!R) return R; const cv = document.createElement("canvas"); cv.width = R.cv.width; cv.height = R.cv.height; const c = cv.getContext("2d"); if (L?.water) c.drawImage(L.water[0], (X0 - R.x0) * 2, 0); c.drawImage(R.cv, 0, 0); return { ...R, cv }; };
