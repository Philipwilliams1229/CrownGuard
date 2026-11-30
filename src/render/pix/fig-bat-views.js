// ============ FIGURES: the FELL BAT, FRONT (flying at us) and BACK (flying away) ============
// The side figure's bat (fig-bat.js): a furry egg-body hovering 16 px over its ground point, big ears, two red
// eyes, a snub pink nose, fangs, membrane wings of plum skin on pink bones. `walk` IS the wingbeat, so both views
// play the SIDE's own clip and read the same pose numbers (a, sp, by, and the lagged a one and two beats back).
// One drawer `make(s)`: s = +1 FRONT, -1 BACK. Sun upper LEFT of the screen, drawn unmirrored.
//   FRONT: the head square on: both big ears up, two red eyes under dark brows, the pink snub nose, the mouth
//          with a fang either side; the pale ruff on the chest, tiny feet tucked below; a wing out to each side.
//   BACK:  both ears from behind (their pink hidden), the back of the skull with a seam, the furry back with a
//          dark spine line, the feet trailing under the rump; the wings lie over the shoulders (in pix.js higher
//          z is nearer the camera, and the camera is behind).
import { mat, flat } from "./pix.js";
import { HUMAN } from "./rig.js";
import { CLIPS as SIDE } from "./fig-bat.js";

const FUR = mat("#4a3a48"), RUFF = mat("#6a5868"), MEM = mat("#6a4a62"), PINK = mat("#8a5a6a"), FANG = mat("#ece0c4");
const EYE = flat("#e05248", { emis: true }), GLINT = flat("#ffb070", { emis: true }), MOUTH = flat("#2a1c24");

// K fur, k a tone down, d dark socket, p ear pink, E eye (e glint), N nose (n shade), M mouth, T fang
const HEAD_F = [
  "KK.....KK",
  "KpK...KpK",
  "KpKKKKKpK",
  ".KKKKKKK.",
  ".KdKKKdK.",
  ".KEKKKEK.",
  ".KeKnNKK.",
  ".kKNNNKk.",
  ".kTMMMTk.",
  "..kkTkk..",
];
const HEAD_B = [
  "KK.....KK",
  "KkK...KkK",
  "KkKKKKKkK",
  ".KKKKKKK.",
  ".KKKkKKK.",
  ".kKKkKKk.",
];
const LEG = {
  K: { m: FUR, fix: 2 }, k: { m: FUR, fix: 1 }, d: { m: FUR, fix: 0 }, p: { m: PINK, fix: 2 },
  E: { m: EYE }, e: { m: GLINT }, N: { m: PINK, fix: 3 }, n: { m: PINK, fix: 1 }, M: { m: MOUTH }, T: { m: FANG, fix: 4 },
};

export const BOX = { w: 44, h: 46, ox: 22, oy: 39 };
const HOVER = 16, ARM = 5.4;
const FING = [[7.6, 0.12], [8, 0.82], [7, 1.55]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// one wing out to side sgn (-1 screen left, +1 right); same bones as the side's, the fingers fanning down
const wing = (px, S, H, sgn, a, aT, aM, sp, z) => {
  const dir = (ang, l) => [sgn * Math.cos(ang) * l, -Math.sin(ang) * l];
  const W = add(S, dir(a, ARM));
  const T = FING.map(([l, f]) => add(W, dir(aT - f * sp, l)));
  const drag = (aM - a) * 1.6;
  const sc = (p, q, d = 0.34) => { const m = mix(mix(p, q, 0.5), W, d); return [m[0], m[1] - drag]; };
  const lit = sgn < 0 ? 1 : 0;
  const t = [2 + lit, 2 + lit - 1 + 1, 1 + lit];
  px.part();
  px.poly([W, T[0], sc(T[0], T[1]), T[1]], MEM, z, { fix: t[0] });
  px.poly([W, T[1], sc(T[1], T[2]), T[2]], MEM, z, { fix: t[1] });
  px.poly([S, W, T[2], sc(T[2], H, 0.2), H], MEM, z, { fix: t[2] });
  for (let i = 1; i < 3; i++) px.line(W[0], W[1], T[i][0], T[i][1], MEM, z + 0.02, { fix: lit });
  px.line(S[0], S[1], W[0], W[1], PINK, z + 0.03, { fix: 1 + 2 * lit });
  px.line(W[0], W[1], T[0][0], T[0][1], PINK, z + 0.03, { fix: 1 + 2 * lit });
  px.dot(W[0], W[1] - 1, FANG, z + 0.04, { fix: 2 + lit });   // the thumb claw
};

const make = (s) => (px, { sk, lag1, lag2 }) => {
  const p = sk.p, p1 = lag1.p, p2 = lag2.p, front = s > 0;
  const B = [0, Math.round(-HOVER + p.by)];
  const wz = front ? 1 : 5;
  for (const sd of [-1, 1])
    wing(px, add(B, [sd * 2.6, -1.6]), add(B, [sd * 2.4, 3.4]), sd, p.a, p1.a, p2.a, p.sp, wz);
  // tiny feet: tucked under the chest in FRONT, trailing under the rump in BACK
  px.part();
  px.line(B[0] - 1.6, B[1] + 5.4, B[0] - 1.8, B[1] + 7.2, PINK, front ? 2 : 3, { fix: 1 });
  px.line(B[0] + 1.8, B[1] + 5.4, B[0] + 2, B[1] + 7.2, PINK, front ? 2 : 3, { fix: 1 });
  if (front) {
    // the body: a furry egg with a pale ruff down the chest
    px.part();
    px.ellipse(B[0] + 0.5, B[1] + 2.4, 3.6, 4.2, FUR, 4, { floor: 1 });
    px.rect(B[0] - 0.5, B[1] + 1, 3, 4, RUFF, 4.05, { fix: 2 });
    px.dot(B[0] + 0.5, B[1] + 5.5, RUFF, 4.05, { fix: 1 });
    px.part();
    px.stamp(HEAD_F, B[0] - 4, B[1] - 8, LEG, 6);
  } else {
    // the head behind (only the ears and the crown clear the shoulders), then the back over it
    px.part();
    px.stamp(HEAD_B, B[0] - 4, B[1] - 8, LEG, 3);
    px.part();
    px.ellipse(B[0] + 0.5, B[1] + 1.6, 3.9, 4.8, FUR, 4, { floor: 1, vb: -0.2 });
    px.line(B[0] + 0.5, B[1] - 1, B[0] + 0.5, B[1] + 5, FUR, 4.05, { fix: 0 });
    px.rect(B[0] - 2, B[1] + 0, 2, 3, RUFF, 4.05, { fix: 2 }); px.dot(B[0] + 2, B[1] + 1, RUFF, 4.05, { fix: 1 });
  }
  return {};
};

const walk = { ...SIDE.walk };
export const FRONT = { NAME: "bat-front", BOX, BONES: HUMAN, draw: make(1), CLIPS: { walk } };
export const BACK = { NAME: "bat-back", BOX, BONES: HUMAN, draw: make(-1), CLIPS: { walk } };
