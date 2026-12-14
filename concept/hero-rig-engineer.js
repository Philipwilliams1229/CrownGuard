// The tower crews (art/briefs/crews-artist.md): THE SIEGE ENGINEER (game figure src/render/pix/fig-engineer.js), the man
// at the machines: the Catapult's winch (and the Trebuchet's; the hand-loaded stone), the Log Roller's lever, the
// Bladewheel's crank and its level-one hand-bar, the Ballista path's siege bow. Today's engineer REMASTERED in the new
// style (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~40 rows) and animated on the game's skeleton (rig.js through
// concept/hero-rig.js), with the kit (concept/rig-kit.js). Nearest finished figures: the squire (soldier build) and the
// tower bowman (crew contract: CREW, LOOKS, MARKS, per-aim clips).
//
// THE DESIGN (today's man, remastered): a dark leather skullcap with brass goggles pushed up on its brow, a hair tuft at
// the nape; a belted work coat to mid thigh, sleeves rolled to the elbow (bare forearms: the hands on the machine read
// from far off), a red neckerchief, a leather pouch on the hip; grey trousers, dark boots.
// THE WEAK SPOT FIXED (brown on brown with the machines): the coat is a DEEP SLATE BLUE, darker than the timber's dark
// tone and cool against its warm brown; the cap and boots are near-black leather; only the skin, the brass and the
// kerchief are light or warm, so his hands and head stand out on the handles.
//
// HIS HANDS ARE ON THE MACHINE IN EVERY FRAME (as today's): a key names where the handle is (gN / gF: the near and far
// fist, art px from his feet facing +x) and the arms are solved to it from the skeleton's shoulders (the rig's own two-bone
// ik through aN / aF), the body leaning or stepping in (rx, sink) when a handle would be out of reach. The machines'
// numbers are today's (MACHINES, LEVER, PEG: the halls' numbers x2), so the `grip` mark of every frame is TODAY'S: the
// halls draw their crank arm, bar or lever to it, and the fists are drawn on it.
//
// CLIPS (today's names, frames, ms, hit): winch 8/690 (one turn), winchIdle 8/2600, winchLoose 12/700 hit 0.4,
// winchRap 8/620 hit 0.58, winchLoad 14/1150 hit 0.72; lever 8/2600, leverUp 8/2600, heave 12/800 hit 0.36, reset 6/520;
// wheel 8/790, wheelIdle 8/2600, bar 8/790, barIdle 8/2600; bow / bowIdle 8/1047, 8/2600 and bow@<deg> / bowIdle@<deg>
// for deg -70 .. 70 by 10 (the siege bow pitches to its aim: the handle turns about BOW_PIVOT with it and he leans or
// steps in to keep both fists on it; `bow` = `bow@0`); idle = winchIdle.
// LOOKS: engineer (LEGEND) and stoker (the Brazier Wheel's man: a sooty coat, an ember kerchief).
// MARKS[clip][frame] = { grip, fist, far }: grip = the handle (today's numbers; in winchLoad the middle of his two hands,
// where the stone is), fist = the drawn near fist, far = the drawn far fist.
import { R, bake, checkSide } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";

export const NAME = "The siege engineer on the game's skeleton";
export const CREW = true;
export const LEGEND = {
  a: "#050824",
  // the skullcap (near-black leather: dark / body / light) and its rim band
  o: "#221a20", O: "#3c2e34", Q: "#6c5650",
  // brass (the goggles' frame, the buckle), the lens and its glint
  g: "#9c7426", G: "#d8ac40", L: "#2c4256", w: "#dde5f1",
  // the work coat: deep slate blue (dark / body / light)
  f: "#1e2838", F: "#34465f", v: "#536b8e",
  // the neckerchief
  r: "#6e1a28", R: "#a82c3a",
  // the belt, the pouch
  e: "#1e171c", E: "#3a2e30", n: "#4a3830", N: "#7a5c48", x: "#936e57",
  // skin, hair, the eye (glint, iris), the rose mouth
  s: "#b27a62", S: "#e2aa84", k: "#f0c69c", h: "#2a1c18", H: "#4a3226", y: "#f4ead8", i: "#3a4a5a", m: "#a85a56",
  // trousers, boots
  p: "#3a3436", P: "#5a5052", t: "#776a68", j: "#16121a", J: "#2e2630", l: "#4a3e44",
};
const look = (o) => ({ ...LEGEND, ...o });
export const LOOKS = {
  engineer: look({}),
  // the Brazier Wheel's stoker: soot on everything, the kerchief an ember orange, the skin a shade darker
  stoker: look({ f: "#2a2320", F: "#4c403a", v: "#6e5e54", r: "#8a3416", R: "#d0602a", s: "#9c6a56", S: "#c8957a", k: "#dcae8e",
    p: "#332c2c", P: "#524646", t: "#6c605e", O: "#2a2226", Q: "#4a3c38" }),
};
export const FX = "";
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---- his bones: a soldier's build (the bowman's), a workman's reach, shoulders squared to the machine ----
export const BONES = { thigh: 7.9, shin: 7.0, ankle: 1.8, spine: 12.3, neck: 2.5, upper: 6.6, fore: 6.0, shN: -3.4, shF: 4.0, hipN: -2.6, hipF: 2.6 };
const L_ARM = BONES.upper + BONES.fore;

// ---- the machines: today's numbers (fig-engineer.js MACHINES, art px from his feet facing +x) ----
export const MACHINES = {
  winch: { hub: [8, -28], rx: 3.6, ry: 3.6, at: 0.1 },
  wheel: { hub: [7, -26], rx: 3.8, ry: 2.2, at: 1 / 6 },
  bar: { hub: [12.8, -26.8], rx: 1.8, ry: 1, at: 1 / 6, push: true },
  bow: { hub: [10.8, -26.8], rx: 3, ry: 3, at: 11 / 12 },
};
export const LEVER = [11, -26], LEVER_UP = [9.8, -32];
export const BOW_PIVOT = [18, -24];
// the siege bow's own aim numbers stay the machine's (fig-engineer.js SIEGE_AIM): re-exported unchanged
export const SIEGE_AIM = { pivot: [-4, -22], muzzle: [26.4, -32.9] };
export const LOAD_PICK = [9, -4];
export const gripAt = (m, ph) => { const a = -Math.PI / 2 + ph * TAU; return [m.hub[0] + Math.cos(a) * m.rx, m.hub[1] + Math.sin(a) * m.ry]; };
const far = (g) => [g[0] + 0.9, g[1] - 0.7];
const W0 = gripAt(MACHINES.winch, MACHINES.winch.at), PEG = [MACHINES.winch.hub[0] + 2.8, MACHINES.winch.hub[1] - 3.6];
const rotAbout = (c, pt, th) => { const k = Math.cos(th), n = Math.sin(th), dx = pt[0] - c[0], dy = pt[1] - c[1]; return [c[0] + dx * k - dy * n, c[1] + dx * n + dy * k]; };

// ---- stamps ----
// the head, three-quarter to screen-right: the skullcap lit upper left, its dark rim band, the brass goggles pushed up on
// its brow (a blue lens with a glint), the hair tuft at the nape, the face (a navy lash over a glint and an iris, the far
// eye, a 2-px rose mouth). Anchor col 6, the last row (the chin / neck) on N.
const HEAD = [
  "...aaaaa.....",
  "..aOOOooaaa..",
  ".aOOOOOaGGGa.",
  ".aOOOOaGLwGa.",
  "aQQQQQQaGGaa.",
  "aHhassssssssa",
  "ahsssaaSSaSa.",
  "ahssSyiSSiSka",
  ".asssSSSmmSa.",
  ".asssSSSSSa..",
  "..aassssa....",
];
const HEAD_BLINK = HEAD.map((r, j) => (j === 6 ? "ahsssSSSSSSa." : j === 7 ? "ahssSaaSSaSka" : r));
// looking down (the stone at his feet): the goggles tip forward, the eyes lowered, the face half under the cap
const HEAD_DOWN = [
  "..aaaaa......",
  ".aOOOooaa....",
  "aOOOOOOOOaa..",
  "aOOOOOOaGGGa.",
  "aOOOOOaGLwGa.",
  "aQQQQQQaGGaa.",
  "aHhssssssssa.",
  "ahssSSaaSaaka",
  ".asssSSSSSSa.",
  ".asssSSSmSa..",
  "..aassssa....",
];
const HX = 6, HY = 10;
// the pouch on the belt behind the hip (its anchor col 3, row 1: the belt's row)
const POUCH = [".aaaaa", "anNNxa", "anNNNa", "annnNa", ".aaaa."];
const FOOT = ["aJJJa..", "aJJJJJa", "ajjjjja", ".aaaaa."];
const COAT = { body: "coat", fill: "fFv" };

// ---- the drawing (side view, facing right) ----
const W = 46, H = 58, OX = 17.5;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
export const drawSide = (sh, F) => {
  const { sk, lag1 } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5);
  // the spine's direction (u: hips to chest) and its forward normal (n)
  const sl = Math.hypot(C[0] - P[0], C[1] - P[1]) || 1, u = [(C[0] - P[0]) / sl, (C[1] - P[1]) / sl], n = [-u[1], u[0]];
  const at = (o, a, b) => add(add(o, u, a), n, b);
  // the far arm, behind him: the rolled sleeve, the bare forearm, the fist on the handle
  const rollF = [sF[0] + (eF[0] - sF[0]) * 0.78, sF[1] + (eF[1] - sF[1]) * 0.78];
  sh.tube([sF, rollF], [2.4, 2.3], "fFf", 1.8);
  sh.tube([rollF, eF, hdF], [2.0, 1.9, 1.7], "sSs", 1.7);
  sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.7, "sSk", 1.9);
  // legs: trousers to the boot tops, boots, the feet flat
  const leg = (h, k, an, z) => {
    sh.tube([h, k, an], [2.5, 2.2, 1.9], "pPt", z);
    const c = [k[0] * 0.45 + an[0] * 0.55, k[1] * 0.45 + an[1] * 0.55];
    sh.tube([c, an], [2.2, 2.1], "jJl", z + 0.1, { lit: (q) => q < 0.4 });
    sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  };
  leg(hF, kF, anF, 3); leg(hN, kN, anN, 4);
  // the coat: one shape from collar to hem along the spine (so it leans with him), the hem a beat behind his moves
  const hem = cl(-vx * 0.8, -1.2, 1.2);
  // the skirt below the belt HANGS (world down), whatever his lean, shorter as he bends (it gathers over his thighs)
  const B0 = at(P, 2.2, -4.8), B1 = at(P, 2.2, 4.4), hang = 6.4 - 2.6 * Math.abs(Math.sin(p.lean || 0));
  sh.poly([
    at(C, 1.6, -3.4), at(C, 1.6, 2.6), at(C, -0.6, 5.0), B1, add(B1, [0.9 + hem, hang]), add(add(B0, B1, 1), [0, 0]).map((v) => v / 2).map((v, i) => v + (i ? hang + 0.9 : hem)),
    add(B0, [-0.6 + hem, hang]), B0, at(C, -1.0, -5.8),
  ], "fFv", 5, { ...COAT, lit: () => true, tone: (i, j, ch, T) => {
    // the light falls on the chest's upper left (the shoulder and the breast toward the sun), the rest stays body / dark
    if (ch !== T.b) return ch;
    const x = i - sh.ox, y = j - (sh.h - 0.5), dx = x - C[0], dy = y - C[1], al = dx * u[0] + dy * u[1], sd = dx * n[0] + dy * n[1];
    return al > -2.6 && al < 1.2 && sd < 0.6 && sd > -4.6 ? T.l : ch;
  } });
  // the front opening of the coat (a dark line down from the collar to the hem), the belt, its buckle
  sh.line(at(C, 0.2, 2.9), at(P, -5.0, 3.7), "f", 5.02);
  sh.poly([at(P, 3.0, -4.9), at(P, 3.0, 4.6), at(P, 0.9, 4.9), at(P, 0.9, -5.1)], "eEE", 5.05, { lit: () => true });
  const bk = at(P, 2.0, 2.4);
  sh.dot(bk[0], bk[1], "G", 5.1); sh.dot(bk[0] + 1, bk[1], "g", 5.1);
  // the pouch, hung from the belt behind the hip
  const pc = at(P, 2.0, -4.6);
  sh.stamp(POUCH, pc[0], pc[1], 5.08, { ax: 3, ay: 1 });
  // the neck under the head, and the kerchief knotted round it
  sh.tube([at(C, 1.0, 0.6), N], 1.6, "sSS", 5.5);
  sh.poly([at(C, 2.9, -2.6), at(C, 2.9, 2.6), at(C, 1.2, 3.8), at(C, -1.4, 3.0), at(C, 0.2, 0.6), at(C, 0.9, -2.8)], "rRR", 6.05, { lit: () => true });
  // the head on N (a pixel late on its bob)
  const Nh = [N[0], N[1] + Math.round(cl((lag1.N[1] - N[1]) * 0.8, -1, 1))];
  const head = p.blink ? HEAD_BLINK : p.down > 0.5 ? HEAD_DOWN : HEAD;
  sh.stamp(head, Nh[0], Nh[1], 6, { ax: HX, ay: HY });
  // the near arm over it all (an arm that rises past his face goes IN FRONT of it): sleeve rolled to the elbow, the bare
  // forearm, the fist on the handle
  const rollN = [sN[0] + (eN[0] - sN[0]) * 0.78, sN[1] + (eN[1] - sN[1]) * 0.78];
  sh.tube([sN, rollN], [2.5, 2.4], "fFv", 6.2, { ...COAT, weld: 2.5 });
  sh.tube([rollN, eN, hdN], [2.1, 2.0, 1.8], "sSk", 6.15);
  sh.tube([hdN, [hdN[0] + 0.01, hdN[1]]], 1.8, "sSk", 6.3);
  return sk;
};

// ---- a pose from its INTENT: the body (rx, sink, rise, lean, twist, hx, hy, fN, fF) and where the fists go ----
const STANCE = { fN: [-4.2, 0], fF: [1.8, 0] };
const toArm = (s, t) => { const dx = t[0] - s[0], dy = t[1] - s[1]; let a = Math.atan2(dx, dy); if (a < 0) a += TAU; return [a, Math.min(0.995, Math.hypot(dx, dy) / L_ARM), 0]; };
// (he stands a step back from the handle and squarer to it than today's taller man, so his arms reach out to it: RX0, TW)
const RX0 = -1.2, TW = 0.6;
const body = (k) => KIT.standTall({ ...STANCE, ...k, rx: (k.rx || 0) + RX0, twist: (k.twist || 0) * TW, drop: k.sink || 0 }, 174, BONES);
// both fists on their marks: if either is out of reach he leans / steps in (hips forward, a little lower or higher), as
// today's engineer does on the siege bow's steep aims; his feet stay planted
const REACH = 0.96, NEAR = 0.74;
export const reachFor = (k) => {
  let q = { ...k };
  for (let i = 0; i < 24; i++) {
    const s = R.solve(body(q), BONES);
    const dN = [q.gN[0] - s.sN[0], q.gN[1] - s.sN[1]], dF = [q.gF[0] - s.sF[0], q.gF[1] - s.sF[1]];
    const over = Math.max(Math.hypot(...dN) - L_ARM * REACH, Math.hypot(...dF) - L_ARM * REACH);
    // too close (the elbows folded up into his chest): he stands back from the handle, arms out to it
    const under = k.close ? 0 : L_ARM * NEAR - Math.hypot(...dN);
    if (over <= 0 && under <= 0.05) break;
    if (over <= 0) { q.rx = cl((q.rx || 0) - under * 0.6, -3.2, 9); continue; }
    const d = Math.hypot(...dN) || 1, f = Math.min(1, (over + 0.3) / d);
    q.rx = cl((q.rx || 0) + dN[0] * f * 0.7, -5, 9);
    q.lean = Math.max(q.lean || 0, cl((q.lean || 0) + dN[0] * f * 0.03, -0.3, 0.6));
    if (dN[1] > 0) q.sink = cl((q.sink || 0) + dN[1] * f, 0, 9); else q.rise = cl((q.rise || 0) - dN[1] * f * 0.6, 0, 3);
  }
  return q;
};
export const intent = (k0) => {
  // rd (0..1): the arms thrown out STRAIGHT at `ra` radians above level (a heave, a toss), blended over the keyed fists
  let k = k0;
  if (k0.rd > 0) {
    const s0 = R.solve(body(k0), BONES), d = [Math.cos(k0.ra || 0), -Math.sin(k0.ra || 0)], r = L_ARM * 0.97;
    const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    k = { ...k0, gN: lerp2(k0.gN, add(s0.sN, d, r), k0.rd), gF: lerp2(k0.gF, add(s0.sF, d, r), k0.rd), close: 1 };
  }
  const q = reachFor(k), b = body(q), s = R.solve(b, BONES);
  return { ...b, aN: toArm(s.sN, q.gN), aF: toArm(s.sF, q.gF), gN: q.gN, gF: q.gF, grip: q.grip || q.gN, blink: q.blink || 0, down: q.down || 0, mid: q.mid || 0 };
};

// ---- the poses (today's, re-tuned to this build) ----
// one turn of a handle: the body drives it from the hips, forward over the top, hanging back as it comes round under
const turning = (m, ph) => {
  const a = -Math.PI / 2 + ph * TAU, g = gripAt(m, ph), fwd = Math.cos(a + 0.45), low = Math.max(0, Math.sin(a + 0.2));
  const k = Math.min(1, m.rx / 3.6);
  const b = m.push ? { rx: 2.2, lean: 0.16, sink: 0.8, twist: 1.0 } : { rx: 0.8, lean: 0.06, sink: 0.4, twist: 1.1 };
  return { rx: b.rx + 1.1 * fwd * k, sink: b.sink + 0.8 * low * k, lean: b.lean + 0.08 * fwd * k, twist: b.twist + 0.25 * fwd * k,
    hx: Math.round(0.5 * fwd * k), gN: g, gF: far(g), grip: g };
};
// at ease, hands on the handle where it stopped: 8 frames, held in pairs: still, the breath (chest up a whole pixel),
// the breath with a blink, back down
const BREATH = [0, 0, 0, 1, 1, 1, 1, 0], BLINK_F = 5;
const resting = (g, ph, o = {}) => {
  const f = Math.min(7, Math.floor(ph * 8 + 1e-6));
  return { rx: o.rx ?? 0.4, lean: o.lean ?? 0.02, twist: o.twist ?? 1.0, rise: BREATH[f], sink: 0, gN: g, gF: far(g), grip: g, blink: f === BLINK_F ? 1 : 0 };
};
const hold = (g, o = {}) => ({ rx: 0.4, lean: 0.02, twist: 1.0, rise: 0, sink: 0, hx: 0, hy: 0, gN: g, gF: far(g), grip: g, down: 0, rd: 0, ra: 0, close: 0, ...o });
const WI = MACHINES.winch;
const clip = (n, ms, loop, pose, hit) => ({ n, ms, loop, lag: 0.06, pose: (ph) => intent(pose(ph)), ...(hit != null ? { hit } : {}) });
const keys = (K) => (ph) => R.sampleKeys(K, ph);
const LEV = { rx: 1.4, lean: 0.06 }, LEV_UP = { rx: 0.9, lean: -0.02 };

export const SIDE = {
  // ---- the catapult's winch
  winch: clip(8, 690, true, (ph) => turning(WI, ph)),
  winchIdle: clip(8, 2600, true, (ph) => resting(W0, ph)),
  // the release: braced on the handle (he waits here, loaded), knocks it back and the bed kicks; thrown upright he watches
  // the stone go, then comes down to the handle again
  winchLoose: clip(12, 700, false, keys([
    { t: 0, p: hold(W0) },
    { t: 0.3, e: "io", p: hold(W0, { rx: 1.6, sink: 1.6, lean: 0.12, twist: 1.2, hy: 1 }) },
    { t: 0.4, e: "in3", p: hold(gripAt(WI, 0.86), { rx: -0.8, sink: 0.2, rise: 0.6, lean: -0.12, twist: 0.8, hx: -1, hy: -1 }) },
    { t: 0.58, e: "out", p: hold(gripAt(WI, 0.8), { rx: -1.3, rise: 1.2, lean: -0.16, twist: 0.7, hx: -1, hy: -1 }) },
    { t: 0.82, e: "io", p: hold(gripAt(WI, 0.95), { rx: -0.2, sink: 0.2, rise: 0.5, lean: -0.04, twist: 0.9 }) },
    { t: 1, e: "io", p: hold(W0) },
  ]), 0.4),
  // at ease, now and then: the near fist lifts and raps a peg home on the drum (the hall sparks on the hit, at `fist`);
  // the far fist stays on the handle
  // loading (owner, 2026-11-17): he lets go of the handle, stoops to the stone at his feet, hugs it up to his chest and
  // heaves it overhead into the cup above and behind him (it leaves his hands on `hit`; the hall flies it the rest of the
  // way). `grip` = the middle of his two hands: where the stone is while he holds it
  winchLoad: clip(14, 1150, false, (ph) => R.sampleKeys(LOAD, ph), 0.72),
  // ---- the Log Roller's lever (its end in his fists: low while the chock is set, up once it is knocked out)
  lever: clip(8, 2600, true, (ph) => resting(LEVER, ph, LEV)),
  leverUp: clip(8, 2600, true, (ph) => resting(LEVER_UP, ph, LEV_UP)),
  // crouched over the lever (HOLD), he heaves it up and hangs back on it as the log goes
  heave: clip(12, 800, false, keys([
    { t: 0, p: hold(LEVER, LEV) },
    { t: 0.26, e: "io", p: hold(LEVER, { rx: 2.2, sink: 2.4, lean: 0.16, twist: 1.2, hy: 1 }) },
    { t: 0.36, e: "in3", p: hold([LEVER_UP[0] - 0.3, LEVER_UP[1] - 0.5], { rx: 0.6, sink: 0.4, rise: 0.8, lean: -0.12, twist: 1.1, hx: -1, hy: -1 }) },
    { t: 0.56, e: "out", p: hold([LEVER_UP[0] - 0.8, LEVER_UP[1] - 1.2], { rx: 0, sink: 0.9, rise: 0.3, lean: -0.18, twist: 1.0, hx: -1, hy: -1 }) },
    { t: 0.84, e: "io", p: hold(LEVER_UP, { rx: 0.6, sink: 0.5, lean: -0.06 }) },
    { t: 1, e: "io", p: hold(LEVER_UP, LEV_UP) },
  ]), 0.36),
  // the next log is up: he leans the lever down and sets the chock
  reset: clip(6, 520, false, keys([
    { t: 0, p: hold(LEVER_UP, LEV_UP) },
    { t: 0.6, e: "in", p: hold([LEVER[0], LEVER[1] + 0.8], { rx: 2, sink: 1.8, lean: 0.13, twist: 1.2, hy: 1 }) },
    { t: 1, e: "out", p: hold(LEVER, LEV) },
  ])),
  // ---- the Bladewheel's crank (laid flat) and the level-one hand-bar
  wheel: clip(8, 790, true, (ph) => turning(MACHINES.wheel, ph)),
  wheelIdle: clip(8, 2600, true, (ph) => resting(gripAt(MACHINES.wheel, MACHINES.wheel.at), ph)),
  bar: clip(8, 790, true, (ph) => turning(MACHINES.bar, ph)),
  barIdle: clip(8, 2600, true, (ph) => resting(gripAt(MACHINES.bar, MACHINES.bar.at), ph, { rx: 2.2, lean: 0.12 })),
};
// the rap's keys (the far fist stays on the handle)
const RAP = [
  { t: 0, p: hold(W0) },
  { t: 0.4, e: "io", p: hold(W0, { gN: [PEG[0] - 4.2, PEG[1] + 3.6], rx: 0.4, lean: -0.05, twist: 0.9, hy: 0, close: 1 }) },  // drawn back to the chest, a jab (a raised fist sat in front of his face)
  { t: 0.58, e: "in3", p: hold(W0, { gN: PEG, rx: 1.3, lean: 0.06, sink: 0.8, twist: 1.2, hy: 1 }) },
  { t: 0.74, e: "out", p: hold(W0, { gN: [PEG[0] + 0.4, PEG[1] - 1.8], rx: 1.1, lean: 0.04, twist: 1.1 }) },
  { t: 1, e: "io", p: hold(W0) },
];
// the load's keys: the stone at LOAD_PICK, hugged to the chest, then overhead
const LOAD = [
  { t: 0, p: hold(W0) },
  { t: 0.1, e: "io", p: hold([6, -17], { gF: [8, -17], rx: 0.4, sink: 0.8, lean: 0.25, twist: 0.9, down: 1, close: 1 }) },
  { t: 0.3, e: "io", p: hold(LOAD_PICK, { gF: [LOAD_PICK[0] + 2.2, LOAD_PICK[1]], rx: -0.6, sink: 2.6, lean: 1.1, twist: 0.8, hy: 1, down: 1, close: 1 }) },
  { t: 0.38, e: "io", p: hold(LOAD_PICK, { gF: [LOAD_PICK[0] + 2.2, LOAD_PICK[1]], rx: -0.5, sink: 2.4, lean: 1.05, twist: 0.8, hy: 1, down: 1, close: 1 }) },
  { t: 7 / 13, e: "io", p: hold([6.5, -23], { gF: [8.5, -23], rx: -0.2, sink: 1.2, lean: 0.06, twist: 0.8, close: 1 }) },
  { t: 9 / 13, e: "in3", p: hold([12, -36], { gF: [13.4, -36.6], rx: -0.6, sink: 0, rise: 1.6, lean: -0.08, twist: 1.0, hy: -1, rd: 1, ra: 1.25 }) },
  { t: 11 / 13, e: "out", p: hold([11.4, -35], { gF: [12.8, -35.6], rx: -0.5, rise: 1.2, lean: -0.08, twist: 1.0, hy: -1, rd: 1, ra: 1.05 }) },
  { t: 1, e: "io", p: hold(W0) },
];
SIDE.winchRap = clip(8, 620, false, (ph) => ({ ...R.sampleKeys(RAP, ph), gF: far(W0), grip: W0 }), 0.58);

// ---- the siege bow at every aim: the hands rock over the stock (back to front and home); the handle turns about the
// machine's pivot with its aim
export const AIMS = Array.from({ length: 15 }, (_, i) => -70 + i * 10);
const bowTurn = (g, deg) => rotAbout(BOW_PIVOT, g, deg * RAD);
// on the steep aims the handle rides up and away: he plants his front foot a step nearer (one stance for the whole aim, so
// nothing slides) instead of toppling toward it
const bowFeet = (deg) => { const k = Math.max(0, deg - 30) / 40, d = Math.max(0, -deg - 30) / 40;
  return { fN: [-4.2 + 3.6 * k, 0], fF: [1.8 + 3.6 * k, 0], rxB: 3.4 * k, leanB: 0.28 * d, sinkB: 1.2 * d }; };
const bowPose = (deg) => (ph) => {
  const u = 0.5 - 0.5 * Math.cos(ph * TAU), m = MACHINES.bow, a = Math.PI + u * Math.PI;
  const g = bowTurn([m.hub[0] + Math.cos(a) * m.rx, m.hub[1] + Math.sin(a) * m.ry], deg), fwd = Math.cos(a + 0.45);
  const F = bowFeet(deg);
  return { fN: F.fN, fF: F.fF, rx: F.rxB + 1.0 + 1.0 * fwd, sink: F.sinkB + 0.3, lean: F.leanB + 0.05 + 0.07 * fwd, twist: 1.1 + 0.2 * fwd, hx: Math.round(0.4 * fwd), gN: g, gF: far(g), grip: g };
};
const bowIdle = (deg) => (ph) => { const F = bowFeet(deg);
  return { ...resting(bowTurn(gripAt(MACHINES.bow, MACHINES.bow.at), deg), ph, { rx: 0.9 + F.rxB, lean: 0.02 + F.leanB }), sink: F.sinkB, fN: F.fN, fF: F.fF }; };
for (const d of AIMS) { SIDE[`bow@${d}`] = clip(8, 1047, true, bowPose(d)); SIDE[`bowIdle@${d}`] = clip(8, 2600, true, bowIdle(d)); }

// ---- bake every clip; the marks of every frame; a machine check that both fists are ON their marks ----
const out = {}; export const PROBLEMS = [], MARKS = {};
const r2 = (v) => [Math.round(v[0] * 100) / 100, Math.round(v[1] * 100) / 100];
for (const [name, c] of Object.entries(SIDE)) {
  const marks = [];
  const b = bake({ w: W, h: H, ox: OX, clip: c, bones: BONES, name, check: checkSide, draw: (sh, F, f) => {
    const sk = drawSide(sh, F), p = sk.p;
    const grip = name === "winchLoad" ? [(sk.hdN[0] + sk.hdF[0]) / 2, (sk.hdN[1] + sk.hdF[1]) / 2] : p.grip;
    marks.push({ grip: r2(grip), fist: r2(sk.hdN), far: r2(sk.hdF) });
    const off = Math.max(Math.hypot(sk.hdN[0] - p.gN[0], sk.hdN[1] - p.gN[1]), Math.hypot(sk.hdF[0] - p.gF[0], sk.hdF[1] - p.gF[1]));
    if (off > 0.5) PROBLEMS.push(`${name} frame ${f}: a fist is ${off.toFixed(1)} px off its handle`);
    return sk;
  } });
  out[name] = { ms: b.ms, frames: b.frames, ...(c.hit != null ? { hit: c.hit } : {}), ...(c.loop ? { loop: true } : {}) };
  PROBLEMS.push(...b.problems); MARKS[name] = marks;
}
for (const k of ["bow", "bowIdle"]) { out[k] = out[`${k}@0`]; MARKS[k] = MARKS[`${k}@0`]; }
out.idle = out.winchIdle; MARKS.idle = MARKS.winchIdle;
export const CLIPS = out;
