// CUTSCENE pilot on WREN (art/HERO-DIRECTION.md "These figures are also the CUTSCENE actors"; art/briefs/hero-rig.md).
// The board Wren (concept/hero-rig-wren.js, another artist's, read-only here) drawn for cutscenes: seen large and held,
// so every part must move on a smooth, eased path. Clips, all side view facing right, every limb solved by the game's
// skeleton (src/render/pix/rig.js through concept/hero-rig.js):
//   walk16  the board walk's own poses baked at 16 frames (same 680 ms loop)
//   idle    a 3.5 s standing idle, 28 frames: breath (2 a loop), a weight shift (1 a loop) with the free knee softening,
//           a 1-px head turn, a blink, the bow hand easing (3 a loop); every soft part answers through a spring
//   hail    a 1.5 s greeting, 20 frames, keyed with R.sampleKeys: anticipation, the raise (overshoot), a held beat, the
//           lower (overshoot forward), settle; chest lifts and the head tips back on the raise
// What changed from the board drawer so more frames read smoothly (copied here, the board file exports no drawers):
//   - the FOOT is a polygon rolled by a continuous angle (heel strike -> flat -> heel up -> toe hanging in the swing),
//     pinned to a whole-pixel origin, instead of three stamps that swapped;
//   - the trunk's stamps shift on DIFFERENT frames: hips on P, chest a third of a beat late, head two thirds late (a
//     follow-through and it spreads each whole-pixel jump over three frames instead of one);
//   - ponytail, feather, cloak hem and skirt are driven by damped SPRINGS integrated over the clip (looping clips run
//     to steady state first), so they lag, overshoot and settle instead of following a sine a fixed beat behind.
import { R, bake, checkSide, Sheet, straightWalk } from "./hero-rig.js";
import { LEGEND as LW, FX as FXW, BONES as BW } from "./hero-rig-wren.js";
import { CLIPS as IDLE } from "./hero-new-wren-eyes-2.js";

export const NAME = "Wren, cutscene pilot (walk16, idle, hail)";
export const LEGEND = { ...LW };
export const FX = FXW;
export const BONES = { ...BW };
const TAU = Math.PI * 2;
const soft = (v, lim) => lim * Math.tanh(v / lim);        // a soft limit: a tip is thrown far, never snapped flat at a wall
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// ---- stamps and helpers: copied from concept/hero-rig-wren.js (unchanged drawings) ----
const F0 = IDLE.idle.frames[0], FBLINK = IDLE.idle.frames[4];
const cut = (rows, ranges) => { const x0 = Math.min(...Object.values(ranges).map((r) => r[0])), x1 = Math.max(...Object.values(ranges).map((r) => r[1])); const ys = Object.keys(ranges).map(Number); const out = []; for (let y = Math.min(...ys); y <= Math.max(...ys); y++) { const r = ranges[y]; out.push([...Array(x1 - x0 + 1)].map((_, i) => (r && x0 + i >= r[0] && x0 + i <= r[1] ? rows[y][x0 + i] : ".")).join("")); } return out; };
const nudge = (rows, [r0, r1, c0, c1], dx, dy = 0) => {
  if (!dx && !dy) return rows;
  const g = rows.map((r) => [...r]), inR = (i, j) => j >= r0 && j <= r1 && i >= c0 && i <= c1;
  for (let j = r0; j <= r1; j++) for (let i = c0; i <= c1; i++) {
    const ch = rows[j][i], ti = i + dx, tj = j + dy;
    if (ch === "." || tj < 0 || tj >= g.length || ti < 0 || ti >= g[0].length) continue;
    if (inR(ti, tj) || rows[tj][ti] === ".") g[tj][ti] = ch;
  }
  return g.map((r) => r.join(""));
};
const erase = (rows, regions) => rows.map((r, j) => [...r].map((ch, i) => (regions.some(([r0, r1, c0, c1]) => j >= r0 && j <= r1 && i >= c0 && i <= c1) ? "." : ch)).join(""));
const WALK_BONES = { ...BONES, hipN: -1.5, hipF: 1.5 };
const K = 7 / 6;
const spreadBy = (B) => (p) => ({ ...p, fN: [p.fN[0] + B.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + B.hipF * 0.85, p.fF[1]] });
const spread = spreadBy(BONES), spreadWalk = spreadBy(WALK_BONES);
const HEAD_R = { 1: [9, 13], 2: [9, 13], 3: [9, 18], 4: [9, 19], 5: [9, 21], 6: [12, 22], 7: [12, 24], 8: [12, 24], 9: [12, 25], 10: [11, 25], 11: [11, 23], 12: [10, 23], 13: [10, 23], 14: [10, 23], 15: [9, 22], 16: [9, 21], 17: [9, 21], 18: [9, 18] };
const HEAD_CUT = [[0, 3, 0, 4], [4, 4, 0, 3], [15, 17, 0, 4]];
const HEAD = erase(cut(F0, HEAD_R), HEAD_CUT), HEAD_BLINK = erase(cut(FBLINK, HEAD_R), HEAD_CUT);
const QUIVER = cut(F0, { 9: [8, 8], 10: [5, 9], 11: [4, 9], 12: [4, 9], 13: [5, 9], 14: [5, 9], 15: [5, 9], 16: [5, 9], 17: [5, 9], 18: [5, 9], 19: [5, 9], 20: [5, 9], 21: [6, 8] });
const TORSO = [
  "..aFFFaSaFFFaa..",
  "aavvvvFaFFFfffa.",
  "avvvFFFGFFFFfffa",
  "avFFvfFgFFFffffa",
  "avFfFFfFFffffffa",
  "aaFaafffaaaFffaa",
  ".aavaaaFFFaaaaa.",
  "..avvvNFFFffa...",
  "..avvFFnFFffa...",
  "..avFfFFnFffa...",
  "..avfFfFfnffa...",
  "..aaaaaaaaaaa...",
  "..aNbbGGNNnna...",
  "..aNNNGgNNnna...",
  ".aaaaaaaaaaaafa.",
  ".avvvvvFFFFFfa..",
  "avvFFvFfFFFFffa.",
  "avFFfFffFfffffa.",
  "aFFfFFffFfffffa.",
  "aFfaaFffaaffffa.",
  "aaa..afa..aafa..",
];
const CHEST = TORSO.slice(0, 12), HIPS = TORSO.slice(11);
const GREEN = { body: "tunic", fill: "fFv" };
const LEG_R = [2.9, 2.5, 2.3], BOOT_R = [2.7, 2.6];
const cuffTone = (sh, a, b) => { const A = [Math.round(sh.gx(a[0])), Math.round(sh.gy(a[1]))], B = [Math.round(sh.gx(b[0])), Math.round(sh.gy(b[1]))], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  return (i, j, ch, T) => (ch !== T.d && ((i - A[0]) * dx + (j - A[1]) * dy) / L < 2 ? "b" : ch); };
const boot = (sh, k, an, z) => { const c = [k[0] * 0.4 + an[0] * 0.6, k[1] * 0.4 + an[1] * 0.6]; sh.tube([c, an], BOOT_R, "nNb", z, { lit: (u) => u < 0.5, tone: cuffTone(sh, c, an) }); };
// the arm (as the board's); `palm` > 0.5 opens the hand: the fingers carry on past the fist along the forearm
const armOf = (sh, s, e, hd, z, far, palm = 0) => {
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  sh.tube([s, e], [3, 2.5], far ? "fFf" : "fFv", z, GREEN);
  sh.tube([e, m(0.3)], [2.4, 2.3], "cCC", z + 0.05);
  sh.tube([m(0.3), hd], [2.3, 2.1], far ? "nNN" : "Nbb", z + 0.06, { lit: (u) => u < 0.5 });
  if (palm > 0.5) {
    const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, ux = (hd[0] - e[0]) / L, uy = (hd[1] - e[1]) / L;
    sh.tube([hd, [hd[0] + ux * 2.6, hd[1] + uy * 2.6]], [2, 1.6], "sSk", z + 0.1);
  } else sh.tube([hd, [hd[0] + 0.01, hd[1]]], 2, "sSk", z + 0.1);
};
const BOW_R = [1.5, 2, 2.2, 2, 1.5];
const softHead = (sh, N, z, tx, ty) => {
  const hx = N[0], hy = N[1];
  const root = [hx - 5.5, hy - 4], mid = [hx - 6 + tx * 0.45, hy - 1 + ty * 0.4], tip = [hx - 6.5 + tx, hy + 2 + ty];
  sh.tube([root, mid, tip], [2.1, 2, 1.3], "hHo", z, { body: "hair", weld: 5, lit: (u) => u < 0.4 });
  const fb = [hx - 3.5, hy - 13], fm = [hx - 5.2 + tx * 0.3, hy - 15 + ty * 0.2], ft = [hx - 7 + tx * 0.7, hy - 16.6 + ty * 0.4];
  sh.tube([fb, fm], [1.5, 1.5], "cCC", z + 0.3, { lit: () => true });
  sh.tube([fm, ft], [1.5, 1.2], "rRR", z + 0.31, { lit: () => true });
};

// ---- NEW: the rolling foot ----
// The flat foot is the board's FOOT stamp (8 x 4, ankle at column 2, sole on the ground row) as a polygon round its
// cells, in GRID cells about a whole-pixel origin (the ankle's column, the ground row under it), so a planted foot
// never shimmers. `ang` > 0 lifts the heel about the ball, < 0 lifts the toe about the heel.
const FOOT_PTS = [[-2.45, -3.45], [3.45, -3.45], [5.45, -2.4], [5.45, -0.55], [4.45, 0.45], [-1.45, 0.45], [-2.45, -0.55]];
const footPoly = (sh, an, ang, z) => {
  const c0 = Math.round(sh.gx(an[0])), r0 = Math.round(sh.gy(an[1] + BONES.ankle) - 0.0001);
  const pv = ang >= 0 ? [3.6, -0.2] : [-1.6, -0.2], cs = Math.cos(ang), sn = Math.sin(ang);
  const pts = FOOT_PTS.map(([x, y]) => { const dx = x - pv[0], dy = y - pv[1]; return [c0 + pv[0] + dx * cs + dy * sn, r0 + pv[1] - dx * sn + dy * cs]; });
  // grid -> rig coords
  sh.poly(pts.map(([gx, gy]) => [gx - sh.ox, gy - (sh.h - 0.5)]), "nNb", z, { lit: () => false });
};
// the foot's roll on the walk's own foot clock (q: 0 lands, 0.5 lifts; rig.js walkPose)
const rollAng = (q) => {
  q = ((q % 1) + 1) % 1;
  if (q < 0.5) return -0.42 * (1 - ss(q / 0.12)) + 0.55 * ss((q - 0.3) / 0.2);
  const u = (q - 0.5) * 2;
  return 0.55 + 0.1 * Math.sin(Math.PI * ss(u / 0.3)) - 0.55 * ss((u - 0.05) / 0.55) - 0.42 * ss((u - 0.5) / 0.5);
};

// ---- NEW: springs. A point of the skeleton (pick(sk)) is followed by a damped spring through the whole clip; the
// result per frame is how far the spring lags (spring - point), the throw a soft part's tip carries.
const springTrack = (clip, B, pick, { hz = 1.6, zeta = 0.3 } = {}) => {
  const T = clip.ms / 1000, w = TAU * hz, dt = 1 / 720, at = (ph) => pick(R.solve(clip.pose(ph), B));
  const n = clip.n, want = clip.loop ? [...Array(n)].map((_, f) => (f / n) * T + 3 * T) : [...Array(n)].map((_, f) => (f / (n - 1)) * T);
  const t0 = clip.loop ? 0 : -0.6 * T, t1 = want[n - 1] + 1e-9;
  let x = at(clip.loop ? 0 : 0), v = [0, 0], k = 0; const out = [];
  for (let t = t0; t <= t1 + dt && k < n; t += dt) {
    const ph = clip.loop ? (((t / T) % 1) + 1) % 1 : R.clamp(t / T, 0, 1), g = at(ph);
    while (k < n && t >= want[k] - dt / 2) { out.push([x[0] - g[0], x[1] - g[1]]); k++; }
    const a = [0, 1].map((i) => w * w * (g[i] - x[i]) - 2 * zeta * w * v[i]);
    v = [v[0] + a[0] * dt, v[1] + a[1] * dt]; x = [x[0] + v[0] * dt, x[1] + v[1] * dt];
  }
  while (out.length < n) out.push(out[out.length - 1] || [0, 0]);
  return out;
};

// the whole-pixel anchors of every frame baked (for the smoothness study; not used by anything else)
export const DEBUG = [];
const W = 60, H = 63, OX = 27.5;
// one side frame. o.walk: the walk's step terms; S: this frame's spring throws { c: chest spring, n: head spring }
const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk, S = o.S || { c: [0, 0], n: [0, 0] };
  const step = o.walk ? Math.sin(F.ph * TAU * 2 - 1.9) : 0;
  // the trunk's whole-pixel moves come on different frames: hips on P now, the chest a third of a beat late, the head later
  const late = (ms) => F.at(F.ph - ms / o.ms), Cl = late(o.dl[0]).C, Cx = Cl[0], Cy = Cl[1];
  // every rigid piece rides a WHOLE-PIXEL anchor and what hangs from it is placed from that same anchor, so nothing
  // slides a pixel against its neighbour between frames (the hair against the head, a shoulder against the chest)
  const snap = (q) => [Math.round(sh.gx(q[0])) - sh.ox, Math.round(sh.gy(q[1]) - 0.0001) - (sh.h - 0.5)];
  const Cs = snap([Cx, Cy]), Ps = snap(P), dC = [Cs[0] - C[0], Cs[1] - C[1]], dP = [Ps[0] - P[0], Ps[1] - P[1]];
  const add = (q, d) => [q[0] + d[0], q[1] + d[1]];
  const by = Math.round(P[1]) - P[1];
  // cloak: the walk keeps the board's beat (a phase function, smooth at any frame count); standing, its hem is thrown
  // by the chest's spring (lags, overshoots, settles)
  const t = o.walk ? -0.8 - 1.2 * (1 + Math.sin(F.ph * TAU * 2 - 1.3)) + S.c[0] * 2 : (p.sway || 0) * 0.8 + soft(S.c[0] * o.gain[1], 3), t2 = t * 0.5;
  const sy = o.walk ? step : soft(S.c[1] * o.gain[1] * 0.7, 1.5);
  const back = (x) => Math.max(x, Cs[0] - 10.5);
  const tip = [back(Ps[0] - 8 + t), Ps[1] + 6 + sy], hemIn = [Ps[0] - 3.5 + t * 0.3, Ps[1] + 4 + sy * 0.4];
  sh.poly([[Cs[0] - 7.5, Cs[1] + 0.5], [Cs[0] - 2, Cs[1] + 1], [Ps[0] - 2.5, Ps[1] + 2], hemIn, [Ps[0] - 5.5 + t * 0.6, Ps[1] + 5.5 + sy * 0.7], tip,
    [back(Ps[0] - 9.5 + t * 0.6), Ps[1] - 1 + sy * 0.3], [back(Cs[0] - 9.5 + t2 * 0.4), Cs[1] + 6]], "fFv", 1, { body: "cloak" });
  sh.line([Cs[0] - 6, Cs[1] + 4], [Ps[0] - 6 + t * 0.6, Ps[1] + 4 + sy * 0.6], "f", 1.01);
  sh.stamp(QUIVER, Cs[0] - 9, Cs[1] + 0.5, 1.5, { ax: 3, ay: 11 });
  // the far arm and the bow in its fist
  armOf(sh, add(sF, dC), add(eF, dC), add(hdF, dC), 2, true);
  // the bow turns about the fist SNAPPED to a whole pixel, so it moves as one rigid piece (no part of it re-rasterising alone)
  const pv = snap(add(hdF, dC));
  const bw = p.bow ?? 0.25, cs = Math.cos(bw), sn = Math.sin(bw), Rb = (x, y) => [pv[0] + x * cs - y * sn, pv[1] + x * sn + y * cs];
  const top = Rb(-4, -20), bot = Rb(-4, 20);
  sh.tube([top, Rb(1, -11), Rb(1.8, 0), Rb(1, 11), bot], BOW_R, "nNb", 2.4, { lit: (u) => u < 0.45 });
  sh.line(top, bot, "c", 2.2);
  sh.tube([pv, [pv[0] + 0.01, pv[1]]], 2, "sSk", 2.6);
  // legs: tapering tube, boot, then the rolling foot
  const leg = (h, k, an, z, ang) => { sh.tube([h, k, an], LEG_R, "nNb", z); boot(sh, k, an, z + 0.1); footPoly(sh, an, ang, z + 0.2); };
  leg(add(hF, dP), kF, anF, 3, o.walk ? rollAng(F.ph + 0.5) : p.rF || 0);
  leg(add(hN, dP), kN, anN, 4, o.walk ? rollAng(F.ph) : p.rN || 0);
  // hips and skirt on P (the hem swings with the stride, or is thrown by the spring standing); chest on the late C
  const hem = o.walk ? Math.round(-0.9 * Math.sin(F.ph * TAU * 2 - 0.4)) : Math.round(R.clamp(S.c[0] * 2.5, -1, 1));
  sh.stamp(nudge(HIPS, [5, 9, 0, 15], hem), Ps[0], Ps[1], 5, { ax: 7, ay: 7, ...GREEN });
  // a breath lifts the shoulders and mantle (the chest stamp's top six rows), never the belt: the stamp stays where the
  // un-breathed chest would be and only its top is nudged up (the uncovered row keeps its letters: the mantle stretches)
  const Cb = snap([Cx, Cy + (late(o.dl[0]).p.rise || 0)]), lift = Cs[1] - Cb[1];
  sh.stamp(lift ? nudge(CHEST, [0, 5, 0, 15], 0, lift) : CHEST, Cb[0], Cb[1], 5.1, { ax: 7, ay: 3, ...GREEN });
  // the head on N, two thirds of a beat late on its bob; hair and feather thrown by the head's spring
  const Nl = late(o.dl[1]).N, Ny = Nl[1];
  const hN0 = snap([Nl[0], Ny]);     // N already carries the pose's hx / hy (delayed with it)
  const tx = o.walk ? -(1 + 1.5 * (1 + Math.sin(F.ph * TAU * 2 - 2.2))) + S.n[0] * 1.5 : soft(S.n[0] * o.gain[0], 3) - 1;
  const ty = o.walk ? step * 1.2 : soft(S.n[1] * o.gain[0] * 0.8, 2);
  DEBUG.push({ P: Ps, C: Cs, Cb, N: hN0, tx, ty, t });
  softHead(sh, hN0, 5.8, tx, ty);
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, hN0[0], hN0[1], 6, { ax: 8, ay: 17, body: "hair", fill: "hHo" });
  // the near arm in front of her (raised past her shoulder in the hail: still in front, never over the face)
  armOf(sh, add(sN, dC), add(eN, dC), add(hdN, dC), 7, false, p.palm || 0);
  return sk;
};

// ---- the clips ----
const READY = { aw: 0, aF: [0.72, 0.78, 0], bow: 0.32, aN: [0.42, 0.74, 0], draw: 0, arrow: 0, fN: [-1.8, 0], fF: [2, 0] };
const CLIPS0 = {
  // the board walk's own pose function, 16 frames in the same 680 ms
  walk16: {
    n: 16, ms: 680, loop: true, lag: 0.08, bones: WALK_BONES, walk: true, dl: [55, 150],
    pose: (ph) => { const w = R.walkPose(ph, { stride: 5.6 * K * 0.92, lift: 2.8 * K, swing: 0.5, bob: 1.2 * K }), a = Math.cos(ph * TAU); return straightWalk(spreadWalk({ ...w, aF: [0.62 + 0.14 * a, 0.74, 0], bow: 0.5 + 0.08 * a, draw: 0, arrow: 0 }), WALK_BONES); },
  },
  // the standing idle: periods 1 (weight), 2 (breath), 3 (the near hand) in the loop, each with its own phase, and the
  // head turn and the blink set where nothing else starts
  idle: {
    n: 28, ms: 3500, loop: true, lag: 0.06, bones: BONES, dl: [130, 260], gain: [5, 4.5],
    pose: (ph) => {
      const b = 0.5 - 0.5 * Math.cos(TAU * 2 * ph + 0.45);                                      // breath, eased both ways
      const shift = (q) => -1 + 2 * ss((q - 0.08) / 0.22) - 2 * ss((q - 0.6) / 0.22), wgt = shift(ph), wlate = shift(ph - 0.06);   // -1 on the near (back) foot, +1 on the far; the chest follows the hips ~1.7 frames late
      const freeF = ss((-wgt - 0.2) / 0.8), freeN = ss((wgt - 0.2) / 0.8);                     // the unweighted leg softens
      const tq = ph < 0.2 ? ph + 1 : ph, turn = ss((tq - 0.47) / 0.14) - ss((tq - 0.93) / 0.16);   // looks ahead in the shift's quiet, back across the loop's seam                              // a 1-px look ahead and back
      const h3 = Math.sin(TAU * 3 * ph + 0.5), h1 = Math.sin(TAU * ph + 2.1);
      return spread({ ...READY,
        rx: 0.6 * wgt, drop: 0.25 * (1 - wgt * wgt) + 0.15 * (freeF + freeN), rise: b * 1.05 * K, lean: 0.012 * b - 0.004 + (0.6 * (wlate - wgt)) / 15,
        twist: 0.08 * wgt, hx: 0.75 * turn, hy: -0.15 * b,
        fN: [-1.8 + 0.6 * freeN, 0.4 * freeN], fF: [2 - 0.6 * freeF, 0.4 * freeF], rN: 0.3 * freeN, rF: 0.3 * freeF,
        aF: [0.72 + 0.05 * h1, 0.78 - 0.03 * b, 0], bow: 0.32,
        aN: [0.42 + 0.06 * h3 - 0.05 * wgt, 0.74 + 0.03 * h3, 0],
        blink: ph >= 0.84 && ph < 0.91 ? 1 : 0 });
    },
  },
  // the hail: anticipation (sink, hand back a touch), the raise with overshoot (chest up, head back), a held beat that
  // still breathes, the lower (the hand overshoots forward), settle. The elbow changes fold only where the arm is straight.
  hail: {
    n: 20, ms: 1500, loop: false, lag: 0.05, bones: BONES, dl: [80, 170], gain: [2, 2.2],
    pose: (ph) => spread(R.sampleKeys([
      { t: 0, p: { ...READY } },
      { t: 0.12, e: "io", p: { ...READY, drop: 0.6, lean: 0.035, hy: 0.4, aN: [0.1, 1.0, 0], twist: 0.12 } },
      { t: 0.22, e: "io", p: { ...READY, drop: 0.2, rise: 0.4, lean: 0.0, hy: 0, aN: [-1.0, 0.55, 0], twist: 0 } },
      { t: 0.29, e: "in", p: { ...READY, rise: 0.9, lean: -0.035, hy: -0.4, aN: [-2.2, 1.02, 0], twist: -0.1 } },
      { t: 0.3, e: "lin", p: { ...READY, rise: 0.95, lean: -0.038, hy: -0.45, aN: [-2.25, 1.02, 1], twist: -0.11 } },
      { t: 0.38, e: "out", p: { ...READY, rise: 1.5, lean: -0.07, hx: -0.4, hy: -0.9, aN: [-2.55, 0.99, 1], twist: -0.2, palm: 1 } },
      { t: 0.47, e: "io", p: { ...READY, rise: 1.15, lean: -0.05, hx: -0.3, hy: -0.6, aN: [-2.38, 0.94, 1], twist: -0.15, palm: 1 } },
      { t: 0.64, e: "io", p: { ...READY, rise: 1.3, lean: -0.055, hx: -0.3, hy: -0.7, aN: [-2.44, 0.95, 1], twist: -0.17, palm: 1 } },
      { t: 0.755, e: "in", p: { ...READY, rise: 0.8, lean: -0.03, hy: -0.3, aN: [-2.25, 1.02, 1], twist: -0.1 } },
      { t: 0.765, e: "lin", p: { ...READY, rise: 0.75, lean: -0.028, hy: -0.28, aN: [-2.2, 1.02, 0], twist: -0.1 } },
      { t: 0.8, e: "out", p: { ...READY, rise: 0.35, lean: -0.01, hy: -0.1, aN: [-1.1, 0.58, 0], twist: -0.02 } },
      { t: 0.88, e: "io", p: { ...READY, drop: 0.45, lean: 0.025, hy: 0.35, aN: [0.6, 0.77, 0], twist: 0.08 } },
      { t: 0.95, e: "io", p: { ...READY, drop: 0.1, lean: 0.005, hy: 0.05, aN: [0.38, 0.735, 0], twist: 0.01 } },
      { t: 1, e: "io", p: { ...READY } },
    ], ph)),
  },
};

const out = {}; export const PROBLEMS = [];
for (const [name, clip] of Object.entries(CLIPS0)) {
  const B = clip.bones;
  const sc = springTrack(clip, B, (sk) => sk.C, { hz: 1.4, zeta: 0.28 }), sn = springTrack(clip, B, (sk) => sk.N, { hz: 1.9, zeta: 0.3 });
  // a one-shot clip hands back to the idle at rest: the springs' throw fades out over its last 15%
  if (!clip.loop) for (let f = 0; f < clip.n; f++) { const k = 1 - ss((f / (clip.n - 1) - 0.85) / 0.15); for (const a of [sc[f], sn[f]]) { a[0] *= k; a[1] *= k; } }
  const b = bake({ w: W, h: H, ox: OX, clip, bones: B, name, check: checkSide, draw: (sh, F, f) => drawSide(sh, F, { walk: !!clip.walk, ms: clip.ms, dl: clip.dl, gain: clip.gain || [1, 1], S: { c: sc[f], n: sn[f] } }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
