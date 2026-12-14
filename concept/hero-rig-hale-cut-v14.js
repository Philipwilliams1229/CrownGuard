// CUTSCENE clips for CAPTAIN HALE (art/HERO-DIRECTION.md "These figures are also the CUTSCENE actors"), on Wren's pilot
// pattern (concept/hero-rig-wren-cut.js). Side view facing right, every limb solved by the game's skeleton
// (src/render/pix/rig.js through concept/hero-rig.js), drawn by the board file's own drawSide (concep./hero-rig-hale-v14.js),
// which takes the cutscene extras: damped SPRINGS (cloak hem from the chest, the halberd's tassel from the near fist),
// LATE trunk stamps (the chest a beat after the hips, the helm later still), and the ROLLING boot (one polygon rolled about
// heel or ball instead of three stamps swapping).
//   walk16  the board march's own poses at 16 frames (same 780 ms), straightWalk (in the board's march)
//   idle    28 frames, 3.5 s: two breaths, a weight shift with the free knee softening, a 1-px look ahead and back, a blink,
//           the free hand easing on his belt, the planted halberd rocking a degree with the near fist
//   hail    20 frames, 1.6 s: the free hand leaves the belt, rises open, palm out, to his chin in front of him (below the
//           halberd's blade, past its haft), gives two small waves, comes back to the belt; chest lifts, head tips back
//   talk    20 frames, 1.7 s: the free hand opens out palm up on two beats, the head bobs, the mouth opens and shuts (rose
//           closed, dark red open: the draft face rules)
//   nod     16 frames, 1.3 s: the head dips twice (eyes shut at the bottom of the first), the chest answers a beat late
//   point   20 frames, 1.7 s: the far shoulder winds back, then the free arm points ahead with a finger, the body turns into
//           it and the head looks along it; held, then back to the belt
// The free hand is his FAR hand (the halberd stays upright in the near fist in every clip): it is placed by a target from
// the chest (`ft`), solved with rig.js `ik`, its elbow always folding back / down (fold +1).
import { R, bake, checkSide } from "./hero-rig.js";
import { LEGEND as LH, FX as FXH, BONES as BH, drawSide, SIDE, GD, clipOf, W, H, OX, HOLD, standTall, STAND_BONES } from "./hero-rig-hale-v14.js";

export const NAME = "Captain Hale, cutscene clips (walk16, idle, hail, talk, nod, point)";
export const LEGEND = { ...LH };
export const FX = FXH;
export const BONES = { ...BH };
const TAU = Math.PI * 2;
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const bump = (ph, a, b) => (ph <= a || ph >= b ? 0 : Math.sin(Math.PI * ss((ph - a) / (b - a))));

// ---- springs (Wren's pilot): a skeleton point followed by a damped spring through the whole clip; per frame, how far the
// spring lags the point (the throw a soft part's tip carries). Looping clips run to steady state first.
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

// ---- the rolling boot on the walk's own foot clock (q: 0 lands heel first, 0.5 lifts): toe up at heel strike, flat,
// heel rising to the toe-off, the toe hanging through the swing (Wren's curve)
const rollAng = (q) => {
  q = ((q % 1) + 1) % 1;
  if (q < 0.5) return -0.38 * (1 - ss(q / 0.12)) + 0.5 * ss((q - 0.3) / 0.2);
  const u = (q - 0.5) * 2;
  return 0.5 + 0.1 * Math.sin(Math.PI * ss(u / 0.3)) - 0.5 * ss((u - 0.05) / 0.55) - 0.38 * ss((u - 0.5) / 0.5);
};

// ---- the standing idle: the board idle's guard (halberd upright and planted, the free hand on his belt) ----
// the belt in chest coordinates: P + (5, -9) is C + (5, 11 + rise) when he stands upright
const BELT = (rise, dx = 0, dy = 0) => [5 + dx, 11 + rise + dy];
const idlePose = (ph) => {
  const b = 0.5 - 0.5 * Math.cos(TAU * 2 * ph + 0.45);                                       // two breaths, eased both ways
  const shift = (q) => -1 + 2 * ss((((q % 1) + 1) % 1 - 0.08) / 0.22) - 2 * ss((((q % 1) + 1) % 1 - 0.6) / 0.22);
  const wgt = shift(ph), wlate = shift(ph - 0.06);                                          // -1 on the near foot, +1 on the far
  const freeF = ss((-wgt - 0.2) / 0.8), freeN = ss((wgt - 0.2) / 0.8);                       // the unweighted knee softens
  const tq = ph < 0.2 ? ph + 1 : ph, turn = ss((tq - 0.45) / 0.12) - ss((tq - 0.93) / 0.14);   // a 1-px look ahead, and back
  const h3 = Math.sin(TAU * 3 * ph + 0.5), h1 = Math.sin(TAU * ph + 2.1), rise = 0.3 + b * 0.9;
  return { ...GD, rx: 0.55 * wgt, drop: 0.25 * (1 - wgt * wgt) + 0.15 * (freeF + freeN), rise, lean: 0.012 * b - 0.004 + (0.6 * (wlate - wgt)) / 15,
    twist: 0.08 * wgt, hx: 0.75 * turn, hy: 0, sway: 0.5 * Math.sin(TAU * ph + 0.4),
    fN: [GD.fN[0] + 0.6 * freeN, 0.35 * freeN], fF: [GD.fF[0] - 0.6 * freeF, 0.35 * freeF], rN: 0.25 * freeN, rF: 0.25 * freeF,
    aN: [1.04 + 0.02 * h3 - 0.02 * wgt, 0.965 + 0.01 * h3, 0], upright: HOLD + 0.012 * h1,   // the game's slant (Hale's session)
    ft: BELT(rise, 0.4 * h1, -0.3 * b), blink: ph >= 0.84 && ph < 0.9 ? 1 : 0, mouth: 0 };
};
const I0 = (() => { const q = idlePose(0); delete q.blink; return q; })();
// an acting key: the idle's rest pose with changes; `ft` given relative to the belt when `belt` is set
const K = (o) => ({ ...I0, ...o });

const CLIPS0 = {
  walk16: { ...SIDE.walk, n: 16, dl: [50, 120], walk: true, gain: [1.2, 1.4] },
  idle: { n: 28, ms: 3500, loop: true, lag: 0.06, dl: [130, 260], gain: [3, 3], pose: idlePose },
  hail: {
    n: 20, ms: 1600, loop: false, lag: 0.05, dl: [80, 170], gain: [2.4, 2.4],
    pose: (ph) => R.sampleKeys([
      { t: 0, p: K({}) },
      { t: 0.12, e: "io", p: K({ drop: 0.6, lean: 0.03, hx: 0.3, twist: 0.1, ft: BELT(0.3, -0.8, 1.2) }) },
      { t: 0.3, e: "out", p: K({ rise: 0.9, lean: -0.02, twist: -0.15, ft: [13.5, 0.5] }) },
      { t: 0.4, e: "over", p: K({ rise: 1.5, lean: -0.05, hx: -0.4, twist: -0.25, ft: [16.6, -3], palm: 1, palmUp: 1 }) },
      { t: 0.49, e: "io", p: K({ rise: 1.2, lean: -0.04, hx: -0.4, twist: -0.22, ft: [15.8, -1.8], palm: 1, palmUp: 0.6 }) },
      { t: 0.58, e: "io", p: K({ rise: 1.3, lean: -0.045, hx: -0.3, twist: -0.24, ft: [16.8, -2.6], palm: 1, palmUp: 1 }) },
      { t: 0.67, e: "io", p: K({ rise: 1.2, lean: -0.04, hx: -0.3, twist: -0.22, ft: [15.8, -1.8], palm: 1, palmUp: 0.6 }) },
      { t: 0.75, e: "io", p: K({ rise: 1.25, lean: -0.04, hx: -0.2, twist: -0.22, ft: [16.3, -2.4], palm: 1, palmUp: 1 }) },
      { t: 0.86, e: "in", p: K({ rise: 0.6, lean: -0.01, twist: -0.08, ft: [10.5, 4] }) },
      { t: 0.94, e: "out", p: K({ drop: 0.4, lean: 0.02, hx: 0.2, twist: 0.05, ft: BELT(0.3, -0.5, 0.8) }) },
      { t: 1, e: "io", p: K({}) },
    ], ph),
  },
  talk: {
    n: 20, ms: 1700, loop: false, lag: 0.05, dl: [80, 170], gain: [2, 2.4],
    pose: (ph) => {
      const q = R.sampleKeys([
        { t: 0, p: K({}) },
        { t: 0.1, e: "io", p: K({ drop: 0.3, hx: 0.2, ft: BELT(0.3, -0.5, 0.8) }) },
        { t: 0.25, e: "out", p: K({ rise: 0.7, twist: -0.1, lean: 0.02, ft: [11.6, 5], palm: 1, palmUp: 0.4 }) },
        { t: 0.33, e: "over", p: K({ rise: 0.9, twist: -0.16, lean: 0.03, ft: [13.2, 3.4], palm: 1, palmUp: 1 }) },
        { t: 0.48, e: "io", p: K({ rise: 0.6, twist: -0.1, lean: 0.015, ft: [11.8, 5.2], palm: 1, palmUp: 0.5 }) },
        { t: 0.6, e: "out", p: K({ rise: 0.9, twist: -0.17, lean: 0.03, ft: [13.4, 3.6], palm: 1, palmUp: 1 }) },
        { t: 0.76, e: "io", p: K({ rise: 0.5, twist: -0.08, lean: 0.01, ft: [11.4, 6], palm: 1, palmUp: 0.4 }) },
        { t: 0.9, e: "out", p: K({ drop: 0.25, hx: 0.1, ft: BELT(0.3, -0.4, 0.6) }) },
        { t: 1, e: "io", p: K({}) },
      ], ph);
      // syllables: the mouth opens and shuts (0 closed, half, open) and the head bobs down a little on each stress
      const talk = bump(ph, 0.12, 0.84), SYL = [0, 0.5, 1, 0.5, 0, 1, 1, 0, 0.5, 1, 0, 0.5], syl = talk > 0.25 ? SYL[Math.round(ph * 19) % SYL.length] : 0;   // open, half, shut on the frames
      return { ...q, mouth: syl, hy: q.hy + 0.6 * Math.max(0, Math.sin(ph * TAU * 3 - 0.6)) * talk, hx: q.hx + 0.3 * talk };
    },
  },
  nod: {
    n: 16, ms: 1300, loop: false, lag: 0.05, dl: [70, 150], gain: [2, 2],
    pose: (ph) => {
      const d1 = bump(ph, 0.1, 0.42), d2 = 0.75 * bump(ph, 0.45, 0.75), d = d1 + d2, c = bump(ph, 0.16, 0.48) + 0.75 * bump(ph, 0.5, 0.8);
      return { ...I0, hy: 1.4 * d, hx: 0.5 * d, lean: 0.022 * c, rise: I0.rise - 0.35 * c, drop: 0.15 * c, blink: d1 > 0.8 ? 1 : 0, ft: BELT(I0.rise - 0.35 * c) };
    },
  },
  point: {
    n: 20, ms: 1700, loop: false, lag: 0.05, dl: [80, 170], gain: [2.4, 2.4],
    pose: (ph) => R.sampleKeys([
      { t: 0, p: K({}) },
      { t: 0.12, e: "io", p: K({ drop: 0.5, twist: 0.18, lean: -0.01, hx: -0.2, ft: BELT(0.3, -1, 1) }) },
      { t: 0.3, e: "out", p: K({ rise: 0.6, twist: -0.3, lean: 0.05, hx: 0.6, ft: [18.4, -0.4], finger: 1 }) },
      { t: 0.37, e: "over", p: K({ rise: 0.8, twist: -0.4, lean: 0.07, hx: 0.9, ft: [19.4, -1.2], finger: 1 }) },
      { t: 0.46, e: "io", p: K({ rise: 0.7, twist: -0.36, lean: 0.06, hx: 0.8, ft: [19, -0.9], finger: 1 }) },
      { t: 0.72, e: "io", p: K({ rise: 0.5, twist: -0.34, lean: 0.055, hx: 0.7, ft: [18.8, -0.5], finger: 1 }) },
      { t: 0.86, e: "in", p: K({ rise: 0.4, twist: -0.1, lean: 0.02, hx: 0.3, ft: [11, 5] }) },
      { t: 0.94, e: "out", p: K({ drop: 0.35, twist: 0.05, lean: 0.01, ft: BELT(0.3, -0.5, 0.8) }) },
      { t: 1, e: "io", p: K({}) },
    ], ph),
  },
};

const out = {}; export const PROBLEMS = [];
for (const [name, c] of Object.entries(CLIPS0)) {
  // the board's march is already adapted (and wrapped in straightWalk last); the standing clips stand TALL (Hale's session, owner:
  // "in standing too his knees look realy low, and he could also use straighter posture": knees ~172 degrees, the pose's drop on top)
  const clip = c.walk ? c : (() => { const k = clipOf(c); return { ...k, pose: (ph) => standTall(k.pose(ph)) }; })();
  const B = c.walk ? BONES : STAND_BONES;   // the standing clips stand on the wider hips (feet under them)
  const sc = springTrack(clip, B, (sk) => sk.C, { hz: 1.4, zeta: 0.28 }), sh = springTrack(clip, B, (sk) => sk.hdN, { hz: 2.2, zeta: 0.25 }); const sn = springTrack(clip, B, (sk) => sk.N, { hz: 1.9, zeta: 0.3 });   // the feather's spring
  // a one-shot clip hands back to the idle at rest: the springs' throw fades out over its last 15%
  if (!clip.loop) for (let f = 0; f < clip.n; f++) { const k = 1 - ss((f / (clip.n - 1) - 0.85) / 0.15); for (const a of [sc[f], sh[f], sn[f]]) { a[0] *= k; a[1] *= k; } }
  const roll = c.walk ? (F) => [rollAng(F.ph), rollAng(F.ph + 0.5)] : (F) => [F.sk.p.rN || 0, F.sk.p.rF || 0];
  const b = bake({ w: W, h: H, ox: OX, clip, bones: B, name, check: checkSide,
    draw: (s, F, f) => drawSide(s, F, { ms: clip.ms, dl: c.dl, gain: c.gain, S: { c: sc[f], h: sh[f], n: sn[f] }, roll }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
