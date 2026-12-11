// Round 5, step 3 (art/briefs/hero-style.md, "Round 5", four directions): Captain Hale from BEHIND, facing UP the screen.
// A projection of the round 5 base (concept/hero-r5-hale-base.js), not a new design: the same parts at the same rows,
// laid at the front's columns mirrored (x -> 51 - x), so every height, the head and the stance match the front, and
// each part is RE-SHADED for the one sun upper left (lit on the left of every run, shaded on the right).
// The turn: in front he looks down and to our left and we see his left flank; from behind he looks up and to our left
// and we still see his left flank. So his LEFT side is near and on screen left (the big pauldron, the fist on the hip,
// the cloak's long side), his RIGHT side is far and on screen right (the small pauldron tucked behind the helmet, the
// halberd). The halberd stays in his RIGHT hand: it crossed from screen left (front) to screen right, grounded and
// plumb, the crescent blade still facing outward (now our right), the back hook toward his body, the tassel between.
// What a back shows: the sallet's dome and its flared tail over the mail at the nape, the red crest as a ridge down the
// back of the dome streaming past the nape, the drooping tip of the grey moustache past the helmet's left edge (no
// face), the navy cloak over the whole back with its folds and a red lining turned at the near edge, the far
// forearm reaching out from behind the body to the haft, the near elbow out and the plain fist on the hip, the cloak parted behind the
// near leg (the front's parting) over the tabard's gold hem and the back of the leg, the heels.
// Hidden by drawing (never deleted): the far elbow and upper arm under the cloak, the legs and the tabard under the cloak.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, round 5, back view";
export const NOTE = "Hale seen from behind, facing up the screen with the front's slight turn: the near shoulder and the fist on the hip on our left, the halberd in his right hand on our right, grounded, its blade facing out. The crest runs down the back of the sallet and over the nape; a sliver of cheek and his moustache tip show past the helmet. In the idle he breathes, the cloak's hem swings and the tassel stirs, and as in the front's glance he turns his head a hair further away (the cheek goes).";
export const LEGEND = {   // the round 5 base's legend, unchanged (no new letters)
  A: "#2c3048", B: "#5a627e", C: "#7a8296", D: "#98a2b6", E: "#c4ccdc", Z: "#f4f7fc",
  t: "#6c7488",
  n: "#121a38", o: "#1c2a52", p: "#24386a", q: "#2e4a8a", r: "#4268b4", s: "#6a94d8",
  d: "#4e1420", c: "#74202c",
  R: "#4c0e1a", S: "#8a2630", T: "#c8383a", U: "#ea5c48", V: "#fa9070",
  h: "#6a3a2c", i: "#b87c5c", j: "#e2b08a", k: "#f6d2ae", e: "#2a1c2c", x: "#f6f4ee",
  f: "#56545a", g: "#8a8884", m: "#b0aca4", y: "#d8d4cc", Y: "#fbfaf4",
  O: "#6c4c10", P: "#b48a24", G: "#e0b84a", H: "#fff2a4",
  W: "#38220f", X: "#5c3c22", I: "#7a5232", l: "#aa7c4a",
  L: "#26160e", M: "#422a1a", N: "#5a3c28", Q: "#84603c",
};
const GW = 52, GH = 62, LEGS = 3, KNEE = 53;   // the base's grid and its longer-legs step (all coordinates below are GRID)
// ---------------- the parts ----------------
const HALBERD_HEAD = [   // at (31, 4): the front's head mirrored (blade to our right, hook toward his body), lit from the left
  "......AA..........",
  ".....AEDA.........",
  ".....AEDA....AA...",
  ".....AZDA...AEDA..",
  ".....AEDA...AEDDA.",
  ".....AEDA....AEDA.",
  ".....AEDA....AEZDA",
  ".....AEDAAAAAEZDCA",
  "..AAAAEDEEEEEEEZDA",
  ".AEDDDEDCCCCCEZDCA",
  "ACCBBBEDAAAAAEZDCA",
  "ABAAAAEDA....AEDCA",
  "ABA..AEDA....AEDA.",
  ".A...AEDA...ADDCA.",
  ".....AEDA...ACBA..",
  ".....AAAA....AA...",
  ".....OHGO.........",
];
const TASSEL = ["..RR", "RUTR", "RUTR", "RTSR", "RTSR", ".RR."];   // at (32, 20), between the haft and his body
const BUTT = ["ADCA", "ADCA", ".AA."];                               // at (36, 59)
const FAR_HAND = [       // at (24, 28): the far (right) arm, the front's mirrored: upper arm down from the tucked pauldron,
  "............AAAA.",  // the elbow at the waist (behind the cloak from here), the forearm reaching out to the haft and the
  "...........AEEDCA",  // round 5 plain closed fist round it (6 x 5, the back of the gauntlet), the haft above and below
  ".AEDCA...AAAEDDCA",
  ".AEDCA.AAEEADDCBA",
  ".AtBtAAEEDCAAAAA.",
  ".ABCDEEDDCBAWlXW.",
  ".ABCDDCCBAA......",
  "..ABCCBAA........",
  "...AAAA..........",
];
const FAR_PAULDRON = [   // at (23, 21): his right shoulder, far, tucked behind the helmet
  "......A.",
  "....AEA.",
  ".AAAEDA.",
  "AEZEDDCA",
  "AEEDDDCA",
  "AEDDDCCA",
  "AOHGGPOA",
  "ADDDCCBA",
  ".AAAAAA.",
];
const NEAR_PAULDRON = [  // at (6, 18): his left shoulder, near; the ridge stands at its neck side as in front
  "....A......",
  "...AEA.....",
  "...AEA.....",
  "..AEDCA....",
  ".AAEDCAAA..",
  "AEEEEDDCBA.",
  "AEZZEDDDCBA",
  "AEZEDDDCCBA",
  "AEDDDDCCCBA",
  "AOHGGGGPPOA",
  "AEDDDCCCBBA",
  ".ADDCCCBBA.",
  "..AAAAAAA..",
];
const NEAR_UPPER = ["AEDCBA", "AEDCBA", "AEDCBA", "AtBtBA"];   // at (6, 30): the near upper arm under the pauldron
const NEAR_HAND = [      // at (5, 34): the elbow out at the side, the forearm sloping in, the plain fist on the hip
  "AEDDCBA......",      // (5 x 5 at the bottom, as the base's), over the cloak's near edge
  "AEZDCBA......",
  ".AEDDCBAA....",
  "..AEEDDCBA...",
  "...AEDDDCBA..",
  "....AEDDCBA..",
  ".....AEDCBA..",
  "......AAAA...",
];
const HEAD = [           // at (10, 6): the crest's ridge down the back of the dome, the sallet's flared tail, the gold band
  "..........RRRR.......",   // round it, the mail at the nape; the moustache's drooping tip past the left edge
  ".........RUVSR.......",
  "......AAARUVSRAAA....",
  "....AAEEERUTSRDDCAA..",
  "...AEZZEERUTSRDDDCBA.",
  "..AEZZEDDRUTSRDDCCBA.",
  "..AEZEDDDRUTSRDCCCBA.",
  "..AEEDDDDRTTSRDCCBBA.",
  "..OHHGGGGRTSSRPPPPPO.",
  "..AEEDDDDRTSSRCCCCBBA",
  "..AEDDDDDRTSSRCCCCBBA",
  ".fAEDDDDDRTSSRCCCBBBA",
  "fmyAEEEEEERSSREEDDCBA",
  ".fgAAAAAAARTSRAAAAAA.",
  "..f.ABtBtBRSSRtBA....",
  ".....AtBtBRSRBtA.....",
  ".....ABtBtBRRtBA.....",
  ".....AtBtBtBtBtA.....",
];
// the crest's tail streaming down past the nape and splaying over the cloak's collar, at (19, 22)
const CREST_TAIL = ["..RSR.", ".RSTSR", ".RTSSR", "RSRRSR", "R..R.R"];
// the glance beat (the front's frames 5-6): his head turned a hair further away, the moustache's tip shrinks to two pixels
const TURN = ["._", "_fm", "__f", "___"];   // at (10, 17)
const LEG_NEAR = [       // at (13, 45): his left leg, nearer us, on the ground row: the greave's back, mail behind the knee,
  ".ADDCBA.",           // the calf, the heel cup, the sole (the front's set-back leg seen from behind)
  ".AEDCBA.",
  ".AEDCBA.",
  ".AEDCBA.",
  ".AEDCBA.",
  "AABtBtAA",
  "ABtBtBBA",
  "AEEDCBBA",
  ".AEDCBA.",
  ".AEZDCA.",
  ".AEDDCA.",
  ".AEDCBA.",
  ".AEDCBA.",
  "AAEDDCBA",
  "AEEDDCBA",
  "ADDDCCBA",
  "LMMNMMML",
];
const LEG_FAR = [        // at (22, 44): his right leg, a tone darker and a row higher (the forward one, farther off)
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  "AABtBtAA",
  "ABtBtBBA",
  "ADDCCBBA",
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  ".AEDCBA.",
  ".ADDCBA.",
  "AADDCBAA",
  "AEDDCCBA",
  "ADDCCBBA",
  "LMMNMMML",
];
const SKIRT = [          // at (12, 38): the tabard's back under the cloak, seen only where the cloak parts (its gold hem)
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nrqqpqqpqqppqppoon",
  "nOHGGGGGGGGGGPPPOn",
  ".nnnnnnnnnnnnnnnn.",
];
// ---------------- the cloak over his back ----------------
const DARK = { s: "r", r: "q", q: "p", p: "o", o: "o" }, LITE = { q: "r", p: "q", r: "s", o: "p", s: "s" };
const cloak = (g, dy, sway) => {
  for (let y = 23 + dy; y <= 56; y++) {
    const L = y < 25 + dy ? 14 : y < 30 ? 13 : y < 42 ? 12 : y < 46 ? 10 : y < 50 ? 7 : (y < 54 ? 4 : 3) - sway;
    const R = y < 25 + dy ? 27 : y < 30 ? 28 : y < 37 ? 27 : y < 45 ? 29 : y < 51 ? 31 : 32;
    let row = "";
    for (let x = L; x <= R; x++) {
      const u = (x - L) / (R - L), low = x % 6 < 3;
      let ch;
      if (y === 56) ch = low ? "n" : ".";
      else if (x === L || x === R || (y === 55 && !low)) ch = "n";
      else if (y === 23 + dy) ch = "r";                                   // the collar's roll, lit
      else if (y === 24 + dy) ch = "p";                                   // its shadow
      else if (y < 32) ch = u < 0.12 ? "s" : u < 0.35 ? "r" : u < 0.65 ? "q" : u < 0.88 ? "p" : "o";   // flat over the shoulders
      else {                                                              // folds, each lit on its left, leaning as they fall
        ch = "rqqppo"[(x + Math.floor((y - 32) / 8)) % 6];
        if (u > 0.66) ch = DARK[ch]; else if (u < 0.15) ch = LITE[ch];
      }
      // the cloak parts behind the near leg (as in front), widening to the hem: the red lining at its edges, the
      // tabard's hem and the leg's back inside ("." leaves what is under it)
      if (y >= 44) {
        const hw = Math.floor((y - 44) / 3), a = 16 - hw, b = 17 + hw;
        if (x >= a && x <= b) ch = ".";
        else if (x === a - 1 && y < 56) ch = "c";
        else if (x === b + 1 && y < 56) ch = "d";
      }
      row += ch;
    }
    g = put(g, L, y, [row]);
  }
  return g;
};
// ---------------- one frame ----------------
const build = ({ dy = 0, turn = false, sway = 0, tassel = 0 } = {}) => {
  let g = Array.from({ length: GH }, () => ".".repeat(GW));
  // the halberd: grounded, it does not breathe
  for (let y = 18; y <= 58; y++) g = put(g, 36, y, [y % 9 === 4 ? "WIXW" : "WlXW"]);
  g = put(g, 36, 59, BUTT); g = put(g, 31, 4, HALBERD_HEAD);
  g = put(g, 32, 20, TASSEL); if (tassel) g = nudge(g, 32, 23, 35, 25, -1, 0);
  // legs (their calves under the hem), the far arm (its elbow under the cloak), then the cloak over his back
  g = put(g, 22, 44, LEG_FAR); g = put(g, 13, 45, LEG_NEAR); g = put(g, 12, 38, SKIRT);
  g = put(g, 24, 28, FAR_HAND);
  g = cloak(g, dy, sway);
  // the near arm over the cloak's edge: only the upper arm rides the breath, the fist rests on the hip
  g = put(g, 6, 30 + dy, NEAR_UPPER); g = put(g, 5, 34, NEAR_HAND);
  g = put(g, 23, 21 + dy, FAR_PAULDRON); g = put(g, 6, 18 + dy, NEAR_PAULDRON);
  g = put(g, 10, 6 + dy, HEAD); g = put(g, 19, 22 + dy, CREST_TAIL);
  if (turn) g = put(g, 10, 17 + dy, TURN);
  // the base's longer legs: the row at the knee repeated LEGS more times, the empty rows on top dropped
  g = [...g.slice(LEGS, KNEE + 1), ...Array(LEGS).fill(g[KNEE]), ...g.slice(KNEE + 1)];
  return g;
};
export const CLIPS = {
  idle: { ms: 1800, frames: [     // the base's rhythm: breathe, the hem swings, the tassel stirs, the glance beat
    build(),
    build({ sway: 1 }),
    build({ dy: 1, sway: 1, tassel: 1 }),
    build({ dy: 1, tassel: 1 }),
    build({ dy: 1, turn: true, tassel: 1 }),
    build({ turn: true, tassel: 1 }),
  ] },
};
