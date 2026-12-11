// Hero style round 2 (art/briefs/hero-style.md, "O1, O2 and O3"): Captain Hale of the Watch, attempt O2,
// "the detailed RPG style". About three heads tall, a three-quarter turn toward our left, a dark tinted line all
// round, 4-5 tones a material in small clusters, detail in every area. The shading is TODAY's (fig-captain.js):
// the same base colours (steel #98a2b6, navy #2e4a7a, red #c8383a, gold #e0b84a, skin #e2b08a, moustache #b0aca4,
// wood #7a5232, leather #5a3c28) with the lit top / left, the body tone, the shaded right and underside, and the
// white shine on steel.
// The drawing exists once, as hand-pixelled PARTS laid on the grid by build(); the idle's frames are the same
// parts with the upper body a pixel lower (the breath), the eyes shut, the cloak hem and the tassel a pixel over.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, attempt O2";
export const NOTE = "The old captain turned three-quarters, halberd grounded in his far fist, the near fist on his hip, elbow out, a foot forward. Steel plate with gold edges, a baldric and buckle, a navy tabard with a gold hem under a navy cloak lined in dark red, the tall red crest sweeping back. Today's own ramps and upper-left light.";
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
const HALBERD_HEAD = [   // at (-1, 2): spike, a broad crescent blade toward our left (horns clear of the socket), back hook, collar
  "..........AA......",
  ".........AEDA.....",
  ".........AEDA.....",
  ".........AZDA.....",
  "..AAA....AEDA.....",
  ".AEEDA...AEDA.....",
  "AEZEDDA..AEDAAAAA.",
  "AEZEDDDAAAEDCDDDCA",
  "AEZDDDDDDCEDCBBBCA",
  "AEZDDDDDDCEDCAAACA",
  "AEEDDDDCCBEDCA.ABA",
  "AEEDDDCBAAEDA...A.",
  ".AEDDCBA.AEDA.....",
  ".AEDCBA..AEDA.....",
  "..AAAA...AAAA.....",
  ".........OHGO.....",
];
const TASSEL = [         // at (12, 18)
  "RR..",
  "RUTR",
  "RUTR",
  "RTSR",
  "RTSR",
  ".RR.",
];
const BUTT = ["ADCA", "ADCA", ".AA."];                 // at (8, 59)
const GAUNTLET = [       // the far fist round the haft, at (7, 31)
  ".AAAA.",
  "AEZDCA",
  "AEDDCA",
  "AABABA",
  "ADDCBA",
  ".AAAA.",
];
const FAR_ARM = [        // at (13, 30): upper arm down from the pauldron, the forearm reaching to the haft
  "...AEDCA",
  "...AEDCA",
  ".AAAtBtA",
  "AEEDDDCA",
  "ADDCCCBA",
  ".AAAAAA.",
];
const FAR_PAULDRON = [   // at (15, 21)
  ".A......",
  ".AEA....",
  ".AEDAAA.",
  "AEZEDDCA",
  "AEEDDDCA",
  "AEDDDCCA",
  "AOHGGPOA",
  "ADDDCCBA",
  ".AAAAAA.",
];
const NEAR_PAULDRON = [  // at (31, 18)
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
const NEAR_ARM = [       // at (32, 30): upper arm, mail at the elbow, the elbow cop out, the fist back on the hip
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
const TORSO = [          // at (19, 24): gorget, breastplate with its ridge, gold edge, mail and two fauld lames
  "....AEEDDDCBA...",
  "..AAEZEDDDCCBAA.",
  ".AEEEDEZCDDDCCBA",
  ".AEEDDEZCDDDCCBA",
  ".AEDDDEECDDDCCBA",
  ".AEDDDDECDDCCBBA",
  ".AEDDDDECDDCCBBA",
  "..AEDDDDCDDCCBA.",
  "..AOHGGGGGGPPOA.",
  "..AtBtBtBtBtBtA.",
  "..AEDDDDCCCCBBA.",
  "..AAAAAAAAAAAAA.",
];
const BELT = [           // at (19, 36)
  "LQNNNNOHGONNNMML",
  "LNMMMMOGPOMMMMML",
];
const SKIRT = [          // the tabard's skirt, at (18, 38): one unbroken gold hem
  ".nrsrqqpqrqqpqpon.",
  ".nrsrqqpqrsqpqpon.",
  "nrsrqqpoqrsqpoqpon",
  "nrsrqqpoqrrqpoqpon",
  "nrrqqqpoqrrqpoqpon",
  "nrrqqppoqrqqpoqoon",
  "nrrqqpooqrqqpooqon",
  "nrqqqpooqrqppooqon",
  "nOHGGGGGGGGGGPPPOn",
  ".nnnnnnnnnnnnnnnn.",
];
const EMBLEM = [".H.", "HGP", ".P."];                    // the Watch's gold lozenge, at (22, 41)
const LEG_L = [          // our left leg (forward), at (18, 44)
  ".ADDDCA.",
  ".AEDDCA.",
  ".AEDDCA.",
  ".AEDDCBA",
  ".AEDDCBA",
  "AAEEDCAA",
  "AEZEDCBA",
  "AEEDDCBA",
  ".AADCBA.",
  ".AEDDCA.",
  ".AEZDCA.",
  ".AEDDCA.",
  ".AEDCBA.",
  ".AEDCBA.",
];
const FOOT_L = [         // at (16, 58)
  "...AEDCBA.",
  ".AAEDDCBA.",
  "AEEDDDCCBA",
  "LMMNMMMMML",
];
const LEG_R = [          // our right leg (set back, a tone darker), at (27, 44)
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  ".ADDCBA.",
  "AADDCBAA",
  "AEEDCBBA",
  "ADDCCBBA",
  ".AACBBA.",
  ".ADDCBA.",
  ".AEDCBA.",
  ".ADDCBA.",
  ".ADCCBA.",
];
const FOOT_R = [         // at (27, 57)
  ".ADDCBA..",
  ".ADDCBBAA",
  "ADDDCCBBA",
  "LMMMNMMML",
];
const HEAD = [           // at (17, 2): the crest sweeping back, the sallet, gold brow band, the face, the moustache
  "...........RRRR.........",
  ".........RRUVUTRR.......",
  "........RUVVUTUTSRR.....",
  ".......RUVUTUTSTTSTR....",
  "......RUVTUTTSTTSTTSR...",
  "......RTAAAAAASTSTTSTR..",
  ".....AAAEEEEDDAARSTSTSR.",
  "....AEEZZEEDDDDCARTSTSR.",
  "...AEEZZEDDDDDDCCARSTSR.",
  "...AEEZEDDDDDDDCCBARSTSR",
  "..AEEEDDDDDDDDCCCBARTSSR",
  "..AEDDDDDDDDDDCCBBBARTSR",
  "..OHHGGGGGGGGGPPPPOBARSR",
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
const SHUT = ["jhhkjhhhj", "jiikiiiij"];              // the blink, over the two eye rows at (21, 18)
// ---------------- the cloak (behind everything): generated rows of fold bands along its outer edge ----------------
const P = (g, x, y, rows) => put(g, x + OX, y, rows);
const cloak = (g, dy, sway) => {
  // the lining, seen between and behind the legs
  for (let y = 44; y <= 54; y++) g = P(g, 20, y, [y === 54 ? "ddddddddddddddd" : "dccdcccddccdccd"]);
  g = P(g, 20, 55, ["nnnnnnnnnnnnnnn"]);
  // our right: the long side, in the body's shade
  const bandR = "noppqpooppqpoop";
  for (let y = 29 + dy; y <= 56; y++) {
    const edge = (y < 34 ? 42 : y < 41 ? 43 : y < 50 ? 44 : 45) + (y >= 50 ? sway : 0);
    const drift = Math.floor((y - 29) / 9);                      // the folds lean a little as they fall
    let row = "";
    for (let x = 34; x <= edge; x++) {
      const k = edge - x, low = k % 6 < 3;                       // a scalloped hem: every other fold hangs a pixel lower
      row += k === 0 ? (y === 56 && !low ? "." : "n") : y === 56 ? (low ? "n" : ".") : y === 55 && !low ? "n" : bandR[(k + drift) % bandR.length || 1];
    }
    g = P(g, 34, y, [row]);
  }
  // our left: a narrow strip past the far arm, catching the light
  const bandL = "nrqqpoo";
  for (let y = 35 + dy; y <= 54; y++) {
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
  g = P(g, 8, 59, BUTT); g = P(g, -1, 2, HALBERD_HEAD);
  g = P(g, 12, 18, TASSEL); if (tassel) g = nudge(g, 12 + OX, 21, 15 + OX, 23, 1, 0);
  // legs and feet
  g = P(g, 18, 44, LEG_L); g = P(g, 16, 58, FOOT_L); g = P(g, 27, 44, LEG_R); g = P(g, 27, 57, FOOT_R);
  // the tabard's skirt and the belt stay with the hips
  g = P(g, 18, 38, SKIRT); g = P(g, 22, 41, EMBLEM);
  // everything above the belt rides the breath
  g = P(g, 19, 24 + dy, TORSO);
  for (let k = 0; k < 6; k++) g = P(g, 30 - 2 * k, 25 + dy + k, [k === 3 ? "OHGO" : "LQNM"]);   // the baldric and its buckle
  g = P(g, 19, 36, BELT);
  g = P(g, 13, 30 + dy, FAR_ARM); g = P(g, 15, 21 + dy, FAR_PAULDRON); g = P(g, 7, 31, GAUNTLET);
  g = P(g, 32, 30 + dy, NEAR_ARM); g = P(g, 31, 18 + dy, NEAR_PAULDRON);
  g = P(g, 17, 2 + dy, HEAD);
  if (blink) g = P(g, 21, 18 + dy, SHUT);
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
