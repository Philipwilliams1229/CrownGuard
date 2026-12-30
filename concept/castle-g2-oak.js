// ============ THE FOREST TOWN'S WATCH OAK, DRAWN AFRESH (concept, 2026-12-30; 0 generations; art/briefs/town-declutter.md) ============
// watchOak(S, { x, y, z = 0, house, tier = 0 }): adds the oak to scene S. x, y = the trunk's foot on the board, z = the height of the ground there (the town's BANK).
//   house false: one great old tree with a lantern on a bough and a bench. house true: the same tree and a little thatched house on one round floor beside its bole.
//   Returns { lamps: [[x, y]], burn: [[x, y]], leaves: [x, y] } in board units (what a live lantern glow, a fire or falling leaves would stand on; the picture needs none of them).
// OAK_BOX: how far each version reaches on screen from the trunk's foot, in board units (x to the right, y down): all of it; `crown` = the leaves alone, `ground` = roots, bench or ladder ([x0, y0, x1, y1] both). Between the two the grass shows on the left.
// ONE FINISHED PICTURE: the whole oak (tree, floor, house, ladder, bench) is built and lit in a little scene of its own, finished there (three hard tones a surface, a dark line wherever two parts meet), and stands in the town as a picture:
//   the town's own finish must leave it alone. Inside it nothing clips: the house, rail, struts and ladder are solids wholly nearer the viewer than the tree's card, and only the floor passes through, behind the bole and before it.
import { scene, SURVEY, MATS, PAL, rnd, lump, mod } from "/concept/castle-3d-kit.js";
import { DAY } from "/src/data/sun.js";
import { sunRim } from "/src/render/sceneryday.js";

const PITCH = 42, SN = Math.sin((PITCH * Math.PI) / 180), CS = Math.cos((PITCH * Math.PI) / 180), cl = Math.floor;
const hx = (l) => l.split(" ").map((s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16)));
// the town's own tones (castle-city-g2.js), under this file's names
Object.assign(PAL, { okstraw: hx("26130a 5c3413 8a541b b57a26 d69c37 ebbd55 f7d87f fff0b4"), okrim: hx("22160b 4f361b 775629 9f7a3a c09c52 d8ba72 ead498 f8eac0"), oklog: hx("1c0f0a 3f2415 5e381f 7f4f2b 9f6a3a bb864d d3a468 e8c48c"), okbeam: hx("160b07 30190f 4b2a18 684024 865833 a37348 bf9064 d8b088"),
  okcream: hx("2a1c14 6b533f 9a8060 c3a77d e2cda0 f2e3c0 fbf3da ffffff"), okhole: hx("120a06 1f120a 2e1c10 3e2817 523721 68492e 7f5c3c 97724e") });
// line, two shades for the clumps far inside, then the three tones and the glint
const LEAF = hx("0c2616 153a1d 1b4a24 1f5a2b 388637 60ad3e 92cb52"), BARK = hx("1d0f0a 4a2917 7b4b2b a9713f");

// ---- surfaces ---- c.o.hurt = [x, y, z, r] in the world: straw torn off down to the rafters
const torn = (c) => { const b = c.o.hurt; if (!b) return null; const d = Math.hypot(c.x - b[0], c.y - b[1], c.z - b[2]) + (lump(c.W[0], c.W[1], 4, 174) - 0.5) * 3; return d < b[3] ? (mod(c.u, 3.2) < 1 ? ["oklog", 0.2] : ["okhole", -1]) : d < b[3] + 1 ? ["okhole", 1] : null; };
MATS.okthatch = (c) => { const b = torn(c); if (b) return b; const L = 4.4, v = c.v + 0.6, row = cl(v / L), fv = v - row * L, k = cl(c.u * 2), q = mod(k + row * 2, 5); if (c.v > c.o.len - 0.6) return ["okstraw", -4]; if (row && fv < 0.55 + (q === 0 ? 0.5 : 0)) return ["okstraw", -2];      // rows of combed straw, a dark lap under each
  return ["okstraw", (q === 0 && fv < 2.6) || (q === 3 && fv < 1.6) ? -1 : q === 1 && fv > 2.6 && row % 2 ? 1 : 0]; };
MATS.okflat = (c) => [c.o.pal || "okbeam", c.o.t0 || 0];
MATS.okboard = (c) => { const w = c.o.pw ?? 3, k = cl(c.u / w), f = c.u - k * w, r = mod(k * 3 + 1, 5); return [c.o.pal || "oklog", (c.o.t0 || 0) + (f < c.pu ? -2 : r === 0 ? -1 : r === 3 ? 1 : 0)]; };
MATS.okdaub = (c) => { const e = (c.len || 14) / 2 - Math.abs(c.u); return e < 1.5 ? ["okbeam", e > 1 ? -2 : 0.6] : ["okcream", c.v < 1 ? -1.4 : 0]; };
const BEAM = { mat: "okflat", top: "okflat" }, THIN = { ...BEAM, noline: true }, none = () => null;

// ---- the brushes ---- (from the town's own oak) a leafy clump; a limb of bark. lx = the sun's side
const brushes = (W, H, lx) => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x2 = c.getContext("2d"), I = x2.createImageData(W, H);
  const put = (X, Y, q) => { if (X < 0 || Y < 0 || X >= W || Y >= H) return; const k = (Y * W + X) * 4; I.data[k] = q[0]; I.data[k + 1] = q[1]; I.data[k + 2] = q[2]; I.data[k + 3] = 255; };
  // a clump of leaves: laid like scales, 5 wide and 3 deep, each leaf whole and of one tone, so tones meet in scallops and the clump's own edge is scalloped too. dk > 9: a clump far inside, in shade
  const puff = (cx, cy, rx, ry, dk, s) => { const LW = 5, LH = 3, X0 = cl(cx - rx - 6), Y0 = cl(cy - ry - 6), w = cl(rx * 2 + 13), h = cl(ry * 2 + 13), T = new Int8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = X0 + i, y = Y0 + j; let row = cl(y / LH), hit = null; for (let q = -1; q <= 0 && !hit; q++) { const R = row + q, off = (R & 1 ? 2.5 : 0) + s % 5, k = cl((x + 0.5 + off) / LW), u = (x + 0.5 + off) / LW - k - 0.5, foot = R * LH + LH + 2.4 * (1 - 4 * u * u); if (y < foot) hit = [(k + 0.5) * LW - off, R * LH + 2, R, k, u, foot - y]; } if (!hit) hit = [x, y, row, 0, 0, 9];
      const [lx0, ly0, R, k, u, up] = hit, nx = (lx0 - cx) / rx, ny = (ly0 - cy) / ry, d = nx * nx + ny * ny, a = rnd(k, R, s); if (d > 1.02 + (a - 0.5) * (ny < -0.6 ? 0.08 : 0.3)) continue; if (dk > 9) { T[j * w + i] = ny < -0.25 ? 3 : 2; continue; }
      const l = lx * nx * 0.62 - ny * 0.95 - dk + (a - 0.5) * 0.5; let t = l > 0.92 ? 7 : l > 0.34 ? 6 : l > -0.34 ? 5 : 4; if (up <= 1 && Math.abs(u) < 0.32 && mod(k + R * 2, t > 4 ? 3 : 4) === 0) t--; T[j * w + i] = t; }
    // the leaves right behind it fall dark, so clump stands off clump
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { if (T[j * w + i] || !(T[j * w + i + 1] || T[j * w + i - 1] || T[(j + 1) * w + i] || T[(j - 1) * w + i])) continue; const X = X0 + i, Y = Y0 + j, q = (Y * W + X) * 4; if (X >= 0 && Y >= 0 && X < W && Y < H && I.data[q + 3]) put(X, Y, LEAF[0]); }
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const t = T[j * w + i]; if (t) put(X0 + i, Y0 + j, LEAF[t - 1]); } };
  const limb = (pts, w0, w1, s, dk = 0) => { const n = 60, q = [], at = (t) => { const f = t * (pts.length - 1), i = Math.min(pts.length - 2, cl(f)), u = f - i, g = (k) => pts[Math.max(0, Math.min(pts.length - 1, k))], cr = (a) => { const [p0, p1, p2, p3] = [g(i - 1)[a], g(i)[a], g(i + 1)[a], g(i + 2)[a]]; return p1 + 0.5 * u * (p2 - p0 + u * (2 * p0 - 5 * p1 + 4 * p2 - p3 + u * (3 * (p1 - p2) + p3 - p0))); }; return [cr(0), cr(1)]; }; for (let i = 0; i <= n; i++) q.push([...at(i / n), w0 + (w1 - w0) * (i / n) ** 0.8]); return { q, s, dk }; };
  // limbs drawn as ONE body: the line runs round all of them together, never where a bough leaves the bole
  const wood = (list) => { const R = [1e9, 1e9, -1e9, -1e9]; for (const { q } of list) for (const p of q) { R[0] = Math.min(R[0], p[0] - p[2] - 2); R[1] = Math.min(R[1], p[1] - p[2] - 2); R[2] = Math.max(R[2], p[0] + p[2] + 2); R[3] = Math.max(R[3], p[1] + p[2] + 2); }
    for (let y = cl(R[1]); y <= R[3]; y++) for (let x = cl(R[0]); x <= R[2]; x++) { let b = 1e9, bi = 0, B = null; for (const l of list) for (let i = 0; i < l.q.length; i++) { const p = l.q[i], d = Math.hypot(x - p[0], y - p[1]) - p[2]; if (d < b) { b = d; bi = i; B = l; } } if (b > 0) continue; const { q, s, dk } = B, p = q[bi], p2 = q[Math.min(q.length - 1, bi + 1)], p1 = q[Math.max(0, bi - 1)], tx = p2[0] - p1[0], ty = p2[1] - p1[1], L = Math.hypot(tx, ty) || 1, o = ((x - p[0]) * -ty + (y - p[1]) * tx) / L / p[2], wx = (x - p[0]) / p[2], wy = (y - p[1]) / p[2];
      // bark: the limb is a sheaf of strands, each of one tone by how it faces the sun, with long dark furrows between them
      const n = Math.max(2, Math.round((q[0][2] * 2) / 5.2)), wob = (lump(bi * 0.22, s * 7, 1.6, 85) - 0.5) * 0.24, f = Math.max(0, Math.min(0.999, (o + 1) / 2 + wob)) * n, k = cl(f), wide = (p[2] * 2) / n, oc = ((k + 0.5) / n) * 2 - 1, lt = (lx * oc * -ty) / L - ((oc * tx) / L) * 0.5 - dk + (rnd(k, s, 87) - 0.5) * 0.3, cut = k > 0 && (f - k) * wide < 1.1 && wide > 2.4 && lump(bi * 0.2 + k * 5, s * 3 + k, 1.7, 88) > 0.4;
      put(x, y, BARK[cut ? (lt > 0.1 ? 1 : 0) : lt > 0.24 ? 3 : lt > -0.42 ? 2 : 1]); } };
  // the low sun's warm edge first, then the line round the whole tree, just outside it: the line stays whole at every hour
  const done = () => { x2.putImageData(I, 0, 0); if (DAY.on) sunRim(c, DAY.side < 0); const J = x2.getImageData(0, 0, W, H), d = J.data, A = (x, y) => (x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 0 ? (I.data[(y * W + x) * 4 + 1] > I.data[(y * W + x) * 4] ? 2 : 1) : 0), E = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!A(x, y)) { const m = Math.max(A(x - 1, y), A(x + 1, y), A(x, y - 1), A(x, y + 1)); if (m) E.push([(y * W + x) * 4, m > 1 ? LEAF[0] : BARK[0]]); } for (const [q, l] of E) { d[q] = l[0]; d[q + 1] = l[1]; d[q + 2] = l[2]; d[q + 3] = 255; } x2.putImageData(J, 0, 0); return c; };
  return { c, put, puff, limb, wood, done };
};

// ---- the tree ---- art px (2 a unit) from the foot: x right, y up. house: the crotch and the crown stand higher, the left side open for the house
const GW = 220, GH = 250, FX = 128, FY = 232, ROOT = 24, PICS = {};
const tree = (house, tier) => {
  const key = `${house ? 1 : 0}${tier}`; if (PICS.id !== DAY.id) { for (const k in PICS) delete PICS[k]; PICS.id = DAY.id; } if (PICS[key]) return PICS[key];
  const lx = DAY.on && DAY.side > 0 ? 1 : -1, P = brushes(GW, GH, lx), o = (p) => [FX + p[0], FY - p[1]], up = house ? 30 : 0, T = (pts, a, b, s, dk) => P.limb(pts.map(o), a, b, s, dk);
  // the crown's middle and reach (px): every clump is shaded by where it sits in the whole crown, so the crown reads as one round body
  const CX = -28, CY = 116 + up, RX = 66, RY = 60, dome = (x, y) => -lx * ((x - CX) / RX) * 0.34 - ((y - CY) / RY) * 0.42, puff = ([x, y, rx, ry, dk = 0]) => P.puff(...o([x, y]), rx, ry, dk * 0.6 + 0.02 + dome(x, y), Math.abs(x) * 7 + y * 3);
  // behind: a few clumps in shade, inside the crown only, so grass shows between the boughs under it
  for (const [x, y, rx, ry] of [[-50, 104, 22, 15], [0, 104, 22, 15], [-28, 132, 38, 30], [-26, 154, 14, 12]]) P.puff(...o([x, y + up]), rx, ry, 10, 3 * Math.abs(x) + y);
  const U = (l) => l.map(([x, y]) => [x, y + (y > 40 ? up : (up * y) / 60)]), w = house ? 13 : 15;
  const rl = house ? 0.55 : 1;   // (the ladder's foot stands clear of the roots)
  P.wood([T([[1, 13], [-1, 26], [-4, 44 + up * 0.6], [-7, 62 + up]], w + 4, w - 1, 1), T([[-11, 16], [-11 - 12 * rl, 5], [-11 - 27 * rl, 0], [-11 - 39 * rl, -3]], 9, 1.6, 2), T([[12, 16], [24, 6], [36, 1], [48, 0]], 9, 1.6, 3), T([[-8, 12], [-12, 0], [-20, -8]], 8, 2, 4), T([[8, 12], [16, -1], [27, -8]], 8, 1.8, 5), T([[2, 12], [4, 2], [1, -7]], 8, 3, 10),
    T(U([[-9, 48], [-26, 68], [-50, 78], [-70, 88]]), 9.5, 3, 6), T(U([[-4, 50], [12, 70], [24, 82], [32, 90]]), 9, 3, 7), T(U([[-9, 54], [-22, 76], [-34, 98]]), 8.5, 5, 8), T(U([[-6, 54], [-5, 78], [-3, 100]]), 8.5, 5, 9)]);
  const front = [[-30, 171, 27, 17], [-58, 152, 25, 17], [0, 158, 26, 17], [-73, 126, 20, 16], [18, 130, 20, 16], [-41, 138, 26, 16, 0.1], [-8, 134, 25, 16, 0.1], [-70, 101, 21, 14, 0.1], [16, 104, 21, 14, 0.1], [-26, 114, 25, 15, 0.2], [-48, 92, 18, 11, 0.3], [2, 100, 15, 10, 0.5], [26, 90, 12, 8, 0.4]];
  const lost = tier > 2 ? [4, 10, 7] : tier > 1 ? [10] : []; front.forEach((q, i) => { if (!lost.includes(i)) puff([q[0], q[1] + up, q[2], q[3], q[4]]); });
  const c = P.done(); if (!house) lantern(c, ...o([-57, 80]), 9); return (PICS[key] = c);
};
// a lantern on a cord: x, y = where the cord is tied (art px), n = the cord's length; painted after the light is laid on, so it glows of itself
const LANT = ["..k..", ".kkk.", "kaoak", "koyok", "kowok", "koyok", "kkkkk", ".kkk."], LC = { k: "#1c1210", a: "#c96a14", o: "#f6a52c", y: "#ffd860", w: "#fff6c8" };
const lantern = (c, x, y, n) => { const k = c.getContext("2d"); k.fillStyle = "#1c1210"; k.fillRect(x, y, 1, n); LANT.forEach((l, j) => [...l].forEach((q, i) => { if (q !== ".") { k.fillStyle = LC[q]; k.fillRect(x - 2 + i, y + n + j, 1, 1); } })); };
const part = (im, y0, y1) => { const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; c.getContext("2d").drawImage(im, 0, y0, im.width, y1 - y0, 0, y0, im.width, y1 - y0); return c; };

// everything added since index i leans kx, ky units a unit of height above z0 (the town's own)
const lean = (S, i, kx, ky, z0 = 0) => { for (let n = i; n < S.objs.length; n++) { const q = S.objs[n], a = kx * q.c + ky * q.s, b = -kx * q.s + ky * q.c, h0 = z0 - q.oz; q.planes = q.planes.map((P) => { const m = P[0] * a + P[1] * b, nz = P[2] - m, L = Math.hypot(P[0], P[1], nz); return [P[0] / L, P[1] / L, nz / L, (P[3] - m * h0) / L, P[4]]; }); q.pts = q.pts.map(([x, y, z]) => [x + kx * (z - z0), y + ky * (z - z0), z]); } };
// a straight timber from a to b (frame g, b above a)
const timber = (S, g, a, b, w, m = BEAM) => { const i = S.objs.length, h = b[2] - a[2]; g.box(a[0], a[1], a[2], w, w, h, m); lean(S, i, (b[0] - a[0]) / h, (b[1] - a[1]) / h, g.z + a[2]); };

// ---- the house ---- one floor, one room, one ladder; its gable end to us, since that shape says "house" at any size (tried and dropped: the long side to us, a round hut)
const FLOOR = 38, DX = -10, DY = 1, DR = 16.5;
// every part is tagged with its rank ("9 rail"): where two parts meet, the line goes on the one of lower rank (finish(), below)
const treeHouse = (S, g, tier) => {
  const Z = FLOOR; S.tag("1 strut");
  for (const [a, b] of [[[-7, 5, Z - 27], [DX - 14, DY + 6]], [[-4, 8, Z - 27], [DX - 5, DY + 14.4]], [[5, 7, Z - 25], [DX + 12, DY + 9]]]) timber(S, g, a, [...b, Z - 1.5], 2);
  S.tag("2 floor"); g.ngon(DX, DY, Z - 2.4, DR, 2.4, 16, { mat: (c) => ["oklog", c.v > 1.4 ? 0.6 : -1.6], top: "okboard", turn: 11 });
  const LX = -19, front = DY + Math.sqrt(DR * DR - (LX - DX) ** 2), n = 14, R = DR - 0.9, foot = front + 2.5, WOOD = { ...BEAM, pal: "oklog", noline: true };
  for (let k = 0; k < n; k++) { const at = (i) => { const a = ((i + 0.5) / n) * 2 * Math.PI; return [DX + Math.sin(a) * R, DY + Math.cos(a) * R]; }, [x, y] = at(k), [x2, y2] = at(k + 1), mx = (x + x2) / 2, my = (y + y2) / 2, gap = (X, Y) => Y > 4 && Math.abs(X - LX) < 4;
    if (y > 2 && !gap(x, y)) { S.tag("8 post"); g.box(x, y, Z, 1.5, 1, 5.4, { ...WOOD, t0: -0.4 }); } if (my > 2 && !gap(mx, my) && !(tier > 1 && k === 2)) { S.tag("9 rail"); g.at(mx, my, Z + 4.4, (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI).box(0, 0, 0, Math.hypot(x2 - x, y2 - y) + 0.4, 1, 1.4, { ...WOOD, t0: 0.6 }); } }
  // the ladder
  S.tag("10 rung"); for (let k = 1; k < 9; k++) if (!(tier > 1 && k === 5)) g.box(LX, foot - (2.5 * k * 4.7) / (Z + 4), k * 4.7 - 1, 5, 0.7, 1.4, { ...WOOD, noline: false, t0: 0.8 });
  S.tag("11 side"); for (const a of [-2.7, 2.7]) timber(S, g, [LX + a, foot, 0], [LX + a, front, Z + 4.6], 1.7, { ...WOOD, noline: false, t0: 0.4 });
  const door = { on: "s", v: 0, w: 4.4, h: 8.4, kind: "door", arch: true, deep: 0.8, frame: 0.8, fpal: "okbeam", pal: "blue" }, win = { v: 3.4, w: 3.4, h: 3.8, kind: "window", deep: 0.6, frame: 0.7, fpal: "okbeam", pane: 1.6, unlit: tier > 2 };
  { const w = 14.5, d = 11, H = 9.6, rise = 10, x = -16.5, y = 3.6, f = g.at(x, y, Z, 90), W = w + 5, D = d + 4, RS = rise * (W / w) * 0.98, hurt = tier > 1 ? [g.ox + x - 6, g.oy + y + 2, g.z + Z + H + 5, 3 + tier] : null;
    S.tag("3 wall"); g.box(x, y, Z, w, d, H, { mat: "okdaub", feat: [{ ...door, u: -2.8 }, { ...win, on: "s", u: 3.6 }] });
    S.tag("4 gable"); f.gable(0, 0, H, d, w, rise, { mat: none, gmat: (c) => (c.v < 1.2 ? ["okbeam", 0.6] : MATS.okboard(c)) });
    S.tag("5 straw"); f.gable(-0.4, 0, H - 1.6, D, W, RS, { mat: "okthatch", len: Math.hypot(RS, W / 2), hurt, gmat: none });
    S.tag("6 verge"); f.gable(D / 2 + 0.1, 0, H - 1.6, 1, W, RS, { mat: "okflat", pal: "okrim", t0: 0, gmat: (c) => (1 - Math.abs(c.u) / (W / 2) - c.v / RS < 0.17 ? ["okrim", 0.6] : null) }); }
};

// a plain bench on the grass, a little way from the roots
const bench = (S, g) => { const f = g.at(-25, 13); S.tag("3 leg"); for (const a of [-4.4, 4.4]) f.box(a, 0, 0, 1.8, 3, 3.4, BEAM); S.tag("4 seat"); f.box(0, 0, 3.4, 13, 3.6, 1.6, { ...BEAM, pal: "oklog", t0: 0.6 }); };

// ---- the whole oak, built, lit and finished ---- one picture: PW x PH art px, the trunk's foot at PX, PY
const PW = 160, PH = 260, PX = 100, PY = 226, WHOLE = {};
const whole = (house, tier) => {
  const key = `${house ? 1 : 0}${tier}`; if (WHOLE.id !== DAY.id) { for (const k in WHOLE) delete WHOLE[k]; WHOLE.id = DAY.id; } if (WHOLE[key]) return WHOLE[key];
  const im = tree(house, tier), x = PX / 2, y = PY / 2, S = scene({ x0: 0, y0: 0, x1: PW / 2, y1: PH / 2, pitch: PITCH }), g = S.at(x, y), was = SURVEY.on;
  S.tag("0 tree"); S.sprite(im, x + (GW / 2 - FX) / 2, y + 1, { sink: GH - FY - 2 }); if (house) treeHouse(S, g, tier); else bench(S, g);
  SURVEY.on = true; let R; try { R = S.render(); } finally { SURVEY.on = was; }
  const k = R.cv.getContext("2d"), I = k.getImageData(0, 0, PW, PH), d = I.data, rank = R.survey.tags.map((t) => parseInt(t.name) || 0), at = (i, j) => (i < 0 || j < 0 || i >= PW || j >= PH || !d[(j * PW + i) * 4 + 3] ? -1 : rank[R.ids[j * PW + i]]), L = [];
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const a = at(i, j); if (a >= 0 && Math.max(at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)) > a) L.push((j * PW + i) * 4); }
  for (const q of L) for (let m = 0; m < 3; m++) d[q + m] = Math.round(Math.min(70, d[q + m] * 0.36)); k.putImageData(I, 0, 0); return (WHOLE[key] = R.cv);
};

export const OAK_BOX = { plain: { x0: -48, x1: 26, y0: -95, y1: 10, crown: [-48, -95, 20, -40], ground: [-32, -7, 25, 10] }, house: { x0: -48, x1: 26, y0: -111, y1: 12, crown: [-48, -111, 20, -54], ground: [-27, -7, 25, 12] } };
export const watchOak = (S, { x, y, z = 0, house = false, tier = 0 }) => {
  const was = S.tag(house ? "oakHouse" : "watchOak", house ? "the oak with its house, one picture" : "a tree and nothing in it"), im = whole(house, tier), g = S.at(x, y, 0, z), f = Math.round(z * CS * 2), card = (pic, a) => S.sprite(pic, x + (PW / 2 - PX) / 2, y + a, { sink: PH - PY - 2 * a - f });
  card(part(im, 0, PY - ROOT), 1); card(part(im, PY - ROOT, PH), 13);
  // its shade on the grass, on the side away from the sun: one hard step
  const s = DAY.on ? DAY.side : -1; for (const [a, b, q] of [[0, 0, 22], [-16, 3, 13], [13, 6, 14], [-4, 13, 13], [4, -12, 14]]) g.ball(a - 10 - s * 9, b + 2, 2.6, q, q * 0.9, 0.6, { mat: none });
  S.tag(was); const u = y - z * CS;
  return { lamps: house ? (tier > 2 ? [] : [[x - 13, u - 28]]) : [[x - 28.5, u - 33.5]], burn: house && tier > 1 ? [[x - 21, u - 38]] : [], leaves: [x - 14, u - (house ? 74 : 60)] };
};
