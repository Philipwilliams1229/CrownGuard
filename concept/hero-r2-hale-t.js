// Hero style round 2 (art/briefs/hero-style.md, "T, tall, our finish"): Captain Hale of the Watch.
// Round 1's C design (sallet, red crest, moustache, spiked pauldrons, navy tabard and cloak, grounded halberd)
// redrawn on the taller body: head about 30% of the height, a real torso, arms to the hip, legs with knees.
// The finish is the game's: a one-pixel outline in a dark tint of the colour it bounds, one sun from the upper
// left, and TODAY's ramps (src/render/pix/fig-captain.js: steel #98a2b6, navy #2e4a7a, red #c8383a, skin
// #e2b08a, hair #b0aca4, gold #e0b84a, wood #7a5232, leather #5a3c28): a pale lit top / left edge, the body tone,
// a two-pixel shaded right side and a shaded underside, a white shine on the steel.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, round 2 T (tall, our finish)";
export const NOTE = "C's old soldier on B's taller body: the tabard now runs from the gorget to an unbroken gold hem (no more shorts), heavy brows drawn down over white-and-pupil eyes, a set mouth under the moustache. Today's steel, navy and red ramps and its upper-left light.";
export const LEGEND = {
  // steel plate (today's STEEL #98a2b6): outline, shade, body, lit, shine
  A: "#4e556c", B: "#7a8296", C: "#98a2b6", D: "#c6cddb", Z: "#f6f8fc",
  // mail coif (today's MAIL #6c7488): outline, shade, body, lit
  a: "#3a4052", b: "#545b6e", c: "#6c7488", d: "#8a91a4",
  // navy tabard (today's NAVY #2e4a7a): outline, shade, body, lit
  n: "#16223e", o: "#24365c", p: "#2e4a7a", q: "#4668a0",
  // navy cloak, a tone under the tabard (today's NAVY_D #24365c): outline, shade, body, lit
  u: "#101828", v: "#182540", w: "#24365c", x: "#30497a",
  // red horsehair crest and tassel (today's RED #c8383a, RED_D #8a2630): outline, shade, body, lit
  R: "#5e1822", r: "#8a2630", t: "#c8383a", T: "#e8604e",
  // skin (today's SKIN #e2b08a): outline, shade, body, lit; E the pupil (today's EYE), S the white of the eye
  h: "#845440", i: "#c08a68", j: "#e2b08a", k: "#f2cdaa", E: "#2a1c2c", S: "#f6f0e6",
  // grey hair (today's HAIR #b0aca4): brow / outline, shade, body, lit
  e: "#5c5854", f: "#8c8882", g: "#b8b4ac", y: "#e8e4dc",
  // gold trim (today's GOLD #e0b84a): outline, shade, body, lit
  O: "#765616", P: "#ac842a", G: "#e0b84a", H: "#f8e496",
  // halberd haft (today's WOOD #7a5232): outline, shade, body, lit
  W: "#3a2412", X: "#5a3a20", Y: "#7a5232", V: "#a0744a",
  // leather belt and soles (today's LEATHER #5a3c28): outline, shade, body
  L: "#2a1a10", M: "#422a1a", N: "#5a3c28",
};
const BASE = [
  "............................................",
  "..........A.................................",
  ".........ADA..............RRRRR.............",
  ".........ADDA............RTTTTTRR...........",
  "....AAA..ADBA...........RTTttttrTR..........",
  "...ADDDA.ADBA...........RTTtrttrrTR.........",
  "...ADCCDAADBAA..........RTTtrttrrR..........",
  "...ADCCCDDCCDDA.......AADDTtrtrrAA..........",
  "..ADZZCCBBCCBBA......ADDCBDTrrDDDDA.........",
  "..ADZCCCBBBBADA.....ADCZCCCDBDCCCBDA........",
  "..ADCCCCBBBBAA.....ADCZZCCCDBCCCCCBDA.......",
  "..ADCCCCBBBBA......ADBBBBBBDBBBBBBBBA.......",
  "...ADCCCBBBBA......OHHGGGGGGGGGGGGPPA.......",
  "...ADCCBAADBA.....ABBBBBBBBBBBBBBBBBBA......",
  "...ADBBA.ADBA......addiiiiiiiiiiiidda.......",
  "....AAA.RADBA......adbkfeeejjeeeeidba.......",
  ".......RTTVVW......adbkjSEejjeESjidba.......",
  "......RTtrVXW......adbkjSEjkijEijidba.......",
  "......RTtrVXW......adbkjyyyjigggjidba.......",
  "......RTtrVXW....A.adbkyyyyyggggfidba.A.....",
  ".......RTWVXW...ADAadbjggjjhhjjffidbaADA....",
  "........RWVXW...ADDadbdfiiiiiiiiddbbADBA....",
  ".........WVXW....ADDDAABBBBBBBBBBAADDBA.....",
  ".........WVXW...ADZZBDADBBBBBBBBBADCZBDA....",
  ".........WVXW..ADCCCCBDBHGGGGGGPDDDCCCBDA...",
  ".........WVXW..ADCCCCBBBqqqqqqqqDCDCCCBBA...",
  ".........WVXW..ADBBBBBBBqpoHGqpoDCDBBBBBA...",
  ".........WVXW..ADHGGPDCBqoGGGPqoDCBHGGPDA...",
  ".........WVXW..ABBBBACBBqpqGGqpoDCCABBBBA...",
  ".........WVXW..ADCCCACBBqpoGGqpoDCCACCBBA...",
  ".........WVXW..ADCCCACBBqpoGPqpoDCCACCBBA...",
  ".........WVXW..ADCCCACBBqppqqpooDCCACCBBA...",
  "........AWVXAAAADCCCABBBqoooooooDBBACCBBA...",
  ".......ADDDDDDDDCCBBxNNNNNNHGNNNNNNxBBBBA...",
  ".......ADCCCCCCCCBBxvMMMMMMGPMMMMMMxDCCBA...",
  ".......ADBBBBBCCCBBxvooooooooooooooxDCCBA...",
  ".......ADCCCCCBBBBBxvqpppppppppppooxDCCBA...",
  ".......ABBBBBBAuxxxvvqpppppppppppooxDBBBA...",
  "........AWVVWA.uxwwvvqpppoqppppppooxHGGPA...",
  ".........WVXW..uxwwvqppppoqppppoppoqDDDDDA..",
  ".........WVXW..uxwwvqppppoqppppoqpooDCCBBA..",
  ".........WVXW..uxwwvqppppoqppppoqpooDCCBBA..",
  ".........WVXW..uxwwvqppppoqppppoqpooDCCBBA..",
  ".........WVXW..uxwwvqppppoqppppoqpooDBBBBA..",
  ".........WVXW..uxwwvqoooooqoooooqoooxxxxu...",
  ".........WVXW.uxwwvvHHGGGGGGGGGGGGPPxwwvxu..",
  ".........WVXW.uxwwwwxvBBBBBvvBBBBBvxwwwvvu..",
  ".........WVXW.uxwwwwvvDCCBBvvBBBBBvwwwwvvu..",
  ".........WVXW.uxwwwwvvDCCBBvvDCCBBvwwwwvvu..",
  ".........WVXW.uxwwwwvvDCCBBvvDCCBBvwwwwvvu..",
  ".........WVXW.uxwwwwvvDCCBBvvDCCBBvwwwwvvu..",
  ".........WVXW.uxwwwvvDDDDDDvvDDDDDDxwwwvvu..",
  ".........WVXW.uxwwwvvDCCCBBvvDCCCBBxwwwvvu..",
  ".........WVXW.uxwwwwvvBBBBBvvBBBBBvwwwwvvu..",
  ".........WVXW.uxwwwwvvDCCBBvvDCCBBvwwwwvvu..",
  ".........WVXW..uxwwwvvDCCBBvvDCCBBvwwwvvu...",
  ".........WVXW...uxvvvADCCBBAADCCBBuxvvvu....",
  ".........WVXW....uuuuADCCBBAADCCBBAuuuu.....",
  ".........WVXW.......AABBBBBAABBBBBAA........",
  ".........WVXW......ADDCCCBBAADCCCCDDA.......",
  ".........ADDA......ADBBBBBBAADBBBBBBA.......",
  ".........ADBA......LNNNNNNMLLNNNNNNML.......",
  "..........AA........LLLLLLL..LLLLLLL........",
];
// ---- the idle: a breath, a blink, the crest's tip and the tassel swaying a pixel ----
// everything above the belt, right of the grounded halberd, sinks 1 px (the fist stays on the haft)
const breathe = (g) => nudge(g, 15, 2, 42, 32, 0, 1);
const crest = (g) => nudge(g, 23, 2, 35, 5, 1, 0);            // the crest's top leans a pixel
// the tassel's end swings a pixel out from the haft (the haft's own line is put back behind it)
const tassel = (g) => put(nudge(g, 6, 18, 9, 21, -1, 0), 9, 18, ["W", "W", "W", "W"]);
const blink = (g) => put(g, 24, 17, ["jj....jj", "hh....hh"]); // run AFTER breathe: the eyes sit 1 px lower
export const CLIPS = {
  idle: { ms: 1800, frames: [BASE, crest(BASE), breathe(crest(BASE)), blink(breathe(tassel(BASE))), breathe(tassel(BASE)), tassel(BASE)] },
};
