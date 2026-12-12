// The hero rig's worked example: WREN (picked idle: concept/hero-new-wren-eyes-2.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-archer.js: READY, the idle, the walk, the attack's seven keys), scaled to
// this figure; concept/hero-rig.js draws them. Brief: art/briefs/hero-rig.md, art/briefs/hero-rig-artist.md.
// Clips: walk (side, facing right), front (walking toward us), back (walking away), attack (side), stand (the idle).
import { Sheet, R, bake, checkSide, viewPose, checkView } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-wren-eyes-2.js";
import { CLIPS as BKC } from "./hero-new-wren-back.js";

export const NAME = "Wren on the game's skeleton";
export const LEGEND = { ...L0 };
const F0 = IDLE.idle.frames[0], FBLINK = IDLE.idle.frames[4], BK0 = BKC.stand.frames[0];
const TAU = Math.PI * 2;
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
// a stamp with one region moved by whole pixels (hair, a feather tip trailing a beat behind): the moved cells land
// only on empty cells or inside the region; what the move uncovers keeps its old letter (a 1-px smear, never a hole)
const nudge = (rows, [r0, r1, c0, c1], dx, dy = 0) => {
  if (!dx && !dy) return rows;
  const g = rows.map((r) => [...r]), inR = (i, j) => j >= r0 && j <= r1 && i >= c0 && i <= c1;
  for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) {
    const ch = rows[j][i], ti = i + dx, tj = j + dy;
    if (ch === "." || tj < 0 || tj >= g.length || ti < 0 || ti >= g[0].length) continue;
    if (inR(ti, tj) || rows[tj][ti] === ".") g[tj][ti] = ch;
  }
  return g.map((r) => r.join(""));
};
const rep = (rows, j, i, s) => { rows[j] = rows[j].slice(0, i) + s + rows[j].slice(i + s.length); };

// ---- her bones, in this figure's own pixels (the game's HUMAN proportions stretched to the new build) ----
// hips 19.5 above the ground, chest 15 above the hips; turned three-quarter, so shoulders and hips are set wide
export const BONES = { thigh: 9.6, shin: 8.6, ankle: 2, spine: 15, neck: 3, upper: 7, fore: 6.5, shN: -6.5, shF: 6, hipN: -3.5, hipF: 3.5 };
const K = 7 / 6;                       // the old figure drew its poses 7/6 up; strides and bobs scale the same
// the feet's paths sit under their own hips (three-quarter stance), not on one line
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });

// ---- stamps cut from the picked idle ----
const HEAD_R = { 1: [9, 13], 2: [9, 13], 3: [9, 18], 4: [9, 19], 5: [9, 21], 6: [12, 22], 7: [12, 24], 8: [12, 24], 9: [12, 25], 10: [11, 25], 11: [11, 23], 12: [10, 23], 13: [10, 23], 14: [10, 23], 15: [9, 22], 16: [9, 21], 17: [9, 21], 18: [9, 18] };   // x0 = 9, y0 = 1
const HEAD = cut(F0, HEAD_R), HEAD_BLINK = cut(FBLINK, HEAD_R);
// regions of the head stamp that trail (stamp rows / cols): the feather's tip, the ponytail below the ear
const FEATHER_TIP = [0, 2, 0, 4], TAIL = [13, 17, 0, 4];
const QUIVER = cut(F0, { 9: [8, 8], 10: [5, 9], 11: [4, 9], 12: [4, 9], 13: [5, 9], 14: [5, 9], 15: [5, 9], 16: [5, 9], 17: [5, 9], 18: [5, 9], 19: [5, 9], 20: [5, 9], 21: [6, 8] });   // x0 = 4, y0 = 9
// the torso with no arms on it (the idle's, its arms painted out): mantle, strap, belt, skirt. Column 0 = idle column 10, row 0 = idle row 18
const TORSO = [
  "..aFFFaSaFFFaa..",
  "aavvvvFaFFFfffa.",
  "avvvFFFGFFFFfffa",
  "avFFvfFgFFFffffa",
  "avFfFFfFFffffffa",
  "aaFaafffaaaFffaa",
  ".aavaaaFFFaaaaa.",
  "..avvvNFFFffa...",
  "..avvFFnFFffa...",
  "..avFfFFnFffa...",
  "..avfFfFfnffa...",
  "..aaaaaaaaaaa...",
  "..aNbbGGNNnna...",
  "..aNNNGgNNnna...",
  ".aaaaaaaaaaaafa.",
  ".avvvvvFFFFFfa..",
  "avvFFvFfFFFFffa.",
  "avFFfFffFfffffa.",
  "aFFfFFffFfffffa.",
  "aFfaaFffaaffffa.",
  "aaa..afa..aafa..",
];
// feet (toe to the right, ankle at column 2): flat; heel up (toe-off); toe up (heel strike)
const FOOT = ["aNNNna.", "annnnna", ".aaaaa."];
const FOOT_TOE = ["aNna...", "aNNna..", ".aNnna.", "..aaa.."];
const FOOT_HEEL = [".....a.", "aNNNnna", "annnnna", ".aaaa.."];
// which part of the step a foot is in (q = the walk's own foot clock, rig.js walkPose: 0 lands, 0.5 lifts)
const rollOf = (q) => { q = ((q % 1) + 1) % 1; return q < 0.07 || q > 0.92 ? "heel" : q > 0.36 && q < 0.66 ? "toe" : "flat"; };
// the boot: a tube over the lower shin whose first 1-2 px (the cuff) are the light leather
const cuffTone = (sh, a, b) => { const A = [Math.round(sh.gx(a[0])), Math.round(sh.gy(a[1]))], B = [Math.round(sh.gx(b[0])), Math.round(sh.gy(b[1]))], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  return (i, j, ch, T) => (ch !== T.d && ((i - A[0]) * dx + (j - A[1]) * dy) / L < 2 ? "b" : ch); };
const LEG_R = [2.7, 2.4, 2.3];        // thigh, knee, ankle: as thick as the idle's legs (6 px with the line)
const boot = (sh, k, an, z) => { const c = [k[0] * 0.35 + an[0] * 0.65, k[1] * 0.35 + an[1] * 0.65]; sh.tube([c, an], 2.4, "nNb", z, { lit: (u) => u < 0.5, tone: cuffTone(sh, c, an) }); };

const W = 52, H = 60, OX = 22.5;
const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = R.clamp(C[0] - lag1.C[0], -2.5, 2.5), sway = (p.sway || 0) + (o.walk ? -1.2 * Math.sin(F.ph * TAU * 2 - 0.6) : 0);
  const by = Math.round(P[1]) - P[1];            // the whole upper body rides the hips by whole pixels
  // the cloak down her back, its tail a beat behind
  const t = -vx * 1.5 + sway;
  sh.poly([[C[0] - 9, C[1] + 5], [C[0] - 3, C[1] + 3], [P[0] - 3, P[1] + 3], [P[0] - 6 + t * 0.6, P[1] + 5.5], [P[0] - 9.5 + t, P[1] + 4.5], [P[0] - 12.5 + t * 0.7, P[1] - 4], [C[0] - 11.5, C[1] + 8]], "fFv", 1);
  sh.stamp(QUIVER, C[0] - 9, C[1] + 0.5 + by, 1.5, { ax: 3, ay: 11 });
  // the far arm (the bow arm): sleeve, bracer, and the bow in its fist
  sh.tube([sF, eF], [2.6, 2.3], "fFf", 2);
  sh.tube([eF, hdF], 2.1, "nNN", 2.1);
  // the bow (fig-archer.js draw): turned by `bow` about the grip; drawn, its tips come back and the limbs bend deeper
  const bw = p.bow ?? 0.25, cs = Math.cos(bw), sn = Math.sin(bw), Rb = (x, y) => [hdF[0] + x * cs - y * sn, hdF[1] + x * sn + y * cs];
  const dr = p.draw || 0, flex = dr * 2.6, top = Rb(-4 - flex, -20 + flex * 0.5), bot = Rb(-4 - flex, 20 - flex * 0.5);
  sh.tube([top, Rb(1 - flex * 0.35, -11 + flex * 0.2), Rb(1.6, 0), Rb(1 - flex * 0.35, 11 - flex * 0.2), bot], [1.1, 1.5, 1.6, 1.5, 1.1], "nNb", 2.4, { lit: (u) => u < 0.45 });
  // the string: through the near fingers once she draws (over the chest, under the head and the near arm), else tip to tip
  const nock = dr > 0.12 ? hdN : null;
  if (nock) { sh.line(top, nock, "c", 5.5); sh.line(nock, bot, "c", 5.5); } else sh.line(top, bot, "c", 2.2);
  if (p.arrow > 0.5) {
    // the arrow: from the nock across the bow hand, its point a few px past the grip (under the head, so never over her face)
    const a0 = nock || Rb(-4, 0), tx = hdF[0] + 1, ty = hdF[1] - 0.5, l = Math.hypot(tx - a0[0], ty - a0[1]) || 1, ux = (tx - a0[0]) / l, uy = (ty - a0[1]) / l, L = l + 2.5;
    const at = (d) => [a0[0] + ux * d, a0[1] + uy * d], z = nock ? 5.6 : 2.5;
    sh.line(at(0.5), at(L), "b", z);
    sh.line(at(L), at(L + 1.6), "C", z + 0.01);
    sh.line(at(0), at(1.6), "R", z + 0.01);
  }
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 2.1, "sSk", 2.6);
  // the loosed arrow (the game draws it as fx): on the first two frames after the loose, flying on ahead of the bow hand
  if (o.flight != null && p.arrow <= 0.5) {
    const was = (k) => o.flight(F.ph - k) > 0.5, k = was(o.step) ? 0 : was(2 * o.step) ? 1 : -1;
    if (k >= 0) {
      const y = hdF[1] - 0.5, x0 = hdF[0] + 5 + 16 * k, x1 = hdF[0] + 15 + 16 * k;
      sh.line([x0 - 5, y], [x0 - 1, y], "C", 5.4);
      sh.line([x0 + 1, y], [x1, y], "b", 5.5);
      sh.line([x1, y], [x1 + 1.6, y], "C", 5.51);
      sh.line([x0, y], [x0 + 1.6, y], "R", 5.51);
    }
  }
  // legs: one tube each, the boot a second tube over the shin (its top is the boot's cuff), then the foot as it rolls
  const leg = (h, k, an, z, q) => {
    sh.tube([h, k, an], LEG_R, "nNb", z);
    boot(sh, k, an, z + 0.1);
    const roll = q == null ? "flat" : rollOf(q);
    if (roll === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
    else if (roll === "heel") sh.stamp(FOOT_HEEL, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
    else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  };
  leg(hF, kF, anF, 3, o.walk ? F.ph + 0.5 : null); leg(hN, kN, anN, 4, o.walk ? F.ph : null);
  sh.stamp(TORSO, P[0], P[1], 5, { ax: 7, ay: 18 });
  // the head: the feather's tip and the ponytail trail a beat behind the bob and the stride
  sh.stamp(trailHead(p.blink ? HEAD_BLINK : HEAD, F, o.walk ? 1 : 0, vx), N[0] + (p.hx || 0), N[1] + by, 6, { ax: 8, ay: 17 });
  // the near arm: the mantle's shoulder, the bracer, the fist
  sh.tube([sN, eN], [2.9, 2.4], "fFv", 7);
  sh.tube([eN, hdN], 2.1, "nNb", 7.1);
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.1, "sSk", 7.2);
  return sk;
};
// the hair and feather a beat behind: on each step the body drops and the tail is left up (then swings back);
// moving forward (vx) they stream back. Whole pixels only: at most one.
const trailHead = (rows, F, walk, vx = 0) => {
  const s = walk ? Math.sin(F.ph * TAU * 2 - 1.9) : 0;           // the step's bob, a beat late
  const tailX = (walk && s > 0.35) || vx > 0.6 ? -1 : 0, tipX = (walk && s < -0.35) || vx > 0.9 ? -1 : 0;
  return nudge(nudge(rows, TAIL, tailX), FEATHER_TIP, tipX);
};

// ---- toward us: the idle's own three-quarter head and torso, the legs and arms walking down the screen ----
const FOOT_F = ["aNNNna.", "annnnna", ".aaaaa."];
const FOOT_UP = [".aNNna.", ".annna.", "..aaa.."];             // a lifted foot: smaller, the sole tucked under
// a lifted foot reads as lifted: it rises a little more than the view's default and its knee comes up with it
const liftLegs = (V) => { for (const l of V.legs) { const up = Math.min(1.6, l.lift * 0.5); l.foot = [l.foot[0], l.foot[1] - up]; l.knee = [l.knee[0], Math.min(l.knee[1] - up * 0.7, l.foot[1])]; } return V; };
const drawFront = (sh, F) => {
  const V = liftLegs(viewPose(F, BONES, 1, { sway: 0.55 })), { sk } = F, { P, C } = sk, by = Math.round(P[1]) - P[1], sx = V.sx;
  const t = 1.2 * Math.sin(F.ph * TAU * 2 - 0.6);
  sh.poly([[sx - 9, C[1] + 5], [sx - 3, C[1] + 3], [sx - 3, P[1] + 3], [sx - 6 + t * 0.4, P[1] + 5.5], [sx - 9.5 + t * 0.6, P[1] + 4.5], [sx - 12.5 + t * 0.4, P[1] - 4], [sx - 11.5, C[1] + 8]], "fFv", 1);
  sh.stamp(QUIVER, sx - 9, C[1] + 0.5 + by, 1.5, { ax: 3, ay: 11 });
  const [aN, aF] = V.arms;
  // the bow upright in the far fist, at her side; the fist rises and falls a pixel with the arm's swing
  const bh = [sx + 11.5, C[1] + 7.5 + by + Math.round(-aF.fwd * 0.6)];
  sh.tube([aF.sh, [sx + 9, C[1] + 5], bh], [2.6, 2.3, 2.1], "fFf", 2);
  sh.line([bh[0] - 2, bh[1] - 20], [bh[0] - 2, bh[1] + 20], "c", 2.2);
  sh.tube([[bh[0] - 1.5, bh[1] - 21], [bh[0] + 1, bh[1] - 11], [bh[0] + 1.5, bh[1]], [bh[0] + 1, bh[1] + 11], [bh[0] - 1.5, bh[1] + 21]], [1.1, 1.5, 1.6, 1.5, 1.1], "nNb", 2.4, { lit: (u) => u < 0.45 });
  sh.tube([bh, [bh[0] + 0.01, bh[1]]], 2.1, "sSk", 2.6);
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 3 + (l.fwd > 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], LEG_R, "nNb", z);
    boot(sh, l.knee, l.foot, z + 0.1);
    sh.stamp(l.lift > 1.2 ? FOOT_UP : FOOT_F, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  sh.stamp(TORSO, sx, P[1], 5, { ax: 7, ay: 18 });
  sh.stamp(trailHead(HEAD, F, 1), V.N[0], V.N[1] + by, 6, { ax: 8, ay: 17 });
  sh.tube([aN.sh, aN.el], [2.9, 2.4], "fFv", 7);
  sh.tube([aN.el, aN.hd], 2.1, "nNb", 7.1);
  sh.tube([aN.hd, [aN.hd[0] + 0.01, aN.hd[1]]], 2.1, "sSk", 7.2);
  return V;
};

// ---- away from us: head, back and quiver cut from round 22's back drawing (hero-new-wren-back.js STAND; drawings
// only, none of its motion), legs and arms from the side walk's skeleton (viewPose, s = -1).
// Her right (near) side is on screen-RIGHT from behind; the bow is in her LEFT fist, screen-left.
// The BACK stack (art/briefs/views-artist.md; here higher z = nearer us = further behind her):
//   1 bow, 2-2.5 legs, 3.6 fists, 4.3 arms, 5 cloak + mantle + quiver, 5.6 ponytail, 6 head.
const BK_HEAD = cut(BK0, { 0: [10, 24], 1: [10, 24], 2: [10, 24], 3: [10, 24], 4: [10, 24], 5: [10, 24], 6: [10, 24], 7: [10, 24], 8: [10, 24], 9: [10, 24], 10: [11, 24], 11: [11, 22], 12: [11, 22], 13: [11, 22], 14: [11, 22], 15: [11, 22], 16: [11, 22] });   // x0 = 10, y0 = 0
for (const [j, r] of [[11, "aSooHHhHHHha"], [12, "aSooHHhHHHha"], [13, "aSooHHhHHhha"], [14, "asaoHHhHHhha"], [15, "..asoHhHHhha"], [16, "..aaaGGggaa."]]) BK_HEAD[j] = BK_HEAD[j].slice(0, 1) + r + BK_HEAD[j].slice(13);
const BK_TIP = [0, 2, 10, 14];        // the feather's tip (stamp rows / cols)
const BK_BODY = (() => {
  const rows = cut(BK0, { 10: [23, 28], 11: [23, 28], 12: [23, 28], 13: [23, 28], 14: [23, 28], 15: [23, 28], 16: [23, 28], 17: [8, 28], 18: [8, 28], 19: [8, 28], 20: [8, 28], 21: [8, 28], 22: [10, 26], 23: [10, 26], 24: [10, 26], 25: [10, 26], 26: [9, 26], 27: [9, 26], 28: [10, 25], 29: [10, 26], 30: [10, 26], 31: [10, 26], 32: [10, 26], 33: [10, 26], 34: [10, 26], 35: [10, 26], 36: [10, 26], 37: [10, 26], 38: [10, 26] });   // x0 = 8, y0 = 10 (the quiver's fletchings stand from row 10)
  // the ponytail is its own stamp: under it, the mantle (light on the left, as the light falls)
  rep(rows, 7, 8, "aaaa"); rep(rows, 8, 7, "vFFFFF"); rep(rows, 9, 7, "FFFFF"); rep(rows, 10, 8, "FFFF"); rep(rows, 11, 8, "aFa");
  // the round-22 left arm's bracer edge and the sleeve stub at col 9: painted out (the rig draws the arms)
  rep(rows, 16, 1, "a"); rep(rows, 17, 1, "a");
  return rows;
})();
// the ponytail: four wide with its line, a dark right edge, so the mantle shows on both sides (column 2 = under the neck)
const BK_TAIL = [".aHha.", ".aHha.", ".aHha.", ".aHha.", ".aha..", "..a..."];
const FOOT_B = ["aNNNna", "annnna", ".aaaa."];                    // a heel seen from behind
const FOOT_BUP = [".aNNa.", ".abba.", "..aa.."];                  // lifted: the sole shows
const drawBack = (sh, F) => {
  const V = liftLegs(viewPose(F, BONES, -1, { sway: 0.55, shW: 8.2 })), { sk } = F, { P } = sk, by = Math.round(P[1]) - P[1], sx = V.sx;
  const [aN, aF] = V.arms;                                       // aN on screen-right (her right), aF screen-left (the bow)
  // her right arm hangs 1.5 px further out, so its sleeve and fist show past the quiver and the cloak's edge
  for (const k of ["sh", "el", "hd"]) aN[k] = [aN[k][0] + 1.5, aN[k][1]];
  // the bow upright 1.5 px outboard of the left fist: the stave's curve outside the arm, the string inboard
  const bh = [Math.round(aF.hd[0]) - 1.5, Math.round(aF.hd[1] + by)];
  sh.tube([[bh[0] + 1, bh[1] - 21], [bh[0] - 1.2, bh[1] - 11], [bh[0] - 1.8, bh[1]], [bh[0] - 1.2, bh[1] + 11], [bh[0] + 1, bh[1] + 21]], [1.1, 1.5, 1.6, 1.5, 1.1], "nNb", 1, { lit: (u) => u < 0.45 });
  sh.line([bh[0] + 2.2, bh[1] - 20], [bh[0] + 2.2, bh[1] + 20], "c", 0.9);
  // legs: the one stepping away (up the screen) is further from us, so lower
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 2 + (l.fwd > 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], LEG_R, "nNb", z);
    boot(sh, l.knee, l.foot, z + 0.1);
    sh.stamp(l.lift > 1.2 ? FOOT_BUP : FOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  // fists (small, no highlight), then both arms at one depth just over the torso, under the cloak and quiver
  for (const a of [aN, aF]) sh.tube([a.hd, [a.hd[0] + 0.01, a.hd[1]]], 1.5, "sSS", 3.6);
  for (const a of [aN, aF]) { sh.tube([a.sh, a.el], [2.6, 2.3], "fFv", 4.3); sh.tube([a.el, [a.hd[0], a.hd[1] - 1]], 2, "nNb", 4.35); }
  sh.stamp(BK_BODY, P[0] + sx * 0.5, P[1], 5, { ax: 9, ay: 26 });
  // the ponytail swings a beat behind the step, side to side
  const sw = Math.sin(F.ph * TAU - 1.2), tx = sw > 0.45 ? 1 : sw < -0.45 ? -1 : 0, ty = Math.sin(F.ph * TAU * 2 - 1.9) > 0.5 ? 1 : 0;
  sh.stamp(BK_TAIL, V.N[0] + tx, V.N[1] + by + ty, 5.6, { ax: 2, ay: 0 });
  sh.stamp(nudge(BK_HEAD, BK_TIP, Math.sin(F.ph * TAU * 2 - 1.9) < -0.35 ? 1 : 0), V.N[0], V.N[1] + by, 6, { ax: 7, ay: 17 });
  return V;
};

// ---- the side clips: the game's own poses (fig-archer.js CLIPS), strides and bobs x K ----
const READY = { aw: 0, aF: [0.72, 0.78, 0], bow: 0.32, aN: [0.42, 0.74, 0], draw: 0, arrow: 0, fN: [-1.8, 0], fF: [2, 0] };
const SIDE = {
  walk: {
    n: 8, ms: 680, loop: true, lag: 0.08,
    pose: (ph) => { const w = R.walkPose(ph, { stride: 5.6 * K * 0.92, lift: 2.8 * K, swing: 0.5, bob: 1.2 * K }), a = Math.cos(ph * TAU); return spread({ ...w, aF: [0.62 + 0.14 * a, 0.74, 0], bow: 0.5 + 0.08 * a, draw: 0, arrow: 0 }); },
  },
  // the game's idle: a slow breath (rise), the bow arm settling, a sway, a blink
  stand: {
    n: 8, ms: 1900, loop: true, lag: 0.1,
    pose: (ph) => { const b = Math.sin(ph * TAU), b2 = Math.sin(ph * TAU - 1); return spread({ ...READY, rise: (0.5 + 0.5 * b) * K, aF: [0.72, 0.78 - 0.03 * (0.5 + 0.5 * b), 0], bow: 0.32 + 0.02 * b2, sway: b2 * 0.8, blink: ph >= 0.5 && ph < 0.62 ? 1 : 0 }); },
  },
};
SIDE.attack = {
  n: 14, ms: 1000, loop: false, lag: 0.06,
  pose: (ph) => spread(R.sampleKeys([
    { t: 0, p: { ...READY, arrow: 1 } },
    { t: 0.14, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.2, 0.56, 0], draw: 0.15, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 0.4, e: "out", p: { aw: 1, rx: -0.6, lean: -0.06, twist: -0.7, rise: 0.6, aF: [1.5, 1, 0], bow: 0, aN: [1.45, 0.66, 1], draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.58, e: "io", p: { aw: 1, rx: -0.8, lean: -0.08, twist: -0.8, rise: 1, aF: [1.52, 1, 0], bow: 0, aN: [1.47, 0.68, 1], draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.64, e: "in3", p: { aw: 1, rx: -0.3, lean: -0.02, twist: -1, rise: 0.6, aF: [1.46, 1, 0], bow: 0.16, aN: [2.75, 0.62, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.78, e: "out", p: { aw: 0.4, rx: 0, lean: 0, twist: -0.8, aF: [1.3, 0.96, 0], bow: 0.24, aN: [3.1, 0.6, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.9, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.2, 0.56, 0], draw: 0.15, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 1, e: "io", p: { ...READY, arrow: 1 } },
  ], ph)),
};
const out = {}; export const PROBLEMS = [];
for (const [name, drawView] of [["front", drawFront], ["back", drawBack]]) {
  const b = bake({ w: 44, h: H, ox: 20.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const atk = name === "attack";        // the attack's sheet is wider: the loosed arrow flies on past the bow
  const b = bake({ w: atk ? 82 : W, h: H, ox: OX, clip, bones: BONES, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", flight: atk ? (q) => clip.pose(q).arrow : null, step: 1 / (clip.n - 1) }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
