// The heroes' followers (art/briefs/roster-followers.md): WREN'S ARCHER (the field bowman, game figure
// src/render/pix/fig-fieldbow.js, PIX.bowman, attack clip `shoot`) remastered in the new style and animated on the game's
// skeleton. Built on Wren's final rig (concept/hero-rig-wren.js: the side draw, the bow, the shot's keys, the end-on walks)
// and the shared kit (concept/rig-kit.js), re-tuned to a SOLDIER'S build (body ~41 rows, Wren's 49).
// The still (concept/roster-archer.js) is this file's own idle, written out as letter grids (scratchpad/archer/still.mjs),
// so the design and the animation can never drift apart.
//
// THE DESIGN (today's figure, remastered): a plain bowman of the crown's woods, rank and file, less than Wren. A peaked
// brown hood with a short tail and a shoulder cowl, the face in its opening (one navy lash over a cream glint and a brown
// eye, a 2-px rose mouth); Wren's GREEN as his signature (the jerkin and its skirt, the sleeves); a leather belt with a
// small gold buckle, a leather quiver on his back with three cream fletchings standing over his shoulder; Wren's grey-brown
// wool trousers and dark boots. No cape, no feather, no braid: those are hers.
// HOW THE BOW IS CARRIED (decided before rigging): upright in the far (bow) fist at his side, string toward his body,
// unstrung of any arrow, as the game's bowman and Wren stand. Walking, it rides in the fist, tilted a little forward and
// swinging with the arm. END ON: toward us the bow stands upright at his screen-right side in the far fist, the string
// inboard (as Wren's front); from behind it stands on screen-left, outboard of the fist, behind nothing but his own leg.
// The shot: the game's `shoot` keys (14 f / 1000 ms), the arrow loosed at hit 0.62 from the bow hand (engine/muzzles.js).
import { R, bake, checkSide, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { CLIPS as GAME } from "../src/render/pix/fig-fieldbow.js";

export const NAME = "Wren's archer on the game's skeleton";
export const LEGEND = {
  a: "#050824",
  // Wren's tunic greens (his signature), the hood and cowl a muted brown wool of his own
  f: "#30624a", F: "#4e8f58", v: "#8ab86c",
  q: "#34282a", Q: "#5a4436", U: "#7d6248",
  // leather (belt, bracer, quiver, bow), gold (buckle), cream (shirt cuff, fletchings, string)
  n: "#4b434b", N: "#936e57", b: "#b98c68", g: "#9c7426", G: "#d8ac40", c: "#8f8a8c", C: "#c4bda9",
  // skin (Wren's), his brown eye, the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", i: "#5a3a2c", m: "#a85a56",
  // Wren's trousers and boots
  p: "#2f2b2e", P: "#544a4a", t: "#72655f", j: "#2e2220", J: "#5c3f2e", l: "#7d573c",
  // letters only for the loosed arrow and its streak (fly free of him)
  x: "#b98c68", y: "#c4bda9", z: "#a85a56",
};
export const FX = "xyz";
const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones (art px): Wren's x ~0.82. Hips 16.6 over the ground, the chest 12.3 over the hips, neck 2.5 ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 5.8, fore: 5.4, shN: -5.3, shF: 4.9, hipN: -2.9, hipF: 2.9 };
const WALK_BONES = { ...BONES, hipN: -1.2, hipF: 1.2 };
// the game's bowman's leg is (8.8 + 8.3) x 21/22 = 16.3; his 14.9: the game's strides and bobs x K
export const K = 0.91;
const spreadBy = (B) => (p) => ({ ...p, fN: [p.fN[0] + B.hipN * 0.85, p.fN[1]], fF: [p.fF[0] + B.hipF * 0.85, p.fF[1]] });
const spread = spreadBy(BONES), spreadWalk = spreadBy(WALK_BONES);

// ---- stamps (hand-pixelled) ----
// the head, three-quarter to screen-right: the peaked hood (lit upper left), its short tail hanging behind, the face in the
// opening. Anchor col 6, the last row (the collar) on the neck point N.
export const HEAD = [
  ".....aaaa....",
  "...aaQUUUa...",
  "..aqQQQUUUa..",
  ".aqQQQQQQQUa.",
  "aqQQqssssssa.",
  "aqQqsaaSSaSa.",
  "aqqqsCiSSiSka",
  "aqqqsSSSmmSa.",
  ".aqqassSSSa..",
  "...aqqssa....",
];
export const HEAD_AY = 9, HEAD_AX = 6;
export const HEAD_BLINK = HEAD.map((r, j) => (j === 6 ? r.slice(0, 5) + "ssSSsSka" : j === 5 ? r.slice(0, 5) + "aaSSaSa." : r));
// the hood's tail at the back of the head (its 1-px sway is the idle's soft thing): drawn per frame
const tail = (sh, N, z, dx) => sh.stamp([".aa", "aqa", "aqa", ".aa"].map((r, j) => (j >= 2 && dx ? (dx < 0 ? r.slice(1) + "." : "." + r.slice(0, 2)) : r)), N[0] - 7, N[1] - 4, z, { ax: 1, ay: 0 });
// the chest with no arms on it: the cowl over the shoulders, the green jerkin, the quiver's strap. C = row 2, col 6
const CHEST = [
  ".aaqQUUQqaa..",
  "aqQQUUUQQqqa.",
  "aQQQQQQQqqqa.",
  ".aqqaaaqqqaa.",
  ".avFFFFnFffa.",
  ".aFFFFFFnffa.",
  ".aFFFFFFFnfa.",
  ".aFfFFFFFfna.",
  ".aFFFFFFFffa.",
  ".avFFFFFFffa.",
];
// the hips: the jerkin's lower half, the belt with its buckle, the skirt to mid thigh. P = row 5, col 6
const HIPS = [
  ".avFFFFFFfa.",
  ".aFFFFFFffa.",
  ".aaaaaaaaaa.",
  ".anNNgGNNna.",
  ".aaaaaaaaaa.",
  ".avFFFFFFfa.",
  "avFFFFFFFffa",
  "aFFfFFFfffa.",
  "aaaFfaaFfaa.",
  "...aa..aa...",
];
const GREEN = { body: "tunic", fill: "fFv" };
// the quiver on his back, leaning back, three fletchings over the shoulder. Anchor col 4, row 12 (its foot)
const QUIVER = [
  ".aCa.a..",
  "aCaaCa..",
  ".aCaCa..",
  ".aaaaaa.",
  "aNNnnna.",
  "aNnnnna.",
  ".aNnnna.",
  ".aNnnna.",
  ".aNnnna.",
  "..aNnna.",
  "..aNnna.",
  "..aNnna.",
  "...aaaa.",
];
// feet, toe to the right (ankle col 2): flat, toe-off, heel strike
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const FOOT_TOE = ["aJJa...", ".aJJJa.", "..ajjja", "...aaa."];
const FOOT_HEEL = ["....aa.", "aJJJJja", "ajjjja.", ".aaa..."];
const rollOf = (q) => { q = ((q % 1) + 1) % 1; return q < 0.07 || q > 0.92 ? "heel" : q > 0.36 && q < 0.66 ? "toe" : "flat"; };
const LEG_R = [2.4, 2.1, 1.9], BOOT_R = [2.2, 2.1];
const boot = (sh, k, an, z) => { const c = [k[0] * 0.8 + an[0] * 0.2, k[1] * 0.8 + an[1] * 0.2]; sh.tube([c, an], BOOT_R, "jJl", z, { lit: (u) => u < 0.4 }); };
// an arm: the green sleeve welded to the jerkin, the cream shirt cuff, a leather bracer, a fist a pixel on past it
const armOf = (sh, s, e, hd, z, far) => {
  const m = (t) => [e[0] + (hd[0] - e[0]) * t, e[1] + (hd[1] - e[1]) * t];
  sh.tube([s, e], [2.6, 2.3], far ? "fFf" : "fFv", z, GREEN);
  sh.tube([e, m(0.3)], [2.25, 2.15], "cCC", z + 0.05);
  sh.tube([m(0.3), hd], [2.15, 2.05], far ? "nNN" : "Nbb", z + 0.06, { lit: (u) => u < 0.5 });
  const L = Math.hypot(hd[0] - e[0], hd[1] - e[1]) || 1, on = (d) => [hd[0] + ((hd[0] - e[0]) / L) * d, hd[1] + ((hd[1] - e[1]) / L) * d];
  if (far) sh.tube([hd, [hd[0] + 0.01, hd[1]]], 1.8, "sSk", z + 0.1);
  else sh.tube([on(0.8), on(1.2)], 1.8, "sSk", z + 0.1);
};
// the bow: a 3-4 px stave, shorter than Wren's (32 tip to tip), turned by `bow` about the grip; drawn, the tips come back
const BOW_R = [1.2, 1.6, 1.8, 1.6, 1.2];
const BOW_L = 16;


// THE DRAW: his near shoulder sits ~5 px behind the chest (three-quarter), so a hand at the chin is reached only with the
// elbow folded up beside the hood. As Wren does it, a draw key brings the near shoulder FORWARD (`fwdN`, px) and the near
// arm is re-solved from there with the rig's own two-bone ik. fwdN 0 changes nothing (idle, walk). (His own small helper:
// the kit has none for a bow draw; Wren keeps hers private.)
const shiftNear = (sk, B = BONES) => {
  const d = sk.p.fwdN || 0;
  if (!d) return sk;
  const sN = [sk.sN[0] + d, sk.sN[1] - d * 0.08], [ang, reach, flip] = sk.p.aN, L = B.upper + B.fore;
  const r = R.ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * L, sN[1] + Math.cos(ang) * reach * L, B.upper, B.fore, flip > 0.5 ? -1 : 1);
  return { ...sk, sN, eN: r.mid, hdN: r.end };
};
// a draw key: the string hand at chest + off; fwd "auto" sets the near shoulder just behind the hand (the folded arm's
// elbow then lies straight back, level with the hand: the game's full draw), a number gives that shift
const handAt = (p, off, fwd = "auto") => {
  const sk = R.solve({ ...p, fwdN: 0 }, BONES), t = [sk.C[0] + off[0], sk.C[1] + off[1]];
  const f = fwd === "auto" ? t[0] - 0.4 - sk.sN[0] : fwd, s0 = [sk.sN[0] + f, sk.sN[1] - f * 0.08], dx = t[0] - s0[0], dy = t[1] - s0[1];
  const ang = Math.atan2(dx, dy);
  return { ...p, fwdN: f, aN: [ang < 0 ? ang + TAU : ang, Math.min(0.999, Math.hypot(dx, dy) / (BONES.upper + BONES.fore)), 1] };
};
const zeroFwd = (keys) => keys.map((k) => ({ ...k, p: { fwdN: 0, ...k.p } }));

const W = 40, H = 48, OX = 16.5;
export const drawSide = (sh, F, o = {}) => {
  const { lag1, ph } = F, sk = shiftNear(F.sk), { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vy = cl(lag1.C[1] - C[1], -2, 2);
  const by = Math.round(P[1]) - P[1];
  // the breath (idle): shoulders, chest and head lift a whole pixel; the hips and belt stay
  const br = p.breath || 0, Cb = [C[0], C[1] - br], Nb = [N[0], N[1] - br];
  // the quiver on his back, a beat late on the step
  sh.stamp(QUIVER, C[0] - 8, C[1] + 6 + Math.round(vy * 0.5) + by - br, 1.5, { ax: 4, ay: 12 });
  // the far (bow) arm and the bow in its fist
  armOf(sh, sF, eF, hdF, 2, true);
  const bw = p.bow ?? 0.25, cs = Math.cos(bw), sn = Math.sin(bw), Rb = (x, y) => [hdF[0] + x * cs - y * sn, hdF[1] + x * sn + y * cs];
  const dr = p.draw || 0, flex = dr * 2.2, top = Rb(-3.2 - flex, -BOW_L + flex * 0.4), bot = Rb(-3.2 - flex, BOW_L - flex * 0.4);
  sh.tube([top, Rb(0.8 - flex * 0.3, -9 + flex * 0.2), Rb(1.5, 0), Rb(0.8 - flex * 0.3, 9 - flex * 0.2), bot], BOW_R, "nNb", 2.4, { lit: (u) => u < 0.45 });
  const nock = dr > 0.12 ? hdN : null;
  if (nock) { sh.line(top, nock, "C", 5.5); sh.line(nock, bot, "C", 5.5); } else sh.line(top, bot, "c", 2.2);
  if (p.arrow > 0.5) {
    const a0 = nock || Rb(-3.2, 0), tx = hdF[0] + 1, ty = hdF[1] - 0.5, l = Math.hypot(tx - a0[0], ty - a0[1]) || 1, ux = (tx - a0[0]) / l, uy = (ty - a0[1]) / l, L = l + 2.5;
    const at = (d) => [a0[0] + ux * d, a0[1] + uy * d], z = nock ? 5.6 : 2.5;
    sh.line(at(0.5), at(L), "b", z);
    sh.line(at(L), at(L + 1.6), "C", z + 0.01);
    sh.line(at(0), at(1.6), "m", z + 0.01);
  }
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.6, "sSk", 2.6);
  // the loosed arrow (the game's fx): on the two frames after the loose, flying on from the bow hand
  let loosed = -1;
  if (o.flight && p.arrow <= 0.5) {
    const was = (k) => o.flight(F.ph - k) > 0.5; loosed = was(o.step) ? 0 : was(2 * o.step) ? 1 : -1;
    if (loosed >= 0) {
      const k = loosed, O = [hdF[0], hdF[1] - 0.5], at = (d) => [O[0] + d, O[1]], d0 = 5 + 14 * k, d1 = 13 + 14 * k;
      sh.line(at(d0 - 5), at(d0 - 1), "y", 5.4);
      sh.line(at(d0 + 1), at(d1), "x", 5.5);
      sh.line(at(d1), at(d1 + 1.6), "y", 5.51);
      sh.line(at(d0), at(d0 + 1.6), "z", 5.51);
    }
  }
  // legs: trousers, the boot from under the knee, the foot as it rolls
  const leg = (h, k, an, z, q) => {
    sh.tube([h, k, an], LEG_R, "pPt", z);
    boot(sh, k, an, z + 0.1);
    const roll = q == null ? "flat" : rollOf(q);
    if (roll === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
    else if (roll === "heel") sh.stamp(FOOT_HEEL, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
    else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  };
  leg(hF, kF, anF, 3, o.walk ? ph + 0.5 : null); leg(hN, kN, anN, 4, o.walk ? ph : null);
  // the trunk in two: the hips and skirt on P (the skirt's hem swings with the stride), the chest and cowl on C
  const hem = o.walk ? Math.round(-0.9 * Math.sin(ph * TAU * 2 - 0.4)) : Math.round(cl(-vx * 0.6, -1, 1));
  sh.stamp(HIPS.slice(0, 7), P[0], P[1], 5, { ax: 6, ay: 5, ...GREEN });
  sh.stamp(HIPS.slice(7), P[0] + hem, P[1] + 2, 5.02, { ax: 6, ay: 0, ...GREEN });
  sh.stamp(CHEST, Cb[0], Cb[1], 5.1, { ax: 6, ay: 2, ...GREEN });
  // the head on N, its bob a beat late; the hood's tail a beat behind the head
  const hN0 = [Nb[0] + (p.hx || 0), Nb[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  const td = o.walk ? (Math.sin(ph * TAU * 2 - 2.2) > 0.2 ? -1 : 0) : (p.tail || 0);
  tail(sh, hN0, 5.8, td);
  sh.stamp(p.blink ? HEAD_BLINK : HEAD, hN0[0], hN0[1], 6, { ax: HEAD_AX, ay: HEAD_AY });
  // the near arm: in front of him; reaching up past the head with no arrow on the string it goes behind the head
  const sNb = [sN[0], sN[1] - br];
  armOf(sh, sNb, eN, hdN, (p.draw || 0) < 0.12 && hdN[1] < sN[1] - 1 && hdN[0] > hN0[0] - 4 ? 4.9 : 5.85, false);
  if (loosed === 0) sh.line([hdN[0] + 3.5, hdN[1]], [hdN[0] + 1.5, hdN[1]], "y", 5.9);
  return sk;
};

// ---- the side clips: the game's own poses (fig-fieldbow.js CLIPS = fig-archer.js's), strides and bobs x K ----
const standTall = (p, knee = 173, B = BONES) => KIT.standTall(p, knee, B);
const READY = { aw: 0, aF: [0.72, 0.78, 0], bow: 0.32, aN: [0.42, 0.74, 0], draw: 0, arrow: 0, fN: [-1.6, 0], fF: [1.8, 0] };
// the followers' middle-ground idle: 4 frames, 1600 ms. F0 still, F1 the hood's tail sways a pixel, F2 the breath (above
// the belt up 1), F3 breath + blink
const IDLE_KEYS = [{ breath: 0, tail: 0, blink: 0 }, { breath: 0, tail: -1, blink: 0 }, { breath: 1, tail: 0, blink: 0 }, { breath: 1, tail: -1, blink: 1 }];
export const SIDE = {
  idle: { n: 4, ms: 1600, loop: true, lag: 0.1, pose: (ph) => standTall(spread({ ...READY, ...IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))] })) },
  walk: {
    ...GAME.walk,
    pose: (ph) => { const w = R.walkPose(ph, { stride: 5.6 * K * 0.92, lift: 2.8 * K, swing: 0.5, bob: 1.2 * K }), a = Math.cos(ph * TAU); return straightWalk(spreadWalk({ ...w, aF: [0.62 + 0.14 * a, 0.74, 0], bow: 0.5 + 0.08 * a, draw: 0, arrow: 0 }), WALK_BONES); },
  },
};

// the shot: the game's `shoot` (fig-fieldbow.js: 14 f / 1000 ms, the arrow loosed at hit 0.62) on Wren's worked keys
// (the same seven poses, the string hand brought level under the chin with the shoulder forward, the elbow changing side
// only where the arm is straight), its offsets x 0.82 for his build; it starts and ends on the idle's own pose (READY), so it chains with no jump
SIDE.shoot = {
  n: GAME.shoot.n, ms: GAME.shoot.ms, loop: false, lag: 0.06,
  pose: (ph) => standTall(spread(R.sampleKeys(zeroFwd([
    { t: 0, p: { ...READY, arrow: 1 } },
    { t: 0.14, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.45, 0.99, 0], draw: 0.1, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 0.15, e: "lin", p: { aw: 0.42, aF: [1.07, 0.87, 0], bow: 0.115, aN: [1.45, 0.99, 1], draw: 0.12, arrow: 1, twist: -0.22, fN: [-1.82, 0], fF: [2.02, 0] } },
    { t: 0.25, e: "io", p: handAt({ aw: 0.7, rx: -0.3, lean: -0.03, twist: -0.45, rise: 0.3, aF: [1.3, 0.94, 0], bow: 0.06, draw: 0.5, arrow: 1, fN: [-2.1, 0], fF: [2.3, 0] }, [3.6, -1.2]) },
    { t: 0.32, e: "io", p: handAt({ aw: 0.85, rx: -0.45, lean: -0.045, twist: -0.6, rise: 0.45, aF: [1.42, 0.98, 0], bow: 0.02, draw: 0.8, arrow: 1, fN: [-2.3, 0], fF: [2.5, 0] }, [0.8, -1.7]) },
    { t: 0.4, e: "out", p: handAt({ aw: 1, rx: -0.6, lean: -0.06, twist: -0.7, rise: 0.6, aF: [1.5, 1, 0], bow: 0, draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] }, [-0.8, -1.8]) },
    { t: 0.58, e: "io", p: handAt({ aw: 1, rx: -0.8, lean: -0.08, twist: -0.8, rise: 1, aF: [1.52, 1, 0], bow: 0, draw: 1, arrow: 1, fN: [-2.4, 0], fF: [2.6, 0] }, [-1.2, -1.8]) },
    { t: 0.64, e: "in3", p: { aw: 1, rx: -0.3, lean: -0.02, twist: -1, rise: 0.6, aF: [1.46, 1, 0], bow: 0.16, aN: [2.5, 0.48, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.78, e: "out", p: { aw: 0.4, rx: 0, lean: 0, twist: -0.8, aF: [1.3, 0.96, 0], bow: 0.24, aN: [2.66, 0.46, 1], draw: 0, arrow: 0, fN: [-2.4, 0], fF: [2.6, 0] } },
    { t: 0.86, e: "io", p: { aw: 0.4, twist: -0.4, aF: [1.15, 0.9, 0], bow: 0.18, aN: [2.2, 0.32, 1], draw: 0, arrow: 0, fN: [-2.1, 0], fF: [2.3, 0] } },
    { t: 0.925, e: "io", p: { aw: 0.4, aF: [1.05, 0.86, 0], bow: 0.12, aN: [1.5, 0.99, 1], draw: 0.1, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 0.93, e: "lin", p: { aw: 0.4, aF: [1.04, 0.86, 0], bow: 0.12, aN: [1.49, 0.99, 0], draw: 0.1, arrow: 1, twist: -0.2, fN: [-1.8, 0], fF: [2, 0] } },
    { t: 1, e: "io", p: { ...READY, arrow: 1 } },
  ]), ph)), 168),
};
// the drawing arm never upside down, and at full draw the elbow lies back level with the hand (Wren's two checks)
const upsideDown = (sk) => {
  const s = sk.sN, e = sk.eN, h = sk.hdN;
  if (h[1] >= s[1] - 1) return [];
  const d = [h[0] - s[0], h[1] - s[1]]; let n = [d[1], -d[0]];
  if (n[1] > 1e-6 || (Math.abs(n[1]) <= 1e-6 && n[0] > 0)) n = [-n[0], -n[1]];
  const side = ((e[0] - s[0]) * n[0] + (e[1] - s[1]) * n[1]) / (Math.hypot(...n) || 1);
  return side < -0.3 ? [`the drawing arm is upside down (${side.toFixed(1)})`] : [];
};
const elbowUp = (sk) => ((sk.p.draw || 0) > 0.8 && sk.eN[1] < sk.hdN[1] - 1.5 ? ["full draw with the elbow above the drawing hand"] : []);
const checkArm = (sk, B) => [...checkSide(sk, B), ...upsideDown(sk), ...elbowUp(sk)];

// ---- toward us (s +1) and away (s -1): the side walk's skeleton through viewPose, as the game's views do ----
// his right (near) side is screen-left toward us, screen-right from behind; the bow is in his left fist
// the hood FACE-ON: both eyes on us (a 2-px lash over a cream glint and the brown iris, the same way round), a 2-px rose
// mouth, the hood lit on its upper left and falling to the shoulders at both sides. Anchor col 5, the collar row
const FRONT_HEAD = [
  "...aaaaa...",
  "..aUUUQQa..",
  ".aUUUQQQqa.",
  "aUUQQQQQqqa",
  "aQqssssssqa",
  "aqsaaSaasqa",
  "aqsCiSCisqa",
  "aqqSSkSSsqa",
  ".aqsSmmsqa.",
  "..aqqssqqa.",
];
const FRONT_BLINK = FRONT_HEAD.map((r, j) => (j === 6 ? "aqsSSSSSsqa" : j === 5 ? "aqsaaSaasqa" : r));
// the hood from BEHIND: its crown lit upper left, the tail hanging down the middle of the back (drawn apart: it swings)
const BACK_HEAD = [
  "...aaaaa...",
  "..aUUUQQa..",
  ".aUUUQQQqa.",
  "aUUQQQQQqqa",
  "aUQQQQQQqqa",
  "aQQQQQQQqqa",
  "aQQQQQQqqqa",
  ".aQQQQQqqa.",
  ".aqQQQqqqa.",
  "..aqqqqqa..",
];
// the chest end on (13 wide, C on row 2): the cowl over both shoulders, the jerkin; toward us the quiver's strap crosses
// it from his left shoulder (screen-right) to his right hip
const CHEST_F = [
  "...aaQUUUQaa...",
  "..aQUUUUQQQqa..",
  ".aQUUQQQQQQqqa.",
  "aQUQQQQQQQQqqqa",
  "aqqqqqqaqqqqqqa",
  ".aaaaFFFFFnaaa.",
  "..aFFFFFFnFfa..",
  "..aFFFFFnFffa..",
  "..aFfFFnFFffa..",
  "..aFFFnFFFffa..",
];
const CHEST_B = CHEST_F.map((r, j) => (j < 5 ? r : ["..avFFFFFFffa..", "..aFFFFFFFffa..", "..aFfFFFFFffa..", "..aFFFFFFFffa..", "..avFFFFFFffa.."][j - 5]));
// the hips end on (13 wide, P on row 5): belt (the buckle toward us), the skirt; its hem (the last two rows) swings
const HIPS_V = (front) => [
  ".aFFFnFFFffa.",
  ".aFFnFFFFffa.",
  ".aaaaaaaaaaa.",
  front ? ".anNNgGNNnna." : ".anNNNNNNnna.",
  ".aaaaaaaaaaa.",
  ".avFFFFFFffa.",
  "avFFFFFFFfffa",
  "aFFfFFFFffffa",
  "aaaFfaaFfaaaa",
];
const { down: FOOT_F, up: FOOT_FU } = KIT.endOnFoot("boot", { b: "J", l: "l", d: "j" });
// a heel from behind: the shin's width and a pixel each side, symmetric, straight
const HEEL = [".aJJJa.", "aJJlJja", "ajJJjja", ".aaaaa."], HEEL_U = [".aJJJa.", "ajlllja", ".aaaaa."];
const CALM = KIT.makeCalm(KIT.bobMean(SIDE.walk, WALK_BONES));
const drawView = (sh, F0, s) => {
  const F = CALM(F0), front = s > 0, bowSide = front ? 1 : -1;
  const V = KIT.liftLegs(viewPose(F, BONES, s, { sway: 0, hipW: 3.1, footW: 3.1, shW: 6.2 })), { sk, ph, lag1 } = F, { P, C } = sk;
  const by = Math.round(P[1]) - P[1], sx = V.sx, ux = sx + KIT.shoulderSway(V, bowSide);
  const cy = Math.round(P[1]) + Math.round(C[1] - P[1]);              // the chest rides the hips as one block
  const [aN, aF] = V.arms;
  // the arms hang close at his sides; the bow fist out a little to hold the stave clear of the leg
  const place = (a, shx, elx, hdx) => { a.sh = [ux + a.side * shx, a.sh[1]]; a.el = [ux + a.side * elx, a.el[1]]; a.hd = [ux + a.side * hdx, a.hd[1]]; };
  place(aN, 6, 6.6, 6.8); place(aF, 6, 7, 8);
  const Z = front ? { quiver: 1, bow: 2.2, legs: 3, hips: 5, chest: 5.1, armF: 4.9, armN: 4.9, head: 6, tail: 0.5 }
                  : { quiver: 5.4, bow: 1, legs: 2, hips: 3, chest: 3.1, armF: 2.9, armN: 2.9, head: 6, tail: 6.1 };
  // the bow upright in the far fist, outboard of it, the string inboard
  const bh = [Math.round(aF.hd[0]) + bowSide * 1, Math.round(aF.hd[1] + by)], o = bowSide;
  sh.tube([[bh[0] - o * 1.2, bh[1] - 17], [bh[0] + o * 0.8, bh[1] - 9], [bh[0] + o * 1.4, bh[1]], [bh[0] + o * 0.8, bh[1] + 9], [bh[0] - o * 1.2, bh[1] + 17]], BOW_R, "nNb", Z.bow, { lit: (u) => u < 0.45 });
  sh.line([bh[0] - o * 2.2, bh[1] - 16], [bh[0] - o * 2.2, bh[1] + 16], "c", Z.bow - 0.1);
  // legs, each foot snapped to a whole column (THE FEET RULE)
  for (const l of V.legs) l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
  for (const l of [...V.legs].sort((a, b) => a.fwd - b.fwd)) {
    const z = Z.legs + (l.fwd > 0 ? 0.5 : 0), up = l.lift > 1.2;
    sh.tube([l.hip, l.knee, l.foot], LEG_R, "pPt", z);
    boot(sh, l.knee, l.foot, z + 0.1);
    sh.stamp(front ? (up ? FOOT_FU : FOOT_F) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: front ? (up ? 3 : 4) : (up ? 2 : 3) });
  }
  // the quiver: behind him toward us (its fletchings over his right shoulder, screen-left), on his back from behind
  // (its fletchings over his right shoulder, screen-right)
  sh.stamp(QUIVER, ux + (front ? -5 : 5), cy + 6, Z.quiver, { ax: 4, ay: 12, flip: !front });
  // the trunk: hips and skirt (the hem a beat behind the step), chest; arms at his sides
  const hem = Math.round(-0.9 * Math.sin(ph * TAU - 0.8));
  const HV = HIPS_V(front);
  sh.stamp(HV.slice(0, 7), sx, P[1] + by, Z.hips, { ax: 6, ay: 5, ...GREEN });
  sh.stamp(HV.slice(7), sx + hem, P[1] + by + 2, Z.hips + 0.02, { ax: 6, ay: 0, ...GREEN });
  sh.stamp(front ? CHEST_F : CHEST_B, ux, cy, Z.chest, { ax: 7, ay: 2, ...GREEN });
  for (const a of [aF, aN]) {
    a.sh = [a.sh[0], a.sh[1] + 1.5];                                  // the shoulder's top stays under the cowl
    armOf(sh, a.sh, a.el, a.hd, a.near ? Z.armN : Z.armF, !a.near);
  }
  // the head on the collar, its bob a beat late; from behind the hood's tail swings a pixel a beat behind the step
  const late = Math.round(cl((lag1.N[1] - sk.N[1]) * 0.8, -1, 1)), hy = cy - Math.round(BONES.neck) + late;
  if (!front) sh.stamp([".aa.", "aqqa", "aqqa", ".aa."], V.N[0] + (Math.sin(ph * TAU * 2 - 2) > 0.3 ? 1 : 0), hy + 0.5, Z.tail, { ax: 1, ay: 0 });
  const blink = front && ph >= 0.5 && ph < 0.62;
  sh.stamp(front ? (blink ? FRONT_BLINK : FRONT_HEAD) : BACK_HEAD, V.N[0], hy, Z.head, { ax: 5, ay: 9 });
  return V;
};

const out = {}; export const PROBLEMS = [];
for (const [name, sgn] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 34, h: H, ox: 16.5, clip: SIDE.walk, bones: WALK_BONES, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, sgn); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
for (const [name, clip] of Object.entries(SIDE)) {
  const atk = name === "shoot";
  const b = bake({ w: atk ? 66 : W, h: H, ox: OX, clip, bones: name === "walk" ? WALK_BONES : BONES, name, check: checkArm, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", flight: atk ? (q) => clip.pose(q).arrow : null, step: 1 / (clip.n - 1) }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, shoot: out.shoot, attack: out.shoot };
