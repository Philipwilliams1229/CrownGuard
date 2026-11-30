// ============ FIGURES: the DRAGON, FRONT (flying at us) and BACK (flying away) ============
// The Greenwood's boss of fig-dragon.js: deep red hide, cream throat and belly plates, wine wings, pale horns,
// gold slit eyes, a spined back and a spade-tipped tail. `walk` IS the wingbeat, so both views play the SIDE's own
// clip (same n, ms, `wp`, `amp`) and read the same beat (flapAt / handAt / bobAt copied from the side file, with
// the same arm, forearm and finger lengths): raised = tips high, down = tips low, the hand a beat behind the arm.
// One drawer `make(s)`: s = +1 FRONT, -1 BACK. The barrel hangs ~30 art px over its ground point, as in the side.
//   FRONT: the chest end-on with its cream plates down the middle, the neck rising to the head, which is seen
//          from the snout: the muzzle toward us, two nostrils, both gold eyes under the brow, horns sweeping out
//          and up either side, cheek frills, the cream chin; the wings spread to BOTH sides from behind the
//          shoulders (membrane seen from below and in front); forelegs folded under the chest, the hind feet
//          tucked either side behind it; the tail hidden behind the barrel, its spade peeking under.
//   BACK: the rump with the haunches either side; the tail coming at us and down, its spade below; the spine
//         ridge in a column up the middle to the neck; the back of the neck and head (horns swept past the
//         skull, frill either side) at the top; the wings spread both sides, membranes seen from above (darker),
//         lying over the shoulders (in pix.js higher z is nearer the camera: the camera is behind).
// Sun upper LEFT of the screen, drawn unmirrored.
import { mat, flat } from "./pix.js";
import { HUMAN, EASE } from "./rig.js";
import { CLIPS as SIDE, surgeAt } from "./fig-dragon.js";

const RED = mat("#b4463a"), BELLY = mat("#ecd4a2"), MEM = mat("#6c2630"), MEMF = mat("#501c28"), SPINE = mat("#4e1c28"), HORN = mat("#e8dfc6"), HORNF = mat("#b0a080"), FANG = mat("#f6eedc");
const EYE = flat("#e8c14a", { emis: true }), EYEH = flat("#fff2a8", { emis: true }), PUP = flat("#1a1016"), MOUTH = flat("#3a1018");

export const BOX = { w: 244, h: 164, ox: 122, oy: 142 };   // the side's oy is 128: 14 more room above for the raised wings
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const frac = (v) => v - Math.floor(v);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---- the beat, copied from fig-dragon.js (same numbers, so the wings keep the side's time) ----
const UP = 62 * RAD, DOWN = -24 * RAD, DS = 0.4;
const flapAt = (w, amp) => {
  w = frac(w);
  const md = (UP + DOWN) / 2;
  if (w < DS) return { phi: md + (UP + (DOWN - UP) * EASE.io(w / DS) - md) * amp, fold: 0 };
  const u = (w - DS) / (1 - DS);
  return { phi: md + (DOWN + (UP - DOWN) * EASE.io(u) - md) * amp, fold: Math.sin(Math.PI * u) * amp };
};
const HAND = [[0, 60], [0.07, 62], [0.45, -24], [0.62, -36], [1, 60]];
const handAt = (w, amp) => {
  w = frac(w);
  const md = (UP + DOWN) / 2;
  for (let i = 0; i + 1 < HAND.length; i++) if (w <= HAND[i + 1][0]) {
    const [a0, a] = HAND[i], [b0, bb] = HAND[i + 1];
    return md + ((a + (bb - a) * EASE.io((w - a0) / (b0 - a0))) * RAD - md) * amp;
  }
  return UP;
};
const bobAt = (w, amp) => -3.6 * amp * Math.cos(TAU * (w - 0.46));
const UPPER = 16, FORE = 24, FLEN = [24, 46, 49, 48], FDEG = [38, -3, -41, -79];

const bez = (a, c, b, n = 6) => { const out = []; for (let i = 1; i < n; i++) { const t = i / n, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return out; };
const fan = (W, A, B) => {
  const la = Math.hypot(A[0] - W[0], A[1] - W[1]) || 1, lb = Math.hypot(B[0] - W[0], B[1] - W[1]) || 1;
  const ax = (A[0] - W[0]) / la, ay = (A[1] - W[1]) / la, bx = (B[0] - W[0]) / lb, by = (B[1] - W[1]) / lb;
  return (x, y) => { const vx = x - W[0], vy = y - W[1], ca = Math.abs(ax * vy - ay * vx), cb = Math.abs(bx * vy - by * vx); return ca / (ca + cb + 1e-6); };
};
const fillPoly = (px, pts, z, fn) => {
  let y0 = 1e9, y1 = -1e9;
  for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let j = Math.floor(y0); j <= Math.ceil(y1); j++) {
    const py = j + 0.5, xs = [];
    for (let a = 0; a < pts.length; a++) {
      const p = pts[a], q = pts[(a + 1) % pts.length];
      if ((p[1] <= py && q[1] > py) || (q[1] <= py && p[1] > py)) xs.push(p[0] + ((py - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
    }
    xs.sort((a, b) => a - b);
    for (let s = 0; s + 1 < xs.length; s += 2) for (let i = Math.ceil(xs[s] - 0.5); i <= Math.floor(xs[s + 1] - 0.5); i++) { const o = fn(i + 0.5, py); if (o) px.dot(i + 0.5, py, o.m, z, o); }
  }
};

// ---- a wing seen end-on: hinged at the shoulder, spread out to side sd (-1 screen left, +1 right).
// Same bones as the side (arm 16, forearm 24, fingers 24-49) laid out along the span; the finger fan's
// forward / back spread shows only as a little rise or fall (s: +1 FRONT, forward is toward us = lower).
const wing = (px, sd, s, w, amp, b, z, M) => {
  const k = 1.15, R = [sd * 10, -46 + b];
  const fa = flapAt(w, amp), hc = handAt(w, amp), hm = handAt(w - 0.07, amp), hb = fa.phi + (hc - fa.phi) * 0.35, f = fa.fold;
  const seg = (p, len, deg, phi) => {
    const du = Math.sin(deg * RAD) * len, ds = Math.cos(deg * RAD) * len;
    return [p[0] + sd * Math.cos(phi) * ds * k, p[1] - Math.sin(phi) * ds * k + s * du * 0.6 * k];
  };
  const E = seg(R, UPPER, -35 - 18 * f, fa.phi), W = seg(E, FORE, 28 + 16 * f, hb);
  const th = FDEG.map((d) => 38 + (d - 38) * (1 - 0.25 * f) - 10 * f);
  const T = th.map((d, i) => seg(W, FLEN[i], d, hc)), Tm = th.map((d, i) => seg(W, FLEN[i], d, hm));
  const B = [sd * 13, -29 + b];                       // where the trailing edge meets the flank
  const lit = sd < 0 ? 1 : 0;                         // the sun is upper left
  const O = [1, 2, 3].map((t) => ({ m: M, fix: Math.min(4, t + lit), n: [0.3 * sd, 0.4, 0.86], cast: 0 }));
  const tone = (q) => O[q < 0.3 ? 2 : q > 0.74 ? 0 : 1];
  px.part();
  const edge = [];
  for (let i = 0; i < 3; i++) {
    const c = mix(mix(Tm[i], Tm[i + 1], 0.5), W, 0.46), cv = bez(T[i], c, T[i + 1]), a = fan(W, T[i], T[i + 1]);
    fillPoly(px, [W, T[i], ...cv, T[i + 1]], z, (x, y) => tone(a(x, y)));
    edge.push([T[i], ...cv, T[i + 1]]);
  }
  {
    const c = mix(mix(Tm[3], B, 0.5), E, 0.4), cv = bez(T[3], c, B), a = fan(W, T[3], B);
    fillPoly(px, [R, E, W, T[3], ...cv, B], z, (x, y) => { const q = a(x, y); return O[q < 0.24 ? 2 : q > 0.9 ? 0 : 1]; });
    edge.push([T[3], ...cv, B]);
  }
  for (const e of edge) for (let i = 0; i + 1 < e.length; i++) px.line(e[i][0], e[i][1], e[i + 1][0], e[i + 1][1], M, z + 0.01, { fix: 1, n: [0, 0.4, 0.86] });
  const bo = { vb: -0.28, bias: sd < 0 ? 0 : -0.4, cast: 0, floor: 1 };
  px.part();
  for (const t of T) px.capsule(W[0], W[1], 1.25, t[0], t[1], 0.55, RED, z + 0.1, bo);
  px.part();
  px.capsule(R[0], R[1], 3.1, E[0], E[1], 2.5, RED, z + 0.2, bo);
  px.capsule(E[0], E[1], 2.5, W[0], W[1], 1.9, RED, z + 0.2, bo);
  px.part();
  px.poly([[W[0] - 1.2, W[1] + 0.6], [W[0] + 1.6, W[1] - 4.4], [W[0] + 2, W[1] + 0.8]], HORN, z + 0.3, { fix: sd < 0 ? 3 : 2 });
};

// a tucked leg: a chain of capsules and three claws under the foot
const leg = (px, pts, rad, z, bias) => {
  const o = { vb: -0.28, bias, cast: 1, floor: 1, edge: true };
  px.part();
  for (let i = 0; i + 1 < pts.length; i++) px.capsule(pts[i][0], pts[i][1], rad[i], pts[i + 1][0], pts[i + 1][1], rad[i + 1], RED, z, o);
  const f = pts[pts.length - 1];
  px.part();
  for (let i = 0; i < 3; i++) px.rect(Math.round(f[0]) - 2 + i * 2, Math.round(f[1] + rad[rad.length - 1]) - 1, 1, 2, bias < 0 ? HORNF : HORN, z + 0.05, { fix: bias < 0 ? 2 : 3 });
};

const make = (s) => (px, F) => {
  const p = F.sk.p, w = p.wp, amp = p.amp ?? 1, b = bobAt(w, amp);
  const dang = (bobAt(w - 0.12, amp) - b) * 0.8;             // what hangs swings a beat behind the body
  // the tail's side-to-side swish: the side's S-wave (same phase and lag), f 0 at the rump .. 1 at the spade
  const sway = (f) => 9.5 * Math.pow(f, 1.5) * (0.5 + 0.5 * amp) * Math.sin(TAU * (w - 0.2 - 0.1 * 5 * f));
  const front = s > 0;

  // ---- the wings: FRONT behind the shoulders (below the body), BACK over them (nearer the camera)
  const wz = front ? 0.5 : 4, WM = front ? MEM : MEMF;
  wing(px, -1, s, w, amp, b, wz, WM);
  wing(px, 1, s, w, amp, b, wz, WM);

  if (front) {
    // ---- the tail: hidden behind the barrel; its spade peeks out under it (tail y wave a beat behind)
    px.part();
    px.capsule(0, -22 + b, 3.6, sway(0.5), -14 + b + dang * 0.6, 2.4, RED, 1.2, { vb: -0.28, cast: 1, floor: 1 });
    px.part();
    const sx = sway(1), sy = -11 + b + dang * 0.8;
    px.poly([[sx - 1.6, sy - 2], [sx + 1.6, sy - 2], [sx + 5.2, sy + 1.6], [sx, sy + 5.2], [sx - 5.2, sy + 1.6]], SPINE, 1.3, { fix: 2, n: [0, 0.2, 0.9] });
    // ---- the hind feet, tucked either side behind the chest (a tone down)
    for (const sd of [-1, 1]) leg(px, [[sd * 12, -24 + b], [sd * 15, -17 + b + dang * 0.4], [sd * 13, -13 + b + dang], [sd * 12, -11.6 + b + dang * 1.2]], [4.4, 3.4, 2.5, 2.2], 1.4, -1);
  } else {
    // ---- BACK: the hind legs trailing, the haunches standing off the flanks
    for (const sd of [-1, 1]) leg(px, [[sd * 12, -26 + b], [sd * 15.5, -19 + b + dang * 0.4], [sd * 13.5, -14 + b + dang], [sd * 12.5, -12.4 + b + dang * 1.2]], [4.8, 3.8, 2.8, 2.4], 2.8, sd < 0 ? 0 : -1);
  }

  // ---- the neck (a column up to the head), behind or before the barrel as the camera sees it
  // the neck's surge (the side's, the head a beat behind the chest): FRONT the head thrusts at us, drops a few px and
  // swells ~1.1x on the downstroke; BACK it dips forward behind the shoulders and rises again on the upstroke
  const sh = surgeAt(w - 0.2), g = front ? 1.1 + 0.05 * sh : 1;   // nearer us with the neck stretched out
  const hy = Math.round((front ? -61 : -55) + b * 0.8 + dang * 0.3 + (front ? 4.5 * sh : 5.5 * (sh + 1)));
  px.part(); const nid = px._pid;
  px.capsule(0, -42 + b, 9, 0, hy + 4, 6.6, RED, front ? 3 : 1.8, { vb: -0.28, cast: 1, floor: 1 });
  if (front) {
    // the cream throat plates down the middle, seamed
    px.part();
    px.capsule(0, -44 + b, 4.4, 0, hy + 12, 3, BELLY, 3.1, { vb: 0.3, floor: 1 });
    px.part(); const sid = px._pid;
    for (let y = hy + 16; y < -44 + b; y += 4) px.toneLine(-3.6, y, 3.6, y, -1, sid);
  } else {
    px.toneLine(-4, -50 + b, -4, hy + 8, 1, nid); px.toneLine(5, -50 + b, 5, hy + 8, -1, nid);
  }

  // ---- the barrel
  px.part(); const bid = px._pid;
  px.ellipse(0, -31 + b, front ? 15 : 15.6, 15.4, RED, 2, { vb: -0.28, cast: 1, floor: 1 });
  if (front) {
    px.part(); const pid = px._pid;
    px.ellipse(0, -27 + b, 7.4, 12.6, BELLY, 2.2, { vb: 0.3, floor: 1 });
    for (const y of [-34, -29.5, -25, -20.5]) px.toneLine(-6.2, y + b, 6.2, y + b, -1, pid);
    // the folded forelegs under the chest
    for (const sd of [-1, 1]) leg(px, [[sd * 10.5, -28 + b], [sd * 13, -21 + b + dang * 0.4], [sd * 9.5, -16.4 + b + dang], [sd * 8.8, -14 + b + dang * 1.2]], [4.4, 3.4, 2.5, 2.1], 3, sd < 0 ? 0 : -0.5);
  } else {
    px.toneLine(-10, -42 + b, -12, -22 + b, 1, bid); px.toneLine(10, -42 + b, 12, -22 + b, -1, bid);
    for (const sd of [-1, 1]) {
      px.part();
      px.ellipse(sd * 12, -24 + b, 6.4, 8, RED, 2.6, { rot: -sd * 0.25, vb: -0.2, edge: true, cast: 1, floor: 1 });
    }
  }

  if (!front) {
    // ---- the tail, coming at us and down (~26 px plus the spade): thick at the rump, tapering, spined along its top, the S-swing
    // along its whole length (root fixed, the spade ~10 px either side), drawn over the haunches' lower edge
    const N = 6, tp = [], rr = [7.6, 6.8, 5.8, 4.7, 3.6, 2.8, 2.2];
    for (let i = 0; i <= N; i++) { const f = i / N; tp.push([sway(f) * 1.05, -24 + b + 26 * f + dang * 0.8 * f]); }
    px.part();
    for (let i = 0; i < N; i++) px.capsule(tp[i][0], tp[i][1], rr[i], tp[i + 1][0], tp[i + 1][1], rr[i + 1], RED, 5, { vb: -0.28, cast: 1, floor: 1 });
    px.part();
    for (let i = 1; i < N; i++) {                                    // the spines along its top, smaller toward the spade
      const h = 4.6 - i * 0.6, hw = 2 - i * 0.2;
      px.poly([[tp[i][0] - hw, tp[i][1] + 1], [tp[i][0] + hw, tp[i][1] + 1], [tp[i][0], tp[i][1] - h]], SPINE, 5.2, { fix: 2, n: [0, -0.4, 0.9] });
    }
    px.part();
    const sx = tp[N][0], sy = tp[N][1] + 1.2;
    px.poly([[sx - 1.4, sy - 1.5], [sx + 1.4, sy - 1.5], [sx + 6, sy + 2.4], [sx, sy + 8], [sx - 6, sy + 2.4]], SPINE, 5.3, { fix: 2, n: [0, 0.3, 0.9], floor: 1 });
    px.toneLine(sx - 1, sy, sx - 3.4, sy + 3.4, 1, px._pid);
  }

  // ---- the head
  const hz = front ? 6 : 1.5;
  if (front) {
    // the cheek frills and horns first (behind the skull), then the skull, snout, brows, eyes, chin
    for (const sd of [-1, 1]) {
      px.part();
      px.ellipse(sd * 9.6 * g, hy + 2, 3.8 * g, 5.6 * g, SPINE, hz - 0.2, { rot: sd * 0.3, fix: sd < 0 ? 3 : 1 });
      px.part();
      const hp = [[sd * 6 * g, hy - 5, 2.4], [sd * 11 * g, hy - 8 * g, 2], [sd * 15 * g, hy - 14 * g, 1.4], [sd * 15.4 * g, hy - 20 * g, 0.5]];
      for (let i = 0; i + 1 < hp.length; i++) px.capsule(hp[i][0], hp[i][1], hp[i][2], hp[i + 1][0], hp[i + 1][1], hp[i + 1][2], HORN, hz - 0.1, { bias: sd < 0 ? 0.4 : -0.5, cast: 1, floor: 1 });
    }
    px.part(); const kid = px._pid;
    px.ellipse(0, hy - 1, 8.8 * g, 8 * g, RED, hz, { vb: -0.28, cast: 1, floor: 1 });
    px.ellipse(0, hy + 6 * g, 5.6 * g, 6.6 * g, RED, hz + 0.1, { vb: -0.28, floor: 1 });            // the muzzle, toward us
    px.ellipse(-2, hy - 5.4, 5.6, 2.8, RED, hz + 0.12, { fix: 4, noLine: true });          // the lit brow
    for (const sd of [-1, 1]) px.toneLine(sd * 2.6, hy - 3.4, sd * 9, hy - 3, 1, kid);      // the brow ridges
    // the chin and the cream under the jaw
    px.part(); const cid = px._pid;
    px.ellipse(0, hy + 12.4, 4.6, 3.4, BELLY, hz + 0.2, { vb: 0.3, floor: 1 });
    px.toneLine(-3.4, hy + 13.6, 3.4, hy + 13.6, -1, cid);
    // the mouth line and the corner fangs, the nostrils
    px.part();
    px.line(-4.6, hy + 9.6, 4.6, hy + 9.6, MOUTH, hz + 0.3, { noLine: true });
    px.rect(-5, hy + 9.6, 1, 2, FANG, hz + 0.35, { fix: 4, noLine: true });
    px.rect(4, hy + 9.6, 1, 2, FANG, hz + 0.35, { fix: 3, noLine: true });
    px.rect(-3, hy + 6, 2, 2, MOUTH, hz + 0.4, { noLine: true }); px.rect(1, hy + 6, 2, 2, MOUTH, hz + 0.4, { noLine: true });
    // the gold slit eyes, whole pixels (the right one a pixel lower and without the glint)
    for (const sd of [-1, 1]) {
      const ex = sd * 5 + (sd < 0 ? -1 : 0), ey = hy - 2 + (sd > 0 ? 1 : 0);
      px.rect(ex - 1, ey, 4, 3, EYE, hz + 0.5, { fix: 3, noLine: true });
      px.rect(ex + 1, ey, 1, 3, PUP, hz + 0.55, { noLine: true });
      px.line(ex - 2, ey - 1, ex + 4, ey - 1, MOUTH, hz + 0.52, { noLine: true });         // the heavy lid
      if (sd < 0) px.dot(ex - 0.5, ey + 0.5, EYEH, hz + 0.6, { noLine: true });
    }
  } else {
    // BACK: the horns swept back past the skull and the shoulders toward us, the frills, the back of the skull
    px.part(); const kid = px._pid;
    px.ellipse(0, hy, 8.2, 7.4, RED, hz, { vb: -0.28, cast: 1, floor: 1 });
    px.toneLine(-3, hy - 6, -3, hy + 5, 1, kid); px.toneLine(3.4, hy - 6, 3.4, hy + 5, -1, kid);
    for (const sd of [-1, 1]) {
      px.part();
      px.ellipse(sd * 9.6, hy + 1, 3.6, 5.2, SPINE, hz - 0.2, { rot: -sd * 0.3, fix: sd < 0 ? 3 : 1 });
      px.part();
      const hp = [[sd * 5, hy - 3, 2.4], [sd * 9.6, hy - 1, 2.1], [sd * 12.4, hy + 5, 1.6], [sd * 11.6, hy + 11, 0.6]];
      for (let i = 0; i + 1 < hp.length; i++) px.capsule(hp[i][0], hp[i][1], hp[i][2], hp[i + 1][0], hp[i + 1][1], hp[i + 1][2], HORN, 1.6, { bias: sd < 0 ? 0.4 : -0.5, cast: 1, floor: 1 });
    }
  }

  // ---- the spine ridge: FRONT a few spines behind the head, BACK a column from the neck to the tail
  px.part();
  if (front) {
    for (const sd of [-1, 1]) px.poly([[sd * 3, hy - 7], [sd * 5.6, hy - 7], [sd * 4.4, hy - 13.4]], SPINE, hz - 0.3, { fix: sd < 0 ? 3 : 2 });
  } else {
    for (let y = hy + 8, i = 0; y < -26 + b; y += 6.4, i++) {
      const h = y < -44 ? 4.6 : 5.6 - i * 0.12, hw = y < -44 ? 2 : 2.6;
      px.poly([[-hw, y], [hw, y], [0, y - h - 1.5]], SPINE, 6 + i * 0.01, { fix: 2, n: [0, -0.4, 0.9] });
      px.dot(-0.6, y - h * 0.5, SPINE, 6.2 + i * 0.01, { fix: 4, noLine: true });
    }
  }
  return {};
};

const walk = { ...SIDE.walk };
export const FRONT = { NAME: "dragon-front", BOX, BONES: HUMAN, draw: make(1), CLIPS: { walk } };
export const BACK = { NAME: "dragon-back", BOX, BONES: HUMAN, draw: make(-1), CLIPS: { walk } };
