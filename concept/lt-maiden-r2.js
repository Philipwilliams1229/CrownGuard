// ============ CONCEPT: the Shield-maiden on her white bear, option C, "the frost-singer", ROUND 2 (the bear's joints) ============
// Round 2 (lieutenants-r1.md "Round 2"): every leg re-solved as a BEAR's, not a wolf's: the foreleg's elbow folds BACK
// under the chest and the forearm stands as a pillar, the hind leg's knee folds FORWARD into the flank and the shin
// drops to a flat heel (plantigrade); thicker welded tubes whose roots fade into the barrel, the shoulder and haunch
// welded on, flat paws that follow the shin, a skull welded into the neck under the head grid.
// (lieutenants-r1.md "Fix pass": the far-hand sword and arm go BEHIND the bear's neck and head, the shield stays
// over the rider, the song has 2-px motes and three short breath puffs, the cloak a step deeper.)
// (art/briefs/lieutenants-r1.md; began as a whole copy of src/render/pix/fig-wolfrider.js, the
// wolf under it replaced by a new bear body on beast.js.)
// The Rime Jarl's second: a great white bear, about 1.6x the dire wolf, in a MAIL barding hemmed
// in white fur with a fringe of icicles, an iron brow plate set with one of the Jarl's ice stones,
// a teal saddle cloth (the mammoth's). On it a woman at a soldier's size: a steel helm with two
// white wings, a white-blond braid (the Jarl's hair), a frost-blue cloak with a white fur collar,
// a mail byrnie, a round shield rimed white with a glowing ice boss and icicles off its rim, a
// rimed sword in the far hand (the Jarl's rimed axe, echoed).
// Clips: idle and walk (the bear's heavy four-beat walk, the head low and swinging), attack (the
// bear sits back, REARS and roars, swipes the near paw down as she chops), special (the FROST
// SONG: the bear plants and lowers its head, she rises in the saddle, head back, shield and sword
// thrown wide, and sings: frost breath, a cold shimmer round her, the ice stones blazing).
// Variant "loose": the riderless bear (barding and saddle stay on).
import { mat, flat } from "../src/render/pix/pix.js";
import { HUMAN, sampleKeys, ik } from "../src/render/pix/rig.js";
import { QUAD, beastFrames, solveBeast, tailPts, walkGait, legChain } from "../src/render/pix/beast.js";

// the bear
const BEAR = mat("#ece9e0", { contrast: 1.2 }), BEARD = mat("#cfd2d0", { contrast: 1.1 }), CLAW = flat("#2e2a32"), NOSE = flat("#2a2430"), MOUTH = flat("#4a1c28"), TONGUE = flat("#c0505c"), BONE = mat("#ece0c4");
const BEYE = flat("#1e1620");
// its trappings
const MAIL = mat("#8a929c", { contrast: 1.25 }), MAIL_D = mat("#5a626e"), MAIL_M = mat("#6c7480"), FURW = mat("#f4f2ec"), IRON = mat("#7e8692", { contrast: 1.3 }), IRON_D = mat("#4e5560");
const TEAL = mat("#2f5a58", { contrast: 1.15 }), LEATHER = mat("#4a3426"), BRASS = mat("#c8a040", { contrast: 1.2 });
const ICEM = mat("#a8dcf2", { contrast: 1.3 }), ICE = flat("#9ad8f2", { emis: true, line: "#3a86b0" }), ICEHOT = flat("#f4fcff", { emis: true, line: "#9ad8f2" }), RIME = flat("#f4fcff");
// the rider
const SKIN = mat("#e8b896"), BLOND = mat("#ece2c4"), STEEL = mat("#d8e4ec", { contrast: 1.3 }), HELM = mat("#77828f", { contrast: 1.35 }), FEATHER = mat("#f6f4ee");
const CLOAK = mat("#5a8ab8", { contrast: 1.15 }), CLOAK_D = mat("#4a7ea8"), SHIELD = mat("#8fbcd8", { contrast: 1.1 }), WOOL = mat("#4a5a60");
const EYE = flat("#2a3a48"), LIP = flat("#a8504a"), SMEAR = flat("#f4fcff", { emis: true, line: "#9ad8f2" }), SMEAR2 = flat("#bfe6f6", { emis: true, line: "#7ab8d8" });
const BREATH = flat("#eaf6ff", { emis: true, line: "#b8d8ec" }), BREATH2 = flat("#c8e4f4", { emis: true, line: "#9ac8e0" });

// The bear's head, facing +x: a long roman-nosed skull (F, f its shade), a small dark eye (E),
// the muzzle lit along its top (L), pale under the jaw (p), a black nose (N), the mouth's line (M).
const BHEAD = [
  "....FFFFFF..........",
  "..FFFFFFFFFF........",
  ".FFFFFFFFFFFFF......",
  "FFFFFFFFFFFFFFFF....",
  "FFFFFFFFFEFFFFFFFF..",
  "FFFFFFFFFFFFLLLLLNN.",
  "fFFFFFFFFFFFFFFFFNN.",
  "ffFFFFFFFFFFFMMMMM..",
  ".ffFFFFFFpppppppp...",
  "..fffFFpppppp.......",
  "...ffffp............",
];
const swap = (rows, map) => { const out = rows.map((r, i) => map[i] ?? r); for (const k of Object.keys(map)) if (+k >= rows.length) out[+k] = map[k]; return out; };
// the roar: the lower jaw dropped off the fangs, the tongue in the dark
const BROAR = swap(BHEAD, {
  6: "fFFFFFFFFFFFFFFFFNN.", 7: "ffFFFFFFFFFFTMTMTT..", 8: ".ffFFFFFFMMMMMMM....", 9: "..fffFFpMMRRRRM.....",
  10: "...ffffppMTRTMp.....", 11: "......pppppppp......", 12: "........ppppp.......",
});
// a low growl: the lip lifted
const BGROWL = swap(BHEAD, { 7: "ffFFFFFFFFFFTMTMTM..", 8: ".ffFFFFFFpppMMMMp..." });
const BBLINK = swap(BHEAD, { 4: "FFFFFFFFFfFFFFFFFF.." });
const BLEG = { F: { m: BEAR }, f: { m: BEAR, bias: -1 }, p: { m: BEARD }, L: { m: BEAR, fix: 4 }, E: { m: BEYE }, N: { m: NOSE }, M: { m: MOUTH }, T: { m: BONE, fix: 4 }, R: { m: TONGUE } };
const BEAR_EAR = [".RR.", "RdRR", "RRRR"];
const EARLEG = { R: { m: BEAR }, d: { m: BEARD, fix: 0 } }, EARLEG_F = { R: { m: BEAR, bias: -1 }, d: { m: BEARD, fix: 0 } };

// The rider's head, facing +x a quarter turned: the steel helm (H, h shaded) with a brass brow
// band (B), the white-blond hair at the nape (Y), the face (S, s shadowed, N the nose), a brow
// (b) over a blue-grey eye (E, e shut), the lips (M).
const HEAD = [
  "....HHHHHH....",
  "..HHHHHHHHHH..",
  ".hHHHHHHHHHHH.",
  ".hHHHHHHHHHHH.",
  ".hBBBBBBBBBBBB",
  ".YYhsSbbSSbbS.",
  ".YYYsSSESSSEN.",
  ".YYYsSSSSSSSSN",
  "..YYsSSSSSSSS.",
  "..YYYsSSMMSS..",
  "...YY..SSSS...",
];
const BLINK = swap(HEAD, { 6: ".YYYsSSeSSSeN." });
// singing: the eyes shut, the mouth open and round
const SING = swap(HEAD, { 6: ".YYYsSSeSSSeN.", 8: "..YYsSSSOOSSS.", 9: "..YYYsSOOOOS..", 10: "...YY..SOOS..." });
const SHOUT = swap(HEAD, { 9: "..YYYsSOOOSS.." });
const LEG = { H: { m: HELM }, h: { m: HELM, bias: -1 }, B: { m: BRASS, fix: 3 }, Y: { m: BLOND }, S: { m: SKIN }, s: { m: SKIN, bias: -1 }, N: { m: SKIN, bias: 1 },
  b: { m: BLOND, fix: 1 }, E: { m: EYE }, e: { m: SKIN, fix: 0 }, M: { m: LIP }, O: { m: MOUTH } };

export const BOX = { w: 100, h: 96, ox: 40, oy: 90 };
export const BONES = HUMAN;               // unused: the bear stands on beast.js's bones
// the bear's bones: about 1.6x the wolf's, shorter in the leg for its bulk, a stub of a tail
const Q = { ...QUAD, spine: 33, height: 35, sh: [2.5, 9], hip: [-3, 8], foreU: 12, foreL: 12.2, hindU: 12.6, hindL: 12.8, paw: 2.6,
  neckAt: [2, 4.5], neck: 11, tailAt: [-2, 4], tail: [2.6, 2], far: [2.6, -1.4], foreX: 1, hindX: -3 };
const R = { thigh: 6.2, shin: 5.6, spine: 7.6, upper: 5.2, fore: 5.2 };

// the sword is locked to the fist: the forearm's direction + GRIP + a small wrist
const GRIP = -0.85;
export const MUST = [["nearArm", "notOver", "eyes"]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const TAU = Math.PI * 2;

// A bear's leg. beast.js folds a leg as a wolf's (wrist forward, hock back); a bear stands on pillars, so the
// middle joint is solved again here from the same shoulder / hip and the same foot: the ELBOW back under the chest,
// the KNEE forward in the flank. One welded limb of the one body, its root faded into the barrel (weldRoot), the
// shoulder's muscle or the haunch welded on at the root, a broad flat paw that carries on from the shin.
const leg = (px, l, z, bias) => {
  const { j, a } = l, near = !l.far, U = l.fore ? Q.foreU : Q.hindU, L = l.fore ? Q.foreL : Q.hindL;
  const k = ik(j[0], j[1], a[0], a[1], U, L, l.fore ? 1 : -1).mid;
  const o = { bias, cast: 1, weld: near ? 5 : 0, weldRoot: near ? 7 : 0 };
  if (l.fore) {
    // the shoulder's mass first (under the tube, so the tube's root fades into it), then the arm and forearm
    if (near) px.ellipse(j[0] + 0.4, j[1] - 0.6, 7, 8, BEAR, z - 0.01, { bias, cast: 0, weld: 6 });
    px.limb([j, k, a], [6.6, 5.5, 4.4], BEAR, z, o);
  } else {
    if (near) px.ellipse(j[0] + 1.2, j[1] + 0.6, 8, 8.6, BEAR, z - 0.01, { bias, cast: 0, weld: 6 });
    px.limb([j, k, a], [8, 6, 4.5], BEAR, z, o);
  }
  // the paw: flat on the ground under the heel; in the air it hangs on from the shin, the toes a little forward
  const up = cl(l.lift / 4, 0, 1), sh = Math.atan2(a[1] - k[1], a[0] - k[0]), pa = 0.04 + up * cl(sh - 1.05, -0.2, 0.9);
  const tx = a[0] + Math.cos(pa) * 4.2, ty = a[1] + 0.3 + Math.sin(pa) * 4.2;
  px.limb([[a[0] - 1.2, a[1] + 0.2], [a[0] + Math.cos(pa) * 2.4, a[1] + 0.4 + Math.sin(pa) * 2.4], [tx, ty]], [3.4, 3.3, 2.7], BEAR, z, { bias, cast: 1, noSeam: true });
  // three claws off the toes
  const nx = -Math.sin(pa), ny = Math.cos(pa);
  for (const c of [-1.2, 0.4, 1.8]) px.dot(tx + Math.cos(pa) * 2.5 + nx * c * 0.2, ty + Math.sin(pa) * 2.5 + ny * (1.2 + c * 0.5), CLAW, z + 0.03, { noLine: true });
  return [tx, ty, pa];
};

// the icicles' lengths along the barding's hem, front to back: uneven on purpose
const ICIC = [3, 5.4, 2.6, 4.6, 3.2, 6, 2.4, 4.2, 5, 3, 5.6, 2.8, 4.4];

export const draw = (px, F, o = {}) => {
  const loose = o.variant === "loose";
  const { b, b1, b2 } = beastFrames(F, Q), p = b.p;
  const hx = Math.round(b.K[0]), hy = Math.round(b.K[1]);
  const wx = cl(b.W[0] - b1.W[0], -3, 3), wy = cl(b.W[1] - b1.W[1], -2, 2);
  const sing = p.rSing ?? 0;

  // ---- the bear: one body -------------------------------------------------------------------
  const BID = px.body(1);
  leg(px, b.FH, 1, -1);
  leg(px, b.FF, 1.2, -1);
  // a stub of a tail
  const t = tailPts(b, b1, b2);
  px.capsule(t[0][0], t[0][1], 2.6, t[2][0], t[2][1], 1.8, BEAR, 2.5);
  // the body: a great shoulder hump, a deep barrel, a heavy rump
  const sh = b.at(0.3, 0, 7.5), mid = b.at(0, 0, 8), hn = b.at(-0.36, 0, 7.6), hump = b.at(0.3, 0, 1.2);
  px.ellipse(sh[0], sh[1], 11.5, 11.8, BEAR, 4, { rot: b.ang(0.3) });
  px.capsule(sh[0], sh[1], 11, mid[0], mid[1] + 0.6, 10.6, BEAR, 4);
  px.capsule(mid[0], mid[1] + 0.6, 10.6, hn[0], hn[1], 10.4, BEAR, 4);
  px.ellipse(hump[0], hump[1], 8, 5.6, BEAR, 4, { rot: b.ang(0.3) });
  const rump = b.at(-0.5, -1.5, 8.6);
  px.ellipse(rump[0], rump[1], 8.2, 9.4, BEAR, 4);
  // the neck: thick, sloping down to the low head; the throat's long fur under it
  const n0 = b.at(0.47, 0, 6.4), n1 = [b.K[0] - 1, b.K[1] + 1.4];
  px.capsule(n0[0], n0[1], 9.6, n1[0], n1[1], 7, BEAR, 4.3);
  // the skull, welded into the neck: the head grid sits on it, so there is no step behind the ears or under the jaw
  px.ellipse(b.K[0] + 1.5, b.K[1] + 0.6, 7.4, 6, BEAR, 4.32, { weld: 4 });
  px.capsule(n0[0] + 3, n0[1] + 6.6, 4.4, n1[0] + 1, n1[1] + 4.4, 3.2, BEAR, 4.31, { bias: -1 });
  // the belly's shade
  for (let u = -0.34; u < 0.3; u += 0.03) { const q = b.at(u, 0, 17.4); px.tone(q[0], q[1], -1, BID); px.tone(q[0], q[1] - 1, -1, BID); }

  // the head: the grid casts on the neck, so it stands outside the body
  px.body(0);
  const grid = p.blink ? BBLINK : p.jaw > 0.8 ? BROAR : p.jaw > 0.4 ? BGROWL : BHEAD;
  px.part();
  px.stamp(BEAR_EAR, hx + 3, hy - 5, EARLEG_F, 5.5, { ax: 1, ay: 2 });
  px.part();
  px.stamp(grid, hx, hy, BLEG, 6, { ax: 5, ay: 5, ball: [9, 5, 11, 7], cast: 0 });
  px.part();
  px.stamp(BEAR_EAR, hx, hy - 4, EARLEG, 6.5, { ax: 1, ay: 2 });
  // the brow plate: iron, riveted, one of the Jarl's ice stones set in it
  px.part();
  px.poly([[hx + 1.6, hy - 5.4], [hx + 6.4, hy - 4], [hx + 9.4, hy - 2], [hx + 8.6, hy - 0.4], [hx + 4.4, hy - 1.6], [hx + 1.4, hy - 3]], IRON, 6.6, { round: 0.6, cast: 1 });
  px.dot(hx + 4.6, hy - 3.4, sing > 0.5 ? ICEHOT : ICE, 6.7, { noLine: true });
  px.dot(hx + 5.6, hy - 3.4, ICE, 6.7, { noLine: true });
  px.dot(hx + 7.8, hy - 1.6, IRON_D, 6.7, { noLine: true });

  // the near legs, in front
  px.body(1);
  leg(px, b.NH, 7, 0);
  const npaw = leg(px, b.NF, 7.2, 0);
  px.body(0);

  // ---- the barding: a mail blanket over back and flanks, a white fur hem, icicles off it -------
  const S0 = -0.47, S1 = 0.5, TOPD = -4.6, BOTD = 12.4, top = [], bot = [];
  for (let i = 0; i <= 10; i++) { const s = S0 + (S1 - S0) * (i / 10), hang = BOTD + 1.6 * Math.sin(Math.PI * (i / 10)); top.push(b.at(s, 0, TOPD - (s > 0.1 && s < 0.45 ? 1.6 : 0))); bot.unshift(b.at(s, 0, hang)); }
  px.part();
  px.poly([...top, ...bot], MAIL, 7.6, { round: 0.5, cast: 1 });
  // the rings, in staggered rows
  let row = 0;
  for (let d = -2.4; d < BOTD - 1; d += 2.6, row++) for (let s = S0 + 0.03 + (row % 2) * 0.035; s < S1 - 0.02; s += 0.07) { const q = b.at(s, 0, d); px.dot(q[0], q[1], MAIL_M, 7.62, { noLine: true }); }
  // the hem: a band of the clan's teal
  px.part();
  for (let i = 0; i < 10; i++) { const s0 = S0 + (S1 - S0) * (i / 10), s1 = S0 + (S1 - S0) * ((i + 1) / 10), h0 = BOTD + 1.6 * Math.sin(Math.PI * (i / 10)), h1 = BOTD + 1.6 * Math.sin(Math.PI * ((i + 1) / 10)); const a = b.at(s0, 0, h0), c = b.at(s1, 0, h1); px.capsule(a[0], a[1], 1.5, c[0], c[1], 1.5, TEAL, 7.64, { cast: 1 }); }
  // the icicles: they hang plumb and swing a beat late
  px.part();
  ICIC.forEach((len, i) => {
    const u = (i + 0.5) / ICIC.length, s = S0 + (S1 - S0) * u, q = b.at(s, 0, BOTD + 1.6 * Math.sin(Math.PI * u) + 1.4), q1 = b1.at(s, 0, BOTD + 1.6 * Math.sin(Math.PI * u) + 1.4);
    const sw = cl((q1[0] - q[0]) * 0.8, -1.6, 1.6), x = Math.round(q[0]), y = Math.round(q[1]);
    px.poly([[x - 1.1, y], [x + 1.1, y], [x + sw, y + len]], ICEM, 7.66, { fix: i % 3 ? 3 : 4, cast: 0 });
  });
  // the saddle: a teal cloth with a brass edge, a girth, a high cantle behind the seat
  const sd0 = b.at(0.3, 0, TOPD - 0.2), sd1 = b.at(0.02, 0, TOPD + 0.4), sd2 = b.at(-0.03, 0, 5), sd3 = b.at(0.31, 0, 5.4);
  px.part();
  px.poly([sd0, sd1, sd2, sd3], TEAL, 7.7, { round: 0.6, cast: 1 });
  px.line(sd2[0], sd2[1], sd3[0], sd3[1], BRASS, 7.72, { fix: 3 });
  const gi0 = b.at(0.17, 0, BOTD + 2), gi1 = b.at(0.17, 0, 19);
  px.line(gi0[0], gi0[1], gi1[0], gi1[1], LEATHER, 7.61, { fix: 1 });
  const ca = b.at(0.03, 0, TOPD + 0.2), ca1 = b.at(0.0, 0, TOPD - 3.2), po = b.at(0.29, 0, TOPD - 0.4), se = b.at(0.16, 0, TOPD - 0.6);
  px.capsule(ca[0], ca[1], 2.2, ca1[0], ca1[1], 1.6, LEATHER, 7.74, { cast: 1 });
  px.capsule(ca[0], ca[1], 2, se[0], se[1], 1.4, LEATHER, 7.74, { cast: 1 });
  px.capsule(se[0], se[1], 1.4, po[0], po[1] - 1, 1.6, LEATHER, 7.74, { cast: 1 });

  const out = { npaw, bearHead: [hx, hy], light: null };
  if (loose) return out;

  // ---- the rider --------------------------------------------------------------------------------
  // the seat: on the saddle, a beat behind the back. Air under her when it drops, pressed in when it rises.
  const SS = 0.16, SD = TOPD - 1.6;
  const s0 = b.at(SS, 0, SD), s1 = b1.at(SS, 0, SD), s2 = b2.at(SS, 0, SD);
  const late = s1[1] * 0.65 + s2[1] * 0.35, air = cl(s0[1] - late, 0, 2.2), press = cl(late - s0[1], 0, 1.8);
  const H = [s0[0], s0[1] - air - (p.rRise ?? 0)];
  const lean = (p.rLean ?? 0.2) + b.ang(SS) * 0.5 + press * 0.05 - air * 0.04, sp = R.spine - press * 0.5;
  const C = [H[0] + Math.sin(lean) * sp, H[1] - Math.cos(lean) * sp];
  const N = [C[0] + Math.sin(lean) * 1.4 + 1.2 + (p.rHx ?? 0), C[1] - 2 + (p.rHy ?? 0)];
  const tw = p.rTwist ?? 0, sN = [C[0] - 2.6 + tw * 1.4, C[1] + 0.9], sF = [C[0] + 2.6 - tw * 1.4, C[1] - 0.1];
  const nx = Math.round(N[0]), ny = Math.round(N[1]);
  const vx = cl((s0[0] - s1[0]) * 1.6, -2.4, 2.4), vy = cl(s0[1] - s1[1], -2, 2);

  // the far arm and the sword: a rimed blade, a brass guard, on the far side of her AND of the bear (behind its neck and head)
  const [ang, reach] = p.rArm ?? [1.0, 0.7], len = R.upper + R.fore;
  const fa = ik(sF[0], sF[1], sF[0] + Math.sin(ang) * reach * len, sF[1] + Math.cos(ang) * reach * len, R.upper, R.fore, 1);
  const hd = fa.end, fAng = Math.atan2(hd[1] - fa.mid[1], hd[0] - fa.mid[0]), la = fAng + GRIP + cl(p.wrist || 0, -0.5, 0.5), d = [Math.cos(la), Math.sin(la)], nn = [-d[1], d[0]];
  const at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
  px.part(); px.tag("weapon");
  px.poly([at(2, -1.5), at(15, -1.3), at(18.6, 0), at(15, 1.3), at(2, 1.5)], STEEL, 3.9, { cast: 1, fix: 3 });
  px.poly([at(2, 0.2), at(15.6, 0.2), at(15, 1.3), at(2, 1.5)], STEEL, 3.91, { fix: 4, noLine: true });
  px.line(...at(1.6, -2.8), ...at(1.6, 2.8), BRASS, 3.94, { fix: 3 });
  px.capsule(...at(-2.6), 0.9, ...at(1), 0.8, LEATHER, 3.89);
  px.dot(...at(-3.4), ICE, 3.95, { noLine: true });
  px.tag(null); px.part();
  px.limb([sF, fa.mid, fa.end], [1.9, 1.7, 1.6], MAIL, 3.96, { bias: -1 });
  px.ellipse(hd[0], hd[1], 1.7, 1.7, SKIN, 3.98, { bias: -1 });

  // the cloak: frost blue, off her shoulders, back over the cantle and down the bear's flank,
  // its hem a beat behind
  const cw = cl(-vx * 1.2, -2.6, 2.6) + (p.rCloak ?? 0), cy = cl(-vy * 0.8, -1.4, 1.4) - (p.rCloakY ?? 0);
  const K0 = [C[0] - 3.6, C[1] - 0.6], K1 = [C[0] + 1.6, C[1] - 1.2];
  px.part(); const cid = px._pid;
  px.poly([K1, K0, [H[0] - 6.4, H[1] - 3.4], [H[0] - 10.6 + cw * 0.5, H[1] + 2.4 + cy * 0.4], [H[0] - 14 + cw, H[1] + 9.6 + cy], [H[0] - 12.4 + cw, H[1] + 12.6 + cy], [H[0] - 9 + cw * 0.8, H[1] + 11.4 + cy],
    [H[0] - 6.6 + cw * 0.6, H[1] + 13 + cy], [H[0] - 3.6 + cw * 0.3, H[1] + 10.6], [H[0] - 2, H[1] + 2], [H[0] + 1, H[1] - 2]], CLOAK, 7.9, { round: 0.8, cast: 1 });
  px.toneLine(H[0] - 5, H[1] - 1, H[0] - 9 + cw * 0.6, H[1] + 10 + cy, -1, cid);
  px.toneLine(H[0] - 8.6, H[1] + 1, H[0] - 12 + cw * 0.9, H[1] + 10 + cy, 1, cid);
  // a rimed hem
  px.line(H[0] - 13.6 + cw, H[1] + 10.4 + cy, H[0] - 12.4 + cw, H[1] + 12.4 + cy, RIME, 7.92, { noLine: true });
  px.line(H[0] - 9 + cw * 0.8, H[1] + 11.2 + cy, H[0] - 6.8 + cw * 0.6, H[1] + 12.6 + cy, RIME, 7.92, { noLine: true });

  // the near leg: the knee forward on the bear's shoulder, the shin and a fur-topped boot down the flank
  const hp = [H[0] - 0.6, H[1] + 0.4], ft = [H[0] + 3.4 + (p.rKnee ?? 0), H[1] + 9.6];
  const lg = ik(hp[0], hp[1], ft[0], ft[1], R.thigh, R.shin, -1);
  px.part();
  px.capsule(hp[0], hp[1], 2.5, lg.mid[0], lg.mid[1], 2.1, WOOL, 8, { cast: 1, floor: 1 });
  px.capsule(lg.mid[0], lg.mid[1], 2, lg.end[0], lg.end[1] - 0.6, 1.6, LEATHER, 8, { cast: 1, floor: 1 });
  px.capsule(lg.end[0] - 0.4, lg.end[1] - 0.2, 1.7, lg.end[0] + 3, lg.end[1] + 0.8, 1.3, LEATHER, 8.02, { cast: 1, floor: 1 });
  px.line(lg.mid[0] - 1.8, lg.mid[1] + 1.8, lg.mid[0] + 1.8, lg.mid[1] + 2, FURW, 8.04, { fix: 3 });

  // the byrnie: mail to the hip, a belt, the cloak's white fur collar on the shoulders
  px.part(); const tab = px._pid;
  px.poly([[C[0] - 4.2, C[1] - 1.6], [C[0] + 3.8, C[1] - 1.4], [C[0] + 4.4, C[1] + 2.8], [H[0] + 4.2, H[1] - 1], [H[0] + 4.6, H[1] + 3.2], [H[0] + 1, H[1] + 4.4],
    [H[0] - 3.6, H[1] + 3.4], [H[0] - 4.6, H[1] - 2], [C[0] - 4.8, C[1] + 2.6]], MAIL, 8.5, { round: 0.9, cast: 1 });
  for (let yy = C[1] + 2.4; yy < H[1] + 3; yy += 2.2) for (let xx = -3; xx <= 3; xx += 2.6) px.dot(C[0] + xx + (H[0] - C[0]) * (yy - C[1]) / 9 + (((yy - C[1]) / 2.2 | 0) % 2 ? 1.2 : 0), yy, MAIL_D, 8.52, { noLine: true });
  px.poly([[H[0] - 4.6, H[1] - 2.6], [H[0] + 4.4, H[1] - 2.6], [H[0] + 4.5, H[1] - 1.1], [H[0] - 4.7, H[1] - 1.1]], LEATHER, 8.55, { round: 0.92, floor: 1 });
  px.part();
  px.poly([[C[0] - 5, C[1] - 2.2], [C[0] + 4, C[1] - 2], [C[0] + 4.6, C[1] + 0.8], [C[0] - 5.4, C[1] + 1.2]], FURW, 8.7, { round: 0.8, cast: 1 });
  for (const x of [-4.4, -1.8, 1, 3.4]) px.dot(C[0] + x, C[1] + 1.4, FURW, 8.7, { noLine: true });
  px.dot(C[0] + 2.6, C[1] - 0.2, sing > 0.5 ? ICEHOT : ICE, 8.72, { noLine: true });   // the cloak's ice brooch

  // the braid: white-blond, down her back, swinging a beat late
  const tuft = cl(-vx * 1.4, -2.4, 2.4), tv = cl(-vy * 1.0, -1.4, 1.4);
  px.part();
  px.limb([[nx - 4.4, ny - 2.6], [nx - 6.6 + tuft * 0.6, ny + 2.4 + tv * 0.4], [nx - 7.4 + tuft * 1.4, ny + 8 + tv]], [1.7, 1.5, 1], BLOND, 9.3, { cast: 1 });
  px.dot(nx - 7.4 + tuft * 1.4, ny + 7, BRASS, 9.32, { noLine: true });

  // the helm's wings: the far one a tone down behind the head, the near one over the temple
  const wing = (x, y, m, z, bias, sc = 1) => {
    const bk = tuft * 0.5 + (p.rWing ?? 0);
    const k = sc;
    px.poly([[x, y], [x + 1 * k, y - 2.5 * k], [x - 2 * k + bk * 0.4, y - 6.4 * k], [x - 6.4 * k + bk, y - 11 * k + tv * 0.5], [x - 6 * k + bk, y - 7.6 * k], [x - 9.4 * k + bk, y - 8.2 * k + tv * 0.4], [x - 7.6 * k + bk * 0.8, y - 5 * k],
      [x - 10 * k + bk * 0.8, y - 4.2 * k], [x - 6.6 * k + bk * 0.5, y - 2.2 * k], [x - 3 * k, y - 0.2]], m, z, { round: 0.4, cast: 1, bias });
  };
  px.part(); wing(nx + 2.6, ny - 7.6, FEATHER, 9.35, -1, 0.85);
  px.part();
  const hgrid = sing > 0.5 ? SING : (p.rRoar ?? 0) > 0.5 ? SHOUT : p.rBlink ? BLINK : HEAD;
  px.stamp(hgrid, nx, ny, LEG, 9.5, { ax: 7, ay: 9, cast: 2, ball: [8, 5.5, 8, 7] });
  px.dot(nx + 2, ny - 5, sing > 0.5 ? ICEHOT : ICE, 9.52, { noLine: true });        // the brow band's ice stone
  px.part(); wing(nx - 2.4, ny - 5.2, FEATHER, 9.6, 0);
  px.toneLine(nx - 5.4, ny - 8.4, nx - 8.4, ny - 12.6, -1, px._pid); px.toneLine(nx - 6.6, ny - 6.8, nx - 10.6, ny - 9.6, -1, px._pid);

  // the near arm and the shield: round, limewood painted frost blue, rimed white round its rim,
  // six frost spokes, an iron boss with an ice stone, icicles off the lower rim
  const [sdx, sdy] = p.rSh ?? [0, 0], SC = [C[0] + 1.6 + sdx, C[1] + 5.4 + sdy];
  const na = ik(sN[0], sN[1] + 0.6, SC[0], SC[1], R.upper, R.fore, 1);
  px.part();
  px.ellipse(sN[0] - 0.2, sN[1] + 0.2, 2.3, 2.1, MAIL, 10.3, { cast: 0, bias: 1 });
  px.part(); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 0.6], na.mid, na.end], [1.9, 1.7, 1.6], MAIL, 10.4, { cast: 1 });
  px.tag(null); px.part();
  const sx = Math.round(SC[0]), sy = Math.round(SC[1]), SR = 6.4;
  for (const [ix, il] of [[-3.4, 3], [-0.4, 4.6], [2.8, 2.6]]) px.poly([[sx + ix - 1.1, sy + SR - 1.4], [sx + ix + 1.1, sy + SR - 1.4], [sx + ix - vx * 0.3, sy + SR + il]], ICEM, 10.58, { fix: 4, cast: 0 });
  px.ellipse(sx, sy, SR, SR + 0.2, FURW, 10.6, { cast: 2 });
  px.ellipse(sx, sy, SR - 1.4, SR - 1.2, SHIELD, 10.62, { cast: 0 });
  for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; px.line(sx + Math.cos(a) * 2.4, sy + Math.sin(a) * 2.4, sx + Math.cos(a) * 4.4, sy + Math.sin(a) * 4.4, RIME, 10.64, { noLine: true }); }
  px.ellipse(sx, sy, 1.9, 1.9, IRON, 10.66, { cast: 0 });
  px.dot(sx, sy, sing > 0.5 ? ICEHOT : ICE, 10.68, { noLine: true });
  px.dot(sx - 1, sy, sing > 0.5 ? ICEHOT : ICE, 10.68, { noLine: true });

  const mouth = [nx + 3.6, ny];
  out.sword = { hd, d, nn }; out.mouth = mouth; out.chest = C; out.shield = [sx, sy];
  if (sing > 0.05) out.light = { x: sx, y: sy, r: 14 + 12 * sing, col: "#9ad8f2", k: 0.55 * sing };
  return out;
};

// the claws' rake and the sword's smear on the frames they come down; the song's breath and shimmer
export const fx = (px, F, info, clip) => {
  const p = F.sk.p, l = F.lag1.p;
  if (clip === "attack") {
    if ((p.swipe ?? 0) > 0.5 && (l.swipe ?? 0) < 1.01 && info.npaw) {
      const [tx, ty] = info.npaw;
      for (const s of [-4.4, 0, 4.4]) px.poly([[tx + 2 + s * 1.3, ty - 15 + s * 0.5], [tx + 7 + s * 1.3, ty - 8 + s * 0.5], [tx + 6.6 + s * 1.3, ty + s * 0.3], [tx + 4.8 + s * 1.3, ty + 0.4 + s * 0.3], [tx + 5 + s * 1.3, ty - 7.4 + s * 0.5]], s ? SMEAR2 : SMEAR, 20 + s * 0.01, { noLine: true });
    }
    if ((p.rChop ?? 0) > 0.5 && (l.rChop ?? 0) < 1.01 && info.sword) {
      const { hd, d, nn } = info.sword, at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
      px.poly([at(19, 1), at(13, 8.4), at(4, 8.4), at(11, 3)], SMEAR2, 20, { noLine: true });
      px.poly([at(18.4, 1), at(13, 6), at(8, 5.6), at(12, 2.6)], SMEAR, 20.1, { noLine: true });
    }
    // the forefeet come down: a puff of rime off the road
    if ((p.land ?? 0) > 0.4 && info.npaw) {
      const [tx, ty] = info.npaw, k = p.land;
      for (const [dx, dy, r] of [[-6, -1, 2.4], [5, -2.4, 2.8], [11, -1, 2.2], [0, -5, 1.6], [14, -4, 1.4], [-10, -3, 1.2]]) px.ellipse(tx + dx * (1.6 - k * 0.6), ty + dy * (1.8 - k), r * k, r * k * 0.8, BREATH2, 20, { noLine: true });
    }
    return;
  }
  if (clip !== "special" || !info.mouth) return;
  const sing = p.rSing ?? 0;
  if (sing < 0.1) return;
  const ph = F.ph, [mx, my] = info.mouth, [cx, cy] = info.chest;
  // the breath: three short puffs leave her lips, drift a little forward and up, swell and thin
  for (let i = 0; i < 3; i++) {
    const u = ((ph * 2.4 + i / 3) % 1), r = (1.3 + u * 2.6) * sing, x = mx + 2.5 + u * 9, y = my - 1 - u * 5;
    px.ellipse(x, y, r, r * 0.85, u < 0.5 ? BREATH : BREATH2, 20 + i * 0.01, { noLine: true });
  }
  // the shimmer: 2-px motes of rime turning round her, the far half of the ring fainter
  const RX = 19, RY = 8.5;
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9 + ph * TAU * 0.75, x = Math.round(cx - 1 + Math.cos(a) * RX), y = Math.round(cy + 5 + Math.sin(a) * RY - (i % 3) * 1.4);
    const near = Math.sin(a) > 0, m = near ? ICEHOT : SMEAR2;
    if (sing < 0.5 && i % 2) continue;
    px.rect(x, y, 2, 2, m, near ? 21 : 20.5, { noLine: true });
  }
  // snow falling out of the cold air round them
  for (let i = 0; i < 9; i++) {
    const u = (ph * 1.5 + i * 0.37) % 1, x = cx - 26 + ((i * 53) % 60) + Math.sin(u * 6 + i) * 1.5, y = cy - 14 + u * 34;
    if (sing > 0.6) px.dot(x, y, i % 2 ? RIME : SMEAR2, 20.2, { noLine: true });
  }
  // the ice stones blaze: a small star on the shield's boss
  if (sing > 0.7 && info.shield) {
    const [sx, sy] = info.shield, k = 2 + ((ph * 10) | 0) % 2;
    for (let j = 1; j <= k; j++) { px.dot(sx + j, sy, ICEHOT, 22, { noLine: true }); px.dot(sx - j, sy, ICEHOT, 22, { noLine: true }); px.dot(sx, sy + j, ICEHOT, 22, { noLine: true }); px.dot(sx, sy - j, ICEHOT, 22, { noLine: true }); }
  }
};

// ---- the bear's poses ---------------------------------------------------------------------------
const STAND = { rx: 0, drop: 0.6, pitch: 0.03, arch: 0.05, neck: -0.2, hx: 1, hy: 1.5, jaw: 0, tail: -0.9, curl: -0.2, blink: 0, swipe: 0, land: 0,
  fNF: [-1, 0], fFF: [3, 0], fNH: [-2, 0], fFH: [3, 0] };
// ---- the rider's, laid over them ----------------------------------------------------------------
const SEAT = { rLean: 0.14, rArm: [1.25, 0.72], wrist: 0, rTwist: 0, rHx: 0, rHy: 0, rKnee: 0, rBlink: 0, rRoar: 0, rChop: 0, rSing: 0, rRise: 0, rSh: [0, 0], rCloak: 0, rCloakY: 0, rWing: 0 };

const walkPose = (ph) => {
  const g = walkGait(ph, { travel: 24, duty: 0.64, lift: 4.2, bob: 1.5, rock: 0.045, flex: 0.06, nod: 0.09 });
  const s = Math.sin(ph * TAU), c2 = Math.cos(ph * TAU * 2);
  return { ...STAND, ...g, drop: g.drop + 0.7, neck: -0.2 + g.nod, hx: 1 + 1.2 * s, hy: 1.5 + 0.8 * c2, jaw: ph > 0.55 && ph < 0.8 ? 0.5 : 0,
    ...SEAT, rLean: 0.16 + 0.03 * c2, rArm: [1.3 + 0.05 * s, 0.72], rSh: [0, 0.5 * c2], rBlink: 0 };
};

export const CLIPS = {
  idle: {
    n: 8, ms: 1800, loop: true, lag: 0.1,
    pose: (ph) => {
      const s = Math.sin(ph * TAU), s2 = Math.sin(ph * TAU - 1.1);
      return { ...STAND, drop: 0.6 + 0.6 * (0.5 + 0.5 * s), neck: -0.2 - 0.05 * (0.5 + 0.5 * s2), hx: 1 + 0.6 * s2, blink: ph >= 0.74 && ph < 0.86 ? 1 : 0,
        ...SEAT, rLean: 0.14 + 0.02 * s2, rArm: [1.25 + 0.04 * s, 0.72], rBlink: ph >= 0.4 && ph < 0.52 ? 1 : 0 };
    },
  },
  // the bear's heavy four-beat walk, the head low and swinging side to side
  walk: { n: 8, ms: 900, loop: true, lag: 0.09, pose: walkPose },
  // the blow: sits back, REARS and roars (her sword hauled up and back), the near paw raked down as she chops
  attack: {
    n: 12, ms: 1100, loop: false, lag: 0.07,
    pose: (ph) => sampleKeys([
      { t: 0, p: { ...STAND, ...SEAT } },
      // the weight goes back onto the haunches
      { t: 0.16, e: "out", p: { ...STAND, rx: -3, drop: 3.4, pitch: 0.1, arch: 0.16, neck: -0.3, hy: 2, jaw: 0.5,
        ...SEAT, rLean: 0.3, rArm: [1.9, 0.74], rSh: [1, 0.6] } },
      // REAR: the forefeet leave the ground, the head thrown up to roar; she stands in the saddle, the sword high behind her
      { t: 0.33, e: "io", p: { ...STAND, rx: -6, drop: -5, pitch: -0.6, arch: 0.12, neck: 0.5, hx: 0, hy: 0, jaw: 1, tail: -0.5,
        fNF: [12, 22], fFF: [9, 27], fNH: [-1, 0], fFH: [3, 0],
        ...SEAT, rLean: 0.34, rTwist: -0.5, rArm: [2.45, 0.86], wrist: 0.5, rSh: [2, -1], rRoar: 1, rCloak: 1.6, rWing: 1 } },
      { t: 0.455, e: "io", p: { ...STAND, rx: -5.4, drop: -5.6, pitch: -0.64, arch: 0.06, neck: 0.56, hx: 0, hy: 0, jaw: 1, tail: -0.5,
        fNF: [17, 30], fFF: [9, 24], fNH: [-1, 0], fFH: [3, 0],
        ...SEAT, rLean: 0.3, rTwist: -0.6, rArm: [2.6, 0.92], wrist: 0.5, rSh: [2, -1], rRoar: 1, rCloak: 2, rWing: 1 } },
      // the rake: the near paw thrown out and down, the sword brought over with it
      { t: 0.545, e: "io", p: { ...STAND, rx: 0, drop: -2.4, pitch: -0.3, arch: -0.1, neck: 0.2, hx: 2, hy: 1, jaw: 1,
        fNF: [25, 15], fFF: [12, 12], fNH: [0, 0], fFH: [3, 0], swipe: 1,
        ...SEAT, rLean: 0.5, rTwist: 0.5, rArm: [1.5, 0.95], wrist: 0.3, rSh: [0, 1], rRoar: 1, rChop: 1, rCloak: -1.5 } },
      // down: the forefeet hit the road, the body sunk over them
      { t: 0.636, e: "io", p: { ...STAND, rx: 5, drop: 3.6, pitch: 0.14, arch: -0.08, neck: -0.1, hx: 2, hy: 2, jaw: 0.5,
        fNF: [10, 0], fFF: [9, 0], fNH: [1, 0], fFH: [3.5, 0], land: 1,
        ...SEAT, rLean: 0.66, rTwist: 0.6, rArm: [0.6, 0.95], wrist: 0.3, rSh: [0, 1.4], rRoar: 1, rCloak: -2 } },
      { t: 0.84, e: "io", p: { ...STAND, rx: 2.5, drop: 1.6, pitch: 0.06, neck: -0.16, jaw: 0.5, fNF: [5, 0], fFF: [6, 0], fNH: [0, 0], fFH: [3, 0], land: 0.3,
        ...SEAT, rLean: 0.34, rArm: [1.1, 0.8] } },
      { t: 1, e: "out", p: { ...STAND, ...SEAT } },
    ], ph),
  },
  // the frost song: the bear plants its feet and lowers its head, a low growl; she draws breath, rises in the
  // saddle with her head back, shield and sword thrown wide, and sings; then settles
  special: {
    n: 12, ms: 1600, loop: false, lag: 0.07,
    pose: (ph) => {
      return sampleKeys([
        { t: 0, p: { ...STAND, ...SEAT } },
        // the breath in: she folds a little, shield in to the chest
        { t: 0.2, e: "out", p: { ...STAND, drop: 1.6, neck: -0.34, hy: 2.4, jaw: 0.5, fNF: [1, 0], fFF: [4, 0],
          ...SEAT, rLean: 0.3, rHy: 0.8, rArm: [1.5, 0.6], rSh: [0.6, -0.6] } },
        // the song: up and back, arms wide, the stones alight
        { t: 0.38, e: "io", p: { ...STAND, drop: 2, neck: -0.4, hx: 2, hy: 3, jaw: 0.5, fNF: [1, 0], fFF: [4, 0],
          ...SEAT, rLean: -0.26, rRise: 2.2, rHx: -2.2, rHy: -1.4, rArm: [2.9, 0.95], wrist: 0.5, rSh: [2, -1.4], rSing: 1, rCloak: 2, rCloakY: 2.4, rWing: 1 } },
        { t: 0.6, e: "io", p: { ...STAND, drop: 2.4, neck: -0.44, hx: 2, hy: 3, jaw: 0.5, fNF: [1, 0], fFF: [4, 0],
          ...SEAT, rLean: -0.32, rRise: 2.8, rHx: -2.6, rHy: -1.8, rArm: [3.0, 0.98], wrist: 0.5, rSh: [2.4, -2], rSing: 1, rCloak: 3, rCloakY: 4, rWing: 1.6 } },
        { t: 0.82, e: "io", p: { ...STAND, drop: 2, neck: -0.4, hx: 2, hy: 3, jaw: 0.5, fNF: [1, 0], fFF: [4, 0],
          ...SEAT, rLean: -0.26, rRise: 2.2, rHx: -2.2, rHy: -1.4, rArm: [2.9, 0.95], wrist: 0.5, rSh: [2, -1.4], rSing: 1, rCloak: 2, rCloakY: 2.4, rWing: 1 } },
        { t: 1, e: "out", p: { ...STAND, ...SEAT } },
      ], ph);
    },
  },
};
