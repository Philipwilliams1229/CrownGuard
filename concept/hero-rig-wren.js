// The hero rig's worked example: WREN (picked idle: concept/hero-new-wren-eyes-2.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-archer.js: READY, the walk, the attack's seven keys), scaled to this
// figure; concept/hero-rig.js draws them. Brief: art/briefs/hero-rig.md.
import { Sheet, R, bake, checkSide, viewPose, checkView } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-wren-eyes-2.js";

export const NAME = "Wren on the game's skeleton";
export const LEGEND = { ...L0 };
const F0 = IDLE.idle.frames[0];
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };

// ---- her bones, in this figure's own pixels (the game's HUMAN proportions stretched to the new build) ----
// hips 19.5 above the ground, chest 15 above the hips; turned three-quarter, so shoulders and hips are set wide
export const BONES = { thigh: 9.6, shin: 8.6, ankle: 2, spine: 15, neck: 3, upper: 7, fore: 6.5, shN: -6.5, shF: 6, hipN: -3.5, hipF: 3.5 };
const K = 7 / 6;                       // the old figure drew its poses 7/6 up; strides and bobs scale the same
// the feet's paths sit under their own hips (three-quarter stance), not on one line
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });

// ---- stamps cut from the picked idle ----
const HEAD = cut(F0, { 1: [9, 13], 2: [9, 13], 3: [9, 18], 4: [9, 19], 5: [9, 21], 6: [12, 22], 7: [12, 24], 8: [12, 24], 9: [12, 25], 10: [11, 25], 11: [11, 23], 12: [10, 23], 13: [10, 23], 14: [10, 23], 15: [9, 22], 16: [9, 21], 17: [9, 21], 18: [9, 18] });   // x0 = 9, y0 = 1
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
const FOOT = ["aNNNna.", "annnnna", ".aaaaa."], FOOT_TOE = ["aNna...", "aNNna..", ".aNnna.", "..aaa.."];

const W = 52, H = 60, OX = 22.5;
const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = R.clamp(C[0] - lag1.C[0], -2.5, 2.5), vx2 = R.clamp(lag1.C[0] - lag2.C[0], -2.5, 2.5), sway = (p.sway || 0) + (o.walk ? -1.2 * Math.sin(F.ph * Math.PI * 4 - 0.6) : 0);
  const by = Math.round(P[1]) - P[1];            // the whole upper body rides the hips by whole pixels
  // the cloak down her back, its tail a beat behind
  const t = -vx * 1.5 + sway;
  sh.poly([[C[0] - 9, C[1] + 5], [C[0] - 3, C[1] + 3], [P[0] - 3, P[1] + 3], [P[0] - 6 + t * 0.6, P[1] + 5.5], [P[0] - 9.5 + t, P[1] + 4.5], [P[0] - 12.5 + t * 0.7, P[1] - 4], [C[0] - 11.5, C[1] + 8]], "fFv", 1);
  sh.stamp(QUIVER, C[0] - 9, C[1] + 0.5 + by, 1.5, { ax: 3, ay: 11 });
  // the far arm (the bow arm) and the bow in its fist
  sh.tube([sF, eF], [2.6, 2.3], "fFf", 2);
  sh.tube([eF, hdF], 2.1, "nNN", 2.1);
  const bw = p.bow ?? 0.25, cs = Math.cos(bw), sn = Math.sin(bw), Rb = (x, y) => [hdF[0] + x * cs - y * sn, hdF[1] + x * sn + y * cs];
  const dr = p.draw || 0, flex = dr * 2.6, top = Rb(-4 - flex, -20 + flex * 0.5), bot = Rb(-4 - flex, 20 - flex * 0.5);
  sh.line(top, bot, "c", 2.2);
  sh.tube([top, Rb(1, -11), Rb(1.6, 0), Rb(1, 11), bot], [1.1, 1.5, 1.6, 1.5, 1.1], "nNb", 2.4, { lit: (u) => u < 0.45 });
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 2.1, "sSk", 2.6);
  // legs: one tube each, the boot a second tube over the shin (its top is the boot's cuff line), then the foot
  const leg = (h, k, an, z, lift, fx) => {
    sh.tube([h, k, an], 2.1, "nNb", z);
    sh.tube([[k[0] * 0.35 + an[0] * 0.65, k[1] * 0.35 + an[1] * 0.65], an], 2.1, "nNb", z + 0.1, { lit: (u) => u < 0.5 });
    const toe = lift > 0.8 && k[0] - an[0] > 2.5;
    sh.stamp(toe ? FOOT_TOE : FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: toe ? 3 : 2 });
  };
  leg(hF, kF, anF, 3, p.fF[1]); leg(hN, kN, anN, 4, p.fN[1]);
  sh.stamp(TORSO, P[0], P[1], 5, { ax: 7, ay: 18 });
  sh.stamp(p.blink ? HEAD : HEAD, N[0] + (p.hx || 0), N[1] + by, 6, { ax: 8, ay: 17 });
  // the near arm: the mantle's shoulder, the bracer, the fist
  sh.tube([sN, eN], [2.9, 2.4], "fFv", 7);
  sh.tube([eN, hdN], 2.1, "nNb", 7.1);
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.1, "sSk", 7.2);
  return sk;
};

// ---- toward us: the idle's own three-quarter head and torso, the legs and arms walking down the screen ----
const FOOT_F = ["aNNNna.", "annnnna", ".aaaaa."];
const drawFront = (sh, F) => {
  const V = viewPose(F, BONES, 1, { sway: 0.8 }), { sk } = F, { p, P, C } = sk, by = Math.round(P[1]) - P[1], sx = V.sx;
  const t = 1.2 * Math.sin(F.ph * Math.PI * 4 - 0.6);
  sh.poly([[sx - 9, C[1] + 5], [sx - 3, C[1] + 3], [sx - 3, P[1] + 3], [sx - 6 + t * 0.4, P[1] + 5.5], [sx - 9.5 + t * 0.6, P[1] + 4.5], [sx - 12.5 + t * 0.4, P[1] - 4], [sx - 11.5, C[1] + 8]], "fFv", 1);
  sh.stamp(QUIVER, sx - 9, C[1] + 0.5 + by, 1.5, { ax: 3, ay: 11 });
  const [aN, aF] = V.arms;
  // the bow upright in the far fist, at her side
  const bh = [sx + 11.5, C[1] + 7.5 + by];
  sh.tube([aF.sh, [sx + 9, C[1] + 5], bh], [2.6, 2.3, 2.1], "fFf", 2);
  sh.line([bh[0] - 2, bh[1] - 20], [bh[0] - 2, bh[1] + 20], "c", 2.2);
  sh.tube([[bh[0] - 1.5, bh[1] - 21], [bh[0] + 1, bh[1] - 11], [bh[0] + 1.5, bh[1]], [bh[0] + 1, bh[1] + 11], [bh[0] - 1.5, bh[1] + 21]], [1.1, 1.5, 1.6, 1.5, 1.1], "nNb", 2.4, { lit: (u) => u < 0.45 });
  sh.tube([bh, [bh[0] + 0.01, bh[1]]], 2.1, "sSk", 2.6);
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 3 + (l.fwd > 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], 2.1, "nNb", z);
    sh.tube([[l.knee[0] * 0.35 + l.foot[0] * 0.65, l.knee[1] * 0.35 + l.foot[1] * 0.65], l.foot], 2.1, "nNb", z + 0.1, { lit: (u) => u < 0.5 });
    sh.stamp(FOOT_F, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  sh.stamp(TORSO, sx, P[1], 5, { ax: 7, ay: 18 });
  sh.stamp(HEAD, V.N[0], V.N[1] + by, 6, { ax: 8, ay: 17 });
  sh.tube([aN.sh, aN.el], [2.9, 2.4], "fFv", 7);
  sh.tube([aN.el, aN.hd], 2.1, "nNb", 7.1);
  sh.tube([aN.hd, [aN.hd[0] + 0.01, aN.hd[1]]], 2.1, "sSk", 7.2);
  return V;
};

const READY = { aw: 0, aF: [0.72, 0.78, 0], bow: 0.32, aN: [0.42, 0.74, 0], draw: 0, arrow: 0, fN: [-1.8, 0], fF: [2, 0] };
const SIDE = {
  walk: {
    n: 8, ms: 680, loop: true, lag: 0.08,
    pose: (ph) => { const w = R.walkPose(ph, { stride: 5.6 * K * 0.92, lift: 2.8 * K, swing: 0.5, bob: 1.2 * K }), a = Math.cos(ph * Math.PI * 2); return spread({ ...w, aF: [0.62 + 0.14 * a, 0.74, 0], bow: 0.5 + 0.08 * a, draw: 0, arrow: 0 }); },
  },
};
SIDE.attack = {
  n: 14, ms: 1000, loop: false, lag: 0.06,
  pose: (ph) => spread(R.sampleKeys([
    { t: 0, p: { ...READY, arrow: 1 } },
    { t: 0.14, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.2, 0.56, 0], draw: 0.15, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 0.4, e: "out", p: { aw: 1, rx: -0.6, lean: -0.06, twist: -0.7, rise: 0.6, aF: [1.5, 1, 0], bow: 0, aN: [1.8, 0.38, 1], draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.58, e: "io", p: { aw: 1, rx: -0.8, lean: -0.08, twist: -0.8, rise: 1, aF: [1.52, 1, 0], bow: 0, aN: [1.82, 0.42, 1], draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.64, e: "in3", p: { aw: 1, rx: -0.3, lean: -0.02, twist: -1, rise: 0.6, aF: [1.46, 1, 0], bow: 0.16, aN: [2.75, 0.62, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.78, e: "out", p: { aw: 0.4, rx: 0, lean: 0, twist: -0.8, aF: [1.3, 0.96, 0], bow: 0.24, aN: [3.1, 0.6, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 1, e: "io", p: READY },
  ], ph)),
};
const out = {}; export const PROBLEMS = [];
{ const b = bake({ w: 44, h: H, ox: 20.5, clip: SIDE.walk, bones: BONES, name: "front", check: null, draw: (sh, F) => { const V = drawFront(sh, F); for (const m of checkView(V)) PROBLEMS.push(`front ph ${F.ph.toFixed(2)}: ${m}`); } }); out.front = { ms: b.ms, frames: b.frames }; }
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk" }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
