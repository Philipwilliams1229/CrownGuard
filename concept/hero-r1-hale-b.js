// Hero style round 1 (art/briefs/hero-style.md): Captain Hale of the Watch, attempt B ("taller").
// Facing us, flat blocks, a few-pixel face, on a grown-up body: head (crest to chin) ~30% of his height.
import { put, shift, nudge, swap } from "./hero-r1-kit.js";

export const NAME = "Captain Hale, attempt B";
export const NOTE = "An old soldier standing square: a wide steel sallet with a tall red crest, a big grey moustache, spiked pauldrons over a navy tabard and cloak, the halberd grounded in his left fist and standing a head above the crest.";

export const LEGEND = {
  K: "#1a1620", // near-black: gaps, eyes, outline corners
  // steel
  L: "#e4eaf2", // steel light (left / top edges, shine)
  M: "#a4aec2", // steel
  m: "#68728a", // steel shadow
  G: "#e8c04a", // gold trim (brow band, pauldron rims, buckle, tabard hem)
  // the crest and tassel
  R: "#d83a36", // red horsehair
  r: "#8c2430", // red shadow
  // face
  S: "#eab48a", // skin
  s: "#c08660", // skin shadow (under the brim)
  W: "#d0ccc4", // grey moustache and brows
  w: "#8e8a84", // grey shadow
  // cloth
  N: "#2f4f96", // navy tabard / cloak
  n: "#1c2a58", // navy shadow (cloak inside)
  // leather and wood
  B: "#6a4428", // boots, belt
  b: "#3a2418", // soles, leather shadow
  O: "#94643a", // halberd haft
  o: "#5e3c22", // haft shadow
};

const W = 46, H = 62;
const BLANK = Array.from({ length: H }, () => ".".repeat(W));

// the head: crest, sallet with gold brow band, the open face (x 8, y 6; 20 wide)
const HEAD = [
  ".....RRRRr..........", // the tall horsehair crest, its tip tossed back
  "....RRRRRRrr........",
  ".....RRRRRRr........",
  "......RRRrRr........",
  "......RRRrRr........",
  ".......RRrRr........",
  "........KRrK........", // crest socket
  "......LLMMMMmm......", // sallet dome
  "....LLMMMMMMMMmm....",
  "...LMMMMMMMMMMMMmm..",
  "..LMMMMMMMMMMMMMMmm.",
  ".LGGGGGGGGGGGGGGGGm.", // gold brow band on the flared brim
  ".mmKssssssssssssKmm.", // shadow under the brim
  "..mKSSSSSSSSSSSSKm..",
  "..mKSwwwSSSSSwwSKm..", // brows (the far one shorter)
  "..mKSKKSSSSSSKKSKm..", // eyes, 2 px tall, wide and low
  "..mKSKKSSSSSSKKSKm..",
  "..mKSSSSSSSSSSSsKm..",
  "..mWWWWWWWWWWWWWwm..", // the moustache, wider than the face
  "..Ww.KsSSSSsK.wW....", // its drooping ends, the chin
];

// the body: spiked pauldrons, breastplate, belt, navy tabard and cloak, greaves, boots (x 2, y 22; 36 wide)
const BODY = [
  "...L.........................M......", // pauldron spikes
  "...LM.......................Mm......",
  "....LLMMMMm.KMMMMMmmK.LMMMMmm.......", // pauldron tops, gorget
  "...LMMMMMMMmKMMMMMMmKMMMMMMMmm......",
  "...LMMMMMMMmGNNNNNNnGMMMMMMMmm......",
  "..NLMMMMMMmmGNNNNNNnGMMMMMMmmmN.....",
  "..NGGGGGGGGGGNNNNNNnGGGGGGGGGGN.....", // gold rims
  "..NnKLMMMmKKGNNNNNNnGKKMMMmmKnN.....", // arms leave the pauldrons
  "..NnKLMMMmKKGNNNNNNnGKKMMMmmKnN.....",
  ".NNnKLMMMmKKGNNNNNNnGKKMMMmmKnNN....",
  ".NNnKMLLMmKKGNNNNNNnGKKMMMMmKnNN....", // elbow cop
  ".NNnKLMMMmKKGNNNNNNnGKMMMMMMMMm.....", // forearm out to the haft
  ".NNnKLMMMmKKGNNNNNNnGKmmmmmmmmm.....",
  ".NNnKLMMMmKKGNNNNNNnGKnnnnnnnNN.....",
  ".NNnKLMMMmKKKGNNNNnGKKnnnnnnnNNN....", // waist
  ".NNnKLMMMmKBBBBGGGBBBBnnnnnnnNNN....", // belt and buckle
  ".NNnKLMMMmKnNNNNNNNNnnnnnnnnnNNN....", // tabard
  ".NNnKMMMMmKnNNNNNNNNnnnnnnnnnNNN....", // gauntlet
  "NNNnKLMMmmKnNNNNNNNNnnnnnnnnnNNN....",
  "NNNnKKmmmKKnNNNNNNNNnnnnnnnnnNNN....",
  "NNNnnnnnnnKnNNNNNNNNnnnnnnnnnNNN....",
  "NNNnnnnnnnKnNNNNNNNNnnnnnnnnnNNN....",
  "NNNnnnnnnnKnNNNNNNNNnnnnnnnnnNNN....",
  "NNNnnnnnnnKGGGGGGGGGGGnnnnnnnNNN....", // tabard hem
  "NNNnnnnnnnKLMMMmKMMMMmKnnnnnnNNN....", // greaves
  "NNNnnnnnnnKLMMMmKMMMMmKnnnnnnNNN....",
  "NNNnnnnnnnKLMMMmKMMMMmKnnnnnnNNN....",
  "NNNnnnnnnnKLMMMmKMMMMmKnnnnnnNNN....",
  "NNNnnnnnnnKLLMMmKMLMMmKnnnnnnNNN....", // knee cops
  "NNNnnnnnnnKMMMmmKMMMmmKnnnnnnNNN....",
  "nnnnnnnnnnKLMMMmKMMMMmKnnnnnnnnn....", // cloak hem
  "..........KLMMMmKMMMMmK.............",
  "..........KLMMMmKMMMMmK.............",
  "..........KLMMMmKMMMMmK.............",
  "..........KLMMMmKMMMMmK.............",
  "..........BBBBBb.BBBBBb.............", // boots
  "..........BBBBBb.BBBBBb.............",
  ".........BBBBBBb.BBBBBBb............",
  ".........bbbbbbb.bbbbbbb............",
];

// the halberd: spike, socket, back hook (left), crescent blade (right), red tassel (x 29, y 1)
const HALBERD = [
  ".....L........",
  ".....LM.......",
  ".....LM.......",
  ".....LM.......",
  "....KLMK......",
  "....KMmKmL....",
  "....KMmKmML...",
  ".mmmKMmKmMML..", // back hook (left), crescent blade (right), its edge lit
  "mMK.KMmKmMMML.",
  ".K..KMmKmMMML.",
  "....KMmKmMMML.",
  "....KMmKmMML..",
  "....KMmKmML...",
  "....KMmKmL....",
  ".....Oo.......",
  "...RROoR......", // tassel tie
  "...RrOo.......",
  "...RrOo.......",
  "...rrOo.......",
  "....rOo.......",
];
const HAFT = Array.from({ length: 39 }, (_, i) => (i >= 37 ? ".....Mm" : ".....Oo")); // rows 21..59, iron ferrule
// his left fist round the haft (x 32, y 32)
const FIST = [
  ".KKK.",
  "LMMMK",
  "MMMmm",
  "mMmmK",
  ".mmm.",
];

let g = put(BLANK, 2, 22, BODY);
g = put(g, 8, 4, HEAD);
g = put(g, 29, 1, HALBERD);
g = put(g, 29, 21, HAFT);
g = put(g, 32, 32, FIST);
// the feet stand on the last row: the haft's butt rests on it too
g = put(g, 34, 61, ["Mm"]);
// the pauldrons' spikes, leaning out
g = put(g, 5, 21, ["L"]);
g = put(g, 31, 21, ["m"]);
const BASE = g;

// the loop: a breath (all above the belt down 1 px, the held halberd with it), a blink, the tassel and crest stir
const breathe = (gr) => shift(gr, 0, 37, 0, 1);
const blink = (gr, dy = 0) => put(put(gr, 13, 19 + dy, ["SS"]), 21, 19 + dy, ["SS"]);
const tassel = (gr, dy = 0) => nudge(gr, 32, 17 + dy, 33, 20 + dy, -1, 0);
const crest = (gr, dy = 0) => nudge(gr, 11, 4 + dy, 22, 6 + dy, 1, 0);

const f1 = breathe(BASE);
const f2 = tassel(f1, 1);
const f3 = crest(tassel(BASE));
const f4 = blink(BASE);
export const CLIPS = { idle: { ms: 1800, frames: [BASE, f1, f2, f3, BASE, f4] } };
void swap;
