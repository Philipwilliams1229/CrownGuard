// The tower crews (art/briefs/crews-artist.md): THE FALCONRY'S MISTRESS OF HAWKS (game figure
// src/render/pix/fig-mistress.js; the hall halls/falconry.js asks for idle / cast / call) remastered in the new style
// (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~41 rows, the hat on top) and animated on the game's skeleton. Built on
// Wren's follower archer's build (concept/hero-rig-archer.js: the soldier bones, the stamps' recipe, the kit).
// The still (concept/roster-mistress.js) is this file's own idle written out (scratchpad mistress/still.mjs).
//
// THE DESIGN (today's falconer, remastered): a soft hunting hat, a BYCOCKET (the brim drawn to a point over her brow and
// turned up behind), a gold band, a barred hawk's feather raked back from the band; dark hair under it and a braid down her
// back tied in gold; a belted coat in the hall's colour with a short skirt, a gold collar; dark hose and boots. On the near
// arm a LONG LEATHER GAUNTLET from the fist past the elbow, its flared gilt cuff at the elbow: the hall sets the bird on
// the fist (`glove`). The far arm hangs behind, a bare hand.
// TODAY'S WEAK SPOT FIXED ("the perched bird hides her gauntlet"): the hall draws the perched bird ON the fist, its tail
// hanging ~3 px behind it, so a gauntlet the length of the forearm vanished under it. Now the fist is carried well out in
// front (the elbow ahead of the coat), the gauntlet is pale buff leather, LIGHTER than the coat and the bird's back (value apart, not brown on brown), runs past the
// elbow and ends in a flared gold cuff a pixel proud of the sleeve: the cuff and the leather behind the bird's tail show.
//
// CLIPS (the hall's own names and timing): idle 8 f / 2600 ms (a breath above the belt, the glove riding it; the braid's
// tip and the feather sway; a blink); cast 14 f / 1000 ms, hit 8/13 (0.62: the bird away on frame 8): the glove carried,
// raised to show the bird the field (2-4), the fist swung down and back to her hip with her weight on the back foot (6-7:
// the hall's bird mantles there), the arm thrown out and up with the hand open (8, the cast), the open hand following
// through and settling back to the carry (13 = frame 0); call 8 f / 2200 ms: the Skyknight's falconer waiting for her
// eagle, the glove held up, whistling.
// LOOKS: palette swaps of the one drawing, the hall's variants mews (LEGEND: russet hat, brown coat), court (purple),
// royal (navy hat, blue coat).
// MARKS[clip][frame] = { glove }: the fist's centre (where the bird's feet grip), art px from the feet (+x ahead, +y down),
// read off the drawn skeleton of that very frame.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The Falconry's mistress of hawks on the game's skeleton";
export const CREW = true;   // a tower crewman: no walk, front or back (scripts/hero-rig-check.mjs)
// LEGEND = the mews look (a russet hat, a brown coat)
export const LEGEND = {
  a: "#050824",
  // the hat (dark / body / light), its gold band; the feather (dark bar / body / light)
  q: "#481e22", Q: "#6c302c", U: "#8c4838", g: "#9c7426", G: "#d8ac40",
  w: "#3e2a1e", W: "#8e6038", h: "#b88850",
  // the coat and sleeves (dark / body / light)
  f: "#4e3424", F: "#78543a", v: "#9c7450",
  // the belt
  e: "#2a2024", E: "#4a3a34",
  // the gauntlet's leather: pale buff hawking leather, LIGHTER than the coat (value apart) and than the bird's dark back
  n: "#6a4c36", N: "#a27c54", b: "#c6a070",
  // her hair (dark / body / light)
  r: "#2a1a16", R: "#4e3022", O: "#704a32",
  // skin, her eye, the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", i: "#4a3428", C: "#d6cfc0", m: "#a85a56",
  // hose and boots
  p: "#2f2b2e", P: "#4c4446", t: "#6a5e5a", j: "#2a1e1c", J: "#4e3626", l: "#6e4e36",
};
const look = (o) => ({ ...LEGEND, ...o });
const GREY_FEET = { j: "#1e1e24", J: "#34343c", l: "#4c4c56", p: "#26262c", P: "#3e3e48", t: "#5a5a66" };
export const LOOKS = {
  mews: look({}),
  // the Warhawk Court: a purple hat, a violet coat, near-black hair, dark grey boots and hose
  court: look({ q: "#241e3c", Q: "#382f5e", U: "#504680", f: "#2c2446", F: "#463a6c", v: "#62568c", e: "#1a1626", E: "#2c2640",
    r: "#141014", R: "#2a2024", O: "#3e3234", ...GREY_FEET }),
  // the Royal Aviary: a navy hat, a royal blue coat, chestnut hair
  royal: look({ q: "#18223a", Q: "#283a58", U: "#3e567c", f: "#1e2e4a", F: "#304a74", v: "#4a6a98", e: "#161c2a", E: "#262f44",
    r: "#24160e", R: "#462a1a", O: "#664028", ...GREY_FEET }),
};
export const FX = "";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- her bones: the follower archer's soldier build, a lighter frame (shoulders and hips narrower), the arms a little
// longer so the glove is carried well out in front of the coat (today's had arms x1.2 for the same reason) ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 6.0, fore: 8.6, shN: -4.4, shF: 4.2, hipN: -2.6, hipF: 2.6 };
const ARM = BONES.upper + BONES.fore;
const spread = (p) => ({ ...p, fN: [p.fN[0] + BONES.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + BONES.hipF * 0.85, p.fF[1]] });
const standTall = (p) => KIT.standTall(spread(p), 173, BONES);

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right, under the bycocket: the crown with its gold band, the brim turned up behind
// (screen-left) and drawn to a point over her brow (screen-right); dark hair at the back, the face in front (one navy lash
// over a cream glint and a brown eye, the far eye's lash and iris, the nose, a 2-px rose mouth two rows under the eyes and
// a column behind the far eye, a row of cheek between, as Wren's side face; round 5). Anchor col 7, the last
// row (the neck) on N.
export const HEAD = [
  "......aaaaa.....",
  ".....aUUQQQa....",
  "....aUQQQQQqa...",
  ".aa.aGGGGGgga...",
  "aUqaUQQQQQQQqaa.",
  ".aqqqqqqqqqqqqqa",
  "..aRrraaaaaaaaa.",
  "..aORrssssSSa...",
  ".aORRrsaaSSaSa..",
  ".aRRRrsCiSSiSka.",
  ".arRRrsSSSSSSa..",
  "..arrRssSmmSa...",
  "...aarssSSSa....",
  ".....assSa......",
];
export const HEAD_AX = 7, HEAD_AY = 13;
export const HEAD_BLINK = HEAD.map((r, j) => (j === 9 ? r.slice(0, 6) + "sSSSSSSka." : r));
// calling the eagle: the lips pursed to a whistle (one dark pixel at the mouth's front, the other closed), a row of
// cheek between it and the far eye (owner, round 4: "her right eye is blending into her mouth")
const HEAD_WHISTLE = HEAD.map((r, j) => (j === 11 ? r.slice(0, 9) + "SaSa..." : r));
// the chest with no arms on it: the coat's shoulders, a gold collar at the neck, the bodice to the waist. C = row 2, col 6
const CHEST = [
  "...aagGaa....",
  ".aavFFFFFFaa.",
  "avFFFFFFFFffa",
  "aFFvFFFFFFffa",
  ".aFFFFFFFffa.",
  ".avFFFFFFffa.",
  ".aFFFFFFFfa..",
  ".aFFFFFFFfa..",
  "..aFFFFFFfa..",
  "..avFFFFffa..",
];
// the hips: the coat's waist, the belt and its gold buckle, the short skirt flaring to mid thigh. P = row 5, col 6
const HIPS = [
  "..aFFFFFFfa.",
  ".aFFFFFFFfa.",
  ".aaaaaaaaaa.",
  ".aeEEgGEEea.",
  ".aaaaaaaaaa.",
  ".avFFFFFFfa.",
  "avFFFFFFFffa",
  "avFFfFFFfffa",
  "aFFFfFFFfffa",
  "aaaFfaaFfaaa",
  "...aa..aa...",
];
const COAT = { body: "coat", fill: "fFv" };
// feet, toe to the right (ankle col 2): flat
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const LEG_R = [2.2, 1.9, 1.7], BOOT_R = [2.0, 1.9];
const boot = (sh, k, an, z) => { const c = [k[0] * 0.75 + an[0] * 0.25, k[1] * 0.75 + an[1] * 0.25]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.4 }); };
const leg = (sh, h, k, an, z) => {
  sh.tube([h, k, an], LEG_R, "pPt", z);
  boot(sh, k, an, z + 0.1);
  sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
};

// ---- the far arm: the coat sleeve, a bare hand ----
const farArm = (sh, s, e, hd, z) => {
  sh.tube([s, e, hd], [2.3, 2.0, 1.8], "fFf", z, COAT);
  sh.tube([hd, [hd[0] + 0.01, hd[1]]], 1.5, "sSk", z + 0.1);
};
// the gauntleted fist, closed (the bird grips it): a 3 x 3 block of leather lit on its upper left
// the gauntleted fist, closed (the bird grips it): rounded, the thumb lit along its top, the knuckles bumping down its
// front (light / body / light), shaded underneath. Anchor col 2, row 2 (the fist's centre, the glove mark)
const FIST = [".aaaa.", "abbbba", "aNNNNa", "aNNNba", "anNnna", ".aaaa."];
// round leather: each cell of a limb tube toned by where it lies across the limb, LIT on the side toward the sun (upper
// left), SHADED on the far side, the body between: three tones along the whole gauntlet, so it reads as a round glove
const roundTone = (sh, a, u) => {
  let n = [u[1], -u[0]]; if (n[0] * -0.6 + n[1] * -0.8 < 0) n = [-n[0], -n[1]];
  return (i, j, ch, T) => { const x = i - sh.ox, y = j - (sh.h - 0.5), d = (x - a[0]) * n[0] + (y - a[1]) * n[1]; return d > 0.35 ? T.l : d < -0.75 ? T.d : T.b; };
};
// ---- the glove arm: the coat sleeve to the elbow (welded to the coat at the shoulder), the gauntlet from just above the
// elbow to the fist: a gold cuff flaring open toward the elbow, the leather tapering from it to a narrow wrist, the rounded
// fist; or the hand thrown open on the cast ----
const gloveArm = (sh, s, e, hd, z, open) => {
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, u = [(hd[0] - e[0]) / L, (hd[1] - e[1]) / L];
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  const back = [e[0] - u[0] * 0.9, e[1] - u[1] * 0.9];       // the cuff reaches back over the elbow
  const tone = roundTone(sh, e, u);
  sh.tube([s, e], [2.5, 2.3], "fFv", z, { ...COAT, weld: 1.5 });     // welded only at its root: the arm across her stays a clear shape
  sh.tube([back, m(0.16)], [3.3, 2.8], "gGG", z + 0.05, { tone: (i, j, ch, T) => (tone(i, j, ch, T) === T.d ? "g" : "G") });     // the gilt cuff, flared open at the elbow
  const GL = { body: "glove", fill: "nNb", weld: true };
  sh.tube([m(0.18), m(0.62), m(0.7)], [2.6, 1.9, 1.6], "nNb", z + 0.06, { tone, ...GL });                                         // the leather, tapering
  // the wrist (drawn after the fist, welded to it and the leather: a waist in the outline, no seam across it)
  const wrist = () => sh.tube([m(0.66), [hd[0] - u[0] * 1.6, hd[1] - u[1] * 1.6]], 1.4, "nNb", z + 0.12, { tone, ...GL });
  if (open > 0.5) {
    // the gloved hand thrown open: the palm, the fingers on along the arm, the thumb up
    sh.tube([m(0.86), [hd[0] + u[0] * 2.6, hd[1] + u[1] * 2.6]], [2.0, 1.4], "nNb", z + 0.1, { tone, ...GL });
    sh.tube([hd, [hd[0] + u[1] * 2.2 + u[0] * 0.6, hd[1] - u[0] * 2.2 + u[1] * 0.6]], 1.1, "nNb", z + 0.11, { lit: () => true });
    wrist();
  } else { sh.stamp(FIST, hd[0], hd[1], z + 0.1, { ax: 2, ay: 2, ...GL }); wrist(); }
};
// ---- the braid down her back, from the nape, tied in gold; its tip a beat behind her ----
const braid = (sh, N, z, tip) => {
  const b0 = [N[0] - 4.5, N[1] - 3], b1 = [N[0] - 6 + tip * 0.4, N[1] + 3], b2 = [N[0] - 6.2 + tip, N[1] + 9];
  sh.tube([b0, b1, b2], [2.1, 1.9, 1.5], "rRO", z, { lit: (t) => t < 0.3 || (t > 0.5 && t < 0.7) });
  sh.tube([b2, [b2[0] + 0.01, b2[1] - 0.5]], 1.0, "gGG", z + 0.01, { lit: () => true });
};
// ---- the feather, raked back and up from the hat band; `lift` stands it up (the draw back), negative lays it flat ----
const feather = (sh, N, z, sway, lift) => {
  const r0 = [N[0] - 2.5, N[1] - 13.4], r1 = [N[0] - 6 + sway * 0.4, N[1] - 16.2 - lift * 0.5], r2 = [N[0] - 10.5 + sway, N[1] - 16.8 - lift];
  sh.tube([r0, r1, r2], [1.7, 2.0, 1.2], "wWh", z, { lit: (t) => t < 0.45 });
  const bar = [r1[0] * 0.5 + r2[0] * 0.5, r1[1] * 0.5 + r2[1] * 0.5];
  sh.dot(bar[0], bar[1], "w", z + 0.01);
};

const W = 46, H = 52, OX = 18.5;
export const drawSide = (sh, F) => {
  const { lag1, ph } = F, sk = F.sk, { p, P, C, N, sF, eF, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vy = cl(lag1.C[1] - C[1], -2, 2);
  // the breath: shoulders, chest, head and the carried glove arm lift a whole pixel; the hips and belt stay
  const br = p.breath || 0;
  const up = (v) => [v[0], v[1] - br];
  const sN = up(sk.sN), eN = up(sk.eN), hdN = up(sk.hdN);
  const Cb = up(C), Nb = up(N);
  // the far arm behind her
  farArm(sh, up(sF), eF, hdF, 2);
  // legs
  leg(sh, hF, kF, anF, 3); leg(sh, hN, kN, anN, 4);
  // the trunk: the hips and skirt on P (the hem a beat behind), the chest on C
  const hem = Math.round(cl(-vx * 0.6, -1, 1));
  sh.stamp(HIPS.slice(0, 7), P[0], P[1], 5, { ax: 6, ay: 5, ...COAT });
  sh.stamp(HIPS.slice(7), P[0] + hem, P[1] + 2, 5.02, { ax: 6, ay: 0, ...COAT });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...COAT });
  // the head on N, its bob a beat late; the braid on her back and the feather behind the crown
  const hN0 = [Nb[0] + (p.hx || 0), Nb[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  const tip = Math.round(cl((p.tip || 0) - vx * 1.2, -2, 2));
  braid(sh, hN0, 5.2, tip);
  feather(sh, hN0, 5.9, Math.round(cl((p.sway || 0) - vx, -2, 2)), Math.round(cl((p.plume || 0) * 2.5 + vy, -2, 3)));
  sh.stamp(p.blink ? HEAD_BLINK : p.whistle ? HEAD_WHISTLE : HEAD, hN0[0], hN0[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  // the glove arm in front of her
  gloveArm(sh, sN, eN, hdN, 6.3, p.open || 0);
  return { ...sk, sN, eN, hdN };
};

// ---- the poses ----
// Each key is a body pose plus where the GLOVE is (art px from the feet): `to` turns that into the glove arm's angle and
// reach about the shoulder of THAT pose (today's figure's own recipe), so between keys the fist swings on an arc. Today's
// points (fig-mistress.js) x ~0.8 for her soldier's build, the carry held further out so the gauntlet clears the bird.
const to = (pose, g) => {
  const q = standTall(pose), s = R.solve(q, BONES).sN, dx = g[0] - s[0], dy = g[1] - s[1];
  return { ...pose, aN: [Math.atan2(dx, dy), Math.min(0.985, Math.hypot(dx, dy) / ARM), 0] };
};
const BASE = { rx: 0, drop: 0, rise: 0, lean: 0, twist: 2.0, hx: 0, hy: 0, aF: [-0.25, 0.92, 0], fN: [-2.2, 0], fF: [2.0, 0], open: 0, plume: 0, sway: 0, tip: 0, blink: 0, breath: 0, whistle: 0 };
const GLOVE = [10.8, -22.4];
const CARRY = to(BASE, GLOVE);
const PRESENT = to({ ...BASE, rx: 0.6, lean: 0.03, twist: 2.3, rise: 0.4, aF: [-0.3, 0.9, 0], plume: 0.3 }, [14, -30.5]);
const PRESENT2 = to({ ...BASE, rx: 0.8, lean: 0.04, twist: 2.35, rise: 0.6, aF: [-0.34, 0.9, 0], plume: 0.2 }, [14.3, -31.2]);
const DRAW = to({ ...BASE, rx: -1.4, lean: -0.1, twist: 1.2, aF: [-0.4, 0.9, 0], plume: 0.9, tip: 1 }, [5.4, -16.5]);
const DRAW2 = to({ ...BASE, rx: -1.8, lean: -0.13, twist: 1.0, aF: [-0.36, 0.9, 0], plume: 1, tip: 1 }, [4.8, -16]);
const CAST = to({ ...BASE, rx: 1.6, lean: 0.08, twist: 2.6, rise: 0.6, hx: 0.2, aF: [-0.55, 0.95, 0], open: 1, plume: -0.6, tip: -1 }, [17, -33.5]);
const FOLLOW = to({ ...BASE, rx: 1.4, lean: 0.07, twist: 2.4, hx: 0.2, aF: [-0.42, 0.92, 0], open: 1, plume: -0.6, tip: -1 }, [15.5, -27]);
const STEP = to({ ...BASE, rx: 0.6, lean: 0.04, twist: 2.1, aF: [-0.3, 0.92, 0], plume: 0.2 }, [11.8, -22.8]);
const T = (f) => f / 13;
// the idle (8 frames, today's): the breath over frames 2-5, the braid's tip and the feather a pixel behind it, a blink on 6
const IDLE_K = [
  { breath: 0, tip: 0, sway: 0, blink: 0 }, { breath: 0, tip: 0, sway: 0, blink: 0 }, { breath: 1, tip: 0, sway: 0, blink: 0 }, { breath: 1, tip: -1, sway: 0, blink: 0 },
  { breath: 1, tip: -1, sway: -1, blink: 0 }, { breath: 1, tip: 0, sway: -1, blink: 0 }, { breath: 0, tip: 0, sway: 0, blink: 1 }, { breath: 0, tip: 0, sway: 0, blink: 0 },
];
const CALL_K = [
  { breath: 0, whistle: 0, sway: 0 }, { breath: 0, whistle: 1, sway: 0 }, { breath: 1, whistle: 1, sway: 0 }, { breath: 1, whistle: 1, sway: -1 },
  { breath: 1, whistle: 0, sway: -1 }, { breath: 1, whistle: 0, sway: 0 }, { breath: 0, whistle: 1, sway: 0 }, { breath: 0, whistle: 1, sway: 0 },
];
const PRESENT_CALL = to({ ...BASE, rx: 0.6, lean: 0.03, twist: 2.3, aF: [-0.3, 0.9, 0], plume: 0.2 }, [14, -30.5]);
export const SIDE = {
  idle: { n: 8, ms: 2600, loop: true, lag: 0.12, pose: (ph) => standTall({ ...CARRY, ...IDLE_K[Math.min(7, Math.floor(ph * 8 + 1e-6))] }) },
  cast: {
    n: 14, ms: 1000, loop: false, lag: 0.07, hit: 8 / 13,
    pose: (ph) => standTall(R.sampleKeys([
      { t: 0, p: CARRY },
      { t: T(2), e: "io", p: PRESENT },
      { t: T(4), e: "io", p: PRESENT2 },
      { t: T(6), e: "io", p: DRAW },
      { t: T(7), e: "out", p: DRAW2 },
      { t: T(8), e: "in3", p: CAST },
      { t: T(10), e: "out", p: FOLLOW },
      { t: T(12), e: "io", p: STEP },
      { t: 1, e: "io", p: CARRY },
    ], ph)),
  },
  call: { n: 8, ms: 2200, loop: true, lag: 0.12, pose: (ph) => standTall({ ...PRESENT_CALL, ...CALL_K[Math.min(7, Math.floor(ph * 8 + 1e-6))] }) },
};

const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, clip] of Object.entries(SIDE)) {
  const marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => { const sk = drawSide(sh, F); marks.push({ glove: r2(sk.hdN) }); return sk; } });
  out[name] = { ms: b.ms, frames: b.frames, ...(clip.hit ? { hit: Math.round(clip.hit * 100) / 100 } : {}) }; PROBLEMS.push(...b.problems);
  MARKS[name] = marks;
}
export const CLIPS = out;
