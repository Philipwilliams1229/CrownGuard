// Hero style round 3: Brother Osric the Lantern, version 3 ("a second eye"), from a copy of hero-r2-osric-o1.js.
// O1's head, mace and rendering on a slimmer, sturdier body (the owner: "I don't like how fat you made Osric"):
// broad shoulders under a short cowl, the habit falling near straight to the rope belt and on to the hem, 34 px wide
// without the mace. He is turned three-quarters to our right: the knot, rope ends and chest opening sit right of
// centre, the near side is broad and lit, the far side narrow and dark, the far hem and foot a pixel higher.
// Pose change from O1: the far fist no longer stands out on the hip (it made him wide), the hand is hooked in the belt.
// Lit like today's figure: one sun from the upper left, each material a soft ramp closed by a dark tint of itself.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, round 3 version 3";
export const NOTE = "O1's friar slimmed to a sturdy ordinary build: broad shoulders under a plain cowl with one rolled fold, the habit falling straight and turned with him (knot and rope ends off-centre, far side narrow and dark, far foot back), the far hand hooked in a rope belt that stays clear on every frame; pouch and patch kept, no lantern.";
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
  "...................................................",
  ".......U...........................................",
  "......UiU..................OOOOOOO.................",
  ".....UUjUU...............OOaaaacccOO...............",
  "....UY*yuuU.............OaabbbbcccceO..............",
  "...UYUY*yUuU...........OabbbbbcccccceO.............",
  "..UY*UYyyUyuU.........OabbbbbbccccccceO............",
  "..UYyUYyyUyuU.........OabbbbbbccccccceO............",
  "..UYyUYyuUuuU........QgbbbbbbcccceeccceQ...........",
  "...UuUyyuUuU.......QggGgbbbbeeecccccccqQQ..........",
  "....UUyuuUU........QgGqGbbbbcccccccccGqqQ..........",
  ".....UUUUU.........QgGqabbbGGqcccccGqGqQQ..........",
  ".....ZijjkZ........QgqGbfbbEEEcccccEEqQeQ..........",
  ".....ZjkkkZ........QGqGbebbWzEcceccWzccfQ..........",
  "......ZwvZ..........QGqgbcbcccccecccccfO...........",
  "......ZwvZ..........QqGggbrrcccefccrcfO............",
  "......ZwvZ...........QqggbbcncccnccccfO............",
  ".......ZwvZ............QObbccnnnccccfO.............",
  ".......ZwvZ..............OabceeecccfO..............",
  ".......ZwvZ.........NNNN..OaccceeefO....NNNN.......",
  ".......ZwvZ.......NNAAAANN44aacceff44NNNDDDFNN.....",
  ".......ZwvZ.....NNAAAAAABBN144444443NDDDDDDFFFN....",
  ".......ZwvZ....NAAAABBBBBBBNNNNNNNNNDDDDDDDFFFFN...",
  ".......ZwvZ...NAAABDDDDDDDDBBBBBBBCDFFFFFFFFFFFN...",
  "........ZwvZ..NAABBBBBBBCCCFFFBBBFFFDDDDDDDFFFFN...",
  "........ZwvZ..NAABBBBBBBCCCCCCFFFCCDDDDDDDDFFFFN...",
  "........ZwvZ..NAABBBBBBBCCCCCCCCCCCDDDDDDDDFFFFN...",
  "........ZwvZ..NBBCCCCCBBCCCCCCCCCCCDDDDDDDDFFFFN...",
  "........ZwvZ...NNNNNNNCCDDCCCCCCCCCDDDDDDFFFFNNN...",
  "........baace.NFABBBNCNNNNDDDDCCCCCDDFFFFNNNNDFN...",
  ".......OaafceeNFABBBNBCCCDNNNNDDDDDFFNNNNFNCDDFN...",
  ".......OabecefNFBCCCNBBBBCDDDDNNNNNNNFFFDFNCDDFN...",
  ".......OacfeeONFCDDDNBBBBCCCCCDDDDDFFDDDDNCDDDFN...",
  "........ObceO..NNNNNNCCCCDDDDDDDDDDFFFOOONNNNNN....",
  ".........ZwvZ...NFFFFFFFFNNNNNNXRRSXNOabcONNNN.....",
  ".........ZwvZ...XRRRSRRRSRRRSRRRRSSTXObceOSSSX.....",
  ".........ZwvZ...XTXSTTXSTTXSTTXXRSTTXOceeOXTTX.....",
  ".........ZwvZ...NBBPlllLLpPDDDDDXTTXFFOOOFFFFN.....",
  ".........UUUU...NAAPppppppPCCCCRTFRTFDDDDFFFFN.....",
  ".........UYyU...NAAPllyLLpPCDCCSTFSTFDDDDFFFFN.....",
  "..........UU....NAAPlLLLppPCDCCRXFRXFDDDDFFFFN.....",
  "................NAABPlLLpPCCDCCRTFRTFDDDDFFFFN.....",
  "................NAABBPPPPCCCDCCSTFSTFDDDDFFFFN.....",
  "................NAABBBDBBCCCDCCRXFRXFDDDDFFFFN.....",
  "................NAABBBDBBCCCDCCRTFRTFDFDDFFFFN.....",
  "................NAABBBDBBCCBDCCSTXRSXDFDDFFFFN.....",
  "................NAABBBDBBCCBDCCRXXTTXDFCTCTDFN.....",
  "...............NAABBBBDBCCCBDCCRTFXXDDFCBBBDFN.....",
  "...............NAABBBBDBCCCBDCCSTFDDDDFTBBTDFN.....",
  "...............NAABBBBDBBCCBDCCRXFCDDDFCBBBDFFN....",
  "...............NAABBBBDBBCCBDCXRSXCDDDFDTDTFFFN....",
  "...............NAABBBBDBBCCBDCXTTXCDDDFDDDFFFFN....",
  "...............NAABBBBDBBCCBDCCXXCCDDDFDDDFFFFN....",
  "...............NAABBBBDBBCCBDCCCCCCDDDFDDDFFFFN....",
  "...............NAABBBBDBBCCBDCCCCCCDDDFDDDFFFFN....",
  "...............NAABBBBDBBCCBDCCDDDDFFFFFFFFFFFN....",
  "...............NBBCCCCCCCDDDDDDNNNNNNNNNNNNNNNN....",
  "...............NNNNNNNNNNNNNNNN.....OcLLeO.........",
  "..................OcLLLeO..........OceLeefO........",
  ".................OabcLceeO.........PLLLLLpP........",
  ".................PlLLLLLpP.........................",
];
// the breath: head, cowl, both sleeves and the whole mace with its fist go down a pixel; the belt, the hand hooked
// in it and everything below stay put, so the rope is never covered
const down = (f) => nudge(nudge(f, 14, 0, 50, 32, 0, 1), 0, 0, 13, 41, 0, 1);
// a blink: the smiling eyes close to a line
const blink = (f, dy = 0) => put(f, 27, 12 + dy, ["ccc....cc", "EEE....EE"]);
// the sun runs along the mace's flange
const glint = (f) => put(f, 6, 4, ["Y*"]);
// the rope's two hanging ends swing a pixel to the right below the knot (the habit behind them made good)
const SWAY = [
  "CCSTFSTF",
  "CCRXFRXF",
  "CCRTFRTF",
  "CCSTXRSX",
  "CCRXXTTX",
  "CCRTFXXD",
  "CCSTFDDD",
  "CCRXFDDD",
  "CXRSXDDD",
  "CXTTXDDD",
  "CCXXCDDD",
];
const sway = (f) => put(f, 30, 42, SWAY);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, glint(BASE), down(BASE), sway(down(BASE)), blink(sway(down(BASE)), 1), sway(BASE)] },
};
