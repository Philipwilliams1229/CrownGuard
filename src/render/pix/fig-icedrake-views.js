// ============ FIGURES: the ICE DRAKE, FRONT (flying at us) and BACK (flying away) ============
// The dragon's small cold cousin (fig-icedrake.js): pale blue scales, white belly, icicle crest and spines, a tail
// ending in a blade of ice, glacier-blue wings, cold white eyes. `walk` IS the wingbeat, so both views play the
// SIDE's own clip (same pose, lag) and read the same numbers: the wing's arm angle `a`, the fingers' lagging angles
// (`lag1`, `lag2`), the fan `sp`, the body bob `by`, the tail wave. One drawer `make(s)`: s = +1 FRONT, -1 BACK.
//   FRONT: chest end-on with its white belly, the neck rising to a head seen from the snout (two cold eyes, two
//          nostrils, the crest's icicle horns sweeping up either side), wings spread to BOTH sides, tucked feet
//          under the chest, the tail's ice blade peeking under the body.
//   BACK:  the rump, icicle spines in a column up the back and neck, the back of the head and horns, the tail coming
//          at us and down ending in the ice blade, the wings from above (a tone darker), over the shoulders.
// Sun upper LEFT of the screen, drawn unmirrored. Same hover as the side (the body 22 art px above its ground).
import { mat, flat } from "./pix.js";
import { HUMAN } from "./rig.js";
import { CLIPS as SIDE, BOX as SIDE_BOX } from "./fig-icedrake.js";

const ICE = mat("#9cc2d8"), BELLY = mat("#eef4f4"), MEM = mat("#6f9fc4"), MEMF = mat("#557f9c"), CREST = mat("#e4f6ff"), BONEW = mat("#bfd8e8");
const EYE = flat("#e8fbff", { emis: true }), PUP = flat("#26405a"), MOUTH = flat("#2a3450");

export const BOX = { w: 128, h: SIDE_BOX.h, ox: 64, oy: SIDE_BOX.oy };
const HOVER = 22, TAU = Math.PI * 2, ARM = 11.5, K = 1.5;
const FING = [[17, 0.12], [18.5, 0.82], [16, 1.55]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// a wing seen end-on, spread to side sd; z by view; M the membrane tone
const wing = (px, sd, s, p, p1, p2, B, z, far) => {
  const sp = p.sp, a = p.a, aT = p1.a, aM = p2.a;
  const S = [B[0] + sd * 4, B[1] - 3.6];
  const W = [S[0] + sd * Math.cos(a) * ARM * K, S[1] - Math.sin(a) * ARM * K];
  // finger tips: along the span at the lagging angle, the fan showing as a rise / fall (forward = toward us = lower)
  const T = FING.map(([l, f]) => {
    const ang = aT - f * sp * 0.45, fo = Math.sin(f * sp) * l * K * 0.35 * s;
    return [W[0] + sd * Math.cos(ang) * l * K * Math.cos(f * sp * 0.5), W[1] - Math.sin(ang) * l * K + fo * 0.6];
  });
  const H = [B[0] + sd * 6.4, B[1] + 1.2];
  const drag = (aM - a) * 3;
  const sc = (q, r, d = 0.3) => { const m = mix(mix(q, r, 0.5), W, d); return [m[0], m[1] - drag]; };
  const lit = sd < 0 ? 1 : 0, M = far ? MEMF : MEM, fx = (t) => Math.min(4, t + lit);
  px.part();
  px.poly([W, T[0], sc(T[0], T[1]), T[1]], M, z, { fix: fx(3) });
  px.poly([W, T[1], sc(T[1], T[2]), T[2]], M, z, { fix: fx(2) });
  px.poly([S, W, T[2], sc(T[2], H, 0.2), H], M, z, { fix: fx(1) });
  for (let i = 1; i < 3; i++) px.line(W[0], W[1], T[i][0], T[i][1], M, z + 0.02, { fix: 1 });
  px.line(S[0], S[1], W[0], W[1], BONEW, z + 0.03, { fix: sd < 0 ? 3 : 2 });
  px.line(W[0], W[1], T[0][0], T[0][1], BONEW, z + 0.03, { fix: sd < 0 ? 3 : 2 });
  px.poly([[W[0] - 1, W[1]], [W[0] + 1, W[1]], [W[0] - sd * 0.5, W[1] - 4]], CREST, z + 0.04, { fix: 3 });
};

const make = (s) => (px, F) => {
  const p = F.sk.p, p1 = F.lag1.p, p2 = F.lag2.p, front = s > 0;
  const by = p.by || 0, B = [0, -HOVER + by], dang = (p1.by || 0) - by;
  const tw = [p.t1 || 0, p.t2 || 0, p.t3 || 0, p.t4 || 0];
  const sway = tw[2] * 0.5;

  // wings: FRONT behind the shoulders (below the body), BACK over them (nearer the camera)
  const wz = front ? 0.5 : 4.5;
  wing(px, -1, s, p, p1, p2, B, wz, !front);
  wing(px, 1, s, p, p1, p2, B, wz, !front);

  // the legs tucked under (the feet either side), dangling a beat behind
  px.part();
  for (const sd of [-1, 1]) {
    const x = sd * 4.6, o = { bias: sd < 0 ? 0 : -1, cast: 1, floor: 1 };
    px.capsule(B[0] + x, B[1] + 3, 2, B[0] + x + sd * 1.6, B[1] + 7.4 + dang, 1.4, ICE, front ? 3.4 : 2.6, o);
    px.capsule(B[0] + x + sd * 1.6, B[1] + 7.4 + dang, 1.4, B[0] + x + sd * 0.8, B[1] + 10.4 + dang, 1, ICE, front ? 3.4 : 2.6, o);
  }

  // the neck: a column up to the head
  const hy = Math.round(B[1] - 15 + (p.coil || 0) * 2);
  px.part();
  px.capsule(0, B[1] - 2, 3.8, 0, hy + 3, 2.8, ICE, front ? 3.2 : 1.8, { cast: 1, floor: 1 });
  if (front) { px.part(); px.capsule(0, B[1] - 2, 1.9, 0, hy + 5, 1.4, BELLY, 3.3, { cast: 0 }); }

  // the barrel
  px.part();
  px.ellipse(0, B[1], front ? 6.4 : 6.6, 6.6, ICE, 3, { cast: 1, floor: 1 });
  if (front) { px.part(); px.ellipse(0, B[1] + 1.6, 3.1, 5, BELLY, 3.3, { cast: 0 }); }
  else {
    // the haunches standing off the flanks
    px.part();
    for (const sd of [-1, 1]) px.ellipse(sd * 5.4, B[1] + 2, 2.8, 4, ICE, 3.6, { fix: sd < 0 ? 3 : 1, cast: 1 });
  }

  if (front) {
    // the tail's ice blade peeking out under the body
    px.part();
    px.capsule(0, B[1] + 4, 2.4, sway * 0.4, B[1] + 9 + dang * 0.6, 1.6, ICE, 1.2, { cast: 1 });
    px.part();
    const sx = sway * 0.5, sy = B[1] + 11 + dang * 0.8;
    px.poly([[sx - 1, sy - 2], [sx + 1, sy - 2], [sx + 3, sy + 1.4], [sx, sy + 5], [sx - 3, sy + 1.4]], CREST, 1.3, { fix: 2 });
  } else {
    // the tail coming at us and down, ending in the blade
    const t = [[0, B[1] + 3], [sway * 0.3, B[1] + 6.4], [sway * 0.7, B[1] + 9.6 + dang * 0.5], [sway, B[1] + 12.4 + dang * 0.8]];
    px.part();
    px.capsule(t[0][0], t[0][1], 4.2, t[1][0], t[1][1], 3.2, ICE, 5, { cast: 1, floor: 1 });
    px.capsule(t[1][0], t[1][1], 3.2, t[2][0], t[2][1], 2.2, ICE, 5, { cast: 1, floor: 1 });
    px.capsule(t[2][0], t[2][1], 2.2, t[3][0], t[3][1], 1.4, ICE, 5, { cast: 1, floor: 1 });
    px.part();
    const sx = t[3][0], sy = t[3][1] + 1;
    px.poly([[sx - 0.9, sy - 1], [sx + 0.9, sy - 1], [sx + 3.2, sy + 2], [sx, sy + 7], [sx - 3.2, sy + 2]], CREST, 5.1, { fix: 3 });
  }

  // the head
  if (front) {
    px.part();
    for (const sd of [-1, 1]) px.poly([[sd * 1.6, hy - 2.4], [sd * 3.8, hy - 2.4], [sd * 6.6, hy - 10.4], [sd * 5, hy - 10.6]], CREST, 5.9, { fix: sd < 0 ? 4 : 3 });
    px.part(); px.tag("head");
    px.ellipse(0, hy, 5.2, 4.6, ICE, 6, { cast: 1, floor: 1 });
    px.ellipse(0, hy + 3.4, 3.2, 3.4, ICE, 6.1, { fix: 3 });             // the muzzle, toward us
    px.ellipse(-1, hy - 2.6, 3.2, 1.6, ICE, 6.12, { fix: 4, noLine: true });
    px.part();
    px.ellipse(0, hy + 7.2, 2.6, 1.8, BELLY, 6.2, { fix: 3 });           // the pale chin
    px.dot(-1.5, hy + 3.4, MOUTH, 6.4, { noLine: true }); px.dot(1.5, hy + 3.4, MOUTH, 6.4, { noLine: true });
    px.line(-2.6, hy + 5.6, 2.6, hy + 5.6, MOUTH, 6.4, { noLine: true });
    px.rect(-3, hy + 5.6, 1, 2, CREST, 6.45, { fix: 4, noLine: true });
    px.rect(2, hy + 5.6, 1, 2, CREST, 6.45, { fix: 3, noLine: true });
    for (const sd of [-1, 1]) {   // two cold eyes, the right a pixel lower
      const ex = sd < 0 ? -4 : 2, ey = hy - 1 + (sd > 0 ? 1 : 0);
      px.rect(ex - 1, ey - 1, 4, 4, PUP, 6.48, { noLine: true });
      px.rect(ex, ey, 2, 2, EYE, 6.5, { fix: 3, noLine: true });
    }
    px.part();
    px.tag(null);
  } else {
    // BACK: the horns swept back past the skull, the skull's back
    px.part();
    for (const sd of [-1, 1]) px.poly([[sd * 2.2, hy - 2], [sd * 4.4, hy - 1], [sd * 7.6, hy + 4], [sd * 6, hy + 4.4]], CREST, 4.6, { fix: sd < 0 ? 4 : 3 });
    px.part(); const kid = px._pid;
    px.ellipse(0, hy, 5, 4.6, ICE, 1.5, { cast: 1, floor: 1 });
    px.toneLine(-1.8, hy - 4, -1.8, hy + 3, 1, kid); px.toneLine(2, hy - 4, 2, hy + 3, -1, kid);
  }

  // the icicle crest: FRONT a few behind the head, BACK a column from the head to the tail
  px.part();
  if (!front) {
    for (let y = hy + 4, i = 0; y < B[1] + 3; y += 3.8, i++) {
      px.poly([[-1.4, y], [1.4, y], [0, y - 4.6 - (y > B[1] - 8 ? 1 : 0)]], CREST, 6 + i * 0.01, { fix: 3 });
    }
  }
  return {};
};

const walk = { ...SIDE.walk };
export const FRONT = { NAME: "icedrake-front", BOX, BONES: HUMAN, draw: make(1), CLIPS: { walk } };
export const BACK = { NAME: "icedrake-back", BOX, BONES: HUMAN, draw: make(-1), CLIPS: { walk } };
