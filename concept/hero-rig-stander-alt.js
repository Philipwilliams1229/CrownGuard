// The tower crews (art/briefs/crews-artist.md): THE STANDER, the standing tradesman (game figure
// src/render/pix/fig-stander.js), remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size and animated on
// the game's skeleton. ONE file for both men, as today: one build, one set of bones, two trades, each trade with its own
// clips (a clip cannot see the variant, so each trade has its own names, as the game's figure has them):
//   the Gold Works' CLERK (variant "clerk"): a velvet beret on a gold band with a white quill raked back in it, a slate
//     doublet with gold buttons and a cream collar, a leather purse at his belt, the red ledger open on his far forearm.
//     Clips idle / flip / write / pay.
//   the River Watch's WATCHMAN (variants "watch", "watch|a" Harbour Patrol navy, "watch|b" Fireship Wharf pitch-red):
//     a steel kettle hat over a cloth coif, a short mantle over a quilted coat, belted, leather gloves, the brass spyglass
//     in his near hand. Clips watch (his idle) / glance / glass. The same service as Hale's watchman
//     (concept/hero-rig-watchman.js: the same steel, the same face recipe, the same build), plainer: no mail, no halberd.
// Built on the watchman follower's bones and leg / fist drawing, the bowman's crew contract (CREW, LOOKS, MARKS) and the
// kit. Poses are the game figure's own (its clerk() / watchman() hand targets and phase keys), re-aimed at this build.
//
// CLIPS (the old figure's names, frame counts, ms and hit; the idles drop to the followers' 4 frames, newcrews.js scales
// the hall's old frame onto them): idle 4 / 1920, flip 12 / 2400, write 16 / 3360, pay 14 / 1700 (hit 0.42),
// watch 4 / 2600, glance 12 / 1620, glass 14 / 2200. Every work clip starts and ends on its idle's frame 0.
// LOOKS: palette swaps of the one drawing by the hall's variant: clerk (= LEGEND), watch, watch|a, watch|b.
// MARKS[clip][frame] = { hand, coin, hat, book (clerk) | lens (watchman) }: art px from the feet (+x ahead, +y down),
// read off the drawn skeleton of that very frame (coin = just over the near hand, where a coin sits on the thumb).
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { CLIPS as GAME, FLIP_UP, FLIP_DOWN } from "../src/render/pix/fig-stander.js";
export { FLIP_UP, FLIP_DOWN };

export const NAME = "The stander (Gold Works clerk, River Watch watchman) on the game's skeleton";
export const CREW = true;
// LEGEND = the clerk's look
export const LEGEND = {
  a: "#050824",
  // skin (the watchman follower's ramp), iris, rose mouth, the eye's glint (= the steel's glint)
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486", i: "#5a3a2c", o: "#b0605e", w: "#dde5f1",
  // hair
  z: "#3a2a26", Z: "#5e4434",
  // the hood colour: the clerk's velvet beret and cuffs / the watchman's coif and mantle
  q: "#1e2240", Q: "#2e3662", U: "#48528c",
  // the coat: the clerk's slate doublet / the watchman's quilted coat
  f: "#323a50", F: "#535d76", v: "#737d96",
  // the belt (leather / the watch's trim)
  e: "#3a2e30", E: "#5e4a40",
  // gold (band, buttons, buckle, clasp, the book's corners)
  g: "#9c7426", G: "#d8ac40",
  // leather (purse, gloves)
  n: "#4b434b", N: "#7e5e4c",
  // hose
  h: "#20242e", H: "#323848", y: "#4a5266",
  // boots
  j: "#1c1a22", J: "#3a3036", X: "#564a4a",
  // steel (the kettle hat)
  d: "#4d5e79", m: "#8592a5", L: "#b3c0ce",
  // brass (the spyglass) and its lens
  b: "#7e5c24", B: "#bc9640", Y: "#e0c272", c: "#fff3d2",
  // the ledger's red cover, its pages (and the quill, the collar)
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54", u: "#b4a688", W: "#e8dcc0",
};
const look = (o) => ({ ...LEGEND, ...o });
export const LOOKS = {
  clerk: look({}),
  // the River Watch: a weathered teal-slate coat, a dark slate coif and mantle, a pale tan belt
  watch: look({ q: "#20262e", Q: "#323c48", U: "#4a5666", f: "#243840", F: "#38545e", v: "#54747c", e: "#6a5636", E: "#a48c5a",
    h: "#1e2428", H: "#30383e", y: "#485258" }),
  // the Harbour Patrol: navy coat, cream belt
  "watch|a": look({ q: "#181e30", Q: "#262e4a", U: "#3a466a", f: "#1c2a48", F: "#2c4270", v: "#46629c", e: "#8e8670", E: "#cec6ae",
    h: "#1a1e2a", H: "#2a3044", y: "#40485e" }),
  // the Fireship Wharf: pitch-red coat, a near-black mantle and belt
  "watch|b": look({ q: "#221a1c", Q: "#3a2c2e", U: "#56423f", f: "#421a18", F: "#682a22", v: "#8a4232", e: "#141218", E: "#2a242c",
    h: "#221a1a", H: "#362826", y: "#4c3a34" }),
};
export const FX = "";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: the watchman follower's (a soldier's build, ~41 rows to the crown) ----
export const BONES = { thigh: 6.0, shin: 6.2, ankle: 2.3, spine: 15, neck: 2, upper: 7, fore: 6.6, shN: -3, shF: 4.5, hipN: -2.6, hipF: 2.6 };
const ARM = BONES.upper + BONES.fore;
const W = 48, H = 58, OX = 18;

// ---- stamps (hand-pixelled; the last row of a head is the chin, seated two rows over the chest's row) ----
// the clerk's head: a velvet beret slumped back over the crown on a gold band, brown hair at the ear, the face three-quarter
// to screen-right (a navy lash over the near eye's glint and iris, the far eye one iris pixel, the nose proud, a rose mouth)
const HEAD_C = [
  ".....aaaaaa.....",
  "...aaQQUUUUaa...",
  "..aQQQQQUUUQQa..",
  ".aqQQQQQQQQQQQa.",
  ".aqqQQQQQQQQQQa.",
  "..aqqqgGGGGGGGa.",
  "..azzaSaaSaaSa..",
  "..aZzaSwiSSiSa..",
  "..azZaSSSSSSSka.",
  "...azasSSSSoSa..",
  "....aasssSSa....",
  "......aaaa......",
];
const HEAD_C_BL = HEAD_C.map((r, j) => (j === 7 ? "..aZzaSSSSSSSa.." : r));
// the watchman's head: the steel kettle hat (a dome lit upper left, a dark band, a broad brim tipped down at both ends)
// over the cloth coif that wraps the back of the head and under the chin into the mantle; the face as the clerk's
const HEAD_W = [
  "......aaaaa.....",
  ".....amLwwma....",
  "....amLLwmmda...",
  "....aLmmmmmda...",
  "...aaddddddda...",
  ".aaLLmmmmmmmmaa.",
  "adLmmmmmmmmmmmda",
  "aaaaaaaaaaaaaaaa",
  "..aqQaSaaSaaSa..",
  "..aqQaSwiSSiSa..",
  "..aqqaSSSSSSSka.",
  "..aqqasSSSSoSa..",
  "...aqqasssSSa...",
  "....aqqqaaaa....",
];
const HEAD_W_BL = HEAD_W.map((r, j) => (j === 9 ? "..aqQaSSSSSSSa.." : r));
const HEAD_AX = 7;
// a closed hand (the watchman's gloves are the leather letters)
const FIST = [".aaa.", "aSkSa", "asSsa", ".aaa."], GLOVE = [".aaa.", "aNNNa", "anNna", ".aaa."];
const FOOT = ["aJJJa..", "aJJJJXa", "ajjjjja", ".aaaaa."];
// the purse on the near hip, a gold clasp
const PURSE = [".aaa.", "aNGNa", "aNNna", "anNna", ".aaa."];

const COAT = { body: "coat" };
// a leg: hose to the knee and down the shin, the calf boot over the lower shin, the foot
const leg = (sh, h, k, an, z) => {
  sh.tube([h, k, [an[0], an[1] - 2.2]], [2.6, 2.3, 2.1], "hHy", z, { body: "hose", weld: true });
  const mid = [k[0] * 0.45 + an[0] * 0.55, k[1] * 0.45 + an[1] * 0.55];
  sh.tube([mid, [an[0], an[1] - 0.4]], [2.3, 2.3], "jJX", z + 0.1, { lit: (u) => u < 0.3 });
  sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
};
// an arm: the sleeve (only its root welded into the coat, so an arm crossing the chest keeps its line), a cuff, the hand
const arm = (sh, s, e, hd, z, watch, hand = true) => {
  sh.tube([s, e], [2.3, 2.1], "fFv", z, { ...COAT, weld: 2.5 });
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] - ((hd[0] - e[0]) / L) * d, hd[1] - ((hd[1] - e[1]) / L) * d];
  sh.tube([e, on(1.6)], [2.1, 2.0], "fFv", z + 0.01);
  sh.tube([on(2.6), on(1.2)], 2.0, watch ? "nNN" : "qQU", z + 0.02, { lit: () => true });
  if (hand) sh.stamp(watch ? GLOVE : FIST, hd[0], hd[1], z + 0.05, { ax: 2, ay: 1 });
};

// ---- the side view (facing right) ----
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const Wt = !!o.watch;
  const vx = cl(C[0] - lag1.C[0], -2, 2), vx2 = cl(lag1.C[0] - lag2.C[0], -2, 2), vy = cl(C[1] - lag1.C[1], -2, 2);
  const br = p.breath || 0, Cb = [C[0], C[1] - br];
  const two = (p.two || 0) > 0.5, shade = (p.shade || 0) > 0.5, up = (p.upF || 0) > 0.5;
  const marks = {};
  // the far arm, behind him, unless it is up on the glass, the brim or the coin
  if (!two && !shade && !up) arm(sh, sF, eF, hdF, 1, Wt, Wt);
  leg(sh, hF, kF, anF, 2);
  leg(sh, hN, kN, anN, 3);
  // the coat: one garment from the shoulders to the hem (the clerk's to the knee, the watchman's a little shorter), the
  // skirt's hem a beat behind the body
  const hemY = P[1] + (Wt ? 4 : 5.4), sw = cl(-vx * 0.9 - vx2 * 0.5, -1.2, 1.2);
  sh.poly([[Cb[0] - 4.8, Cb[1] - 1.2], [Cb[0] + 4.6, Cb[1] - 1.2], [Cb[0] + 6.2, Cb[1] + 2.6], [P[0] + 4.8, P[1] - 4], [P[0] + 6 + sw, hemY], [P[0] - 6.2 + sw, hemY], [P[0] - 4.8, P[1] - 4], [Cb[0] - 6, Cb[1] + 2.6]], "fFv", 4, COAT);
  // where the skirt parts at the front, and the hem's shade
  sh.line([P[0] + 1.6, P[1] - 1.5], [P[0] + 1.6 + sw * 0.5, hemY - 1], "f", 4.01);
  if (Wt) {
    // quilting down the padded coat
    sh.line([Cb[0] - 1.5, Cb[1] + 3], [P[0] - 1.5, P[1] - 6], "f", 4.01);
    sh.line([Cb[0] + 2.5, Cb[1] + 3], [P[0] + 2.5, P[1] - 6], "f", 4.01);
  } else {
    // the doublet's gold buttons down the front
    for (const dy of [3, 6, 9]) { const t = dy / 15, x = R.lerp(Cb[0] + 3.4, P[0] + 3.4, t), yy = R.lerp(Cb[1], P[1], t); sh.dot(x, yy, "G", 4.05); sh.dot(x + 1, yy, "f", 4.04); }
  }
  // the belt, its buckle (gold for the clerk, brass for the watch)
  sh.poly([[P[0] - 5, P[1] - 5.6], [P[0] + 5.2, P[1] - 5.6], [P[0] + 5.2, P[1] - 3.4], [P[0] - 5, P[1] - 3.4]], "eEE", 4.1);
  sh.dot(P[0] + 2, P[1] - 4.5, "G", 4.12); sh.dot(P[0] + 3, P[1] - 4.5, "g", 4.12);
  if (!Wt) sh.stamp(PURSE, P[0] - 3 - Math.round(vx * 0.8), P[1] - 2, 4.2, { ax: 2, ay: 0 });
  // the clerk's ledger, open on his far forearm, its far edge tipped up toward his eye
  if (!Wt) {
    const t = p.book ?? -0.3, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], bc = [hdF[0] + 0.6, hdF[1] - 2.2];
    const Q = (a, b) => [bc[0] + u[0] * a + n[0] * b, bc[1] + u[1] * a + n[1] * b];
    sh.stamp(FIST, hdF[0], hdF[1], 4.8, { ax: 2, ay: 1 });
    // the red cover under, the open pages over it (a gutter down the middle), gold corners
    sh.poly([Q(-6.6, -1.4), Q(6.6, -1.4), Q(6.2, 2.2), Q(-6.2, 2.2)], "rRP", 5);
    sh.poly([Q(-6, -4.2), Q(-0.4, -3.6), Q(0.4, -3.6), Q(6, -4.2), Q(6, -0.6), Q(-6, -0.6)], "uWW", 5.05);
    sh.line(Q(0, -3.4), Q(0, -1), "u", 5.06);
    sh.dot(...Q(-5.8, 1.2), "G", 5.07); sh.dot(...Q(5.8, 1.2), "G", 5.07);
    marks.book = Q(1.5, -3.4);
  }
  // the collar / the mantle (the coif runs into it)
  if (Wt) sh.poly([[Cb[0] - 5.6, Cb[1] - 2.2], [Cb[0] + 5.2, Cb[1] - 2.2], [Cb[0] + 6.6, Cb[1] + 1.6], [Cb[0] + 2.6, Cb[1] + 3.2], [Cb[0] - 2.6, Cb[1] + 3], [Cb[0] - 6.6, Cb[1] + 2]], "qQU", 5.2);
  else sh.poly([[Cb[0] - 1.6, Cb[1] - 2.4], [Cb[0] + 4.4, Cb[1] - 2.4], [Cb[0] + 5, Cb[1] + 0.4], [Cb[0] + 1.5, Cb[1] + 1.6], [Cb[0] - 1.8, Cb[1] + 0.2]], "uWW", 5.2);
  // the head on the neck: seated two rows over the chest's row, its bob a beat late
  const cRow = Math.round(sh.gy(Cb[1]) - 0.0001) + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1) * 0);
  const hx = Math.round(N[0] + (p.hx || 0) * 0), hy = cRow - 2 - sh.gy(0);
  const head = Wt ? (p.blink ? HEAD_W_BL : HEAD_W) : (p.blink ? HEAD_C_BL : HEAD_C);
  sh.stamp(head, hx, hy, 6, { ax: HEAD_AX, ay: head.length - 1 });
  // the quill in the beret's band, raked back: it trails a beat behind (gone while it is in his fingers)
  const tp = cl(vx * 2 + vx2 * 1.4, -2, 2.5) + (p.sway || 0) * 0.6, bob = cl(vy * 0.8, -1, 1);
  if (!Wt && !((p.q || 0) > 0.5)) sh.tube([[hx - 3, hy - 7.5], [hx - 7 - tp * 0.5, hy - 11 + bob * 0.5], [hx - 11 - tp, hy - 12.4 + bob]], [1.0, 1.5, 0.6], "uWW", 5.9, { lit: () => true });
  marks.hat = [hx - 2, hy - 7];
  // the far arm in front, while it is up (on the glass, at the brim)
  if (two || shade || up) arm(sh, sF, eF, hdF, 7, Wt);
  // the spyglass (owner, round 5: "hands cover the spyglass too much, cant tell what it is"): a long brass tube in three
  // stepped sections, eyepiece -> draw tube -> the fat barrel with a dark hood band and a lit lens at its end. The near
  // fist holds it at the EYEPIECE end only, so the whole barrel shows past the hand: shut and hanging forward-down from
  // his belt at rest, drawn out to its full length at his eye (the far hand under the barrel, BEHIND it).
  if (Wt) {
    const gl = cl(p.gl || 0, 0, 1), ga = p.ga ?? 0.62, u = [Math.cos(ga), Math.sin(ga)], nv = [u[1], -u[0]];
    const EYE = 2.4, DRAW = 1.4 + 3.8 * gl, BAR = 7.6, grip = R.lerp(1.2, 1.6, gl);
    // (round 7: at rest the glass lies where the pose puts it, `gAt` = its eyepiece end, `gz` its depth: tucked under
    // the arm or sloped on the shoulder, never held at the belt; otherwise the near fist holds the eyepiece)
    const e = p.gAt ? [p.gAt[0], p.gAt[1]] : [hdN[0] - u[0] * grip + nv[0] * 0.6, hdN[1] - u[1] * grip + nv[1] * 0.6];
    const gz = (p.gz ?? 7.5) - 7.5;
    const at = (d) => [e[0] + u[0] * d, e[1] + u[1] * d];
    const Lt = EYE + DRAW + BAR, f = at(Lt);
    sh.tube([e, at(EYE + 0.4)], 1.1, "BYY", 7.5 + gz, { lit: () => true });
    if (DRAW > 0.6) sh.tube([at(EYE), at(EYE + DRAW + 0.4)], 1.45, "bBY", 7.51 + gz, { lit: () => true });
    sh.tube([at(EYE + DRAW), f], 2.05, "bBY", 7.52 + gz, { lit: () => true });
    // the hood at the lens end: a slightly wider dark ring
    sh.tube([at(Lt - 1.3), f], 2.3, "bbB", 7.53 + gz, { lit: () => true });
    // a band round the barrel near its back, and the lit lens in the end
    for (const k of [-1, 0, 1]) sh.dot(...at(EYE + DRAW + 2.2).map((v, i) => v + nv[i] * k), "b", 7.54 + gz);
    for (const k of [-0.5, 0.5]) sh.dot(...[f[0] - u[0] * 0.6 + nv[0] * k, f[1] - u[1] * 0.6 + nv[1] * k], "c", 7.55 + gz);
    marks.lens = [f[0] + u[0], f[1] + u[1]];
  }
  // the near arm over it all
  arm(sh, [sN[0], sN[1] - br], eN, hdN, 8, Wt);
  // the quill in his fingers: the nib down on the page, the feather up and back
  if (!Wt && (p.q || 0) > 0.5) sh.tube([[hdN[0] + 1.2, hdN[1] + 1.6], [hdN[0] - 1, hdN[1] - 2.6], [hdN[0] - 3.4 - tp * 0.4, hdN[1] - 7]], [0.6, 1.4, 0.7], "uWW", 8.1, { lit: () => true });
  marks.coin = [hdN[0], hdN[1] - 2.4];
  marks.hand = [hdN[0], hdN[1]];
  return { ...sk, marks };
};

// ---- poses (the game figure's: each hand put where its work is, aimed from the solved shoulder) ----
const aim = (s, t, flip = 0) => { const dx = t[0] - s[0], dy = t[1] - s[1]; return [Math.atan2(dx, dy), cl(Math.hypot(dx, dy) / ARM, 0.25, 0.97), flip]; };
// (the arm swings the SHORT way round between two aims: from the page up to the beret it comes up in front, never round
// behind his back)
const mixA = (a, b, t) => { let d = b[0] - a[0]; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return [a[0] + d * t, R.lerp(a[1], b[1], t), t < 0.5 ? a[2] : b[2]]; };
const track = (ph, keys) => {
  if (ph <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (ph <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; return R.lerp(a[1], b[1], (R.EASE[b[2]] || R.EASE.io)((ph - a[0]) / (b[0] - a[0] || 1))); }
  return keys[keys.length - 1][1];
};
const bump = (ph, a, b) => (ph <= a || ph >= b ? 0 : Math.sin(((ph - a) / (b - a)) * Math.PI));
const stand = (b) => KIT.standTall(b, 176, BONES);

// The clerk. Where his near hand can be (each from the solved skeleton):
const PAGE_AT = (s, d = 0, lift = 0) => [s.C[0] + 6.6 + d, s.C[1] + 5.2 - d * 0.2 - lift];
const COIN_AT = (s, dy = 0) => [s.C[0] + 10, s.C[1] + 3 + dy];
const HAT_AT = (s) => [Math.round(s.N[0]) - 4, s.C[1] - 8.6];
const UP_AT = (s, dy = 0) => [s.C[0] + 7.5, s.C[1] - 12.5 + dy];
const CSTAND = { fN: [-3, 0], fF: [3, 0] };
const clerk = (body, near) => {
  const p = stand({ ...CSTAND, ...body }), s = R.solve(p, BONES);
  p.aF = aim(s.sF, [s.C[0] + 7.6, s.C[1] + 10.6]);
  p.aN = near(s);
  return p;
};
// The watchman: `u` 0..1 brings the glass from his belt to his eye, `ga` its angle there (0 level, minus = raised), `sh`
// 0..1 puts the far hand to his brim.
const FAR_REST = [0.12, 0.95, 0];
// The two carries at rest (REST_MODE): "tuck", the shut glass clamped under his near arm, lying back along his ribs with
// the lens end out past his back, the arm hanging easy over it; "shoulder", sloped back over his near shoulder like a
// pike at the slope, his fist at the eyepiece by the collar, the lens end out behind his head. Each with the in-between
// it swings through on the way to the eye (up and over the top: never down past his middle).
export const REST_MODE = "shoulder";
const RESTS = {
  tuck: {
    pose: (s, sw) => ({ aN: aim(s.sN, [s.C[0] - 2.2, s.P[1] - 2.4]), ga: Math.PI - 0.2 + sw, gAt: [s.C[0] + 3.6, s.C[1] + 2.2], gz: 7.5 }),
    mid: (s, hx) => ({ aN: aim(s.sN, [hx + 5.8, s.C[1] - 3.2]), ga: -1.05, gz: 7.5 }),
  },
  shoulder: {
    pose: (s, sw) => ({ aN: aim(s.sN, [s.C[0] + 3.6, s.C[1] + 2]), ga: -2.55 - sw * 0.5, gz: 5.9 }),
    mid: (s, hx) => ({ aN: aim(s.sN, [hx + 5.8, s.C[1] - 3.2]), ga: -1.05, gz: 7.5 }),
  },
};
const REST = RESTS[REST_MODE];
const watchman = (body, u = 0, ga = -0.04, shd = 0, chest = false) => {
  const p = stand({ ...CSTAND, ...body }), s = R.solve(p, BONES), hx = Math.round(s.N[0]);
  // the eyepiece at his eye: the near fist just ahead of it, the far fist under the barrel (the glass is 15 px drawn out)
  const d = [Math.cos(ga), Math.sin(ga)], eye = [hx + 4.2, s.C[1] - 7.8];
  const nearEye = [eye[0] + d[0] * 1.6 - d[1] * 0.6, eye[1] + d[1] * 1.6 + d[0] * 0.6];
  const farEye = [eye[0] + d[0] * 10.5 - d[1] * 1.8, eye[1] + d[1] * 10.5 + d[0] * 1.8];
  const e = R.EASE.io(u);
  // (chest: the raise's first and the lowering's last in-between leave from / come back to the chest carry below)
  p.aN = mixA(chest ? aim(s.sN, [s.C[0] + 7.5, s.C[1] + 7]) : aim(s.sN, [s.P[0] + 4, s.P[1] - 2]), aim(s.sN, nearEye), e);
  p.gl = cl(u * 1.5, 0, 1); p.ga = R.lerp((chest ? 0 : 0.62) + (p.gsw || 0), ga, e);
  const fu = cl((u - 0.3) / 0.7, 0, 1);
  p.aF = mixA(FAR_REST, aim(s.sF, farEye), R.EASE.io(fu)); p.two = u > 0.45 ? 1 : 0;
  // at rest (owner, rounds 5 and 6: not at the groin, not upright before the chest): REST.pose puts the shut glass well
  // above the belt and off his front; the raise's first and the lowering's last in-between (chest) swing it through
  // REST.mid on the way to / from the eye. The look-through itself (u > 0, not chest) is untouched.
  if (u <= 0 || chest) {
    const r = u <= 0.02 ? REST.pose(s, p.gsw || 0) : REST.mid(s, hx);
    p.aN = r.aN; p.ga = r.ga; p.gl = r.gl ?? 0; p.gAt = r.gAt; p.gz = r.gz; p.aF = FAR_REST; p.two = 0;
  }
  // the far hand up to the brim, shading his eyes, close before his face
  if (shd > 0) { p.aF = mixA(FAR_REST, aim(s.sF, [hx + 8, s.C[1] - 8.6]), shd); p.aF[1] *= 1 - 0.38 * Math.sin(Math.PI * shd); p.shade = shd > 0.35 ? 1 : 0; }
  return p;
};

// the idles: 4 frames: F0 still; F1 one small thing (the clerk's finger off the page, the shut glass dips); F2 the breath;
// F3 breath + that thing + a blink
const IDLE_K = [{ b: 0, t: 0, bl: 0 }, { b: 0, t: 1, bl: 0 }, { b: 1, t: 0, bl: 0 }, { b: 1, t: 1, bl: 1 }];
const idleOf = (ph) => IDLE_K[Math.min(3, Math.floor(ph * 4 + 1e-6))];
const CLERK_REST = (s) => aim(s.sN, PAGE_AT(s));

const SIDE = {
  // ---- the clerk ----
  idle: { n: 4, ms: GAME.idle.ms, loop: true, lag: 0.1,
    pose: (ph) => { const k = idleOf(ph); return clerk({ breath: k.b, blink: k.bl, sway: k.t, book: -0.3 }, (s) => aim(s.sN, PAGE_AT(s, 0, 1.2 * k.t))); } },
  // a coin thumbed up off his hand, watched up and down, caught (the hall flies the coin from `coin` between FLIP_UP and
  // FLIP_DOWN)
  flip: { ...GAME.flip,
    pose: (ph) => {
      const at = track(ph, [[0, 0], [0.1, 1, "io"], [0.9, 1], [1, 0, "io"]]);
      const dy = track(ph, [[0, 0], [0.1, 1.6, "io"], [0.16, -2.4, "in3"], [0.3, 0, "out"], [0.78, 0], [0.84, 1.8, "out"], [0.92, 0, "io"], [1, 0]]);
      const k = bump(ph, 0.16, 0.8);
      return clerk({ breath: k > 0.5 ? 1 : 0, lean: -0.04 * k, book: -0.3 }, (s) => mixA(CLERK_REST(s), aim(s.sN, COIN_AT(s, dy)), at));
    } },
  // the quill out of his beret, three lines entered, the quill tucked back
  write: { ...GAME.write,
    pose: (ph) => {
      const up = track(ph, [[0, 0], [0.1, 1, "io"], [0.14, 1], [0.24, 0, "io"], [0.8, 0], [0.9, 1, "io"], [0.94, 1], [1, 0, "io"]]);
      const w = cl((ph - 0.24) / 0.56, 0, 1), wr = ph > 0.24 && ph < 0.8 ? 1 : 0;
      const line = (w * 3) % 1, d = wr ? -1.8 + 3.6 * line : 0, lift = wr && line > 0.85 ? 1 : 0;
      const down = track(ph, [[0, 0], [0.14, 0], [0.26, 1, "io"], [0.78, 1], [0.9, 0, "io"], [1, 0]]);
      return clerk({ lean: 0.04 * down - 0.02 * up, breath: up > 0.5 ? 1 : 0, book: -0.3 - 0.06 * down, q: ph > 0.12 && ph < 0.92 ? 1 : 0 },
        (s) => mixA(aim(s.sN, PAGE_AT(s, d, lift)), aim(s.sN, HAT_AT(s)), up));
    } },
  // the works pays out: he turns his near shoulder to it (twist) and throws a hand up over his brow to catch the coin it tosses him (`hit`: the catch), weighs it, and
  // brings it down to the page
  pay: { ...GAME.pay,
    pose: (ph) => {
      const up = track(ph, [[0, 0], [0.12, -0.08, "io"], [0.36, 1.06, "out"], [0.42, 1, "io"], [0.7, 0.9, "io"], [0.92, 0, "io"], [1, 0]]);
      const give = track(ph, [[0, 0], [0.42, 0], [0.5, 2.4, "out"], [0.68, 1.2, "io"], [0.9, 0, "io"], [1, 0]]);
      const u = cl(up, 0, 1);
      return clerk({ breath: u > 0.4 ? 1 : 0, lean: -0.06 * u, twist: 1.8 * u, book: -0.3 + 0.12 * u },
        (s) => mixA(CLERK_REST(s), aim(s.sN, UP_AT(s, give)), up));
    } },
  // ---- the watchman ----
  watch: { n: 4, ms: GAME.watch.ms, loop: true, lag: 0.1,
    pose: (ph) => { const k = idleOf(ph); return watchman({ breath: k.b, blink: k.bl, gsw: 0.12 * k.t }); } },
  // a look out: he leans to it, the far hand up to shade his eyes at the brim
  glance: { ...GAME.glance,
    pose: (ph) => { const s = track(ph, [[0, 0], [0.22, 1, "out"], [0.76, 1], [1, 0, "io"]]), pk = bump(ph, 0.3, 0.76); return watchman({ lean: 0.06 * s, breath: pk > 0.5 ? 1 : 0 }, 0, -0.04, s); } },
  // the glass: up to his eye, held on the river, a sweep up the far bank, level, down
  glass: { ...GAME.glass,
    pose: (ph) => {
      const u = track(ph, [[0, 0], [0.05, -0.06, "io"], [0.18, 1, "out"], [0.86, 1], [1, 0, "io"]]);
      const sw = track(ph, [[0, 0], [0.42, 0], [0.56, 1, "io"], [0.72, 1], [0.84, 0, "io"], [1, 0]]), c = cl(u, 0, 1);
      return watchman({ lean: 0.04 * c - 0.08 * sw * c, breath: sw > 0.5 ? 1 : 0 }, c, -0.04 - 0.3 * sw, 0, ph < 0.12 || ph > 0.88);
    } },
};
const WATCH_CLIPS = new Set(["watch", "glance", "glass"]);

const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, clip] of Object.entries(SIDE)) {
  const watch = WATCH_CLIPS.has(name), marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide,
    draw: (sh, F) => { const sk = drawSide(sh, F, { watch }); marks.push(Object.fromEntries(Object.entries(sk.marks).map(([k, v]) => [k, r2(v)]))); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames, ...(clip.hit != null ? { hit: clip.hit } : {}) }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
export const CLIPS = out;
export const SIDE_CLIPS = SIDE;
