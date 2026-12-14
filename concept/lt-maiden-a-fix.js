// ============ CONCEPT: the Shield-maiden on her white bear, option A "the clan's shield-maiden" ============
// The Rime Jarl's second in command (art/briefs/lieutenants-r1.md). Begun as a whole copy of
// fig-wolfrider.js (a rider astride a beast.js four-legger) with a new beast under her: a great
// white bear, about 1.6x the dire wolf (about 38 px at the shoulder, 92 nose to rump), long in
// the neck and low in the head as a sea bear is, heavy forearms on broad paws with dark claws.
// Its harness is fur and iron: a collar of dark wolf fur ringed with iron round its neck, an
// iron-studded breast strap, a war-saddle with a high cantle, and under it the Jarl's own teal
// saddle cloth with a flax border and iron studs (the echo of the chief: his mammoth wears it).
// She sits it at a soldier's size: copper braids under a silver circlet, a teal tunic under a
// short mail shirt, a white bear-fur mantle on her shoulders (the Jarl wears the white bear),
// a round shield painted teal and flax on the far arm, a straight sword in the near fist.
// Clips: walk (the bear's heavy four-beat walk, 8 frames), attack (the bear rears and swipes
// as she cuts down over its head), special (the FROST SONG: the bear stands, she lifts her
// head and sings, frost breath and a cold shimmer round her), loose (variant: the bare bear).
import { mat, flat } from "../src/render/pix/pix.js";
import { HUMAN, sampleKeys, ik } from "../src/render/pix/rig.js";
import { QUAD, scaledQuad, beastFrames, tailPts, walkGait, legChain } from "../src/render/pix/beast.js";

// the bear
const FUR = mat("#ebe7dc"), FURS = mat("#d2c8b2"), MUZ = mat("#ddd2bc"), BONE = mat("#ece0c4");
const NOSE = flat("#1e1a22"), EYEB = flat("#1e1a22"), GLB = flat("#8a96a8"), MOUTHB = flat("#3a1c24"), TONGUE = flat("#b8505c"), CLAW = flat("#3a3036");
// the harness
const LEATHER = mat("#4a3426"), FURB = mat("#5e4a3c"), IRON = mat("#7e8692", { contrast: 1.3 }), IRON_D = mat("#4e5560");
const CLOTH = mat("#2f5a58", { contrast: 1.15 }), FLAX = mat("#d8b868"), OAK = mat("#6a4a2e");
// the maiden
const SKIN = mat("#e8b892"), HAIR = mat("#c0703a"), TEAL = mat("#2c4e5a"), MAIL = mat("#8a929c", { contrast: 1.25 });
const FURW = mat("#ece8e0"), SILVER = mat("#c8d0d8", { contrast: 1.3 }), STEEL = mat("#d8e4ec", { contrast: 1.3 }), BRASS = mat("#c8a040");
const SHF = mat("#1f4048", { contrast: 1.1 }), CREAM = mat("#ece2c6");
const EYE = flat("#2a3a48"), LIP = flat("#b05a58"), MOUTH = flat("#4a2028");
const SMEAR = flat("#f4fcff", { emis: true, line: "#9ad8f2" }), SMEAR2 = flat("#c8e8f8", { emis: true, line: "#7ab8d8" });
const ICE = flat("#9ad8f2", { emis: true, line: "#3a86b0" }), ICEHOT = flat("#f4fcff", { emis: true, line: "#9ad8f2" }), BREATH = flat("#e4f4fc", { emis: true, line: "#a8d0e8" });

// The maiden's head, facing +x a quarter turned: copper hair (H, h a tone down) under a silver
// circlet (B), the face (S, s shadowed, N the nose), the near brow (b, two px) over the near eye
// and a single-px far brow over the far eye (E), a small mouth (M lips). Not mirrored halves:
// the far eye sits a pixel higher against the nose.
const HEAD = [
  "....HHHHHH...",
  "..HHHHHHHHH..",
  ".HHHHHHHHHHH.",
  ".HBBBBBBBBBB.",
  "hHHHsSbbSSbS.",
  "hHHHsSSESSES.",
  "hHHHsSSSSSSN.",
  ".hHHsSSSSSSS.",
  ".hHHHsSSSMS..",
  "..hHHHsSSS...",
  "...hh..ss....",
];
const swap = (rows, map) => rows.map((r, i) => map[i] ?? r);
const BLINK = swap(HEAD, { 5: "hHHHsSSsSSsS." });
// the war-cry on the cut: the mouth open
const CRY = swap(HEAD, { 8: ".hHHHsSSmmS..", 9: "..hHHHsSmS..." });
// the song: eyes shut, the mouth round and open
const SING = swap(HEAD, { 5: "hHHHsSSsSSsS.", 8: ".hHHHsSSSmm..", 9: "..hHHHsSSmm.." });
const LEG = { H: { m: HAIR }, h: { m: HAIR, bias: -1 }, B: { m: SILVER, fix: 3 }, S: { m: SKIN }, s: { m: SKIN, bias: -1 }, N: { m: SKIN, bias: 1 },
  b: { m: HAIR, fix: 0 }, E: { m: EYE }, M: { m: LIP }, m: { m: MOUTH } };

// The bear's head, facing +x: a long flat skull (W, w shaded), a dark eye (E) with a cold glint
// (g), the long Roman muzzle (C, c its underside), lit along its ridge (L), the black nose (N),
// the lip line (M). The ears are stamps of their own.
const BHEAD = [
  "...WWWWW..........",
  ".WWWWWWWWW........",
  "WWWWWWWWWWWW......",
  "WWWWWWWWEgWLLL....",
  "WWWWWWWWWWCCCCCLN.",
  "wWWWWWWWCCCCCCCNNN",
  "wwWWWWWCCCCCCMMMN.",
  ".wwWWWCCccccccc...",
  "..wwWWcccccc......",
  "...ww.cc..........",
];
const bswap = (rows, map) => { const out = rows.map((r, i) => map[i] ?? r); for (const k of Object.keys(map)) if (+k >= rows.length) out[+k] = map[k]; return out; };
const BBLINK = bswap(BHEAD, { 3: "WWWWWWWWWWWLLL...." });
// the roar: the jaw dropped, fangs and tongue in the dark
const BROAR = bswap(BHEAD, {
  5: "wWWWWWWWCCCCCTMTNN", 6: "wwWWWWWCCCMMMMMM..", 7: ".wwWWWCCMMRRRM....", 8: "..wwWWccMMRRMc....",
  9: "...ww.cccTMTcc....", 10: "......cccccc......",
});
const BLEG = { W: { m: FUR }, w: { m: FUR, bias: -1 }, E: { m: EYEB }, g: { m: GLB }, C: { m: MUZ }, c: { m: MUZ, bias: -1 }, L: { m: MUZ, fix: 3 },
  N: { m: NOSE }, M: { m: MOUTHB }, T: { m: BONE, fix: 4 }, R: { m: TONGUE } };
const BEAR_EAR = [".RR.", "RddR", "RRRR"];
const EARL = { R: { m: FUR }, d: { m: FURS, fix: 1 } }, EARL_F = { R: { m: FUR, bias: -1 }, d: { m: FURS, fix: 0 } };

export const BOX = { w: 96, h: 76, ox: 32, oy: 72 };
export const BONES = HUMAN;               // unused: the bear stands on beast.js's bones
// the bear's bones: about 1.6x the wolf's, heavier in the leg
const Q0 = { ...QUAD, spine: 30, height: 33, sh: [-1.5, 8], hip: [1.5, 6.5], foreU: 14, foreL: 12, hindU: 14.5, hindL: 12.5, paw: 2.4,
  neckAt: [1, 4], neck: 12, tailAt: [-0.5, 3], tail: [3, 2], far: [2.2, -1.6], foreX: 1, hindX: -3 };
// the fix pass: the bear grown 8% toward 1.6x the wolf (the rider is not)
const KB = 1.08, Q = scaledQuad(Q0, KB);
// the maiden: a soldier's size, a hair over the wolf rider
const R = { thigh: 6.6, shin: 6, spine: 8.2, upper: 5.5, fore: 5.5 };

// the sword is locked to the fist: the forearm's direction + GRIP + a small wrist
const GRIP = -1.15;
export const MUST = [["nearArm", "notOver", "eyes"]];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// A bear's leg: one welded tube from the shoulder or hip down to the paw, thick at the top,
// the forearm's fur shaggy at the back, a broad flat paw with dark claws.
const leg = (px, l, z, bias) => {
  const { j, k, a } = l, near = !l.far, o = { bias, cast: 1, weld: near ? 4 : 0, weldRoot: near ? 7 : 0 };
  if (l.fore) {
    px.limb(legChain(l), [5.4, 3.9, 3], FUR, z, o);
    if (near) px.ellipse(j[0] - 0.6, j[1] - 0.8, 5.6, 6.7, FUR, z + 0.01, { ...o, rot: 0.3, weld: 4, weldRoot: 0 });
    // the shag down the back of the forearm
    const mx = (k[0] + a[0]) / 2, my = (k[1] + a[1]) / 2;
    px.poly([[k[0] - 2.6, k[1] - 1], [mx - 4.4, my + 1.4], [a[0] - 2.4, a[1] - 0.6]], FUR, z + 0.005, { ...o, weld: 0, weldRoot: 0, round: 0.5 });
  } else {
    const mx = (j[0] + k[0]) / 2, my = (j[1] + k[1]) / 2, dx = k[0] - j[0], dy = k[1] - j[1], d = Math.hypot(dx, dy) || 1;
    px.limb(legChain(l), [6.9, 3.7, 3], FUR, z, o);
    px.ellipse(mx + (dy / d) * 3.4 - (dx / d) * 2, my - (dx / d) * 3.4 - (dy / d) * 2, 5.4, 5.4, FUR, z + 0.01, { ...o, weld: 4, weldRoot: 0 });
  }
  // the paw: flat on the ground, tipped up a little in the air; the claws at its toe
  const up = cl(l.lift / 4, 0, 1), pa = 0.05 + up * (Math.atan2(a[1] - k[1], a[0] - k[0]) - 0.5 - 0.05);
  const tx = a[0] + Math.cos(pa) * 4.8, ty = a[1] + 0.6 + Math.sin(pa) * 4.3;
  px.capsule(a[0] - 0.6, a[1] + 0.4, 3, tx, ty, 2.4, FUR, z, { ...o, weld: 0, weldRoot: 0 });
  for (let i = 0; i < 3; i++) px.dot(tx + 1.6 + Math.cos(pa) * 0.6, ty + 0.2 - i * 1.1 + Math.sin(pa) * 0.6 + 1, CLAW, z + 0.02, { noLine: true });
};

// ---- the bear ----------------------------------------------------------------------
const drawBear = (px, F, o) => {
  const { b, b1, b2 } = beastFrames(F, Q), p = b.p;
  const hx = Math.round(b.K[0]), hy = Math.round(b.K[1]);
  const BID = px.body(1);
  leg(px, b.FH, 1, -1);
  leg(px, b.FF, 1.2, -1);

  // the stub of a tail
  const t = tailPts(b, b1, b2);
  px.part();
  px.capsule(t[0][0], t[0][1], 2.6, t[2][0], t[2][1], 1.6, FUR, 2.5);

  // the body: a deep chest, a long barrel, a round rump; the shoulders a little proud of the back
  const ch = b.at(0.26, 0, (8.4) * KB), hn = b.at(-0.34, 0, (7.2) * KB), wa = b.at(-0.06, 0, (7.4) * KB), hm = b.at(0.36, 0, (2.6) * KB);
  px.ellipse(ch[0], ch[1], 12.3, 11.6, FUR, 4, { rot: b.ang(0.26) });
  px.capsule(ch[0] - 2, ch[1] - 0.4, 10.4, wa[0], wa[1], 9.7, FUR, 4);
  px.ellipse(hn[0], hn[1], 10.4, 10.2, FUR, 4);
  px.ellipse(hm[0], hm[1] - 1.2, 7.8, 6.2, FUR, 4.01, { weld: 4 });
  // the cream belly and the shaded underside
  const be0 = b.at(0.3, 0, (16.4) * KB), be1 = b.at(-0.28, 0, (14.6) * KB);
  px.capsule(be0[0], be0[1], 2.8, be1[0], be1[1], 2.6, FURS, 4.02, { weld: 3 });
  // the neck: long, low, thick at the shoulder
  const n0 = b.at(0.44, 1, (6) * KB), n1 = [b.K[0] - 2.4, b.K[1] + 2];
  px.capsule(n0[0], n0[1], 8.2, n1[0], n1[1], 5.6, FUR, 4.3, { weld: 4 });
  px.capsule(n0[0] + 3, n0[1] + 5, 3.6, n1[0] + 1.6, n1[1] + 3.4, 2.6, FURS, 4.32, { weld: 3 });

  const ride = o.variant !== "loose";
  if (ride) {
    px.body(0);
    // the fur collar ringed with iron
    const c0 = b.at(0.47, 2.4, (-0.4) * KB), c1 = b.at(0.47, 5.2, (13.6) * KB);
    px.part();
    px.capsule(c0[0], c0[1], 2.6, c1[0], c1[1], 2.4, FURB, 7.6, { floor: 1 });
    const ring = mix(c0, c1, 0.55);
    px.ellipse(ring[0] + 1.6, ring[1], 1.5, 1.5, IRON, 7.65, { fix: 2 });
    // the breast strap down the chest to the girth, iron studs on it
    const bs0 = mix(c0, c1, 0.7), bs1 = b.at(0.16, 0, (18) * KB);
    px.part();
    px.line(bs0[0], bs0[1], bs1[0], bs1[1], LEATHER, 7.62, { fix: 1 });
    px.line(bs0[0] + 0.8, bs0[1], bs1[0] + 0.8, bs1[1], LEATHER, 7.62, { fix: 1 });
    for (let u = 0.2; u < 0.95; u += 0.25) { const q = mix(bs0, bs1, u); px.dot(q[0] + 0.4, q[1], IRON, 7.64, { fix: 3, noLine: true }); }
    // the saddle cloth: the Jarl's teal, a flax border and iron studs, swinging a beat behind
    const vx = cl(b.W[0] - b1.W[0], -3, 3), sw = cl(-vx * 0.6, -1.6, 1.6);
    const s0 = b.at(0.3, 0, (-2) * KB), s1 = b.at(-0.32, 0, (-2) * KB), d0 = b.at(0.27, 0, (13) * KB), d1 = b.at(-0.3, 0, (13) * KB);
    px.part(); const cid = px._pid;
    px.poly([s0, s1, [d1[0] + sw, d1[1]], [d0[0] + sw, d0[1]]], CLOTH, 7.4, { round: 0.6, cast: 1 });
    px.toneLine(d1[0] + sw, d1[1] - 1.4, d0[0] + sw, d0[1] - 1.4, 2, cid);
    px.line(d1[0] + sw, d1[1] - 0.4, d0[0] + sw, d0[1] - 0.4, FLAX, 7.42, { fix: 2 });
    for (let u = 0.1; u < 1; u += 0.2) { const q = mix([d1[0] + sw, d1[1] - 2], [d0[0] + sw, d0[1] - 2], u); px.dot(q[0], q[1], IRON, 7.44, { fix: 3, noLine: true }); }
    // the girth under the belly
    const g0 = b.at(0.12, 0, (11) * KB), g1 = b.at(0.14, 0, (18.4) * KB);
    px.part();
    px.line(g0[0], g0[1], g1[0], g1[1], LEATHER, 7.36, { fix: 1 });
    px.line(g0[0] + 1, g0[1], g1[0] + 1, g1[1], LEATHER, 7.36, { fix: 1 });
    // the war-saddle: a dark seat, a high cantle behind, a pommel before, iron-shod
    const sa = b.at(0.08, 0, (-2.6) * KB), sb = b.at(-0.08, 0, (-2.6) * KB);
    px.part();
    px.poly([[sb[0] - 1, sb[1] - 4], [sb[0] + 1.4, sb[1] - 4.2], [sb[0] + 2, sb[1] + 1], [sa[0] + 2, sa[1] + 1], [sa[0] + 2.6, sa[1] - 1.4], [sa[0] + 3.6, sa[1] - 1.2], [sa[0] + 3.6, sa[1] + 2.2], [sb[0] - 1.4, sb[1] + 2.2]], LEATHER, 7.5, { round: 0.7, floor: 1 });
    px.line(sb[0] - 1, sb[1] - 4, sb[0] + 1.4, sb[1] - 4.2, IRON, 7.52, { fix: 3 });
  }

  // the head, with its ears
  px.body(0);
  const grid = p.blink ? BBLINK : p.jaw > 0.5 ? BROAR : BHEAD;
  px.part();
  px.stamp(BEAR_EAR, hx + 1, hy - 3, EARL_F, 5.5, { ax: 1, ay: 2 });
  px.part();
  px.stamp(grid, hx, hy, BLEG, 6, { ax: 5, ay: 4, ball: [7, 4, 9, 6], cast: 1 });
  px.part();
  px.stamp(BEAR_EAR, hx - 2, hy - 3, EARL, 6.5, { ax: 1, ay: 2 });
  if (ride) {
    // a headstall: a strap behind the eye with an iron boss on the brow
    px.part();
    px.line(hx - 1, hy - 4, hx + 1, hy + 4, LEATHER, 6.6, { fix: 1 });
    px.dot(hx, hy - 3, IRON, 6.62, { fix: 3 });
  }

  // the near legs, in front of it all
  px.body(1);
  leg(px, b.NH, 7, 0);
  leg(px, b.NF, 7.2, 0);
  px.body(0);
  return { b, b1, b2 };
};

export const draw = (px, F, o = {}) => {
  const { b, b1 } = drawBear(px, F, o), p = b.p;
  const mouthB = [b.K[0] + 10, b.K[1] + 2];
  if (o.variant === "loose") return { mouthB };
  // the seat: in the saddle, a beat behind the back
  const s0 = b.at(0.0, 0, (-2.2) * KB), s1 = b1.at(0.0, 0, (-2.2) * KB);
  const H = s0;
  const lean = p.rLean ?? 0.15, sp = R.spine;
  const C = [H[0] + Math.sin(lean) * sp, H[1] - Math.cos(lean) * sp];
  const N = [C[0] + Math.sin(lean) * 1.4 + 1.2 + (p.rHx ?? 0), C[1] - 2.2 + (p.rHy ?? 0)];
  const tw = p.rTwist ?? 0, sN = [C[0] - 2.6 + tw * 1.4, C[1] + 0.9], sF = [C[0] + 2.4 - tw * 1.4, C[1] - 0.1];
  const hx = Math.round(N[0]), hy = Math.round(N[1]);
  const vx = cl((s0[0] - s1[0]) * 1.6, -2.4, 2.4), vy = cl(s0[1] - s1[1], -2, 2);

  // the back braid: swinging behind her a beat late
  const bv = cl(-vx * 0.8, -1.6, 1.6), bu = cl(-vy * 0.6, -1, 1);
  px.part();
  const br = [[hx - 5, hy - 2], [hx - 7 + bv * 0.5, hy + 2 + bu], [hx - 8 + bv, hy + 6 + bu], [hx - 8.4 + bv * 1.4, hy + 9.4 + bu]];
  for (let i = 0; i < 3; i++) px.capsule(br[i][0], br[i][1], 1.5 - i * 0.2, br[i + 1][0], br[i + 1][1], 1.3 - i * 0.2, HAIR, 7.4, { bias: -1, cast: 0 });
  px.dot(br[3][0], br[3][1] + 1, LEATHER, 7.42);

  // the far arm and the round shield on it, held before her
  const grip = [C[0] + 6.2 + (p.rShX ?? 0), C[1] + 3.6 + (p.rShY ?? 0)], fa = ik(sF[0], sF[1], grip[0], grip[1], R.upper, R.fore, 1);
  px.part();
  px.limb([sF, fa.mid, fa.end], [1.8, 1.6, 1.5], MAIL, 7.6, { bias: -1 });

  // the near leg: the knee forward on the bear's flank, the boot hanging in a stirrup
  const hp = [H[0] - 0.4, H[1] + 0.4], ft = [H[0] + 5.6 + (p.rKnee ?? 0), H[1] + 9.6];
  const lg = ik(hp[0], hp[1], ft[0], ft[1], R.thigh, R.shin, -1);
  px.part();
  px.capsule(hp[0], hp[1], 2.6, lg.mid[0], lg.mid[1], 2.1, TEAL, 8, { cast: 1, floor: 1 });
  px.capsule(lg.mid[0], lg.mid[1], 2, lg.end[0], lg.end[1] - 0.6, 1.6, LEATHER, 8, { cast: 1, floor: 1 });
  px.capsule(lg.end[0] - 0.4, lg.end[1] - 0.2, 1.7, lg.end[0] + 3, lg.end[1] + 0.8, 1.3, LEATHER, 8.02, { cast: 1, floor: 1 });
  px.line(lg.end[0] - 1.2, lg.end[1] + 1.6, lg.end[0] + 2.6, lg.end[1] + 1.8, IRON, 8.04, { fix: 3 });      // the stirrup's tread
  px.line(lg.mid[0] - 1.8, lg.mid[1] + 1.8, lg.mid[0] + 1.6, lg.mid[1] + 2, FURW, 8.04, { fix: 3 });       // fur at the boot's cuff

  // the body: a teal tunic skirt under a short mail shirt, a belt, the bear-fur mantle on the shoulders
  const hemY = H[1] + 4, sw = cl(-vx * 1.0, -2, 2);
  px.part(); const tab = px._pid;
  px.poly([[C[0] - 4, C[1] - 1.2], [C[0] + 3.6, C[1] - 1.2], [C[0] + 4.2, C[1] + 2.6], [H[0] + 4.2, H[1] - 1], [H[0] + 4.6, hemY - 0.4], [H[0] + 2.4, hemY + 1.2], [H[0] + 0.4, hemY - 0.2],
    [H[0] - 2 + sw, hemY + 1.4], [H[0] - 4 + sw, hemY - 0.2], [H[0] - 4.6, H[1] - 2], [C[0] - 4.8, C[1] + 2.6]], TEAL, 8.5, { round: 0.92, cast: 1 });
  px.toneLine(H[0] + 1.4, H[1] - 1, H[0] + 1.2, hemY - 1, -1, tab);
  px.part();
  px.poly([[C[0] - 4.4, C[1] - 1.4], [C[0] + 3.8, C[1] - 1.4], [C[0] + 4.4, C[1] + 2.6], [H[0] + 4.4, H[1] - 1.8], [H[0] - 4.8, H[1] - 1.8], [C[0] - 5, C[1] + 2.6]], MAIL, 8.55, { round: 0.92, cast: 1 });
  px.poly([[H[0] - 4.8, H[1] - 3.2], [H[0] + 4.4, H[1] - 3.2], [H[0] + 4.5, H[1] - 1.6], [H[0] - 4.9, H[1] - 1.6]], LEATHER, 8.6, { round: 0.92, floor: 1 });
  px.rect(H[0] + 1, H[1] - 3.2, 1.8, 1.6, BRASS, 8.62, { fix: 3 });
  px.part();
  px.poly([[C[0] - 4.8, C[1] - 2.4], [C[0] + 3.8, C[1] - 2.2], [C[0] + 4.6, C[1] + 1], [C[0] - 1, C[1] + 1.8], [C[0] - 5.6, C[1] + 2.6]], FURW, 8.7, { round: 0.8, cast: 1 });
  for (const x of [-5, -2.4, 0.4, 3]) px.dot(C[0] + x, C[1] + 1.6 + (x < 0 ? 0.4 : 0), FURW, 8.7, { noLine: true });

  // the shield: a rim of iron, the face in teal and flax quarters, an iron boss
  const sc = [fa.end[0] - 0.6, fa.end[1] - 1.6];   // a little up and back, so the boss clears the sword fist
  px.part();
  px.ellipse(sc[0], sc[1], 6.8, 8, IRON_D, 8.87, { fix: 0, cast: 1 });      // the dark line where it lies over her
  px.ellipse(sc[0], sc[1], 6, 7.2, IRON, 8.88, { cast: 1 });
  px.part(); const shid = px._pid;
  px.ellipse(sc[0], sc[1], 5, 6.2, SHF, 8.9, { cast: 1, round: 0.6 });
  // two quarters in teal, cut to the face's own round (a pie, so nothing past the rim is painted)
  const pie = (a0) => { const pts = [[sc[0], sc[1]]]; for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * (Math.PI / 2); pts.push([sc[0] + Math.cos(a) * 5, sc[1] + Math.sin(a) * 6.2]); } return pts; };
  // a cream device: a cross over the dark field, its arms to the rim
  px.line(sc[0], sc[1] - 5.6, sc[0], sc[1] + 5.6, CREAM, 8.92, { fix: 3, noLine: true });
  px.line(sc[0] - 4.4, sc[1], sc[0] + 4.4, sc[1], CREAM, 8.92, { fix: 3, noLine: true });
  px.part();
  px.ellipse(sc[0] + 0.2, sc[1] - 0.2, 1.8, 1.8, STEEL, 8.95, {});
  px.dot(sc[0] - 0.4, sc[1] - 0.8, ICEHOT, 8.96, { noLine: true });

  // the head
  const g = p.rSing > 0.5 ? SING : p.rBlink ? BLINK : (p.rCry ?? 0) > 0.5 ? CRY : HEAD;
  px.part();
  px.stamp(g, hx, hy, LEG, 9.5, { ax: 6, ay: 8, cast: 2, ball: [7, 5.5, 7, 6.5] });
  // the near braid down over the shoulder
  px.part();
  const nb = [[hx - 2, hy + 1], [hx - 2.4 + bv * 0.3, hy + 4.4], [hx - 2 + bv * 0.5, hy + 7.6]];
  for (let i = 0; i < 2; i++) px.capsule(nb[i][0], nb[i][1], 1.3, nb[i + 1][0], nb[i + 1][1], 1.1, HAIR, 9.6, { cast: 1 });
  px.dot(nb[2][0], nb[2][1] + 1, LEATHER, 9.62);
  for (let i = 0; i < 2; i++) { const q = mix(nb[i], nb[i + 1], 0.5); px.dot(q[0] - 0.6, q[1], HAIR, 9.61, { fix: 1, noLine: true }); }

  // the near arm and the sword: a straight blade, an iron guard, a brass pommel
  const [ang, reach] = p.rArm ?? [1.0, 0.7], len = R.upper + R.fore;
  const na = ik(sN[0], sN[1], sN[0] + Math.sin(ang) * reach * len, sN[1] + Math.cos(ang) * reach * len, R.upper, R.fore, 1);
  const hd = na.end, fAng = Math.atan2(hd[1] - na.mid[1], hd[0] - na.mid[0]), la = fAng + GRIP + cl(p.wrist || 0, -0.9, 0.9), d = [Math.cos(la), Math.sin(la)], nn = [-d[1], d[0]];
  const at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
  px.part(); px.tag("weapon");
  px.capsule(...at(-2.6), 0.9, ...at(1.6), 0.9, LEATHER, 10);
  px.dot(...at(-3.2), BRASS, 10.02, { fix: 3 });
  px.part();
  px.line(...at(1.8, -2.4), ...at(1.8, 2.4), IRON, 10.04, { fix: 2 });
  px.poly([at(2.4, -1.1), at(14.6, -0.8), at(16.4, 0), at(14.6, 0.8), at(2.4, 1.1)], STEEL, 10.05, { round: 0.5 });
  px.line(...at(3, 0), ...at(13.4, 0), STEEL, 10.06, { fix: 4, noLine: true });
  px.part();
  px.ellipse(sN[0] - 0.2, sN[1] + 0.2, 2.2, 2, FURW, 10.3, { cast: 0 });
  px.tag(null); px.part(); px.tag("nearArm");
  px.limb([[sN[0], sN[1] + 0.6], na.mid, hd], [1.8, 1.6, 1.5], MAIL, 10.5, { cast: 1 });
  const w0 = mix(na.mid, hd, 0.5);
  px.capsule(w0[0], w0[1], 1.8, hd[0], hd[1], 1.6, LEATHER, 10.55, { cast: 1, floor: 1, wrap: true });
  px.part();
  px.ellipse(hd[0], hd[1], 1.7, 1.7, SKIN, 10.7);
  px.tag(null);
  const song = p.rSong ?? 0;
  return { sword: { hd, d, nn }, mouth: [hx + 5, hy + 1], mouthB, C, light: song > 0.05 ? { x: hx + 8, y: hy - 4, r: 14 + 16 * song, col: "#9ad8f2", k: 0.3 * song } : null };
};

// the cut's smear, the bear's swipe, and the frost song's breath and shimmer
export const fx = (px, F, info, clip) => {
  const p = F.sk.p, l = F.lag1.p;
  if (clip === "attack" && info.sword && (p.rChop ?? 0) > 0.5 && (l.rChop ?? 0) < 1.01) {
    const { hd, d, nn } = info.sword, at = (f, s = 0) => [hd[0] + d[0] * f + nn[0] * s, hd[1] + d[1] * f + nn[1] * s];
    px.poly([at(17, 1), at(10, 7), at(2, 6.4), at(9, 2)], SMEAR2, 20, { noLine: true });
    px.poly([at(16, 0.6), at(11, 4.6), at(6, 4.4), at(10, 1.6)], SMEAR, 20.1, { noLine: true });
  }
  if (clip === "attack" && (p.swipe ?? 0) > 0.5 && (l.swipe ?? 0) < 0.5) {
    // three claw rakes before the paw
    const b = F.sk.p, cx = (info.mouthB?.[0] ?? 30) + 2, cy = (info.mouthB?.[1] ?? -30) + 10;
    for (let i = 0; i < 3; i++) px.poly([[cx - 4 + i * 2.6, cy - 8 + i], [cx + 3 + i * 2.6, cy + 4 + i], [cx + 1.8 + i * 2.6, cy + 4.4 + i]], SMEAR, 20, { noLine: true });
  }
  const song = p.rSong ?? 0, ph = p.rPh ?? 0;
  if (clip === "special" && song > 0.1 && info.mouth) {
    const [mx, my] = info.mouth;
    // the breath: three puffs rising forward from her mouth, each born small and swelling as it climbs
    for (let i = 0; i < 3; i++) {
      const u = (ph * 2 + i / 3) % 1, r = (1 + u * 3.2) * song;
      const x = mx + 2 + u * 13, y = my - 1 - u * 9 + Math.sin(u * 6 + i) * 1.2;
      if (r < 0.8) continue;
      px.ellipse(x, y, r * 1.2, r, BREATH, 20, { noLine: u > 0.7, round: 0.3 });
      if (r > 1.6) px.ellipse(x - r * 0.3, y - r * 0.3, r * 0.5, r * 0.4, ICEHOT, 20.1, { noLine: true });
    }
    // the shimmer: a ring of ice glints round her, turning, and a few rising motes
    const C = info.C, n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ph * Math.PI * 2 * 0.5, rx = 13 + 2 * song, ry = 4 + song;
      const x = C[0] + Math.cos(a) * rx, y = C[1] + 7 + Math.sin(a) * ry;
      const tw = Math.sin(ph * Math.PI * 8 + i * 2.1);
      if (tw < -0.3) continue;
      px.dot(x, y, tw > 0.5 ? ICEHOT : ICE, 19 + (Math.sin(a) > 0 ? 1.5 : -10), {});
      if (tw > 0.8 && song > 0.6) { px.dot(x - 1, y, ICE, 19.5, { noLine: true }); px.dot(x + 1, y, ICE, 19.5, { noLine: true }); px.dot(x, y - 1, ICE, 19.5, { noLine: true }); px.dot(x, y + 1, ICE, 19.5, { noLine: true }); }
    }
    for (let i = 0; i < 4; i++) {
      const u = (ph * 1.5 + i * 0.27) % 1;
      px.dot(C[0] - 8 + i * 5, C[1] + 8 - u * 22, u > 0.7 ? ICE : ICEHOT, 21, { noLine: true });
    }
  }
};

// ---- the poses ---------------------------------------------------------------------
const TAU = Math.PI * 2;
const STAND = { drop: 0.6, pitch: 0.03, arch: 0.04, neck: -0.05, hx: 0, hy: 0, jaw: 0, tail: -0.4, curl: 0.2,
  fNF: [0, 0], fFF: [3, 0], fNH: [-1, 0], fFH: [3, 0] };
const SEAT = { rLean: 0.15, rArm: [1.05, 0.66], rTwist: 0, rHx: 0, rHy: 0, rKnee: 0, rBlink: 0, rCry: 0, rChop: 0, rSing: 0, rSong: 0, rPh: 0, rShX: 0, rShY: 0, wrist: 0.8 };

const bearWalk = (ph) => {
  const g = walkGait(ph, { travel: 26, duty: 0.64, lift: 4.2, bob: 1.2, rock: 0.045, flex: 0.05, nod: 0.08, foreX: 1, hindX: 1 });
  // the heavy roll: the head swings low and lifts with each forefoot
  return { ...STAND, ...g, neck: -0.08 + g.nod, hy: 0.6 * Math.sin(ph * TAU * 2), tail: -0.4 + 0.1 * Math.sin(ph * TAU) };
};

export const CLIPS = {
  walk: {
    n: 8, ms: 960, loop: true, lag: 0.12,
    pose: (ph) => {
      const w = bearWalk(ph), s2 = Math.sin(ph * TAU * 2 - 1.2);
      return { ...w, ...SEAT, rLean: 0.17 + 0.03 * s2, rHy: 0.4 * s2, rArm: [1.05 + 0.05 * s2, 0.66], rShY: 0.3 * s2 };
    },
  },
  attack: {
    n: 14, ms: 1300, loop: false, lag: 0.1,
    pose: (ph) => sampleKeys([
      { t: 0, p: { ...STAND, ...SEAT } },
      // the gather: the bear sinks onto its haunches, she draws the sword up and back
      { t: 0.16, e: "out", p: { ...STAND, ...SEAT, rx: -2, drop: 3, pitch: 0.12, arch: 0.12, neck: -0.12, fNH: [2, 0], fFH: [5, 0],
        rLean: 0.3, rArm: [3.35, 0.86], rTwist: -0.5, wrist: 0.2 } },
      // the rear: up on its hind legs, forepaws high, jaws wide; she holds the blade over her head
      { t: 0.34, e: "io", p: { ...STAND, ...SEAT, rx: -5, drop: -1, pitch: -0.62, arch: 0.08, neck: 0.55, jaw: 1, tail: -0.9,
        fNF: [-10, 14], fFF: [-7, 16], fNH: [6, 0], fFH: [9, 0], rLean: 0.5, rArm: [3.5, 0.9], rTwist: -0.6, rCry: 1, wrist: 0.35, rShY: -1 } },
      { t: 0.44, e: "io", p: { ...STAND, ...SEAT, rx: -5.4, drop: -1.4, pitch: -0.68, arch: 0.06, neck: 0.62, jaw: 1, tail: -0.9,
        fNF: [-6, 18], fFF: [-9, 14], fNH: [6, 0], fFH: [9, 0], rLean: 0.52, rArm: [3.55, 0.9], rTwist: -0.6, rCry: 1, wrist: 0.4, rShY: -1 } },
      // the swipe and the cut: the near paw raked forward and down, the blade brought over its head
      { t: 0.52, e: "in3", p: { ...STAND, ...SEAT, rx: 0, drop: 0, pitch: -0.3, arch: -0.04, neck: 0.3, hx: 2, jaw: 1, tail: -0.6, swipe: 1,
        fNF: [16, 8], fFF: [4, 14], fNH: [5, 0], fFH: [8, 0], rLean: 0.42, rArm: [0.55, 0.96], rTwist: 0.6, rHx: 1.2, rCry: 1, rChop: 1, wrist: 0.6 } },
      // down: the forefeet slam to the road, the follow-through
      { t: 0.68, e: "out", p: { ...STAND, ...SEAT, rx: 3, drop: 2.4, pitch: 0.1, arch: -0.06, neck: 0.02, hx: 2, jaw: 0.6, swipe: 1,
        fNF: [9, 0], fFF: [6, 0], fNH: [4, 0], fFH: [6, 0], rLean: 0.36, rArm: [0.4, 0.95], rTwist: 0.7, rHx: 1.4, rHy: 0.6, rChop: 0, wrist: 0.25 } },
      { t: 0.86, e: "io", p: { ...STAND, ...SEAT, rx: 1, drop: 1, neck: -0.02, fNF: [4, 2], fFF: [3, 0], fNH: [1, 0], fFH: [3, 0], rLean: 0.2, rArm: [1.2, 0.7] } },
      { t: 1, e: "out", p: { ...STAND, ...SEAT } },
    ], ph),
  },
  special: {
    n: 12, ms: 1800, loop: false, lag: 0.12,
    pose: (ph) => {
      // the song swells in, holds, and fades; the bear plants itself and lifts its head with her
      const song = ph < 0.18 ? ph / 0.18 : ph > 0.85 ? (1 - ph) / 0.15 : 1, e = song * song * (3 - 2 * song);
      const br = Math.sin(ph * TAU * 2);
      return { ...STAND, drop: 0.6 + 0.6 * br * e, neck: -0.05 + 0.3 * e, hy: -0.5 * e, tail: -0.4,
        ...SEAT, rLean: 0.15 - 0.12 * e, rHx: -0.6 * e, rHy: -1.2 * e + 0.2 * br * e, rSing: e > 0.4 ? 1 : 0, rSong: e, rPh: ph,
        rArm: [1.05 - 0.5 * e, 0.66 + 0.1 * e], wrist: 0.8 - 0.4 * e, rShX: -0.6 * e, rShY: 0.6 * e };
    },
  },
};
CLIPS.idle = { ...CLIPS.walk, n: 1, ms: 1000, pose: () => ({ ...STAND, ...SEAT }) };
