// The hero rig: SIR ALDRIC (picked idle: concept/hero-new-aldric-pose-1.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-knight.js: GUARD, the walk, the APPROVED attack's nine keys, its GRIP /
// WRIST / swordAngle, unchanged), the views built as fig-knight-views.js builds them (sword upright in the fist at the
// side's hand height, shield on the far arm clear of the head in FRONT, both kept from BEHIND on the BACK stack).
// concept/hero-rig.js draws them. Brief: art/briefs/hero-rig-artist.md.
// Fourth pass (2026-12-12): + idle (the game's, 8 f / 1700 ms), slam (Shield Slam, 14 f / 1100 ms, keyed: coil, drive,
// jolt, press, recover; impact flash in FX letters), charge (Valiant Charge, 16 f / 1200 ms: two running strides on the
// walk's foot path, then a lunge with the sword pointed ahead; dust in FX letters). walk / front / back / attack
// untouched (pixel-identical to -v4; a front-facing helm was tried and set aside: the owner preferred v4's helm toward us). Every new clip is tested so the BLADE never
// touches the helm (BLADE_HITS; the approved attack is exempt: its wind-up passes behind the helm by design).
// drawSide takes optional cutscene inputs (late chest / head anchors, springs, rolling feet, a tipped helm) for
// concept/hero-rig-aldric-cut.js; with none of them it draws exactly as before.
import { Sheet, R, bake, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { LEGEND as L0, CLIPS as IDLE } from "./hero-new-aldric-pose-1.js";
import { CLIPS as GAME, GRIP, WRIST } from "../src/render/pix/fig-knight.js";

export const NAME = "Sir Aldric on the game's skeleton";
// x / y: letters used ONLY by things that fly free of him (the slam's impact flash, the charge's dust): the loose-part
// check allows them
export const LEGEND = { ...L0, x: L0.w, y: L0.N };
export const FX = "xy";
const F0 = IDLE.idle.frames[0];
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };

// ---- his bones, in this figure's own pixels (the idle: hips at row 38, chest at row 22, 56 rows to the ground) ----
// the game's knight stands 21 px at the hip; this build 17.8, so the game's strides and lunges are used at K = 0.98
export const BONES = { thigh: 8.5, shin: 8, ankle: 2, spine: 15.5, neck: 3, upper: 7.2, fore: 6.8, shN: -5.2, shF: 6.5, hipN: -3.5, hipF: 4 };
export const K = 0.98;
// the walk straddles one line (hips 1.6 px each way, the feet's paths under them); standing and the attack keep the wide stance
export const BONES_W = { ...BONES, hipN: -1.6, hipF: 1.6 };
export const spreadW = (p) => ({ ...p, fN: [p.fN[0] * K + BONES_W.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES_W.hipF * 0.85, p.fF[1] * K] });
// three-quarter stance: each foot's path runs under its own hip (the idle's feet stand 11 px apart)
export const spread = (p) => ({ ...p, fN: [p.fN[0] * K + BONES.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES.hipF * 0.8, p.fF[1] * K], rx: (p.rx || 0) * K, drop: (p.drop || 0) * K });

// ---- stamps, cut from the picked idle (or drawn in its letters) ----
// the helm, plume taken off (the rig draws it so it can trail); col 0 = idle x 11, row 0 = idle row 6; N = idle (16, 19)
export const HEAD = [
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
  "...aaaaaaaa.",
];
// the helm from behind (drawn): no visor, the brow band all the way round, the back of the bevor and a nape plate
const HEAD_BK = [
  "...aaaaaa...",
  "..admdlmla..",
  ".addmmdllma.",
  ".adddmdmlma.",
  "addddmdmlmda",
  "adddmmdmmmda",
  "agGGGGGGGGga",
  "adddmmdmmdda",
  "adddmmdmmdda",
  "aaddddddddaa",
  ".aaaaaaaaaa.",
  "..adddddda..",
  ".addmmmmdda.",
  "aaaaaaaaaaaa",
];
// the helm FACE-ON, toward us (owner, 2026-12-13: "make front view look directly at the camera"; and the old stamp's
// lower-left notch, where the side view's cape pin covered it, read as a dent: the sides run straight down as from behind).
// the back view's outline exactly (owner: 13 wide was "too fat"), 12 wide: the T's stem one column right of the old
// spot (owner: "one px off"), col 6, the eye slit cols 3-9 so the stem is its exact middle (owner), with the lit left side wider so it reads centred; lit upper left; HEAD's
// LENGTH (13 rows, the bevor down to the gorget: owner, no neck showing toward us, unlike from behind)
const HEAD_FR = [
  "...aaaaaa...",
  "..alwmmdma..",
  ".alwmmmmdda.",
  ".almmmdmmda.",
  "alwmmmmmdmda",
  "almmmmmmmdda",
  "agGGGGGGGGga",
  "admaaaaaaada",
  "almmmmammdda",
  "almlmmammdda",
  "almmmmammdda",
  ".admmmamdda.",
  "..aaaaaaaa..",
];
// the breastplate with NO arms on it (drawn in the idle's letters): col 0 = idle x 11, row 0 = idle row 18; C = idle (16, 22)
const CHEST = [
  "...aaaaaaa...",
  "..addddddda..",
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
// the kite shield (owner, 2026-12-13: "make his shield a tad bigger, and throw a gold border on that thang"): 12 x 19 (was the
// idle's 10 x 18), a gold rim inside the navy line (lit G on the left and top, shaded g on the right), the steel field and the
// idle's gold chevron unchanged; its middle is column 6, row 9
export const SHIELD = [
  "aaaaaaaaaaaa",
  "aGGGGGGGGGga",
  "aGlwlmmmmdga",
  "aGllmmmmmdga",
  "aGmmmmmmmdga",
  "aGmmmGGmmdga",
  "aGmmGggGmdga",
  "aGmGgmmgGdga",
  "aGmmmmmmmdga",
  "aGmmmmmmddga",
  "aGmmmmmmddga",
  "aGmmmmmdddga",
  ".aGmmmmddga.",
  ".aGmmmdddga.",
  "..aGmmddga..",
  "..aGmmddga..",
  "...aGmdga...",
  "....aGga....",
  ".....aa.....",
];
// its back (drawn): leather boards, the steel rim, a strap and the grip across
const SHIELD_BK = [   // its back, the same size: leather boards, the strap and the grip across, the gold rim's edge
  "aaaaaaaaaaaa",
  "agddddddmdga",
  "agnnnnnnnnga",
  "agNnnnnnNnga",
  "aaaaaaaaaaaa",
  "agNnnnnnNnga",
  "agNnnnnnNnga",
  "agNnnnnnNnga",
  "agnnnnnnnnga",
  "aaaaaaaaaaaa",
  "agnNnnnnnnga",
  "agnnnnnnnnga",
  ".agnnnnnnga.",
  ".agnnnnnnga.",
  "..agnnnnga..",
  "..agnnnnga..",
  "...agnnga...",
  "....agga....",
  ".....aa.....",
];
const PAULD = ["..aaaa..", ".admmla.", "admlwmma", "admlmmda", "addmmdda", "aaddddaa", ".aaaaaa."];
const FOOT = ["anNNnaa.", "annNNNNa", "aaaaaaaa"];                         // the side's leather sabaton, toe forward
const FOOT_F = ["anNNa", "anNNa", "aaaaa"];                             // toward us / away: the foot end on
const STEEL = "dml", RED = "rRP";

// the game's grip, verbatim (fig-knight.js): the sword's angle comes from the solved forearm, never posed on its own
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
export const swordAngle = (sk) => forearm(sk) + GRIP + cl(sk.p.wrist || 0, -WRIST, WRIST);

// the sword from a fist `hd` at angle `a` (from upright, + forward): blade, tip, crossguard, grip, pommel
export const sword = (sh, hd, a, z, o = {}) => {
  // the fist's cell (whole pixels, so the blade never shimmers), then everything placed from it along the blade
  hd = [Math.round(sh.gx(hd[0])) - sh.ox, Math.round(sh.gy(hd[1]) - 0.0001) - sh.gy(0)];
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]], len = o.len ?? 20;
  const B = (t, q = 0) => [hd[0] + d[0] * t + n[0] * q, hd[1] + d[1] * t + n[1] * q];
  // the blade: 4 px across like the idle's ("awma"), a point at the tip
  sh.poly([B(3.2, -1.55), B(len, -1.55), B(len + 3.4, 0.25), B(len, 2.05), B(3.2, 2.05)], { d: "m", b: "m", l: "w" }, z, { lit: () => true });
  sh.tube([B(-2.6), B(1.4)], 1.1, "nnN", z + 0.02);
  sh.tube([B(2.6, -3.2), B(2.6, 3.2)], 1.15, "gGG", z + 0.25, { lit: () => true });
  sh.tube([B(-3.9), B(-3.89)], 1.35, "gGG", z + 0.05);
  return B;
};

const W = 48, H = 60, OX = 21.5;
const TAU = Math.PI * 2;
// the second pass (art/briefs/hero-rig-artist.md "Second pass"): limbs at the idle's widths, one garment = one `body`
// (no navy line where plate meets plate of the same piece), the trunk in pieces on their own points (skirt on P,
// breastplate on C, pauldrons on the shoulders, helm on N), the cape and plume trailing a beat and overshooting.
const FOOT_TOE = ["anNa....", ".anNNa..", "..anNNNa", "...aaaaa"];   // heel up, the toe dug in: a push-off
const leg = (sh, h, k, an, z, foot) => {
  // ONE plated leg (cuisse, knee, greave): thigh wide, the knee narrower, the greave flaring a little to the ankle
  const mid = [k[0] * 0.45 + an[0] * 0.55, k[1] * 0.45 + an[1] * 0.55];
  legPoly(sh, [h, k, mid, an], [3.5, 3, 3, 3.5], z, { body: "harness", weld: 4, lit: () => true });
  sh.tube([[k[0] + 0.9, k[1] - 0.2], [k[0] + 0.91, k[1] - 0.2]], 1.8, STEEL, z + 0.05, { body: "harness", weld: 2.5, lit: () => true });
  if (foot === "none") return;
  if (foot === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
};
// the pauldron: a plated cap welded to its own arm (no line into the upper arm), its gold rim drawn from the same
// grid cell, so the stripe moves with the cap pixel for pixel
// the pauldron (owner, 2026-12-13): the bigger pad, a pixel more all round than the first and then one row taken out of
// its middle ("make them 1 px shorter ... take it out of the middle"), 9 wide x 8 tall, a gold rim two rows above its
// bottom; on EVERY clip and view ("apply those shoulder pads across the board"). `arm` (shoulder, elbow): the pad turns
// about the shoulder with the upper arm once the arm leaves its hanging range ("when attacking, his arm goes through that
// pad, can you make it turn with his arm"); a dead zone keeps walks and stands pixel-still
const PAD_W = [2, 3, 4, 4, 4, 4, 3, 2];     // half widths, rows -4 .. +3 about the centre
const pauldron = (sh, c, z, body, arm, lf) => KIT.pauldron(sh, c, z, body, arm, { widths: PAD_W, mat: STEEL, trim: lf ? (L, th, x, y) => {   // facing left (MirrorSheet): rig x -3 lands on screen-right
  if (!th) { for (let i = -3; i <= 3; i++) sh.dot(x + i, y + 2, i === -3 ? "g" : "G", z + 0.05); }
  else { sh.line(L(-2, 2), L(3, 2), "G", z + 0.05); sh.dot(...L(-3, 2), "g", z + 0.05); }
} : (L, th, x, y) => {   // concept/rig-kit.js
  if (!th) { for (let i = -3; i <= 3; i++) sh.dot(x + i, y + 2, i === 3 ? "g" : "G", z + 0.05); }
  else { sh.line(L(-3, 2), L(2, 2), "G", z + 0.05); sh.dot(...L(3, 2), "g", z + 0.05); }
} });
// the helm sits ON the gorget: its bottom line 3-4 rows above the breastplate's anchor, never sunk into the chest
// (owner: the chest plate "blends into the helm when moving") and never lifted off it (no floating head)
const seat = (sh, chY, hdY) => { const c = Math.round(sh.gy(chY) - 0.0001), h = Math.round(sh.gy(hdY) - 0.0001); return cl(h, c - 4, c - 3) - sh.gy(0); };
const legPoly = (sh, pts, half, z, o) => {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
  const ns = pts.map((pt, i) => { const a = nrm(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, Math.max(1, i))]), b = nrm(pts[Math.min(i, pts.length - 2)], pts[Math.min(pts.length - 1, i + 1)]); const m = [a[0] + b[0], a[1] + b[1]], L = Math.hypot(...m) || 1; return [m[0] / L, m[1] / L]; });
  const L = pts.map((pt, i) => [pt[0] + ns[i][0] * half[i], pt[1] + ns[i][1] * half[i]]), Rr = pts.map((pt, i) => [pt[0] - ns[i][0] * half[i], pt[1] - ns[i][1] * half[i]]);
  return sh.poly([[pts[0][0] - half[0], pts[0][1] - 1.5], ...L.slice(1), ...Rr.slice(1).reverse(), [pts[0][0] + half[0], pts[0][1] - 1.5]], STEEL, z, o);
};
const kneeOut = (s) => Math.max(s.kN[0] - s.hN[0], s.kF[0] - s.hF[0]), kneeIn = (s) => Math.min(s.kN[0] - s.hN[0], s.kF[0] - s.hF[0]);

// the rolling foot (cutscene walk): the side's FOOT stamp as a polygon about a whole-pixel origin, turned by `ang`
// (> 0 lifts the heel about the ball, < 0 the toe about the heel), so a planted foot never shimmers
const FOOT_PTS = [[-2.45, -3.45], [1.45, -3.45], [4.45, -1.95], [5.45, -1.45], [5.45, 0.45], [-2.45, 0.45]];
const footPoly = (sh, an, ang, z) => {
  const c0 = Math.round(sh.gx(an[0])), r0 = Math.round(sh.gy(an[1] + BONES.ankle) - 0.0001);
  const pv = ang >= 0 ? [3.6, -0.2] : [-1.6, -0.2], cs = Math.cos(ang), sn = Math.sin(ang);
  const pts = FOOT_PTS.map(([x, y]) => { const dx = x - pv[0], dy = y - pv[1]; return [c0 + pv[0] + dx * cs + dy * sn, r0 + pv[1] - dx * sn + dy * cs]; });
  sh.poly(pts.map(([gx, gy]) => [gx - sh.ox, gy - (sh.h - 0.5)]), { d: "n", b: "N", l: "N" }, z, { lit: () => true });
};
// soft limit: a thrown tip goes far, never snaps flat at a wall
const soft = (v, lim) => lim * Math.tanh(v / lim);
// the blade's cells must never lie on or beside the helm's (owner's earlier note): every frame is tested
export const BLADE_HITS = [];

// o (all optional; the board clips pass only walk / smear):
//   Cd, Nd  the chest / head anchors from a moment LATER in the beat (cutscenes: the trunk's whole-pixel moves come on
//           different frames); the arms ride the chest's anchor so no shoulder slides against it
//   S       spring throws { c, n } (chest, head): the cape's hem and the plume answer them instead of the lag beat
//   roll    [near, far] foot angles: the rolling foot instead of the flat / toe stamps
//   head    a helm drawing in HEAD's frame (a tipped helm for a nod)
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2, ph } = F, { p, P, hN, hF, kN, kF, anN, anF } = sk;
  const C = o.Cd || sk.C, N = o.Nd || sk.N, dA = [C[0] - sk.C[0], C[1] - sk.C[1]], mv = (q) => [q[0] + dA[0], q[1] + dA[1]];
  const sN = mv(sk.sN), sF = mv(sk.sF), eN = mv(sk.eN), eF = mv(sk.eF), hdN = mv(sk.hdN), hdF = mv(sk.hdF);
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const wk = o.walk ? Math.sin(ph * TAU * 2 - 0.9) : 0;               // the walk's beat, a step behind the bob
  const sway = (p.sway || 0) - 1.6 * wk;
  const lean = p.lean || 0, twist = p.twist || 0;
  // accents: the breastplate leads the hips with the lean and twist, the helm a beat further (whole pixels)
  const ch = [C[0] + lean * 4.5 + twist * 0.6, C[1]];
  const hd = [N[0] + lean * 8, N[1] + (o.walk ? 0.55 * Math.sin(ph * TAU * 2 - 1.6) : 0)];

  // the cape: from the near shoulder down behind the hips to the knee; its hem trails, then snaps past on a stop
  const acc = vx - vx2;
  let t1 = -vx * 1.6 + sway * 0.6, t2 = cl(-vx * 2.2 - vx2 * 1.8 - acc * 2.4 + sway, -10, 4);
  if (o.S) { const g = o.gain ?? 1; t1 = soft(o.S.c[0] * 1.6 * g, 3) + sway * 0.6; t2 = cl(soft(o.S.c[0] * 3.2 * g, 6) + sway + (o.walk ? t2 : 0) * 0.5, -10, 4); }
  if (p.stream) { t1 -= p.stream * 0.5; t2 = cl(t2 - p.stream, -13, 4); }     // running: the cape streams back
  sh.poly([[ch[0] - 2, ch[1] - 6.5], [ch[0] - 5.5, ch[1] - 7], [ch[0] - 8, ch[1] + 2], [P[0] - 9 + t1, P[1] + 1], [P[0] - 10.5 + t2, P[1] + 8 - Math.abs(t2) * 0.4],
    [P[0] - 8 + t2 * 0.85, P[1] + 9.2 - Math.abs(t2) * 0.25], [P[0] - 5.5 + t2 * 0.6, P[1] + 8.5], [P[0] - 4, P[1] - 1], [ch[0] - 2, ch[1] + 3]], "rRP", 0.5, { body: "cape", lit: (i, j) => j < sh.gy(P[1]) - 6 });
  sh.line([ch[0] - 5.5, ch[1] + 2], [P[0] - 7.5 + t2 * 0.8, P[1] + 7.5], "r", 0.55);
  // o.L (FACING LEFT, drawn on a MirrorSheet): the same skeleton seen from his other side, so the depths turn round: the
  // shield arm (sF, the leading shoulder) is now the NEAR arm, over everything; the sword arm (sN) the FAR one, behind him
  const LF = !!o.L;
  // the far arm under it all, its pauldron one plate with it; the shield on its forearm, kept clear of the chest
  const sx = Math.max(C[0] + 9.5, hdF[0] * 0.7 + eF[0] * 0.3 + 1.8), sy = hdF[1] * 0.7 + eF[1] * 0.3 + 2.5;
  if (!LF) {
    sh.tube([sF, eF, hdF], [2.7, 2.3, 2.1], STEEL, 1.5, { body: "armF", weld: true });
    sh.stamp(SHIELD, sx, Math.max(sy, sF[1] + 9), 3.5, { ax: 6, ay: 9 });
    pauldron(sh, [sF[0] + 0.3, sF[1] - 0.8], 3.6, "armF", [sF, eF]);   // the far pad hangs OVER the shield's top edge (owner)
  } else {
    // facing left the SWORD arm is the far one: behind the torso and the helm, only what sticks out past them shows
    sh.tube([sN, eN, hdN], [2.7, 2.3, 2.1], STEEL, 1.3, { body: "armN", weld: true });
    sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.1, STEEL, 1.35, { lit: () => true });
    pauldron(sh, [sN[0] - 0.4, sN[1] - 0.9], 1.4, "armN", [sN, eN], true);
  }
  // legs: the far one, then the near one; the back foot digs its toe in on a lunge or a push-off
  const lunge = p.fF[0] - p.fN[0] > 7;
  const toe = (an, h, lift) => (lift > 0.7 && an[0] < h[0] - 1.5) ? "toe" : "flat";
  const zF = LF ? 3 : 2, zN = LF ? 2 : 3;   // facing left the leading leg (hF) is the near one
  if (o.roll) { leg(sh, hF, kF, anF, zF, "none"); footPoly(sh, anF, o.roll[1], zF + 0.2); leg(sh, hN, kN, anN, zN, "none"); footPoly(sh, anN, o.roll[0], zN + 0.2); }
  else {
    leg(sh, hF, kF, anF, zF, toe(anF, hF, p.fF[1]));
    // in his attacks the back foot stays PLANTED flat through the lunge (owner, 2026-12-13: "his back foot is always up when
    // hes attacking, can you plant him properly?"); the charge still runs up on its toe
    const planted = o.name === "attack" || o.name === "slam";
    // standing too (owner: "his standing pose his foot is still up"): only the charge runs up on its toe
    leg(sh, hN, kN, anN, zN, planted ? "flat" : lunge && o.name === "charge" ? "toe" : toe(anN, hN, p.fN[1]));
  }
  // the trunk: a steel waist under it all, then the faulds on the hips (one harness with the thighs: no line where the
  // cuisse comes out), the red surcoat panel swinging with the knees a beat behind, the belt; the breastplate on C
  sh.tube([[P[0], P[1] - 4], [ch[0], ch[1] + 5]], 4.6, STEEL, 3.95, { body: "torso", weld: true });
  const hF0 = kneeOut(lag1) * 0.3 - vx * 0.8, hB0 = kneeIn(lag1) * 0.3 - vx * 1.2, hM = (hF0 + hB0) / 2;
  // the faulds always reach over the tops of both thighs, however far the legs swing or the skirt sways (owner, 2026-12-13:
  // in the attacks "where his legs connect to the hips, his leg separates ... making his armor skirt ... cover them even when
  // it sways"): each lower corner goes at least 4 px past the thigh a third of the way down to its knee, and as low
  const th = [[hN, kN], [hF, kF]].map(([h, k]) => [h[0] + (k[0] - h[0]) * 0.33, h[1] + (k[1] - h[1]) * 0.33]);
  const fx0 = Math.min(P[0] - 5.6 + hB0, ...th.map((t) => t[0] - 4)), fx1 = Math.max(P[0] + 7 + hF0, ...th.map((t) => t[0] + 4));
  const fy = Math.max(P[1] + 0.6, ...th.map((t) => t[1] + 0.5));
  sh.poly([[P[0] - 5.8, P[1] - 7], [P[0] + 6.6, P[1] - 7], [fx1, fy], [P[0] + 1.5 + hM, Math.max(P[1] + 1.2, fy + 0.6)], [fx0, fy]], STEEL, 4, { body: "harness", lit: (i, j) => j < sh.gy(P[1]) - 4 });
  sh.poly([[P[0] - 1.2, P[1] - 6.4], [P[0] + 4.4, P[1] - 6.4], [P[0] + 4.8 + hF0 * 0.8, P[1] + 0.8], [P[0] + 1.7 + hM, P[1] + 1.6], [P[0] - 1.6 + hB0 * 0.8, P[1] + 0.8]], "rRP", 4.2, { lit: LF ? (i) => i >= sh.gx(P[0] + 1.5) : (i) => i < sh.gx(P[0] + 1.5) });
  sh.tube([[P[0] - 5.8, P[1] - 7], [P[0] + 6.6, P[1] - 7]], 1.25, "nnN", 4.3, { lit: () => true });
  sh.dot(P[0] + 2.4, P[1] - 7, LF ? "g" : "G", 4.35); sh.dot(P[0] + 3.4, P[1] - 7, LF ? "G" : "g", 4.35);   // the lit stud on screen-left either way
  sh.stamp(CHEST, ch[0], ch[1], 4.1, { ax: 5, ay: 4, body: "torso", fill: "dmlw" });
  // the sword (under the helm: it never crosses the face)
  // `tilt`: an extra turn of the wrist some keyed clips ask for (the salute, its sweep); the game's clips never set it
  const a = swordAngle(sk) + (p.tilt || 0), n0 = sh.parts.length;
  sword(sh, hdN, a, LF ? 1.1 : 4.9);
  const blade = sh.parts.slice(n0, n0 + 1);     // the blade itself (the hilt may sit by the helm's chin)
  if (o.smear) {   // the cut's smear (the game's fx): on the fastest frames a fan of light where the blade swept
    const a0 = swordAngle(lag1);
    if (a - a0 > 0.5) {
      const [gx, gy] = lag1.hdN, n = 10, at = (t, r) => { const aa = a0 + (a - a0) * t, x = gx + (hdN[0] - gx) * t, y = gy + (hdN[1] - gy) * t; return [x + Math.sin(aa) * r, y - Math.cos(aa) * r]; };
      const arc = (t0, rIn, mat, z) => { const out = [], inn = []; for (let i = 0; i <= n; i++) { const t = t0 + (1 - t0) * (i / n); out.push(at(t, 22)); inn.unshift(at(t, 22 - (22 - rIn) * ((t - t0) / (1 - t0)) ** 1.4)); } sh.poly([...out, ...inn], mat, z, { noLine: true, lit: () => false }); };
      arc(0, 11, "lll", LF ? 1.0 : 4.8); arc(0.45, 16, "www", LF ? 1.05 : 4.85);
    }
  }
  hd[1] = seat(sh, ch[1], hd[1]);
  const helm = sh.stamp(o.head || HEAD, hd[0], hd[1], 5, { ax: 5, ay: 13 });
  if (o.name !== "attack") for (const b of blade) for (const k of b.cells.keys()) { const i = k % sh.w, j = (k - i) / sh.w; if ([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([u, v]) => helm.cells.has((j + v) * sh.w + i + u))) { BLADE_HITS.push(`${o.name || "?"}${LF ? "L" : ""} ph ${ph.toFixed(2)}: the blade touches the helm`); break; } }
  // the plume: rooted on the crown, arching back; its tip lags the helm by two beats and overshoots (2-4 px)
  const nvx = N[0] - lag1.N[0], nvx2 = lag1.N[0] - lag2.N[0], nvy = N[1] - lag2.N[1];
  let pl = cl(nvx * 2.2 + nvx2 * 1.6 - (nvx - nvx2) * 1.4, -3.5, 3.5) - sway * 0.5 + (o.walk ? 1.3 * Math.sin(ph * TAU * 2 - 2.2) : 0);
  let ply = cl(-nvy * 1.4, -2.5, 2.5) + (o.walk ? 0.8 * Math.sin(ph * TAU * 2 - 2.6) : 0);
  if (o.S && !o.walk) { const g = o.gain ?? 1; pl = soft(-o.S.n[0] * 2.4 * g, 3.5) - sway * 0.5; ply = soft(o.S.n[1] * 1.8 * g, 2.5); }
  const r0 = [hd[0], hd[1] - 13.5];
  sh.tube([r0, [r0[0] - 2.4 - pl * 0.3, r0[1] - 3 + ply * 0.2], [r0[0] - 5.8 - pl * 0.8, r0[1] - 2.4 + ply * 0.6], [r0[0] - 7.4 - pl * 1.2, r0[1] + 1 + ply]], [1.4, 2, 1.8, 1.1], RED, 6.5, { body: "plume", weld: true, lit: (u) => u < 0.5 });
  // the near arm: ONE plate from the pauldron cap down the vambrace (no line between them), a contact shadow on the
  // breastplate under it, the gauntlet on the grip (its own piece: it keeps its line)
  if (LF) {
    // facing left the near arm is the SHIELD arm: drawn as the near arm is (contact shadow, one plate, elbow cop), the
    // shield on its forearm over it, the pad over the shield's top edge
    sh.tube([[sF[0] + 1, sF[1] + 1], [eF[0] + 1, eF[1] + 1]], [2.6, 2.3], "ddd", 5.85, { noLine: true });
    sh.tube([[eF[0] + 1, eF[1] + 1], [hdF[0] + 1, hdF[1] + 1]], 2.2, "ddd", 5.86, { noLine: true });
    sh.tube([sF, eF, hdF], [2.9, 2.4, 2.2], STEEL, 5.9, { body: "armF", weld: true });
    sh.tube([[eF[0] - 0.3, eF[1] + 0.3], [eF[0] - 0.29, eF[1] + 0.3]], 1.7, STEEL, 5.95, { body: "armF", weld: true });
    sh.stamp(SHIELD, sx, Math.max(sy, sF[1] + 9), 5.97, { ax: 6, ay: 9 });
    pauldron(sh, [sF[0] + 0.3, sF[1] - 0.8], 6.2, "armF", [sF, eF], true);
    return sk;
  }
  sh.tube([[sN[0] + 1, sN[1] + 1], [eN[0] + 1, eN[1] + 1]], [2.6, 2.3], "ddd", 5.85, { noLine: true });
  sh.tube([[eN[0] + 1, eN[1] + 1], [hdN[0] + 1, hdN[1] + 1]], 2.2, "ddd", 5.86, { noLine: true });
  sh.tube([sN, eN, hdN], [2.9, 2.4, 2.2], STEEL, 5.9, { body: "armN", weld: true });
  sh.tube([[eN[0] - 0.3, eN[1] + 0.3], [eN[0] - 0.29, eN[1] + 0.3]], 1.7, STEEL, 5.95, { body: "armN", weld: true });
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.3, STEEL, 6.1, { lit: () => true });
  pauldron(sh, [sN[0] - 0.4, sN[1] - 0.9], 6.2, "armN", [sN, eN]);
  return sk;
};

// ---- the views (fig-knight-views.js): s = +1 toward us, -1 away. His right (the sword) is screen-left toward us ----
// planted end-on feet are 7 wide on ax 3 (no wider than the leg's bottom: the Hale session's rule, its owner found 9 "wide as hell"), centred under the shin (owner, via the Hale session: "pixels that go towards the
// middle when his foot hits the ground. Makes him look pidgeon toed. Aldric has the same issue"; they were 8 wide on ax 4)
const { down: FOOT_F2, up: FOOT_F2U } = KIT.endOnFoot("sabaton", { b: "N", d: "n" });   // concept/rig-kit.js   // toward us: the rounded toe cap, wider than the greave
const HEEL = [".annna.", "annnnna", "anNnnna", "aaaaaaa"];   // from behind: the heel
const HEEL_U = [".annna.", "annnnna", ".aaaaa."];
const drawView = (sh, F, s) => {
  sh.gy = (y) => sh.h - 3.5 + y;
  const V = viewPose(F, BONES, s, { sway: 0.5, hipW: 3.7, shW: 7 }), { sk, ph } = F, { p, P, C } = sk;
  const by = Math.round(P[1]) - P[1], sx = V.sx, rs = -s, ls = s, hipY = P[1], chY = C[1] + by;
  const sw = (q) => rs * 0.5 * Math.sin(q * TAU), vx = cl((sw(ph) - sw(ph - 0.08)) * 2, -2.5, 2.5), vx2 = cl((sw(ph - 0.08) - sw(ph - 0.16)) * 2, -2.5, 2.5);
  const wk = Math.sin(ph * TAU * 2 - 0.9);
  const t1 = vx * 1.4, t2 = vx * 2.4 + vx2 * 1.8 + 1.2 * wk, swing = (p.aN[0] - 1.1) * 3.4, swingF = cl((p.aF[0] - 0.5) * 2.2, -1.2, 1.2);
  const front = s > 0;
  // z: in FRONT higher is nearer us; from BEHIND higher is further behind him (views-artist.md, "The BACK stack")
  // toward us the shield is IN FRONT of the pauldron and rides with the chest only (owner, 2026-12-13: it "is bouncing around
  // under his shoulder pad. should be infront")
  const Z = front ? { cape: 0.5, shield: 8.2, sword: 8.4, legs: 3, fist: 8.7, torso: 4, arm: 7.4, pauld: 8.1, head: 6.2, plume: 6.6, shArm: 1 }
                  : { cape: 5.2, shield: 1, sword: 1, legs: 3, fist: 3.6, torso: 4, arm: 4.3, pauld: 5.5, head: 5.45, plume: 6.1, shArm: 4.3 };   // the helm's neck plate under the pads (owner)
  // the cape: two edges behind him toward us; his whole back from behind, the hem swinging a beat behind the sway
  const hemY = -9 + 0.6 * Math.sin(ph * TAU * 2 - 1.8);
  // from behind the cape rises to the helm and spreads over the shoulders, so no ground shows beside the neck (owner:
  // "raise his cape to cover that green line"); toward us only its edges show, unchanged
  const cT = front ? [[sx - 7, chY - 2], [sx + 7, chY - 2]] : [[sx - 4.5, chY - 4.6], [sx + 4.5, chY - 4.6], [sx + 7.4, chY - 2.2]];
  const cape = [...cT, [sx + 7.8, chY + 4], [sx + 8.4 + t1, hipY + 4], [sx + 8.6 + t2, hemY], [sx + 4.2 + t2 * 0.8, hemY + 1.6], [sx + 0.2 + t2 * 0.6, hemY - 0.6], [sx - 3.8 + t2 * 0.8, hemY + 1.8], [sx - 8.6 + t2, hemY], [sx - 8.4 + t1, hipY + 4], [sx - 7.8, chY + 4], ...(front ? [] : [[sx - 7.4, chY - 2.2]])];
  sh.poly(cape, front ? "rRR" : RED, Z.cape, { body: "cape", lit: (i, j) => !front && j < sh.gy(chY + 6) });
  if (!front) { sh.line([sx - 3, chY - 1.5], [sx + 3, chY - 1.5], "G", Z.cape + 0.1); sh.dot(sx - 3.8, chY - 1.2, "G", Z.cape + 0.1); sh.dot(sx + 3.8, chY - 1.2, "G", Z.cape + 0.1); }
  // the shield on his left arm
  // toward us the body's middle is sx + 1 (the 13-wide chest), so the shield shoulder sits 2 px further out to mirror the sword's
  // (owner: "his shield holding shoulder is too close to his chest, move it out to be the same as the shoulder for the sword")
  const so = front ? 2 : 0;
  const shC = [ls * 10.4 + sx + so, chY + (front ? 9.4 : 7.5 + swingF * 0.4)];
  const aF = [[ls * 7 + sx + so, chY + 0.6], [ls * 9 + sx + so, chY + 4.2], [shC[0] - ls * 0.5, shC[1] + 0.5]];
  if (front) sh.tube(aF, [2.7, 2.3, 2.1], STEEL, Z.shArm, { body: "armF", weld: true });
  sh.stamp(front ? SHIELD : SHIELD_BK, shC[0], shC[1], Z.shield, { ax: 6, ay: 9 });
  // the sword upright in his right fist at the side's hand height (ONE pose: the carry)
  const hd = [rs * 9.8 + sx, chY + (sk.hdN[1] - sk.C[1])], el = [rs * 9.2 + sx, chY + 4 + swing * 0.3], shd = [rs * 7 + sx, chY + 0.6];
  sword(sh, hd, 0, Z.sword);
  // legs: forward is down the screen toward us, up it away; each one plated piece with its knee cop
  // the chest and skirt stamps are 13 wide on ax 5, so the body's middle is sx + 1: the legs move over with it (owner,
  // 2026-12-13: toward us his right leg "sticks out from his body ... disconnects when that foot is down")
  if (front) for (const l of V.legs) for (const q of [l.hip, l.knee, l.foot]) q[0] += 1;
  // each foot snapped to a whole column BEFORE its leg and stamp are drawn, so the stamp and the greave centre on the same column
  // (the Hale session's fix for the same pigeon-toe note)
  for (const l of V.legs) l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
  for (const l of [...V.legs].sort((a, b) => (front ? a.fwd - b.fwd : b.fwd - a.fwd))) {
    const z = Z.legs + (front ? (l.fwd > 0 ? 0.5 : 0) : (l.fwd > 0 ? 0 : 0.5)) - 1, mid = [l.knee[0] * 0.45 + l.foot[0] * 0.55, l.knee[1] * 0.45 + l.foot[1] * 0.55];
    legPoly(sh, [l.hip, l.knee, mid, l.foot], [3.5, 3, 3, 3.5], z, { body: "harness", weld: 4, lit: () => true });
    sh.tube([[l.knee[0], l.knee[1] + (front ? 0.3 : -0.3)], [l.knee[0] + 0.01, l.knee[1]]], 1.8, STEEL, z + 0.05, { body: "harness", weld: 2.5, lit: () => true });
    const up = l.lift > 0.8;
    sh.stamp(front ? (up ? FOOT_F2U : FOOT_F2) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: up ? 2 : 3 });
  }
  // the trunk: waist, faulds on the hips, the breastplate on the chest
  sh.tube([[sx, hipY - 4], [sx, C[1] + 5]], 4.6, STEEL, Z.torso - 0.05, { body: "torso", weld: true });
  if (!front) sh.stamp(SKIRT, sx, hipY, Z.torso, { ax: 5, ay: 7 });
  else {
    // toward us (owner, 2026-12-13: "fix the walking towards us animation to match ... and the red stole thing doesnt move,
    // reads triangle"): the faulds reach over both thighs' tops whatever the stride, as from the side; the belt and its gold
    // buckle; the red panel a hanging cloth, not the stamp's triangle: square-cut, a touch flared, its hem swinging a beat
    // behind the body's sway and lifting over the knee that comes forward
    const lg = V.legs, fx0 = Math.min(sx - 5, ...lg.map((l) => l.hip[0] - 4.3)), fx1 = Math.max(sx + 7, ...lg.map((l) => l.hip[0] + 4.3));
    const fy = Math.max(hipY + 0.6, ...lg.map((l) => l.hip[1] + (l.knee[1] - l.hip[1]) * 0.3 + 0.5));
    sh.poly([[sx - 5, hipY - 7], [sx + 7, hipY - 7], [fx1, fy], [sx + 1, fy + 0.6], [fx0, fy]], STEEL, Z.torso, { body: "harness", lit: (i, j) => j < sh.gy(hipY) - 4 });
    sh.tube([[sx - 5, hipY - 6.5], [sx + 7, hipY - 6.5]], 1.25, "nnN", Z.torso + 0.3, { lit: () => true });
    sh.dot(sx + 1, hipY - 6.5, "G", Z.torso + 0.35); sh.dot(sx + 2, hipY - 6.5, "g", Z.torso + 0.35);
    const hx = cl(-vx * 1.6 + 0.7 * Math.sin(ph * TAU - 0.8), -1.6, 1.6);
    const up = (side) => { const l = lg.find((q) => Math.sign(q.hip[0] - sx - 1) === side); return l ? Math.min(1.2, Math.max(0, l.fwd) * 0.25 + l.lift * 0.3) : 0; };
    sh.poly([[sx - 1.4, hipY - 5.6], [sx + 3.4, hipY - 5.6], [sx + 3.9 + hx, hipY + 2.6 - up(1)], [sx + 1 + hx, hipY + 3.1 - (up(1) + up(-1)) / 2], [sx - 1.9 + hx, hipY + 2.6 - up(-1)]], "rRP", Z.torso + 0.2, { lit: (i) => i < sh.gx(sx + 0.6) });
  }
  if (front) sh.stamp(CHEST, sx, chY, Z.torso + 0.1, { ax: 5, ay: 4, body: "torso", fill: "dmlw" });
  else sh.poly([[sx - 6, chY - 2], [sx + 6, chY - 2], [sx + 6.5, chY + 4], [sx + 5, hipY - 3], [sx - 5, hipY - 3], [sx - 6.5, chY + 4]], STEEL, Z.torso + 0.1, { body: "torso" });
  // the arms: each ONE plate with its pauldron (front: over the body; behind: just above the torso, the fist under its cuff)
  sh.tube([shd, el, hd], [2.9, 2.4, 2.2], STEEL, Z.arm, { body: "armN", weld: true });
  sh.tube([hd, [hd[0] + 0.01, hd[1]]], front ? 2.3 : 1.6, STEEL, Z.fist, { lit: () => front });
  if (!front) { sh.tube(aF, [2.7, 2.3, 2.1], STEEL, Z.shArm, { body: "armF", weld: true }); sh.tube([aF[2], [aF[2][0] + 0.01, aF[2][1]]], 1.6, STEEL, Z.fist); }
  pauldron(sh, [shd[0], shd[1] - 0.9], Z.pauld, "armN");
  pauldron(sh, [aF[0][0], aF[0][1] - 0.9], Z.pauld, "armF");
  // the head and the plume (toward us it arches up and back over the crown; from behind it runs down the helm's back)
  const pl = cl(vx * 2 + vx2 * 1.5 + 1.2 * Math.sin(ph * TAU * 2 - 2.2), -3.5, 3.5), N = [V.N[0], V.N[1] + by];
  N[1] = seat(sh, chY, N[1]);
  sh.stamp(front ? HEAD_FR : HEAD_BK, N[0], N[1], Z.head, { ax: 5, ay: 13 });
  if (!front) for (const [x0, x1] of [[-3, -3.5 + t2 * 0.6], [2.5, 3 + t2 * 0.7], [-6, -6.5 + t2 * 0.9], [5.6, 6 + t2 * 0.9]]) sh.line([sx + x0, chY + 3], [sx + x1, hemY + 0.5], "r", Z.cape + 0.05);
  const r0 = [N[0], N[1] - 13.5], ply = 0.7 * Math.sin(ph * TAU * 2 - 2.6);
  if (front) sh.tube([r0, [r0[0] - 2.2 - pl * 0.3, r0[1] - 3], [r0[0] - 5.4 - pl * 0.8, r0[1] - 2.4 + ply * 0.5], [r0[0] - 6.8 - pl, r0[1] + 1 + ply]], [1.4, 2, 1.8, 1.1], RED, Z.plume, { body: "plume", weld: true, lit: (u) => u < 0.5 });
  // from behind: a tuft rising over the crown and falling to one side, trailing with the walk; it never runs down
  // the helm across the gold band (lead: that read as a cross)
  else sh.tube([[r0[0], r0[1] + 0.5], [r0[0] + 1 + pl * 0.2, r0[1] - 2.6], [r0[0] + 4 + pl * 0.7, r0[1] - 1.8 + ply * 0.4], [r0[0] + 5.6 + pl, r0[1] + 1.8 + ply]], [1.4, 2, 1.8, 1.1], RED, Z.plume, { body: "plume", weld: true, lit: (u) => u < 0.5 });
  return V;
};

export const GUARD = { aN: [1.1, 0.95, 0], aF: [0.55, 0.72, 0], wrist: 0.35, shield: 0.06, fN: [-2, 0], fF: [2.4, 0] };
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
const SLAM_KEYS = [
  { t: 0, p: { ...GUARD, tilt: 0 } },
  { t: 0.18, e: "io", p: { ...GUARD, rx: -1.6, drop: 1.4, lean: -0.12, twist: 0.15, hy: 0.4, aF: [0.45, 0.5, 0], shield: -0.1, aN: [-0.35, 0.93, 0], tilt: 0.5, fF: [2.8, 0.5] } },
  { t: 0.3, e: "io", p: { ...GUARD, rx: -1.9, drop: 1.6, lean: -0.15, twist: 0.2, hy: 0.5, aF: [0.4, 0.48, 0], shield: -0.12, aN: [-0.55, 0.95, 0], tilt: 0.65, fF: [3.8, 1.8] } },
  { t: 0.4, e: "in3", p: { ...GUARD, rx: 3, drop: 1.9, lean: 0.27, twist: -0.65, hx: 0.6, aF: [1.5, 0.97, 0], shield: 0.3, aN: [0.45, 0.9, 0], fN: [-2.6, 0], fF: [7, 0] , tilt: 0 } },
  { t: 0.48, e: "out", p: { ...GUARD, rx: 2.3, drop: 2.3, lean: 0.17, twist: -0.5, hx: 0.2, hy: 0.7, aF: [1.36, 0.88, 0], shield: 0.25, aN: [0.5, 0.9, 0], fN: [-2.6, 0], fF: [7, 0] , tilt: 0 } },
  { t: 0.58, e: "io", p: { ...GUARD, rx: 2.8, drop: 1.9, lean: 0.24, twist: -0.6, hx: 0.5, aF: [1.48, 0.95, 0], shield: 0.3, aN: [0.5, 0.9, 0], fN: [-2.6, 0], fF: [7, 0] , tilt: 0 } },
  { t: 0.66, e: "io", p: { ...GUARD, rx: 2.6, drop: 1.8, lean: 0.21, twist: -0.55, hx: 0.4, aF: [1.42, 0.93, 0], shield: 0.28, aN: [0.55, 0.9, 0], fN: [-2.6, 0], fF: [7, 0] , tilt: 0 } },
  { t: 0.84, e: "io", p: { ...GUARD, rx: 0.9, drop: 0.8, lean: 0.06, twist: -0.1, aF: [0.75, 0.78, 0], shield: 0.1, aN: [0.9, 0.93, 0], fF: [3.6, 0.5] , tilt: 0 } },
  { t: 1, e: "io", p: { ...GUARD, tilt: 0 } },
];
// the charge: a run (q 0..1 = two strides) eased in from guard, then the lunge keys
// a RUN, not a walk: each foot is planted for only 35% of a stride, so twice a cycle BOTH feet are off the ground (the
// flight); the hips are lowest as a foot takes the weight and highest in the flight; the body pitched well forward;
// the shield arm pumps against the near leg, the sword arm a little with it; the cape streams back (p.stream)
const runFoot = (q, S, lift) => {
  q = ((q % 1) + 1) % 1; const st = 0.35;
  if (q < st) return [S - (2 * S * q) / st, 0];
  const u = (q - st) / (1 - st), e = R.EASE.io(u);
  return [-S + 2 * S * e, Math.sin(Math.PI * u) ** 0.8 * lift];
};
const RUN = (q) => {
  const S = 6.2, a = Math.cos(q * TAU), stance = (x) => { x = ((x % 1) + 1) % 1; return x < 0.35 ? Math.sin((Math.PI * x) / 0.35) : 0; };
  const load = Math.max(stance(q), stance(q + 0.5));       // 1 mid-stance (hips low), 0 in the flight (hips high)
  return { rx: 1.2, drop: 1.1 + 1.5 * load, lean: 0.28, twist: -a * 0.3, hx: 0.6, hy: 0, fN: runFoot(q, S, 4.6), fF: runFoot(q + 0.5, S, 4.6),
    aN: [0.42 + 0.1 * a, 0.9, 0], wrist: 0.35, tilt: 0.3, aF: [0.85 - 0.35 * a, 0.74, 0], shield: 0.18 - 0.08 * a, stream: 7 + 1.6 * (1 - load) + 0.8 * Math.sin(q * TAU * 2 + 1) };
};
const LUNGE = [
  { t: 0.5, p: RUN(1) },
  // the sword arm swings forward nearly straight, and only there does the elbow change its fold (no pop)
  { t: 0.545, e: "in", p: { ...RUN(1), rx: 1.6, drop: 1.6, lean: 0.24, twist: 0.3, aN: [1.0, 0.99, 0], fN: [-4, 0.5], fF: [4.5, 1.5] , stream: 3.5, tilt: 0.15 } },
  { t: 0.55, e: "lin", p: { ...RUN(1), rx: 1.7, drop: 1.7, lean: 0.25, twist: 0.32, aN: [1.02, 0.99, 1], fN: [-4.3, 0.4], fF: [5, 1.3] , stream: 3.3, tilt: 0.15 } },
  { t: 0.62, e: "in3", p: { rx: 3.6, drop: 3.1, lean: 0.33, twist: 0.7, hx: 0.9, aN: [1.3, 0.75, 1], wrist: 0.35, aF: [0.35, 0.8, 0], shield: 0.3, fN: [-7.5, 0], fF: [8.5, 0] , stream: 2.5, tilt: 0 } },
  { t: 0.68, e: "out", p: { rx: 4.1, drop: 3.4, lean: 0.37, twist: 0.8, hx: 1, aN: [1.25, 0.8, 1], wrist: 0.35, aF: [0.3, 0.8, 0], shield: 0.32, fN: [-7.5, 0], fF: [8.5, 0] , stream: 1.5, tilt: 0 } },
  { t: 0.8, e: "io", p: { rx: 3.7, drop: 3.1, lean: 0.33, twist: 0.7, hx: 0.9, aN: [1.3, 0.76, 1], wrist: 0.35, aF: [0.35, 0.8, 0], shield: 0.3, fN: [-7.5, 0], fF: [8.5, 0] , stream: 1, tilt: 0 } },
  { t: 0.86, e: "io", p: { rx: 2.4, drop: 2.2, lean: 0.22, twist: 0.45, hx: 0.5, aN: [1.12, 0.97, 1], wrist: 0.35, aF: [0.4, 0.78, 0], shield: 0.2, fN: [-5.5, 0], fF: [6.5, 0] , stream: 0.5, tilt: 0 } },
  { t: 0.865, e: "lin", p: { rx: 2.38, drop: 2.18, lean: 0.22, twist: 0.45, hx: 0.5, aN: [1.12, 0.97, 0], wrist: 0.35, aF: [0.4, 0.78, 0], shield: 0.2, fN: [-5.5, 0], fF: [6.5, 0] , stream: 0.5, tilt: 0 } },
  { t: 0.92, e: "io", p: { rx: 1, drop: 1.3, lean: 0.1, twist: 0.2, aN: [1.2, 0.95, 0], wrist: 0.35, aF: [0.5, 0.75, 0], shield: 0.1, fN: [-3, 0], fF: [3.5, 0.6] , stream: 0, tilt: 0 } },
  { t: 1, e: "io", p: { ...GUARD, fN: [-2 * 0.6, 0], fF: [2.4 * 0.7, 0], stream: 0, tilt: 0 } },
];
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const chargePose = (ph) => {
  if (ph >= 0.5) return R.sampleKeys(LUNGE, ph);
  const start = { ...R.REST, ...GUARD, fN: [-2 * 0.6, 0], fF: [2.4 * 0.7, 0], drop: 0, stream: 0, tilt: 0 };
  const q = R.clamp((ph - 0.06) / 0.44, 0, 1), run = RUN(q);
  // the first step eases out of the guard (a lean into it, the weight dropping before the feet go)
  return R.mixPose(start, run, ss(ph / 0.14));
};
export const SIDE = {
  // the game's walk, verbatim, its stride scaled to this build
  walk: { ...GAME.walk, pose: (ph) => { const w = R.walkPose(ph, { stride: 6 * K, lift: 2.8 * K, swing: 0.4, bob: 1.2 * K }), a = Math.cos(ph * Math.PI * 2); return straightWalk(spreadW({ ...w, aN: [1.1 + 0.05 * a, 0.97, 0], wrist: 0.3 + 0.05 * a, aF: [0.5 + 0.18 * a, 0.72, 0], shield: 0.06 + 0.05 * a }), BONES_W); } },
  // the APPROVED cut: the game's nine keys (ATTACK_KEYS above), its 12 frames and 760 ms
  attack: { ...GAME.attack, pose: (ph) => spread(R.sampleKeys(ATTACK_KEYS, ph)) },
  // the game's idle (fig-knight.js CLIPS.idle), verbatim: 8 frames, 1700 ms; a breath, the sword hand settling, a sway
  // (his helm is closed: the game's blink has nothing to close)
  idle: { ...GAME.idle, pose: (ph) => spread(GAME.idle.pose(ph)) },
  // SHIELD SLAM (no game clip: keyed in the attack's manner). Anticipation: the shield drawn in and back, the far
  // shoulder turned away, the body sinks and the front foot lifts; the drive (in3): the shield punched forward off the
  // forearm, the far shoulder and the chest behind it, the front foot stamps down a stride ahead; the JOLT: the shield
  // stops dead and the body is jarred back a pixel (helm nods, hips sink); a second press (overshoot); recover to guard.
  slam: { n: 14, ms: 1100, loop: false, lag: 0.06, pose: (ph) => spread(R.sampleKeys(SLAM_KEYS, ph)) },
  // VALIANT CHARGE (no game clip). A short run-in (two running strides on the walk's foot path, longer and higher, the
  // body pitched forward, the sword carried forward-low and the shield up), then the LUNGE: the front foot thrown far
  // ahead, the back leg driving straight, the sword arm punching forward so the blade points at the foe (its angle still
  // from the forearm and GRIP); a held beat, then he draws back up to guard. Not a walk: the knees are free.
  charge: { n: 16, ms: 1200, loop: false, lag: 0.05, pose: (ph) => spreadW(chargePose(ph)) },
};
void GUARD;


const out = {}; export const PROBLEMS = [];
// the slam's jolt: a few lit pixels flash off the shield's face on the impact frames
const slamFx = (sh, F) => {
  const { sk } = F; if (F.ph < 0.36 || F.ph > 0.52) return;
  const hdF = sk.hdF, eF = sk.eF, sx = Math.max(sk.C[0] + 9.5, hdF[0] * 0.7 + eF[0] * 0.3 + 1.8) + 6, sy = Math.max(hdF[1] * 0.7 + eF[1] * 0.3 + 2.5, sk.sF[1] + 9);
  const k = F.ph < 0.44 ? 1 : 2;
  for (const [dy, l] of [[-5, 2], [0, 3], [5, 2]]) sh.line([sx + k, sy + dy - k * 0.6 * Math.sign(dy)], [sx + k + l, sy + dy - (k + l) * 0.6 * Math.sign(dy)], k === 1 ? "x" : "y", 7);
};
// the lunge's dust: a puff kicked from the back foot as it drives
const dustFx = (sh, F) => {
  if (F.ph < 0.56 || F.ph > 0.76) return;
  const an = F.sk.anN, k = (F.ph - 0.56) / 0.2;
  for (const [dx, dy] of [[-4, 0], [-6, -1], [-8, 0]]) sh.dot(an[0] + dx * (0.6 + k), -0.2 + dy * (1 + k), "y", 7);
  sh.line([an[0] - 4 - 4 * k, -0.2], [an[0] - 6 - 5 * k, -0.2], "y", 7);
};
for (const [name, clip, w, ox, h] of [["idle", SIDE.idle, W, OX, H], ["walk", SIDE.walk, W, OX, H], ["attack", SIDE.attack, 80, 40.5, 64], ["slam", SIDE.slam, 64, 24.5, H], ["charge", SIDE.charge, 72, 30.5, H]]) {
  const fx = name === "slam" ? slamFx : name === "charge" ? dustFx : null;
  const b = bake({ w, h, ox, clip, bones: name === "walk" || name === "charge" ? BONES_W : BONES, name, draw: (sh, F) => { const r = drawSide(sh, F, { walk: name === "walk", smear: name === "attack", name }); if (fx) fx(sh, F); return r; } });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 44, h: H, ox: 21.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}

// ============ FACING LEFT (owner, 2026-12-14: "the right and left view are mirrored, so the weapons switch from left to right
// hands"; art/briefs/hero-left.md) ============
// Every side clip gets a LEFT-facing drawing of its own (`<name>L`), drawn unflipped by the game. The same skeleton, the same
// poses, frames and ms; only seen from his other side: drawSide with o.L turns the depths round (the shield arm, his left,
// leads and is now NEAR, over everything; the sword arm, his right, is FAR, behind the torso and helm, showing where it
// sticks out), and draws into a MirrorSheet: the rig's own coordinates, every shape REFLECTED BEFORE its tones are laid, so
// the rig's light still falls from the upper left. Hand-pixelled stamps are swapped for their left-facing drawings
// (LEFT_STAMP: the shield's face and the breastplate keep their own light unmirrored, the helm is re-toned).
const mirrorRows = (rows) => rows.map((r) => [...r].reverse().join(""));
// the helm facing left: HEAD's shape mirrored (the visor and the T's stem on the new front), re-toned for the upper-left sun
export const HEAD_L = mirrorRows(HEAD);
const LEFT_STAMP = new Map([[SHIELD, SHIELD], [CHEST, CHEST], [HEAD, HEAD_L]]);
class MirrorSheet extends Sheet {
  _set(p, i, j, ch) { super._set(p, this._raw ? i : this.w - 1 - i, j, ch); }
  _join(p, o, root) { return super._join(p, o, root && [this.w - 1 - root[0], root[1]]); }
  _finish(mask, mat, z, o = {}) {
    const w = this.w, m2 = new Set();
    for (const k of mask) { const i = k % w, j = (k - i) / w; m2.add(j * w + (w - 1 - i)); }
    const o2 = { ...o, lit: o.lit && ((i, j) => o.lit(w - 1 - i, j)), tone: o.tone && ((i, j, ch, T) => o.tone(w - 1 - i, j, ch, T)) };
    this._raw = true;
    try { return super._finish(m2, mat, z, o2); } finally { this._raw = false; }
  }
  // the stamp's box is reflected; its CONTENT is the left-facing drawing (by default plain HEAD-less mirror of the rows)
  stamp(rows, x, y, z, o = {}) { return super.stamp(mirrorRows(LEFT_STAMP.get(rows) ?? mirrorRows(rows)), x, y, z, o); }
}
for (const [name, clip, w, ox, h] of [["idle", SIDE.idle, W, OX, H], ["walk", SIDE.walk, W, OX, H], ["attack", SIDE.attack, 80, 40.5, 64], ["slam", SIDE.slam, 64, 24.5, H], ["charge", SIDE.charge, 72, 30.5, H]]) {
  const fx = name === "slam" ? slamFx : name === "charge" ? dustFx : null, nm = name + "L";
  // the anchor of the left drawing: rig x 0 (the feet's centre) reflected, the same ground line
  const b = bake({ w, h, ox: w - 1 - ox, clip, bones: name === "walk" || name === "charge" ? BONES_W : BONES, name: nm, draw: (sh, F) => {
    const m = new MirrorSheet(w, h, ox), r = drawSide(m, F, { walk: name === "walk", smear: name === "attack", name, L: true });
    if (fx) fx(m, F);
    const g = m.rows(), part = sh._part(0);
    g.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== ".") sh._set(part, i, j, ch); }));
    return r;
  } });
  out[nm] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
PROBLEMS.push(...BLADE_HITS);
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, attack: out.attack, slam: out.slam, charge: out.charge,
  idleL: out.idleL, walkL: out.walkL, attackL: out.attackL, slamL: out.slamL, chargeL: out.chargeL };
