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
export const NAME = "Ysolde the Stormcaller, round 4, base (hands)";
export const NOTE = "Round 4 base (hands): the staff hand a closed fist round the pole (thumb on the wrist side, three fingers wrapped across the front with dark gaps, the pole showing above and below, a silver cuff at the wrist; it holds still while she breathes); the hip hand the back of a hand with knuckle lights and fingers draped over the belt, the thumb tucked back, wrist bent under the cuff. Round 3: Round 3, version 1 (fixed): O1's Ysolde with Detailed 2's hair (a rounded crown parted over the far eye, a lock falling in front of the far shoulder, the long fall down her back flaring out past the hip arm and splitting at the ends) redrawn in O1's ramp; the collar opened (neck and indigo robe under the chin, a silver collar band and the storm stone, the grey only on the shoulders), a shaped hand on the hip with a silver cuff, a clean blink, the staff 3 px shorter (61 tall)";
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
  // face, version 3: the mouth line (deep rose)
  8: "#8e3f52",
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
  "......RNNNOOPRLHGHHIJLRRRRRRRRRRRRNNOOPPQR............",
  "......RNNOOOPRLHHHIJKLgggggghhhii.NNOOPPR.............",
  "......RNNOOOPRLIHGJGJLgggZZbhfhii..NaOPRa.............",
  "......RZNOOPPRLJLIKIKLgggZjchhhii...Naaa..............",
  ".......RZZZZZRLKLJLJLLRRRRRRRRRRR.....................",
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
  ".........................................LLLLL........",
  ".......................................bLGHHIJL.......",
  ".......................................cLHLKKJL.......",
  ".......................................bLIHHIJL.......",
  ".......................................cLJLKKKL.......",
  ".........................................LJIKLL.......",
  "...........................................LL.........",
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
// ---- frames ----
const WAIST = 39;                                            // rows 0..39 are everything above the waist
// ---- the face, version 3 "boldest" (laid over BODY at col 22, row 14; "." keeps BODY's pixel) ----
const FACE = [
  ".......FF.",   // the far brow, lifted clear of its eye
  ".FFFFIJHI.",   // the near brow, low and level on the lid; the far lid lit
  ".7777IJ777",   // lashes
  ".2y42IJ24.",   // whites, a lit iris, the pupil
  ".J332IJ23.",   // the lower lid pushed up at the outer corner, storm-blue iris
  "HIIIIIJJK.",
  "..........",
  "..8.......",   // the smirk's raised corner
  "...885....",   // the mouth: a dark line ending in the lip's rose
];
const BODY3 = put(BODY, 22, 14, FACE);
const stand = (body, hand, staff = STAFF) => put(put(body, 0, 0, staff), 0, 0, hand);
const down = (g) => shift(g, 0, WAIST, 0, 1);                // a breath: everything above the waist 1 px down
const blink = (g) => put(g, 23, 16, ["HIII..IIL", "7777IJ77J", "JIII..IJ."]);   // lids shut: the near lash a curve with a tail, the far one two pixels, the face line kept
const sway = (g) => nudge(g, 6, 46, 12, 48, -1, 0);         // the tips of the long fall behind her stir a pixel
const glow1 = swap(swap(STAFF, "y", "x"), "z", "y");      // the crystal brightens...
const glow2 = put(swap(glow1, "x", "w"), 37, 3, ["x...........", "...........x", "............", "..w........."]);   // ...flares, sparks off it
const BASE = stand(BODY3, HAND);
export const CLIPS = { idle: { ms: 1800, frames: [
  BASE,
  stand(BODY3, HAND, glow1),
  stand(down(BODY3), HAND, glow2),                             // the fist holds the staff still while the shoulders breathe
  stand(down(sway(BODY3)), HAND, glow1),
  stand(sway(BODY3), HAND),
  stand(blink(BODY3), HAND),
] } };
