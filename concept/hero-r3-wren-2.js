// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"): WREN of the Greenwood, version 2, "bolder turn".
// Built on concept/hero-r2-wren-o1.js (the owner's pick): the same head, cap, feather, ponytail, palette, ramps and
// tinted outline. The BODY is redrawn in a true three-quarter turn to our right: the near (left) shoulder broad and
// lit, the far shoulder narrow, higher and in shade; the chest's centre seam off to the far side and curving; the
// weight on the near leg with the near hip pushed out (the belt tilts down toward the far hip); the far leg set back,
// a step darker and its boot a row higher; the cloak swung out behind her back (our left) with its russet lining
// turned out along the edge, and only a sliver of it past the far arm.
// The weak spots of O1, fixed: the hand-on-hip arm has a lighter sleeve, a leather bracer and dark cloak in the crook
// of the elbow; the bow is a 3-px stave with a quiet string; the lining is a lit russet band, not a dark strap; two
// fletchings with a dark gap instead of a pale blob; hand-placed cloak folds; the breath moves the bow WHOLE (no kink).
// The drawing exists ONCE: `draw(br, sway)` lays the pieces in painter's order; the idle calls it per frame.
import { put, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, version 2 (bolder turn)";
export const NOTE = "O1's Wren with the body truly turned three-quarters: broad lit near shoulder, narrow far side, the centre seam swung off-centre, weight on the near hip and the far leg set back; cloak flaring behind her with its russet lining out, a sturdier bow.";

export const LEGEND = {
  // cap and mantle, ranger green (today's RANGER ramp): deep, shade, body, light, highlight
  a: "#0c2e26", b: "#205137", c: "#3d7448", d: "#628c50", e: "#8da164",
  // tunic and sleeves, the yellower green (TUNIC): deep, shade, body, light, highlight
  f: "#264328", g: "#3d6834", h: "#5a8c44", i: "#7fa44c", j: "#a8ba67",
  // cloak behind her (CLOAK): deep, shade, body, light; its russet lining: shade, body, light, highlight
  k: "#051812", l: "#193921", m: "#335a30", n: "#557137",
  5: "#6d482c", 6: "#8c6c3c", 7: "#ac8343", 8: "#c69e5e",
  // skin (SKIN): deep, shade, body, light, highlight
  p: "#a47b7c", q: "#cba28f", r: "#eccaa4", s: "#ffe4af", t: "#fff3ba",
  // auburn hair (HAIR): deep strand gap, shade, body, light, highlight band
  u: "#691821", v: "#933a2a", w: "#b5623a", x: "#d57a41", y: "#ea9a5f",
  // trousers (LEG_C): deep, shade, body, light, highlight
  A: "#2b0b15", B: "#4c2a24", C: "#6a4c34", D: "#88623c", E: "#a27c4f",
  // boots (BOOT): deep, shade, body, light, highlight
  F: "#100006", G: "#2e1215", H: "#4a3224", I: "#67472b", J: "#815f3a",
  // belt, strap, bracer, quiver, cuff leather (LEATHER): deep, shade, body, light, highlight
  K: "#380f16", L: "#5b2f23", M: "#7a5232", N: "#99693a", O: "#b2834f",
  // bow wood (BOW): deep, shade, body, light, highlight
  P: "#2a040b", Q: "#4c2216", R: "#6a4424", S: "#885a2a", T: "#a17440",
  // gold (buckle, clasp, studs): shade, body, light, highlight
  V: "#b78c38", W: "#d8b34a", X: "#facd53", Y: "#ffe980",
  // feather and fletching cream (FLETCH): shade, body, light; the red tip (FLETCH_R): shade, body, light
  Z: "#c7b3aa", 0: "#e8dcc0", 1: "#fff7cc", 2: "#8d0030", 3: "#b03440", 4: "#d04f48",
  // face: eye white, green iris, lash and pupil, lip, blush; the bowstring, quiet (never outlined)
  "=": "#fff6e4", 9: "#2f7a4e", "@": "#2a1c2c", "~": "#b86a5a", "^": "#f0a890", "'": "#8a7c68",
  // outlines, each material's tinted dark (today's `line`) and its sunward `lineLit`
  "&": "#14201f", "(": "#1d3a2b",   // greens
  ")": "#422f32", "{": "#654b45",   // skin
  "}": "#391318", "[": "#58221c",   // hair
  "]": "#25111a", "<": "#3e2220",   // browns: lining, trousers, boots, leather, bow
  ">": "#402b13", "?": "#644919",   // gold
  "/": "#3d3137", ":": "#5c4e4d",   // cream
  ";": "#380c1c", ",": "#570722",   // red
};

// which outline each fill takes: [dark, lit]
const LINE = {};
const lines = (keys, dk, lt) => [...keys].forEach((k) => { LINE[k] = [dk, lt]; });
lines("abcdefghijklmn", "&", "(");
lines("pqrst=9@~^", ")", "{");
lines("uvwxy", "}", "[");
lines("5678ABCDEFGHIJKLMNOPQRST", "]", "<");
lines("VWXY", ">", "?");
lines("Z01", "/", ":");
lines("234", ";", ",");

const W_ = 46, H_ = 61;
const blank = () => Array.from({ length: H_ }, () => ".".repeat(W_));

// the outline: every empty pixel touching the figure (4 ways) takes the line of the fill it touches; an empty pixel
// above or left of the figure (the sun's side) takes the lighter line. The bowstring casts no outline.
const ink = (g) => {
  const at = (x, y) => (y >= 0 && y < H_ && x >= 0 && x < W_ ? g[y][x] : ".");
  return g.map((row, y) => [...row].map((ch, x) => {
    if (ch !== ".") return ch;
    for (const [dx, dy, lit] of [[1, 0, 1], [0, 1, 1], [-1, 0, 0], [0, -1, 0]]) {
      const n = at(x + dx, y + dy);
      if (LINE[n]) return LINE[n][lit];
    }
    return ".";
  }).join(""));
};

let G = blank();
const P = (x, y, rows) => { G = put(G, x, y, rows); };
// the far leg a step darker than the near
const DARK = { E: "D", D: "C", C: "B", B: "A", J: "I", I: "H", H: "G", G: "F" };
const darker = (rows) => rows.map((r) => [...r].map((c) => DARK[c] || c).join(""));

function draw(br = 0, sw = 0) {
  G = blank();
  const U = (x, y, rows) => P(x, y + br, rows);   // a piece that rides the breath

  // ---- the cloak behind her back (our left), swung out by the turn; folds placed by hand ----
  for (let y = 24; y <= 47; y++) {
    const t = (y - 24) / 23, L = Math.round(12 - t * 6) + (y >= 43 ? sw : 0), R = y <= 30 ? 31 : y <= 38 ? 32 : y <= 41 ? 31 : 29;   // past the far arm a sliver, tucked behind the skirt below
    let s = "";
    for (let x = L; x <= R; x++) {
      const i = x - L;
      const lw = y >= 31 ? Math.min(3, 2 + Math.floor((y - 31) / 8)) : 0;   // the lining band widens toward the hem
      let ch = "m";
      if (lw && i < lw) ch = i === 0 ? (y >= 44 ? "8" : "7") : i === lw - 1 ? "5" : "6";
      else if (lw && i === lw) ch = "5";
      else if (lw && i === lw + 1) ch = "n";                    // the turned edge catches the light
      else if (!lw && i === 0) ch = "n";
      else if (!lw && i === 1) ch = "m";
      else if (x >= R) ch = "k";
      else {
        // three folds fanning from the shoulder: a lit ridge left of each, its shadow right
        for (const [x0, sl, y0] of [[13, -0.35, 26], [17, -0.22, 29], [21, -0.1, 33]]) {
          const fx = Math.round(x0 + (y - 24) * sl);
          if (y >= y0 && x === fx) ch = "k";
          else if (y >= y0 && x === fx + 1) ch = "l";
          else if (y >= y0 + 2 && x === fx - 1) ch = "n";
        }
      }
      s += ch;
    }
    U(L, y, [s]);
  }
  // the hem dips under each fold, ragged by hand
  U(4 + sw, 47, ["_"]); U(8 + sw, 47, ["_"]); U(12, 47, ["_._"]);

  // ---- the quiver over her near shoulder: a cream and a red fletching with a dark gap, the shafts, a leather mouth ----
  U(4, 13, [
    "..1...4...",
    ".10..43...",
    ".0Z..32...",
    "..Z.R.R...",
    "...R..R...",
    "...LNOMK..",
    "..KLMNO...",
    "..KLMN....",
    "...KL.....",
  ]);

  // ---- the far leg, set back (its boot a row higher) and a step darker ----
  P(21, 41, darker([
    ".CCBBA.",
    ".CCBBA.",
    ".DCBBA.",
    ".DCBBA.",
    ".DCBBA.",
    ".DCBA..",
    ".DCBA..",
    ".DCBA..",
    ".DCBA..",
    "JIIHGF.",
    "FGGGGF.",
    ".IHHGF.",
    ".IHHGF.",
    ".LMVK..",
    ".IHHGGF",
    ".JIHHGF",
    ".FFFFFF",
  ]));
  // ---- the near leg, the weight on it, under the pushed-out hip; the knee lit, the boot's turned-down cuff ----
  P(14, 42, [
    ".DCCCCB..",
    ".EDCCCB..",
    ".EDCCCBA.",
    ".EDCCCBA.",
    ".DDCCBBA.",
    ".EECBBA..",
    "..DCBCA..",
    "..DCCBA..",
    ".JJJIIHG.",
    ".FGGGGGF.",
    "..JIHHGF.",
    "..IHHHGF.",
    "..LMNWMK.",
    "..IHHHGGF",
    "..JIHHHGF",
    ".JIHHHHGF",
    ".JIIHHHHGF",
    ".FFFFFFFFF",
  ]);

  // ---- the tunic's skirt (does not breathe): the near hip out, a fold from the hip to the far knee, the front
  // opening swung to the far side, dagged hem ----
  P(12, 37, [
    ".jiihhhhhhhhhgfggf.",
    "jiiihhhhhhhhhgfggf.",
    "jiihhhhhhhhhhgfgfff",
    "jiihhhfhhhhhhgfggff",
    "jihhhhhfhhhhhgfgfff",
    "jihfhhihfhhhfgfgfff",
    "j.hf.hh.gh.fh.f.ff.",
  ]);

  // ---- the chest, turned: lit near side, the centre seam swung right and curving, the far side a narrow shade ----
  U(14, 28, [
    ".giihhhhhhhggggf.",
    ".jiihhhhhhLggfff.",
    ".jiiihhhhhhLgfff.",
    ".jiihhhhhhhfggff.",
    ".jiihhhhhhhfggff.",
    ".jihhhhhhhhhfgff.",
    ".jihhhhhhhhhfgff.",
    ".......hhhhhfggff",
  ]);
  // the quiver strap from the near shoulder over the chest to the far hip, a brass buckle on it
  for (let k = 0; k <= 6; k++) U(15 + 2 * k, 28 + k, [k === 2 ? "XW" : "NL"]);
  // the belt, tilted: high on the near hip, down a row toward the far hip; the buckle on the centre line
  U(12, 35, ["..ONMMMMM", "..MLLLLLL"]);
  U(21, 36, ["MMMMXYMLLK", "LLLLVWLKKK"]);
  U(28, 38, ["NML", "MLK", "LKK"]);   // the pouch at the far hip

  // ---- the near arm, hand on her hip, elbow out: a lighter sleeve, a leather bracer, dark cloak in the crook ----
  // a clear chevron: the upper arm out to the elbow, the forearm back in to the hip, dark cloak inside it
  U(11, 27, ["jhgf"]);                 // the shoulder, under the mantle
  U(9, 28, ["jjiihg&"]);
  U(7, 29, ["jjiihgk&"]);
  U(5, 30, ["jiihgfkkl"]);
  U(4, 31, ["ihggfkkll"]);             // the elbow sticks out past the cloak
  U(4, 32, ["gfNOOkll"]);              // the leather bracer begins, lit along its top
  U(6, 33, ["KMNNOOl"]);
  U(8, 34, ["KLMMNrsr"]);              // the hand on her hip
  U(10, 35, ["KLqrrq"]);
  U(13, 36, ["pqq"]);

  // ---- the ponytail (O1's), its lower half swaying ----
  U(9, 12, [
    "...vwx",
    "..vwxy",
    "..KMN.",
    ".uwxy.",
    ".vwyx.",
    "uvwxw.",
    "uvxwv.",
    "uwxwu.",
    "uvwvu.",
  ]);
  U(9 + sw, 21, [
    ".uwvu.",
    ".uvwu.",
    ".uvu..",
    "..uvu.",
    "..uvu.",
    "...uu.",
  ]);

  // ---- the mantle, turned: the near shoulder broad, lit and lower; the clasp off to the far side; the far shoulder
  // narrow, higher, in shade; folds sweeping back toward her near side ----
  U(11, 21, [
    ".....cddde....cbba...",
    "...cdeeeddcc.WXcbbaa.",
    "..cdeeedddccbVWcbbbaa",
    ".cdeeddcccbbbcbcbbbba",
    "cdeedddcccbbbbcbbbbaa",
    "cdeddcccbbbbabcbbbaa.",
    "cddccbbbbabbbbcbbba..",
    "c.cb.bab.bab.ba.ba...",
  ]);
  U(13, 24, ["X"]); U(15, 25, ["Y"]); U(15, 26, ["V"]);   // brass studs on the near shoulder

  // ---- the head, cap and feather: O1's, unchanged ----
  U(14, 13, [
    "uvwxxwxyxwvqvu.",
    "uvwxxwrsvvurrr.",
    "uvwxwvsr@@@r@@.",
    "uvwwvqss=9@r9@r",
    "uvwvuqrs^srrrrq",
    ".uvvupqr^rrr~r.",
    ".uvu.pqrrr~~rq.",
    "..u...pqrrrrq..",
    "......ppqqqp...",
  ]);
  U(12, 12, ["vw"]); U(12, 13, ["v"]);
  U(5, 2, ["43"]); U(5, 3, ["432"]); U(6, 4, ["432"]);
  U(7, 5, ["10Z"]); U(8, 6, ["10Z"]); U(9, 7, ["10Z"]); U(10, 8, ["0Z"]); U(11, 9, ["0Z"]);
  U(12, 3, [
    ".....cd.............",
    "....bcdde...........",
    "....bccdde..........",
    "...abccddee.........",
    "..dabcccdddee.......",
    ".ddabbcccddddee.....",
    "deeabbbcccccdddd....",
    "dedaNNMMMMMMMLLLcb..",
    ".daaeeedddddccccccbb",
    "..aaabbbbbbbbbbbaaa.",
  ]);

  // ---- the longbow at her far side, moved WHOLE by the breath: a quiet string, a 3-px stave (lit, body, shade)
  // tapering to horn nocks, a leather grip ----
  for (let y = 10; y <= 56; y++) U(34, y, ["'"]);
  for (let y = 9; y <= 57; y++) {
    const c = 34 + Math.round(5 * Math.sin(Math.PI * (y - 9) / 48));
    const end = Math.min(y - 9, 57 - y);
    const grip = y >= 31 && y <= 36;
    const s = grip ? "ONL" : end <= 1 ? "Q" : end <= 4 ? "SQ" : (y % 6 === 2 ? "TRQ" : "SRQ");
    U(end <= 1 ? c : c - (s.length === 3 ? 1 : 0), y, [s]);
  }
  U(33, 9, ["P"]); U(33, 57, ["P"]);

  // ---- the far arm, in shade, mostly behind the chest: the sleeve, a bracer, the hand closed on the grip ----
  U(29, 27, [
    ".gf.......",
    ".hgf......",
    "..ggf.....",
    "..fgf.....",
    "...KMLK...",
    "....LMLK..",
    ".....qrrqq",
    "......qrqp",
    ".......qp.",
  ]);
  return G;
}

const BASE = ink(draw(0, 0));
// the idle: rest, the hair and hem swing, the breath with it, the breath alone, rest, blink
const EYES = (g) => g.map((r, y) => (y === 15 ? r.replace(/@/g, "q") : y === 16 ? r.slice(0, 22) + r.slice(22, 28).replace(/[=9@]/g, "@") + r.slice(28) : r));
export const CLIPS = { idle: { ms: 1800, frames: [BASE, ink(draw(0, -1)), ink(draw(1, -1)), ink(draw(1, 0)), BASE, ink(EYES(draw(0, 0)))] } };
