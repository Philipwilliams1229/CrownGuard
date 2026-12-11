// Hero style round 1 (art/briefs/hero-style.md): Brother Osric, attempt A ("straight").
// The reference's recipe: facing us, a big round tonsured head (~40% of his height), a short stout habit, sandalled
// feet under the hem, flat fills with one shadow tone, dark gaps only where shapes meet. The gold mace held upright
// at his left side (our right), its head beside his cheek and clear of the face.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";

export const NAME = "Brother Osric, attempt A";
export const NOTE = "The reference's toy proportions: a big bald dome ringed with grey-brown tufts, bushy brows and rosy cheeks, a short stout brown habit with its cowl rolled round his neck and a pale rope belt, the gold flanged mace held upright at his side.";

export const LEGEND = {
  K: "#1e1418", // dark gaps, eyes, sleeve mouths
  // the habit
  H: "#8e5430", // habit
  h: "#5e341e", // habit shadow (folds, far side, under the cowl)
  // the rope belt
  R: "#ece2c2", // rope
  r: "#b4a47e", // rope shadow
  // skin
  S: "#ecb68c", // skin
  s: "#c4865e", // skin shadow
  P: "#e8867a", // rosy cheeks
  T: "#f8d6b4", // the shine on his bald crown
  // hair (the tonsure ring) and brows
  G: "#8e7866", // hair
  g: "#5e4c42", // hair dark, brows
  // the mace
  Y: "#f2c84a", // gold
  y: "#b0802a", // gold shadow
  L: "#fff4c4", // gold shine
  W: "#7a4a26", // haft wood
  w: "#4e2e18", // haft wood shadow
  // sandals
  B: "#4a2c1a", // sandal leather
};

const W = 40, H = 52;
const blank = Array.from({ length: H }, () => ".".repeat(W));

// the head, 18 wide: a bald dome, a ring of hair at the sides, bushy brows, eyes wide and low, rosy cheeks, jowls
const HEAD = [
  "......SSSSSS......",
  "....SSSSSSSSSS....",
  "...SSSSSSSSSSSs...",
  "...STTSSSSSSSSs...",
  "..STTSSSSSSSSSSs..",
  "..STSSSSSSSSSSSs..",
  ".GGSSSSSSSSSSSsGG.",
  "GGGGSSSSSSSSSSsGGg",
  "GGGGGSSSSSSSSsGGGg",
  "GGGSgggSSSSgggsGGg",
  "GGGSSSSSSSSSSSsGGg",
  "GGSSKKSSSSSSKKSsGg",
  "GgSSKKSSSSSSKKSsGg",
  "GgSPPSSSSSSSSPPsGg",
  ".gSSSSSSSSSSSSsGg.",
  ".gSSSSSSSSSSSSsgg.",
  "..SSSSSSSSSSSSs...",
  "..sSSSSSSSSSSSss..",
  "....ssSSSSSSss....",
  "......ssssss......",
];

// the habit, 24 wide: round shoulders, the near arm hanging at his side (our left), the rope belt, an A-line skirt
const BODY = [
  "....HHHHHHHHHHHHHHHH....",
  "..HHHHHHHHHHHHHHHHHHhh..",
  ".HHHHHHHHHHHHHHHHHHHhhh.",
  ".HHHHHHHHHHHHHHHHHHHhhh.",
  "HHHHHKHHHHHHHHHHHHKhhhhh",
  "HHHHHKHHHHHHHHHHHhKhhhhh",
  "HHHHHKHHHHHHHHHHHhKhhhhh",
  "HHHHhKHHHHHHHHHHHhKhhhhh",
  "HHHhhKHHHHHHHHHHHhKhhhhh",
  "HHhhhKRRRRRRRRRRRrKhhhhh",
  "KKKKKKrRRrrRRRRRrrKhhhhh",
  ".SSSs.HHrRRrHHHHHhKhhhhK",
  ".SSSs.HHHRrHHHHHHhKhhhh.",
  "..ss..HHHRrHHHHHHhhhhhh.",
  ".HHH.HHHHRrHHHHHHHhhhhh.",
  ".HHHHHHHHRrHHHHhHHhhhhh.",
  ".HHHHHHHHrRHHHHhHHHhhhh.",
  ".HHHhHHHHRRHHHHhHHHhhhh.",
  ".HHHhHHHHRrHHHHhHHHhhhh.",
  ".HHHhHHHHHrHHHHhHHHhhhh.",
  ".HHHhHHHHHHHHHHhHHHhhhh.",
  "HHHHhHHHHHHHHHHhHHHHhhhh",
  "HHHHhHHHHHHHHHHhHHHHhhhh",
  "HHHHhHHHHHHHHHHhHHHHhhhh",
  "HHHhhHHHHHHHHHHhhHHHhhhh",
  "HHHhhHHHHHHHHHHhhHHHhhhh",
  "HHHhhHHHHHHHHHHhhHHhhhhh",
  "hhhhhhhhhhhhhhhhhhhhhhhh",
  "...BSSSB......BSSSB.....",
  "...SBSSS......SSBSS.....",
  "...SSSSS......SSSSS.....",
  "...BBBBB......BBBBB.....",
];

// the cowl, rolled round his neck under the chin
const COWL = [
  "hHH..........HHh",
  "hHHH........HHHh",
  "hHHHK......KHHHh",
  ".hHHHKKKKKKHHHh.",
  "..hHHHHHHHHHHh..",
  "....hhhhhhhh....",
];

// the far arm (our right), its sleeve angled out to the mace
const ARM = [
  "hhh....",
  "hhhh...",
  "hhhhh..",
  "hhhhhh.",
  "Khhhhhh",
  ".Khhhhh",
  ".KKKKKK",
];

// the mace: a gold flanged head, a short wooden haft, a gold pommel; the fist round the haft
const MACE = [
  "....Y....",
  "...YYy...",
  "..LYYYy..",
  "YYLYYYyyy",
  ".YYYYYyy.",
  "YYYYYYyyy",
  ".YYYYYyy.",
  "..yYYyy..",
  "...yYy...",
  "....Ww...",
  "....Ww...",
  "....Ww...",
  "....Ww...",
  "....Ww...",
  "....Ww...",
  "....Ww...",
  "....Ww...",
  "..SSSSs..",
  ".KSSSSs..",
  "..sSSss..",
  "....Ww...",
  "....Ww...",
  "...YYy...",
  "....y....",
];

let g = blank;
g = put(g, 5, 20, BODY);
g = put(g, 24, 24, ARM);
g = put(g, 8, 1, HEAD);
g = put(g, 9, 19, COWL);
g = put(g, 27, 11, MACE);
const BASE = g;

// the idle: a breath (all above the chest down 1 px), a blink, the cord's end swaying a pixel with a glint on the mace
const WAIST = 26;
const breathe = (f) => shift(f, 0, WAIST, 0, 1);
const blink = (f) => f.map((row, y) => (y === 12 ? row.replace(/K/g, "S") : y === 13 ? row.replace(/K/g, "g") : row));
const F1 = breathe(BASE);
const F2 = BASE;
const F3 = blink(BASE);
const F4 = put(put(BASE, 5 + 9, 20 + 18, ["HRr", "HHr"]), 27 + 4, 11, ["L"]);   // the cord's end swings, a glint on the mace's crown

export const CLIPS = { idle: { ms: 1600, frames: [BASE, F1, F1, F2, F3, F4] } };
