// Round 5, step 3 (art/briefs/hero-style.md, "Round 5", four directions): Captain Hale from the SIDE, drawn on the
// round 5 base (concept/hero-r5-hale-base.js: round 4 face 2 with the calmer hands). Two drawings, not a mirror:
//   CLIPS.idle  = facing LEFT.  The halberd is in his RIGHT hand, which is now the FAR side: the pole stands ahead of
//                 him, drawn behind everything of his (its back hook passes behind his face); his far fist grips it,
//                 the far forearm in shade coming out from behind the chest. His LEFT fist is on his near hip, the
//                 elbow out behind him over the cloak.
//   CLIPS.right = facing RIGHT. The halberd is in his RIGHT hand on the NEAR side: the near arm reaches forward over the
//                 chest to the fist on the haft, the pole and its hook drawn over him; his LEFT fist is on the far hip,
//                 only the elbow showing past his back.
// The blade faces the way he faces in both. ONE sun, upper left, in both: the shared parts are laid out once for the
// left view; the right view lays them out mirrored and RE-LIT (every run of one material is turned back round so its
// lit end stays on the left: relight() below), then the face, the arms and the halberd are drawn for that view.
// Same grid as the base (52 x 62), the same height (61 px), head (20 rows), palette, line and ramps; the idle is the
// base's rhythm: a breath, the cloak's hem, the tassel, a blink, a narrowed scowl (the near brow drops).
import { put } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, round 5, side views (left and right)";
export const NOTE = "True profiles of the round 5 base: sallet and swept-back crest, the heavy brow, one narrowed eye, the nose, the drooping walrus moustache over a hard mouth, the jaw. Facing left the halberd is on the far side, ahead of him and behind his face; facing right it is on the near side in the reaching hand. Lit from the upper left in both.";
export const LEGEND = {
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
const GW = 52, GH = 62;
const blank = () => Array.from({ length: GH }, () => ".".repeat(GW));
const lay = (g, layer) => put(g, 0, 0, layer);                      // a full-size layer over a grid
// ---- re-lighting a mirrored layer: each run of one material's tones is turned back round ----
const FAM = {};
["BCDEZt", "opqrs", "cd", "STUV", "ijk", "gmyY", "PGH", "XIl", "MNQ"].forEach((s, k) => [...s].forEach((ch) => { FAM[ch] = k; }));
const relight = (layer) => layer.map((row) => {
  const a = [...row].reverse();
  for (let x = 0; x < a.length;) {
    const f = FAM[a[x]]; if (f === undefined) { x++; continue; }
    let e = x; while (e + 1 < a.length && FAM[a[e + 1]] === f) e++;
    const run = a.slice(x, e + 1).reverse(); for (let k = 0; k <= e - x; k++) a[x + k] = run[k];
    x = e + 1;
  }
  return a.join("");
});
// ======================= the LEFT view's parts (grid coordinates) =======================
const HEAD = [           // at (14, 3): sallet with its tail, the crest swept back and hanging behind, the brow band,
  // then the face under the brim: bushy grey brow, one narrowed eye, a big nose, the walrus moustache, the hard jaw
  ".......RRRRRRR..........",
  ".....RRUVVUUTURRR.......",
  "....RUVVUUTUTSTSTRR.....",
  "...AAAAAAATUSTSTSTSRR...",
  "..AEEZZEEDDARTSTSTSTSR..",
  ".AEEZZEEDDDDARSTSTSTSR..",
  ".AEZEEDDDDDDCARTSTSTSR..",
  "AEEEDDDDDDDCCCARSTSTR...",
  "AEDDDDDDDDCCCBBARSTSR...",
  "OHHGGGGGGGGPPPPOARSSR...",
  "AEEDDDDDDDCCCCBBBARSR...",
  ".fyYYmiiiAEDCCCBBBBARR..",
  ".fmgfiiiiAEDCCBBBBBA....",
  "..hexkjiiAtDCCBBBBBA....",
  ".hkjkkjiiAtDCCBBBBBBA...",
  "hkkkjjjiitBtCCBBBBBBA...",
  ".fyYymgjitBtCBBBBBBBA...",
  "fymmmgfjitBtAAAAAAAA....",
  "fmgfhhjiitBtA...........",
  ".f.hjhhhitBtA...........",
];
const SHUT = ["..hhhkji"];          // the blink, over the eye row at (14, 16)
const SCOWL = [".fyYYmiii", "..hexijii"];   // the brow drops a pixel over the eye: a narrowed glare, at (14, 15)
const TORSO = [          // at (17, 21): gorget, breastplate bulging forward, its gold edge, mail, fauld
  ".....AEDDCBA....",
  "....AEZDDDCBA...",
  "...AEEZDDDCCBA..",
  "..AEEZDDDDDCCBA.",
  ".AEZEDDDDDDDCCBA",
  "AEZEDDDDDDDDCCBA",
  "AEZEDDDDDDDCCCBA",
  "AEEDDDDDDDDCCCBA",
  ".AEDDDDDDDDCCBA.",
  ".AOHGGGGGGGGPPOA",
  "..AtBtBtBtBtBtA.",
  "..AEDDDDDDCCCBA.",
  "..AAAAAAAAAAAAA.",
];
const BALDRIC = [        // across the chest from the near shoulder down to the far hip, at (19, 23)
  "......LN",
  ".....LQN",
  "....OHGO",
  "...LQN..",
  "..LQN...",
  ".LQN....",
];
const BELT = ["LQOHGONNNNNMML", "LNOGPOMMMMMMML"];   // at (18, 33): the buckle at the front
const SKIRT = [          // at (16, 35): the tabard's skirt from the side, lit at the front edge; the gold hem
  "..nsrqqpqqpppon.",
  "..nsrqqpqqpppon.",
  ".nsrqqpqqqppoon.",
  ".nsrqqpqqqppoon.",
  ".nsrqqppqqppoon.",
  "nsrqqpqqqpppoon.",
  "nsrqqppqqqppoon.",
  "nsrqqppqqqpooon.",
  "nOHGGGGGGGGPPPOn",
  ".nnnnnnnnnnnnnn.",
];
const NEAR_LEG = [       // at (19, 45): the near leg, the knee cop forward
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  "AEZEDCBA",
  "AEEDDCBA",
  ".AADDCBA",
  ".AEDDCBA",
  ".AEZDCBA",
  ".AEDDCBA",
  ".AEDDCBA",
  ".AEDCCBA",
  ".AEDCCBA",
];
const NEAR_FOOT = [      // at (14, 58): the sabaton, toe pointing the way he faces
  "......AEDDCBA",
  "...AAAEEDDCBA",
  ".AAEEEDDDCCBA",
  "LMMMNMMMMMMML",
];
const FAR_LEG = [        // at (24, 45): the far leg a step back, a tone darker
  ".ADDCBA",
  ".ADDCBA",
  ".ADDCBA",
  ".ADDCBA",
  "ADDDCBA",
  "ADDCCBA",
  ".AACCBA",
  ".ADDCBA",
  ".ADDCBA",
  ".ADDCBA",
  ".ADCCBA",
  ".ADCCBA",
  ".ADCCBA",
];
const FAR_FOOT = [       // at (23, 58)
  ".ADDCBBA..",
  ".ADDCCBBAA",
  "ADDDCCBBBA",
  "LMMMMMMMML",
];
const PAULDRON = [       // the near pauldron with its ridge (the front's raised comb, seen along its length), at (22, 18)
  "....AAA.....",
  "...AEEDA....",
  "..AAEEDDAA..",
  ".AEEZZDDCBA.",
  "AEZZEDDDCCBA",
  "AEZEDDDDCCBA",
  "AEEDDDDDCCBA",
  "AOHGGGGGPPOA",
  "AEEDDDDCCBBA",
  ".AEDDDCCBBA.",
  ".AEDDCCBBBA.",
  "..AAAAAAAA..",
];
const HIP_ARM = [        // the near arm, fist on the hip: at (24, 29); the elbow out behind him
  "...AEDCBA....",
  "....AEDCBA...",
  ".....AtBtBA..",
  ".....AEZDCBA.",
  "....AEEDDCBBA",
  ".AAAEEDDCBBA.",
  "AEEDDCBAAAA..",
  "AEDDCA.......",
  "ABCCBA.......",
  ".AAAA........",
];
const HALBERD_HEAD = [   // the base's head (top spike, crescent blade, back hook, gold collar), at (0, 0)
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
const TASSEL = ["RR..", "RUTR", "RUTR", "RTSR", "RTSR", ".RR."];
const halberd = (tassel = 0) => {          // the whole halberd as a layer, the haft at x 9..12, grounded on row 61
  let g = blank();
  for (let y = 18; y <= 58; y++) g = put(g, 9, y, [y % 9 === 4 ? "WIXW" : "WlXW"]);
  g = put(g, 9, 59, ["ADCA", "ADCA", ".AA."]);
  g = put(g, 0, 1, HALBERD_HEAD);
  g = put(g, 5 + tassel, 18, TASSEL);
  return g;
};
const FAR_FIST = [       // LEFT view: the far fist round the haft and the far forearm (in shade) from behind the chest,
  ".AAAA........",      // at (8, 26)
  "ADDCA..AAAAA.",
  "ADDCBAAACCBBA",
  "ABCCBACCBBBA.",
  "ADCBAAAAAA...",
  ".AAAA........",
];
const cloak = (sway) => {                // behind him: from the shoulders down his back, folds along the outer edge
  let g = blank();
  const band = "noppqpooppqpoop";
  for (let y = 22; y <= 56; y++) {
    const edge = (y < 27 ? 33 : y < 34 ? 35 : y < 42 ? 37 : y < 49 ? 39 : 40) + (y >= 49 ? sway : 0);
    let row = "";
    for (let x = 27; x <= edge; x++) {
      const k = edge - x, low = k % 6 < 3;
      row += k === 0 ? (y === 56 && !low ? "." : "n") : y === 56 ? (low ? "n" : ".") : y === 55 && !low ? "n" : band[(k + Math.floor((y - 22) / 9)) % band.length || 1];
    }
    g = put(g, 27, y, [row]);
  }
  for (let y = 45; y <= 54; y++) g = put(g, 30, y, [y < 49 ? "d" : "dc"]);   // the red lining where it parts
  return g;
};
// the body's shared layers (LEFT view); dy = the breath (everything above the belt a pixel lower)
const legsLayer = () => {
  let g = blank();
  g = put(g, 24, 45, FAR_LEG); g = put(g, 23, 58, FAR_FOOT);
  g = put(g, 19, 45, NEAR_LEG); g = put(g, 14, 58, NEAR_FOOT);
  g = put(g, 16, 35, SKIRT);
  return g;
};
const torsoLayer = (dy) => {
  let g = blank();
  g = put(g, 17, 21 + dy, TORSO); g = put(g, 19, 23 + dy, BALDRIC);
  g = put(g, 18, 33, BELT);
  return g;
};
const headLayer = (dy, blink, scowl) => {
  let g = put(blank(), 14, 3 + dy, HEAD);
  if (scowl) g = put(g, 14, 14 + dy, SCOWL);
  if (blink) g = put(g, 14, 16 + dy, SHUT);
  return g;
};
const left = ({ dy = 0, blink = false, scowl = false, sway = 0, tassel = 0 } = {}) => {
  let g = cloak(sway);
  g = lay(g, halberd(tassel));
  g = put(g, 8, 26, FAR_FIST);
  g = lay(g, legsLayer());
  g = lay(g, torsoLayer(dy));
  g = put(g, 24, 29 + dy, HIP_ARM.slice(0, 5)); g = put(g, 24, 34, HIP_ARM.slice(5));
  g = put(g, 22, 18 + dy, PAULDRON);
  g = lay(g, headLayer(dy, blink, scowl));
  return g;
};
// ======================= the RIGHT view =======================
const RIGHT_ARM = [      // RIGHT view: the near arm reaching forward over the chest to the fist on the haft, at (27, 25)
  "..AEDCBA........",
  "..AEDDCBA.......",
  "..AtBtBtBA......",
  "...AEZDDDCAAAA..",
  "....AAEEDDDDCBA.",
  "......AAAAAAAA..",
];
const NEAR_FIST = [      // its fist round the haft (the haft x 39..42), at (38, 27)
  ".AAAA.",
  "AEZDCA",
  "AEDDCA",
  "ADDCBA",
  ".AAAA.",
];
const FAR_ELBOW = [      // RIGHT view: the far arm's elbow, out behind his back (his left fist is on the far hip), at (12, 30)
  "..AAA.",
  ".ACCBA",
  "ACCBBA",
  "ABBBA.",
  ".AAA..",
];
const right = ({ dy = 0, blink = false, scowl = false, sway = 0, tassel = 0 } = {}) => {
  let g = put(blank(), 13, 30, FAR_ELBOW);   // hidden by drawing: under the cloak, its point showing past the cloak's edge
  g = lay(g, relight(cloak(sway)));
  g = lay(g, relight(legsLayer()));
  g = lay(g, relight(torsoLayer(dy)));
  g = put(g, 27, 25 + dy, RIGHT_ARM.slice(0, 3)); g = put(g, 27, 28, RIGHT_ARM.slice(3));
  g = lay(g, relight(put(blank(), 22, 18 + dy, PAULDRON)));
  g = lay(g, relight(headLayer(dy, blink, scowl)));
  g = lay(g, relight(halberd(tassel)));      // the near side: the pole and its back hook over him
  g = put(g, 38, 27, NEAR_FIST);
  return g;
};
const loop = (view) => [view(), view({ dy: 1, sway: 1, tassel: 1 }), view({ dy: 1, blink: true, tassel: 1 }), view({ scowl: true, sway: 1 })];
export const CLIPS = {
  idle: { ms: 1200, frames: loop(left) },
  right: { ms: 1200, frames: loop(right) },
};
