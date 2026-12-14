// The heroes' followers (art/briefs/roster-followers.md): OSRIC'S TEMPLAR, the Paladin Order's knight
// (src/render/pix/fig-paladin.js, PIX.paladin, attack clip `attack`, hit 0.5), today's figure remastered in the new style
// at SOLDIER size and animated on the game's skeleton exactly as the squire was (concept/hero-rig-squire.js).
// Built from the squire (a soldier's plated build, its legs, tabard pieces and kit calls), Aldric (the upright carry in
// the near fist from the game's GUARD, the kite shield on the far forearm, the shield toward us / from behind) and Osric
// (his morning star, drawn here smaller: the templar is Osric's man), with the shared kit concept/rig-kit.js.
//
// THE DESIGN (the still, concept/roster-templar.js, is this file's idle baked; scratchpad/templar/gen.mjs writes it):
//   - a flat-topped great helm, steel, closed; a PLAIN horizontal eye slit and a gold rim at its foot. Today's helm has a
//     gold band crossed by a gold upright beside the slit (read as a cross): the upright is gone, nothing vertical on it.
//   - a long ivory tabard to the knee over steel plate, a gold hem band, a brown belt with a gold buckle, and on the
//     breast a plain gold SUN DISC (a round 4 x 4 disc, no rays, no ring-and-dot): today's breast already carried a gilt
//     sun, kept as a solid disc. No cross anywhere.
//   - the far forearm carries today's kite shield: ivory field, gold rim, the same gold sun disc. Today's raised
//     "holy sign" is NOT kept (the game figure already traded it for this shield).
//   - the near fist carries a MORNING STAR (Osric's weapon, smaller: a steel ball, five gold spikes on uneven angles
//     so no two ever make a "+", one stud end-on), in place of today's flanged mace whose four flanges made a "+".
// HOW THE MACE IS CARRIED (decided before rigging): as the game figure carries it, UPRIGHT in the near fist held before
// the belly (the game's GUARD: the fist forward, the head standing up beside the helm's face, clear of it), in the idle,
// the walk and the attack's first and last frames. End on: toward us it stands up out of the fist at his right side
// (screen left), the ball beside the helm's cheek; from behind it stands at screen right, the haft hidden by the
// shoulder, the ball showing beside the helm. The angle always comes from the solved forearm (the game's GRIP / WRIST).
//
// Clips: idle (4 f / 1600 ms, the followers' middle ground: a breath above the belt, the tabard's hem swaying a pixel; a
// closed helm has no blink), walk / front / back (8 f / 760 ms, the game's walk), attack (13 f / 900 ms, the game's nine
// keys, the strike at hit 0.5, blended in from the idle).
import { R, bake, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { CLIPS as GAME } from "../src/render/pix/fig-paladin.js";

export const NAME = "Osric's templar on the game's skeleton";
// steel / gold / leather on the shared ramps; the IVORY tabard pulled to the heroes' darkness (its light no brighter
// than the steel's light); Y the spikes' pale gold points; x / y the blow's light (FX: they fly free of him)
export const LEGEND = {
  a: "#050824",
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  g: "#9c7426", G: "#d8ac40", Y: "#ecd27a",
  n: "#4b434b", N: "#936e57",
  c: "#837d6c", C: "#b6b09c", K: "#cdc8b4",
  x: "#d8bf6a", y: "#f0e2a8",
};
export const FX = "xy";
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

// ---- his bones: the squire's (a soldier: 46 rows, ground under row 45, hips row 32, chest row 16); the game's paladin leg
// is 16.9 px (HUMAN x 1.02), this build's 14.2, so the game's strides and lunges are used at K = 0.85
export const BONES = { thigh: 5.6, shin: 6.3, ankle: 2.3, spine: 16, neck: 2, upper: 6.2, fore: 6.0, shN: -7.5, shF: 7, hipN: -3.6, hipF: 3.4 };
export const K = 0.85;
export const BONES_W = { ...BONES, hipN: -1.5, hipF: 1.5 };
const spreadW = (p) => ({ ...p, fN: [p.fN[0] * K + BONES_W.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES_W.hipF * 0.85, p.fF[1] * K] });
// the attack's keys stand on the game's guard feet (-2, 2.4): moved so the guard lands on the design's feet (-3.6, 3.4)
const OFF_N = -3.6 + 2 * K, OFF_F = 3.4 - 2.4 * K;
const spread = (p) => ({ ...p, fN: [p.fN[0] * K + OFF_N, p.fN[1] * K], fF: [p.fF[0] * K + OFF_F, p.fF[1] * K], rx: (p.rx || 0) * K, drop: (p.drop || 0) * K });

// ---- stamps (hand-pixelled) ----
// the great helm, three-quarter to screen right: flat crown, the plain eye slit across its front, the gold rim at its foot,
// the gorget under it; its last row (the gorget's line) sits on the tabard's collar line
export const HEAD = [
  "..aaaaaaa..",
  ".admmmllwa.",
  "admmmmmllwa",
  "admmmmmmlla",
  "addmmmmmmla",
  "addmmaaaaaa",
  "addmmmmmmla",
  "addmmmmmmma",
  "agGGGGGGGga",
  ".admmmmmda.",
  ".aaaaaaaaa.",
];
// the tabard's top with NO arms on it, on the chest (C = row 1, col 6)
const TORSO_UP = [
  ".acCCCCCCCca.",
  ".aKKCCCCCCca.",
  "..aKKKCCCCca.",
  "..aKKCCCCCca.",
];
// the tabard's lower half and the belt (from the side the carrying arm and the haft cover the breast: the sun disc shows
// toward us and on the shield), on the hips (P - 5 = row 10)
const TORSO_LO = [
  "..aKKKCCCCca.",
  "..aKKCCCCCca.",
  "..aKCCCCCcCca",
  "aaCCCCCCCcCca",
  "aCCCCCCCCcCca",
  "aCCCCCCCccCca",
  "aCCCCCCCccCca",
  "aCCCCCCCccCca",
  ".aaaaaaaaaaaa",
  ".aNgGNNNNNNna",
  "aaaaaaaaaaaaa",
];
// the skirt below the belt (on the hips, P = row 4); its last two rows (the gold hem band) swing a beat behind
const SKIRT = [
  ".aCKKCCCCcCCCcca.",
  ".aCKCCCCCcCCccca.",
  ".aCCCCCCccCCccca.",
  ".aCCCCCCcCCcccca.",
  ".aCCCCCccCCcccca.",
  "agGGGGGGGGGGGGgga",
  "aaaaaaaaaaaaaaaaa",
];
// the near pauldron while the arm carries (the squire's pad); a swinging arm turns the kit's pad instead
const PAULD_N = ["..aaaaa.", ".admlwa.", "admlwmla", "admmmmda", "aGGGGGga", "aaaaaaaa"];
const PAULD_F = ["aaaa.", "amlwa", "admma", "addda", ".aaa."];
const FOOT = ["anNNna.", "annNNNa", "aaaaaaa"];
const FOOT_TOE = ["anNa...", ".anNNa.", "..anNNa", "...aaaa"];
// the kite shield: ivory field, gold rim, the gold sun disc (dark gold on its lower right so it reads on the ivory)
export const SHIELD = [
  "aaaaaaaaaa",
  "aGGGGGGGga",
  "aGKKCCCcga",
  "aGKCCCCcga",
  "aGCCgGCcga",
  "aGCgGGgcga",
  "aGCgGggcga",
  "aGCCggCcga",
  ".aGCCCcga.",
  ".aGCCccga.",
  "..aGCcga..",
  "..aGccga..",
  "...aGga...",
  "....aa....",
];
const SHIELD_BK = [
  "aaaaaaaaaa",
  "agnnnnnnga",
  "agNnnnnNga",
  "aaaaaaaaaa",
  "agNnnnnNga",
  "agNnnnnNga",
  "agnnnnnnga",
  "aaaaaaaaaa",
  ".agnnnnga.",
  ".agnnnnga.",
  "..agnnga..",
  "..agnnga..",
  "...agga...",
  "....aa....",
];
const STEEL = "dml";

// ---- THE GRIP (fig-paladin.js, verbatim): the mace's angle is the solved forearm's + GRIP + a wrist of at most +-0.35
const GRIP = -1.7, WRIST = 0.35;
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
export const maceAngle = (sk) => forearm(sk) + GRIP + cl(sk.p.wrist || 0, -WRIST, WRIST);

// ---- the morning star from a fist `hd` at angle `a` (from upright, + forward): Osric's weapon at a soldier's size. A
// wooden haft through the fist, a gold butt, a gold collar, the steel ball (light upper left) with five gold cone spikes on
// uneven angles (Osric's: -42, 22, 64, 116, -114 from the head's axis; odd, none square to the haft or to each other: no
// "+" at any swing angle) and one spike seen end-on in the middle of the ball's face.
export const MACE_LEN = 13.4;
export const drawMace = (sh, hd, a, z) => {
  hd = [Math.round(sh.gx(hd[0])) - sh.ox, Math.round(sh.gy(hd[1]) - 0.0001) - sh.gy(0)];
  const d = [Math.sin(a), -Math.cos(a)], n = [-d[1], d[0]];
  const B = (t, s = 0) => [hd[0] + d[0] * t + n[0] * s, hd[1] + d[1] * t + n[1] * s];
  sh.rod(B(-3), B(9.4), "Nn", z);
  sh.tube([B(-3.6), B(-3.5)], 1.3, "gGG", z + 0.01);
  sh.tube([B(8.8), B(9.6)], 1.5, "gGG", z + 0.02);
  const c = B(MACE_LEN);
  for (const deg of [-42, 22, 64, 116, -114]) {
    const q = (deg * Math.PI) / 180, u = [Math.cos(q) * d[0] + Math.sin(q) * n[0], Math.cos(q) * d[1] + Math.sin(q) * n[1]];
    const at = (r) => [c[0] + u[0] * r, c[1] + u[1] * r];
    const side = (r, w) => [c[0] + u[0] * r + u[1] * w, c[1] + u[1] * r - u[0] * w];
    sh.poly([side(1.8, -1.8), side(1.8, 1.8), at(5.2)], "aaa", z + 0.022, { noLine: true });
    sh.poly([side(2.3, -1.05), side(2.3, 1.05), at(4.5)], "gGG", z + 0.025, { noLine: true });
    sh.dot(...at(4), "Y", z + 0.026);
  }
  const ci = Math.round(sh.gx(c[0])), cj = Math.round(sh.gy(c[1]) - 0.0001);
  const STUD = { "0,0": "Y", "1,0": "g", "0,1": "g" };
  sh.tube([c, [c[0] + 0.01, c[1]]], 3, "mll", z + 0.03, { lit: () => true, tone: (i, j, ch) => {
    if (ch === "a") return ch;
    const st = STUD[`${i - ci},${j - cj}`]; if (st) return st;
    const gx = sh.gx(c[0]), gy = sh.gy(c[1]);
    return i - gx < -0.4 && j - gy < -0.4 && i - gx > -2.6 && j - gy > -2.6 ? "w" : ch; } });
  return c;
};

// ---- legs (the squire's: cuisse, knee, greave 6 px wide, light down the front edge), then the sabaton ----
const legPoly = (sh, pts, half, z, o) => {
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
  const ns = pts.map((pt, i) => { const a = nrm(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, Math.max(1, i))]), b = nrm(pts[Math.min(i, pts.length - 2)], pts[Math.min(pts.length - 1, i + 1)]); const m = [a[0] + b[0], a[1] + b[1]], L = Math.hypot(...m) || 1; return [m[0] / L, m[1] / L]; });
  const L = pts.map((pt, i) => [pt[0] + ns[i][0] * half[i], pt[1] + ns[i][1] * half[i]]), Rr = pts.map((pt, i) => [pt[0] - ns[i][0] * half[i], pt[1] - ns[i][1] * half[i]]);
  return sh.poly([[pts[0][0] - half[0], pts[0][1] - 1.5], ...L.slice(1), ...Rr.slice(1).reverse(), [pts[0][0] + half[0], pts[0][1] - 1.5]], STEEL, z, o);
};
const leg = (sh, h, k, an, z, foot) => {
  const mid = [k[0] * 0.45 + an[0] * 0.55, k[1] * 0.45 + an[1] * 0.55], bot = Math.round(sh.gy(an[1] - 0.9)) - 1;
  legPoly(sh, [h, k, mid, [an[0], an[1] - 0.9]], [2.8, 2.8, 2.8, 2.8], z, { body: "harness", weld: 4, lit: () => true, tone: (i, j, c, T) => (j >= bot ? c : c === T.l ? T.d : c === T.d ? T.l : c) });
  if (foot === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
};
const PAD_W = [2, 3, 3.5, 3.5, 3.5, 3];      // (dead 0.95: the pad holds still for the carry's reaching arm, turns only in the swing)      // the near pauldron's half widths, rows -2 .. +3 (the squire's 8 x 6 pad)
const padN = (sh, c, z, arm) => KIT.pauldron(sh, c, z, "padN", arm, { widths: PAD_W, mat: STEEL, top: 2, dead: 0.95, trim: (L, th, x, y) => {
  // a gold edge two rows from its foot (the templar's only gold on the arm)
  if (!th) { for (let i = -2; i <= 2; i++) sh.dot(x + i, y + 2, "G", z + 0.05); }
  else sh.line(L(-2, 2), L(2, 2), "G", z + 0.05);
} });

// the blow's light: where the ball swept on the strike's fastest frames, a pale gold fan (the game's holy streak)
const smear = (sh, F, a) => {
  const a0 = maceAngle(F.lag1); if (!(a - a0 > 0.5)) return;
  const hdN = F.sk.hdN, [gx, gy] = F.lag1.hdN, n = 10, at = (t, r) => { const aa = a0 + (a - a0) * t, x = gx + (hdN[0] - gx) * t, y = gy + (hdN[1] - gy) * t; return [x + Math.sin(aa) * r, y - Math.cos(aa) * r]; };
  const arc = (t0, rIn, mat, z) => { const out = [], inn = []; for (let i = 0; i <= n; i++) { const t = t0 + (1 - t0) * (i / n); out.push(at(t, 15)); inn.unshift(at(t, 15 - (15 - rIn) * ((t - t0) / (1 - t0)) ** 1.4)); } sh.poly([...out, ...inn], mat, z, { noLine: true, lit: () => false }); };
  arc(0, 8, "xxx", 4.8); arc(0.45, 11, "yyy", 4.85);
};

// ---- the side view (facing right) ----
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2, ph } = F, { p, P, C, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const lean = p.lean || 0, twist = p.twist || 0, br = p.breath || 0;
  const ch = [C[0] + lean * 3.5 + twist * 0.5, C[1] - br];
  const attack = o.name === "attack";
  // the far arm behind the tabard, the shield on its forearm (behind the tabard, out past the chest), the far pad over its top
  sh.tube([[sF[0], sF[1] + 1.5], eF, hdF], [2.2, 2.4, 2.2], STEEL, 1, { body: "armF", weld: true });
  const shx = Math.max(ch[0] + 8.5, hdF[0] * 0.7 + eF[0] * 0.3 + 1.6), shy = Math.max(hdF[1] * 0.7 + eF[1] * 0.3 + 2, sF[1] + 8);
  sh.stamp(SHIELD, shx, shy, 3.5, { ax: 5, ay: 6 });
  // legs: the back foot stays planted flat in the attack
  const toe = (an, h, lift) => (!attack && lift > 0.7 && an[0] < h[0] - 1.5) ? "toe" : "flat";
  leg(sh, hF, kF, anF, 2, toe(anF, hF, p.fF[1]));
  leg(sh, hN, kN, anN, 3, toe(anN, hN, p.fN[1]));
  // the tabard: skirt and lower half on the hips (the hem band a beat behind; p.hem in the idle), the top on the chest
  const hem = p.hem != null ? p.hem : Math.round(cl(-vx * 0.9 - vx2 * 0.5 + (o.walk ? 0.6 * Math.sin(ph * TAU * 2 - 1.8) : 0), -1, 1));
  sh.stamp(SKIRT.slice(0, 5), P[0], P[1], 4, { ax: 8, ay: 4 });
  sh.stamp(SKIRT.slice(5), P[0] + hem, P[1], 4.02, { ax: 8, ay: -1 });
  sh.stamp(TORSO_LO, P[0], P[1] - 5, 4.1, { ax: 6, ay: 10 });
  sh.stamp(TORSO_UP, ch[0], ch[1], 4.2, { ax: 6, ay: 1 });
  sh.stamp(PAULD_F, sF[0], sF[1] + 0.1 - br, 3.9, { ax: 3, ay: 1 });
  // the helm on the collar (its gorget line on the collar's line), leading the lean
  const cRow = Math.round(sh.gy(ch[1]) - 0.0001), hx = ch[0] + lean * 4 + (p.hx || 0) * 0.6;
  sh.stamp(HEAD, hx, cRow - 1 - sh.gy(0), 5, { ax: 6, ay: HEAD.length - 1 });
  // the morning star (under the helm: it never crosses the face)
  const a = maceAngle(sk);
  drawMace(sh, hdN, a, 4.9);
  if (attack) smear(sh, F, a);
  // the near arm: ONE steel sleeve from the pad down, the gauntlet on the haft, the pad turning with the upper arm; the
  // shoulder's plate runs from the arm's root into the chest under the tabard (no background between them)
  const sNb = [sN[0], sN[1] - br];
  sh.tube([sNb, [ch[0] - 2.5, ch[1] + 2.5]], 2.6, STEEL, 4.15, { lit: () => true });
  sh.tube([sNb, eN, hdN], [2.4, 2.2, 2.1], STEEL, 5.9, { body: "armN", weld: true });
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 1.9, STEEL, 6.1, { lit: () => true });
  const still = Math.abs(Math.atan2(eN[0] - sN[0], eN[1] - sN[1])) < 0.95;
  if (still) sh.stamp(PAULD_N, sN[0], sN[1] - br, 6.2, { ax: 3, ay: 2, body: "armN", fill: "dmlw" });
  else padN(sh, [sN[0] + 0.3, sN[1] + 0.3 - br], 6.2, [sNb, eN]);
  return sk;
};

// ---- clips (side) ----
// the game's GUARD (fig-paladin.js): the fist forward before the belly, the mace standing up out of it
const GUARD = { aN: [1.1, 0.95, 0], wrist: 0.35, aF: [0.55, 0.72, 0], fN: [-2, 0], fF: [2.4, 0] };
// the idle: 4 frames 1600 ms: F0 still, F1 the hem sways a pixel, F2 the breath (above the belt up 1), F3 breath + sway
const IDLE_KEYS = [{ breath: 0, hem: 0 }, { breath: 0, hem: -1 }, { breath: 1, hem: 0 }, { breath: 1, hem: -1 }];
// THE CARRY: the near arm reaches down and forward, the fist before the belt (C + (1, 9)), the morning star leaning
// forward at CARRY_A from upright so its ball stands clear beside the helm's face; the wrist (inside the game's +-0.35)
// sets the lean from the solved forearm, so the grip is the game's
export const CARRY_A = 0.68;
const HAND = [1, 9], ARM_L = BONES.upper + BONES.fore;
const carryArm = (B, sw = 0) => { const dx = HAND[0] - B.shN, dy = HAND[1] - 0.9; return [Math.atan2(dx, dy) + sw, Math.min(0.97, Math.hypot(dx, dy) / ARM_L), 0]; };
const withCarry = (pose, B) => { const sk = R.solve({ ...pose, wrist: 0 }, B); return { ...pose, wrist: cl(CARRY_A - forearm(sk) - GRIP, -WRIST, WRIST) }; };
const IDLE_BASE = withCarry(KIT.standTall({ ...R.REST, ...GUARD, aN: carryArm(BONES), fN: [-3.6, 0], fF: [3.4, 0] }, 176, BONES), BONES);
const idlePose = (ph) => ({ ...IDLE_BASE, ...IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))] });
const REST_A = { ...IDLE_BASE, breath: 0 };
// the game's attack keys (fig-paladin.js CLIPS.attack), copied: the lift, the cock (forearm up beside the back of the helm,
// the mace lying back behind the head), the forearm carried over, the blow, the follow-through, the settle
const FA = [0.5, 0.9, 1.05, 0.5, 0.2, 0.05, 0.15];
const GK = [
  { t: 0, p: GUARD },
  { t: 0.09, e: "out", p: { rx: -0.4, drop: 0.25, lean: -0.04, twist: -0.2, rise: 0.15, aN: [1.1, 0.8, 0], wrist: 0.35, aF: [FA[0], 0.75, 0], fN: [-2, 0], fF: GUARD.fF } },
  { t: 0.18, e: "out", p: { rx: -1.1, drop: 0.55, lean: -0.1, twist: -0.6, rise: 0.35, hx: 0.6, aN: [3.4, 1, 0], wrist: 0.35, aF: [FA[1], 0.75, 0], fN: [-2, 0], fF: GUARD.fF } },
  { t: 0.38, e: "io", p: { rx: -1.6, drop: 0.8, lean: -0.15, twist: -0.8, rise: 0.5, hx: 0.7, aN: [3.5, 1, 0], wrist: 0.35, aF: [FA[2], 0.75, 0], fN: [-2, 0], fF: GUARD.fF } },
  { t: 0.45, e: "out", p: { rx: 0.4, drop: 1.0, lean: 0.05, twist: 0.1, rise: 0.2, hx: 0.6, aN: [1.7, 0.95, 0], wrist: 0.2, aF: [FA[3], 0.75, 0], fN: [-2.4, 0], fF: [4, 0] } },
  { t: 0.5, e: "in3", p: { rx: 2.4, drop: 1.6, lean: 0.2, twist: 0.8, hx: 0.5, aN: [0.6, 1, 0], wrist: 0.35, aF: [FA[4], 0.75, 0], fN: [-2.6, 0], fF: [6, 0] } },
  { t: 0.62, e: "out", p: { rx: 3, drop: 2, lean: 0.27, twist: 0.9, hx: 0.6, aN: [0.3, 0.96, 0], wrist: 0.1, aF: [FA[5], 0.75, 0], fN: [-2.6, 0], fF: [6, 0] } },
  { t: 0.76, e: "io", p: { rx: 2.6, drop: 1.6, lean: 0.2, twist: 0.6, hx: 0.4, aN: [0.5, 0.94, 0], wrist: 0.1, aF: [FA[6], 0.75, 0], fN: [-2.6, 0], fF: [6, 0] } },
  { t: 1, e: "io", p: GUARD },
];
const attackPose = (ph) => KIT.fromIdle(REST_A, spread({ ...R.REST, ...R.sampleKeys(GK, ph) }), ph, { k: 0.12, k1: 0.24 });
export const SIDE = {
  idle: { n: 4, ms: 1600, loop: true, lag: 0.1, pose: idlePose },
  // the game's walk (fig-paladin.js CLIPS.walk), its stride scaled to this build; the mace held up before him as the game's
  walk: { ...GAME.walk, pose: (ph) => {
    const w = R.walkPose(ph, { stride: 5.2 * K, lift: 2.7 * K, swing: 0.4, bob: 1.1 * K }), a = Math.cos(ph * TAU);
    return withCarry(straightWalk(spreadW({ ...w, aN: carryArm(BONES_W, 0.07 * a), aF: [0.5 + 0.18 * a, 0.72, 0] }), BONES_W), BONES_W);
  } },
  attack: { ...GAME.attack, pose: attackPose },
};

const out = {}; export const PROBLEMS = [];
for (const [name, clip, w, ox, h, B] of [["idle", SIDE.idle, 36, 15, 46, BONES], ["walk", SIDE.walk, 40, 17, 46, BONES_W], ["attack", SIDE.attack, 60, 28, 58, BONES]]) {
  const b = bake({ w, h, ox, clip, bones: B, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", name }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}

// ---- the views (toward us s = +1, away s = -1), from the side walk as fig-paladin-views.js builds them. His right (the
// mace hand) is screen-left toward us, screen-right away; the shield on his left forearm.
const HEAD_FR = [
  "..aaaaaaa..",
  ".almmmmmda.",
  "almmmmmmdda",
  "almmmmmmdda",
  "almmmmmmdda",
  "alaaaaaaada",
  "almmmmmmdda",
  "almmmmmmdda",
  "agGGGGGGgga",
  ".admmmmmda.",
  ".aaaaaaaaa.",
];
const HEAD_BK = [
  "..aaaaaaa..",
  ".almmmmmda.",
  "almmmmmmdda",
  "almmmmmmdda",
  "admmmmmmdda",
  "admmmmmmdda",
  "addmmmmddda",
  "addmmmmddda",
  "agGGGGGGgga",
  ".addddddda.",
  ".aaaaaaaaa.",
];
// the tabard end on (13 wide, the chest on row 1): the sun disc on the breast toward us; the belt (buckle toward us only)
const CHEST_V = (front) => [
  "..acCCCCCca..",
  ".aKKCCCCCCca.",
  "aKKKCCCCCCcca",
  "aKKCC" + (front ? "gG" : "CC") + "CCCcca",
  "aKCC" + (front ? "gGGg" : "CCCC") + "CCcca",
  "aCCC" + (front ? "gGgg" : "CCCC") + "Cccca",
  "aCCCC" + (front ? "gg" : "CC") + "CCccca",
  "aCCCCCCCCccca",
  "aCCCCCCCCccca",
  "aCCCCCCCcccca",
  "aaaaaaaaaaaaa",
  front ? "aNNNNgGNNNNna" : "aNNNNNNNNNnna",
  "aaaaaaaaaaaaa",
];
const SKIRT_V = ["aCKKCCCCCCCccca", "aCKCCCCCCCCccca", "aCCCCCCCCCcccca", "aCCCCCCCCCcccca", "aCCCCCCCCccccca", "agGGGGGGGGGGgga", "aaaaaaaaaaaaaaa"];
const PAD_V = ["..aaa..", ".almwa.", "almmmda", "admmmda", "addddda", "aaaaaaa"];
// the near gauntlet round the haft: toward us wider than the haft (its knuckles show each side of the wood over them);
// from behind the back of the fist, covering the haft
const FIST_V = [".aaaaa.", "amwmwma", "admmmda", ".aaaaa."], FIST_B = [".aaa.", "admla", "addda", ".aaa."];
const MACE_OUT = 0.22;
const { down: FOOT_V, up: FOOT_VU } = KIT.endOnFoot("sabaton", { b: "N", d: "n" });
const HEEL = [".annna.", "annnnna", "anNnnna", "aaaaaaa"], HEEL_U = [".annna.", "annnnna", ".aaaaa."];
const CALM = KIT.makeCalm(KIT.bobMean(SIDE.walk, BONES_W), 0.7);
const drawView = (sh, F0, s) => {
  sh.gy = (y) => sh.h - 3.5 + y;
  const F = CALM(F0), V = viewPose(F, BONES_W, s, { sway: 0.4, hipW: 3.3, shW: 7.5, armSwing: 2 });
  KIT.liftLegs(V, KIT.HALE_LEGS);
  const { sk, ph } = F, { P, C } = sk, front = s > 0, rs = -s, ls = s;
  const by = Math.round(P[1]) - P[1], sx = V.sx, hipY = P[1] + by, chY = C[1] + by;
  const sw = (q) => 0.5 * Math.sin(q * TAU), vx = cl((sw(ph) - sw(ph - 0.08)) * 2, -2.5, 2.5);
  // z: toward us higher is nearer; from behind the held things go lowest (the BACK stack)
  const Z = front ? { legs: 3, skirt: 4, chest: 4.1, arm: 5, pad: 5.6, shield: 5.7, fist: 5.8, mace: 5.85, head: 6 }
                  : { legs: 3, skirt: 4, chest: 4.1, arm: 4.3, pad: 4.5, shield: 1, mace: 1.2, fist: 4.35, head: 5 };
  for (const l of V.legs) l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
  for (const l of [...V.legs].sort((a, b) => (front ? a.fwd - b.fwd : b.fwd - a.fwd))) {
    const z = Z.legs + (front ? (l.fwd > 0 ? 0.5 : 0) : (l.fwd > 0 ? 0 : 0.5)) - 1, up = l.lift > 0.8;
    legPoly(sh, [l.hip, l.knee, [l.foot[0], l.foot[1] + BONES.ankle - (up ? 2.2 : 3.2)]], [2.8, 2.8, 2.8], z, { body: "harness", weld: 4, lit: () => true });
    sh.stamp(front ? (up ? FOOT_VU : FOOT_V) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: up ? 2 : 3 });
  }
  const hem = Math.round(cl(-vx * 1.2 + 0.6 * Math.sin(ph * TAU - 0.8), -1, 1));
  sh.stamp(SKIRT_V.slice(0, 5), sx, hipY, Z.skirt, { ax: 7, ay: 4 });
  sh.stamp(SKIRT_V.slice(5), sx + hem, hipY, Z.skirt + 0.02, { ax: 7, ay: -1 });
  sh.stamp(CHEST_V(front), sx, chY, Z.chest, { ax: 6, ay: 1 });
  // the arms at his sides, each one steel sleeve with its pad
  for (const arm of V.arms) {
    sh.tube([arm.sh, arm.el, arm.hd], [2.3, 2.2, 2.1], STEEL, Z.arm, { body: arm.near ? "armN" : "armF", weld: true });
    sh.tube([arm.hd, [arm.hd[0] + 0.01, arm.hd[1]]], 1.7, STEEL, arm.near ? Z.fist : Z.arm + 0.05, { lit: () => front });
    sh.stamp(PAD_V, arm.sh[0], arm.sh[1] - 0.6, Z.pad, { ax: 3, ay: 2, body: arm.near ? "armN" : "armF", fill: "dmlw" });
  }
  // the shield on the far forearm: toward us its face, in front of the pad; from behind its back, behind him
  const far = V.arms.find((q) => !q.near), near = V.arms.find((q) => q.near);
  sh.stamp(front ? SHIELD : SHIELD_BK, far.hd[0] + ls * 1.5, far.hd[1] - 2, Z.shield, { ax: 5, ay: 6 });
  // the morning star upright in the near fist (one pose: the carry), at the side's hand height
  // (the haft just outside the sleeve, so it never darkens the arm; the fist over it)
  // toward us the haft stands just outside the sleeve, behind it (the steel arm reads whole), the fist closed round it
  // THE HAND AND THE HAFT (owner: "as his halberd is hidden by his hand in walking away, so should the hand be hidden by
  // the halberd in walking towards"): toward us the haft runs down OVER the fingers wrapped round it (a knuckle of steel
  // each side of it), the whole mace in front of the pad; from behind the fist covers the haft. The mace leans a little
  // out from the shoulder (MACE_OUT) so the shaft is seen joining the ball past the pad's edge, both ways.
  const mh = [near.hd[0] + rs * 1.2, chY + (sk.hdN[1] - sk.C[1])];
  if (front) {
    sh.stamp(FIST_V, mh[0], mh[1], Z.fist, { ax: 3, ay: 2 });
    drawMace(sh, mh, rs * MACE_OUT, Z.mace);
  } else {
    drawMace(sh, mh, rs * MACE_OUT, Z.mace);
    sh.stamp(FIST_B, mh[0], mh[1], Z.fist, { ax: 2, ay: 2 });
  }
  const cRow = Math.round(sh.gy(chY) - 0.0001), hd = front ? HEAD_FR : HEAD_BK;
  sh.stamp(hd, V.N[0], cRow - 1 - sh.gy(0), Z.head, { ax: 5, ay: hd.length - 1 });
  return V;
};
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 36, h: 50, ox: 17.5, clip: SIDE.walk, bones: BONES_W, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, attack: out.attack };
