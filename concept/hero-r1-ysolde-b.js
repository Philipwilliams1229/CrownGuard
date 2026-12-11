// Hero style round 1 (art/briefs/hero-style.md): Ysolde the Stormcaller, attempt B ("taller").
// Facing us, flat blocks, a few-pixel face, on a grown-up body: head ~30% of the height, a long robe.
// Built as rows of segments [column, pixels] laid on an empty grid with the kit's `put` ("." leaves what is under).
import { put, shift, swap } from "./hero-r1-kit.js";

export const NAME = "Ysolde the Stormcaller, attempt B";
export const NOTE = "A tall, calm sorceress facing us: long white hair framing a small face, a grey capelet with a silver clasp over a long indigo robe split by a silver seam, and a staff taller than she is with the storm crystal in its silver claw; the crystal pulses.";

export const LEGEND = {
  K: "#1e1a2c", // dark gap line (arm / body, under the chin)
  H: "#eef0f8", // hair, white
  h: "#a9b1cc", // hair, shaded side
  S: "#f2d4b6", // skin
  s: "#d4a68a", // skin, shade
  E: "#2a1c2c", // eyes
  R: "#4a46b0", // robe, indigo
  r: "#2c2a6e", // robe, shade
  T: "#d4dcee", // silver trim, claw, clasp
  t: "#8e96b2", // silver, shade
  M: "#7c8298", // mantle, grey
  m: "#565c70", // mantle, shade
  W: "#7a5a3a", // staff wood
  w: "#4e3824", // staff wood, shade
  C: "#9fd8ff", // crystal
  c: "#4f96d0", // crystal, deep
  X: "#ffffff", // crystal core (and the pulse)
  B: "#2e2a48", // boots / legs
  b: "#1c1a30", // boots, shade
};

const W = 40, Hh = 59;
const EMPTY = Array.from({ length: Hh }, () => ".".repeat(W));
// row -> segments
const ROWS = {
  // the crystal in its silver claw
  1: [[30, "CC"]],
  2: [[29, "cXCC"]],
  3: [[27, "T.cXXCC.T"], [14, "HHHHHHH"]],
  4: [[27, "TcCXCCCcT"], [13, "HHHHHHHHH"]],
  5: [[27, "TcCCCCccT"], [11, "HHHHHHHHHHHHh"]],
  6: [[28, "TTcCcccTt"], [10, "HHHHHHHHHHHHHhh"]],
  // the head
  7: [[29, "TTccTt"], [10, "HHHHHHHHHHHHHhh"]],
  8: [[9, "HHHHHHHHhHHHHHhhh"], [30, "Tt"]],
  9: [[9, "HHHHHSSSSSSSHHhhh"]],
  10: [[9, "HHHHSSSSSSSSSHhhh"]],
  11: [[9, "HHHHSSSSSSSSSHhhh"]],
  12: [[9, "HHHHSSSSSSSSSHhhh"]],
  13: [[9, "HHHHEEESSSEESHhhh"]], // the near eye's lash flick; the far eye has none
  14: [[9, "HHHHSEESSSEESHhhh"]],
  15: [[9, "HHHHSSSSSSSSSHhhh"]],
  16: [[9, "HHHHHSSSSSSSHhhhh"]],
  17: [[9, "HHHHHHsSSSsHHhhhh"]],
  18: [[9, "HHHHHHHKsKHHHhhhh"]],
  // the capelet and the hair over it
  19: [[8, "HHHHMMMMTTTMMMMhhhh"]],
  20: [[8, "HHHMMMMMMTMMMMMmhhh"]],
  21: [[7, "HHHMMMMMMRTRMMMMMmhhh"]],
  22: [[7, "HHHMMMMMRRTRRMMMMmhhh"]],
  23: [[7, "HHHmMMMRRRTRRRMMmmhhh"]],
  24: [[7, "HHHTTTTRRRTRRRTTTThhh"]],
  // sleeves, torso, the hand on the staff
  25: [[6, "rRHHKRRRRRRTRRRRRRKHHRr"]],
  26: [[6, "rRhHKRRRRRRTRRRRRRKhHRr"]],
  27: [[6, "rRHHKRRRRRRTRRRRRRKhRRr"]],
  28: [[6, "rRRHKRRRRRRTRRRRRRKRRRTSSSs"]],
  29: [[6, "rRRRKRRRRRRTRRRRRRKRRRTSSSs"]],
  30: [[6, "rRRRKRRRRRRTRRRRRRKrRRrsSSs"]],
  31: [[5, "rrRRRKRRRRRRTRRRRRRKrrr"]],
  32: [[5, "rRRRrKRRRRRRTRRRRRRK"]],
  33: [[5, "TTTTtKTTTTTTCTTTTTTK"]],
  // the free hand, the long skirt
  34: [[6, ".SSs"], [11, "RRRRRRTRRRRrr"]],
  35: [[7, "sSs"], [10, "RRRRRRRTRRRRRrr"]],
  36: [[10, "RRRRRRRTRRRRRrr"]],
  37: [[10, "RRRRRRRTRRRRRrr"]],
  38: [[9, "RRRRRRRRTRRRRRrrr"]],
  39: [[9, "RRRrRRRRTRRRRrRrr"]],
  40: [[9, "RRRrRRRRTRRRRrRrr"]],
  41: [[9, "RRRrRRRRTRRRRrRrr"]],
  42: [[9, "RRRrRRRRTRRRRrRrr"]],
  43: [[9, "RRRrRRRRTRRRRrRrr"]],
  44: [[8, "RRRRrRRRRTRRRRrRrrr"]],
  45: [[8, "RRRRrRRRRTRRRRrRrrr"]],
  46: [[8, "RRRRrRRRRTRRRRrRrrr"]],
  47: [[8, "RRRRrRRRRTRRRRrRrrr"]],
  48: [[8, "RRRRrRRRRTRRRRrRrrr"]],
  49: [[7, "RRRRRrRRRRTRRRRrRRrrr"]],
  50: [[7, "RRRRRrRRRRTRRRRrRRrrr"]],
  51: [[6, "RRRRRRrRRRRTRRRRrRRrrrr"]],
  52: [[6, "RRRRRRrRRRRTRRRRrRRrrrr"]],
  53: [[6, "TTTTTTTTTTTTTTTTTTTtttt"]],
  // legs and boots
  54: [[12, "BBBb"], [19, "BBBb"]],
  55: [[12, "BBBb"], [19, "BBBb"]],
  56: [[12, "BBBb"], [19, "BBBb"]],
  57: [[11, "BBBBb"], [19, "BBBBb"], [30, "TT"]],
  58: [[11, "BBBBb"], [19, "BBBBb"], [30, "Tt"]],
};

let g = EMPTY;
for (let y = 8; y <= 56; y++) g = put(g, 30, y, ["Ww"]); // the staff, under the hand
for (const [y, segs] of Object.entries(ROWS)) for (const [x, s] of segs) g = put(g, x, +y, [s]);
// the robe opens below the belt in a widening V on the grey under-gown, edged in silver
for (let y = 34; y <= 52; y++) {
  const k = Math.floor((y - 34) / 5);
  g = put(g, 16 - k, y, ["T" + "M".repeat(k) + "M" + "M".repeat(k - 1 < 0 ? 0 : k - 1) + (k > 0 ? "m" : "") + "T"]);
}
const BASE = g;

// the breath: head, shoulders and the staff hand down 1 px, the belt stays
const BELT = ROWS[33][0][1];
const breath = (grid) => put(shift(grid, 0, 32, 0, 1), ROWS[33][0][0], 33, [BELT]);
// the blink: eyes shut to one dark row
const blink = (grid) => put(put(grid, 13, 13, ["SSS...SS"]), 13, 14, ["EEE...EE"]);
// the crystal pulse (and the clasp's gem with it)
const pulse = (grid, dy = 0) => put(swap(grid, "c", "C"), 25, 1 + dy, ["X..........X"]);

export const CLIPS = {
  idle: {
    ms: 1600,
    frames: [BASE, breath(BASE), pulse(breath(BASE), 1), blink(BASE), pulse(BASE), BASE],
  },
};
