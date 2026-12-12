// The hero rig: BROTHER OSRIC (picked idle: concept/hero-new-osric-eyes.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-friar.js: GUARD, the march, the attack's nine keys, the mace's GRIP
// derived from the solved forearm), scaled to this figure; concept/hero-rig.js draws them. Brief:
// art/briefs/hero-rig-artist.md. The habit: the legs walk on the skeleton under it; the skirt is a poly whose hem
// follows the ankles, so the stride shows as the cloth swinging with the sandals stepping out below it.
// From behind: head and torso cut from concept/hero-new-osric-back.js (drawings only, none of its motion).
import { Sheet, R, bake, checkSide, viewPose, checkView } from "./hero-rig.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-osric-eyes.js";
import { CLIPS as BACKREF } from "./hero-new-osric-back.js";

export const NAME = "Brother Osric on the game's skeleton";
export const LEGEND = { ...L0 };
const F0 = IDLE.idle.frames[0], B0 = BACKREF.stand.frames[0];
// cut rows y0..y1, columns x0..x1 of a grid; keep(x, y, ch) -> a letter ("." drops it)
const cutBox = (rows, y0, y1, x0, x1, keep = (x, y, ch) => ch) => {
  const out = [];
  for (let y = y0; y <= y1; y++) { let s = ""; for (let x = x0; x <= x1; x++) s += keep(x, y, rows[y][x]) ?? "."; out.push(s); }
  return out;
};

// ---- his bones, in this figure's pixels: hips 21 above the ground (under the belt), chest 14.5 above the hips,
// the shoulders as wide as the idle's capelet. The game's poses were drawn for the 40 px Osric and grown x1.4 for
// the 56 px one; this figure stands 49, so lengths in the poses grow by K = 1.2.
export const BONES = { thigh: 10.3, shin: 9.4, ankle: 2, spine: 14.5, neck: 3, upper: 7, fore: 6.5, shN: -5.5, shF: 7.5, hipN: -3, hipF: 3 };
const K = 1.2;
const SK = ["rx", "drop", "rise", "hx", "hy"];
const grow = (p) => { const o = { ...p }; for (const k of SK) if (typeof o[k] === "number") o[k] *= K; if (o.fN) o.fN = [o.fN[0] * K, o.fN[1] * K]; if (o.fF) o.fF = [o.fF[0] * K, o.fF[1] * K]; return o; };
// the feet's paths under their own hips (three-quarter stance)
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });

// ---- THE GRIP (fig-friar.js): the mace's angle is the forearm's + GRIP + a wrist of at most +-0.35 ----
const GRIP = -1.7, WRIST = 0.35;
const forearm = (e, h) => { const f = Math.atan2(h[0] - e[0], -(h[1] - e[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
const maceAngle = (sk) => forearm(sk.eN, sk.hdN) + GRIP + R.clamp(sk.p.wrist || 0, -WRIST, WRIST);

// ---- stamps cut from the picked idle (side and FRONT) ----
// the head: idle rows 7-16, columns 12-21 (the cowl's edge on its left left out). Anchor: column 17, row 17 (the neck)
const HEAD = cutBox(F0, 7, 16, 12, 21, (x, y, ch) => (y >= 15 && x === 12 ? "." : ch));
// the torso, arms and book painted out: idle rows 14-34, columns 6-28. Anchor: column 17, row 20 (the chest C)
const TORSO = cutBox(F0, 14, 34, 6, 28, (x, y, ch) => {
  if (y <= 16 && x >= 13) return x <= 20 ? "k" : ".";                // behind the head: the cowl's dark inside
  if (y >= 23 && x <= 10) return y === 23 && x === 10 ? "a" : ".";   // the near sleeve, cuff and fist
  if (y >= 23 && y <= 30 && x >= 23) return y === 23 && x === 23 ? "a" : ".";   // the far sleeve
  if (y === 30 && x >= 23) return ".";
  if (y >= 31 && x >= 24) return ".";                                // the book and the far hand
  return ch;
});
// the capelet and cowl alone, laid again OVER the near upper arm so the sleeve comes out from under it
const CAPE = cutBox(F0, 14, 23, 6, 28, (x, y, ch) => {
  if (y <= 16 && x >= 13) return ".";
  if (y === 17 && x >= 14 && x <= 18) return ".";
  if (y === 23 && (x < 10 || x > 23)) return ".";
  return ch;
});
// the book in the far fist (idle rows 30-37, columns 23-29): anchor the hand, column 24, row 31
const BOOK = cutBox(F0, 30, 37, 23, 29, (x, y, ch) => (y === 30 && x === 23 ? "." : ch));
const FOOT = ["aannNa.", "anNNNNa", ".aaaaaa"], FOOT_TOE = ["aNna...", "anNNa..", ".anNNa.", "..aaaa."];
const FOOT_F = ["aNNNNa", "anNNna", ".aaaa."];
// ---- from behind (concept/hero-new-osric-back.js's standing drawing) ----
const HEAD_B = cutBox(B0, 7, 14, 12, 21);                                // the bald crown in its ring of hair
const TORSO_B = cutBox(B0, 15, 34, 6, 28, (x, y, ch) => {               // the cowl on his back, the belt; arms out
  if (y >= 20 && x <= 9) return ".";
  if (y >= 20 && x >= 24) return ".";
  return ch;
});
const BOOK_B = cutBox(B0, 31, 37, 4, 9);                                 // the book in the near (left) hand, anchor column 8 row 31
const FOOT_B = ["aSSssa", "aNNNna", "aaaaaa"];

// ---- the mace, drawn every frame from the fist along angle a (from upright, + toward screen right) ----
const drawMace = (sh, hd, a, z) => {
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3.2), B(10.5), "Nn", z);                                    // the haft
  sh.tube([B(-3.8), B(-3.7)], 1.3, "gGY", z + 0.01);                    // the gold pommel
  sh.tube([B(11), B(12.2)], 2.2, "dmm", z + 0.02);                      // the iron collar
  // the gold head: a round flanged head (ribs along the haft, as the idle draws it; nothing crosswise, so it never
  // reads as a cross), no spike
  sh.tube([B(12.8), B(15.8)], 3.3, "gGG", z + 0.03, { lit: (u) => u < 0.35 });
  sh.dot(...B(17), "a", z + 0.05);                                       // a navy cap stud
  for (const s of [-1, 1]) sh.line(B(12.6, 1.7 * s), B(17.4, 1.4 * s), "a", z + 0.04);
  return B(15);
};


// the rope belt's knotted end: two cream strands with the navy line between and round them (the idle's "aCaCa"),
// hanging from the belt's front to a tip that trails (dx)
const rope = (sh, x, y, dx, z) => {
  // all five lines the same length and slant, so they step together and never leave a gap between the strands
  for (const [o, ch] of [[-2, "a"], [-1, "C"], [0, "a"], [1, "C"], [2, "a"]]) sh.line([x + o, y], [x + o + dx, y + 9.5], ch, z + (ch === "C" ? 0.01 : 0));
  for (let o = -2; o <= 2; o++) sh.dot(x + o + dx, y + 10.6, "a", z);    // the ends, cut off square
};

const W = 68, H = 64, OX = 35.5;
// the habit below the belt: a poly from the waist to a hem that rides the ankles (a lifted foot lifts the cloth)
const skirt = (sh, top, legs, trail, z) => {
  const [fr, bk] = legs[0].an[0] >= legs[1].an[0] ? legs : [legs[1], legs[0]];
  const hemAt = (l) => l.an[1] - 1.5 + Math.min(0, -l.lift * 0.15);
  const fx = Math.min(top[0] + 10, Math.max(top[0] + 7.6, fr.an[0] + 3.6)), bx = Math.max(top[0] - 9.5, Math.min(top[0] - 6.6, bk.an[0] - 3.4)) - R.clamp(trail * 0.6, -2, 2);
  const pts = [[top[0] - 6, top[1] - 1], [top[0] + 6.5, top[1] - 1], [top[0] + 7.2, top[1] + 5], [fx, hemAt(fr) - 0.4],
    [fr.an[0] + 1.5, hemAt(fr) + 0.6], [(fr.an[0] + bk.an[0]) / 2, Math.max(hemAt(fr), hemAt(bk)) - 0.4],
    [Math.max(bx + 2, bk.an[0] - 0.5), hemAt(bk) + 0.6], [bx, hemAt(bk) - 0.6], [top[0] - 7, top[1] + 5]];
  sh.poly(pts, "khH", z, { lit: () => true });
  // the folds: one from the belt down to each knee's push (the stride shows in the cloth)
  sh.line([top[0] + 1.5, top[1] + 2], [fr.k[0] * 0.5 + fr.an[0] * 0.5 + 0.5, hemAt(fr) - 1.5], "k", z + 0.05);
  sh.line([top[0] - 2.5, top[1] + 2], [Math.max(bx + 2.5, bk.an[0] - 1), hemAt(bk) - 1.5], "k", z + 0.05);   // kept inside the cloth
};

const drawSide = (sh, F) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = R.clamp(C[0] - lag1.C[0], -2.5, 2.5), vx2 = R.clamp(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const by = Math.round(C[1]) - C[1], belt = [C[0], C[1] + 14];
  // the far arm (a sleeve in shade) and the book in its fist
  sh.tube([sF, eF], [2.6, 2.5], "kkh", 1);
  sh.tube([eF, hdF], [2.5, 2.2], "kkh", 1.1);
  sh.stamp(BOOK, hdF[0], hdF[1], 1.2, { ax: 1, ay: 1 });
  // legs: a bare shin under the habit, the sandal
  const leg = (h, k, an, z, lift) => {
    sh.tube([h, k, an], 1.7, "sST", z);
    const toe = lift > 1.2 && k[0] - an[0] > 2.5;
    sh.stamp(toe ? FOOT_TOE : FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: toe ? 3 : 2 });
  };
  leg(hF, kF, anF, 2, p.fF[1]); leg(hN, kN, anN, 2.5, p.fN[1]);
  skirt(sh, belt, [{ an: anN, k: kN, lift: p.fN[1] }, { an: anF, k: kF, lift: p.fF[1] }], vx * 1.5, 3);
  sh.stamp(TORSO, C[0], C[1], 4, { ax: 11, ay: 6 });
  // the rope's knotted end, a beat behind the body
  rope(sh, belt[0] + 0.5, belt[1] + 0.6, R.clamp(-vx * 0.8 - vx2 * 0.5 + (p.sway || 0) * 0.4, -2, 2), 4.4);
  // the near arm: the sleeve's top under the capelet, the forearm and fist over the mace
  sh.tube([sN, eN], [2.7, 2.6], "khH", 4.6);
  sh.stamp(CAPE, C[0], C[1], 5, { ax: 11, ay: 6 });
  sh.stamp(HEAD, N[0], N[1] + by, 6, { ax: 5, ay: 10 });
  // the mace goes UNDER the head when it is cocked behind it, or when its line would cross the face (the swing passing
  // overhead): never over the face
  const a = maceAngle(sk), md = [Math.sin(a), -Math.cos(a)];
  let behind = hdN[0] < N[0] - 3;
  for (let t = -3; t <= 18 && !behind; t += 0.5) { const x = hdN[0] + md[0] * t, y = hdN[1] + md[1] * t; if (x > N[0] - 2 && x < N[0] + 6 && y > N[1] - 9 && y < N[1] - 1) behind = true; }
  const head = drawMace(sh, hdN, a, behind ? 5.5 : 7);
  sh.tube([eN, hdN], [2.6, 2.2], "khH", 7.5);
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.1, "sST", 7.6);
  // the smash's light: a few lit pixels round the mace head
  const k = p.flash || 0;
  if (k > 0.3) for (let i = 0; i < 8; i++) { const ang = (i / 8) * Math.PI * 2 + 0.3, r = 5 + (i % 2 ? 1 : 2.5) * k; sh.dot(head[0] + Math.cos(ang) * r, head[1] + Math.sin(ang) * r * 0.85, i % 2 ? "Y" : "O", 9); }
  return sk;
};

// ---- toward us: the idle's own three-quarter head and torso; the mace held upright in the right fist (screen
// left), beside his head, as the side walk holds it (the game's views: ONE weapon pose) ----
const drawFront = (sh, F) => {
  const V = viewPose(F, BONES, 1, { sway: 0.8, hipW: 3, footW: 3.2, shW: 7.5 }), { sk } = F, { P, C } = sk, by = Math.round(C[1]) - C[1], sx = V.sx;
  const [aN, aF] = V.arms, belt = [sx * 0.6, C[1] + 14];
  // the far arm (his left, screen right) hanging, the book in its fist
  sh.tube([aF.sh, aF.el], [2.6, 2.5], "kkh", 1);
  sh.tube([aF.el, aF.hd], [2.5, 2.2], "kkh", 1.1);
  sh.stamp(BOOK, aF.hd[0], aF.hd[1], 1.2, { ax: 1, ay: 1 });
  // legs under the habit, sandals stepping down the screen
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = 2 + (l.fwd > 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], 1.7, "sST", z);
    sh.stamp(FOOT_F, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  const hem = (l) => l.foot[1] - 1.4 - l.lift * 0.1;
  const [lL, lR] = V.legs[0].foot[0] < V.legs[1].foot[0] ? V.legs : [V.legs[1], V.legs[0]];
  sh.poly([[belt[0] - 6, belt[1] - 1], [belt[0] + 6.5, belt[1] - 1], [belt[0] + 7.4, belt[1] + 5], [belt[0] + 8.4, hem(lR) - 0.8],
    [lR.foot[0] + 1, hem(lR) + 0.6], [belt[0], Math.max(hem(lL), hem(lR)) - 0.6], [lL.foot[0] - 1, hem(lL) + 0.6],
    [belt[0] - 8, hem(lL) - 0.8], [belt[0] - 7, belt[1] + 5]], "khH", 3, { lit: () => true });
  sh.line([belt[0] - 2, belt[1] + 2], [lL.foot[0] + 0.5, hem(lL) - 1.4], "k", 3.05);
  sh.line([belt[0] + 2.5, belt[1] + 2], [lR.foot[0] + 0.5, hem(lR) - 1.4], "k", 3.05);
  sh.stamp(TORSO, sx * 0.6, C[1], 4, { ax: 11, ay: 6 });
  const t = 0.8 * Math.sin(F.ph * Math.PI * 2 - 0.8);
  rope(sh, belt[0] + 0.5, belt[1] + 0.6, Math.round(t), 4.4);
  // the near (right) arm out to screen left, the fist at the side walk's height, the mace standing up out of it
  const lift = -0.6 * Math.sin(F.ph * Math.PI * 2), hd = [sx - 12, C[1] + 6.5 + lift], el = [sx - 10.3, C[1] + 8.4];
  sh.tube([aN.sh, el], [2.7, 2.6], "khH", 4.6);
  sh.stamp(CAPE, sx * 0.6, C[1], 5, { ax: 11, ay: 6 });
  sh.stamp(HEAD, V.N[0], V.N[1] + by, 6, { ax: 5, ay: 10 });
  drawMace(sh, hd, 0.06, 7);
  sh.tube([el, hd], [2.6, 2.2], "khH", 7.5);
  sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2.1, "sST", 7.6);
  return V;
};

// ---- away from us: the BACK stack (higher z = nearer us = behind his back): the mace lowest, then the legs and
// feet, the habit, the arms just above the torso, the head on top. His right hand (the mace) is on screen RIGHT ----
const drawBack = (sh, F) => {
  const V = viewPose(F, BONES, -1, { sway: 0.8, hipW: 3, footW: 3.2, shW: 7.5 }), { sk } = F, { C } = sk, by = Math.round(C[1]) - C[1], sx = V.sx;
  const [aN, aF] = V.arms, belt = [sx * 0.6, C[1] + 14];
  const lift = 0.6 * Math.sin(F.ph * Math.PI * 2), hd = [sx + 12, C[1] + 6.5 + lift], el = [sx + 10.3, C[1] + 8.4];
  drawMace(sh, hd, -0.06, 1);
  for (const l of [...V.legs].sort((a, b) => b.fwd - a.fwd)) {
    const z = 2 + (l.fwd < 0 ? 0.5 : 0);
    sh.tube([l.hip, l.knee, l.foot], 1.7, "sST", z);
    sh.stamp(FOOT_B, l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
  }
  const hem = (l) => l.foot[1] - 1.4 - l.lift * 0.45;
  const [lL, lR] = V.legs[0].foot[0] < V.legs[1].foot[0] ? V.legs : [V.legs[1], V.legs[0]];
  sh.poly([[belt[0] - 6, belt[1] - 1], [belt[0] + 6.5, belt[1] - 1], [belt[0] + 7.4, belt[1] + 5], [belt[0] + 8.4, hem(lR) - 0.8],
    [lR.foot[0] + 1, hem(lR) + 0.6], [belt[0], Math.max(hem(lL), hem(lR)) - 0.6], [lL.foot[0] - 1, hem(lL) + 0.6],
    [belt[0] - 8, hem(lL) - 0.8], [belt[0] - 7, belt[1] + 5]], "khH", 3, { lit: () => true });
  sh.line([belt[0] + 0.5, belt[1] + 1], [belt[0] + 0.5 - (V.sx - sx * 0.6) * 0.5, Math.max(hem(lL), hem(lR)) - 1.5], "k", 3.05);   // the back seam
  sh.stamp(TORSO_B, sx * 0.6, C[1], 4, { ax: 11, ay: 5 });
  // the arms hang at his sides: the far (left) one on screen left with the book, the right one round the mace
  sh.tube([aF.sh, aF.el], [2.4, 2.3], "khH", 4.5);
  sh.tube([aF.el, aF.hd], [2.3, 2.1], "khH", 4.5);
  sh.stamp(BOOK_B, aF.hd[0], aF.hd[1], 4.55, { ax: 4, ay: 0 });
  sh.tube([aN.sh, el], [2.4, 2.3], "kkh", 4.5);
  sh.tube([el, hd], [2.3, 2.1], "kkh", 4.5);
  sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2, "sSS", 4.6);       // the back of the fist, closed over the haft
  sh.stamp(HEAD_B, V.N[0], V.N[1] + by, 6, { ax: 5, ay: 10 });
  return V;
};

// ---- the game's clips (fig-friar.js), its numbers grown by K ----
// the guard and the lift carry the fist higher and further forward than the game (1.1) so the mace head clears
// this broad face (the same change as the walk); every other key is the game's
const GUARD = { nb: 0, aN: [1.5, 1, 0], aF: [0.62, 0.9, 0], wrist: 0.35, fN: [-2, 0], fF: [2.4, 0], flash: 0 };
const RAW = {
  // the march: short steps under the robe, the mace carried upright before him (the near arm a touch higher and
  // further forward than the game's 1.1 / 0.9 so the mace head clears the face of this wider-shouldered build)
  walk: {
    n: 8, ms: 800, loop: true, lag: 0.08,
    pose: (ph) => { const w = R.walkPose(ph, { stride: 4.6, lift: 2.2, swing: 0.3, bob: 1 }), a = Math.cos(ph * Math.PI * 2); return { ...w, nb: 0, aN: [1.3 + 0.05 * a, 1, 0], wrist: 0.35, aF: [0.12 - 0.35 * a, 0.94, 0], sway: a * 1.2, flash: 0 }; },
  },
  attack: {
    n: 12, ms: 860, loop: false, lag: 0.07,
    pose: (ph) => R.sampleKeys([
      { t: 0, p: GUARD },
      { t: 0.09, e: "out", p: { rx: -0.4, drop: 0.28, lean: -0.04, twist: -0.2, rise: 0.14, aN: [1.55, 1, 0], nb: 0, flash: 0, wrist: 0.35, aF: [0.6, 0.85, 0], fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.19, e: "out", p: { rx: -1.1, drop: 0.6, lean: -0.1, twist: -0.6, rise: 0.35, hx: 0.6, aN: [3.4, 1, 0], nb: 0, flash: 0, wrist: 0.35, aF: [0.9, 0.8, 0], fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.42, e: "io", p: { rx: -1.7, drop: 0.9, lean: -0.16, twist: -0.8, rise: 0.5, hx: 0.7, aN: [3.5, 1, 0], nb: 0, flash: 0, wrist: 0.35, aF: [1.05, 0.8, 0], fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.46, e: "out", p: { rx: 0.5, drop: 1.1, lean: 0.05, twist: 0.1, rise: 0.2, hx: 0.6, aN: [1.5, 1, 0], nb: 0, wrist: 0.35, aF: [0.5, 0.8, 0], fN: [-2.4, 0], fF: [4, 0], flash: 0 } },
      { t: 0.56, e: "in3", p: { rx: 2.6, drop: 1.8, lean: 0.24, twist: 0.8, hx: 0.5, aN: [0.6, 1, 0], nb: 0, wrist: 0.35, aF: [0.2, 0.8, 0], fN: [-2.6, 0], fF: [6, 0], flash: 1 } },
      { t: 0.68, e: "out", p: { rx: 3, drop: 2, lean: 0.27, twist: 0.9, hx: 0.6, aN: [0.3, 0.96, 0], wrist: 0.1, aF: [0.1, 0.82, 0], fN: [-2.6, 0], fF: [6, 0], flash: 0.6 } },
      { t: 0.82, e: "io", p: { rx: 2.2, drop: 1.4, lean: 0.18, twist: 0.5, aN: [0.5, 0.94, 0], wrist: 0.1, aF: [0.2, 0.84, 0], fN: [-2.6, 0], fF: [5, 0], flash: 0.15 } },
      { t: 1, e: "io", p: GUARD },
    ], ph),
  },
};
const SIDE = {};
for (const k in RAW) SIDE[k] = { ...RAW[k], pose: (ph) => spread(grow(RAW[k].pose(ph))) };

const out = {}; export const PROBLEMS = [];
for (const [name, draw] of [["front", drawFront], ["back", drawBack]]) {
  const b = bake({ w: 44, h: H, ox: 21.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = draw(sh, F); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: drawSide });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack };
