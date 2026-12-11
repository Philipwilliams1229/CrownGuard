// Hero style round 2 (art/briefs/hero-style.md, "# Round 2"): WREN of the Greenwood, attempt O1, "the detailed RPG style".
// A three-quarter turn to our right, weight on the near leg, the near hand on her hip (elbow out), the longbow held
// upright at her far side by its leather grip, the quiver's fletchings over her near shoulder behind the ponytail.
// Shading is TODAY'S (src/render/pix/fig-archer.js through pix.js `ramp`): every material keeps the game's five-tone
// OKLab ramp of its own colour (deep plum-leaning shade, shade, body, warm light, cream-leaning highlight), lit from
// the upper left, and the one-pixel outline is the material's own tinted dark, lighter on the sunward (top / left) side.
// The drawing exists ONCE: BASE is laid up from hand-pixelled pieces in painter's order (cloak, quiver, legs, tunic,
// belt, near arm, ponytail, mantle, head, feather, cap, bow, far arm); `ink` then lays the outline round every frame.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, round 5: the expression sheet";
export const NOTE = "Face 2 Wren in seven moods on the round 5 base body (only the face changes): idle, happy, angry, surprised, hurt, shout, worn.";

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

// ---- the cloak behind her (rows 24..46): a trapezoid, the russet lining turned out along its back edge ----
{
  const rows = [];
  for (let y = 24; y <= 46; y++) {
    const t = (y - 24) / 22, L = Math.round(11 - t * 5), R = Math.round(31 + t * 2);
    // round 3: the russet lining turns out along the back edge, widening to the hem, lit on its outer edge and
    // shading inward (no dark stripe beside it); the folds are crests that start few and narrow under the shoulders
    // and spread as the cloth falls, each lit on its left and shaded on its right, deepening only near the hem
    const lw = y >= 41 ? 3 : y >= 37 ? 2 : y >= 33 ? 1 : 0;
    const span = R - L - lw;
    const folds = [];
    if (y >= 27) folds.push(Math.round(L + lw + 2 + t * 1.5));
    if (y >= 31) folds.push(Math.round(L + lw + span * 0.42 + Math.sin(y * 0.5)));
    folds.push(Math.round(L + lw + span * 0.68 - t * 2));
    if (y >= 35) folds.push(Math.round(R - 3 - t));
    let s = "";
    for (let x = L; x <= R; x++) {
      const i = x - L, k = R - x;
      let ch = "m";
      if (i < lw) ch = i === 0 ? (lw >= 2 ? "7" : "6") : i === 1 ? (lw === 3 ? "6" : "5") : "5";
      else if (i === 0) ch = "n";
      else if (k === 0) ch = "k";
      else if (k === 1) ch = "l";
      for (const c of folds) {
        if (i < lw || k <= 0) continue;
        if (x === c) ch = y >= 42 ? "k" : "l";
        else if (x === c - 1) ch = "n";
      }
      if (y === 46 && folds.includes(x)) ch = ".";   // the hem hangs in scallops, notched at each fold
      s += ch;
    }
    rows.push({ x: L, y, s });
  }
  rows.forEach((r) => P(r.x, r.y, [r.s]));
}

// ---- the quiver over her near shoulder: three fletchings (cream, one red cock feather), dark shafts, a leather mouth ----
// round 3: three separate vanes with empty gaps between them (the outline parts them), dark shafts below
P(5, 13, [
  "1..4.....",
  "10.43..1.",
  ".0Z.32.10",
  "..Z..2.0Z",
  "..Q..Q.Q.",
  "...Q.QQ..",
  "...RLNOR.",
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
// round 3: the sleeve keeps the tunic's lighter green but is parted from the body by a dark line, and the forearm
// wears a leather bracer (a different value from every green) from the elbow to the wrist
P(7, 27, [
  "....jihg&..",
  "..jiihgf&..",
  ".jihhgf&...",
  "jihhgf&....",
  "ihhggf&....",
  "ihgggf&....",
  "OONNMLKK",
  "..ONNMMLKsrq",   // round 5: the fist on her hip, a plain 3 x 3 closed hand (was 4 x 5 with knuckles)
  "...KLLLKKrrq",
  ".........qqp",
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

// ---- the longbow, upright at her far side (round 3: its own layer, so the breath never kinks it): a quiet string,
// a three-pixel stave (lit edge, body, shaded edge) with a grain mark now and then, the leather grip ----
const bow = (g0) => {
  let g = g0;
  for (let y = 10; y <= 56; y++) g = put(g, 34, y, ["'"]);
  const STAVE = [[9, 34, 1], [10, 34], [11, 35], [12, 35], [13, 35], [14, 36], [15, 36], [16, 36], [17, 37], [18, 37], [19, 37], [20, 37], [21, 37], [22, 37]];
  for (let y = 23; y <= 43; y++) STAVE.push([y, 38]);
  STAVE.push([44, 37], [45, 37], [46, 37], [47, 37], [48, 37], [49, 37], [50, 36], [51, 36], [52, 36], [53, 35], [54, 35], [55, 35], [56, 34], [57, 34, 1]);
  for (const [y, x, tip] of STAVE) {
    const grip = y >= 30 && y <= 36;
    g = put(g, x, y, [tip ? "RQ" : grip ? (y === 30 || y === 36 ? "NML" : "ONM") : (y % 7 === 3 ? "TRQ" : "TSQ")]);
  }
  return put(put(g, 33, 9, ["P"]), 33, 57, ["P"]);   // the horn nocks
};

// ---- the far arm, in shade: the sleeve and a leather bracer (they ride the breath), the hand closed on the grip
// (it stays with the bow) ----
// round 4b: the bow arm drawn whole and IN FRONT of the string and cloak: the shaded sleeve out of the shoulder, a
// bent elbow, the brown bracer forearm running down-right into the wrist and the fist on the grip. The sleeve and
// bracer ride the breath; the fist stays with the bow.
const farArm = (g, dy) => put(put(g, 29, 25 + dy, [
  "ihg.........",
  "ihgf........",
  "jhggf.......",
  ".ihggf......",
  "..hggfK.....",
  "..hgfONNML..",
  "...gfNMMLLK.",
  "....&KLLLK..",
]), 30, 32, [
  ".......rssq",   // round 5: the bow fist a plain 4 x 3 block round the grip (was 6 x 5 with finger gaps);
  ".......rrrq",    // the grip shows above and below it
  ".......pqqp",
]);

// ---- round 4, face 2 ("in character"): only the face's pixels (x20..27, rows 14..20) are redrawn; every pixel that
// was filled stays filled and every empty one empty, so the head's outline is unchanged. FACE(g, look):
// "rest" keen eyes on the road ahead, "glance" a sidelong look back at us with the smirk widening, "blink" ----
const FACES = {
  rest: [
    "rsvvurw~",   // the fringe is her near brow, low and level; the far brow cocked up a row, a lighter auburn than the lock above it, its tail in the lip colour so the head keeps its skin outline
    "sr@@@rs@",   // the near lid heavy, the far eye left open under its brow (only its outer lash, the brow bone lit)
    "ss=9@r9@",   // irises to the far side: she watches the road
    "rs^srqrr",   // the nose's near side one shade step
    "qr^rrr~q",   // the smirk's far corner up, a dimple beside it
    "qrrq~~rq",   // the smirk runs long and low on the near side, tucked at its corner
    "pqrrsrq.",   // the lower lip's light
  ],
  glance: [
    "rsvvurw~",
    "sr@@@rs@",
    "ss9@=r@9",   // the eyes slide back toward us
    "rs^srqrr",
    "qr^rr~~q",   // the smirk widens and lifts
    "qrr~~~rq",
    "pqrrsrq.",
  ],
  blink: [
    "rsvvurw~",
    "srqqqrsq",
    "ssq@@r@@",   // the lids down, a smiling closed line
    "rs^srqrr",
    "qr^rrr~q",
    "qrrq~~rq",
    "pqrrsrq.",
  ],
};
const FACE = (g, look) => put(g, 20, 14, FACES[look]);

const BASE = ink(farArm(bow(FACE(G, "rest")), 0));

// ---- the idle: a breath (everything above the hips down a pixel, the bow and its hand held still), the ponytail
// and the cloak's hem swaying a pixel, one blink ----
const breathe = (g) => shift(g, 0, 37, 0, 1);
const sway = (g) => nudge(nudge(g, 9, 21, 11, 27, -1, 0), 5, 43, 12, 46, -1, 0);
const still = (g) => ink(farArm(bow(g), 0)), breath = (g) => ink(farArm(bow(breathe(g)), 1));
// ---- round 5, the expression sheet: every clip is the still base body with one face from EXPR (x20..27, rows
// 14..20, the same box face 2 used, so the head's outline never changes). Row 14 keeps the fringe (x22..24, her near
// brow); the far brow is x26..27 on row 14, the far eye x26..27, the near eye x22..24, the mouth rows 18..20. ----
const EXPR = {
  rest: FACES.rest, blink: FACES.blink,
  // happy: a quick, crooked grin with teeth, the far corner higher, eyes squeezed up into smiling arcs, cheeks lit
  happy: [
    "rsvvurw~",
    "sr@s@r@s",
    "s@ss@@ss",
    "r^^srqr^",
    "qr^~~~~~",
    "qrr~==~q",
    "pqrr~rq.",
  ],
  happyBlink: null,
  // angry: both brows driven down to the nose (the near one in a dark ridge under the fringe), eyes narrowed to slits
  // on the irises, the mouth a flat hard line pulled down at both corners
  angry: [
    "rsvvurr@",
    "sr@@@@@r",
    "ss@9@r@9",
    "rsqsrqrr",
    "qrrrrrrq",
    "qr~~~~~q",
    "p~rrsr~.",
  ],
  // and the snarl: the hard line opens on set teeth
  angry2: [
    "rsvvurr@",
    "sr@@@@@r",
    "ss@9@r@9",
    "rsqsrqrr",
    "qr~~~~~q",
    "qr~===~q",
    "p~rrsr~.",
  ],
  // surprised: the far brow jumps up and away from its eye, both eyes wide and round with small pupils, a small round mouth
  surprised: [
    "rsvvur~~",
    "sr@@@rrr",
    "ss=@=r=@",
    "rs===q==",
    "qr^rr~~q",
    "qrrr~@~q",
    "pqrr~~q.",
  ],
  // hurt: a wince, both eyes screwed shut in hard dark creases, the brows' inner ends pulled up, teeth set and bared
  // lopsided
  hurt: [
    "rsvvu@rr",
    "srq@@rq@",
    "s@@qqr@@",
    "rs^srqqr",
    "q~~~~~~q",
    "qr~===~q",
    "pqrr~~q.",
  ],
  // shout: a battle cry, brows down and fierce, eyes wide and staring at the foe, the mouth thrown open dark with a
  // row of upper teeth
  shout: [
    "rsvvurr@",
    "sr@@@@@r",
    "ss=9@r9@",
    "rs^s~~~q",
    "qr~===~q",
    "qr~@@@~q",
    "pqr~~~q.",
  ],
  // worn: lids drooping over the irises, the far brow's inner end lifted (grief), shadows under the eyes, no blush,
  // a small mouth sagging at the far corner
  worn: [
    "rsvvu@~r",
    "srqqqrqq",
    "ss@@@r@@",
    "rsq9qq9q",
    "qrqqrrrq",
    "qrrr~~rq",
    "pqrrr~q.",
  ],
};
EXPR.happyBlink = EXPR.happy;   // her grin's eyes are already arcs: the beat is the grin widening
EXPR.happy2 = ["rsvvurw~", "sr@s@r@s", "s@ss@@ss", "r^^srqr^", "q~~~~~~~", "qr~===~q", "pqr~~~q."];
EXPR.surprised2 = ["rsvvur~~", "sr@@@rrr", "ss=@=r=@", "rs===q==", "qr^rrrrq", "qrrr~@~q", "pqrr~~q."];
EXPR.surpriseBlink = ["rsvvur~~", "srqqqrrr", "ss@@@r@@", "rsqqqqqq", "qr^rr~~q", "qrrr~@~q", "pqrr~~q."];
EXPR.hurt2 = ["rsvvu@rr", "srq@@rq@", "s@@qqr@@", "rs^srqqr", "q~~~~~~q", "q~~===~q", "pq~r~~q."];
EXPR.shout2 = ["rsvvurr@", "sr@@@@@r", "ss=9@r9@", "rs^~~~~q", "q~=====q", "q~@@@@~q", "pqr~~~q."];
EXPR.wornBlink = ["rsvvu@~r", "srqqqrqq", "ssqqqrqq", "rs@@@q@@", "qrqqrrrq", "qrrr~~rq", "pqrrr~q."];
const F = (name) => ink(farArm(bow(put(G, 20, 14, EXPR[name])), 0));

// each clip settles into its mood and holds it, with one small beat (a blink, a grin widening, a snarl)
export const CLIPS = {
  idle: { ms: 1600, frames: [F("rest"), F("rest"), F("rest"), F("blink")] },
  happy: { ms: 1200, frames: [F("happy"), F("happy2"), F("happy2")] },
  angry: { ms: 1200, frames: [F("angry"), F("angry"), F("angry2")] },
  surprised: { ms: 1100, frames: [F("surprised"), F("surprised2"), F("surpriseBlink")] },
  hurt: { ms: 900, frames: [F("hurt"), F("hurt2"), F("hurt")] },
  shout: { ms: 1000, frames: [F("shout"), F("shout2"), F("shout2")] },
  worn: { ms: 1600, frames: [F("worn"), F("worn"), F("worn"), F("wornBlink")] },
};
