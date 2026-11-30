// The grindstone (builder O, art/briefs/overhaul-iron-rollout.md): the seated sharpener of concept/ovi5-places.js
// (round 4, a Skyrim-style wheel) COPIED across, with the owner's round-5 note fixed: "the grinder wheel guy's forearm
// stretching like rubber". The near arm is now TWO FIXED BONES every frame (upper arm UPPER, forearm FORE): the
// elbow is solved to the handle with a reach that always exceeds the farthest handle position (the concept's 11 + 11
// met it with the arm locked dead straight, so the arm read as one long rubbery forearm at the top of the turn);
// boneCheck() measures both bones on every frame. Eight frames a turn of the wheel; the sparks off the blade are
// baked with each frame (24 frames a loop: the wheel's 8 x 3 spark patterns), so nothing is painted per pixel live.
// grindFrame(f) -> { cv, ox, oy } (canvas px of the 2x board; the anchor is the bench's foot, the wheel to the EAST).
import { mat, flat } from "../../pix/pix.js";
import * as K from "../decor-kit.js";
import { I, F_FRONT, tufts } from "./work-kit.js";

const { V, sprite } = K;
const SKIN = mat("#e8b990"), TUN = mat("#7a5a3a", { contrast: 1.1 }), TROU = mat("#4a4036", { contrast: 1.05 }), CAP = mat("#5a3a28"), BELT = mat("#2e2218");
export const GRIND_N = 24;
const SHOULDER = [-2, -28], HUB = [13, -19], CRANK = 4.5, UPPER = 11.5, FORE = 11.5;
// two-bone IK: the elbow for a hand at h with bones l1, l2 (h always within reach here: see the header)
const ik = (sx, sy, hx, hy, l1, l2) => {
  const d = Math.min(Math.hypot(hx - sx, hy - sy), l1 + l2 - 0.01), a = Math.atan2(hy - sy, hx - sx);
  const th = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [sx + Math.cos(a + th) * l1, sy + Math.sin(a + th) * l1];
};
const gripAt = (i) => { const a = -Math.PI / 2 + (i / 8) * Math.PI * 2; return [HUB[0] + Math.cos(a) * CRANK, HUB[1] + Math.sin(a) * CRANK, a]; };
// the bones measured on every frame: [upper, fore] lengths and the gap between the forearm's end and the handle
export const boneCheck = () => Array.from({ length: 8 }, (_, i) => {
  const [gx, gy] = gripAt(i), e = ik(SHOULDER[0], SHOULDER[1], gx, gy, UPPER, FORE);
  return [+Math.hypot(e[0] - SHOULDER[0], e[1] - SHOULDER[1]).toFixed(2), +Math.hypot(gx - e[0], gy - e[1]).toFixed(2)];
});

const sharpener = (i) => sprite(76, 60, (px) => {
  const [gx, gy, a] = gripAt(i), hub = HUB, gr = [gx, gy];
  // the bench and the wheel's frame: splayed legs, a cross rail, a water trough under the stone
  px.part().rect(-17, -12, 22, 3, V.wood, 2, { n: F_FRONT }); for (const x of [-15, 2]) px.part().capsule(x, -10, 1.3, x - 1, 0, 1.2, V.woodD, 1.8);
  for (const dx of [-7, 7]) px.part().capsule(hub[0] + dx * 0.25, hub[1], 1.5, hub[0] + dx, -1, 1.4, V.woodD, 2.5);
  px.part().line(hub[0] - 6, -5, hub[0] + 6, -5, V.wood, 2.6);
  px.part().poly([[hub[0] - 7, -7.5], [hub[0] + 7, -7.5], [hub[0] + 5.5, -4], [hub[0] - 5.5, -4]], V.wood, 2.7, { n: F_FRONT }); px.part().ellipse(hub[0], -7.5, 6.5, 1.2, flat("#3a4a58"), 2.8);
  // the far arm and the blade (behind the man and the wheel): its hand holds still, so its bones never change
  const fh = [8, -31], fe = ik(-1, -28, fh[0], fh[1], 8, 8);
  px.part().capsule(-1, -28, 2.1, fe[0], fe[1], 1.7, TUN, 1.4, { limb: false }); px.part().capsule(fe[0], fe[1], 1.7, fh[0], fh[1], 1.4, TUN, 1.45, { limb: false }); px.part().ellipse(fh[0], fh[1], 1.6, 1.5, SKIN, 1.5, { round: 0.9 });
  // the man seated: far leg, near leg, torso leaning to the work, head and cap
  px.part().capsule(-6, -14, 2.6, 4, -14.5, 2.2, TROU, 1.9, { limb: false }); px.part().capsule(4, -14.5, 2.2, 5, -2, 2, TROU, 1.95, { limb: false }); px.part().ellipse(7, -1.5, 3.4, 1.7, BELT, 2, { round: 0.8 });
  px.part().capsule(-7, -14, 3, 7, -15, 2.6, TROU, 2.2, { limb: false }); px.part().capsule(7, -15, 2.6, 8, -2, 2.3, TROU, 2.25, { limb: false }); px.part().ellipse(10.5, -1.5, 3.8, 1.8, BELT, 2.3, { round: 0.8 });
  px.part().capsule(-7, -14, 4.8, -3, -30, 4.2, TUN, 2.4, { round: 0.8 }); px.part().line(-10, -17, 1, -17.5, BELT, 2.5);
  px.part().ellipse(-1.5, -36, 4.2, 4.5, SKIN, 2.6, { round: 0.9 }); px.part().ellipse(-2.5, -39.5, 4.8, 2.6, CAP, 2.7, { round: 0.8 }); px.dot(0.8, -36, V.hole, 2.8, { noLine: true });
  // the wheel: a stone with its rim, a turning mark, the axle
  px.part().ellipse(hub[0], hub[1], 9.5, 9.5, I.ashD, 3, { round: 0.9 }); px.part().ellipse(hub[0], hub[1], 8.2, 8.2, I.ash, 3.1, { round: 0.9 });
  px.part().line(hub[0] + Math.cos(a) * 2, hub[1] + Math.sin(a) * 2, hub[0] + Math.cos(a) * 7.5, hub[1] + Math.sin(a) * 7.5, I.ashD, 3.2); px.part().ellipse(hub[0], hub[1], 1.7, 1.7, I.steelD, 3.3, { round: 0.9 });
  px.part().capsule(6, -31.5, 0.9, 25, -27.6, 0.7, mat("#7c8494", { contrast: 1.1 }), 3.6, { limb: false }); px.part().line(9, -31.6, 24, -27.9, I.ashL, 3.65);   // the blade, flat on the stone's top
  // the near arm, IN FRONT: two fixed bones, the elbow solved to the hand on the handle; the crank arm and its knob
  const ne = ik(SHOULDER[0], SHOULDER[1], gr[0], gr[1], UPPER, FORE);
  px.part().line(hub[0], hub[1], gr[0], gr[1], V.woodD, 4.2); px.part().ellipse(gr[0], gr[1], 1.3, 1.3, V.woodL, 4.3, { round: 0.9 });
  px.part().capsule(SHOULDER[0], SHOULDER[1], 2.6, ne[0], ne[1], 2.1, TUN, 4.4, { limb: false }); px.part().capsule(ne[0], ne[1], 2.1, gr[0], gr[1], 1.7, TUN, 4.5, { limb: false }); px.part().ellipse(gr[0], gr[1], 1.8, 1.7, SKIN, 4.6, { round: 0.9 });
  tufts(px, -19, 24, 0.5, K.rng(5), 1, 4.8, { every: 3 });
}, 4);

// one frame of the loop: the sharpener at f % 8 with the sparks of f (the concept's sharpStation sparks, baked)
export const grindFrame = (f) => {
  const s = sharpener(f % 8), c = s.cv.getContext("2d"), x = s.ox, y = s.oy;
  const h = (a, b) => K.hash(a, b), P = (px, py, col) => { c.fillStyle = col; c.fillRect(Math.round(px), Math.round(py), 1, 1); };
  for (let k = 0; k < 6; k++) { const a = h(f * 5 + k, 2), b = h(f * 3 + k, 8), life = ((f * 3 + k * 2) % 6) / 6; P(x + 14 + a * 10 + life * 6, y - 28 + b * 3 + life * life * 8, k % 2 ? "#ffe27a" : "#ffb030"); }
  P(x + 13, y - 28.5, "#fffbe0");
  return s;
};
