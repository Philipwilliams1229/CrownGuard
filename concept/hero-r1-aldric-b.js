// Hero style round 1 (art/briefs/hero-style.md), Sir Aldric, attempt B "taller":
// the reference's way of drawing (facing us, flat fills with one shadow tone, a few-pixel face, chunky gear)
// on a grown-up body: the head (plume to chin) about 30% of the height, a long torso and long legs.
// Built from hand-pixelled pieces laid with put(): cape behind, legs, skirt, upper body, head, sword, shield.
import { put, swap } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, attempt B";
export const NOTE = "A tall knight facing us: red plume, open steel helm with a gold brow band and a clean-shaven face, red surcoat over steel plate, red cape, a longsword held upright in front of the shoulder and a red-and-gold kite shield. Flat colour blocks, one shadow tone each, dark gaps only where shapes meet.";

export const LEGEND = {
  // steel
  W: "#e6eaf2", // shine / blade's lit face
  M: "#a4aec2", // plate
  m: "#68708a", // plate's shadow side, mail coif
  // gold
  G: "#e8b838", // trim, brow band, cross, guard
  g: "#a8741c", // gold in shadow
  // red cloth (surcoat, cape, plume, shield field)
  R: "#cc2e3c",
  r: "#7c1c2c",
  // skin and face
  S: "#eebc90",
  s: "#c48660", // chin shadow, closed eyelid
  H: "#5a3824", // brows
  E: "#1e1620", // eyes
  // leather and the dark gap
  L: "#5e3a24", // belt, grip
  K: "#1a141c", // dark line where shapes meet
};

const W = 34, H = 57; // figure rows 1..56 (56 px), feet on row 56
const BLANK = Array.from({ length: H }, () => ".".repeat(W));

// the cape, behind everything (rows 18..50): bright edges, the dark underside between
const CAPE = [
  ...Array(8).fill("..RRrrrrrrrrrrrrrrrrRR.."),
  ...Array(10).fill(".RRrrrrrrrrrrrrrrrrrrRR."),
  ...Array(14).fill("RRRrrrrrrrrrrrrrrrrrrRRR"),
  "RR.RRr.rrrrrrrrrr.rRR.RR",
];

// the head (rows 1..17): plume, domed helm, gold brow band, the open face in the mail coif
const HEAD = [
  "......RRRr......",
  ".....RRRRRrr....",
  "....RRRRRRRrr...",
  ".....MMGGMRRrr..",
  "...MMMMMMMMMRrr.",
  "..WMMMMMMMMMmmRr",
  "..WMMMMMMMMMMm.r",
  "..MMMMMMMMMMMm..",
  "..MMMMMMMMMMmm..",
  "..GGGGGGGGGGgg..",
  "..mmSSSSSSSSmm..",
  "..mmHHSSSHHSmm..",
  "..mmSESSSSESmm..",
  "..mmSESSSSESmm..",
  "..mmsSSSSSSsmm..",
  "...mmsSSSSsmm...",
  "....mmmmmmmm....",
];
// the plume's tail lifted a pixel and blown back (rows 1..7 of HEAD; "_" clears)
const PLUME_SWAY = [
  "......RRRrr.....",
  ".....RRRRRRrr...",
  "....RRRRRRRRrr..",
  ".....MMGGMRRRrr.",
  "...MMMMMMMMMRRrr",
  "..WMMMMMMMMMmmR_",
  "..WMMMMMMMMMMm._",
];

// shoulders, arms, surcoat chest and belt (rows 17..30); the shield covers its right side
const UPPER = [
  "...WMMMMMmmmmmmmmMMMMm..",
  "..WMMMMMMKMMMMMMKMMMMMm.",
  ".WMMMMMMGGGGGGGgKMMMMMMm",
  ".MMMMMMmKRRRRRRrKMMMMMMm",
  ".GGGGGGgKRRRRRRrKGGGGGGg",
  ".MMMmKMKRRRRRRRrKmK.....",
  ".MMMmKMKRRRRRRRrKmK.....",
  ".MMMmKMKRRRRRRRrKmK.....",
  ".GGGgKMKRRRRRRRrKmK.....",
  ".MMMmKMKRRRRRRRrKmK.....",
  ".MMMmKMKRRRRRRRrKmK.....",
  ".MMMmKMKRRRRRRRrKmK.....",
  "......MKRRRRRRRrKm......",
  "......LLLLLGGLLLLL......",
];
// the surcoat's skirt (rows 31..37)
const SKIRT = [
  ".....MMKRRRRRRRrKMm.....",
  ".....MMKRRRRRRRrKMm.....",
  ".....MMKRRRRRRRrKMm.....",
  "....MMMKRRRRRRRrKMMm....",
  "....MMMKRRRRRrrrKMMm....",
  "....mmmKRRRRRrrrKmmm....",
  "........GGGGGGgg........",
];
// the legs, feet apart (rows 38..56)
const LEGS = [
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".GGGGg..GGGGg.",
  ".MWWMm..MWWMm.",
  ".MWMMm..MWMMm.",
  ".MWMMm..MWMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  ".MMMMm..MMMMm.",
  "mMMMMm..MMMMMm",
  "MMMMMm..MMMMMm",
  "MMMMmm..MMMMmm",
  "mmmmmm..mmmmmm",
];
// the longsword held upright in the right fist, in front of the shoulder (rows 6..33)
const SWORD = [
  "....W....",
  ...Array(10).fill("....WM..."),
  ...Array(5).fill("....WMK.."),
  ...Array(6).fill("....WM..."),
  ".GGGGGGGg",
  "..WMMMm..",
  "..MMMMm..",
  "..mmmmm..",
  "....LL...",
  "....GG...",
];
// the kite shield on the left arm (rows 20..42): gold rim, a gold cross, the right half in shadow
const SHIELD = [
  ".GGGGGGGGGGg.",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GGGGGGGGGGGgg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  "GRRRRRGrrrrrg",
  ".GRRRRGrrrrg.",
  ".GRRRRGrrrrg.",
  ".GRRRRGrrrrg.",
  "..GRRRGrrrg..",
  "..GRRRGrrrg..",
  "...GRRGrrg...",
  "...GRRGrrg...",
  "....GRGrg....",
  ".....GGg.....",
  "......g......",
];

// one frame: b = breath (everything above the waist down 1), plume = sway, blink
const frame = ({ b = 0, plume = false, blink = false } = {}) => {
  let g = BLANK;
  g = put(g, 3, 18, CAPE);
  g = put(g, 8, 38, LEGS);
  g = put(g, 3, 31, SKIRT);
  g = put(g, 3, 17 + b, UPPER);
  g = put(g, 7, 1 + b, HEAD);
  if (plume) g = put(g, 7, 1 + b, PLUME_SWAY);
  g = put(g, 1, 6 + b, SWORD);
  g = put(g, 19, 20 + b, SHIELD);
  if (blink) g = swap(g, "E", "s");
  return g;
};

const BASE = frame();
export const CLIPS = {
  idle: {
    ms: 1800,
    frames: [
      BASE,
      frame({ b: 1 }),
      frame({ b: 1, plume: true }),
      frame({ plume: true }),
      frame({ blink: true }),
      BASE,
    ],
  },
};
