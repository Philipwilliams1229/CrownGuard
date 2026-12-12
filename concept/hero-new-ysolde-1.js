// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; art/HERO-DIRECTION.md): Ysolde the Stormcaller in the
// new hero direction, version 1 (Opus). Our own drawing in Sir Aldric's style (concept/hero-new-aldric.js): a 34 x 56 grid,
// one very dark navy line round everything and between every part, three flat tones a material, light only in small
// patches on the upper left. Turned three-quarters to screen-right like Aldric. Her gear and colours from the game
// (concept/hero-r5-ysolde-base.js): the indigo storm robe, long pale hair as one flat mass falling down her back, the
// storm-blue shoulder capelet with a crystal clasp, a plum belt with a silver buckle, the tall staff planted at her far side
// with its pointed crystal (her one spell light) above her head. Face: a few flat skin pixels shadowed by the fringe, two dark
// eye pixels. Idle: everything above row 23 breathes 1 px (the staff and its hand hold still), the hair's tip sways.
// Grids written by scratchpad/new-ysolde-1/f0.mjs.

export const NAME = "Ysolde the Stormcaller, new direction, version 1";
export const NOTE = "Ysolde in Aldric's new style: indigo robe, pale hair falling down her back, storm-blue capelet, the crystal staff planted at her far side with its head above hers; a breath and a hair sway.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // pale hair: dark, body, light (no brighter than the steel's light tone)
  h: "#80869f", H: "#b0b6cc", i: "#cdd3e0",
  // storm robe (indigo-violet): dark, body, light
  o: "#3d3a7e", O: "#5e5aa8", p: "#7f7cc4",
  // storm-blue capelet, cuffs and hem band: dark, body, light
  t: "#364262", T: "#58688f", s: "#8291b4",
  // skin in shadow: dark, body, light
  k: "#8d6457", K: "#b68a73", e: "#cfa58a",
  // plum belt: dark, body
  b: "#2e2033", B: "#523a56",
  // boots: dark, body
  n: "#1c1a2c", N: "#36334f",
  // staff wood: body
  u: "#5c4732",
  // silver fittings (the steel's tones): dark, mid, light
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce",
  // the crystal, her one spell light: dark, body, light, glint
  c: "#2f6aa8", C: "#5fa6e0", x: "#9fd6f6", w: "#dde5f1",
};

const F0 = [
  "...........................a......",  // 0
  "..........................axa.....",  // 1
  ".........................awxCa....",  // 2
  "........................axCCCca...",  // 3
  "........................aCCCcca...",  // 4
  "..............aaaa.......aCcca....",  // 5
  "............aaHiiHaa......aca.....",  // 6
  "...........aHiiHHHHaa....amlda....",  // 7
  "...........aHiHHHHHHHa....ama.....",  // 8
  "...........aHHiHHHHHhha...aua.....",  // 9
  "...........aHiaeKaHHHha...aua.....",  // 10
  "...........aHHaKKKaHHha...aua.....",  // 11
  "...........aHiakaKkaHha...aua.....",  // 12
  "...........aHHaKKKkaHha...aua.....",  // 13
  "...........aiHaKKkkaHha...aua.....",  // 14
  "...........aHHaaKkkaHha...aua.....",  // 15
  ".........aHHHHhakkaaHha...aua.....",  // 16
  "........aiHHHHhakkaHHha...aua.....",  // 17
  ".......aiiHHHHhaaaaHHha...aua.....",  // 18
  "......aiiaTsTsTTCTTaHha...aua.....",  // 19
  ".....aHiasssTTTTTTTaHhaa..aua.....",  // 20
  ".....aHasssTTTTtTTTaHhhaa.aua.....",  // 21
  "....aHaOOOoaTTttTTTtaHhaoaaua.....",  // 22
  "....aiapOOoaTttTTTTtaHhaoaaua.....",  // 23
  "....aiaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHHaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHapOOoOaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOoOaaaaaaaaaaa..aaaaaa....",  // 28
  "..aHHaOOOoOoaBBBBlBBba....aua.....",  // 29
  "..aHHasTTTTtabBBBdBbba....aua.....",  // 30
  "..aHHaaaaaaaaaaaaaaaaa....aua.....",  // 31
  "..aHHHhaKKkappOastOooa....aua.....",  // 32
  "...ahHHakkkapOOastOooa....aua.....",  // 33
  "...ahHhaaaaapOOastOooa....aua.....",  // 34
  "....ahhha.aOOOOastOOooa...aua.....",  // 35
  ".....aaa..aOoOOastOOooa...aua.....",  // 36
  "..........apoOOastOOooa...aua.....",  // 37
  ".........aOpooOaTtOOooa...aua.....",  // 38
  ".........aOpooOaTtOOooa...aua.....",  // 39
  ".........apOooOaTtOOooa...aua.....",  // 40
  ".........apOooOaTtOOooa...aua.....",  // 41
  "........aOOooOOOaTTtoooa..aua.....",  // 42
  "........aOooOOOOaTTtOooa..aua.....",  // 43
  "........aOooOoOOaTTtoooa..aua.....",  // 44
  "........aooOOoOOaTTtoooa..aua.....",  // 45
  ".......aOoOOooOOaTTtoooa..aua.....",  // 46
  ".......aooOOoOOOaTTtoooa..aua.....",  // 47
  ".......aoOOOOoOOaTTtOooa..aua.....",  // 48
  ".......aOOOOOOOOaTTtoOooa.aua.....",  // 49
  "......assTTTTTTTaTTTTTTTa.aua.....",  // 50
  "......atttttttttattttttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

const F1 = [
  "...........................a......",  // 0
  "..........................axa.....",  // 1
  ".........................awxCa....",  // 2
  "........................axCCCca...",  // 3
  "........................aCCCcca...",  // 4
  "..............aaaa.......aCcca....",  // 5
  "............aaHiiHaa......aca.....",  // 6
  "...........aHiiHHHHaa....amlda....",  // 7
  "...........aHiHHHHHHHa....ama.....",  // 8
  "...........aHHiHHHHHhha...aua.....",  // 9
  "...........aHiaeKaHHHha...aua.....",  // 10
  "...........aHHaKKKaHHha...aua.....",  // 11
  "...........aHiakaKkaHha...aua.....",  // 12
  "...........aHHaKKKkaHha...aua.....",  // 13
  "...........aiHaKKkkaHha...aua.....",  // 14
  "...........aHHaaKkkaHha...aua.....",  // 15
  ".........aHHHHhakkaaHha...aua.....",  // 16
  "........aiHHHHhakkaHHha...aua.....",  // 17
  ".......aiiHHHHhaaaaHHha...aua.....",  // 18
  "......aiiaTsTsTTCTTaHha...aua.....",  // 19
  ".....aHiasssTTTTTTTaHhaa..aua.....",  // 20
  ".....aHasssTTTTtTTTaHhhaa.aua.....",  // 21
  "....aHaOOOoaTTttTTTtaHhaoaaua.....",  // 22
  "....aiapOOoaTttTTTTtaHhaoaaua.....",  // 23
  "....aiaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHHaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHapOOoOaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOoOaaaaaaaaaaa..aaaaaa....",  // 28
  "..aHHaOOOoOoaBBBBlBBba....aua.....",  // 29
  "..aHHasTTTTtabBBBdBbba....aua.....",  // 30
  "..aHHaaaaaaaaaaaaaaaaa....aua.....",  // 31
  ".aHHHhhaKKkappOastOooa....aua.....",  // 32
  "..ahHHhakkkapOOastOooa....aua.....",  // 33
  "..ahHhhaaaaapOOastOooa....aua.....",  // 34
  "...ahhha..aOOOOastOOooa...aua.....",  // 35
  "....aaa...aOoOOastOOooa...aua.....",  // 36
  "..........apoOOastOOooa...aua.....",  // 37
  ".........aOpooOaTtOOooa...aua.....",  // 38
  ".........aOpooOaTtOOooa...aua.....",  // 39
  ".........apOooOaTtOOooa...aua.....",  // 40
  ".........apOooOaTtOOooa...aua.....",  // 41
  "........aOOooOOOaTTtoooa..aua.....",  // 42
  "........aOooOOOOaTTtOooa..aua.....",  // 43
  "........aOooOoOOaTTtoooa..aua.....",  // 44
  "........aooOOoOOaTTtoooa..aua.....",  // 45
  ".......aOoOOooOOaTTtoooa..aua.....",  // 46
  ".......aooOOoOOOaTTtoooa..aua.....",  // 47
  ".......aoOOOOoOOaTTtOooa..aua.....",  // 48
  ".......aOOOOOOOOaTTtoOooa.aua.....",  // 49
  "......assTTTTTTTaTTTTTTTa.aua.....",  // 50
  "......atttttttttattttttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

const F2 = [
  "...........................a......",  // 0
  "..........................axa.....",  // 1
  ".........................awxCa....",  // 2
  "........................axCCCca...",  // 3
  "..............aaaa......aCCCcca...",  // 4
  "............aaHiiHaa.....aCcca....",  // 5
  "...........aHiiHHHHaa.....aca.....",  // 6
  "...........aHiHHHHHHHa...amlda....",  // 7
  "...........aHHiHHHHHhha...ama.....",  // 8
  "...........aHiaeKaHHHha...aua.....",  // 9
  "...........aHHaKKKaHHha...aua.....",  // 10
  "...........aHiakaKkaHha...aua.....",  // 11
  "...........aHHaKKKkaHha...aua.....",  // 12
  "...........aiHaKKkkaHha...aua.....",  // 13
  "...........aHHaaKkkaHha...aua.....",  // 14
  ".........aHHHHhakkaaHha...aua.....",  // 15
  "........aiHHHHhakkaHHha...aua.....",  // 16
  ".......aiiHHHHhaaaaHHha...aua.....",  // 17
  "......aiiaTsTsTTCTTaHha...aua.....",  // 18
  ".....aHiasssTTTTTTTaHhaa..aua.....",  // 19
  ".....aHasssTTTTtTTTaHhhaa.aua.....",  // 20
  "....aHaOOOoaTTttTTTtaHhaoaaua.....",  // 21
  "....aiapOOoaTttTTTTtaHhaoaaua.....",  // 22
  "....aiapOOoaTttTTTTtaHhaoaaua.....",  // 23
  "....aiaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHHaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHapOOoOaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOoOaaaaaaaaaaa..aaaaaa....",  // 28
  "..aHHaOOOoOoaBBBBlBBba....aua.....",  // 29
  "..aHHasTTTTtabBBBdBbba....aua.....",  // 30
  "..aHHaaaaaaaaaaaaaaaaa....aua.....",  // 31
  ".aHHHhhaKKkappOastOooa....aua.....",  // 32
  "..ahHHhakkkapOOastOooa....aua.....",  // 33
  "..ahHhhaaaaapOOastOooa....aua.....",  // 34
  "...ahhha..aOOOOastOOooa...aua.....",  // 35
  "....aaa...aOoOOastOOooa...aua.....",  // 36
  "..........apoOOastOOooa...aua.....",  // 37
  ".........aOpooOaTtOOooa...aua.....",  // 38
  ".........aOpooOaTtOOooa...aua.....",  // 39
  ".........apOooOaTtOOooa...aua.....",  // 40
  ".........apOooOaTtOOooa...aua.....",  // 41
  "........aOOooOOOaTTtoooa..aua.....",  // 42
  "........aOooOOOOaTTtOooa..aua.....",  // 43
  "........aOooOoOOaTTtoooa..aua.....",  // 44
  "........aooOOoOOaTTtoooa..aua.....",  // 45
  ".......aOoOOooOOaTTtoooa..aua.....",  // 46
  ".......aooOOoOOOaTTtoooa..aua.....",  // 47
  ".......aoOOOOoOOaTTtOooa..aua.....",  // 48
  ".......aOOOOOOOOaTTtoOooa.aua.....",  // 49
  "......assTTTTTTTaTTTTTTTa.aua.....",  // 50
  "......atttttttttattttttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

const F3 = [
  "...........................a......",  // 0
  "..........................axa.....",  // 1
  ".........................awxCa....",  // 2
  "........................axCCCca...",  // 3
  "..............aaaa......aCCCcca...",  // 4
  "............aaHiiHaa.....aCcca....",  // 5
  "...........aHiiHHHHaa.....aca.....",  // 6
  "...........aHiHHHHHHHa...amlda....",  // 7
  "...........aHHiHHHHHhha...ama.....",  // 8
  "...........aHiaeKaHHHha...aua.....",  // 9
  "...........aHHaKKKaHHha...aua.....",  // 10
  "...........aHiakaKkaHha...aua.....",  // 11
  "...........aHHaKKKkaHha...aua.....",  // 12
  "...........aiHaKKkkaHha...aua.....",  // 13
  "...........aHHaaKkkaHha...aua.....",  // 14
  ".........aHHHHhakkaaHha...aua.....",  // 15
  "........aiHHHHhakkaHHha...aua.....",  // 16
  ".......aiiHHHHhaaaaHHha...aua.....",  // 17
  "......aiiaTsTsTTCTTaHha...aua.....",  // 18
  ".....aHiasssTTTTTTTaHhaa..aua.....",  // 19
  ".....aHasssTTTTtTTTaHhhaa.aua.....",  // 20
  "....aHaOOOoaTTttTTTtaHhaoaaua.....",  // 21
  "....aiapOOoaTttTTTTtaHhaoaaua.....",  // 22
  "....aiapOOoaTttTTTTtaHhaoaaua.....",  // 23
  "....aiaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHHaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHapOOoOaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOoOaaaaaaaaaaa..aaaaaa....",  // 28
  "..aHHaOOOoOoaBBBBlBBba....aua.....",  // 29
  "..aHHasTTTTtabBBBdBbba....aua.....",  // 30
  "..aHHaaaaaaaaaaaaaaaaa....aua.....",  // 31
  "..aHHHhaKKkappOastOooa....aua.....",  // 32
  "...ahHHakkkapOOastOooa....aua.....",  // 33
  "...ahHhaaaaapOOastOooa....aua.....",  // 34
  "....ahhha.aOOOOastOOooa...aua.....",  // 35
  ".....aaa..aOoOOastOOooa...aua.....",  // 36
  "..........apoOOastOOooa...aua.....",  // 37
  ".........aOpooOaTtOOooa...aua.....",  // 38
  ".........aOpooOaTtOOooa...aua.....",  // 39
  ".........apOooOaTtOOooa...aua.....",  // 40
  ".........apOooOaTtOOooa...aua.....",  // 41
  "........aOOooOOOaTTtoooa..aua.....",  // 42
  "........aOooOOOOaTTtOooa..aua.....",  // 43
  "........aOooOoOOaTTtoooa..aua.....",  // 44
  "........aooOOoOOaTTtoooa..aua.....",  // 45
  ".......aOoOOooOOaTTtoooa..aua.....",  // 46
  ".......aooOOoOOOaTTtoooa..aua.....",  // 47
  ".......aoOOOOoOOaTTtOooa..aua.....",  // 48
  ".......aOOOOOOOOaTTtoOooa.aua.....",  // 49
  "......assTTTTTTTaTTTTTTTa.aua.....",  // 50
  "......atttttttttattttttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
