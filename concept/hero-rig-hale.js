// The hero rig: CAPTAIN HALE (picked idle: concept/hero-new-hale-face-3.js) animated on the game's skeleton.
// Poses are the game's own: src/render/pix/fig-captain.js's CLIPS (walk, attack, spin) are imported and only
// rescaled to this build (shorter legs, a longer body); the halberd's angle is the game's `haftAngle` read from
// THIS skeleton's near forearm, its far hand solved onto the haft (or onto the belt) with rig.js `ik`, as the game
// does. concept/hero-rig.js draws it. Brief: art/briefs/hero-rig-artist.md.
import { Sheet, R, bake, checkSide, viewPose, checkView } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-hale-face-3.js";
import { CLIPS as BK } from "./hero-new-hale-back.js";
import { CLIPS as GAME, haftAngle } from "../src/render/pix/fig-captain.js";

export const NAME = "Captain Hale on the game's skeleton";
export const LEGEND = { ...L0 };
const F0 = IDLE.idle.frames[0], B0 = BK.stand.frames[0];
// cut(rows, { row: [x0, x1] }): the cells in those ranges, "." elsewhere; column 0 = the smallest x0
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
const span = (y0, y1, f) => { const o = {}; for (let y = y0; y <= y1; y++) o[y] = f(y); return o; };

// ---- his bones, in this figure's pixels: hips 15 above the ground (the idle's short greaves under a long body),
// the shoulders 20 above the hips; three-quarter, so shoulders and hips are set wide (the idle's pauldron and leg columns)
export const BONES = { thigh: 6.8, shin: 6.5, ankle: 2.4, spine: 20, neck: 2, upper: 7.2, fore: 6.8, shN: -5.5, shF: 6.5, hipN: -4.2, hipF: 4.5 };
const LK = 0.72;   // his legs are 0.72 of the game figure's (13.3 vs 18.6): strides, lifts and the hips' sink scale with them
const adapt = (p) => {
  const o = { ...p };
  if (o.fN) o.fN = [o.fN[0] * LK + BONES.hipN * 0.85, o.fN[1] * LK];
  if (o.fF) o.fF = [o.fF[0] * LK + BONES.hipF * 0.85, o.fF[1] * LK];
  if (typeof o.drop === "number") o.drop *= LK;
  if (typeof o.grip === "number") o.grip *= 0.9;
  return o;
};
const clipOf = (c) => ({ ...c, pose: (ph) => adapt(c.pose(ph)) });

// ---- stamps cut from the picked idle (column 0 = idle x 11 for the head and torso) ----
const HEAD = cut(F0, { 4: [17, 20], 5: [15, 22], 6: [14, 23], 7: [14, 23], 8: [11, 26], 9: [11, 27], 10: [11, 26], 11: [12, 25], 12: [14, 23], 13: [14, 23], 14: [14, 23], 15: [14, 23], 16: [14, 23], 17: [15, 22] });
// the torso with the arms painted out: breastplate (two lames), belt, the navy skirt with its gold diamond and hem
const TORSO = cut(F0, { ...span(18, 28, () => [14, 23]), 29: [13, 23], 30: [13, 23], 31: [12, 23], 32: [12, 22], 33: [12, 22], ...span(34, 40, () => [11, 22]) });
const PAUL_N = cut(F0, { 18: [7, 14], 19: [7, 14], ...span(20, 24, () => [6, 14]) });   // anchor idle (10, 21)
const PAUL_F = cut(F0, span(19, 23, () => [23, 28]));                                   // anchor idle (25, 21)
const BOOT = ["anNNNna.", "annNNNNa", "aaaaaaaa"];
const BOOT_F = [".aNNNa.", "anNNNna", "aaaaaaa"], BOOT_B = [".annna.", "anNNNna", "aaaaaaa"];
// from behind (concept/hero-new-hale-back.js: its row r is the idle's r - 2): the helm's bowl, brim and coif; the back
// plate, belt and skirt with the arms painted out; both pauldrons
const HEAD_B = cut(B0, { 6: [13, 16], 7: [11, 18], 8: [10, 19], 9: [10, 19], 10: [7, 22], 11: [6, 23], 12: [7, 22], 13: [8, 21], 14: [10, 19], 15: [10, 19], 16: [10, 19], 17: [10, 19], 18: [10, 19], 19: [11, 18] });
const TORSO_B = cut(B0, { 20: [10, 20], ...span(21, 31, () => [10, 19]), 32: [10, 20], 33: [10, 21], ...span(34, 42, () => [11, 22]) });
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
  sh.tube([B(butt), B(butt + 1.2)], 1.5, "dmm", z + 0.01);
  sh.tube([H(21), H(31)], [1.4, 0.4], "dml", z + 0.05);
  sh.tube([H(18), H(21.4)], 1.6, "dmm", z + 0.06);
  sh.poly([H(23.6, 0.8), H(25.4, 4), H(24.4, 7.6), H(20.8, 9), H(16.6, 7.4), H(18.8, 6), H(20.6, 5.2), H(20.6, 3.4), H(18.6, 1)], "dml", z + 0.07);
  const k = o.hook ?? 1;   // the back hook; seen from the front or behind it points at his head, so it is drawn shorter there
  sh.poly([H(19.4, -0.8), H(21.8, -0.8), H(21.4, -0.8 - 3.8 * k), H(19.6, -0.8 - 5.2 * k), H(19.6, -0.8 - 2.4 * k)], "dml", z + 0.07);
  const w = R.clamp(o.tw ?? 0, -3, 3), t0 = H(15, 0.6), t1 = [t0[0] + w * 0.6 - 0.3, t0[1] + 3], t2 = [t0[0] + w * 1.1, t0[1] + 6];
  sh.tube([t0, t1, t2], [1, 1.3, 0.8], "rRP", z + 0.08);
};
const fist = (sh, hd, z) => sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2.2, "dml", z);

const W = 92, H = 80, OX = 36.5;
const drawSide = (sh, F) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, hdN, hN, hF, kN, kF, anN, anF } = sk;
  const vx = R.clamp(C[0] - lag1.C[0], -2.5, 2.5), vx2 = R.clamp(lag1.C[0] - lag2.C[0], -2.5, 2.5), sway = p.sway || 0;
  const by = Math.round(P[1]) - P[1];
  // the cloak down his back, its tail a beat behind
  const t1 = R.clamp(-vx * 1.4 + sway * 0.5, -2.5, 2.5), t2 = R.clamp(-vx * 2 - vx2 * 1.5 + sway * 0.8, -3, 3);
  sh.poly([[C[0] - 6, C[1] - 0.5], [C[0] - 1, C[1] - 0.5], [P[0] - 3, P[1] - 2], [P[0] - 5 + t2 * 0.6, P[1] + 3], [P[0] - 9 + t2, P[1] + 2.5], [P[0] - 10.5 + t1, P[1] - 6], [C[0] - 9.5, C[1] + 4]], "bBc", 0.5);
  // the halberd: the game's grip (angle from the near forearm; butt raised, or planted at rest), or level in the whirlwind
  const a = p.level != null ? p.level : haftAngle(sk);
  const plantedButt = R.clamp(hdN[1] / Math.max(0.3, Math.cos(a)) + 0.6, -30, -8), pl = R.clamp(p.plant || 0, 0, 1);
  const butt = p.buttT != null ? p.buttT * 0.9 : -GRIP + (plantedButt + GRIP) * pl;
  // the far arm: on his belt (the march), or solved onto the haft (both hands on it), as fig-captain does
  const hipK = R.clamp(p.hip ?? 0, 0, 1), g0 = along(hdN, a)(p.grip ?? -10), belt = [P[0] + 5, P[1] - 9];
  const gp = [g0[0] + (belt[0] - g0[0]) * hipK, g0[1] + (belt[1] - g0[1]) * hipK], side = hipK > 0.5 ? -1 : 1;
  const sF2 = [sF[0], sF[1] + 0.4], fa = R.ik(sF2[0], sF2[1], gp[0], gp[1], BONES.upper, BONES.fore, side);
  sh.tube([sF2, fa.mid], 2.4, "bBc", 1);
  sh.tube([fa.mid, fa.end], 2.2, "bBc", 1.1);
  fist(sh, fa.end, hipK > 0.5 ? 5.3 : 5.6);
  // legs: steel all the way down (cuisse, knee cop, greave), the leather boot
  const leg = (h, k, an, z) => {
    sh.tube([h, k, an], 3, "dml", z);
    sh.tube([[k[0] + 0.4, k[1]], [k[0] + 0.41, k[1]]], 3.2, "dml", z + 0.05);
    sh.stamp(BOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 2 });
  };
  leg(hF, kF, anF, 2); leg(hN, kN, anN, 3);
  // the torso is one rigid drawing: it follows the lean part way (dC), and the pauldrons stay on its shoulders
  const dC = C[0] - P[0], tx = P[0] + dC * 0.6;
  sh.stamp(TORSO, tx, P[1], 4, { ax: 7, ay: 22 });
  sh.stamp(PAUL_F, R.clamp(sF[0] - dC * 0.4, tx + 5.5, tx + 8), sF[1] + by, 4.6, { ax: 2, ay: 2 });
  halberd(sh, hdN, a, butt, 5.4, { tw: -vx * 1.4 + sway * 0.8, hook: 0.6 });
  sh.stamp(HEAD, N[0], N[1] + by, 6, { ax: 7, ay: 14 });
  // the near arm: gambeson sleeve, steel gauntlet closed on the haft, the great pauldron over the shoulder
  sh.tube([sN, eN], 2.5, "bBc", 7);
  sh.tube([eN, hdN], 2.2, "bBc", 7.1);
  fist(sh, hdN, 7.2);
  sh.stamp(PAUL_N, R.clamp(sN[0] - dC * 0.4, tx - 7.5, tx - 3.5), sN[1] + by, 7.5, { ax: 3, ay: 3 });
  return { ...sk, eF: fa.mid, hdF: fa.end, sF: sF2, p: { ...p, aF: [0, 1, side < 0 ? 1 : 0] } };
};

// ---- toward us (s +1) and away (s -1): viewPose on the side walk; the halberd carried upright in the near fist,
// out at his side as the idle holds it, its blade turned outboard; the far hand on his belt (the side walk's pose) ----
const drawView = (sh, F, s) => {
  const V = viewPose(F, BONES, s, { sway: 0.7, hipW: 4.4, footW: 4.4 }), { sk } = F, { P, C } = sk, by = Math.round(P[1]) - P[1], sx = V.sx, rs = V.rs, ls = V.ls;
  const bob = C[1], hd = [sx + rs * 12.5, bob + 10.5], el = [sx + rs * 11.2, bob + 5.6], shN = [sx + rs * 7.4, bob + 0.9];
  const shF = [sx + ls * 6.8, bob + 0.9], elF = [sx + ls * 10, bob + 6.4], hdF = [sx + ls * 6.4, P[1] - 9];
  const a = rs * 0.06, front = s > 0, tw = R.clamp(1.2 * Math.sin(F.ph * Math.PI * 4 - 0.6), -3, 3);
  // z: FRONT nearer = higher; BACK uses its own stack (held things lowest, arms over the torso, back gear, head on top)
  const Z = front ? { cloak: 0.5, halb: 6.5, legs: 3, fistF: 5.5, torso: 5, armF: 1.8, paulF: 5.2, head: 6, armN: 7, fistN: 7.2, paulN: 7.5 }
                  : { cloak: 5.1, halb: 1, legs: 2, fistF: 3.6, torso: 4, armF: 4.3, paulF: 5.2, head: 6, armN: 4.3, fistN: 3.6, paulN: 5.2 };
  // the cloak: a narrow navy panel behind the far shoulder, swinging a beat late
  sh.poly([[sx + ls * 5, bob - 0.5], [sx + ls * 9.5, bob + 1], [sx + ls * (10.5 + tw * 0.3), P[1] + 2], [sx + ls * (7 + tw * 0.2), P[1] + 2.5], [sx + ls * 6, P[1] - 4]], "bBc", Z.cloak);
  halberd(sh, hd, a, -GRIP, Z.halb, { len: front ? LEN * 0.92 : LEN * 0.96, bs: rs, tw: tw * rs, hook: 0.45 });
  for (const l of [...V.legs].sort((p, q) => (q.fwd - p.fwd) * s)) {
    const z = Z.legs + (l.fwd * s < 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], 3, "dml", z);
    sh.tube([[l.knee[0], l.knee[1] + 0.4], [l.knee[0] + 0.01, l.knee[1] + 0.4]], 3.2, "dml", z + 0.05);
    sh.stamp(front ? BOOT_F : BOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: 2 });
  }
  if (front) {
    sh.stamp(TORSO, sx, P[1], Z.torso, { ax: 7, ay: 22 });
    sh.stamp(PAUL_F, shF[0], shF[1] + by, Z.paulF, { ax: 2, ay: 2 });
    sh.stamp(HEAD, V.N[0], V.N[1] + by, Z.head, { ax: 7, ay: 14 });
    sh.stamp(PAUL_N, shN[0], shN[1] + by, Z.paulN, { ax: 3, ay: 3 });
  } else {
    sh.stamp(TORSO_B, sx, P[1], Z.torso, { ax: 4, ay: 22 });
    sh.stamp(PAUL_BF, shF[0], shF[1] + by, Z.paulF, { ax: 4, ay: 1 });
    sh.stamp(HEAD_B, V.N[0], V.N[1] + by, Z.head, { ax: 8, ay: 14 });
    sh.stamp(PAUL_BN, shN[0], shN[1] + by, Z.paulN, { ax: 3, ay: 2 });
  }
  sh.tube([shF, elF], 2.4, "bBc", Z.armF); sh.tube([elF, hdF], 2.2, "bBc", Z.armF + 0.01); fist(sh, hdF, Z.fistF);
  sh.tube([shN, el], 2.5, "bBc", Z.armN); sh.tube([el, hd], 2.2, "bBc", Z.armN + 0.01); fist(sh, hd, Z.fistN);
  return V;
};

// the march's carry (Fable's fix): the game's aN [0.8, 0.8] put this build's fist only 2 px ahead of the neck, so the
// haft grazed the face; the fist is carried higher and further forward (6.5 px ahead of the neck), the wrist straight
const WALK = clipOf(GAME.walk);
const SIDE = {
  walk: { ...WALK, pose: (ph) => { const a = Math.cos(ph * Math.PI * 2); return { ...WALK.pose(ph), aN: [1.25 + 0.05 * a, 0.95, 0], wrist: 0 }; } },
  // the high finish: the same fist carried a little further out (reach up to +0.13 round t 0.72) so the upright haft
  // stands clear of the brim; the sweep's keys and timing are the game's
  attack: (() => { const A = clipOf(GAME.attack); return { ...A, pose: (ph) => { const q = A.pose(ph), k = Math.max(0, 1 - Math.abs(ph - 0.72) / 0.2); return { ...q, aN: [q.aN[0], Math.min(1, q.aN[1] + 0.13 * k), q.aN[2]] }; } }; })(),
  spin: clipOf(GAME.spin),
};
const out = {}; export const PROBLEMS = [];
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 52, h: H, ox: 25.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: drawSide });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack, spin: out.spin };
