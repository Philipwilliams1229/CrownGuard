// Hero style round 2 (art/briefs/hero-style.md, "T"): Sir Aldric the Steadfast, tall, our finish.
// Round 1's C design on a taller body (head about 30% of the height), with a more expressive face.
// Tinted one-pixel outlines (never black), three flat tones a material lit from the upper left, shine on metal.
// The drawing exists ONCE, as parts laid on an empty grid in depth order: cape, legs, torso, head, sword arm, shield.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 2, tall";
export const NOTE = "Round 1's C on a taller body: a smaller helm with a one-row gold band so the brows show, eyes with whites, earnest raised brows and a firm mouth, a full-length sword arm with a gold cuff, the same red kite shield, cape and surcoat.";

export const LEGEND = {
  // Every ramp is TODAY's figure's own (src/render/pix/fig-knight.js materials through pix.js ramp()):
  // shadows lean plum, lights lean warm, the line is the material's own soft dark line.
  // steel plate (STEEL #98a2b6): shine, lit, body, shade, deep shade, line
  W: "#e9e0d5", M: "#bfc1c7", m: "#98a2b6", n: "#74759a", j: "#514976", o: "#45425b",
  // the blade (BLADE #d4dae4): lit edge, body, shade (line o)
  I: "#fdfaf5", B: "#d4dae4", d: "#a7a4c1",
  // mail coif (MAIL #6c7488): body, shade
  c: "#6c7488", k: "#4d4c70",
  // gold trim (GOLD #d8b34a): lit, body, shade, line
  Y: "#ffd157", G: "#d8b34a", g: "#b28632", h: "#644919",
  // red cloth: surcoat, plume, shield field (RED #b03440): lit, body, shade, deep shade, line
  R: "#d04f48", r: "#b03440", q: "#8d0030", x: "#600020", u: "#570722",
  // the cape, behind him (RED_D #7e2434): lit, body, shade
  A: "#9d3c3c", a: "#7e2434", e: "#5c0024",
  // skin (SKIN #e8b990): lit, body, shade, line (also lids and mouth)
  S: "#ffd39b", s: "#e8b990", t: "#c7917c", v: "#6a4941",
  // eyes (white is W), brows (HAIR shade), blush
  E: "#2a1c2c", b: "#4c2821", P: "#ee9f86",
  // leather belt and grip (LEATHER #5a3c28): lit, shade
  L: "#78522f", l: "#3d1b19",
};

const GW = 48, GH = 61;
const EMPTY = Array.from({ length: GH }, () => ".".repeat(GW));
const rep = (n, row) => Array(n).fill(row);

// ---- the cape (behind everything): x 11, rows 27..57, 26 wide ----
const CAPE = [
  ...rep(8, ".uaeeeeeeeeeeeeeeeeeeeeeu."),
  ...rep(21, "uAaeeeeeeeeeeeeeeeeeeeeeeu"),
  ".uuaeeuuuueeeeeuuuueeeeuu.",
  "...uuu....uuuuu....uuuu...",
];

// ---- the legs: x 14, rows 43..60, 20 wide (thigh, gold knee, greave, sabaton) ----
const LEGS = [
  ".onnnnnjo..onnnnjjo.",
  ...rep(2, ".oMmmmmno..oMmmmnjo."),
  ".oMMmmmno..oMmmmnjo.",
  ".hYGGGGgh..hYGGGggh.",
  ".oWMMmmno..oWMMmnjo.",
  ".oMMMmmno..oMMmmnjo.",
  ...rep(7, ".oMMmmmno..oMmmmnno."),
  ".oMmmmnno..oMmmnnjo.",
  "oMMMmmmno..oMMmmmnjo",
  "oWMMmmmno..oMMmmnjjo",
  "ooooooooo..ooooooooo",
];

// ---- the torso: x 11, rows 20..42, 26 wide (pauldrons, gorget, breastplate, faulds, belt, surcoat skirt) ----
const TORSO = [
  "..ooooo" + "ohYGGGGGggho" + "ooooo..",
  ".oMWWMm" + "oMMMmmmmmmno" + "MMmmno.",
  "oMWWMMm" + "oWMMmmmmmmno" + "MMmmmno",
  "oMWMMmm" + "oMMMmmmmmmno" + "Mmmmnjo",
  "oMMMmmn" + "oMMmmmmmmnjo" + "mmnnnjo",
  "ohYGGgh" + "oMMmmnnnnnjo" + "hGGgggh",
  ".ooooo." + "oMMmmmmmmnjo" + ".ooooo.",
  "......." + "oMMmmmmmmnjo" + ".......",
  "......." + "oMmmmmmmmnjo" + ".......",
  "......." + "onnnnnnnnnjo" + ".......",
  "......." + "oMMmmmmmmnjo" + ".......",
  "......." + "oMmmmmmmmnjo" + ".......",
  "......." + "onmmmmmmnnjo" + ".......",
  "......." + "lLLLhYGhLLLl" + ".......",
  "......." + "lLLLhGghLlll" + ".......",
  "......uRRrrrrrrrrqxu......",
  ".....uRRrrrrrrrrrrqxu.....",
  ".....uRRrrrrrrrrrrqxu.....",
  "....uRRrrrrrrrrrrrqqxu....",
  "....uRRrrrrrrrrrrrqqxu....",
  "....uRRrrrrrrrrrrrqqxu....",
  "....hYYGGGGGGGGGGGgggh....",
  "....uuuuuuuuuuuuuuuuuu....",
];

// ---- the head: x 14, rows 1..19, 20 wide (plume, domed helm, a one-row gold band, the open face, mail coif) ----
// the face: brows raised at their inner ends (earnest), eyes with a white, a blush, a firm mouth
const HEAD = [
  "..........uuu.......",
  "........uuRRruu.....",
  ".......uRRRrrrqu....",
  ".......uRRrrrqqu....",
  ".....oooouRrquooo...",
  "...ooMWWMuuummnoo...",
  "..oMWWMMMmmmmmmnjo..",
  ".oMWMMMmmmmmmmmnnjo.",
  ".oMMMMmmmmmmmmmnnjo.",
  ".hYYYGGGGGGGGGGgggh.",
  ".oMmv" + "sSSbSSbsst" + "vnjo.",
  ".oMmv" + "sbbSSSSbbt" + "vnjo.",
  ".oMmv" + "sEWSSssEWt" + "vnjo.",
  ".oMmv" + "sEESSssEEt" + "vnjo.",
  ".oMmv" + "sPSSSssPst" + "vnjo.",
  ".oomv" + "sSSvvtsstt" + "vjoo.",
  "...omvsSSSssttvno...",
  "....ookvttttvkoo....",
  ".....okccckkkko.....",
];

// ---- the sword arm and the longsword: x 3, rows 6..40, 11 wide ----
const SWORD = [
  "...o.......",
  "..oIo......",
  ...rep(18, ".oIBdo....."),          // rows 8..25
  ...rep(4, ".oIBdooMmno"),          // 26..29: the upper arm under the pauldron
  ".oIBdoMmmno",                     // 30: the elbow
  ".oIBdoMmno.",                     // 31: the forearm comes in to the hilt
  ".oIBdhYGgh.",                     // 32: a gold cuff
  "hYYGGGGggh.",                     // 33: the crossguard
  ".oWMMmno...",                     // 34..36: the gauntlet round the grip
  ".oMMmmno...",
  ".oMmmnno...",
  "..oolLoo...",                     // 37: the grip below the fist
  "...hYGh....",                     // 38..40: the pommel
  "...hGgh....",
  "....hh.....",
];

// ---- the kite shield (in front of the far arm): x 28, rows 24..46, 15 wide ----
const SHIELD = [
  "..hhhhhhhhhhh..",
  ".hYYYGGGGGGggh.",
  "hYYRRRrrrrrqggh",
  "hYGRRrrrrrrqxgh",
  "hYGRRrrrrrrqxgh",
  "hYGRrrYrYrYqxgh",
  "hYGRrrYYYYYqxgh",
  "hYGRrrGGGGgqxgh",
  "hYGRrrrrrrrqxgh",
  "hYGRrrrrrrrqxgh",
  "hYGRrrrrrrqqxgh",
  ".hYGrrrrrrqxgh.",
  ".hYGrrrrrrqxgh.",
  ".hYGRrrrrqqxgh.",
  "..hYGrrrrqxgh..",
  "..hYGrrrrqxgh..",
  "...hYGrrqxgh...",
  "...hYGrrqxgh...",
  "....hYGrqgh....",
  "....hYGrqgh....",
  ".....hYGgh.....",
  "......hgh......",
  ".......h.......",
];

let g = EMPTY;
g = put(g, 11, 27, CAPE);
g = put(g, 14, 43, LEGS);
g = put(g, 11, 20, TORSO);
g = put(g, 14, 1, HEAD);
g = put(g, 3, 6, SWORD);
g = put(g, 28, 24, SHIELD);
const BASE = g;

// the breath: everything above the hips down 1 px (the pommel first, so the sword stays whole)
const breathe = (f) => shift(nudge(f, 5, 37, 9, 40, 0, 1), 0, 36, 0, 1);
// the plume's top sways a pixel to the right; the cape's hem follows
const sway = (f, dy = 0) => nudge(nudge(f, 20, 1 + dy, 30, 3 + dy, 1, 0), 11, 56, 25, 57, 1, 0);
// the blink: lids down over both eyes
const blink = (f) => put(f, 20, 13, ["SS....ss", "vv....vv"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breathe(BASE), sway(breathe(BASE), 1), sway(BASE), BASE, blink(BASE)] },
};
