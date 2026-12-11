// Hero style round 1 (art/briefs/hero-style.md): Wren of the Greenwood, attempt A ("straight").
// The reference's recipe: facing us, a big head (cap + hair + face ~40% of the height), a short wide body, stubby
// legs, flat fills with one shadow tone, dark gaps only where shapes meet. Wren keeps her peaked green hunting cap
// with the red-tipped feather, auburn hair with the ponytail (out to her right, our left), green mantle and cloak,
// brown legs and boots, a hip quiver and a longbow held at her side.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";

export const NAME = "Wren, attempt A";
export const NOTE = "The reference's toy proportions straight: a big capped head with a wide-set two-block face, a short mantle-and-cloak body on stubby boots, the longbow standing tall at her side and the ponytail and hip quiver on the other.";

export const LEGEND = {
  K: "#1c1620",                                   // near-black: gaps under the chin, between arm and body, nocks
  G: "#3f8f3a", g: "#245a28", Y: "#e8bc48",       // cap: green, its shade (right side, brim underside); gold pin
  R: "#d63a3a", r: "#8a2030", W: "#f2ead4",       // feather: red tip, dark red, cream quill (also the bowstring, fletching)
  H: "#d06a2c", h: "#8a381c",                     // hair: auburn, dark auburn (edges, brows)
  S: "#f4c9a0", s: "#c98f6a", E: "#2a1c2c",       // skin, its shade, eyes
  M: "#7cc24e", m: "#4c8c36",                     // mantle (capelet over the shoulders, the sleeves): bright green, shade
  T: "#3c7e3a", t: "#275a2a",                     // tunic: deep green, shade
  C: "#2c5a32", c: "#163020",                     // cloak: dark green outside, near-black green inside
  L: "#9a6434", l: "#5e3a1e",                     // leather: belt, quiver, boot cuffs; its shade
  P: "#7a5636", p: "#4e3624",                     // trousers, shade
  B: "#5a3a26", b: "#33221a",                     // boots, soles
  O: "#b07a3c", o: "#6a4424",                     // bow wood, its shade
};

const W = 44, H = 55;                              // 2 empty columns each side at least; feet on row 54
const EMPTY = Array.from({ length: H }, () => ".".repeat(W));

// ---- the cloak, behind everything: it widens from the shoulders to the calves; inside dark below the skirt ----
const cloak = (g) => {
  const rows = [];
  for (let y = 22; y <= 50; y++) {
    const k = Math.floor((y - 22) / 7), L = 11 - k, R = 30 + k;
    let row = "";
    for (let x = 0; x < W; x++) {
      if (x < L || x > R || (y === 50 && x % 2)) { row += "."; continue; }
      row += y < 38 || x < L + 2 || x > R - 2 ? "C" : "c";
    }
    rows.push(row);
  }
  return put(g, 0, 22, rows);
};

// ---- the ponytail, out behind her head on our left (abs cols 7-11) ----
const PONY = [
  "...hH",
  "..hHH",
  ".hHHH",
  ".hHHh",
  "hHHh.",
  "hHHh.",
  "hHHh.",
  "hHHh.",
  "hHH..",
  "hHH..",
  "hHh..",
  ".hH..",
  ".hh..",
  ".h...",
];

// ---- the hip quiver on our left, three arrows' fletching ----
const QUIVER = [
  "..R.",
  "W.RW",
  "WWrW",
  "KllK",
  "LLLl",
  "LLLl",
  "LLLl",
  "YYYl",
  "LLLl",
  "LLLl",
  "LLLl",
  "LLLl",
  ".Ll.",
];

// ---- legs and boots (abs 15-26) ----
const LEGS = [
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPPp..PPPp",
  ".PPpp..PPpp",
  ".LLLL..LLLL",
  ".BBBb..BBBb",
  ".BBBb..BBBb",
  "BBBBb..BBBBb",
  "BBBBb..BBBBb",
  "bbbbb..bbbbb",
];

// ---- tunic, sleeves (mantle green), belt, skirt (abs 11-30), rows 26-39 ----
const BODY = [
  "MMMKTTTTTTTTTTTtKMmm",
  "MMMKTTTTTTTTTTTtKMmm",
  "MMMKTTTTTTTTTTTtKMmm",
  "MMMKTTTTTTTTTTTtKMmm",
  "MMMKTTTTTTTTTTTtKMmm",
  "MMMKTTTTTTTTTTTtKMmm",
  "MMmKTTTTTTTTTTTtKMmm",
  "MMmKLLLLLYYLLLLlKMm.",
  "SSsKTTTTTTTTTTTtK...",
  "SSs.TTTTTTTTTTTt....",
  "..TTTTTTTTTTTTTtt...",
  "..TTTTTTTTTTTTTttt..",
  "..TTTTTTTTTTTTTttt..",
  "..T.TTT.TTTT.TTt.t..",
];
const HAND = ["KSSs", ".SSs", ".Ss."];                 // her bow hand round the grip (abs 30-32, rows 32-34)

// ---- the mantle over the shoulders, rows 22-28 (abs 11-30) ----
const MANTLE = [
  ".MMMMMMMKssKMMMMMMm.",
  "MMMMMMMMMYYMMMMMMMmm",
  "MMMMMMMMMMMMMMMMMMmm",
  "MMMMMMMMMMMMMMMMMMmm",
  "MMMMMMMMMMMMMMMMMmmm",
  "mmmmmmmmmmmmmmmmmmmm",
  "m.mm.mmm.mmmm.mmm.m.",
];

// ---- the head: hair round a face of a few pixels (abs 11-30, rows 10-21) ----
const HEAD = [
  "hHHHHHHHHHHHHHHHHHHh",
  "hHHHHHHHHHSSSSSSHHHh",
  "hHHHHSSSSSSSSSSSSHHh",
  "hHHSSSSSSSSSSSSSSHHh",
  "hHHSSSSSSSSSSSSSsHHh",
  "hHHSSShhSSSSShhSsHHh",          // brows: the far one a pixel further out
  "hHHSSSEESSSSEESSsHHh",          // eyes: 2 x 2 blocks, wide and low
  "hHHSSSEESSSSEESSsHHh",
  "hHHSSSSSSSSSSSSSsHHh",
  ".hHsSSSSSSSSSSSSsHh.",
  "..hHsSSSSSSSSSSsHh..",
  ".....KKssssssKK.....",
];

// ---- the cap: a peaked hunting cap leaning back to our left, gold pin, the feather up to our right ----
//      (abs x 10, rows 1-10)
const CAP = [
  "......................Rr",
  "......KGGK...........RRr",
  ".....KGGGGgK........RRr",
  "....KGGGGGggK......WW",
  "...KGGGGGGGgggK...WW",
  "..KGGGGGGGGGgggg.WW",
  "..GGGGGGGGGGGggggW",
  "gGGGGGGGGGGGGGGGYGGg",
  ".KgggggggggggggggggK",
  "........KggggK",
];

// ---- the longbow at her side: grip at x 31, limbs bowing away to x 36, string straight at x 37 ----
const bow = (g, dy) => {
  let o = g;
  for (let y = 13; y <= 53; y++) {
    const x = 31 + Math.round(5 * ((y - 33) / 20) ** 2), d = Math.abs(y - 33);
    o = put(o, x - (d < 4 ? 1 : 0), y + dy, [d < 4 ? "LLl" : d < 17 ? "OOo" : "Oo"]);
  }
  o = put(o, 36, 13 + dy, ["oK"]);
  o = put(o, 36, 53 + dy, ["oK"]);
  for (let y = 14; y <= 52; y++) o = put(o, 37, y + dy, ["W"]);
  return o;
};

// the figure; breath drops everything above the belt 1 px (the bow and its hand with it)
const build = ({ breath = 0, blink = false, sway = false } = {}) => {
  let g = cloak(EMPTY);
  g = put(g, 7, 12, PONY);
  g = put(g, 15, 40, LEGS);
  g = put(g, 11, 26, BODY);
  g = put(g, 7, 24, QUIVER);
  g = put(g, 11, 22, MANTLE);
  g = put(g, 11, 10, HEAD);
  g = put(g, 10, 1, CAP);
  if (blink) {
    g = g.map((r, y) => (y === 16 ? r.replace(/E/g, "S") : r));
  }
  if (sway) {
    g = nudge(g, 30, 1, 34, 3, 1, 0);              // the feather tip flicks
    g = nudge(g, 6, 19, 10, 23, -1, 0);            // the ponytail's end swings
  }
  if (breath) g = shift(g, 0, 33, 0, breath);
  g = bow(g, breath);
  g = put(g, 29, 32 + breath, HAND);
  return g;
};

const BASE = build();
export const CLIPS = {
  idle: {
    ms: 1600,
    frames: [
      BASE,
      build({ breath: 1 }),
      build({ breath: 1, sway: true }),
      build({ breath: 1, sway: true }),
      build(),
      build({ blink: true }),
    ],
  },
};
// unused helper kept to the kit's set
void swap;
