// Round 5 expression sheet (art/briefs/hero-style.md, "Round 5", step 2): a copy of hero-r5-hale-base.js, CLIPS one per
// expression, the face from FACES.
// Round 5 base (art/briefs/hero-style.md, "Round 5", step 1): round 4 face 2 with the hands made plain and smaller.
// Round 4 face 2, "in character" (art/briefs/hero-style.md, "Round 4", step 2): the base below with only the face
// redrawn (brows, eyes, nose, cheeks, moustache, mouth, the blink, and a narrowed glance as the idle's expression beat).
// Round 4 base (art/briefs/hero-style.md, "Round 4", step 1): the hands pass on round 3 version 1. Only the hands,
// wrists, forearms and grips changed (FAR_HAND, NEAR_HAND, fixed to the halberd and the hip); everything else is r3-1.
// Hero style round 3 (art/briefs/hero-style.md, "Round 3", version 1 "fixed"): Captain Hale from round 2's O2
// (the owner's pick for him), its weak spots fixed: a stronger three-quarter turn (the far shoulder tucked behind the
// moustache, the breastplate's ridge, buckle and emblem off-centre toward our left, the far side of waist and skirt
// narrower), today's halberd head (a crescent blade with two horns, a top spike and a back hook), the crest swept BACK
// low over the sallet so the head is a third of his height, longer legs. Round 2's header follows.
// Round 2: "the detailed RPG style". About three heads tall, a three-quarter turn toward our left, a dark tinted line all
// round, 4-5 tones a material in small clusters, detail in every area. The shading is TODAY's (fig-captain.js):
// the same base colours (steel #98a2b6, navy #2e4a7a, red #c8383a, gold #e0b84a, skin #e2b08a, moustache #b0aca4,
// wood #7a5232, leather #5a3c28) with the lit top / left, the body tone, the shaded right and underside, and the
// white shine on steel.
// The drawing exists once, as hand-pixelled PARTS laid on the grid by build(); the idle's frames are the same
// parts with the upper body a pixel lower (the breath), the eyes shut, the cloak hem and the tassel a pixel over.
import { put, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, round 5 expression sheet";
export const NOTE = "Seven expressions on the round 5 base, only the face changing: idle (face 2, mouth a shut line), happy (a small grim smile, cheeks up), angry (brows hard down, a glare, a hard down-turned mouth), surprised (brows lifted clear, wide eyes, a small round mouth), hurt (eyes screwed shut, teeth set), shout (a battle cry, mouth open with teeth), worn (brows up in the middle, heavy lids, eyes down).";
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
const GW = 52, GH = 62, OX = 4, LEGS = 3, KNEE = 53;   // LEGS rows added to the shins at row KNEE (round 3)   // every part below is placed in its own coordinates, OX columns in from the grid's left
// ---------------- the parts (each a small grid; "." leaves what is under it) ----------------
const HALBERD_HEAD = [   // at (-1, 4): today's head: a top spike, a crescent blade toward our left (its two horns curling back
  // toward the haft, the neck between them), a back hook curling down on our right, the gold collar
  "..........AA......",
  ".........AEDA.....",
  "...AA....AEDA.....",
  "..AEDA...AZDA.....",
  ".AEDDA...AEDA.....",
  ".AEDA....AEDA.....",
  "AEZDA....AEDA.....",
  "AEZDDAAAAAEDA.....",
  "AEZDDDDDDCEDAAAA..",
  "AEZDDCCCCCEDCDDDA.",
  "AEDDDAAAAAEDCCCBBA",
  "AEDDA....AEDAAAABA",
  ".AEDA....AEDA..ABA",
  ".ADDCA...AEDA...A.",
  "..ACBA...AEDA.....",
  "...AA....AAAA.....",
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
const FAR_ARM = [        // at (13, 30): upper arm down from the (tucked-in) pauldron, the forearm reaching to the haft
  ".....AEDCA",
  ".....AEDCA",
  ".AAAAAtBtA",
  "AEEDDDDDCA",
  "ADDCCCCCBA",
  ".AAAAAAAA.",
];
const FAR_HAND = [       // round 5: the far arm and a plain closed fist (6 x 5, no finger seams), GRID coordinates from
  ".AAAA............",  // (11, 25); it holds the grounded halberd, so it does not breathe. The haft shows above and below
  "AEEDCA...........",  // the fist; the wrist leads into a forearm that drops to a bent elbow at the waist, the upper arm
  "AEDDCAAA...AEDCA.",  // coming straight down from the pauldron to it
  "ADDCBAEEAA.AEDCA.",
  ".AAAAACDEEAAtBtA.",
  ".WlXWABCDDEEDCBA.",
  "......AABCCDDCBA.",
  "........AABCCBA..",
  "..........AAAA...",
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
const NEAR_HAND = [      // round 4, the near forearm and fist on the hip, GRID coordinates from (34, 31); it rests on the
  "......AEDDCBA",      // belt, so it does not breathe. The elbow out at the side, the forearm sloping in, the wrist
  "......AEZDCBA",      // bent down; round 5: a plain closed fist (5 x 5, no thumb or knuckles) pressed on the hip,
  "....AAEDDCBA.",      // a dark line all round
  "...AEEDDCBA..",
  "..AEDDDCBA...",
  "..ADDCCBA....",
  "..ABCCBA.....",
  "...AAAA......",
];
const TORSO = [          // at (19, 24): gorget, breastplate with its ridge (off-centre: he is turned), gold edge, mail, fauld
  ".....AEDDDCBA...",
  "...AAEZDDDCCBAA.",
  "...AEEZCDDDDCCBA",
  "...AEDZCDDDDCCBA",
  "...AEDECDDDDCCBA",
  "...AEDECDDDCCBBA",
  "...AEDECDDDCCBBA",
  "....AEDCDDDCCBA.",
  "....AOHGGGGPPOA.",
  "....AtBtBtBtBtA.",
  "....AEDDDCCCBBA.",
  "....AAAAAAAAAAA.",
];
const BELT = [           // at (21, 36): the buckle under the ridge
  "LQNOHGONNNNMML",
  "LNMOGPOMMMMMML",
];
const SKIRT = [          // the tabard's skirt, at (18, 38): narrow at the far waist, flaring; one unbroken gold hem
  "...nsrqpqrqqpqpon.",
  "...nsrqpqrsqpqpon.",
  "..nrsqpoqrsqpoqpon",
  "..nrsqpoqrrqpoqpon",
  ".nrrqqpoqrrqpoqpon",
  ".nrrqppoqrqqpoqoon",
  "nrrqqpooqrqqpooqon",
  "nrqqqpooqrqppooqon",
  "nOHGGGGGGGGGGPPPOn",
  ".nnnnnnnnnnnnnnnn.",
];
const EMBLEM = [".H.", "HGP", ".P."];                    // the Watch's gold lozenge, at (24, 41), under the buckle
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
const HEAD = [           // at (17, 6): the crest swept BACK low over the sallet and streaming down behind, the sallet,
  // gold brow band, the face, the moustache (20 rows: a third of his 59)
  "........RRRRRRRR..........",
  "......RRUVVUUTUTSRRR......",
  "......RTAAAAAASTSTTSTSRR..",
  ".....AAAEEEEDDAARSTSTSTR..",
  "....AEEZZEEDDDDCARTSTSTSR.",
  "...AEEZZEDDDDDDCCARSTSTSR.",
  "..AEEEDDDDDDDDCCCBARTSSTSR",
  "..AEDDDDDDDDDDCCBBBARTSTSR",
  "..OHHGGGGGGGGGPPPPOBARSTSR",
  "..AEEDDDDDDDCCCCBBBBARSSR.",
  "...AyYiiiimyYitBCCBA.RSR..",
  "...hfmyhymgfiitBtCBA..RR..",
  "...hjeekieeejitBtBA.......",
  "...hjexkiexxjitBtBA.......",
  "...hkikkijiijitBtA........",
  "...fyYymgyYymgtBA.........",
  "..fymmmgfmmmggtBA.........",
  "..fmgfhhhhfgmgfBA.........",
  "...ff.hjkjih.fftA.........",
  ".......hhhh...............",
];
const SHUT = ["jhhkihhhj", "jiikiiiij"];              // the blink, over the two eye rows at (21, 18): the lids as hard lines
// version 2's expression beat, at (21, 16) over the brows and eyes: the near brow drops flat into a squint and both
// pupils slide to our right, a narrowed sidelong glance (the far brow and the frown's furrow stay)
const GLANCE = [
  "yYiiiiiii",
  "fmyhymmgf",
  "jeekieeej",
  "jxekixxej",
];
// ---------------- the expressions (round 5, step 2) ----------------
// Each face is the HEAD's rows 10-18, columns 2-14 (laid at (19, 16 + dy)); only the face changes, the helm, crest,
// outline, moustache's silhouette and everything below the chin stay the base's. Letters as the LEGEND.
const F = (rows) => rows;
const FACES = {
  rest: F([                    // face 2, with the mouth a short shut line (2 px) so it never reads as open
    ".AyYiiiimyYit",
    ".hfmyhymgfiit",
    ".hjeekieeejit",
    ".hjexkiexxjit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfihhifgmgf",
    ".ff.hjkjih.ff",
  ]),
  blink: F([
    ".AyYiiiimyYit",
    ".hfmyhymgfiit",
    ".hjhhkihhhjit",
    ".hjiikiiiijit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfihhifgmgf",
    ".ff.hjkjih.ff",
  ]),
  happy: F([                   // a small grim smile: brows eased level, cheeks up, the mouth's corners lifted
    ".AyYyiiyyYyit",
    ".hgmgiigmmgit",
    ".hjeekieeejit",
    ".hjexkiexxjit",
    ".hkkkkijkkjit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfhjjhfgmgf",
    ".ff.hjhhjh.ff",
  ]),
  chuckle: F([                 // happy's beat: the cheeks push the eyes to crescents
    ".AyYyiiyyYyit",
    ".hgmgiigmmgit",
    ".hjeekieeejit",
    ".hjkkkijkkjit",
    ".hkkkkijkkjit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfhjjhfgmgf",
    ".ff.hjhhjh.ff",
  ]),
  angry: F([                   // brows hard down to the furrow, a level glare, the mouth a hard line with its corners down
    ".AyiiiiiiiyYt",
    ".hmyfhfyymgit",
    ".hjeekieeejit",
    ".hjxekixexjit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfhhhhfgmgf",
    ".ff.hhkjhh.ff",
  ]),
  snarl: F([                   // angry's beat: the nostril flares, the brows bite a pixel lower
    ".Aiiiiiiiiiit",
    ".hyyfhfyyymgt",
    ".hjeekieeejit",
    ".hjxekixexjit",
    ".hkikhijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfhhhhfgmgf",
    ".ff.hhkjhh.ff",
  ]),
  surprised: F([               // brows lifted clear of the eyes, eyes wide with white all round, a small round mouth
    ".AyYyiiyYyiit",
    ".hjjjkjjjjjit",
    ".hjexkixexjit",
    ".hjxxkixxxjit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfjeejfgmgf",
    ".ff.hjeejh.ff",
  ]),
  hurt: F([                    // a wince: brows pinched in, eyes screwed shut, teeth set
    ".Aiiiiiiiiiit",
    ".hiyfhfyiiiit",
    ".hhhhkihhhhit",
    ".hjiikiiiijit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfhxxhfgmgf",
    ".ff.hhhhhh.ff",
  ]),
  hurt2: F([                   // hurt's beat: the near eye cracks open a pixel
    ".Aiiiiiiiiiit",
    ".hiyfhfyiiiit",
    ".hhhhkihhhhit",
    ".hjiikiexijit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfhxxhfgmgf",
    ".ff.hhhhhh.ff",
  ]),
  shout: F([                   // a battle cry: angry brows, eyes wide, the mouth open under the moustache, teeth showing
    ".AyiiiiiiiyYt",
    ".hmyfhfyymgit",
    ".hjeekieeejit",
    ".hjxekixexjit",
    ".hkikkijiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfxxxxfgmgf",
    ".ff.heeeeh.ff",
  ]),
  worn: F([                    // tired: brows up in the middle, heavy lids, eyes cast down, bags, the mouth turned down
    ".Aiiyiyiiiiit",
    ".hgmyiymmggit",
    ".hjhhkihhhjit",
    ".hjeekieeejit",
    ".hkiikiiiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfihhifgmgf",
    ".ff.hhjjhh.ff",
  ]),
  wornShut: F([                // worn's beat: a slow blink
    ".Aiiyiyiiiiit",
    ".hgmyiymmggit",
    ".hjiikiiiijit",
    ".hjhhkihhhjit",
    ".hkiikiiiijit",
    ".fyYymgyYymgt",
    "fymmmgfmmmggt",
    "fmgfihhifgmgf",
    ".ff.hhjjhh.ff",
  ]),
};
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
const build = ({ dy = 0, face = "rest", sway = 0, tassel = 0 } = {}) => {
  let g = Array.from({ length: GH }, () => ".".repeat(GW));
  g = cloak(g, dy, sway);
  // round 3: the red lining shows again where the cloak parts behind the near leg, widening toward the hem
  for (let y = 46; y <= 54; y++) g = P(g, 34, y, [y < 50 ? "d" : y < 54 ? "dc" : "nn"]);
  // the halberd: grounded, it does not breathe
  for (let y = 18; y <= 58; y++) g = P(g, 8, y, [y % 9 === 4 ? "WIXW" : "WlXW"]);
  g = P(g, 8, 59, BUTT); g = P(g, -1, 4, HALBERD_HEAD);
  g = P(g, 12, 20, TASSEL); if (tassel) g = nudge(g, 12 + OX, 23, 15 + OX, 25, 1, 0);
  // legs and feet
  g = P(g, 18, 44, LEG_L); g = P(g, 16, 58, FOOT_L); g = P(g, 27, 44, LEG_R); g = P(g, 27, 57, FOOT_R);
  // the tabard's skirt and the belt stay with the hips
  g = P(g, 18, 38, SKIRT); g = P(g, 24, 41, EMBLEM);
  // everything above the belt rides the breath
  g = P(g, 19, 24 + dy, TORSO);
  for (let k = 0; k < 6; k++) g = P(g, 32 - 2 * k, 25 + dy + k, [k === 3 ? "OHGO" : "LQNM"]);   // the baldric and its buckle
  g = P(g, 21, 36, BELT);
  // round 4: both hands are fixed to what they hold or rest on; only the upper arms ride the breath
  g = P(g, 11 - OX, 25 + LEGS, FAR_HAND); g = P(g, 17, 21 + dy, FAR_PAULDRON);
  g = P(g, 32, 30 + dy, NEAR_ARM.slice(0, 4)); g = P(g, 34 - OX, 31 + LEGS, NEAR_HAND); g = P(g, 31, 18 + dy, NEAR_PAULDRON);
  g = P(g, 17, 6 + dy, HEAD);
  g = P(g, 19, 16 + dy, FACES[face]);
  // longer legs (round 3): the shin row under the knees repeated LEGS more times, the empty rows on top dropped
  g = [...g.slice(LEGS, KNEE + 1), ...Array(LEGS).fill(g[KNEE]), ...g.slice(KNEE + 1)];
  return g;
};
export const CLIPS = {
  idle:      { ms: 1600, frames: [build(), build({ dy: 1 }), build({ dy: 1, face: "blink" }), build()] },
  happy:     { ms: 1400, frames: [build({ face: "happy" }), build({ face: "happy", dy: 1 }), build({ face: "chuckle", dy: 1 }), build({ face: "happy" })] },
  angry:     { ms: 1200, frames: [build({ face: "angry" }), build({ face: "snarl" }), build({ face: "snarl" }), build({ face: "angry" })] },
  surprised: { ms: 1200, frames: [build({ face: "surprised" }), build({ face: "surprised", dy: 1 }), build({ face: "surprised" })] },
  hurt:      { ms: 1000, frames: [build({ face: "hurt", dy: 1 }), build({ face: "hurt", dy: 1 }), build({ face: "hurt2", dy: 1 })] },
  shout:     { ms: 1000, frames: [build({ face: "shout" }), build({ face: "shout", dy: -1 }), build({ face: "shout", dy: -1 }), build({ face: "shout" })] },
  worn:      { ms: 1600, frames: [build({ face: "worn", dy: 1 }), build({ face: "worn", dy: 1 }), build({ face: "wornShut", dy: 1 }), build({ face: "worn", dy: 1 })] },
};
