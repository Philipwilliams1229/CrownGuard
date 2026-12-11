// Hero style round 5, the expression sheet: Brother Osric, a copy of hero-r5-osric-base.js (nothing imported from it); the
// body, hair and pose stay pixel for pixel, each clip changes only the face (rows 8-18, columns 26-36).
// A sturdy, broad-shouldered battle friar of ordinary build (not fat: the habit falls near straight from the shoulders
// to the rope belt, the face a normal width, no jowls) in a three-quarter turn to our right: the flanged gold mace raised in his near fist, his far fist
// on his hip, the near foot forward. Lit like today's figure: one sun from the upper left, each material a soft ramp
// (lit top and left, body tone, shaded right and underside) closed by a one-pixel line that is a dark tint of it.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, round 5 expression sheet";
export const NOTE = "Seven expressions on the round 5 base (face 2, calmer hands), the body pixel for pixel, only the face changing: idle (the jolly resting face), happy (a chuckle that opens into a belly laugh), angry (a disappointed scowl: brows knotted down, a tight frown), surprised (brows shot up, round eyes, a small O), hurt (eyes screwed shut, teeth set), shout (a battle cry, brows down, mouth wide), worn (heavy lids, brows up in the middle, a small sad mouth).";
export const LEGEND = {
  // the habit (today's #86502f wool): highlight, lit, base, shade, deep, outline
  A: "#b8774a", B: "#9c6038", C: "#86502f", D: "#6a3b22", F: "#4f2a18", N: "#2c140c",
  // skin (today's #e8b48a): highlight, lit, base, shade, deep, outline; r the cheeks
  a: "#fbd9b4", b: "#f0c49a", c: "#e2a77e", e: "#c4845e", f: "#9c5e42", O: "#5a2c1e", r: "#ec9a84",
  // the eyes and mouth: white, iris, dark (lid and pupil), the smile
  W: "#f6f2ea", z: "#5a3624", E: "#22161c", n: "#7a3026",
  // the ring of hair and the brows (today's grey-brown #86705c, greyed): lit, base, shade, outline
  g: "#b4a696", G: "#8e7a68", q: "#6a5848", Q: "#3a2c22",
  // the cream collar (today's #e4e0d4): lit, base, shade, outline
  1: "#f4f0e4", 2: "#e4e0d4", 3: "#b8b2a2", 4: "#6e6658",
  // the rope belt (today's #e4dcc4): lit, base, shade, outline
  R: "#f6eed6", S: "#e0d6ba", T: "#b4a684", X: "#6e6248",
  // the mace's gold (today's #e8c860): shine, lit, base, shade, outline
  "*": "#fffbe2", Y: "#ffe27a", y: "#e8c050", u: "#b88a2a", U: "#5a3a10",
  // the mace's iron collar (today's #9aa2b0): lit, base, shade
  i: "#dce2ec", j: "#9aa2b0", k: "#646c7c",
  // the haft's wood (today's #6a4424): lit, base, shade, outline
  w: "#8e5e34", v: "#6a4424", V: "#4a2c16", Z: "#24140a",
  // leather: the pouch and the sandals: lit, base, shade, outline
  l: "#9a6a3c", L: "#74502c", p: "#523418", P: "#2c1a0c",
};
const BASE = [
  ".................................................",
  ".......U.........................................",
  "......UiU...................OOOOO................",
  ".....UUjUU................OOaaabbOO..............",
  "....UY*yuuU..............OaabbbbbccO.............",
  "...UYUY*yUuU............OabbbbbbbcccO............",
  "..UY*UYyyUyuU..........OabbbbbbbcccceO...........",
  "..UYyUYyyUyuU..........ObbbbbbbccccceeO..........",
  "..UYyUYyuUuuU.........QgbbbbbbbcccccceO..........",
  "...UuUyyuUuU..........QgGbbbbGGcccGccqO..........",
  "....UUyuuUU...........QGqbbbqbbccccGcqO..........",
  ".....UUUUU............QgqbfbEEEcccEEcfO..........",
  ".....ZijjkZ...........QGqbebWzEcceWzefO..........",
  ".....ZjkkkZ...........QqGbcbaccbefcccfO..........",
  "......ZwvZ............QqGgbrrccbecrrcfO..........",
  "......ZwvZ............QqggbcncccccncefO..........",
  "......ZwvZ..........NNNQObbccnnnnncefO...........",
  ".......ZwvZ........NABCDObbccceeeccfO............",
  ".......ZwvZ.......NABBCDFOabcccceefO.............",
  ".......ZwvZ.......NABBCDFFOOcceefOO..............",
  ".......ZwvZ.......NBCCDFF4ecceeff4NNNNN..........",
  ".......ZwvZ......NNAABBBC41222222334CDDFNN.......",
  ".......ZwvZ....NNABBBBCCCNFFFFFFFFNCDDDFFN.......",
  ".......ZwvZ.NNNABBBBCCDCCCNFFFFFFNCCDDDDFFN......",
  ".......OaabcAFNABBBCCCDCCCCCNFFNCCCDDFDDFFN......",
  ".......OabceAFBNBBBCCDCCCCCCCCNNCCCDDDFDFFN......",
  ".......ObcefAFBCNBBCDCCCCCCCCCCDCCDDDDDFDFN......",
  ".......OeeeOAFBCCNNNABCCCCCCCCCDCCCDDNNNNNN......",
  "........ZwvZAFBCCDNNNNNNNBCCCCCDCCDNNNNNCDFN.....",
  "........ZwvZAFBCDDNDDDDDDNNNNNNNNNNDDDN.NCDDFN...",
  "........ZwvZAFCCDDNBBCCCCDDDDDDDDDDDDFN..NCDDFN..",
  "........ZwvZNACCDDNBBCCCCCCCCCCDCCDDDDDOabbCDFN..",
  "........ZwvZ.NCDDFNBBCDCCCCCCCCDCCDFDDDObceeDN...",
  ".........ZwvZNNNNNNBBCDCCCDCCCCDCCDFDDDNOOOON....",
  ".........ZwvZ.....NBBCDCCCDCCCCDCCDFDDDDN........",
  ".........ZwvZ.....XRSRRSRRSRRSRRSSSTSSTTX........",
  ".........ZwvZ.....XTTXTTXTTXTTSTXXTXXTXXX........",
  ".........ZwvZ.....NABNpLLpNCCRTXDSTDDDFFN........",
  ".........UUUU.....NANlllLLpNCRTXDRTDDDFFN........",
  ".........UYyU.....NANllyLLpNCXXXDXTDDDFFN........",
  "..........UU......NANlLLLppNCRTDDRTDDDFFN........",
  "..................NABNLLppNCCSTDDSTDDDFFN........",
  "..................NABBNNNNCCCRTDDXXDDDFFN........",
  "..................NABBCBDCCCCXXDDRTDDDFFN........",
  "..................NABBCBDCCCCRTDFSTDDDFFN........",
  ".................NABBCCBDCCCCSTDFRXDDDDFFN.......",
  ".................NABBCCBDCCCCRTDFTTDDDDFFN.......",
  ".................NABBCCBDCCCCXXDFCXBTBTFFN.......",
  ".................NABBCCBDCCCCRTDFCDBBBBFFN.......",
  ".................NABBCCBDCCCCTTDFCDTBBTFFN.......",
  ".................NABBCCBDCCCCCXDFCDBTBBFFN.......",
  ".................NABBCCBDCCCCCCDFCDDDDDFFN.......",
  ".................NABBCCBDCCCCCCDFCDDDDDFFN.......",
  "................NABBCCCBDCCCCCCDFCDDDDDFFN.......",
  "................NABBCCCBDCCCCCCDFCDDDDDFFN.......",
  "................NADDDDDDDDDDDDDDFDDDDDDFFN.......",
  "................NNNNNNNNNNNNNNNNNNNNNNNNNN.......",
  "....................OccbcOOO.....NN..............",
  "...................ObLLLLeOO....OOcLLeOO.........",
  "..................OabcLceefO.....OccLeefOO.......",
  "..................PlLLLLLLpP.....PLLLLLpPP.......",
];
// the breath: everything above the belt down a pixel (the rope belt never moves, so it is never covered); the
// mace's lower haft and pommel go down with the fist
const down = (f) => shift(nudge(f, 0, 34, 12, 40, 0, 1), 0, 33, 0, 1);
// a blink: the eyes close to a line under the lids (the far eye a pixel narrower)
const blink = (f, dy = 0) => put(f, 28, 11 + dy, ["ccc...cc", "EEE...EE"]);
// the chuckle (the idle's expression beat): the eyes squeeze to happy arcs, the cheeks lift a pixel, the mouth opens
// on a row of teeth (rows 11-17, columns 27-36, the same face as BASE elsewhere)
const CHUCKLE = [
  "bcEcccccEc",
  "bEcEcceEce",
  "brrcbefcrc",
  "rrccbecrrc",
  "cncccccnce",
  "ccnWWWnce",
  "cccnnnccf",
];
const chuckle = (f, dy = 0) => put(f, 27, 11 + dy, CHUCKLE);
// the sun runs along the mace's flange
const glint = (f) => put(f, 6, 4, ["Y*"]);
// the rope's two hanging ends swing a pixel to the right below the knot (the habit behind them made good)
const SWAY = [
  "CCSTDCSTDD",
  "CCRTDCXXDD",
  "CCXXDCRTDD",
  "CCRTFCSTDD",
  "CCSTFCRXDD",
  "CCRTFCTTDD",
  "CCXXFCCBTB",
  "CCRTFCDBBB",
  "CCTTFCDTBB",
  "CCCXFCDBTB",
];
const sway = (f) => put(f, 28, 41, SWAY);
// ===== THE EXPRESSIONS =====
// A face is rows 8..17 at columns 27..36 (row 17 is 9 wide, to col 35); `more` adds any other [row, col, text] it needs.
// face(f, F, dy) lays it on a frame whose head sits dy rows lower (the breath).
const face = (f, F, dy = 0) => {
  let g = put(f, 27, 8 + dy, F.rows);
  for (const [r, c, s] of F.more || []) g = put(g, c, r + dy, [s]);
  return g;
};
const REST = { rows: ["bbbbcccccc", "bbGGcccGcc", "bqbbccccGc", "bEEEcccEEc", "bWzEcceWze", "baccbefccc", "rrccbecrrc", "cncccccnce", "ccnnnnncef", "ccceeeccf"] };
// happy: his chuckle (eyes squeezed to arcs, cheeks up, teeth), then the laugh opening wider
const HAPPY = { rows: ["bbbbcccccc", "bbGGcccGcc", "bqbbccccGc", "bcEcccccEc", "bEcEcceEce", "brrcbefcrc", "rrccbecrrc", "cncccccnce", "ccnWWWnce.", "cccnnnccf"] };
const LAUGH = { rows: ["bbbbcccccc", "bbGGcccGcc", "bqbbccccGc", "bcEcccccEc", "bEcEcceEce", "brrcbefcrc", "rrccbecrrc", "cnnnnnnnce", "ccnWWWWnef", "cccnrnccf"] };
// angry: a disappointed scowl: brows knotted down to the nose, lids lowered, a flat tight mouth turned down at both ends
const ANGRY = { rows: ["bbbbcccccc", "bbbbcccccc", "bGGbcccGGc", "bEEqccqEEc", "bWzEcceWzc", "bcccbefccc", "bcccbecccc", "cccccccccce".slice(0, 10), "ccnnnnncef", "cncccccnf"] };
const GLARE = { rows: ANGRY.rows.map((r, i) => i === 3 ? "beEqccqEec" : r) };   // the scowl tightens: the eyes narrow a pixel
// surprised: brows shot up, round eyes with white on both sides, a small round mouth
const SURPRISE = { rows: ["bbGGcccGGc", "bGbbcccccc", "bbbbcccccc", "bEEEcccEEc", "bWEWcceWEc", "bcccbefccc", "rcccbeccrc", "ccccncccce", "cccnEnccef", "ccceneccf"] };
// hurt: eyes screwed shut (two arrows pointing in), brows knotted up, teeth set in a grimace
const HURT = { rows: ["bbbbcccccc", "bbbGccGccc", "bbGbccbGcc", "bEccccccEc", "bcEEcceEcc", "bcccbefccc", "bcccbecccc", "cccnnnnnce", "cnWnWnWnef", "cnccccncf"] };   // pained brows (inner ends up), gritted teeth, corners pulled down
// shout: a battle cry: brows down, eyes wide and fierce, the mouth wide open on its top teeth down to the chin
const SHOUT = { rows: ["bbbbcccccc", "bbbbcccccc", "bGGbcccGGc", "bEEqccqEEc", "bWzEcceWzc", "bcccbefccc", "rcccbeccrc", "cnnnnnnnce", "cnWWWWWnef", "ccnEEEncf"], more: [[18, 26, "abcnnnnef"]] };
const CRY = { rows: ["bbbbcccccc", "bbbbcccccc", "bGGbcccGGc", "bEEqccqEEc", "bWzEcceWzc", "bcccbefccc", "rcccbeccrc", "ccnnnnnnce", "ccnWWWnce.", "ccceneccf"] };   // drawing breath
// worn: heavy lids over the eyes, brows raised in the middle, shade under the eyes, a small mouth turned down
const WORN = { rows: ["bbbbcccccc", "bbbGcccGcc", "bGGbccccGc", "bccccccccc", "bEEEcceEEc", "bWzEbefWzc", "beecbeceec", "cccnnnccce", "ccncccncef", "ccceeeccf"] };
const WORNSHUT = { rows: WORN.rows.map((r, i) => i === 5 ? "bEEEbefEEc" : i === 4 ? "bccccceccc" : r) };   // a slow, heavy blink
// a ". " in a face row leaves the frame's pixel as it is; every row above is a full face row
const B1 = down(BASE);
export const CLIPS = {
  idle: { ms: 1600, frames: [BASE, B1, blink(B1, 1), BASE] },
  happy: { ms: 1200, frames: [face(BASE, HAPPY), face(B1, LAUGH, 1), face(BASE, LAUGH), face(B1, HAPPY, 1)] },
  angry: { ms: 1400, frames: [face(BASE, ANGRY), face(BASE, GLARE), face(B1, GLARE, 1)] },
  surprised: { ms: 1000, frames: [BASE, face(BASE, SURPRISE), face(BASE, SURPRISE)] },
  hurt: { ms: 1000, frames: [face(B1, HURT, 1), face(BASE, HURT), face(BASE, HURT)] },
  shout: { ms: 1200, frames: [face(BASE, CRY), face(BASE, SHOUT), face(BASE, SHOUT), face(B1, SHOUT, 1)] },
  worn: { ms: 1600, frames: [face(B1, WORN, 1), face(B1, WORN, 1), face(B1, WORNSHUT, 1), face(B1, WORN, 1)] },
};
