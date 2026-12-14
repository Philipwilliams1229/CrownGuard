// ============ CONCEPT FIGURE: the Head Necromancer, option A "the high necromancer" ============
// (the lieutenants' round, art/briefs/lieutenants-r1.md). Started as a whole copy of
// src/render/pix/fig-necro.js (the approved necromancer) and made grander: about 1.2x his height,
// the same deep violet cowl drawn up to a tall point, a tarnished gold circlet over it with a
// witch-fire gem at the brow (the Hollow King's crown, echoed), the robe trimmed in old gold at
// the seam, the hem, the collar and the cuffs, witch-fire teal in the eyes, a skull-topped staff
// (the violet shard rising out of its crown) and a grimoire that floats before him while he casts.
// FIX PASS (the advisor's recipes): the raising throws the free hand straight up over the hood and
// the staff higher, leaning back at the peak; the grimoire is hidden on the walk and appears in front
// of him in the casts, tilted, its cream pages open in a V with a green glow.
// Clips: idle, walk (8), attack (the DRAIN: a soldier's life drawn out of him in a green beam
// into the open hand), special (the MASS RAISING: arms and staff high, a great witch-fire ring
// on the ground with the dead's hands clawing up through it), raise (the march version).
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, scaled, HUMAN } from "../src/render/pix/rig.js";

const ROBE = mat("#2c2850", { contrast: 0.9 }), COWL = mat("#4a4074"), CAPE = mat("#2c2538", { contrast: 0.9 }), TRIM = mat("#5a4a8c"), SKIN = mat("#c8c0b0"), BONE = mat("#d8d0b8");
const WOOD = mat("#54424a"), BRONZE = mat("#a8803c", { contrast: 1.15 }), CRYS = mat("#b08ad8", { contrast: 1.25 }), BOOT = mat("#2c2430");
const GOLD = mat("#b89c42", { contrast: 1.15 }), LEATHER = mat("#4e2e34", { contrast: 1.05 }), PAGE = mat("#d8ccaa");
const VOID = flat("#17121e"), SOCK = flat("#1c1426");
const EYE = flat("#7ce0b8", { emis: true }), EYE_DIM = flat("#3f9a80", { emis: true }), EYE_HOT = flat("#e0fff4", { emis: true });
const GEM = flat("#9cf4d4", { emis: true, line: "#2f8a72" });
const GLOW = flat("#c39cf4", { emis: true, line: "#6a4aa6" }), HOT = flat("#f6ecff", { emis: true, line: "#b08ad8" });
// the spell's own colours: witch-fire teal first, the violet of his shard second
const F_VIO = flat("#b78cf0", { emis: true, line: "#5d3f9a" }), F_TEAL = flat("#7ce0b8", { emis: true, line: "#2f8a72" }), F_GOLD = flat("#f2d878", { emis: true, line: "#a8803c" });
const F_PALE = flat("#e0fff4", { emis: true, line: "#7ce0b8" }), F_DEEP = flat("#2f6a62", { emis: true }), F_MID = flat("#4fb894", { emis: true });
const F_BONE = flat("#e0d8c4", { line: "#6a604c" }), F_BONE_D = flat("#a89c84", { line: "#6a604c" });

// The cowl and the face in it, facing +x, a quarter turned. C cloth (c a tone down, K a tone
// up), V the violet lip, I the dark inside; the face toned by hand (d deep, s shade, S pale,
// H highlight), e socket, E the eye's witch-fire, m the mouth, N the nose. Over the cowl the
// circlet: G old gold, t tarnish, J the witch-fire gem at his brow. The far eye sits a pixel
// lower and smaller than the near one.
const HEAD = [
  ".....CCCCCC....",
  "...CGCCCGCCCG..",
  "..tGGtGGGtGGGJ.",
  ".CCCCCCKKVVVVVK",
  ".CCCCCKVVIIIIIV",
  "CCCCCKVIIdddddV",
  "CCCCCKVIdsSSSSV",
  "CCCCCKVIseeeeeS",
  "CCCCCKVIseEseEN",
  "CCCCCKVIsHSSeNN",
  "CCCCCKVIdsdSSS.",
  "cCCCCKVIIdmmmS.",
  ".CCCCCKVIIsSS..",
  ".cCCCCKVVIIs...",
  "..CCCCCCKVVV...",
  "..cCCCCCCCC....",
];
const legend = (eye) => ({
  C: { m: COWL }, c: { m: COWL, bias: -1 }, K: { m: COWL, bias: 1 }, V: { m: TRIM }, I: { m: VOID },
  d: { m: SKIN, fix: 0 }, s: { m: SKIN, fix: 1 }, S: { m: SKIN, fix: 2 }, H: { m: SKIN, fix: 3 }, N: { m: SKIN, fix: 3 },
  e: { m: SOCK }, E: { m: eye }, m: { m: SKIN, fix: 0 },
  G: { m: GOLD }, t: { m: GOLD, bias: -1 }, J: { m: GEM },
});
const LEG = legend(EYE), LEG_DIM = legend(EYE_DIM), LEG_HOT = legend(EYE_HOT);
// the staff's skull, facing +x: B bone (b a tone down), e socket, E its witch-fire, n the nose, T teeth
const SKULL = [
  "..BBBB.",
  ".BBBBBB",
  "BBBBBBB",
  "BBeeBee",
  "bBeEBeE",
  ".BBBnBB",
  ".bBBBB.",
  "..TbTb.",
];
const skullLeg = (eye) => ({ B: { m: BONE }, b: { m: BONE, bias: -1 }, e: { m: SOCK }, E: { m: eye }, n: { m: SOCK }, T: { m: BONE, fix: 3 } });
const SK_DIM = skullLeg(EYE_DIM), SK = skullLeg(EYE), SK_HOT = skullLeg(EYE_HOT);

export const BOX = { w: 104, h: 120, ox: 42, oy: 111 };
export const BONES = scaled(HUMAN, 1.44, { shN: -3.2, shF: 3.5, upper: 9.5, fore: 9.2 });
const STAFF = 52;                      // the shaft, foot to the collar under the skull
const K = 1.2;                         // his size against the necromancer's, for the cloth's offsets

export const MUST = [["nearArm", "notOver", "eyes"]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };

// ragged edges: [t along the edge, how far the cloth is torn up]
const TAT = [[1, 0.5], [0.86, 4.6], [0.72, 0], [0.56, 5.6], [0.4, 0.3], [0.27, 4.6], [0.12, 0], [0, 2.8]];
const CTAT = [[11.4, 4.6], [9.1, 0.6], [7.2, 5.6], [5, 0], [2.9, 5.2], [0.7, 0.2], [-0.5, 3.4]];

// The grimoire, shown only while he casts: it floats IN FRONT of him (over his free hand in the
// drain, at his shoulder in the raising), tilted, its pages a cream V opened by `open`, the
// script glowing witch-fire green. Everything is laid out flat and turned by `tilt` about the spine.
const CREAM = mat("#efe4c2");
const grimoire = (px, bx, by, open, lit, tilt, z) => {
  const W = 7.5, H = 4.5, lf = 1.4 + 3.6 * open, c = Math.cos(tilt), sn = Math.sin(tilt);
  const R = ([x, y]) => [bx + x * c - y * sn, by + x * sn + y * c];
  const Q = (pts) => pts.map(R);
  // the covers: a leather rim showing under and round the pages, gold at the corners
  px.part();
  px.poly(Q([[0, 1.6], [-W - 1, -lf + 0.6], [-W - 1, -lf + H + 1.6], [0, H + 2], [W + 1, -lf + H + 1.6], [W + 1, -lf + 0.6]]), LEATHER, z, { n: [0, 0.3, 0.95] });
  px.dot(...R([-W - 1, -lf + H + 1]), GOLD, z + 0.02, { fix: 3 }); px.dot(...R([W + 1, -lf + H + 1]), GOLD, z + 0.02, { fix: 2 });
  // the two pages: a cream V, the spine at its foot
  px.part();
  px.poly(Q([[0, 0], [-W, -lf], [-W, -lf + H], [0, H]]), CREAM, z + 0.04, { n: [-0.25, -0.4, 0.88] });
  px.poly(Q([[0, 0], [W, -lf], [W, -lf + H], [0, H]]), CREAM, z + 0.04, { n: [0.3, -0.35, 0.88], bias: -1 });
  px.line(...R([0, 0.4]), ...R([0, H]), LEATHER, z + 0.06, { fix: 0 });
  // the script, green fire when it reads
  for (const sd of [-1, 1]) for (const r of [1.4, 2.9]) px.line(...R([sd * 1.8, r - lf * 0.25]), ...R([sd * (W - 1.4), r - lf * 0.85]), lit > 0.3 ? F_TEAL : SOCK, z + 0.06);
  if (lit > 0.5) { px.dot(...R([-3.6, 2.1 - lf * 0.5]), F_PALE, z + 0.08); px.dot(...R([3.6, 2.1 - lf * 0.5]), F_PALE, z + 0.08); }
};

export const draw = (px, { sk, lag1, lag2 }) => {
  const { p, P, C, N, sN, sF, eN, eF, hdN, hdF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2, 2), vx2 = cl(lag1.C[0] - lag2.C[0], -2, 2);
  const vy = cl(C[1] - lag1.C[1], -2, 2);
  const gu = lag1.p.gust || 0, gu2 = lag2.p.gust || 0;
  const w1 = (lag1.p.sway || 0) - gu * 1.6, w2 = (lag2.p.sway || 0) - gu2 * 2.2;
  const g = p.glow || 0;

  // ---- the cape, behind it all: from the shoulders down the back, its torn foot trailing
  {
    const d1 = -vx * 1.5 - vx2 * 1.2 + w1 * 0.8, d2 = -vx * 1.0 - vx2 * 2.2 + w2 * 1.6 + vy * 0.6;
    const top = C[1] - 1.8, botY = -4.8 + Math.abs(d2) * 0.3, b0 = P[0] - 13 * K + d2;
    px.part();
    px.poly([[C[0] - 6, top], [C[0] + 1, top], [P[0] + 1, P[1]], [P[0] - 1, botY],
      ...CTAT.map(([x, dp]) => [b0 + x + (dp < 1 ? d2 * 0.3 : 0), botY - dp]),
      [P[0] - 12.8 + d1 * 0.8 + d2 * 0.3, P[1] + 11], [P[0] - 11.6 + d1, P[1] + 9], [P[0] - 10.8 + d1, P[1] + 3.6], [C[0] - 8.2 + d1 * 0.3, C[1] + 8.4]], CAPE, 0.4, { round: 0.9 });
    px.toneLine(P[0] - 9 + d1, P[1] + 6, b0 + 5 + d2 * 0.3, botY - 4.6, -1, px._pid);
    // an old-gold edge down the cape's trailing side
    px.line(P[0] - 11.2 + d1, P[1] + 5, P[0] - 12.4 + d1 * 0.8 + d2 * 0.3, P[1] + 10.4, GOLD, 0.45, { bias: -1 });
  }

  // ---- the staff, in the far fist: a dark shaft, a bronze collar, a skull with the shard rising from its crown
  const lift = p.lift || 0, hgt = -hdF[1] - lift;
  const tl = p.sx != null ? Math.atan2(hdF[0] - p.sx, hgt) : (p.staff ?? 0);
  const d = [Math.sin(tl), -Math.cos(tl)], nn = [Math.cos(tl), Math.sin(tl)], lo = hgt / Math.cos(tl);
  const foot = [hdF[0] - d[0] * lo, hdF[1] - d[1] * lo], tip = [foot[0] + d[0] * STAFF, foot[1] + d[1] * STAFF];
  const at = (a, b) => [tip[0] + d[0] * a + nn[0] * b, tip[1] + d[1] * a + nn[1] * b];
  px.part();
  px.capsule(foot[0], foot[1], 1.05, tip[0], tip[1], 1.05, WOOD, 1.5, { edge: true });
  px.part();
  px.capsule(...at(-2.2, 0), 1.5, ...at(-0.4, 0), 1.7, BRONZE, 1.55);
  px.capsule(...at(-7, 0), 1.3, ...at(-6, 0), 1.3, GOLD, 1.55);
  const sc = at(3.6, 0);
  px.part();
  px.stamp(SKULL, sc[0], sc[1], g > 0.6 ? SK_HOT : g > 0.25 ? SK : SK_DIM, 1.64, { ax: 3, ay: 4, ball: [3.2, 3.6, 4, 4.4] });
  // the shard rising out of the skull's crown
  const orb = at(11, 0), T = at(15.6, 0), Bm = at(7.4, 0), Lf = at(10.6, -2.4), Rt = at(10.6, 2.4), Md = at(10.6, 0);
  px.part();
  if (g > 0.6) { px.poly([T, Rt, Bm, Lf], GLOW, 1.6); px.poly([at(14.2, 0), at(10.8, 1.4), at(8.8, 0), at(10.8, -1.4)], HOT, 1.62); }
  else if (g > 0.3) { px.poly([T, Rt, Bm, Lf], GLOW, 1.6); px.poly([at(13, 0), at(10.8, 0.9), at(9.4, 0), at(10.8, -0.9)], HOT, 1.62); }
  else {
    px.poly([T, Md, Bm, Lf], CRYS, 1.6, { n: [-0.55, -0.45, 0.7] });
    px.poly([T, Rt, Bm, Md], CRYS, 1.6, { n: [0.7, 0.35, 0.62] });
    if (g > 0.2) px.dot(...at(11.4, -0.6), HOT, 1.62); else px.dot(...at(12.4, -0.9), CRYS, 1.62, { fix: 4 });
  }

  // ---- the far arm, a tone down, behind the body; its fist on the staff
  {
    const wr = mix(eF, hdF, 0.78), u = unit(eF, hdF), n = [-u[1], u[0]];
    px.part();
    px.capsule(sF[0], sF[1], 2.3, eF[0], eF[1], 2.3, COWL, 1, { bias: -1 });
    px.capsule(eF[0], eF[1], 2.3, wr[0], wr[1], 3, COWL, 1, { bias: -1 });
    px.poly([[wr[0] + n[0] * 3.1, wr[1] + n[1] * 3.1], [wr[0] - n[0] * 3.1, wr[1] - n[1] * 3.1], [wr[0] - n[0] * 3.1 + u[0] * 1.5, wr[1] - n[1] * 3.1 + u[1] * 1.5], [wr[0] + n[0] * 3.1 + u[0] * 1.5, wr[1] + n[1] * 3.1 + u[1] * 1.5]], GOLD, 1.02, { bias: -1 });
    px.part(); px.ellipse(hdF[0], hdF[1], 2, 2.2, SKIN, 1.7, { bias: -1 });
    px.dot(hdF[0] + 0.6, hdF[1] - 0.8, SKIN, 1.72);
  }

  // slippers under the hem
  for (const [an, zz, b] of [[anF, 2, -1], [anN, 3, 0]]) { px.part(); px.ellipse(an[0] + 2.4, an[1] + 1.6, 2.8, 1.2, BOOT, zz, { fix: 1 + b }); }

  // ---- the robe: shoulders to a torn hem shaped by the feet; it trails the body
  const hemY = -0.8, top = C[1] - 2.6;
  const hemF = Math.max(P[0] + 5.8, Math.max(anN[0], anF[0]) + 4.2) - vx * 0.8 + w1 * 0.35;
  const hemB = Math.min(P[0] - 7.2, Math.min(anN[0], anF[0]) - 4.2) - vx * 1.3 - vx2 * 0.8 + w1 * 0.6;
  const tipD = -vx * 0.6 - vx2 * 0.8 + w2 * 0.7;
  const wF = [P[0] + 5, P[1] - 2], wB = [P[0] - 5.6, P[1] - 2];
  const hm = (t) => hemB + (hemF - hemB) * t;
  px.part(); const robeId = px._pid;
  px.poly([[C[0] - 5, top], [C[0] + 5.2, top], [C[0] + 6, C[1] + 3.6], wF,
    ...TAT.map(([t, dp]) => [hm(t) + (dp < 1 ? tipD : tipD * 0.4), hemY - dp]),
    wB, [C[0] - 6.2, C[1] + 3.6]], ROBE, 4, { round: 0.9, cast: 1, edge: true });
  px.toneLine(P[0] - 2.8, P[1] + 2, hm(0.3), hemY - 6, -1, robeId);
  px.toneLine(P[0] - 4.8, P[1] + 4, hm(0.12), hemY - 6, 1, robeId);
  px.toneLine(P[0] + 3.6, P[1] + 1, hm(0.84), hemY - 6, 1, robeId);
  px.toneLine(C[0] + 4, C[1] + 2, P[0] + 3.6, P[1] - 4, 1, robeId);
  // the old-gold trim: down the front seam and round the hem above its tatters
  px.line(C[0] + 2, top + 4.6, P[0] + 1.4, P[1] - 2, GOLD, 4.04, { bias: -1 });
  px.line(P[0] + 1.4, P[1] - 2, hm(0.62), hemY - 7, GOLD, 4.04, { bias: -1 });
  { const yb = hemY - 7.2; px.line(hm(0.06) + tipD * 0.3 + 1.2, yb + 0.4, hm(0.95) + tipD * 0.3 - 0.6, yb, GOLD, 4.05, { bias: -1 }); px.line(hm(0.08) + tipD * 0.3 + 1.2, yb + 1.4, hm(0.93) + tipD * 0.3 - 0.6, yb + 1, TRIM, 4.045); }
  // the collar: a gold yoke round the neck
  px.line(C[0] - 4.2, top + 1.6, C[0] + 4.6, top + 1, GOLD, 4.06);
  // the cord and its charms
  px.poly([[wB[0] - 0.1, P[1] - 3.6], [wF[0] + 0.2, P[1] - 3.6], [wF[0], P[1] - 1.8], [wB[0], P[1] - 1.8]], BRONZE, 4.05, { round: 0.94, bias: -1 });
  const sw = cl(-vx * 1.1 - vx2 * 0.9 + w1 * 0.6, -1.5, 1.5);
  px.part();
  px.line(P[0] + 2.8, P[1] - 1.8, P[0] + 2.8 + sw * 0.6, P[1] + 1, BRONZE, 4.2, { fix: 3 });
  // an amulet on his chest: a gold setting with a witch-fire stone
  px.part();
  px.rect(C[0] + 2.4 + sw * 0.5, C[1] + 4, 3, 3, GOLD, 4.3, { fix: 3 });
  px.dot(C[0] + 3.4 + sw * 0.5, C[1] + 5, g > 0.5 ? F_PALE : F_TEAL, 4.31);

  // ---- the near arm: long and thin in a belled sleeve with an old-gold cuff
  const u = unit(eN, hdN), n = [-u[1], u[0]], wr = mix(eN, hdN, 0.76);
  px.part(); px.tag("nearArm");
  px.capsule(sN[0], sN[1], 2.7, eN[0], eN[1], 2.6, COWL, 8, { cast: 2 });
  px.capsule(eN[0], eN[1], 2.6, wr[0], wr[1], 3.5, COWL, 8, { cast: 2 });
  {
    const hang = 1.6 + 5.4 * Math.abs(u[0]), a = mix(eN, wr, 0.3);
    px.poly([[a[0], a[1] + 1.6], [wr[0] + u[0] * 1.3, wr[1] + u[1] * 1.3 + 2.2], [a[0] * 0.3 + wr[0] * 0.7 + w1 * 0.7 - vx * 0.9, Math.max(a[1], wr[1]) + hang - vy * 0.6]], COWL, 7.95, { round: 0.6, cast: 1, bias: -1 });
  }
  px.poly([[wr[0] + n[0] * 3.6, wr[1] + n[1] * 3.6], [wr[0] - n[0] * 3.6, wr[1] - n[1] * 3.6], [wr[0] - n[0] * 3.6 + u[0] * 1.6, wr[1] - n[1] * 3.6 + u[1] * 1.6], [wr[0] + n[0] * 3.6 + u[0] * 1.6, wr[1] + n[1] * 3.6 + u[1] * 1.6]], GOLD, 8.02, { bias: 1 });

  // ---- the cowl: drawn up to a tall point that trails the head and settles
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  const gx = hx - 7, gy = hy - 13, bend = cl(vx * 2.2 + vx2 * 1.6 + w2 * 0.6, -2, 3);
  px.part();
  const dr = cl(-vy * 1.3, -1.2, 1.8);
  px.poly([[gx + 0.4, gy + 5.5], [gx + 0.6, gy + 1.4], [gx + 1.8 - bend * 0.3, gy - 2.6 + dr * 0.3], [gx + 0.4 - bend * 0.7, gy - 5.6 + dr * 0.6], [gx - 1.4 - bend * 0.9, gy - 8.6 + dr * 0.8], [gx - 3.6 - bend * 1.1, gy - 9.6 + Math.abs(bend) * 0.4 + dr],
    [gx - 1.6 - bend * 0.9, gy - 10.4 + dr * 0.8], [gx + 1.4 - bend * 0.6, gy - 8 + dr * 0.5], [gx + 4 - bend * 0.3, gy - 4.4 + dr * 0.2], [gx + 7, gy - 1.6], [gx + 11.5, gy + 1.6], [gx + 11, gy + 4]], COWL, 8.95, { round: 0.85, ny: -0.2 });
  px.toneLine(gx + 1.2, gy - 1, gx - 2.4 - bend, gy - 8.6 + dr, 1, px._pid);
  px.stamp(HEAD, hx, hy, p.eye > 0.5 ? LEG_HOT : p.eye < -0.5 ? LEG_DIM : LEG, 9, { ax: 7, ay: 13, ball: [6, 7, 8.5, 9], cast: 1 });

  // ---- the near hand over it all: a narrow palm, three bony fingers. `claw` 1 curls them up;
  // `palm` opens them flat toward his front (the drain).
  let hb;
  {
    const c = p.claw ?? 0.1, op = p.palm || 0;
    const f0 = [u[0] * (0.6 - 0.1 * c) + 0.2 * c + op * 0.9, u[1] * (0.6 - 0.1 * c) + 0.8 - 1.65 * c - op * 0.9];
    const fa = Math.round(Math.atan2(f0[1], f0[0]) / (Math.PI / 8)) * (Math.PI / 8);
    hb = [Math.round(wr[0] + u[0] * 2.9) + 0.5, Math.round(wr[1] + u[1] * 2.9) + 0.5];
    px.part();
    px.ellipse(hb[0], hb[1], 1.9, 1.7, SKIN, 9.5, { cast: 1 });
    for (let i = -1; i <= 1; i++) {
      const a = fa + i * (0.22 + 0.56 * c + 0.3 * op), L = 3.4 + c * 0.8, b = [hb[0] + Math.cos(fa) * 0.8, hb[1] + Math.sin(fa) * 0.8];
      px.line(b[0], b[1], b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L, SKIN, 9.5, { bias: i > 0 ? -1 : 0 });
    }
  }

  px.tag(null);
  // ---- the grimoire, in front, only while he casts: rising from his waist to its place
  let book = null;
  const bs = p.bshow || 0, bo = p.book || 0;
  if (bs > 0.5) {
    const fr = [C[0] + 17, C[1] + 8 - (p.bky || 0)], ah = [hb[0] + 8, hb[1] + 8], t = p.bat || 0;
    book = [Math.round(fr[0] + (ah[0] - fr[0]) * t), Math.round(fr[1] + (ah[1] - fr[1]) * t + (1 - bs) * 8)];
    grimoire(px, book[0] + 0.5, book[1] + 0.5, bo, g, -0.28 + 0.1 * (p.bk || 0), 9.8);
  }
  const k = cl(g, 0, 1.4), dk = p.drink || 0;
  const lights = [];
  if (book && g > 0.4) lights.push({ x: book[0], y: book[1], r: 10, col: "#7ce0b8", k: 0.35 * cl(g, 0, 1) });
  if (k > 0.05) lights.push({ x: orb[0], y: orb[1], r: 24 + 30 * cl(k, 0, 1), col: p.flare > 0.5 ? "#a8f4d0" : "#9ad8c0", k });
  if (dk > 0.05) lights.push({ x: hb[0], y: hb[1], r: 12 + 8 * dk, col: "#7ce0b8", k: dk * 0.45 });
  return { lights, orb, tip, foot, d, nn, hemB, hemF, hand: hb, book, feet: [P[0], 0] };
};

// The spells. attack: the drain, a soldier's life drawn off him (off the frame's front edge) in a
// green beam to the open hand, pulses running toward the necromancer. special: the mass raising.
export const fx = (px, { ph, p }, info, clip) => {
  const NL = { noLine: true };
  if (clip === "attack" && info.hand) {
    const on = cl((ph - 0.3) / 0.08, 0, 1) * cl((0.86 - ph) / 0.08, 0, 1);
    if (on <= 0) return;
    const [hx, hy] = info.hand, sx = BOX.w - BOX.ox - 1, sy = -24;
    const N2 = Math.ceil(sx - hx);
    const at = (u, s) => { const x = sx + (hx - sx) * u, y = sy + (hy - sy) * u + Math.sin(u * 9 - ph * 30 + s * 2.1) * (1.4 + s * 0.6) * Math.sin(u * Math.PI); return [x, y]; };
    // three strands twisting, the outer two broken where the light thins
    for (let s = 0; s < 3; s++) for (let i = 0; i <= N2; i++) {
      const u = i / N2, [x, y] = at(u, s);
      if (s > 0 && ((i + Math.round(ph * 40)) % 5 === 0 || on < 0.7)) continue;
      if (s === 0) px.dot(x, y + 1, F_DEEP, 19.8, NL);
      px.dot(x, y, s === 0 ? F_TEAL : F_MID, 20, NL);
    }
    // pulses of stolen life running toward him: a pale head and a teal tail
    for (let j = 0; j < 3; j++) {
      const u = (ph * 3.2 + j / 3) % 1;
      const [x, y] = at(u, 0), [x2, y2] = at(Math.max(0, u - 0.05), 0);
      px.dot(x2, y2, F_TEAL, 20.2, NL); px.dot(x, y, F_PALE, 20.4); px.dot(x, y - 1, F_PALE, 20.4, NL);
    }
    // where it leaves the soldier, a torn wisp; where it pools, a bright knot in the palm
    px.dot(sx, sy - 1, F_MID, 20, NL); px.dot(sx - 1, sy + 2, F_TEAL, 20, NL);
    const pk = Math.round(ph * 22) % 2;
    px.ellipse(hx + 1, hy, 1.6 + pk * 0.6, 1.6 + pk * 0.6, F_PALE, 21);
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + ph * 8; px.dot(hx + 1 + Math.cos(a) * 3.4, hy + Math.sin(a) * 3.4, F_TEAL, 20.6, NL); }
    return;
  }
  if (clip !== "special" || !info.orb) return;
  const [ox, oy] = info.orb, { d, foot } = info, [cx] = info.feet;
  const COLS = [F_TEAL, F_VIO, F_TEAL, F_PALE, F_TEAL, F_GOLD];
  // motes spiralling up round the staff into the skull
  if (ph > 0.1 && ph < 0.62) {
    const k = (ph - 0.1) / 0.52, nn = info.nn;
    const at = (u, i) => { const a = u * 7 + i * 2.1, r = (1 - u) * 8 + 1.4, h = 6 + u * 54; return [foot[0] + d[0] * h + nn[0] * Math.cos(a) * r, foot[1] + d[1] * h + nn[1] * Math.cos(a) * r + Math.sin(a) * r * 0.3, Math.sin(a)]; };
    for (let i = 0; i < 9; i++) {
      const u = (k * 1.7 + i / 9) % 1;
      if (u > k * 1.25 + 0.1) continue;
      const [x, y, zz] = at(u, i), [tx, ty] = at(Math.max(0, u - 0.045), i), c = COLS[i % COLS.length];
      px.dot(tx, ty, c, 19.5, NL);
      px.dot(x, y, c, 20 + zz);
    }
  }
  // the great ring: two dashed rounds of witch-fire turning on the ground, flames licking up
  // off it, and at its height the hands of the dead clawing up through it
  if (ph > 0.18 && ph < 0.95) {
    const k = cl((ph - 0.18) / 0.3, 0, 1) * cl((0.95 - ph) / 0.12, 0, 1), turn = ph * 30;
    const rx = 6 + 28 * k, ry = 1.8 + 6.6 * k, n = Math.round(rx * 5.4);
    const hidden = (x, a) => Math.sin(a) < 0.25 && x > info.hemB - 7 && x < info.hemF + 1;
    for (const [rk, off, cols] of [[1, 0, [F_PALE, F_TEAL, F_TEAL]], [0.72, 5, [F_TEAL, F_VIO, F_MID]]]) {
      const m = Math.round(n * rk);
      for (let i = 0; i < m; i++) {
        const a = (i / m) * Math.PI * 2, x = cx + 0.5 + Math.cos(a) * rx * rk, y = 0.4 + Math.sin(a) * ry * rk;
        if (hidden(x, a)) continue;
        if (Math.abs(x - foot[0]) < 1.8 && Math.sin(a) < 0 && foot[1] > -3) continue;
        const q = (i + turn * (rk < 1 ? -1 : 1) + off) % 10;
        if (q >= 7) continue;
        px.dot(x, y + 1, F_DEEP, 19.8, NL);
        px.dot(x, y, q < 1 || (ph > 0.6 && ph < 0.74) ? cols[0] : q < 4 ? cols[1] : cols[2], 20, NL);
      }
    }
    // flames rising off the outer ring
    for (let i = 0; i < 14; i++) {
      const u = (ph * 3.6 + i * 0.29) % 1, a = i * 0.449 + 0.3, x = cx + Math.cos(a) * rx * 0.97 + Math.sin(u * 5 + i) * 1.1, y = -0.5 + Math.sin(a) * ry - u * (5 + 12 * k);
      if (k < 0.3 || u > 0.85) continue;
      if (hidden(x, a)) continue;
      px.dot(x, y, u < 0.3 ? F_PALE : F_TEAL, 20, NL); px.dot(x, y + 1, F_TEAL, 20, NL); if (u < 0.55) px.dot(x, y + 2, F_DEEP, 19.9, NL);
    }
    // the dead's hands, clawing up through the ring at its height
    const hk = cl((ph - 0.5) / 0.14, 0, 1) * cl((0.9 - ph) / 0.1, 0, 1);
    if (hk > 0) {
      for (const [a, s] of [[0.5, 1], [1.35, 0.8], [2.3, 1], [2.85, 0.7], [-0.25, 0.7]]) {
        const x = Math.round(cx + Math.cos(a) * rx * 0.86), y = Math.round(Math.sin(a) * ry * 0.86) + 1;
        if (hidden(x, a)) continue;
        const h = Math.round((2 + 3.5 * s) * hk), fl = a > 1.57 ? -1 : 1;
        px.dot(x - 1, y, F_DEEP, 19.9, NL); px.dot(x, y, F_DEEP, 19.9, NL); px.dot(x + 1, y, F_DEEP, 19.9, NL);
        for (let j = 1; j <= h; j++) px.dot(x, y - j, j % 2 ? F_BONE : F_BONE_D, 20.3);
        if (h >= 3) { const t = y - h; px.dot(x - fl, t - 1, F_BONE, 20.3); px.dot(x, t - 2, F_BONE, 20.3); px.dot(x + fl, t - 1, F_BONE, 20.3); if (hk > 0.8) px.dot(x + fl, t - 2, F_BONE_D, 20.3); }
      }
    }
  }
  // the skull's flare at the height: a star of light, then witch-fire sparks thrown wide and falling
  if (ph >= 0.6 && ph < 0.88) {
    const t = (ph - 0.6) / 0.28;
    if (t < 0.25) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4, c = Math.cos(a), sn = Math.sin(a), L = i % 2 ? 9 : 13;
        px.line(ox + c * 4.6, oy + sn * 4.6, ox + c * L, oy + sn * L, i % 2 ? F_TEAL : F_PALE, 20.5, NL);
        if (!(i % 2)) px.dot(ox + c * (L + 1.6), oy + sn * (L + 1.6), F_TEAL, 20.5, NL);
      }
      px.ellipse(ox, oy, 4.8, 4.8, F_PALE, 21);
    } else {
      const r = 6 + t * 16;
      for (let i = 0; i < 14; i++) {
        if (t > 0.5 && i % 2) continue;
        const a = (i / 14) * Math.PI * 2 + 0.26, x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r * 0.85 + t * t * 8;
        if (t < 0.5) px.dot(ox + Math.cos(a) * (r - 2), oy + Math.sin(a) * (r - 2) * 0.85, i % 2 ? F_VIO : F_TEAL, 19.5, NL);
        if (t < 0.8 || i % 4 === 0) px.dot(x, y, i % 3 === 0 ? F_PALE : i % 3 === 1 ? F_TEAL : F_VIO, 20, t > 0.7 ? NL : {});
      }
    }
  }
  // the grimoire's pages lit, a mote or two lifting off them
  if (info.book && ph > 0.3 && ph < 0.85) {
    const [bx, by] = info.book;
    for (let i = 0; i < 3; i++) { const u = (ph * 4 + i / 3) % 1; px.dot(bx + 0.5 + Math.sin(u * 6 + i * 2) * 2, by - 3 - u * 8, u < 0.4 ? F_PALE : F_TEAL, 20, NL); }
  }
};

const READY = { lean: 0.07, hx: 1.8, hy: 0.7, aF: [0.95, 0.72, 0], aN: [0.38, 0.8, 0], fN: [-2.1, 0], fF: [2.4, 0], staff: 0.05, lift: 0, glow: 0.15, claw: 0.1, palm: 0, sway: 0, eye: 0, flare: 0, gust: 0, bk: 0, book: 0.3, bshow: 0, bat: 0, bky: 0, drink: 0 };
const TAU = Math.PI * 2;
export const CLIPS = {
  idle: {
    n: 8, ms: 2400, loop: true, lag: 0.12,
    pose: (ph) => {
      const b = Math.sin(ph * TAU), u = 0.5 + 0.5 * b;
      return { ...READY, rise: 0.8 * u, aF: [0.95, 0.72 - 0.02 * u, 0], aN: [0.38 + 0.04 * b, 0.8, 0], sway: Math.sin(ph * TAU + 0.8), glow: 0.16 + 0.2 * Math.max(0, Math.sin(ph * TAU - 1.2)), eye: ph > 0.7 && ph < 0.8 ? -1 : 0, bk: Math.sin(ph * TAU - 0.6) };
    },
  },
  walk: {
    n: 8, ms: 1040, loop: true, lag: 0.09,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 4.3, lift: 1.9, swing: 0.1, bob: 1, lean: 0.14 }), a = Math.cos(ph * TAU);
      // the staff's foot: planted while the body passes it, then swung on ahead
      const q = ph, pl = 0.62, S0 = 21, S1 = 17.3, sx = q < pl ? S0 - S1 * q : S0 - S1 * pl + (S1 * pl) * (0.5 - 0.5 * Math.cos(((q - pl) / (1 - pl)) * Math.PI));
      const lift = q < pl ? 0 : Math.sin(((q - pl) / (1 - pl)) * Math.PI) * 2.8;
      return { ...READY, ...w, hx: 1.9, hy: 0.9, aF: [0.97 + 0.1 * Math.cos((ph - 0.08) * TAU), 0.72, 0], aN: [0.36 - a * 0.12, 0.8, 0], sx, lift, glow: 0.12, claw: 0.15, bk: Math.sin(ph * TAU * 1 - 1.4), book: 0.35 };
    },
  },
  // the DRAIN: he draws in, throws the near hand out open toward the soldier before him and
  // drinks; the beam holds from 0.34 to 0.84, he leans back into it, then lets it go
  attack: {
    n: 12, ms: 1200, loop: false, lag: 0.07,
    pose: (ph) => sampleKeys([
      { t: 0, p: READY },
      { t: 0.2, e: "out", p: { ...READY, drop: 0.8, lean: 0.2, hx: 2.2, hy: 1.4, aN: [0.9, 0.5, 0], claw: 1, glow: 0.3, book: 0.3, bshow: 0.6, bat: 1 } },
      { t: 0.34, e: "in3", p: { ...READY, rx: 1.4, lean: 0.12, hx: 2.6, hy: 0.6, aN: [1.62, 1, 0], claw: 0, palm: 1, glow: 0.4, eye: 1, book: 0.9, bshow: 1, bat: 1, drink: 0.6, gust: 0.4 } },
      { t: 0.6, e: "io", p: { ...READY, rx: -0.6, rise: 1.4, lean: -0.04, hx: 1.4, hy: -0.2, aN: [1.66, 1, 0], claw: 0, palm: 1, glow: 0.45, eye: 1, book: 1, bshow: 1, bat: 1, bk: 1, drink: 1, sway: -0.5 } },
      { t: 0.82, e: "io", p: { ...READY, rx: -1.2, rise: 1.8, lean: -0.08, hx: 1.2, hy: -0.4, aN: [1.6, 0.98, 0], claw: 0.4, palm: 0.6, glow: 0.5, eye: 1, book: 1, bshow: 1, bat: 1, bk: -1, drink: 1, sway: 0.4 } },
      { t: 0.9, e: "out", p: { ...READY, rx: 0.4, rise: 0.6, lean: 0.12, aN: [1.0, 0.7, 0], claw: 1, glow: 0.7, eye: 1, book: 0.5, bshow: 0.7, bat: 1, drink: 0.3, gust: -0.3 } },
      { t: 1, e: "io", p: READY },
    ], ph),
  },
  // the MASS RAISING: he sinks and gathers, then throws both arms and the staff high; the ring
  // opens under him, the skull flares at the height and the dead's hands claw up; then he settles
  special: {
    n: 16, ms: 1600, loop: false, lag: 0.06,
    pose: (ph) => sampleKeys([
      { t: 0, p: READY },
      { t: 0.14, e: "out", p: { ...READY, drop: 1.1, lean: 0.2, hx: 2, hy: 1.6, aF: [0.5, 0.66, 0], aN: [0.6, 0.55, 0], staff: 0.06, glow: 0.3, claw: 0.7, book: 0.2, bshow: 0.6, bky: 0 } },
      { t: 0.32, e: "io", p: { ...READY, drop: 0.3, lean: 0.05, aF: [0.9, 0.76, 0], aN: [1.6, 0.8, 0], staff: -0.03, lift: 3, glow: 0.55, claw: 1, book: 0.5, bshow: 1, bky: 2 } },
      { t: 0.46, e: "out", p: { ...READY, rx: -0.9, rise: 1.5, lean: -0.07, hx: 0.6, hy: -0.8, aF: [2.05, 0.9, 0], aN: [2.75, 1, 0], twist: -0.5, staff: -0.08, lift: 24, glow: 0.95, claw: 0.3, palm: 0.6, eye: 1, sway: 0.6, book: 1, bshow: 1, bky: 7 } },
      { t: 0.58, e: "io", p: { ...READY, rx: -1.1, rise: 2.4, lean: -0.12, hx: 0.5, hy: -1.1, aF: [2.12, 0.92, 0], aN: [2.9, 1, 0], twist: -0.6, staff: -0.1, lift: 26.5, glow: 1.05, claw: 0.3, palm: 0.6, eye: 1, sway: -0.6, book: 1, bshow: 1, bky: 8, bk: 1 } },
      { t: 0.64, e: "in3", p: { ...READY, rx: 0, rise: 2.8, lean: -0.1, hx: 0.6, hy: -0.4, aF: [2.22, 0.97, 0], aN: [2.9, 1, 0], twist: -0.6, staff: 0, lift: 28.5, glow: 1.4, claw: 0.2, eye: 1, flare: 1, gust: 1, book: 1, bshow: 1, bky: 8 } },
      { t: 0.74, e: "out", p: { ...READY, rx: 0.8, rise: 1.6, drop: 0.4, lean: 0.09, hx: 1.4, hy: 0.4, aF: [2.05, 0.93, 0], aN: [2.6, 0.98, 0], twist: -0.4, staff: 0.04, lift: 24, glow: 1, claw: 0.4, eye: 1, flare: 1, gust: 0.7, book: 1, bshow: 1, bky: 7, bk: -1 } },
      { t: 0.9, e: "io", p: { ...READY, rx: 0.3, drop: 0.9, lean: 0.15, hx: 1.8, hy: 1.1, aF: [1.0, 0.74, 0], aN: [0.5, 0.82, 0], staff: 0.06, lift: 0, glow: 0.35, claw: 0.1, gust: -0.25, book: 0.4, bshow: 0.6, bky: 2 } },
      { t: 1, e: "io", p: READY },
    ], ph),
  },
};

// The raise ON THE MARCH (as the necromancer's): the legs of `walk` under the staff held high.
CLIPS.raise = {
  n: 8, ms: 1040, loop: true, lag: 0.09,
  pose: (ph) => {
    const w = CLIPS.walk.pose(ph), s = Math.sin(ph * Math.PI * 4);
    return { ...w, sx: null, hy: (w.hy || 0) - 1.4, aF: [2.05, 0.9, 0], aN: [1.25, 0.86, 0], staff: -0.08 + 0.03 * s, lift: 16, glow: 1.05 + 0.2 * s, claw: 1, eye: 1, flare: s > 0.4 ? 1 : 0, sway: s * 0.6, book: 0.9, bshow: 1, bky: 6 };
  },
};
