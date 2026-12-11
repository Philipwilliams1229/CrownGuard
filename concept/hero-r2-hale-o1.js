// Hero style round 2 (art/briefs/hero-style.md, "O1, O2 and O3"): Captain Hale of the Watch, attempt O1,
// "the detailed RPG style": about three heads tall, a three-quarter turn to our left, a tinted dark outline
// round every part, 4-6 tones a material laid in clusters, lit from the upper left with today's ramps
// (fig-captain.js: steel #98a2b6, navy #2e4a7a, red #c8383a, skin #e2b08a, moustache #b0aca4, gold #e0b84a).
// The figure is assembled from parts with put(), back to front, so each part exists once.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, attempt O1";
export const NOTE = "The old captain turned three-quarters, weight on the back foot, a fist on his hip and the halberd grounded in the other: sallet and tall red crest, scowling brows over a walrus moustache, spiked pauldron, a baldric across the breastplate, the navy tabard and cloak with a red lining. Today's ramps, more steps, a dark tinted line.";
export const LEGEND = {
  // steel (sallet, gorget, plate, greaves, halberd head): outline, deep, shade, body, lit, shine
  A: "#262c40", B: "#5a6580", C: "#7d88a2", D: "#a4aec2", F: "#cbd3e2", Z: "#f6f9ff",
  // navy tabard: outline, deep, shade, body, lit
  n: "#0c1430", o: "#1a2a58", p: "#23396f", q: "#2e4a8a", s: "#4467ad",
  // navy cloak (a tone under the tabard): outline, deep, body, lit
  u: "#0a1026", v: "#16223f", w: "#1f2f54", x: "#2c4070",
  // red horsehair crest, cloak lining and the tassel: outline, deep, shade, body, lit
  R: "#4c0e18", r: "#8a2030", t: "#b8303a", T: "#dc4a44", m: "#f8846a",
  // skin: outline, shade, body, lit;  E pupil, I eye white
  h: "#40201a", i: "#c48a64", j: "#e2b08a", k: "#f6d2ae", E: "#1c1428", I: "#f2eee6",
  // grey moustache and brows: outline, shade, body, lit
  e: "#4e4a46", f: "#8c8880", g: "#bab6ae", y: "#e8e6e0",
  // gold (brow band, buckles, hem): outline, shade, body, lit
  O: "#5c400c", P: "#a8801c", G: "#e0b84a", H: "#fff0a2",
  // the haft's wood: outline, shade, lit
  W: "#2c1a0c", X: "#5a3a1e", V: "#a07448",
  // leather (baldric, belt, boots): outline, deep, body, lit
  L: "#24140c", M: "#3e2818", N: "#5a3c28", Q: "#80583a",
};

const GW = 54, GH = 62;
const EMPTY = Array.from({ length: GH }, () => ".".repeat(GW));

// the navy cloak behind him: the far side (our left) sweeping out, red lining at its edge
const CLOAK_L = [
  "....uuuvwv",
  "...uxwvvwv",
  "..uxwwvvwv",
  "..uxwvwvwv",
  ".uxwwvwvwv",
  ".uxwvwwvwv",
  ".uxwvwwvwv",
  "uxwwvwwvwv",
  "uxwvwwwvwv",
  "uxwvwvwvwv",
  "uxwvwvwvwv",
  "uxwvwvwvwv",
  "uxwvwvvvwv",
  "uxwvwvvvwv",
  "uxwwvwvvwv",
  "uxwwvwvvwv",
  "uxwwvvwvwv",
  "uxwwvvwvwv",
  "uxwwvvwvwv",
  "utxwvvwvwv",
  "utxwvvwvwv",
  "utxwvwvvwv",
  "utxwvwvvwv",
  "utxwvwvvwv",
  "uttxwvwvwv",
  "uttxwvwvwv",
  "uttxwvvvwv",
  "urttxwvvwv",
  "urttxwvvwv",
  ".urtxwvvwv",
  ".urrtwvvwu",
  "..uurrvvu.",
  "....uuuu..",
];
// the near side, peeking behind the near leg and the halberd arm
const CLOAK_R = [
  "vwvu..",
  "vwxvu.",
  "vwxvu.",
  "vvwxvu",
  "vvwxvu",
  "vvwxvu",
  "vvwwxu",
  "vvwwxu",
  "vvwwxu",
  "vvwwxu",
  "vvwwxu",
  "vvvwxu",
  "vvvwxu",
  "vvvwxu",
  "vvvwxu",
  "vvvwxu",
  "vvvwxu",
  "vvvwxu",
  "vvvwxu",
  "rtvwxu",
  "rttvxu",
  ".rttxu",
  ".rrttu",
  "..uuuu",
];
// the back leg (his right), the foot a row higher
const FAR_LEG = [
  ".AFDDCA..",
  ".AFDDCA..",
  ".AFDDCA..",
  ".AFDCCA..",
  ".AFZDCBA.",
  ".AFFDCBA.",
  ".ADDCBBA.",
  "..AFDCA..",
  "..AFDCA..",
  "..AFDCBA.",
  "..AFDCBA.",
  "..LNNMML.",
  ".LNQNNML.",
  "LQNNNMML.",
  "LNNNMMML.",
  "LLLLLLLL.",
];
// the front leg (his left), stepping forward, wider
const NEAR_LEG = [
  ".AFDDDCA.",
  ".AFDDDCA.",
  ".AFDDDCBA",
  ".AFDDCCBA",
  "AFZFDCCBA",
  "AFFDDCBBA",
  "ADDDCCBBA",
  ".ADDCCBA.",
  "..AFDCBA.",
  "..AFDCBA.",
  "..AFDCBA.",
  "..AFDCBA.",
  "..LNQNML.",
  ".LNQNNMML",
  "LNQNNNMML",
  "LNNNNMMML",
  "LLLLLLLLL",
];
// the navy tabard's skirt, folds in clusters, an unbroken gold hem
const TABARD = [
  "..nsqqqqqqqqqqqppn..",
  "..nsqqqoqqqqqqoppn..",
  ".nsqqqqoqqqqqqoppon.",
  ".nsqqqoqqqqsqqopppn.",
  ".nsqqqoqqqqsqqoppon.",
  ".nsqqoqqqqqsqqqoppn.",
  "nsqqqoqqqqqsqqqoppon",
  "nsqqqoqqqqsqqqqooppn",
  "nsqqoqqqqqsqqqqopppn",
  "nOHGGGGGGGGGGGGPPPOn",
  "nOPPPPPPPPPPPPPPOOOn",
  ".nnnnnnnnnnnnnnnnnn.",
];
// the Watch's tower, gold on the tabard
const EMBLEM = [
  "O.O.O",
  "OGHGO",
  ".GHG.",
  ".GPG.",
  "OGGPO",
];
const GORGET = [
  ".AAAAAAA.",
  "AFZDDDCBA",
];
const BREAST = [
  "..AAFFDDDDDDDCCA..",
  ".AFZFDFCDDDDDCCBA.",
  ".AFZDDFCDDDDDCCBA.",
  "AFFDDDFCDDDDDCCBBA",
  "AFDDDDFCDDDDCCCBBA",
  "AFDDDFFCCDDDCCCBBA",
  "ABDDDFCCDDDCCCBBBA",
  "ABBDDDDDDDCCCCBBBA",
  ".ABBCCCCCCCCCCBBA.",
  ".ABBBBBBBBBBBBBBA.",
];
const BALDRIC = [
  "...............LNL",
  ".............LNNL.",
  "............LNNL..",
  "..........LNNL....",
  "........OGHGO.....",
  ".......LPGPL......",
  ".....LNNL.........",
  "....LNNL..........",
  "..LNNL............",
  ".LNNL.............",
];
const BELT = [
  "LNNNNNOHGGONNNNNML",
  "LMMMMMOGPGOMMMMMLL",
];
const FAR_PAULDRON = [
  "..AAAAA..",
  ".AFZFDDA.",
  "AFZFDDDCA",
  "AFFDDDCCA",
  "ADDDDCCBA",
  "ABBBBBBBA",
  ".AFDDCBA.",
  "..AAAAA..",
];
// the far arm: elbow out, a fist on the hip
const FAR_ARM = [
  "....AFDA..",
  "...AFDCA..",
  "..AFDCBA..",
  ".AFZDCBA..",
  "AFFDCAAAA.",
  "ADDCCFFDDA",
  ".ABBCCCCBA",
  "..AAAAAAA.",
];
const NEAR_PAULDRON = [
  "......A......",
  ".....AZA.A...",
  "...AAAFAAFA..",
  "..AFFZFDDDCA.",
  ".AFZFDDDDDCCA",
  "AFZFDDDDDDCCA",
  "AFFDDDDDDCCBA",
  "ADDDDDDCCCBBA",
  "ABBBBBBBBBBBA",
  ".AFDDDDCCBBA.",
  ".ABBBBBBBBBA.",
  "..AFDDCCBA...",
  "..AAAAAAAA...",
];
const NEAR_ARM = [
  "..AFDCA..",
  "..AFDCBA.",
  "..AFDCBAA",
  "..AFFDDFA",
  "..ADDDDCA",
  "..ACCCCBA",
  "...AAAAA.",
];
const FIST = [
  ".AAAAA.",
  "AFFDDCA",
  "AFZDCBA",
  "ADDCCBA",
  ".ABBBA.",
];
// the halberd: spike, crescent blade (outward), back hook (toward him), socket
const HALBERD = [
  ".......AA........",
  "......AFDA.......",
  "......AFCA.......",
  "......AFCA.......",
  ".....AAFCAA......",
  ".....ADFCCAAA....",
  ".....ADFCCADFAA..",
  "AA...ADFCCADZDDA.",
  "AFA..ADFCCADFDDCA",
  ".AFAAADFCCADDDDCA",
  "..AFFFDFCCADDDCCA",
  "..AABBDFCCADDCCBA",
  "....AADFCCADCCBA.",
  ".....ADFCCACCBA..",
  ".....ADFCCABBA...",
  ".....AADBCAAA....",
];
const HAFT = Array.from({ length: 39 }, () => "WVXW").concat(["AFCA", "AFCA", ".AA."]);
const TASSEL = [
  "RR...",
  ".RR..",
  "RmTR.",
  "RTtR.",
  "RTtrR",
  "RtrrR",
  ".RrR.",
  "..R..",
];
// the head: crest, sallet with its tail, gold brow band, the face turned to our left
const HEAD = [
  "......RRR...........",
  ".....RmTTRR.........",
  "....RmTTTTtRR.......",
  "....RTTtTTtttRR.....",
  "...RTTtTttttrttRR...",
  "...RTtTtttrtrrrtrR..",
  "...RTtAAAAAAArrtrrR.",
  "..RtAAFZFDDDDAArrrrR",
  "..RAFZFDDDDDDCCARrrR",
  "..AFDDDDDDDDCCCCARR.",
  "..AOHGGGGGGGPCCCBBA.",
  "..AOGGGGGGGPOBCBBBBA",
  "..hiiiiiiiiiADBBBBBA",
  "..hygeieyygfADCBBBA.",
  "..hkEjkjEIjjADBA....",
  "..hkEjkjEEjiAA......",
  "..hkkkiijjjih.......",
  "..hjyyggggfih.......",
  ".hgyggffffffeh......",
  ".hfeikjhhjife.......",
  "..fehjjjjihe........",
  "....hhhhhh..........",
];

let g = EMPTY;
g = put(g, 6, 24, CLOAK_L);
g = put(g, 31, 30, CLOAK_R);
g = put(g, 13, 45, FAR_LEG);
g = put(g, 23, 45, NEAR_LEG);
g = put(g, 13, 36, TABARD);
g = put(g, 21, 38, EMBLEM);
g = put(g, 14, 24, BREAST);
g = put(g, 14, 24, BALDRIC);
g = put(g, 14, 34, BELT);
g = put(g, 10, 23, FAR_PAULDRON);
g = put(g, 6, 30, FAR_ARM);
g = put(g, 18, 22, GORGET);
g = put(g, 41, 19, HAFT);
g = put(g, 25, 20, NEAR_PAULDRON);
g = put(g, 32, 30, NEAR_ARM);
g = put(g, 39, 32, FIST);
g = put(g, 35, 3, HALBERD);
g = put(g, 44, 18, TASSEL);
g = put(g, 13, 2, HEAD);
const BASE = g;

// idle: a breath (everything of him above the belt down a pixel, the grounded halberd stays), a blink, the tassel sways
const breath = (f) => nudge(f, 0, 1, 38, 35, 0, 1);
const tassel = (f, dx) => nudge(f, 45, 20, 50, 26, dx, 0);
const blink = (f, dy = 0) => put(f, 17, 16 + dy, ["i...ii", "j...ij"]);
export const CLIPS = {
  idle: { ms: 1600, frames: [BASE, breath(BASE), tassel(breath(BASE), 1), tassel(BASE, 1), blink(BASE), BASE] },
};
