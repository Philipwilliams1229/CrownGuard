// CUTSCENE clips for SIR ALDRIC (art/HERO-DIRECTION.md "These figures are also the CUTSCENE actors"; art/briefs/hero-rig.md
// "Fourth pass"), on Wren's pilot pattern (concept/hero-rig-wren-cut.js). The board drawer is concept/hero-rig-aldric.js's
// own `drawSide` (imported, not copied), fed what a held, large shot needs:
//   - the trunk's whole-pixel moves come on DIFFERENT frames: the chest anchor a beat late on the hips, the helm later
//     still (Cd / Nd), the arms riding the chest's anchor so no shoulder slides against the breastplate;
//   - the cape's hem and the plume are thrown by damped SPRINGS on the chest and the head (lag, overshoot, settle);
//   - walk16's feet ROLL (heel strike -> flat -> heel up -> toe hanging) as a polygon on a whole-pixel origin.
// Every limb is solved by the game's skeleton (src/render/pix/rig.js through concept/hero-rig.js). Side view, facing right.
// His helm is CLOSED and both hands are full (sword in the near fist, kite shield on the far forearm), so the acting is
// done with the SWORD HAND (its blade kept clear of the helm: tested on every frame), the head and the trunk:
//   walk16  the board walk's own poses at 16 frames, same 720 ms (straightWalk, as the board's)
//   idle    3.6 s, 30 frames: two breaths, a weight shift each way with the free knee softening, a 1-px look ahead and
//           back, the sword hand easing its grip, the shield arm settling; springs keep cape and plume alive
//   hail    1.6 s, 20 frames: a knight's sword salute. A sink, then the hilt brought up to just under the visor's chin
//           (the fist in front of the helm's lower edge, the elbow lifting; its fold changes only where the arm is straight),
//           the blade upright and at least a pixel clear in front of the helm (an extra wrist turn, `tilt`, stands it up
//           where the game's grip would lay it back), the chest lifted and the helm drawn back; held a beat; then the blade
//           swept down and out to the side-front with a bow of the helm (overshoot), settle.
//   talk    1.8 s, 22 frames: three spoken beats: the sword hand pushes forward-down on each (a "you see?"), the helm
//           nods into it, the chest lifts between them
//   nod     1.4 s, 18 frames: the helm dips twice (it tips: its crown leans a pixel forward), the chest answers each dip
//   point   1.8 s, 22 frames: a draw back, then the sword thrust out to point ahead, the body turning into it and the
//           helm pushing forward along it, held, back to guard
// All one-shots start and end on the idle's pose (GUARD) so they chain.
import { R, bake, checkSide, straightWalk } from "./hero-rig.js";
import { LEGEND as LA, FX as FXA, BONES as BA, BONES_W, HEAD, GUARD, SIDE, drawSide, spread, BLADE_HITS } from "./hero-rig-aldric-v12.js";

export const NAME = "Sir Aldric, cutscene clips (walk16, idle, hail, talk, nod, point)";
export const LEGEND = { ...LA };
export const FX = FXA;
export const BONES = { ...BA };
const TAU = Math.PI * 2;
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };

// the helm TIPPED forward for a nod: its crown leans a pixel (two at the top) toward the foe, the bevor stays
const wide = HEAD.map((r) => r + ".");
const shift = (rows, by) => rows.map((r, j) => { const k = by(j); return k ? ".".repeat(k) + r.slice(0, r.length - k) : r; });
const HEAD_W = wide, HEAD_TIP1 = shift(wide, (j) => (j <= 4 ? 1 : 0)), HEAD_TIP2 = shift(wide, (j) => (j <= 2 ? 2 : j <= 6 ? 1 : 0));
const helmFor = (tip) => (tip > 1.5 ? HEAD_TIP2 : tip > 0.5 ? HEAD_TIP1 : HEAD_W);

// the rolling foot on the walk's own foot clock (q: 0 lands, 0.5 lifts; rig.js walkPose), as Wren's
const rollAng = (q) => {
  q = ((q % 1) + 1) % 1;
  if (q < 0.5) return -0.38 * (1 - ss(q / 0.12)) + 0.5 * ss((q - 0.3) / 0.2);
  const u = (q - 0.5) * 2;
  return 0.5 + 0.1 * Math.sin(Math.PI * ss(u / 0.3)) - 0.5 * ss((u - 0.05) / 0.55) - 0.38 * ss((u - 0.5) / 0.5);
};

// springs (Wren's): a skeleton point followed by a damped spring through the whole clip; per frame, how far it lags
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

const G = { ...GUARD, tilt: 0 };
const K = (t, e, p) => ({ t, e, p: { ...G, ...p } });
const CLIPS0 = {
  walk16: { n: 16, ms: 720, loop: true, lag: 0.08, bones: BONES_W, walk: true, dl: [45, 110], pose: SIDE.walk.pose },
  idle: {
    n: 30, ms: 3600, loop: true, lag: 0.06, bones: BONES, dl: [120, 240], gain: 1.6,
    pose: (ph) => {
      const b = 0.5 - 0.5 * Math.cos(TAU * 2 * ph + 0.45);                                        // breath, twice a loop
      const shift = (q) => -1 + 2 * ss((q - 0.08) / 0.22) - 2 * ss((q - 0.6) / 0.22), wgt = shift(ph), wlate = shift(ph - 0.06);
      const freeF = ss((-wgt - 0.2) / 0.8), freeN = ss((wgt - 0.2) / 0.8);                       // the unweighted knee softens
      const tq = ph < 0.2 ? ph + 1 : ph, turn = ss((tq - 0.45) / 0.14) - ss((tq - 0.92) / 0.16);   // a look ahead and back
      const h3 = Math.sin(TAU * 3 * ph + 0.5), h1 = Math.sin(TAU * ph + 2.1);
      const grip = ss((ph - 0.7) / 0.06) - ss((ph - 0.8) / 0.08);                                  // the sword hand eases its grip
      return spread({ ...G,
        rx: 0.6 * wgt, drop: 0.3 * (1 - wgt * wgt) + 0.2 * (freeF + freeN), rise: 0.95 * b, lean: 0.012 * b - 0.004 + (0.6 * (wlate - wgt)) / 15,
        twist: 0.09 * wgt, hx: 0.8 * turn, hy: -0.15 * b, sway: 0.5 * h1,
        fN: [-2 + 0.6 * freeN, 0.45 * freeN], fF: [2.4 - 0.6 * freeF, 0.45 * freeF],
        aN: [1.05 + 0.03 * h3 - 0.03 * wgt - 0.12 * grip, 0.955 - 0.02 * b + 0.02 * grip, 0], wrist: 0.35,
        aF: [0.55 + 0.05 * h1, 0.72 - 0.03 * b, 0], shield: 0.06 + 0.03 * h1 });
    },
  },
  hail: {
    n: 20, ms: 1600, loop: false, lag: 0.05, bones: BONES, dl: [80, 170], gain: 1.2,
    pose: (ph) => spread(R.sampleKeys([
      K(0, "io", { tilt: 0 }),
      K(0.12, "io", { drop: 0.6, lean: 0.03, hy: 0.4, aN: [0.9, 0.93, 0], twist: 0.05, tilt: 0 }),
      K(0.22, "in", { rise: 0.6, hx: -0.3, aN: [1.5, 0.99, 0], twist: 0.38, tilt: 0 }),
      K(0.225, "lin", { rise: 0.62, hx: -0.3, aN: [1.52, 0.99, 1], twist: 0.4, tilt: 0 }),
      K(0.34, "out", { rise: 1.5, lean: -0.06, hx: -0.75, hy: -0.4, tip: -1, aN: [1.95, 0.96, 1], tilt: -0.1, twist: 0.8 }),
      K(0.42, "io", { rise: 1.25, lean: -0.05, hx: -0.55, hy: -0.3, aN: [1.9, 0.965, 1], tilt: -0.12, twist: 0.47 }),
      K(0.56, "io", { rise: 1.35, lean: -0.055, hx: -0.55, hy: -0.35, aN: [1.92, 0.96, 1], tilt: -0.13, twist: 0.48 }),
      K(0.62, "in", { rise: 0.8, lean: -0.02, hx: -0.2, aN: [1.5, 0.99, 1], tilt: 0.2, twist: 0.3 }),
      K(0.625, "lin", { rise: 0.78, lean: -0.02, hx: -0.2, aN: [1.48, 0.99, 0], tilt: 0.22, twist: 0.29 }),
      K(0.72, "out", { rise: 0.1, lean: 0.08, hx: 0.35, hy: 0.7, tip: 2, aN: [0.55, 0.98, 0], tilt: 0.85, twist: -0.1 }),
      K(0.8, "io", { lean: 0.095, hx: 0.4, hy: 0.8, tip: 2, aN: [0.45, 0.97, 0], tilt: 0.9, twist: -0.12 }),
      K(0.9, "io", { drop: 0.15, lean: 0.02, hy: 0.2, tip: 1, aN: [0.9, 0.95, 0], tilt: 0.3, twist: 0 }),
      K(1, "io", { tilt: 0 }),
    ], ph)),
  },
  talk: {
    n: 22, ms: 1800, loop: false, lag: 0.05, bones: BONES, dl: [70, 150], gain: 1.4,
    pose: (ph) => spread(R.sampleKeys([
      K(0, "io", {}),
      K(0.1, "io", { rise: 0.6, hy: -0.3, aN: [1.03, 0.96, 0], tip: -1 }),
      K(0.2, "in", { rise: 0.2, lean: 0.04, hy: 0.5, hx: 0.3, tip: 1, aN: [0.88, 0.98, 0], wrist: 0.3, twist: 0.12, aF: [0.62, 0.72, 0] }),
      K(0.28, "out", { rise: 0.5, lean: 0.01, hy: -0.1, aN: [1.02, 0.93, 0], twist: 0.04 }),
      K(0.4, "io", { rise: 0.8, hy: -0.4, hx: -0.2, aN: [1.02, 0.96, 0], tip: -1, twist: -0.04 }),
      K(0.48, "in", { rise: 0.25, lean: 0.045, hy: 0.6, hx: 0.4, tip: 2, aN: [0.84, 0.99, 0], wrist: 0.28, twist: 0.14, aF: [0.64, 0.72, 0] }),
      K(0.56, "out", { rise: 0.45, lean: 0.015, hy: 0, aN: [1.0, 0.93, 0], twist: 0.05 }),
      K(0.68, "io", { rise: 0.7, hy: -0.3, aN: [1.02, 0.96, 0], twist: -0.02 }),
      K(0.76, "in", { rise: 0.15, lean: 0.035, hy: 0.45, hx: 0.3, tip: 1, aN: [0.9, 0.97, 0], wrist: 0.3, twist: 0.1 }),
      K(0.86, "out", { rise: 0.35, lean: 0.01, hy: 0.05, aN: [1.05, 0.94, 0], twist: 0.02 }),
      K(1, "io", {}),
    ], ph)),
  },
  nod: {
    n: 18, ms: 1400, loop: false, lag: 0.05, bones: BONES, dl: [60, 130], gain: 1.5,
    pose: (ph) => spread(R.sampleKeys([
      K(0, "io", {}),
      K(0.1, "io", { rise: 0.4, hy: -0.4, tip: -1 }),
      K(0.26, "in", { rise: 0, lean: 0.035, hy: 0.9, hx: 0.3, tip: 2, aN: [1.08, 0.95, 0] }),
      K(0.38, "out", { rise: 0.3, lean: 0.005, hy: -0.2, tip: 0 }),
      K(0.54, "in", { lean: 0.03, hy: 0.8, hx: 0.25, tip: 2, aN: [1.08, 0.95, 0] }),
      K(0.68, "out", { rise: 0.25, lean: 0, hy: -0.15, tip: 0 }),
      K(0.84, "io", { rise: 0.1, hy: 0.05 }),
      K(1, "io", {}),
    ], ph)),
  },
  point: {
    n: 22, ms: 1800, loop: false, lag: 0.05, bones: BONES, dl: [70, 150], gain: 1.3,
    pose: (ph) => spread(R.sampleKeys([
      K(0, "io", {}),
      K(0.12, "io", { rx: -0.6, drop: 0.5, lean: -0.04, twist: -0.25, aN: [0.75, 0.92, 0], hx: -0.2 }),
      K(0.22, "in", { rx: 0.4, drop: 0.4, lean: 0.06, twist: 0.25, aN: [1.05, 0.99, 0], hx: 0.4 }),
      K(0.23, "lin", { rx: 0.45, drop: 0.4, lean: 0.065, twist: 0.27, aN: [1.07, 0.99, 1], hx: 0.45 }),
      K(0.34, "out", { rx: 1.4, drop: 0.7, lean: 0.12, twist: 0.6, hx: 1.1, hy: -0.2, aN: [1.32, 0.76, 1], wrist: 0.35, fF: [3.6, 0] }),
      K(0.42, "io", { rx: 1.2, drop: 0.6, lean: 0.1, twist: 0.52, hx: 0.9, aN: [1.3, 0.79, 1], wrist: 0.35, fF: [3.6, 0] }),
      K(0.64, "io", { rx: 1.25, drop: 0.65, lean: 0.11, twist: 0.55, hx: 1, hy: -0.1, aN: [1.31, 0.78, 1], wrist: 0.33, fF: [3.6, 0] }),
      K(0.76, "in", { rx: 0.6, drop: 0.4, lean: 0.05, twist: 0.25, hx: 0.4, aN: [1.08, 0.99, 1], fF: [3, 0] }),
      K(0.77, "lin", { rx: 0.55, drop: 0.4, lean: 0.05, twist: 0.24, hx: 0.4, aN: [1.07, 0.99, 0], fF: [3, 0] }),
      K(0.88, "out", { rx: -0.2, drop: 0.3, lean: -0.01, twist: -0.05, aN: [1.12, 0.94, 0], tilt: 0.15, fF: [2.4, 0] }),
      K(1, "io", {}),
    ], ph)),
  },
};

const W = 60, H = 66, OX = 24.5;
const out = {}; export const PROBLEMS = [];
for (const [name, clip] of Object.entries(CLIPS0)) {
  const B = clip.bones;
  const sc = springTrack(clip, B, (sk) => sk.C, { hz: 1.4, zeta: 0.28 }), sn = springTrack(clip, B, (sk) => sk.N, { hz: 1.9, zeta: 0.3 });
  if (!clip.loop) for (let f = 0; f < clip.n; f++) { const k = 1 - ss((f / (clip.n - 1) - 0.85) / 0.15); for (const a of [sc[f], sn[f]]) { a[0] *= k; a[1] *= k; } }
  const hits0 = BLADE_HITS.length;
  const b = bake({ w: W, h: H, ox: OX, clip, bones: B, name, check: checkSide, draw: (sh, F, f) => {
    const late = (ms) => F.at(F.ph - ms / clip.ms);
    const tip = F.sk.p.tip || 0;
    return drawSide(sh, F, { name, walk: !!clip.walk, Cd: late(clip.dl[0]).C, Nd: late(clip.dl[1]).N, head: helmFor(Math.round(tip * 2) / 2),
      roll: clip.walk ? [rollAng(F.ph), rollAng(F.ph + 0.5)] : null, S: clip.walk ? null : { c: sc[f], n: sn[f] }, gain: clip.gain ?? 1 });
  } });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems, ...BLADE_HITS.slice(hits0));
}
export const CLIPS = out;
