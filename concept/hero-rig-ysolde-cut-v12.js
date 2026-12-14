// CUTSCENE clips for YSOLDE (art/HERO-DIRECTION.md "These figures are also the CUTSCENE actors"; art/briefs/hero-rig-artist.md
// "# Fourth pass"), on Wren's pilot's pattern (concept/hero-rig-wren-cut.js). Side view facing right, every limb solved by
// the game's skeleton (src/render/pix/rig.js through concept/hero-rig.js); drawn by the board file's own drawer
// (concept/hero-rig-ysolde.js `drawSide`, the same stamps, staff, light and springs) with the cutscene options on:
//   - the ROLLING FOOT (a polygon round the FOOT stamp, rolled heel-strike -> flat -> heel up -> toe hanging);
//   - the trunk's whole-pixel moves on DIFFERENT frames: the chest (mantle, bodice top, both arms) `dl[0]` ms late, the
//     head `dl[1]` ms late (a follow-through that spreads each one-pixel jump over three frames);
//   - hair, hem and the mantle's tail on damped spring chains run over the clip (loops run to steady state first;
//     one-shots fade their throw out over the last 15% so they hand back to the idle at rest).
// Her robe's hem rides the two ankles and kicks over the stepping foot (feet show below it); the staff's light falls on her.
// Clips (each one-shot starts and ends on the idle's pose, so they chain):
//   walk16  the board walk's own poses at 16 frames (same 760 ms), straightWalk
//   idle    32 frames, 4 s: two breaths, a weight shift (the free knee softens, its heel lifts), the staff hand easing,
//           the crystal's light breathing, a 1-px look ahead and back, two blinks
//   hail    20 frames, 1.5 s: anticipation (sink), the free hand raised (soft elbow), opened and waved twice, lowered
//   talk    24 frames, 2 s: the free hand opens out, beats with the words; head bobs; the mouth opens and shuts
//   nod     16 frames, 1.2 s: the head dips twice (eyes lowered at the bottom), the chest answers a beat late
//   point   20 frames, 1.6 s: anticipation (draws back), the free arm points ahead, the body turns into it, the head
//           looks along it; held; back
import { R, bake, checkSide, straightWalk } from "./hero-rig.js";
import { LEGEND as LB, FX as FXB, BONES as BB, drawSide, SIDE, spread, READY_G } from "./hero-rig-ysolde-v12.js";

export const NAME = "Ysolde, cutscene clips (walk16, idle, hail, talk, nod, point)";
export const LEGEND = { ...LB };
export const FX = FXB;
export const BONES = { ...BB };
const TAU = Math.PI * 2;
const ss = (t) => { t = R.clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const STAND = (o = {}) => spread({ ...READY_G, ...o }, 2.5);
// keys in the game's units (spread scales them), on the idle's pose
const keyed = (keys) => (ph) => STAND(R.sampleKeys(keys.map((k) => ({ ...k, p: { ...READY_G, ...k.p } })), ph));

export const CLIPS0 = {
  walk16: { ...SIDE.walk, n: 16, dl: [45, 110] },

  idle: {
    n: 32, ms: 4000, loop: true, lag: 0.05, dl: [120, 240],
    pose: (ph) => {
      const b = 0.5 - 0.5 * Math.cos(TAU * 2 * ph + 0.45);                                       // breath, twice a loop
      const shift = (q) => -1 + 2 * ss((q - 0.08) / 0.22) - 2 * ss((q - 0.6) / 0.22), wgt = shift(ph);   // -1 back foot, +1 front
      const freeF = ss((-wgt - 0.2) / 0.8), freeN = ss((wgt - 0.2) / 0.8);                     // the unweighted leg softens
      const tq = ph < 0.2 ? ph + 1 : ph, turn = ss((tq - 0.47) / 0.14) - ss((tq - 0.93) / 0.16); // a 1-px look ahead and back
      const h3 = Math.sin(TAU * 3 * ph + 0.5), h1 = Math.sin(TAU * ph + 2.1);
      const q = STAND({
        rx: 0.45 * wgt, drop: 0.2 * (1 - wgt * wgt) + 0.12 * (freeF + freeN), rise: b * 0.85, lean: 0.01 * b - 0.004,
        twist: 0.06 * wgt, hx: 0.75 * turn, hy: -0.12 * b, sway: 0.9 * Math.sin(TAU * ph + 1.2) + 0.4 * h3,
        fN: [-1.8 + 0.35 * freeN, 0.3 * freeN], fF: [2 - 0.35 * freeF, 0.3 * freeF], rN: 0.35 * freeN, rF: 0.35 * freeF,
        aN: [1.0 + 0.02 * h3, 0.86 + 0.015 * h1, 0], wrist: -0.02 * h3,
        aF: [0.1 + 0.06 * h1 - 0.04 * wgt, 0.9 - 0.02 * b, 0],
        glow: 0.2 + 0.14 * (0.5 + 0.5 * Math.sin(TAU * 2 * ph - 0.6)),
        blink: (ph >= 0.84 && ph < 0.9) || (ph >= 0.31 && ph < 0.34) ? 1 : 0,
      });
      // the staff settles, never swings: the wrist takes up what the weight shift does to the forearm, leaving a slow
      // 0.02 rad ease (a pixel at the crystal)
      const sk = R.solve(q, BONES), fa = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1]));
      return { ...q, wrist: R.clamp(1.59 - fa + 0.02 * Math.sin(TAU * ph + 0.8), -0.35, 0.35) };
    },
  },

  // the free arm's shoulder comes round to the chest's front as it rises past 1.2 rad (the board drawer's rule)
  hail: {
    n: 20, ms: 1500, loop: false, fade: true, lag: 0.05, dl: [70, 150],
    pose: keyed([
      { t: 0, p: {} },
      { t: 0.1, e: "io", p: { drop: 0.5, lean: 0.03, hy: 0.4, aF: [0.0, 0.85, 0], twist: 0.08 } },
      { t: 0.3, e: "out", p: { rise: 0.9, lean: -0.05, hy: -0.7, hx: -0.3, aF: [2.72, 0.86, 0], twist: -0.15, palm: 1 } },
      { t: 0.38, e: "io", p: { rise: 0.7, lean: -0.04, hy: -0.5, hx: -0.3, aF: [2.5, 0.88, 0], twist: -0.12, palm: 1 } },
      { t: 0.48, e: "io", p: { rise: 0.75, lean: -0.045, hy: -0.6, hx: -0.3, aF: [2.72, 0.86, 0], twist: -0.13, palm: 1 } },
      { t: 0.58, e: "io", p: { rise: 0.7, lean: -0.04, hy: -0.5, hx: -0.3, aF: [2.5, 0.88, 0], twist: -0.12, palm: 1 } },
      { t: 0.68, e: "io", p: { rise: 0.7, lean: -0.04, hy: -0.55, hx: -0.3, aF: [2.66, 0.87, 0], twist: -0.12, palm: 1 } },
      { t: 0.84, e: "io", p: { drop: 0.35, lean: 0.02, hy: 0.25, aF: [-0.1, 0.86, 0], twist: 0.05 } },
      { t: 0.93, e: "io", p: { drop: 0.05, hy: 0.05, aF: [0.16, 0.9, 0] } },
      { t: 1, e: "io", p: {} },
    ]),
  },

  talk: {
    n: 24, ms: 2000, loop: false, fade: true, lag: 0.05, dl: [70, 140],
    pose: (ph) => {
      const base = R.sampleKeys([
        { t: 0, p: { ...READY_G } },
        { t: 0.14, e: "io", p: { ...READY_G, lean: 0.02, aF: [0.55, 0.72, 0], fore: 1, palm: 1, twist: 0.08 } },
        { t: 0.4, e: "io", p: { ...READY_G, lean: 0.03, aF: [0.75, 0.64, 0], fore: 1, palm: 1, twist: 0.12, hx: 0.3 } },
        { t: 0.62, e: "io", p: { ...READY_G, lean: 0.02, aF: [0.62, 0.7, 0], fore: 1, palm: 1, twist: 0.1, hx: 0.3 } },
        { t: 0.8, e: "io", p: { ...READY_G, lean: 0.03, aF: [0.78, 0.64, 0], fore: 1, palm: 1, twist: 0.12 } },
        { t: 0.94, e: "io", p: { ...READY_G, aF: [0.2, 0.88, 0], fore: 0.2 } },
        { t: 1, e: "io", p: { ...READY_G } },
      ], ph);
      const talking = ph > 0.08 && ph < 0.9, beat = talking ? Math.sin(TAU * 4 * (ph - 0.08)) : 0;
      const f = Math.round(ph * 23), MOUTH = [0, 0, 1, 2, 1, 0, 1, 1, 0, 2, 1, 0, 0, 1, 2, 2, 1, 0, 1, 0, 1, 0, 0, 0];
      return STAND({ ...base, hy: 0.45 * Math.max(0, beat), aF: [base.aF[0] + 0.1 * beat, base.aF[1], 0], rise: 0.2 * Math.max(0, -beat),
        mouth: MOUTH[f], blink: f === 12 ? 1 : 0 });
    },
  },

  nod: {
    n: 16, ms: 1200, loop: false, fade: true, lag: 0.05, dl: [90, 60],
    pose: keyed([
      { t: 0, p: {} },
      { t: 0.18, e: "io", p: { hy: 2.1, hx: 0.7, lean: 0.025, drop: 0.2, blink: 1 } },
      { t: 0.36, e: "io", p: { hy: -0.3, hx: 0, lean: 0.03, rise: 0.2 } },
      { t: 0.54, e: "io", p: { hy: 1.9, hx: 0.7, lean: 0.04, drop: 0.25, blink: 1 } },
      { t: 0.74, e: "io", p: { hy: -0.2, lean: 0.015, rise: 0.15 } },
      { t: 1, e: "io", p: {} },
    ]),
  },

  point: {
    n: 20, ms: 1600, loop: false, fade: true, lag: 0.05, dl: [70, 140],
    pose: keyed([
      { t: 0, p: {} },
      { t: 0.12, e: "io", p: { rx: -0.3, lean: -0.02, twist: -0.12, hx: -0.2, aF: [-0.15, 0.85, 0] } },
      { t: 0.32, e: "out", p: { rx: 0.5, lean: 0.06, twist: 0.32, hx: 0.9, hy: 0.25, aF: [1.74, 0.9, 0], point: 1 } },
      { t: 0.42, e: "io", p: { rx: 0.4, lean: 0.05, twist: 0.28, hx: 0.8, hy: 0.2, aF: [1.66, 0.89, 0], point: 1 } },
      { t: 0.68, e: "io", p: { rx: 0.42, lean: 0.052, twist: 0.29, hx: 0.85, hy: 0.25, aF: [1.69, 0.9, 0], point: 1 } },
      { t: 0.86, e: "io", p: { rx: 0, lean: 0.0, twist: 0.02, hx: 0.1, aF: [0.0, 0.86, 0] } },
      { t: 0.94, e: "io", p: { aF: [0.16, 0.9, 0] } },
      { t: 1, e: "io", p: {} },
    ]),
  },
};

const out = {}; export const PROBLEMS = [];
const W = 72, H = 70, OX = 22;
for (const [name, clip] of Object.entries(CLIPS0)) {
  const b = bake({ w: W, h: H, ox: OX, clip, bones: BONES, name, check: checkSide, draw: (sh, F) => drawSide(sh, F, { name, clip, dl: clip.dl, roll: true }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = out;
