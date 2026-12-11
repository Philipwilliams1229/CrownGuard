// Hero style round 1 (art/briefs/hero-style.md): Brother Osric, attempt B ("taller").
// Facing us, flat blocks, a few-pixel face, on a grown-up body: the head (bald crown to chin) is ~30% of the height.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";

export const NAME = "Brother Osric, attempt B";
export const NOTE = "A stout, kindly friar facing us on a taller body: bald crown with a ring of grey-brown hair, a brown habit with its cowl bunched on the shoulders, a pale rope belt, a big gold flanged mace held upright clear of his face and a small lit lantern (his name) hanging from the other hand.";
export const LEGEND = {
  K: "#241a1c", // dark gaps: under the chin, arm from body, between the feet, round the lantern
  S: "#e8b48a", // skin
  s: "#c4876a", // skin shadow (far jowl, under the chin, a quiet smile)
  Q: "#f8d8b4", // shine on the bald crown
  r: "#e48a78", // rosy cheeks
  E: "#2a1c2c", // eyes
  h: "#8a7460", // hair, the tonsure's ring (grey-brown)
  H: "#5c4a3e", // hair shadow and brows
  B: "#8a522e", // habit
  b: "#5c3420", // habit shadow (far side, folds, cowl's underside, hem)
  R: "#ece2c6", // rope belt
  c: "#b4a684", // rope shadow and knots
  W: "#7a4e28", // mace shaft wood, sandal straps
  w: "#4c2e18", // wood shadow, sandal soles
  G: "#f0c850", // gold mace head and pommel
  g: "#b4862c", // gold shadow
  Y: "#fff0a8", // gold light
  N: "#b88a3a", // lantern brass
  n: "#7a5a24", // lantern brass shadow
  L: "#ffd870", // lantern glass, lit
  l: "#f0a850", // lantern glass, dimmer (the flicker)
  F: "#fffbe0", // the lantern's flame core
};

const BASE = [
  "..........................................",
  "..........................................",
  "..........................................",
  "..................SSSSSSSS................",
  "................SSQQSSSSSSSS..............",
  "...............SSQSSSSSSSSSSS.............",
  "......YG......SSSSSSSSSSSSSSSS............",
  ".....GYGg.....ShhhhhhhhhhhHHHS............",
  "...GGGYGggg...hHHHhSSSSSShhhhH............",
  "..GGGGYGgggg..HhhSSSSSSSSSHhhH............",
  "...GGGYGggg...HhhSHHSSSSHHShhH............",
  "..GGGGYGgggg..HhhSSSSSSSSSShsH............",
  "...GGGYGggg...HhhSEESSSSEEShsH............",
  ".....GYGg.....sSSSEESSSSEESSss............",
  ".....KGgK.....sSSSSSSSSSSSSSss............",
  "....GGGggg....KSrrSSSSSSSSrrsK............",
  "......Ww.......SSSSSssssSSSSs.............",
  "......Ww........SSSSSSSSSSsss.............",
  "......Ww......BBBSSSSSSSsssBBB............",
  "......Ww....BBBBKKKSsssssKKKBBBB..........",
  "......Ww...BBBBBBKKKKKKKKKKBBBbbb.........",
  "......Ww...bbBBBBBbbbbbbbbBBbbbbb.........",
  "......Ww.BBBBbbbbbbbbbbbbbbbbbbBBbb.......",
  "......Ww.BBBBBBBBBBBBBBBBBBBbbbBBbb.......",
  "......Ww.bBBBBBBBBBBBBBBBBBBbbbBBbb.......",
  "......Ww.bBBBKBBBBBBBBBBBBBBbbKBBbb.......",
  "......Ww.bBBBKBBBBBBBBBBBBBBbbKBBbb.......",
  "......Ww.bBBBKBBBBBBBBBBBBBBbbKBBbb.......",
  "......Ww.bBBBKBBBBBBBBBBBBBBbbKBBbb.......",
  ".....BBBBBBBBKBBBBBBBBBBBBBBbbKbbbbb......",
  "....KSSSsKBBBBBBBBBBBBBBBBBBbbbbbbbb......",
  "....KSSSsKbbbBBBBBBBBBBBBBBBbbbSSSS.......",
  "....KSSSSK..BBBBbbbbbbbbbbbbbbbssss.......",
  "....KssssK..RRRRRRRRRccRRRRRRRbbN.........",
  "......Ww....ccccccccRRRRccccccbNnN........",
  "......Ww....BBBBBBBBBRbRBBBBbKNNNNN.......",
  "......Ww....BBBBBBBBBRbRBBBBbKNLLLN.......",
  "......Ww....BBBBBBBBBRbRBBBBbKNLFLN.......",
  "......Ww....BBBBBBBBBRbRBBBBbKNLLLN.......",
  ".....GGGg..BBBBBBbBBBcbRBBbBBKNNNNN.......",
  "......gg...BBBBBBbBBBRbcBBbBBbbnnn........",
  "...........BBBBBBbBBBRbRBBbBBbKKKKK.......",
  "...........BBBBBBbBBBRbRBBbBBbbbb.........",
  "...........BBBBBBbBBBRbRBBbBBbbbb.........",
  "...........BBBBBBbBBBcbRBBbBBbbbb.........",
  "...........BBBBBBbBBBBBcBBbBBbbbb.........",
  "...........BBBBBbbBBBBBBBBbbBbbbb.........",
  "...........BBBBBbbBBBBBBBBbbBbbbb.........",
  "...........BBBBBbbBBBBBBBBbbBbbbb.........",
  "..........BBBBBBbbBBBBBBBBbbBBbbbb........",
  "..........BBBBBBbbBBBBBBBBbbBBbbbb........",
  "..........BBBBBBbbBBBBBBBBbbBBbbbb........",
  "..........BBBBBBbbBBBBBBBBbbBBbbbb........",
  "..........bbbbbbbbbbbbbbbbbbbbbbbb........",
  "...............SSSSKKKKKKSSSS.............",
  "..............WWWWWW....WWWWWW............",
  "..............SSSSSs....SSSSSs............",
  "..............wwwwww....wwwwww............",
];

// the idle: a breath (everything above the belt down 1 px; the mace fist and the lantern go with the hands),
// a blink, and the lantern flickering (its glass dims a step)
const WAIST = 31;
const breathe = (g) => {
  let d = nudge(g, 30, 31, 35, 41, 0, 1);                 // the left hand and the lantern hanging from it
  d = nudge(d, 4, 32, 9, 33, 0, 1);                       // the lower half of the mace fist
  return shift(d, 0, WAIST, 0, 1);
};
const blink = (g) => g.map((r, y) => (y === 12 ? r.replace(/E/g, "S") : r));
const flicker = (g) => swap(g, "L", "l");

const DOWN = breathe(BASE);
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, flicker(BASE), DOWN, flicker(DOWN), blink(BASE), BASE] },
};
