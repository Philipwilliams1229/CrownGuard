// The hero rig: YSOLDE THE STORMCALLER (picked idle: concept/hero-new-ysolde-mouth-2.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-storm.js: READY, the walk, the cast's seven keys), strides and offsets
// scaled to this figure (K); concept/hero-rig.js draws them. Brief: art/briefs/hero-rig-artist.md, worked example
// concept/hero-rig-wren.js. Back drawings cut from concept/hero-new-ysolde-back.js (head, mantle, hair only).
//
// Sides, read from the picked idle (one pose, many pictures): the staff is in the fist on SCREEN RIGHT (her left hand in
// this three-quarter turn), the free hand hangs on screen left. So the rig's NEAR arm (the game's staff arm, aN) hangs
// from the screen-right shoulder (BONES.shN > 0) and the FAR arm (the game's free arm, aF) from the screen-left one; the
// game's numbers are unchanged. (The game figure holds the staff in her right hand; the idle drawing decides here.)
// Toward us the staff stays on screen right, from behind on screen left.
import { Sheet, R, bake, checkSide, viewPose, checkView } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-ysolde-mouth-2.js";
import { CLIPS as BK } from "./hero-new-ysolde-back.js";
import { CLIPS as GAME, BONES as GAME_BONES, staffAngle as gameStaff } from "../src/render/pix/fig-storm.js";

export const NAME = "Ysolde on the game's skeleton";
// Y: the spell light's white-hot core (only while she casts)
export const LEGEND = { ...L0, Y: "#eaf8ff" };
const F0 = IDLE.idle.frames[0], B0 = BK.stand.frames[0];
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
const span = (y0, y1, x0, x1) => Object.fromEntries([...Array(y1 - y0 + 1)].map((_, i) => [y0 + i, [x0, x1]]));

// ---- her bones, in this figure's own pixels: hips at the belt (row 32 of the idle), chest at the mantle's clasp (row 19),
// shoulders at the mantle's two ends. The game's HUMAN legs drawn 1.22x were 18 * 1.22 = 22 px; these are 23.8.
export const BONES = { thigh: 11.5, shin: 11, ankle: 2, spine: 12.2, neck: 2, upper: 7.8, fore: 7.4, shN: 5.5, shF: -5.5, hipN: -3, hipF: 3 };
const K = 1.3;                         // strides, lunges and bobs scale with the legs
const spread = (p) => ({ ...p, fN: [p.fN[0] * K + BONES.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES.hipF * 0.85, p.fF[1] * K], rx: (p.rx || 0) * K, drop: (p.drop || 0) * K, rise: (p.rise || 0) * K });

// THE GRIP (the game's rule): staff angle = forearm direction + GRIP + wrist. The game's staff leans 0.49 forward at READY;
// the picked idle stands it upright, so GRIP is set to give this build's forearm an upright staff at READY. Every change
// of angle after that is the forearm's, as in the game.
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
const READY_G = GAME.attack.pose(0);
const GRIP = 0.04 - forearm(R.solve(spread(READY_G), BONES));
const staffAngle = (sk) => forearm(sk) + GRIP + R.clamp(sk.p.wrist || 0, -0.35, 0.35);
export const GAME_READY_STAFF = gameStaff(R.solve(READY_G, GAME_BONES));

// ---- stamps cut from the picked idle (anchors: N = idle col 15 row 17, C = col 15 row 19, P = col 15 row 32) ----
const HEAD = cut(F0, span(5, 16, 8, 21));                                                     // x0 8, y0 5
const MANTLE = [                                                                              // idle cols 6..23, rows 17..24, arms out
  "..aaaaaaSaaSaIha..",
  ".aSTTTTSawmaaHhaa.",
  "aSTTTSSaaCcaaHhasa",
  "aSTSSSSaSaaSahhasa",
  "aSSSSSSSSSSSahhasa",
  ".aSSSSSSSssssahaaa",
  ".aassssaaaaaaaa...",
  "...aaaa...........",
];
const BELT = ["aaaaaaaa.", "allpppppa", "ammpppppa", "aaaaaaaaa"];                             // idle cols 13..21, rows 28..31
const FOOT = ["aBBBba.", "abBbbba", ".aaaaa."], FOOT_TOE = ["aBba...", "aBBba..", ".abbba.", "..aaa.."];
const FIST = ["aaaaaa", "aLKKka", "aKKKka", "akkkka", ".aaaa."];                                // round the staff, idle rows 22..26
const HAND = ["aKKka", "akkka", ".aaa."];                                                     // the free hand, idle rows 35..37
const CRYSTAL = ["..aa..", ".aCca.", "aCXCa.", "aXXCca", "aCXcca", ".aCca."];                  // idle rows 0..5, cols 25..30
const CRYSTAL_LIT = ["..aa..", ".aXCa.", "aXYXa.", "aYYXCa", "aXYCca", ".aXCa."];
const CRYSTAL_HOT = ["..aa..", ".aYXa.", "aYYYa.", "aYYYXa", "aXYYCa", ".aYXa."];

// ---- from behind (concept/hero-new-ysolde-back.js; anchors N = col 19 row 17, C = col 19 row 19) ----
const BHEAD = cut(B0, span(5, 16, 12, 25));                                                   // x0 12, y0 5
// the mantle from behind, drawn to this body's shoulders (the round-22 one was cut for a wider back), lit upper left
const BMANTLE = [
  "....aaaaaaaaa....",
  "..aaTTTTSSSSsaa..",
  ".aTTTSSSSSSSsssa.",
  "aTTSSSSSSSSSssssa",
  "aTSSSSSSSSSsssssa",
  "aSSSSSSSSSssssssa",
  ".aassSSSSSssssaa.",
  "...aaaaaaaaaaa...",
];                                                                                            // centre col 8, C on row 2
const BHAIR_TOP = cut(B0, span(16, 26, 16, 22));                                              // x0 16, y0 16: the tie and the hair over the mantle
const BHAIR = cut(B0, { 27: [17, 22], 28: [17, 22], 29: [17, 22], 30: [17, 22], 31: [17, 22], 32: [17, 22], 33: [17, 22], 34: [17, 21], 35: [18, 20], 36: [18, 20] });   // x0 17, y0 27
const ROBE = { d: "q", b: "Q", l: "V" }, WOODM = { d: "n", b: "N", l: "O" };

// the hem band: under the skirt's bottom line, a row of mid robe, then the storm-blue band (lit left, dark right)
const hemBand = (sh, part, split) => {
  const low = new Map();
  for (const k of part.cells.keys()) { const i = k % sh.w, j = (k - i) / sh.w; if (!low.has(i) || j > low.get(i)) low.set(i, j); }
  for (const [i, j] of low) {
    const lit = i < split;
    for (const [dj, ch] of [[1, lit ? "Q" : "q"], [2, lit ? "C" : "c"]]) { const k = (j - dj) * sh.w + i, c = part.cells.get(k); if (c && c !== "a") part.cells.set(k, ch); }
  }
};
// the robe's right side in shade
const shadeRight = (sh, part, x0) => { for (const [k, ch] of part.cells) { const i = k % sh.w; if (i > x0 && ch === "Q") part.cells.set(k, "q"); } };

// the staff from the fist: a 2-px shaft with the navy line on both sides, a silver cup and claw, the crystal upright in it
const STAFF_DN = 26, STAFF_UP = 15;
const SILVER = { d: "d", b: "m", l: "l" };
// slide: how far the shaft has run up through the fist (a thrust lets the staff slide forward; 0 = the idle's grip)
const drawStaff = (sh, hd, a, z, glow = 0, crackle = 0, seed = 0, slide = 0) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const hx = Math.round(sh.gx(hd[0])) + 0.5 - sh.ox, hy = hd[1];          // the shaft's centre line between two pixels
  const at = (t, s = 0) => [hx + d[0] * (t + slide) + n[0] * s, hy + d[1] * (t + slide) + n[1] * s];
  const q = (t0, t1, w, w1 = w) => [at(t0, -w), at(t1, -w1), at(t1, w1), at(t0, w)];
  const U = STAFF_UP;
  sh.poly(q(-STAFF_DN, U, 2), WOODM, z);
  sh.poly(q(-STAFF_DN - 0.3, -STAFF_DN + 3, 2.05), SILVER, z + 0.01);   // the iron foot
  // the idle's cup: a silver bowl widening from the shaft, two prongs standing up from its rim round the crystal
  sh.poly(q(U - 0.5, U + 4.5, 2.3, 4.2), SILVER, z + 0.02);
  for (const sd of [-1, 1]) sh.rod(at(U + 4, sd * 3.1), at(U + 7.6, sd * 3.1), sd < 0 ? "m" : "d", z + 0.03);
  sh.dot(...at(U + 2.6, -1.6), "w", z + 0.035);
  const c = at(U + 8.6);
  if (Math.abs(a) < 0.2) {
    const st = glow > 1.15 ? CRYSTAL_HOT : glow > 0.6 ? CRYSTAL_LIT : CRYSTAL;
    sh.stamp(st, c[0], c[1], z + 0.04, { ax: 2, ay: 3 });
  } else {
    // tilted: a kite along the staff's axis, seated between the prongs (Fable's shape, moved up the cup's 4.5 px)
    const K0 = U + 4.5, tone = glow > 1.15 ? { d: "X", b: "Y", l: "Y" } : glow > 0.6 ? { d: "C", b: "X", l: "Y" } : { d: "c", b: "C", l: "X" };
    sh.poly([at(K0 + 0.5, -2), at(K0 + 3.5, -3.6), at(K0 + 8.5, 0), at(K0 + 3.5, 3.6), at(K0 + 0.5, 2)], tone, z + 0.05);
  }
  // the spell light: a few lit pixels about the crystal, never more than a ring of sparks
  if (crackle > 0.3) for (let i = 0; i < 5; i++) {
    const an = (seed * 1.7 + i * 1.256) % (Math.PI * 2), r = 4.4 + (i % 2) * 1.4 * crackle;
    sh.dot(c[0] + 0.5 + Math.cos(an) * r, c[1] - 0.5 + Math.sin(an) * r, i % 2 ? "X" : "Y", z + 0.05);
  }
  return c;
};

const W = 72, H = 62, OX = 22;
const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = R.clamp(C[0] - lag1.C[0], -2.5, 2.5), vx2 = R.clamp(lag1.C[0] - lag2.C[0], -2.5, 2.5), sway = p.sway || 0;
  const by = Math.round(P[1]) - P[1];
  // the hair down her back, its tail a beat behind (the game's t1 / t2, scaled)
  const t1 = R.clamp(-(-vx * 1.6 + sway * 0.6) * K, -3, 3), t2 = R.clamp(-(-vx * 2.4 - vx2 * 2 + sway) * K, -4, 4), hx = N[0], hy = N[1] + by;
  const hair = sh.poly([[hx - 6, hy - 8], [hx - 8, hy - 3], [hx - 10 + t1 * 0.2, hy], [hx - 12 + t1 * 0.5, hy + 3], [hx - 13 + t1 * 0.8, hy + 8], [hx - 13 + t2 * 0.8, hy + 15], [hx - 12 + t2, hy + 18.5], [hx - 9 + t2, hy + 18], [hx - 7.5 + t2 * 0.6, hy + 11], [hx - 7, hy + 4], [hx - 6, hy - 3]], { d: "h", b: "H", l: "I" }, 1);
  sh.line([hx - 9.5 + t1 * 0.4, hy + 2], [hx - 10.5 + t2 * 0.8, hy + 15], "h", 1.1);
  // the legs walk under the robe; only the boots (and a lifted shin) show below the hem
  const leg = (h, k, an, z, lift) => {
    sh.tube([h, k, an], 2.1, { d: "b", b: "B", l: "B" }, z);
    const toe = lift > 0.9 * K && k[0] - an[0] > 3;
    sh.stamp(toe ? FOOT_TOE : FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: toe ? 3 : 2 });
  };
  leg(hF, kF, anF, 2, p.fF[1]); leg(hN, kN, anN, 2.5, p.fN[1]);
  // the robe's skirt: its hem spreads with the two feet, kicks up over a stepping foot and trails a beat behind
  const fx0 = Math.min(anN[0], anF[0]), fx1 = Math.max(anN[0], anF[0]), fc = (anN[0] + anF[0]) / 2;
  const hemF = Math.max(fx1 + 5.5, fc + 9) - R.clamp(vx * 0.9 * K, -1.5, 1.5), hemB = Math.min(fx0 - 6, fc - 10) - R.clamp(vx * 2.2 * K, -2.5, 2.5);
  const sw = p.fN[1] > p.fF[1] ? { x: anN[0], l: p.fN[1] } : { x: anF[0], l: p.fF[1] };
  const kick = Math.min(3.5, sw.l * 0.9), hemY = -3.5, kx = R.clamp(sw.x + 1.5 - vx, hemB + 5, hemF - 5);
  const skirt = sh.poly([[P[0] - 3.5, P[1] - 2.5], [P[0] + 6.5, P[1] - 2.5], [(P[0] + 7.5 + hemF) / 2 + 1, (P[1] + hemY) / 2], [hemF, hemY - kick * 0.3], [kx + 2, hemY - kick], [kx - 2, hemY - kick], [hemB, hemY + 0.2], [(P[0] - 5 + hemB) / 2 - 0.5, (P[1] + hemY) / 2]], ROBE, 3);
  shadeRight(sh, skirt, Math.round(sh.gx(fc + 1.5)));
  hemBand(sh, skirt, Math.round(sh.gx(fc - 2)));
  // two folds from the belt that swing with the hem
  sh.line([P[0] - 1, P[1] + 0.5], [hemB * 0.55 + hemF * 0.45 - 1, hemY - 3], "a", 3.1);
  sh.line([P[0] + 3, P[1] + 0.5], [hemB * 0.2 + hemF * 0.8 - 1.5, hemY - 3], "a", 3.1);
  // the upper robe between the mantle and the belt, leaning with the chest
  const up = sh.poly([[C[0] - 3, C[1] + 2], [C[0] + 6, C[1] + 2], [P[0] + 6.5, P[1] - 2.5], [P[0] - 2.5, P[1] - 2.5]], ROBE, 4);
  shadeRight(sh, up, Math.round(sh.gx((C[0] + P[0]) / 2 + 2)));
  sh.line([C[0] + 0.5, C[1] + 3], [P[0] + 0.5, P[1] - 3.5], "a", 4.05);
  sh.stamp(BELT, P[0], P[1] + by, 4.5, { ax: 2, ay: 4 });
  // the free arm: a bell sleeve from under the mantle, the hand below its cuff
  // raised to gesture (the cast), it comes over the mantle, still under her head
  const fz = p.aF[0] > 1.45 ? 6.2 : 5;
  sh.tube([sF, eF], [2.3, 2.4], ROBE, fz);
  sh.tube([eF, hdF], [2.4, 3], ROBE, fz + 0.05);
  sh.stamp(HAND, hdF[0], hdF[1] + 0.5, fz + 0.1, { ax: 2, ay: 0 });
  // the staff arm's sleeve (under the mantle's edge, under the head)
  sh.tube([sN, eN], [2.3, 2.4], ROBE, 5.2);
  sh.tube([eN, hdN], [2.4, 2.9], ROBE, 5.25);
  sh.stamp(MANTLE, C[0], C[1] + by, 6, { ax: 9, ay: 2 });
  sh.stamp(HEAD, N[0], N[1] + by, 7, { ax: 7, ay: 12 });
  // the staff (under the head, so it never covers her face) and the fist round it
  const a = staffAngle(sk), slide = R.clamp((a - 0.3) * 40, 0, 12);
  drawStaff(sh, hdN, a, 6.6, p.glow || 0, p.crackle || 0, Math.round(F.ph * 40), slide);
  sh.stamp(FIST, Math.round(sh.gx(hdN[0])) - sh.ox, hdN[1], 7.5, { ax: 2, ay: 2 });
  return sk;
};

// ---- toward us (s +1) and away (s -1): the side walk's skeleton, the body redrawn as the game's views do ----
const FOOT_F = ["aBBBa", "abBba", ".aaa."], FOOT_B = ["aBBba", "abbba", ".aaa."];
const drawView = (sh, F, s) => {
  const { sk, ph } = F, { p, P, C } = sk;
  // the staff is the game's NEAR arm; in this drawing it is on screen right toward us, screen left from behind: swap the slots
  const F2 = { ...F, sk: { ...sk, p: { ...p, aN: p.aF, aF: p.aN } } };
  const V = viewPose(F2, { ...BONES, shN: -5.5, shF: 5.5, hipN: -3, hipF: 3 }, s, { sway: 0.7, hipW: 3, shW: 5.5, footW: 3.2 });
  const by = Math.round(P[1]) - P[1], sx = V.sx, lagS = 0.7 * Math.sin((ph - 0.1) * Math.PI * 2), lagS2 = 0.7 * Math.sin((ph - 0.2) * Math.PI * 2);
  const [free, held] = V.arms, staffSide = held.side;
  const zz = (front, back) => (s > 0 ? front : back);
  // the staff carried upright at her side, the fist at the hip's height
  const fist = [sx + staffSide * 11, C[1] + 9 + by];
  drawStaff(sh, fist, staffSide * 0.03, zz(6.6, 1), p.glow || 0, 0, 0);
  sh.stamp(FIST, Math.round(sh.gx(fist[0])) - sh.ox, fist[1], zz(7.5, 5.4), { ax: 2, ay: 2 });
  // legs and boots, the forward one nearer
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 2 + (l.fwd > 0 ? 0.3 : 0);
    sh.tube([l.hip, l.knee, l.foot], 2.1, { d: "b", b: "B", l: "B" }, z);
    sh.stamp(s > 0 ? FOOT_F : FOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  // the skirt: each side of the hem rides its own foot (the stepping side lifts, the forward side comes down the screen)
  const hemOf = (l) => [l.side * Math.max(9.5, Math.abs(l.foot[0] - sx * 0.5) + 6.5) + sx * 0.5, l.foot[1] - 1.5 - Math.min(2.5, l.lift * 0.6)];
  const Ls = V.legs.find((l) => l.side < 0), Rs = V.legs.find((l) => l.side > 0), hl = hemOf(Ls), hr = hemOf(Rs);
  const skirt = sh.poly([[sx - 4.5, P[1] - 2.5], [sx + 4.5, P[1] - 2.5], [(sx + 6 + hr[0]) / 2 + 0.5, (P[1] + hr[1]) / 2], [hr[0], hr[1]], [sx + 0.5 + lagS * 0.6, (hl[1] + hr[1]) / 2 + 0.3], [hl[0], hl[1]], [(sx - 6 + hl[0]) / 2 - 0.5, (P[1] + hl[1]) / 2]], ROBE, 3);
  shadeRight(sh, skirt, Math.round(sh.gx(sx + 3)));
  hemBand(sh, skirt, Math.round(sh.gx(sx)));
  sh.line([sx - 1.5, P[1] + 0.5], [sx - 3.5 + lagS, hl[1] * 0.5 + hr[1] * 0.5 - 2.8], "a", 3.1);
  sh.line([sx + 2.5, P[1] + 0.5], [sx + 4.5 + lagS, hl[1] * 0.5 + hr[1] * 0.5 - 2.8], "a", 3.1);
  const up = sh.poly([[sx - 4.5, C[1] + 2], [sx + 4.5, C[1] + 2], [sx + 5, P[1] - 2.5], [sx - 4.5, P[1] - 2.5]], ROBE, 4);
  shadeRight(sh, up, Math.round(sh.gx(sx + 2)));
  if (s > 0) { sh.line([sx + 0.5, C[1] + 3], [sx + 0.5, P[1] - 3.5], "a", 4.05); sh.stamp(BELT, sx - 1, P[1] + by, 4.5, { ax: 2, ay: 4 }); }
  else sh.stamp(["aaaaaaaaaa", "aPPpppppPa", "appppppppa", "aaaaaaaaaa"], sx - 0.5, P[1] + by, 4.5, { ax: 5, ay: 4 });
  // the arms: the free one swings, the staff arm bends to the fist
  sh.tube([free.sh, free.el], [2.3, 2.4], ROBE, 5);
  sh.tube([free.el, free.hd], [2.4, 3], ROBE, 5.05);
  sh.stamp(HAND, free.hd[0], free.hd[1] + 0.5, 5.1, { ax: 2, ay: 0 });
  const elb = [sx + staffSide * 9.5, (held.sh[1] + fist[1]) / 2 + 0.5];
  sh.tube([held.sh, elb], [2.3, 2.4], ROBE, 5.2);
  sh.tube([elb, [fist[0] - staffSide * 1, fist[1] - 0.5]], [2.4, 2.9], ROBE, 5.25);
  if (s > 0) {
    // toward us: the hair down her back shows past her near shoulder, swaying a beat behind
    const hx = V.N[0], hy = V.N[1] + by;
    sh.poly([[hx - 6, hy - 8], [hx - 8, hy - 3], [hx - 10, hy], [hx - 12 + lagS, hy + 3], [hx - 13 + lagS, hy + 8], [hx - 13 + lagS2 * 1.4, hy + 15], [hx - 12 + lagS2 * 1.4, hy + 18.5], [hx - 9 + lagS2 * 1.4, hy + 18], [hx - 7.5 + lagS2, hy + 11], [hx - 7, hy + 4], [hx - 6, hy - 3]], { d: "h", b: "H", l: "I" }, 1);
    sh.line([hx - 9.5, hy + 2], [hx - 10.5 + lagS2, hy + 15], "h", 1.1);
    sh.stamp(MANTLE, sx, C[1] + by, 6, { ax: 9, ay: 2 });
    sh.stamp(HEAD, V.N[0], V.N[1] + by, 7, { ax: 7, ay: 12 });
  } else {
    // from behind (the BACK stack: staff lowest, arms over the robe, mantle, then the hair curtain, the head on top)
    sh.stamp(BMANTLE, sx, C[1] + by, 6, { ax: 8, ay: 2 });
    sh.stamp(BHAIR_TOP, V.N[0], C[1] + by, 7, { ax: 3, ay: 3 });
    sh.stamp(BHAIR, V.N[0] + Math.round(lagS2 * 1.2), C[1] + by, 6.9, { ax: 2, ay: -8 });
    sh.stamp(BHEAD, V.N[0], V.N[1] + by, 8, { ax: 7, ay: 12 });
  }
  return V;
};

// ---- the game's clips, scaled ----
const SIDE = {
  walk: { ...GAME.walk, pose: (ph) => spread(GAME.walk.pose(ph)) },
  // Fable's fix: at the thrust she raises the fist (up to +0.35 on the staff arm, weighted by the lunge's lean), so the
  // staff points from the chest instead of levelling at the hip; the ready frames (lean 0) are the game's exactly
  attack: { ...GAME.attack, pose: (ph) => { const g = GAME.attack.pose(ph), k = R.clamp((g.lean || 0) / 0.24, 0, 1); return spread({ ...g, aN: [g.aN[0] + 0.35 * k, g.aN[1], g.aN[2]] }); } },
};
const out = {}; export const PROBLEMS = [];
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 44, h: H, ox: 21, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => drawSide(sh, F, { name }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack };
