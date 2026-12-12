// Hero style round 8, version C (art/briefs/hero-style.md, "# Round 8"): Sir Aldric after the owner's knight reference
// (art/briefs/ref/hero-style-ref3-knight.jpg), on OUR grid: 44 x 62, the knight 57 tall with his plume. The reference's
// recipe, not its pixels: about five heads tall, a closed visored helm (two eye slits, a centre ridge, no face), a plume
// curling up and back, ONE navy line round the outside and between the big plates, steel in four flat tones (dark, mid,
// light, a white glint once a plate), the sun upper left, block feet. Aldric's own: red plume, red tabard, a heater
// shield with a red field, gold rim and a gold crown, a gold brow band, buckle and sword guard, brown belt and boots.
// The frames were laid by a scratch painter (scratchpad/r8c/gen.mjs: flat-shaded parts, the line, then hand patches)
// and are literal grids: F0 at rest, F1 the upper body (helm, plume, arms, shield, sword) a pixel down, F2 the same
// with the plume's tip swung out, F3 at rest with the tip still out.
export const NAME = "Sir Aldric, round 8 C (our grid, the reference's recipe)";
export const NOTE = "Version C: the reference knight's way of drawing at today's hero size (44 x 62 grid, 57 px tall). Closed helm with a gold brow band, red plume, red tabard, heater shield (red, gold rim, gold crown), longsword held low. Four flat steel tones, one navy line.";

export const LEGEND = {
  // the one line (navy), also the eye slits
  a: "#20243a",
  // steel: dark, mid (today's #98a2b6 family), light, the white glint
  B: "#707a92", C: "#9ca6bb", D: "#c8d0de", E: "#f4f7fb",
  // red cloth and the shield's field: shade, body, lit
  N: "#8c2236", O: "#ba3444", P: "#dc5460",
  // gold trim: shade, body, lit
  G: "#ad822c", H: "#d9b24a", I: "#f6d870",
  // leather (belt, boots, grip): dark, lit
  W: "#5a3c28", X: "#86603e",
};

const F0 = [
  "............................................",  // 0
  "............................................",  // 1
  "............................................",  // 2
  "............................................",  // 3
  "............................................",  // 4
  "................aaaaaa......................",  // 5
  "..............aaPPPPOOaa....................",  // 6
  ".............aPPONNNNOOOa...................",  // 7
  "............aPOONNNNNNONOa..................",  // 8
  "............aOONNaaaaOOONOa.................",  // 9
  "............aONNa....aPONNa.................",  // 10
  ".............aONa..aaaONNNa.................",  // 11
  "..............aa..aDDaONNaa.................",  // 12
  ".................aDEEDaaaCCa................",  // 13
  "................aDECCCCCCCCCa...............",  // 14
  "................aIIIHHHHHHHGa...............",  // 15
  "................aDDCCaaDCaaCa...............",  // 16
  "................aDDCCaaDCaaCa...............",  // 17
  "................aDDCCaaDCaaCa...............",  // 18
  "................aCDCCaaDCaaCa...............",  // 19
  "................aCCBBBBDCBBBa...............",  // 20
  ".................aCCBBBDCBBa................",  // 21
  "..................aCBBBBBBa.................",  // 22
  "...........aaaaaaaCaaaaaaaBa................",  // 23
  "..........aDDDDCCaBBBBBBBBBaaaaaa...........",  // 24
  ".........aDDEDDDCCaaaaaaaaaaDDDCCa..........",  // 25
  "........aDDECCCCCCCaDDDDDDaDDaaaaaaaaaaaa...",  // 26
  "........aDDECCCCCECaCCCBCCaDaIIIIIIIIIIIHa..",  // 27
  "........aDDCCCCCCEBaCCCBCCaDaIPPPPPPPPOOGa..",  // 28
  "........aCDCCCCCCBBaCCCBCCaCaIPOOOOOOONNGa..",  // 29
  "........aCCCCCCCCBBaBBBBBBaCaIPOOOOOOONNGa..",  // 30
  ".........aCCBBBBBBaaaaaaaaaaaIPOOOOOOONNGa..",  // 31
  ".........aaCCBBBBaDDDDDDDDDCaIPOIOHHOHNNGa..",  // 32
  ".........aDaaaaaaCCCCCCBCCCBaIPOIHHHHHNNGa..",  // 33
  ".........aaaaaBaaCBBBBBBBBBBaIPOGGGGGGNNGa..",  // 34
  ".........aDDDCaaaaaaaaaaaaaaaIPOOOOOOONNGa..",  // 35
  "........aCCCCCCaXXXXXIIHXXXXaIPOOOOOOONNGa..",  // 36
  "........aaCBBBaXWWWWWHHGWWWWaIPOOOOOOONNGa..",  // 37
  ".....aa.aDEaaaaaaaaaaaaaaaaaaIPOOOOOOONNGa..",  // 38
  "....aHHaaDECCBECCCCaPOOONaECaIOOOOOOOONNGa..",  // 39
  "....aGGaaaaaaBaaaaaaPOOONaaaaHOOOOOOOONNGa..",  // 40
  ".....aaXaDDDCaaHaDDaPOOONaDDDaIOOOOOONNGa...",  // 41
  ".......aDCCCBaaHaaCaPOOONaCCCaHONOOOONNGa...",  // 42
  ".......aCCCCBaHaDDaaPOOONaBBBBaHONOONNGa....",  // 43
  "........aCBBBaHaCCDDaaOONaaaaaaaHONNNGa.....",  // 44
  ".........aaaaHaaBBCCDDaaaCCCBBa.aHONGa......",  // 45
  "............aHaCaaBBCCDDaaCCBBa..aHGa.......",  // 46
  ".............aaaaaaaBBCCDDaaaaa...aa........",  // 47
  ".............aDDDDDCaaBBCCEEaaa.............",  // 48
  "............aCCCCCCCCaaaBBCCDDaa............",  // 49
  ".............aCBBBBBa..aaaBBCCDDaa..........",  // 50
  ".............aaEaaaaa..aaEaaBBCCDDaa........",  // 51
  ".............aDECCBBa..aDECCaaBBCCDDa.......",  // 52
  ".............aCCCCBBa..aDCCCBBaaBBCBDa......",  // 53
  ".............aCCCCBBa..aDCCCBBa.aaBaBDa.....",  // 54
  "..............aDCCBBa..aDCCBBa....a.aa......",  // 55
  "..............aCBBBBa..aCBBBBa..............",  // 56
  "..............aaaaaaa..aaaaaaa..............",  // 57
  ".............aXXXXXXa..aXXXXXXaa............",  // 58
  "............aXXXXXXXXa.aXXXXXXXXa...........",  // 59
  "...........aXWWWWWWWWa.aXWWWWWWWXa..........",  // 60
  "............aaaaaaaaa...aaaaaaaaa...........",  // 61
];

const F1 = [
  "............................................",  // 0
  "............................................",  // 1
  "............................................",  // 2
  "............................................",  // 3
  "............................................",  // 4
  "............................................",  // 5
  "................aaaaaa......................",  // 6
  "..............aaPPPPOOaa....................",  // 7
  ".............aPPONNNNOOOa...................",  // 8
  "............aPOONNNNNNONOa..................",  // 9
  "............aOONNaaaaOOONOa.................",  // 10
  "............aONNa....aPONNa.................",  // 11
  ".............aONa..aaaONNNa.................",  // 12
  "..............aa..aDDaONNaa.................",  // 13
  ".................aDEEDaaaCCa................",  // 14
  "................aDECCCCCCCCCa...............",  // 15
  "................aIIIHHHHHHHGa...............",  // 16
  "................aDDCCaaDCaaCa...............",  // 17
  "................aDDCCaaDCaaCa...............",  // 18
  "................aDDCCaaDCaaCa...............",  // 19
  "................aCDCCaaDCaaCa...............",  // 20
  "................aCCBBBBDCBBBa...............",  // 21
  ".................aCCBBBDCBBa................",  // 22
  "..................aCBBBBBBa.................",  // 23
  "...........aaaaaaaCaaaaaaaBa................",  // 24
  "..........aDDDDCCaBBBBBBBBBaaaaaa...........",  // 25
  ".........aDDEDDDCCaaaaaaaaaaDDDCCa..........",  // 26
  "........aDDECCCCCCCaDDDDDDaDDaaaaaaaaaaaa...",  // 27
  "........aDDECCCCCECaCCCBCCaDaIIIIIIIIIIIHa..",  // 28
  "........aDDCCCCCCEBaCCCBCCaDaIPPPPPPPPOOGa..",  // 29
  "........aCDCCCCCCBBaCCCBCCaCaIPOOOOOOONNGa..",  // 30
  "........aCCCCCCCCBBaBBBBBBaCaIPOOOOOOONNGa..",  // 31
  ".........aCCBBBBBBaaaaaaaaaaaIPOOOOOOONNGa..",  // 32
  ".........aaCCBBBBaDDDDDDDDDCaIPOIOHHOHNNGa..",  // 33
  ".........aDaaaaaaCCCCCCBCCCBaIPOIHHHHHNNGa..",  // 34
  ".........aaaaaBaaaaaaaaaaaaaaIPOGGGGGGNNGa..",  // 35
  ".........aDDDCaaXXXXXIIHXXXXaIPOOOOOOONNGa..",  // 36
  "........aCCCCCCaWWWWWHHGWWWWaIPOOOOOOONNGa..",  // 37
  "........aaCBBBaaaaaaaaaaaaaaaIPOOOOOOONNGa..",  // 38
  ".....aa.aDEaaaECCCCaPOOONaECaIPOOOOOOONNGa..",  // 39
  "....aHHaaDECCBaaaaaaPOOONaaaaIOOOOOOOONNGa..",  // 40
  "....aGGaaaaaaBaaDDDaPOOONaDDaHOOOOOOOONNGa..",  // 41
  ".....aaXaDDDCaaHaCCaPOOONaCCCaIOOOOOONNGa...",  // 42
  ".......aDCCCBaaHaaBaPOOONaBBBaHONOOOONNGa...",  // 43
  ".......aCCCCBaHaDDaaOOOONaaaaaaHONOONNGa....",  // 44
  "........aCBBBaHaCCDDaaONaCCCBBaaHONNNGa.....",  // 45
  ".........aaaaHaaBBCCDDaaDCCCBBa.aHONGa......",  // 46
  "............aHaaaaBBCCDDaaaaaaa..aHGa.......",  // 47
  ".............aDDDDaaBBCCDDaaDCa...aa........",  // 48
  "............aCCCCCCCaaBBCCEEaaCa............",  // 49
  ".............aCBBBBBa.aaBBCCDDaa............",  // 50
  ".............aaEaaaaa..aaEBBCCDDaa..........",  // 51
  ".............aDECCBBa..aDEaaBBCCDDaa........",  // 52
  ".............aCCCCBBa..aDCCCaaBBCCDDa.......",  // 53
  ".............aCCCCBBa..aDCCCBBaaBBCBDa......",  // 54
  "..............aDCCBBa..aDCCBBa..aaBaBDa.....",  // 55
  "..............aCBBBBa..aCBBBBa....a.aa......",  // 56
  "..............aaaaaaa..aaaaaaa..............",  // 57
  ".............aXXXXXXa..aXXXXXXaa............",  // 58
  "............aXXXXXXXXa.aXXXXXXXXa...........",  // 59
  "...........aXWWWWWWWWa.aXWWWWWWWXa..........",  // 60
  "............aaaaaaaaa...aaaaaaaaa...........",  // 61
];

const F2 = [
  "............................................",  // 0
  "............................................",  // 1
  "............................................",  // 2
  "............................................",  // 3
  "............................................",  // 4
  "............................................",  // 5
  "................aaaaaa......................",  // 6
  "..............aaPPPPOOaa....................",  // 7
  ".............aPPNNNNNOOOa...................",  // 8
  "............aPONNNNNNNONOa..................",  // 9
  "...........aOONNaaaaaOOONOa.................",  // 10
  "...........aONNa.....aPONNa.................",  // 11
  "............aONa...aaaONNNa.................",  // 12
  ".............aa...aDDaONNaa.................",  // 13
  ".................aDEEDaaaCCa................",  // 14
  "................aDECCCCCCCCCa...............",  // 15
  "................aIIIHHHHHHHGa...............",  // 16
  "................aDDCCaaDCaaCa...............",  // 17
  "................aDDCCaaDCaaCa...............",  // 18
  "................aDDCCaaDCaaCa...............",  // 19
  "................aCDCCaaDCaaCa...............",  // 20
  "................aCCBBBBDCBBBa...............",  // 21
  ".................aCCBBBDCBBa................",  // 22
  "..................aCBBBBBBa.................",  // 23
  "...........aaaaaaaCaaaaaaaBa................",  // 24
  "..........aDDDDCCaBBBBBBBBBaaaaaa...........",  // 25
  ".........aDDEDDDCCaaaaaaaaaaDDDCCa..........",  // 26
  "........aDDECCCCCCCaDDDDDDaDDaaaaaaaaaaaa...",  // 27
  "........aDDECCCCCECaCCCBCCaDaIIIIIIIIIIIHa..",  // 28
  "........aDDCCCCCCEBaCCCBCCaDaIPPPPPPPPOOGa..",  // 29
  "........aCDCCCCCCBBaCCCBCCaCaIPOOOOOOONNGa..",  // 30
  "........aCCCCCCCCBBaBBBBBBaCaIPOOOOOOONNGa..",  // 31
  ".........aCCBBBBBBaaaaaaaaaaaIPOOOOOOONNGa..",  // 32
  ".........aaCCBBBBaDDDDDDDDDCaIPOIOHHOHNNGa..",  // 33
  ".........aDaaaaaaCCCCCCBCCCBaIPOIHHHHHNNGa..",  // 34
  ".........aaaaaBaaaaaaaaaaaaaaIPOGGGGGGNNGa..",  // 35
  ".........aDDDCaaXXXXXIIHXXXXaIPOOOOOOONNGa..",  // 36
  "........aCCCCCCaWWWWWHHGWWWWaIPOOOOOOONNGa..",  // 37
  "........aaCBBBaaaaaaaaaaaaaaaIPOOOOOOONNGa..",  // 38
  ".....aa.aDEaaaECCCCaPOOONaECaIPOOOOOOONNGa..",  // 39
  "....aHHaaDECCBaaaaaaPOOONaaaaIOOOOOOOONNGa..",  // 40
  "....aGGaaaaaaBaaDDDaPOOONaDDaHOOOOOOOONNGa..",  // 41
  ".....aaXaDDDCaaHaCCaPOOONaCCCaIOOOOOONNGa...",  // 42
  ".......aDCCCBaaHaaBaPOOONaBBBaHONOOOONNGa...",  // 43
  ".......aCCCCBaHaDDaaOOOONaaaaaaHONOONNGa....",  // 44
  "........aCBBBaHaCCDDaaONaCCCBBaaHONNNGa.....",  // 45
  ".........aaaaHaaBBCCDDaaDCCCBBa.aHONGa......",  // 46
  "............aHaaaaBBCCDDaaaaaaa..aHGa.......",  // 47
  ".............aDDDDaaBBCCDDaaDCa...aa........",  // 48
  "............aCCCCCCCaaBBCCEEaaCa............",  // 49
  ".............aCBBBBBa.aaBBCCDDaa............",  // 50
  ".............aaEaaaaa..aaEBBCCDDaa..........",  // 51
  ".............aDECCBBa..aDEaaBBCCDDaa........",  // 52
  ".............aCCCCBBa..aDCCCaaBBCCDDa.......",  // 53
  ".............aCCCCBBa..aDCCCBBaaBBCBDa......",  // 54
  "..............aDCCBBa..aDCCBBa..aaBaBDa.....",  // 55
  "..............aCBBBBa..aCBBBBa....a.aa......",  // 56
  "..............aaaaaaa..aaaaaaa..............",  // 57
  ".............aXXXXXXa..aXXXXXXaa............",  // 58
  "............aXXXXXXXXa.aXXXXXXXXa...........",  // 59
  "...........aXWWWWWWWWa.aXWWWWWWWXa..........",  // 60
  "............aaaaaaaaa...aaaaaaaaa...........",  // 61
];

const F3 = [
  "............................................",  // 0
  "............................................",  // 1
  "............................................",  // 2
  "............................................",  // 3
  "............................................",  // 4
  "................aaaaaa......................",  // 5
  "..............aaPPPPOOaa....................",  // 6
  ".............aPPNNNNNOOOa...................",  // 7
  "............aPONNNNNNNONOa..................",  // 8
  "...........aOONNaaaaaOOONOa.................",  // 9
  "...........aONNa.....aPONNa.................",  // 10
  "............aONa...aaaONNNa.................",  // 11
  ".............aa...aDDaONNaa.................",  // 12
  ".................aDEEDaaaCCa................",  // 13
  "................aDECCCCCCCCCa...............",  // 14
  "................aIIIHHHHHHHGa...............",  // 15
  "................aDDCCaaDCaaCa...............",  // 16
  "................aDDCCaaDCaaCa...............",  // 17
  "................aDDCCaaDCaaCa...............",  // 18
  "................aCDCCaaDCaaCa...............",  // 19
  "................aCCBBBBDCBBBa...............",  // 20
  ".................aCCBBBDCBBa................",  // 21
  "..................aCBBBBBBa.................",  // 22
  "...........aaaaaaaCaaaaaaaBa................",  // 23
  "..........aDDDDCCaBBBBBBBBBaaaaaa...........",  // 24
  ".........aDDEDDDCCaaaaaaaaaaDDDCCa..........",  // 25
  "........aDDECCCCCCCaDDDDDDaDDaaaaaaaaaaaa...",  // 26
  "........aDDECCCCCECaCCCBCCaDaIIIIIIIIIIIHa..",  // 27
  "........aDDCCCCCCEBaCCCBCCaDaIPPPPPPPPOOGa..",  // 28
  "........aCDCCCCCCBBaCCCBCCaCaIPOOOOOOONNGa..",  // 29
  "........aCCCCCCCCBBaBBBBBBaCaIPOOOOOOONNGa..",  // 30
  ".........aCCBBBBBBaaaaaaaaaaaIPOOOOOOONNGa..",  // 31
  ".........aaCCBBBBaDDDDDDDDDCaIPOIOHHOHNNGa..",  // 32
  ".........aDaaaaaaCCCCCCBCCCBaIPOIHHHHHNNGa..",  // 33
  ".........aaaaaBaaCBBBBBBBBBBaIPOGGGGGGNNGa..",  // 34
  ".........aDDDCaaaaaaaaaaaaaaaIPOOOOOOONNGa..",  // 35
  "........aCCCCCCaXXXXXIIHXXXXaIPOOOOOOONNGa..",  // 36
  "........aaCBBBaXWWWWWHHGWWWWaIPOOOOOOONNGa..",  // 37
  ".....aa.aDEaaaaaaaaaaaaaaaaaaIPOOOOOOONNGa..",  // 38
  "....aHHaaDECCBECCCCaPOOONaECaIOOOOOOOONNGa..",  // 39
  "....aGGaaaaaaBaaaaaaPOOONaaaaHOOOOOOOONNGa..",  // 40
  ".....aaXaDDDCaaHaDDaPOOONaDDDaIOOOOOONNGa...",  // 41
  ".......aDCCCBaaHaaCaPOOONaCCCaHONOOOONNGa...",  // 42
  ".......aCCCCBaHaDDaaPOOONaBBBBaHONOONNGa....",  // 43
  "........aCBBBaHaCCDDaaOONaaaaaaaHONNNGa.....",  // 44
  ".........aaaaHaaBBCCDDaaaCCCBBa.aHONGa......",  // 45
  "............aHaCaaBBCCDDaaCCBBa..aHGa.......",  // 46
  ".............aaaaaaaBBCCDDaaaaa...aa........",  // 47
  ".............aDDDDDCaaBBCCEEaaa.............",  // 48
  "............aCCCCCCCCaaaBBCCDDaa............",  // 49
  ".............aCBBBBBa..aaaBBCCDDaa..........",  // 50
  ".............aaEaaaaa..aaEaaBBCCDDaa........",  // 51
  ".............aDECCBBa..aDECCaaBBCCDDa.......",  // 52
  ".............aCCCCBBa..aDCCCBBaaBBCBDa......",  // 53
  ".............aCCCCBBa..aDCCCBBa.aaBaBDa.....",  // 54
  "..............aDCCBBa..aDCCBBa....a.aa......",  // 55
  "..............aCBBBBa..aCBBBBa..............",  // 56
  "..............aaaaaaa..aaaaaaa..............",  // 57
  ".............aXXXXXXa..aXXXXXXaa............",  // 58
  "............aXXXXXXXXa.aXXXXXXXXa...........",  // 59
  "...........aXWWWWWWWWa.aXWWWWWWWXa..........",  // 60
  "............aaaaaaaaa...aaaaaaaaa...........",  // 61
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
