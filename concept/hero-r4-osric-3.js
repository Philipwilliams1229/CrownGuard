// Hero style round 4, the hands pass: Brother Osric, a copy of round 3's version 1 ("fixed") with only the hands, forearms,
// sleeves and grips redrawn: the mace held at its balance below the head, a long forearm in a wide bell sleeve, a real fist on the hip.
// A sturdy, broad-shouldered battle friar of ordinary build (not fat: the habit falls near straight from the shoulders
// to the rope belt, the face a normal width, no jowls) in a three-quarter turn to our right: the flanged gold mace raised in his near fist, his far fist
// on his hip, the near foot forward. Lit like today's figure: one sun from the upper left, each material a soft ramp
// (lit top and left, body tone, shaded right and underside) closed by a one-pixel line that is a dark tint of it.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, round 4 face 3 (boldest)";
export const NOTE = "Round 4 face 3, boldest: only the face changed from the round 4 base. Bushy grey brows raised a row higher, eyes three rows tall (lid, white with a dark pupil and a highlight, a smiling lower lid), a round ruddy nose with a highlight, apple cheeks, a broad open grin showing teeth; the blink closes both eyes into laughing arcs. BASE NOTE: Round 4 hands pass on round 3 Fixed: the mace gripped mid-haft below its head (haft through the fist, finger bands, thumb across), the forearm in a wide friar's sleeve, the far fist on the hip with knuckles and a bent wrist. Round 3: O1 slimmed to a sturdy friar of ordinary build (34 px wide without the mace): the habit falls straight from a shaped cowl and shoulder cape to the rope belt and turns with him (lit near side, a front line right of centre, a darker far side), a clean hem; three heads tall, turned three-quarters with the gold mace raised and a fist on his hip, a smiling old face under a bald dome and a grey ring of hair, the habit's cowl, cuffs, rope belt, pouch, patch and sandals all modelled in today's warm brown ramp.";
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
  "..UYyUYyuUuuU.........QgbbbbgGGcccGGceO..........",
  "...UuUyyuUuU..........QgGbbGqqqccGqqcqO..........",
  "....UUyuuUU...........QGqbbbbbcccccccqO..........",
  ".....UUUUU............QgqbfEEEEcccEEEfO..........",
  ".....ZijjkZ...........QGqbeWWEWcceWEWfO..........",
  ".....ZjkkkZ...........QqGbcfzEfcbezEffO..........",
  "......ZwvZ............QqGgbrrrcbarfrrfO..........",
  "......ZwvZ............QqggbrncccefcnefO..........",
  "......ZwvZ..........NNNQObbccnWWWWnefO...........",
  ".......ZwvZ........NABCDObbcccnnnnefO............",
  ".......ZwvZ.......NABBCDFOabceeecefO.............",
  ".......ZwvZ.......NABBCDFFOOcceefOO..............",
  ".......ZwvZ.......NBCCDFF4ecceeff4NNNNN..........",
  ".......ZwvZ......NNAABBBC41222222334CDDFNN.......",
  ".......ZwvZ....NNABBBBCCCNFFFFFFFFNCDDDFFN.......",
  "......ObaabONNNABBBBCCDCCCNFFFFFFNCCDDDDFFN......",
  ".....OabaaacAFNABBBCCCDCCCCCNFFNCCCDDFDDFFN......",
  ".....OefebecAFBNBBBCCDCCCCCCCCNNCCCDDDFDFFN......",
  ".....OabbbcfAFBCNBBCDCCCCCCCCCCDCCDDDDDFDFN......",
  ".....OefeefOAFBCCNNNABCCCCCCCCCDCCCDDNNNNNN......",
  "......ObbceOAFBCCDNNNNNNNBCCCCCDCCDNNNNNCDFN.....",
  "........ZwvZAFBCDDNDDDDDDNNNNNNNNNNDDDN.NCDDFN...",
  "........ZwvZAFCCDDNBBCCCCDDDDDDDDDDDDFN..NCDDFN..",
  "........ZwvZNACCDDNBBCCCCCCCCCCDCCDDDNObaabCDFN..",
  "........ZwvZ.NCDDFNBBCDCCCCCCCCDCCDFDNabcbbcDN...",
  ".........ZwvZNNNNNNBBCDCCCDCCCCDCCDFDNcecefON....",
  ".........ZwvZ.....NBBCDCCCDCCCCDCCDFDDNOfeON.....",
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
// a blink: both eyes close into laughing arcs (the far one a pixel narrower)
const blink = (f, dy = 0) => put(f, 26, 11 + dy, ["ebbbbcccccc", "ecEEcccecEc", "cEccEcbeEeE"]);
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
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, glint(BASE), down(BASE), sway(down(BASE)), blink(sway(down(BASE)), 1), sway(BASE)] },
};
