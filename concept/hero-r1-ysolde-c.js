// Hero style round 1 (art/briefs/hero-style.md): Ysolde the Stormcaller, attempt C, "our finish".
// The reference's proportions and stance (facing us, a big head, a short bell of a body), finished the game's way:
// a one-pixel outline that is a dark tint of the colour it bounds, one sun from the upper left (a lit left / top
// edge, a shaded right / under side, three flat tones a material), a pixel of shine on the silver.
// The drawing exists once, as two grids: BODY (her, with the hand that holds the staff) and STAFF (the staff alone,
// planted on the ground, so a breath moves her hand down it and never the staff).
import { put, shift, nudge, swap } from "./hero-r1-kit.js";
export const NAME = "Ysolde the Stormcaller, attempt C";
export const NOTE = "A big head under a long fall of white hair that frames the whole figure, a bright indigo bell of a robe with silver belt and hem, the grey mantle as a collar, and a chunky staff beside her with the blue crystal held up level with her brow; outlined and lit the way the game's figures are.";
export const LEGEND = {
  // white hair: lit, body, shade, line
  H: "#ffffff", h: "#e3e8f6", g: "#b3bad8", G: "#7a82a8",
  // skin: lit, body, shade, line
  S: "#f8dfc4", s: "#edc9a8", t: "#d2a284", T: "#8e6450",
  // face: eye, blush, lips
  I: "#2a1c2c", U: "#e9a79a", L: "#c47c78",
  // indigo robe: lit, body, shade, line
  B: "#7570d6", b: "#4f4ab0", n: "#383488", N: "#1f1c54",
  // grey mantle: lit, body, shade, line
  M: "#a2aabe", m: "#7c8498", k: "#5d6378", K: "#383c50",
  // silver trim and the staff's claw: shine, body, shade, line
  V: "#f6f8ff", v: "#c8d0e4", w: "#8e98b6", W: "#56607e",
  // staff wood: lit, shade, line
  D: "#9a744e", e: "#5a4028", E: "#2e2016",
  // storm crystal: white core, lit, body, shade, line
  C: "#ffffff", c: "#dcf4ff", x: "#9cdcff", y: "#58a8e4", Y: "#2c6aa6",
  // boots: lit, body, line
  P: "#4a4668", o: "#33304c", O: "#1a1830",
};
const BODY = [
  "..........................................",
  "..........................................",
  "..........................................",
  "..........................................",
  "..........................................",
  "......................GGGGGGG.............",
  "....................GGHHgHHHHGG...........",
  "..................GHHHHhgHhhhHHGG.........",
  ".................GHHhhghgHHghhhHHG........",
  "................GHHHhghhghhhghhhhHG.......",
  "................GHHhghhhghhhhghhhgG.......",
  "...............GHhhghhhhghhhhhghhhgG......",
  "...............GHhghhhhhghhhhhhghhgG......",
  "..............GHhghhhhhhgggghhhhhhhgG.....",
  "..............GHhghhhhgSSSSSghhhhghgG.....",
  "..............GHghhhgSSsssssstghhghgG.....",
  "..............GHghhgSssssssssstghhggG.....",
  "..............GHghhgSsGGsssGGGtghhggG.....",
  "..............GHghhgSssssssssstghhggG.....",
  "..............GHghhgSsIIsssIIstghhggG.....",
  "............GGhhghhgSsIIsssIIstghhghhGG...",
  "............GHhhghhgSUsssssssUtghhghhHG...",
  "............GHghghhhTSsssLLsstThhhghggG...",
  "............GHghghhhhTtssssstThhhhghggG...",
  "............GHghghhhhgTTTTTTTghhhhghggG...",
  "............GHgHhhhhhKKKKKKKKKhhhhhhggG...",
  "............GHgHhhKKKMMMMMMMMMKKKhhHggG...",
  "............GHgHKKMMMmmmVvWmmmMMMKKHggG...",
  "............GHgKMMmmmmmmvxwmmmmmmMMKggG...",
  "............GHgKMmmmmmmmWwWmmmmmmmkKggG...",
  "...........GHHNKMmmmmmmkKbKMmmmmmmkKghgG..",
  "...........GHNBbKMkmmmkKbbbKMmmmkkKHghgG..",
  "...........NNBbbbKKkkkKbbbbbKMkkKKNHghgG..",
  "......TTTTTVBbbbbnNKKKbbbbbbNKKKbnNHghgG..",
  "......TSSSTvbbbbnNBbbbbbbbbbNBbbnNhHghgG..",
  "......TSstTvbbbnNBbbbbbbbbbNBbbbnNNHghgG..",
  "......TSttTvbnnNNBbbbbbbbbbNVbbnNnNHghgG..",
  "......TTTTTWnNNHNBbbbbbbbSSsvbbnNnNHghgG..",
  "...........GNhhHNBbbbbbbSsstvnnNnnNHghgG..",
  "...........GHhhHNBbbbbbbTTTTwNNbnnNHhhgG..",
  "...........GGhhNVvvvvvvvvvvvvvvvvvvNhhGG..",
  ".............GHNVwwwwwwwwwwwwwwwwwwNgG....",
  ".............GGNBbBbbvwbbbnbbbbbbnnNGG....",
  "...............NBbBbbvwbbbnbbbbbbnnN......",
  "..............NBbbBbbvwbbbnbbbnbbbnnN.....",
  "..............NBbbBbbvwbbbnbbbnbbbnnN.....",
  "..............NBbbBbbvwbbbnbbbnbbbnnN.....",
  "..............NBbbBbbvwbbbnbbbnbbbnnN.....",
  "..............NBbbBbbWWbbbnbbbnbbbnnN.....",
  ".............NBbbbBbbbbbbbnbbbnbbbbnnN....",
  ".............NBbbbBbbbbbbbnbbbnbbbbnnN....",
  ".............NVvvvvvvvvvvvvvvvvvvvvvvN....",
  ".............NVwwwwwwwwwwwwwwwwwwwwwwN....",
  "............NBbbbbbbbbbbbbbbbbbbbbbbnnN...",
  "............NBnnnnnnnnnnnnnnnnnnnnnnnnN...",
  "............NNNNNNNNNNNNNNNNNNNNNNNNNNN...",
  "...................OPPPO...OPPPO..........",
  "...................OOOOO...OOOOO..........",
];
const STAFF = [
  "..........................................",
  "..........................................",
  ".......YY.................................",
  "......YccY................................",
  ".....YCxxcY...............................",
  "....YcCCxxcY..............................",
  "...WYcxxxxyYW.............................",
  "...WWYcxxyYWW.............................",
  "...WWYcyyyYWW.............................",
  "...WW.YYYY.WW.............................",
  "...WVWWWWWWwW.............................",
  "...WWVVVVVVWW.............................",
  ".....WVwwwW...............................",
  ".....WWWWWW...............................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EDeE................................",
  "......EEEE................................",
];
// ---- frames ----
const WAIST = 45;                                           // rows 0..45 are everything above the waist
const stand = (body, staff) => put(staff, 0, 0, body);      // the staff behind, her hand over it
const down = (g) => shift(g, 0, WAIST, 0, 1);               // a breath: everything above the waist 1 px down
const blink = (g) => put(g, 22, 19, ["ss...ss", "TT...TT"]);
const sway = (g) => put(nudge(g, 11, 39, 14, 42, -1, 0), 36, 42, ["gG", "GG"]);   // the hair's ends stir: the left kick out a pixel, the right hang a pixel longer
const lit = (g) => put(g, 14, 8, ["...x", "..x.", "..x.", ".x..", ".x..", "x...", "x..."]);   // the flare's light on the edge of her hair
const glow1 = swap(STAFF, "x", "c");                        // the crystal brightens...
const glow2 = put(swap(swap(STAFF, "c", "C"), "x", "c"), 2, 1, [".....C......", "............", "C..........C", "............", "............", "............", ".C.........."]);   // ...flares white, sparks off it
const BASE = stand(BODY, STAFF);
export const CLIPS = { idle: { ms: 1800, frames: [
  BASE,
  stand(BODY, glow1),
  stand(down(lit(BODY)), glow2),
  stand(down(sway(BODY)), glow1),
  stand(sway(BODY), STAFF),
  stand(blink(BODY), STAFF),
] } };
