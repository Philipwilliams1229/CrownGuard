// ============ CONCEPT: the Shield-maiden on her white bear, option B "the bear-sister", FIX PASS ============
// (the fix pass: runes 2 px in saturated woad in every clip; a shorter, deeper bear head with small round ears
// set wide, a thicker neck running into it, forelegs thicker at the shoulder)
// (art/briefs/lieutenants-r1.md; started from fig-wolfrider.js and the beast kit.) The Rime Jarl's
// shield-maiden at Glacier Foot. A great white bear, about 1.6x the dire wolf: a long body higher at
// the rump, a heavy shoulder, a long neck and a small long-muzzled head, cream underneath, big dark-
// clawed paws. It wears NO armour: blue rune paint (the clans' woad) on its shoulder, haunch and brow,
// and bone charms on a thong round its neck. Astride its back the bear-sister at a soldier's size: a
// brown bear's pelt for a cloak, its head worn as her hood (the upper jaw's fangs over her brow), its
// paws knotted on her chest, auburn braids, woad drawn down from her eyes like her bear's runes, the Jarl's
// teal under the pelt, a long ash spear with a leaf blade in the near fist and a round shield on the
// far arm, painted in the Jarl's quarters (teal and cream, iron rim and boss).
// The chief's echo: the Jarl's teal and his shield paint, and in her FROST SONG the rune paint on the
// bear BLAZES pale blue as his stones do in his.
//   o.variant === "loose": the same bear with NO rider. All clips work.
// Clips: idle (the bear's slow breath), walk (its heavy four-beat walk, the head swinging low, the
// spear carried raised), attack (the bear rears and swipes as she thrusts the spear down past its
// head), special (the FROST SONG: the bear stands, she lifts her head and sings, the spear raised,
// frost breath and a cold shimmer round her, the runes alight).
import { mat, flat } from "../src/render/pix/pix.js";
import { HUMAN, sampleKeys, ik } from "../src/render/pix/rig.js";
import { QUAD, beastFrames, tailPts, walkGait, legChain } from "../src/render/pix/beast.js";

// the bear
const FUR = mat("#e6e8e4"), CREAMF = mat("#e8dcbc"), CLAW = mat("#3a3238"), PAD = mat("#2e2a30");
const EARIN = flat("#8a8c96"), BEYE = flat("#1e1820"), BNOSE = flat("#1e1820"), BMOUTH = flat("#3a1820"), TONGUE = flat("#c0505c"), FANG = mat("#f4ecd8");
const RUNE = flat("#3a6a9c"), RUNEHOT = flat("#48c0ff", { emis: true, line: "#1e6aa8" }), RUNEHALO = flat("#a8e2ff", { emis: true, line: "#a8e2ff" });
const BONE = mat("#ece0c4"), CHARM = mat("#d4b880", { contrast: 1.3 }), BEAD = flat("#b0402e"), THONG = mat("#4a2e20");
// the rider
const SKIN = mat("#e6b690"), HAIR = mat("#c8703a"), PELT = mat("#4e3a2c", { contrast: 1.2 }), PELTD = mat("#3e2c22");
const TEAL = mat("#2f5a5e", { contrast: 1.15 }), WOOL = mat("#4a5a60"), LEATHER = mat("#4a3426"), FURB = mat("#8a7a62"), BRASS = mat("#c8a040");
const STEEL = mat("#d0dae2", { contrast: 1.3 }), IRON = mat("#7e8692", { contrast: 1.3 }), IRON_D = mat("#4e5560"), WOOD = mat("#7a5632"), CREAM = mat("#e8e2d0");
const EYE = flat("#2a1c2c"), WAR = flat("#2e5a8a");
const SMEAR = flat("#f4f8ff", { emis: true, line: "#b8c8d8" }), SMEAR2 = flat("#c8d8e8", { emis: true, line: "#98a8c0" });
const FROST = flat("#f2faff", { emis: true, line: "#9ccae8" }), FROST2 = flat("#bfe2f6", { emis: true, line: "#6aa8d0" }), ICEHOT = flat("#ffffff", { emis: true, line: "#7ac0ea" });

// The bear's head, facing +x: the round skull (W, w a tone down), a small ear at the back, a
// blue rune stroke on the brow (R), a small dark eye (E), the long straight muzzle lit along its
// top (L), the black nose (N) proud, the mouth's line (M), the cream jaw (p).
const BHEAD = [
  ".ww....ww.......",
  "weew..wee.......",
  "wWWWWWWWWw......",
  "WWRRRWWWWWW.....",
  "WWWWWWWEWWWWLL..",
  "WWWWWWWWWWWWWLLN",
  "WWWWWWWWWWWWWWNN",
  "wWWWWWWWWWWWWWWN",
  "wWWWWWWWWWMMMMM.",
  "wwWWWWWWpppppp..",
  ".wwWWWpppppp....",
  "..wwppppp.......",
];
const swap = (rows, map) => { const out = rows.map((r, i) => map[i] ?? r); for (const k of Object.keys(map)) if (+k >= rows.length) out[+k] = map[k]; return out; };
// the roar: the lower jaw dropped, fangs top and bottom, the tongue in the dark
const BROAR = swap(BHEAD, {
  7: "wWWWWWWWWWTMTMTN", 8: "wwWWWWWWMMMMMMM.", 9: "wwWWWWWMMKKKMM..",
  10: ".wwWWWpMMKKKM...", 11: "..wwpppTMTMp....", 12: "....pppppp......",
});
const BGLOW = BHEAD.map((r) => r.replace(/R/g, "G")), BLEG_BASE = {
  W: { m: FUR }, w: { m: FUR, bias: -1 }, L: { m: FUR, fix: 4 }, p: { m: CREAMF, bias: -1 }, E: { m: BEYE }, N: { m: BNOSE },
  M: { m: BMOUTH }, T: { m: FANG, fix: 4 }, K: { m: TONGUE }, R: { m: RUNE }, G: { m: RUNEHOT }, e: { m: EARIN },
};

// The bear-sister's head, facing +x a quarter turned: the pelt's skull worn as a hood (K, k a tone
// down) with its fangs (T) over her brow, auburn hair and braid (H), the face (S, s shadowed, N the
// nose), a brow (b) over the eyes (E), a woad stripe run down from each eye (R), the mouth (M).
// The far stripe is a pixel shorter than the near one and the far eye sits further from the nose.
const HEAD = [
  "...kKk...........",
  "..kKKKKKKK.......",
  ".kKKKKKKKKKKK....",
  "kKKKKKKKoKKKKKK..",
  "kKKKKKKKKKKKKKKKX",
  "kKKKKKKKKKKKTKTX.",
  "kKKHsSbbSSSbS....",
  "kKHHsSSESSSSEN...",
  "kKHHsSSRSSSSRN...",
  ".KHHsSSRSSSSS....",
  ".kHHHsSSSMMS.....",
  "..kHHHsSSSS......",
  "...HH............",
  "...Hh............",
  "...hH............",
];
const SHUT = swap(HEAD, { 7: "kKHHsSSsSSSSsN..." });
// the song: the eyes shut, the mouth open round on a held note
const SING = swap(HEAD, { 7: "kKHHsSSsSSSSsN...", 9: ".KHHsSSRSSMMS....", 10: ".kHHHsSSSMMMS....", 11: "..kHHHsSSMS......" });
const LEG = {
  K: { m: PELT }, k: { m: PELT, bias: -1 }, o: { m: EYE }, X: { m: BNOSE }, T: { m: BONE, fix: 4 }, H: { m: HAIR }, h: { m: HAIR, bias: -1 },
  S: { m: SKIN }, s: { m: SKIN, bias: -1 }, N: { m: SKIN, bias: 1 }, b: { m: HAIR, fix: 1 }, E: { m: EYE }, R: { m: WAR }, M: { m: BMOUTH },
};

export const BOX = { w: 156, h: 102, ox: 66, oy: 94 };
export const BONES = HUMAN;   // unused: the bear stands on beast.js's bones, the rider is placed off its back
// the bear's bones: the wolf's x ~1.6 in length, heavier and lower-legged for its size
const Q = { ...QUAD, spine: 36, height: 35, sh: [-1, 9], hip: [1, 8.5], foreU: 13.5, foreL: 12.5, hindU: 14.5, hindL: 13, paw: 2.4,
  neckAt: [1.5, 4.5], neck: 12.5, tailAt: [-0.5, 2], tail: [3, 2.5], far: [2.4, -1.6], foreX: 1, hindX: -3 };
// the rider: a soldier's size seated (the wolf rider's bones x1.2)
const R = { thigh: 7.4, shin: 6.6, spine: 9, upper: 6.2, fore: 6.2 };
// the spear lies along the forearm, locked to the fist: forearm direction + GRIP + a small wrist
const GRIP = -0.18;
export const MUST = [["nearArm", "notOver", "eyes"]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// a leg: one welded limb of the bear's one body; a heavy forearm, a broad haunch, a big flat paw with claws
const leg = (px, l, z, bias) => {
  const { j, k, a } = l, near = !l.far, o = { bias, cast: 1, weld: near ? 3 : 0, weldRoot: near ? 5 : 0 };
  if (l.fore) {
    px.limb(legChain(l), [5.9, 3.8, 2.9], FUR, z, o);
    if (near) px.ellipse(j[0] - 0.6, j[1] + 0.6, 6.4, 6, FUR, z + 0.01, { ...o, rot: 0.3, weld: 3, weldRoot: 0 });
  } else {
    const mx = (j[0] + k[0]) / 2, my = (j[1] + k[1]) / 2, dx = k[0] - j[0], dy = k[1] - j[1], d = Math.hypot(dx, dy) || 1;
    px.limb(legChain(l), [6.8, 3.5, 2.9], FUR, z, o);
    px.ellipse(mx + (dy / d) * 3.8 - (dx / d) * 2, my - (dx / d) * 3.8 - (dy / d) * 2, 5.2, 5.2, FUR, z + 0.01, { ...o, weld: 3, weldRoot: 0 });
  }
  // the paw: broad and flat on the ground, tipped along the leg in the air; dark claws at its front
  const up = cl(l.lift / 4, 0, 1), pa = 0.05 + up * (Math.atan2(a[1] - k[1], a[0] - k[0]) - 0.5 - 0.05);
  const tx = a[0] + Math.cos(pa) * 4.6, ty = a[1] + 0.6 + Math.sin(pa) * 4 + (1 - up) * 0.2;
  px.capsule(a[0] - 0.6, a[1] + 0.4, 2.7, tx, ty, 2.1, FUR, z, { ...o, weld: 0, weldRoot: 0 });
  for (let i = 0; i < 3; i++) px.dot(tx + 1.6 + Math.cos(pa) * 0.4, ty - 0.6 + i * 0.9 + Math.sin(pa) * 1.2, CLAW, z + 0.02, { noLine: true });
};

// the rider, drawn off the solved bear: seat on its back a beat behind the motion
const rider = (px, b, b1, b2, p) => {
  const s0 = b.at(0.06, 0, -4.2), s1 = b1.at(0.06, 0, -4.2), s2 = b2.at(0.06, 0, -4.2);
  const late = s1[1] * 0.65 + s2[1] * 0.35, air = cl(s0[1] - late, 0, 2), press = cl(late - s0[1], 0, 1.8);
  const H = [s0[0], s0[1] - air];
  const lean = (p.rLean ?? 0.12) + press * 0.04 - air * 0.03, sp = R.spine - press * 0.5;
  const C = [H[0] + Math.sin(lean) * sp, H[1] - Math.cos(lean) * sp];
  const N = [C[0] + Math.sin(lean) * 1.6 + 1.4 + (p.rHx ?? 0), C[1] - 2.4 + (p.rHy ?? 0)];
  const tw = p.rTwist ?? 0, sN = [C[0] - 3.2 + tw * 1.4, C[1] + 1.1], sF = [C[0] + 3 - tw * 1.4, C[1] - 0.1];
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  const vx = cl((s0[0] - s1[0]) * 1.6, -2.4, 2.4), vy = cl(s0[1] - s1[1], -2, 2);

  // the cloak: the pelt hangs from her shoulders down her back and over the bear's flank, a beat late
  const sw = cl(-vx * 0.9, -2, 2), cy = H[1] + 6.4 + (p.rCloak ?? 0);
  px.part(); const cid = px._pid;
  px.poly([[C[0] - 3, C[1] - 3.6], [C[0] + 1, C[1] - 3.4], [C[0] - 2.2, C[1] + 4], [H[0] - 4.4, H[1] + 1], [H[0] - 6 + sw, cy],
    [H[0] - 9.4 + sw * 1.4, cy + 1.2], [H[0] - 11 + sw * 1.6, cy - 1.4], [C[0] - 8 + sw * 0.6, C[1] + 1.6], [C[0] - 6.4, C[1] - 2.6]], PELT, 7.3, { round: 0.9, cast: 1 });
  px.toneLine(C[0] - 5, C[1] - 1, H[0] - 8 + sw * 1.2, cy - 0.6, -1, cid);
  // the pelt's hind paw hangs at the cloak's foot, its claws pale
  const cp = [H[0] - 9.6 + sw * 1.5, cy + 1];
  px.ellipse(cp[0], cp[1], 1.8, 1.4, PELTD, 7.31, { cast: 0 });
  px.dot(cp[0] - 1, cp[1] + 1.4, BONE, 7.32, { noLine: true }); px.dot(cp[0] + 0.6, cp[1] + 1.6, BONE, 7.32, { noLine: true });

  // the far arm and the round shield on it: held out a little before her, the disc seen half-turned
  const sh = p.rShield ?? [2.6, 3.2], fe = [sF[0] + sh[0], sF[1] + sh[1]], fa = ik(sF[0], sF[1], fe[0], fe[1], R.upper, R.fore, 1);
  px.part();
  px.limb([sF, fa.mid, fa.end], [2, 1.8, 1.7], TEAL, 7.5, { bias: -1 });
  const sc = [fa.end[0] + 1.2, fa.end[1] - 0.4], srx = 3.9, sry = 6.8;
  px.part(); px.tag("shield");
  px.ellipse(sc[0], sc[1], srx, sry, IRON, 7.6, { cast: 1 });
  px.ellipse(sc[0], sc[1], srx - 1, sry - 1, CREAM, 7.62, { cast: 0 });
  // the quarters: teal top-back and bottom-front, as the Jarl's shields are painted
  const quarter = (a0, a1) => { const pts = [[sc[0], sc[1]]]; for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * (i / 6); pts.push([sc[0] + Math.cos(a) * (srx - 1), sc[1] + Math.sin(a) * (sry - 1)]); } return pts; };
  px.poly(quarter(Math.PI, Math.PI * 1.5), TEAL, 7.63, { noLine: true });
  px.poly(quarter(0, Math.PI * 0.5), TEAL, 7.63, { noLine: true });
  px.ellipse(sc[0] + 0.3, sc[1], 1.2, 1.5, IRON, 7.66, { fix: 3 });
  px.tag(null);

  // the near leg: the knee forward on the bear's ribs, a fur-wrapped boot down its flank
  const hp = [H[0] - 0.6, H[1] + 0.4], ft = [H[0] + 3.2 + (p.rKnee ?? 0), H[1] + 11.6];
  const lg = ik(hp[0], hp[1], ft[0], ft[1], R.thigh, R.shin, -1);
  px.part();
  px.capsule(hp[0], hp[1], 2.8, lg.mid[0], lg.mid[1], 2.3, WOOL, 8, { cast: 1, floor: 1 });
  px.capsule(lg.mid[0], lg.mid[1], 2.3, lg.end[0], lg.end[1] - 0.6, 1.9, FURB, 8, { cast: 1, floor: 1 });
  px.capsule(lg.end[0] - 0.4, lg.end[1] - 0.2, 1.9, lg.end[0] + 3.2, lg.end[1] + 0.8, 1.5, LEATHER, 8.02, { cast: 1, floor: 1 });
  for (const t of [0.35, 0.65]) { const q = mix(lg.mid, lg.end, t); px.line(q[0] - 2, q[1] + 0.4, q[0] + 2, q[1] - 0.2, LEATHER, 8.04, { noLine: true }); }

  // the dress: the Jarl's teal under the pelt, a belt with a brass buckle, the skirt over her thigh
  const hemY = H[1] + 5.2;
  px.part(); const tab = px._pid;
  px.poly([[C[0] - 4.6, C[1] - 1.8], [C[0] + 4.2, C[1] - 1.6], [C[0] + 5, C[1] + 3], [H[0] + 4.8, H[1] - 1], [H[0] + 5.2, hemY - 0.4], [H[0] + 2.8, hemY + 1.2], [H[0] + 0.4, hemY - 0.2],
    [H[0] - 2 + sw * 0.6, hemY + 1.4], [H[0] - 4.4 + sw * 0.6, hemY - 0.2], [H[0] - 5.2, H[1] - 2], [C[0] - 5.4, C[1] + 2.8]], TEAL, 8.5, { round: 0.92, cast: 1 });
  px.toneLine(H[0] + 1.6, H[1] - 2, H[0] + 1.4, hemY - 1.2, -1, tab);
  px.poly([[H[0] - 5.2, H[1] - 3], [H[0] + 5, H[1] - 3], [H[0] + 5.1, H[1] - 1.2], [H[0] - 5.3, H[1] - 1.2]], LEATHER, 8.55, { round: 0.92, floor: 1 });
  px.rect(H[0] + 1.4, H[1] - 3, 2, 1.8, BRASS, 8.57, { fix: 3 });
  // the pelt over her shoulders, its forepaws knotted on her chest with their claws hanging
  px.part();
  px.poly([[C[0] - 5.2, C[1] - 2.6], [C[0] + 3.8, C[1] - 2.4], [C[0] + 4.6, C[1] + 0.6], [C[0] - 5.4, C[1] + 1.4]], PELT, 8.7, { round: 0.8, cast: 1 });
  const kn = [C[0] + 3, C[1] + 2];
  px.ellipse(kn[0], kn[1], 1.8, 1.6, PELTD, 8.72, { cast: 1 });
  px.dot(kn[0] - 0.4, kn[1] + 1.8, BONE, 8.74, { noLine: true }); px.dot(kn[0] + 1, kn[1] + 2, BONE, 8.74, { noLine: true });

  // the head: the braid swings back a beat late
  const tuft = cl(-vx * 1.2, -2, 2), tv = cl(-vy * 0.8, -1.2, 1.2);
  px.part();
  px.capsule(hx - 5.6, hy + 2, 1.2, hx - 7.4 + tuft, hy + 6.4 + tv, 1.1, HAIR, 9.38, { cast: 1 });
  px.dot(hx - 7.6 + tuft, hy + 7.6 + tv, BONE, 9.39);
  px.part();
  const grid = (p.rSing ?? 0) > 0.5 ? SING : p.rBlink ? SHUT : HEAD;
  px.stamp(grid, hx, hy, LEG, 9.5, { ax: 7, ay: 10, cast: 2, ball: [8, 7, 8.5, 8] });

  // the near arm and the spear: a long ash haft, a leaf blade, a tuft of white fur under it
  const [ang, reach] = p.rArm ?? [2.0, 0.55], len = R.upper + R.fore;
  const na = ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * len, sN[1] + Math.cos(ang) * reach * len, R.upper, R.fore, 1);
  const hd = na.end, fAng = Math.atan2(hd[1] - na.mid[1], hd[0] - na.mid[0]), la = fAng + GRIP + cl(p.wrist || 0, -0.35, 0.35), d = [Math.cos(la), Math.sin(la)], nn = [-d[1], d[0]];
  const at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
  px.part(); px.tag("weapon");
  px.capsule(...at(-13), 0.8, ...at(22), 0.8, WOOD, 10, { cast: 1 });
  px.part();
  px.poly([at(21.6, 0), at(23.6, 1.9), at(28.4, 0.2), at(29.4, 0), at(28.4, -0.2), at(23.6, -1.9)], STEEL, 10.05, { fix: 2 });
  px.line(...at(22.2, 0), ...at(28.2, 0), STEEL, 10.07, { fix: 4, noLine: true });
  px.capsule(...at(20, 0), 1.1, ...at(21.8, 0), 1, IRON, 10.06, { fix: 1 });
  px.part();
  px.ellipse(...at(19.4, 1.6), 1.3, 1.6, CREAM, 10.04, { cast: 0 });
  px.part();
  px.ellipse(sN[0] - 0.2, sN[1] + 0.2, 2.5, 2.3, PELT, 10.3, { cast: 0, bias: 1 });
  px.tag(null); px.part(); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 0.6], na.mid, hd], [2, 1.8, 1.7], TEAL, 10.5, { cast: 1 });
  const w0 = mix(na.mid, hd, 0.56);
  px.capsule(w0[0], w0[1], 2, hd[0], hd[1], 1.85, LEATHER, 10.55, { cast: 1, floor: 1, wrap: true });
  px.part();
  px.ellipse(hd[0], hd[1], 1.9, 1.9, SKIN, 10.7);
  px.tag(null);
  return { spear: { hd, d, nn }, head: [hx, hy] };
};

export const draw = (px, F, o = {}) => {
  const { b, b1, b2 } = beastFrames(F, Q), p = b.p;
  const hx = Math.round(b.K[0]), hy = Math.round(b.K[1]);
  const vx = cl(b.K[0] - b1.K[0], -3, 3), wx = cl(b.W[0] - b1.W[0], -3, 3);
  const glow = p.glow ?? 0, RM = glow > 0.5 ? RUNEHOT : RUNE;

  const BID = px.body(1);
  leg(px, b.FH, 1, -1);
  leg(px, b.FF, 1.2, -1);

  // the tail: a short stub
  const t = tailPts(b, b1, b2);
  px.part();
  px.capsule(t[0][0], t[0][1], 2.6, t[2][0], t[2][1], 1.8, FUR, 2.5);

  // the body: a heavy shoulder, a long barrel, a high broad rump; the belly fur cream and shaggy
  const ch = b.at(0.28, 0, 5.2), mid = b.at(-0.02, 0, 6), hn = b.at(-0.34, 0, 4);
  px.part();
  px.ellipse(ch[0], ch[1], 12, 11, FUR, 4, { rot: b.ang(0.28) });
  px.ellipse(mid[0], mid[1], 11.6, 10, FUR, 4, { rot: b.ang(0) });
  px.ellipse(hn[0], hn[1], 11, 11, FUR, 4);
  const be0 = b.at(0.3, 0, 14.6), be1 = b.at(-0.26, 0, 13.8);
  px.capsule(be0[0], be0[1], 2.6, be1[0], be1[1], 2.4, CREAMF, 4.02);
  // the shag along the belly: a ragged fringe
  for (let i = 0; i < 7; i++) { const q = b.at(0.28 - i * 0.09, 0, 15.8 + (i % 2) * 0.8); px.dot(q[0] + cl(-wx * 0.5, -1, 1), q[1] + 0.4, CREAMF, 4.03, { noLine: i % 3 !== 0 }); }

  // the long neck, the cream throat
  const n0 = b.at(0.42, 0, 3.4), n1 = [b.K[0] - 1.6, b.K[1] + 2];
  px.capsule(n0[0], n0[1], 9, n1[0], n1[1], 7, FUR, 4.3);
  px.capsule(n0[0] + 3.6, n0[1] + 5.2, 3, n1[0] + 1.4, n1[1] + 3.4, 2.4, CREAMF, 4.32);

  // the shading down the back, and the rune paint: three strokes down the shoulder, a chevron on the haunch, dots on the spine
  for (let u = -0.46; u < 0.42; u += 0.05) { const q = b.at(u, 0, -3.4); px.tone(q[0], q[1] + 1, -1, BID); }
  // the head (a grid, so outside the body): it casts on the neck
  px.body(0);
  px.part();
  const roar = (p.jaw ?? 0) > 0.5;
  const legend = BLEG_BASE;
  px.stamp(roar ? (glow > 0.5 ? BROAR.map((r) => r.replace(/R/g, "G")) : BROAR) : glow > 0.5 ? BGLOW : BHEAD, hx, hy, legend, 6, { ax: 4, ay: 6, ball: [7, 6.5, 8, 6.5], cast: 1 });

  // the bone charms: a thong round the neck, three teeth and a small skull hanging, swinging a beat late
  const c0 = b.at(0.46, 2, 7.4), c1 = [b.K[0] - 5.4, b.K[1] + 5.4], dv = cl(-vx * 0.8, -1.6, 1.6);
  px.part();
  px.line(c0[0], c0[1], c1[0], c1[1], THONG, 6.4, {});
  [0.2, 0.45, 0.7].forEach((tt, i) => {
    const q = mix(c0, c1, tt);
    px.line(q[0], q[1], q[0] + dv, q[1] + 3.4 + (i % 2), CHARM, 6.5, {}); px.dot(q[0] + 1.6, q[1] + 0.6, BEAD, 6.51, { noLine: true });
  });
  const sk = mix(c0, c1, 0.95);
  px.ellipse(sk[0] + dv * 0.6, sk[1] + 2.6, 1.8, 1.6, CHARM, 6.52, { cast: 0 }); px.dot(sk[0] + dv * 0.6 + 0.6, sk[1] + 2.6, BEYE, 6.53, { noLine: true });

  px.body(1);
  leg(px, b.NH, 7, 0);
  leg(px, b.NF, 7.2, 0);
  // the runes: blazing in the song, each stroke haloed in pale blue a pixel round
  const rl = (ax, ay, bx, by, m, z, o) => {
    if (glow > 0.5) for (const [dx, dy] of [[-1, 0], [2, 0], [0, -1], [1, -1], [0, 1], [1, 1]]) px.line(ax + dx, ay + dy, bx + dx, by + dy, RUNEHALO, z - 0.01, { noLine: true });
    px.line(ax, ay, bx, by, m, z, o); px.line(ax + 1, ay, bx + 1, by, m, z, o);
  };
  const sj = b.NF.j, hj = b.NH.j;
  for (let i = 0; i < 3; i++) rl(sj[0] - 3 + i * 2.4, sj[1] - 7 + i * 0.4, sj[0] - 4 + i * 2.4, sj[1] - 2 + i * 0.4, RM, 7.3, { noLine: true });
  rl(hj[0] - 3, hj[1] - 6, hj[0], hj[1] - 3, RM, 7.3, { noLine: true });
  rl(hj[0], hj[1] - 3, hj[0] + 3, hj[1] - 6, RM, 7.3, { noLine: true });
  rl(hj[0] - 2, hj[1] - 2, hj[0], hj[1] + 0.4, RM, 7.3, { noLine: true });
  rl(hj[0], hj[1] + 0.4, hj[0] + 2, hj[1] - 2, RM, 7.3, { noLine: true });

  px.body(0);

  const info = { bearHead: [hx, hy], paw: b.NF.a, glowK: glow };
  if (o.variant === "loose") return info;
  const r = rider(px, b, b1, b2, p);
  const lights = glow > 0.05 ? [{ x: r.head[0], y: r.head[1] - 2, r: 20 + 26 * glow, col: "#9ad8f2", k: Math.min(glow * 0.5, 0.45) }] : [];
  return { ...info, ...r, lights };
};

// the spear's thrust smear, the swipe's claw arcs, the song's frost breath and shimmer
export const fx = (px, F, info, clip) => {
  const p = F.sk.p, l = F.lag1.p;
  if (clip === "attack") {
    if (info.spear && (p.rThrust ?? 0) > 0.5 && (l.rThrust ?? 0) < 0.99) {
      const { hd, d, nn } = info.spear, at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
      px.poly([at(31, 0), at(18, 2.6), at(8, 1.4), at(8, -1.4), at(18, -2.6)], SMEAR2, 20, { noLine: true });
      px.poly([at(30, 0), at(19, 1.4), at(12, 0.6), at(12, -0.6), at(19, -1.4)], SMEAR, 20.1, { noLine: true });
    }
    if ((p.swipe ?? 0) > 0.5 && info.paw) {
      const [x, y] = info.paw;
      for (let i = 0; i < 3; i++) px.poly([[x + 2 + i * 2.2, y - 11 + i], [x + 5 + i * 2.2, y - 9 + i], [x + 7 + i * 2, y + 1], [x + 5.6 + i * 2, y + 1.6]], i === 1 ? SMEAR : SMEAR2, 20 + i * 0.01, { noLine: true });
    }
  }
  if (clip === "special" && info.head) {
    const [hx, hy] = info.head, g = info.glowK ?? 0;
    // the frost breath: puffs leaving her open mouth, rising forward and up, growing and fading
    for (let i = 0; i < 4; i++) {
      const u = (F.ph * 2 + i / 4) % 1, x = hx + 5 + u * 12, y = hy + 1 - u * 13 - Math.sin(u * 6 + i) * 1.4, r = 1 + u * 2.6;
      if (u > 0.9) continue;
      px.ellipse(x, y, r, r * 0.8, u < 0.45 ? FROST : FROST2, 20 + i * 0.01, u > 0.6 ? { noLine: true } : {});
    }
    // the cold shimmer: motes twinkling on a ring round her, the ring drifting up
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + F.ph * 1.6, tw = (Math.sin(F.ph * Math.PI * 4 + i * 2.3) + 1) / 2;
      if (tw < 0.35 || g < 0.2) continue;
      const x = hx - 1 + Math.cos(a) * 16, y = hy + 8 + Math.sin(a) * 7 - (i % 3) * 2;
      if (Math.sin(a) > 0.2 && i % 2) continue;   // the near half thinner, so her body still reads
      px.dot(x, y, tw > 0.8 ? ICEHOT : FROST2, 20.5, { noLine: true });
      if (tw > 0.85) { px.dot(x - 1, y, FROST, 20.4, { noLine: true }); px.dot(x + 1, y, FROST, 20.4, { noLine: true }); px.dot(x, y - 1, FROST, 20.4, { noLine: true }); px.dot(x, y + 1, FROST, 20.4, { noLine: true }); }
    }
  }
};

// ---- the bear's own poses ---------------------------------------------------------------
const TAU = Math.PI * 2;
const STAND = { drop: 0.6, pitch: 0.06, arch: 0.04, neck: 0.12, hx: 0, hy: 0, jaw: 0, tail: -0.4, curl: -0.2, glow: 0, swipe: 0,
  fNF: [0, 0], fFF: [2.5, 0], fNH: [-1, 0], fFH: [2, 0] };
const SEAT = { rLean: 0.1, rArm: [1.55, 0.8], wrist: 0, rTwist: 0, rHx: 0, rHy: 0, rKnee: 0, rBlink: 0, rSing: 0, rThrust: 0, rShield: [4.4, 1.8], rCloak: 0 };
const walkPose = (ph) => {
  const g = walkGait(ph, { travel: 26, duty: 0.64, lift: 3.4, bob: 1.1, rock: 0.04, flex: 0.06, nod: 0.08, foreX: 1, hindX: 0 });
  const sw = Math.sin(ph * TAU * 2);
  return { ...STAND, ...g, drop: g.drop + 0.6, pitch: g.pitch + 0.07, neck: -0.08 + g.nod, hy: 1 + sw * 0.8, tail: -0.4 };
};
export const CLIPS = {
  idle: {
    n: 8, ms: 2200, loop: true, lag: 0.1,
    pose: (ph) => {
      const s = Math.sin(ph * TAU), s2 = Math.sin(ph * TAU - 1.1);
      return { ...STAND, ...SEAT, drop: 0.6 + 0.6 * (0.5 + 0.5 * s), neck: 0.12 - 0.05 * s2, rLean: 0.1 + 0.03 * s2, rArm: [1.55 + 0.04 * s, 0.8], rBlink: ph >= 0.8 && ph < 0.92 ? 1 : 0 };
    },
  },
  walk: {
    n: 8, ms: 1100, loop: true, lag: 0.12,
    pose: (ph) => ({ ...walkPose(ph), ...SEAT, rLean: 0.16, rArm: [1.55, 0.8 + 0.03 * Math.cos(ph * TAU * 2)], wrist: 0, rShield: [4.4, 1.8], rKnee: 0.4 }),
  },
  attack: {
    n: 14, ms: 1300, loop: false, lag: 0.1,
    pose: (ph) => sampleKeys([
      { t: 0, p: { ...STAND, ...SEAT } },
      // the gather: the bear sinks back onto its haunches, she draws the spear back
      { t: 0.16, e: "out", p: { ...STAND, ...SEAT, rx: -2, drop: 2.4, pitch: 0.02, arch: 0.12, neck: 0, jaw: 0, rLean: -0.08, rTwist: -0.5, rArm: [1.1, 0.6], rShield: [3.4, 1.6] } },
      // the rear: the forequarters up, a forepaw raised high, the jaws wide; she leans in over its neck, the spear cocked high
      { t: 0.38, e: "io", p: { ...STAND, ...SEAT, rx: -3, drop: 2.4, pitch: -0.7, arch: -0.08, neck: 0.75, hx: 1, hy: -1, jaw: 1, tail: -1.1,
        fNF: [13, 22], fFF: [8, 17], fNH: [2, 0], fFH: [4, 0], rLean: 0.42, rTwist: -0.7, rArm: [0.95, 0.5], rShield: [3.6, 1.2] } },
      // the swipe and the thrust together: the paw raked down and forward, the spear driven down past its head
      { t: 0.5, e: "in3", p: { ...STAND, ...SEAT, rx: 3, drop: 1, pitch: -0.2, arch: -0.1, neck: 0.25, hx: 3, hy: 1, jaw: 1, swipe: 1, tail: -0.6,
        fNF: [18, 6], fFF: [9, 5], fNH: [2, 0], fFH: [4, 0], rLean: 0.62, rTwist: 0.6, rHx: 1.4, rHy: 0.8, rArm: [1.22, 1.0], wrist: 0.2, rThrust: 1, rShield: [1.6, 3.6] } },
      { t: 0.6, e: "out", p: { ...STAND, ...SEAT, rx: 4, drop: 1.6, pitch: 0.06, arch: 0, neck: 0.06, hx: 3, hy: 2, jaw: 0.6, swipe: 0,
        fNF: [15, 0], fFF: [8, 0], fNH: [2, 0], fFH: [4, 0], rLean: 0.66, rTwist: 0.7, rHx: 1.6, rHy: 1, rArm: [1.18, 1.0], wrist: 0.25, rThrust: 1, rShield: [1.6, 3.6] } },
      // and back: the spear pulled free and lifted, the bear settling its forefeet
      { t: 0.8, e: "io", p: { ...STAND, ...SEAT, rx: 2, drop: 0.8, neck: 0.1, fNF: [6, 2], fFF: [4, 0], rLean: 0.24, rArm: [1.5, 0.75] } },
      { t: 1, e: "out", p: { ...STAND, ...SEAT } },
    ], ph),
  },
  special: {
    n: 12, ms: 1800, loop: true, lag: 0.12,
    pose: (ph) => {
      // the FROST SONG: the bear stands squared and still, its head raised; she sits up straight, lifts her
      // head and sings, the spear raised upright; the runes on the bear blaze and fade with the held note
      const s = Math.sin(ph * TAU), sw = 0.5 + 0.5 * Math.sin(ph * TAU - 1.6);
      return { ...STAND, drop: 0.4 + 0.4 * (0.5 + 0.5 * s), neck: 0.3 + 0.04 * s, hy: -0.6, tail: -0.5, glow: 0.55 + 0.45 * sw,
        ...SEAT, rLean: -0.1, rHy: -1.4, rHx: -0.4, rSing: 1, rArm: [2.0, 0.8 + 0.03 * s], wrist: 0, rShield: [1.6, 4.4], rCloak: 0.6 * s };
    },
  },
};
