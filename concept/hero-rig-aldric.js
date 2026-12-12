// The hero rig: SIR ALDRIC (picked idle: concept/hero-new-aldric-pose-1.js) animated on the game's skeleton.
// Poses are the game's own (src/render/pix/fig-knight.js: GUARD, the walk, the APPROVED attack's nine keys, its GRIP /
// WRIST / swordAngle, unchanged), the views built as fig-knight-views.js builds them (sword upright in the fist at the
// side's hand height, shield on the far arm clear of the head in FRONT, both kept from BEHIND on the BACK stack).
// concept/hero-rig.js draws them. Brief: art/briefs/hero-rig-artist.md.
import { Sheet, R, bake, viewPose, checkView, straightWalk } from "./hero-rig.js";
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
// the walk straddles one line (hips 1.6 px each way, the feet's paths under them); standing and the attack keep the wide stance
export const BONES_W = { ...BONES, hipN: -1.6, hipF: 1.6 };
const spreadW = (p) => ({ ...p, fN: [p.fN[0] * K + BONES_W.hipN * 0.85, p.fN[1] * K], fF: [p.fF[0] * K + BONES_W.hipF * 0.85, p.fF[1] * K] });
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
const FOOT = ["anNNnaa.", "annNNNNa", "aaaaaaaa"];                         // the side's leather sabaton, toe forward
const FOOT_F = ["anNNa", "anNNa", "aaaaa"];                             // toward us / away: the foot end on
const STEEL = "dml", RED = "rRP";

// the game's grip, verbatim (fig-knight.js): the sword's angle comes from the solved forearm, never posed on its own
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
const swordAngle = (sk) => forearm(sk) + GRIP + cl(sk.p.wrist || 0, -WRIST, WRIST);

// the sword from a fist `hd` at angle `a` (from upright, + forward): blade, tip, crossguard, grip, pommel
const sword = (sh, hd, a, z, o = {}) => {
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
  if (foot === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
};
// the pauldron: a plated cap welded to its own arm (no line into the upper arm), its gold rim drawn from the same
// grid cell, so the stripe moves with the cap pixel for pixel
const pauldron = (sh, c, z, body) => {
  const gx = Math.round(sh.gx(c[0])), gy = Math.round(sh.gy(c[1]) - 0.0001), x = gx - sh.ox, y = gy - sh.gy(0);
  sh.tube([[x, y], [x + 0.01, y]], 3.5, STEEL, z, { body, weld: true, lit: () => true });
  for (let i = -2; i <= 2; i++) sh.dot(x + i, y + 2, i === 2 ? "g" : "G", z + 0.05);
};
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

const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2, ph } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const wk = o.walk ? Math.sin(ph * TAU * 2 - 0.9) : 0;               // the walk's beat, a step behind the bob
  const sway = (p.sway || 0) - 1.6 * wk;
  const lean = p.lean || 0, twist = p.twist || 0;
  // accents: the breastplate leads the hips with the lean and twist, the helm a beat further (whole pixels)
  const ch = [C[0] + lean * 4.5 + twist * 0.6, C[1]];
  const hd = [N[0] + lean * 8, N[1] + (o.walk ? 0.55 * Math.sin(ph * TAU * 2 - 1.6) : 0)];

  // the cape: from the near shoulder down behind the hips to the knee; its hem trails, then snaps past on a stop
  const acc = vx - vx2, t1 = -vx * 1.6 + sway * 0.6, t2 = cl(-vx * 2.2 - vx2 * 1.8 - acc * 2.4 + sway, -10, 4);
  sh.poly([[ch[0] - 2, ch[1] - 6.5], [ch[0] - 5.5, ch[1] - 7], [ch[0] - 8, ch[1] + 2], [P[0] - 9 + t1, P[1] + 1], [P[0] - 10.5 + t2, P[1] + 8 - Math.abs(t2) * 0.4],
    [P[0] - 8 + t2 * 0.85, P[1] + 9.2 - Math.abs(t2) * 0.25], [P[0] - 5.5 + t2 * 0.6, P[1] + 8.5], [P[0] - 4, P[1] - 1], [ch[0] - 2, ch[1] + 3]], "rRP", 0.5, { body: "cape", lit: (i, j) => j < sh.gy(P[1]) - 6 });
  sh.line([ch[0] - 5.5, ch[1] + 2], [P[0] - 7.5 + t2 * 0.8, P[1] + 7.5], "r", 0.55);
  // the far arm under it all, its pauldron one plate with it; the shield on its forearm, kept clear of the chest
  sh.tube([sF, eF, hdF], [2.7, 2.3, 2.1], STEEL, 1.5, { body: "armF", weld: true });

  const sx = Math.max(C[0] + 9.5, hdF[0] * 0.7 + eF[0] * 0.3 + 1.8), sy = hdF[1] * 0.7 + eF[1] * 0.3 + 2.5;
  sh.stamp(SHIELD, sx, Math.max(sy, sF[1] + 9), 3.5, { ax: 5, ay: 8 });
  pauldron(sh, [sF[0] + 0.3, sF[1] - 0.8], 3.6, "armF");   // the far pad hangs OVER the shield's top edge (owner)
  // legs: the far one, then the near one; the back foot digs its toe in on a lunge or a push-off
  const lunge = p.fF[0] - p.fN[0] > 7;
  const toe = (an, h, lift) => (lift > 0.7 && an[0] < h[0] - 1.5) ? "toe" : "flat";
  leg(sh, hF, kF, anF, 2, toe(anF, hF, p.fF[1]));
  leg(sh, hN, kN, anN, 3, lunge ? "toe" : toe(anN, hN, p.fN[1]));
  // the trunk: a steel waist under it all, then the faulds on the hips (one harness with the thighs: no line where the
  // cuisse comes out), the red surcoat panel swinging with the knees a beat behind, the belt; the breastplate on C
  sh.tube([[P[0], P[1] - 4], [ch[0], ch[1] + 5]], 4.6, STEEL, 3.95, { body: "torso", weld: true });
  const hF0 = kneeOut(lag1) * 0.3 - vx * 0.8, hB0 = kneeIn(lag1) * 0.3 - vx * 1.2, hM = (hF0 + hB0) / 2;
  sh.poly([[P[0] - 5.8, P[1] - 7], [P[0] + 6.6, P[1] - 7], [P[0] + 7 + hF0, P[1] + 0.6], [P[0] + 1.5 + hM, P[1] + 1.2], [P[0] - 5.6 + hB0, P[1] + 0.6]], STEEL, 4, { body: "harness", lit: (i, j) => j < sh.gy(P[1]) - 4 });
  sh.poly([[P[0] - 1.2, P[1] - 6.4], [P[0] + 4.4, P[1] - 6.4], [P[0] + 4.8 + hF0 * 0.8, P[1] + 0.8], [P[0] + 1.7 + hM, P[1] + 1.6], [P[0] - 1.6 + hB0 * 0.8, P[1] + 0.8]], "rRP", 4.2, { lit: (i) => i < sh.gx(P[0] + 1.5) });
  sh.tube([[P[0] - 5.8, P[1] - 7], [P[0] + 6.6, P[1] - 7]], 1.25, "nnN", 4.3, { lit: () => true });
  sh.dot(P[0] + 2.4, P[1] - 7, "G", 4.35); sh.dot(P[0] + 3.4, P[1] - 7, "g", 4.35);
  sh.stamp(CHEST, ch[0], ch[1], 4.1, { ax: 5, ay: 4, body: "torso", fill: "dmlw" });
  // the sword (under the helm: it never crosses the face)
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
  hd[1] = seat(sh, ch[1], hd[1]);
  sh.stamp(HEAD, hd[0], hd[1], 5, { ax: 5, ay: 13 });
  // the plume: rooted on the crown, arching back; its tip lags the helm by two beats and overshoots (2-4 px)
  const nvx = N[0] - lag1.N[0], nvx2 = lag1.N[0] - lag2.N[0], nvy = N[1] - lag2.N[1];
  const pl = cl(nvx * 2.2 + nvx2 * 1.6 - (nvx - nvx2) * 1.4, -3.5, 3.5) - sway * 0.5 + (o.walk ? 1.3 * Math.sin(ph * TAU * 2 - 2.2) : 0);
  const ply = cl(-nvy * 1.4, -2.5, 2.5) + (o.walk ? 0.8 * Math.sin(ph * TAU * 2 - 2.6) : 0);
  const r0 = [hd[0], hd[1] - 13.5];
  sh.tube([r0, [r0[0] - 2.4 - pl * 0.3, r0[1] - 3 + ply * 0.2], [r0[0] - 5.8 - pl * 0.8, r0[1] - 2.4 + ply * 0.6], [r0[0] - 7.4 - pl * 1.2, r0[1] + 1 + ply]], [1.4, 2, 1.8, 1.1], RED, 6.5, { body: "plume", weld: true, lit: (u) => u < 0.5 });
  // the near arm: ONE plate from the pauldron cap down the vambrace (no line between them), a contact shadow on the
  // breastplate under it, the gauntlet on the grip (its own piece: it keeps its line)
  sh.tube([[sN[0] + 1, sN[1] + 1], [eN[0] + 1, eN[1] + 1]], [2.6, 2.3], "ddd", 5.85, { noLine: true });
  sh.tube([[eN[0] + 1, eN[1] + 1], [hdN[0] + 1, hdN[1] + 1]], 2.2, "ddd", 5.86, { noLine: true });
  sh.tube([sN, eN, hdN], [2.9, 2.4, 2.2], STEEL, 5.9, { body: "armN", weld: true });
  sh.tube([[eN[0] - 0.3, eN[1] + 0.3], [eN[0] - 0.29, eN[1] + 0.3]], 1.7, STEEL, 5.95, { body: "armN", weld: true });
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.3, STEEL, 6.1, { lit: () => true });
  pauldron(sh, [sN[0] - 0.4, sN[1] - 0.9], 6.2, "armN");
  return sk;
};

// ---- the views (fig-knight-views.js): s = +1 toward us, -1 away. His right (the sword) is screen-left toward us ----
const FOOT_F2 = [".aaNNaa.", "aNNNNNNa", "anNNNNna", "aaaaaaaa"];   // toward us: the rounded toe cap, wider than the greave
const FOOT_F2U = [".aNNNa.", "anNNNNa", ".aaaaa."];                    // a lifted foot: higher, a touch smaller
const HEEL = [".aannaa.", "annnnnna", "anNnnnna", "aaaaaaaa"];   // from behind: the heel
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
  const Z = front ? { cape: 0.5, shield: 5.6, sword: 8.4, legs: 3, fist: 8.7, torso: 4, arm: 7.4, pauld: 8.1, head: 6.2, plume: 6.6, shArm: 1 }
                  : { cape: 5.2, shield: 1, sword: 1, legs: 3, fist: 3.6, torso: 4, arm: 4.3, pauld: 5.5, head: 6, plume: 6.1, shArm: 4.3 };
  // the cape: two edges behind him toward us; his whole back from behind, the hem swinging a beat behind the sway
  const hemY = -9 + 0.6 * Math.sin(ph * TAU * 2 - 1.8);
  const cape = [[sx - 7, chY - 2], [sx + 7, chY - 2], [sx + 7.8, chY + 4], [sx + 8.4 + t1, hipY + 4], [sx + 8.6 + t2, hemY], [sx + 4.2 + t2 * 0.8, hemY + 1.6], [sx + 0.2 + t2 * 0.6, hemY - 0.6], [sx - 3.8 + t2 * 0.8, hemY + 1.8], [sx - 8.6 + t2, hemY], [sx - 8.4 + t1, hipY + 4], [sx - 7.8, chY + 4]];
  sh.poly(cape, front ? "rRR" : RED, Z.cape, { body: "cape", lit: (i, j) => !front && j < sh.gy(chY + 6) });
  if (!front) { sh.line([sx - 3, chY - 1.5], [sx + 3, chY - 1.5], "G", Z.cape + 0.1); sh.dot(sx - 3.8, chY - 1.2, "G", Z.cape + 0.1); sh.dot(sx + 3.8, chY - 1.2, "G", Z.cape + 0.1); }
  // the shield on his left arm
  const shC = [ls * 10.4 + sx, chY + (front ? 9.4 : 7.5) + swingF * 0.4];
  const aF = [[ls * 7 + sx, chY + 0.6], [ls * 9 + sx, chY + 4.2], [shC[0] - ls * 0.5, shC[1] + 0.5]];
  if (front) sh.tube(aF, [2.7, 2.3, 2.1], STEEL, Z.shArm, { body: "armF", weld: true });
  sh.stamp(front ? SHIELD : SHIELD_BK, shC[0], shC[1], Z.shield, { ax: 5, ay: 8 });
  // the sword upright in his right fist at the side's hand height (ONE pose: the carry)
  const hd = [rs * 9.8 + sx, chY + (sk.hdN[1] - sk.C[1])], el = [rs * 9.2 + sx, chY + 4 + swing * 0.3], shd = [rs * 7 + sx, chY + 0.6];
  sword(sh, hd, 0, Z.sword);
  // legs: forward is down the screen toward us, up it away; each one plated piece with its knee cop
  for (const l of [...V.legs].sort((a, b) => (front ? a.fwd - b.fwd : b.fwd - a.fwd))) {
    const z = Z.legs + (front ? (l.fwd > 0 ? 0.5 : 0) : (l.fwd > 0 ? 0 : 0.5)) - 1, mid = [l.knee[0] * 0.45 + l.foot[0] * 0.55, l.knee[1] * 0.45 + l.foot[1] * 0.55];
    legPoly(sh, [l.hip, l.knee, mid, l.foot], [3.5, 3, 3, 3.5], z, { body: "harness", weld: 4, lit: () => true });
    sh.tube([[l.knee[0], l.knee[1] + (front ? 0.3 : -0.3)], [l.knee[0] + 0.01, l.knee[1]]], 1.8, STEEL, z + 0.05, { body: "harness", weld: 2.5, lit: () => true });
    const up = l.lift > 0.8;
    sh.stamp(front ? (up ? FOOT_F2U : FOOT_F2) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: up ? 3 : 4, ay: up ? 2 : 3 });
  }
  // the trunk: waist, faulds on the hips, the breastplate on the chest
  sh.tube([[sx, hipY - 4], [sx, C[1] + 5]], 4.6, STEEL, Z.torso - 0.05, { body: "torso", weld: true });
  sh.stamp(SKIRT, sx, hipY, Z.torso, { ax: 5, ay: 7 });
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
  sh.stamp(front ? HEAD : HEAD_BK, N[0], N[1], Z.head, { ax: 5, ay: 13 });
  if (!front) for (const [x0, x1] of [[-3, -3.5 + t2 * 0.6], [2.5, 3 + t2 * 0.7], [-6, -6.5 + t2 * 0.9], [5.6, 6 + t2 * 0.9]]) sh.line([sx + x0, chY + 3], [sx + x1, hemY + 0.5], "r", Z.cape + 0.05);
  const r0 = [N[0], N[1] - 13.5], ply = 0.7 * Math.sin(ph * TAU * 2 - 2.6);
  if (front) sh.tube([r0, [r0[0] - 2.2 - pl * 0.3, r0[1] - 3], [r0[0] - 5.4 - pl * 0.8, r0[1] - 2.4 + ply * 0.5], [r0[0] - 6.8 - pl, r0[1] + 1 + ply]], [1.4, 2, 1.8, 1.1], RED, Z.plume, { body: "plume", weld: true, lit: (u) => u < 0.5 });
  // from behind: a tuft rising over the crown and falling to one side, trailing with the walk; it never runs down
  // the helm across the gold band (lead: that read as a cross)
  else sh.tube([[r0[0], r0[1] + 0.5], [r0[0] + 1 + pl * 0.2, r0[1] - 2.6], [r0[0] + 4 + pl * 0.7, r0[1] - 1.8 + ply * 0.4], [r0[0] + 5.6 + pl, r0[1] + 1.8 + ply]], [1.4, 2, 1.8, 1.1], RED, Z.plume, { body: "plume", weld: true, lit: (u) => u < 0.5 });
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
  walk: { ...GAME.walk, pose: (ph) => { const w = R.walkPose(ph, { stride: 6 * K, lift: 2.8 * K, swing: 0.4, bob: 1.2 * K }), a = Math.cos(ph * Math.PI * 2); return straightWalk(spreadW({ ...w, aN: [1.1 + 0.05 * a, 0.97, 0], wrist: 0.3 + 0.05 * a, aF: [0.5 + 0.18 * a, 0.72, 0], shield: 0.06 + 0.05 * a }), BONES_W); } },
  // the APPROVED cut: the game's nine keys (ATTACK_KEYS above), its 12 frames and 760 ms
  attack: { ...GAME.attack, pose: (ph) => spread(R.sampleKeys(ATTACK_KEYS, ph)) },
};
void GUARD;

const out = {}; export const PROBLEMS = [];
for (const [name, clip, w, ox] of [["walk", SIDE.walk, W, OX], ["attack", SIDE.attack, 80, 40.5]]) {
  const b = bake({ w, h: name === "attack" ? 64 : H, ox, clip, bones: name === "walk" ? BONES_W : BONES, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", smear: name === "attack" }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 44, h: H, ox: 21.5, clip: SIDE.walk, bones: BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
export const CLIPS = { walk: out.walk, front: out.front, back: out.back, attack: out.attack };
