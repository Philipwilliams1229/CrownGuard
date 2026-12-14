// The roster, Hale's follower: THE WATCHMAN (the castle's halberdier: src/render/pix/fig-halberdier.js variant "guard",
// PIX.halberdier; the same man is the Gate Guard) animated on the game's skeleton. Brief: art/briefs/roster-followers.md.
// Built the way the squire was (concept/hero-rig-squire.js: its drawSide / drawView structure, the soldier-sized build) with
// Hale's halberd lessons (concept/hero-rig-hale.js: the head drawn in the game's own coordinates and turned with the haft,
// one solid pale blade and a SHORT hook so it never reads as a cross, the red tassel at the collar) and the shared kit.
// THE DESIGN (step 1, concept/roster-watchman.js, frozen from this file's idle and touched by hand): today's halberdier
// remastered: an open steel cap with a short peak over a mail coif and aventail, Hale's NAVY tabard (his signature) belted
// in leather with a gold buckle and a gold hem, mail sleeves, grey hose, calf boots; plainer than Hale (no plate, no cape,
// no feather), a soldier's height.
// THE CARRY: the halberd UPRIGHT in his near fist low on the belly, the shoulder at rest, as the game holds it: planted (butt on the flags) at
// rest, carried a hand off the ground on the march. End on it stands upright at his near side, the axe blade outboard.
// Poses are the game's own (fig-halberdier.js CLIPS): the walk (8 f / 760 ms), the thrust (13 f / 950 ms, the point home at
// hit 0.5), every length scaled to this build by K (the game's man is 47 to the crown, this one 41). The idle is the
// followers' 4-frame middle ground (1600 ms).
import { R, bake, viewPose, checkView, straightWalk } from "./hero-rig.js";
import * as KIT from "./rig-kit.js";
import { CLIPS as GAME } from "../src/render/pix/fig-halberdier.js";

export const NAME = "Hale's watchman on the game's skeleton";
export const LEGEND = {
  a: "#050824",
  // steel (cap, halberd head): dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // the Watch's navy (Hale's): dark, body, lit
  b: "#2c3f74", B: "#4463a4", c: "#6a8cc6",
  // red (the tassel, Hale's)
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  // gold
  g: "#9c7426", G: "#d8ac40",
  // leather and wood: dark, body; q the boots' dark
  n: "#4b434b", N: "#936e57", q: "#2e2a34",
  // grey hose: dark, body, lit
  h: "#3a3f50", H: "#565e72", J: "#767f94",
  // skin (the squire's ramp), the iris, the rose mouth
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486", i: "#5a3a2c", o: "#b0605e",
  // the thrust's smear only (free-flying light)
  x: "#f2f6fc", y: "#c8d2e4",
};
export const FX = "xy";
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;
const MAIL = { d: "d", b: "m", l: "l" }, HOSE = "hHJ", BOOT = "qnN", SKIN = "sSk", WOOD = { d: "n", b: "N", l: "N" };

// ---- his bones (art px; the ground y 0). Hips 13.8 up, the shoulders 15 above them, the chin two rows over the chest
export const K = 41 / 47;
export const BONES = { thigh: 6.0, shin: 6.2, ankle: 2.3, spine: 15, neck: 2, upper: 7, fore: 6.6, shN: -3, shF: 4.5, hipN: -2.6, hipF: 2.6 };
export const BONES_W = { ...BONES, hipN: -1.5, hipF: 1.5 };          // the walk straddles one line
const ARM = BONES.upper + BONES.fore;

// ---- stamps (his letters, hand-pixelled) ----
// the head: the open steel cap with a short peak forward, a dark band; the face under it (the squire's eyes and rose mouth);
// the mail coif round the back of the head and under the chin. Last row = the chin (seated two rows over the chest's row).
const HEAD = [
  "...aaaaa.......",
  ".aamllwwaa.....",
  "admmmllwwmma...",
  "addmmmmmmmddaa.",
  "addddddddddmlwa",
  "admaSaaSaaaaa..",
  "admaSwiSia.....",
  "addasSSkka.....",
  "aadassSoSa.....",
  ".adaasssa......",
];
const HEAD_BL = HEAD.map((r, j) => (j === 6 ? "admaSSSSSa....." : r));
const HEAD_AX = 5;
// the aventail (mail cape) over the shoulders, anchored on the chest point C (row 1 = C)
const AVENT = [
  "...aaddmmmdaa...",
  ".aadmmllmmmmdda.",
  "admmllmmmmmmmdda",
  "admllmmmmmmmddda",
  "addmmmmmmmmmddda",
  ".aaaaaaaaaaaaaa.",
];
// the tabard, ARMLESS: its top on the chest (rows C+3 .. C+8), the rest and the belt on the hips (P-8 .. P-3), the skirt
// below the belt (P-2 .. P+3) whose hem (the last three rows) swings a beat behind
const TORSO_UP = [
  "aBcBBBBBBbba",
  "aBccBBBBBbba",
  "aBcBBBBBBbba",
  "aBBBBBBBBbba",
  "aBBBBBBBbbba",
  "aBBBBBBBbbba",
];
const TORSO_LO = [
  "aBBBBBBBbbba",
  "aBBBBBBBbbba",
  "aBBBBBBbbbba",
  "aaaaaaaaaaaa",
  "anNNNgGNNNna",
  "aaaaaaaaaaaa",
];
const SKIRT = [
  ".aBcBBBBBbbba.",
  ".aBBBBBBBbbba.",
  "aBBBBBBBbbbbba",
  "aBBBBBBbbbbbba",
  "agGGGGGGGGGgga",
  "aaaaaaaaaaaaaa",
];
// the side boot (toe forward) and its toe-off
// the fist closed round the haft (5 x 4: the haft's line shows through it as the grip)
const FIST = [".aaa.", "aSkSa", "asSsa", ".aaa."], FIST_B = [".aaa.", "asSsa", "assSa", ".aaa."];
// toward us the fingers wrap the haft: wider than it, so a knuckle of skin shows each side of the wood drawn over them
const FIST_W = [".aaaaa.", "aSkSkSa", "asSsSsa", ".aaaaa."];
const FOOT = ["aNnnna.", "aNnnnna", "aaaaaaa"], FOOT_TOE = ["aNna...", ".aNnna.", "..annna", "...aaaa"];

// ---- the halberd (the game's own drawing, fig-halberdier.js, scaled by K): an ash haft, a steel socket, the axe blade
// toward the foe (one solid pale crescent), a SHORT back hook set low under it, a spike; Hale's red tassel at the collar.
// p.ha = the haft's angle (0 upright, PI/2 level and pointing ahead), hg = how far up from the butt the near hand holds it.
const SHAFT = 52, SPIKE = 5;
const axes = (ha) => ({ u: [Math.sin(ha), -Math.cos(ha)], v: [Math.cos(ha), Math.sin(ha)] });
export const halberdOf = (hand, ha, hg) => {
  const { u, v } = axes(ha), butt = [hand[0] - u[0] * hg, hand[1] - u[1] * hg], top = [butt[0] + u[0] * SHAFT, butt[1] + u[1] * SHAFT];
  return { u, v, butt, top, tip: [top[0] + u[0] * SPIKE, top[1] + u[1] * SPIKE] };
};
const BLADE = { d: "m", b: "l", l: "l" }, IRON = { d: "d", b: "m", l: "l" };
// vs: which side the blade is on (+1 = v; the views pass the outboard side)
const halberd = (sh, H, z, o = {}) => {
  const { u, v, butt, top, tip } = H, vs = o.vs ?? 1, kb = o.kb ?? 1;
  const at = (a, b) => [top[0] + u[0] * a + v[0] * b * vs * (b > 0 ? kb : 1), top[1] + u[1] * a + v[1] * b * vs * (b > 0 ? kb : 1)];
  sh.tube([butt, at(-8.5, 0)], 1.6, o.wood ?? WOOD, z, { lit: () => true, tone: (i, j, ch) => (ch === "n" ? "N" : ch) });   // the haft: line, wood, line
  sh.tube([butt, [butt[0] + u[0] * 1.4, butt[1] + u[1] * 1.4]], 1.6, IRON, z + 0.01, { lit: () => true });  // the butt's ferrule
  sh.poly([at(-8.6, -0.5), at(-9.6, -3.4), at(-7.2, -0.5)], IRON, z + 0.04);                                // the short hook, low, behind
  sh.poly([at(-6.8, 0.5), at(-9.4, 1.4), at(-11.8, 3.0), at(-11.4, 5.8), at(-8.8, 8.0), at(-4.8, 8.4), at(-1.6, 7.0), at(0.4, 4.4), at(-0.8, 2.4), at(-2.8, 1.2), at(-3.6, 0.5)], BLADE, z + 0.05);   // the axe blade: a crescent, its horns up and down
  if (kb > 0.6) sh.line(at(-8.4, 6.0), at(-2.8, 5.6), "w", z + 0.055);                                      // its edge in the light
  sh.tube([at(-9, 0), at(0, 0)], [1.4, 1.4], IRON, z + 0.06, { lit: () => true });                         // the socket
  sh.tube([at(0, 0), at(SPIKE * 0.6, 0), [tip[0], tip[1]]], [1.6, 1.3, 0.5], BLADE, z + 0.065, { lit: () => true });   // the spike
  const w = cl(o.tw ?? 0, -2, 2), t0 = at(-9.4, -1.2), t1 = [t0[0] + w * 0.5 - 0.4, t0[1] + 2.6], t2 = [t0[0] + w - 0.3, t0[1] + 5];
  sh.tube([t0, t1, t2], [1.2, 1.5, 1.0], "rRP", z + 0.08, { lit: () => true });                                                // the red tassel
};

// ---- a leg: grey hose to the knee and down the shin, the calf boot over the lower shin, the foot
const leg = (sh, h, k, an, z, foot) => {
  sh.tube([h, k, [an[0], an[1] - 2.2]], [2.6, 2.3, 2.1], HOSE, z, { body: "hose", weld: true });
  const mid = [k[0] * 0.42 + an[0] * 0.58, k[1] * 0.42 + an[1] * 0.58];
  sh.tube([mid, [an[0], an[1] - 0.4]], [2.3, 2.3], BOOT, z + 0.1, { lit: () => false });
  if (foot === "toe") sh.stamp(FOOT_TOE, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 3 });
  else sh.stamp(FOOT, an[0], an[1] + BONES.ankle, z + 0.2, { ax: 2, ay: 2 });
};

// the thrust's smear: a pale wedge trailing the blade on the frames the point goes home (the game's fx, ph 0.46 - 0.54)
const smear = (sh, H) => {
  const { u, v, top } = H, at = (a, b) => [top[0] + u[0] * a + v[0] * b, top[1] + u[1] * a + v[1] * b];
  sh.poly([at(-10, 5), at(-23, 3), at(-10.5, 1.4)], { d: "y", b: "y", l: "y" }, 4.6, { noLine: true });
  sh.poly([at(-10, 4.3), at(-19, 3), at(-10.5, 2.2)], { d: "x", b: "x", l: "x" }, 4.65, { noLine: true });
};

// ---- the side view (facing right) ----
export const drawSide = (sh, F, o = {}) => {
  const { sk, lag1, lag2, ph } = F, { p, P, C, N, sN, sF, eN, eF, hdN, hdF, hN, hF, kN, kF, anN, anF } = sk;
  const vx = cl(C[0] - lag1.C[0], -2.5, 2.5), vx2 = cl(lag1.C[0] - lag2.C[0], -2.5, 2.5);
  const lean = p.lean || 0, twist = p.twist || 0, br = p.breath || 0, two = (p.two || 0) > 0.6;
  const ch = [C[0] + lean * 3 + twist * 0.4, C[1] - br];
  // planted (the idle): the butt on the flags whatever the breath and the straight knee did to the fist's height
  const H = halberdOf(hdN, p.ha ?? 0, p.plant > 0.99 ? (-hdN[1] - 0.3) / Math.cos(p.ha ?? 0) : p.hg ?? 22);
  // the far arm, mail, behind the tabard; its fist at the hip, or on the haft (two hands)
  sh.tube([[sF[0], sF[1] + 0.6], eF, hdF], [2.2, 2.1, 1.9], MAIL, 1, { body: "armF", weld: true });
  // legs
  const toe = (an, h, lift) => (o.walk && lift > 0.7 && an[0] < h[0] - 1.5) ? "toe" : "flat";
  leg(sh, hF, kF, anF, 2, toe(anF, hF, p.fF[1]));
  leg(sh, hN, kN, anN, 3, toe(anN, hN, p.fN[1]));
  // the tabard: skirt (its hem a beat behind) and lower half on the hips, the top on the chest, the aventail over it
  const hem = Math.round(cl(-vx * 0.9 - vx2 * 0.5 + (o.walk ? 0.6 * Math.sin(ph * TAU * 2 - 1.8) : 0), -1, 1));
  sh.stamp(SKIRT.slice(0, 3), P[0], P[1], 4, { ax: 6, ay: 2 });
  sh.stamp(SKIRT.slice(3), P[0] + hem, P[1], 4.02, { ax: 6, ay: -1 });
  sh.stamp(TORSO_LO, P[0], P[1], 4.1, { ax: 5, ay: 8 });
  // where the chest leads or trails the hips (the lunge, the wind-up) the cloth between them is one straight panel, never a step
  if (Math.abs(Math.round(sh.gx(ch[0])) - Math.round(sh.gx(P[0]))) >= 1) {
    const L = (y) => Math.min(ch[0], P[0]) - 5.5, Rr = (y) => Math.max(ch[0], P[0]) + 6.5;
    sh.poly([[ch[0] - 5.5, ch[1] + 4], [ch[0] + 6.5, ch[1] + 4], [P[0] + 6.5, P[1] - 4.5], [P[0] - 5.5, P[1] - 4.5]], "bBB", 4.15, { body: "tabard" });
  }
  sh.stamp(TORSO_UP, ch[0], ch[1], 4.2, { ax: 5, ay: -3 });
  sh.stamp(AVENT, ch[0], ch[1], 4.4, { ax: 7, ay: 1 });
  // the head: seated on the aventail (the chin two rows above the chest's row), leading with the lean
  const cRow = Math.round(sh.gy(ch[1]) - 0.0001), hx = ch[0] + lean * 3 + (p.hx || 0) * 0.6;
  const head = p.blink ? HEAD_BL : HEAD;
  sh.stamp(head, hx, cRow - 2 - sh.gy(0), 6, { ax: HEAD_AX, ay: head.length - 1 });
  // the halberd: under the head (never across the face), over the trunk; the tassel trails the hand two beats
  const tw = (p.tasw || 0) - ((hdN[0] - lag1.hdN[0]) * 1.4 + (lag1.hdN[0] - lag2.hdN[0]) * 1.2);
  halberd(sh, H, 5.5, { tw });
  if (o.smear && ph > 0.44 && ph < 0.56) smear(sh, H);
  if (two) sh.stamp(FIST, hdF[0], hdF[1], 7.3, { ax: 2, ay: 1 });
  else sh.tube([hdF, [hdF[0] + 0.01, hdF[1]]], 1.6, SKIN, 1.1);
  // the near arm over it all: ONE mail sleeve from under the aventail to the fist on the haft
  // the shoulder AT REST: the sleeve's root dropped under the aventail's edge, so it never rides up by the neck (a shrug)
  const sNb = [sN[0] + 0.6, sN[1] - br + 3];
  sh.tube([sNb, eN, hdN], [2.1, 2.2, 2.0], MAIL, 8, { body: "armN", weld: true });
  sh.stamp(FIST, hdN[0], hdN[1], 8.2, { ax: 2, ay: 1 });
  return sk;
};

// ---- poses (the game's hold(): the near hand where the pose says, the haft from it; the far hand onto the haft) ----
const aim = (s, t, flip = 0) => { const dx = t[0] - s[0], dy = t[1] - s[1]; return [Math.atan2(dx, dy), cl(Math.hypot(dx, dy) / ARM, 0.25, 0.97), flip]; };
const mixA = (a, b, t) => [R.lerp(a[0], b[0], t), R.lerp(a[1], b[1], t), t < 0.5 ? a[2] : b[2]];
const bump = (ph, a, b) => (ph <= a || ph >= b ? 0 : Math.sin(((ph - a) / (b - a)) * Math.PI));
const hold = (b, B = BONES) => {
  const p = { ...b }, s = R.solve(p, B), free = b.aF || [0.14, 0.95, 0];
  p.aN = aim(s.sN, b.n);
  if ((b.two || 0) > 0) { const { u } = axes(b.ha ?? 0), d = b.fd ?? 10.5; p.aF = mixA(free, aim(s.sF, [b.n[0] + u[0] * d, b.n[1] + u[1] * d]), cl(b.two, 0, 1)); }
  else p.aF = free;
  return p;
};
// the stance and the rest hold, in this build: the fist low on the belly, the upper arm hanging, the shoulder at rest, the butt on the flags
const STAND = { fN: [-3.2, 0], fF: [3, 0] };
const N_REST = [7.5, -20.5];
const REST = { ...STAND, n: N_REST, ha: 0, hg: 20.2, plant: 1, two: 0, fd: 10.5, twist: 0.6, rx: 0, lean: 0, drop: 0, hx: 0 };

// the idle: 4 frames, 1600 ms: F0 still, F1 the tassel sways a pixel, F2 the breath (shoulders, aventail and head up 1),
// F3 breath + sway + a blink. The fist stays on the planted haft.
const IDLE_KEYS = [{ breath: 0, tasw: 0, blink: 0 }, { breath: 0, tasw: 1.2, blink: 0 }, { breath: 1, tasw: 0, blink: 0 }, { breath: 1, tasw: 1.2, blink: 1 }];
const idlePose = (ph) => { const k = IDLE_KEYS[Math.min(3, Math.floor(ph * 4 + 1e-6))]; return { ...KIT.standTall(hold(REST), 176, BONES), ...k }; };
const IDLE0 = idlePose(0);

// the walk: the game's (walkPose stride 6, lift 3, swing 0.4, bob 1.2), the halberd upright a hand off the flags, the far
// arm swinging; scaled by K, straddling one line, the standing knee straight
const walkPoseW = (ph) => {
  const w = R.walkPose(ph, { stride: 6 * K, lift: 3 * K, swing: 0.4, bob: 1.2 * K, lean: 0.05 }), a = Math.cos(ph * TAU);
  const spread = { ...w, fN: [w.fN[0] + BONES_W.hipN * 0.85, w.fN[1]], fF: [w.fF[0] + BONES_W.hipF * 0.85, w.fF[1]] };
  const q = straightWalk({ ...spread, twist: 0.5 + w.twist * 0.4 }, BONES_W);
  return hold({ ...q, n: [N_REST[0] - 0.4, N_REST[1] - 0.4 + (q.drop || 0)], ha: 0.035 * a, hg: 17.9, aF: w.aF }, BONES_W);
};
// the thrust: the game's seven keys, every length times K; tipped down into both hands, drawn back level, driven home off
// the front foot (hit 0.5), held a beat, back up to the shoulder
const kk = (q) => ({ ...q, plant: 0, n: [q.n[0] * K, q.n[1] * K], hg: q.hg * K, fd: q.fd * K, rx: q.rx * K, drop: q.drop * K, ...(q.fF ? { fF: [3 + (q.fF[0] - 3.2) * K, 0] } : {}) });
const TK = [
  { t: 0, p: REST },
  { t: 0.2, e: "io", p: kk({ n: [3, -27], ha: 1.0, hg: 24, two: 1, fd: 13, rx: -1, lean: -0.05, twist: 0.2, drop: 0.2 }) },
  { t: 0.4, e: "out", p: kk({ n: [-4, -27.5], ha: 1.5, hg: 24, two: 1, fd: 13.5, rx: -2.4, lean: -0.1, twist: -0.6, drop: 0.6, fF: [3.2, 0] }) },
  { t: 0.5, e: "in3", p: kk({ n: [9.5, -28.5], ha: 1.58, hg: 16, two: 1, fd: 11, rx: 3.2, lean: 0.2, twist: 0.9, drop: 1.4, hx: 0.5, fF: [7.4, 0] }) },
  { t: 0.62, e: "out", p: kk({ n: [10.5, -28.2], ha: 1.6, hg: 16, two: 1, fd: 11, rx: 3.6, lean: 0.21, twist: 0.9, drop: 1.5, hx: 0.5, fF: [7.4, 0] }) },
  { t: 0.82, e: "io", p: kk({ n: [5, -29], ha: 0.9, hg: 26, two: 1, fd: 12, rx: 0.6, lean: 0.03, twist: 0.4, drop: 0.3, fF: [3.6, 0] }) },
  { t: 1, e: "io", p: REST },
];
const thrustPose = (ph) => {
  const k = { ...STAND, ...R.sampleKeys(TK, ph) };
  k.fF = [k.fF[0], 2.2 * K * bump(ph, 0.41, 0.5) + 1.6 * K * bump(ph, 0.64, 0.82)];
  // blended in from the idle's own stance and back out to it (the idle stands tall), so the clips chain with no pop
  return KIT.fromIdle(IDLE0, hold(k), ph, { k: 0.2, k1: 0.18 });
};
export const SIDE = {
  idle: { n: 4, ms: 1600, loop: true, lag: 0.1, pose: idlePose },
  walk: { ...GAME.walk, pose: walkPoseW },
  thrust: { ...GAME.thrust, pose: thrustPose },
};

const out = {}; export const PROBLEMS = [];
for (const [name, clip, w, ox, h, B] of [["idle", SIDE.idle, 34, 14, 62, BONES], ["walk", SIDE.walk, 40, 17, 62, BONES_W], ["thrust", SIDE.thrust, 84, 26, 62, BONES]]) {
  const b = bake({ w, h, ox, clip, bones: B, name, draw: (sh, F) => drawSide(sh, F, { walk: name === "walk", smear: name === "thrust", name }) });
  out[name] = { ms: b.ms, frames: b.frames }; PROBLEMS.push(...b.problems);
}
// ---- the views (toward us s = +1, away s = -1), as fig-halberdier-views.js builds them from the side walk. His RIGHT hand
// carries the halberd: screen LEFT toward us, screen RIGHT away (rs). The haft stands upright at his side, the axe blade
// OUTBOARD (seen flat toward us; from behind it runs away from us, mostly hidden behind the haft), the butt a hand off the flags.
// The cap FACE-ON: its peak a lit lip across the brow, the coif down both cheeks, both eyes on us, the rose mouth
const HEAD_FR = [
  "....aaaaa....",
  "..aamlwwmaa..",
  ".admllwwmmda.",
  "admmmllmmmdda",
  "addddddddddda",
  "almmmmmmmmmda",
  "aaaaaaaaaaaaa",
  "admaaaSaaamda",
  "admawiSwiamda",
  "addaSSkSSadda",
  "addasSoSsadda",
  ".adaasssaada.",
];
const HEAD_FR_BL = HEAD_FR.map((r, j) => (j === 8 ? "admaSSSSSamda" : r));
// the cap and the coif from BEHIND
const HEAD_BK = [
  "....aaaaa....",
  "..aamllwmaa..",
  ".admllwmmmda.",
  "admmllmmmmdda",
  "addddddddddda",
  "admmmmmmmmdda",
  "admmmmmmmmdda",
  "addmmmmmmddda",
  "addmmmmmmddda",
  "addmmmmmdddda",
  ".addmmmmddda.",
  ".aadddddddaa.",
];
const AVENT_V = [
  "....aaaaaaaa....",
  "..aadmmmmmmdaa..",
  ".admllmmmmmmdda.",
  "admllmmmmmmmddda",
  "admmmmmmmmmmddda",
  ".aaaaaaaaaaaaaa.",
];
// the tabard end on (rows C+3 .. P-3): navy lit upper left, the belt (the gold buckle toward us only)
const CHEST_V = (front) => [
  "aBcBBBBBBbba",
  "aBccBBBBBbba",
  "aBcBBBBBBbba",
  "aBBBBBBBBbba",
  "aBBBBBBBbbba",
  "aBBBBBBBbbba",
  "aBBBBBBBbbba",
  "aBBBBBBbbbba",
  "aaaaaaaaaaaa",
  front ? "anNNNgGNNNna" : "anNNNNNNNNna",
  "aaaaaaaaaaaa",
];
const SKIRT_V = ["aBcBBBBBBbbbba", "aBBBBBBBBbbbba", "aBBBBBBBbbbbba", "aBBBBBBbbbbbba", "agGGGGGGGGGgga", "aaaaaaaaaaaaaa"];
const { down: FOOT_V, up: FOOT_VU } = KIT.endOnFoot("boot", { b: "n", l: "N", d: "q" });
const HEEL = [".aqqqa.", "aqnnnqa", "aqnnnqa", "aaaaaaa"], HEEL_U = [".aqqqa.", "aqnnnqa", ".aaaaa."];
const CALM = KIT.makeCalm(KIT.bobMean(SIDE.walk, BONES_W), 0.7);
const drawView = (sh, F0, s) => {
  sh.gy = (y) => sh.h - 3.5 + y;
  const F = CALM(F0), V = viewPose(F, BONES_W, s, { sway: 0.4, hipW: 2.6, shW: 5.6, armSwing: 2 });
  KIT.liftLegs(V);
  const { sk, ph } = F, { P, C, p } = sk, front = s > 0, rs = V.rs;
  const by = Math.round(P[1]) - P[1], sx = V.sx, hipY = P[1] + by, chY = C[1] + by;
  const sw = (q) => 0.5 * Math.sin(q * TAU), vx = cl((sw(ph) - sw(ph - 0.08)) * 2, -2.5, 2.5);
  // toward us the haft passes IN FRONT of the fist (fingers showing either side); away, the fist covers the haft
  const Z = front ? { legs: 3, skirt: 4, chest: 4.1, armF: 4.3, avent: 4.5, head: 6, armN: 6.2, fistN: 6.3, halb: 6.5 }
                  : { halb: 1, fistN: 4.35, legs: 3, skirt: 4, chest: 4.1, armF: 4.3, armN: 4.3, avent: 4.5, head: 5 };
  // legs (THE FEET RULE: each foot snapped to a whole column first, the boot centred on it)
  for (const l of V.legs) l.foot = [Math.round(sh.gx(l.foot[0])) - sh.ox, l.foot[1]];
  for (const l of [...V.legs].sort((a, b) => (front ? a.fwd - b.fwd : b.fwd - a.fwd))) {
    const z = Z.legs + (front ? (l.fwd > 0 ? 0.5 : 0) : (l.fwd > 0 ? 0 : 0.5)) - 1, up = l.lift > 0.8, an = [l.foot[0], l.foot[1] + BONES.ankle - (up ? 2.2 : 3.2)];
    sh.tube([l.hip, l.knee, [an[0], an[1] - 1.4]], [2.6, 2.4, 2.2], HOSE, z, { body: "hose", weld: true });
    sh.tube([[l.knee[0] * 0.4 + an[0] * 0.6, l.knee[1] * 0.4 + an[1] * 0.6], an], [2.4, 2.4], BOOT, z + 0.1, { lit: () => false });
    sh.stamp(front ? (up ? FOOT_VU : FOOT_V) : (up ? HEEL_U : HEEL), l.foot[0], l.foot[1] + BONES.ankle, z + 0.2, { ax: 3, ay: up ? 2 : 3 });
  }
  // the tabard: skirt on the hips (the hem a beat behind the sway), the rest on the chest; the aventail over the shoulders
  const hem = Math.round(cl(-vx * 1.2 + 0.6 * Math.sin(ph * TAU - 0.8), -1, 1));
  sh.stamp(SKIRT_V.slice(0, 3), sx, hipY, Z.skirt, { ax: 6, ay: 2 });
  sh.stamp(SKIRT_V.slice(3), sx + hem, hipY, Z.skirt + 0.02, { ax: 6, ay: -1 });
  sh.stamp(CHEST_V(front), sx, chY, Z.chest, { ax: 5, ay: -3 });
  // the far arm swings free in its mail sleeve, its fist at the hip
  const fA = V.arms.find((a) => !a.near);
  sh.tube([[fA.sh[0], fA.sh[1] + 0.4], fA.el, fA.hd], [2.3, 2.2, 2.0], MAIL, Z.armF, { body: "armF", weld: true });
  sh.stamp(front ? FIST : FIST_B, fA.hd[0], fA.hd[1] + 1, Z.armF + 0.05, { ax: 2, ay: 1 });
  // the near arm hangs from the shoulder to the fist on the haft at his side; the halberd upright, its blade outboard
  const bx = sx * 0.8, shN = [bx + rs * 5.2, chY + 0.8], el = [bx + rs * 6.8, chY + 5.4], hd = [bx + rs * 7.4, chY + 10];
  const H = halberdOf(hd, 0, 17.6);
  halberd(sh, H, Z.halb, { vs: rs, kb: front ? 1 : 0.4, tw: rs * cl((sw(ph - 0.1) - sw(ph - 0.25)) * 3, -2, 2) });
  sh.tube([shN, el, hd], [2.4, 2.3, 2.1], MAIL, Z.armN, { body: "armN", weld: true });
  sh.stamp(front ? FIST_W : FIST_B, hd[0], hd[1], Z.fistN, { ax: front ? 3 : 2, ay: 1 });
  sh.stamp(AVENT_V, bx, chY, Z.avent, { ax: 7, ay: 1 });
  // the head, seated on the aventail (its chin two rows above the chest's row)
  const cRow = Math.round(sh.gy(chY) - 0.0001), hdS = front ? (p.blink ? HEAD_FR_BL : HEAD_FR) : HEAD_BK;
  sh.stamp(hdS, V.N[0], cRow - 2 - sh.gy(0), Z.head, { ax: 6, ay: hdS.length - 1 });
  return V;
};
for (const [name, s] of [["front", 1], ["back", -1]]) {
  const b = bake({ w: 36, h: 62, ox: 17.5, clip: SIDE.walk, bones: BONES_W, name, check: null, draw: (sh, F) => { const V = drawView(sh, F, s); for (const m of checkView(V)) PROBLEMS.push(`${name} ph ${F.ph.toFixed(2)}: ${m}`); } });
  out[name] = { ms: b.ms, frames: b.frames };
}
export const CLIPS = { idle: out.idle, walk: out.walk, front: out.front, back: out.back, thrust: out.thrust };
// the checker (scripts/hero-rig-check.mjs) asks every hero file for an "attack"; this figure's attack is the game's own clip
// name, "thrust" (the brief). Listed under both names for the checker, hidden from anything that lists the clips.
Object.defineProperty(CLIPS, "attack", { value: CLIPS.thrust, enumerable: false });
