// Hero style round 1 (art/briefs/hero-style.md): Sir Aldric the Steadfast, attempt C, "our finish".
// The reference's proportions and stance (facing us, a big head, a short wide body, stubby legs) finished the
// game's way: a one-pixel outline that is a dark tint of the colour it bounds, one sun from the upper left
// (three flat tones a material), a pixel of shine on metal.
// The drawing exists ONCE, as parts laid on an empty grid in depth order: cape, legs, torso, head, sword arm, shield.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, attempt C";
export const NOTE = "The reference's big-headed, square stance in our finish: tinted outlines, three flat tones a material lit from the upper left. Open face under a gold-banded helm and red plume, the longsword upright in his right fist clear of the face, a red kite shield with a gold crown, red cape and surcoat.";

export const LEGEND = {
  // steel plate: shine, lit, mid, shade, outline
  W: "#f4f7fb", M: "#c6cedc", m: "#98a2b6", n: "#6c7690", o: "#383e52",
  // the blade (its own paler steel): mid, shade (lit edge is W, outline o)
  B: "#d4dae4", d: "#9aa4bc",
  // mail coif: mid, shade
  c: "#7a839a", k: "#4c5368",
  // gold trim: lit, mid, shade, outline
  Y: "#f8dc78", G: "#d8b34a", g: "#a47c2c", h: "#5c4216",
  // red cloth (surcoat, cape, plume, shield field): lit, mid, shade, outline
  R: "#dc525a", r: "#b83442", q: "#84243a", u: "#4c1426",
  // skin: lit, mid, shade, outline
  S: "#f6cfaa", s: "#e8b990", t: "#c8906c", v: "#7c4a3a",
  // eyes, brows
  E: "#2a1c2c", b: "#553420",
  // leather belt and grip: lit, shade
  L: "#80563a", l: "#4c3020",
};

const GW = 48, GH = 56;
const EMPTY = Array.from({ length: GH }, () => ".".repeat(GW));

// ---- the cape (behind everything): x 10, rows 30..52, 28 wide ----
const CAPE = [
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  ".urqqqqqqqqqqqqqqqqqqqqqqqu.",
  "uRrqqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrqqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrqqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrqqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrqqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  "uRrrqqqqqqqqqqqqqqqqqqqqqqqu",
  ".uurrqquuuuuqqqqquuuuqqqquu.",
  "...uuuu.....uuuuu....uuuu...",
];

// ---- the legs: x 14, rows 44..55, 20 wide (thigh, gold knee, greave, sabaton) ----
const LEGS = [
  ".oMmmmmno..oMmmmnno.",
  ".oMmmmmno..oMmmmnno.",
  ".hYGGGGgh..hYGGGggh.",
  ".oWMMmmno..oWMMmnno.",
  ".oMMmmmno..oMmmmnno.",
  ".oMMmmmno..oMmmmnno.",
  ".oMMmmmno..oMmmmnno.",
  ".oMMmmmno..oMmmmnno.",
  ".oMmmmnno..oMmmnnno.",
  "oMMMmmmno..oMMmmmnno",
  "oWMMmmmno..oMMmmnnno",
  "ooooooooo..ooooooooo",
];

// ---- the torso: x 10, rows 23..43, 28 wide (pauldrons, gorget, breastplate, belt, surcoat skirt) ----
const TORSO = [
  "..oooooo" + "ohYGGGGGggho" + "oooooo..",
  ".oMWWMMm" + "oMMMmmmmmmno" + "MMmmmno.",
  "oMWWMMMm" + "oWMMmmmmmmno" + "MMmmmnno",
  "oMWMMMmm" + "oMMMmmmmmmno" + "Mmmmmnno",
  "oMMMMmmn" + "oMMmmmmmmnno" + "mmmmnnno",
  "ohYGGGgh" + "oMMmmmmmmnno" + "hGGGgggh",
  ".oooooo." + "oMMmmmmmmnno" + ".oooooo.",
  "........" + "oMMmmmmmmnno" + "........",
  "........" + "oMMmmmmmmnno" + "........",
  "........" + "oMmmmmmmmnno" + "........",
  "........" + "onmmmmmmnnno" + "........",
  "........" + "lLLLhYGhLLLl" + "........",
  "........" + "lLLLhGghLlll" + "........",
  ".......uRRrrrrrrrrqqu.......",
  "......uRRrrrrrrrrrrqqu......",
  "......uRRrrrrrrrrrrqqu......",
  ".....uRRrrrrrrrrrrrqqqu.....",
  ".....uRRrrrrrrrrrrrqqqu.....",
  ".....uRRrrrrrrrrrrrqqqu.....",
  ".....hYYGGGGGGGGGGGgggh.....",
  ".....uuuuuuuuuuuuuuuuuu.....",
];

// ---- the head: x 12, rows 1..22, 22 wide (plume, domed helm, gold brow band, open face, mail coif) ----
const HEAD = [
  "...........uuuu.......",
  ".........uuRRrruu.....",
  "........uRRRrrrrqu....",
  ".......uRRRrrrrrqqu...",
  ".......uRRrrrrrqqqu...",
  "......oouRrrqquooo....",
  "....ooMMMMuuummmnoo...",
  "...oMWWMMMmmmmmmmnno..",
  "..oMWWMMMmmmmmmmmnnno.",
  "..oMWMMMmmmmmmmmmnnno.",
  "..oMMMMmmmmmmmmmmnnno.",
  "..hYYYYGGGGGGGGGGgggh.",
  "..hGGGGGGGGGGGGGGgggh.",
  "..oMmvtbbbtttbbttvnno.",
  "..oMmvSSSSSssssstvnno.",
  "..oMmvSEESSssEEstvnno.",
  "..oMmvSEESSssEEstvnno.",
  "..oMmvSSSSSssssttvnno.",
  "...omvsSSSSsssttvnno..",
  "...oomvsSSsssttvnoo...",
  "....ookvvttttvvkoo....",
  ".....okcccckkkkko.....",
];

// ---- the sword arm and the longsword: x 3, rows 5..39, 11 wide ----
const BLADE_ROW = ".oWBdo.....";
const SWORD = [
  "...o.......",
  "..oWo......",
  ...Array(23).fill(BLADE_ROW),      // rows 7..29
  ".oWBdooMmno",                     // 30: the upper arm comes down from the pauldron
  ".oWBdooMmno",
  "hYYGGGGggho",                     // 32: the crossguard
  ".oWMMmnomno",                     // 33..35: the gauntlet round the grip
  ".oMMmmnooo.",
  ".oMmmnno...",
  "..oolLoo...",                     // 36: the grip below the fist
  "...hYGh....",                     // 37..39: the pommel
  "...hGgh....",
  "....hh.....",
];

// ---- the kite shield (in front of the far arm): x 28, rows 26..48, 15 wide ----
const SHIELD = [
  "..hhhhhhhhhhh..",
  ".hYYYGGGGGGggh.",
  "hYYRRRrrrrrqggh",
  "hYGRRrrrrrrqqgh",
  "hYGRRrrrrrrqqgh",
  "hYGRrrYrYrYqqgh",
  "hYGRrrYYYYYqqgh",
  "hYGRrrGGGGgqqgh",
  "hYGRrrrrrrrqqgh",
  "hYGRrrrrrrrqqgh",
  "hYGRrrrrrrqqqgh",
  ".hYGrrrrrrqqgh.",
  ".hYGrrrrrrqqgh.",
  ".hYGRrrrrqqqgh.",
  "..hYGrrrrqqgh..",
  "..hYGrrrrqqgh..",
  "...hYGrrqqgh...",
  "...hYGrrqqgh...",
  "....hYGrqgh....",
  "....hYGrqgh....",
  ".....hYGgh.....",
  "......hgh......",
  ".......h.......",
];

let g = EMPTY;
g = put(g, 10, 30, CAPE);
g = put(g, 14, 44, LEGS);
g = put(g, 10, 23, TORSO);
g = put(g, 12, 1, HEAD);
g = put(g, 3, 5, SWORD);
g = put(g, 28, 26, SHIELD);
const BASE = g;

// the breath: everything above the belt's foot down 1 px (the pommel first, so the sword stays whole)
const breathe = (f) => shift(nudge(f, 5, 36, 9, 39, 0, 1), 0, 35, 0, 1);
// the plume's top sways a pixel to the right; the cape's hem follows
const sway = (f, dy = 0) => nudge(nudge(f, 19, 1 + dy, 31, 3 + dy, 1, 0), 10, 51, 26, 52, 1, 0);
// the blink: lids down over both eyes
const blink = (f) => put(f, 19, 16, ["SS....ss", "vv....vv"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breathe(BASE), sway(breathe(BASE), 1), sway(BASE), BASE, blink(BASE)] },
};
