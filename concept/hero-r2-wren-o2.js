// Hero style round 2 (art/briefs/hero-style.md, "the detailed RPG style"): WREN of the Greenwood, attempt O2.
// About 3 heads tall, a three-quarter turn to our right, a near-black TINTED outline all the way round and between
// overlapping parts, 4-5 tone ramps laid in small clusters, light from the upper left. The ramps start from today's
// figure (src/render/pix/fig-archer.js: RANGER #3d7448, TUNIC #5a8c44, CLOAK #335a30, HAIR #b5623a, LEG #6a4c34,
// BOOT #4a3224, LEATHER #7a5232, GOLD #d8b34a) and keep its way of lighting: a lit top / left, the body tone, a
// shaded right and underside, soft steps between.
// The drawing exists ONCE: `build` lays hand-pixelled pieces back to front; `ink` rings each piece with its outline
// tone, so the line round the figure and the lines between parts come from the same place.
import { put } from "./hero-r1-kit.js";

export const NAME = "Wren, round 2, O2";
export const NOTE = "Wren turned three-quarters to our right with her weight on the back leg: one hand on her hip, the longbow planted upright in the other, ponytail and cap feather blowing back. Cap with its turned-up brim, shoulder mantle with a gold clasp over the lighter tunic, a quiver strap across the chest, belt and buckle, bracers, cuffed boots.";

export const LEGEND = {
  // outlines: deep green (cloth), deep brown (skin, hair, leather, wood)
  k: "#12261c", K: "#2c1810",
  // cap and mantle (ranger green): highlight, lit, base, shade, deep
  1: "#74b868", a: "#539a56", b: "#3d7a48", c: "#2d5e3c", d: "#1f4430",
  // tunic (the lighter, yellower green): highlight, lit, base, shade, deep
  2: "#b4d870", e: "#8cbc56", f: "#6a9e46", h: "#4e7e3a", i: "#38602e",
  // cloak (the deeper green): lit, base, shade, deep (its inside, behind the legs)
  C: "#467c3e", j: "#335e34", J: "#25462c", D: "#182f22",
  // skin: lit, base, shade, deep; blush, lips
  S: "#f6d8b4", s: "#e8bc92", t: "#c8916c", u: "#9a5c40", V: "#f0a890", U: "#b25a50",
  // auburn hair: highlight, lit, base, shade, deep
  q: "#ffc078", Q: "#ec9450", R: "#c86a36", r: "#9c4826", w: "#682c16",
  // trousers (brown): lit, base, shade, deep
  L: "#a47e58", l: "#826040", m: "#62462e", n: "#463020",
  // boots (dark leather): lit, base, shade, deep
  B: "#7c563a", o: "#5a3c28", p: "#40291e", 9: "#2c1a14",
  // belt, strap, bracers, quiver (tan leather): lit, base, shade
  T: "#c48e52", v: "#966434", x: "#663f22",
  // bow wood: lit, base, shade
  W: "#d49c58", y: "#9a682e", Y: "#6a4420",
  // gold (clasp, buckle, studs): shine, lit, shade
  "*": "#fff6c8", G: "#f4cc5a", g: "#c08a2c",
  // feather and fletching: cream, cream shade, red tip, red shade
  F: "#fbf2d8", H: "#cfc29e", P: "#e04450", O: "#9a2434",
  // shirt collar (cream), its shade
  M: "#efe6cc", N: "#c2b594",
  // eyes: white, green iris, dark pupil / lash; bowstring
  Z: "#ffffff", I: "#2f7a52", E: "#2a1c2c", z: "#efe6d0",
};

const W_ = 46, H_ = 61, OY = 1, OX = 0;
const blank = () => Array.from({ length: H_ }, () => ".".repeat(W_));
// ring a piece with the outline tone `k` (every empty cell that touches a filled one, 4 ways); the result is 1 px
// bigger all round
const ink = (rows, k) => {
  const w = Math.max(...rows.map((r) => r.length)), g = ["", ...rows, ""].map((r) => ("." + r).padEnd(w + 2, "."));
  const on = (x, y) => g[y] && g[y][x] && g[y][x] !== ".";
  return g.map((row, y) => [...row].map((ch, x) => (ch === "." && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) ? k : ch)).join(""));
};
// lay an inked piece with its fill's top-left at (x, y)
const lay = (g, x, y, rows, k) => put(g, x + OX - 1, y + OY - 1, ink(rows, k));
const raw = (g, x, y, rows) => put(g, x + OX, y + OY, rows);

// ---- the cloak behind her: outer face down our left (her back), a dark strip down the right, its inside behind
// the legs; rows 24..52 ----
const cloak = () => {
  const rows = [];
  for (let y = 24; y <= 52; y++) {
    const xl = 12 - Math.min(3, Math.floor((y - 24) / 7)), xr = 29;
    let r = "";
    for (let x = 6; x <= xr; x++) {
      if (x < xl) { r += "."; continue; }
      if (y === 52 && ((x + 1) % 4 === 0 || x === xl || x === xr)) { r += "."; continue; }   // the ragged hem
      const dl = x - xl;
      if (x >= 27) r += x === xr ? "D" : "J";
      else if (x >= 14 && y >= 41) r += (x % 5 === 2) ? "J" : "D";                              // the inside, in shadow
      else if (y === 50 && dl < 7) r += (dl % 2 ? "g" : "G");                                   // an embroidered hem band
      else r += "CCjJjCjjJj"[Math.min(dl, 9)];
    }
    rows.push(r);
  }
  return rows;
};
// ---- quiver on her back, its mouth and fletchings over the far shoulder; x 28..33, rows 16..23 (her far shoulder, our right) ----
const QUIVER = [
  "..F..P",
  ".FF.PP",
  ".FH.PO",
  ".HY.OY",
  ".TTTTv",
  ".Tvvvx",
  "..Tvvx",
  "..Tvvx",
];
// ---- ponytail blowing back; x 5..14, rows 11..24. TAIL2 is the same tail a pixel lower at its tip ----
const TAIL = [
  "......TTv.",
  "....QQTvRr",
  "...QqQRRrr",
  "..QQRRRrr.",
  "..QRRRrr..",
  "..qRRrw...",
  "..QRRrw...",
  "..QRrrw...",
  "..QRRrw...",
  "..QqRrw...",
  "...QRrw...",
  "...QRrw...",
  "....Rrw...",
  "....rw....",
];
const TAIL2 = [
  "......TTv.",
  "....QQTvRr",
  "...QqQRRrr",
  "..QQRRRrr.",
  "..QRRRrr..",
  "..qRRrw...",
  "..QRRrw...",
  "..QRrrw...",
  ".QQRRrw...",
  ".QqRrw....",
  "..QRrw....",
  "..QRrw....",
  "...Rrw....",
  "...rw.....",
];
// ---- legs: weight on the near (our left) one, the far one a step forward and lower; x 14..30, rows 42..59 ----
const LEGS = [
  ".LLlmm..LLlmm....",
  ".LLlmm..Lllmm....",
  ".Lllmn..Lllmm....",
  ".Lllmn..LLlmn....",
  ".lllmn..LLLlm....",
  ".LLlmn...LLlmm...",
  ".LLLmm...llmmn...",
  ".llmmn...Lllmm...",
  ".TTTvv...Lllmn...",
  ".Tvvvx...TTTTv...",
  ".Booop...Tvvvx...",
  ".Booop...BBoop...",
  ".gGoop...Booop...",
  ".Boopp...gGoop...",
  ".BBoop...Boopp...",
  "BBBoopp..BBooop..",
  "ooopp99..BBBooopp",
  ".........ooooppp9",
];
// ---- tunic: chest, the quiver strap across it, belt and buckle, the flared skirt with a trim band and dagged hem;
// x 12..29, rows 26..41 ----
const TORSO = [
  "...eeefffffffhh...",
  "...eeefffffffhh...",
  "...2eeffffffhhh...",
  "...eeeffffffTTi...",
  "...eeefGffTTvhi...",
  "...2eefffTTvhhi...",
  "...eeeffTTvfhhi...",
  "...eeeTTvfGfhhi...",
  "...eTTvfffffhhi...",
  "..TTTTTTTTG*Tvvx..",
  "..vvvvvvvvgGvvxx..",
  "..2eeeffffhfffhhi.",
  ".2eeeefffhffffhhi.",
  "2eeeeeffhfffehhhii",
  "1aabbbGbbbbGbbcGcd",
  "ee.eff.fff.hhh.hii",
];
// ---- near arm (her right, our left): hand on the hip, elbow out; x 8..15, rows 28..36 ----
const ARM_N = [
  "..eefh..",
  ".2efhh..",
  ".eefhh..",
  "2efhh...",
  "eefhi...",
  ".TTvxh..",
  "..TTvx..",
  "...TvSSs",
  "....xSst",
];
// ---- far arm (her left, our right): out to the bow, a leather bracer; x 28..37, rows 29..34 ----
const ARM_F = [
  "fhh.......",
  "ffhh......",
  ".fhhTTT...",
  ".ffhTTvvv.",
  "..hiTvvvvx",
  "...ixxxxx.",
];
const FIST = [
  "SSs.",
  "SSst",
  "Ssst",
  ".st.",
];
// ---- shoulder mantle, cream collar, gold clasp; x 10..30, rows 22..29 ----
const MANTLE = [
  ".......aaaMMMNbb.....",
  "....1aaaaabMG*Nbbcc..",
  "..11aaaaabbbGgbbbbccc",
  ".11aaabaabbbbbcbbbccc",
  "1aaaabaabbbbbbcbbbccd",
  "aaabbabbbcbbbbcbbcbcd",
  "abbbdbbbbcdbbbccdbccd",
  ".bc...bbc...bc...cd..",
];
// ---- head: auburn hair swept across the brow, the face turned to our right (the far eye a pixel narrower, the far
// cheek short); x 14..28, rows 10..21. Rows 10..13 sit under the cap ----
const HEAD = [
  "..RRQQQRRRRRr..",
  ".RQQqQRRRRRRRr.",
  "RRQQRRRrRRRrRRr",
  "RQQRRrRRrRRrrRr",
  "RQqRRrQRrQRrRrr",   // 14 the fringe under the brim
  "RQRRrtwwwtttwwt",   // 15 brows in the fringe's shadow
  "RQRrSSZIESSSZE.",   // 16 eyes: white, green iris, dark pupil
  "RRRrSSZIESSsZE.",   // 17
  "RRrrsVVSSSsSSt.",   // 18 blush, the nose's shade
  ".RrrsSSSSSUUt..",   // 19 a small wry mouth
  ".Rrw.tsSSSst...",   // 20 chin
  "..w...ttst.....",   // 21 neck
];
// ---- the peaked hunting cap: crown, the crease, the brim turned up at the back and running out to the bill over
// her brow; x 11..32, rows 3..12 ----
const CAP = [
  ".......a11ab..........",
  ".....a111aabbc........",
  "...a11aaaabbbbc.......",
  "..a1aaaaabbbbbbcc.....",
  ".aaaaabbbbbbbbbccc....",
  ".ddddddbbbbbbbccccc...",
  "11aaaaddddddccccccdd..",
  "a11aaaaabbbdddddddccc.",
  ".baaaabbbbbbaaaabbbccd",
  "..ccbbbbbbbbbbbbccccdd",
];
// ---- the cap feather, cream with a red tip; x 8..14, rows 0..6. FEATHER2 bends its tip a pixel ----
const FEATHER = [
  "PP.....",
  "OPP....",
  ".OFF...",
  "..HFF..",
  "...HFF.",
  "....HFF",
  ".....HF",
];
const FEATHER2 = [
  ".......",
  "PPP....",
  "OOFF...",
  "..HFF..",
  "...HFF.",
  "....HFF",
  ".....HF",
];
// the longbow's stave: left column at row y (tips at rows 9 and 55)
const bowX = (y) => { const t = (y - 32) / 23; return 35 + Math.round(5 * (1 - t * t)); };

const BLINK = ["SSuuuSSSuu", "SSSSSSSsSS"];   // lids down: laid over the eyes at x 18, rows 16..17

// dy: the breath (everything above the belt 1 px lower); tail / feather: the live things; blink
const build = ({ dy = 0, tail = 0, feather = 0, blink = 0 } = {}) => {
  let g = blank();
  g = lay(g, 6, 24, cloak(), "k");
  for (let y = 10; y <= 54; y++) g = raw(g, 35, y, ["z"]);                       // the bowstring, behind her arm
  g = lay(g, 28, 16 + dy, QUIVER, "K");
  g = tail ? lay(g, 5, 11 + dy, TAIL2, "K") : lay(g, 5, 11 + dy, TAIL, "K");
  g = lay(g, 14, 42, LEGS, "K");
  g = lay(g, 12, 26 + dy, TORSO, "k");
  g = lay(g, 28, 29 + dy, ARM_F, "k");
  g = lay(g, 8, 28 + dy, ARM_N, "k");
  g = lay(g, 10, 22 + dy, MANTLE, "k");
  g = lay(g, 14, 10 + dy, HEAD, "K");
  if (blink) g = raw(g, 18, 16 + dy, BLINK);
  g = lay(g, 8, 0 + dy, feather ? FEATHER2 : FEATHER, "K");
  g = lay(g, 11, 3 + dy, CAP, "k");
  // the bow: a 2-px stave (lit, shade) ringed in deep brown, leather grip under the fist, nocks at the tips
  const stave = [];
  for (let y = 9; y <= 55; y++) { const x = bowX(y); stave.push(".".repeat(x - 35) + (y >= 31 && y <= 38 ? "Tv" : y === 9 || y === 55 ? "yY" : "Wy")); }
  g = lay(g, 35, 9, stave, "K");
  g = lay(g, 38, 33 + dy, FIST, "K");
  return g;
};
const BASE = build();

export const CLIPS = {
  idle: { ms: 1900, frames: [BASE, build({ feather: 1 }), build({ dy: 1, feather: 1, tail: 1 }), build({ dy: 1, tail: 1, blink: 1 }), build({ dy: 1, tail: 1 }), build({ tail: 0 })] },
};
