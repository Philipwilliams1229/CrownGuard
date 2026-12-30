// The Iron overhaul's PLACE PIECES (builder P): the camp, the stockade and the ruins, ported from the approved concept
// painters (concept/ovi5-places.js: nothing in src/ imports concept/, so the pieces are COPIED here by script, not
// re-imagined). tent, standard, cauldron, rack, crates, washLine, forge, pavilion, fletch bench, shield trestle,
// palisade, timber tower, gateway, stakes, brazier post, heather and round 5's masonry: watchtower / wallStub.
// Every piece is sculpted under the sun's WEST twin (K.SUNM.twin stays true); places.js flips it under an eastern sun.
// Bakes are memoised per sun (`mm` keys on DAY.id) and dropped, canvases handed back, on onBoard.
import { mat, flat } from "../../pix/pix.js";
import { DAY, onBoard } from "../../../data/sun.js";
import { lampPost, sprite, spriteL, rockMass, bottoms, silhouette, rng, hash, lerp, M, V, tufts, collar, worn, haystack, woodpile } from "../decor-kit.js";
import { releaseDeep } from "../../release.js";
const F_FRONT = [0, 0.18, 0.98], F_WEST = [-0.85, 0, 0.53], F_EAST = [0.85, 0.05, 0.52], F_TOP = [-0.12, -0.55, 0.83], F_ROOF = [-0.08, -0.32, 0.94];
let MODE = "noon";
const memo = new Map();
const mm = (key, fn) => { const k = key + "|" + DAY.id; let v = memo.get(k); if (!v) { v = fn(); memo.set(k, v); } return v; };
class SP {
  constructor(p, k) { this.p = p; this.k = k; }
  part() { this.p.part(); return this; }
  poly(pts, m, z, o) { this.p.poly(pts.map(([x, y]) => [x * this.k, y * this.k]), m, z, o); return this; }
  rect(x, y, w, h, m, z, o) { this.p.rect(x * this.k, y * this.k, w * this.k, h * this.k, m, z, o); return this; }
  line(ax, ay, bx, by, m, z, o) { this.p.line(ax * this.k, ay * this.k, bx * this.k, by * this.k, m, z, o); return this; }
  capsule(ax, ay, ra, bx, by, rb, m, z, o) { const k = this.k; this.p.capsule(ax * k, ay * k, ra * k, bx * k, by * k, rb * k, m, z, o); return this; }
  ellipse(cx, cy, rx, ry, m, z, o) { const k = this.k; this.p.ellipse(cx * k, cy * k, rx * k, ry * k, m, z, o); return this; }
  dot(x, y, m, z, o) { this.p.dot(x * this.k, y * this.k, m, z, o); return this; }
  toneLine(ax, ay, bx, by, d) { const k = this.k; this.p.toneLine(ax * k, ay * k, bx * k, by * k, d); return this; }
  tone(x, y, d) { this.p.tone(x * this.k, y * this.k, d); return this; }
}
const mk = (k, w, h, build, oy = 4) => spriteL(Math.ceil(w * k), Math.ceil(h * k), (px, Lt) => build(new SP(px, k), { win: (x, y, ww, hh) => Lt.win(Math.round(x * k), Math.round(y * k), Math.round(ww * k), Math.round(hh * k)), lamp: (x, y, r, c) => Lt.lamp(x * k, y * k, (r ?? 22) * k, c), paint: (x, y, c) => Lt.paint(Math.round(x * k), Math.round(y * k), c) }), oy * k);
const mkp = (k, w, h, build, oy = 4) => sprite(Math.ceil(w * k), Math.ceil(h * k), (px) => build(new SP(px, k)), oy * k);
const I = {
  ox: mat("#8e3030", { contrast: 1.15 }), oxD: mat("#5c1c24", { contrast: 1.1 }), oxL: mat("#b04a42"),
  can: mat("#d6ccb0", { contrast: 0.9 }), canD: mat("#b4a888", { contrast: 0.9 }), canG: mat("#9fa688", { contrast: 0.9 }), canB: mat("#a08c68", { contrast: 0.9 }), canR: mat("#b88a6a", { contrast: 0.9 }),
  steel: mat("#7c8494", { contrast: 1.1 }), steelD: mat("#4c5262", { contrast: 1.1 }), rust: mat("#8a5a3a", { contrast: 1.1 }), brass: mat("#c09a44", { contrast: 1.1 }),
  ash: mat("#9496a0", { contrast: 1.2 }), ashD: mat("#6a6c78", { contrast: 1.2 }), ashL: mat("#b4b6c0", { contrast: 1.1 }),
  coal: flat("#2a2024"), hot: flat("#e0602a", { emis: true }), slate: mat("#5c606c", { contrast: 1.0 }), slateD: mat("#454952", { contrast: 1.0 }),
  mud: mat("#5a4632", { contrast: 0.9 }), oxS: mat("#662323", { contrast: 1.15 }), oxLS: mat("#7e352f"), purple: mat("#8a5a8a"), purpleD: mat("#64426c"), purpleL: flat("#b883b0"), bracken: mat("#946238"), water: flat("#3a4a58"),
};
const pennant = (px, x, y, t, len = 11, col = I.ox, z = 4) => {
  const pts = [], pts2 = [];
  for (let i = 0; i <= 4; i++) { const u = i / 4, w = Math.sin(t - u * 3.2) * 1.6 * u; pts.push([x + u * len, y + w]); pts2.push([x + u * len * 0.98, y + 5 * (1 - u * 0.7) + w]); }
  px.part().poly([...pts, ...pts2.reverse()], col, z, { n: F_FRONT });
};
const cloth = (px, x, y, w, h, t, col, z, amp = 1.6, ph = 0) => {
  const top = [], bot = [];
  for (let i = 0; i <= 6; i++) { const u = i / 6, o = Math.sin(t - u * 3.4 + ph) * amp * u; top.push([x + u * w + o * 0.3, y + o]); bot.push([x + u * w + o * 0.3, y + h + o * 1.15]); }
  px.part().poly([...top, ...bot.reverse()], col, z, { n: F_FRONT });
};
export const tent = (w, h, o = {}) => mm(`tent|${w}|${h}|${JSON.stringify(o)}`, () => mk(2.7, w + 34, h + 34, (px, Lt) => {
  const R = rng(o.seed ?? 3), c1 = o.c1 ?? I.can, c2 = o.c2 ?? I.ox, L = -w / 2, Rr = w / 2, d = w * 0.34, half = (u) => Rr * (1 - u / h);
  const sag = o.torn ? 0.55 : 1;
  const vx = d * 0.85, vy = -d * 0.42;
  px.part().poly([[0, -h * sag], [Rr, 0], [Rr + vx, vy], [vx, -h * sag + vy]], o.sideC ?? c1, 1.5, { n: F_EAST });
  px.part().line(0, -h * sag, vx, -h * sag + vy, V.woodD, 1.6);
  px.part().poly([[L, 0], [0, -h * sag], [Rr, 0]], c1, 2, { n: F_FRONT, round: 0.3 });
  px.part().poly([[Rr, 0], [Rr + vx, vy], [Rr + vx - 1, vy + 1.2], [Rr - 1, 1]], I.canD, 1.6);
  if (o.stripe !== false && !o.torn) { const u0 = h * 0.46, u1 = h * 0.6; px.part().poly([[-half(u0), -u0], [half(u0), -u0], [half(u1), -u1], [-half(u1), -u1]], c2, 2.2, { n: F_FRONT }); }
  if (o.torn) {
    px.part().poly([[-w * 0.22, -h * 0.5], [w * 0.1, -h * 0.55], [w * 0.28, -h * 0.1], [-w * 0.1, -h * 0.05]], V.hole, 2.3);
    px.part().capsule(w * 0.35, 0, 0.9, -w * 0.15, -h * 0.9, 0.8, V.woodD, 2.6, { limb: false });
  } else {
    px.part().poly([[-3.5, 0], [0, -h * 0.72], [3.5, 0]], V.hole, 2.2);
    if (o.lit) { px.part().poly([[-2.4, 0], [0, -h * 0.5], [2.4, 0]], V.lampD, 2.25); Lt.lamp(0, -3, 20, "#ffb24a"); }
    px.part().poly([[-3.5, 0], [-6, 0], [-1.5, -h * 0.55], [-2.5, -h * 0.3]], c1, 2.4, { n: F_WEST }); px.part().poly([[3.5, 0], [6, 0], [1.5, -h * 0.55], [2.5, -h * 0.3]], c1, 2.4, { n: F_EAST });
  }
  for (let k = 0; k < (o.patches ?? 0); k++) { const u = h * (0.15 + R() * 0.45), x = (R() - 0.5) * half(u) * 1.2; px.part().rect(x - 1.5, -u - 1.5, 3, 2.2, k % 2 ? I.canD : I.canB, 2.5, { n: F_FRONT }); px.toneLine(x - 1.5, -u - 0.5, x + 1, -u - 0.5, -1); }
  px.part().line(0, -h * sag, 0, -h * sag - 4, V.woodD, 3);
  if (o.pennant !== false && !o.torn) pennant(px, 0.5, -h - 3.5, o.t ?? 0, 9, o.flag ?? I.ox);
  for (const x of [L - 5, Rr + vx + 5]) { px.part().line(x < 0 ? L + 1 : Rr + vx - 1, vy < 0 && x > 0 ? vy + 1 : -1, x, 1.5, I.canD, 3); px.part().line(x, 2.5, x, 0.2, V.peg, 3.1); }
  for (let x = L; x < Rr; x += 1) px.tone(x, -0.5, -1);
  if (o.moss) for (let k = 0; k < 7; k++) px.ellipse((R() - 0.5) * w, -R() * h * 0.5 - 1, 2 + R() * 2, 1 + R(), I.canG, 2.6, { wrap: true });
  tufts(px, L - 2, Rr + vx + 2, 0, R, 0.5, 3.3, { every: 3, front: 0.6 });
}, 6));
export const pavilion = (w, h, o = {}) => mm(`pav|${w}|${h}|${JSON.stringify(o)}`, () => mk(2.3, w + 44, h + 44, (px, Lt) => {
  const c1 = o.c1 ?? I.can, c2 = o.c2 ?? I.ox, L = -w / 2, Rr = w / 2, wh = h * 0.4, vx = w * 0.24, vy = -w * 0.12, sh = I.oxS;
  // the east side: a shaded wall with its skirt, the roof slope in shade, a ridge pole running back
  px.part().poly([[Rr, 0], [Rr + vx, vy], [Rr + vx, vy - wh], [Rr, -wh]], I.canD, 1.5, { n: F_EAST });
  px.part().poly([[Rr, 0], [Rr + vx, vy], [Rr + vx, vy - wh * 0.2], [Rr, -wh * 0.2]], I.oxS, 1.55, { n: F_EAST });
  px.part().poly([[0, -h], [Rr + 4, -wh], [Rr + 4 + vx, vy - wh], [vx, vy - h]], sh, 1.8, { n: F_EAST });
  for (const t of [0.25, 0.5, 0.75]) { const a = [vx * t, -h + (vy) * t], b = [Rr + 4 + vx * t, -wh + vy * t]; px.part().poly([a, b, [b[0] + 1.5, b[1]], [a[0] + 1.5, a[1]]], I.oxLS, 1.85); }
  px.part().line(0, -h, vx, vy - h, I.brass, 1.9); px.part().line(Rr + 4, -wh, Rr + 4 + vx, vy - wh, I.brass, 1.9);
  for (let k = 1; k < 4; k++) { const t = k / 4; px.toneLine(Rr + 4 - (Rr + 4) * t + vx * 0 + 0, -wh - (h - wh) * t, Rr + 4 - (Rr + 4) * t + vx, vy - wh - (h - wh) * t, -1); }
  // the front wall: seams, a skirt, a brass trim, shading toward the east
  px.part().poly([[L, 0], [Rr, 0], [Rr, -wh], [L, -wh]], c1, 2, { n: F_FRONT });
  for (let x = L + w / 6; x < Rr - 1; x += w / 6) px.toneLine(x, -wh * 0.2, x, -wh + 3, -1);
  px.part().poly([[Rr - w * 0.12, 0], [Rr, 0], [Rr, -wh], [Rr - w * 0.12, -wh]], I.canD, 2.05, { n: F_EAST });
  px.part().poly([[L, 0], [Rr, 0], [Rr, -wh * 0.2], [L, -wh * 0.2]], c2, 2.1); px.part().line(L, -wh * 0.2, Rr, -wh * 0.2, I.brass, 2.15);
  // the door: tied-back flaps, a lit inside
  px.part().poly([[-5, 0], [5, 0], [4.2, -wh * 0.86], [-4.2, -wh * 0.86]], V.hole, 2.3);
  if (o.lit !== false) { px.part().poly([[-3.4, 0], [3.4, 0], [2.8, -wh * 0.72], [-2.8, -wh * 0.72]], V.lampD, 2.35); Lt.lamp(0, -4, 26, "#ffb24a"); }
  px.part().poly([[-5, 0], [-10, 0], [-7.5, -wh * 0.82], [-4.2, -wh * 0.86]], c1, 2.4, { n: F_WEST }); px.part().poly([[5, 0], [10, 0], [7.5, -wh * 0.82], [4.2, -wh * 0.86]], I.canD, 2.4, { n: F_EAST });
  for (const x of [-6.5, 6.5]) px.dot(x, -wh * 0.5, I.brass, 2.6);
  // the valance: a scalloped band under the eave, oxblood and brass in turn
  for (let x = L, k = 0; x < Rr; x += 4.6, k++) px.part().poly([[x, -wh], [x + 4.6, -wh], [x + 2.3, -wh + 4]], k % 2 ? I.brass : c2, 2.6);
  // the roof: gores of two reds, brass edges and ribs, a finial and a pennant
  px.part().poly([[L - 4, -wh], [Rr + 4, -wh], [0, -h]], c2, 3, { n: F_ROOF, round: 0.7 });
  for (let k = 0; k < 8; k += 2) px.part().poly([[lerp(L - 4, Rr + 4, k / 8), -wh], [lerp(L - 4, Rr + 4, (k + 1) / 8), -wh], [0, -h]], I.oxL, 3.05);
  px.part().line(L - 4, -wh, 0, -h, I.brass, 3.2); px.part().line(Rr + 4, -wh, 0, -h, I.brass, 3.2); px.part().line(L - 4, -wh, Rr + 4, -wh, I.brass, 3.2);
  px.part().poly([[L - 4, -wh], [Rr + 4, -wh], [Rr + 4, -wh + 1.4], [L - 4, -wh + 1.4]], I.oxD, 3.1);   // the eave's shade on the valance
  px.part().ellipse(0, -h - 1, 1.6, 1.6, I.brass, 3.4, { round: 0.9 }); px.part().line(0, -h - 2, 0, -h - 12, V.woodD, 4); pennant(px, 0.5, -h - 12, o.t ?? 0, 12, o.flag ?? I.ox);
  // corner poles, guy ropes and pegs
  for (const x of [L, Rr]) px.part().capsule(x, 0.5, 1.1, x, -wh - 1.5, 1, V.woodD, 2.7);
  for (const [x0, y0, x1] of [[L - 4, -wh, L - 14], [Rr + 4, -wh, Rr + 16], [L + 2, -wh, L - 8], [Rr + 4 + vx, vy - wh, Rr + vx + 14]]) { const y1 = y0 === vy - wh ? vy + 2 : 2; px.part().line(x0, y0, x1, y1, I.canB, 3.3); px.part().line(x1, y1 + 1, x1, y1 - 1.5, V.peg, 3.4); }
  tufts(px, L - 4, Rr + vx + 4, 0.5, rng(9), 1, 3.6, { every: 3, front: 0.6 });
}, 5));
export const standard = (t, o = {}) => mm(`std|${Math.round(t * 8)}|${JSON.stringify(o)}`, () => mkp(2.0, 34, (o.h ?? 34) + 16, (px) => {
  const h = o.h ?? 34, R = rng(o.seed ?? 5), lean = o.lean ?? 0, col = o.col ?? I.ox;
  px.part().capsule(0, 0.5, 1.2, lean, -h, 1, V.woodD, 2);
  px.part().ellipse(0, -0.3, 3, 1.4, V.rubble, 1.8, { round: 0.7 });
  px.part().ellipse(lean, -h - 1.5, 1.4, 1.4, I.brass, 2.5, { round: 0.9 });
  if (o.torn) { px.part().poly([[lean + 1, -h + 2], [lean + 6, -h + 3], [lean + 3, -h + 10], [lean + 5, -h + 14], [lean + 1, -h + 11]], col, 2.6, { n: F_FRONT }); return; }
  px.part().line(lean, -h + 2, lean + 11, -h + 2, V.woodD, 2.4);
  cloth(px, lean + 1, -h + 3, 10, 15, t, col, 2.6, o.amp ?? 1.7, o.ph ?? 0);
  px.part().poly([[lean + 2.5, -h + 7], [lean + 6, -h + 11], [lean + 9.5, -h + 7], [lean + 9.5, -h + 9], [lean + 6, -h + 13], [lean + 2.5, -h + 9]], I.steel, 2.8, { n: F_FRONT });
  tufts(px, -3, 3, 0, R, 0.5, 3.2, { every: 3 });
}, 3));
export const brazierPost = (h = 18) => mm(`brp|${h}`, () => mk(2.2, 24, h + 16, (px, Lt) => {
  px.part().capsule(0, 0.5, 1.2, 0, -h, 1, I.steelD, 2); px.part().ellipse(0, -0.3, 3.4, 1.6, V.rubble, 1.8, { round: 0.7 });
  px.part().poly([[-5, -h - 1], [5, -h - 1], [3, -h + 3], [-3, -h + 3]], I.steelD, 2.4, { n: F_FRONT });
  px.part().ellipse(0, -h - 1, 5, 1.6, I.coal, 2.5); for (const x of [-3, 0, 3]) px.dot(x, -h - 1, I.hot, 2.6);
  for (const x of [-4, 4]) px.part().line(x, -h + 3, x * 0.6, -h + 6, I.steelD, 2.2);
  Lt.lamp(0, -h - 3, 34, "#ff9a3a");
}, 3));
export const cauldron = (o = {}) => mm(`caul|${JSON.stringify(o)}`, () => mk(2.1, 44, 40, (px, Lt) => {
  const R = rng(o.seed ?? 4);
  for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.28; px.part().ellipse(Math.cos(a) * 7.5, -2 + Math.sin(a) * 3, 2.2, 1.6, V.rubble, 1 + Math.sin(a), { round: 0.9 }); }
  for (const [x, lx] of [[-9, -2], [9, 2], [0, 0]]) px.part().capsule(x, x === 0 ? 1 : 0, 1, lx * 0.2, -22, 0.8, V.woodD, x === 0 ? 3 : 2);
  px.part().line(0, -22, 0, -16, I.steelD, 3.1);
  if (!o.cold) { px.part().ellipse(0, -13, 5, 4.2, I.steelD, 3.2, { round: 0.9 }); px.part().ellipse(0, -16, 4.6, 1.4, I.coal, 3.3); px.part().ellipse(0, -16.2, 3.6, 0.9, o.broth ?? V.fire, 3.35); }
  else { px.part().ellipse(5, -3, 4.5, 3.6, I.rust, 3.2, { round: 0.9 }); px.part().ellipse(5, -5.5, 4, 1.2, I.coal, 3.3); }
  for (const [x, y] of o.logs ?? [[-12, 1], [12, 2]]) { px.part().capsule(x - 3, y, 1.8, x + 3, y, 1.8, V.wood, 4, { round: 0.9 }); px.dot(x + 3, y, V.woodL, 4.1); }
  for (let k = 0; k < 3; k++) px.part().capsule(-4 + k * 3, -2, 1.1, -1 + k, -5, 0.9, V.woodD, 1.5);
  tufts(px, -14, 14, 0.5, R, 1.5, 4.2, { every: 3.5, front: 0.5 });
  if (!o.cold) Lt.lamp(0, -4, 36, "#ff9a3a"); else Lt.lamp(0, -3, 12, "#ff7a2a");
}, 4));
export const stakes = (len, o = {}) => mm(`stk|${len}|${JSON.stringify(o)}`, () => mkp(1.8, len + 16, 24, (px) => {
  const R = rng(o.seed ?? 6), n = Math.floor(len / (o.gap ?? 4)), x0 = -len / 2;
  for (let k = 0; k <= n; k++) {
    if (o.gone && R() > 0.6) continue;
    const x = x0 + k * (o.gap ?? 4) + (R() - 0.5) * (o.wob ?? 0.6), hh = (o.h ?? 10) * (1 - (o.ragged ?? 0) * R()), lean = (R() - 0.5) * (o.lean ?? 0.6) * 2 + (o.slope ?? 0) * (k - n / 2) * 0.2;
    px.part().poly([[x - 1.1, 0], [x + 1.1, 0], [x + 1.1 + lean, -hh + 3], [x + lean, -hh - 0.5], [x - 1.1 + lean, -hh + 3]], V.wood, 2 + (k % 2) * 0.01, { n: F_FRONT, round: 0.5 });
    px.toneLine(x - 0.5, -1, x - 0.5 + lean, -hh + 3, 1);
  }
  px.part().line(x0, -(o.h ?? 10) * 0.45, x0 + n * (o.gap ?? 4), -(o.h ?? 10) * 0.45 + 0.5, I.canD, 3);
  tufts(px, x0 - 2, x0 + n * (o.gap ?? 4) + 2, 0.5, R, 0.5, 3.4, { every: 3, front: 0.6, h0: 1, h: 2 });
}, 4));
export const rack = (o = {}) => mm(`rack|${JSON.stringify(o)}`, () => mkp(2.2, 34, 40, (px) => {
  const R = rng(o.seed ?? 7), n = o.n ?? 7;
  px.part().capsule(-9, 0, 1.1, -7, -9, 1, V.woodD, 2); px.part().capsule(9, 0, 1.1, 7, -9, 1, V.woodD, 2); px.part().line(-8, -7, 8, -7, V.wood, 2.2);
  for (let k = 0; k < n; k++) {
    const x = -8 + k * (16 / (n - 1)), tx = (k - (n - 1) / 2) * 1.7 + (o.fall ? (R() - 0.5) * 6 : 0), top = -24 - R() * 3 * (o.fall ? 3 : 1);
    px.part().line(x, -3, tx, top, V.woodL, 3 + (k % 2) * 0.01); px.part().poly([[tx - 1, top], [tx + 1, top], [tx, top - 3]], o.rust ? I.rust : I.steel, 3.2);
  }
  if (!o.fall) { px.part().ellipse(-7, -3.5, 3.5, 3.6, I.ox, 3.4, { round: 0.9 }); px.part().ellipse(-7, -3.5, 1, 1, I.brass, 3.5); px.part().ellipse(7, -3.5, 3.5, 3.6, I.steel, 3.4, { round: 0.9 }); }
  tufts(px, -11, 11, 0.5, R, 1, 3.8, { every: 3 });
}, 3));
export const crates = (o = {}) => mm(`crates|${JSON.stringify(o)}`, () => mkp(2.2, 40, 30, (px) => {
  const R = rng(o.seed ?? 9);
  const crate = (x, y, w, h, z) => { px.part().rect(x - w / 2, y - h, w, h, V.wood, z, { n: F_FRONT }); px.part().poly([[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 - 1.5, y - h - 2.5], [x - w / 2 + 1.5, y - h - 2.5]], V.woodL, z + 0.01, { n: F_TOP }); px.toneLine(x - w / 2, y - h / 2, x + w / 2 - 1, y - h / 2, -1); };
  const barrel = (x, y, z) => { px.part().ellipse(x, y - 4, 3.6, 4.6, V.wood, z, { round: 0.9 }); px.part().ellipse(x, y - 8.2, 3.2, 1.2, V.woodL, z + 0.01); px.toneLine(x - 3, y - 5.5, x + 3, y - 5.5, -1); px.toneLine(x - 3, y - 2.5, x + 3, y - 2.5, -1); };
  crate(-8, 0, 10, 8, 2); crate(4, 0, 9, 7, 2); barrel(14, 1, 2.2); crate(-6, -8, 8, 6, 2.5); if (o.sacks !== false) { px.part().ellipse(-14, -2, 4, 2.8, I.canB, 2.1, { round: 0.9 }); px.part().ellipse(-12, -5, 3.6, 2.6, I.can, 2.2, { round: 0.9 }); }
  if (o.broken) px.part().capsule(6, -7, 1, 12, -2, 1, V.woodD, 3);
  tufts(px, -17, 17, 0.5, R, 1, 3.4, { every: 3 });
}, 3));
export const washLine = (t) => mm(`wash|${Math.round(t * 8)}`, () => mkp(1.9, 60, 34, (px) => {
  px.part().capsule(-24, 0, 1, -24, -22, 0.9, V.woodD, 2); px.part().capsule(24, 0, 1, 24, -22, 0.9, V.woodD, 2); px.part().line(-24, -21, 24, -19, I.canD, 2.2);
  [[-16, I.can, 9, 12], [-4, I.canB, 7, 10], [7, I.ox, 8, 9], [18, I.can, 7, 11]].forEach(([x, c, w, h], i) => cloth(px, x, -20, w, h, t * 1 + i * 1.1, c, 2.4, 1.2));
}, 3));
export const forge = (o = {}) => mm(`forge|${JSON.stringify(o)}`, () => mk(2.4, 56, 56, (px, Lt) => {
  const R = rng(o.seed ?? 8);
  px.part().rect(-13, -14, 26, 14, V.mason, 1.6, { n: F_FRONT }); for (let y = -12, k = 0; y < 0; y += 3, k++) { px.toneLine(-13, y, 12, y, -1); for (let x = -12 + (k % 2) * 3; x < 12; x += 6) px.toneLine(x, y, x, y + 2, -1); }
  px.part().rect(-5, -11, 10, 7, I.coal, 2, { n: F_FRONT }); if (!o.cold) { for (const [x, y] of [[-3, -5], [0, -6], [3, -5], [-1.5, -7.5], [1.5, -8]]) px.dot(x, y, I.hot, 2.3); Lt.lamp(0, -7, 28, "#ff7a2a"); } else for (const x of [-2, 2]) px.dot(x, -5, I.ashD, 2.3);
  for (const x of [-16, 16]) px.part().capsule(x, 0, 1.3, x, -26, 1.2, V.woodD, 2.5);
  px.part().poly([[-19, -26], [19, -26], [17, -32], [-17, -32]], o.roof ?? I.slate, 3, { n: F_ROOF }); px.part().poly([[-19, -26], [19, -26], [19, -28], [-19, -28]], (o.roof ?? I.slate) === I.slate ? I.slateD : V.woodD, 3.05, { n: F_FRONT });
  for (let x = -17; x < 17; x += 4) px.toneLine(x, -31, x + 1, -27, -1);
  px.part().poly([[-9, -14], [-9, -26], [-6, -26], [-6, -14]], I.ashD, 2.2);   // chimney throat
  px.part().rect(-8, -34, 5, 8, V.chim, 3.1, { n: F_FRONT });
  px.part().poly([[8, -2], [15, -2], [14, -5], [9, -5]], I.steelD, 3.5, { n: F_TOP }); px.part().rect(10, -2, 3, 2, I.steelD, 3.4);
  px.part().ellipse(-10, -1.5, 3.2, 2, V.woodL, 3.6, { round: 0.9 }); px.part().line(-14, -4, -12, -8, I.steel, 3.7);
  tufts(px, -18, 18, 0.5, R, 1, 4, { every: 3 });
}, 4));
export const heather = (n = 8, seed = 3, bracken = false) => mm(`hth|${n}|${seed}|${bracken}`, () => mkp(1.5, n * 4 + 20, 24, (px) => {
  const R = rng(seed);
  for (let k = 0; k < n; k++) {
    const x = (R() - 0.5) * n * 3.6, y = -R() * 3, s = 2 + R() * 2.2;
    if (bracken && k % 3 === 0) { for (let f = 0; f < 5; f++) { const a = -0.9 + f * 0.45; px.part().line(x, y, x + Math.sin(a) * s * 2.6, y - Math.cos(a) * s * 2.2 - 1, f % 2 ? I.bracken : I.rust, 2 + y * 0.01); } }
    else { px.part().ellipse(x, y - s * 0.5, s, s * 0.7, k % 2 ? I.purpleD : I.purple, 2 + y * 0.01, { round: 0.9 }); px.dot(x + (R() - 0.5) * s, y - s * 0.95, I.purpleL, 2.5); }
  }
}, 3));
export const palisade = (len, o = {}) => mm(`pal|${len}|${JSON.stringify(o)}`, () => mkp(1.9, len + 16, 44, (px) => {
  const R = rng(o.seed ?? 91), x0 = -len / 2, H = o.h ?? 26;
  for (let row = 0; row < 2; row++) for (let x = x0 + (row ? 1.6 : 0); x <= x0 + len; x += 3.2) {
    const hh = H * (row ? 1.12 : 1) * (0.92 + R() * 0.16), y0 = row ? -4 : 0, lean = (R() - 0.5) * 0.8;
    px.part().poly([[x - 1.6, y0], [x + 1.6, y0], [x + 1.6 + lean, -hh + 4], [x + lean, -hh - 0.5], [x - 1.6 + lean, -hh + 4]], row ? V.woodD : V.wood, 2 - row * 0.5 + (x % 2) * 0.01, { n: F_FRONT, round: 0.4 });
    if (!row) px.toneLine(x - 0.8, -1, x - 0.8 + lean, -hh + 4, 1);
  }
  px.part().line(x0, -H * 0.35, x0 + len, -H * 0.35, I.canD, 3); px.part().line(x0, -H * 0.7, x0 + len, -H * 0.7, I.canD, 3);
  tufts(px, x0 - 2, x0 + len + 2, 0.5, R, 1, 4, { every: 3, front: 0.6 });
}, 4));
export const timberTower = (h = 34, o = {}) => mm(`tt|${h}|${JSON.stringify(o)}`, () => mk(2.3, 56, h + 40, (px, Lt) => {
  const R = rng(o.seed ?? 93);
  for (const [x, w] of [[-10, 1.6], [10, 1.6]]) px.part().capsule(x, 0, w, x * 0.8, -h, w * 0.9, V.woodD, 2.1);
  for (const x of [-7, 7]) px.part().capsule(x, -4, 1.2, x * 0.8, -h, 1.1, V.woodD, 1.5);
  px.part().line(-10, -2, 8, -h * 0.5, V.wood, 2.3); px.part().line(10, -2, -8, -h * 0.5, V.wood, 2.3); px.part().line(-8, -h * 0.5, 8, -h, V.wood, 2.3); px.part().line(8, -h * 0.5, -8, -h, V.wood, 2.3);
  px.part().rect(-12, -h - 2, 24, 3, V.wood, 3, { n: F_FRONT }); px.part().poly([[-12, -h - 2], [12, -h - 2], [15, -h - 5], [-9, -h - 5]], V.woodL, 3.05, { n: F_TOP });
  for (let x = -11; x <= 11; x += 3.2) px.part().poly([[x - 1.2, -h - 2], [x + 1.2, -h - 2], [x + 1.2, -h - 11], [x, -h - 13], [x - 1.2, -h - 11]], V.woodD, 3.1);
  if (o.fire) { px.part().poly([[-6, -h - 2], [6, -h - 2], [4.5, -h - 6], [-4.5, -h - 6]], I.steelD, 3.4); px.part().ellipse(0, -h - 6, 4.5, 1.2, I.coal, 3.5); Lt.lamp(0, -h - 9, 56, "#ff8a2a"); }
  else { px.part().poly([[-14, -h - 11], [14, -h - 11], [0, -h - 24]], V.thatchD, 3.2, { n: F_ROOF }); px.part().rect(-12, -h - 12, 24, 2, V.woodD, 3.25); Lt.lamp(7, -h - 7, 24, "#ffb24a"); px.dot(7, -h - 7, V.lamp, 3.4); }
  tufts(px, -13, 13, 0.5, R, 1, 4, { every: 3 });
}, 4));
export const gateway = (o = {}) => mm(`gw|${JSON.stringify(o)}`, () => mk(2.3, 50, 56, (px, Lt) => {
  for (const x of [-10, 10]) px.part().capsule(x, 0, 1.8, x, -28, 1.6, V.woodD, 2);
  px.part().rect(-13, -33, 26, 5, V.wood, 2.2, { n: F_FRONT }); px.toneLine(-12, -31, 12, -31, -1);
  px.part().poly([[-8, 0], [8, 0], [8, -26], [-8, -26]], V.hole, 1.8);
  px.part().line(0, -28, 0, -23, I.steelD, 2.5); px.part().rect(-1.5, -23, 3, 4, V.pane, 2.6); Lt.lamp(0, -21, 30, "#ffb24a");
  cloth(px, 11, -42, 10, 12, o.t ?? 0, I.ox, 2.6, 1.6); px.part().line(10, -44, 10, -26, V.woodD, 2.5);
  tufts(px, -12, 12, 0.5, rng(4), 1, 3, { every: 3 });
}, 3));
export const shieldTrestle = () => mm("shtr", () => mkp(1.9, 40, 34, (px) => {
  for (const x of [-9, 9]) px.part().capsule(x, 0, 1.2, x * 0.6, -10, 1, V.woodD, 2);
  px.part().rect(-11, -11, 22, 2, V.wood, 2.2, { n: F_FRONT });
  px.part().ellipse(-3, -17, 8, 7, I.oxD, 2.5, { round: 0.9 }); px.part().ellipse(-3, -17, 6.4, 5.6, I.ox, 2.6, { round: 0.9 }); px.part().ellipse(-3, -17, 2, 2, I.brass, 2.7, { round: 0.9 });
  px.part().ellipse(9, -13, 4, 3.4, V.woodL, 2.5, { round: 0.9 });
}, 3));
export const fletchBench = () => mm("flb", () => mkp(1.9, 40, 34, (px) => {
  for (const x of [-9, 9]) px.part().capsule(x, 0, 1.2, x, -9, 1, V.woodD, 2);
  px.part().rect(-12, -11, 24, 2.4, V.wood, 2.2, { n: F_FRONT });
  for (let k = 0; k < 6; k++) px.part().line(-9 + k * 1.2, -12, -5 + k * 1.4, -22, V.woodL, 2.4 + k * 0.01);
  px.part().poly([[3, -12], [10, -12], [10, -14.5], [3, -14.5]], I.canB, 2.5);
  for (let k = 0; k < 3; k++) px.dot(5 + k * 2, -13.3, I.ox, 2.6);
}, 3));
const STEP_H = 4, WT = 3.5, PLINTH = 2.8;
const breakRuns = (seed, W, h, o = {}) => {   // [startT, height] runs: the wall falls in steps of STEP_H, runs 4-10 long
  const R = rng(seed), runs = [[-99, h]]; let s = W * (o.from ?? 0.32), cur = h;
  while (s < W + 30 && cur > (o.min ?? 5)) { cur = Math.max(o.min ?? 5, cur - STEP_H * (o.big ? 1 + Math.floor(R() * 2.4) : 1)); runs.push([s, cur]); s += 4 + Math.floor(R() * 7); }
  return runs;
};
const hsOf = (runs, seed, notches = []) => (t) => {
  let i = runs.length - 1; while (i > 0 && t < runs[i][0]) i--;
  let h = runs[i][1];
  if (i > 0 && t - runs[i][0] < 2 && hash(i, seed + 3) > 0.45) h = runs[i - 1][1] - 2;   // a toothed half-stone on the riser
  for (const n of notches) if (t >= n && t < n + 2) h -= 3;
  return h;
};
const TOPK = ["T", "K", "I", "P", "C"];
// the board castle's own stone (castle.js CASTLE_STONE #aba18f): the ruins wear it a step darker, charred and battle-stained (owner, 2026-11-30:
// "closer to the same color as the castle ... a bit darker as they are in ruins, charred, battle stained"); whole pieces wear it as it is, aged
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const CASTLE = "#aba18f";
const palOf = (dark) => ({ L: mat(mixc(mixc(CASTLE, "#f0e6d2", 0.42), "#2a241e", dark), { contrast: 1.12 }), M: mat(mixc(mixc(CASTLE, "#f0e6d2", 0.26), "#2a241e", dark), { contrast: 1.15 }), D: mat(mixc(mixc(CASTLE, "#f0e6d2", 0.1), "#161018", 0.32 + dark), { contrast: 1.15 }) });
const PAL_WHOLE = palOf(0), PAL_RUIN = palOf(0.11);
const CHAR = mat("#403a35", { contrast: 1.05 }), CHARW = mat("#5a524a", { contrast: 1.05 }), STAIN = mat("#4a322c", { contrast: 1.0 });
const tmatOf = (P) => ({ T: [P.L, F_TOP], K: [P.M, F_TOP], I: [V.soil, [0, -0.3, 0.95]], P: [P.M, F_TOP], C: [P.D, F_TOP], F: [P.M, F_FRONT], E: [P.D, F_EAST], N: [P.D, F_FRONT], L: [P.L, F_FRONT] });
const masonry = (sp, G) => {
  const p = sp.p, k = sp.k, { x0, x1, D, cell, seed, age = 0, moss = 0.8, soot = 0 } = G, pad = 1, TM = tmatOf(G.pal || PAL_WHOLE);
  const ax0 = Math.floor((x0 - pad) * k), ax1 = Math.ceil((x1 + pad) * k), au0 = -Math.ceil(pad * k), au1 = Math.ceil(D * k);
  const nx = ax1 - ax0 + 3, nu = au1 - au0 + 3, gh = new Float32Array(nx * nu), gk = new Int8Array(nx * nu).fill(-1);
  const gi = (cx, cu) => (cu - au0 + 1) * nx + (cx - ax0 + 1);
  for (let cu = au0; cu <= au1; cu++) for (let cx = ax0; cx <= ax1; cx++) {
    const x = cx / k, u = cu / k, inB = x >= x0 && x < x1 && u >= 0 && u < D; let c = null;
    if (inB) c = cell(x, u); else if (x >= x0 - pad && x < x1 + pad && u >= -pad && u < D) c = [PLINTH, 3];
    if (c) { gh[gi(cx, cu)] = c[0]; gk[gi(cx, cu)] = c[1]; }
  }
  const out = [];
  for (let sx = ax0 + au0; sx <= ax1 + au1; sx++) {
    let cov = 1e9;
    for (let cu = au0; cu <= au1; cu++) {
      const cx = sx - cu; if (cx < ax0 || cx > ax1) continue;
      const i = gi(cx, cu), kd = gk[i]; if (kd < 0) continue;
      const h = gh[i], yb = -Math.round(0.4 * cu), yt = yb - Math.max(1, Math.round(h * k)); if (yt >= cov) continue;
      const kE = gk[i + 1], kF = gk[i - nx], hE = kE < 0 ? 0 : gh[i + 1], hF = kF < 0 ? 0 : gh[i - nx], yEnd = Math.min(yb - 1, cov - 1);
      for (let y = yt; y <= yEnd; y++) {
        const hh = (yb - y) / k; let t;
        if (y === yt) t = TOPK[kd]; else if (hh > hE + 0.05) t = kE === 2 ? "N" : "E"; else if (hh > hF + 0.05) t = kF === 2 ? "N" : "F"; else t = "F";
        out.push([sx, y, t, hh, cx, cu, kd, i]);
      }
      cov = yt;
    }
  }
  p.part();
  for (const [X, Y, t0, hh, cx, cu, kd, i] of out) {
    let t = t0;
    if (t === "F" && gk[i - 1] < 0 && kd !== 3) t = "L";   // the lit line down the west corner
    let [m, n] = TM[t];
    if (soot) {   // char on the tops, soot streaks running down from them, a few battle stains
      const dep = gh[i] - hh;
      if (t === "T" || t === "P" || t === "K" || t === "C") { if (hash(X * 5, Y * 3 + seed) < soot * 0.6) m = CHAR; }
      else if (t === "F" || t === "E" || t === "N" || t === "L") {
        const sv = hash(cx >> 1, seed + 77), reach = 3 + hash(cx >> 1, seed + 3) * 8;
        if (dep < 3.4 && hash(X, Y + 5) < soot * 0.75) m = CHAR;
        else if (sv < 0.5 * soot && dep < reach && hash(X, Y + 9) < 0.75) m = dep < reach * 0.45 ? CHAR : CHARW;
        else if (hh < 16 && hash((X >> 2) + seed, (Y >> 2) + 7) > 0.94 && hash(X, Y) < 0.6) m = STAIN;
      }
    }
    if ((t === "T" || t === "P" || t === "K") && hash(X, Y + 3) > (t === "K" ? 0.9 : moss)) m = V.moss;   // moss on tops
    if ((t === "F" || t === "L") && hash(X * 3, Y + 11) > 0.994) m = V.lichG;
    p.dot(X, Y, m, 2, { n });
  }
  for (const [X, Y, t, hh, cx, cu, kd] of out) {   // courses: beds meet the front's beds on the east face (hh already carries the slope), staggered joints, a few stones a tone off
    if (t !== "F" && t !== "E" && t !== "N" && t !== "L") continue;
    const c = Math.floor(hh / 4), bed = hh - c * 4 < 1 / k + 0.001, q = t === "E" ? cu / k : cx / k, jw = 5.5 + ((c * 7) % 3) * 1.1, a = q + hash(c, seed) * jw, jq = ((a % jw) + jw) % jw, j = Math.floor(a / jw);
    if (kd === 3) { p.tone(X, Y, -1); continue; }
    if (bed) p.tone(X, Y, -1); else if (jq < 1 / k + 0.001 && hh > 1) p.tone(X, Y, -1);
    const sv = hash(c * 31 + j, seed + 5);
    if (sv < 0.17) p.tone(X, Y, hash(c + j, seed) > 0.5 ? 1 : -1); else if (sv < 0.25 && hh - c * 4 > 1 && hh - c * 4 < 3 && jq > 1 && jq < 3.2) p.tone(X, Y, -2);   // a missing socket
    if (t === "E" && cu < 2) p.tone(X, Y, -1);   // the dark line at the front / east corner
    if (age && hh < 4.5 && (X + Y) & 1) p.tone(X, Y, -1);   // damp bottom courses
  }
};
const rubbleBlocks = (px, R, xa, xb, ya, yb, n, z = 3.3, pal = PAL_WHOLE) => {
  const bl = []; for (let j = 0; j < n; j++) bl.push([xa + R() * (xb - xa), ya + R() * (yb - ya), 3 + R() * 3.4, 2 + R() * 2.2, (R() - 0.5) * 1.6]);
  bl.sort((a, b) => a[1] - b[1]);
  for (const [x, y, w, h, tl] of bl) {
    px.part().poly([[x - w / 2, y], [x + w / 2, y + tl * 0.4], [x + w / 2, y + tl * 0.4 - h], [x - w / 2, y - h - tl * 0.2]], pal.M, z, { n: F_FRONT });
    px.part().poly([[x - w / 2, y - h - tl * 0.2], [x + w / 2, y + tl * 0.4 - h], [x + w / 2 + 2, y + tl * 0.4 - h - 1.2], [x - w / 2 + 2, y - h - tl * 0.2 - 1.2]], pal.L, z + 0.01, { n: F_TOP });
    px.part().poly([[x + w / 2, y + tl * 0.4], [x + w / 2 + 2, y + tl * 0.4 - 1.2], [x + w / 2 + 2, y + tl * 0.4 - h - 1.2], [x + w / 2, y + tl * 0.4 - h]], pal.D, z, { n: F_EAST });
    if (R() > 0.55) px.ellipse(x + 1, y - h - 0.8, w * 0.3, 0.6, V.moss, z + 0.05, { wrap: true });
    if (R() > 0.4) px.part().ellipse(x, y + 0.2, w * 0.55, 0.9, V.turfD, z + 0.1, { round: 0.7 });   // half sunk
  }
};
const IVYD = mat("#34583a");
const ivyRun = (px, R, xr, hmax, topAt, z = 3.2, r0 = 2.2) => {   // from the ground up, narrowing, hugging, never a floating disc
  const n = Math.ceil(hmax / 1.7);
  for (let j = 0; j < n; j++) {
    const y = -0.5 - j * 1.7, x = xr + Math.sin(j * 0.8 + xr) * 1.1 + j * 0.05, r = Math.max(1.2, r0 - (r0 - 1.2) * (j / n)); if (-y > topAt(x) - 0.5) break;
    px.part().ellipse(x, y + r * 0.35, r, r * 0.55, IVYD, z, { wrap: true });
    px.part().ellipse(x, y, r, r * 0.8, V.ivy, z + 0.02, { wrap: true });
    px.part().ellipse(x - r * 0.35, y - r * 0.3, r * 0.55, r * 0.45, V.ivyL, z + 0.04, { wrap: true });
    if (j % 2 === 0) px.part().line(x, y, x + (R() - 0.5) * 2, y + 1.6, V.woodD, z - 0.01);
  }
};
const foot = (px, R, xa, xb, seed) => {   // an earth / nettle patch under it, hummocks over the foot
  for (let x = xa - 3; x < xb + 8; x += 3) px.part().ellipse(x + R(), 1.4 + R() * 1.6, 2 + R() * 2, 0.8 + R() * 0.8, R() > 0.5 ? V.soil : V.turfD, 0.5, { round: 0.6 });
  for (let x = xa - 2; x < xb + 6; x += 6) px.part().ellipse(x + R() * 3, 0.4 + R() * 0.8, 2 + R() * 2.2, 1 + R() * 0.5, R() > 0.5 ? V.turfD : V.turf, 3.6, { round: 0.7 });
  tufts(px, xa - 3, xb + 8, 0.5, R, 1, 4, { every: 5, front: 0.6 });
};
export const watchtower = (o = {}) => mm(`wtow2|${JSON.stringify(o)}`, () => mk(2.4, 60, 100, (px, Lt) => {
  const seed = o.seed ?? 71, R = rng(seed), W = 24, x0 = -12, x1 = 12, D = 11, h = o.h ?? 40, ruin = !!o.ruin;
  const runs = breakRuns(seed, W, h, { from: 0.3, big: true, min: 5 }), hs = hsOf(runs, seed, [W * 0.18]), M = 1.8;
  const cell = ruin
    ? (x, u) => { if (!(u < WT || u >= D - WT || x < x0 + WT || x >= x1 - WT)) return [0.2, 2]; return [Math.max(hs(x - x0 - 0.2 * u), 3), 0]; }
    : (x, u) => {
      const edge = u < M || u >= D - M || x < x0 + M || x >= x1 - M;
      if (!edge) return [h, 1];
      const q = (u < M || u >= D - M) ? x - x0 : u + 7, mi = Math.floor(q / 3.3);
      if (mi % 2) return [h, 0];
      const hv = hash(mi + (u < M ? 0 : 9), seed);
      return [hv < 0.12 ? h : hv < 0.28 ? h + 2 : h + 4, 0];
    };
  foot(px, R, x0, x1, seed);
  const pal = ruin ? PAL_RUIN : PAL_WHOLE;
  masonry(px, { x0, x1, D, cell, seed, age: ruin ? 0 : 1, moss: ruin ? 0.92 : 0.86, pal, soot: ruin ? 1 : 0.22 });
  const topAt = (x) => (ruin ? hs(x - x0) : h);
  // a door with a lintel; slits (one small lit slit on a whole one, none else lit)
  const dx = -2;
  if (ruin) { px.part().poly([[dx - 4.6, 0], [dx + 4.6, 0], [dx + 4.6, -10.4], [dx, -13.4], [dx - 4.6, -10.4]], CHAR, 2.38); px.toneLine(dx - 1, -14, dx - 2, -22, -2); px.toneLine(dx + 2, -14, dx + 3, -20, -2); }   // a blackened arch
  px.part().poly([[dx - 3.2, 0], [dx + 3.2, 0], [dx + 3.2, -9], [dx, -11.4], [dx - 3.2, -9]], V.hole, 2.4); px.part().rect(dx - 5, -13.8, 10, 1.8, pal.L, 2.45, { n: F_FRONT });
  for (const [sx, y] of [[7, -26], [-8, -30]]) { if (y < -topAt(sx) + 5) continue; { if (ruin) px.part().rect(sx - 2, y - 1, 4, 8, CHAR, 2.38); px.part().rect(sx - 1, y, 2, 6, V.hole, 2.4); } px.toneLine(sx, y + 6.5, sx + 0.4, y + 14, -1); if (!ruin && sx === 7) Lt.win(sx - 1, y + 2, 2, 3); }
  if (ruin) {
    ivyRun(px, R, x0 + 1.4, h * 0.85, topAt, 3.2, 2.3); ivyRun(px, R, 7.5, 18, topAt, 3.2, 2);
    for (let j = 0; j < 3; j++) { const x = x0 + 1 + j * 2.6; px.part().ellipse(x, -topAt(x) - 0.8, 2.2, 1.1, V.ivy, 3.3, { wrap: true }); }   // spilled over the rim
    px.part().capsule(-6, -3.4, 0.9, 3, -2.6, 0.9, V.woodD, 1.6);   // a fallen beam inside
    for (let j = 0; j < 4; j++) px.part().ellipse(-7 + j * 3.5 + R(), -1.6 - R() * 2, 1.3, 0.8, V.turf, 1.7, { round: 0.7 });
    rubbleBlocks(px, R, x1 + 3, x1 + 16, 1.5, 6.5, 8, 3.3, pal);
    rubbleBlocks(px, R, -6, 4, -3.5, -1.6, 2, 1.65, pal);
  } else {
    ivyRun(px, R, x1 - 3, 11, topAt, 3.2, 1.8);
    px.toneLine(-6, -h + 3, -7.5, -h * 0.6, -2); px.toneLine(-7.5, -h * 0.6, -6.6, -h * 0.35, -2);   // one hairline crack
    for (let j = 0; j < 4; j++) { const x = -10 + R() * 18, y = -8 - R() * (h - 14); px.rect(x, y, 3.4, 2.4, pal.L, 2.2, { n: F_FRONT }); }   // replaced stones
    px.part().line(2, -h - 3, 2, -h - 17, V.wood, 3); cloth(px, 2.4, -h - 15, 6.5, 4.4, o.t ?? 0, mat("#6e4a4c"), 3.1, 0.9);   // a faded banner on a weathered pole
    rubbleBlocks(px, R, x1 + 3, x1 + 11, 1.5, 6, 3, 3.3, pal);
  }
}, 4));
export const wallStub = (len = 40, o = {}) => mm(`wst2|${len}|${JSON.stringify(o)}`, () => mk(2.4, o.up ? 70 : len + 30, 56, (px) => {
  const seed = o.seed ?? 81, R = rng(seed), h = o.h ?? 17, Dw = 6.5, up = !!o.up, x0 = up ? -3.25 : -len / 2, x1 = up ? 3.25 : len / 2, D = up ? len : Dw, whole = !!o.whole, M = 1.6;
  const L = up ? D : x1 - x0, runs = breakRuns(seed, L, h, { from: whole ? 0.78 : (o.from ?? 0.42), min: whole ? h - 8 : Math.max(3, h * 0.2), big: false }), hs = hsOf(runs, seed, up ? [] : [L * 0.2]);
  const along = (x, u) => (up ? u : x - x0) - (up ? 0 : 0.2 * u);
  const cell = (x, u) => {
    const t = along(x, u), hv = hs(t), brk = hv < h - 0.01;
    if (whole && !brk) {   // crenels on both parapets, a darker deck between
      const edge = up ? (x < x0 + M || x >= x1 - M) : (u < M || u >= D - M);
      if (!edge) return [h, 1];
      const q = up ? u : x - x0, mi = Math.floor(q / 6), on = (q % 6) < 3.4, hc = hash(mi + ((up ? x > 0 : u > 3) ? 9 : 0), seed);
      return on ? [hc < 0.12 ? h : hc < 0.3 ? h + 2.2 : h + 4, 0] : [h, 0];
    }
    const inCore = brk && (up ? (x > x0 + 1.8 && x < x1 - 1.8) : (u > 1.8 && u < D - 1.8));   // the core shows dark between the skins
    return inCore ? [Math.max(hv - 1.2, 2), 4] : [hv, 0];
  };
  foot(px, R, x0, up ? x1 + D : x1, seed);
  const pal = whole ? PAL_WHOLE : PAL_RUIN;
  masonry(px, { x0, x1, D, cell, seed, age: whole ? 1 : 0, moss: 0.8, pal, soot: whole ? 0.2 : 1 });
  if (!whole) {
    if (!up) { ivyRun(px, R, x0 + len * 0.62, h * 0.9, (x) => hs(x - x0), 3.2, 1.9); if (len > 40) ivyRun(px, R, x0 + 4, h * 0.6, (x) => hs(x - x0), 3.2, 1.6); }
    else ivyRun(px, R, 0.4, h * 0.8, () => h, 3.2, 1.7);
    rubbleBlocks(px, R, up ? 6 : x1 - 2, up ? 18 : x1 + 14, 1.5, 6, 6, 3.3, pal);
  } else {
    if (!up) ivyRun(px, R, x0 + len * 0.2, 8, () => h, 3.2, 1.6);
    if (!up) px.toneLine(x0 + len * 0.45, -h + 1, x0 + len * 0.44, -h * 0.45, -2);
    rubbleBlocks(px, R, x1 - 1, x1 + 11, 1.5, 6, 3, 3.3, pal);
  }
}, 4));
// per-sun memo cleared on a new sun (onBoard), canvases handed back
onBoard(() => { releaseDeep(memo); memo.clear(); });
export const kitStats = () => { let n = 0, bytes = 0; for (const b of memo.values()) if (b && b.cv) { n++; bytes += b.cv.width * b.cv.height * 4; } return { n, bytes }; };
export { I };
