// The roster pilot, step 2: ALDRIC'S SQUIRE (picked design: concept/roster-squire-a.js) animated on the game's skeleton.
// Brief: art/briefs/roster-rig-squire.md. Built on the worked example concept/hero-rig-aldric.js (its drawSide / drawView
// structure, re-tuned to a soldier's smaller build) with the shared kit concept/rig-kit.js.
// Poses are the game's own (src/render/pix/fig-squire.js = fig-garrison.js variant "squire"): the walk (8 f / 720 ms,
// stride 5.2, lift 2.7, bob 1.1, scaled to this build by K), the attack's nine keys (12 f / 760 ms, the strike at hit 0.5),
// blended in from the idle (KIT.fromIdle). The game's squire carries the sword UPRIGHT with a shield; the owner's design
// has NO shield and carries the sword LOW at the near hip, the blade down and forward across the legs at an even 2:1
// slope with the grip and pommel on the same slant ("just leave it as before, but make the hilt slant the same as the
// sword"). So in the idle, the walks and the views the sword is the design's own drawing (CARRY, one stamp with the fist,
// moved by whole pixels with the hand); in the attack it is drawn from the fist at the angle the game's grip gives
// (swordAngle + a `tilt` that blends from the carry's slant to 0), and the carry stamp is used whenever the angle is the
// carry's, so the clip starts and ends on the idle's exact pixels.
// Stamps (head, torso, skirt, feet, pads) are cut from / drawn in the design's letters; the head is cut at load from the
// design file itself, so a later fix to the design's face reaches every clip.
import { R, bake, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { LEGEND as L0, CLIPS as DESIGN } from "./roster-squire-a.js";
import { CLIPS as GAME } from "../src/render/pix/fig-squire.js";

export const NAME = "Aldric's squire on the game's skeleton";
// x / y: letters used ONLY by the cut's smear (flies free of him): the loose-part check allows them
export const LEGEND = { ...L0, x: L0.l, y: L0.w };
export const FX = "xy";
const [D0, D1, D2, D3] = DESIGN.idle.frames;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const cutRows = (rows, y0, y1, x0, x1) => rows.slice(y0, y1 + 1).map((r) => r.slice(x0, x1 + 1));

// ---- his bones, in the design's own pixels (30 x 46; ground under row 45; feet's middle col 15; hips row 31, chest
// row 15, shoulders row 16, the helm's chin row 13). The game's squire leg is 16.6 px; this build's 14.2, so the game's
// strides are used at K = 0.86.
export const BONES = { thigh: 5.6, shin: 6.3, ankle: 2.3, spine: 16, neck: 2, upper: 6.2, fore: 6.0, shN: -8, shF: 7.5, hipN: -3.6, hipF: 3.4 };
export const K = 0.86;
// the walk straddles one line (hips 1.5 each way); standing and the attack keep the design's wide stance
export const BONES_W = { ...BONES, hipN: -1.5, hipF: 1.5 };
const spreadW = (p) => ({ ...p, fN: [p.fN[0] * K + BONES_W.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES_W.hipF * 0.85, p.fF[1] * K] });
// the attack's keys stand on the game's guard feet (-2, 2.4): moved so the guard lands on the design's feet (-3.6, 3.4)
const OFF_N = -3.6 + 2 * K, OFF_F = 3.4 - 2.4 * K;
const spread = (p) => ({ ...p, fN: [p.fN[0] * K + OFF_N, p.fN[1] * K], fF: [p.fF[0] * K + OFF_F, p.fF[1] * K], rx: (p.rx || 0) * K, drop: (p.drop || 0) * K });

// ---- stamps ----
// the head with its red tuft, straight from the design: still, tuft swayed (F1), blinked + swayed (F3, which stands a
// row higher for the breath); col 0 = design col 8, the last row = the chin (row 13); N sits on the chin's row
const HEAD = cutRows(D0, 1, 13, 8, 18), HEAD_SW = cutRows(D1, 1, 13, 8, 18), HEAD_BL = cutRows(D3, 0, 12, 8, 18);
// the tabard's top half with NO arms (the pads and sleeves painted out): col 0 = design col 9, row 0 = design row 14;
// rides the chest (C = row 15, col 15). The lower half (rows 16-26: tabard, belt, buckle) rides the hips, so a breath
// lifts only the shoulders and head, as the design's idle does.
const TORSO_UP = [
  ".arRRRRRRRra.",
  ".aPPRRRRRRra.",
  "..aPPPRRRRra.",
  "..aPPRRRRRra.",
];
const TORSO_LO = [
  "..aPPPRRRRra.",
  "..aPPRRRRRra.",
  "..aPRRRRRrRra",
  "aaRRRRRRRrRra",
  "aRRRRRRRRrRra",
  "aRRRRRRRrrRra",
  "aRRRRRRRrrRra",
  "aRRRRRRRrrRra",
  ".aaaaaaaaaaaa",
  ".aNgGNNNNNNna",
  "aaaaaaaaaaaaa",
];
// the tabard's skirt below the belt (design rows 27-33, the blade taken out), on the hips (P = row 31, col 15); its hem
// (the last three rows) swings a beat behind the walk
const SKIRT = [
  ".aRPPRRRRrRRRrra.",
  ".aRPRRRRRrRRrrra.",
  ".aRRRRRRrrRRrrra.",
  ".aRRRRRRrRRrrrra.",
  ".aRRRRRrrRRrrrra.",
  "arrrrrrrrrrrrrrra",
  "aaaaaaaaaaaaaaaaa",
];
// the far pauldron (design rows 14-18, cols 20-24)
// the near pauldron while the arm hangs (design rows 14-19, cols 4-11); a raised arm turns the kit's pad instead
const PAULD_N = ["..aaaaa.", ".admlwa.", "admlwmla", "admmmmda", "addmmdda", "aaaaaaaa"];
const PAULD_F = ["aaaa.", "amlwa", "admma", "addda", ".aaa."];
// the side's sabaton, toe forward (design rows 43-45)
const FOOT = ["anNNna.", "annNNNa", "aaaaaaa"];
const FOOT_TOE = ["anNa...", ".anNNa.", "..anNNa", "...aaaa"];
const STEEL = "dml";

// THE CARRY (the design's sword, hilt and fist, one straight line at 2:1): built cell by cell from the fist's cell (dx 0,
// dy 0 = design col 8, row 28). Pommel and grip up-left of the fist, the fist, the 2-px guard, the blade stepping 2
// columns a row down to its point.
const CARRY = (() => {
  const cells = new Map(), put = (x, y, c) => cells.set(`${x},${y}`, c);
  [[-4, -4, "a"], [-3, -4, "a"], [-2, -4, "a"], [-4, -3, "a"], [-3, -3, "g"], [-2, -3, "G"], [-3, -2, "a"], [-2, -2, "a"], [-1, -2, "n"], [0, -2, "N"], [1, -2, "a"]].forEach((c) => put(...c));
  ["aNNNna", "aanNNa"].forEach((r, j) => [...r].forEach((c, i) => put(i - 3, j - 1, c)));
  [[2, 0, "a"], [3, 0, "g"], [4, 0, "G"], [5, 0, "a"]].forEach((c) => put(...c));
  for (let k = 1; k <= 6; k++) [..."aamlwa"].forEach((c, i) => put(2 * k + i, k, c));
  for (let i = 13; i <= 17; i++) put(i, 7, "a");
  put(-2, 1, "a"); put(-1, 1, "a"); put(0, 1, "a"); put(1, 1, "a");
  const rows = [];
  for (let y = -4; y <= 7; y++) { let s = ""; for (let x = -4; x <= 17; x++) s += cells.get(`${x},${y}`) ?? "."; rows.push(s); }
  return rows;
})();
// the carry's slant, as an angle from upright (+ forward): down and forward 2 across for 1 down
export const LOW = Math.atan2(2, -1);

// the sword in the attack: the same blade (3 px of m / l / w inside the line, a point), the 2-px guard on ONE side only
// (no cross), the grip and pommel on the blade's own line through the fist
const swordAt = (sh, hd, a, z) => {
  hd = [Math.round(sh.gx(hd[0])) - sh.ox, Math.round(sh.gy(hd[1]) - 0.0001) - sh.gy(0)];
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, q = 0) => [hd[0] + d[0] * t + n[0] * q, hd[1] + d[1] * t + n[1] * q];
  sh.poly([B(3.6, -1.55), B(15.2, -1.55), B(17.6, 0), B(15.2, 1.55), B(3.6, 1.55)], { d: "m", b: "l", l: "w" }, z, { lit: () => true });
  sh.tube([B(3.1, -0.4), B(3.1, -2.6)], 1.1, "gGG", z + 0.2, { lit: () => true });
  sh.tube([B(-3.8), B(1.5)], 1.05, "nnN", z + 0.02);
  sh.tube([B(-4.4), B(-4.39)], 1.2, "gGG", z + 0.05);
};
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
const GRIP = -1.7, WRIST = 0.35;
export const swordAngle = (sk) => forearm(sk) + GRIP + cl(sk.p.wrist || 0, -WRIST, WRIST) + (sk.p.tilt || 0);

// a plated leg (cuisse, knee, greave), 6 px wide like the design's, then the sabaton
const legPoly = (sh, pts, half, z, o) => {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
  const ns = pts.map((pt, i) => { const a = nrm(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, Math.max(1, i))]), b = nrm(pts[Math.min(i, pts.length - 2)], pts[Math.min(pts.length - 1, i + 1)]); const m = [a[0] + b[0], a[1] + b[1]], L = Math.hypot(...m) || 1; return [m[0] / L, m[1] / L]; });
  const L = pts.map((pt, i) => [pt[0] + ns[i][0] * half[i], pt[1] + ns[i][1] * half[i]]), Rr = pts.map((pt, i) => [pt[0] - ns[i][0] * half[i], pt[1] - ns[i][1] * half[i]]);
  return sh.poly([[pts[0][0] - half[0], pts[0][1] - 1.5], ...L.slice(1), ...Rr.slice(1).reverse(), [pts[0][0] + half[0], pts[0][1] - 1.5]], STEEL, z, o);
};
const leg = (sh, h, k, an, z, foot) => {
  const mid = [k[0] * 0.45 + an[0] * 0.55, k[1] * 0.45 + an[1] * 0.55], bot = Math.round(sh.gy(an[1] - 0.9)) - 1;
  // the design's greaves carry their light down the FRONT (right) edge and the dark down the back: the rig's tones swapped
  legPoly(sh, [h, k, mid, [an[0], an[1] - 0.9]], [2.8, 2.8, 2.8, 2.8], z, { body: "harness", weld: 4, lit: () => true, tone: (i, j, c, T) => (j >= bot ? c : c === T.l ? T.d : c === T.d ? T.l : c) });
  if (foot === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
};
const PAD_W = [2, 3, 3.5, 3.5, 3.5, 3];      // the near pauldron's half widths, rows -2 .. +3 (the design's 8 x 6 pad)

// the smear's arc on the strike's fastest frames (the game's fx), in FX letters
const smear = (sh, F, a) => {
  const a0 = swordAngle(F.lag1); if (!(a - a0 > 0.5)) return;
  const hdN = F.sk.hdN, [gx, gy] = F.lag1.hdN, n = 10, at = (t, r) => { const aa = a0 + (a - a0) * t, x = gx + (hdN[0] - gx) * t, y = gy + (hdN[1] - gy) * t; return [x + Math.sin(aa) * r, y - Math.cos(aa) * r]; };
  const arc = (t0, rIn, mat, z) => { const out = [], inn = []; for (let i = 0; i <= n; i++) { const t = t0 + (1 - t0) * (i / n); out.push(at(t, 17)); inn.unshift(at(t, 17 - (17 - rIn) * ((t - t0) / (1 - t0)) ** 1.4)); } sh.poly([...out, ...inn], mat, z, { noLine: true, lit: () => false }); };
  arc(0, 9, "xxx", 4.8); arc(0.45, 13, "yyy", 4.85);
};

// a pad on the breath (the design's idle): its top four rows lift `br` px, its lower rows stay, so the pad stretches by
// a row rather than floating off the arm
const breathe = (sh, rows, x, y, z, o, br) => { sh.stamp(rows, x, y, z, o); if (br) sh.stamp(rows.slice(0, 4), x, y - br, z + 0.005, o); };

// ---- the side view (facing right) ----
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2, ph } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const lean = p.lean || 0, twist = p.twist || 0;
  // `breath` (the idle): the shoulders, pads and head rise a whole pixel; the hips, belt and the fist at the hip stay
  const br = p.breath || 0;
  const ch = [C[0] + lean * 3.5 + twist * 0.5, C[1] - br];
  // the far arm hangs behind the tabard, its gauntlet at the hip (design: cols 21-24, the hand at row 24)
  sh.tube([[sF[0], sF[1] + 1.5], eF, hdF], [2.2, 2.4, 2.2], STEEL, 1, { body: "armF", weld: true });
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.5, "nnN", 1.1);
  // legs
  const attack = o.name === "attack";
  const toe = (an, h, lift) => (!attack && lift > 0.7 && an[0] < h[0] - 1.5) ? "toe" : "flat";
  leg(sh, hF, kF, anF, 2, toe(anF, hF, p.fF[1]));
  leg(sh, hN, kN, anN, 3, toe(anN, hN, p.fN[1]));
  // the tabard: the lower half and skirt on the hips (the hem swinging a beat behind), the top half on the chest; the
  // skirt always reaches over both thighs' tops (it is 17 wide on 9 px of hips)
  const hem = Math.round(cl(-vx * 0.9 - vx2 * 0.5 + (o.walk ? 0.6 * Math.sin(ph * TAU * 2 - 1.8) : 0), -1, 1));
  sh.stamp(SKIRT.slice(0, 4), P[0], P[1], 4, { ax: 8, ay: 4 });
  sh.stamp(SKIRT.slice(4), P[0] + hem, P[1], 4.02, { ax: 8, ay: 0 });
  sh.stamp(TORSO_LO, P[0], P[1] - 5, 4.1, { ax: 6, ay: 10 });
  sh.stamp(TORSO_UP, ch[0], ch[1], 4.2, { ax: 6, ay: 1 });
  breathe(sh, PAULD_F, sF[0], sF[1] + 0.1, 3.9, { ax: 3, ay: 1 }, br);
  // the head: seated on the collar (its chin two rows above the chest's row, never sunk or lifted), leading with the lean
  const cRow = Math.round(sh.gy(ch[1]) - 0.0001), hx = ch[0] + lean * 4 + (p.hx || 0) * 0.6;
  const headRows = p.blink ? HEAD_BL : (p.tuft ?? (o.walk ? Math.sin(ph * TAU * 2 - 2.2) > 0.3 : vx < -0.4)) ? HEAD_SW : HEAD;
  sh.stamp(headRows, hx, cRow - 2 - sh.gy(0), 5, { ax: 7, ay: headRows.length - 1 });
  // the sword: the carry stamp while it is at the carry's slant, else drawn from the fist at the game's grip
  const a = swordAngle(sk), carry = Math.abs(a - LOW) < 0.06;
  if (carry) sh.stamp(CARRY, hdN[0], hdN[1], 5.95, { ax: 4, ay: 4 });
  else { swordAt(sh, hdN, a, 4.9); if (attack) smear(sh, F, a); }
  // the near arm: ONE steel sleeve from the pauldron down (design cols 5-9), a contact shadow, the gauntlet
  const sNb = [sN[0], sN[1] - br];
  sh.tube([sNb, eN, hdN], [2.4, 2.2, 2.1], STEEL, 5.9, { body: "armN", weld: true });
  if (!carry) sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 1.9, "nNN", 6.1, { lit: () => true });
  const hang = Math.abs(Math.atan2(eN[0] - sN[0], eN[1] - sN[1])) < 0.45;
  if (hang) breathe(sh, PAULD_N, sN[0], sN[1], 6.2, { ax: 3, ay: 2, body: "armN", fill: "dmlw" }, br);
  else {
    // NOTHING COMES APART (owner, the attack: "he comes apart a bit"): a raised arm keeps its pad and its shoulder. The
    // shoulder's plate runs from the arm's root into the chest under the tabard (no background between them), and the
    // turning pad sits over the root with its OWN line (welded into the sleeve it melted away: the pad seemed to vanish)
    sh.tube([sNb, [ch[0] - 3, ch[1] + 2.5]], 2.6, STEEL, 4.15, { lit: () => true });
    KIT.pauldron(sh, [sN[0] + 0.3, sN[1] + 0.3], 6.2, "padN", [sNb, eN], { widths: PAD_W, mat: STEEL, top: 2 });
  }
  return sk;
};

// ---- clips (side) ----
// the idle: the design's own, 4 frames 1600 ms: F0 still, F1 the tuft sways, F2 the breath (shoulders and head up 1),
// F3 breath + sway + blink. The near hand hangs at the hip holding the carry; the breath lifts the shoulder, not the fist.
const ARM_L = BONES.upper + BONES.fore;
const IDLE_P = { fN: [-3.6, 0], fF: [3.4, 0], aF: [0, 0.8, 0], wrist: 0 };
const idleArm = () => { const dx = 1, dy = 12.1; return [Math.atan2(dx, dy), Math.hypot(dx, dy) / ARM_L, 0]; };
const IDLE_KEYS = [
  { rise: 0, tuft: false, blink: 0 }, { rise: 0, tuft: true, blink: 0 }, { rise: 1, tuft: false, blink: 0 }, { rise: 1, tuft: true, blink: 1 },
];
// the carry's tilt: whatever turn makes the game's grip land on the 2:1 slant for this arm
const tiltFor = (pose, B) => { const sk = R.solve({ ...pose, tilt: 0 }, B); return LOW - swordAngle(sk); };
const idlePose = (ph) => {
  const k = IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))], p = { ...IDLE_P, breath: k.rise, aN: idleArm(), tuft: k.tuft, blink: k.blink };
  const q = KIT.standTall(p, 176, BONES);
  return { ...q, tilt: tiltFor(q, BONES) };
};
const REST_P = idlePose(0);
// the game's attack keys (fig-garrison.js CLIPS.attack), copied; tilt 0 on every key so the blade's angle is the game's grip
const GK = [
  { t: 0, p: { aN: [1.1, 0.95, 0], aF: [0.55, 0.72, 0], wrist: 0.35, fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.09, e: "out", p: { rx: -0.4, drop: 0.25, lean: -0.04, twist: -0.2, rise: 0.15, aN: [1.1, 0.8, 0], wrist: 0.35, aF: [0.5, 0.75, 0], fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.18, e: "out", p: { rx: -1.1, drop: 0.55, lean: -0.1, twist: -0.6, rise: 0.35, hx: 0.6, aN: [3.4, 1, 0], wrist: 0.35, aF: [0.9, 0.8, 0], fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.38, e: "io", p: { rx: -1.6, drop: 0.8, lean: -0.15, twist: -0.8, rise: 0.5, hx: 0.7, aN: [3.5, 1, 0], wrist: 0.35, aF: [1.05, 0.8, 0], fN: [-2, 0], fF: [2.4, 0] } },
  { t: 0.45, e: "out", p: { rx: 0.4, drop: 1.0, lean: 0.05, twist: 0.1, rise: 0.2, hx: 0.6, aN: [1.7, 0.95, 0], wrist: 0.2, aF: [0.5, 0.8, 0], fN: [-2.4, 0], fF: [4, 0] } },
  { t: 0.5, e: "in3", p: { rx: 2.4, drop: 1.6, lean: 0.2, twist: 0.8, hx: 0.5, aN: [0.6, 1, 0], wrist: 0.35, aF: [0.2, 0.8, 0], fN: [-2.6, 0], fF: [6, 0] } },
  { t: 0.62, e: "out", p: { rx: 3, drop: 2, lean: 0.27, twist: 0.9, hx: 0.6, aN: [0.3, 0.96, 0], wrist: 0.1, aF: [0.05, 0.82, 0], fN: [-2.6, 0], fF: [6, 0] } },
  { t: 0.74, e: "io", p: { rx: 2.6, drop: 1.6, lean: 0.2, twist: 0.6, hx: 0.4, aN: [0.5, 0.94, 0], wrist: 0.1, aF: [0.15, 0.8, 0], fN: [-2.6, 0], fF: [6, 0] } },
  { t: 1, e: "io", p: { aN: [1.1, 0.95, 0], aF: [0.55, 0.72, 0], wrist: 0.35, fN: [-2, 0], fF: [2.4, 0] } },
].map((k) => ({ ...k, p: { tilt: 0, ...k.p } }));
const REST_A = { ...R.REST, ...REST_P, tuft: undefined, blink: 0 };
delete REST_A.tuft;
const attackPose = (ph) => {
  const q = spread({ ...R.REST, ...R.sampleKeys(GK, ph) });
  // no shield: the free arm stays low and quiet (the game's keys hold a shield up), a little counter-swing with the twist
  q.aF = [0.06 - (q.twist || 0) * 0.3, 0.95, 0];
  // blend in from the idle and back out to it; the feet: planted on the idle's, the front foot steps into the cut
  return KIT.fromIdle(REST_A, q, ph, { k: 0.18, k1: 0.3 });
};
export const SIDE = {
  idle: { n: 4, ms: 1600, loop: true, lag: 0.1, pose: idlePose },
  // the game's walk (fig-garrison.js CLIPS.walk), its stride scaled to this build; the arms relaxed and low (the near
  // fist at the hip with the carry, swinging a little against the legs), the sword's slant held
  walk: { ...GAME.walk, pose: (ph) => {
    const w = R.walkPose(ph, { stride: 5.2 * K, lift: 2.7 * K, swing: 0.4, bob: 1.1 * K }), a = Math.cos(ph * TAU);
    const p = straightWalk(spreadW({ ...w, aN: [0.09 - 0.12 * a, 0.95, 0], aF: [0.06 + 0.16 * a, 0.96, 0], wrist: 0 }), BONES_W);
    return { ...p, tilt: tiltFor(p, BONES_W) };
  } },
  attack: { ...GAME.attack, pose: attackPose },
};

const out = {}; export const PROBLEMS = [];
for (const [name, clip, w, ox, h, B] of [["idle", SIDE.idle, 30, 15, 46, BONES], ["walk", SIDE.walk, 36, 17, 46, BONES_W], ["attack", SIDE.attack, 60, 28, 58, BONES]]) {
  const b = bake({ w, h, ox, clip, bones: B, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", name }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}

// ---- the views (toward us s = +1, away s = -1), as fig-garrison-views.js builds them from the side walk; his right
// (the sword hand) is screen-left toward us, screen-right away. Stamps drawn for these views in the design's letters.
// the helm FACE-ON: the kettle helm's crown and brim, the open face under it, both eyes on us (glint + iris under a
// 2-px lash; the far eye's glint on its other side), a 1-px rose mouth, the red tuft on the crown
const HEAD_FR = [
  "....aaa....",
  "...aRPRa...",
  "...arRra...",
  "..aaaaaaa..",
  ".almwmmdda.",
  "almmmmmmdda",
  "addmmmmmdda",
  "aaasSSSsaaa",
  ".aSaaSaaSa.",
  ".aSwiSiwSa.",
  ".asSSkSSsa.",
  "..asSoSsa..",
  "...asssa...",
];
// the helm from BEHIND: the crown, the brim all round, the kettle's neck guard (the steel the side shows at the nape)
const HEAD_BK = [
  "....aaa....",
  "...aRPRa...",
  "...arRra...",
  "..aaaaaaa..",
  ".almmmmdda.",
  "almmmmmmdda",
  "addmmmmmdda",
  "aaaaaaaaaaa",
  ".almmmmdda.",
  ".admmmmdda.",
  "..admmmda..",
  "..aaaaaaa..",
  "...asssa...",
];
// the tabard end on (13 wide, the chest on row 1): collar, red cloth lit upper left, the belt (buckle toward us only)
const CHEST_V = (front) => [
  "..arRRRRRra..",
  ".aPPRRRRRRra.",
  "aPPPRRRRRRrra",
  "aPPRRRRRRRrra",
  "aPRRRRRRRRrra",
  "aRRRRRRRRRrra",
  "aRRRRRRRRrrra",
  "aRRRRRRRRrrra",
  "aRRRRRRRRrrra",
  "aRRRRRRRrrrra",
  "aaaaaaaaaaaaa",
  front ? "aNNNNgGNNNNna" : "aNNNNNNNNNnna",
  "aaaaaaaaaaaaa",
];
// the skirt end on (15 wide, the hips on row 4), its hem (the last three rows) swinging a beat behind
const SKIRT_V = ["aRPPRRRRRRRrrra", "aRPRRRRRRRRrrra", "aRRRRRRRRRrrrra", "aRRRRRRRRRrrrra", "aRRRRRRRRrrrrra", "arrrrrrrrrrrrra", "aaaaaaaaaaaaaaa"];
const PAD_V = ["..aaa..", ".almwa.", "almmmda", "admmmda", "addddda", "aaaaaaa"];
// the sword end on: the blade points forward and down from the fist, so it reads as a short edge-on blade hanging
// below the fist (in front of the near leg toward us; BEHIND it from behind, only its tip showing past the leg), the
// grip and pommel rising a little above the fist (toward the viewer from behind)
const HILT_V = [".aGa.", ".ana.", "aNNNa", "anNNa", "aaaaa"];
// toward us (owner: "as his halberd is hidden by his hand in walking away, so should the hand be hidden by the halberd in
// walking towards"): the grip runs down OVER the fingers wrapped round it and the crossguard lies across the fist's foot,
// the blade drawn in front of the fist; from behind the fist covers the grip (HILT_V)
const HILT_F = [".aGa.", ".ana.", "aNnNa", "anana", "aGgGa"];
// toward us the forward-down blade drops ~12 px on screen (its fall plus its reach toward us); from behind its reach goes
// UP the screen and cancels most of the fall: ~3 px below the fist, behind his hip
const BLADE_V = [".ala.", ".ala.", ".ala.", ".awa.", ".ala.", ".ala.", ".ala.", ".awa.", ".ala.", "..a.."];
const BLADE_B = [".ala.", ".ala.", ".ala.", "..a.."];
const { down: FOOT_V, up: FOOT_VU } = KIT.endOnFoot("sabaton", { b: "N", d: "n" });
const HEEL = [".annna.", "annnnna", "anNnnna", "aaaaaaa"], HEEL_U = [".annna.", "annnnna", ".aaaaa."];
const CALM = KIT.makeCalm(KIT.bobMean(SIDE.walk, BONES_W), 0.7);
const drawView = (sh, F0, s) => {
  sh.gy = (y) => sh.h - 3.5 + y;
  const F = CALM(F0), V = viewPose(F, BONES_W, s, { sway: 0.4, hipW: 3.3, shW: 7.5, armSwing: 2 });
  KIT.liftLegs(V, KIT.HALE_LEGS);
  const { sk, ph } = F, { P, C } = sk, front = s > 0;
  const by = Math.round(P[1]) - P[1], sx = V.sx, hipY = P[1] + by, chY = C[1] + by;
  const sw = (q) => 0.5 * Math.sin(q * TAU), vx = cl((sw(ph) - sw(ph - 0.08)) * 2, -2.5, 2.5);
  const Z = front ? { blade: 5.7, legs: 3, skirt: 4, chest: 4.1, arm: 5, hilt: 5.5, pad: 5.6, head: 6 }
                  : { blade: 1, legs: 3, skirt: 4, chest: 4.1, arm: 4.3, hilt: 4.4, pad: 4.5, head: 5 };
  // legs, each foot snapped to a whole column before its leg and stamp (THE FEET RULE)
  for (const l of V.legs) l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
  for (const l of [...V.legs].sort((a, b) => (front ? a.fwd - b.fwd : b.fwd - a.fwd))) {
    const z = Z.legs + (front ? (l.fwd > 0 ? 0.5 : 0) : (l.fwd > 0 ? 0 : 0.5)) - 1;
    const up = l.lift > 0.8;
    legPoly(sh, [l.hip, l.knee, [l.foot[0], l.foot[1] + BONES.ankle - (up ? 2.2 : 3.2)]], [2.8, 2.8, 2.8], z, { body: "harness", weld: 4, lit: () => true });
    sh.stamp(front ? (up ? FOOT_VU : FOOT_V) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: up ? 2 : 3 });
  }
  // the tabard: skirt on the hips (hem a beat behind the sway), chest on the chest
  const hem = Math.round(cl(-vx * 1.2 + 0.6 * Math.sin(ph * TAU - 0.8), -1, 1));
  sh.stamp(SKIRT_V.slice(0, 4), sx, hipY, Z.skirt, { ax: 7, ay: 4 });
  sh.stamp(SKIRT_V.slice(4), sx + hem, hipY, Z.skirt + 0.02, { ax: 7, ay: 0 });
  sh.stamp(CHEST_V(front), sx, chY, Z.chest, { ax: 6, ay: 1 });
  // the arms hang at his sides (one steel sleeve each with its pad); the near fist carries the sword
  for (const arm of V.arms) {
    sh.tube([arm.sh, arm.el, arm.hd], [2.3, 2.2, 2.1], STEEL, Z.arm, { body: arm.near ? "armN" : "armF", weld: true });
    if (!arm.near) sh.tube([arm.hd, [arm.hd[0] + 0.01, arm.hd[1]]], 1.6, "nNN", Z.arm + 0.05, { lit: () => front });
    sh.stamp(PAD_V, arm.sh[0], arm.sh[1] - 0.6, Z.pad, { ax: 3, ay: 2, body: arm.near ? "armN" : "armF", fill: "dmlw" });
  }
  const nh = V.arms.find((a) => a.near).hd;
  sh.stamp(front ? HILT_F : HILT_V, nh[0], nh[1], Z.hilt, { ax: 2, ay: 3 });
  sh.stamp(front ? BLADE_V : BLADE_B, nh[0], nh[1] + 2, Z.blade, { ax: 2, ay: 0 });
  // the head, seated on the collar (its chin two rows above the chest's row)
  const cRow = Math.round(sh.gy(chY) - 0.0001), hd = front ? HEAD_FR : HEAD_BK;
  sh.stamp(hd, V.N[0], cRow - 2 - sh.gy(0), Z.head, { ax: 5, ay: hd.length - 1 });
  return V;
};
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 34, h: 50, ox: 16.5, clip: SIDE.walk, bones: BONES_W, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, attack: out.attack };
