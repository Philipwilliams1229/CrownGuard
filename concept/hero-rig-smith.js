// The tower crews (art/briefs/crews-artist.md): THE TRAPSMITH'S SMITH (game figure src/render/pix/fig-smith.js, the hall
// render/halls/trapsmith.js: clips idle / hammer, marks hammer / strike / tongs, one look) remastered in the new style
// (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~42 rows) and animated on the game's skeleton. Built on the bowman pilot
// (concept/hero-rig-bowman.js: a pose from its intent, the hands placed and the arms re-solved by the rig) and the
// squire (a soldier's build, the weapon redrawn from the fist every frame).
//
// THE DESIGN (today's smith, remastered): a flat cap with a brim out over the brow, a short russet beard round the jaw,
// a linen shirt with the sleeves rolled over thick bare forearms, a dark leather apron (a bib on the chest, a skirt to
// the knee, a strap round the neck), grey trousers, dark boots. Three-quarter to screen-right, lit upper left.
// TODAY'S WEAK SPOT, "brown on brown with the machines": the hall is timber and sandstone (mid warm browns), today's
// smith was brown cap / brown coat / brown apron. Now his values and hues stand apart: a SLATE-BLUE shirt (cool, his
// signature colour), a charcoal cap, an apron darker than any timber in the hall, bare skin forearms bright against it,
// a steel-grey hammer head with a pale face.
//
// THE WORK (the hall's): he stands where today's smith stands (trapsmith.js: feet at x - 6.5, y + 4); the hall paints
// the hot iron on the anvil's face 14..22 art px ahead of his feet, its top 24.4 up. The far fist keeps the tongs on the
// iron the whole time (the jaws at TONGS_JAW); the near fist swings the hammer. Poses name the near fist (`gN`, art px
// from the feet) and the haft's angle (`haft`: 0 = lying forward, -PI/2 = upright); the rig solves both arms to the fists.
// CLIPS (today's names, counts, timing):
//   idle    8 f / 2400 ms: the hammer resting on the iron, a breath (chest and head up a pixel), a blink.
//   hammer  12 f / 1000 ms, loop, hit 0.50: ONE BLOW: lift (1-3), the top held (4-5), the strike in one frame (6: the
//           face flat on the iron, the body dropping in behind it, a smear), the bounce (7), the settle (8-11). Frame 0
//           is the idle's frame 0, so at ease the hall chains one blow and the idle without a jump.
// MARKS[clip][frame] = { hammer, strike, tongs }: the hammer head's middle, the middle of its face (where the sparks
// start), the tongs' jaws on the iron; art px from the feet (+x ahead, +y down), read off the drawn skeleton.
// LOOKS: one look (the hall passes no variant): base = LEGEND.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The Trapsmith's smith on the game's skeleton";
export const CREW = true;   // a tower crewman: no walk, front or back (scripts/hero-rig-check.mjs)
export const LEGEND = {
  a: "#050824",
  // the flat cap (charcoal: dark / body / light)
  K: "#2c2e38", L: "#4a4d5e", M: "#6e7186",
  // hair, the russet beard
  H: "#2c2024", b: "#5c2a1c", B: "#8a4228", R: "#ad5c36",
  // skin, the eye's glint and iris, the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", c: "#e8e0cc", i: "#3a3040", m: "#a85a56",
  // the shirt: slate-blue linen (his signature colour, cool against the hall's warm timber)
  f: "#2a3850", F: "#3f5674", v: "#5d7896",
  // the leather apron and belt: darker than any timber in the hall
  n: "#1e1618", N: "#352628", r: "#54403a",
  // trousers (slate grey) and boots (darker)
  p: "#33313a", P: "#55525e", T: "#75717c", j: "#16110f", J: "#2e221e", l: "#4a382c",
  // the hammer's haft
  w: "#3a2618", W: "#6a4a30", u: "#8c6644",
  // steel: the hammer's head and the tongs (dark / body / light, the struck face's glint)
  x: "#4d5e79", X: "#8592a5", y: "#b3c0ce", Z: "#dde5f1",
  // the blow's smear (FX: flies free of him)
  o: "#fff3d2", O: "#c8ccd6",
};
export const LOOKS = { base: { ...LEGEND } };
export const FX = "oO";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: a soldier's legs and spine (the bowman's), a smith's longer, thicker arms and a broader back ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 6.3, fore: 6.1, shN: -4.6, shF: 4.6, hipN: -2.6, hipF: 2.6 };
const L_ARM = BONES.upper + BONES.fore;
const standTall = (p) => KIT.standTall(p, 172, BONES);

// ---- the work's fixed points (today's, in art px from his feet) ----
// the hot iron: 14..22 ahead, its top 24.4 up. The tongs' jaws grip its back end; the far fist holds them low over the
// anvil's face, under the hammer arm.
export const TONGS_JAW = [14.6, -23.6];
const TONGS_HAND = [9.6, -22.6];
const HAFT = 7.2, HW = 2, HL = 3.2, HB = 2.4;   // fist to the head's middle; the head's half-width along the haft; its face's and back's reach across it
const hammerOf = (hand, ang) => {
  const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]];
  const c = [hand[0] + d[0] * HAFT, hand[1] + d[1] * HAFT];
  return { d, n, c, butt: [hand[0] - d[0] * 2.2, hand[1] - d[1] * 2.2], face: [c[0] + n[0] * HL, c[1] + n[1] * HL] };
};

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right: the flat cap (lit upper left) and its brim out over the brow (the brim's
// front is the cap's body tone, so the navy lash under it stands clear); hair at the back; one navy lash over a cream
// glint and an iron-grey eye, the far eye a pixel; the nose proud; a russet beard round the jaw with a rose mouth in it.
// Anchor col 6, the last row (the beard's foot) on the neck point N.
export const HEAD = [
  "...aaaaaa.....",
  "..aMMLLLLLa...",
  ".aMLLLLLLLLa..",
  "aKKKLLLLLLLLLa",
  ".aHHsSaaSSaSa.",
  ".aHsSSciSSiSa.",
  ".abBSSSSSSSSka",
  ".abRBSSSBBBBa.",
  ".abBBBBBBmmBa.",
  "..abBRBBBBBa..",
  "...aabBBBaa...",
];
export const HEAD_AX = 6, HEAD_AY = 10;
const HEAD_BLINK = HEAD.map((r, j) => (j === 5 ? ".aHsSSSSSSSSa." : r));
// the shirt above the belt, no arms (the apron goes over its front). Anchor col 6, row 2 on the chest C.
const CHEST = [
  ".aavvFFFFFaa.",
  "avvFFFFFFFFfa",
  "avFFFFFFFFffa",
  "avFFFFFFFFffa",
  "aFFFFFFFFfffa",
  "aFFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFFFFFFFffa.",
  ".aFFFFFFFffa.",
];
const SHIRT = { body: "shirt", fill: "fFv" };
// the hips: the shirt's tail, the belt, the trousers' seat. Anchor col 6, row 5 on the hips P.
const HIPS = [
  ".aFFFFFFffa.",
  ".aFFFFFFffa.",
  ".aFFFFFFffa.",
  ".aaaaaaaaaa.",
  ".anNNNNNNna.",
  ".aaaaaaaaaa.",
  ".apPPPPPPpa.",
  ".apPPPPPPpa.",
];
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const LEG_R = [2.5, 2.2, 2.0], BOOT_R = [2.2, 2.1];

// ---- a pose from its intent: the body, where the two fists are, the haft's angle ----
const toArm = (sh, t) => { const dx = t[0] - sh[0], dy = t[1] - sh[1]; let a = Math.atan2(dx, dy); if (a < 0) a += TAU; return [a, Math.min(0.995, Math.hypot(dx, dy) / L_ARM), 0]; };
const intent = (k) => {
  const body = { rx: k.rx, drop: k.drop, lean: k.lean, twist: k.twist, rise: k.rise, hx: 0, hy: k.hy, fN: k.fN, fF: k.fF };
  const q = standTall(body), s = R.solve(q, BONES);
  return { ...q, aN: toArm(s.sN, k.gN), aF: toArm(s.sF, k.gF || TONGS_HAND), haft: k.haft, breath: k.breath || 0, blink: k.blink || 0 };
};

// ---- the drawing ----
const W = 48, H = 58, OX = 17.5;
const HIT = 0.5, TOP_T = 0.42;
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5);
  // the far arm (behind him): the rolled sleeve, the bare forearm, the tongs to the iron, the fist on them
  sh.tube([sF, eF], [2.5, 2.3], "fFv", 1, { ...SHIRT, weld: 2.5 });
  sh.tube([eF, hdF], [2.2, 1.9], "sSk", 1.05);
  sh.rod(hdF, TONGS_JAW, "y", 1.2);
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.7, "sSk", 1.3);
  // legs and boots
  const leg = (h, k, an, z) => {
    sh.tube([h, k, an], LEG_R, "pPT", z);
    sh.tube([[k[0] * 0.75 + an[0] * 0.25, k[1] * 0.75 + an[1] * 0.25], an], BOOT_R, "jJl", z + 0.1, { lit: (u) => u < 0.4 });
    sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  };
  leg(hF, kF, anF, 2); leg(hN, kN, anN, 3);
  // the trunk: hips on P, the shirt on the chest
  sh.stamp(HIPS, P[0], P[1], 5, { ax: 6, ay: 5, ...SHIRT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...SHIRT });
  // the leather apron over its front: the bib on the chest, the skirt to the knee (its hem a beat behind), the strap
  // round the neck, the tie at the back of the waist
  const hem = cl(-vx * 0.8, -1, 1);
  sh.poly([[Cb[0] - 0.4, Cb[1] - 2], [Cb[0] + 5.4, Cb[1] - 2], [Cb[0] + 6.2, Cb[1] + 3], [P[0] + 5.7, P[1] - 1.4],
    [P[0] + 6.4 + hem, P[1] + 7], [P[0] - 1.4 + hem, P[1] + 7], [P[0] - 1, P[1] - 1.4], [Cb[0] - 1.4, Cb[1] + 4]], "nNr", 5.3, { lit: () => true });
  sh.line([Cb[0] - 0.4, Cb[1] - 2], [Cb[0] - 3, Cb[1] - 3.2], "n", 5.31);
  sh.line([P[0] - 1.4, P[1] - 1.4], [P[0] - 5, P[1] - 1.4], "N", 5.31);
  // the head on N
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, Nb[0], Nb[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  // the hammer in the near fist: the haft, the steel head across it, its pale struck face
  const Hm = hammerOf(hdN, p.haft ?? 0), q = (a, b) => [Hm.c[0] + Hm.d[0] * a + Hm.n[0] * b, Hm.c[1] + Hm.d[1] * a + Hm.n[1] * b];
  const up = hdN[1] < N[1] + 2.5, zA = up ? 6.3 : 5.85;
  sh.rod(Hm.butt, Hm.c, "W", zA + 0.1);
  sh.poly([q(-HW, -HB), q(HW, -HB), q(HW, HL), q(-HW, HL)], "xXy", zA + 0.12, { lit: () => true });
  sh.line(q(-HW + 0.7, HL - 0.9), q(HW - 0.7, HL - 0.9), "Z", zA + 0.13);
  // the blow's smear on the strike frame
  if (o.clip === "hammer" && Math.abs(F.ph - HIT) < 0.02) smear(sh, F, Hm);
  // the near arm, in front of the trunk (and of his face while the hammer is up): the sleeve rolled above the elbow,
  // the thick bare forearm, the fist on the haft
  sh.tube([[sN[0], sN[1] - br], eN], [2.6, 2.4], "fFv", zA, { ...SHIRT, weld: 2.5 });
  sh.tube([eN, hdN], [2.4, 2.1], "sSk", zA + 0.2);
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 2.0, "sSk", zA + 0.3, { lit: () => true });
  return { ...sk, hammer: Hm };
};
// the smear: a wedge along the arc the hammer's head just came down, from a quarter of the way to just above the head
const smear = (sh, F, Hm) => {
  const s0 = F.at(TOP_T), sN = F.sk.sN, h0 = hammerOf(s0.hdN, s0.p.haft).c, h1 = Hm.c;
  let t0 = Math.atan2(h0[1] - sN[1], h0[0] - sN[0]), t1 = Math.atan2(h1[1] - sN[1], h1[0] - sN[0]);
  const r0 = Math.hypot(h0[0] - sN[0], h0[1] - sN[1]), r1 = Math.hypot(h1[0] - sN[0], h1[1] - sN[1]);
  t0 += (t1 - t0) * 0.25; t1 -= (t1 - t0) * 0.12;
  const n = 12, out = [], inn = [], mid = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, t = t0 + (t1 - t0) * u, r = r0 + (r1 - r0) * u + 2.2, w = 1 + 3 * u;
    out.push([sN[0] + Math.cos(t) * r, sN[1] + Math.sin(t) * r]); inn.push([sN[0] + Math.cos(t) * (r - w), sN[1] + Math.sin(t) * (r - w)]);
    mid.push([sN[0] + Math.cos(t) * (r - w * 0.5), sN[1] + Math.sin(t) * (r - w * 0.5)]);
  }
  sh.poly([...out, ...inn.reverse()], "OOO", 6.05, { noLine: true, lit: () => false });
  sh.poly([...out, ...mid.reverse()], "ooo", 6.06, { noLine: true, lit: () => false });
};

// ---- the keys ----
const STANCE = { fN: [-3.2, 0], fF: [3.1, 0] };
const KEY0 = { rx: 0, drop: 0, lean: 0, twist: 0, rise: 0, hy: 0, haft: 0, breath: 0, blink: 0, ...STANCE, gF: TONGS_HAND };
const REST_K = { ...KEY0, rx: 1, drop: 0, lean: 0.12, twist: 1.3, rise: 0.3, gN: [10.8, -27.6], haft: 0 };
const KEYS = [
  { t: 0, p: REST_K },
  // the lift: the weight going back, the head coming up off the iron
  { t: 0.17, e: "in", p: { ...KEY0, rx: 0.4, drop: 0.2, lean: 0.03, twist: 1.4, rise: 0.8, gN: [10.4, -30.6], haft: -0.85 } },
  // the top: the fist up by his beard, ahead of his face, the haft upright, the trunk drawn up and back (HOLD)
  { t: 0.34, e: "out", p: { ...KEY0, rx: 0, drop: 0, lean: -0.01, twist: 2.0, rise: 1.2, hy: -0.5, gN: [9.6, -33.6], haft: -1.45 } },
  { t: TOP_T, e: "io", p: { ...KEY0, rx: -0.1, drop: 0, lean: -0.03, twist: 2.1, rise: 1.3, hy: -0.6, gN: [9.3, -34], haft: -1.55 } },
  // the strike: one frame, the body dropping in behind it, the face flat on the iron
  { t: HIT, e: "in3", p: { ...KEY0, rx: 1.4, drop: 1.4, lean: 0.18, twist: 1.3, rise: 0, hy: 0.6, gN: [10.8, -27.6], haft: 0 } },
  // the bounce off the iron
  { t: 0.6, e: "out", p: { ...KEY0, rx: 1.3, drop: 1.0, lean: 0.16, twist: 1.3, rise: 0.1, hy: 0.4, gN: [10.6, -29.6], haft: -0.32 } },
  // the settle: the head resting on the iron
  { t: 0.76, e: "io", p: { ...REST_K, drop: 0.4, lean: 0.14, rise: 0.2 } },
  { t: 1, e: "io", p: REST_K },
];
// the idle: 8 frames, the breath (chest and head up a pixel on 2-5), a blink on 6
const IDLE_B = [0, 0, 1, 1, 1, 1, 0, 0];
export const SIDE = {
  idle: { n: 8, ms: 2400, loop: true, lag: 0.08, pose: (ph) => { const f = Math.min(7, Math.floor(ph * 8 + 1e-6)); return intent({ ...REST_K, breath: IDLE_B[f], blink: f === 6 ? 1 : 0 }); } },
  hammer: { n: 12, ms: 1000, loop: true, lag: 0.06, hit: HIT, pose: (ph) => intent(R.sampleKeys(KEYS, ph)) },
};

const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, clip] of Object.entries(SIDE)) {
  const marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => { const sk = drawSide(sh, F, { clip: name }); marks.push({ hammer: r2(sk.hammer.c), strike: r2(sk.hammer.face), tongs: r2(TONGS_JAW) }); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames, ...(clip.hit != null ? { hit: clip.hit } : {}) }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
export const CLIPS = out;
