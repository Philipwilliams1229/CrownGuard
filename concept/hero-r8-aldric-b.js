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
  "...aOOKa.....aCEECBa..............",  // 6
  "...aOKa.....aCEECBBBa.............",  // 7
  "...aKKa....aCEECCBBBAa............",  // 8
  "....aKa....aECCCBBBBAa............",  // 9
  ".....a.....aIHHHHHHHGa............",  // 10
  "...........aCaaaCaaaAa............",  // 11
  "...........aCaaaCaaaAa............",  // 12
  "...........aBCCCCBBBAa............",  // 13
  "............aBCBCBBAa.............",  // 14
  "..aOKKaaaaaKaBBBCBAAaaaaaaKKKa....",  // 15
  "..aOKaCEECBaKaaaaaaaaCBBBAaKKa....",  // 16
  "..aOaCEECCBBaaaaaaaaCBBBBAAaKa....",  // 17
  "..aOaECCCCBBaCCBBBBaaaaaaaaaaaa...",  // 18
  "..aOaCCCCBBAaCCABBBaaIHHHHHHHGa...",  // 19
  "..aOaaaaaaaaaCCABBBBaHEPOOOOKGa...",  // 20
  "..aOaCCCBBBAaCCABBBBaHPOOOOOKGa...",  // 21
  "..aOKaaaaaaaCCBABBBBaHPOOOOOKGaa..",  // 22
  "..aOKaCBAaBBBBBABBBAaHPOOOOOKGaa..",  // 23
  "..aOaECCBAaCCCCCBBBBaHPIOIOIKGaa..",  // 24
  "..aOaCCBBAaaaaaaaaaaaHPHIHIHKGaa..",  // 25
  "..aOKaaaaaCCCCCBBBBBaHPHHHHHKGaKa.",  // 26
  "aaaOKaCBAaWWWWaIaWWWaHPGGGGGKGaKa.",  // 27
  "aIaaKaCBAaaaaaaHaaaaaHPOOOOOKGaKa.",  // 28
  "aaWaaCCBBAaaaaPOOOOKaHPOOOOOKGaKa.",  // 29
  "..aaaECCBAaaIaPOOOKKaHPOOOOKKGaKKa",  // 30
  "..aOaCCBBAaaHaOOOOKKaaHPOOOKGaKKKa",  // 31
  "..aaaaaaaaaHaaaOOOKKaaHPOOKKGaaaaa",  // 32
  "........aaaGaEEaaKKKa.aHPOKGa.....",  // 33
  "........aaGaaBBCCaaKa.aHOKKGa.....",  // 34
  "........aaaaBaaBBCCaa..aHKGa......",  // 35
  "........aCCBBAaaaBBCCa.aHGGa......",  // 36
  "........aCCBBAaaBaaBBCaaaGa.......",  // 37
  "........aaaaaaaaaaaaaBCCaa........",  // 38
  "........aECCBAaaCBBAaaBBCCaa......",  // 39
  "........aCCCBAaaBBBAa.aaBBCCaa....",  // 40
  "........aaaaaaaaaaaaa...aaBBCCa...",  // 41
  ".........aCCBAaaCBAa......aaBaCa..",  // 42
  ".........aCCBAaaCBAa........a.a...",  // 43
  ".........aCBBAaaBBAa..............",  // 44
  ".........aCBBAaaBBAa..............",  // 45
  "........aaaaaa.aaaaaa.............",  // 46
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
  "...aOOKa.....aCEECBa..............",  // 7
  "...aOKa.....aCEECBBBa.............",  // 8
  "...aKKa....aCEECCBBBAa............",  // 9
  "....aKa....aECCCBBBBAa............",  // 10
  ".....a.....aIHHHHHHHGa............",  // 11
  "...........aCaaaCaaaAa............",  // 12
  "...........aCaaaCaaaAa............",  // 13
  "...........aBCCCCBBBAa............",  // 14
  "............aBCBCBBAa.............",  // 15
  "..aOKKaaaaaKaBBBCBAAaaaaaaKKKa....",  // 16
  "..aOKaCEECBaKaaaaaaaaCBBBAaKKa....",  // 17
  "..aOaCEECCBBaaaaaaaaCBBBBAAaKa....",  // 18
  "..aOaECCCCBBaCCBBBBaaaaaaaaaaaa...",  // 19
  "..aOaCCCCBBAaCCABBBaaIHHHHHHHGa...",  // 20
  "..aOaaaaaaaaaCCABBBBaHEPOOOOKGa...",  // 21
  "..aOaCCCBBBAaCCABBBBaHPOOOOOKGa...",  // 22
  "..aOKaaaaaaaCCBABBBBaHPOOOOOKGaa..",  // 23
  "..aOKaCBAaBBBBBABBBAaHPOOOOOKGaa..",  // 24
  "..aOaECCBAaCCCCCBBBBaHPIOIOIKGaa..",  // 25
  "..aOaCCBBAaaaaaaaaaaaHPHIHIHKGaa..",  // 26
  "..aOKaaaaaCCCCCBBBBBaHPHHHHHKGaKa.",  // 27
  "aaaOKaCBAaWWWWaIaWWWaHPGGGGGKGaKa.",  // 28
  "aIaaKaCBAaaaaaaHaaaaaHPOOOOOKGaKa.",  // 29
  "aaWaaCCBBAaaaaPOOOKKaHPOOOOOKGaKa.",  // 30
  "..aaaECCBAaaIaOOOOKKaHPOOOOKKGaKKa",  // 31
  "..aOaCCBBAaaHaOOOOKKaaHPOOOKGaKKKa",  // 32
  "..aaaaaaaaaHaaaOOKKKaaHPOOKKGaaaaa",  // 33
  "........aCaGaEEaaKKKa.aHPOKGa.....",  // 34
  "........aaGaaBBCCaaGa.aHOKKGa.....",  // 35
  "........aaaaBaaBBCCaa..aHKGa......",  // 36
  "........aCCBBAaaaBBCCa.aHGGa......",  // 37
  "........aaaaaaaaaaaBBCaaaGa.......",  // 38
  "........aECCBAaaCBBaaBCCaa........",  // 39
  "........aCCCBAaaBBBAaaBBCCaa......",  // 40
  "........aaaaaaaaaaaaa.aaBBCCaa....",  // 41
  ".........aCCBAaaCBAa....aaBBCCa...",  // 42
  ".........aCCBAaaCBAa......aaBaCa..",  // 43
  ".........aCBBAaaBBAa........a.a...",  // 44
  ".........aCBBAaaBBAa..............",  // 45
  "........aaaaaa.aaaaaa.............",  // 46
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
