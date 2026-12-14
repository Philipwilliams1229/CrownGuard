// ============ CONCEPT: the Troll Warlord, ROUND 2 (art/briefs/lieutenants-r1.md, "Round 2"), from B fixed ============
// Round 2: the helm's dragon horns given a real shape (a tapering curve, growth rings, a lit edge, an iron socket, a
// dark tip), and the dragon-scale kilt made long and wide enough that the legs come out from UNDER it in every frame
// (its hem spans both knees and hangs over their tops).
// (B fixed's header follows.)
// The fix pass over concept/lt-troll-b.js: the boulder ~1.4x, the chain sagging behind the handle when cocked, the
// attack's rising arc moved up and back over the horns, the overhead keys leaning forward with a bent elbow (no lanky
// upright pole), the iron warmed toward gunmetal with a brighter rim on the pauldron.
// Started as a whole copy of src/render/pix/fig-troll.js and redrawn. The troll grown a quarter bigger (every
// shape is drawn in the troll's own units and scaled by KS as it rasterises, so the skeleton, the poses and the
// grip maths are the troll's), and dressed by the goblins: crude riveted iron plate beaten out for him (a great
// spiked pauldron on the near shoulder, bracers, a belly plate strapped across him, a knee plate), a horned pot
// helm, war paint, and a chained boulder flail: a short iron-banded haft, a chain, a boulder caged in iron bands
// with four spikes. It drags behind him on the march and rolls as it goes.
// The chief's man: the Greenwood's chief is the dragon, so the helm's horns are dragon horns (the dragon's pale
// horn, dark tips), his war paint and his kilt are the dragon's red, a string of dragon fangs hangs on his chest
// and three red claw-strokes are daubed on the belly plate.
// Clips: idle (the troll's breath, the boulder resting on the road), walk (the lumber, the boulder dragged and
// rolling), attack (the arm hauls up the front to over his head, the boulder hanging behind his back, then one
// whip: the chain goes taut, the boulder comes over the top and down on the foe before him), special (THE GROUND
// SLAM: both hands raise the haft straight up and whirl the boulder round over his head, cock it back, a held
// roar, then bring it down on the road: a dust ring, cracks and clods, the whole of him shaking with it).
import { mat, flat } from "../src/render/pix/pix.js";
import { walkPose, sampleKeys, HUMAN, scaled, ik } from "../src/render/pix/rig.js";

const SKIN = mat("#7a8a5a"), BELLY = mat("#8f9a6a"), HIDE_D = mat("#40342a"), HAIR = mat("#3a3a2a");
const IRON = mat("#5a5e66"), IRON_D = mat("#3e4248"), RUST = mat("#94502c"), RIVET = mat("#b8b4a8");
const HIDE_R = mat("#94382e"), PAINT = mat("#b4463a"), HORN = mat("#e8dfc6"), HORN_D = mat("#b0a080"), HORN_T = mat("#5a4636"), FANG = mat("#f6eedc");
const WOOD = mat("#6e5234"), STONE = mat("#9a8e7a"), STONE_D = mat("#746a5a"), NAIL = mat("#c8c2a0");
const NOSE = mat("#9c8c62"), EYE = flat("#e8c14a"), GLINT = flat("#fff0a0"), MOUTH = flat("#2c1a22");
const DAUB = flat("#c4503c", { line: "#7a2a22" });
const SMEAR1 = flat("#f4f0dc", { emis: true, line: "#c8c4a8" }), SMEAR2 = flat("#c8c8a0", { emis: true, line: "#a0a080" });
const CLOD = flat("#5a4028"), TURF = flat("#4f8a3a"), DUST = flat("#d8ccac", { line: "#b0a484" }), DUST2 = flat("#b8aa88", { line: "#988c6c" });
const CRACK = flat("#3a2c20"), PEBBLE = flat("#9a9080");

// The head, facing +x, a quarter turned, under a goblin pot helm: the iron dome (I, its shaded back i, a rivet R),
// a dark brim band riveted round (r, R), the war paint a red mask across the eyes (P) and stripes down the chin,
// the troll's slab of brow, small yellow eyes, the great drooping nose (N, its shine L, nostrils n), the jaw jutting
// with two blunt tusks (T). The far eye sits a pixel higher than the near one and the paint is not mirrored.
const HEAD = [
  "......iIIII......",
  "....iiIIIIIII....",
  "...iiIIIIIIIIII..",
  "..iiIIIIIIIIIIII.",
  "..iiIIIRIIIIIRII.",
  ".iiiIIIIIIIIIIIII",
  ".rrRrrrrRrrrrRrrr",
  ".HHGGgPYPGGmmPYG.",
  ".HHGGGPYYGNNNNYP.",
  ".HhGGGGPGNNLLNNm.",
  ".HhGGGGGgNNNNNNmm",
  ".HhGGGGTGgnmmmnmT",
  "..hGGGTTGGXXXGTTG",
  "..gGGGTTllllllTTG",
  "..gGGGGPGPGPGGGGG",
  "...gGGGPGPGPGGGg.",
  ".....ggggggggg...",
];
const swap = (rows, map) => rows.map((r, i) => map[i - 1] ?? r);
const BLINK = swap(HEAD, { 6: ".HHGGgPPPGGmmPPG.", 7: ".HHGGGPbbGNNNNbP." });
// the bellow: the jaw dropped, the mouth wide on the tusks, the eyes flaring
const ROAR = swap(HEAD, { 6: ".HHGGgPYYGGmmYYG.", 7: ".HHGGGPYEGNNNNEP.", 11: "..hGGGTTXXXXXXTTG", 12: "..gGGGTTXXXXXXTTG", 13: "..gGGGGPllllllGGG", 14: "..gGGGGPGPGPGGGGG", 15: "...ggGGGGGGGGGgg." });
const LEG = {
  G: { m: SKIN }, g: { m: SKIN, bias: -1 }, b: { m: SKIN, fix: 0 }, Y: { m: EYE }, E: { m: GLINT },
  N: { m: NOSE, fix: 3 }, L: { m: NOSE, fix: 4 }, m: { m: NOSE, fix: 2 }, n: { m: NOSE, fix: 0 }, l: { m: SKIN, fix: 3 }, T: { m: FANG, fix: 3 }, X: { m: MOUTH },
  H: { m: HAIR }, h: { m: HAIR, bias: -1 }, P: { m: PAINT, fix: 2 },
  I: { m: IRON }, i: { m: IRON, bias: -1 }, r: { m: IRON_D, fix: 1 }, R: { m: RIVET, fix: 4 },
};

// KS: the warlord over the troll. Everything below is in the troll's units; `scl` multiplies every coordinate and
// radius by KS as it is drawn (1-px lines and dots stay 1 px), so the shapes rasterise crisp at the bigger size.
// The stamped head is placed at the scaled point and drawn at its own pixel size (a small head on a huge body).
const KS = 1.25;
const SC = {
  capsule: (a) => { for (const i of [0, 1, 2, 3, 4, 5]) a[i] *= KS; },
  ellipse: (a) => { for (const i of [0, 1, 2, 3]) a[i] *= KS; },
  line: (a) => { for (const i of [0, 1, 2, 3]) a[i] *= KS; },
  toneLine: (a) => { for (const i of [0, 1, 2, 3]) a[i] *= KS; },
  rect: (a) => { for (const i of [0, 1, 2, 3]) a[i] *= KS; },
  dot: (a) => { a[0] *= KS; a[1] *= KS; },
  poly: (a) => { a[0] = a[0].map((q) => [q[0] * KS, q[1] * KS]); },
  limb: (a) => { a[0] = a[0].map((q) => [q[0] * KS, q[1] * KS]); a[1] = a[1].map((r) => r * KS); },
};
const scl = (px) => new Proxy(px, { get(t, k) { const f = t[k]; if (typeof f !== "function") return f; const sc = SC[k]; return sc ? (...a) => { sc(a); return f.apply(t, a); } : f.bind(t); } });

export const BOX = { w: 232, h: 180, ox: 100, oy: 160 };
export const BONES = scaled(HUMAN, 1.5, { thigh: 9.5, shin: 9, ankle: 3, spine: 34, neck: 0, upper: 21, fore: 21, shN: -12, shF: 11, hipN: -5.5, hipF: 5.5 });

const cl = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// THE FLAIL. The haft is locked to the fist (the troll's grip: forearm direction + GRIP + a small wrist); HL from the
// fist to the ring the chain hangs from. The chain is LC long and the boulder BR round. Angles: 0 = straight up,
// PI/2 = level before him, minus = behind him. Slack (taut 0) the boulder hangs at HANG, behind and below the ring;
// taut, it flies out at the posed angle `fl`. It never sinks into the road: asked to, it lies ON it, sliding round
// the ring on the side it was going (that is how it drags on the march and how it lands). While `wk` > 0 it whirls
// round over his head on a flat circle (`whirl`, the angle round that circle; front half sin > 0).
const HL = 11, LC = 20, BR = 8.6, GRIP = -1.2, HANG = -2.2, REST_GRIP = 0.4;
export const MUST = [["nearArm", "notOver", "eyes"]];
const haftOf = (sk) => {
  const a = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])) + REST_GRIP + (GRIP - REST_GRIP) * cl((sk.p.aN[0] - 0.05) / 0.4, 0, 1) + cl(sk.p.wrist || 0, -0.35, 0.35), h = sk.hdN;
  const d = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
  return (f, s = 0) => [h[0] + d[0] * f + n[0] * s, h[1] + d[1] * f + n[1] * s];
};
const ballOf = (sk) => {
  const p = sk.p, T = haftOf(sk)(HL + 0.8), t = cl(p.taut || 0, 0, 1);
  let b = HANG + ((p.fl ?? HANG) - HANG) * t;
  const floor = -BR - 0.4;
  if (T[1] - Math.cos(b) * LC > floor) { const c = (T[1] - floor) / LC; if (c > -1 && c < 1) b = (Math.sin(b) >= 0 ? 1 : -1) * Math.acos(c); }
  let B = [T[0] + Math.sin(b) * LC, T[1] - Math.cos(b) * LC], front = null;
  const wk = cl(p.wk || 0, 0, 1);
  if (wk > 0) {
    const w = p.whirl || 0, W = [T[0] + Math.cos(w) * LC, T[1] + 1.5 + Math.sin(w) * 4.6];
    B = mix(B, W, wk); front = Math.sin(w) > 0;
  }
  return { T, B, b, t, wk, front };
};

export const draw = (px0, { sk, lag1, lag2 }) => {
  const px = scl(px0);
  const { p, P, C, N, sN, sF, eN, hdN, hN, hF, kN, kF, anN, anF, B } = sk;
  const vx = cl(N[0] - lag1.N[0], -3, 3), vy = cl(N[1] - lag1.N[1], -3, 3);
  const vx2 = cl(lag1.N[0] - lag2.N[0], -3, 3), vy2 = cl(lag1.N[1] - lag2.N[1], -3, 3);
  const bx = cl(P[0] - lag1.P[0], -2, 2), bx2 = cl(lag1.P[0] - lag2.P[0], -2, 2);
  const K = haftOf(sk), g2 = p.grip2 || 0, FL = ballOf(sk);
  // where the boulder goes in depth: behind his body when it hangs or drags behind him, over his head's depth only on
  // the near half of the whirl, otherwise before him (between the trunk and the near arm, as the troll's club)
  const ballZ = FL.wk > 0.5 ? (FL.front ? 8.6 : 5.5) : FL.B[0] < Math.min(hdN[0] - 5, C[0] - 2) && FL.B[1] > N[1] - 4 ? 1.5 : 8.12;

  // the far arm, a tone down: it hangs to the knee, or reaches across to the haft (both hands on it)
  const tgt = mix(sk.hdF, K(5, 0), g2), fa = ik(sF[0], sF[1], tgt[0], tgt[1], B.upper, B.fore, 1), eF = fa.mid, hdF = fa.end;
  const fz = 1;
  const BID = px.body(1);
  px.limb([[sF[0], sF[1] + 1], eF, hdF], [6, 4.9, 5.4], SKIN, fz, { bias: -1 });
  px.ellipse(hdF[0], hdF[1] + 0.4, 5, 4.6, SKIN, g2 > 0.5 ? 8.25 : fz + 0.1, { bias: -1 });
  px.body(0);
  // a riveted bracer on the far forearm
  px.part();
  px.capsule(...mix(eF, hdF, 0.42), 5.4, ...mix(eF, hdF, 0.82), 5.6, IRON, fz + 0.05, { bias: -1 });
  for (const k of [0.5, 0.74]) px.dot(...mix(eF, hdF, k), RIVET, fz + 0.06, { fix: 3 });

  // short bowed legs, big flat feet with pale nails; an iron plate strapped over the near knee
  px.body(1);
  for (const [hp, kn, an, z, b] of [[hF, kF, anF, 2, -1], [hN, kN, anN, 3, 0]]) {
    px.limb([hp, kn, an], [6.2, 4.9, 4], SKIN, z, { bias: b });
    px.capsule(an[0] - 2.4, an[1] + 0.6, 2.9, an[0] + 8, an[1] + 1.3, 2.2, SKIN, z + 0.03, { bias: b, weld: 2 });
    for (const x of [5.4, 7.6, 9.6]) px.dot(an[0] + x, an[1] + 2.2, NAIL, z + 0.04, { fix: b ? 2 : 3 });
  }
  px.body(0);
  px.part();
  px.ellipse(kN[0] + 1.6, kN[1] - 0.4, 4.6, 4.2, IRON, 3.05, { vb: 0.2 });
  px.dot(kN[0] + 1.6, kN[1] - 0.4, RIVET, 3.06, { fix: 4 });
  px.dot(kN[0] + 0.4, kN[1] + 1.6, RUST, 3.06, { fix: 1 });

  // the dragon-hide kilt, red scale, the ragged hem a beat behind
  // the hem spans both knees (whatever the stride) and hangs over their tops, so the legs come out from UNDER it
  const kh = Math.max(P[1] + 8, Math.max(kN[1], kF[1]) - 1.2), kf = Math.max(P[0] + 11, Math.max(kN[0], kF[0]) + 6.5) - bx * 1.4 - bx2 * 0.8,
    kb = Math.min(P[0] - 11, Math.min(kN[0], kF[0]) - 6.5) - bx * 1.8 - bx2 * 1.2, km = (t) => kb + (kf - kb) * t;
  px.part(); const kiltId = px._pid;
  px.poly([[P[0] - 11.6, P[1] - 2], [P[0] + 11.8, P[1] - 2], [kf, kh - 1.6], [km(0.88), kh + 1.2], [km(0.76), kh - 1], [km(0.6), kh + 2], [km(0.46), kh - 0.4], [km(0.3), kh + 1.6], [km(0.14), kh - 0.6], [kb, kh - 2.4]], HIDE_R, 3.6, { round: 0.85, cast: 1 });
  px.toneLine(P[0] + 3, P[1] + 1, km(0.64), kh - 1, -1, kiltId);
  px.toneLine(P[0] - 4, P[1] + 1, km(0.28), kh - 1.4, -1, kiltId);
  px.toneLine(P[0] + 7, P[1] + 0.4, km(0.86), kh - 1.6, -1, kiltId);
  for (const [x, y] of [[-6, 2.4], [-2, 3.6], [2, 2.6], [6, 3.8], [-4, 5.6], [4, 5.4]]) px.dot(P[0] + x, P[1] + y, HIDE_R, 3.62, { fix: 3 });

  // the trunk: a slab of chest under a hump of back, the far shoulder showing past the head
  px.body(1);
  px.ellipse(sF[0] - 2, sF[1] + 1.6, 8, 7.4, SKIN, 3.9, { bias: -1, weld: 3 });
  const bodyId = BID;
  px.poly([[C[0] - 15, C[1] + 2], [C[0] - 10, C[1] - 4.6], [C[0] + 7, C[1] - 4.6], [C[0] + 14, C[1] + 1], [C[0] + 15.6, C[1] + 9], [mix(C, P, 0.5)[0] + 15, mix(C, P, 0.5)[1]],
    [P[0] + 12.6, P[1] - 6], [P[0] + 10.6, P[1] + 0.6], [P[0] - 10.4, P[1] + 0.6], [P[0] - 12.4, P[1] - 8], [mix(C, P, 0.5)[0] - 14.6, mix(C, P, 0.5)[1]], [C[0] - 16, C[1] + 9]], SKIN, 4, { round: 0.92 });
  px.ellipse(C[0] - 4.6, C[1] - 2.4, 11.4, 7, SKIN, 4, { weld: 4 });
  px.toneLine(C[0] + 3, C[1] + 12.6, C[0] + 14, C[1] + 11.6, -1, bodyId);
  const bl = mix(C, P, 0.7);
  px.ellipse(bl[0] + 4.6, bl[1] + 0.6, 11.6, 9.6, BELLY, 4.05, { wrap: true });
  px.body(0);

  // the belly plate: one crude sheet beaten round the gut, riveted at its rim, rust at the edge, three red claw-strokes
  px.part(); const plId = px._pid;
  px.poly([[bl[0] - 4.6, bl[1] - 7.2], [bl[0] + 9, bl[1] - 8], [bl[0] + 14.6, bl[1] - 2], [bl[0] + 14, bl[1] + 5.4], [bl[0] + 8, bl[1] + 9.4], [bl[0] - 2, bl[1] + 9], [bl[0] - 6, bl[1] + 3]], IRON, 4.07, { round: 0.7, wrap: true, cast: 1 });
  px.toneLine(bl[0] - 3, bl[1] + 7.6, bl[0] + 10, bl[1] + 7.8, -1, plId);
  for (const [x, y] of [[-3.4, -5.4], [3, -6.4], [9, -6.6], [13, -1.6], [12.6, 4.4], [7.4, 7.8], [0, 7.6], [-4.6, 2.4]]) px.dot(bl[0] + x, bl[1] + y, RIVET, 4.08, { fix: 4 });
  for (const [x, y] of [[13.4, 1.4], [12.4, 5.8], [-5, 4.4], [10.4, -6.4]]) px.dot(bl[0] + x, bl[1] + y, RUST, 4.08, { fix: 1 });
  for (let i = 0; i < 3; i++) px.line(bl[0] + 1 + i * 3.4, bl[1] - 3.6, bl[0] + 3.4 + i * 3.4, bl[1] + 3.4, DAUB, 4.09, { noLine: true });
  // the strap that holds it, over the far shoulder and round under the near arm
  px.part();
  px.capsule(C[0] + 10, C[1] - 3, 1.4, bl[0] - 5, bl[1] - 5, 1.3, HIDE_D, 4.1);
  px.capsule(P[0] - 10.6, P[1] - 1.6, 1.2, P[0] + 10.8, P[1] - 1.4, 1.2, HIDE_D, 4.08);
  px.rect(P[0] + 2.4, P[1] - 2.6, 2.6, 2.2, IRON, 4.11, { fix: 3 });

  // the dragon's fangs on a thong across the chest
  px.part();
  const nk = [[2.4, 2.2], [4.6, 4.2], [7.2, 5.2], [9.8, 5], [12, 3.6]];
  for (let i = 0; i < nk.length; i++) px.dot(C[0] + nk[i][0], C[1] + nk[i][1], HIDE_D, 4.3, { fix: 1 });
  for (const [x, y, l] of [[4.6, 4.6, 2.2], [7.2, 5.6, 3], [9.8, 5.4, 2.2]]) px.capsule(C[0] + x, C[1] + y, 0.7, C[0] + x + 0.6, C[1] + y + l, 0.25, FANG, 4.32, { fix: 3 });

  // the head, sunk between the shoulders, in its pot helm with two dragon horns (drawn at its own pixel size)
  const hx = Math.round(N[0] * KS), hy = Math.round(N[1] * KS);
  px0.part();
  px0.stamp(p.blink ? BLINK : p.roar > 0.5 ? ROAR : HEAD, hx, hy, LEG, 6, { ax: 7, ay: 14, ball: [8.5, 8, 9, 9], cast: 1 });
  const sway = cl(vx * 1.8 + vx2 * 1.4, -3, 3.5), hop = cl(vy * 1.4 + vy2, -2.5, 2.5);
  // the dragon horns: each a tapering curve out of an iron socket on the dome, sweeping out and back, then hooking up,
  // with growth rings across it, a lit edge on the sun's side, and the last third darkening to a near-black tip
  const hornAt = (p0, p1, p2, t) => [(1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]];
  const HORNS = [
    [[hx - 4.6, hy - 9.6], [hx - 11.6, hy - 13.4], [hx - 17.4, hy - 20.6], 5.9],     // the far horn, swept back behind the dome
    [[hx + 3.4, hy - 10.4], [hx + 10.6, hy - 16.4], [hx + 4.4, hy - 25], 6.25],       // the near horn, up then hooked back
  ];
  for (const [p0, p1, p2, z] of HORNS) {
    px0.part(); const hid = px0._pid, N_ = 9;
    const pts = [], rad = [];
    for (let i = 0; i <= N_; i++) { const t = i / N_; pts.push(hornAt(p0, p1, p2, t)); rad.push(2.8 * (1 - t) + 0.45 * t); }
    for (let i = 0; i < N_; i++) {
      const t = i / N_, m = t < 0.62 ? HORN : t < 0.8 ? HORN_D : HORN_T;
      px0.capsule(...pts[i], rad[i], ...pts[i + 1], rad[i + 1], m, z, { edge: true, weld: 1 });
    }
    // the lit edge: a lighter line along the side facing the sun (up and left), stopping before the dark tip
    for (let i = 0; i < 6; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      let nx = -dy / l, ny = dx / l; if (nx + ny > 0) { nx = -nx; ny = -ny; }
      const o = Math.max(0.4, rad[i] - 0.8);
      px0.toneLine(a[0] + nx * o, a[1] + ny * o, b[0] + nx * o, b[1] + ny * o, 1, hid);
    }
    // three growth rings across the horn's lower half, darker
    for (const t of [0.2, 0.36, 0.52]) {
      const i = Math.floor(t * N_), c = hornAt(p0, p1, p2, t), d = hornAt(p0, p1, p2, t + 0.02), dx = d[0] - c[0], dy = d[1] - c[1], l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l, ny = dx / l, r = rad[i] - 0.2;
      px0.line(c[0] - nx * r, c[1] - ny * r, c[0] + nx * r, c[1] + ny * r, HORN_D, z + 0.01, { noLine: true, fix: 2 });
    }
    // the iron socket: a riveted collar where the horn is fixed to the helm
    px0.part();
    const s0 = hornAt(p0, p1, p2, 0.04);
    const sid = px0._pid;
    px0.ellipse(s0[0], s0[1] + 0.4, 3.4, 2.4, IRON, z + 0.02, {});
    px0.toneLine(s0[0] - 2.8, s0[1] - 0.6, s0[0] + 2.4, s0[1] - 1.2, 2, sid);
    px0.dot(s0[0] - 1.6, s0[1] + 0.6, RIVET, z + 0.03, { fix: 4 }); px0.dot(s0[0] + 1.6, s0[1] + 0.4, RIVET, z + 0.03, { fix: 3 });
  }
  // two lank strands down the back of the neck from under the helm, a beat behind
  px0.part();
  px0.capsule(hx - 6.6, hy - 6, 1.3, hx - 8.6 - sway * 0.7, hy - 0.6 - hop * 0.4, 0.9, HAIR, 6.15);
  px0.capsule(hx - 5.6, hy - 6.4, 1.2, hx - 9.4 - sway * 0.5, hy - 3 - hop * 0.3, 0.8, HAIR, 5.95);

  // THE FLAIL: the haft, iron-banded, a ring at its head; the chain; the boulder caged in iron with four spikes
  px.part(); const hId = px._pid;
  px.capsule(...K(-3.4), 1.9, ...K(HL - 1), 2.3, WOOD, 8.1, { edge: true });
  px.capsule(...K(HL - 2.4), 2.7, ...K(HL), 2.6, IRON, 8.11, { edge: true });
  px.capsule(...K(1.6), 2.2, ...K(3), 2.2, IRON, 8.11, { edge: true });
  px.toneLine(...K(3.6, -0.9), ...K(8, -1.2), -1, hId);
  px.ellipse(...K(HL + 0.8), 1.3, 1.3, IRON_D, 8.12, {});
  const { T, B: BL } = FL, lz = ballZ;
  const sag = Math.max((1 - Math.max(FL.t, FL.wk)) * 2.2, p.sag || 0), mid = [(T[0] + BL[0]) / 2, (T[1] + BL[1]) / 2 + sag], q = (u) => [
    (1 - u) * (1 - u) * T[0] + 2 * u * (1 - u) * mid[0] + u * u * BL[0], (1 - u) * (1 - u) * T[1] + 2 * u * (1 - u) * mid[1] + u * u * BL[1]];
  const nL = 8;
  for (let i = 0; i < nL; i++) {
    px.part();
    const a = q(i / nL), b = q((i + 0.85) / nL);
    px.capsule(...a, 0.75, ...b, 0.75, i % 2 ? IRON_D : IRON, i === 0 ? 8.12 : lz - 0.02, { edge: true });
  }
  // the boulder: two lumps of grey stone, the cage's bands turning as it rolls or flies
  const rot = (p.roll || 0) + FL.b * 0.6, U = (k, r) => [BL[0] + Math.sin(rot + k) * r, BL[1] - Math.cos(rot + k) * r];
  px.part(); const bId = px._pid;
  px.ellipse(BL[0], BL[1], BR, BR * 0.94, STONE, lz, { cast: 1 });
  px.ellipse(BL[0] - 1.6, BL[1] - 1.8, BR * 0.6, BR * 0.5, STONE, lz + 0.001, { weld: 1 });
  px.toneLine(...U(2.4, 3.4), ...U(3.4, 3.6), -1, bId);
  px.dot(...U(4.2, 2.2), STONE_D, lz + 0.002, { fix: 1 });
  for (const k of [0, Math.PI / 2]) {
    px.part();
    px.capsule(...U(k, BR + 0.2), 0.8, ...U(k + Math.PI, BR + 0.2), 0.8, IRON, lz + 0.01, {});
  }
  for (let i = 0; i < 4; i++) {
    const k = i * Math.PI / 2 + Math.PI / 4;
    px.part();
    px.capsule(...U(k, BR - 0.6), 1.2, ...U(k, BR + 2.6), 0.35, i % 2 ? IRON_D : RIVET, lz + (Math.cos(rot + k) > -0.2 ? 0.02 : -0.02), { edge: true });
  }
  px.dot(...U(0, BR - 0.2), RIVET, lz + 0.011, { fix: 4 });
  px.dot(...U(Math.PI / 2, BR - 0.2), RUST, lz + 0.011, { fix: 1 });

  // the near arm over it all: a boulder of shoulder under a great riveted pauldron with two spikes, war paint
  // striped down the arm, a bracer, a fist like a ham (hauled up the front to beside the back of his head; never behind it)
  px.body(1); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 2], eN, hdN], [6.6, 5.3, 6], SKIN, 7.9, { weld: 4, weldRoot: 9 });
  px.ellipse(sN[0] - 0.6, sN[1] + 0.4, 9.2, 8, SKIN, 8, { weld: 5 });
  px.ellipse(hdN[0], hdN[1] + 0.4, 5.4, 5, SKIN, 8.3, { weld: 3 });
  px.dot(hdN[0] + 2.4, hdN[1] - 1, SKIN, 8.31, { fix: 1 }); px.dot(hdN[0] + 3, hdN[1] + 1.4, SKIN, 8.31, { fix: 1 });
  px.body(0);
  // the paint: three red bars round the upper arm
  const ua = [eN[0] - sN[0], eN[1] - sN[1]], ul = Math.hypot(...ua) || 1, un = [-ua[1] / ul, ua[0] / ul];
  for (const k of [0.7, 0.86]) { const c = mix(sN, eN, k); px.capsule(c[0] - un[0] * 4.6, c[1] - un[1] * 4.6, 0.55, c[0] + un[0] * 4.6, c[1] + un[1] * 4.6, 0.55, DAUB, 7.95, { noLine: true }); }
  // the bracer
  px.part();
  px.capsule(...mix(eN, hdN, 0.4), 5.8, ...mix(eN, hdN, 0.78), 6, IRON, 8.2, {});
  for (const k of [0.48, 0.7]) px.dot(...mix(eN, hdN, k), RIVET, 8.21, { fix: 4 });
  px.dot(...mix(eN, hdN, 0.6), RUST, 8.21, { fix: 1 });
  // the pauldron: one beaten dome over the shoulder, a lip of rivets, rust where it was hammered, two spikes up
  px.part(); const paId = px._pid;
  px.ellipse(sN[0] - 0.8, sN[1] - 0.2, 9.4, 7.4, IRON, 8.05, { cast: 2 });
  px.toneLine(sN[0] - 8.6, sN[1] + 4.4, sN[0] + 7.6, sN[1] + 4.6, -1, paId);
  px.toneLine(sN[0] - 5.4, sN[1] - 5.4, sN[0] + 1.4, sN[1] - 7, 1, paId);
  px.toneLine(sN[0] - 8, sN[1] - 3.2, sN[0] + 4.6, sN[1] - 7.4, 2, paId);
  for (const x of [-7.6, -4, -0.4, 3.2, 6.8]) px.dot(sN[0] + x, sN[1] + 5.6 - Math.abs(x) * 0.12, RIVET, 8.06, { fix: 4 });
  for (const [x, y] of [[5.6, -2.4], [-6.4, 1.4], [2, 2.6]]) px.dot(sN[0] + x, sN[1] + y, RUST, 8.06, { fix: 1 });
  for (const [x, y, ex, ey] of [[-5, -5.4, -8.4, -12.4], [0.4, -7, -1.4, -14.4]]) {
    px.part();
    px.capsule(sN[0] + x, sN[1] + y, 1.9, sN[0] + ex, sN[1] + ey, 0.4, IRON, 8.04, { edge: true });
  }
  px.tag(null);

  return { head: BL };
};

// the blows' effects: a crescent behind the boulder on its fast frame (both clips), and the ground it broke
const T0 = 7 / 15, HIT = 8 / 15;                 // attack: the cocked frame, the frame it lands on (of 16)
const ST0 = 12 / 21, SHIT = 13 / 21;            // special: the cocked frame and the landing (of 22)
export const fx = (px0, F, info, clip) => {
  if (clip !== "attack" && clip !== "special") return;
  const px = scl(px0), big = clip === "special", t0 = big ? ST0 : T0, hit = big ? SHIT : HIT, { ph } = F;
  // the whirl: a short streak trailing the boulder round its circle over his head
  if (big && (F.sk.p.wk || 0) > 0.6) {
    const { T } = ballOf(F.sk), w = F.sk.p.whirl || 0;
    for (let i = 1; i <= 7; i++) {
      const a = w - i * 0.16, k = 1 - i / 8;
      if (Math.sin(a) < 0.15) continue;          // the far half is behind his head: no streak drawn over it
      px.ellipse(T[0] + Math.cos(a) * LC, T[1] + 1.5 + Math.sin(a) * 4.6, BR * 0.8 * k + 0.6, BR * 0.55 * k + 0.5, i < 3 ? SMEAR1 : SMEAR2, 19 - i * 0.1, { noLine: true });
    }
  }
  if (ph > hit - 0.01 && ph < hit + 0.02) {
    // the boulder's arc over the top, read from the skeleton between the cocked frame and the landing
    const pts = [], n = 12;
    for (let i = 0; i <= n; i++) { const u = 1 - 0.85 * (i / n); pts.push(ballOf(F.at(t0 + (hit - t0) * Math.cbrt(u))).B); }
    for (let i = 1; i + 1 < pts.length; i++) {
      const t = i / (pts.length - 1), r = BR * (1 - t * 0.7);
      px.capsule(...pts[i], r, ...pts[i + 1], r * 0.92, t < 0.35 ? SMEAR1 : SMEAR2, 20 - t, { noLine: true });
    }
  }
  const len = big ? 0.42 : 0.3;
  if (ph >= hit - 0.005 && ph < hit + len) {
    const t = (ph - hit) / len, [x] = ballOf(F.at(hit)).B, y = -1;
    // clods, stones and turf thrown up and out
    const nc = big ? 14 : 8;
    for (let i = 0; i < nc; i++) {
      const dir = (i - (nc - 1) / 2) * (big ? 0.24 : 0.34) + 0.1, sp = (big ? 9 : 7) + ((i * 37) % 5) * 2.2;
      const cx = x + Math.sin(dir) * sp * t * (big ? 1.8 : 1.3), cy = Math.min(0, y - Math.cos(dir) * sp * t * 2.6 + 26 * t * t);
      if (i % 3 === 0) px.rect(cx, cy, 2, 2, CLOD, 20, {}); else px.dot(cx, cy, i % 3 === 1 ? (big && i % 2 ? PEBBLE : CLOD) : TURF, 20, { noLine: i % 2 === 0 });
    }
    if (!big) {
      if (t < 0.8) {
        const r = 2.4 + 3 * Math.sqrt(t);
        for (const [s, k] of [[-1, 1], [1, 1], [-1, 0.5], [1, 0.5]]) {
          const dx = s * (3 + 10 * Math.sqrt(t)) * k, rr = r * (k < 1 ? 0.8 : 1) * (t > 0.45 ? 0.7 : 1);
          px.ellipse(x + dx, -1.2 - rr * 0.4 - t * 3 * k, rr * 1.5, rr * 0.75, k < 1 || t > 0.45 ? DUST2 : DUST, 19.5 + k, { noLine: true });
        }
      }
      return;
    }
    // THE SLAM: cracks run out through the road from where it landed, then a ring of dust rolls out flat along it
    const cr = Math.min(1, t * 4), fade = t > 0.7;
    if (!fade) for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3, L = (9 + ((i * 7) % 4) * 3) * cr, ex = x + Math.cos(a) * L, ey = -0.6 + Math.sin(a) * L * 0.3;
      const mx = x + Math.cos(a + 0.25) * L * 0.5, my = -0.6 + Math.sin(a + 0.25) * L * 0.15;
      px.line(x, -0.6, mx, my, CRACK, 18, { noLine: true }); px.line(mx, my, ex, ey, CRACK, 18, { noLine: true });
    }
    if (t > 0.05 && t < 0.92) {
      const R = 10 + 33 * Math.sqrt(t), n = 22, pr = 3.8 * (1 - t * 0.55);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU, near = Math.sin(a) > 0, cx = x + Math.cos(a) * R, cy = -1 + Math.sin(a) * R * 0.32 - pr * 0.5;
        const rr = pr * (near ? 1 : 0.7) * (1 + ((i * 5) % 3) * 0.15);
        px.ellipse(cx, cy, rr * 1.4, rr * 0.8, near && t < 0.5 ? DUST : DUST2, near ? 19.6 : 19.2, { noLine: true });
      }
      // the puff at the heart of it, rising and thinning
      if (t < 0.6) { const r = 3 + 5 * t; px.ellipse(x - 2, -2 * BR - 3 - r * 0.6 - t * 8, r * 1.3, r * 0.8, t < 0.3 ? DUST : DUST2, 19.8, { noLine: true }); }
    }
  }
};

const GUARD = { rx: -3, drop: 2, lean: 0.3, twist: 0, hx: 7, hy: 0, rise: 0, aN: [-0.08, 0.97, 0], aF: [0.2, 0.95, 0], fN: [-6, 0], fF: [6.5, 0], grip2: 0, roar: 0, nb: 0, fl: HANG, taut: 0, wk: 0, whirl: 0, roll: 0, sag: 0 };
const shake = (p, ph, from, to, amp) => { if (ph > from + 0.01 && ph < to) { const k = (to - ph) / (to - from), s = Math.sin(ph * 140); p.hx += s * amp * k; p.twist += s * 0.35 * k; p.rx += Math.cos(ph * 170) * amp * 0.5 * k; p.drop += Math.abs(s) * amp * 0.4 * k; } return p; };
export const CLIPS = {
  idle: {
    n: 8, ms: 2600, loop: true, lag: 0.1,
    pose: (ph) => {
      const b = Math.sin(ph * TAU), u = 0.5 + 0.5 * b, s = Math.sin(ph * TAU - 1.2), tilt = ph >= 0.5 && ph < 0.76 ? 1 : 0;
      return {
        ...GUARD, rise: 2 * u, rx: -3 + 0.8 * s, hx: 7 + tilt, hy: 0.6 * (1 - u) + tilt, lean: 0.3 - 0.02 * b,
        aN: [-0.08 - 0.012 * b, 0.97 - 0.02 * u, 0], aF: [0.2 + 0.03 * s, 0.95, 0], blink: ph >= 0.1 && ph < 0.2 ? 1 : 0,
      };
    },
  },
  walk: {
    n: 8, ms: 1250, loop: true, lag: 0.09,
    pose: (ph) => {
      const w = walkPose(ph, { stride: 5.5, lift: 2.4, swing: 0.24, bob: 2.6, lean: 0.26 }), a = Math.cos(ph * TAU), c2 = Math.cos(ph * TAU * 2);
      return {
        ...GUARD, ...w, rx: -3, drop: w.drop + 1.6, lean: 0.3 - 0.05 * c2, twist: -a * 1.6, hx: 7, hy: 0.8 * (0.5 + 0.5 * c2), rise: 0,
        aN: [-0.1 - a * 0.1, 0.96, 0], aF: [0.1 + a * 0.3, 0.95, 0], roll: ph * TAU,
      };
    },
  },
  attack: {
    n: 16, ms: 1250, loop: false, lag: 0.05,
    // the troll's haul: the arm comes up the front to over his head (the boulder swinging up and hanging behind his
    // back), a held beat, then one whip: the chain snaps taut and the boulder comes over the top onto the foe
    pose: (ph) => shake(sampleKeys([
      { t: 0, p: GUARD },
      { t: 0.12, e: "io", p: { ...GUARD, rx: -2, drop: 4, lean: 0.38, aN: [0.3, 0.9, 0], aF: [0.5, 0.8, 0], fl: 1.0, taut: 0.35 } },
      { t: 0.24, e: "io", p: { ...GUARD, rx: -4.4, drop: 2.2, lean: 0.12, twist: -0.4, aN: [1.7, 0.6, 0], aF: [1.2, 0.7, 0], fl: -0.25, taut: 0.85 } },
      { t: 0.36, e: "out", p: { ...GUARD, rx: -4.6, drop: 0.8, rise: 2, lean: 0.06, twist: -0.6, hx: 6, hy: -1, aN: [3.2, 0.5, 0], fF: [6, 3], fl: -0.8, taut: 0.8 } },
      { t: T0, e: "io", p: { ...GUARD, rx: -4.6, drop: 1.6, rise: 1.6, lean: 0.24, twist: -0.8, hx: 5.6, hy: -1.4, aN: [3.3, 0.5, 0], fF: [6.4, 4.4], fl: -2.4, taut: 0.7, sag: 3.8, roar: 1 } },
      { t: HIT, e: "in3", p: { ...GUARD, rx: 2, drop: 4.4, lean: 0.4, twist: 1.5, hx: 8, hy: 1.6, aN: [0.3, 0.76, 0], fF: [11, 0], fl: 2.3, taut: 1, roar: 1 } },
      { t: 0.64, e: "out", p: { ...GUARD, rx: 2.6, drop: 5.4, lean: 0.44, twist: 1.6, hx: 8.4, hy: 2.2, aN: [0.36, 0.72, 0], fF: [11, 0], fl: 2.5, taut: 1, roar: 1 } },
      { t: 0.76, e: "io", p: { ...GUARD, rx: 2.2, drop: 4.6, lean: 0.4, twist: 1.5, hx: 8, hy: 1.8, aN: [0.3, 0.76, 0], fF: [11, 0], fl: 2.4, taut: 0.7 } },
      // he straightens and hauls it back: the chain goes slack and the boulder drags back to its place behind him
      { t: 0.9, e: "io", p: { ...GUARD, rx: -1, drop: 2.6, lean: 0.34, twist: 0.4, hy: 0.6, aN: [0.1, 0.62, 0], fF: [8.4, 0.8], fl: 0.4, taut: 0.2 } },
      { t: 1, e: "out", p: { ...GUARD } },
    ], ph), ph, HIT, 0.8, 0.8),
  },
  special: {
    n: 22, ms: 2000, loop: false, lag: 0.05,
    // THE GROUND SLAM: both hands raise the haft straight up and whirl the boulder twice round over his head (the
    // flat circle: behind the helm on its far half, before it on the near), then cock it back with a held bellow,
    // and bring it down on the road before him. Everything shakes; he sinks behind it, then drags it home.
    pose: (ph) => shake(sampleKeys([
      { t: 0, p: GUARD },
      { t: 0.08, e: "io", p: { ...GUARD, rx: -2, drop: 4.4, lean: 0.4, aN: [0.4, 0.9, 0], aF: [0.6, 0.8, 0], grip2: 0.6, fl: 1.0, taut: 0.35 } },
      { t: 0.2, e: "out", p: { ...GUARD, rx: -3, drop: 1, rise: 1.6, lean: 0.05, hx: 6.6, hy: -0.6, aN: [2.5, 0.8, 0], grip2: 1, fl: 2.2, taut: 0.5 } },
      { t: 0.26, e: "io", p: { ...GUARD, rx: -2.6, drop: 3, rise: 0.6, lean: 0.42, hx: 7.2, hy: 0.2, aN: [2.7, 0.6, 0], grip2: 1, wk: 1, whirl: 0, wrist: 0.35 } },
      { t: 0.5, e: "lin", p: { ...GUARD, rx: -2.6, drop: 3, rise: 0.8, lean: 0.4, hx: 7.2, hy: 0.2, aN: [2.7, 0.6, 0], grip2: 1, wk: 1, whirl: 3 * Math.PI, wrist: 0.35, roar: 1 } },
      // cocked back, the chain taut behind him, a held bellow: the top of it
      { t: ST0, e: "io", p: { ...GUARD, rx: -4.6, drop: 2, rise: 1.4, lean: 0.26, twist: -0.8, hx: 6, hy: -1, aN: [3.3, 0.5, 0], fF: [6.4, 4.4], grip2: 1, fl: -1.9, taut: 1, sag: 3.8, roar: 1 } },
      { t: SHIT, e: "in3", p: { ...GUARD, rx: 3, drop: 6, lean: 0.48, twist: 1.6, hx: 8.4, hy: 2, aN: [0.42, 0.8, 0], fF: [12, 0], grip2: 1, fl: 2.4, taut: 1, roar: 1 } },
      { t: 0.72, e: "out", p: { ...GUARD, rx: 3.4, drop: 7, lean: 0.5, twist: 1.7, hx: 8.8, hy: 2.6, aN: [0.46, 0.76, 0], fF: [12, 0], grip2: 1, fl: 2.5, taut: 1, roar: 1 } },
      { t: 0.84, e: "io", p: { ...GUARD, rx: 2.6, drop: 5.6, lean: 0.44, twist: 1.5, hx: 8.2, hy: 2, aN: [0.4, 0.8, 0], fF: [12, 0], grip2: 0.6, fl: 2.4, taut: 0.8 } },
      { t: 0.94, e: "io", p: { ...GUARD, rx: -1, drop: 2.8, lean: 0.34, twist: 0.4, hy: 0.6, aN: [0.1, 0.66, 0], fF: [8.4, 0.8], fl: 0.6, taut: 0.2 } },
      { t: 1, e: "out", p: { ...GUARD } },
    ], ph), ph, SHIT, 0.86, 1.4),
  },
};
