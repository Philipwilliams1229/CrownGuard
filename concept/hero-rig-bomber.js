// The tower crews (art/briefs/crews-artist.md): THE POWDER WORKS' BOMBARDIER, and in the `Alch` clips the Gold Works'
// alchemist (game figure src/render/pix/fig-bomber.js: clips idle / throw, variant "alch") remastered in the new style
// (art/CHARACTER-DESIGN.md) at SOLDIER size and animated on the game's skeleton. Built on the tower bowman
// (concept/hero-rig-bowman.js: the soldier bones, the intent-driven keys, the front flag) and the kit.
// The still (concept/roster-bomber.js) is this file's own idle written out (scratchpad bomber/still.mjs).
//
// THE DESIGN (today's bombardier, remastered): the grenadier's FUR CAP (a dark fur drum, a brass plate on its front with a
// burning grenade, a RED BAG falling back off the crown with a gold tassel, a beat behind the head), a red neckcloth (his
// signature colour, with the bag), a drab olive coat belted and skirted to mid thigh, a leather satchel of charges on the
// near hip, its strap across the chest, dark breeches and tall boots. He holds a black iron charge, fuse sputtering.
// THE ALCHEMIST (variant "alch": the Alch clips, the `alch` look): the same man and the same moves, his own head (a
// rounded chaperon twisted with gold, a white beard) and a green glass FLASK for a charge (no fuse); green coat, gold belt.
//
// CLIPS (the hall's own names and timing): idle 4 f / 2200 ms (the followers' middle ground: a breath, the bag sways, a
// blink; newcrews.js scales the old 8-frame index onto it); throw 14 f / 1500 ms, hit 7/13 (0.54): the hold, a glance at
// the fuse, the charge swung down past the near hip, cocked up behind his head (frames 5-6; 6 is the frame the hall WAITS
// on), the release on frame 7 (he lunges under the arm), the follow-through, the near hand to the satchel for a fresh
// charge, the far hand's slow match lights it (12), the hold again. idleAlch / throwAlch the same with the flask.
// THE NEAR ARM IS IN FRONT OF HIM IN EVERY FRAME (the bowman's lesson: "an arm that reaches behind comes back in FRONT"):
// swung back and cocked, it crosses over his coat and the back of the cap, never behind the trunk or the head; his face
// (the front of the head) stays clear because the hand goes BEHIND the head's back edge, not across it.
// MARKS[clip][frame] = { charge, bomb?, fuse? } (art px from the feet, +x ahead, +y down): the throwing hand (at the
// release its fingertips, where the charge leaves), the charge's / flask's centre while held, the fuse's lit tip.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The Powder Works' bombardier (and the Gold Works' alchemist) on the game's skeleton";
export const CREW = true;
// LEGEND = the bombardier's look
export const LEGEND = {
  a: "#050824",
  // the fur cap (dark / body / light tuft)
  u: "#1c1a20", U: "#36302e", y: "#56493f",
  // gold (the cap's plate, the buckle, the tassel) and the grenade's flame on the plate
  g: "#9c7426", G: "#d8ac40", o: "#e0702e",
  // red: the cap's bag, the neckcloth
  r: "#6e1a28", R: "#a82c3a", X: "#cf4a54",
  // the coat and sleeves
  f: "#433f2c", F: "#686248", v: "#8a8462",
  // the belt
  e: "#2a2024", E: "#4a3a34",
  // leather: the satchel, its strap
  l: "#3e2e2a", L: "#6e4e3a", b: "#8c6c56",
  // skin, the eye (glint, iris), the rose mouth, the bombardier's hair
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", C: "#c4bda9", i: "#4a3428", m: "#a85a56", h: "#2a1e1e", H: "#4a3026",
  // breeches, boots
  p: "#2a282c", P: "#454045", t: "#625b5c", j: "#1c1a1c", J: "#3a2e2a", q: "#58463a",
  // the iron charge (dark / body / light, a glint), its fuse, the spark and its ember
  I: "#1c1c26", M: "#3a3c50", N: "#7a7e96", Q: "#b3c0ce", z: "#b89a68", Z: "#fff3d2", O: "#ffb347",
  // the alchemist's flask (green glass dark / body / light, a shine, the cork)
  // the throw's smear (bright, then dim)
  V: "#fff3d2", T: "#b8ac90",
  w: "#2c5640", W: "#4a9468", x: "#8ad0a0", Y: "#e8fff0", K: "#a88a68",
  // the alchemist's WHITE hair and beard (owner, round 5: "make his beard white again"): light / body / shade, a step
  // lighter than today's figure's #b8b0a4 so it reads white at 1x under the tinted line
  c: "#f2ede4", d: "#d4cec4", n: "#9e978e",
};
const look = (o) => ({ ...LEGEND, ...o });
export const LOOKS = {
  base: look({}),
  // the Gold Works' alchemist: a deep green chaperon (the cap's letters), a green coat, a gold belt, a cream neckcloth (the
  // red letters), dark grey boots; his white hair and beard are their own letters (c / d / n in LEGEND)
  alch: look({ u: "#1a3226", U: "#2c4a38", y: "#456a50", f: "#2a4a36", F: "#427056", v: "#62946e", e: "#9c7426", E: "#d8ac40",
    r: "#8c8470", R: "#b8b098", X: "#d8d0b4", j: "#1c1c22", J: "#34343c", q: "#4c4c56" }),
};
export const FX = "ZOVT";   // the sparks as the slow match takes the fuse, and the throw's smear, fly free
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: the tower bowman's (a soldier's build) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -5.3, shF: 4.9, hipN: -2.9, hipF: 2.9 };
const L_ARM = BONES.upper + BONES.fore;
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });
const standTall = (p) => KIT.standTall(spread(p), 173, BONES);

// ---- stamps ----
// the head, three-quarter to screen-right, under the fur cap (the brass plate on its front, a grenade burning on it);
// the face: one navy lash over a glint and a brown eye, the far eye a lash and a dot, a 2-px rose mouth. Anchor col 6, the
// last row (the neck) on the neck point N.
const HEAD = [
  "...aaaaaa....",
  "..ayUyUUUa...",
  ".ayUUUUgGGa..",
  ".aUUUUUgoGa..",
  ".auuUUUggGa..",
  "auuuuuuuuuua.",
  "ahhhsssssssa.",
  "ahhhsaaSSaSa.",
  "ahhhsCiSSiSka",
  "ahhssSSSmmSa.",
  ".ahhssSSSSa..",
  "..asssSSa....",
];
// the alchemist's head: a rounded chaperon (a gathered puff, its folds in shadow) over a padded roundlet twisted with
// gold, its short tail hanging behind to the ear; WHITE hair at the roundlet's edge and a white beard round the jaw (its own
// letters c / d / n, so the beard is white in every look and the bombardier's hair letters h / H never touch it)
const HEAD_ALCH = [
  "....aaaaa....",
  "..aayUUyUa...",
  ".ayUUUuUUUa..",
  "aGUgUUGgUUGa.",
  "auGuuuGuuuGa.",
  "aucdsssssssa.",
  "audnsaaSSaSa.",
  ".adnsCiSSiSka",
  ".adcsSSdmmda.",
  ".adccddddna..",
  "..addnddna...",
  "...assnda....",
];
const HEAD_AX = 6, HEAD_AY = 11;
const blinkOf = (rows, j) => rows.map((r, k) => (k === j ? r.slice(0, 5) + "sSSsSka" : r));
const HEAD_BLINK = blinkOf(HEAD, 8), HEAD_ALCH_BLINK = blinkOf(HEAD_ALCH, 7);
// the cap's red bag, falling back off the crown to the nape, a gold tassel on its tip (three drawings: still, swung up
// as he moves back, hanging and swaying). Root col 9, row 1 on the cap's crown (head col 3, row 1).
const BAG = [
  ["..aaaaaaa.", ".aRXRRRRRa", "arRRRRrra.", "arRRraa...", "arRa......", ".aGa......", "..a......."],
  ["aaa.aaaaa.", "agaaRXRRRa", ".arRRRRRra", "..aarrraa.", "....aaa...", "..........", ".........."],
  ["...aaaaaa.", "..aRXRRRRa", ".arRRRRraa", ".arRRraa..", ".arRa.....", ".arra.....", "..aGa.....", "...a......"],
];
const bag = (sh, N, z, k) => sh.stamp(BAG[k], N[0] - 3, N[1] - 10, z, { ax: 9, ay: 1 });
// the chest: the neckcloth's knot under the chin, the coat over the shoulders, the satchel's strap across it
const CHEST = [
  "..aaRXRRaa...",
  ".avrRRRRrFa..",
  "avFFrrrrFFfa.",
  "aFFFFFFFFffa.",
  "aFFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFfFFFFFfaa.",
  ".aFFFFFFFffa.",
  ".avFFFFFFffa.",
];
// the hips: the coat's lower half, the belt and buckle, the skirt to mid thigh. P = row 5, col 6
const HIPS = [
  ".avFFFFFFfa.",
  ".aFFFFFFffa.",
  ".aaaaaaaaaa.",
  ".aeEEEEgGea.",
  ".aaaaaaaaaa.",
  ".avFFFFFFfa.",
  "avFFFFFFFffa",
  "aFFfFFFfffa.",
  "aaaFfaaFfaa.",
  "...aa..aa...",
];
const COAT = { body: "coat", fill: "fFv" };
// the satchel of charges on the near hip, its flap and brass stud. Anchor col 3, row 0 (the strap's foot)
const SATCHEL = [
  ".aaaaaa.",
  "abLLLLla",
  "aLLLLLla",
  "aaaGaaaa",
  "alLLLlla",
  "alLLllla",
  ".aaaaaa.",
];
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const LEG_R = [2.4, 2.1, 1.9], BOOT_R = [2.2, 2.1];
const boot = (sh, k, an, z) => { const c = [k[0] * 0.8 + an[0] * 0.2, k[1] * 0.8 + an[1] * 0.2]; sh.tube([c, an], BOOT_R, "jJq", z, { lit: (u) => u < 0.4 }); };
// an arm: the sleeve (welded to the coat only at the shoulder's root, so an arm across his chest keeps its rim), a bare fist
const arm = (sh, s, e, hd, z, far) => {
  sh.tube([s, e], [2.6, 2.3], far ? "fFf" : "fFv", z, { ...COAT, weld: 2.5 });
  sh.tube([e, hd], [2.3, 2.1], far ? "fFf" : "fFv", z + 0.01);
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] + ((hd[0] - e[0]) / L) * d, hd[1] + ((hd[1] - e[1]) / L) * d];
  sh.tube([on(0.6), on(1)], 1.8, far ? "sSS" : "sSk", z + 0.1);
  return on(2.2);   // the fingertips
};
// the charge: an iron ball, its neck and its fuse curling up forward; lit, a spark on the tip. Returns the fuse's tip.
const charge = (sh, c, lit, z) => {
  sh.tube([c, [c[0] + 0.01, c[1]]], 3.4, "IMN", z, { lit: () => true });
  sh.dot(c[0] - 1.2, c[1] - 1.3, "Q", z + 0.01);
  sh.tube([[c[0] + 0.4, c[1] - 3.2], [c[0] + 0.41, c[1] - 3.2]], 1.2, "IMM", z - 0.01);
  const t1 = [c[0] + 1.4, c[1] - 5], tip = [c[0] + 2.6, c[1] - 6.2];
  sh.line([c[0] + 0.6, c[1] - 4], t1, "z", z + 0.02); sh.line(t1, tip, "z", z + 0.02);
  if (lit) { sh.dot(tip[0], tip[1] - 1, "Z", z + 0.04); sh.dot(tip[0] + 1, tip[1] - 1, "O", z + 0.03); }
  return [tip[0], tip[1] - 1];
};
// the alchemist's flask: a round green body, a neck, the cork, a shine on the upper left
const flask = (sh, c, z) => {
  sh.tube([[c[0], c[1] - 5], [c[0], c[1] - 2.6]], 1.4, "wWx", z - 0.01, { lit: () => true });
  sh.tube([c, [c[0] + 0.01, c[1]]], 3.5, "wWx", z, { lit: () => true });
  sh.dot(c[0] - 1.4, c[1] - 1.2, "Y", z + 0.01); sh.dot(c[0] - 1.4, c[1] - 0.2, "Y", z + 0.01);
  sh.line([c[0] - 0.4, c[1] - 6.6], [c[0] + 0.6, c[1] - 6.6], "K", z + 0.02);
};

// ---- a pose from its INTENT (as the bowman's): where the two hands go (from the chest C), the body ----
// k: { rx, lean, twist, rise, fN, fF, nh: near hand from C, fh: far hand from C, nfl / ffl: an arm's fold flipped,
//      has, lit, open, strike, cx / cy (the charge from the near hand), breath, blink, tail }
const toArm = (sh, t, flip = 0) => { const dx = t[0] - sh[0], dy = t[1] - sh[1]; let a = Math.atan2(dx, dy); if (a < 0) a += TAU; return [a, Math.min(0.995, Math.hypot(dx, dy) / L_ARM), flip]; };
const intent = (k) => {
  const body = { rx: k.rx || 0, drop: k.drop || 0, lean: k.lean || 0, twist: k.twist || 0, rise: k.rise || 0, fN: k.fN, fF: k.fF };
  const s = R.solve(standTall(body), BONES), C = s.C, at = (v) => [C[0] + v[0], C[1] + v[1]];
  const dN = k.dN || [0, 0], sN = [s.sN[0] + dN[0], s.sN[1] + dN[1]];
  return { ...standTall(body), dN, aN: toArm(sN, at(k.nh), k.nfl || 0), aF: toArm(s.sF, at(k.fh), k.ffl || 0),
    has: k.has ?? 1, lit: k.lit ?? 1, open: k.open || 0, strike: k.strike || 0, cx: k.cx ?? 1.4, cy: k.cy ?? -3,
    breath: k.breath || 0, blink: k.blink || 0, tail: k.tail || 0, smear: k.smear || 0 };
};

// ---- the drawing ----
const W = 64, H = 64, OX = 30.5;
// THE THROWING SHOULDER: a pose may carry `dN`, the near shoulder brought forward (the release drives the shoulder
// through, so the arm whips out AHEAD of his face, under the chin, never across it); the near arm is re-solved from there
// with the rig's own two-bone ik. dN [0, 0] changes nothing.
const shiftNear = (sk) => {
  const d = sk.p.dN || [0, 0];
  if (!d[0] && !d[1]) return sk;
  const sN = [sk.sN[0] + d[0], sk.sN[1] + d[1]], [ang, reach, flip] = sk.p.aN;
  const r = R.ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * L_ARM, sN[1] + Math.cos(ang) * reach * L_ARM, BONES.upper, BONES.fore, flip > 0.5 ? -1 : 1);
  return { ...sk, sN, eN: r.mid, hdN: r.end };
};
export const drawSide = (sh, F, o = {}) => {
  const { lag1 } = F, sk = shiftNear(F.sk), { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5);
  const br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  // the far arm, behind him
  const fTip = arm(sh, sF, eF, hdF, 2, true);
  // legs
  const leg = (h, k, an, z) => { sh.tube([h, k, an], LEG_R, "pPt", z); boot(sh, k, an, z + 0.1); sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 }); };
  leg(hF, kF, anF, 3); leg(hN, kN, anN, 4);
  // the trunk: hips and skirt on P, the chest on C
  const hem = Math.round(cl(-vx * 0.6, -1, 1));
  sh.stamp(HIPS.slice(0, 7), P[0], P[1], 5, { ax: 6, ay: 5, ...COAT });
  sh.stamp(HIPS.slice(7), P[0] + hem, P[1] + 2, 5.02, { ax: 6, ay: 0, ...COAT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  // the satchel on the near hip (a beat behind the hips), its strap up across the chest to the far shoulder
  const sx = P[0] - 4 + Math.round(cl(-vx * 0.5, -1, 1)), sy = P[1] - 3;
  sh.line([sx + 1, sy], [Cb[0] + 3, Cb[1] - 1], "l", 5.15);
  sh.stamp(SATCHEL, sx, sy, 5.2, { ax: 3, ay: 0 });
  // the head on N, its bob a beat late; the cap's bag a beat behind the head
  const hN0 = [Nb[0], Nb[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  const pk = p.tail ? 2 : vx < -0.4 ? 1 : vx > 0.4 ? 2 : 0;
  if (!o.alch) bag(sh, hN0, 5.9, pk);
  sh.stamp(o.alch ? (p.blink ? HEAD_ALCH_BLINK : HEAD_ALCH) : p.blink ? HEAD_BLINK : HEAD, hN0[0], hN0[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  // what he holds: in the near hand, under the fist (drawn over the coat, under the near arm)
  const has = p.has > 0.5, lit = has && p.lit > 0.5 && !o.alch;
  const c = [hdN[0] + p.cx, hdN[1] + p.cy];
  let tip = null;
  if (has) { if (o.alch) flask(sh, c, 6.6); else tip = charge(sh, c, lit, 6.6); }
  // the slow match in the far hand, held to the new fuse (the strike): a short cord with a glowing end
  if (p.strike > 0.5 && !o.alch) { sh.line(hdF, [hdF[0] + 2, hdF[1] - 2], "z", 6.55); sh.dot(hdF[0] + 2, hdF[1] - 3, "O", 6.56); }
  // the near arm, in FRONT of him the whole way (over the coat, the satchel and the cap's back)
  const nTip = arm(sh, [sN[0], sN[1] - br], eN, hdN, 7, false);
  // the release's smear: a short two-tone sweep behind the hand along its path (frame 7)
  // (an arc from where the charge was cocked behind his head, up over the cap's crown and down ahead of his face to the
  // hand: the overhand whip the one frame cannot show; it never crosses the face)
  if (p.smear > 0.5) {
    // a two-tone crescent from above the cap's front, sweeping forward and down to the hand (thick at the hand)
    const a = [hN0[0] + 1, hN0[1] - 15], e = [hdN[0] + 0.5, hdN[1] - 2.5], m = [e[0] + 1, a[1] - 1];
    const q = (t) => [(1 - t) * (1 - t) * a[0] + 2 * t * (1 - t) * m[0] + t * t * e[0], (1 - t) * (1 - t) * a[1] + 2 * t * (1 - t) * m[1] + t * t * e[1]];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14, [x, y] = q(t), [x2, y2] = q(Math.min(1, t + 0.02)), [x1, y1] = q(Math.max(0, t - 0.02));
      const tx = x2 - x1, ty = y2 - y1, tl = Math.hypot(tx, ty) || 1, nx = ty / tl, ny = -tx / tl, w = t * 2.4;   // the outer side
      for (let d = 0; d <= w; d += 0.5) sh.dot(x + nx * d, y + ny * d, d < 0.9 && t > 0.3 ? "V" : "T", 6.9);
    }
  }
  const marks = { charge: r2(p.open > 0.5 ? nTip : hdN) };
  if (has) marks.bomb = r2(c);
  if (lit) marks.fuse = r2(tip);
  return { ...sk, marks, fTip };
};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];

// ---- the keys ----
// the hold: the charge at his chest, the near fist under it, the far hand cupped behind it; feet a little apart
const FEET = { fN: [-1.9, 0], fF: [2.1, 0] };
const HOLD = { nh: [5.4, 6.2], fh: [7.8, 4.6], cx: 1.4, cy: -3, has: 1, lit: 1, ...FEET };
const IDLE_KEYS = [{ breath: 0, tail: 0, blink: 0 }, { breath: 0, tail: 1, blink: 0 }, { breath: 1, tail: 0, blink: 0 }, { breath: 1, tail: 1, blink: 1 }];
const N_THROW = 14, HIT_F = 7;
const T = (f) => f / (N_THROW - 1);
const THROW_KEYS = [
  { t: T(0), p: { ...HOLD } },
  // a glance at the fuse: the charge lifted a little toward his eyes
  { t: T(1), e: "io", p: { ...HOLD, nh: [5.6, 4.4], fh: [7.8, 3.4], rise: 0.3 } },
  // swung down past the near hip (in front of the coat), the far hand out toward the mark, weight back
  { t: T(3), e: "io", p: { ...HOLD, rx: -1.2, lean: -0.05, twist: -0.4, nh: [-6.5, 12], fh: [9.5, 2.5], cx: -0.6, cy: 2.4 } },
  // the hand up behind his back at shoulder height, the elbow back (in front of the coat)
  { t: T(4), e: "io", p: { ...HOLD, rx: -1.7, lean: -0.09, twist: -0.7, rise: 0.4, nh: [-9.4, -1.2], nfl: 1, fh: [10.2, -1], cx: -1.2, cy: -2.6, fN: [-2.4, 0], fF: [3.2, 0] } },
  // cocked: the hand up behind the back of his head, the arm over the coat and the cap's back; the far arm points
  { t: T(5), e: "out", p: { ...HOLD, rx: -2, lean: -0.12, twist: -0.9, rise: 0.6, nh: [-8.6, -6.8], nfl: 1, fh: [11, -1.6], cx: -1.4, cy: -2.4, fN: [-2.6, 0], fF: [3.6, 0] } },
  { t: T(6), e: "io", p: { ...HOLD, rx: -2.2, lean: -0.13, twist: -1, rise: 0.7, nh: [-8.8, -7.2], nfl: 1, fh: [11.2, -1.8], cx: -1.4, cy: -2.4, fN: [-2.6, 0], fF: [3.6, 0] } },
  // the release: he lunges under the arm, which goes up and over the cap to the fingertips ahead; the charge is gone
  { t: T(7), e: "in3", p: { ...HOLD, rx: 4.4, drop: 1.2, lean: 0.24, twist: -0.6, dN: [5.4, -0.8], nh: [11.4, -4.2], fh: [-1, 8], has: 0, lit: 0, open: 1, smear: 1, fN: [-3.2, 0], fF: [5.8, 0] } },
  // the follow-through: the arm sweeps down before him, across his chest
  { t: T(8), e: "out", p: { ...HOLD, rx: 4.8, drop: 1.6, lean: 0.32, twist: 0.6, dN: [3, 0], nh: [9.4, 7.6], fh: [-2.4, 9], has: 0, lit: 0, open: 1, fN: [-3.2, 0], fF: [5.8, 0] } },
  { t: T(9), e: "io", p: { ...HOLD, rx: 3.2, drop: 0.8, lean: 0.18, twist: 0.4, nh: [5.4, 10.4], fh: [-0.8, 9.4], has: 0, lit: 0, open: 1, fN: [-2.8, 0], fF: [5, 0] } },
  // to the satchel on the near hip for a fresh charge (the hand over the coat)
  { t: T(10), e: "io", p: { ...HOLD, rx: 0.8, lean: 0.04, twist: -0.2, nh: [-4.2, 13.4], fh: [5, 9.4], has: 0, lit: 0 } },
  // the new charge up to his chest, unlit; the far hand brings the slow match
  { t: T(11), e: "io", p: { ...HOLD, lean: 0.03, nh: [4.6, 6.4], fh: [6.8, 7.4], lit: 0 } },
  // the match to the fuse: sparks
  { t: T(12), e: "io", p: { ...HOLD, rise: 0.3, nh: [5.2, 6], fh: [6.6, 0.4], lit: 1, strike: 1 } },
  { t: T(13), e: "io", p: { ...HOLD } },
];
const KEY0 = { dN: [0, 0], rx: 0, drop: 0, lean: 0, twist: 0, rise: 0, nfl: 0, ffl: 0, has: 1, lit: 1, open: 0, strike: 0, smear: 0, cx: 1.4, cy: -3 };
for (const k of THROW_KEYS) k.p = { ...KEY0, ...k.p };
// (the keys' flags step, not blend: a flag reads its value from the nearest key at or before the frame)
const FLAGS = ["has", "lit", "open", "strike", "smear", "nfl", "ffl"];
const flagsAt = (ph) => { let k = THROW_KEYS[0]; for (const q of THROW_KEYS) if (q.t <= ph + 1e-6) k = q; return Object.fromEntries(FLAGS.map((n) => [n, k.p[n]])); };
const clipThrow = () => ({ n: N_THROW, ms: 1500, loop: false, lag: 0.05, hit: HIT_F / (N_THROW - 1), pose: (ph) => intent({ ...R.sampleKeys(THROW_KEYS, ph), ...flagsAt(ph) }) });
const clipIdle = () => ({ n: 4, ms: 2200, loop: true, lag: 0.1, pose: (ph) => intent({ ...HOLD, ...IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))] }) });
export const SIDE = { idle: clipIdle(), throw: clipThrow(), idleAlch: clipIdle(), throwAlch: clipThrow() };

const out = {}; export const PROBLEMS = [], MARKS = {};
for (const [name, clip] of Object.entries(SIDE)) {
  const alch = /Alch/.test(name), marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => { const sk = drawSide(sh, F, { alch }); marks.push(sk.marks); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames, ...(clip.hit ? { hit: clip.hit } : {}) }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
export const CLIPS = out;
