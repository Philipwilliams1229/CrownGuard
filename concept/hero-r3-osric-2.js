// Hero style round 3: Brother Osric the Lantern, version 2 "bolder turn" (from a copy of hero-r2-osric-o1.js).
// O1's head, mace, palette and rendering on a new, slimmer body (the owner: "I don't like how fat you made Osric"):
// a sturdy friar of ordinary build turned three-quarters to our right. The near (left) shoulder and sleeve broad and
// lit, the far shoulder narrow with its fist on the hip behind the body; the chest's centre line off to the right with
// the far flank a step darker; the rope belt dropping on the near hip (weight on the near leg); the habit falling near
// straight from the cowl, its hem low in front and higher at the far side; the far foot behind and darker. Lit like today's figure: one sun from the upper left, each material a soft ramp
// (lit top and left, body tone, shaded right and underside) closed by a one-pixel line that is a dark tint of it.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, round 3 version 2 (bolder turn)";
export const NOTE = "O1's friar slimmed to an ordinary sturdy build and turned a true three-quarters: broad near shoulder, narrow far shoulder and fist on the hip behind him, the habit's front line and darker far flank following the turn, the belt dropping on the weight leg, the far foot set back.";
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
  "..................................................",
  ".......U..........................................",
  "......UiU..................OOOOOOO................",
  ".....UUjUU...............OOaaaacccOO..............",
  "....UY*yuuU.............OaabbbbcccceO.............",
  "...UYUY*yUuU...........OabbbbbcccccceO............",
  "..UY*UYyyUyuU.........OabbbbbbccccccceO...........",
  "..UYyUYyyUyuU.........OabbbbbbccccccceO...........",
  "..UYyUYyuUuuU........QgbbbbbbcccceeccceQ..........",
  "...UuUyyuUuU.......QggGgbbbbeeecccccccqQQ.........",
  "....UUyuuUU........QgGqGbbbbcccccccccGqqQ.........",
  ".....UUUUU.........QgGqabbbGGqcccccGqGqQQ.........",
  ".....ZijjkZ........QgqGbfbbEEEcccccEEqQeQ.........",
  ".....ZjkkkZ........QGqGbebbWzEcceccWzccfQ.........",
  "......ZwvZ..........QGqgbcbcccccecccccfO..........",
  "......ZwvZ..........QqGggbrrcccefccrcfO...........",
  "......ZwvZ...........QqggbbcncccnccccfO...........",
  ".......ZwvZ............QObbccnnnccccfO............",
  ".......ZwvZ......NNN.....OabceeecccfO.............",
  ".......ZwvZ.....NABBN.....OaccceeefO..............",
  ".......ZwvZ....NABCDNNNNNN41222334NNNNNNN.........",
  ".......ZwvZ...NNAAAAAAAAAAA422334DDDDDDDFN........",
  ".......ZwvZ..NABBBBBBADBCCCCCNNCCDDDDDDDDDNN......",
  ".......ZwvZ..NABBBBBBBADCCCCCCCCCDDDDDDDDDFNN.....",
  "........ZwvZ.NNNNNBBBBBADCCCCCCCCDDDDDDDDDFNDN....",
  "........ZwvZ.NABBANNNNBBBADCCCCCCDDDDDDDNNNNDFN...",
  "........ZwvZNNABBADCDNNNNNBADCCCCDDDNNNNFFNBDFFN..",
  "........ZwvZNNABBADCDNCCCCNNNNNNNNNNDDDFFFNNBDFFN.",
  "........ZwvZNABBCADDNCCCCCCCCCCDDDDDDDDFFFNNBDFFN.",
  "........baaceBABDCDNCCCBDCCCCCCDDDDDDDDFFFNNBDFFN.",
  ".......OaafceeABDCDNCCCBDCCCCCCDDDDDDDDFFFNOOFFN..",
  ".......OabecefBBDCDNCCCCBDCCCCCDDDDDDDDFFFNefON...",
  ".......OacfeeOBCDCDNCCCCBDCCCCCDDDDDDDDFFFNefO....",
  "........ObceONNNNNNNCCCCCCDDDDDDDDDDDDDFFFNfO.....",
  ".........ZwvZ..NCDDDDDDDDDXSRRSRRXRSXRRSRRS.......",
  ".........ZwvZ..SRRSRRSRRSXXTTXTTXRRTXTXTTXT.......",
  ".........ZwvZ..TTXXXXTTXTTDDDDDDDDXXDDDFFFN.......",
  ".........ZwvZ..NAPPPPPDDDDCCCCCDDNSXNTXFFFN.......",
  ".........UUUU..NPlllLLPCCCCCCCCDDNRXNSXFFFN.......",
  ".........UYyU..NPlyLLpPCCCCCCCCDDNSXNTXCFFN.......",
  "..........UU...NPLLLLpPCCCCCCCCDDNRXNSXCFFN.......",
  "...............NPLLLppPCCCCCCCCDDNSXNTXCFFN.......",
  "...............NAPPPPPCCCCCCCCCCDNRXNSXCFFFN......",
  "...............NABBBDCCCCCCCCCCCDNSXNTXCFFFN......",
  "...............NABBBDCACCCDCCCCCDNRXNXXCFFFN......",
  "...............NABBBDCBBCCDCCCCCDNSXDXDCFFFN......",
  "..............NABBBDCCBBBCDCCCCDDNTXDDDCFFFN......",
  "..............NABBBDCCCCCCDCCCCDDXXFDDDCFFFN......",
  "..............NABBBDCCCCCDCCCCCCDDBFDDDXTXTXN.....",
  "..............NABBBDCCCCCDCCCCCCDDBFDDDTBBCTN.....",
  "..............NABBBDCCCCCDCCCCCCDDBFDDDXBCDXN.....",
  "..............NABBBDCCCCCDCCCCCCDDBFDDDTCDDTN.....",
  ".............NABBBBDCCCCCDCCCCCDDDBFDDDXTXTXN.....",
  ".............NABBBDCCCCCCDCCCCCDDDBFDDDDCFFFN.....",
  ".............NABBBDCCCCCCDCCCCCCDDDBFDDDCFFFFN....",
  ".............NABBBDCCCCCCDCCCCCFFFFBFFFFFFFFFN....",
  "............NADDDDDDDDDDDDDDDDCNNNNNNNNNNNNNN.....",
  "............NNNNOccbcONNNNNNNNN....OOfffO.........",
  "...............ObLLLLeO............OeffefO........",
  "...............OabcLceefO..........PppppppP.......",
  "...............PlLLLLLLpP.........................",
];
// the breath: the mace and its fist drop a pixel together; the body above the belt drops a pixel (the far arm only
// above its hand, which rests on the hip), so the rope belt and the hand never tear or get covered
const down = (f) => put(nudge(nudge(nudge(f, 0, 0, 13, 40, 0, 1), 14, 0, 39, 32, 0, 1), 40, 0, 49, 29, 0, 1), 13, 34, ["NNNNNNN"]);
// a blink: the smiling eyes close to a line
const blink = (f, dy = 0) => put(f, 27, 12 + dy, ["ccc....cc", "EEE....EE"]);
// the sun runs along the mace's flange
const glint = (f) => put(f, 6, 4, ["Y*"]);
// the rope's two hanging ends swing a pixel to the right below the knee of the knot (the habit behind made good)
const SWAY = [
  "BNSXNTX",
  "BNRXNSX",
  "BNSXNTX",
  "BNRXNXX",
  "BNSXDXC",
  "DNTXDDC",
  "DXXDDDC",
];
const sway = (f) => put(f, 33, 41, SWAY);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, glint(BASE), down(BASE), sway(down(BASE)), blink(sway(down(BASE)), 1), sway(BASE)] },
};
