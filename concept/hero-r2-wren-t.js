// Hero style round 1 (art/briefs/hero-style.md): WREN of the Greenwood, attempt C, "our finish".
// The reference's proportions and stance (facing us, head ~40% of the height, short body, stubby legs) finished the
// game's way: a one-pixel outline that is a dark tint of the colour it bounds, one sun from the upper left (three flat
// tones a material), a pixel of shine on metal.
// The drawing exists ONCE: BASE is laid up from hand-pixelled pieces (cloak and body, legs, quiver, ponytail, head,
// cap, feather, bow arm, bow), then `rim` turns every pixel on the figure's outer edge into its material's outline
// tone. The idle frames are BASE moved with the kit's helpers.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, attempt C";
export const NOTE = "The reference's toy proportions in our finish: a big peaked hunting cap with the red-tipped feather, auburn ponytail over one shoulder, a longbow as tall as her body held out to the side, tinted outlines and an upper-left sun in three flat tones.";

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
};

const W_ = 48, H_ = 56, OX = -2;
const blank = () => Array.from({ length: H_ }, () => ".".repeat(W_));
const P = (g, x, y, rows) => put(g, x + OX, y, rows);

// ---- cloak, mantle, tunic, belt, the near (viewer's left) hand; x 10..37, rows 27..49 ----
const TUN = "eeeeeefffffffh", ARM_L = "abbb";
const BODY = [
  ".....aaaabddddddddbbbcc",                              // 27 mantle top, the chin's shadow
  "...aaaaabbbbbGGbbbbbbbccc",                            // 28 the gold clasp
  "..aaaaabbbbbbGgbbbbbbbbccc",                           // 29
  ".Caaaabbbbbbbefbbbbbbbbcccj",                          // 30 the mantle parts over the tunic
  ".Caaaabbbbbbbefbbbbbbbbcccj",                          // 31
  "CCaaabbbbbbbeeffbbbbbbbcccjj",                         // 32
  "CCdddddddddeeefffdddddddddjj",                         // 33 the mantle's hem
  "CC" + ARM_L + "i" + TUN + "i" + "jjjj" + "jj",         // 34 sleeve | tunic | cloak (the bow arm is laid on later)
  "CC" + ARM_L + "i" + TUN + "i" + "jjjj" + "jj",         // 35
  "CC" + ARM_L + "i" + "TTTTTTG*TTvvvv" + "i" + "jjjjjj", // 36 belt, the buckle's shine
  "CC" + "dddd" + "i" + "vvvvvvGgvvvvvv" + "i" + "jjjjjj",// 37 the cuff's shadow
  "CC" + "SSSs" + "i" + TUN + "i" + "jjjjjj",             // 38 hand
  "CC" + "SSss" + "i" + TUN + "i" + "jjjjjj",             // 39
  "CCC" + "sst" + "i" + TUN + "i" + "jjjjjj",             // 40
  "CCCCjj" + "eeeeeeeffffffhhh" + "jjjjjj",               // 41 the skirt flares
  "CCCjj" + "eeeeeeeefffffffhhh" + "jjjjj",               // 42
  "CCCjj" + "eeieeeeifffiffihhi" + "jjjjj",               // 43 the dagged hem
  ".CCCjjj" + "nnnnnn" + "jj" + "nnnnnn" + "jjjjjj",      // 44 the tunic's shadow on the legs
  ".CCCjjj" + "Llllmm" + "jj" + "Llllmm" + "jjjjjj",      // 45
  ".CCCjjj" + "Llllmm" + "jj" + "Llllmm" + "jjjjjj",      // 46
  "..CCjjj" + "Llllmm" + "jj" + "Llllmm" + "jjjjj",       // 47
  "...CCjj" + "Llllmm" + "jj" + "Llllmm" + "jjjj",        // 48
  "....C.j" + "Llllmm" + ".." + "Llllmm" + "j.j",         // 49 the cloak's ragged hem
];
// ---- boots; x 15..32, rows 50..55 ----
const BOOTS = [
  ".TTTTTvv..TTTTTvv",   // the turned-down cuff
  ".Boooopp..Boooopp",
  ".Boooopp..Boooopp",
  ".Boooopp..Boooopp",
  "BBooooop..BBooooop",
  "oooooopp..oooooopp",
];
// ---- hip quiver on her right hip (viewer's left); x 6..10, rows 33..46 ----
const QUIVER = [
  ".D.A.",
  ".A.A.",
  ".A.A.",
  "TTTTT",
  "TTvvv", "Tvvvv", "Tvvvv", "TTTvv", "Tvvvv", "Tvvvv", "Tvvvv", "Tvvvv",
  ".vvv.",
];
// ---- ponytail over her right shoulder (viewer's left); x 9..13, rows 21..31 ----
const TAIL = [
  "...RR",
  "..QRR",
  ".TTvv",   // the leather tie
  "QQRRr",
  "QRRRr",
  "QRRr",
  "QRRr",
  ".RRr",
  ".QRr",
  ".QRRr",
  "..RRr",
];
// ---- head: hair and face; x 14..33, rows 16..26. Eyes 2 px tall, wide and low; brows one flat shape each ----
const HEAD = [
  "RRQQQRRRRRRRRRRRRRrr",   // 16 the fringe under the brim
  "RQQQRRRRRRSSSSSSSRrr",   // 17 swept across from her right
  "RQQRRRSSSSSSSSSssRrr",   // 18
  "RQRSrrrSSSSSrrrssRrr",   // 19 brows (the far one sits a pixel further out)
  "RQRSEESSSSSSSEEssRrr",   // 20 eyes
  "RQRSEESSSSSSSEEssRrr",   // 21
  "RQRSSSSSSSSSSSSssRrr",   // 22
  "RRRSSSSSSSSSSSSssrrr",   // 23
  "RRRSSSSSSSSSSSsssrr",    // 24
  ".RRusSSSSSSSSssturr",    // 25
  ".....sssssssttt",        // 26 chin
];
// ---- the peaked hunting cap; x 8..37, rows 5..15. Its point juts to her right (viewer's left) ----
const CAP = [
  ".................aab",
  "...............aaabbbc",
  ".............aaaabbbbcc",
  "...........aaaaabbbbbbcc",
  ".........aaaaabbbbbbbbccc",
  ".......aaaaabbbbbbbbbbbccc",
  ".....aaaabbbbbbbbbbbbbbbccc",
  "....dddddddddddddddddddddddd",    // the crease where the brim turns up
  ".aaaaaaaaabbbbbbbbbbbbbbbbbcc",
  "aabbbbbbbbbbbbbbbbbbbbbbbbccc",
  "...cccccccccccccccccccccccc",     // the brim's underside over the brow
];
// ---- the feather; x 30..38, rows 2..10 ----
const FEATHER = [
  "......PPPP",
  ".....PPPPP",
  "....FPPPP",
  "...FFFFH",
  "..FFFFH",
  ".FFFFH",
  "FFFFH",
  "FFFH",
  "FFH",
];
// ---- the bow arm (her left, viewer's right): upper arm down, forearm out to the stave; x 32..39, rows 34..38 ----
const BOWARM = [
  "abbc",
  "abbcc",
  "aaaaaabb",
  "dbbbbbbc",
  ".ddddddd",
];
// ---- the longbow: a 3-px stave (outline, lit, outline), hand-placed; left column per row from row 8 ----
const BOWX = [38, 38, 38, 38, 39, 39, 39, 39, 40, 40, 40, 40, 40, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 41, 40, 40, 40, 40, 40, 39, 39, 39, 39, 38, 38, 38, 38];
const FIST = ["SSSs", "SSss", "ssst"];   // x 40..43, rows 36..38

const OUT = { a: "d", b: "d", c: "d", e: "i", f: "i", h: "i", C: "k", j: "k", S: "u", s: "u", t: "u", Q: "w", R: "w", r: "w", L: "n", l: "n", m: "n", B: "q", o: "q", p: "q", T: "x", v: "x", G: "Y", g: "Y", F: "J", H: "J", P: "O" };
// every pixel on the figure's outer edge (an empty 4-neighbour) becomes its material's outline tone
const rim = (grid) => grid.map((row, y) => [...row].map((ch, x) => {
  if (!OUT[ch]) return ch;
  const e = (xx, yy) => !grid[yy] || xx < 0 || xx >= row.length || grid[yy][xx] === ".";
  return e(x - 1, y) || e(x + 1, y) || e(x, y - 1) || e(x, y + 1) ? OUT[ch] : ch;
}).join(""));

const build = () => {
  let g = blank();
  g = P(g, 10, 27, BODY);
  g = P(g, 15, 50, BOOTS);
  g = P(g, 6, 33, QUIVER);
  g = P(g, 9, 21, TAIL);
  g = P(g, 14, 16, HEAD);
  g = P(g, 8, 5, CAP);
  g = P(g, 30, 2, FEATHER);
  g = P(g, 32, 34, BOWARM);
  g = rim(g);
  // the bow, its string and the fist are laid on after the rim (their lines are hand-placed)
  BOWX.forEach((x, k) => { g = P(g, x, 8 + k, [k === 0 || k === BOWX.length - 1 ? "zz" : "zWz"]); });
  for (let y = 9; y <= 51; y++) g = P(g, 37, y, ["Z"]);
  g = P(g, 40, 36, FIST);
  g = P(g, 40, 35, ["uuu"]); g = P(g, 40, 39, ["uuu"]); g = P(g, 44, 36, ["u", "u", "u"]);
  return g;
};
const BASE = build();

// ---- the idle: a breath (everything above the legs down 1 px and back), a blink, the cap feather and cloak hem ----
const WAIST = 43;
const down = (g) => shift(g, 0, WAIST, 0, 1);
const blink = (g, dy = 0) => P(g, 18, 20 + dy, ["SS.......SS", "uu.......uu"]);
const feather = (g) => nudge(g, 32 + OX, 1, 41 + OX, 4, -1, 0);   // the red tip leans in a pixel
const hem = (g) => nudge(g, 11 + OX, 48, 16 + OX, 49, -1, 0);     // the cloak's near hem swings out a pixel
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, feather(BASE), down(feather(BASE)), blink(down(BASE), 1), hem(down(BASE)), hem(BASE)] },
};
