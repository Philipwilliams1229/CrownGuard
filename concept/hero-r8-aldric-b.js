// Hero style round 8, version B "the same size, more Aldric" (art/briefs/hero-style.md, "# Round 8"): the owner's knight
// reference (art/briefs/ref/hero-style-ref3-knight.jpg) drawn its way (low resolution, about five heads tall, a closed
// visored helm with eye slits, one navy line, 4 flat steel tones with hard glints, big clear plates, block feet), with
// Aldric's own gear pushed: a big red plume curling back, a short red cape behind the shoulders, a red tabard between the
// tassets, gold on the helm (crest ridge and brow band) and a large red heater shield with a gold rim and a gold crown.
// 34 x 50 grid, the knight 50 tall with the plume. Hand-pixelled through a scratch painter (scratchpad/r8b/gen.py) that
// lays hand-drawn part sprites back to front; BASE and UP (the breath) are its output.
import { nudge } from "./hero-r1-kit.js";

export const NAME = "Sir Aldric, round 8 B (the reference's recipe, more Aldric)";
export const NOTE = "Round 8 B: the knight reference's size and way of drawing, with Aldric's red plume, cape and tabard, gold trims and a big heater shield bearing a gold crown.";

export const LEGEND = {
  // one navy line
  a: "#1c2238",
  // steel: dark, mid, light, glint (the #98a2b6 family)
  A: "#4f5a76", B: "#8b96ae", C: "#bcc5d8", E: "#f2f5fa",
  // red cloth (plume, cape, tabard, shield field): dark, mid, light
  K: "#7a1a2c", O: "#b8303f", P: "#e2545c",
  // gold: dark, mid, light
  G: "#a8781e", H: "#e2b440", I: "#fbe58a",
  // leather (grip, belt, boots): dark, mid, light
  V: "#4a2c1a", W: "#7c4f2c", X: "#a8743f",
};

const BASE = [
  "........aaaaaa....................",  // 0
  "......aaPPPPPOaa..................",  // 1
  ".....aPPPOOOOOOOa.................",  // 2
  "....aPOOOKKKKOOOKa................",  // 3
  "....aOOKaaaaaKOOOKa...............",  // 4
  "...aPOKa.....aaaaaa...............",  // 5
  "...aOOKa....aaCEECBaa.............",  // 6
  "...aOKa....aCEEHHBBBAa............",  // 7
  "...aKKa....aECCCHBBBAa............",  // 8
  "....aKa....aCCCCHBBBAa............",  // 9
  ".....a.....aIHHHHHHHGa............",  // 10
  "...........aCaaaCaaaAa............",  // 11
  "...........aCaaaCaaaAa............",  // 12
  "...........aBCCCCBBBAa............",  // 13
  "...........aBCCBCBBAAa............",  // 14
  "......aaaaa.aBBBBBBAaaaaaa........",  // 15
  "....aaCEECBaKaaaaaaaaCBBBAaa......",  // 16
  "....aCEECCBBaaaaaaaaCBBBBAAa......",  // 17
  "....aECCCCBBaCCBBBBaaaaaaaaaaaa...",  // 18
  "....aCCCCBBAaCCABBBaaIHHHHHHHGa...",  // 19
  "...aaaaaaaaaaCCABBBBaHEPOOOOKGa...",  // 20
  "...aaCCCBBBAaCCABBBBaHPOOOOOKGa...",  // 21
  "...aOaaaaaaaCCCABBBBaHPHOHOHKGa...",  // 22
  "...aOaCBAaCCCCCABBBBaHPHIHIHKGa...",  // 23
  "...aaECCBAaCCCBABBBBaHPHHHHHKGa...",  // 24
  "...aaCCBBAaBBBBABBBAaHPGGGGGKGa...",  // 25
  "...aOaaaaaCCCCCCBBBBaHPOOOOOKGa...",  // 26
  "aaaaOaCBAaaaaaaaaaaaaHPOOIOOKGa...",  // 27
  "aIaaKaCBAaCCCCCBBBBBaHPOHIHOKGa...",  // 28
  "aaWaaCCBBAaaaaaIaWWWaHPOOGOOKGa...",  // 29
  "..aaaECCBAaaIaaHaaaaaHPOOOOOKGaa..",  // 30
  "..aaaCCBBAaaHaPOOOOKaHPOOOOKKGaa..",  // 31
  ".....aaaaaaHaaaOOOKKaaHPOOOKGa....",  // 32
  "........aCaGaEEaaOKKaaHPOOKKGa....",  // 33
  "........aaGaaBBCCaaKaaaHPOKGa.....",  // 34
  ".........aaaaaaBBCCaa.aHOKKGa.....",  // 35
  ".............aOaaBBCCa.aHKGa......",  // 36
  "........aCCBBaHHHaaBBCaaHGGa......",  // 37
  "........aCCBBAaaaaaaaBCCaGa.......",  // 38
  "........aCCBBAaaCBBAaaBBCaaa......",  // 39
  "........aCCBBAaaBBBAa.aaBBCCaa....",  // 40
  "........aaaaaaaaaaaaa...aaBBCCa...",  // 41
  "........aECCBAaaCBBAa.....aaBaCa..",  // 42
  "........aCCCBAaaBBBAa.......a.a...",  // 43
  "........aaaaaaaaaaaaa.............",  // 44
  ".........aCCBAaaCBAa..............",  // 45
  "........aaaaaaaaaaaaa.............",  // 46
  ".......aXWWWWVaaXWWWVa............",  // 47
  "......aXWWWWWVaaXWWWWVa...........",  // 48
  "......aaaaaaaaaaaaaaaaa...........",  // 49
];

const UP = [
  "..................................",  // 0
  "........aaaaaa....................",  // 1
  "......aaPPPPPOaa..................",  // 2
  ".....aPPPOOOOOOOa.................",  // 3
  "....aPOOOKKKKOOOKa................",  // 4
  "....aOOKaaaaaKOOOKa...............",  // 5
  "...aPOKa.....aaaaaa...............",  // 6
  "...aOOKa....aaCEECBaa.............",  // 7
  "...aOKa....aCEEHHBBBAa............",  // 8
  "...aKKa....aECCCHBBBAa............",  // 9
  "....aKa....aCCCCHBBBAa............",  // 10
  ".....a.....aIHHHHHHHGa............",  // 11
  "...........aCaaaCaaaAa............",  // 12
  "...........aCaaaCaaaAa............",  // 13
  "...........aBCCCCBBBAa............",  // 14
  "...........aBCCBCBBAAa............",  // 15
  "......aaaaa.aBBBBBBAaaaaaa........",  // 16
  "....aaCEECBaKaaaaaaaaCBBBAaa......",  // 17
  "....aCEECCBBaaaaaaaaCBBBBAAa......",  // 18
  "....aECCCCBBaCCBBBBaaaaaaaaaaaa...",  // 19
  "....aCCCCBBAaCCABBBaaIHHHHHHHGa...",  // 20
  "...aaaaaaaaaaCCABBBBaHEPOOOOKGa...",  // 21
  "...aaCCCBBBAaCCABBBBaHPOOOOOKGa...",  // 22
  "...aOaaaaaaaCCCABBBBaHPHOHOHKGa...",  // 23
  "...aOaCBAaCCCCCABBBBaHPHIHIHKGa...",  // 24
  "...aaECCBAaCCCBABBBBaHPHHHHHKGa...",  // 25
  "...aaCCBBAaBBBBABBBAaHPGGGGGKGa...",  // 26
  "...aOaaaaaCCCCCCBBBBaHPOOOOOKGa...",  // 27
  "aaaaOaCBAaaaaaaaaaaaaHPOOIOOKGa...",  // 28
  "aIaaKaCBAaCCCCCBBBBBaHPOHIHOKGa...",  // 29
  "aaWaaCCBBAaaaaaIaWWWaHPOOGOOKGa...",  // 30
  "..aaaECCBAaaIaaHaaaaaHPOOOOOKGaa..",  // 31
  "..aaaCCBBAaaHaPOOOKKaHPOOOOKKGaa..",  // 32
  ".....aaaaaaHaaaOOOKKaaHPOOOKGa....",  // 33
  "........aBaGaEEaaOKKaaHPOOKKGa....",  // 34
  ".........aGaaBBCCaaKa.aHPOKGa.....",  // 35
  ".........aaa.aaBBCCaa.aHOKKGa.....",  // 36
  "........aCCBBaHaaBBCCa.aHKGa......",  // 37
  "........aCCBBAaaaaaBBCaaHGGa......",  // 38
  "........aCCBBAaaCBBaaBCCaGa.......",  // 39
  "........aCCBBAaaBBBAaaBBCaaa......",  // 40
  "........aaaaaaaaaaaaa.aaBBCCaa....",  // 41
  "........aECCBAaaCBBAa...aaBBCCa...",  // 42
  "........aCCCBAaaBBBAa.....aaBaCa..",  // 43
  "........aaaaaaaaaaaaa.......a.a...",  // 44
  ".........aCCBAaaCBAa..............",  // 45
  "........aaaaaaaaaaaaa.............",  // 46
  ".......aXWWWWVaaXWWWVa............",  // 47
  "......aXWWWWWVaaXWWWWVa...........",  // 48
  "......aaaaaaaaaaaaaaaaa...........",  // 49
];

// ---- the idle loop: a breath (the upper body, sword and shield with it, down a pixel; the legs stay), and the plume's
// tail swinging a pixel back and lifting ----
const tail = (g, dy = 0) => nudge(g, 2, 3 + dy, 8, 10 + dy, -1, 0);
export const CLIPS = {
  idle: { ms: 1400, frames: [BASE, UP, tail(UP, 1), tail(BASE), BASE] },
};
