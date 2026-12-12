// The hero rig: CAPTAIN HALE (picked idle: concept/hero-new-hale-face-3.js) animated on the game's skeleton.
// Poses are the game's own: src/render/pix/fig-captain.js's CLIPS (walk, attack, spin) are imported and only
// rescaled to this build (shorter legs, a longer body); the halberd's angle is the game's `haftAngle` read from
// THIS skeleton's near forearm, its far hand solved onto the haft (or onto the belt) with rig.js `ik`, as the game
// does. concept/hero-rig.js draws it. Brief: art/briefs/hero-rig-artist.md.
import { Sheet, R, bake, checkSide, viewPose, checkView, straightWalk } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-hale-face-3.js";
import { CLIPS as BK } from "./hero-new-hale-back.js";
import { CLIPS as GAME, haftAngle } from "../src/render/pix/fig-captain.js";

export const NAME = "Captain Hale on the game's skeleton";
// x / y: the blade's smear only (free-flying light, exempt from the loose-part check through FX)
export const LEGEND = { ...L0, x: "#f2f6fc", y: "#c8d2e4" };
export const FX = "xy";
// steel on a tube (legs, fists, halberd fittings): lit body, light patch, the dark tone only on the lower-right edge
// (owner, third pass: "lighten up his armor again")
const STEEL = { d: "d", b: "l", l: "w" }, STEEL_M = { d: "d", b: "m", l: "l" };
const F0 = IDLE.idle.frames[0], B0 = BK.stand.frames[0];
// cut(rows, { row: [x0, x1] }): the cells in those ranges, "." elsewhere; column 0 = the smallest x0
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
const span = (y0, y1, f) => { const o = {}; for (let y = y0; y <= y1; y++) o[y] = f(y); return o; };

// ---- his bones, in this figure's pixels: hips 15 above the ground (the idle's short greaves under a long body),
// the shoulders 20 above the hips. Second pass: in the side view the hips sit 1.6 px either side of the centre (the
// game's walk: the feet's paths almost on one line, so the legs scissor and pass); the shoulders stay three-quarter wide.
// FRONT / BACK set their own hip width (viewPose hipW).
export const BONES = { thigh: 6.8, shin: 6.5, ankle: 2.4, spine: 20, neck: 2, upper: 7.2, fore: 6.8, shN: -5.5, shF: 6.5, hipN: -1.6, hipF: 1.6 };
// his legs are 0.72 of the game figure's (13.3 vs 18.6); the first pass scaled strides by that and the walk read stiff at
// 1x, so strides and lifts keep 0.9 of the game's numbers (the hips' sink 0.8)
const LK = 1.0, DK = 0.8;
const adapt = (p, spread = true) => {
  const o = { ...p }, k = spread ? 0.85 : 0;
  if (o.fN) o.fN = [o.fN[0] * LK + BONES.hipN * k, o.fN[1] * LK];
  if (o.fF) o.fF = [o.fF[0] * LK + BONES.hipF * k, o.fF[1] * LK];
  if (typeof o.drop === "number") o.drop *= DK;
  if (typeof o.grip === "number") o.grip *= 0.9;
  return o;
};
const clipOf = (c, spread = true) => ({ ...c, pose: (ph) => adapt(c.pose(ph), spread) });

// ---- stamps cut from the picked idle (column 0 = idle x 11 for the head and torso) ----
const HEAD = cut(F0, { 4: [17, 20], 5: [15, 22], 6: [14, 23], 7: [14, 23], 8: [11, 26], 9: [11, 27], 10: [11, 26], 11: [12, 25], 12: [14, 23], 13: [14, 23], 14: [14, 23], 15: [14, 23], 16: [14, 23], 17: [15, 22] });
// the CHEST with the arms painted out: gorget line, breastplate (two lames), belt. Pinned to C (idle x 18, row 20).
// The navy skirt below it is drawn as a poly on P that swings with the legs (skirt() below).
const CHEST = cut(F0, { ...span(18, 28, () => [14, 23]), 29: [13, 23], 30: [13, 23] });   // col 0 = idle x 13
const CHEST_B = cut(B0, { 20: [10, 20], ...span(21, 31, () => [10, 19]), 32: [10, 20], 33: [10, 21] });   // back row r = idle r - 2
// the gold LOZENGE on the skirt, as the picked idle draws it (1-3-5-3-1): never a cross (owner: no religious symbols)
const DIAMOND = ["..G..", ".GGG.", "GGGGg", ".GGg.", "..g.."];
const PAUL_N = cut(F0, { 18: [7, 14], 19: [7, 14], ...span(20, 24, () => [6, 14]) });   // anchor idle (10, 21)
const PAUL_F = cut(F0, span(19, 23, () => [23, 28]));                                   // anchor idle (25, 21)
const BOOT = ["anNNNna.", "annNNNNa", "aaaaaaaa"], BOOT_TOE = ["anNNa...", "aNNNNa..", ".annNNa.", "..aaaa.."], BOOT_HEEL = [".......a", "anNNNNNa", "annNNNa.", "aaaaa..."];
const BOOT_F = [".aNNNa.", "anNNNna", "aaaaaaa"], BOOT_B = [".annna.", "anNNNna", "aaaaaaa"];
// from behind (concept/hero-new-hale-back.js: its row r is the idle's r - 2): the helm's bowl, brim and coif; the back
// plate, belt and skirt with the arms painted out; both pauldrons
const HEAD_B = cut(B0, { 6: [13, 16], 7: [11, 18], 8: [10, 19], 9: [10, 19], 10: [7, 22], 11: [6, 23], 12: [7, 22], 13: [8, 21], 14: [10, 19], 15: [10, 19], 16: [10, 19], 17: [10, 19], 18: [10, 19], 19: [11, 18] });
const PAUL_BN = cut(B0, span(20, 25, () => [19, 26]));   // the near (screen right) pauldron, anchor back (22, 22)
const PAUL_BF = cut(B0, span(21, 25, () => [3, 10]));    // the far one, anchor back (7, 22)

// ---- the halberd: one size in every pose (fig-captain's LEN / GRIP / HK, sized to the idle's 55-px halberd) ----
const LEN = 60, GRIP = 22, HK = 1.15;
// a point along the haft: t from the near fist toward the tip, s across it (+ = the blade's side)
const along = (hd, a, bs = 1) => { const d = [Math.sin(a), -Math.cos(a)], n = [-d[1] * bs, d[0] * bs]; return (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s]; };
// draws the halberd from butt to tip through `hd` at angle a; the head (socket, spike, crescent blade, back hook, tassel)
// is the game's drawing, its points recomputed for this angle every frame
const halberd = (sh, hd, a, butt, z, o = {}) => {
  const len = o.len ?? LEN, B = along(hd, a, o.bs ?? 1), tipT = butt + len, H = (t, s = 0) => B(tipT - (31 - t) * HK, s * HK);
  sh.rod(B(butt), H(21), "Nn", z);
  sh.tube([B(butt), B(butt + 1.2)], 1.5, STEEL_M, z + 0.01);
  sh.tube([H(21), H(31)], [1.4, 0.4], STEEL, z + 0.05);
  sh.tube([H(18), H(21.4)], 1.6, STEEL_M, z + 0.06);
  sh.poly([H(23.6, 0.8), H(25.4, 4), H(24.4, 7.6), H(20.8, 9), H(16.6, 7.4), H(18.8, 6), H(20.6, 5.2), H(20.6, 3.4), H(18.6, 1)], STEEL, z + 0.07);
  const k = o.hook ?? 1;   // the back hook; seen from the front or behind it points at his head, so it is drawn shorter there
  sh.poly([H(19.4, -0.8), H(21.8, -0.8), H(21.4, -0.8 - 3.8 * k), H(19.6, -0.8 - 5.2 * k), H(19.6, -0.8 - 2.4 * k)], STEEL, z + 0.07);
  const w = R.clamp(o.tw ?? 0, -3, 3), t0 = H(15, 0.6), t1 = [t0[0] + w * 0.6 - 0.3, t0[1] + 3], t2 = [t0[0] + w * 1.1, t0[1] + 6];
  sh.tube([t0, t1, t2], [1, 1.3, 0.8], "rRP", z + 0.08);
};
const fist = (sh, hd, z) => sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2.2, STEEL, z);

const W = 92, H = 80, OX = 36.5;
// ---- shared pieces of the second pass ----
// a leg: ONE steel tube that tapers (cuisse 3.3 > knee 3.0 > greave 2.6: 5-6 px of colour, the idle's width), the knee
// cop a separate plate over it, the leather boot (toe-off on a lifted, trailing foot)
const legSide = (sh, h, k, an, z, lift) => {
  sh.tube([h, k, an], [3.3, 3.0, 2.6], STEEL, z, { lit: (u) => u < 0.45 });
  sh.tube([[k[0] + 0.5, k[1]], [k[0] + 0.51, k[1]]], 2.6, STEEL, z + 0.05);
  // the boot: heel first as the leading foot comes down (toe up), flat while planted, pushing off on the toe behind
  const toe = lift > 0.5 && k[0] - an[0] > 1.5, heel = !toe && an[0] - h[0] > 3 && lift < 1.2;
  if (toe) sh.stamp(BOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 3 });
  else if (heel) sh.stamp(BOOT_HEEL, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 3 });
  else sh.stamp(BOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 2 });
};
// the navy skirt from the belt to the knee: one cloth (body "skirt"), its hem carried by the knees so the stride swings it,
// a beat late at the back; the gold hem and diamond ride on it
const skirt = (sh, P, top, kA, kB, lagX, z, o = {}) => {
  const fw = Math.max(kA[0], kB[0]), bk = Math.min(kA[0], kB[0]), hy = P[1] - 0.6, w = o.w ?? 5.6;
  const front = Math.min(o.maxFront ?? 1e9, Math.max(P[0] + w, fw + 2.6)), back = Math.min(P[0] - w, bk - 2.6) + R.clamp(lagX, -2.5, 2.5);
  const open = R.clamp((fw - P[0]) * 0.35, 0, 1.6);   // the leading knee lifts the front of the hem and opens it
  const pts = [[top[0] - w + 0.2, top[1]], [top[0] + w - 0.2, top[1]], [front, hy - 0.4 - open], [(front + P[0]) / 2, hy + 0.4 - open * 0.5], [(back + P[0]) / 2, hy + 0.4], [back, hy - 0.4]];
  sh.poly(pts, "bBc", z, { body: "skirt" });
  sh.line([back + 2.2, hy - 1], [front - 2.2, hy - 1], "G", z + 0.01);
  if (o.diamond) sh.stamp(DIAMOND, P[0] + (o.dx ?? 0.5), P[1] - 5, z + 0.02, { ax: 2, ay: 2 });
};
// the cloak: a chain hanging from the back of his shoulders whose tail lags the chest by two beats and overshoots
const cloak = (sh, F, z, side = -1) => {
  const { sk, lag1, lag2 } = F, { C, P } = sk;
  const v1 = C[0] - lag1.C[0], v2 = lag1.C[0] - lag2.C[0], vy = P[1] - lag2.P[1];
  const sway = (sk.p.sway || 0) * 0.7, tip = R.clamp(-(v1 * 1.6 + v2 * 2.2) + sway, -4, 4), mid = R.clamp(-(v1 * 1.2 + v2 * 0.8) + sway * 0.5, -2.5, 2.5);
  const lift = R.clamp(-vy * 1.2, -1.5, 1.5);
  const X = (x) => C[0] + side * x;
  sh.poly([[X(1), C[1] - 0.5], [X(6), C[1] - 0.5], [X(9.5) + mid * 0.5, C[1] + 6], [X(10.5) + mid, P[1] - 3], [X(11.5) + tip, P[1] + 3 + lift], [X(7.5) + tip * 0.8, P[1] + 4 + lift], [X(4) + tip * 0.5, P[1] + 2], [X(3), P[1] - 6]], "bBc", z, { body: "cloak" });
};
// the blade's smear on the fastest frames (fig-captain.js fx): a pale fan from where the haft was a beat ago to now
const smear = (sh, F, a, len, z) => {
  const L = F.at(F.ph - 0.1), a0 = haftAngle(L), [hx, hy] = F.sk.hdN, [gx, gy] = L.hdN;
  if (a0 - a < 0.5) return;   // only the rising sweep (the angle falls), as fig-captain's fx
  const n = 8, at = (t, r) => { const q = a0 + (a - a0) * t; return [gx + (hx - gx) * t + Math.sin(q) * r, gy + (hy - gy) * t - Math.cos(q) * r]; };
  const out = [], inn = [];
  for (let i = 0; i <= n; i++) { const t = 0.3 + 0.7 * (i / n); out.push(at(t, len)); inn.unshift(at(t, len - len * 0.35 * ((i / n) ** 1.3) - 1)); }
  sh.poly([...out, ...inn], { d: "y", b: "x", l: "x" }, z, { noLine: true });
};

const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, hdN, hN, hF, kN, kF, anN, anF } = sk;
  const by = Math.round(P[1]) - P[1];
  cloak(sh, F, 0.5);
  // the halberd: the game's grip (angle from the near forearm; butt raised, or planted at rest), or level in the whirlwind
  // The MARCH (owner, third pass: "hold the lance with one hand while walking. More upright"): p.upright = the haft's
  // angle, held nearly vertical in the near fist, its butt kept ~1.5 px off the ground so it bobs with the step
  const a = p.upright != null ? p.upright : p.level != null ? p.level : haftAngle(sk);
  const plantedButt = R.clamp(hdN[1] / Math.max(0.3, Math.cos(a)) + 0.6, -30, -8), pl = R.clamp(p.plant || 0, 0, 1);
  const butt = p.upright != null ? hdN[1] / Math.cos(a) + 2.5 : p.buttT != null ? p.buttT * 0.9 : -GRIP + (plantedButt + GRIP) * pl;
  // the far arm: on his belt (the march), or solved onto the haft (both hands on it), as fig-captain does
  const hipK = R.clamp(p.hip ?? 0, 0, 1), g0 = along(hdN, a)(p.grip ?? -10), belt = [P[0] + 5, P[1] - 9];
  const gp = [g0[0] + (belt[0] - g0[0]) * hipK, g0[1] + (belt[1] - g0[1]) * hipK], side = hipK > 0.5 ? -1 : 1;
  const sF2 = [sF[0], sF[1] + 0.4], fa = p.free ? { mid: sk.eF, end: sk.hdF } : R.ik(sF2[0], sF2[1], gp[0], gp[1], BONES.upper, BONES.fore, side);
  sh.tube([sF2, fa.mid, fa.end], [2.8, 2.4, 2.1], "bBc", 1, { body: "sleeveF", weld: true });
  fist(sh, fa.end, p.free ? 1.2 : hipK > 0.5 ? 5.3 : 5.6);
  legSide(sh, hF, kF, anF, 2, p.fF[1]); legSide(sh, hN, kN, anN, 3, p.fN[1]);
  // the trunk in pieces: skirt on the hips, chest on C (leading or trailing the hips with lean / rx), pauldrons on the
  // shoulders (they counter-swing with the twist), helm on N
  const vx = C[0] - lag1.C[0];
  // in the march the skirt's front stays behind the carried haft (at least 2 px of clear between them)
  const haftX = (y) => hdN[0] - Math.tan(a) * (y - hdN[1]);
  skirt(sh, P, [C[0] * 0.35 + P[0] * 0.65, P[1] - 9.5], kN, kF, -vx * 1.5, 3.9, { diamond: true, maxFront: p.upright != null ? haftX(P[1]) - 2.5 : undefined });
  sh.stamp(CHEST, C[0], C[1], 4.2, { ax: 5, ay: 2 });
  // the top of the far sleeve, drawn over the chest's far edge and under the pauldron, so the pauldron always sits on an
  // arm (it read as a loose fist on the attack's coil, where the rest of that arm is behind his back)
  { const fx = R.clamp(sF[0], C[0] + 5, C[0] + 7), d = Math.hypot(fa.mid[0] - sF2[0], fa.mid[1] - sF2[1]) || 1, k = Math.min(1, 4 / d);
    sh.tube([[fx, sF2[1]], [fx + (fa.mid[0] - sF2[0]) * k, sF2[1] + (fa.mid[1] - sF2[1]) * k]], [2.6, 2.4], "bBc", 4.45, { body: "sleeveF", weld: true });
    sh.stamp(PAUL_F, fx, sF[1], 4.6, { ax: 2, ay: 2 }); }   // the twist swings it, the chest's edge holds it
  if (o.smear) smear(sh, F, a, butt + LEN - 2, 5.3);
  // the tassel trails the hand two beats and overshoots
  const tw = -((hdN[0] - lag1.hdN[0]) * 1.6 + (lag1.hdN[0] - lag2.hdN[0]) * 1.4) + (p.sway || 0) * 0.6;
  halberd(sh, hdN, a, butt, 5.4, { tw, hook: p.upright != null ? 0.4 : 0.6 });
  sh.stamp(HEAD, N[0], N[1], 6, { ax: 7, ay: 14 });
  // the near arm: one gambeson sleeve shoulder to wrist (no line at the elbow), the steel gauntlet on the haft, the pauldron
  sh.tube([sN, eN, hdN], [2.9, 2.5, 2.1], "bBc", 7, { body: "sleeveN", weld: true });
  if (p.upright != null) { const Bq = along(hdN, a); sh.rod(Bq(-3.5), Bq(3.5), "Nn", 7.15); }   // the haft over the forearm, under the fist
  fist(sh, hdN, 7.2);
  sh.stamp(PAUL_N, sN[0], sN[1], 7.5, { ax: 3, ay: 3 });
  return p.free ? sk : { ...sk, eF: fa.mid, hdF: fa.end, sF: sF2, p: { ...p, aF: [0, 1, side < 0 ? 1 : 0] } };
};

// ---- toward us (s +1) and away (s -1): viewPose on the side walk; the halberd carried upright in the near fist,
// out at his side as the idle holds it, its blade turned outboard; the far hand on his belt (the side walk's pose) ----
const drawView = (sh, F, s) => {
  const V = viewPose(F, BONES, s, { sway: 0.9, hipW: 4.2, footW: 4.2 }), { sk } = F, { P, C } = sk, sx = V.sx, rs = V.rs, ls = V.ls;
  const bob = C[1], tx = sx * 0.8, hd = [tx + rs * 12.5, bob + 10.5], el = [tx + rs * 11.2, bob + 5.6], shN = [tx + rs * 7.4, bob + 0.9];
  // the far arm swings free, as in the side march (viewPose's arm: the hand rises and falls with its swing)
  const fA = V.arms.find((q) => !q.near), shF = [tx + ls * 6.8, bob + 0.9], elF = [tx + ls * 8.6, (bob + 0.9 + fA.hd[1]) / 2 - 0.2], hdF = [tx + ls * 8.2, fA.hd[1]];
  const a = rs * 0.06, front = s > 0;
  const Z = front ? { cloak: 0.5, halb: 6.5, legs: 3, fistF: 5.5, skirt: 4.9, torso: 5, armF: 1.8, paulF: 5.2, head: 6, armN: 7, fistN: 7.2, paulN: 7.5 }
                  : { cloak: 5.1, halb: 1, legs: 2, fistF: 3.6, skirt: 3.9, torso: 4, armF: 4.3, paulF: 5.2, head: 6, armN: 4.3, fistN: 3.6, paulN: 5.2 };
  // the cloak panel behind the far shoulder: its tail lags the sway two beats and overshoots
  const sw = (ph) => 0.9 * Math.sin(ph * Math.PI * 2), tip = R.clamp(-(sw(F.ph) - sw(F.ph - 0.18)) * 2.6, -3.5, 3.5);
  sh.poly([[tx + ls * 5, bob - 0.5], [tx + ls * 9.5, bob + 1], [tx + ls * 10.5 + tip * 0.5, P[1] - 4], [tx + ls * 11 + tip, P[1] + 3], [tx + ls * 7 + tip * 0.8, P[1] + 3.5], [tx + ls * 6, P[1] - 4]], "bBc", Z.cloak, { body: "cloak" });
  const tw = R.clamp((sw(F.ph - 0.1) - sw(F.ph - 0.25)) * 3, -3.5, 3.5);
  halberd(sh, hd, a, -GRIP, Z.halb, { len: front ? LEN * 0.92 : LEN * 0.96, bs: rs, tw: tw * rs, hook: 0.45 });
  for (const l of [...V.legs].sort((p, q) => (q.fwd - p.fwd) * s)) {
    const z = Z.legs + (l.fwd * s < 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], [3.3, 3.0, 2.6], STEEL, z, { lit: (u) => u < 0.45 });
    sh.tube([[l.knee[0], l.knee[1] + 0.4], [l.knee[0] + 0.01, l.knee[1] + 0.4]], 2.6, STEEL, z + 0.05);
    sh.stamp(front ? BOOT_F : BOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 2 });
  }
  // the skirt: its two hem corners ride the knees (a lifted knee lifts its side of the hem)
  const [lA, lB] = V.legs, hem = (l) => P[1] - 0.6 - Math.min(2, l.lift * 0.5);
  const left = lA.side < 0 ? lA : lB, right = lA.side < 0 ? lB : lA, w = 6;
  sh.poly([[tx - w + 0.4, P[1] - 9.5], [tx + w - 0.4, P[1] - 9.5], [sx * 0.5 + w + 0.3, hem(right) - 0.4], [sx * 0.5 + 1.5, hem(right) + 0.4], [sx * 0.5 - 1.5, hem(left) + 0.4], [sx * 0.5 - w - 0.3, hem(left) - 0.4]], "bBc", Z.skirt, { body: "skirt" });
  sh.line([sx * 0.5 - w + 1, hem(left) - 0.6], [sx * 0.5 + w - 1, hem(right) - 0.6], "G", Z.skirt + 0.01);
  if (front) {
    sh.stamp(DIAMOND, sx * 0.5 + 0.5, P[1] - 5, Z.skirt + 0.02, { ax: 2, ay: 2 });
    sh.stamp(CHEST, tx, bob, Z.torso, { ax: 5, ay: 2 });
    sh.stamp(PAUL_F, shF[0], shF[1], Z.paulF, { ax: 2, ay: 2 });
    sh.stamp(HEAD, V.N[0], V.N[1], Z.head, { ax: 7, ay: 14 });
    sh.stamp(PAUL_N, shN[0], shN[1], Z.paulN, { ax: 3, ay: 3 });
  } else {
    sh.stamp(CHEST_B, tx, bob, Z.torso, { ax: 4, ay: 2 });
    sh.stamp(PAUL_BF, shF[0], shF[1], Z.paulF, { ax: 4, ay: 1 });
    sh.stamp(HEAD_B, V.N[0], V.N[1], Z.head, { ax: 8, ay: 14 });
    sh.stamp(PAUL_BN, shN[0], shN[1], Z.paulN, { ax: 3, ay: 2 });
  }
  sh.tube([shF, elF, hdF], [2.8, 2.4, 2.1], "bBc", Z.armF, { body: "sleeveF", weld: true }); fist(sh, hdF, Z.fistF);
  sh.tube([shN, el, hd], [2.9, 2.5, 2.1], "bBc", Z.armN, { body: "sleeveN", weld: true }); fist(sh, hd, Z.fistN);
  return V;
};

// the march's carry (Fable's fix): the game's aN [0.8, 0.8] put this build's fist only 2 px ahead of the neck, so the
// haft grazed the face; the fist is carried higher and further forward (6.5 px ahead of the neck), the wrist straight
const carry = (c) => ({ ...c, pose: (ph) => { const a = Math.cos(ph * Math.PI * 2); return { ...c.pose(ph), aN: [1.25 + 0.05 * a, 0.95, 0], wrist: 0 }; } });
// the side march (third pass): the near fist forward at the side, the halberd upright in it (8 degrees forward, rocking a
// degree with the step), the far arm FREE, swinging against the legs; the game's legs, bob and twist unchanged
const march = (c) => ({ ...c, pose: (ph) => { const q = c.pose(ph), a = Math.cos(ph * Math.PI * 2); return straightWalk({ ...q, twist: (q.twist || 0) + 0.9, aN: [1.17 + 0.03 * a, 0.95, 0], wrist: 0, upright: 0.13 + 0.015 * Math.sin(ph * Math.PI * 4), free: 1, hip: 0, aF: [-0.1 + 0.3 * a, 0.9, 0] }, BONES); } });
const SIDE = {
  walk: march(clipOf(GAME.walk)),
  // the high finish: the same fist carried a little further out (reach up to +0.13 round t 0.72) so the upright haft
  // stands clear of the brim; the sweep's keys and timing are the game's
  attack: (() => { const A = clipOf(GAME.attack); return { ...A, pose: (ph) => { const q = A.pose(ph), k = Math.max(0, 1 - Math.abs(ph - 0.72) / 0.2); return { ...q, aN: [q.aN[0], Math.min(1, q.aN[1] + 0.13 * k), q.aN[2]] }; } }; })(),
  spin: clipOf(GAME.spin),
};
const VIEW_WALK = march(clipOf(GAME.walk, false));   // toward / away from us: the feet's x is the stride, no side spread
const out = {}; export const PROBLEMS = [];
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 52, h: H, ox: 25.5, clip: VIEW_WALK, bones: BONES, name, check: null, draw: (sh, F) => { sh.gy = (y) => sh.h - 3.5 + y; /* the ground 3 rows up: a foot stepping toward us (or the back foot from behind) comes down the screen below the ground line */ const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => drawSide(sh, F, { smear: name === "attack" }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack, spin: out.spin };
