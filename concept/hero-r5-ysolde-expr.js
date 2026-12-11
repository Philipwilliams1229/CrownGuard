// Hero style round 5, step 2: the expression sheet, a copy of hero-r5-ysolde-base.js (only the face differs per clip).
// Hero style round 5, step 1 (art/briefs/hero-style.md, "# Round 5"): a copy of hero-r4-ysolde-2.js with smaller, plainer hands.
// Hero style round 4 (art/briefs/hero-style.md, "# Round 4", step 1), the hands pass, from a copy of hero-r3-ysolde-1.js:
// only the hands, wrists and grip changed. The staff fist holds still on the breath frames (the shoulders drop, the
// hand stays on the pole), so nothing slides in the grip.
// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"), version 1 "fixed", from a copy of hero-r2-ysolde-o1.js.
// Round 2's note: Ysolde the Stormcaller, attempt O1, the detailed
// RPG style. About three heads tall, turned three-quarters to our right with her weight on the near foot, the staff
// planted and held out to her side, her free hand at her hip. Lit the way today's figure is: one sun from the upper
// left, each material a ramp of five tones (a few highlight pixels, a lit left / top edge, the body tone, the shaded
// right, a deep shade) laid in clusters along folds and strands, and a one-pixel line that is a dark tint of what it
// bounds, inside and out.
// The drawing exists once, as three grids: BODY (her), STAFF (the staff alone, planted, so a breath never moves it)
// and HAND (the staff hand, laid over the staff). The grids were laid out with a scratch painter (shapes lit from the
// upper left, then outlined) and finished pixel by pixel; the file is the grids.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Ysolde the Stormcaller, round 5, expression sheet";
export const NOTE = "Round 5 expression sheet on the base (a copy, body pixel for pixel): idle, happy (a pleased smirk, squinting), angry (a cold glare, brows down, lips pressed), surprised (one brow up, eyes wide, a small o), hurt (eyes screwed shut, teeth set), shout (casting: fierce brows, wide eyes, mouth open), worn (heavy lids, brows up in the middle, mouth down). Only the face changes.";
export const LEGEND = {
  // hair: highlight, light, base, shade, deep, line
  A: "#ffffff", B: "#eff2fb", C: "#d8ddee", D: "#b2b8d3", E: "#8a90b0", F: "#4b4e72",
  // skin: highlight, light, base, shade, deep, line
  G: "#fff2e2", H: "#f7dcc2", I: "#ecc6a5", J: "#d39f83", K: "#ac7663", L: "#6e4438",
  // robe: highlight, light, base, shade, deep, line
  M: "#8a88dc", N: "#5c59b4", O: "#433f94", P: "#322e74", Q: "#242058", R: "#15123a",
  // mant: highlight, light, base, shade, deep, line
  S: "#b2bacb", T: "#8c94a8", U: "#6c7488", V: "#545a6e", W: "#3e4356", X: "#23263a",
  // silv: highlight, light, base, shade, deep, line
  Y: "#ffffff", Z: "#e4eaf7", a: "#bac4da", b: "#8894b2", c: "#5f6a88", d: "#353d58",
  // belt: highlight, light, base, shade, deep, line
  e: "#8a6a8e", f: "#6a4c6e", g: "#523a56", h: "#3e2b42", i: "#2c1e30", j: "#190f1c",
  // boot: highlight, light, base, shade, deep, line
  k: "#6a6690", l: "#4c4970", m: "#3a3756", n: "#2a283f", o: "#1f1d30", p: "#141224",
  // wood: highlight, light, base, shade, deep, line
  q: "#ad885f", r: "#88694b", s: "#67513c", t: "#4b3a2b", u: "#34281d", v: "#1e150e",
  // crys: highlight, light, base, shade, deep, line
  w: "#ffffff", x: "#d8f2ff", y: "#a6dcff", z: "#6cb4ec", 0: "#3c80c4", 1: "#1f4f8a",
  // face: eye white, iris (storm blue), pupil, lips, blush, lash line
  2: "#f6f4fb", 3: "#5f86c8", 4: "#1d1b36", 5: "#c4747a", 6: "#ec9e96", 7: "#2e2240",
};
const BODY = [
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  ".....................FFFFFFFF.........................",
  "...................FBAABBBCCEBF.......................",
  "................FFBAAABBCCCCEBCFF.....................",
  "...............FBAABBBCCCCDCEBBCDF....................",
  "..............FBABBCCCDDCCDCEBBCDDF...................",
  "..............FBBBCCCDDCCDDDEBCCDDEF..................",
  ".............FBBBCCDDCCCDDCDDEBBCDDEF.................",
  ".............FBBCCDCCCDDCCDDDEEBBCDEF.................",
  ".............FACDDCCDEELLLLLEEDBBCDEF.................",
  ".............FACCDCDEEJJJJJJJJJJDBCEF.................",
  ".............FACCDDCEDL...IIJ..LCBCEF.................",
  ".............FBACDCDEEL7777IJ777CBCEF.................",
  ".............FBACDDCEEL2242IJ34JCBBEF.................",
  ".............FBACCDDEELI33IIJ33LCBBEF.................",
  ".............FCACDCDELIIIIIIJJKLCBBEF.................",
  ".............FCACDDDEL66IIIIKKK6DCBEF.................",
  ".............FCBACDDELHIIIIJJKLEDBCEF.................",
  ".............FCBACDEFLHHIJ55KLFEDBCEF.................",
  ".............FCBACDEEFLHIIJKLFEDBCEF..................",
  "..........FBBCACDDEEEFFLLLLLFEDBCDF...................",
  "........FBBBCDDXXXXXXXLJKKLX.FCBCDFXX.................",
  "......FBBCCRRXSSTTTTUUVZLIJKLFCBDEFTUX................",
  "....FBBCDRNNXSTTTUUUUUWZZaabcFDBCEFUVX................",
  "...FBBCDRNNOXTTUUUUUUUWWZNdwydFCBDFUWX................",
  "..FBBCCDRNNOXTUUUUUUVUWXZNOz0QFCDFVVWX................",
  "..FBBCDRNNOOXUVVVVVVXVXXZNO11QaFDFWWWX................",
  "..FBBCDRNNOXZaabbcbccddNOOPQdabbbcccddX...............",
  "..FBCDERNNOOPOPPQQRNNOOOOOOPPQQRRNNPOPQR..............",
  "..FBCDERN.OOPOPPQQRNNOOOOOPPPQQQRNNOPPPQR.............",
  "...FCDERNNOOPOZaabRNOOOOOOOOPPQQORNNOOPPQR............",
  "......RNNNOOPRLHHHIJLRRRRRRRRRRRRRNNOOPPQR............",
  "......RNNOOOPRLHIIIKLggggggghhhii.NNOOPPR.............",
  "......RNNOOOPRLIIIJKLggggZZbhfhii..NaOPRa.............",
  "......RZNOOPPRLLLLLLLggggZjchhhii...Naaa..............",
  ".......RZZZZZRRRRRRRRRRRRRRRRRRRR.....................",
  ".....FBCRRRDDEELRLLLLOOOOOPZQPbQQR....................",
  "......FBCBCDDEFDNNNPNOOOOOPZQPaQQR....................",
  "......FBCBCDEEFDNNNPNOOOOOPZQPbQQR....................",
  "......FBCCBDEFFDNNNPNOOOOOPZQPaQOR....................",
  "......FCBCBDEFFNNNNPNOOOOOOZQPbQOQR...................",
  ".......FBCBDEFRNNNNPNOOOOOOZQPaQOQR...................",
  ".......FCBFCEFRNNNNPNOOPOOOZQ1x1OQR...................",
  "........FDFFDFRNNNNPNOOPOOOZQPzQOQR...................",
  ".........F..F.ZNNNNPNOOPOOOZQP1QOQb...................",
  "..............RNNNPNOOOPOOOPZQPQOQR...................",
  "..............RNNNPNOOOPOOOPZQPQQOQ...................",
  "..............RNNNPNOOOPOOOPZQPQQOQ...................",
  "..............RNNNPNOOOPOOOOZQPPQOQR..................",
  ".............RNNNNPNOOOPOOOPZQPPQOQR..................",
  ".............RNNNNPNOOOPOOOPZQPPQOQR..................",
  ".............RNNNNPNOOOPOOOaZQabPOQQR.................",
  ".............RZZZZZZZZOPOOaaZQabbOQQR.................",
  ".............RZZZZZZZZaOOaYRZQRRbQQQR.................",
  "............RZRRRRRRRRaOOaRlllmmRbbbR.................",
  "............RRlllllmmmRaaRlllmnoRbbbbR................",
  "............RllmmmnnooRYaRllmmnnmRRRRR................",
  "............plklmmmnnomRRRllmmnnp.....................",
  "............pllmmmmnnop...ppppppp.....................",
  "............ppppppppppp...............................",
];
const STAFF = [
  "......................................................",
  "......................................................",
  "......................................................",
  "...........................................111........",
  "..........................................1xyz1.......",
  ".........................................1xyyz1.......",
  ".........................................1xwwzz1......",
  ".......................................dd1xwyzz1dd....",
  ".......................................dY1wyyzz1ZZ....",
  "........................................da1yyx1Zd.....",
  "........................................dc1yyz1Zd.....",
  "........................................dc1yxz1Zd.....",
  "........................................daa1y1Zad.....",
  "........................................ddd111ddd.....",
  ".........................................dZZZaad......",
  ".........................................dYaabbd......",
  "..........................................dZabd.......",
  "..........................................ddddd.......",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vruv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vruv........",
  "..........................................vqtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vqtv........",
  "..........................................vruv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vqtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vruv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vqtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vruv........",
  "..........................................vrtv........",
  "..........................................vqtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................vrtv........",
  "..........................................dYbd........",
  "..........................................dZbd........",
  "..........................................dZbd........",
  "..........................................dZbd........",
];
const HAND = [
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  ".......................................bLLLLLLL.......",
  ".......................................cLHHHIJL.......",
  ".......................................bLHIIIJL.......",
  ".......................................cLIJJJKL.......",
  ".........................................LLLLL........",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
  "......................................................",
];
// ---- the face (round 4, face 2): rows 14-22, columns 22-31; outline pixels kept as the base has them ----
const FACE = [
  "LIIIIIJFFL",   // 15 the far brow sits low over its eye (cool, sceptical); the near brow is a row up, on the fringe's shade
  "L7777IJ777",   // 16 lash lines, straight and heavy: a cool half-lidded look
  "L2342IJ34J",   // 17 white, iris, pupil, white | far: iris, pupil
  "LK33KIJ3KL",   // 18 the lower lids drawn up a shade: the knowing squint
  "IHIIIIJJKL",   // 19 the near cheek lifted a pixel under the eye
  "I6IIIIKKK6",   // 20 one pixel of blush, not two
  "HIIIIJ5KLE",   // 21 the smirk's far corner ticks up (col 28, on the diagonal from the lips)
  "HHII55JLFE",   // 22 the mouth set to one side: no near corner, the far end lifts
];
const face = (g) => put(put(g, 23, 14, ["KFFF"]), 22, 15, FACE);   // the near brow: level, darkest at the nose
const glance = (g) => put(put(g, 29, 14, ["FF"]), 22, 15, [ // the beat: the far brow arches into the fringe's shade, the eyes slide aside to us
  ".......JJ.",
  "..........",
  ".3422..43.",
  ".33IK..3K.",
]);
// ---- frames ----
const WAIST = 39;                                            // rows 0..39 are everything above the waist
const stand = (body, hand, staff = STAFF) => put(put(body, 0, 0, staff), 0, 0, hand);
const down = (g) => shift(g, 0, WAIST, 0, 1);                // a breath: everything above the waist 1 px down
const blink = (g) => put(g, 23, 16, ["JJJJ..JJ", "7777..77", "KIIK..IK"]);   // lids shut: heavy lids, the lashes a line, the squint kept under them
const sway = (g) => nudge(g, 6, 46, 12, 48, -1, 0);         // the tips of the long fall behind her stir a pixel
const glow1 = swap(swap(STAFF, "y", "x"), "z", "y");      // the crystal brightens...
const glow2 = put(swap(glow1, "x", "w"), 37, 3, ["x...........", "...........x", "............", "..w........."]);   // ...flares, sparks off it
const FB = face(BODY);
const BASE = stand(FB, HAND);
// ---- the expressions: the face is rows 14-23, columns 22-31 (outline pixels as the base has them) ----
const face2 = (rows) => (g) => put(g, 22, 14, rows);
const IDLE = face2([
  "JKFFFJJJJJ", "LIIIIIJFFL", "L7777IJ777", "L2342IJ34J", "LK33KIJ3KL",
  "IHIIIIJJKL", "I6IIIIKKK6", "HIIIIJ5KLE", "HHII55JLFE", "LHIIJKLFED",
]);
const HAPPY = face2([                                  // the smirk widens, the lower lids lift: pleased with herself
  "JKFFFJJJJJ", "LIIIIIJFFL", "L7777IJ777", "L2342IJ34J", "LKKKKIJKKL",
  "IHHIIIJJKL", "I66IIIKKK6", "HIIIIJI5LE", "HHIK555LFE", "LHIIHKLFED",
]);
const HAPPY2 = (g) => put(HAPPY(g), 29, 14, ["FF"]);  // ...and the far brow lifts a pixel
const ANGRY = face2([                                  // a cold glare: brows driven down to the nose, lids narrowed, lips pressed
  "JFJJJJJJJJ", "LIFFFIJIFL", "L7777IJF77", "L2342IJ34J", "LKKKKIJKKL",
  "IIIIIIJJKL", "IIIIIIKKKK", "HIIIIJJKLE", "HHK777KLFE", "LHIIJKLFED",
]);
const ANGRY2 = (g) => put(ANGRY(g), 24, 22, ["7...7"]);      // the corners set harder
const SURPRISED = face2([                              // one brow up (hers), both eyes opened, a small o
  "JKFFFJJFFJ", "LIIIIIJIIL", "L7777IJ777", "L2342IJ34J", "L2332IJ32L",
  "IIIIIIJJKL", "I6IIIIKKK6", "HIIIIJJKLE", "HHI575JLFE", "LHIIJKLFED",
]);
const HURT = face2([                                   // a wince: brows pinched, eyes screwed shut, teeth set
  "JJJJJJJJJJ", "LIFFFIJFIL", "LIKJJIJJKL", "L7777IJ777", "LIKKIIJKIL",
  "IIIIIIJJKL", "IIIIIIKKKK", "HIIIIJJKLE", "HH72227LFE", "LHI555LFED",
]);
const HURT2 = (g) => put(HURT(g), 29, 17, ["34"]);   // the far eye cracks open
const SHOUT = face2([                                  // the battle cry as the storm is called: fierce brows, wide eyes, mouth open
  "JFJJJJJJJJ", "LIFFFIJIFL", "L7777IJF77", "L2342IJ34J", "L2332IJ32L",
  "IIIIIIJJKL", "I6IIIIKKK6", "HII777JKLE", "HH74447LFE", "LHI757LFED",
]);
const SHOUT1 = face2([                                 // drawing breath: the mouth half open
  "JFJJJJJJJJ", "LIFFFIJIFL", "L7777IJF77", "L2342IJ34J", "L2332IJ32L",
  "IIIIIIJJKL", "I6IIIIKKK6", "HIIIIJJKLE", "HHI747JLFE", "LHII5KLFED",
]);
const WORN = face2([                                   // weary: lids low, brows up in the middle, the mouth turned down
  "JJJKFJJFJJ", "LIFFIIJIFL", "LJJJJIJJJL", "L7777IJ777", "L234KIJ34L",
  "IKIIIIJJKL", "IIIIIIKKKK", "HIIIIJJKLE", "HHI555JLFE", "LHKIJKLFED",
]);
const WORN2 = (g) => put(WORN(g), 23, 18, ["KJJK..JJ"]);   // a long, slow blink
const pose = (f) => stand(f(BODY), HAND);
export const CLIPS = {
  idle: { ms: 1500, frames: [pose(IDLE), pose(IDLE), pose((g) => blink(IDLE(g)))] },
  happy: { ms: 1300, frames: [pose(IDLE), pose(HAPPY), pose(HAPPY2)] },
  angry: { ms: 1200, frames: [pose(ANGRY), pose(ANGRY2)] },
  surprised: { ms: 1100, frames: [pose(IDLE), pose(SURPRISED), pose(SURPRISED)] },
  hurt: { ms: 1000, frames: [pose(HURT), pose(HURT), pose(HURT2)] },
  shout: { ms: 1100, frames: [pose(SHOUT1), pose(SHOUT), pose(SHOUT)] },
  worn: { ms: 1600, frames: [pose(WORN), pose(WORN), pose(WORN2)] },
};
