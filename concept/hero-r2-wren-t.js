// Hero style round 2 (art/briefs/hero-style.md, "T"): WREN of the Greenwood, "tall, our finish".
// Round 1's C design on the taller body (head ~30% of the height, a real torso, long legs), finished the
// game's way: a one-pixel outline that is a dark tint of the colour it bounds, one sun from the upper left (three flat
// tones a material), a pixel of shine on metal.
// The drawing exists ONCE: BASE is laid up from hand-pixelled pieces (cloak and body, legs, quiver, ponytail, head,
// cap, feather, bow arm, bow), then `rim` turns every pixel on the figure's outer edge into its material's outline
// tone. The idle frames are BASE moved with the kit's helpers.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, round 2 T";
export const NOTE = "Round 1's C on the taller body: head about 30% of the height, long legs and a real torso. The hunting cap now shows a domed crown inside an upturned brim that runs out to a point; the face has whites and pupils, one brow lowered and one raised, and a crooked smile.";

export const LEGEND = {
  // cap and mantle (ranger green): lit, mid, shade, outline
  a: "#6cc060", b: "#429a4c", c: "#2d7240", d: "#1a4428",
  // tunic (a yellower, lighter green): lit, mid, shade, outline / dark seam
  e: "#a4d85a", f: "#78b840", h: "#568f30", i: "#2e5a1e",
  // cloak behind her (a deeper, bluer green): lit, shade, outline
  C: "#2a6640", j: "#1c4a36", k: "#102c20",
  // skin: lit, mid, shade, outline
  S: "#f8d8b0", s: "#e9b98c", t: "#c88e68", u: "#8a5038",
  // auburn hair: lit, mid, shade, outline
  Q: "#f09450", R: "#c96634", r: "#9a4422", w: "#5c2612",
  // trousers (brown): lit, mid, shade, outline
  L: "#b08a60", l: "#8e6846", m: "#6c4c32", n: "#3a261a",
  // boots (dark leather): lit, mid, shade, outline
  B: "#6e4a32", o: "#4c3226", p: "#36221c", q: "#1e120e",
  // belt and quiver leather: lit, mid, outline
  T: "#b98048", v: "#8a5a30", x: "#4a2c18",
  // bow wood: lit, shade, outline (hand-placed: the stave is 3 px, outline / lit / outline)
  W: "#d09850", y: "#9a6430", z: "#56341a",
  // gold (clasp, buckle): lit, shade, outline
  G: "#ffe070", g: "#d09a30", Y: "#7a5616",
  // cap feather: cream, cream shade, outline; its red tip, red outline
  F: "#fbf2d8", H: "#d2c6a2", J: "#857858", P: "#e04450", O: "#861c2a",
  // arrows in the quiver (single pixels, never outlined): cream fletching, red cock feather
  A: "#f4ead0", D: "#d83c48",
  // bowstring, eye, white shine
  Z: "#f4ecd6", E: "#2a1c2c", "*": "#ffffff",
  // the face: iris green, blush, mouth
  N: "#3f8a58", K: "#f0a890", M: "#a04838",
};

const W_ = 48, H_ = 62;
const blank = () => Array.from({ length: H_ }, () => ".".repeat(W_));
const P = put;
const rows = (g, list) => list.reduce((gg, [x, y, r]) => P(gg, x, y, [r]), g);

// ---- mantle, tunic, belt, the near (viewer's left) hand, cloak; rows 22..41 ----
const TUN = "eeeefffffh";
const BODY = [
  [16, 22, "aaabtssstbbcc"],                                   // collar and neck, the chin's shadow
  [14, 23, "aaaaabbGGbbbbbccc"],                               // the gold clasp
  [13, 24, "aaaaaabbGgbbbbbbccc"],
  [12, 25, "Caaaaabbbefbbbbbbcccj"],                           // the mantle parts over the tunic
  [12, 26, "Caaaabbbbeffbbbbbcccj"],
  [12, 27, "Cddddddddeffddddddddj"],                           // the mantle's hem
  [11, 28, "CC" + "abbb" + "i" + "eeeeiffffh" + "i" + "jjjjj"],  // sleeve | tunic (a short placket) | cloak
  [11, 29, "CC" + "abbb" + "i" + "eeeeiffffh" + "i" + "jjjjj"],
  [11, 30, "CC" + "abbb" + "i" + TUN + "i" + "jjjjj"],
  [11, 31, "CC" + "abbb" + "i" + TUN + "i" + "jjjjj"],
  [11, 32, "CC" + "abbb" + "i" + TUN + "i" + "jjjjj"],
  [11, 33, "CC" + "abbb" + "i" + TUN + "i" + "jjjjj"],
  [11, 34, "CC" + "abbc" + "i" + TUN + "i" + "jjjjj"],
  [11, 35, "CC" + "abbc" + "i" + "TTTTG*TTvv" + "i" + "jjjjj"],  // belt, the buckle's shine
  [11, 36, "CC" + "dddd" + "i" + "vvvvGgvvvv" + "i" + "jjjjj"],  // the cuff's shadow
  [11, 37, "CC" + "SSSs" + "i" + TUN + "i" + "jjjjj"],           // the hand at the hip
  [11, 38, "CC" + "SSss" + "eeeeefffffhh" + "jjjjj"],            // the skirt flares
  [11, 39, "CCC" + "sst" + "eeeeefffffhh" + "jjjjj"],
  [11, 40, "CCCj" + "eeeeeeffffffhh" + "jjjjj"],
  [11, 41, "CCCj" + "eeieeeifffifhi" + "jjjj"],                  // the dagged hem
];
// ---- legs with the cloak behind; x from 11, rows 42..54 ----
const LEG = "Lllmm";
const LEGS = [
  ".CCjj" + "nnnnn" + "jj" + "nnnnn" + "jjjjj",                  // the tunic's shadow
  ...Array(4).fill(".CCjj" + LEG + "jj" + LEG + "jjjj"),
  ".CCjj" + "LLllm" + "jj" + "LLllm" + "jjjj",                   // knees
  ...Array(3).fill("..Cjj" + LEG + "jj" + LEG + "jjj"),
  "..C.j" + LEG + "j." + LEG + "j.j",                            // the cloak's ragged hem
  ...Array(3).fill("....." + LEG + ".." + LEG),
];
// ---- boots; x from 14, rows 55..61 ----
const BOOTS = [
  ".TTTTTv..TTTTTv",    // the turned-down cuff
  ".Booopp..Booopp",
  ".Booopp..Booopp",
  ".Booopp..Booopp",
  ".Booopp..Booopp",
  "BBoooop..Boooopp",
  "ooooopp..ooooopp",
];
// ---- hip quiver on her right hip (viewer's left); x 7..11, rows 33..45 ----
const QUIVER = [
  ".D.A.",
  ".A.A.",
  ".A.A.",
  "TTTTT",
  "TTvvv", "Tvvvv", "Tvvvv", "TTTvv", "Tvvvv", "Tvvvv", "Tvvvv", "Tvvvv",
  ".vvv.",
];
// ---- ponytail over her right shoulder (viewer's left); x from 11, rows 13..24 ----
const TAIL = [
  "..RR",
  ".QRR",
  "TTvv",   // the leather tie
  "QQRr",
  "QRRr",
  "QRRr",
  "QRr",
  "QRRr",
  ".QRr",
  ".QRRr",
  "..RRr",
  "...Rr",
];
// ---- head: hair and face; x 15..29, rows 12..21. Whites and pupils; the near brow low, the far one raised ----
const HEAD = [
  "RQQQRRtttwwwtrr",   // 12 fringe in the brim's shadow; the raised brow
  "RQRwwwSSSSSSsRr",   // 13 the lowered brow
  "RQS*EESSS*EEsRr",   // 14 eyes: white, pupil
  "RQS*NESSS*NEsRr",   // 15 a pixel of green iris
  "RRSKKSSsSSKKsrr",   // 16 blush, nose
  "RRSSSSSSSMSSsrr",   // 17 the smile's raised corner
  ".RSSSSMMMSSssr.",   // 18 mouth
  "..sSSSSSSSsst..",   // 19
  "...sSSSSSsst...",   // 20
  "....sssssst....",   // 21 chin
];
// ---- the hunting cap; x from 8, rows 3..11: a domed crown standing inside an upturned brim that runs to a point ----
const CAP = [
  "............aabbc",
  "..........aaabbbbcc",
  ".........aaaabcbbbcc",                 // the crown's pinch
  "....aa..aaabbbcbbbbcc...bc",           // the brim's turned-up ends stand clear of the crown
  "...aaaadaabbbbbbbbbbccdbbc",
  "..aaaaaaddddddddddddddbbbc",           // the crease where the brim meets the crown
  "aaaaaaaaaaaabbbbbbbbbbbbcc",           // the brim's face
  ".abbbbbbbbbbbbbbbbbbbbccc",
  "......ccccccccccccccccc",              // its underside over the brow
];
// ---- the feather, tucked behind the brim's far end; x from 29, rows 2..8 ----
const FEATHER = [
  ".....PPP",
  "....PPPP",
  "...FPPP",
  "..FFFH",
  ".FFFH",
  "FFFH",
  "FFH",
];
// ---- the bow arm (her left, viewer's right): upper arm down, forearm out to the stave; x from 29, rows 28..35 ----
const BOWARM = [
  "abbc",
  "abbc",
  "abbc",
  "abbc",
  "abbcc",
  "aaaaaaaabb",
  "dbbbbbbbbc",
  ".ddddddddd",
];
// ---- the longbow: a 3-px stave (outline, lit, outline), hand-placed; left column per row from row 9 ----
const BOWX = [...Array(4).fill(36), ...Array(4).fill(37), ...Array(5).fill(38), ...Array(21).fill(39), ...Array(5).fill(38), ...Array(4).fill(37), ...Array(4).fill(36)];
const FIST = ["SSSs", "SSss", "ssst"];   // x 38..41, rows 33..35

const OUT = { a: "d", b: "d", c: "d", e: "i", f: "i", h: "i", C: "k", j: "k", S: "u", s: "u", t: "u", Q: "w", R: "w", r: "w", L: "n", l: "n", m: "n", B: "q", o: "q", p: "q", T: "x", v: "x", G: "Y", g: "Y", F: "J", H: "J", P: "O" };
// every pixel on the figure's outer edge (an empty 4-neighbour) becomes its material's outline tone
const rim = (grid) => grid.map((row, y) => [...row].map((ch, x) => {
  if (!OUT[ch]) return ch;
  const e = (xx, yy) => !grid[yy] || xx < 0 || xx >= row.length || grid[yy][xx] === ".";
  return e(x - 1, y) || e(x + 1, y) || e(x, y - 1) || e(x, y + 1) ? OUT[ch] : ch;
}).join(""));

const build = () => {
  let g = blank();
  g = rows(g, BODY);
  g = P(g, 11, 42, LEGS);
  g = P(g, 14, 55, BOOTS);
  g = P(g, 7, 33, QUIVER);
  g = P(g, 11, 13, TAIL);
  g = P(g, 15, 12, HEAD);
  g = P(g, 29, 2, FEATHER);
  g = P(g, 8, 3, CAP);
  g = P(g, 29, 28, BOWARM);
  g = rim(g);
  // the bow, its string and the fist are laid on after the rim (their lines are hand-placed)
  BOWX.forEach((x, k) => { g = P(g, x, 9 + k, [k === 0 || k === BOWX.length - 1 ? "zz" : "zWz"]); });
  for (let y = 10; y <= 54; y++) if (y < 33 || y > 35) g = P(g, 35, y, ["Z"]);
  g = P(g, 38, 33, FIST);
  g = P(g, 38, 32, ["uuu"]); g = P(g, 38, 36, ["uuu"]); g = P(g, 42, 33, ["u", "u", "u"]);
  return g;
};
const BASE = build();

// ---- the idle: a breath (everything above the legs down 1 px and back), a blink, the cap feather and cloak hem ----
const WAIST = 41;
const down = (g) => shift(g, 0, WAIST, 0, 1);
const blink = (g, dy = 0) => P(g, 18, 14 + dy, ["SSS...SSS", "uuu...uuu"]);
const feather = (g) => nudge(g, 32, 1, 38, 4, -1, 0);   // the red tip leans in a pixel
const hem = (g) => nudge(g, 12, 49, 15, 51, -1, 0);     // the cloak's near hem swings out a pixel
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, feather(BASE), down(feather(BASE)), blink(down(BASE), 1), hem(down(BASE)), hem(BASE)] },
};
