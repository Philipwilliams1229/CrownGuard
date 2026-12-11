// Hero style round 1 (art/briefs/hero-style.md): Captain Hale of the Watch, attempt C, "our finish".
// The reference's proportions and stance (facing us, a big head, a short wide body, stubby legs) finished the
// game's way: a one-pixel outline in a dark tint of the colour it bounds, one sun from the upper left (a lit
// left / top edge, a shaded right / under side, three flat tones a material), a pixel of shine on metal.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, attempt C";
export const NOTE = "The old soldier square to us: a wide sallet under a tall red crest, a big grey moustache, spiked pauldrons and a navy cloak making a broad block, the halberd grounded at his side taller than he is. Our finish: tinted outline, sun from the upper left, shine on the steel.";
export const LEGEND = {
  // steel plate (sallet, pauldrons, breastplate, arms, greaves, the halberd's head): outline, shade, mid, lit, shine
  A: "#444a62", B: "#7a849e", C: "#a6b0c4", D: "#d4dcea", Z: "#ffffff",
  // mail coif round the face: outline, shade, mid, lit
  a: "#343a50", b: "#525a74", c: "#6c7690", d: "#8c96ae",
  // navy tabard: outline, shade, mid, lit
  n: "#14224c", o: "#213a78", p: "#2e52a4", q: "#4c78cc",
  // navy cloak (a tone under the tabard): outline, shade, mid, lit
  u: "#101a3a", v: "#18274e", w: "#213566", x: "#2e4888",
  // red horsehair crest and the halberd's tassel: outline, shade, mid, lit
  R: "#6c1220", r: "#a81e2a", t: "#dc3238", T: "#f4705c",
  // skin: outline, shade (under the helm's brim), mid, lit;  E the eyes
  h: "#7c4a36", i: "#bc8462", j: "#e4b28c", k: "#f4d0ac", E: "#2a1c2c",
  // grey moustache and brows: outline, shade, mid, lit
  e: "#5e5c58", f: "#a09c94", g: "#d2cec6", y: "#f6f4ee",
  // gold (brow band, buckle, hem, trim): outline, shade, mid, lit
  O: "#785812", P: "#b48620", G: "#eac23e", H: "#fff2a4",
  // the haft's wood: outline, shade, mid, lit
  W: "#3c2612", X: "#6a4424", Y: "#8e6238", V: "#b4884e",
  // leather (belt, boot soles): outline, shade, mid
  L: "#2c1a10", M: "#4a2e1c", N: "#6c4628",
};
const BASE = [
  "..................................................",
  "..........A.......................................",
  ".........ADA......................................",
  ".........ADA.................RRRRR................",
  ".........ADDA..............RRTTTTTRR..............",
  "....AA...ADBA.............RTTTttttTTR.............",
  "...ADDAA.ADBA.............RTtTtrttrtTR............",
  "...ADCDDAADBA.............RTtTtrttrtrR............",
  "..ADCCCCDDCBAAAAA.........RTtTtrttrrR.............",
  "..ADCZCCCCCCDDDDDA.........RTTtrttrrR.............",
  "..ADZZCCBBCCBBBCCDA........RTttrtrrR..............",
  "..ADCCCCBBCBAAADCBA.....AAADTttttrDAAA............",
  "..ADCCCCBBCBA..ADBA....ADDDCDTrrrDCBBBA...........",
  "..ADCCCCBBCBA..ADA....ADCZCCCDDBDCCCBBBA..........",
  "..ADCCCCCCCBA...A....ADCZZCCCCDBCCCCBBBBA.........",
  "..ADCCCCBBCBA........ADCZCCCCCDBCCCCBBBBA.........",
  "...ADCBBAADBA.......ADCCCCCCCCDBCCCCCBBBBA........",
  "...ADBAA.ADBA.......ADBBBBBBBBDBBBBBBBBBBA........",
  "....AA..RWVVW.......OHHHGGGGGGGGGGGGGGPPPA........",
  ".......RTTVXW......ABBBBBBBBBBBBBBBBBBBBBBA.......",
  "......RTtrVXW.......addiygggiiiiiiiygggdda........",
  "......RTtrVXW.......adbkkEEjjjjjjjjEEjidba........",
  "......RTtrVXW.......adbkkEEjjjjjjjjEEjidba........",
  "......RTtrVXW..A....adbkjyyyyyjjyyyyyjidba....A...",
  ".......RTWVXW.ADA...adbkyyygggggggffffidba...ADA..",
  "........RWVXW.ADDA..adbggggjjjjjjjjfffidba..ADBA..",
  ".........WVXW..ADDAAAAeffddiiiiiiiiddfdAAAAADBA...",
  ".........WVXW...ADDDDDDABBBBBBBBBBBBBBADDDDDBA....",
  ".........WVXW..ADCZZCCCDCCCCCCCCCCCCCCDCCZCCCDA...",
  ".........WVXW.ADCCCCCCCCBCCCCCCCCCCCCBDCCCCCCCDA..",
  ".........WVXW.ADCCCCCCCCBCCCCCDBCCCCCBDCCCCCCCBA..",
  ".........WVXW.ADBBBBBBBCBCCCCCDBCCCCCBDBBBBBBBBA..",
  ".........WVXW..OHGGGGGPDBCCCCCDBCCCCCBBHGGGGGPO...",
  ".........WVXW..ADDDDDxBBBCCCCCDBCCCCCBCDuDDDDDA...",
  ".........WVXW..ADCCCBxDCCCCCCCDBCCCCCCCBuDCCCBA...",
  "........AWVXAAAADCCCBxDBBBBBBBBBBBBBBBBBuDCCCBA...",
  ".......ADDDDDDDDCCCCBxNNNNNNNHGGGNNNNNNNuDCCCBA...",
  ".......ADCCCCCCCCCBBBxMMMMMMMGGGPMMMMMMMuBBBBBA...",
  ".......ADBBBBBCCCBxxxooooooooooooooooooouDCCCBA...",
  ".......ADCCCCCBBBBxwvqpppooppppppppppppouDCCCBA...",
  ".......ABBBBBBAAuxwwvqppoHGqpppppppppppouDBBBBA...",
  "........AWVVWA.uxwwwvqpoGGGGqppppppppppouHGGGPO...",
  ".........WVXW..uxwwwvqppqGGqpppppppppppouBBBBBA...",
  ".........WVXW..uxwwwvqppoGPqpppppppppppouDCCCBA...",
  ".........WVXW..uxwwwvqpppqqppppppppppppouDCCCBA...",
  ".........WVXW..uxwwwvqppppppppnqpppppppouDBBBBA...",
  ".........WVXW..uxwwwvqppppppppnqppppppppqxxxxxu...",
  ".........WVXW..uxwwwvqppppppppnqppppppppoxwwwvu...",
  ".........WVXW..uxwwwvqoooooooonqoooooooooxwwwvu...",
  ".........WVXW..uxwwwvHGGGGGGGGGGGGGGGGGPPxwwwvu...",
  ".........WVXW..uxwwwwxvDDDDDDvvvvDDDDDDvxwwwwvu...",
  ".........WVXW..uxwwwwwvDCCCCBvvvvDCCCCBvwwwwwvu...",
  ".........WVXW...uxwwwwvBBBBBBvvvvBBBBBBvwwwwvu....",
  ".........WVXW....uxvvvvDCCCCBvvvvDCCCCBvvvvvu.....",
  ".........WVXW.....uuuuADCCCCBAuuADCCCCBAuuuu......",
  ".........WVXW........ADCCCCCBA..ADCCCCCDA.........",
  ".........ADDA........ADBBBBBBA..ADBBBBBBA.........",
  ".........ADBA........LMMMMMMML..LMMMMMMML.........",
  "..........AA..........LLLLLLL....LLLLLLL..........",
];
// ---- the idle: a breath, a blink, the crest's tip and the tassel swaying a pixel ----
// everything above the belt, right of the grounded halberd, sinks 1 px (the fist stays on the haft)
const breathe = (g) => nudge(g, 14, 2, 49, 36, 0, 1);
const crest = (g) => nudge(g, 26, 3, 37, 6, 1, 0);            // the crest's top leans a pixel
// the tassel's end swings a pixel out from the haft (the haft's own line is put back behind it)
const tassel = (g) => put(nudge(g, 6, 22, 9, 25, -1, 0), 9, 22, ["W", "W", "W", "W"]);
const blink = (g) => put(g, 25, 22, ["jj........jj", "hh........hh"]); // run AFTER breathe: the eyes sit 1 px lower
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, crest(BASE), breathe(crest(BASE)), blink(breathe(tassel(BASE))), breathe(tassel(BASE)), tassel(BASE)] },
};
