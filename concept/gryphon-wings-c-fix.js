// ============ CONCEPT, wing option C WITH FABLE'S FIX (art/briefs/gryphon-wings-fix.md): a drawn key at the
// upstroke's level moment (2.5), the wing's face snapping instead of passing through edge-on, a fan that never
// closes past 0.6, three committed tone bands and a pale wing-bar. ============
// ============ CONCEPT, wing option C: "bold fingered wing" (art/briefs/gryphon-wings.md) ============
// A copy of src/render/pix/fig-gryphon.js with ONLY its wings redrawn (and the BOX grown for them). The wing
// is built feather by feather on a three-bone arm (shoulder, elbow, wrist, hand): six long separate primaries
// fanned off the hand with sky between them, a band of squared secondaries and tertials off the arm, a row of
// greater coverts and a row of lesser coverts over their roots, and a pale feathered leading edge (no steel on
// the wing). The fan SPREADS on the downstroke and CLOSES on the upstroke (`sg`, the wing's plane turning
// through edge-on), the feather tips bend a beat late. Nothing here is in the game.
// ============ FIGURE: the Gryphon Knight (game type `gryphon`) and its empty mount (`gryphonMount`) ============
// The Iron Kingdom's air cavalry: an armoured war-gryphon with an eagle's head (cream, a hooked
// golden beak, a fierce gold eye under a steel brow plate with a spike), a steel crinet down the
// neck and a steel peytral over the feathered brown breast studded in brass; a lion's tawny barrel
// and haunch under a steel crupper plate, lion's hind legs trailing, eagle's forelegs with golden
// talons, a lion's tail ending in a dark tuft. Brown wings with plated leading edges and five
// primaries spread at the tips. On its back an oxblood saddle cloth (the grey tower on it) and
// the same Iron knight as the cavalier and the unseated knight (blued plate, sallet with an
// oxblood crest, oxblood surcoat), his lance carried raised, his far fist in the crinet.
// About 70 px tall with the wings raised and the lance, 40 px of body and tail behind the neck.
//   o.variant === "loose": the same beast with NO rider (the game crumbles it when the knight
//   dies: `gryphonMount`): the saddle empty, the stirrup swinging, the reins streaming from the bit.
// It does not walk: each clip's pose is a few numbers of its own (see the poses below), `walk`
// IS the wingbeat (the board plays it on a clock; `idle` is the same). Wing, tail and plume
// each ask the same beat for an EARLIER moment (lag1, lag2), which is what makes them trail.
// Clips: idle / walk (8-frame wingbeat), attack (the air strike: the beast rears on a raised wing,
// the knight sits back and draws the lance in, the downstroke drives it out level, the talons
// rake, the wings sweep back up; `hit` is the lance landing).
import { mat, flat } from "../src/render/pix/pix.js";
import { stampFace } from "../src/render/pix/bowlayers.js";
import { HUMAN, sampleKeys, ik } from "../src/render/pix/rig.js";

const TAWNY = mat("#b08850"), CREAM = mat("#e8e0cc"), MANE = mat("#8a6a3e"), WING = mat("#7a5a3c"), WINGD = mat("#4e3828"), GOLD = mat("#d8a838", { contrast: 1.2 });
const STEEL = mat("#8a90a0", { contrast: 1.3 }), STEELB = mat("#c4c8d0", { contrast: 1.3 }), IRON = mat("#6c7280", { contrast: 1.25 }), IRONK = mat("#3c4048", { contrast: 1.1 });
const OX = mat("#7a2a2c", { contrast: 1.1 }), OXK = mat("#561c20"), BRASS = mat("#c8a040", { contrast: 1.2 }), LEATHER = mat("#5a3c28"), GREY = mat("#8e94a2", { contrast: 1.2 }), CREAMC = mat("#e6dfd0");
const SKIN = mat("#e0b088"), EYEK = flat("#2a1c2c"), BROW = mat("#4a3426"), BOOT = mat("#2a2a30", { contrast: 1.2, floor: 1 });
const EYE = flat("#f0c040", { emis: true }), PUPIL = flat("#1a1016"), SMEAR = flat("#fff3d2", { emis: true, line: "#c8ccd8" }), SMEAR2 = flat("#c8d2e4", { emis: true, line: "#9aa4bc" });

export const BOX = { w: 116, h: 80, ox: 50, oy: 78 };
export const BONES = HUMAN;                  // unused: a flier poses itself

const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

// ---- the eagle's head, facing +x: C cream (c a tone down), P the steel brow plate (p its dark
// underside), E the gold eye (e the pupil), B the golden beak (b its mouth line, k the hooked tip) ----
const HEAD = [
  ".....CCCC..........",
  "...CCCCCCCPP.......",
  "..CCCCCCPPPPPP.....",
  ".CCCCCCCPPPPPPP....",
  ".CCCCCCCpEEpBBBB...",
  "CCCCCCCCCEeEBBBBBB.",
  "CCCCCCCCCCcBBBBBBBB",
  ".cCCCCCCCCcBBbbBBBB",
  ".ccCCCCCCCcBBBBBBBk",
  "..cccCCCCCcBBBBBBk.",
  "....ccccccBBBBBk...",
  "..........BBBk.....",
  "...........kk......",
];
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const CRY = swap(HEAD, { 8: ".ccCCCCCCCcBBbbbbbbk", 9: "..cccCCCCCcBBBBBBBBk", 10: "....ccccccBBBBBBk..." });
const BLINKH = swap(HEAD, { 5: "CCCCCCCCCCCpppBBBBBB.", 4: ".CCCCCCCpppppBBBB..." });
const HLEG = {
  C: { m: CREAM }, c: { m: CREAM, bias: -1 }, P: { m: STEEL }, p: { m: STEEL, fix: 0 }, E: { m: EYE }, e: { m: PUPIL }, B: { m: GOLD }, b: { m: GOLD, fix: 0 }, k: { m: GOLD, fix: 1 },
};

// ---- THE WING (option C) ------------------------------------------------------------------------
// The arm's four keys, relative to the shoulder: 0 high, 1 thrown up and forward (spread), 2 low and
// forward (spread), 3 swept back and rising (half folded). E elbow, W wrist; HK the hand's bearing (deg,
// screen: -90 up, 0 forward, 90 down), which turns once round a beat.
const AK = [
  { E: [-4, -8], W: [-7, -17] },
  { E: [-2, -7.5], W: [5, -13] },
  { E: [-1, 2.5], W: [5, 3] },
  { E: [-6, -2], W: [-2, 3] },            // 2.5: the upstroke's level moment, folded and draped on the flank
  { E: [-7, -3], W: [-9, -10] },
].map((k) => [...k.E, ...k.W]);
const HK = [-100, -62, 48, 120, 190];
const KX = [0, 1, 2, 2.5, 3, 4], KU = [0, 1, 2, 3, 4, 5], NK = 5;   // wp knots -> key index
const PRIM = WINGD, SECM = WINGD, COVM = WING, MARG = mat("#b89868"), COVL = MARG;
const DEG = Math.PI / 180;
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
const pw = (X, Y, u) => { for (let i = 1; i < X.length; i++) if (u <= X[i]) { const t = (u - X[i - 1]) / ((X[i] - X[i - 1]) || 1); return Y[i - 1] + (Y[i] - Y[i - 1]) * t; } return Y[Y.length - 1]; };
// the beat is not even: the downstroke snaps through the level (the wing is never caught edge-on going down)
const WX = [0, 0.5, 1, 1.5, 2, 2.5, 3, 4], WY = [0, 0.6, 1, 1.4, 2, 2.5, 3, 4];
const warp = (wp) => { const b = Math.floor(wp / 4) * 4; return b + pw(WX, WY, wp - b); };
// sg: which face of the wing we see and how open it is: +1 the wing above the back, spread; -1 below the
// belly, spread; near 0 edge-on (folded on the way back up)
const SX = [0, 1, 1.5, 1.5001, 2, 2.5, 2.75, 2.7501, 3, 4], SY = [0.9, 1, 1, -1, -1, -0.8, -0.6, 0.6, 0.6, 0.9];
const shape = (wpRaw) => {
  const wp = warp(wpRaw), b = Math.floor(wp / 4), w = wp - b * 4, u = pw(KX, KU, w), i = Math.min(NK - 1, Math.floor(u)), t = u - i;
  const k = (j) => AK[(i + j + NK) % NK];
  const f = k(0).map((_, n) => cr(k(-1)[n], k(0)[n], k(1)[n], k(2)[n], t));
  const h = (j) => { const n = i + j; return HK[(n + NK) % NK] + 360 * Math.floor(n / NK); };
  return { E: [f[0], f[1]], W: [f[2], f[3]], ha: cr(h(-1), h(0), h(1), h(2), t) + 360 * b, sg: pw(SX, SY, w) };
};
// one feather: from its root b, bearing a0 at the root bending to a1 at the tip, len long, hw half as wide;
// sq a squared end (secondaries), else a rounded point (primaries)
const PROF = [0.6, 0.95, 1, 0.9, 0.5], PROFS = [0.75, 1, 1, 1, 0.8];
const feather = (px, b, a0, a1, len, hw, m, z, o, sq) => {
  const L = [], Rr = [], pr = sq ? PROFS : PROF;
  let x = b[0], y = b[1], a = a0;
  for (let s = 0; s <= 4; s++) {
    a = a0 + (a1 - a0) * Math.pow(s / 4, 1.5);
    if (s) { x += Math.cos(a) * len / 4; y += Math.sin(a) * len / 4; }
    const nx = -Math.sin(a) * hw * pr[s], ny = Math.cos(a) * hw * pr[s];
    L.push([x + nx, y + ny]); Rr.push([x - nx, y - ny]);
  }
  const tip = [x + Math.cos(a) * hw * (sq ? 0.35 : 0.9), y + Math.sin(a) * hw * (sq ? 0.35 : 0.9)];
  px.poly([...L, tip, ...Rr.reverse()], m, z, o);
  return { b, tip: [x, y] };
};
const PL = [0.84, 0.96, 1, 0.97, 0.9, 0.8];
// one wing from its root R. zIn a number, or [root, tip]: the near wing runs from just over the barrel at
// its root to in front of the knight at its tip, by distance from the root.
const wing = (px, R, wp, wp1, wp2, zIn, far) => {
  const z = Array.isArray(zIn) ? zIn[0] : zIn, span = Array.isArray(zIn) ? 30 : 0;
  const zAt = (x, y) => (span ? zIn[0] + (zIn[1] - zIn[0]) * Math.min(1, Math.max(0, (Math.hypot(x - R[0], y - R[1]) - 4) / span)) : z);
  const zo = (off) => (span ? { zOf: (x, y) => zAt(x, y) + off } : {});
  const A = shape(wp), A2 = shape(wp2), bias = far ? -1 : 0, sc = far ? 0.9 : 1;
  const sg = A.sg, s1 = sg < 0 ? -1 : 1, ab = Math.abs(sg), sgf = s1 * Math.max(ab, 0.6);   // the fan never closes past 0.6
  const rot = far ? 10 * s1 * DEG : 0, rc = Math.cos(rot), rs = Math.sin(rot);
  const P = (v) => [R[0] + (v[0] * rc - v[1] * rs) * sc, R[1] + (v[0] * rs + v[1] * rc) * sc];
  const E = P(A.E), W = P(A.W), ha = A.ha * DEG + rot;
  const dl = cl((A2.ha - A.ha) * DEG, -0.7, 0.7);                       // the tips, a beat late
  const HT = [W[0] + Math.cos(ha) * 6 * sc, W[1] + Math.sin(ha) * 6 * sc];
  const base = { n: [-0.12, -0.3, 0.95], cast: 0, bias };
  const T = [];
  // the primaries: six fingers off the hand, the leading one on top
  for (let i = 5; i >= 0; i--) {
    const f = i / 5, b = mix(HT, W, f), a0 = ha + (10 - 95 * f) * DEG * sgf;
    px.part(); const id = px._pid;
    const r = feather(px, b, a0, a0 + dl * (0.5 + 0.5 * f), 21 * sc * PL[i] * (0.82 + 0.18 * ab) * (sg < 0 ? 0.9 : 1), 1.8 * sc, PRIM, z + 0.01 * (5 - i), { ...base, ...zo(0.01 * (5 - i)) });
    if (!far) px.toneLine(...mix(r.b, r.tip, 0.35), ...mix(r.b, r.tip, 0.9), 1, id);
    T[i] = r.tip;
  }
  // the secondaries off the forearm, the tertials off the upper arm: squared, a band
  const aF = Math.atan2(W[1] - E[1], W[0] - E[0]), aU = Math.atan2(E[1] - R[1], E[0] - R[0]), sk = 0.4 + 0.6 * ab;
  const rows = [];
  for (let j = 0; j < 4; j++) { const t = (j + 0.5) / 4; rows.push([mix(W, E, t), aF - (92 + 12 * t) * DEG * s1, (15 - 1.5 * t) * sc * sk, 0.4, j]); }
  for (let j = 0; j < 3; j++) { const t = (j + 0.4) / 3; rows.push([mix(E, R, t), aU - (104 + 14 * t) * DEG * s1, (12.5 - 3 * t) * sc * sk, 0.2, 4 + j]); }
  px.part();
  for (const [b, a0, len, lg, j] of rows) {
    feather(px, b, a0, a0 + dl * lg, len, 2 * sc, SECM, z + 0.1 + 0.005 * j, { ...base, bias: bias - (j % 2 ? 1 : 0) * 0, ...zo(0.1 + 0.005 * j) }, true);
  }
  // the greater coverts over the roots of both, a tone up, a pale wing-bar along their tips
  px.part();
  for (let i = 5; i >= 0; i--) {
    const f = i / 5, b = mix(HT, W, f), a0 = ha + (10 - 95 * f) * DEG * sgf;
    const cl2 = 7.5 * sc * (0.8 + 0.2 * ab), tb = [b[0] + Math.cos(a0) * (cl2 - 1.6), b[1] + Math.sin(a0) * (cl2 - 1.6)];
    feather(px, b, a0, a0, cl2, 1.8 * sc, COVM, z + 0.2, { ...base, ...zo(0.2 + 0.004 * (5 - i)) });
    feather(px, tb, a0, a0, 2, 1.7 * sc, MARG, z + 0.21, { ...base, noLine: true, ...zo(0.2 + 0.004 * (5 - i) + 0.002) }, true);
  }
  for (const [b, a0, len, , j] of rows) {
    const tb = [b[0] + Math.cos(a0) * (len * 0.5 - 1.4), b[1] + Math.sin(a0) * (len * 0.5 - 1.4)];
    feather(px, b, a0, a0, len * 0.5, 2 * sc, COVM, z + 0.2, { ...base, ...zo(0.22 + 0.004 * j) }, true);
    feather(px, tb, a0, a0, 2, 1.9 * sc, MARG, z + 0.21, { ...base, noLine: true, ...zo(0.22 + 0.004 * j + 0.002) }, true);
  }
  // the lesser coverts: small pale scales under the leading edge
  px.part();
  for (const [b, a0, len, , j] of rows) {
    feather(px, b, a0, a0, len * 0.27, 1.9 * sc, COVL, z + 0.3, { ...base, ...zo(0.3 + 0.004 * j) }, true);
  }
  // the leading edge: a pale feathered roll over the bone, thick at the shoulder
  px.part();
  px.limb([mix(R, E, 0.1), E, W, HT], [2.3 * sc, 2 * sc, 1.7 * sc, 1.1 * sc], MARG, zAt(...R) + 0.4, { cast: 0, bias, zb: zAt(...HT) + 0.4 });
  return { W, T };
};

// ---- the rider (the Iron knight of fig-cavalier.js, seated, lance raised) ----
const RB = { thigh: 7, shin: 6, spine: 9.4, upper: 5.5, fore: 5.3 };
const SALLET = [
  "......MMMMM.....",
  "....MMMMMMMMM...",
  "...MMWWMMMMMMM..",
  "..MMMWMMMMMMMMM.",
  "MMMMMMMMMMMMMMMM",
  "MMmmmmmmmmmmmmmm",
  "MMMMsSSbbSbbS...",
  "MMMMsSSSESSSEN..",
  "mMMMsSSSSSSSSN..",
  ".mMMBBBBBBBSS...",
  "..mMBBBBBBBBS...",
  "...mBBBBBBBB....",
];
const blink = (rows) => rows.map((r) => r.replace(/E/g, "e"));
const SLEG = {
  M: { m: IRON }, W: { m: IRON, bias: 1 }, m: { m: IRONK }, B: { m: IRON, bias: -1 }, S: { m: SKIN }, s: { m: SKIN, bias: -1 }, N: { m: SKIN, bias: 1 },
  b: { m: BROW, fix: 1 }, E: { m: EYEK }, e: { m: SKIN, fix: 0 },
};

const rider = (px, F, B, info) => {
  const p = F.sk.p, p1 = F.lag1.p;
  const H = add(B, [-3.4, -8.4 + (p.seatY ?? 0)]);
  const lean = p.lean ?? 0.1, sp = RB.spine;
  const C = [H[0] + Math.sin(lean) * sp, H[1] - Math.cos(lean) * sp];
  const N = [C[0] + Math.sin(lean) * 1.6 + 1.2 + (p.rHx ?? 0), C[1] - 1.8 + (p.rHy ?? 0)];
  const tw = p.rTwist ?? 0.2, sN = [C[0] - 2.8 + tw * 1.4, C[1] + 0.9], sF = [C[0] + 2.8 - tw * 1.4, C[1] - 0.1];
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  const vx = cl((p.bx - p1.bx) * 1.4, -2.4, 2.4), vy = cl((p.bob - p1.bob), -2, 2);

  // the near leg in plate, the knee drawn up and gripping, the boot hanging
  const hp = [H[0] - 0.6, H[1] + 0.6], ft = [H[0] + 2.6 + (p.knee ?? 0), H[1] + 12.4];
  const lg = ik(hp[0], hp[1], ft[0], ft[1], RB.thigh, RB.shin, -1);
  px.tag("riderLeg");
  px.part();
  px.limb([hp, lg.mid, [lg.end[0], lg.end[1] - 1]], [2.9, 2.35, 1.9], IRON, 8, { cast: 1 });
  px.part();
  px.ellipse(lg.mid[0] + 0.5, lg.mid[1], 2.6, 2.4, IRON, 8.02, { cast: 1 });
  px.dot(lg.mid[0] + 0.6, lg.mid[1] - 0.6, STEELB, 8.04, { fix: 4 });
  px.capsule(lg.end[0] - 0.4, lg.end[1] - 0.2, 2, lg.end[0] + 3.2, lg.end[1] + 0.8, 1.6, BOOT, 8.05, { floor: 1 });
  // a brass stirrup under the sole and its leather up to the saddle: the leg is seated, not hanging
  px.line(lg.end[0] - 1.4, lg.end[1] + 2.2, lg.end[0] + 3.4, lg.end[1] + 2.6, BRASS, 8.06, { fix: 3 });
  px.line(lg.end[0] + 1.2, lg.end[1] - 3, lg.end[0] + 1.6, lg.end[1] + 1.6, LEATHER, 7.98, { floor: 1 });
  px.tag(null);

  // the far arm: its fist in the crinet before him
  const grip = add(B, [9.4 + (p.hx ?? 0) * 0.4, -11 + (p.hy ?? 0) * 0.5]);
  const fa = ik(sF[0], sF[1], grip[0], grip[1], RB.upper, RB.fore, 1);
  px.part();
  px.limb([sF, fa.mid, fa.end], [2.2, 2, 1.7], IRON, 7.6, { bias: -1 });
  px.part(); px.ellipse(fa.end[0], fa.end[1], 1.8, 1.8, LEATHER, 7.7, { bias: -1 });

  // the trunk: a breastplate under an oxblood surcoat that falls over the thighs and the saddle
  const hemY = H[1] + 5.4, sw = cl(-vx * 1.1, -2.4, 2.4);
  px.part(); const tab = px._pid;
  px.poly([[C[0] - 4.8, C[1] - 1.8], [C[0] + 4.8, C[1] - 1.8], [C[0] + 5.4, C[1] + 3], [H[0] + 5, H[1] - 1], [H[0] + 6.2, hemY - 0.4], [H[0] + 4, hemY + 1.6], [H[0] + 1.8, hemY - 0.2],
    [H[0] - 0.6, hemY + 1.8], [H[0] - 2.6 + sw, hemY - 0.2], [H[0] - 4.8 + sw, hemY + 1.6], [H[0] - 6.4 + sw, hemY - 0.4], [H[0] - 5, H[1] - 2], [C[0] - 5.6, C[1] + 3]], OX, 8.5, { round: 0.92, cast: 1 });
  px.toneLine(H[0] + 1.4, H[1] - 2, H[0] + 1.2, hemY - 1.4, -1, tab);
  px.toneLine(H[0] - 2.4, H[1] - 2, H[0] - 2.6 + sw * 0.7, hemY - 1.4, 1, tab);
  px.line(H[0] - 5.6 + sw, hemY - 1.2, H[0] + 5.6, hemY - 1.2, BRASS, 8.54);
  px.poly([[H[0] - 5.2, H[1] - 3.6], [H[0] + 5, H[1] - 3.6], [H[0] + 5.1, H[1] - 1.8], [H[0] - 5.3, H[1] - 1.8]], LEATHER, 8.55, { round: 0.92 });
  px.rect(H[0] + 1.4, H[1] - 3.6, 2, 2, BRASS, 8.56, { fix: 3 });
  px.part();
  const c0 = [C[0] + 1, C[1] + 3.4];                                    // the tower on his breast
  px.rect(c0[0], c0[1], 2, 3, GREY, 8.6, { fix: 3 }); px.dot(c0[0], c0[1] - 1, GREY, 8.6, { fix: 3 }); px.dot(c0[0] + 1, c0[1] - 1, GREY, 8.6, { fix: 3 });
  px.part();
  px.poly([[C[0] - 5.2, C[1] - 3.4], [C[0] + 5.2, C[1] - 3.4], [C[0] + 5.6, C[1] + 0.2], [C[0] - 5.6, C[1] + 0.4]], IRON, 8.7, { round: 0.9, cast: 1 });
  px.line(C[0] - 4.8, C[1] + 0.6, C[0] + 5, C[1] + 0.4, IRONK, 8.72, { fix: 1 });
  for (const [s, zz, bs] of [[sF, 7.7, -1], [sN, 9.2, 0]]) {            // round pauldrons
    px.part();
    px.ellipse(s[0] + 0.2, s[1] + 0.2, 4.2, 3.7, IRON, zz, { bias: bs, cast: 1 });
    px.line(s[0] - 3.2, s[1] + 1.6, s[0] + 3.4, s[1] + 1.6, IRONK, zz + 0.01, { bias: bs });
    px.dot(s[0] + 0.6, s[1] - 1.6, STEELB, zz + 0.02, { fix: 4 });
  }

  // the head: the oxblood crest streams back, a beat late
  const tuft = cl(-vx * 1.5 - 0.4, -2.4, 2.4), tv = cl(-vy * 1.0, -1.4, 1.4);
  px.part();
  px.poly([[hx - 4, hy - 11.4], [hx + 3, hy - 11.8], [hx + 3.2, hy - 14], [hx - 3.4 + tuft * 0.5, hy - 15 + tv * 0.4], [hx - 9 + tuft * 1.7, hy - 12 + tv], [hx - 11.6 + tuft * 2.3, hy - 7.4 + tv], [hx - 10.2 + tuft * 1.5, hy - 3.2], [hx - 7.4 + tuft, hy - 5.8], [hx - 5.4, hy - 8.8]], OX, 9.4, { round: 0.85, cast: 1 });
  px.part();
  stampFace(px, p.rBlink ? blink(SALLET) : SALLET, hx, hy, SLEG, 9.5, 9.5, { ax: 7, ay: 12, cast: 2, ball: [8, 6, 8, 7] }, "SsNEelb");
  px.dot(hx + 2, hy - 10.6, BRASS, 9.6, { fix: 3 });

  // the near arm and the lance: banded oxblood and cream, a steel head, a pennon streaming
  const hand = add(B, p.hand ?? [4, -11]);
  const na = ik(sN[0], sN[1], hand[0], hand[1], RB.upper, RB.fore, 1);
  const hd = na.end, la = (p.lance ?? -0.72) + vy * 0.02, d = [Math.cos(la), Math.sin(la)], nn = [-d[1], d[0]];
  const at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
  px.part();
  for (let f = -9, i = 0; f < 35.99; f += 3.6, i++) px.capsule(...at(f), 1.05, ...at(Math.min(36, f + 3.6)), 1.05, i % 2 ? CREAMC : OX, 10, { cast: 1 });
  px.part();
  px.poly([at(35, -1.2), at(37.4, -2), at(44, 0), at(37.4, 2), at(35, 1.2)], STEELB, 10.1, { fix: 3 });
  px.line(...at(36, -1), ...at(43, -0.2), STEELB, 10.12, { fix: 4 });
  px.capsule(...at(33.6), 1.3, ...at(35), 1.3, IRONK, 10.1, { floor: 1 });
  px.capsule(...at(-9.6), 1.3, ...at(-8.4), 1.3, IRONK, 10.1, { floor: 1 });
  const fl = cl(-vx * 1.4 + (p.flut || 0), -2.6, 2.6);
  px.part();
  px.poly([at(31.6, 0.6), at(31, 4 + fl * 0.3), at(24.6, 5.4 + fl), at(20, 3.6 + fl * 1.3), at(23.6, 2.4 + fl * 0.6), at(26.4, 0.8)], OX, 10.2, { round: 0.6, cast: 1 });
  px.line(...at(30, 2), ...at(22.4, 3.6 + fl), BRASS, 10.24, { noLine: true });
  px.part();
  px.ellipse(sN[0] - 0.2, sN[1] + 0.2, 2.4, 2.2, IRON, 10.4, { cast: 0, bias: 1 });
  px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 0.6], na.mid, hd], [2.4, 2.1, 1.7], IRON, 10.5, { cast: 1 });
  px.ellipse(na.mid[0], na.mid[1], 2, 1.9, IRON, 10.55, { cast: 1 });
  px.part();
  px.ellipse(hd[0], hd[1], 1.9, 1.9, LEATHER, 10.7);
  px.tag(null);
  info.lance = { hd, d, nn };
};

// ---- the beast ----
const talons = (px, ft, spread, z, bias, dark) => {
  // three toes with golden claws, spread by `spread` (0 closed .. 1 raking open)
  for (const [ax, ay] of [[3.2 + spread * 1.4, 0.4 + spread * 1.2], [2.4 + spread * 0.8, 2 + spread * 0.6], [-0.2, 2.4 - spread * 0.2]]) {
    px.capsule(ft[0], ft[1], 0.95, ft[0] + ax, ft[1] + ay, 0.7, GOLD, z, { bias, cast: 0 });
    px.dot(ft[0] + ax * 1.15, ft[1] + ay * 1.15 + 0.2, IRONK, z + 0.01, { noLine: true });
  }
  void dark;
};

export const MUST = [["nearArm", "notOver", "eyes"]];
export const draw = (px, F, o = {}) => {
  const { sk, lag1, lag2 } = F, p = sk.p, p1 = lag1.p, p2 = lag2.p;
  const loose = o.variant === "loose" || o.variant === "riderless";
  const B = [Math.round(p.bx ?? 0), Math.round(-22 + (p.bob ?? 0))];
  const info = {};
  const rel = (x, y) => [B[0] + x, B[1] + y];
  const tlag = cl(p1.bob - p.bob, -2, 2) * 0.6 + cl(p2.bob - p.bob, -3, 3) * 0.4;

  // the far wing, in shade, set back and up
  wing(px, rel(0.8, -8), p.wp, p1.wp, p2.wp, 1, true);

  // the far legs: lion hind trailing, eagle fore tucked
  const lg = p.leg ?? 0.5, tl = p.talon ?? 0.5;
  const hind = (ox, oy, z, far) => {
    const bias = far ? -1 : 0, hp = rel(-11 + ox, 5 + oy), kn = rel(-13 + ox - lg * 0.8, 9.4 + oy), hk = rel(-16.4 + ox - lg * 3.4, 9 + oy + lg * 0.6), pw = rel(-19.6 + ox - lg * 4.6, 8.4 + oy + lg * 1.8);
    // the lion's hind leg: ONE welded limb (hip, knee, hock, paw) of the beast's one body
    px.limb([hp, kn, hk, pw], [4.2, 2.8, 2, 1.8], TAWNY, z, { bias, cast: 1, weld: far ? 0 : 3, weldRoot: far ? 0 : 5 });
    px.ellipse(pw[0] - 0.6, pw[1] + 0.4, 2.1, 1.5, TAWNY, z + 0.01, { bias, rot: 0.3, floor: 1 });
    for (let i = 0; i < 3; i++) px.dot(pw[0] - 2.8 - i * 0.2, pw[1] + 0.4 + i * 0.8, IRONK, z + 0.02, { noLine: true });
  };
  const fore = (ox, oy, z, far) => {
    const bias = far ? -1 : 0, th = rel(7.6 + ox, 4 + oy);
    const kn = rel(7.4 + ox + tl * 3.4, 9 + oy - tl * 2), ft = rel(8.6 + ox + tl * 7.4, 12.4 + oy - tl * 8 + (p.rake ?? 0) * 7);
    // the eagle's foreleg: a feathered thigh, then the golden shank, wrapped over the same limb
    px.limb([th, kn, ft], [4, 2.9, 1.5], MANE, z, { bias, cast: 1, weld: far ? 0 : 3, weldRoot: far ? 0 : 5 });
    px.capsule(kn[0], kn[1], 2.4, ft[0], ft[1], 1.5, GOLD, z + 0.01, { bias, wrap: true });
    px.dot(kn[0] + 0.4, kn[1] + 1.4, GOLD, z + 0.02, { fix: 4, noLine: true });
    talons(px, ft, cl(tl - 0.4, 0, 1), z + 0.02, bias);
  };
  // the beast is one body: no part shadows or edges another (plate, cloth, head and wings keep theirs)
  const BID = px.body(1);
  hind(1.6, -0.8, 2, true);
  fore(2.4, -0.4, 2, true);

  // the lion's tail, a dark tuft at its end, trailing a beat late
  const tw = (p.tail ?? 0) + tlag;
  const tp = [rel(-15.6, -1.6), rel(-21, -1.8 + tw * 0.4), rel(-27, -3.4 + tw * 1), rel(-32, -6.4 + tw * 1.8)];
  px.capsule(tp[0][0], tp[0][1], 2.3, tp[1][0], tp[1][1], 1.9, TAWNY, 2.5, { cast: 1 });
  px.capsule(tp[1][0], tp[1][1], 1.9, tp[2][0], tp[2][1], 1.5, TAWNY, 2.5, { cast: 1 });
  px.capsule(tp[2][0], tp[2][1], 1.5, tp[3][0], tp[3][1], 1.3, TAWNY, 2.5, { cast: 1 });
  px.ellipse(tp[3][0] - 1.4, tp[3][1] - 1, 3.2, 2.6, MANE, 2.6, { rot: -0.6, cast: 1, floor: 1 });
  px.poly([[tp[3][0] - 2, tp[3][1] - 2.4], [tp[3][0] - 5.2, tp[3][1] - 4.4 + tw * 0.4], [tp[3][0] - 3.4, tp[3][1] + 0.6], [tp[3][0] - 6.4, tp[3][1] - 0.2 + tw * 0.3]], MANE, 2.62, { floor: 1 });

  // the lion's barrel and haunch, the feathered eagle breast, a paler belly
  const body = BID;
  px.capsule(...rel(5, -0.2), 7.2, ...rel(-9, 0.8), 6.2, TAWNY, 4, { cast: 1 });
  px.ellipse(...rel(-11, 1.2), 6.2, 6.6, TAWNY, 4, { cast: 1, rot: 0.2 });
  px.ellipse(...rel(7.6, -1), 7.6, 8.2, MANE, 4.1, { cast: 1 });
  for (const [x, y] of [[4, -6], [7, -6.6], [10, -5], [5.4, -2.6], [8.4, -1.4], [11, 0.6], [4.4, 2.4], [7.6, 3.4]]) px.toneLine(...rel(x - 1.4, y), ...rel(x + 0.2, y + 1.6), -1, body);
  px.capsule(...rel(2, 5.4), 1.5, ...rel(-9, 5.8), 1.2, CREAM, 4.05, { cast: 0 });
  px.dot(...rel(-8, -3), TAWNY, 4.2, { fix: 4, noLine: true });
  // the crupper plate over the rump
  px.body(0); px.part();
  px.poly([rel(-7.4, -6), rel(-14, -5.6), rel(-17.6, -1), rel(-15.8, 1.6), rel(-11, 0), rel(-8.4, -2.6)], STEEL, 4.5, { round: 0.6, cast: 1 });
  px.line(...rel(-9.6, -5.6), ...rel(-11.4, -1), IRONK, 4.52, { fix: 0, noLine: true });
  px.dot(...rel(-8.8, -4.6), BRASS, 4.54, { fix: 3, noLine: true }); px.dot(...rel(-14, -3.8), BRASS, 4.54, { fix: 3, noLine: true });
  // the peytral over the breast
  px.part();
  px.poly([rel(6.2, -5), rel(10.6, -2.8), rel(12.4, 2.4), rel(10.6, 7.2), rel(6.8, 6.4), rel(7.6, 0.4)], STEEL, 4.6, { round: 0.7, cast: 1 });
  px.line(...rel(7.6, -3.6), ...rel(10.8, 4.4), STEELB, 4.62, { fix: 4, noLine: true });
  px.line(...rel(7.4, 1.4), ...rel(11.8, 1.6), IRONK, 4.62, { fix: 0, noLine: true });
  px.dot(...rel(10.4, -1.4), BRASS, 4.64, { fix: 3, noLine: true }); px.dot(...rel(11.4, 4), BRASS, 4.64, { fix: 3, noLine: true }); px.dot(...rel(8.4, 5.4), BRASS, 4.64, { fix: 3, noLine: true });

  // the neck: cream feathers, a steel crinet of lames down its back
  const hh = [14.4 + (p.hx ?? 0), -12.4 + (p.hy ?? 0)];
  px.body(1);
  px.capsule(...rel(8.4, -4), 6, ...rel(hh[0] - 1.6, hh[1] + 3.2), 4.4, CREAM, 4.3, { cast: 1 });
  px.body(0); px.part();
  for (const t of [0.15, 0.5, 0.85]) {
    const a = mix([8.4, -4], [hh[0] - 1.6, hh[1] + 3.2], t);
    px.capsule(...rel(a[0] - 2.2, a[1] - 4.2), 1.6, ...rel(a[0] + 0.4, a[1] - 4.8), 1.4, STEEL, 4.5, { cast: 1 });
  }
  void p2;

  // the eagle's head, its steel brow plate and spike, the eye alight
  px.part();
  px.stamp(p.blinkH ? BLINKH : (p.cry ?? 0) > 0.5 ? CRY : HEAD, rel(hh[0], hh[1])[0], rel(hh[0], hh[1])[1], HLEG, 6, { ax: 7, ay: 6, ball: [8, 5, 8, 7], cast: 1 });
  px.part();
  px.poly([rel(hh[0] + 0.4, hh[1] - 6), rel(hh[0] - 0.4, hh[1] - 10.4), rel(hh[0] + 2.6, hh[1] - 6.4)], STEELB, 6.2, { fix: 3 });

  // the saddle cloth, dagged, the tower on it; the saddle itself rides it
  px.part();
  const sd = [-4.2, -7.6];
  px.poly([rel(sd[0] - 6.6, sd[1]), rel(sd[0] + 4.2, sd[1] - 0.6), rel(sd[0] + 4.8, sd[1] + 5.4), rel(sd[0] + 3.4, sd[1] + 8.6), rel(sd[0] + 2.2, sd[1] + 6.6), rel(sd[0] + 0.8, sd[1] + 9),
    rel(sd[0] - 0.6, sd[1] + 6.8), rel(sd[0] - 2, sd[1] + 9), rel(sd[0] - 3.4, sd[1] + 6.8), rel(sd[0] - 5, sd[1] + 8.6), rel(sd[0] - 6.4, sd[1] + 5)], OX, 6, { round: 0.6, cast: 1 });
  px.rect(...rel(sd[0] - 1.6, sd[1] + 1.8), 3, 4, GREY, 6.1, { fix: 3 });
  px.dot(...rel(sd[0] - 1.6, sd[1] + 0.8), GREY, 6.1, { fix: 3 }); px.dot(...rel(sd[0] + 0.4, sd[1] + 0.8), GREY, 6.1, { fix: 3 });

  // the near legs
  px.body(1);
  hind(0, 0, 5, false);
  fore(0, 0, 5, false);
  px.body(0);

  // the near wing, then the knight in front of it
  const nw = wing(px, rel(3.4, -7.4), p.wp, p1.wp, p2.wp, [5, 9.2], false);
  info.wing = nw;
  if (loose) {
    // no one up: the stirrup swinging free, the reins thrown back from the bit
    const sdc = rel(sd[0] + 0.4, sd[1] + 4), swing = cl(-(p.bx - p1.bx) * 1.6 + (p1.bob - p.bob) * 0.5, -3, 3);
    px.part();
    px.capsule(sdc[0], sdc[1], 0.8, sdc[0] + swing * 0.6, sdc[1] + 10, 0.8, LEATHER, 7, { floor: 1 });
    px.ellipse(sdc[0] + swing * 0.7, sdc[1] + 11.6, 2.1, 1.7, BRASS, 7.02, { fix: 3 });
    px.ellipse(sdc[0] + swing * 0.7, sdc[1] + 11.8, 1, 0.8, TAWNY, 7.04, { noLine: true });
    const bit = rel(hh[0] + 7.4, hh[1] + 4.8), wi = rel(2, -9), fl = cl(-(p.bx - p1.bx) * 1.4 + tlag, -3, 3);
    px.part();
    px.capsule(bit[0], bit[1], 0.6, (bit[0] + wi[0]) / 2, (bit[1] + wi[1]) / 2 + 2.4, 0.6, LEATHER, 7, { floor: 1 });
    px.capsule((bit[0] + wi[0]) / 2, (bit[1] + wi[1]) / 2 + 2.4, 0.6, wi[0], wi[1], 0.6, LEATHER, 7, { floor: 1 });
    px.capsule(wi[0], wi[1], 0.6, wi[0] - 7 + fl, wi[1] + 4 + fl * 0.4, 0.5, LEATHER, 7, { floor: 1 });
  } else rider(px, F, B, info);
  return info;
};

// the lance's streak on the frames the strike comes through, a little rake of light off the talons
export const fx = (px, F, info, clip) => {
  if (clip !== "attack" || !info.lance) return;
  const p = F.sk.p, l = F.lag1.p, { hd, d, nn } = info.lance, at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
  if ((p.bx - l.bx) > 0.8 || (F.ph >= 0.46 && F.ph <= 0.6)) {
    px.poly([at(16, 2.4), at(-2, 1.4), at(16, 0.4)], SMEAR2, 20, { noLine: true });
    px.poly([at(16, 1.8), at(2, 1.2), at(16, 0.8)], SMEAR, 20.1, { noLine: true });
  }
};

// ---- poses ----------------------------------------------------------------------------------
// wp the wingbeat (0 high, 1 driving, 2 low, 3 swept back); bob / bx the body's height and surge;
// leg the hind legs trailing (0 tucked .. 1 streaming); talon the forelegs (0 tucked .. 1 thrown
// forward and up), rake the talons dragged down; tail the tail's lift; hx hy the head thrust fwd /
// down; lean the knight about his seat; hand the near fist and lance its angle (rad, up is negative)
const FLY = { wp: 0, bob: 0, bx: 0, leg: 0.5, talon: 0.3, rake: 0, tail: 0, hx: 0, hy: 0, cry: 0, lean: 0.1, hand: [4, -11], lance: -0.72, knee: 0, rTwist: 0.2, flut: 0, rHx: 0, rHy: 0, seatY: 0 };
const beat = (ph) => {
  const w = Math.cos(ph * TAU);                      // +1 wings high, -1 low
  return { ...FLY, wp: ph * 4, bob: -1.6 * Math.cos(TAU * (ph - 0.5)) * 0.9 + 0.2, leg: 0.5 + 0.5 * Math.sin(TAU * ph - 1) * 0.16, talon: 0.3 + 0.03 * w, tail: 1.4 * Math.sin(TAU * ph - 0.6), lean: 0.1 - 0.02 * w,
    flut: 1.2 * Math.sin(TAU * ph - 0.4), hand: [4, -11 + 0.5 * w], hy: 0.5 * w, rBlink: ph >= 0.82 && ph < 0.9 ? 1 : 0, blinkH: ph >= 0.3 && ph < 0.36 ? 1 : 0 };
};
export const CLIPS = {
  idle: { n: 8, ms: 560, loop: true, lag: 0.085, pose: beat },
  walk: { n: 8, ms: 560, loop: true, lag: 0.085, pose: beat },
  attack: {
    n: 14, ms: 900, loop: false, lag: 0.07, hit: 0.5,
    pose: (ph) => sampleKeys([
      // guard: levelled at the foe on a mid wingbeat
      { t: 0, p: { ...FLY, wp: 1, bob: 0, lean: 0.12, hand: [5.6, -11.4], lance: -0.4, leg: 0.4, talon: 0.6, flut: 0.8 } },
      // wind-up: the beast rears on a raised wing, the knight sits back and draws the lance in
      { t: 0.26, e: "out", p: { ...FLY, wp: 0, bob: 1, bx: -3.4, lean: -0.14, hand: [0, -10.4], lance: -0.8, leg: 0, talon: 0, tail: 1.5, hy: -1.4, hx: -1.6, rHx: -0.6, flut: -1.2, seatY: 0.4 } },
      { t: 0.4, e: "io", p: { ...FLY, wp: 0.1, bob: 1.2, bx: -4, lean: -0.18, hand: [-1, -10], lance: -0.84, leg: 0, talon: 0, tail: 1.6, hy: -1.6, hx: -2, rHx: -0.8, flut: -1.4, seatY: 0.6 } },
      // the strike: the downstroke drives it in, the lance thrust out level, the talons thrown forward to rake, the beak lunging
      { t: 0.5, e: "in3", p: { ...FLY, wp: 2, bob: -1.6, bx: 6.4, lean: 0.38, hand: [13.4, -10.6], lance: -0.1, leg: 1, talon: 1, tail: -1, hx: 3.4, hy: 1, cry: 1, rTwist: 0.7, rHx: 1.2, flut: 2, knee: 1 } },
      { t: 0.6, e: "out", p: { ...FLY, wp: 2.12, bob: -0.8, bx: 7.2, lean: 0.42, hand: [14, -9.6], lance: 0.1, leg: 0.9, talon: 1.2, rake: 1, tail: -0.4, hx: 3.8, hy: 1.6, cry: 1, rTwist: 0.8, rHx: 1.3, flut: 2, knee: 1 } },
      // follow-through: the arm all the way out, the talons raking down, the wings sweeping back up
      { t: 0.8, e: "io", p: { ...FLY, wp: 3.4, bob: -0.4, bx: 3, lean: 0.3, hand: [10, -10], lance: -0.2, leg: 0.7, talon: 0.7, rake: 0.4, hx: 1.4, hy: 0.6, flut: 1.4 } },
      { t: 1, e: "out", p: { ...FLY, wp: 4.9, bob: 0.4, bx: 0, lean: 0.12, hand: [5.6, -11.4], lance: -0.5, leg: 0.5, talon: 0.4, flut: 0.6 } },
    ], ph),
  },
};
