// CUTSCENE clips for BROTHER OSRIC (art/HERO-DIRECTION.md "These figures are also the CUTSCENE actors";
// art/briefs/hero-rig-artist.md "# Fourth pass"), on the pattern of Wren's pilot (concept/hero-rig-wren-cut.js).
// The board Osric (concept/hero-rig-osric.js: his stamps, sleeve, skirt, rope and mace drawers, imported) drawn to be
// seen large and held: every part on a smooth, eased path. Side view facing right, every limb solved by the game's
// skeleton (src/render/pix/rig.js through concept/hero-rig.js). Clips:
//   walk16  the board walk's own poses (straightWalk inside) baked at 16 frames, the same 800 ms
//   idle    3.5 s, 28 frames: breath (2 a loop), a weight shift (1 a loop) with the free knee softening, a 1-px look
//           ahead and back, a blink, the mace hand and the book hand easing; hem, rope end and sleeves on springs
//   hail    1.5 s, 20 frames: the mace lifted in salute (sink, raise with overshoot, a held beat that breathes, a small
//           bow of the head, the lower overshooting, settle)
//   talk    1.6 s, 20 frames: the book hand comes up and opens out before him twice, the head bobs on each beat,
//           the mouth opens and shuts (dark red open, rose shut: the face rules)
//   nod     1.2 s, 16 frames: the head dips twice, the chest answers
//   point   1.6 s, 20 frames: he turns into it and points the mace ahead (anticipation back, overshoot, held, back)
// All start and end on the idle's pose, so they chain. Techniques from the pilot: the sandal is a POLYGON rolled by a
// continuous angle on a whole-pixel origin; the trunk's stamps shift on different frames (belt on P, chest a third of
// a beat late, head later); the skirt's hem, the rope's end and the sleeves' lips are thrown by damped SPRINGS
// integrated over the clip (loops run to steady state first), so they lag, overshoot and settle.
// Osric's own session (2026-12-14): the rolling sandal is a real sandal (leather sole and strap, toes ahead); walk16 and
// idle use the board's RELAXED CARRY (arm hanging, mace head-down, trailing a beat); talk and nod keep it throughout; hail
// and point blend from it into their guard-based keys and back (fromIdle), so every one-shot starts and ends on the idle.
import { R, bake, checkSide, straightWalk } from "./hero-rig.js";
import {
  LEGEND as LB, FX as FXB, BONES as BB, HEAD, HEAD_BLINK, CHEST, CAPE_S, BELT, BOOK, FIST, HABIT, sleeve, skirt, rope, drawMace,
  maceAt, GUARD, GRIP, IDLE_POSE, checkSideArm, HANG, SIDE as BOARD, grow, spread,
} from "./hero-rig-osric-v15.js";

export const NAME = "Brother Osric, cutscene clips (walk16, idle, hail, talk, nod, point)";
export const LEGEND = { ...LB };
export const FX = FXB;
export const BONES = { ...BB };
const TAU = Math.PI * 2;
const soft = (v, lim) => lim * Math.tanh(v / lim);
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---- the face for talking: the picked face's mouth (stamp row 7, columns 6-7, rose "rr") opens dark red ----
// m 0 shut, 1 open (a 1 x 2 dark mouth), 2 wide (2 x 2: the jaw drops a row)
const mouthed = (rows, m) => {
  if (!m) return rows;
  const g = rows.map((r) => [...r]);
  g[7][6] = "e"; g[7][7] = "e";
  if (m > 1) { g[8][6] = "e"; g[8][7] = "s"; }
  return g.map((r) => r.join(""));
};

// ---- the rolling sandal: the board's SANDAL (ankle at column 3, the sole on the ground row) as a polygon of skin
// round its cells (the ankle a row higher over the heel and instep), the leather sole (E, lit F at the heel) along its
// bottom and the dark strap (B) running from the ankle down to the instep, the toes ahead of it, about a whole-pixel
// origin (Osric's session: real sandals, owner: "he looks kinda barefoot"). ang > 0 lifts the heel about the ball,
// < 0 lifts the toe about the heel ----
const SANDAL_PTS = [[-2.45, -3.45], [-1.45, -4.45], [1.45, -4.45], [2.45, -3.45], [3.45, -2.45], [3.45, -0.55], [2.45, 0.45], [-2.45, 0.45], [-3.45, -0.55], [-3.45, -2.45]];
const sandalPoly = (sh, an, ang, z) => {
  const c0 = Math.round(sh.gx(an[0])), r0 = Math.round(sh.gy(an[1] + BONES.ankle) - 0.0001);
  const pv = ang >= 0 ? [2.2, -0.2] : [-2.4, -0.2], cs = Math.cos(ang), sn = Math.sin(ang);
  const T = ([x, y]) => { const dx = x - pv[0], dy = y - pv[1]; return [c0 + pv[0] + dx * cs + dy * sn - sh.ox, r0 + pv[1] - dx * sn + dy * cs - (sh.h - 0.5)]; };
  // leather by the cell's place on the foot (local coords: x forward, y up from the ground row), so the strap and the
  // sole roll with the polygon and never spill over its line: the sole's row E (lit F at the heel), the strap a dark
  // diagonal from the ankle down to the instep (x = -2 - y), skin elsewhere
  const loc = (i, j) => { const u = i - c0 - pv[0], v = j - r0 - pv[1]; return [u * cs - v * sn + pv[0], u * sn + v * cs + pv[1]]; };
  const G = SANDAL_PTS.map(T).map(([x, y]) => [sh.gx(x), sh.gy(y)]);
  const ins = (i, j) => { if (j >= sh.h || j < 0) return false; let k = false; for (let a = 0, b = G.length - 1; a < G.length; b = a++) { const [xa, ya] = G[a], [xb, yb] = G[b]; if ((ya > j) !== (yb > j) && i < ((xb - xa) * (j - ya)) / (yb - ya) + xa) k = !k; } return k; };
  const inner = (i, j) => ins(i, j) && ins(i - 1, j) && ins(i + 1, j) && ins(i, j - 1) && ins(i, j + 1);
  sh.poly(SANDAL_PTS.map(T), "sST", z, { lit: () => true, tone: (i, j, ch) => {
    const [x, y] = loc(i, j);
    if (y > -2.6 && !inner(i, j + 1)) return x < -1.6 ? "F" : "E";   // the sole: the foot's lowest inner cell in each column
    if (Math.abs(x + 2 + y) < 0.6) return "B";
    return ch; } });
};
const rollAng = (q) => {
  q = ((q % 1) + 1) % 1;
  if (q < 0.5) return -0.35 * (1 - ss(q / 0.12)) + 0.5 * ss((q - 0.3) / 0.2);
  const u = (q - 0.5) * 2;
  return 0.5 + 0.1 * Math.sin(Math.PI * ss(u / 0.3)) - 0.5 * ss((u - 0.05) / 0.55) - 0.35 * ss((u - 0.5) / 0.5);
};

// ---- springs (as the pilot): a skeleton point followed through the whole clip by a damped spring; per frame, how far
// the spring lags the point (the throw a soft part's tip carries)
const springTrack = (clip, B, pick, { hz = 1.6, zeta = 0.3 } = {}) => {
  const T = clip.ms / 1000, w = TAU * hz, dt = 1 / 720, at = (ph) => pick(R.solve(clip.pose(ph), B));
  const n = clip.n, want = clip.loop ? [...Array(n)].map((_, f) => (f / n) * T + 3 * T) : [...Array(n)].map((_, f) => (f / (n - 1)) * T);
  const t0 = clip.loop ? 0 : -0.6 * T, t1 = want[n - 1] + 1e-9;
  let x = at(0), v = [0, 0], k = 0; const out = [];
  for (let t = t0; t <= t1 + dt && k < n; t += dt) {
    const ph = clip.loop ? (((t / T) % 1) + 1) % 1 : R.clamp(t / T, 0, 1), g = at(ph);
    while (k < n && t >= want[k] - dt / 2) { out.push([x[0] - g[0], x[1] - g[1]]); k++; }
    const a = [0, 1].map((i) => w * w * (g[i] - x[i]) - 2 * zeta * w * v[i]);
    v = [v[0] + a[0] * dt, v[1] + a[1] * dt]; x = [x[0] + v[0] * dt, x[1] + v[1] * dt];
  }
  while (out.length < n) out.push(out[out.length - 1] || [0, 0]);
  return out;
};

const W = 72, H = 66, OX = 35.5;
// one side frame. S: this frame's spring throws { p: hips, h: mace hand, f: book hand }
const drawCut = (sh, F, o) => {
  const { sk, ph } = F, { p, P, C, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk, S = o.S, walk = !!p.walking;
  const late = (ms) => F.at(F.ph - ms / o.ms);
  const snap = (q) => [Math.round(sh.gx(q[0])) - sh.ox, Math.round(sh.gy(q[1]) - 0.0001) - (sh.h - 0.5)];
  const add = (q, d) => [q[0] + d[0], q[1] + d[1]];
  // the chest a third of a beat late (and in the walk led by the twist, as the board's), the head later still
  const Lc = late(o.dl[0]), Cl = [Lc.C[0] + (walk ? (Lc.p.twist || 0) * 1.6 : 0), Lc.C[1]], Cs = snap(Cl), dC = [Cs[0] - C[0], Cs[1] - C[1]];
  const Ps = snap(P), waist = snap([P[0], P[1] - 0.5 - (walk ? 0 : 0)]);
  const HN = snap(late(o.dl[1]).N);
  // the hem's swing: the walk keeps the board's beat (a phase function, smooth at any count) plus the hips' spring;
  // standing, the spring alone throws it (lags, overshoots, settles). The rope's end the same, a little livelier.
  const swing = walk ? 1.6 * Math.cos((ph - 0.14) * TAU) + soft(S.p[0] * 0.8, 1) : soft(S.p[0] * o.gain, 2.4);
  const ropeDx = walk ? Math.round(R.clamp(-2.9 * Math.cos((ph - 0.2) * TAU), -3, 3)) : Math.round(soft(S.p[0] * o.gain * 1.4, 3));
  const ropeDy = walk ? -Math.abs(Math.sin((ph - 0.2) * Math.PI * 4)) : -Math.min(1.5, Math.abs(S.p[0] * o.gain) * 0.5);
  // the far arm (a sleeve in shade), its lip on the book hand's spring, the book in its fist
  const sF2 = add(sF, dC), eF2 = add(eF, dC), hdF2 = snap(add(hdF, dC));
  sh.tube([sF2, eF2], [2.9, 2.6], "kkh", 1, { body: "habitF" });
  const hint = (p.carry || 0) > 0.01 ? HANG : [0, 1];
  sleeve(sh, eF2, hdF2, "kkh", 1.1, [soft(S.f[0] * 1.2, 2), soft(S.f[1] * 0.6, 1.5)], hint);
  sh.stamp(BOOK, hdF2[0], hdF2[1], 1.2, { ax: 1, ay: 1 });
  // legs: bare shins under the habit, the rolling sandal
  const leg = (h, k, an, z, ang) => { sh.tube([h, k, an], [2.6, 2.3, 1.9], "sST", z); sandalPoly(sh, an, ang, z + 1.1); };   // the sandal over the hem's edge
  leg(add(hF, [0, Ps[1] - P[1]]), kF, anF, 2, walk ? rollAng(ph + 0.5) : p.rF || 0);
  leg(add(hN, [0, Ps[1] - P[1]]), kN, anN, 2.5, walk ? rollAng(ph) : p.rN || 0);
  // the habit below the belt, the chest and capelet on the late C, the rope belt on P, the rope's end
  // the hem rides a pixel higher than the board's so the bare feet show under it (seen large, they carry the step)
  skirt(sh, [Cs[0], Cs[1] + 9], waist, [{ an: [anN[0], anN[1] - 1], k: kN, lift: p.fN[1] }, { an: [anF[0], anF[1] - 1], k: kF, lift: p.fF[1] }], swing, 3, walk ? 10 : 12);
  sh.stamp(CHEST, Cs[0], Cs[1], 4, { ax: 11, ay: 6, body: "habit", fill: HABIT });
  sh.stamp(BELT, waist[0], waist[1], 4.3, { ax: 6, ay: 2 });
  rope(sh, waist[0] + 0.5, waist[1] + 0.6, ropeDx, 4.4, ropeDy);
  // the near upper arm (one cloth with the capelet), then the head on the later N, the blink, the mouth
  const sN2 = add(sN, dC), eN2 = add(eN, dC), hd = snap(add(hdN, dC));
  sh.tube([sN2, eN2], [3, 2.7], HABIT, 4.6, { body: "habit", weld: 6 });
  // the cowl over both shoulders, on the HEAD's beat (dl[1]) and whole pixels: the head's own nod / turn (hx, hy) aside,
  // it moves with the head on the same frames, never bobbing on its own against it
  const Lh = late(o.dl[1]), capeAt = [HN[0] - Math.round(Lh.N[0] - Lh.C[0]), HN[1] - Math.round(Lh.N[1] - Lh.C[1])];
  sh.stamp(CAPE_S, capeAt[0], capeAt[1], 4.65, { ax: 11, ay: 3, body: "habit", fill: HABIT });
  sh.stamp(mouthed(p.blink > 0.5 ? HEAD_BLINK : HEAD, Math.round(p.mouth || 0)), HN[0], HN[1], 6, { ax: 5, ay: 10 });
  // the mace from the snapped fist, under the head when its line would cross the face
  const a = maceAt(sk, F.at(F.ph - (p.beat ?? 0.13))), md = [Math.sin(a), -Math.cos(a)];   // the relaxed carry trails a beat
  let behind = hd[0] < HN[0] - 3;
  for (let t = -3; t <= 18 && !behind; t += 0.5) { const x = hd[0] + md[0] * t, y = hd[1] + md[1] * t; if (x > HN[0] - 2 && x < HN[0] + 6 && y > HN[1] - 9 && y < HN[1] - 1) behind = true; }
  drawMace(sh, hd, a, behind ? 5.5 : 7);
  // the near forearm's wide sleeve, its lip on the mace hand's spring; raised, it passes behind the head (fig-friar.js)
  const up = (p.raise || 0) > 0.5;
  sleeve(sh, eN2, hd, HABIT, up ? 5.7 : 7.5, [soft(S.h[0] * 1.0, 2.5), soft(S.h[1] * 0.5, 1.8)], hint);
  sh.stamp(FIST, hd[0], hd[1], up ? 5.8 : 7.6, { ax: 2, ay: 2 });
  return sk;
};

// ---- the clips (game units: grown by K and spread like the board's non-walk clips) ----
const prep = (q) => spread(grow(q), 1.3);
const REST = { ...GUARD, aF: [0.05, 0.95, 0], carry: 0, grip: GRIP };   // the guard: mace held up before him (hail and point act from it)
// Osric's session: the RELAXED idle (the board's IDLE_POSE): the near arm hangs, the mace hangs head-down by his leg, the
// book hand at his side. Every one-shot starts and ends on it: talk and nod stay in it; hail and point blend from it into
// their guard-based keys over their first fifth and back over their last fifth (fromIdle), so nothing pops.
const RELAX = { ...IDLE_POSE, aF: [0.05, 0.95, 0], beat: 0.05 };
const fromIdle = (q, ph, k = 0.2) => R.mixPose({ ...R.REST, ...RELAX }, q, ss(ph / k) * (1 - ss((ph - (1 - k)) / k)));
const CLIPS0 = {
  walk16: { ...BOARD.walk, n: 16, dl: [60, 140], gain: 1 },
  idle: {
    n: 28, ms: 3500, loop: true, lag: 0.06, dl: [130, 260], gain: 3.2,
    pose: (ph) => {
      const b = 0.5 - 0.5 * Math.cos(TAU * 2 * ph + 0.45);                              // breath, eased both ways
      const shift = (q) => -1 + 2 * ss((q - 0.08) / 0.22) - 2 * ss((q - 0.6) / 0.22), wgt = shift(ph);
      const freeF = ss((-wgt - 0.2) / 0.8), freeN = ss((wgt - 0.2) / 0.8);             // the unweighted leg softens
      const tq = ph < 0.2 ? ph + 1 : ph, turn = ss((tq - 0.47) / 0.14) - ss((tq - 0.93) / 0.16);
      const h3 = Math.sin(TAU * 3 * ph + 0.5), h1 = Math.sin(TAU * ph + 2.1);
      return prep({ ...RELAX,
        rx: 0.5 * wgt, drop: 0.2 * (1 - wgt * wgt) + 0.12 * (freeF + freeN), rise: b * 0.9, lean: 0.01 * b - 0.004, twist: 0.08 * wgt,
        hx: 0.65 * turn, hy: -0.1 * b,
        fN: [-2 + 0.45 * freeN, 0.35 * freeN], fF: [2.4 - 0.45 * freeF, 0.35 * freeF], rN: 0.3 * freeN, rF: 0.3 * freeF,
        aN: [0.12 + 0.04 * h3 - 0.03 * wgt, 0.92, 0],
        aF: [0.05 + 0.06 * h1, 0.95 - 0.03 * b, 0],
        blink: ph >= 0.84 && ph < 0.91 ? 1 : 0 });
    },
  },
  // the hail: he sinks and draws the mace in, lifts it high in salute (the elbow turns over at the straight arm; the
  // raised forearm behind the head), chest up and head back, holds a breathing beat, bows his head, lowers with an
  // overshoot and settles
  hail: {
    n: 20, ms: 1500, loop: false, lag: 0.05, dl: [80, 170], gain: 2.2,
    pose: (ph) => prep(fromIdle(R.sampleKeys([
      { t: 0, p: REST },
      { t: 0.12, e: "io", p: { ...REST, drop: 0.5, lean: 0.03, hy: 0.4, twist: 0.1, aN: [1.1, 0.88, 0] } },
      { t: 0.25, e: "in", p: { ...REST, drop: 0.1, rise: 0.5, aN: [1.84, 1, 0], raise: 1 } },
      { t: 0.26, e: "lin", p: { ...REST, drop: 0.08, rise: 0.55, aN: [1.92, 0.99, 0], grip: -1.4, raise: 1 } },
      { t: 0.36, e: "out", p: { ...REST, rise: 1.3, lean: -0.05, hx: -0.15, hy: -0.4, twist: -0.18, aN: [2.3, 0.95, 0], grip: -0.65, aF: [0.15, 0.93, 0], raise: 1 } },
      { t: 0.46, e: "io", p: { ...REST, rise: 1.0, lean: -0.035, hy: -0.3, twist: -0.13, aN: [2.2, 0.96, 0], grip: -0.7, aF: [0.1, 0.94, 0], raise: 1 } },
      { t: 0.58, e: "io", p: { ...REST, rise: 1.1, lean: -0.04, hy: -0.3, twist: -0.15, aN: [2.24, 0.955, 0], grip: -0.68, aF: [0.12, 0.94, 0], raise: 1 } },
      { t: 0.68, e: "io", p: { ...REST, rise: 0.8, lean: 0.03, hx: 0.3, hy: 0.9, twist: -0.1, aN: [2.2, 0.96, 0], grip: -0.7, raise: 1 } },
      { t: 0.77, e: "in", p: { ...REST, rise: 0.5, lean: 0.01, hy: 0.3, aN: [1.92, 0.99, 0], grip: -1.4, raise: 1 } },
      { t: 0.78, e: "lin", p: { ...REST, rise: 0.45, lean: 0.01, hy: 0.28, aN: [1.84, 1, 0], raise: 1 } },
      { t: 0.88, e: "out", p: { ...REST, drop: 0.4, lean: 0.025, hy: 0.3, twist: 0.06, aN: [1.3, 0.96, 0] } },
      { t: 0.95, e: "io", p: { ...REST, drop: 0.1, hy: 0.05, aN: [1.46, 0.99, 0] } },
      { t: 1, e: "io", p: REST },
    ], ph), ph, 0.26)),
  },
  // talk (from the relaxed idle, the mace kept hanging): the book hand comes up and out before him (presenting it) on two beats, the chest leans into each, the head
  // bobs, the mouth opens on the stresses; the mace hand eases with the body
  talk: {
    n: 20, ms: 1600, loop: false, lag: 0.05, dl: [70, 150], gain: 2.4,
    pose: (ph) => {
      const k = R.sampleKeys([
        { t: 0, p: RELAX },
        { t: 0.1, e: "io", p: { ...RELAX, drop: 0.2, lean: -0.01, hy: -0.2, aF: [0.0, 0.9, 0] } },
        { t: 0.26, e: "out", p: { ...RELAX, rise: 0.6, lean: 0.035, twist: 0.12, hx: 0.3, hy: 0.4, aF: [1.2, 0.8, 0], aN: [0.17, 0.92, 0] } },
        { t: 0.36, e: "io", p: { ...RELAX, rise: 0.4, lean: 0.02, twist: 0.08, hy: -0.1, aF: [0.95, 0.86, 0], aN: [0.13, 0.92, 0] } },
        { t: 0.52, e: "out", p: { ...RELAX, rise: 0.7, lean: 0.04, twist: 0.14, hx: 0.35, hy: 0.45, aF: [1.28, 0.78, 0], aN: [0.19, 0.92, 0] } },
        { t: 0.66, e: "io", p: { ...RELAX, rise: 0.45, lean: 0.02, twist: 0.06, hy: 0, aF: [1.0, 0.85, 0], aN: [0.13, 0.92, 0] } },
        { t: 0.84, e: "io", p: { ...RELAX, drop: 0.15, lean: -0.005, hy: 0.1, aF: [0.2, 0.92, 0] } },
        { t: 1, e: "io", p: RELAX },
      ], ph);
      // the mouth: shut, open on each stress (wide on the second), shut between; a blink as the hand comes down
      const m = (ph > 0.18 && ph < 0.3) ? 1 : (ph > 0.42 && ph < 0.56) ? 2 : (ph > 0.6 && ph < 0.7) ? 1 : 0;
      return prep({ ...k, mouth: m, blink: ph > 0.76 && ph < 0.82 ? 1 : 0 });
    },
  },
  // nod (from the relaxed idle, the mace kept hanging): the head dips twice (the second smaller), the chest answers each with a small lean and give
  nod: {
    n: 16, ms: 1200, loop: false, lag: 0.05, dl: [60, 130], gain: 2,
    pose: (ph) => { const e = Math.sin(Math.PI * ph); const k = R.sampleKeys([
      { t: 0, p: RELAX },
      { t: 0.08, e: "io", p: { ...RELAX, hy: -0.4, rise: 0.3 } },
      { t: 0.25, e: "out", p: { ...RELAX, hy: 1.5, hx: 0.25, lean: 0.03, drop: 0.25, rise: -0.1 } },
      { t: 0.39, e: "io", p: { ...RELAX, hy: -0.25, lean: 0.005, rise: 0.2 } },
      { t: 0.54, e: "out", p: { ...RELAX, hy: 1.15, hx: 0.2, lean: 0.022, drop: 0.18 } },
      { t: 0.69, e: "io", p: { ...RELAX, hy: -0.15, rise: 0.25 } },
      { t: 0.84, e: "io", p: { ...RELAX, hy: 0.35, rise: -0.05, lean: 0.006 } },
      { t: 0.94, e: "io", p: { ...RELAX, hy: -0.1, rise: 0.12 } },
      { t: 1, e: "io", p: RELAX },
    ], ph);
      // under the nods, the body keeps breathing in and out once and the hands ease (never a still beat)
      return prep({ ...k, rise: k.rise + 0.75 * e, aN: [k.aN[0] - 0.08 * e, k.aN[1], 0], aF: [k.aF[0] + 0.15 * e, k.aF[1], 0] }); },
  },
  // point: the mace drawn back and the shoulders turned away (anticipation), then he turns into it and points the mace
  // ahead and up (soft elbow, overshoot), the head looking along it; held, then back to the stance
  point: {
    n: 20, ms: 1600, loop: false, lag: 0.05, dl: [80, 170], gain: 2.4,
    pose: (ph) => prep(fromIdle(R.sampleKeys([
      { t: 0, p: REST },
      { t: 0.14, e: "io", p: { ...REST, rx: -0.3, twist: -0.25, lean: -0.02, hx: -0.15, aN: [1.62, 1, 0], wrist: 0.2, aF: [-0.1, 0.95, 0] } },
      { t: 0.3, e: "in3", p: { ...REST, rx: 0.6, twist: 0.45, lean: 0.06, hx: 0.6, hy: -0.25, aN: [0.72, 0.96, 0], wrist: 0.35, aF: [-0.25, 0.95, 0], fF: [3.0, 0] } },
      { t: 0.38, e: "out", p: { ...REST, rx: 0.75, twist: 0.55, lean: 0.075, hx: 0.75, hy: -0.3, aN: [0.62, 0.97, 0], wrist: 0.35, aF: [-0.3, 0.95, 0], fF: [3.0, 0] } },
      { t: 0.5, e: "io", p: { ...REST, rx: 0.65, twist: 0.48, lean: 0.065, hx: 0.65, hy: -0.25, aN: [0.68, 0.96, 0], wrist: 0.35, aF: [-0.25, 0.95, 0], fF: [3.0, 0] } },
      { t: 0.68, e: "io", p: { ...REST, rx: 0.68, twist: 0.5, lean: 0.068, hx: 0.68, hy: -0.28, aN: [0.66, 0.96, 0], wrist: 0.35, aF: [-0.27, 0.95, 0], fF: [3.0, 0] } },
      { t: 0.86, e: "io", p: { ...REST, rx: 0.1, twist: 0.05, lean: 0.01, hx: 0.1, aN: [1.4, 0.97, 0], aF: [0.0, 0.95, 0] } },
      { t: 0.94, e: "io", p: { ...REST, aN: [1.53, 1, 0] } },
      { t: 1, e: "io", p: REST },
    ], ph), ph, 0.3)),
  },
};

const out = {}; export const PROBLEMS = [];
for (const [name, clip] of Object.entries(CLIPS0)) {
  const sp = springTrack(clip, BONES, (sk) => sk.P, { hz: 1.5, zeta: 0.28 });
  const sh = springTrack(clip, BONES, (sk) => sk.hdN, { hz: 2.2, zeta: 0.3 }), sf = springTrack(clip, BONES, (sk) => sk.hdF, { hz: 2, zeta: 0.3 });
  // a one-shot clip hands back to the idle at rest: the springs' throw fades out over its last 15%
  if (!clip.loop) for (let f = 0; f < clip.n; f++) { const k = 1 - ss((f / (clip.n - 1) - 0.85) / 0.15); for (const a of [sp[f], sh[f], sf[f]]) { a[0] *= k; a[1] *= k; } }
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSideArm, draw: (s, F, f) => drawCut(s, F, { ms: clip.ms, dl: clip.dl, gain: clip.gain, S: { p: sp[f], h: sh[f], f: sf[f] } }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
