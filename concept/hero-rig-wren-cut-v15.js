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
//   - braid, feather, cloak hem and skirt are driven by damped SPRINGS integrated over the clip (looping clips run
//     to steady state first), so they lag, overshoot and settle instead of following a sine a fixed beat behind.
import { R, bake, checkSide, Sheet, straightWalk } from "./hero-rig.js";
import { LEGEND as LW, FX as FXW, BONES as BW, raiseHat, HEAD_AY, CAPE, cowlize, softSeam } from "./hero-rig-wren-v15.js";
import { CLIPS as IDLE } from "./hero-new-wren-eyes-2.js";

export const NAME = "Wren, cutscene clips (walk16, idle, hail, talk, nod, point)";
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
// the hat a row higher, a forehead row under the brim (Wren's own session; the board file's raiseHat): rows below the brim +1
// owner (side face round): "give me the today version unchanged except for a 2px mouth": the rose mouth (row 14,
// col 11) gains the pixel beside it toward the cheek (col 10); nothing else in the side head changes
const mouth2 = (rows) => rows.map((r, j) => (j === 14 && r[11] === "m" && r[10] === "S" ? r.slice(0, 10) + "m" + r.slice(11) : r));
const HEAD = mouth2(raiseHat(erase(cut(F0, HEAD_R), HEAD_CUT))), HEAD_BLINK = mouth2(raiseHat(erase(cut(FBLINK, HEAD_R), HEAD_CUT)));
// talking mouths on the picked face (art/HERO-DIRECTION.md, draft face rules 4): the rose mouth (stamp col 11, row 13)
// opens dark red: 1 px (a syllable), 1 x 2 (an open vowel); shut is the picked face's own mouth
const mouthed = (rows, k) => { const g = rows.map((r) => [...r]); if (k >= 1) g[14][11] = "r"; if (k >= 2) g[15][11] = "r"; return g.map((r) => r.join("")); };
const HEADS = [[HEAD, HEAD_BLINK], [mouthed(HEAD, 1), mouthed(HEAD_BLINK, 1)], [mouthed(HEAD, 2), mouthed(HEAD_BLINK, 2)]];
// a lowered lid (draft face rule 2: the lash over the glint pixel only = half lid): the eyes drop as she nods
const HEAD_LID = (() => { const g = HEAD.map((r) => [...r]); g[12][9] = "a"; return g.map((r) => r.join("")); })();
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
const CHEST = cowlize(TORSO.slice(0, 12)), HIPS = TORSO.slice(11);   // the cowl in its own darker green (board file)
const GREEN = { body: "tunic", fill: "fFvwWu" };
const LEG_R = [2.9, 2.5, 2.3], BOOT_R = [2.7, 2.6];
const cuffTone = (sh, a, b) => { const A = [Math.round(sh.gx(a[0])), Math.round(sh.gy(a[1]))], B = [Math.round(sh.gx(b[0])), Math.round(sh.gy(b[1]))], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1;
  return (i, j, ch, T) => (ch !== T.d && ((i - A[0]) * dx + (j - A[1]) * dy) / L < 2 ? "b" : ch); };
// owner: "they are boots so the part that goes up as well. Think like riding boots. below the knee": the boot runs from just
// under the knee (15% down the shin) to the ankle, its light cuff at the top
const boot = (sh, k, an, z) => { const c = [k[0] * 0.85 + an[0] * 0.15, k[1] * 0.85 + an[1] * 0.15]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.5, tone: cuffTone(sh, c, an) }); };
// the arm (as the board's). The hand is a FULL fist or open hand on every frame (fourth pass: on two hail frames the fist
// sat inside the bracer's end and showed as a 1-2 px stub): it is drawn a pixel and a half on along the forearm, past the
// bracer. hand: 0 fist, 1 open palm (the fingers carry on along the forearm), 2 pointing (fist + one finger, 3 px on)
const armOf = (sh, s, e, hd, z, far, hand = 0) => {
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, ux = (hd[0] - e[0]) / L, uy = (hd[1] - e[1]) / L, on = (d) => [hd[0] + ux * d, hd[1] + uy * d];
  sh.tube([s, e], [3, 2.5], far ? "fFf" : "fFv", z, GREEN);
  sh.tube([e, m(0.3)], [2.4, 2.3], "cCC", z + 0.05);
  sh.tube([m(0.3), hd], [2.3, 2.1], far ? "nNN" : "Nbb", z + 0.06, { lit: (u) => u < 0.5 });
  if (hand > 1.5) { sh.tube([on(0.6), on(1.4)], 2, "sSk", z + 0.1); sh.tube([on(2.2), on(4.6)], [1.3, 1.1], "sSS", z + 0.09, { lit: () => true }); }
  else if (hand > 0.5) sh.tube([on(0.4), on(3)], [2, 1.7], "sSk", z + 0.1);
  else if (far) sh.tube([hd, on(0.01)], 2, "sSk", z + 0.1);      // the bow hand stays ON the grip (the bow turns about it)
  else sh.tube([on(1), on(1.5)], 2, "sSk", z + 0.1);
};
const BOW_R = [1.5, 2, 2.2, 2, 1.5];
// THE LONG BRAID (owner's pick, hair round B; the same drawing as hero-rig-wren.js's side clips): one thick plait from
// the nape, locks of three tones with the outline stepping in between them, a leather band and a short tuft. Built per
// frame as a stamp, row r moved off(r) whole pixels sideways (never more than one a row, so it never breaks).
const BRAID = ["aoHha.", "ahoHHa", ".ahHha"];
const BRAID_END = [".aNna.", ".aoHa.", "aoHhha", ".aaaa."];
const braidRows = (len, off) => {
  const M = 7, rows = [];
  let prev = 0;
  for (let r = 0; r < len + BRAID_END.length; r++) {
    let d = Math.round(off(Math.min(r, len - 1)));
    d = R.clamp(R.clamp(d, prev - 1, prev + 1), -M, M); prev = d;
    rows.push(".".repeat(M + d) + (r < len ? BRAID[r % 3] : BRAID_END[r - len]) + ".".repeat(M - d));
  }
  return { rows, ax: M + 2 };
};
// the head's soft parts: the braid down her back (its lower half thrown back by tx, the head spring's throw; its top
// rides the head, so it follows the late bob and never parts) and the feather
const softHead = (sh, N, z, tx, ty) => {
  const hx = N[0], hy = N[1];
  const BS = braidRows(11, (r) => -2.5 * Math.min(1, r / 6) + tx * 0.6 * Math.pow(r / 10, 1.5));
  sh.stamp(BS.rows, hx - 6.5, hy - 4 + Math.round(Math.max(0, ty) * 0.5), z, { ax: BS.ax, ay: 0, body: "hair" });
  const fb = [hx - 3.5, hy - 14], fm = [hx - 5.2 + tx * 0.3, hy - 16 + ty * 0.2], ft = [hx - 7 + tx * 0.7, hy - 17.6 + ty * 0.4];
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
  sh.poly(pts.map(([gx, gy]) => [gx - sh.ox, gy - (sh.h - 0.5)]), "jJl", z, { lit: () => false });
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
// THE NEAR SHOULDER TURNED TOWARD US (lead's review, fourth pass): this build's near shoulder sits ~6.5 px behind the
// chest (three-quarter), so a greeting / point / open hand happened behind her head or trunk. Pose key `fwdN` (px) brings
// the near shoulder forward across the chest (the shoulders turning toward us, as a per-clip narrower near shoulder);
// the near arm is then re-solved from there with the rig's own two-bone ik (R.ik) on the pose's own aN, exactly as
// rig.js solve() places an arm. fwdN 0 (every idle / walk frame) changes nothing, so the clips still chain.
const shiftNear = (sk, B) => {
  const d = sk.p.fwdN || 0;
  if (!d) return sk;
  const sN = [sk.sN[0] + d, sk.sN[1] - d * 0.08], [ang, reach, flip] = sk.p.aN, L = B.upper + B.fore;
  const r = R.ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * L, sN[1] + Math.cos(ang) * reach * L, B.upper, B.fore, flip > 0.5 ? -1 : 1);
  return { ...sk, sN, eN: r.mid, hdN: r.end };
};
// one side frame. o.walk: the walk's step terms; S: this frame's spring throws { c: chest spring, n: head spring }
const drawSide = (sh, F, o = {}) => {
  softSeam(sh);
  const { lag1, lag2 } = F, sk = shiftNear(F.sk, o.B || BONES), { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk, S = o.S || { c: [0, 0], n: [0, 0] };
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
  // the cape (Wren's own session: "a bit longer and more flowy", "a bit darker"): its own darker green (the board's CAPE),
  // to the back of the knee (hem Ps + 9.5, was + 6), wider at the hem than the shoulders (back edge to Cs - 12.5), the hem
  // in two waves a beat apart (walking: the step's phase; standing: the chest spring's throw and its rate), two folds
  const w2 = o.walk ? Math.sin(F.ph * TAU * 2 - 2.4) : soft(S.c[0] * o.gain[1] * 0.5 - S.c[1] * o.gain[1] * 0.3, 1);
  const back = (x) => Math.max(x, Cs[0] - 12.5);
  const tip = [back(Ps[0] - 9.5 + t * 1.1), Ps[1] + 9 + sy * 0.8], hemIn = [Ps[0] - 3 + t * 0.25, Ps[1] + 6.5 + sy * 0.4];
  sh.poly([[Cs[0] - 7.5, Cs[1] + 0.5], [Cs[0] - 2, Cs[1] + 1], [Ps[0] - 2.5, Ps[1] + 2], hemIn, [Ps[0] - 4.5 + t * 0.45, Ps[1] + 8.5 + sy * 0.5 + w2 * 0.5],
    [Ps[0] - 6.5 + t * 0.75, Ps[1] + 9.5 + sy * 0.7], tip,
    [back(Ps[0] - 11 + t * 0.8), Ps[1] + 1 + sy * 0.4 + w2 * 0.3], [back(Cs[0] - 10 + t2 * 0.45), Cs[1] + 6]], CAPE, 1, { body: "cloak" });
  sh.line([Cs[0] - 6, Cs[1] + 4], [Ps[0] - 5.5 + t * 0.55, Ps[1] + 7 + sy * 0.6], "d", 1.01);
  sh.line([Cs[0] - 8.5, Cs[1] + 8], [Ps[0] - 8.5 + t * 0.9 + w2 * 0.5, Ps[1] + 7.5 + sy * 0.7], "d", 1.01);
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
  const leg = (h, k, an, z, ang) => { sh.tube([h, k, an], LEG_R, "pPt", z); boot(sh, k, an, z + 0.1); footPoly(sh, an, ang, z + 0.2); };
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
  sh.stamp((p.lid || 0) > 0.5 && !(p.blink > 0.5) ? HEAD_LID : HEADS[R.clamp(Math.round(p.mouth || 0), 0, 2)][p.blink > 0.5 ? 1 : 0], hN0[0], hN0[1], 6, { ax: 8, ay: HEAD_AY, body: "hair", fill: "hHo" });
  // the near arm in front of her (raised past her shoulder in the hail: still in front, never over the face)
  armOf(sh, add(sN, dC), add(eN, dC), add(hdN, dC), 7, false, (p.point || 0) > 0.5 ? 2 : (p.palm || 0) > 0.5 ? 1 : 0);
  return sk;
};

// ---- the clips ----
const READY = { aw: 0, aF: [0.72, 0.78, 0], bow: 0.32, aN: [0.42, 0.74, 0], draw: 0, arrow: 0, fN: [-1.8, 0], fF: [2, 0] };
// the standing idle, before `spread`: periods 1 (weight), 2 (breath), 3 (the near hand) in the loop, each with its own
// phase; the head turn, the bow hand's regrip and the blink set where nothing else starts (fourth pass: the regrip, a
// head that lifts as it turns and a livelier near hand fill what was ~0.5 s near-still after the weight shift)
// STANDING TALLER (owner: "stand her up a bit more, she is crouched at the knees"): every standing pose's hips are set from
// the planted feet with the straighter planted knee at 176 degrees (the board file's standTall: straightWalk's rule), the
// pose's own sink kept on top; the idle's sinks are halved and the free foot stays flat (it only slides in a hair), so the
// weight shift reads in the hips and the free knee softening, not in a crouch
const tall = (p) => { const s = straightWalk(p, BONES, { knee: 176 }); return { ...s, drop: (s.drop ?? 0) + (p.drop || 0) }; };
const idleRaw = (ph) => {
  const b = 0.5 - 0.5 * Math.cos(TAU * 2 * ph + 0.45);                                      // breath, eased both ways
  const shift = (q) => -1 + 2 * ss((q - 0.08) / 0.22) - 2 * ss((q - 0.6) / 0.22), wgt = shift(ph), wlate = shift(ph - 0.06);   // -1 on the near (back) foot, +1 on the far; the chest follows the hips ~1.7 frames late
  const freeF = ss((-wgt - 0.2) / 0.8), freeN = ss((wgt - 0.2) / 0.8);                     // the unweighted leg softens
  const tq = ph < 0.2 ? ph + 1 : ph, turn = ss((tq - 0.47) / 0.14) - ss((tq - 0.93) / 0.16);   // a 1-px look ahead (and up) in the shift's quiet, back across the loop's seam
  const grip = ss((ph - 0.3) / 0.1) - ss((ph - 0.44) / 0.14);                               // the bow hand lifts and regrips
  const h3 = Math.sin(TAU * 3 * ph + 0.5), h1 = Math.sin(TAU * ph + 2.1);
  return { ...READY,
    rx: 0.6 * wgt, drop: 0.04 * (1 - wgt * wgt) + 0.05 * (freeF + freeN), rise: b * 1.05 * K, lean: 0.012 * b - 0.004 + (0.6 * (wlate - wgt)) / 15,
    twist: 0.08 * wgt, hx: 0.75 * turn, hy: -0.15 * b - 0.45 * turn,
    fN: [-1.8 + 0.5 * freeN, 0], fF: [2 - 0.5 * freeF, 0], rN: 0.12 * freeN, rF: 0.12 * freeF,
    aF: [0.72 + 0.05 * h1 + 0.09 * grip, 0.78 - 0.03 * b - 0.03 * grip, 0], bow: 0.32 + 0.06 * grip,
    aN: [0.42 + 0.09 * h3 - 0.05 * wgt, 0.74 + 0.03 * h3, 0],
    blink: ph >= 0.84 && ph < 0.91 ? 1 : 0 };
};
const IDLE0 = idleRaw(0);
const CLIPS0 = {
  // the board walk's own pose function, 16 frames in the same 680 ms
  walk16: {
    n: 16, ms: 680, loop: true, lag: 0.08, bones: WALK_BONES, walk: true, dl: [55, 150],
    pose: (ph) => { const w = R.walkPose(ph, { stride: 5.6 * K * 0.92, lift: 2.8 * K, swing: 0.5, bob: 1.2 * K }), a = Math.cos(ph * TAU); return straightWalk(spreadWalk({ ...w, aF: [0.62 + 0.14 * a, 0.74, 0], bow: 0.5 + 0.08 * a, draw: 0, arrow: 0 }), WALK_BONES); },
  },
  // the standing idle (pose: idleRaw below)
  idle: { n: 28, ms: 3500, loop: true, lag: 0.06, bones: BONES, dl: [130, 260], gain: [5, 4.5], pose: (ph) => tall(spread(idleRaw(ph))) },
  // the hail (fourth pass, redone after the lead's review): the greeting happens on the side she faces. Anticipation
  // (sink, the bow let down and tipped back), the shoulders turn toward us (fwdN 5 + twist) and the arm comes up IN
  // FRONT of her, elbow bent and low (reach 0.76-0.92, never a rod), the open hand raised just ahead of her face (never
  // over it); an overshoot (chest up, head back), two waves (the hand rocking ~3 px), the lower in front, settle.
  // Starts and ends on the idle's first pose so it chains with the idle.
  hail: {
    n: 20, ms: 1500, loop: false, lag: 0.05, bones: BONES, dl: [80, 170], gain: [2, 2.2],
    pose: (ph) => tall(spread(R.sampleKeys(keyed([
      [0, "io", {}],
      [0.1, "io", { drop: 0.6, lean: 0.03, hy: 0.35, aN: [0.15, 0.8, 0], twist: 0.1, fwdN: 1, aF: [0.5, 0.84, 0], bow: 0.1 }],
      [0.2, "io", { drop: 0.25, rise: 0.5, hy: 0, aN: [1.35, 0.8, 0], twist: 0.45, fwdN: 4.5, aF: [0.2, 0.92, 0], bow: -0.25 }],
      [0.31, "out", { rise: 1.5, lean: -0.05, hx: -0.5, hy: -0.8, aN: [2.28, 0.9, 0], twist: 0.6, fwdN: 6, palm: 1, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.4, "io", { rise: 1.15, lean: -0.04, hx: -0.4, hy: -0.6, aN: [2.02, 0.93, 0], twist: 0.55, fwdN: 6, palm: 1, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.48, "io", { rise: 1.3, lean: -0.045, hx: -0.4, hy: -0.7, aN: [2.27, 0.9, 0], twist: 0.6, fwdN: 6, palm: 1, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.56, "io", { rise: 1.2, lean: -0.04, hx: -0.4, hy: -0.6, aN: [2.02, 0.93, 0], twist: 0.55, fwdN: 6, palm: 1, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.64, "io", { rise: 1.25, lean: -0.04, hx: -0.4, hy: -0.65, aN: [2.18, 0.91, 0], twist: 0.58, fwdN: 6, palm: 1, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.75, "in", { rise: 0.6, lean: -0.01, hy: -0.2, aN: [1.2, 0.76, 0], twist: 0.35, fwdN: 3, aF: [0.25, 0.9, 0], bow: -0.2 }],
      [0.85, "io", { drop: 0.45, lean: 0.02, hy: 0.3, aN: [0.2, 0.8, 0], twist: 0.08, fwdN: 0.6, aF: [0.6, 0.8, 0], bow: 0.2 }],
      [0.93, "io", { drop: 0.12, lean: 0.006, hy: 0.06, aN: [0.55, 0.76, 0], twist: 0.02, fwdN: 0.1 }],
      [1, "io", {}],
    ]), ph))),
  },
  // talk: the bow is let down and tipped back out of the way (as in `point`); the free (near) hand comes up and opens out in front of her, beats with the words; the head bobs on the stresses
  // a beat after the hand; the mouth opens and shuts on the face rules (shut rose / 1 px dark red / 1 x 2 dark red).
  talk: {
    n: 20, ms: 1600, loop: false, lag: 0.05, bones: BONES, dl: [70, 150], gain: [2, 2],
    pose: (ph) => tall(spread(R.sampleKeys(keyed([
      [0, "io", {}],
      [0.12, "io", { hy: 0.25, aN: [0.85, 0.74, 0], drop: 0.15, fwdN: 1.5, twist: 0.08, aF: [0.5, 0.84, 0], bow: 0.1 }],
      [0.24, "out", { rise: 0.5, hy: -0.35, hx: 0.3, aN: [1.5, 0.85, 0], palm: 1, fwdN: 3.5, mouth: 2, twist: 0.45, rx: 0.3, lean: 0.03, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.32, "io", { rise: 0.45, hy: 0.3, hx: 0.3, aN: [1.25, 0.8, 0], palm: 1, fwdN: 3.5, mouth: 1, twist: 0.38, rx: 0.25, lean: 0.025, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.4, "io", { rise: 0.6, hy: -0.2, hx: 0.2, aN: [1.55, 0.86, 0], palm: 1, fwdN: 3.5, mouth: 0, twist: 0.45, rx: 0.3, lean: 0.03, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.48, "io", { rise: 0.5, hy: 0.35, hx: 0.35, aN: [1.3, 0.8, 0], palm: 1, fwdN: 3.5, mouth: 2, twist: 0.38, rx: 0.25, lean: 0.025, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.56, "io", { rise: 0.65, hy: -0.15, hx: 0.25, aN: [1.62, 0.86, 0], palm: 1, fwdN: 3.5, mouth: 0, twist: 0.45, rx: 0.3, lean: 0.03, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.64, "io", { rise: 0.7, hy: 0.3, hx: 0.3, aN: [1.3, 0.81, 0], palm: 1, fwdN: 3.5, mouth: 1, twist: 0.38, rx: 0.25, lean: 0.025, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.72, "io", { rise: 0.55, hy: 0, hx: 0.2, aN: [1.45, 0.83, 0], palm: 1, fwdN: 3.5, mouth: 2, twist: 0.45, rx: 0.3, lean: 0.03, aF: [0.14, 0.94, 0], bow: -0.34 }],
      [0.86, "io", { rise: 0.2, hy: 0.15, aN: [0.55, 0.74, 0], palm: 0, fwdN: 1, mouth: 0, twist: 0.04, aF: [0.6, 0.8, 0], bow: 0.2 }],
      [1, "io", {}],
    ]), ph))),
  },
  // nod: a small lift, the head dips twice, the eyes lowered (half lid) on the first, shut on the second (a sure yes), the chest answers
  // each dip a beat late (leans in, sinks), the feather and braid thrown by the head's spring.
  nod: {
    n: 16, ms: 1300, loop: false, lag: 0.05, bones: BONES, dl: [60, 160], gain: [3, 2],
    pose: (ph) => tall(spread(R.sampleKeys(keyed([
      [0, "io", {}],
      [0.1, "io", { hy: -0.4, rise: 0.25 }],
      [0.24, "out", { hy: 1.7, hx: 0.5, rise: 0.1, lid: 1 }],
      [0.31, "io", { hy: 1.2, hx: 0.4, lean: 0.03, drop: 0.3, lid: 1 }],
      [0.42, "io", { hy: -0.3, hx: 0.1, lean: 0.01, rise: 0.2 }],
      [0.55, "out", { hy: 1.5, hx: 0.45, blink: 1, lid: 1, lean: 0.015 }],
      [0.63, "io", { hy: 1.0, hx: 0.35, blink: 1, lean: 0.03, drop: 0.25 }],
      [0.76, "io", { hy: -0.15, hx: 0.05, lean: 0.005, rise: 0.15 }],
      [1, "io", {}],
    ]), ph))),
  },
  // point: anticipation (the shoulders turn away, the arm draws back), the arm shoots forward and up to point ahead
  // (reach 0.94-0.96: a soft elbow, a fist with one finger), the body turns into it (twist), the weight goes onto the front
  // foot, the head looks along the arm; the bow is carried low, its top tipped back behind her, out of the arm's way; a held beat that still breathes and drifts; the arm lowers with an overshoot back.
  point: {
    n: 22, ms: 1800, loop: false, lag: 0.05, bones: BONES, dl: [80, 170], gain: [2.2, 2.4],
    pose: (ph) => tall(spread(R.sampleKeys(keyed([
      [0, "io", {}],
      [0.12, "io", { twist: -0.15, aN: [0.05, 0.82, 0], hx: -0.2, lean: -0.012, drop: 0.25, aF: [0.55, 0.82, 0], bow: 0.26 }],
      [0.29, "out", { twist: 0.62, aN: [1.62, 0.96, 0], point: 1, fwdN: 5, rx: 0.85, lean: 0.075, hx: 0.8, hy: 0.1, rise: 0.4, aF: [0.13, 0.94, 0], bow: -0.36 }],
      [0.36, "io", { twist: 0.52, aN: [1.5, 0.94, 0], point: 1, fwdN: 5, rx: 0.72, lean: 0.065, hx: 0.65, hy: 0, rise: 0.5, aF: [0.13, 0.94, 0], bow: -0.36 }],
      [0.52, "io", { twist: 0.58, aN: [1.57, 0.95, 0], point: 1, fwdN: 5, rx: 0.8, lean: 0.07, hx: 0.75, hy: -0.2, rise: 0.8, blink: 1, aF: [0.13, 0.94, 0], bow: -0.36 }],
      [0.68, "io", { twist: 0.5, aN: [1.48, 0.94, 0], point: 1, fwdN: 5, rx: 0.68, lean: 0.06, hx: 0.6, hy: 0.1, rise: 0.4, aF: [0.13, 0.94, 0], bow: -0.36 }],
      [0.8, "in", { twist: 0.1, aN: [0.85, 0.76, 0], point: 0, fwdN: 2.5, rx: 0.05, lean: 0.005, hx: 0.2, rise: 0.2, aF: [0.5, 0.84, 0], bow: 0.08 }],
      [0.9, "io", { twist: -0.04, aN: [0.25, 0.78, 0], hx: 0, drop: 0.2, aF: [0.75, 0.78, 0], bow: 0.3 }],
      [1, "io", {}],
    ]), ph))),
  },
};
// a one-shot acting clip's keys: each key is the idle's first pose with the key's changes (so every clip starts and
// ends exactly where the idle loop starts: they chain). The blink key needs a short window, so it is placed as given.
function keyed(ks) { return ks.map(([t, e, p]) => ({ t, e, p: { ...IDLE0, blink: 0, palm: 0, point: 0, mouth: 0, lid: 0, fwdN: 0, ...p, rise: (IDLE0.rise || 0) + (p.rise || 0), drop: (IDLE0.drop || 0) + (p.drop || 0) } })); }

const out = {}; export const PROBLEMS = [];
for (const [name, clip] of Object.entries(CLIPS0)) {
  const B = clip.bones;
  const sc = springTrack(clip, B, (sk) => sk.C, { hz: 1.4, zeta: 0.28 }), sn = springTrack(clip, B, (sk) => sk.N, { hz: 1.9, zeta: 0.3 });
  // a one-shot clip hands back to the idle at rest: the springs' throw fades out over its last 15%
  if (!clip.loop) for (let f = 0; f < clip.n; f++) { const k = 1 - ss((f / (clip.n - 1) - 0.85) / 0.15); for (const a of [sc[f], sn[f]]) { a[0] *= k; a[1] *= k; } }
  const b = bake({ w: W, h: H, ox: OX, clip, bones: B, name, check: checkSide, draw: (sh, F, f) => drawSide(sh, F, { B, walk: !!clip.walk, ms: clip.ms, dl: clip.dl, gain: clip.gain || [1, 1], S: { c: sc[f], n: sn[f] } }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
export const SRC = CLIPS0;      // the pose functions (for probes)
