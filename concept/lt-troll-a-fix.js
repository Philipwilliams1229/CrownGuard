// ============ CONCEPT: the Troll Warlord, option A "the barrow king" (lieutenants round 1) ============
// Started as a whole copy of src/render/pix/fig-troll.js and redrawn. The troll grown huge (1.25x: every shape is
// rasterised at the new size through `grow`, 1-px dots and lines stay 1 px; the skeleton is the troll's), the
// head kept at the troll's size so it sinks even deeper between the shoulders. Gear robbed from the barrows: a
// crown hammered out of barrow-gold on his brow with a garnet in it, a gold torc round his neck with the
// DRAGON'S FANG hung from it (the chief's gift: the echo of the Greenwood's dragon, its red bead the dragon's red),
// a bronze shield-boss for a belt plate, a gold arm-ring on the club arm, burial cloth over the hide rags. His club
// is a toppled standing stone lashed to a haft with rawhide, lichen on it and cup-marks cut in it.
// Clips: idle (the troll's, a copy), walk (heavier and slower than the troll's), attack (the troll's two-handed
// overhead smash), special (the GROUND SLAM: he rises on his toes with the stone straight up over him, holds,
// and brings it down flat on the road with his whole weight; a dust ring rolls out, clods fly, the road cracks
// and he shakes with it).
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, HUMAN, scaled, ik } from "../src/render/pix/rig.js";

const SKIN = mat("#76875a"), BELLY = mat("#8f9a6a"), HIDE = mat("#5a4a3a"), HIDE_D = mat("#40342a"), HAIR = mat("#34342a"), MOSS = mat("#5c7c34");
const WOOD = mat("#6e5234"), BONE = mat("#ece0c4"), NAIL = mat("#c8c2a0"), CLOTH = mat("#8a8068"), CLOTH_D = mat("#6a6050");
const NOSE = mat("#9c8c62"), EYE = flat("#e8c14a"), GLINT = flat("#fff0a0"), MOUTH = flat("#2c1a22");
const GOLD = mat("#d0a640", { contrast: 1.15 }), BRONZE = mat("#a8743a", { contrast: 1.1 }), GARNET = mat("#b4463a"), FANG = mat("#f2e8d0");
const STONE = mat("#8e8c80"), LICHEN = mat("#a6ae62"), RAW = mat("#7a5a3a");
const SMEAR1 = flat("#f4f0dc", { emis: true, line: "#c8c4a8" }), SMEAR2 = flat("#c8c8a0", { emis: true, line: "#a0a080" });
const CLOD = flat("#5a4028"), TURF = flat("#4f8a3a"), DUST = flat("#d8ccac", { line: "#b0a484" }), DUST2 = flat("#b8aa88", { line: "#988c6c" });
const CRACK = flat("#3e2e20"), PEB = flat("#9a9484", { line: "#6e6a5e" });

// The head, facing +x, a quarter turned (the troll's, at the troll's size): lank hair down the back (H), the
// crown of barrow-gold on his brow (K lit, k its dented shade, R the garnet) with crude hammered points standing
// up out of the hair, a slab of brow (B), small yellow eyes (Y; the far one a pixel lower, a squint), the great
// drooping nose (N, L, n), the jutting underbite with two blunt tusks (T).
const BASE = [
  "....K..K....K....",
  "...KK.KKK..KKK...",
  "...KKKKKKKKKKKK..",
  "..kKKKKKKKKRKKKK.",
  "..kkkkkkkkkkkkkkG",
  ".HHHGBBBBBBGGBBBB",
  ".HHGGgbYBGGmmBYG.",
  ".HHGGGbYYGNNNNYG.",
  ".HhGGGGGGNNLLNNm.",
  ".HhGGGGGgNNNNNNmm",
  ".HhGGGGTGgnmmmnmT",
  "..hGGGTTGGXXXGTTG",
  "..gGGGTTllllllTTG",
  "..gGGGGGGGGGGGGGG",
  "...gGGGGGGGGGGGg.",
  ".....ggggggggg...",
];
const TOP = ".......K.....K...";
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const HEAD = [TOP, ...BASE];
const BLINK = [TOP, ...swap(BASE, { 6: ".HHGGgGGGGGmmGGG.", 7: ".HHGGGBBBGNNNNBG." })];
// the bellow: the jaw dropped, the mouth wide on the tusks, the eyes flaring
const ROAR = [TOP, ...swap(BASE, { 6: ".HHGGgbYYGGmmYYG.", 7: ".HHGGGbYEGNNNNEG.", 11: "..hGGGTTXXXXXXTTG", 12: "..gGGGTTXXXXXXTTG", 13: "..gGGGGGllllllGGG", 14: "..gGGGGGGGGGGGGGG", 15: "...ggGGGGGGGGGgg." })];
const LEG = {
  G: { m: SKIN }, g: { m: SKIN, bias: -1 }, B: { m: SKIN, fix: 0 }, b: { m: SKIN, fix: 0 }, Y: { m: EYE }, E: { m: GLINT },
  N: { m: NOSE, fix: 3 }, L: { m: NOSE, fix: 4 }, m: { m: NOSE, fix: 2 }, n: { m: NOSE, fix: 0 }, l: { m: SKIN, fix: 3 }, T: { m: BONE, fix: 3 }, X: { m: MOUTH },
  H: { m: HAIR }, h: { m: HAIR, bias: -1 }, K: { m: GOLD }, k: { m: GOLD, bias: -1 }, R: { m: GARNET, fix: 3 },
};
for (const g of [HEAD, BLINK, ROAR]) for (const r of g) if (r.length !== 17) throw new Error("head row " + r);

// grown 1.25x: the skeleton stays the troll's, every shape is laid at S times its place and size
const S = 1.25;
const grow = (px) => {
  const P2 = (p) => [p[0] * S, p[1] * S];
  return {
    get _pid() { return px._pid; },
    part() { px.part(); return this; }, body(id) { return px.body(id); }, tag(n) { px.tag(n); return this; },
    ellipse(x, y, rx, ry, m, z, o) { px.ellipse(x * S, y * S, rx * S, ry * S, m, z, o); return this; },
    capsule(ax, ay, ra, bx, by, rb, m, z, o) { px.capsule(ax * S, ay * S, ra * S, bx * S, by * S, rb * S, m, z, o); return this; },
    limb(pts, r, m, z, o) { px.limb(pts.map(P2), r.map((v) => v * S), m, z, o); return this; },
    poly(pts, m, z, o) { px.poly(pts.map(P2), m, z, o); return this; },
    rect(x, y, w, h, m, z, o) { px.rect(x * S, y * S, w * S, h * S, m, z, o); return this; },
    line(ax, ay, bx, by, m, z, o) { px.line(ax * S, ay * S, bx * S, by * S, m, z, o); return this; },
    dot(x, y, m, z, o) { px.dot(x * S, y * S, m, z, o); return this; },
    toneLine(ax, ay, bx, by, d, pid) { px.toneLine(ax * S, ay * S, bx * S, by * S, d, pid); return this; },
    stamp(rows, x, y, leg, z, o) { px.stamp(rows, Math.round(x * S), Math.round(y * S), leg, z, o); return this; },
  };
};

export const BOX = { w: 224, h: 180, ox: 84, oy: 168 };
export const BONES = scaled(HUMAN, 1.5, { thigh: 9.5, shin: 9, ankle: 3, spine: 34, neck: 0, upper: 21, fore: 21, shN: -12, shF: 11, hipN: -5.5, hipF: 5.5 });

const cl = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// the stone club: 0 = straight up, PI/2 = level before him, minus = behind him. CL from the fist to the middle of
// the stone. The stone never sinks into the ground: asked to, it lies ON it (that is how it drags and rests).
const CL = 30, FLOOR = 7, GRIP = -1.2;
export const MUST = [["nearArm", "notOver", "eyes"]];
const clubOf = (sk) => {
  // locked to the fist: the forearm's direction + GRIP + a small wrist (p.wrist)
  let a = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])) + GRIP + cl(sk.p.wrist || 0, -0.35, 0.35);
  const h = sk.hdN, c = (h[1] + FLOOR) / CL;
  if (c > -1 && h[1] - Math.cos(a) * CL > -FLOOR) a = (Math.sin(a) >= 0 ? 1 : -1) * Math.acos(Math.min(1, c));
  const d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
  return (f, s = 0) => [h[0] + d[0] * f + n[0] * s, h[1] + d[1] * f + n[1] * s];
};

const drawT = (px, { sk, lag1, lag2 }) => {
  const { p, P, C, N, sN, sF, eN, hdN, hN, hF, kN, kF, anN, anF, B } = sk;
  const vx = cl(N[0] - lag1.N[0], -3, 3), vy = cl(N[1] - lag1.N[1], -3, 3);
  const vx2 = cl(lag1.N[0] - lag2.N[0], -3, 3), vy2 = cl(lag1.N[1] - lag2.N[1], -3, 3);
  const bx = cl(P[0] - lag1.P[0], -2, 2), bx2 = cl(lag1.P[0] - lag2.P[0], -2, 2);
  const K = clubOf(sk), g2 = p.grip2 || 0;

  // the far arm, a tone down: it hangs to the knee, or reaches across to the haft
  const tgt = mix(sk.hdF, K(5, 0), g2), fa = ik(sF[0], sF[1], tgt[0], tgt[1], B.upper, B.fore, 1), eF = fa.mid, hdF = fa.end;
  const fz = 1;
  // ONE BODY (the joint kit): skin, limbs and trunk share a part id; each arm and leg is one welded tube
  const BID = px.body(1);
  px.limb([[sF[0], sF[1] + 1], eF, hdF], [6, 4.9, 5.4], SKIN, fz, { bias: -1 });
  px.ellipse(hdF[0], hdF[1] + 0.4, 5, 4.6, SKIN, g2 > 0.5 ? 8.25 : fz + 0.1, { bias: -1 });

  // short bowed legs, big flat feet with pale nails
  for (const [hp, kn, an, z, b] of [[hF, kF, anF, 2, -1], [hN, kN, anN, 3, 0]]) {
    px.limb([hp, kn, an], [6.2, 4.9, 4], SKIN, z, { bias: b });
    px.capsule(an[0] - 2.4, an[1] + 0.6, 2.9, an[0] + 8, an[1] + 1.3, 2.2, SKIN, z + 0.03, { bias: b, weld: 2 });
    for (const x of [5.4, 7.2, 9]) px.dot(an[0] + x, an[1] + 2, NAIL, z + 0.04, { fix: b ? 2 : 3 });
  }
  px.body(0);

  // the hide rags round the hips, and over them a length of grave-cloth, the ragged hems a beat behind
  const kh = P[1] + 8, kf = P[0] + 11 - bx * 1.4 - bx2 * 0.8, kb = P[0] - 11 - bx * 1.8 - bx2 * 1.2, km = (t) => kb + (kf - kb) * t;
  px.part(); const kiltId = px._pid;
  px.poly([[P[0] - 10.4, P[1] - 2], [P[0] + 10.6, P[1] - 2], [kf, kh - 1.6], [km(0.88), kh + 1.2], [km(0.76), kh - 1], [km(0.6), kh + 2], [km(0.46), kh - 0.4], [km(0.3), kh + 1.6], [km(0.14), kh - 0.6], [kb, kh - 2.4]], HIDE, 3.6, { round: 0.85, cast: 1 });
  px.toneLine(P[0] + 3, P[1] + 1, km(0.64), kh - 1, -1, kiltId);
  px.toneLine(P[0] - 4, P[1] + 1, km(0.28), kh - 1.4, -1, kiltId);
  px.part(); const clothId = px._pid;
  const ch = kh + 3.4 - bx * 0.6;
  px.poly([[P[0] - 2, P[1] - 1], [P[0] + 7, P[1] - 1], [km(0.86) + 1, ch - 1.4], [km(0.78), ch + 0.6], [km(0.66), ch - 0.8], [km(0.56), ch + 1.2], [km(0.48), ch - 0.4]], CLOTH, 3.65, { round: 0.7 });
  px.toneLine(P[0] + 2.4, P[1] + 0.6, km(0.62), ch - 0.6, -1, clothId);
  px.toneLine(P[0] + 5.4, P[1] + 0.4, km(0.8), ch - 1, -1, clothId);

  // the trunk: a slab of chest under a hump of back, the far shoulder showing past the head
  px.body(1);
  px.ellipse(sF[0] - 2, sF[1] + 1.6, 8, 7.4, SKIN, 3.9, { bias: -1, weld: 3 });
  const bodyId = BID;
  px.poly([[C[0] - 15, C[1] + 2], [C[0] - 10, C[1] - 4.6], [C[0] + 7, C[1] - 4.6], [C[0] + 14, C[1] + 1], [C[0] + 15.6, C[1] + 9], [mix(C, P, 0.5)[0] + 15, mix(C, P, 0.5)[1]],
    [P[0] + 12.6, P[1] - 6], [P[0] + 10.6, P[1] + 0.6], [P[0] - 10.4, P[1] + 0.6], [P[0] - 12.4, P[1] - 8], [mix(C, P, 0.5)[0] - 14.6, mix(C, P, 0.5)[1]], [C[0] - 16, C[1] + 9]], SKIN, 4, { round: 0.92 });
  px.ellipse(C[0] - 4.6, C[1] - 2.4, 11.4, 7, SKIN, 4, { weld: 4 });
  // moss and lichen grown over the hump of his back: he slept a long age in a barrow
  for (const [x, y, t] of [[-12, -2.6, 3], [-11, -3.4, 2], [-9.6, -4, 3], [-8.4, -4.4, 2], [-12.6, -1.2, 2], [-10.4, -2.4, 2], [-7, -4.6, 3]]) px.dot(C[0] + x, C[1] + y, MOSS, 4.01, { fix: t });
  px.toneLine(C[0] + 3, C[1] + 12.6, C[0] + 14, C[1] + 11.6, -1, bodyId);       // under the chest
  // the pot belly, paler, hanging over the rags
  const bl = mix(C, P, 0.7);
  px.ellipse(bl[0] + 4.6, bl[1] + 0.6, 11.6, 9.6, BELLY, 4.05, { wrap: true });
  px.dot(bl[0] + 9.4, bl[1] + 2.4, BELLY, 4.06, { fix: 0 });
  px.toneLine(bl[0] - 3, bl[1] + 8.4, bl[0] + 10, bl[1] + 9, -1, BID);
  px.body(0);
  // a thick rawhide belt under the belly, a bronze shield-boss from a barrow hammered on for its plate
  px.part();
  px.capsule(P[0] - 10.8, P[1] - 1.8, 1.6, P[0] + 11, P[1] - 1.6, 1.6, HIDE_D, 4.08);
  px.part();
  px.ellipse(P[0] + 4.4, P[1] - 1.8, 3.8, 3.4, BRONZE, 4.12, { wrap: true });
  px.part();
  px.ellipse(P[0] + 4.8, P[1] - 2.2, 1.5, 1.4, BRONZE, 4.13, { fix: 4 });
  for (const [x, y] of [[1.4, -1.2], [7.4, -1.4], [4.4, 1]]) px.dot(P[0] + x, P[1] + y, GOLD, 4.14, { fix: 3 });

  // the torc of barrow-gold round his neck, and hung from it the dragon's fang on a red bead
  px.part();
  const tc = [[0.6, 0.6], [3, 3.4], [6.6, 4.8], [10.2, 4.2], [12.8, 1.8]];
  for (let i = 0; i + 1 < tc.length; i++) px.capsule(C[0] + tc[i][0], C[1] + tc[i][1], 1.2, C[0] + tc[i + 1][0], C[1] + tc[i + 1][1], 1.2, GOLD, 4.3);
  px.part();
  px.ellipse(C[0] + 13.2, C[1] + 1.2, 1.7, 1.7, GOLD, 4.31);
  px.part();
  px.poly([[C[0] + 5.4, C[1] + 6.2], [C[0] + 8.2, C[1] + 6.2], [C[0] + 7.6, C[1] + 10.6], [C[0] + 6.6, C[1] + 12.6], [C[0] + 6.2, C[1] + 10]], FANG, 4.33, { round: 0.4 });
  px.dot(C[0] + 6.8, C[1] + 5.6, GARNET, 4.34, { fix: 3 });

  // the head, sunk between the shoulders
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  px.part();
  px.stamp(p.blink ? BLINK : p.roar > 0.5 ? ROAR : HEAD, hx, hy, LEG, 6, { ax: 7, ay: 14, ball: [8.5, 9, 9, 9.5], cast: 1 });
  // the drooping ear and two lank strands, a beat behind the head
  const sway = cl(vx * 1.8 + vx2 * 1.4, -3, 3.5), hop = cl(vy * 1.4 + vy2, -2.5, 2.5), tw = p.ear || 0;
  px.part();
  px.poly([[hx - 2.6, hy - 7.8], [hx - 2, hy - 4.4], [hx - 5.4 - sway * 0.4, hy - 4.6 - tw * 0.6], [hx - 8.8 - sway, hy - 6.8 - hop - tw * 2.6], [hx - 5.6 - sway * 0.5, hy - 8.4 - hop * 0.5 - tw * 1.4]], SKIN, 6.4, { round: 0.6, edge: true });
  // a gold ring through the ear
  px.dot(hx - 7.2 - sway * 0.8, hy - 5.4 - hop * 0.7 - tw * 1.6, GOLD, 6.45, { fix: 4 });
  px.part();
  px.capsule(hx - 4.6, hy - 7.6, 1.1, hx - 6.2 - sway * 0.7, hy - 3.4 - hop * 0.4, 0.8, HAIR, 6.15);

  // the club: a standing stone toppled from a barrow ring, lashed to a haft with rawhide
  px.part(); const haftId = px._pid;
  px.capsule(...K(-4), 1.8, ...K(15), 2.2, WOOD, 8.1, { edge: true });
  px.toneLine(...K(-2, -0.8), ...K(11, -0.8), -1, haftId);
  px.part(); const stoneId = px._pid;
  // one size everywhere: a squat slab about 1.3x his head, its top end a lit plane (the sun's side)
  px.poly([K(13, -6.6), K(29.6, -7.2), K(32.6, -5.4), K(34, -0.6), K(33, 5), K(29.6, 7.2), K(13, 6.8), K(12, 0)], STONE, 8.1, { round: 0.7, edge: true });
  px.part(); const topId = px._pid;
  px.poly([K(30.2, -6.4), K(32.6, -5.2), K(34, -0.6), K(33, 4.8), K(30.2, 6.4), K(29.4, 0)], STONE, 8.11, { round: 0.5, fix: 4 });
  // its weathered face: one crack, two cup-marks, lichen near the top
  px.toneLine(...K(17, -3.6), ...K(22, -1), -1, stoneId);
  px.toneLine(...K(22, -1), ...K(28.4, -2.6), -1, stoneId);
  px.toneLine(...K(16, 5), ...K(28.6, 5), -1, stoneId);
  for (const [f, s] of [[20.4, 2.2], [25.6, 1]]) px.dot(...K(f, s), STONE, 8.12, { fix: 0 });
  for (const [f, s, t] of [[27.6, -4.6, 3], [28.4, -3.6, 2], [26.4, -5.2, 2], [28.2, 3.4, 3]]) px.dot(...K(f, s), LICHEN, 8.12, { fix: t });
  // one dark rawhide band binding it to the haft
  px.part();
  px.capsule(...K(14.4, -7.2), 1.4, ...K(15, 7), 1.4, HIDE_D, 8.14);

  // the near arm over it all: a boulder of shoulder with moss on it, a forearm thicker than the arm, a fist like a ham,
  // a gold arm-ring from a barrow on the forearm (hauled up the front to a fist beside the back of his head; it never goes behind it)
  px.body(1); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 2], eN, hdN], [6.6, 5.3, 6], SKIN, 7.9, { weld: 4, weldRoot: 9 });
  const shId = BID;
  px.ellipse(sN[0] - 0.6, sN[1] + 0.4, 9.2, 8, SKIN, 8, { weld: 5 });
  px.part();
  px.ellipse(sN[0] - 3.2, sN[1] - 4.6, 3.6, 1.8, MOSS, 8.01);
  px.ellipse(sN[0] + 1.2, sN[1] - 5.4, 2, 1.2, MOSS, 8.01);
  px.body(1);
  px.dot(sN[0] + 3.4, sN[1] + 1.6, SKIN, 8.01, { fix: 4 }); px.dot(sN[0] + 3.4, sN[1] + 2.6, SKIN, 8.01, { fix: 0 });       // a wart
  px.toneLine(sN[0] - 5, sN[1] + 7.4, sN[0] + 5, sN[1] + 7.6, -1, shId);
  px.ellipse(hdN[0], hdN[1] + 0.4, 5.4, 5, SKIN, 8.3, { weld: 3 });
  px.dot(hdN[0] + 2.4, hdN[1] - 1, SKIN, 8.31, { fix: 1 }); px.dot(hdN[0] + 3, hdN[1] + 1.4, SKIN, 8.31, { fix: 1 });
  px.body(0); px.tag(null);
  // the arm-ring, round the forearm two-thirds of the way to the fist
  {
    const a = mix(eN, hdN, 0.62), dx = hdN[0] - eN[0], dy = hdN[1] - eN[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l];
    px.part();
    px.capsule(a[0] - n[0] * 4.4, a[1] - n[1] * 4.4, 1.1, a[0] + n[0] * 4.4, a[1] + n[1] * 4.4, 1.1, GOLD, 8.2);
  }

  return { head: K(31, 0) };
};

export const draw = (px, F) => drawT(grow(px), F);

// the smash's crescent behind the stone on its one fast frame (both clips), then the ground it broke
const T0 = 8 / 15, HIT = 9 / 15;             // attack: the last held frame, and the frame the stone lands on (of 16)
const ST0 = 7 / 19, SHIT = 9 / 19;         // special: the same (of 20)
const smear = (px, F, t0, hit) => {
  const pts = [], n = 10;
  for (let i = 0; i <= n; i++) {
    const prog = 1 - 0.42 * (i / n), K = clubOf(F.at(t0 + (hit - t0) * Math.cbrt(prog)));
    pts.push([K(34.6, 0), K(15, 0)]);
  }
  for (let i = 0; i + 1 < pts.length; i++) {
    const t = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
    px.poly([pts[i][0], pts[i + 1][0], mix(pts[i + 1][1], pts[i + 1][0], t1 ** 1.3), mix(pts[i][1], pts[i][0], t ** 1.3)], t < 0.4 ? SMEAR1 : SMEAR2, 20 - t, { noLine: true });
  }
};
const fxT = (px, F, info, clip) => {
  const { ph } = F;
  if (clip === "attack") {
    if (ph > HIT - 0.01 && ph < HIT + 0.02) smear(px, F, T0, HIT);
    if (ph >= HIT - 0.005 && ph < HIT + 0.3) {
      const t = (ph - HIT) / 0.3, K = clubOf(F.at(HIT)), [x, y0] = K(31, 0), y = Math.min(-1, y0 + 4);
      for (let i = 0; i < 9; i++) {
        const dir = (i - 4) * 0.36 + 0.1, sp = 7 + ((i * 37) % 5) * 2.2;
        const cx = x + Math.sin(dir) * sp * t * 1.3, cy = Math.min(0, y - Math.cos(dir) * sp * t * 2.6 + 26 * t * t);
        if (i % 3 === 0) px.rect(cx, cy, 2, 2, CLOD, 20, {}); else px.dot(cx, cy, i % 3 === 1 ? CLOD : TURF, 20, { noLine: i % 2 === 0 });
      }
      if (t < 0.8) {
        const r = 2.4 + 3 * Math.sqrt(t), fade = t > 0.45;
        for (const [s, k] of [[-1, 1], [1, 1], [-1, 0.5], [1, 0.5]]) {
          const dx = s * (3 + 10 * Math.sqrt(t)) * k, rr = r * (k < 1 ? 0.8 : 1) * (fade ? 0.7 : 1);
          px.ellipse(x + dx, -1.2 - rr * 0.4 - t * 3 * k, rr * 1.5, rr * 0.75, k < 1 || fade ? DUST2 : DUST, 19.5 + k, { noLine: true });
        }
      }
    }
    return;
  }
  if (clip !== "special") return;
  if (ph > SHIT - 0.01 && ph < SHIT + 0.02) smear(px, F, ST0, SHIT);
  const L = 0.36;
  if (ph >= SHIT - 0.005 && ph < SHIT + L) {
    const t = (ph - SHIT) / L, K = clubOf(F.at(SHIT)), x = K(29, 0)[0];
    // cracks run out through the road from where the stone fell
    if (t < 0.9) for (const [ang, len] of [[0.15, 15], [-0.2, 12], [Math.PI - 0.1, 11], [Math.PI + 0.25, 9], [0.7, 7]]) {
      const ln = len * Math.min(1, 0.45 + t * 2);
      let cx = x, cy = -0.4;
      for (let s = 0; s < ln; s += 2.4) {
        const nx = cx + Math.cos(ang) * 2.4, ny = -0.4 + Math.sin(ang) * s * 0.18 + ((s * 7) % 3 - 1) * 0.3;
        px.line(cx, cy, nx, ny, CRACK, 18, { noLine: true }); cx = nx; cy = ny;
      }
    }
    // the dust ring rolling out flat over the road (the part of it behind him hidden by his body is left out)
    if (t < 0.85) {
      const R = 6 + 30 * Math.sqrt(t), n = 18, rr = 2.6 * (1 - t * 0.5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, rx = x + Math.cos(a) * R, ry = -0.6 + Math.sin(a) * R * 0.3;
        if (Math.sin(a) < 0 && rx < 20) continue;
        const back = Math.sin(a) < 0;
        px.ellipse(rx, ry - rr * 0.5 - t * 2, rr * 1.4, rr * 0.8, back || t > 0.5 ? DUST2 : DUST, back ? 17 : 19.5, { noLine: true });
      }
      // the bloom of dust where it struck, rising and thinning
      const b = 3 + 6 * Math.sqrt(t);
      px.ellipse(x - b * 0.6, -2 - b * 0.5 - t * 4, b * 0.9, b * 0.55, t > 0.4 ? DUST2 : DUST, 19.6, { noLine: true });
      px.ellipse(x + b * 0.7, -2 - b * 0.4 - t * 3, b * 0.8, b * 0.5, DUST2, 19.55, { noLine: true });
    }
    // clods, turf and stones thrown high and wide
    for (let i = 0; i < 14; i++) {
      const dir = (i - 6.5) * 0.3 + 0.05, sp = 8 + ((i * 37) % 6) * 2.4;
      const cx = x + Math.sin(dir) * sp * t * 1.6, cy = Math.min(0, -1 - Math.cos(dir) * sp * t * 3.2 + 34 * t * t);
      if (i % 4 === 0) px.rect(cx, cy, 2, 2, CLOD, 20, {}); else px.dot(cx, cy, i % 4 === 1 ? CLOD : i % 4 === 2 ? TURF : PEB, 20, { noLine: i % 2 === 0 });
    }
    // the road shaking: pebbles hop on the ground either side of him
    if (t > 0.1 && t < 0.8) for (const dx of [-54, -46, 22, 30]) {
      const h = Math.abs(Math.sin(t * 18 + dx)) * 2.4 * (1 - t);
      px.dot(x + dx, -1 - h, PEB, 18);
    }
  }
};
export const fx = (px, F, info, clip) => fxT(grow(px), F, info, clip);

const GUARD = { rx: -3, drop: 2, lean: 0.3, twist: 0, hx: 7, hy: 0, rise: 0, aN: [-0.08, 0.97, 0], aF: [0.2, 0.95, 0], fN: [-6, 0], fF: [6.5, 0], club: -1.9, grip2: 0, roar: 0, ear: 0, nb: 0, wrist: 0 };
export const CLIPS = {
  idle: {
    n: 8, ms: 2800, loop: true, lag: 0.1,
    pose: (ph) => {
      const b = Math.sin(ph * TAU), u = 0.5 + 0.5 * b, s = Math.sin(ph * TAU - 1.2);
      const tilt = ph >= 0.5 && ph < 0.76 ? 1 : 0;
      return {
        ...GUARD, rise: 2 * u, rx: -3 + 0.8 * s, hx: 7 + tilt, hy: 0.6 * (1 - u) + tilt, lean: 0.3 - 0.02 * b,
        aN: [-0.08 - 0.012 * b, 0.97 - 0.02 * u, 0], aF: [0.2 + 0.03 * s, 0.95, 0],
        ear: ph >= 0.6 && ph < 0.7 ? 1 : 0, blink: ph >= 0.1 && ph < 0.2 ? 1 : 0,
      };
    },
  },
  walk: {
    // heavier than the troll's: a longer, slower stride, more sink on each foot, the stone dragged along the road before him
    n: 8, ms: 1450, loop: true, lag: 0.1,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 6, lift: 2.2, swing: 0.2, bob: 3, lean: 0.28 }), a = Math.cos(ph * TAU), c2 = Math.cos(ph * TAU * 2);
      return {
        ...GUARD, ...w, rx: -3, drop: w.drop + 2, lean: 0.32 - 0.05 * c2, twist: -a * 1.6, hx: 7, hy: 0.9 * (0.5 + 0.5 * c2), rise: 0,
        aN: [0.22 + a * 0.06, 0.96, 0], aF: [0.1 + a * 0.3, 0.95, 0], wrist: 0.2, club: -1.9, grip2: 0, roar: 0, ear: 0, nb: 0,
      };
    },
  },
  attack: {
    n: 16, ms: 1350, loop: false, lag: 0.05,
    pose: (ph) => {
      const p = sampleKeys([
        { t: 0, p: GUARD },
        { t: 0.12, e: "io", p: { ...GUARD, rx: -2, drop: 4, lean: 0.38, aN: [0.3, 0.9, 0], aF: [0.5, 0.8, 0] } },
        { t: 0.24, e: "io", p: { ...GUARD, rx: -3.6, drop: 2.6, lean: 0.16, twist: -0.3, aN: [1.2, 0.6, 0], aF: [1.2, 0.7, 0], grip2: 0.4 } },
        { t: 0.38, e: "out", p: { ...GUARD, rx: -5, drop: 0.6, rise: 2, lean: -0.1, twist: -0.6, hx: 6, hy: -1, aN: [3.3, 0.5, 0], fF: [6, 3], grip2: 1 } },
        { t: T0, e: "io", p: { ...GUARD, rx: -6, drop: 0.2, rise: 2.8, lean: -0.16, twist: -0.8, hx: 5.6, hy: -1.4, aN: [3.4, 0.53, 0], fF: [6.4, 4.4], grip2: 1, roar: 1 } },
        { t: HIT, e: "in3", p: { ...GUARD, rx: 2, drop: 4.4, lean: 0.4, twist: 1.5, hx: 8, hy: 1.6, aN: [0.5, 1, 0], fF: [11, 0], grip2: 1, roar: 1, wrist: 0.35 } },
        { t: 0.67, e: "out", p: { ...GUARD, rx: 2.6, drop: 5.4, lean: 0.44, twist: 1.6, hx: 8.4, hy: 2.2, aN: [0.55, 1, 0], fF: [11, 0], grip2: 1, roar: 1, wrist: 0.35 } },
        { t: 0.76, e: "io", p: { ...GUARD, rx: 2.2, drop: 4.6, lean: 0.4, twist: 1.5, hx: 8, hy: 1.8, aN: [0.5, 1, 0], fF: [11, 0], grip2: 1, wrist: 0.35 } },
        { t: 0.9, e: "io", p: { ...GUARD, rx: -1, drop: 2.6, lean: 0.34, twist: 0.4, hy: 0.6, aN: [0.1, 0.62, 0], fF: [8.4, 0.8], grip2: 0 } },
        { t: 1, e: "out", p: { ...GUARD } },
      ], ph);
      if (ph > HIT + 0.01 && ph < 0.8) { const k = (0.8 - ph) / 0.2, s = Math.sin(ph * 110); p.hx += s * 0.8 * k; p.twist += s * 0.3 * k; }
      return p;
    },
  },
  special: {
    // the GROUND SLAM: a deep gather, the stone hauled up the front until it stands straight up over him, held there
    // on his toes with a bellow, then everything comes down flat on the road before him; he shakes with the ground
    n: 20, ms: 2000, loop: false, lag: 0.05,
    pose: (ph) => {
      const p = sampleKeys([
        { t: 0, p: GUARD },
        { t: 0.1, e: "io", p: { ...GUARD, rx: -2, drop: 5.4, lean: 0.46, aN: [0.4, 0.92, 0], aF: [0.6, 0.85, 0], grip2: 0.3 } },
        { t: 0.2, e: "io", p: { ...GUARD, rx: -3, drop: 3.6, lean: 0.24, twist: -0.2, aN: [1.7, 0.62, 0], aF: [1.5, 0.7, 0], grip2: 0.8 } },
        // up: still hunched forward, the elbow bent, the stone hanging behind and over his head
        { t: 5 / 19, e: "out", p: { ...GUARD, rx: -4, drop: 1.8, rise: 1.6, lean: 0.28, twist: -0.5, hx: 6, hy: -1, aN: [2.75, 0.74, 0], fF: [6.6, 3.6], grip2: 1, wrist: 0.35, roar: 1 } },
        { t: ST0, e: "io", p: { ...GUARD, rx: -4.6, drop: 1.4, rise: 2, lean: 0.25, twist: -0.6, hx: 5.8, hy: -1.4, aN: [2.82, 0.72, 0], fF: [6.8, 4.6], fN: [-6.4, 0.6], grip2: 1, wrist: 0.35, roar: 1 } },
        // the fall, over two frames: the stone comes over his head and down
        { t: 8 / 19, e: "in", p: { ...GUARD, rx: 0, drop: 3.6, lean: 0.42, twist: 0.6, hx: 7.6, hy: 0.6, aN: [1.8, 0.82, 0], fF: [10, 1.6], fN: [-6.6, 0], grip2: 1, wrist: 0.2, roar: 1 } },
        { t: SHIT, e: "in", p: { ...GUARD, rx: 3, drop: 7, lean: 0.56, twist: 1.6, hx: 9, hy: 2.8, aN: [0.62, 1, 0], fF: [12, 0], fN: [-7, 0], grip2: 1, wrist: 0.35, roar: 1 } },
        { t: 10 / 19, e: "out", p: { ...GUARD, rx: 3.4, drop: 8.2, lean: 0.62, twist: 1.7, hx: 9.4, hy: 3.4, aN: [0.66, 1, 0], fF: [12, 0], fN: [-7, 0], grip2: 1, wrist: 0.35, roar: 1 } },
        { t: 15 / 19, e: "io", p: { ...GUARD, rx: 3, drop: 7, lean: 0.56, twist: 1.6, hx: 9, hy: 2.8, aN: [0.62, 1, 0], fF: [12, 0], fN: [-7, 0], grip2: 1, wrist: 0.35, roar: 1 } },
        { t: 0.93, e: "io", p: { ...GUARD, rx: -0.6, drop: 3.4, lean: 0.36, twist: 0.4, hy: 0.6, aN: [0.1, 0.66, 0], fF: [8.6, 0.6], grip2: 0 } },
        { t: 1, e: "out", p: { ...GUARD } },
      ], ph);
      // he shakes with the road for a few frames after the stone lands
      if (ph > SHIT + 0.01 && ph < 0.9) { const k = (0.9 - ph) / (0.9 - SHIT), s = Math.sin(ph * 140); p.hx += s * 1 * k; p.twist += s * 0.35 * k; p.drop += Math.abs(s) * 0.8 * k; }
      return p;
    },
  },
};
