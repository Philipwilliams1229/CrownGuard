// Hero style round 1 (art/briefs/hero-style.md): Ysolde the Stormcaller, attempt A ("straight").
// The reference's recipe: facing us, head ~40% of the height, short wide body, flat fills with one shadow tone,
// near-black only where shapes meet. Built from parts (build()) so the drawing exists once; the idle frames only
// change the breath (everything above the waist down 1 px), the blink, the crystal's pulse and the hair tips.
import { put } from "./hero-r1-kit.js";

export const NAME = "Ysolde the Stormcaller, attempt A";
export const NOTE = "Big white hair framing a small face, a grey mantle over a short indigo robe with silver trim, and a tall staff on her left whose silver claw holds the pale-blue crystal, which pulses.";

export const LEGEND = {
  K: "#1a1626", // dark gaps: under the chin, between arm and body
  // hair
  H: "#e8ecf6", // white hair
  h: "#a9afca", // hair shadow (far side, part line)
  b: "#8c90aa", // brows, the closed lid
  // skin
  S: "#f0d0b0", // skin
  s: "#cf9e84", // skin shadow (jaw, chin)
  p: "#e8a6a0", // cheek blush
  E: "#221a30", // eyes
  // mantle
  M: "#7a8096", // grey mantle
  m: "#525669", // mantle underside
  // robe
  R: "#4644a8", // indigo robe
  r: "#2c2a6c", // robe shadow (far side, hem)
  // silver
  T: "#d6deef", // silver trim, clasp, claw
  t: "#8f97b6", // silver shadow
  // staff
  W: "#7a5a3c", // wood, lit side
  w: "#4a3422", // wood, dark side
  // crystal
  C: "#bfe8ff", // crystal
  c: "#ffffff", // crystal core
  D: "#5ea6dc", // crystal edge
  X: "#e6f8ff", // crystal on the pulse
  G: "#7cc8f4", // the pulse's glow
  // boots
  O: "#2e2c46", // boots
  o: "#1c1b2c", // soles
};

const W = 38, H = 51; // feet on row 50
const EMPTY = Array.from({ length: H }, () => ".".repeat(W));

// the head, laid at x 6; y is its top (row 1)
const HEAD = [
  "......HHHHHHHh......",
  "....HHHHHHHHHHhh....",
  "...HHHHHHHHHHHHHh...",
  "..HHHHHHHhHHHHHHhh..",
  "..HHHHHHHhhHHHHHhh..",
  ".HHHHHHHhhHHHHHHHhh.",
  ".HHHHHhhSSSSHHHHHhh.",
  "HHHHhSSSSSSSSSHHHhhh",
  "HHhhSSbbSSSSSbbShHhh",
  "HHhhSSSSSSSSSSSShHhh",
  "HHHhSSEESSSSEESShHhh",
  "HHHhSSEESSSSEESShHhh",
  "HHhhSpSSSSSSSSpShHhh",
  "HHhhSSSSSSSSSSSShHhh",
  "HHhhSSSSSSSSSSSShHhh",
  "HHHHsSSSSSSSSSsHHhhh",
  "HHHhHsSSSSSSSSsHhhhh",
  "HHhHHHssssssssHHhhhh",
  "HHhHHHHHKSSKHHHhHhhh",
];
// the eyes are HEAD rows 10 and 11
const blinkHead = HEAD.map((r, i) => (i === 10 ? r.replace(/E/g, "S") : i === 11 ? r.replace(/E/g, "b") : r));

// long hair hanging over the mantle, either side (tips sway in `tips`)
const HAIR_L = ["HHhHH", "HHhHH", "HHhHh", "HhHHh", ".hHHh", ".HHHh", ".HHhh", ".HHhh", "..Hhh", "..Hh.", "..hh."];
const HAIR_R = ["HHHhh", "HHHhh", "HHhhh", "HHhhh", "Hhhh.", "Hhhh.", "Hhhh.", "hhhh.", "hhh..", ".hh..", ".hh.."];

const MANTLE = [ // x 3, y 20: over the shoulders, wider than the hair, open at the front over the robe
  "......MMMMTTTTTTMMMM......",
  "...MMMMMMMTRRRRTMMMMMMmm..",
  ".MMMMMMMMMMTRRTMMMMMMMmmm.",
  "MMMMMMMMMMMTTTTMMMMMMMmmmm",
  "MMMMMMMMMMMRRRRMMMMMMmmmmm",
  "mMMMMMMMMMRRRRRRMMMMMmmmmm",
  ".mmmmMMMMRRRRRRRRMMMmmmmm.",
  ".....mmMRRRRRRRRRRMmm.....",
];
const ROBE_TOP = "...RRRRRRRRRRRRRRRrrr...", ROBE_MID = "..RRRRRRRRRRRRRRRRRrrr..";
const ROBE_LOW = ".RRRRRRrRRRRRRRrRRRRrrr.", ROBE_HEM = "RRRRRRrRRRRRRRRrRRRRRrrr";
const ROBE = [ // x 4, y 27..47 (the silver belt is row 30)
  ROBE_TOP, ROBE_TOP, ROBE_TOP,
  "...TTTTTTTTTTTTTTTttt...",
  ROBE_TOP, ROBE_MID, ROBE_MID, ROBE_MID, ROBE_MID, ROBE_MID,
  ROBE_LOW, ROBE_LOW, ROBE_LOW, ROBE_LOW, ROBE_LOW, ROBE_LOW, ROBE_LOW,
  ROBE_HEM, ROBE_HEM,
  "TTTTTTTTTTTTTTTTTTTTTttt",
  ".rrrrrrrrrrrrrrrrrrrrrr.",
];
const SASH = ["Tt", "Tt", "Tt", "tt", "T."]; // the belt's tail, x 18, y 31 (off the middle)
const FEET = [ // x 4, y 48
  ".......OOO....OOO.......",
  "......OOOO....OOOO......",
  "......oooo....oooo......",
];
const ARM_R = [ // her right arm hanging, x 3, y 25
  ".RRR.", ".RRR.", "RRRRK", "RRRRK", "RRRRK", "RRRRK", "RRRRK", "RRRrK", "TTTTK", ".SSs.", ".Sss.",
];
const ARM_L = [ // her left arm out to the staff, x 24, y 26
  "rrr...", "Krrrr.", "KrrrTt", "KrrrTt", "KrrrTt", ".Krr..",
];
const HAND = ["SSS", "SSS", "sss"]; // x 30, y 28, over the staff
const CRYSTAL = [ // x 27, y 1
  "...DD...",
  "..DCCD..",
  ".DCcCCD.",
  "DCccCCCD",
  "DCcCCCCD",
  ".DCCCCD.",
  "T.DCCD.T",
  "Tt.DD.tT",
  ".TttttT.",
  "..TTtt..",
  "...Tt...",
];
const GLOW = [ // laid round the crystal on the pulse, x 26, y 1
  "..G....G..",
  "..........",
  "G........G",
  "..........",
  "G........G",
  "..........",
  ".G......G.",
];

const build = ({ dy = 0, blink = false, pulse = false, tips = 0 } = {}) => {
  let g = EMPTY;
  // the staff stands still; the body breathes round it
  const staff = []; for (let y = 12; y <= 48; y++) staff.push("Ww"); staff.push("tt", "tt");
  g = put(g, 30, 12, staff);
  g = put(g, 27, 1, pulse ? CRYSTAL.map((r) => r.replace(/C/g, "X")) : CRYSTAL);
  if (pulse) g = put(g, 26, 1, GLOW);
  // below the waist (fixed)
  g = put(g, 4, 31, ROBE.slice(4));
  g = put(g, 4, 48, FEET);
  g = put(g, 18, 31, SASH);
  // above the waist (row 30 and up move with the breath)
  g = put(g, 4, 27 + dy, ROBE.slice(0, 4));
  g = put(g, 3, 25 + dy, ARM_R);
  g = put(g, 24, 26 + dy, ARM_L);
  g = put(g, 3, 20 + dy, MANTLE);
  g = put(g, 5, 19 + dy, HAIR_L.map((r, i) => (i >= 8 && tips ? ("." + r).slice(0, 5) : r)));
  g = put(g, 21, 19 + dy, HAIR_R.map((r, i) => (i >= 8 && tips ? ("." + r).slice(0, 5) : r)));
  g = put(g, 6, 1 + dy, blink ? blinkHead : HEAD);
  g = put(g, 30, 28 + dy, HAND);
  return g;
};

const BASE = build();
export const CLIPS = {
  idle: {
    ms: 1600,
    frames: [
      BASE,
      build({ dy: 1 }),
      build({ dy: 1, pulse: true, tips: 1 }),
      build({ pulse: true, tips: 1 }),
      build(),
      build({ blink: true }),
    ],
  },
};
