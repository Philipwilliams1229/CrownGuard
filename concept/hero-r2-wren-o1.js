// Hero style round 2 (art/briefs/hero-style.md, "# Round 2"): WREN of the Greenwood, attempt O1, "the detailed RPG style".
// A three-quarter turn to our right, weight on the near leg, the near hand on her hip (elbow out), the longbow held
// upright at her far side by its leather grip, the quiver's fletchings over her near shoulder behind the ponytail.
// Shading is TODAY'S (src/render/pix/fig-archer.js through pix.js `ramp`): every material keeps the game's five-tone
// OKLab ramp of its own colour (deep plum-leaning shade, shade, body, warm light, cream-leaning highlight), lit from
// the upper left, and the one-pixel outline is the material's own tinted dark, lighter on the sunward (top / left) side.
// The drawing exists ONCE: BASE is laid up from hand-pixelled pieces in painter's order (cloak, quiver, legs, tunic,
// belt, near arm, ponytail, mantle, head, feather, cap, bow, far arm); `ink` then lays the outline round every frame.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, attempt O1";
export const NOTE = "The detailed RPG way on our Wren: turned three-quarters with a hand on her hip and the longbow planted at her side, keen eyes and a wry half-smile under the peaked cap's upturned brim, today's five-tone ramps and tinted outline on every material.";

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
  // face: eye white, green iris, lash and pupil, lip, blush; the bowstring (never outlined)
  "=": "#fff6e4", 9: "#2f7a4e", "@": "#2a1c2c", "~": "#b86a5a", "^": "#f0a890", "'": "#e8dcc2",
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

// ---- the cloak behind her (rows 24..46): a trapezoid, the russet lining turned out along its back edge ----
{
  const rows = [];
  for (let y = 24; y <= 46; y++) {
    const t = (y - 24) / 22, L = Math.round(11 - t * 5), R = Math.round(31 + t * 2);
    let s = "";
    for (let x = L; x <= R; x++) {
      const i = x - L, k = R - x;
      const lin = y >= 37;
      let ch = lin && i === 0 ? "6" : lin && i === 1 ? "5" : lin && i === 2 ? "k" : i === 0 ? "n" : i === 1 ? "m" : i === 3 && lin ? "n" : k === 0 ? "k" : k === 1 ? "l" : (x + (y >> 2)) % 5 === 0 ? "l" : (x + (y >> 2)) % 5 === 1 ? "k" : "m";
      if (y >= 44 && (x + (y === 46 ? 1 : 0)) % 3 === 0) ch = y === 46 ? "." : "l";   // the ragged hem
      s += ch;
    }
    rows.push({ x: L, y, s });
  }
  rows.forEach((r) => P(r.x, r.y, [r.s]));
  P(6, 42, ["7"]); P(6, 43, ["7"]); P(9, 37, ["7"]);   // the lining catches the light at the hem
}

// ---- the quiver over her near shoulder: three fletchings (cream, one red cock feather), dark shafts, a leather mouth ----
P(5, 14, [
  "..1..3...",
  ".10Z342..",
  ".0Z.R2.1.",
  "..R..R10.",
  "..R.R.0Z.",
  "..RLNOR..",
  ".KLMNO...",
  ".KLMN....",
  "..KL.....",
]);

// ---- the far leg (in shade), boot a row higher: she stands back on it ----
P(22, 42, [
  ".CCCBBA.",
  ".CCCBBA.",
  ".DCCBBA.",
  ".DCCBBA.",
  ".DCCBA..",
  ".DCBBA..",
  ".DCBBA..",
  ".DCBBA..",
  "JIIIHGF.",
  "FGGGGGF.",
  ".IHHGF..",
  ".IHHGF..",
  ".LMVLK..",
  ".IHHGGF.",
  ".IHHHGGF",
  ".JIHHHGF",
  ".FFFFFFF",
]);
// ---- the near leg, forward, the knee lit, the boot's turned-down cuff ----
P(15, 42, [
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

// ---- the tunic: lit on the near side, a fold down the skirt's front opening, dagged hem ----
P(14, 28, [
  ".gggggg01ggfffff.",
  ".jiihhhZ0hhhggff.",
  ".jijihhhhhhhgggf.",
  ".jiiihhhhhhgggff.",
  ".jiihhhhhhghgggf.",
  ".jihhhhhghhhgfgf.",
  ".jihhhhhghhgggff.",
  ".................",
  ".................",
  "ggggggggfgggfffff",
  "jiihhhihghhhgggff",
  "jiihhhihghhhhgfgf",
  "jihhhhhfghhhhggff",
  "jihfhihfghhfhgfgf",
  "j.hf.hh.gh.fh.gf.",
]);
P(21, 29, ["L"]); P(22, 28, ["L"]);   // the shirt's lacing
// ---- the belt with its gold buckle, the quiver strap across her chest, a pouch at the far hip ----
P(14, 35, [
  ".NONMMMMXYMMLLLK.",
  ".MMLLLLLVWLLLKKK.",
]);
P(17, 28, ["NL"]); P(18, 29, ["NL"]); P(19, 30, ["XW"]); P(20, 31, ["NL"]);
P(21, 32, ["NL"]); P(23, 33, ["NL"]); P(24, 34, ["NL"]);
P(26, 37, ["NML", "MLK", "LKK"]);
P(24, 30, ["X"]); P(24, 32, ["V"]);   // a brass button and its fellow in the strap's shadow

// ---- the near arm: the elbow out, the fist on her hip ----
P(7, 27, [
  "....fggf...",
  "..gffggf...",
  ".jihggf....",
  "jihggf.....",
  "ihhggf.....",
  "ihgggff....",
  ".hhggffK...",
  "...ihgfNMsr",
  "....fNMMKrq",
  "........qp.",
]);

// ---- the ponytail: auburn strands with dark gaps, a leather tie, hanging down her back ----
P(9, 12, [
  "...vwx",
  "..vwxy",
  "..KMN.",
  ".uwxy.",
  ".vwyx.",
  "uvwxw.",
  "uvxwv.",
  "uwxwu.",
  "uvwvu.",
  ".uwvu.",
  ".uvwu.",
  ".uvu..",
  "..uvu.",
  "..uvu.",
  "...uu.",
]);

// ---- the mantle: a short shoulder cape with a gold clasp, folds, a dagged hem ----
P(12, 21, [
  "....cddd.....cbb....",
  "..cdeeddcWXcccbbba..",
  ".cdeedcccbVWcbbbbbaa",
  "cdeedcccbbbcbbbbbbba",
  "cdedccbbbbbabbbbbbaa",
  "cddccbbbabbbabbbbaaa",
  "cdcbbabbbabbbbabbba.",
  "c.b.ab.ba.ab.bab.a..",
]);
P(14, 24, ["X"]); P(17, 25, ["Y"]); P(17, 26, ["V"]);   // brass studs on the near shoulder

// ---- the head, turned to our right: hair at the back, ear, the near eye wide, the far eye narrower, a proud nose,
// a half-smile lifting on the far side; brows: the near one level, the far one up (keen, a little wry) ----
P(14, 13, [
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
P(12, 12, ["vw"]); P(12, 13, ["v"]);   // hair swept back under the cap

// ---- the feather: cream, its quill shaded, the red tip ----
P(5, 2, ["43"]); P(5, 3, ["432"]); P(6, 4, ["432"]);
P(7, 5, ["10Z"]); P(8, 6, ["10Z"]); P(9, 7, ["10Z"]); P(10, 8, ["0Z"]); P(11, 9, ["0Z"]);

// ---- the peaked hunting cap: the crown leaning back to its point, a leather band, the back brim upturned (lit),
// the peak running forward over her eyes, its dark underside ----
P(12, 3, [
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

// ---- the longbow, upright at her far side: the string, the stave (lit edge, shaded edge), the leather grip ----
for (let y = 10; y <= 56; y++) P(34, y, ["'"]);
const STAVE = [[9, 34, 1], [10, 34], [11, 35], [12, 35], [13, 35], [14, 36], [15, 36], [16, 36], [17, 37], [18, 37], [19, 37], [20, 37], [21, 37], [22, 37]];
for (let y = 23; y <= 43; y++) STAVE.push([y, 38]);
STAVE.push([44, 37], [45, 37], [46, 37], [47, 37], [48, 37], [49, 37], [50, 36], [51, 36], [52, 36], [53, 35], [54, 35], [55, 35], [56, 34], [57, 34, 1]);
for (const [y, x, tip] of STAVE) {
  const grip = y >= 31 && y <= 35;
  P(x, y, [tip ? "Q" : grip ? "NM" : (y % 7 === 3 ? "TR" : "SQ")]);
}
P(33, 9, ["P"]); P(33, 57, ["P"]);   // the horn nocks

// ---- the far arm, in shade: the sleeve, a leather bracer, the hand closed on the grip ----
P(30, 27, [
  "hgf.......",
  "hggf......",
  ".hggf.....",
  "..NMLK....",
  "...NMLK...",
  "....Lrrqq.",
  ".....qrrqp",
  "......qqp.",
]);

const BASE = ink(G);

// ---- the idle: a breath (everything above the hips down a pixel), the ponytail and the cloak's hem swaying a
// pixel, one blink ----
const EYES = (g) => g.map((r, y) => (y === 15 ? r.replace(/@/g, "q") : y === 16 ? r.slice(0, 22) + r.slice(22, 28).replace(/[=9@]/g, "@") + r.slice(28) : r));
const breathe = (g) => shift(g, 0, 37, 0, 1);
const sway = (g) => nudge(nudge(g, 9, 21, 11, 27, -1, 0), 5, 43, 12, 46, -1, 0);
// the order: rest, the hair swings, the breath with it, the hair settles, rest, blink
const F1 = sway(G), F2 = breathe(sway(G)), F3 = breathe(G), F5 = EYES(G);

export const CLIPS = { idle: { ms: 1800, frames: [BASE, ink(F1), ink(F2), ink(F3), BASE, ink(F5)] } };
