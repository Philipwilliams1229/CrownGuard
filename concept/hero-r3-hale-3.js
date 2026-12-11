// Hero style round 3 (art/briefs/hero-style.md, "# Round 3"): Captain Hale of the Watch, version 3, "a second eye".
// The base is Detailed 2 (concept/hero-r2-hale-o2.js): its palette, ramps, tinted dark line, face and gear are kept.
// What changed, each for one of O2's weak spots:
//  - the head: the crest lies BACK over the dome and falls behind the helmet instead of standing up, and the head
//    is 19 rows of the 59 from crest to sole (32%); the 4 rows won went to the torso, the skirt and the legs;
//  - the halberd: today's head (fig-captain.js): a long spike, a CRESCENT blade whose horns stand clear of the
//    socket, a stout back hook that turns down, the red tassel under the collar;
//  - the turn: the breastplate's ridge sits left of centre and runs down toward the belly, the far pauldron is
//    small and tucked behind the chest, the tabard's fold and lozenge sit left with a side panel in shade and a
//    hem that curves round him, the far leg is behind, narrower, darker and stands a pixel further back;
//  - the cloak: its dark red lining now shows down the far side, between the legs and beside the near leg, on
//    parts that never ride the breath; the belt is laid after the torso and keeps both its rows on every frame.
// The shading is TODAY's (fig-captain.js) as in O2: steel #98a2b6, navy #2e4a7a, red #c8383a, gold #e0b84a,
// skin #e2b08a, moustache #b0aca4, wood #7a5232, leather #5a3c28, lit top / left, white shine on steel.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, round 3, version 3";
export const NOTE = "Detailed 2 with a second eye: the crest swept back so the head is a third of him, today's halberd (spike, crescent, back hook), the chest and tabard turned with the far shoulder tucked and the far leg behind, the cloak's red lining showing down the far side and between the legs.";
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
const HALBERD_HEAD = [   // at (-3, 0): the spike, the crescent blade toward our left (horns clear of the socket), the back hook turning down, the collar
  "...........A........",
  "..........AEA.......",
  "..........AEA.......",
  "..A.......AZDA......",
  ".AEA......AEDA......",
  ".AEEA.....AEDA......",
  "AEZEDA....AEDA......",
  "AEZDDDA...AEDA.AAAA.",
  "AEZDDDDAAAAEDCDDDDCA",
  "AEZDDDDDDDCEDCCCCCBA",
  "AEZDDDDDDCBEDCBAACBA",
  "AEEDDDDAAAAEDAA.ACBA",
  "AEEDDCA...AEDA..ACBA",
  ".AEDCA....AEDA..ABA.",
  ".AECA.....AEDA...A..",
  "..AA......AAAA......",
  "..........OHGO......",
];
const TASSEL = [         // at (11, 17)
  "RR..",
  "RUTR",
  "RUTR",
  "RTSR",
  "RTSR",
  ".RR.",
];
const BUTT = ["ADCA", "ADCA", ".AA."];                 // at (7, 59)
const GAUNTLET = [       // the far fist round the haft, at (6, 28)
  ".AAAA.",
  "AEZDCA",
  "AEDDCA",
  "AABABA",
  "ADDCBA",
  ".AAAA.",
];
const FAR_ARM = [        // at (12, 26): the upper arm down from the pauldron, the forearm reaching to the haft
  "...AEDCA",
  "...AEDCA",
  ".AAAtBtA",
  "AEEDDDCA",
  "ADDCCCBA",
  ".AAAAAA.",
];
const FAR_PAULDRON = [   // at (15, 19): small and round, its inner edge behind the chest
  "..AAA..",
  ".AEEDA.",
  "AEZEDCA",
  "AEEDDCA",
  "AOHGPOA",
  "ADDCCBA",
  ".AAAAA.",
];
const NEAR_PAULDRON = [  // at (31, 15)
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
const TORSO = [          // at (19, 20): gorget, the breastplate turned (its ridge left of centre), gold edge, mail
  "......AEEDDDCBA..",
  "....AAEZEDDDCCBA.",
  "..AAEEZEDDDCCCBBA",
  ".AEEZECDDDDDCCCBA",
  ".AEEZECDDDDDCCBBA",
  ".AEEZECDDDDDCCBBA",
  ".AEDEECDDDDCCCBBA",
  ".AEDDECDDDDCCBBBA",
  "..AEDDECDDDCCBBA.",
  "..AEDDECDDCCCBBA.",
  "..AOHGGGGGPPPPOA.",
  "..AtBtBtBtBtBtBA.",
  "..AAAAAAAAAAAAAA.",
];
const BELT = [           // at (20, 33): the buckle toward the side he faces
  "LQNNOHGONNNMMML",
  "LNMMOGPOMMMMMML",
];
const SKIRT = [          // the tabard's skirt, at (18, 35): the front fold left of centre, a side panel in shade, one gold hem curving round
  ".nrsrqqqpqqpopon..",
  ".nrsrqqqpqqpopoon.",
  "nrrsrqqqpqqpoppon.",
  "nrrsrqqqpqrpoppon.",
  "nrrsrqqqpqrpoppoon",
  "nrrsqqqqpqrpopppon",
  "nrrsqqqppqrpooppon",
  "nrrqqqqppqqpoopoon",
  "nOHGqqpppqqpooPPOn",
  ".nnnGGGGGGGGPPnnn.",
  "....nnnnnnnnnn....",
];
const EMBLEM = [".H.", "HGP", ".P."];                    // the Watch's gold lozenge, at (23, 38)
const LEG_NEAR = [       // our right leg (the near one, forward, lit), at (26, 44)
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
const FOOT_NEAR = [      // at (24, 58)
  "...AEDCBA.",
  ".AAEDDCBA.",
  "AEEDDDCCBA",
  "LMMNMMMMML",
];
const LEG_FAR = [        // our left leg (the far one, behind, narrower, a tone darker), at (19, 44)
  "ADDCBA",
  "ADDCBA",
  "ADDCBA",
  "ADDCBA",
  "ADDCBA",
  "ADCCBA",
  "AEDCBA",
  "ADCCBA",
  "AACBBA",
  "ADCBBA",
  "ADDCBA",
  "ADCBBA",
  "ADCBBA",
];
const FOOT_FAR = [       // at (16, 57): a pixel further back than the near foot
  "...ADCBA.",
  ".AADDCBA.",
  "ADDDCCBBA",
  "LMMMNMMML",
];
const HEAD = [           // at (17, 3): the crest lying back over the dome and down behind it, the sallet, gold brow band, the face, the moustache
  "........RRRRRRRR........",
  "......RRUVVUTUTSRRR.....",
  "......RUVAAAAAATSTSRR...",
  ".....AAAEEEEDDAASTTSTR..",
  "....AEEZZEEDDDDCARSTSTR.",
  "...AEEZZEDDDDDDCCARTSTSR",
  "..AEEZEDDDDDDDDCCBARSTSR",
  "..AEEDDDDDDDDDCCBBBARTSR",
  "..OHHGGGGGGGGGPPPPOARSTR",
  "..AEEDDDDDDDCCCCBBBAARSR",
  "...AiyYiiyyYiitBCCBA.RR.",
  "...hifyhhfyyiitBtCBA....",
  "...hjexkjeexjitBtBA.....",
  "...hjexkijexjitBtBA.....",
  "...hkjkkijjjiitBtA......",
  "...fyYyyymmmgitBA.......",
  "..fyyymjijmmmgtBA.......",
  "..fygfjjjjifmgfBA.......",
  "...ffhjjjiih.fftA.......",
];
const SHUT = ["jhhkjhhhj", "jiikiiiij"];              // the blink, over the two eye rows at (21, 15)
// ---------------- the cloak (behind everything) ----------------
const P = (g, x, y, rows) => put(g, x + OX, y, rows);
const HEM = 57;
const cloak = (g, dy, sway) => {
  // the red lining, seen behind and between the legs: it hangs from the hips, so it never rides the breath
  const lin = "cdccdcccddccdccdccdc";
  for (let y = 44; y <= 55; y++) g = P(g, 16, y, [y === 55 ? "n".repeat(20) : y === 54 ? "d".repeat(20) : lin]);
  // our left: the far edge of the cloak, its navy rim rolled toward us and the lining inside it
  for (let y = 27; y <= 55; y++) {
    const x0 = y < 36 ? 15 : y < 46 ? 14 : 13;
    let row = ""; for (let x = x0; x <= 18; x++) row += y === 55 ? "n" : "nrqcdc"[x - x0];
    g = P(g, x0, y, [row]);
  }
  // our right: the long outer side, in the body's shade; under the skirt it stands off the near leg, the lining between
  const bandR = "noppqpooppqpoop";
  for (let y = 25 + dy; y <= HEM; y++) {
    const edge = (y < 30 ? 42 : y < 37 ? 43 : y < 46 ? 44 : 45) + (y >= 51 ? sway : 0);
    const drift = Math.floor((y - 25) / 9);                      // the folds lean a little as they fall
    const xs = y >= 46 ? 36 : 34;
    let row = "";
    for (let x = xs; x <= edge; x++) {
      const k = edge - x, low = k % 6 < 3;                       // a scalloped hem: every other fold hangs a pixel lower
      row += k === 0 ? "n" : y === HEM ? (low ? "n" : ".") : y === HEM - 1 && !low ? "n" : x === xs && y >= 46 ? "n" : bandR[(k + drift) % bandR.length || 1];
    }
    g = P(g, xs, y, [row]);
  }
  return g;
};
// ---------------- one frame ----------------
const build = ({ dy = 0, blink = false, sway = 0, tassel = 0 } = {}) => {
  let g = Array.from({ length: GH }, () => ".".repeat(GW));
  g = cloak(g, dy, sway);
  // the halberd: grounded, it does not breathe
  for (let y = 17; y <= 58; y++) g = P(g, 7, y, [y % 9 === 4 ? "WIXW" : "WlXW"]);
  g = P(g, 7, 59, BUTT); g = P(g, -3, 0, HALBERD_HEAD);
  g = P(g, 11, 17, TASSEL); if (tassel) g = nudge(g, 11 + OX, 20, 14 + OX, 22, 1, 0);
  // the far shoulder and arm, behind the chest
  g = P(g, 15, 19 + dy, FAR_PAULDRON); g = P(g, 12, 26 + dy, FAR_ARM); g = P(g, 6, 28, GAUNTLET);
  // legs and feet: the far one first
  g = P(g, 19, 44, LEG_FAR); g = P(g, 16, 57, FOOT_FAR); g = P(g, 26, 44, LEG_NEAR); g = P(g, 24, 58, FOOT_NEAR);
  // the tabard's skirt stays with the hips
  g = P(g, 18, 35, SKIRT); g = P(g, 23, 38, EMBLEM);
  // everything above the belt rides the breath
  g = P(g, 19, 20 + dy, TORSO);
  for (let k = 0; k < 6; k++) g = P(g, 31 - 2 * k, 21 + dy + k, [k === 3 ? "OHGO" : "LQNM"]);   // the baldric and its buckle
  g = P(g, 20, 33, BELT);                                                                        // laid last over the waist: two rows on every frame
  g = P(g, 32, 26 + dy, NEAR_ARM); g = P(g, 31, 15 + dy, NEAR_PAULDRON);
  g = P(g, 17, 3 + dy, HEAD);
  if (blink) g = P(g, 21, 15 + dy, SHUT);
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
