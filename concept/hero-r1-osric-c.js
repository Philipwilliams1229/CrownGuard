// Hero style round 1: Brother Osric the Lantern, attempt C ("our finish").
// The reference's toy proportions and square stance, finished the game's way: a one-pixel outline that is a dark
// tint of the colour it bounds, one sun from the upper left (three flat tones a material), a pixel of shine on gold.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Brother Osric, attempt C";
export const NOTE = "A stout friar facing us: a big bald head with the tonsure's two grey tufts, a round habit under a thick cowl, the rope belt's knotted ends, the gold flanged mace stood up at his side. Tinted outlines and three flat tones lit from the upper left.";
export const LEGEND = {
  // the habit (brown wool): lit, base, shade, outline
  H: "#c07a44", h: "#9a5a2e", d: "#743e20", D: "#472312",
  // skin: lit, base, shade, outline; c the cheeks
  L: "#f9d8b0", S: "#ecba8e", s: "#cf9068", O: "#8a5236", c: "#e89c84",
  // the tonsure's hair (grey-brown): lit, base, shade, outline
  g: "#b09a82", G: "#8e7864", q: "#6a5646", Q: "#41332a",
  // the rope belt: rope, shade, outline
  R: "#efe6cc", r: "#c2b392", X: "#75674c",
  // the mace's gold: shine, lit, base, shade, outline
  "*": "#fffbe2", y: "#ffe98a", Y: "#f0c648", u: "#c08a2a", U: "#6e4618",
  // the haft's wood and the sandals' leather: lit, base, outline; B strap
  w: "#a06c3a", W: "#7a4e28", V: "#3c2210", B: "#5a3418",
  // the mace's iron collar
  I: "#aab2c2", i: "#6c7486",
  // the eyes
  E: "#2a1c2c",
};
// 46 x 54. Rows 1-21 the head, 20-26 the cowl, 33-35 the rope, 50-53 the sandals; the mace stands at columns 3-14.
const BASE = [
  "..............................................",
  "........UU.............OOOOOOOOOO.............",
  ".......UyYU..........OOLLLLLLLLSSOO...........",
  ".....UUUyYUUU.......OLLLLLLLSSSSSSSO..........",
  "....U*YUyYUYuU.....OLSSLLLSSSSSSSSsSO.........",
  "...UyYYUyYUYYuU...OLSSSSSSSSSSSSSSSsSO........",
  "...UyYYUyYUYYuU..QggggggggggggggggggggQ.......",
  "....UyYUyYUYuU..QggggGGGGGGGGGGGGGGgggGQ......",
  ".....UyUyYUuU...QgGGqQQQQQQQQQQQQQQGGGqQ......",
  "......UUyYUU...QgGGqQSSSSSSSSSSSSSSQgGGGQ.....",
  ".......UYuU....QgGGqQSSSSqSSSSSqSSSQgGGqQ.....",
  ".......UIiU....QgGGqQSqqqSSSSSSSqqSQGGGqQ.....",
  ".......VwWV....QgGqQSSSSSSSSSSSSSSSsQgGqQ.....",
  ".......VwWV....QGGqQSSEESSSSSSSSEESsQgGqQ.....",
  ".......VwWV.....QGqQSSEESSSSSSSSEESsQGqQ......",
  ".......VwWV......QQLSSSSSSSSSSSSSSSssQQ.......",
  ".......VwWV.......OLccSSSSSSSSSSSSccsO........",
  ".......VwWV.......OSSSSSsSSSSSSSSSSssO........",
  ".......VwWV........OSsSSSssssssSSSssO.........",
  ".......VwWV.........OOSsSSSSSSSSssOO..........",
  ".......VwWV..........DOOSsssssssOOD...........",
  ".......VwWV.......DDDHHHOOOOOOOOHhhDDD........",
  ".......VwWV.....DDHHHhddddddddddddhHhhDD......",
  ".......VwWV....DHHhhhhhhddddddddhhhhhhhhD.....",
  ".......VwWV..DDDDDDDhhhhhhhhhhhhhhhhDDDDDD....",
  ".......VwWV.DHHHHHhDddddddddddddddddDhHHhhD...",
  ".......VwWVDHhhhhhdDDDDDDDDDDDDDDDDDDDHhhdhD..",
  ".......VwWVHhhhhhdDHHhhhhhhhhhhhhhdddDHhhddD..",
  "......OOOOOOhhhhhdDHhhhhhhhhhhhhhhhddDHhhddD..",
  "......OLLLSOhhhhdDHHhhhhhhhhhhhhhhhddDHhhddD..",
  "......OSsssOhhhhdDHHhhhhhhhhhhhhhhhddDHhhddD..",
  ".......OOOOOhhhhdDHHhhhhhhhhhhhhhhhddDHhhddD..",
  ".......VwWV.DhddDDHHhhhhhhhhhXXXXhhddDHhhddD..",
  ".......VwWV..DDD.XRRRRRRRRRRRXRRXRRRRDhhhddD..",
  ".......VwWV......XRRRRRRRRRRRXRrXRRrrrDhdddD..",
  "......UUUUUU.....XXXXXXXXXXXXXRrXXXXXXDDDDDD..",
  "......UyyyYU.....DdddddddddddRXXddddddDOLSO...",
  "......UYuuuU....DHHhhhhhhhhhdRXhRXhhddhOSsO...",
  ".......UUUU.....DHHhhhhdhhhhdRXhRXhhdddDOO....",
  "................DHHhhhhdhhhhdRXhRXhhdddD......",
  "................DHHhhhhdhhhhdRXhRXhhdddD......",
  "................DHHhhhhdhhhhdRXXRRXddddD......",
  "................DHHhhhhdhhhhdRXXRrXddddD......",
  "...............DHHhhhhhdhhhhdRXhXXhdhddhD.....",
  "...............DHHhhhhhdhhhhdRXhhhhdhdddD.....",
  "...............DHHhhhhhdhhhhXRRXhhhdhdddD.....",
  "...............DHHhhhhhdhhhhXRrXhhhdhdddD.....",
  "...............DHHhhhhhdhhhhhXXhhhhdhdddD.....",
  "...............DhdddddddddddddddddddddddD.....",
  "...............DDDDDDDDDDDDDDDDDDDDDDDDDD.....",
  "..................OLLBLSO......OLLBLSO........",
  "..................OBBBBBO......OBBBBBO........",
  "..................OOOOOOO......OOOOOOO........",
  "..................VVVVVVV......VVVVVVV........",
];
// the breath: everything above the rope down a pixel (the belly settles on the belt); the mace goes with the hand,
// so its pommel drops too and the haft is made good behind it
const down = (f) => put(shift(nudge(f, 6, 35, 11, 38, 0, 1), 0, 32, 0, 1), 7, 35, ["VwWV"]);
// the rope's two ends swing a pixel to the right below their middles (the whole patch, drawn over the habit)
const SWAY = [
  "ddRXXddddd",
  "hdRXhRXhhd",
  "hdRXhRXhhd",
  "hdRXhhRXhd",
  "hdRXhhRXhd",
  "hhdRXXRRXd",
  "hhdRXXRrXd",
  "hhdRXhXXdh",
  "hhdRXhhhdh",
  "hhXRRXhhdh",
  "hhXRrXhhdh",
  "hhhXXhhhdh",
];
const sway = (f) => put(f, 27, 36, SWAY);
// a blink: the eyes close to one line
const blink = (f) => put(f, 22, 13, ["SS........SS", "OO........OO"]);
// the gold catches the sun: the shine steps down the mace's near flange
const glint = (f) => put(f, 5, 4, ["y", "*"]);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, glint(BASE), down(BASE), sway(down(BASE)), blink(sway(down(BASE))), sway(BASE)] },
};
