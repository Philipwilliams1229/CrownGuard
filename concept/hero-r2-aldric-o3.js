// Hero style round 2 (art/briefs/hero-style.md, "O1, O2 and O3"): Sir Aldric the Steadfast, attempt O3,
// "the detailed RPG style". About three heads tall, turned three-quarters to the right (his sword side, the near
// side, on our left and lit by the sun), the longsword held upright and ready at his side, the kite shield on the
// far arm before his body, a foot forward. Today's shading carried over: one sun from the upper left, each material
// on today's ramp (lit top, body tone, shaded right / underside, a bright shine on steel) with a dark TINTED line.
// The drawing exists ONCE, as parts laid on an empty grid in depth order.
import { put, shift, nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, attempt O3";
export const NOTE = "Detailed RPG style: three heads tall, turned three-quarters toward his shield side with a foot forward, longsword upright and ready at his side, open face with blue eyes under the gold brow band. Today's steel, red and gold ramps lit from the upper left, with a dark tinted line all round.";

export const LEGEND = {
  // steel plate (today's #98a2b6 ramp): line, deep shade, shade, body, lit, shine
  o: "#262a3e", n: "#4e5672", m: "#737d98", M: "#9ea8bd", L: "#c6cedc", W: "#f4f7fb",
  // blade (today's paler steel): body, shade
  B: "#dde3ec", d: "#a4aec4",
  // mail coif: body, shade
  c: "#7a8298", k: "#4c5368",
  // gold trim (today's #d8b34a): line, shade, body, lit, shine
  h: "#4a2e10", g: "#9e7024", G: "#d8b34a", Y: "#f4d672", w: "#fff4c4",
  // red cloth (today's #b03440 / #7e2434): line, deep, shade, body, lit
  u: "#3c0f1e", q: "#6e1c30", r: "#9a2a3c", R: "#c03a48", P: "#e2625e",
  // skin (today's #e8b990): line, shade, mid, body, lit
  v: "#5c2c24", t: "#bc7a5e", s: "#dca07e", S: "#f2c4a0", F: "#fde2c6",
  // hair (the lock under the brow band): shade, body
  a: "#5a3c24", A: "#8a6440",
  // eyes: lid / lash, pupil, iris, white; brows, mouth, blush
  E: "#241826", I: "#1c2848", i: "#4a74ae", e: "#f6f2ec", b: "#5a3420", x: "#a24c48", y: "#eca08c",
  // leather (belt, grip): line, shade, body, lit
  z: "#22130c", l: "#4a2c1a", j: "#6e4a30", J: "#94683f",
};

const GW = 47, GH = 62;
const EMPTY = Array.from({ length: GH }, () => ".".repeat(GW));

// ---- the cape, behind all: x 8, rows 23..57; it hangs from the shoulders and swings out behind him (our left) ----
const CAPE = [
  "......uuuuuuuuuuuuuuuuuu..",
  ".....uPRRRrrrrrrrrrrrrqqu.",
  ".....uPRRrrrrrrrrrrrrqqqu.",
  "....uPRRRrqrrrrrrrrrrqqqu.",
  "....uPRRrrqrrrrrrrrrqqqqu.",
  "....uPRRrrqRrrrrrrrrqqqqu.",
  "...uPRRrrqRRrrrrrrrrqqqqu.",
  "...uPRRrqqRRrrrrrrrqqqqqu.",
  "...uPRrrqRRRrrrrrrrqqqqqu.",
  "...uPRrrqRRrrqrrrrrqqqqqu.",
  "..uPRRrqqRRrrqrrrrqqqqqqu.",
  "..uPRRrqRRRrrqrrrrqqqqqqu.",
  "..uPRrrqRRrrqqrrrrqqqqqqu.",
  "..uPRrqqRRrrqRrrrqqqqqqqu.",
  ".uPRRrqRRRrrqRrrrqqqqqqqu.",
  ".uPRRrqRRrrqqRrrrqqqqqqqu.",
  ".uPRrrqRRrrqRRrrqqqqqqqqu.",
  ".uPRrqqRRrrqRRrrqqqqqqqqu.",
  ".uPRrqRRRrqqRrrrqqqqqqqqu.",
  "uPRRrqRRrrqRRrrqqqqqqqqqu.",
  "uPRRrqRRrrqRRrrqqqqqqqqqu.",
  "uPRrrqRRrqqRrrrqqqqqqqqqu.",
  "uPRrqqRRrqRRrrqqqqqqqqqqu.",
  "uPRrqRRRrqRRrrqqqqqqqqqqu.",
  "uPRrqRRrqqRrrrqqqqqqqqqqu.",
  "uPRrqRRrqRRrrqqqqqqqqqqqu.",
  "uPRrqRRrqRRrrqqqqqqqqqqqu.",
  "uPrrqRrrqRrrqqqqqqqqqqqqu.",
  "uPrqqRrqqRrrqqqqqqqqqqqqu.",
  "uPrqRRrqRRrrqqqqqqqqqqqqu.",
  "uPrqRrrqRrrqqqqqqqqqqqqqu.",
  "urrqRrqqRrqqqqqqqqqqqqqqu.",
  "urqqRrquRrqqqqqqqquqqqqu..",
  "uqquuqquuqqqquuuuu.uuqqu..",
  ".uu..uu..uuuu.......uuu...",
];

// ---- the far pauldron (behind the chest): x 30, rows 23..28 ----
const FAR_PAULDRON = [
  "..ooooo..",
  ".oLMMmno.",
  "oLMMmmnno",
  "hYGGggggh",
  "oMMmmnnno",
  ".ooooooo.",
];

// ---- the legs: x 14, rows 47..61; the near leg (ours left) a step forward, the far one behind the shield ----
const LEGS = [
  ".....oLMMmno..oMmmnno",
  ".....oLMMmno..oMmmnno",
  ".....oLMMmmo..oMmmnno",
  "....hYwYGggh..hGggggh",
  "....hGwGgggh..hGgggh",
  ".....oLWMmno..oMmmnno",
  ".....oLWMmno..oMmmnno",
  ".....oLWMmno..oMmmnno",
  ".....oLWMmno..oMmmnno",
  ".....oLMMmno..oMmmnno",
  "....oLLMMmmno.oMMmmnno",
  "....hYGGgggh..oMMMmmnnoo",
  "..ooLWLMMmmno.oMMmmmnnnno",
  ".oLWLMMMmmmno.ooooooooooo",
  ".ooooooooooo",
];

// ---- the empty scabbard at his near hip: x 14, rows 38..48 ----
const SCABBARD = [
  "......zJlz",
  "......zJlz",
  ".....zJlz",
  ".....zJlz",
  ".....zJlz",
  "....zJlz",
  "....zJlz",
  "....zJlz",
  "...hYgh",
  "...hGgh",
  "....h",
];

// ---- the torso: x 17, rows 24..46 (gorget, breastplate, surcoat with the gold crown, belt, surcoat skirt) ----
const TORSO = [
  ".....oLLMMMMMmmmno..",
  "....hYwYYGGGGGgggh..",
  "...oLWWLMMMMMMmmmno.",
  "..oLWWLMMMMMMLnmmnno",
  "..oLWLMMMMMMMLnmmnno",
  "..oLLMMMMMMMMLnmmnno",
  "..hYwYYGGGGGGGGGgggh",
  "..uPRRRRRRRRRRrrrqqu",
  "..uPRRRRRYRYRYrrqqqu",
  "..uPRRRRRYYYYYrrqqqu",
  "..uPRRRRRGGGGgrrqqqu",
  "..uPRRRRRRRRRrrrqqqu",
  "..zJJjjjjjhYwGhjjllz",
  "..zjjlllllhGgghllllz",
  "..uPRRRRRRrRRRrrrqqu..",
  "..uPRRRRRrRRRRrrqqqu..",
  ".uPRRRRRrRRRRrrrqqqqu.",
  ".uPRRRRrRRRRrrrqqqqqu.",
  ".uPRRRRrRRRrrqrqqqqqu.",
  "uPRRRRrRRRRrrqrqqqqqqu",
  "uPRRRrRRRRrrqrrqqqqqqu",
  "hYwYYGGGGGGGGGGgggggh.",
  ".hhhhhhhhhhhhhhhhhhh..",
];

// ---- the kite shield on the far arm, before the body: x 29, rows 27..49 ----
const SHIELD = [
  "...hhhhhhhhhh...",
  "..hYYwYYGGGGgh..",
  ".hYGPPPPRRRrqgh.",
  "hwGPPPRRRRRrqqgh",
  "hYGPPRRRRRrrqqgh",
  "hYGPRRRYRYRYqqgh",
  "hYGPRRRYYYYYqqgh",
  "hYGPRRRGGGGgqqgh",
  "hwGPRRRRRRrrqqgh",
  "hYGPRRRRRrrrqqgh",
  "hYGPRRRRRrrqqqgh",
  ".hYGPRRRRrrqqgh.",
  ".hwGPRRRrrqqqgh.",
  ".hYGRRRRrrqqqgh.",
  "..hYGRRRRrrqgh..",
  "..hYGRRRRrqqgh..",
  "...hYGRRrrqgh...",
  "...hYGRRrqqgh...",
  "....hYGRrqgh....",
  "....hYGrrqgh....",
  ".....hYGqgh.....",
  "......hGgh......",
  ".......hh.......",
];

// ---- the plume: x 16, rows 2..11; it rises from the crest socket and streams back over the near side ----
const PLUME = [
  "......uuuuu...",
  "....uuPPPRRu..",
  "..uuPPRRRRrqu.",
  ".uPPRRRrrrrqqu",
  "uPRRRrrqqqq...",
  "uPRrrqquu.....",
  "uRrqqu........",
  "uRrqu.........",
  ".uqqu.........",
  "..uu..........",
];

// ---- the helm and face: x 17, rows 6..23 (domed helm, gold brow band, open face turned right, mail coif) ----
const HELM = [
  ".......oooooooo.......",
  ".....ooLWWLMMMMoo.....",
  "...ooLWWLLMMMMMmnoo...",
  "..oLWWLMMMMMMMMmmnno..",
  "..oLLMMMMMMMMMmmmnno..",
  "..hYwYYGGGGGGGGGGgggh.",
  "..hGGGGGGGGGGGGGgggh..",
  "..oLMMmv" + "aAAasttttt" + "vo..",
  "..oLMMmv" + "abbbSsbbst" + "vo..",
  "..oLMMmv" + "aFSSSsSsst" + "vo..",
  "..oLMMmv" + "FEEESsEEst" + "vo..",
  "..oLMMmv" + "SeiISseIst" + "vo..",
  "..oLMMmv" + "SeIISsiIst" + "vo..",
  "..oLMMmv" + "SyySStsyst" + "vo..",
  "...oMMmv" + "SSSsxxsstt" + "vo..",
  "...oMmmv" + "tssssttttv" + "o...",
  "...oomcckvvvvvvvvkco...",
  "....okcccccckkkkko....",
];
const SOCKET = ["hYh", "hGh"];

// ---- the sword arm: x 6, rows 22..33 (pauldron of two lames, rerebrace, gold elbow cop, forearm) ----
const ARM = [
  "........oooooo....",
  "......ooLWWLMoo...",
  ".....oLWWLLMMMmo..",
  "....oLWWLMMMMMmmo.",
  "....oLWLMMMMMmmno.",
  "....hYwYYGGGGgggh.",
  "....oLLMMMMmmmnno.",
  "....hYYGGGGggggh..",
  ".....oLMMMmmno....",
  ".....oLMMmmmno....",
  ".....hYGGgggh.....",
  "....oLMMmmno......",
];

// ---- the longsword, upright and ready: x 2, rows 8..41 (blade, gold crossguard, grip, pommel) ----
const SWORD = [
  "....o...",
  "...oWo..",
  "...oWBo.",
  "...oWBdo",
  ...Array(20).fill("...oWBdo"),
  "hYwYYGGGggh",
  ".hgggggggh.",
  "...oWBdo",
  "...oWBdo",
  "...oWBdo",
  "...oWBdo",
  "...zjJlz",
  "...hYwGh",
  "...hGggh",
  "....hhh",
];
// ---- the gauntlet round the grip: x 4, rows 34..37 ----
const FIST = [
  ".oLWWMMmno",
  "oLWMMMmmno",
  "oLMMmmmnno",
  ".oonnnnoo.",
];

let g = EMPTY;
g = put(g, 8, 23, CAPE);
g = put(g, 30, 23, FAR_PAULDRON);
g = put(g, 14, 47, LEGS);
g = put(g, 17, 24, TORSO);
g = put(g, 14, 38, SCABBARD);
g = put(g, 29, 27, SHIELD);
g = put(g, 16, 2, PLUME);
g = put(g, 17, 6, HELM);
g = put(g, 27, 6, SOCKET);
g = put(g, 6, 22, ARM);
g = put(g, 2, 8, SWORD);
g = put(g, 4, 34, FIST);
const BASE = g;

// the breath: everything above the belt's foot down 1 px (the grip and pommel with it, so the sword stays whole)
const breathe = (f) => shift(nudge(f, 4, 38, 11, 41, 0, 1), 0, 37, 0, 1);
// the plume's trailing end and the cape's hem stir a pixel to the left
const sway = (f, dy = 0) => nudge(nudge(f, 15, 8 + dy, 19, 11 + dy, -1, 0), 8, 55, 25, 57, -1, 0);
// the blink: the lids come down over both eyes
const blink = (f, dy = 0) => put(f, 26, 17 + dy, ["sss..ss", "EEE..EE"]);

export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, breathe(BASE), sway(breathe(BASE), 1), sway(BASE), BASE, blink(BASE)] },
};
