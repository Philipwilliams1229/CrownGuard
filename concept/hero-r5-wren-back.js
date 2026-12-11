// Hero style round 5, Step 3 (art/briefs/hero-style.md, "# Round 5"): WREN from BEHIND, facing up the screen with the
// same slight turn as the approved front (concept/hero-r5-wren-base.js): turned a little to our right, so her right
// side (the hand on the hip) is now the NEAR side on screen right, and the longbow in her LEFT hand stands at her
// screen-left side. Same grid size, palette, outline (`ink`) and one sun upper left. The quiver lies over the cloak
// from her right shoulder to her left hip; the ponytail hangs down the middle of her back; no face, only the cheek
// and ear's edge on the right.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, round 5: from behind";
export const NOTE = "Facing up the screen with the front's slight turn: the bow in her left hand on screen left, the near (right) elbow out at her hip on screen right, quiver over the cloak, ponytail down her back.";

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
  "=": "#fff6e4", 9: "#2f7a4e", "@": "#2a1c2c", "~": "#b86a5a", "^": "#f0a890", "'": "#9a8e78",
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

// ---- the near (right) fist, on the front of her hip: hidden behind her waist and the cloak, drawn anyway ----
P(27, 34, ["qrr", "pqq"]);

// ---- the far leg (her left, screen left), a row higher: she stands back on it. Seen from behind: the back of the
// trouser leg, the boot's heel, no buckle ----
P(16, 42, [
  ".DCCCB.",
  ".DCCCBA",
  ".DCCCBA",
  ".DCCBBA",
  ".DCCBA.",
  ".DCCBA.",
  ".DCCBA.",
  ".DCCBA.",
  "JIIIHGF",
  "FGGGGGF",
  ".IHHGGF",
  ".IHHGGF",
  ".IHHGGF",
  ".IHHHGF",
  "JIHHHGF",
  "JIHHHGGF",
  "FFFFFFFF",
]);
// ---- the near leg (her right, screen right), the weight on it ----
P(21, 42, [
  ".EDCCCB..",
  ".EDCCCBA.",
  ".EDCCCBA.",
  ".EDCCCBA.",
  ".EDCCBBA.",
  ".EDCCBA..",
  ".DDCCBA..",
  ".DDCCBA..",
  ".JJJIIHG.",
  ".FGGGGGF.",
  ".JIHHHGF.",
  ".IHHHHGF.",
  ".IHHHHGF.",
  ".IHHHHGF.",
  ".JIHHHGF.",
  ".JIHHHHGF",
  "JIIHHHHGF",
  "FFFFFFFFF",
]);

// ---- the tunic's back and the belt, under the cloak (drawn; the cloak hides them) ----
for (let y = 28; y <= 41; y++) P(15, y, [y === 35 ? "MMLLLLLLLLLLLLLKK" : y === 36 ? "LLKKKKKKKKKKKKKKK" : "ihhhhhhhhggggggff"]);

// ---- the far arm (her left, screen left): sleeve out of the shoulder, the elbow, the bracer down to the bow
// fist (the fist itself is laid over the stave below) ----
P(5, 25, [
  ".........jih",
  "........jihg",
  ".......jihhg",
  "......jihgf.",
  ".....Ojihg..",
  "..ONNMLihg..",
  ".ONNMLKhg...",
  "..NMLLK&....",
]);

// ---- the near arm (her right, screen right): the sleeve out from under the mantle, the elbow out, the bracer
// running back in to the hip (its hand hidden at her waist) ----
P(28, 27, [
  "...&ihgf....",
  "...&ihggf...",
  "....&hggff..",
  ".....&hggf..",
  ".....&hggff.",
  ".....&ihgff.",
  "..NNMMLLKK..",
  ".ONMMLLKK...",
  "..NMLKK.....",
]);

// ---- the cloak down her back: the whole outer face, lit on the sun's (left) side, folds widening to the hem,
// a scalloped hem notched at each fold ----
{
  for (let y = 24; y <= 46; y++) {
    const t = (y - 24) / 22, L = Math.round(14 - t * 3), R = Math.round(32 + t * 2.5);
    const span = R - L;
    const folds = [];
    if (y >= 27) folds.push(Math.round(L + 3 + t * 1.5));
    if (y >= 30) folds.push(Math.round(L + span * 0.4 + Math.sin(y * 0.5)));
    folds.push(Math.round(L + span * 0.64 + t * 1.5));
    if (y >= 35) folds.push(Math.round(R - 3 - t));
    let s = "";
    for (let x = L; x <= R; x++) {
      const i = x - L, k = R - x;
      let ch = x - L < span * 0.3 ? "m" : "m";
      if (i === 0) ch = "n";
      else if (i === 1 && y < 40) ch = "n";
      else if (k === 0) ch = "k";
      else if (k === 1) ch = "l";
      for (const c of folds) {
        if (k <= 0 || i === 0) continue;
        if (x === c) ch = y >= 42 ? "k" : "l";
        else if (x === c - 1) ch = "n";
      }
      if (y === 46 && folds.includes(x)) ch = ".";
      s += ch;
    }
    P(L, y, [s]);
  }
  // the russet lining just turned out at the near (right) hem corner
  P(33, 43, ["5"]); P(33, 44, ["65"]); P(33, 45, ["765"]); P(34, 46, ["65"]);
}

// ---- the mantle across both shoulders, seen from behind: a rounded short cape, dagged hem ----
P(12, 21, [
  "......cdddccbb......",
  "...cddeedddcccbba...",
  ".cdeeddddcccccbbbba.",
  "cdeedddcccccbcbbbbaa",
  "cdedddcccbcccbbbbbaa",
  "cddcccbcccbbbbabbbaa",
  "cdccbcbbbcbbbabbbba.",
  "c.cb.bc.bb.bba.bba..",
]);

// ---- the quiver over the cloak: its mouth at her right shoulder (screen right), slanting down to her left hip;
// leather lit on its upper-left edge, a brass band and two studs ----
{
  for (let y = 19; y <= 37; y++) {
    const cx = Math.round(32.5 - (y - 19) * 0.52);
    const row = y === 19 ? "KLMNOK" : y === 20 ? "KONMLK" : y === 26 ? "VXWV" : y === 36 ? "MLK" : y === 37 ? "LK" : "NMLK";
    P(cx - (y <= 20 ? 3 : 2) + (y >= 36 ? 1 : 0), y, [row]);
  }
  P(28, 24, ["X"]); P(25, 31, ["X"]);
}
// the fletchings over the quiver's mouth: three vanes, one red cock feather, dark shafts
P(28, 12, [
  ".....4..1",
  ".1..34.01",
  "01.23.Z0.",
  "Z0.2..Z..",
  ".Q.Q..Q..",
  "..QQ.Q...",
  "..RQRQ...",
]);

// ---- the head from behind: auburn hair in strands, the cheek and ear's edge just showing on the right (she is
// turned a little up-right), the nape in shade ----
P(14, 12, [
  ".vwxxyxxwwwvu..",
  "uwxyyxwxwwvvvu.",
  "uwxyxwxwwvwvvu.",
  "uwxxwwxwvwvvuqr",
  "uvwxwvwwvvwvuqr",
  ".uwxwvwvvvvuupq",
  ".uvwvvvuvvuu.p.",
  "..uvvuuuvuu....",
  ".....pqqqp.....",
]);

// ---- the ponytail, tied at the nape, hanging down the middle of her back over the mantle and cloak ----
P(18, 19, [
  "..KMN.",
  ".wxwv.",
  "wxwvu.",
  "wxwvuu",
  "wxwvu.",
  "wxwvu.",
  ".wxwvu",
  ".wxvu.",
  ".wwvu.",
  "..wvu.",
  "..wvu.",
  "..uvu.",
  "...u..",
]);

// ---- the feather, as in front: it rides the back of the cap's crown ----
P(5, 2, ["43"]); P(5, 3, ["432"]); P(6, 4, ["432"]);
P(7, 5, ["10Z"]); P(8, 6, ["10Z"]); P(9, 7, ["10Z"]); P(10, 8, ["0Z"]); P(11, 9, ["0Z"]);

// ---- the peaked cap from behind: the crown leaning back to its point (toward us and left), the leather band
// all round, the upturned back brim facing us (lit), the peak running away to the right, its top seen ----
P(12, 3, [
  ".....cd.............",
  "....bcdde...........",
  "....bccdde..........",
  "...abccddee.........",
  "..dabcccdddee.......",
  ".ddabbcccddddee.....",
  "deeabbbcccccdddd....",
  "dedaNNMMMMMMMLLLcb..",
  ".deeeedddcccccccbba.",
  "..addccbbbbbbaa.....",
]);

// ---- the longbow in her LEFT hand: from behind it is at her screen-left side, standing beside the cloak (the
// cloak hides the string's foot). Its own layer under the body, so the breath never kinks it ----
const bow = () => {
  let g = blank();
  for (let y = 10; y <= 56; y++) g = put(g, 11, y, ["'"]);
  const STAVE = [[9, 34, 1], [10, 34], [11, 35], [12, 35], [13, 35], [14, 36], [15, 36], [16, 36], [17, 37], [18, 37], [19, 37], [20, 37], [21, 37], [22, 37]];
  for (let y = 23; y <= 43; y++) STAVE.push([y, 38]);
  STAVE.push([44, 37], [45, 37], [46, 37], [47, 37], [48, 37], [49, 37], [50, 36], [51, 36], [52, 36], [53, 35], [54, 35], [55, 35], [56, 34], [57, 34, 1]);
  for (const [y, xf, tip] of STAVE) {
    const grip = y >= 30 && y <= 36;
    const x = tip ? 44 - xf : 43 - xf;
    g = put(g, x, y, [tip ? "RQ" : grip ? (y === 30 || y === 36 ? "NML" : "ONM") : (y % 7 === 3 ? "TRQ" : "TSQ")]);
  }
  return put(put(g, 12, 9, ["P"]), 12, 57, ["P"]);
};
// the bow fist, the back of her hand round the grip (held still with the bow); the grip shows above and below
const fist = (g) => put(g, 4, 32, ["rssq", "qrrq", "pqqp"]);

const lay = (body) => ink(fist(put(bow(), 0, 0, body)));
const breathe = (g) => shift(g, 0, 37, 0, 1);
// the ponytail swings a pixel and the cloak's hem with it (the hem trails to the left, as in front)
const sway = (g) => nudge(nudge(g, 18, 27, 24, 31, -1, 0), 11, 44, 35, 46, -1, 0);
const BASE = lay(G);
export const CLIPS = { idle: { ms: 1800, frames: [BASE, lay(sway(G)), lay(breathe(sway(G))), lay(breathe(G)), lay(G), BASE] } };
