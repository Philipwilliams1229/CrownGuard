// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"): Captain Hale of the Watch, version 2, "bolder turn".
// Started from a copy of concept/hero-r2-hale-o2.js (the owner's pick for Hale: Detailed 2). Same palette, ramps,
// tinted line, face and today's upper-left light (fig-captain.js). What changed:
// - the BODY turns three-quarters toward our left: the breastplate's ridge sits left of centre and bends, the far
//   pauldron is small and tucked behind the chest, the far arm a tone darker; the near side is broad;
// - a hip shift: his weight on the near leg (our right), the belt and the tabard's gold hem step up toward that hip;
//   the far leg steps out toward his facing, a tone darker, its foot set a row back; the near leg plumb under him;
// - the cloak follows the turn: it sweeps back past the near hip and its edge turns to show the red lining;
// - the crest is swept BACK (it rises two rows over the helm and falls down the back), so the head is 20 of 60 rows;
// - the halberd's head is today's: a crescent blade with its lower horn hooked down, a long spike, a real back hook.
// The drawing exists once, as hand-pixelled PARTS laid on the grid by build(); the idle's frames are the same parts
// with the upper body a pixel lower (the breath), the eyes shut, the cloak hem and the tassel a pixel over.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, round 3 version 2 (bolder turn)";
export const NOTE = "O2's old captain in a true three-quarter turn: the chest's ridge off-centre, the far shoulder tucked, his weight on the near leg with the belt and hem stepping up to that hip, the far leg stepping out darker. The crest swept back, today's crescent halberd with spike and back hook, the cloak's red lining turning at its edge.";
export const LEGEND = {
  // steel plate (sallet, pauldrons, breastplate, arms, legs, halberd head): line, deep shade, shade, base, lit, shine
  A: "#2c3048", B: "#5a627e", C: "#7a8296", D: "#98a2b6", E: "#c4ccdc", Z: "#f4f7fc",
  // mail (coif, elbow, fauld): its mid tone (it alternates with B)
  t: "#6c7488",
  // navy tabard and cloak: line, deep shade, shade, base, lit, highlight
  n: "#121a38", o: "#1c2a52", p: "#24386a", q: "#2e4a8a", r: "#4268b4", s: "#6a94d8",
  // the cloak's dark red lining: shade, base
  d: "#4e1420", c: "#74202c",
  // red horsehair crest and tassel: line, shade, base, lit, highlight
  R: "#4c0e1a", S: "#8a2630", T: "#c8383a", U: "#ea5c48", V: "#fa9070",
  // skin: line, shade (under the brim, the far side of the nose), base, lit;  e the eyes' dark, x their white
  h: "#6a3a2c", i: "#b87c5c", j: "#e2b08a", k: "#f6d2ae", e: "#2a1c2c", x: "#f6f4ee",
  // grey moustache and brows: line, shade, base, lit, highlight
  f: "#56545a", g: "#8a8884", m: "#b0aca4", y: "#d8d4cc", Y: "#fbfaf4",
  // gold (brow band, trims, buckles, hem): line, shade, base, shine
  O: "#6c4c10", P: "#b48a24", G: "#e0b84a", H: "#fff2a4",
  // the haft's wood: line, shade, base, lit
  W: "#38220f", X: "#5c3c22", I: "#7a5232", l: "#aa7c4a",
  // leather (belt, baldric, soles): line, shade, base, lit
  L: "#26160e", M: "#422a1a", N: "#5a3c28", Q: "#84603c",
};
const GW = 52, GH = 62, OX = 4;   // every part below is placed in its own coordinates, OX columns in from the grid's left
// ---------------- the parts (each a small grid; "." leaves what is under it) ----------------
const HALBERD_HEAD = [   // at (-1, 1): today's head. Spike up; a crescent blade toward our left whose lower horn hooks
  "..........AA......",  // down (the notch under it open); a back hook to our right curling down; a gold collar.
  ".........AEDA.....",
  ".........AZDA.....",
  ".........AEDA.....",
  ".........AEDA.....",
  "......AAAAEDA.....",
  "....AAEDDCEDA.....",
  "..AAEEDDDCEDAAAAA.",
  ".AEEZDDDCCEDCEEDDA",
  ".AEZEDDCCCEDCCCCBA",
  "AEZDDDCCCCEDAAAACA",
  "AEZDDCCBBCEDA...BA",
  ".AEDCBAAAAEDA...A.",
  ".AEDA....AEDA.....",
  "AEDA.....AEDA.....",
  "AEA......AEDA.....",
  "AA.......OHGO.....",
  "A........OPGO.....",
];
const TASSEL = [         // at (12, 19)
  "RR..",
  "RUTR",
  "RUTR",
  "RTSR",
  "RTSR",
  ".RR.",
];
const BUTT = ["ADCA", "ADCA", ".AA."];                 // at (8, 59)
const GAUNTLET = [       // the far fist round the haft, at (7, 27)
  ".AAAA.",
  "AEZDCA",
  "AEDDCA",
  "AABABA",
  "ADDCBA",
  ".AAAA.",
];
const FAR_ARM = [        // at (13, 26): the far arm, a tone down: upper arm under the pauldron, forearm to the haft
  "...ADCBA",
  "...ADCBA",
  ".AAAtBtA",
  "AEDDCCBA",
  "ADCCCBBA",
  ".AAAAAA.",
];
const FAR_PAULDRON = [   // at (15, 17): small, its inner half tucked behind the chest
  ".A.....",
  ".AEA...",
  "AEZDAA.",
  "AEDDDCA",
  "AEDDCCA",
  "AOHGPPA",
  "ADDCCBA",
  ".AAAAA.",
];
const NEAR_PAULDRON = [  // at (31, 14)
  "......A....",
  ".....AEA...",
  ".....AEA...",
  "....AEDCA..",
  "..AAAEDCAA.",
  ".AEEEEDDCBA",
  "AEZZEDDDCBA",
  "AEZEDDDCCBA",
  "AEDDDDCCCBA",
  "AOHGGGGPPOA",
  "AEDDDCCCBBA",
  ".ADDCCCBBA.",
  "..AAAAAAA..",
];
const NEAR_ARM = [       // at (32, 26): upper arm, mail at the elbow, the elbow cop out, the fist back on the hip
  "....AEDCBA.",
  "....AEDCBA.",
  "....AEDCBA.",
  "....AtBtBA.",
  "....AEDDCBA",
  "...AAEZDCBA",
  "..AEEDDDCBA",
  ".AAEDDCCBA.",
  "AEZADCBAA..",
  "AEDCAAA....",
  "ABABA......",
  ".AAA.......",
];
const TORSO = [          // at (20, 20): gorget; the breastplate turned, its ridge (Z, shaded C beside it) left of centre
  "..AEEDDDCBA....",     // and bending a pixel as it runs down; the far side a narrow lit strip, the near side broad
  ".AAEZEDDDCCBAA.",
  "AEEEZCDDDDCCBBA",
  "AEEEZCDDDDCCBBA",
  "AEEEZCDDDDCCCBA",
  "AEEDZCDDDCCCBBA",
  "AEEDEZCDDCCCBBA",
  ".AEDEZCDDCCCBA.",
  ".AOHGGGGGGGPPOA",
  ".AtBtBtBtBtBtBA",
  ".AEDDDDCCCCCBBA",
  ".AAAAAAAAAAAAA.",
];
const BELT_L = ["LQNNOHGONNM", "LNMMOGPOMMM"];          // at (20, 32): the far half, with the buckle
const BELT_R = ["NNNNML", "MMMMML"];                    // at (31, 31): the near half, a row up over the weight-bearing hip
const SKIRT = [          // the tabard's skirt, at (19, 34): one unbroken gold hem, stepping up a row toward the near hip
  ".nrsrqqpqrqqpqpon.",
  ".nrsrqqpqrsqpqpon.",
  "nrsrqqpoqrsqpoqpon",
  "nrsrqqpoqrrqpoqpon",
  "nrrqqqpoqrrqpoqpon",
  "nrrqqppoqrqqpoqoon",
  "nrrqqpooqrqqpooqon",
  "nrqqqpooqrqGGGPPOn",
  "nOHGGGGGGGGPnnnnn.",
  ".nnnnnnnnnnn......",
];
const EMBLEM = [".H.", "HGP", ".P."];                    // the Watch's gold lozenge on the tabard's front, at (24, 37)
const NEAR_LEG = [       // our right: the weight-bearing leg, plumb under the hip, full ramp; at (29, 42)
  ".ADDDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  "AAEEDCBA",
  "AEZEDCBA",
  "AEEDDCBA",
  ".AADCBAA",
  ".AEDDCBA",
  ".AEZDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDCBA.",
  ".AEDCBA.",
];
const NEAR_FOOT = [      // at (27, 58)
  "...AEDCBA.",
  ".AAEDDCBA.",
  "AEEDDDCCBA",
  "LMMNMMMMML",
];
const FAR_LEG = [        // our left: stepping out toward his facing, a tone darker; each row laid with its own x
  ".ADCCBA.",
  ".ADCCBA.",
  ".ADCCBA.",
  ".ADCCBA.",
  ".ADCCBA.",
  "AADCCBAA",
  "ADEDCBBA",
  "ADDCCBBA",
  ".AACBBA.",
  ".ADCCBA.",
  ".ADECBA.",
  ".ADCCBA.",
  ".ADCCBA.",
  ".ADCBBA.",
  ".ADCBBA.",
];
const FAR_X = (j) => (j < 5 ? 22 : j < 10 ? 20 : 19);   // the far leg's row j stands at this x (it slants out)
const FAR_FOOT = [       // at (16, 57): a row back from the near foot, the toe toward his facing
  "....ADCBA",
  "..AADDCBA",
  ".ADDDCCBA",
  "LMMMNMMML",
];
const HEAD = [           // at (17, 2): the crest swept back over the sallet and down its back, the gold brow band,
  "........RRUUVVUUTTRR.......",   // the face, the moustache
  "......RRUVVUTUTTSTTSRRR....",
  ".....AAAEEEEDDAARUTSTSTSRR.",
  "....AEEZZEEDDDDCARTSTSTSSR.",
  "...AEEZZEDDDDDDCCARSTSTSSR.",
  "...AEEZEDDDDDDDCCBARSTSTSR.",
  "..AEEEDDDDDDDDCCCBARTSSSR",
  "..AEDDDDDDDDDDCCBBBARTSSR",
  "..OHHGGGGGGGGGPPPPOBARTSR",
  "..AEEDDDDDDDCCCCBBBBARSR",
  "...AiyYiiyyYiitBCCBA.RR.",
  "...hifyhhfyyiitBtCBA....",
  "...hjexkjeexjitBtBA.....",
  "...hjexkijexjitBtBA.....",
  "...hkjkkijjjiitBtA......",
  "...fyYyyymmmgitBA.......",
  "..fyyymjijmmmgtBA.......",
  "..fygfjjjjifmgfBA.......",
  "...ff.hjjiih.fftA.......",
  ".......hhhh.............",
];
const SHUT = ["jhhkjhhhj", "jiikiiiij"];              // the blink, over the two eye rows at (21, 14)
// ---------------- the cloak (behind everything) ----------------
const P = (g, x, y, rows) => put(g, x + OX, y, rows);
const cloak = (g, dy, sway) => {
  // the lining, seen between and behind the legs
  for (let y = 42; y <= 55; y++) g = P(g, 21, y, [y === 55 ? "ddddddddddddddd" : "dccdcccddccdccd"]);
  g = P(g, 21, 56, ["nnnnnnnnnnnnnnn"]);
  // our right: the long side sweeping back past the near hip; low down its edge turns and shows the red lining
  const bandR = "noppqpooppqpoop";
  for (let y = 25 + dy; y <= 57; y++) {
    const edge = (y < 30 ? 42 : y < 37 ? 43 : y < 44 ? 44 : y < 51 ? 45 : 46) + (y >= 50 ? sway : 0);
    const turn = y >= 41 ? (y >= 49 ? 3 : 2) : 0;                // how many columns of lining show at the edge
    const drift = Math.floor((y - 25) / 9);                      // the folds lean a little as they fall
    let row = "";
    for (let x = 34; x <= edge; x++) {
      const k = edge - x, low = k % 6 < 3;                       // a scalloped hem: every other fold hangs a pixel lower
      if (k === 0) row += y === 57 && !low ? "." : "n";
      else if (y === 57) row += low ? "n" : ".";
      else if (y === 56 && !low) row += "n";
      else if (k <= turn) row += k === 1 ? "d" : k === turn ? "n" : "c";
      else row += bandR[(k + drift) % bandR.length || 1];
    }
    g = P(g, 34, y, [row]);
  }
  // our left: a narrow strip past the far arm and the far leg
  const bandL = "nrqqpoo";
  for (let y = 31 + dy; y <= 54; y++) {
    const x0 = y < 38 ? 16 : y < 46 ? 15 : 14;
    let row = ""; for (let x = x0; x <= 20; x++) row += y === 54 ? "n" : bandL[x - x0];
    g = P(g, x0, y, [row]);
  }
  return g;
};
// ---------------- one frame ----------------
const build = ({ dy = 0, blink = false, sway = 0, tassel = 0 } = {}) => {
  let g = Array.from({ length: GH }, () => ".".repeat(GW));
  g = cloak(g, dy, sway);
  // the halberd: grounded, it does not breathe
  for (let y = 18; y <= 58; y++) g = P(g, 8, y, [y % 9 === 4 ? "WIXW" : "WlXW"]);
  g = P(g, 8, 59, BUTT); g = P(g, -1, 1, HALBERD_HEAD);
  g = P(g, 12, 19, TASSEL); if (tassel) g = nudge(g, 12 + OX, 22, 15 + OX, 24, 1, 0);
  // the far leg (behind), then the near leg
  FAR_LEG.forEach((row, j) => { g = P(g, FAR_X(j), 42 + j, [row]); });
  g = P(g, 16, 57, FAR_FOOT);
  g = P(g, 29, 42, NEAR_LEG); g = P(g, 27, 58, NEAR_FOOT);   // the hips sit a column toward the weight-bearing leg
  // the tabard's skirt and the belt stay with the hips
  g = P(g, 19, 34, SKIRT); g = P(g, 24, 37, EMBLEM);
  // everything above the belt rides the breath; the far shoulder and arm go first, behind the chest
  g = P(g, 15, 17 + dy, FAR_PAULDRON); g = P(g, 13, 26 + dy, FAR_ARM); g = P(g, 7, 27, GAUNTLET);
  g = P(g, 20, 20 + dy, TORSO);
  for (let k = 0; k < 6; k++) g = P(g, 30 - 2 * k, 21 + dy + k, [k === 3 ? "OHGO" : "LQNM"]);   // the baldric and its buckle
  g = P(g, 20, 32, BELT_L); g = P(g, 31, 31, BELT_R);
  g = P(g, 32, 26 + dy, NEAR_ARM); g = P(g, 31, 14 + dy, NEAR_PAULDRON);
  g = P(g, 17, 2 + dy, HEAD.map((r) => r.padEnd(27, ".")));
  if (blink) g = P(g, 21, 14 + dy, SHUT);
  return g;
};
const BASE = build();
export const CLIPS = {
  idle: { ms: 1800, frames: [
    BASE,
    build({ sway: 1 }),
    build({ dy: 1, sway: 1, tassel: 1 }),
    build({ dy: 1, blink: true, tassel: 1 }),
    build({ dy: 1, tassel: 1 }),
    build({ tassel: 1 }),
  ] },
};
