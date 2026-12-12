// The hero rig: SIR ALDRIC (picked idle: concept/hero-new-aldric-pose-1.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-knight.js: GUARD, the walk, the APPROVED attack's nine keys, its GRIP /
// WRIST / swordAngle, unchanged), the views built as fig-knight-views.js builds them (sword upright in the fist at the
// side's hand height, shield on the far arm clear of the head in FRONT, both kept from BEHIND on the BACK stack).
// concept/hero-rig.js draws them. Brief: art/briefs/hero-rig-artist.md.
import { Sheet, R, bake, viewPose, checkView } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-aldric-pose-1.js";
import { CLIPS as GAME, GRIP, WRIST } from "../src/render/pix/fig-knight.js";

export const NAME = "Sir Aldric on the game's skeleton";
export const LEGEND = { ...L0 };
const F0 = IDLE.idle.frames[0];
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };

// ---- his bones, in this figure's own pixels (the idle: hips at row 38, chest at row 22, 56 rows to the ground) ----
// the game's knight stands 21 px at the hip; this build 17.8, so the game's strides and lunges are used at K = 0.98
export const BONES = { thigh: 8.5, shin: 8, ankle: 2, spine: 15.5, neck: 3, upper: 7.2, fore: 6.8, shN: -5.2, shF: 6.5, hipN: -3.5, hipF: 4 };
const K = 0.98;
// three-quarter stance: each foot's path runs under its own hip (the idle's feet stand 11 px apart)
const spread = (p) => ({ ...p, fN: [p.fN[0] * K + BONES.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES.hipF * 0.8, p.fF[1] * K], rx: (p.rx || 0) * K, drop: (p.drop || 0) * K });

// ---- stamps, cut from the picked idle (or drawn in its letters) ----
// the helm, plume taken off (the rig draws it so it can trail); col 0 = idle x 11, row 0 = idle row 6; N = idle (16, 19)
const HEAD = [
  "...aaaaaa...",
  "..addmmlwa..",
  ".addmmllwma.",
  ".adddmmlmda.",
  "addmdmmlwmda",
  "adddmmmmlmda",
  "agGGGGGGGGga",
  "addmmaaaaaaa",
  "addmmllwalma",
  "aaaadmllamma",
  "...admmlamda",
  "...admmmamda",
];
// the helm from behind (drawn): no visor, the brow band all the way round, the back of the bevor and a nape plate
const HEAD_BK = [
  "...aaaaaa...",
  "..addmmlla..",
  ".addmmmllma.",
  ".adddmmmlma.",
  "addddmmmlmda",
  "adddmmmmmmda",
  "agGGGGGGGGga",
  "adddmmmmmdda",
  "adddmmmmmdda",
  "aaddddmmddaa",
  ".adddddddda.",
  ".aaddmmddaa.",
  "..adddddda..",
  "..aaaaaaaa..",
];
// the breastplate with NO arms on it (drawn in the idle's letters): col 0 = idle x 11, row 0 = idle row 18; C = idle (16, 22)
const CHEST = [
  "..aaddmmlaa..",
  ".addmmllwmda.",
  "admmlwmmmlmda",
  "admlwmmmlmmda",
  "addmmmmlmmmda",
  "addmmmmmmlmda",
  "addmmmmmmmdda",
  "addddmmmmddda",
  "adddmmmmmmlda",
  "adddmmmmmmmda",
  "adddmmmmmmlda",
  "addddmmmmdlda",
  "aaaaddddddaaa",
];
// the faulds and the red surcoat between them, verbatim from the idle (x 11-23, rows 31-38); P = idle (16, 38)
const SKIRT = cut(F0, { 31: [11, 23], 32: [11, 23], 33: [11, 23], 34: [11, 23], 35: [11, 23], 36: [11, 23], 37: [11, 23], 38: [11, 23] });
// the kite shield (steel field, gold chevron), verbatim from the idle; its middle is idle (27.5, 35)
export const SHIELD = cut(F0, { 27: [23, 32], 28: [23, 32], 29: [23, 32], 30: [23, 32], 31: [23, 32], 32: [23, 32], 33: [23, 32], 34: [23, 32], 35: [23, 32], 36: [23, 32], 37: [23, 32], 38: [24, 31], 39: [24, 31], 40: [25, 30], 41: [25, 30], 42: [26, 29], 43: [26, 29], 44: [27, 28] });
// its back (drawn): leather boards, the steel rim, a strap and the grip across
const SHIELD_BK = [
  "aaaaaaaaaa",
  "addddddmda",
  "adnnnnnnda",
  "adNnnnNnda",
  "aaaaaaaaaa",
  "adNnnnNnda",
  "adNnnnNnda",
  "adNnnnNnda",
  "adnnnnnnda",
  "aaaaaaaaaa",
  "adnNnnnnda",
  ".adnnnnda.",
  ".adnnnnda.",
  "..adnnda..",
  "..adnnda..",
  "...adda...",
  "...adda...",
  "....aa....",
];
const PAULD = ["..aaaa..", ".admmla.", "admlwmma", "admlmmda", "addmmdda", "aaddddaa", ".aaaaaa."];
const FOOT = ["anNNna.", "annNNNa", "aaaaaaa"];                         // the side's leather sabaton, toe forward
const FOOT_F = ["anNNa", "anNNa", "aaaaa"];                             // toward us / away: the foot end on
const STEEL = "dml", RED = "rRP";

// the game's grip, verbatim (fig-knight.js): the sword's angle comes from the solved forearm, never posed on its own
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
const swordAngle = (sk) => forearm(sk) + GRIP + cl(sk.p.wrist || 0, -WRIST, WRIST);

// the sword from a fist `hd` at angle `a` (from upright, + forward): blade, tip, crossguard, grip, pommel
const sword = (sh, hd, a, z, o = {}) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]], len = o.len ?? 20;
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.tube([B(3.6), B(len), B(len + 3.2)], [1.9, 1.8, 0.6], { d: "m", b: "l", l: "w" }, z, { lit: (u) => u < 0.8 });
  sh.tube([B(-2.6), B(1.4)], 1.1, "nnN", z + 0.02);
  sh.tube([B(2.6, -3.2), B(2.6, 3.2)], 1.15, "gGG", z + 0.25, { lit: () => true });
  sh.tube([B(-3.9), B(-3.89)], 1.35, "gGG", z + 0.05);
  return B;
};

const W = 48, H = 60, OX = 21.5;
const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const sway = (p.sway || 0) + (o.walk ? -1.1 * Math.sin(F.ph * Math.PI * 4 - 0.6) : 0);
  const by = Math.round(P[1]) - P[1];
  // the cape: from the near shoulder down behind the hips to the knee, its tail a beat behind (the game's t1 / t2)
  const t1 = -vx * 1.6 + sway * 0.6, t2 = -vx * 2.2 - vx2 * 1.8 + sway;
  sh.poly([[C[0] - 2, C[1] - 6.5], [C[0] - 5.5, C[1] - 7], [C[0] - 8, C[1] + 2], [P[0] - 9 + t1, P[1] + 1], [P[0] - 10.5 + t2, P[1] + 8], [P[0] - 6.5 + t2 * 0.7, P[1] + 8.5], [P[0] - 4, P[1] - 1], [C[0] - 2, C[1] + 3]], "rRR", 0.5, { lit: () => false });
  // the far arm under it all, the shield on its forearm (the game's centre: 0.7 of the way to the fist)
  sh.tube([sF, eF], [2.5, 2.3], STEEL, 1.5);
  sh.tube([eF, hdF], 2.2, STEEL, 1.6);
  const sx = Math.max(C[0] + 9.5, hdF[0] * 0.7 + eF[0] * 0.3 + 1.8), sy = hdF[1] * 0.7 + eF[1] * 0.3 + 2.5;
  sh.stamp(SHIELD, sx, sy, 3.5, { ax: 5, ay: 8 });
  // legs: one plated tube hip-knee-ankle, a knee cop, the sabaton
  const leg = (h, k, an, z) => {
    sh.tube([h, k, an], [2.8, 2.5, 2.3], STEEL, z);
    sh.tube([[k[0] + 0.6, k[1]], [k[0] + 0.61, k[1]]], 1.7, STEEL, z + 0.05);
    sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  };
  leg(hF, kF, anF, 2); leg(hN, kN, anN, 3);
  // the trunk: a steel waist under the two stamps (so a lean opens no gap), faulds on the hips, breastplate on the chest
  sh.tube([[P[0], P[1] - 4], [C[0], C[1] + 5]], 4.6, STEEL, 3.95);
  sh.stamp(SKIRT, P[0], P[1], 4, { ax: 5, ay: 7 });
  sh.stamp(CHEST, C[0], C[1] + by, 4.1, { ax: 5, ay: 4 });
  // the sword (under the helm: it never crosses the face) and the near arm over it all
  const a = swordAngle(sk);
  sword(sh, hdN, a, 4.9);
  if (o.smear) {   // the cut's smear (the game's fx): on the fastest frames a fan of light where the blade swept
    const a0 = swordAngle(lag1);
    if (a - a0 > 0.5) {
      const [gx, gy] = lag1.hdN, n = 10, at = (t, r) => { const aa = a0 + (a - a0) * t, x = gx + (hdN[0] - gx) * t, y = gy + (hdN[1] - gy) * t; return [x + Math.sin(aa) * r, y - Math.cos(aa) * r]; };
      const arc = (t0, rIn, mat, z) => { const out = [], inn = []; for (let i = 0; i <= n; i++) { const t = t0 + (1 - t0) * (i / n); out.push(at(t, 22)); inn.unshift(at(t, 22 - (22 - rIn) * ((t - t0) / (1 - t0)) ** 1.4)); } sh.poly([...out, ...inn], mat, z, { noLine: true, lit: () => false }); };
      arc(0, 11, "lll", 4.8); arc(0.45, 16, "www", 4.85);
    }
  }
  sh.stamp(HEAD, N[0], N[1] + by, 5, { ax: 5, ay: 13 });
  // the plume: rooted on the crown, arching back, its tail a beat behind the body
  const pl = cl(vx * 2 + vx2 * 1.5, -3, 3) - sway * 0.5, rx0 = N[0], ry0 = N[1] + by - 13.5;
  sh.tube([[rx0, ry0 + 0.5], [rx0 - 2.4 - pl * 0.3, ry0 - 3], [rx0 - 5.8 - pl * 0.8, ry0 - 2.4 + Math.abs(pl) * 0.2], [rx0 - 7.4 - pl * 1.2, ry0 + 1]], [1.4, 2, 1.8, 1.1], RED, 6.5, { lit: (u) => u < 0.5 });
  // the near arm: vambrace, elbow cop, gauntlet on the grip, the pauldron over the shoulder
  // a contact shadow under the near arm so steel on steel separates (the vambrace itself keeps its tones)
  sh.tube([[sN[0] + 1, sN[1] + 1], [eN[0] + 1, eN[1] + 1]], [2.6, 2.3], "ddd", 5.85, { noLine: true });
  sh.tube([[eN[0] + 1, eN[1] + 1], [hdN[0] + 1, hdN[1] + 1]], 2.2, "ddd", 5.86, { noLine: true });
  sh.tube([sN, eN], [2.6, 2.3], STEEL, 5.9);
  sh.tube([eN, hdN], 2.2, STEEL, 5.92);
  sh.tube([eN, [eN[0] + 0.01, eN[1]]], 1.7, STEEL, 5.95);
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.2, STEEL, 6.1, { lit: () => true });
  sh.stamp(PAULD, sN[0], sN[1], 6.2, { ax: 4, ay: 4 });
  return sk;
};

// ---- the views (fig-knight-views.js): s = +1 toward us, -1 away. His right (the sword) is screen-left toward us ----
const drawView = (sh, F, s) => {
  const V = viewPose(F, BONES, s, { sway: 0.5, hipW: 3.4, shW: 7 }), { sk, ph } = F, { p, P, C } = sk, TAU = Math.PI * 2;
  const by = Math.round(P[1]) - P[1], sx = V.sx, rs = -s, ls = s, hipY = P[1], chY = C[1] + by;
  const sw = (q) => rs * 0.5 * Math.sin(q * TAU), vx = cl((sw(ph) - sw(ph - 0.08)) * 2, -2.5, 2.5), vx2 = cl((sw(ph - 0.08) - sw(ph - 0.16)) * 2, -2.5, 2.5);
  const t1 = vx * 1.4, t2 = vx * 2 + vx2 * 1.6, swing = (p.aN[0] - 1.1) * 3.4, swingF = cl((p.aF[0] - 0.5) * 2.2, -1.2, 1.2);
  const front = s > 0;
  // z: in FRONT higher is nearer us; from BEHIND higher is further behind him (views-artist.md, "The BACK stack")
  const Z = front ? { cape: 0.5, shield: 5.6, sword: 8.4, legs: 3, fist: 8.7, torso: 4, arm: 7.4, pauld: 8.1, head: 6.2, plume: 6.6, shArm: 1 }
                  : { cape: 5.2, shield: 1, sword: 1, legs: 3, fist: 3.6, torso: 4, arm: 4.3, pauld: 5.5, head: 6, plume: 6.1, shArm: 4.3 };
  // the cape: two edges behind him toward us; his whole back from behind, the hem a beat behind the sway
  const cape = [[sx - 7, chY - 2], [sx + 7, chY - 2], [sx + 7.8, chY + 4], [sx + 8.4 + t1, hipY + 4], [sx + 8.6 + t2, -9], [sx + 4.2 + t2 * 0.8, -7.4], [sx + 0.2 + t2 * 0.6, -9.6], [sx - 3.8 + t2 * 0.8, -7.2], [sx - 8.6 + t2, -9], [sx - 8.4 + t1, hipY + 4], [sx - 7.8, chY + 4]];
  sh.poly(cape, front ? "rRR" : RED, Z.cape, { lit: (i) => !front && i % 5 === 1 });
  if (!front) { sh.line([sx - 3, chY - 1.5], [sx + 3, chY - 1.5], "G", Z.cape + 0.1); sh.dot(sx - 3.8, chY - 1.2, "G", Z.cape + 0.1); sh.dot(sx + 3.8, chY - 1.2, "G", Z.cape + 0.1); }
  // the shield on his left arm
  const shC = [ls * 10.4 + sx, chY + (front ? 9.4 : 7.5) + swingF * 0.4];
  const aF = [[ls * 7 + sx, chY + 0.6], [ls * 9 + sx, chY + 4.2], [shC[0] - ls * 0.5, shC[1] + 0.5]];
  if (front) { sh.tube([aF[0], aF[1]], [2.5, 2.3], STEEL, Z.shArm); sh.tube([aF[1], aF[2]], 2.2, STEEL, Z.shArm + 0.01); }
  sh.stamp(front ? SHIELD : SHIELD_BK, shC[0], shC[1], Z.shield, { ax: 5, ay: 8 });
  // the sword upright in his right fist at the side's hand height (ONE pose: the carry)
  const hd = [rs * 9.8 + sx, chY + (sk.hdN[1] - sk.C[1])], el = [rs * 9.2 + sx, chY + 4 + swing * 0.3], shd = [rs * 7 + sx, chY + 0.6];
  sword(sh, hd, 0, Z.sword);
  // legs: forward is down the screen toward us, up it away
  for (const l of [...V.legs].sort((a, b) => (front ? a.fwd - b.fwd : b.fwd - a.fwd))) {
    const z = Z.legs + (front ? (l.fwd > 0 ? 0.5 : 0) : (l.fwd > 0 ? 0 : 0.5)) - 1;
    sh.tube([l.hip, l.knee, l.foot], [2.8, 2.5, 2.3], STEEL, z);
    sh.tube([[l.knee[0], l.knee[1] + (front ? 0.3 : -0.3)], [l.knee[0] + 0.01, l.knee[1]]], 1.7, STEEL, z + 0.05);
    sh.stamp(FOOT_F, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  // the trunk
  sh.tube([[sx, hipY - 4], [sx, C[1] + 5]], 4.6, STEEL, Z.torso - 0.05);
  sh.stamp(SKIRT, sx, hipY, Z.torso, { ax: 5, ay: 7 });
  if (front) sh.stamp(CHEST, sx, chY, Z.torso + 0.1, { ax: 5, ay: 4 });
  else sh.poly([[sx - 6, chY - 2], [sx + 6, chY - 2], [sx + 6.5, chY + 4], [sx + 5, hipY - 3], [sx - 5, hipY - 3], [sx - 6.5, chY + 4]], STEEL, Z.torso + 0.1);
  // the sword arm (front: over the body; behind: just above the torso, the fist under its cuff)
  sh.tube([shd, el], [2.6, 2.3], STEEL, Z.arm);
  sh.tube([el, hd], 2.2, STEEL, Z.arm + 0.01);
  sh.tube([hd, [hd[0] + 0.01, hd[1]]], front ? 2.2 : 1.6, STEEL, Z.fist, { lit: () => front });
  if (!front) { sh.tube([aF[0], aF[1]], [2.5, 2.3], STEEL, Z.shArm); sh.tube([aF[1], aF[2]], 2.2, STEEL, Z.shArm + 0.01); sh.tube([aF[2], [aF[2][0] + 0.01, aF[2][1]]], 1.6, STEEL, Z.fist); }
  sh.stamp(PAULD, shd[0], shd[1], Z.pauld, { ax: 4, ay: 4, flip: rs < 0 });
  sh.stamp(PAULD, aF[0][0], aF[0][1], Z.pauld, { ax: 4, ay: 4, flip: ls < 0 });
  // the head and the plume (toward us it arches up and back over the crown; from behind it runs down the helm's back)
  const pl = cl(vx * 2 + vx2 * 1.5, -3, 3), N = [V.N[0], V.N[1] + by];
  sh.stamp(front ? HEAD : HEAD_BK, N[0], N[1], Z.head, { ax: 5, ay: 13 });
  if (!front) for (const [x0, x1] of [[-3, -3.5 + t2 * 0.6], [2.5, 3 + t2 * 0.7], [-6, -6.5 + t2 * 0.9], [5.6, 6 + t2 * 0.9]]) sh.line([sx + x0, chY + 3], [sx + x1, -8.5], "r", Z.cape + 0.05);
  const r0 = [N[0], N[1] - 13.5];
  if (front) sh.tube([r0, [r0[0] - 2.2 - pl * 0.3, r0[1] - 3], [r0[0] - 5.4 - pl * 0.8, r0[1] - 2.4], [r0[0] - 6.8 - pl, r0[1] + 1]], [1.4, 2, 1.8, 1.1], RED, Z.plume, { lit: (u) => u < 0.5 });
  else sh.tube([[r0[0] + 0.5, r0[1]], [r0[0] + 0.5 + pl * 0.2, r0[1] + 3.6], [r0[0] + 0.5 + pl * 0.5, r0[1] + 7.6], [r0[0] + 0.5 + pl * 1.1, r0[1] + 11.4]], [1.5, 2, 1.9, 1.2], RED, Z.plume, { lit: (u) => u < 0.3 });
  return V;
};

const GUARD = { aN: [1.1, 0.95, 0], aF: [0.55, 0.72, 0], wrist: 0.35, shield: 0.06, fN: [-2, 0], fF: [2.4, 0] };
const GUARD_A = { aN: [1.1, 0.95, 0], aF: [0.55, 0.72, 0], wrist: 0.35, shield: 0.06, fN: [-2, 0], fF: [2.4, 0] };
// the game's nine keys (fig-knight.js), copied; two transit keys straightened (advisor's fix) so the blade stands
// clear of the helm: t 0.09 aN reach 0.8 -> 1.0, t 0.45 aN reach 0.95 -> 1.0 and wrist 0.20 -> 0.35. Every other key untouched.
const ATTACK_KEYS = [
  { t: 0, p: GUARD_A },
  { t: 0.09, e: "out", p: { rx: -0.4, drop: 0.25, lean: -0.04, twist: -0.2, rise: 0.15, aN: [1.1, 1.0, 0], wrist: 0.35, aF: [0.5, 0.75, 0], shield: -0.02, fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.18, e: "out", p: { rx: -1.1, drop: 0.55, lean: -0.1, twist: -0.6, rise: 0.35, hx: 0.6, aN: [3.4, 1, 0], wrist: 0.35, aF: [0.9, 0.8, 0], shield: -0.08, fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.38, e: "io", p: { rx: -1.6, drop: 0.8, lean: -0.15, twist: -0.8, rise: 0.5, hx: 0.7, aN: [3.5, 1, 0], wrist: 0.35, aF: [1.05, 0.8, 0], shield: -0.1, fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.45, e: "out", p: { rx: 0.4, drop: 1.0, lean: 0.05, twist: 0.1, rise: 0.2, hx: 0.6, aN: [1.7, 1.0, 0], wrist: 0.35, aF: [0.5, 0.8, 0], shield: 0.1, fN: [-2.4, 0], fF: [4, 0] } },
  { t: 0.5, e: "in3", p: { rx: 2.4, drop: 1.6, lean: 0.2, twist: 0.8, hx: 0.5, aN: [0.6, 1, 0], wrist: 0.35, aF: [0.2, 0.8, 0], shield: 0.25, fN: [-2.6, 0], fF: [6, 0] } },
  { t: 0.62, e: "out", p: { rx: 3, drop: 2, lean: 0.27, twist: 0.9, hx: 0.6, aN: [0.3, 0.96, 0], wrist: 0.1, aF: [0.05, 0.82, 0], shield: 0.3, fN: [-2.6, 0], fF: [6, 0] } },
  { t: 0.74, e: "io", p: { rx: 2.6, drop: 1.6, lean: 0.2, twist: 0.6, hx: 0.4, aN: [0.5, 0.94, 0], wrist: 0.1, aF: [0.15, 0.8, 0], shield: 0.25, fN: [-2.6, 0], fF: [6, 0] } },
  { t: 1, e: "io", p: GUARD_A },
];
const SIDE = {
  // the game's walk, verbatim, its stride scaled to this build
  walk: { ...GAME.walk, pose: (ph) => { const w = R.walkPose(ph, { stride: 6 * K, lift: 2.8 * K, swing: 0.4, bob: 1.2 * K }), a = Math.cos(ph * Math.PI * 2); return spread({ ...w, aN: [1.1 + 0.05 * a, 0.9, 0], wrist: 0.3 + 0.05 * a, aF: [0.5 + 0.18 * a, 0.72, 0], shield: 0.06 + 0.05 * a }); } },
  // the APPROVED cut: the game's nine keys (ATTACK_KEYS above), its 12 frames and 760 ms
  attack: { ...GAME.attack, pose: (ph) => spread(R.sampleKeys(ATTACK_KEYS, ph)) },
};
void GUARD;

const out = {}; export const PROBLEMS = [];
for (const [name, clip, w, ox] of [["walk", SIDE.walk, W, OX], ["attack", SIDE.attack, 80, 40.5]]) {
  const b = bake({ w, h: name === "attack" ? 64 : H, ox, clip, bones: BONES, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", smear: name === "attack" }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 44, h: H, ox: 21.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack };
