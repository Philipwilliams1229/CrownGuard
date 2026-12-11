// Hero style round 1 (art/briefs/hero-style.md): Captain Hale of the Watch, attempt A ("straight").
// The reference's recipe: facing us, head ~40% of the height, short wide body, stubby legs, flat fills with one
// shadow tone, near-black lines only where shapes meet. Halberd grounded in his left hand (our right).
import { put, shift, nudge } from "./hero-r1-kit.js";
export const NAME = "Captain Hale, attempt A";
export const NOTE = "The reference's toy proportions on the old captain: a big sallet with a tall red crest, a grey walrus moustache under wide-set eyes, spiked pauldrons over a navy tabard and cloak, the halberd standing tall beside him.";
export const LEGEND = {
  K: "#1a1620",                 // line: gaps between shapes, outer corners
  R: "#dc3c3a", r: "#8c2430",   // red: crest, tassel (fill, shadow)
  W: "#eef2f8", M: "#b6becc", m: "#6e7688", // steel: shine, fill, shadow (sallet, plate, halberd head)
  c: "#5c6476",                 // mail coif under the chin
  G: "#ecbc46",                 // gold: brow band, tabard trim, buckle, star
  S: "#ecb68c", s: "#b8785a",   // skin (fill, shadow)
  H: "#d6d2ca", h: "#8e8a84",   // grey hair: moustache, brows (fill, shadow)
  N: "#3058a4", n: "#1a2c5a",   // navy: tabard, cloak (fill, shadow / cloak inside)
  L: "#704628", l: "#3c2416",   // leather belt (fill, shadow)
  T: "#9c6838", t: "#5c3a1e",   // halberd haft (lit, shaded)
};
// the man, and his halberd on its own grid so the breath never moves a grounded pole (the gauntlet is in BODY, over the haft)
const BODY = [
  "............................................",
  ".................RRRR.......................",
  "...............RRRRRRR......................",
  "..............RRRRRRRRr.....................",
  "............RRRRRRRRRRr.....................",
  "...........RRRRrRRRRRr......................",
  "..........RRRr.rRRRRRr......................",
  "..........RRr..rRRRRr.......................",
  ".........RRr...KrRRRrmK.....................",
  ".........Rr..KKWMrRrMMmKK...................",
  ".........r..KWWMMMMMMMMmmK..................",
  "...........KWMMMMMMMMMMMmmK.................",
  "...........KWMMMMMMMMMMMmmK.................",
  "..........KWMMMMMMMMMMMMMmmK................",
  "..........KGGGGGGGGGGGGGGGGK................",
  ".........KmmmKSSSSSSSSSSKmmmK...............",
  ".........KmmmKShhhSSShhSKmmmK...............",
  "..........KmmKSKKSSSSKKSKmmK................",
  "..........KmmKSKKSSSSKKsKmmK................",
  "..........KmmKSSSSSSSSssKmmK................",
  "......K....KmHHHHHSSHHHHHmK......K..........",
  "......WK...KHHHHHHHHHHHHHhK.....Km..........",
  "......WMK..KHhhKsSSSSsKhhhK....KMm..........",
  ".....KWMMKKKhhKKsSSSSsKKhhK.KKKMMmK.........",
  "....KWMMMMMmKKKccccccccKKMmKWMMMMMmK........",
  "....KWMMMMMmmKGGGGGGGGGGGGKWMMMMMmmK........",
  "....KMMMMMMmmKNNNNNNNNNnnnKWMMMMMmmK........",
  "....KmmmmmmmmKNNNNNNNNNnnnKmmmmmmmmK........",
  ".....KKKKKKKKNNNNGNGNGNnnnnKKKKKKKK.........",
  "....KMMMmmKMKNNNNGGGGGNnnnnKmKMMmmK.........",
  "....KMMMmmKMKNNNNNGGGNNnnnnKmKMMmmK.........",
  "....KMMMmmKMKNNNNNGKGNNnnnnKmKMMmmK.........",
  "....KMMMmmKMKNNNNNGGGNNnnnnKmKMMmmK.........",
  "....KKKKKKKMKNNNNNNNNNNnnnnKmKKKKKKKK.......",
  "....KMMMmmKMKNNNNNNNNNNnnnnKmmKMMMMMmK......",
  "....KMMMmmKMLLLLLLGGLLLLLLLLmmKWMMMMmK......",
  "....KMMMmmKMllllllGGllllllllmmKMMMMMmK......",
  "....KMMMmKKnKNNNNNNKNNNnnnnKnnnKKKKKK.......",
  "....KMMMmKKnKNNNNNNKNNNnnnnKnnnnNK..........",
  "......KNNnnnKNNNNNNKNNNnnnnKnnnnNK..........",
  ".....KNNnnnnKNNNNNNKNNNnnnnKnnnnnNK.........",
  ".....KNNnnnnKGGGGGGKGGGGGGGKnnnnnNK.........",
  ".....KNNnnnnKKKKKKKKKKKKKKKKnnnnnNK.........",
  ".....KNNnnnnKMMMmmKnnKMMMmmKnnnnnNK.........",
  ".....KNNnnnnKMMMmmKnnKMMMmmKnnnnnNK.........",
  ".....KNNnnnnKMWWmmKnnKMWWmmKnnnnnNK.........",
  "....KNNnnnnnKKKKKKKnnKKKKKKKnnnnnnNK........",
  "....KNNnnnnnKMMMmmKnnKMMMmmKnnnnnnNK........",
  "....KN.nn.nnKMMMmmKnnKMMMmmKnn.nn.NK........",
  "............KMMMmmK..KMMMmmK................",
  "...........KMMMMMmK..KMMMMMmK...............",
  "...........KMMMMMmmKKMMMMMmmK...............",
  "...........KmmmmmmmKKmmmmmmmK...............",
  "...........KKKKKKKKKKKKKKKKKK...............",
];
const HALBERD = [
  "............................................",
  "....................................W.......",
  "....................................W.......",
  "....................................Mm......",
  "...................................KMmK.....",
  ".................................K..Mm.KW...",
  "................................KmK.MmKMMW..",
  "................................Km.KMmMMMW..",
  ".................................KmmMmMMMW..",
  "..................................K.MmMMMW..",
  "....................................MmMMmW..",
  "....................................MmKmW...",
  "...................................KmmK.....",
  "...................................RTtR.....",
  "..................................RRTtRR....",
  "..................................rRTtRr....",
  "...................................rTtr.....",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Tt......",
  "....................................Mm......",
  "....................................m.......",
];
const withHalberd = (body, halb = HALBERD) => put(halb, 0, 0, body);
const BASE = withHalberd(BODY);
// the breath: everything above the waist (to the belt, row 36) down 1 px; the hand slides on the haft
const BREATH = shift(BODY, 0, 36, 0, 1);
// the blink: the eyes' top row to skin, the bottom row stays a dark lash line
const blink = (g) => put(g, 15, 17, ["SS....SS"]);
// the crest's upper mane sways a pixel to our left (its root stays on the helm); the tassel swings a pixel out
const sway = (g) => nudge(g, 9, 1, 23, 6, -1, 0);
const TASSEL = nudge(HALBERD, 33, 13, 40, 16, 1, 0);
export const CLIPS = { idle: { ms: 1800, frames: [
  BASE,
  withHalberd(BREATH),
  withHalberd(sway(BREATH)),
  withHalberd(sway(BREATH), TASSEL),
  withHalberd(BODY, TASSEL),
  blink(BASE),
] } };
