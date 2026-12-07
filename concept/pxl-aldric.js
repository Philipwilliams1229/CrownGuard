// ============ CONCEPT (test, not in the game): Sir Aldric in PixelLab's look ============
// The owner's test: the knight PixelLab drew (reference/pixellab/out/knight/) redrawn in OUR sculpt kit, so the level's
// sun relights him like every other figure. Copied: the closed great helm with a visor slit and a gold band, the red
// plume curling up and back, the red cowl and the long red cape, grey plate in long value steps, plated faulds with a
// red tabard strip, brown boots, a steel heater shield with gold rim and bend, a plain longsword. NOT copied: its
// poses. BONES, CLIPS (every keyframe, the owner-approved swing), GRIP / WRIST / swordAngle and fx are fig-knight.js's,
// unchanged, so this file could stand in for fig-knight.js one day (same exports).
import { mat, flat, layers } from "../src/render/pix/pix.js";
import { stampFace } from "../src/render/pix/bowlayers.js";
import { walkPose, sampleKeys, HUMAN, scaled } from "../src/render/pix/rig.js";

// PixelLab's plate: a cool blue-grey with a long ramp (#4d5e79 .. #dde5f1), cape #a82c3a / #6e1a28, gold #e3ba50
const STEEL = mat("#6f7f99", { contrast: 1.42 }), PLATE_D = mat("#5e6c86", { contrast: 1.3 }), GOLD = mat("#dcb44c", { contrast: 1.15 });
const RED = mat("#a82c3a", { contrast: 1.1 }), RED_D = mat("#7a2030"), BELT = mat("#574a52"), BOOT = mat("#86664f");
const BLADE = mat("#c8d0dc", { contrast: 1.4 }), GRIPM = mat("#4e3a30"), SLIT = flat("#141a30");
const SMEAR = flat("#fff3d2", { emis: true, line: "#c8ccd8" }), SMEAR2 = flat("#c8d2e4", { emis: true, line: "#9aa4bc" });

// THE GREAT HELM, side, facing right (M steel, m a tone down, G gold band, R the lit front keel, V the visor slit and
// breaths). A barrel helm: flat-domed crown, the band two rows above the slit, the slit only on the front, two
// breaths under it, the rim flaring a little at the chin.
const HELM = [
  "...MMMMM...",
  "..MMMMMMMM.",
  ".MMMMMMMMMR",
  ".MMMMMMMMMR",
  ".GGGGGGGGGG",
  ".MMMMMMMMMR",
  ".MMMMMVVVVV",
  ".mMMMMMMMMR",
  ".mMMMMMMVMR",
  ".mmMMMMMMMR",
  "..mmmmmmmmm",
];
const LEG = { M: { m: STEEL }, m: { m: STEEL, bias: -1 }, R: { m: STEEL, bias: 1 }, G: { m: GOLD }, V: { m: SLIT } };
export const VARIANTS = { c: "Great helm" };

// ---- the scale pass (2026-11-17): skeleton units laid SC times larger at the pixel grid (as fig-knight.js) ----
const SC = 7 / 6;
const big = (px) => {
  const P = (p) => [p[0] * SC, p[1] * SC], w = (o = {}) => (o.weld || o.weldRoot ? { ...o, weld: o.weld && o.weld * SC, weldRoot: o.weldRoot && o.weldRoot * SC } : o);
  return {
    get _pid() { return px._pid; },
    part() { px.part(); return this; }, body(i) { return px.body(i); }, tag(n) { px.tag(n); return this; },
    capsule(ax, ay, ra, bx, by, rb, m, z, o = {}) { px.capsule(ax * SC, ay * SC, ra * SC, bx * SC, by * SC, rb * SC, m, z, { ...w(o), limb: o.limb ?? Math.max(ra, rb) >= 1.8 }); return this; },
    limb(pts, r, m, z, o = {}) { px.limb(pts.map(P), Array.isArray(r) ? r.map((v) => v * SC) : r * SC, m, z, w(o)); return this; },
    ellipse(cx, cy, rx, ry, m, z, o = {}) { px.ellipse(cx * SC, cy * SC, rx * SC, ry * SC, m, z, w(o)); return this; },
    poly(pts, m, z, o = {}) { px.poly(pts.map(P), m, z, o); return this; },
    rect(x, y, ww, h, m, z, o = {}) { px.poly([[x, y], [x + ww, y], [x + ww, y + h], [x, y + h]].map(P), m, z, o); return this; },
    line(ax, ay, bx, by, m, z, o = {}) { px.line(ax * SC, ay * SC, bx * SC, by * SC, m, z, o); return this; },
    dot(x, y, m, z, o = {}) { px.dot(x * SC, y * SC, m, z, o); return this; },
    tone(x, y, d, pid) { px.tone(x * SC, y * SC, d, pid); return this; },
    toneLine(ax, ay, bx, by, d, pid) { px.toneLine(ax * SC, ay * SC, bx * SC, by * SC, d, pid); return this; },
    stamp(rows, x, y, lg, z, o = {}) { px.stamp(rows, x * SC, y * SC, lg, z, o); return this; },
  };
};

// the near arm may pass in front of the head, but never over the visor (the "eyes")
export const MUST = [["nearArm", "notOver", "eyes"]];
export const BOX = { w: 98, h: 86, ox: 40, oy: 73 };
export const BONES = scaled(HUMAN, 1.08, { shN: -3.2, shF: 3.2, hipN: -1.4, hipF: 1.6, neck: 1.5 });
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// THE GRIP (unchanged from fig-knight.js): the sword's angle is derived from the solved forearm.
export const GRIP = -1.7;
export const WRIST = 0.35;
const forearm = (sk) => { const f = Math.atan2(sk.hdN[0] - sk.eN[0], -(sk.hdN[1] - sk.eN[1])); return f < -1.9 ? f + Math.PI * 2 : f; };
export const swordAngle = (sk) => forearm(sk) + GRIP + cl(sk.p.wrist || 0, -WRIST, WRIST);

const KZ = layers(["head", "sword", "arm"], [], { z0: 5, step: 0.45 });

// a plated leg, ONE welded tube, the knee cop, then the brown boot under a steel toe-plate
const leg = (px, h, k, an, z, b) => {
  px.limb([h, k, an], [2.45, 2.0, 1.65], STEEL, z, { bias: b, weld: 2, weldRoot: 5 });
  px.ellipse(k[0] + 0.6, k[1], 2, 1.85, STEEL, z + 0.02, { bias: b + 1, vb: 0.25, weld: 2 });
  px.ellipse(an[0] + 1.1, an[1] + 0.95, 2.7, 1.3, BOOT, z + 0.03, { bias: b });
  px.ellipse(an[0] + 1.3, an[1] + 0.3, 1.7, 0.8, STEEL, z + 0.04, { bias: b - 1 });
};

// the heater shield: steel field, gold rim, a gold bend from the upper corner (S maps shield space to the figure)
export const heater = (px, S, z, o = {}) => {
  px.part();
  const pid = px._pid;
  px.poly([S(-4.5, -6), S(4.5, -6), S(4.6, 0.4), S(2.6, 5.2), S(0, 7.4), S(-2.6, 5.2), S(-4.6, 0.4)], GOLD, z, { round: 0.55, cast: o.cast ?? 2 });
  px.part();
  const fid = px._pid;
  px.poly([S(-3.6, -5.1), S(3.6, -5.1), S(3.7, 0.3), S(2, 4.4), S(0, 6.2), S(-2, 4.4), S(-3.7, 0.3)], PLATE_D, z + 0.02, { round: 0.55 });
  px.toneLine(...S(1.4, -4.6), ...S(1.4, 5), 1, fid);
  px.part();
  px.poly([S(-3.6, -3.8), S(-2.2, -5.1), S(3.7, 1.1), S(3.4, 2.6)], GOLD, z + 0.04, { round: 0.3, cast: 0 });
  return pid;
};

export const draw = (px0, { sk, lag1, lag2 }, o = {}) => {
  const px = big(px0);
  const { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const sway = p.sway || 0;

  // the long cape: off the back of the shoulders, falling to a hand above the heels, its hem a beat behind the body
  const t1 = -vx * 1.6 + sway * 0.6, t2 = -vx * 2.2 - vx2 * 1.8 + sway;
  px.part();
  const cid = px._pid;
  px.poly([[C[0] - 3.2, C[1] - 2.2], [C[0] + 1.2, C[1] - 1.8], [C[0] - 1.2, C[1] + 5], [P[0] - 2.4, P[1] + 2], [P[0] - 3 + t2 * 0.6, -6.6], [P[0] - 6.4 + t2, -8], [P[0] - 11 + t2, -7.4],
    [P[0] - 10.2 + t1, P[1] + 2.5], [C[0] - 8.6 + t1 * 0.5, C[1] + 5.5], [C[0] - 6.6, C[1] + 0.6]], RED, 0.5, { round: 0.8 });
  px.toneLine(C[0] - 5.6, C[1] + 2.5, P[0] - 8 + t2 * 0.85, -8, -1, cid);
  px.toneLine(C[0] - 2.6, C[1] + 3, P[0] - 4.2 + t2 * 0.7, -7.4, -2, cid);
  px.toneLine(C[0] - 2, C[1] + 3, P[0] - 3.4 + t2 * 0.65, -7, -2, cid);

  // the far arm and its heater shield
  const BID = px.body(1);
  px.limb([sF, eF, hdF], [2.1, 2, 1.8], STEEL, 1, { bias: -1 });
  px.body(0);
  const sx = hdF[0] * 0.7 + eF[0] * 0.3 + 0.8, sy = hdF[1] * 0.7 + eF[1] * 0.3 + 0.6, tl = p.shield ?? 0.08, cs = Math.cos(tl), sn = Math.sin(tl);
  heater(px, (x, y) => [sx + x * cs - y * sn, sy + x * sn + y * cs], 3.5);

  // legs
  px.body(1);
  leg(px, hF, kF, anF, 2, -1);
  leg(px, hN, kN, anN, 3, 0);

  // the body: breastplate, the plated faulds over the hips, the dark belt, a red tabard strip hanging at the front
  px.poly([[C[0] - 4.8, C[1] - 1.6], [C[0] + 5, C[1] - 1.6], [C[0] + 6.2, C[1] + 3.5], [P[0] + 4.8, P[1] - 2.6], [P[0] - 4.8, P[1] - 2.6], [C[0] - 6, C[1] + 3.5]], STEEL, 4, { round: 0.92, ny: -0.12, weld: 2 });
  px.toneLine(C[0] + 3.6, C[1] - 0.6, C[0] + 4.2, C[1] + 3.6, 1, BID);
  const sk0 = [P[0] - 4.9, P[1] - 3], sk1 = [P[0] + 4.7, P[1] - 3], hemB = P[0] - 5.6 - vx * 0.6, hemF = P[0] + 5.6 - vx * 0.4, hy = P[1] + 3.2;
  px.poly([sk0, sk1, [hemF, hy], [hemB, hy]], STEEL, 4.2, { round: 0.85, cast: 0 });
  px.toneLine(P[0] - 5.2, P[1] + 0.3, P[0] + 5.2, P[1] + 0.3, -1, BID);
  px.toneLine(P[0] - 1.2, P[1] - 0.6, P[0] - 1.6 - vx * 0.4, hy - 0.4, -1, BID);
  px.poly([sk0, sk1, [sk1[0] + 0.1, sk1[1] + 1.7], [sk0[0] - 0.1, sk0[1] + 1.7]], BELT, 4.25, { round: 0.9 });
  px.rect(P[0] + 2.9, P[1] - 3, 1.5, 1.7, GOLD, 4.3, { fix: 3 });
  px.part();
  px.poly([[P[0] + 3.3, P[1] - 1.3], [P[0] + 5.1, P[1] - 1.3], [P[0] + 5.4 - vx * 0.6, hy + 1.6], [P[0] + 3.4 - vx * 0.6, hy + 1.6]], RED, 4.32, { round: 0.6, cast: 0 });
  px.body(1);
  // the head: the great helm (its slit tagged as the "eyes")
  const Z = KZ({});
  stampFace(px0, HELM, Math.round(N[0] * SC), Math.round(N[1] * SC), LEG, Z.head, Z.head, { ax: 5, ay: 10, ball: [4.6, 4.8, 6.8, 7.2], cast: 0, edge: true }, "V", "V");
  px.body(0);
  // the plume: a red crest curling up off the crown and back down behind the helm, a beat behind the body
  const pl = cl(vx * 2 + vx2 * 1.5, -3, 3) - sway * 0.5, rx0 = N[0] - 0.4, ry0 = N[1] - 9.2;
  px.part();
  const qid = px._pid;
  px.capsule(rx0, ry0, 1.05, rx0 - 0.9 - pl * 0.15, ry0 - 2.9, 1.0, RED, 6.5);
  px.capsule(rx0 - 0.9 - pl * 0.15, ry0 - 2.9, 1.0, rx0 - 4 - pl * 0.5, ry0 - 3.8 + Math.abs(pl) * 0.2, 0.95, RED, 6.5);
  px.capsule(rx0 - 4 - pl * 0.5, ry0 - 3.8 + Math.abs(pl) * 0.2, 0.95, rx0 - 6.4 - pl * 0.9, ry0 - 1.6 + Math.abs(pl) * 0.3, 0.85, RED, 6.5);
  px.capsule(rx0 - 6.4 - pl * 0.9, ry0 - 1.6 + Math.abs(pl) * 0.3, 0.85, rx0 - 7 - pl * 1.2, ry0 + 1.2 + Math.abs(pl) * 0.3, 0.6, RED, 6.5);
  px.toneLine(rx0 - 1.6, ry0 - 2.4, rx0 - 6 - pl * 0.8, ry0 - 0.8, -1, qid);

  // the sword through the near fist (its angle follows the forearm: see GRIP)
  const a = swordAngle(sk), d = [Math.sin(a), -Math.cos(a)], nrm = [-d[1], d[0]];
  const B = (t, s = 0) => [hdN[0] + d[0] * t + nrm[0] * s, hdN[1] + d[1] * t + nrm[1] * s];
  px.part();
  const bz = Z.sword;
  px.tag("sword");
  px.capsule(...B(3.4), 1.1, ...B(15.5), 0.95, BLADE, bz, { edge: true });
  px.capsule(...B(15.5), 0.95, ...B(17.6), 0.3, BLADE, bz, { edge: true });
  px.part();
  px.capsule(...B(-3), 0.85, ...B(1), 0.85, GRIPM, bz + 0.02);
  px.capsule(...B(2.9, -2.9), 0.8, ...B(2.9, 2.9), 0.8, GOLD, bz + 0.25, { edge: true });   // the crossguard across the top of the fist
  px.ellipse(...B(-3.6), 1.15, 1.15, GOLD, bz + 0.05);                                       // the pommel just below it
  px.tag(null);

  // the near arm over it all: vambrace, couter, the steel gauntlet on the grip, then the big pauldron
  const az = Z.arm;
  px.part(); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 0.5], eN, hdN], [2.2, 2.1, 1.9], STEEL, az, { weld: 2, weldRoot: 4 });
  px.ellipse(eN[0], eN[1], 1.8, 1.8, STEEL, az + 0.02, { vb: 0.25, weld: 2, bias: 1 });
  px.ellipse(hdN[0], hdN[1], 1.7, 2.2, PLATE_D, az + 0.2, { weld: 1.5, rot: -a });   // the fist wraps the hilt: long axis along it
  px.tag(null);
  px.part();
  const pid = px._pid;
  px.ellipse(sN[0] - 0.3, sN[1] + 0.5, 4.0, 3.4, STEEL, 8.1, { weld: 2 });
  px.toneLine(sN[0] - 3.4, sN[1] + 1.2, sN[0] + 3.2, sN[1] + 1.2, -1, pid);
  px.line(sN[0] - 3.2, sN[1] + 2.6, sN[0] + 2.8, sN[1] + 2.6, GOLD, 8.12);
  px.body(0);
  // the red cowl round the neck under the helm, falling back into the cape (over the pauldron's crown)
  px.part();
  const wid = px._pid;
  px.poly([[N[0] - 4.4, N[1] + 0.2], [N[0] + 2.6, N[1] + 0.2], [N[0] + 1.6, N[1] + 2.4], [N[0] - 2, N[1] + 2.9], [C[0] - 6.4, C[1] + 1.4], [C[0] - 6.8, C[1] - 0.6]], RED, 8.2, { round: 0.8, cast: 1 });
  px.toneLine(N[0] - 3.6, N[1] + 2.4, N[0] + 1.2, N[1] + 2, -1, wid);

  return { hand: [hdN[0] * SC, hdN[1] * SC], sw: a };
};

// the cut's smear: on the fastest frames the blade leaves a fan of light behind it
export const fx = (px0, F, info, clip) => {
  if (clip !== "attack") return;
  const px = big(px0);
  const a1 = swordAngle(F.sk), a0 = swordAngle(F.lag1);
  if (!(a1 - a0 > 0.5)) return;
  const [hx, hy] = F.sk.hdN, [gx, gy] = F.lag1.hdN, n = 10;
  const at = (t, r) => { const a = a0 + (a1 - a0) * t, x = gx + (hx - gx) * t, y = gy + (hy - gy) * t; return [x + Math.sin(a) * r, y - Math.cos(a) * r]; };
  // a crescent: thin where the blade was, full where it is
  const arc = (t0, rIn, m, z) => { const out = [], inn = []; for (let i = 0; i <= n; i++) { const t = t0 + (1 - t0) * (i / n); out.push(at(t, 18)); inn.unshift(at(t, 18 - (18 - rIn) * ((t - t0) / (1 - t0)) ** 1.4)); } px.poly([...out, ...inn], m, z, { noLine: true }); };
  arc(0, 9, SMEAR2, 20); arc(0.45, 13, SMEAR, 20.1);
};

const GUARD = { aN: [1.1, 0.95, 0], aF: [0.55, 0.72, 0], wrist: 0.35, shield: 0.06, fN: [-2, 0], fF: [2.4, 0] };
export const CLIPS = {
  idle: {
    n: 8, ms: 1700, loop: true, lag: 0.1,
    pose: (ph) => { const b = Math.sin(ph * Math.PI * 2), b2 = Math.sin(ph * Math.PI * 2 - 0.9); return { ...GUARD, rise: 0.5 + 0.5 * b, aN: [1.1, 0.95 - 0.03 * (0.5 + 0.5 * b), 0], wrist: 0.35 + 0.03 * b2, sway: b2 * 0.8, blink: ph > 0.6 && ph < 0.72 ? 1 : 0 }; },
  },
  walk: {
    n: 8, ms: 720, loop: true, lag: 0.08,
    pose: (ph) => { const w = walkPose(ph, { stride: 5.4, lift: 2.8, swing: 0.4, bob: 1.2 }), a = Math.cos(ph * Math.PI * 2); return { ...w, aN: [1.1 + 0.05 * a, 0.9, 0], wrist: 0.3 + 0.05 * a, aF: [0.5 + 0.18 * a, 0.72, 0], shield: 0.06 + 0.05 * a }; },
  },
  attack: {
    n: 12, ms: 760, loop: false, lag: 0.07,
    pose: (ph) => sampleKeys([
      { t: 0, p: GUARD },
      // the lift: the fist comes up the front to the chest and the blade stands up out of it; then the elbow
      // goes back and the forearm stands up behind the helm, the blade level behind the head (wrist cocked);
      // the down-swing carries the forearm over (the blade follows it round), the strike ends forearm forward-down
      { t: 0.09, e: "out", p: { rx: -0.4, drop: 0.25, lean: -0.04, twist: -0.2, rise: 0.15, aN: [1.1, 0.8, 0], wrist: 0.35, aF: [0.5, 0.75, 0], shield: -0.02, fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.18, e: "out", p: { rx: -1.1, drop: 0.55, lean: -0.1, twist: -0.6, rise: 0.35, hx: 0.6, aN: [3.4, 1, 0], wrist: 0.35, aF: [0.9, 0.8, 0], shield: -0.08, fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.38, e: "io", p: { rx: -1.6, drop: 0.8, lean: -0.15, twist: -0.8, rise: 0.5, hx: 0.7, aN: [3.5, 1, 0], wrist: 0.35, aF: [1.05, 0.8, 0], shield: -0.1, fN: [-2, 0], fF: [2.4, 0] } },
      { t: 0.45, e: "out", p: { rx: 0.4, drop: 1.0, lean: 0.05, twist: 0.1, rise: 0.2, hx: 0.6, aN: [1.7, 0.95, 0], wrist: 0.2, aF: [0.5, 0.8, 0], shield: 0.1, fN: [-2.4, 0], fF: [4, 0] } },
      { t: 0.5, e: "in3", p: { rx: 2.4, drop: 1.6, lean: 0.2, twist: 0.8, hx: 0.5, aN: [0.6, 1, 0], wrist: 0.35, aF: [0.2, 0.8, 0], shield: 0.25, fN: [-2.6, 0], fF: [6, 0] } },
      { t: 0.62, e: "out", p: { rx: 3, drop: 2, lean: 0.27, twist: 0.9, hx: 0.6, aN: [0.3, 0.96, 0], wrist: 0.1, aF: [0.05, 0.82, 0], shield: 0.3, fN: [-2.6, 0], fF: [6, 0] } },
      { t: 0.74, e: "io", p: { rx: 2.6, drop: 1.6, lean: 0.2, twist: 0.6, hx: 0.4, aN: [0.5, 0.94, 0], wrist: 0.1, aF: [0.15, 0.8, 0], shield: 0.25, fN: [-2.6, 0], fF: [6, 0] } },
      { t: 1, e: "io", p: GUARD },
    ], ph),
  },
};
