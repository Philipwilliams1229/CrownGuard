// Hero style round 2: Brother Osric the Lantern, T ("tall, our finish").
// Round 1's C design on a taller body (head about 30% of the height), with a warmer, more expressive face.
// The tones are today's figure's own (src/render/pix/fig-friar.js as it renders: habit #a56736 / #86502f / #662c20, line #421d1b, and so on).
// Tinted one-pixel outlines (never black), three flat tones a material lit from the upper left, shine on gold.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, round 2 T";
export const NOTE = "Round 1's C friar grown tall: a clear bald dome with only a low grey ring of hair over the ears, bushy grey brows lifted, bright eyes, raised cheeks and a smile; arms that reach the hip, the gold flanged mace stood up in his fist.";
export const LEGEND = {
  // the habit (brown wool): lit, base, shade, outline
  H: "#a56736", h: "#86502f", d: "#662c20", D: "#421d1b",
  // skin: lit, base, shade, outline; c the cheeks, m the mouth
  L: "#ffce95", S: "#e8b48a", s: "#c78c76", O: "#6b4840", c: "#e89a84", m: "#b86a5a",
  // the tonsure's hair (grey-brown): grey strands, lit, base, shade, outline
  e: "#c8c0b4", g: "#a08a74", G: "#86705c", q: "#6b4840", Q: "#442b2c",
  // the rope belt: rope, shade, outline
  R: "#fff7d0", r: "#e4dcc4", X: "#8c7a5a",
  // the mace's gold: shine, lit, base, shade, outline
  "*": "#fff68d", y: "#ffe66e", Y: "#e8c860", u: "#c19b47", U: "#664d1f",
  // the haft's wood and the sandals' leather: lit, base, outline; B strap
  w: "#8c5e2e", W: "#6a4424", V: "#43301a", B: "#5a3418",
  // the mace's iron collar
  I: "#c2c1c1", i: "#9aa2b0",
  // the eyes: dark, and the catch-light
  E: "#2a1c2c", T: "#ffffff",
};
// 46 x 59. Rows 1-17 the head, 16-22 the cowl, 32-34 the rope, 54-58 the sandals; the mace stands at columns 3-14.
const BASE = [
  "..............................................",
  "........UU.............OOOOOOOO...............",
  ".......UyYU..........OOLLLLLLSSOO.............",
  ".....UUUyYUUU.......OLLLLLLLLSSSSO............",
  "....U*YUyYUYuU.....OLSLLLLLLLSSSsSO...........",
  "...UyYYUyYUYYuU....OLSLLLLLSSSSSssO...........",
  "...UyYYUyYUYYuU....OLSLLLSSSSSSSssO...........",
  "....UyYUyYUYuU.....OLSSSSSSSSSSSssO...........",
  ".....UyUyYUuU.....QQLSeeeSSSSSSeesQQ..........",
  "......UUyYUU.....QegQeSSSSSSSSSSeQegQ.........",
  ".......UYuU......QgGQSTESSSSSSTEsQgGQ.........",
  ".......UIiU......QGGQSEESSSSSSEEsQGqQ.........",
  ".......VwWV......QGQLcSSSSSsSSSSssQGQ.........",
  ".......VwWV.......QQLccSmSSSSsSccsQQ..........",
  ".......VwWV........OSSSSSmmmmSSSssO...........",
  ".......VwWV.........OSsSSSSSSSSssO............",
  ".......VwWV..........OOSsssssssOO.............",
  ".......VwWV........DDHHOOOOOOOOhhDD...........",
  ".......VwWV......DDHHhddddddddddhhhDD.........",
  ".......VwWV.....DHHhhhhhddddddhhhhhhhD........",
  ".......VwWV...DDDDDDhhhhhhhhhhhhhhDDDDDD......",
  ".......VwWV..DHHHHhDhdddddddddddddDhHHhhD.....",
  ".......VwWV..DHhhhdDDDDDDDDDDDDDDDdDHhhdhD....",
  ".......VwWV..DHhhdDHhhhhhhhhhhhhdddDHhhddD....",
  ".......VwWV.DHhhhdDHHHHHhhhhhhhhdddDHhhddD....",
  ".......VwWVDHhhhhdDHHHHhhhhhhhhhdddDHhhddD....",
  ".......VwWVHhhhhhdDHHHHHhhhhhhhhdddDHhhddD....",
  "......OOOOOOhhhhhdDHHHHhhhhhhhhhdddDHhhddD....",
  "......OLLLSOhhhhhdDHHHHhhhhhhhhhhddDHhhddD....",
  "......OSsssOhhhhdDHHHHhhhhhhhhhhhddDHhhddD....",
  ".......OOOOOhhhhdDHHHHHhhhhhhhhhhddDHhhddD....",
  ".......VwWV.DhddDDHHHHhhhhhhXXXXhddDHhhddD....",
  ".......VwWV..DDD.XRRRRRRRRRRXRRXRRRDhhhddD....",
  ".......VwWV......XRRRRRRRRRRXRrXRrrrDhdddD....",
  ".......VwWV......XXXXXXXXXXXXRrXXXXXDDDDDD....",
  ".......VwWV......DddddddddddRXXdddddDOLSO.....",
  "......UUUUUU....DHHHHHhhhhhhRXhRXhddhOSsO.....",
  "......UyyyYU....DHHHHhhhhhhhRXhRXhdddDOO......",
  "......UYuuuU....DHHHHHhdhhhhRXhRXhdddD........",
  ".......UUUU.....DHHHHhhdhhhhRXhRXhdddD........",
  "................DHHHHHhdhhhhRXhRXhdddD........",
  "................DHHHHhhdhhhhRXhRXhdddD........",
  "................DHHHHHhdhhhhRXhRXddddD........",
  "................DHHHHhhdhhhhRXXRRXdddD........",
  "................DHHHHHhdhhhhRXXRrXdddD........",
  "...............DHHHHhhhdhhhhRXhXXdhddhD.......",
  "...............DHHHHHhhdhhhhRXhhhdhdddD.......",
  "...............DHHHHhhhdhhhXRRXhhdhdddD.......",
  "...............DHHHHHhhdhhhXRrXhhdhdddD.......",
  "...............DHHHHhhhdhhhhXXhhhdhdddD.......",
  "...............DHHHHHhhdhhhhhhhhhdhdddD.......",
  "...............DHHHHhhhdhhhhhhhhhdhdddD.......",
  "...............DHHHHHhhdhhhhhhhhhdhdddD.......",
  "...............DhdddddddddddddddddddddD.......",
  "...............DDDDDDDDDDDDDDDDDDDDDDDD.......",
  "...................OLLBSO....OLBLSO...........",
  "...................OBBBBO....OBBBBO...........",
  "...................OOOOOO....OOOOOO...........",
  "...................VVVVVV....VVVVVV...........",
];
// the breath: everything above the rope down a pixel; the mace goes with the hand, so its pommel drops too
const down = (f) => put(shift(nudge(f, 6, 36, 11, 39, 0, 1), 0, 31, 0, 1), 7, 36, ["VwWV"]);
// the rope's two ends swing a pixel to the right below their middles (the whole patch, drawn over the habit)
const SWAY = [
  "ddRXXddddd",
  "hhRXhRXhdd",
  "hhRXhRXhdd",
  "hhRXhRXhdd",
  "hhRXhRXhdd",
  "hhRXhhRXdd",
  "hhhRXhRXdd",
  "hhhRXhRXdd",
  "hhhRXXRRXd",
  "hhhRXXRrXd",
  "hhhRXhXXhd",
  "hhhRXhhdhd",
  "hhXRRXhdhd",
  "hhXRrXhdhd",
  "hhhXXhhdhd",
  "hhhhhhhdhd",
];
const sway = (f) => put(f, 26, 35, SWAY);
// a blink: the eyes close to smiling lines (y is the row of the eyes' top in that frame)
const blink = (f, y = 10) => put(f, 22, y, ["SS......SS", "OO......OO"]);
// the gold catches the sun: the shine steps down the mace's near flange
const glint = (f) => put(f, 5, 4, ["y", "*"]);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, glint(BASE), down(BASE), sway(down(BASE)), blink(sway(down(BASE)), 11), sway(BASE)] },
};
