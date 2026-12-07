// ============ CONCEPT FIGURE: the orc warlord (from PixelLab's orc, made ours) ============
// A concept: what our pix kit makes from an AI reference (reference/pixellab/out/orc/).
// Kept from the reference: the bald green head with a tall topknot in a red tie, tusks
// up out of an underbite, spiked iron pauldrons ringed with fur, a leather cross-strap
// with a skull on the belt, a tan loincloth over a hide skirt, fur-cuffed boots, and a
// big DOUBLE-BIT axe. Fixed from it: the axe is IN BOTH FISTS in every frame (the haft
// passes under both fists; the near fist high, the far fist low), arms and legs joined,
// feet on the ground; our tinted one-pixel line and our one sun.
// About 1.2x our orc: ~64 px to the topknot (the orc is ~53).
// Clips: idle (6 frames: breathing, the axe carried across the body at port arms)
// and walk (8 frames: a heavy stomp, the axe riding in both fists, its head a beat behind).
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose } from "../src/render/pix/rig.js";

const SKIN = mat("#5c8a38"), HAIR = mat("#3a2418"), HIDE = mat("#6a4a30"), DARK = mat("#3c2a20"), FUR = mat("#d2bc90");
const FARHIDE = mat("#4e3626"), FARBOOT = mat("#3e2a20"), CLOTH = mat("#b89868"), BOOT = mat("#55392a"), WOOD = mat("#8c6036"), SKIRT = mat("#7c5234"), BONE = mat("#ece0c4"), BAND = mat("#b8362c");
const IRON = mat("#848996", { contrast: 1.15 }), STEEL = mat("#b8bcc6", { contrast: 1.2 });
const EYE = flat("#f2c63a"), MOUTH = flat("#2c1a22"), SOCK = flat("#2a1c26");

// The head, facing +x, a quarter turned: bald, a heavy brow slab (B) over yellow eyes
// (Y; the far eye one pixel narrower than the near), a flat snout proud at the front
// (L N, nostril n), tusks (T) standing up out of a jutting jaw, the far tusk shorter.
// A notch scar (k) cuts the near brow. Not a mirrored half: far and near differ.
const HEAD = [
  "......GGGGGG......",
  "....GGGGGGGGGG....",
  "...GGGGGGGGGGGG...",
  "..gGGGGGGGGGGGGG..",
  "..gGGGGGGGGGGGGGG.",
  ".gGGGGGBBBBBGBkBB.",
  ".gGGGGGbbYBGGbbYY.",
  ".gGGGGGGbYGGGGbYY.",
  ".gGGGGGGGGGGGGgLLN",
  ".gGGGGGGGGGGGgnLNN",
  ".gGGGGGGGGGGGGGGT.",
  ".gGGGGGGGGGTGMMMTT",
  ".gGGGGGGGGGTTLLLTT",
  "..gGGGGGGGGGGGGGGG",
  "..gGGGGGGGGGGGGGG.",
  "...ggGGGGGGGGGGg..",
  ".....gggggggggg...",
];
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const BLINK = swap(HEAD, { 6: ".gGGGGGGGGGGGGGGG.", 7: ".gGGGGGGbBGGGGbBB." });
const LEG = {
  G: { m: SKIN }, g: { m: SKIN, bias: -1 }, L: { m: SKIN, fix: 3 }, N: { m: SKIN, fix: 2 }, n: { m: SKIN, fix: 0 },
  B: { m: SKIN, fix: 0 }, b: { m: SKIN, fix: 0 }, k: { m: SKIN, fix: 4 }, Y: { m: EYE }, T: { m: BONE, fix: 3 }, M: { m: MOUTH },
};
// the skull on the belt, facing +x
const SKULL = [".BBB.", "BBBBB", "BeBeB", ".BnB.", ".b.b."];
const SKULL_LEG = { B: { m: BONE }, b: { m: BONE, bias: -1 }, e: { m: SOCK }, n: { m: SOCK } };

export const BOX = { w: 100, h: 82, ox: 40, oy: 76 };
export const BONES = { thigh: 10.6, shin: 10, ankle: 2.6, spine: 19.6, neck: 1.2, upper: 10.6, fore: 10, shN: -6.4, shF: 7.4, hipN: -3.6, hipF: 3.8 };
export const MUST = [["nearArm", "notOver", "eyes"]];

const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
// two bones from the shoulder to the fist, the elbow folding back and down (the rig's rule)
const elbow = (s, t, l1, l2) => {
  let dx = t[0] - s[0], dy = t[1] - s[1], d = Math.hypot(dx, dy) || 1e-6;
  const max = (l1 + l2) * 0.985;
  if (d > max) { t = [s[0] + (dx / d) * max, s[1] + (dy / d) * max]; d = max; dx = t[0] - s[0]; dy = t[1] - s[1]; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
  return [[s[0] + ux * a - uy * h, s[1] + uy * a + ux * h], t];
};

// The axe: ONE haft, held at port arms. `gx, gy` = the near fist from the chest (C);
// `tilt` = the haft's lean forward from upright. The near fist holds it low by the butt, at his hip;
// the far fist SEP px up the haft, out before his chest; the head rides out in front, clear of the face.
// at(f, s): f px up the haft from the near fist, s px across it (+ = the front bit's side).
const SEP = 15, TOP = 32, BUTT = -6.5, HEADF = 27.4;
const axeOf = (sk) => {
  const p = sk.p, a = p.tilt ?? 0.75, d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
  const g = [sk.C[0] + (p.gx ?? 10), sk.C[1] + (p.gy ?? 7)];
  return { a, d, n, g, at: (f, s = 0) => [g[0] + d[0] * f + n[0] * s, g[1] + d[1] * f + n[1] * s] };
};

export const draw = (px, { sk, lag1, lag2 }) => {
  const { p, P, C, N, sN, sF, hN, hF, kN, kF, anN, anF, B } = sk;
  const vx = cl(N[0] - lag1.N[0], -2.5, 2.5), vy = cl(N[1] - lag1.N[1], -2.5, 2.5);
  const vx2 = cl(lag1.N[0] - lag2.N[0], -2.5, 2.5), vy2 = cl(lag1.N[1] - lag2.N[1], -2.5, 2.5);
  const bx = cl(P[0] - lag1.P[0], -2, 2), bx2 = cl(lag1.P[0] - lag2.P[0], -2, 2);
  const ax = axeOf(sk), { at } = ax;
  const hdN = at(0), hdFt = at(SEP);

  // ---- the far arm, a tone down, under the body: only its fist comes out over the haft
  const [eF, hdF] = elbow(sF, hdFt, B.upper, B.fore);
  px.part();
  px.capsule(sF[0], sF[1] + 0.6, 4.6, eF[0], eF[1], 4, SKIN, 1, { bias: -1 });
  px.capsule(eF[0], eF[1], 3.8, hdF[0], hdF[1], 3.9, SKIN, 1, { bias: -1 });
  { const f0 = mix(eF, hdF, 0.3), f1 = mix(eF, hdF, 0.78); px.capsule(f0[0], f0[1], 4, f1[0], f1[1], 4.2, DARK, 1.02, { bias: -1 }); }

  // ---- legs: brown hide leggings, a fur cuff at the knee, dark boots with a fur top
  // the far leg in its own darker hide, so the two legs never melt into one block
  for (const [hp, kn, an, z, b, LM, BM] of [[hF, kF, anF, 2, -1, FARHIDE, FARBOOT], [hN, kN, anN, 3, 0, HIDE, BOOT]]) {
    px.part();
    px.capsule(hp[0], hp[1], 4.6, kn[0], kn[1], 3.8, LM, z, { bias: b });
    px.capsule(kn[0], kn[1], 3.7, an[0], an[1], 3, LM, z, { bias: b });
    const b0 = mix(kn, an, 0.42);
    px.capsule(b0[0], b0[1], 3.6, an[0], an[1], 3.2, BM, z + 0.03, { bias: b });
    px.capsule(an[0] - 1.4, an[1] + 0.3, 2.2, an[0] + 5.2, an[1] + 0.7, 1.75, BM, z + 0.03, { bias: b });
    px.capsule(b0[0] - 2.9, b0[1] - 0.3, 1.4, b0[0] + 2.9, b0[1] + 0.2, 1.4, FUR, z + 0.05, { bias: b });
  }

  // ---- the hide skirt: hung from the belt, ragged fur-tipped hem a beat behind the hips
  const kh = P[1] + 6.2, kf = P[0] + 8.4 - bx * 1.4 - bx2 * 0.8, kb = P[0] - 8.8 - bx * 1.8 - bx2 * 1.2, km = (t) => kb + (kf - kb) * t;
  px.part(); const kiltId = px._pid;
  px.poly([[P[0] - 8.2, P[1] - 1.5], [P[0] + 8, P[1] - 1.5], [kf, kh - 1.4], [km(0.86), kh + 0.6], [km(0.7), kh - 0.8], [km(0.52), kh + 1], [km(0.34), kh - 0.6], [km(0.16), kh + 0.7], [kb, kh - 1.6]], SKIRT, 3.6, { round: 0.85, cast: 1 });
  px.toneLine(P[0] - 3.4, P[1] + 1, km(0.26), kh - 1.2, -1, kiltId);
  px.toneLine(P[0] + 1.6, P[1] + 1, km(0.6), kh - 1, -1, kiltId);
  // a fur hem in short tufts, so the skirt stands off the leggings
  px.part();
  for (const [t0, t1, y] of [[0.04, 0.24, -0.6], [0.3, 0.48, -0.2], [0.54, 0.72, 0.2], [0.78, 0.94, -0.5]]) px.capsule(km(t0), kh + y, 1.1, km(t1), kh + y + 0.3, 1.1, FUR, 3.62, { bias: -1 });

  // ---- the trunk: a bare green barrel, deep in the chest
  px.part(); const bodyId = px._pid;
  px.poly([[C[0] - 10.6, C[1] - 2.4], [C[0] + 9.6, C[1] - 3], [C[0] + 12.6, C[1] + 4.6], [C[0] + 11.6, C[1] + 10.6], [P[0] + 8.6, P[1] - 6], [P[0] + 8.2, P[1] + 0.4],
    [P[0] - 8.4, P[1] + 0.4], [P[0] - 9, P[1] - 6], [C[0] - 12.4, C[1] + 9.4], [C[0] - 12.8, C[1] + 3.4]], SKIN, 4, { round: 0.92, cast: 1 });
  px.toneLine(C[0] + 1.6, C[1] + 10.2, C[0] + 10.4, C[1] + 9.6, -1, bodyId);      // under the chest
  px.toneLine(C[0] + 4.2, C[1] + 3.6, C[0] + 4, C[1] + 9.4, -1, bodyId);          // between the pecs
  { const md = mix(C, P, 0.62); px.toneLine(md[0] + 3.6, md[1], P[0] + 3.6, P[1] - 5.2, -1, bodyId); }
  // the cross-strap: from the near shoulder down across the chest to the front of the belt, an iron ring on it
  px.poly([[C[0] - 9.6, C[1] + 1], [C[0] - 6, C[1] - 0.6], [P[0] + 8.6, P[1] - 7.6], [P[0] + 8.2, P[1] - 4]], DARK, 4.03, { round: 0.5 });
  { const r = mix([C[0] - 7.8, C[1]], [P[0] + 8.4, P[1] - 5.8], 0.42); px.dot(r[0], r[1], IRON, 4.04, { fix: 3 }); px.dot(r[0] + 1, r[1] + 0.6, IRON, 4.04, { fix: 1 }); }
  // the belt, broad, with the skull at its front
  px.poly([[P[0] - 9, P[1] - 4.8], [P[0] + 8.8, P[1] - 4.8], [P[0] + 8.4, P[1] + 0.6], [P[0] - 8.6, P[1] + 0.6]], DARK, 4.05, { round: 0.92, bias: 1 });
  px.line(P[0] - 8.6, P[1] - 4.4, P[0] + 8.4, P[1] - 4.4, HIDE, 4.06, { fix: 3 });
  px.part();
  px.stamp(SKULL, Math.round(P[0] + 6), Math.round(P[1] - 2.4), SKULL_LEG, 4.2, { ax: 2, ay: 2, ball: [2.5, 2.2, 3, 3] });

  // ---- the loincloth: a tan flap from under the skull, hanging to a ragged point, a beat behind
  {
    const top = P[1] + 0.4, lx = P[0] + 6.4, sw = cl(-bx * 1.6 - bx2 * 1, -2.5, 2.5), bot = top + 7.4;
    px.part(); const lcId = px._pid;
    px.poly([[lx - 2.4, top], [lx + 2.6, top], [lx + 2.4 + sw * 0.6, bot - 2], [lx + 0.6 + sw, bot + 0.6], [lx - 0.4 + sw, bot - 1], [lx - 1.4 + sw, bot + 0.2], [lx - 2.4 + sw * 0.6, bot - 2.4]], CLOTH, 4.1, { round: 0.6, cast: 1 });
    px.toneLine(lx - 0.6, top + 1.2, lx - 0.4 + sw * 0.8, bot - 1.6, -1, lcId);
  }

  // ---- the far pauldron: the shoulder in front, a tone down, its fur rim and one spike
  px.part();
  px.ellipse(sF[0] + 0.6, sF[1] + 0.4, 5.4, 4.4, FUR, 4.4, { bias: -1 });
  px.part();
  px.ellipse(sF[0] + 0.4, sF[1] - 0.6, 4.4, 3.4, IRON, 4.45, { bias: -1 });
  px.poly([[sF[0] + 0.6, sF[1] - 3.4], [sF[0] + 2.6, sF[1] - 2.8], [sF[0] + 2.8, sF[1] - 7]], IRON, 4.46, { fix: 2 });

  // ---- the head, low on the shoulders, and its small torn ear
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  px.part();
  px.stamp(p.blink ? BLINK : HEAD, hx, hy, LEG, 6, { ax: 8, ay: 13, ball: [8.5, 8, 9.5, 9.5], cast: 1 });
  px.part();
  px.poly([[hx - 5, hy - 7], [hx - 3.6, hy - 3.6], [hx - 8.8, hy - 8.6]], SKIN, 6.2, { n: [-0.3, -0.3, 0.9] });

  // ---- the topknot: bound in a red tie at the crown, a thick tail rising and flopping back a beat behind
  const top = hy - 13, sway = cl(vx * 1.8 + vx2 * 1.4, -3, 3.5), hop = cl(vy * 1.4 + vy2, -2, 2.2);
  const k0 = [hx - 1.4, top + 0.8], k1 = [hx - 1.6 - sway * 0.2, top - 3.4 - hop * 0.3], k2 = [hx - 4.6 - sway * 0.7, top - 6 - hop * 0.6 + Math.abs(sway) * 0.2], k3 = [hx - 8.6 - sway * 1.3, top - 4.4 - hop * 0.9], k4 = [hx - 10.4 - sway * 1.6, top - 0.6 - hop * 1.1];
  px.part();
  px.capsule(k0[0], k0[1], 2, k1[0], k1[1], 2.3, HAIR, 6.3);
  px.capsule(k1[0], k1[1], 2.3, k2[0], k2[1], 2.2, HAIR, 6.3);
  px.capsule(k2[0], k2[1], 2.2, k3[0], k3[1], 1.6, HAIR, 6.3);
  px.capsule(k3[0], k3[1], 1.6, k4[0], k4[1], 0.8, HAIR, 6.3);
  px.part();
  px.capsule(k0[0] - 1.8, k0[1] - 1.6, 1.15, k0[0] + 1.6, k0[1] - 1.9, 1.15, BAND, 6.4);

  // ---- the axe: an oak haft bound in leather, an iron butt, a double-bit steel head.
  // Drawn UNDER both fists, over the body and head (it is held in front of him).
  px.part(); px.tag("weapon");
  px.capsule(...at(BUTT), 1.2, ...at(TOP), 1.2, WOOD, 7.5, { edge: true });
  px.part();
  px.capsule(...at(-2.6), 1.45, ...at(SEP + 2.6), 1.45, DARK, 7.52, { floor: 1 });   // the leather grip, both fists on it
  px.part();
  px.capsule(...at(BUTT - 0.4), 1.6, ...at(BUTT + 1.4), 1.6, IRON, 7.52);
  // the head: a socket collar, a big front bit and a smaller back bit, each a crescent edge
  const Hf = HEADF;
  const bit = (s, w, z) => {      // s = +1 front, -1 back; w = how far it reaches out
    const o = (f, x) => at(Hf + f, s * x);
    px.part();
    px.poly([o(-3.2, 1.4), o(-5, w * 0.45), o(-7.4, w * 0.92), o(-4.6, w + 0.6), o(0, w + 1.2), o(4.6, w + 0.6), o(7.4, w * 0.92), o(5, w * 0.45), o(3.2, 1.4)], STEEL, z, { fix: 2, round: 0.4 });
    px.poly([o(-7.4, w * 0.92), o(-4.6, w + 0.6), o(0, w + 1.2), o(4.6, w + 0.6), o(7.4, w * 0.92), o(5.6, w * 0.7), o(0, w - 0.6), o(-5.6, w * 0.7)], STEEL, z + 0.01, { fix: 4 });
    px.poly([o(-3, 1.4), o(-3.6, w * 0.4), o(3.6, w * 0.4), o(3, 1.4)], STEEL, z + 0.01, { fix: 1 });
  };
  bit(-1, 6.6, 7.54);
  bit(1, 8.4, 7.56);
  px.part();
  px.poly([at(Hf - 3.6, -1.9), at(Hf + 3.6, -1.9), at(Hf + 3.6, 1.9), at(Hf - 3.6, 1.9)], IRON, 7.6, { fix: 1 });
  px.line(...at(Hf - 3.2, 2), ...at(Hf + 3.2, 2), IRON, 7.61, { fix: 3 });
  px.poly([at(TOP - 0.6, -1.2), at(TOP - 0.6, 1.2), at(TOP + 3.6, 0)], IRON, 7.62, { fix: 2 });   // the top spike

  // ---- the far fist closes over the haft (low), knuckles toward us
  px.tag(null); px.part();
  px.ellipse(hdF[0], hdF[1], 3.3, 3.1, SKIN, 8.25, { bias: -1 });
  px.dot(...at(SEP, 1.6), SKIN, 8.26, { bias: -1, fix: 1 });

  // ---- the near arm over it all: the great spiked pauldron ringed in fur, a studded bracer, the fist on the haft
  px.part(); px.tag("nearArm");
  const [eN] = elbow(sN, hdN, B.upper, B.fore);
  px.capsule(sN[0], sN[1] + 1, 4.9, eN[0], eN[1], 4.2, SKIN, 7.9, { cast: 1 });
  px.capsule(eN[0], eN[1], 4, hdN[0], hdN[1], 4.2, SKIN, 7.9, { cast: 1 });
  { const b0 = mix(eN, hdN, 0.3), b1 = mix(eN, hdN, 0.76);
    px.capsule(b0[0], b0[1], 4.3, b1[0], b1[1], 4.5, DARK, 7.95, { cast: 1 });
    for (const t of [0.2, 0.55, 0.9]) { const q = mix(b0, b1, t); px.dot(q[0], q[1] - 0.6, IRON, 7.96, { fix: 4 }); } }
  px.part();
  px.ellipse(sN[0] - 0.4, sN[1] + 0.2, 7.6, 6.2, FUR, 8, { cast: 1 });
  px.part();
  px.ellipse(sN[0] - 0.6, sN[1] - 1.2, 6.2, 4.8, IRON, 8.05, { cast: 1 });
  px.toneLine(sN[0] - 5.6, sN[1] + 0.4, sN[0] + 4.4, sN[1] + 0.6, -1, px._pid);   // the lame's lower plate
  for (const [x, y] of [[-3.6, -2.2], [1.6, -3.4]]) px.dot(sN[0] + x, sN[1] + y, IRON, 8.06, { fix: 4 });
  px.part();
  px.poly([[sN[0] - 4.4, sN[1] - 3.6], [sN[0] - 1.6, sN[1] - 5.4], [sN[0] - 6.2, sN[1] - 9.6]], IRON, 8.08, { fix: 3 });
  px.poly([[sN[0] - 0.4, sN[1] - 5.8], [sN[0] + 2.4, sN[1] - 5.4], [sN[0] - 0.2, sN[1] - 10.8]], IRON, 8.09, { fix: 3 });
  px.part();
  px.ellipse(hdN[0], hdN[1], 3.5, 3.3, SKIN, 8.3);
  px.dot(...at(0, 1.8), SKIN, 8.31, { fix: 1 });
  px.tag(null);

  return { marks: { head: at(Hf), butt: at(BUTT) } };
};

// the carry: the near arm hangs to the haft by his hip, the far fist out before his chest, the head forward
const CARRY = { drop: 1.4, lean: 0.2, twist: 0, hx: 3, hy: 2, rise: 0, fN: [-4, 0], fF: [4.4, 0], gx: -2.4, gy: 16.4, tilt: 1.18 };
export const CLIPS = {
  idle: {
    n: 6, ms: 2200, loop: true, lag: 0.1,
    pose: (ph) => {
      const b = Math.sin(ph * Math.PI * 2), u = 0.5 + 0.5 * b, s = Math.sin(ph * Math.PI * 2 - 1.2);
      return { ...CARRY, rise: 1.4 * u, rx: 0.6 * s, hy: 2 + 0.5 * (1 - u), lean: 0.2 - 0.02 * b, gy: 16.4 + 0.6 * (1 - u), tilt: 1.18 + 0.03 * u, blink: ph >= 0.66 && ph < 0.8 ? 1 : 0 };
    },
  },
  walk: {
    n: 8, ms: 1000, loop: true, lag: 0.09,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 6.4, lift: 3.2, swing: 0, bob: 2.2, lean: 0.24 }), a = Math.cos(ph * Math.PI * 2), d = Math.cos(ph * Math.PI * 4);
      // the stomp: the body sinks hard at each footfall; the axe rides the fists and dips a beat after
      const lagD = Math.cos(ph * Math.PI * 4 - 0.9);
      return { ...w, drop: w.drop + 1.2, twist: -a * 0.5, hx: 3, hy: 2 + 0.3 * d, gx: -2.4 + a * 0.6, gy: 16.4 + 0.8 * lagD, tilt: 1.18 - a * 0.04 - 0.05 * lagD, aN: [0, 0.9, 0], aF: [0, 0.9, 0] };
    },
  },
};
