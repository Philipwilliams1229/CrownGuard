// The beacon's tower (builder O, 2026-11-30; owner on the Iron review page: "The top needs work, where the flame is. It
// should just be a platform with a fire pit in the middle, some logs under the fire. No fencing up top."). Before, every
// beacon drew places-kit's timberTower WITHOUT its fire, so its top was a ring of palisade stakes under a thatched hood
// with the flame standing in the thatch. Now: the same four splayed legs and cross-braces, then a plain plank platform
// (a front beam, planks running back, joist ends), and on its middle a low iron-banded stone fire pit with logs stacked
// crosswise in it, embers between them. The flame (the game's own torch flame, stamped live by places.js) stands on the
// logs: its root is BEACON_FLAME_ROOT art units above the tower's foot. Nothing round the top's edge.
// beaconTower(h, o) -> { cv, ox, oy } (canvas px of the 2x board; the anchor is the legs' foot). Sculpted under decor-kit's
// kitSun (places.js mirrors the bake under an eastern sun, as for every place piece).
import { mat, flat } from "../../pix/pix.js";
import * as K from "../decor-kit.js";
import { mkp, I, F_FRONT, F_TOP, tufts } from "./work-kit.js";

const { V, rng } = K;
export const BEACON_K = 2.3;
// where the flame's root sits on the logs, in art units above the foot (h + this): places.js stamps it there
export const beaconFlameRoot = (h) => h + 8.5;   // the middle of the log crib
export const BEACON_FLAME = 24;   // the flame's size on the pit (was 30 over the old cage): its foot leaves the logs' ends showing
const STONE = mat("#8a8a92", { contrast: 1.1 }), STONE_L = mat("#a8a8b0", { contrast: 1 }), BAND = mat("#3c3c46", { contrast: 0.8 });
const LOG = mat("#6a4630", { contrast: 1.15 }), LOG_END = mat("#b08a5a", { contrast: 0.9 });
const EMBER = flat("#ff8a2a", { emis: true }), EMBER_H = flat("#ffd25a", { emis: true }), ASH = flat("#3a3036");

export const beaconTower = (h = 38, o = {}) => mkp(BEACON_K, 60, h + 30, (px) => {
  const R = rng(o.seed ?? 9), T = -h;   // T: the platform's underside
  // the legs, splayed, and their braces (as the timber tower's)
  for (const [x, w] of [[-10, 1.6], [10, 1.6]]) px.part().capsule(x, 0, w, x * 0.8, T, w * 0.9, V.woodD, 2.1);
  for (const x of [-7, 7]) px.part().capsule(x, -4, 1.2, x * 0.8, T, 1.1, V.woodD, 1.5);
  px.part().line(-10, -2, 8, T * 0.5, V.wood, 2.3); px.part().line(10, -2, -8, T * 0.5, V.wood, 2.3);
  px.part().line(-8, T * 0.5, 8, T, V.wood, 2.3); px.part().line(8, T * 0.5, -8, T, V.wood, 2.3);
  // the platform: a front beam, the deck running back up the page, plank joints, joist ends under the beam
  const x0 = -14, x1 = 14, d = 4, sk = 3;   // the deck's depth on screen and its lean to the right
  px.part().rect(x0, T - 2, x1 - x0, 3, V.wood, 3, { n: F_FRONT });
  px.part().poly([[x0, T - 2], [x1, T - 2], [x1 + sk, T - 2 - d], [x0 + sk, T - 2 - d]], V.woodL, 3.05, { n: F_TOP });
  for (let x = x0 + 3.5; x < x1; x += 3.5) px.toneLine(x, T - 2, x + sk, T - 2 - d, -1);
  for (let x = x0 + 2; x < x1; x += 5) px.dot(x, T + 0.5, V.woodD, 3.02);
  // the fire pit on the deck's middle: a low ring of dressed stones bound by an iron band, ash in it
  const cx = 0, cy = T - 2 - d / 2;   // on the tower's axis, so the flame (stamped at the anchor's x) stays on it when the bake is mirrored
  px.part().ellipse(cx, cy - 0.4, 8, 2.6, STONE, 3.2, { round: 0.8 });
  px.part().ellipse(cx, cy - 0.7, 6.4, 1.7, ASH, 3.25);
  px.part().rect(cx - 8, cy - 0.4, 16, 2.4, STONE, 3.3, { n: F_FRONT });   // the ring's front wall
  for (let x = cx - 8 + 2.6; x < cx + 8; x += 2.7) px.toneLine(x, cy - 0.2, x, cy + 1.8, -1);   // its stones
  px.part().line(cx - 7.9, cy + 1, cx + 7.9, cy + 1, BAND, 3.35);
  // the logs, stacked as a crib: two short logs running back on either side, a back and a front log laid across them,
  // each with a lit top and a pale cut end; embers glowing in the square between them. The flame stands on the crib.
  const log = (ax, ay, bx, by, r, z) => { px.part().capsule(ax, ay, r, bx, by, r, LOG, z, { limb: false }); px.toneLine(ax, ay - r + 0.4, bx, by - r + 0.4, 1); };
  log(cx - 4.6, cy - 0.6, cx - 3.4, cy - 4.4, 1.1, 3.38); log(cx + 4.6, cy - 0.6, cx + 3.4, cy - 4.4, 1.1, 3.38);
  log(cx - 5.2, cy - 3.6, cx + 5.2, cy - 3.6, 1.1, 3.42);
  for (const [dx, dy, c] of [[-1.6, -2.2, EMBER], [0, -2.6, EMBER_H], [1.6, -2.1, EMBER], [0.6, -1.6, EMBER_H], [-0.8, -3, EMBER]]) px.dot(cx + dx, cy + dy, c, 3.44, { cast: 0 });
  log(cx - 6, cy - 1.4, cx + 6, cy - 1.4, 1.25, 3.5);
  for (const [x, y] of [[cx - 6.2, cy - 1.4], [cx + 6.2, cy - 1.4], [cx - 5.4, cy - 3.6], [cx + 5.4, cy - 3.6], [cx - 4.7, cy - 0.5], [cx + 4.7, cy - 0.5]]) px.dot(x, y, LOG_END, 3.55);
  tufts(px, -13, 13, 0.5, R, 1, 4, { every: 3 });
}, 4);
