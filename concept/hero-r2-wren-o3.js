// Hero style round 2 (art/briefs/hero-style.md, "# Round 2", O1-O3): WREN of the Greenwood, attempt O3,
// "the detailed RPG style". About 3 heads tall, a three-quarter turn to the viewer's right, weight on the far leg,
// her near hand on her hip and the longbow held out in the far hand, clear of the face.
//
// How the drawing is laid up (it exists ONCE, as BASE):
//  1. LAYOUT: every piece is hand-placed as rows of spans ([y, x0, x1, ...]) of one LAYOUT letter, painted back to
//     front (cloak, quiver, ponytail, bow, far arm, legs, tunic, belt, mantle, near arm, head, cap, feather, collar).
//     Each piece records its depth, so the shader knows what lies in front of what.
//  2. SHADE: today's way of lighting a surface (src/render/pix/fig-archer.js through pix.js): one sun from the upper
//     left. Each material has a ramp: 0 its tinted one-pixel line, 1 shine, 2 lit, 3 body, 4 shade, 5 deep shade.
//     A pixel on the figure's edge, or on a part lying BEHIND another, takes the line (so overlapping parts are
//     parted by a dark tinted line, never black); inside, the left of each form and its top row are lit, its right
//     third shaded, its far right and underside deep, as today's sculpts are.
//  3. TONES: hand-placed tone strokes (digits 1-5 / 0) carve folds, strands, plates and knees over that.
// The idle frames are BASE moved with the kit's helpers (a breath, a blink, the ponytail and cloak hem swaying).
import { put, nudge } from "./hero-r1-kit.js";

export const NAME = "Wren, attempt O3";
export const NOTE = "Wren in a three-quarter turn, weight on her back leg, a fist on her hip and the longbow planted at her side: a peaked cap with an upturned brim and the red-tipped feather, a mantle with a gold clasp, a quiver strap and belt, tall cuffed boots, all lit from the upper left in today's ramps.";

// ---- materials: base colour from fig-archer.js (pushed a little), a ramp of six built from it ----
// letter in the LAYOUT -> { ramp } or { flat }. Several letters may share a ramp; each is its own region.
const RAMPS = {
  ranger:  "#3d7a48",   // cap and mantle (fig-archer RANGER #3d7448)
  tunic:   "#5e9444",   // tunic and sleeves (TUNIC #5a8c44)
  cloak:   "#315c32",   // cloak outside (CLOAK #335a30)
  lining:  "#8a5a34",   // cloak lining, a warm leather brown
  skin:    "#eecaa2",   // SKIN #eccaa4
  hair:    "#bf6236",   // HAIR #b5623a
  pants:   "#6e4c32",   // LEG_C #6a4c34
  boot:    "#4e3224",   // BOOT #4a3224
  leather: "#83562f",   // LEATHER #7a5232: belt, strap, quiver, bracers, pouch, boot cuffs
  bow:     "#8a5a2c",   // BOW #6a4424, lifted to read against the cloak
  gold:    "#dcb446",   // GOLD #d8b34a
  shirt:   "#dccfae",   // SHIRT #d8cdb0: collar, cuff
  cream:   "#ece0c2",   // FLETCH #e8dcc0: feather, fletching, horn nocks
  red:     "#c0343e",   // FLETCH_R #b03440: feather tip, red fletching
  shaft:   "#c49a5e",   // arrow shafts
};
const MAT = {
  K: { ramp: "cloak" }, L: { ramp: "lining" }, Q: { ramp: "leather" }, s: { ramp: "shaft" },
  A: { ramp: "cream" }, a: { ramp: "red" },
  h: { ramp: "hair", shine: true }, H: { ramp: "hair", shine: true }, J: { ramp: "hair", shine: true },
  W: { ramp: "bow", shine: true }, X: { ramp: "cream" }, z: { flat: "#e2d6b8" },   // stave, horn nocks, string
  V: { ramp: "tunic" }, v: { ramp: "tunic" }, R: { ramp: "shirt" },              // far sleeve, near sleeve, cuffs
  E: { ramp: "leather" }, e: { ramp: "leather" }, U: { ramp: "leather" },        // bracers + belt, strap, boot cuffs
  S: { ramp: "skin", soft: true }, n: { ramp: "skin", soft: true },              // face, hands
  P: { ramp: "pants" }, B: { ramp: "boot" },
  T: { ramp: "tunic" }, N: { ramp: "ranger" }, C: { ramp: "ranger" }, D: { ramp: "ranger" },
  G: { ramp: "gold", shine: true }, F: { ramp: "cream" }, f: { ramp: "red" },
  // the face, hand-pixelled flats
  w: { flat: "#fbf6ec" },   // eye white
  q: { flat: "#5c8a3c" },   // iris (hazel green), upper half of the near eye
  p: { flat: "#1e2a18" },   // pupil
  l: { flat: "#3a1a10" },   // lash line over each eye
  b: { flat: "#7a3418" },   // brows (a dark auburn)
  m: { flat: "#a84a42" },   // mouth
  u: { flat: "#f0a88c" },   // blush
};

// ---- the ramp: 0 line, 1 shine, 2 lit, 3 body, 4 shade, 5 deep. Lights lean warm, shades cool, as today's ----
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const toHsl = ([r, g, b]) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; if (M === m) return [0, 0, l]; const d = M - m, s = l > 0.5 ? d / (2 - M - m) : d / (M + m); let h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, s, l]; };
const toHex = ([h, s, l]) => { h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l)); const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return "#" + [f(0), f(8), f(4)].map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join(""); };
const warmTo = (h) => (h > 60 && h < 240 ? -8 : 6);   // lights: greens lean yellow, warm hues lean gold
const rampOf = (base) => {
  const [h, s, l] = toHsl(hx(base)), w = warmTo(h);
  return [
    toHex([h - w * 1.5, Math.min(1, s * 1.05), l * 0.36]),                 // 0 the tinted line
    toHex([h + w * 1.6, Math.min(1, s * 1.1), l + (1 - l) * 0.55]),         // 1 shine
    toHex([h + w, Math.min(1, s * 1.12), l + (1 - l) * 0.26]),              // 2 lit
    toHex([h, Math.min(1, s * 1.08), l]),                                   // 3 body
    toHex([h - w, Math.min(1, s * 1.04), l * 0.8]),                         // 4 shade
    toHex([h - w * 1.6, s, l * 0.62]),                                      // 5 deep shade
  ];
};

// ---- the layout: paint spans back to front, recording depth ----
const GW = 52, GH = 62;
const LAY = Array.from({ length: GH }, () => Array(GW).fill("."));
const DEP = Array.from({ length: GH }, () => Array(GW).fill(-1));
const TONE = Array.from({ length: GH }, () => Array(GW).fill(""));
let depth = 0;
// paint(letter, [y, x0, x1, x0, x1, ...], ...): each array is one row's spans
const paint = (ch, ...rows) => { depth++; for (const [y, ...xs] of rows) for (let i = 0; i < xs.length; i += 2) for (let x = xs[i]; x <= xs[i + 1]; x++) { LAY[y][x] = ch; DEP[y][x] = depth; } };
// a run of rows sharing one span: rowsOf(y0, y1, x0, x1)
const rowsOf = (y0, y1, x0, x1) => Array.from({ length: y1 - y0 + 1 }, (_, i) => [y0 + i, x0, x1]);
// dot(ch, [x, y], ...) single hand-placed pixels of one letter, in front of everything painted so far
const dot = (ch, ...pts) => { depth++; for (const [x, y] of pts) { LAY[y][x] = ch; DEP[y][x] = depth; } };
// tone(t, [y, x0, x1, ...]) forces a ramp step on pixels already painted (folds, strands, plates)
const tone = (t, ...rows) => { for (const [y, ...xs] of rows) for (let i = 0; i < xs.length; i += 2) for (let x = xs[i]; x <= xs[i + 1]; x++) TONE[y][x] = String(t); };

// 1. the cloak behind her, hanging from the shoulders; its brown lining shows where it turns at her back (left)
paint("K", [24, 16, 31], [25, 14, 33], [26, 13, 34], [27, 12, 35], ...rowsOf(28, 31, 11, 36), ...rowsOf(32, 45, 11, 36),
  [46, 10, 36], [47, 10, 36], [48, 9, 36], [49, 9, 36], [50, 9, 36], [51, 9, 35], [52, 10, 18, 22, 35], [53, 10, 16, 23, 27, 31, 34], [54, 11, 14, 24, 26, 32, 33], [55, 25, 25]);
paint("L", [46, 10, 10], [47, 10, 11], [48, 9, 11], [49, 9, 12], [50, 9, 12], [51, 9, 13], [52, 10, 13], [53, 10, 12], [54, 11, 12]);
// 2. the quiver on her back: its mouth over her near shoulder, three arrows fanned up and back
paint("Q", [19, 6, 9], [20, 5, 10], [21, 6, 11], [22, 7, 12], [23, 8, 13], [24, 9, 14], [25, 10, 14]);
paint("s", [16, 6, 6], [17, 6, 7], [18, 7, 7], [16, 9, 9], [17, 9, 9], [18, 9, 10]);
paint("A", [12, 3, 4], [13, 3, 5], [14, 4, 5], [15, 5, 5], [12, 7, 7], [13, 7, 8], [14, 7, 9], [15, 8, 9]);   // cream fletching
paint("a", [14, 3, 3], [15, 4, 4], [16, 7, 7]);                                                                // a red cock feather each
// 3. the ponytail, tied with leather, falling behind her near shoulder
paint("h", [13, 14, 17], [14, 13, 17], [15, 13, 16], [16, 13, 16], [17, 12, 16], [18, 12, 17], [19, 11, 16], [20, 11, 16],
  [21, 10, 15], [22, 10, 15], [23, 10, 14], [24, 10, 14], [25, 10, 13], [26, 11, 13], [27, 11, 12], [28, 12, 12]);
paint("E", [15, 13, 16], [16, 13, 15]);
// 4. the longbow, string inward, the stave bowed out to her left (viewer's right); horn nocks at both tips
{
  const rows = [];
  for (let y = 9; y <= 59; y++) { const t = (y - 9) / 50, o = Math.round(5.2 * Math.pow(Math.sin(Math.PI * t), 0.7)); rows.push([y, 40 + o, 41 + o]); }
  paint("W", ...rows);
  paint("z", ...rowsOf(10, 58, 40, 40));
  paint("X", [8, 40, 41], [9, 40, 40], [59, 40, 40], [60, 40, 41]);
  paint("E", [32, 45, 46], [33, 45, 46], [40, 45, 46], [41, 45, 46]);       // the grip's leather wrap
}
// 5. the far arm, out and down to the bow: sleeve, cream cuff, bracer, the fist round the grip
paint("V", [26, 31, 34], [27, 32, 35], [28, 32, 36], [29, 33, 37], [30, 33, 37], [31, 34, 38], [32, 34, 38]);
paint("R", [33, 35, 39]);
paint("E", [34, 36, 40], [35, 37, 41], [36, 38, 41]);
paint("n", [34, 42, 44], [35, 42, 46], [36, 42, 47], [37, 43, 46], [38, 43, 45]);
// 6. legs: the near one stepped out a little, the far one straight under her weight; tall cuffed boots
paint("P", ...rowsOf(40, 50, 17, 23), ...rowsOf(40, 50, 25, 31));
paint("U", [51, 16, 23], [52, 16, 23], [51, 25, 32], [52, 25, 32]);
paint("B", ...rowsOf(53, 58, 17, 22), [59, 15, 22], [60, 14, 22], [61, 14, 22],
  ...rowsOf(53, 58, 26, 31), [59, 26, 32], [60, 26, 33], [61, 26, 33]);
paint("E", [56, 17, 22], [56, 26, 31]);           // boot straps
paint("G", [56, 20, 20], [56, 29, 29]);           // their buckles
// 7. the tunic: torso, then the skirt flaring to a dagged hem
paint("T", [28, 18, 32], ...rowsOf(29, 33, 17, 33), ...rowsOf(34, 36, 18, 32), [37, 17, 33], [38, 16, 33], [39, 16, 34],
  [40, 15, 34], [41, 15, 35], [42, 15, 17, 19, 22, 25, 28, 31, 35], [43, 16, 16, 20, 21, 26, 27, 32, 34]);
// 8. the quiver strap across her chest, the belt, its gold buckle, a pouch on her far hip
paint("e", [27, 17, 18], [28, 18, 20], [29, 19, 21], [30, 21, 23], [31, 22, 24], [32, 24, 26], [33, 25, 27], [34, 27, 29]);
paint("E", [35, 18, 32], [36, 18, 32]);
paint("G", [31, 23, 23], [34, 25, 27], [35, 25, 27], [36, 25, 27], [37, 26, 26]);
paint("E", [37, 29, 32], [38, 29, 32], [39, 29, 32], [40, 30, 31]);
paint("G", [38, 30, 30]);
// 9. the mantle (short shoulder cape), its hem dagged
paint("N", [24, 17, 33], [25, 15, 35], [26, 13, 35], [27, 13, 35], [28, 13, 36], [29, 13, 36],
  [30, 13, 15, 18, 20, 23, 25, 28, 30, 33, 35], [31, 14, 14, 19, 19, 24, 24, 29, 29, 34, 34]);
// 10. the near arm akimbo: sleeve out to the elbow, bracer back in, the fist on her hip
paint("v", [29, 12, 16], [30, 10, 16], [31, 9, 14], [32, 9, 13], [33, 9, 12]);
paint("R", [34, 9, 12]);
paint("E", [34, 13, 15], [35, 10, 16], [36, 12, 15]);
paint("n", [33, 16, 18], [34, 16, 19], [35, 17, 20], [36, 16, 19], [37, 17, 18]);
// 11. the neck, the back of the head (hair), the face with its near ear
paint("S", [23, 24, 28]);
paint("H", [10, 15, 33], ...rowsOf(11, 13, 14, 33), [14, 14, 22, 31, 33], ...rowsOf(15, 17, 14, 21), [15, 32, 33], [16, 32, 32],
  [18, 15, 21], [19, 15, 21], [20, 16, 21], [21, 17, 21]);
paint("S", [13, 22, 31], [14, 22, 31], [15, 21, 31], [16, 21, 32], [17, 20, 32], [18, 20, 32], [19, 21, 33],
  [20, 22, 31], [21, 23, 30], [22, 24, 29]);
// 12. the face (hand-pixelled): a raised far brow (keen, a little wry), near eye 2x2 with a white, hazel iris and
//     pupil, the far eye a pixel shorter, a dab of blush, a mouth tucked up at the far corner
dot("b", [23, 15], [24, 15], [25, 15], [26, 15], [29, 14], [30, 14], [31, 15]);
dot("l", [24, 16], [25, 16], [29, 16], [30, 16]);
dot("w", [24, 17], [24, 18], [29, 17]);
dot("q", [25, 17]);
dot("p", [25, 18], [30, 17]);
dot("u", [23, 19], [24, 19]);
dot("m", [27, 21], [28, 21], [29, 20]);
// 13. the fringe swept toward her far side, and a lock falling past the near ear to the jaw
paint("J", [11, 19, 32], [12, 19, 33], [13, 20, 26, 28, 32], [14, 21, 23, 31, 32],
  [19, 19, 21], [20, 19, 21], [21, 19, 22], [22, 20, 22], [23, 21, 22]);
// 14. the peaked hunting cap: a crown rising to a small point at the back, then the brim, turned up all round,
//     high at the back and drawn to a peak over her brow at the front
paint("C", [4, 16, 18], [5, 16, 23], [6, 15, 26], [7, 14, 28], [8, 14, 30], [9, 14, 31], [10, 15, 31]);
paint("D", [7, 11, 12], [8, 11, 13], [9, 11, 14], [10, 11, 16, 30, 35], [11, 12, 35], [12, 14, 34], [8, 35, 36], [9, 33, 36]);
// 15. the feather, cream with a red tip, thrust through the band at the back and swept up and back
paint("F", [3, 10, 11], [4, 10, 12], [5, 11, 13], [6, 12, 14], [7, 13, 15], [8, 14, 15], [9, 15, 16]);
paint("f", [1, 8, 9], [2, 8, 10], [3, 9, 9]);
// 16. the cream collar and the gold clasp of the mantle
paint("R", [24, 22, 30], [25, 22, 24, 28, 30]);
paint("G", [25, 25, 27], [26, 25, 27], [27, 26, 26]);

// ---- hand-placed tone strokes: folds, strands, plates ----
// cap: a lit roll along the top of the brim, the crown's sunny dome, a crease shadow under the crown's right
tone(2, [10, 17, 22], [11, 13, 20]); tone(1, [6, 17, 19], [5, 18, 19], [11, 14, 16]); tone(5, [10, 28, 29]); tone(4, [12, 22, 32]);
// hair: strands in the fringe and the ponytail, a shine band on the crown of the head
tone(1, [11, 21, 24], [18, 13, 14], [22, 11, 11]); tone(5, [13, 24, 24], [12, 27, 27], [19, 14, 14], [21, 13, 13], [24, 12, 12]);
tone(2, [17, 13, 14], [20, 12, 12], [23, 11, 11]);
// face: shade under the fringe and along the far cheek, the nose's shadow
tone(4, [13, 27, 31], [17, 31, 31], [18, 31, 31], [20, 30, 30]); tone(5, [19, 32, 32]); tone(2, [16, 22, 23], [17, 21, 22]);
// mantle: two lit folds catching the sun, deep shade in their troughs
tone(2, [26, 15, 17], [27, 14, 16], [27, 22, 24], [28, 22, 24]); tone(5, [28, 19, 20], [29, 18, 20], [28, 27, 28], [29, 26, 28]);
// tunic: the chest's light, folds running down the skirt
tone(2, [29, 18, 21], [30, 18, 20]); tone(1, [29, 18, 18]);
tone(5, [38, 22, 22], [39, 22, 22], [40, 22, 22], [41, 22, 22], [39, 28, 28], [40, 28, 28], [41, 28, 28]);
tone(2, [38, 18, 19], [39, 18, 19], [40, 17, 18], [41, 17, 18], [39, 24, 25], [40, 24, 25], [41, 24, 25]);
// cloak: long folds hanging at her back, the lining's lit edge
tone(5, ...rowsOf(38, 50, 14, 14)); tone(2, ...rowsOf(38, 50, 13, 13)); tone(5, ...rowsOf(38, 50, 35, 35)); tone(2, [49, 10, 10], [50, 10, 10], [51, 10, 11]);
// trousers: knees, a seam of shade down the inside of each leg
tone(2, [45, 18, 19], [46, 18, 20], [47, 18, 19], [45, 26, 27], [46, 26, 28], [47, 26, 27]);
tone(5, ...rowsOf(43, 50, 23, 23), ...rowsOf(43, 50, 31, 31));
// boots: the shine on the toes and down the shin
tone(2, ...rowsOf(53, 55, 18, 18), ...rowsOf(53, 55, 27, 27)); tone(1, [59, 16, 16], [59, 27, 27]);

// ---- shade and resolve to legend letters ----
const POOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+-:;<=>?@^~|!/";
export const LEGEND = {};
const keyOf = new Map();
const charFor = (hex) => { if (!keyOf.has(hex)) { const c = POOL[keyOf.size]; keyOf.set(hex, c); LEGEND[c] = hex; } return keyOf.get(hex); };
const RAMP = Object.fromEntries(Object.entries(RAMPS).map(([k, v]) => [k, rampOf(v)]));
const at = (x, y) => (y < 0 || y >= GH || x < 0 || x >= GW ? "." : LAY[y][x]);
const isLine = (x, y) => {
  const c = at(x, y); if (c === "." || MAT[c].flat) return false;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const n = at(x + dx, y + dy);
    if (n === ".") return true;
    if (n !== c && DEP[y + dy][x + dx] > DEP[y][x] && !MAT[c].soft) return true;
  }
  return false;
};
const behindSoft = (x, y) => { const c = at(x, y); return MAT[c].soft && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const n = at(x + dx, y + dy); return n !== "." && n !== c && !MAT[n].flat && DEP[y + dy][x + dx] > DEP[y][x]; }); };
const BASE = LAY.map((row, y) => row.map((c, x) => {
  if (c === ".") return ".";
  const m = MAT[c];
  if (m.flat) return charFor(m.flat);
  const R = RAMP[m.ramp];
  let t;
  if (isLine(x, y)) t = 0;
  else if (TONE[y][x]) t = Number(TONE[y][x]);
  else if (behindSoft(x, y)) t = 4;
  else {
    let rs = x, re = x; while (at(rs - 1, y) === c) rs--; while (at(re + 1, y) === c) re++;
    const f = re > rs ? (x - rs) / (re - rs) : 0.5, len = re - rs + 1;
    const upEdge = at(x, y - 1) !== c || isLine(x, y - 1), dnEdge = at(x, y + 1) !== c || isLine(x, y + 1);
    t = 3;
    if (len >= 3 && f <= 0.3) t = 2;
    if (len >= 3 && f >= 0.62) t = 4;
    if (len >= 6 && f >= 0.86) t = 5;
    if (upEdge && t >= 3) t = t === 3 ? 2 : 3;
    if (upEdge && len >= 3 && f <= 0.3 && m.shine) t = 1;
    if (dnEdge && t <= 3) t = 4;
  }
  return charFor(R[t]);
}).join(""));

// ---- the idle loop: breathe (all above the waist but the bow sinks a pixel), blink, the ponytail and hem sway ----
const breathe = (g) => nudge(g, 0, 0, 39, 34, 0, 1);
const EYES = [[24, 17], [24, 18], [25, 17], [25, 18], [29, 17], [30, 17]];
const blink = (g, dy) => { const lid = charFor(RAMP.skin[4]); const r = g.map((s) => s.split("")); for (const [x, y] of EYES) r[y + dy][x] = lid; return r.map((s) => s.join("")); };
const swayTail = (g, dx, dy = 0) => nudge(g, 9, 21 + dy, 15, 28 + dy, dx, 0);
const swayHem = (g, dx) => nudge(g, 9, 51, 37, 55, dx, 0);
const F0 = BASE;
const F1 = swayTail(F0, -1);
const F2 = swayHem(swayTail(breathe(F0), -1, 1), -1);
const F3 = blink(swayHem(swayTail(breathe(F0), 0, 1), -1), 1);
const F4 = swayTail(F0, 1);
const F5 = swayHem(F0, 1);
void put;
export const CLIPS = { idle: { ms: 1800, frames: [F0, F1, F2, F3, F4, F5] } };
