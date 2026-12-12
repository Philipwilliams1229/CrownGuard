// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; art/HERO-DIRECTION.md): Ysolde the Stormcaller in the
// new hero direction, version 1 (Opus). Our own drawing in Sir Aldric's style (concept/hero-new-aldric.js): a 34 x 56 grid,
// one very dark navy line round everything and between every part, three flat tones a material, light only in small
// patches on the upper left. Turned three-quarters to screen-right like Aldric. Her gear and colours from the game
// (concept/hero-r5-ysolde-base.js): the indigo storm robe, long pale hair as one flat mass falling down her back, the
// storm-blue shoulder capelet with a crystal clasp, a plum belt with a silver buckle, the tall staff planted at her far side
// with its crystal (her one spell light) above her head. Face: a few flat skin pixels shadowed by the fringe, two dark
// eye pixels. Idle: everything above row 23 breathes 1 px (the staff and its hand hold still), the hair's tip sways.
// Grids written by scratchpad/new-ysolde-1/f0.mjs.

export const NAME = "Ysolde the Stormcaller, new direction, version 1";
export const NOTE = "Ysolde in Aldric's new style: indigo robe, pale hair falling down her back, storm-blue capelet, the crystal staff planted at her far side with its head above hers; a breath and a hair sway.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // pale hair: dark, body, light (no brighter than the steel's light tone)
  h: "#7b81a0", H: "#aab1c9", i: "#c9cfdd",
  // storm robe (indigo-violet): dark, body, light
  o: "#34317a", O: "#5450aa", p: "#7673c8",
  // storm-blue capelet, cuffs and hem band: dark, body, light
  t: "#2c3552", T: "#4b5a80", s: "#7584aa",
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
  "..........................aCa.....",  // 1
  ".........................aCxCa....",  // 2
  ".........................aCxwa....",  // 3
  ".........................acCCa....",  // 4
  "..............aaaa.......aacca....",  // 5
  "............aaHiiHaa.....amlda....",  // 6
  "...........aHiiHHHHaa.....ama.....",  // 7
  "...........aHiHHHHHHHa....ada.....",  // 8
  "...........aHHiHHHHHhha...aua.....",  // 9
  "...........aHiaeKaHHHha...aua.....",  // 10
  "...........aHHaKKKaHHha...aua.....",  // 11
  "...........aHiakaKkaHha...aua.....",  // 12
  "...........aHHaKKKkaHha...aua.....",  // 13
  "...........aiHaKKkkaHha...aua.....",  // 14
  "...........aHHaaKkkaHha...aua.....",  // 15
  ".........aHHHHhaaaaaHha...aua.....",  // 16
  "........aHHHHHhakkaHHha...aua.....",  // 17
  ".......aHiHHHHhaaaaHHha...aua.....",  // 18
  "......aHiaTsTTTTCTTaHha...aua.....",  // 19
  ".....aHiaTsTTTTTTTTaHhaa..aua.....",  // 20
  ".....aHasTTTTTTTTTTaHhhaa.aua.....",  // 21
  "....aHaOOOoaTTTTTTTtaHhaoaaua.....",  // 22
  "....aHapOOoaTTTTTTTtaHhaoaaua.....",  // 23
  "....aHaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHiaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHaOpOOoaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOOoaaaaaaaaaaa..aaaaaa....",  // 28
  "...aHaOOOOooaBBBBlBBba....aua.....",  // 29
  "...aHasTTTTtabBBBdBbba....aua.....",  // 30
  "...aHaaaaaaaaaaaaaaaaa....aua.....",  // 31
  "...ahHHaKKkapOOOOapooa....aua.....",  // 32
  "....ahHakkkaOOOOOapooa....aua.....",  // 33
  "....ahHaaaaaOOOOOapooa....aua.....",  // 34
  ".....ahhhaapOOOOOapOooa...aua.....",  // 35
  "......aaa.apOOOOOapOooa...aua.....",  // 36
  "..........apoOOOOapOooa...aua.....",  // 37
  ".........aOOoOOOOapOooa...aua.....",  // 38
  ".........aOOoOOOOapOooa...aua.....",  // 39
  ".........apOoOOOOapOooa...aua.....",  // 40
  ".........apOoOOOOapOooa...aua.....",  // 41
  "........apOOoOOOOOaOOooa..aua.....",  // 42
  "........aOOOoOOOOOaOOooa..aua.....",  // 43
  "........aOOOoOOOOOaOOooa..aua.....",  // 44
  "........apOOoOOOOOaOOooa..aua.....",  // 45
  ".......aOOOOoOOOOOaOOooa..aua.....",  // 46
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 47
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 48
  ".......aOOOOOOOOOOaOOOooa.aua.....",  // 49
  "......assTTTTTTTTTaTTTTTa.aua.....",  // 50
  "......atttttttttttattttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

const F1 = [
  "...........................a......",  // 0
  "..........................aCa.....",  // 1
  ".........................aCxCa....",  // 2
  ".........................aCxwa....",  // 3
  ".........................acCCa....",  // 4
  "..............aaaa.......aacca....",  // 5
  "............aaHiiHaa.....amlda....",  // 6
  "...........aHiiHHHHaa.....ama.....",  // 7
  "...........aHiHHHHHHHa....ada.....",  // 8
  "...........aHHiHHHHHhha...aua.....",  // 9
  "...........aHiaeKaHHHha...aua.....",  // 10
  "...........aHHaKKKaHHha...aua.....",  // 11
  "...........aHiakaKkaHha...aua.....",  // 12
  "...........aHHaKKKkaHha...aua.....",  // 13
  "...........aiHaKKkkaHha...aua.....",  // 14
  "...........aHHaaKkkaHha...aua.....",  // 15
  ".........aHHHHhaaaaaHha...aua.....",  // 16
  "........aHHHHHhakkaHHha...aua.....",  // 17
  ".......aHiHHHHhaaaaHHha...aua.....",  // 18
  "......aHiaTsTTTTCTTaHha...aua.....",  // 19
  ".....aHiaTsTTTTTTTTaHhaa..aua.....",  // 20
  ".....aHasTTTTTTTTTTaHhhaa.aua.....",  // 21
  "....aHaOOOoaTTTTTTTtaHhaoaaua.....",  // 22
  "....aHapOOoaTTTTTTTtaHhaoaaua.....",  // 23
  "....aHaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHiaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHaOpOOoaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOOoaaaaaaaaaaa..aaaaaa....",  // 28
  "...aHaOOOOooaBBBBlBBba....aua.....",  // 29
  "...aHasTTTTtabBBBdBbba....aua.....",  // 30
  "..aHaaaaaaaaaaaaaaaaaa....aua.....",  // 31
  "..ahHHaKKKkapOOOOapooa....aua.....",  // 32
  "...ahHakkkkaOOOOOapooa....aua.....",  // 33
  "...ahHaa.aaaOOOOOapooa....aua.....",  // 34
  "....ahhh.aapOOOOOapOooa...aua.....",  // 35
  ".....aaa..apOOOOOapOooa...aua.....",  // 36
  "..........apoOOOOapOooa...aua.....",  // 37
  ".........aOOoOOOOapOooa...aua.....",  // 38
  ".........aOOoOOOOapOooa...aua.....",  // 39
  ".........apOoOOOOapOooa...aua.....",  // 40
  ".........apOoOOOOapOooa...aua.....",  // 41
  "........apOOoOOOOOaOOooa..aua.....",  // 42
  "........aOOOoOOOOOaOOooa..aua.....",  // 43
  "........aOOOoOOOOOaOOooa..aua.....",  // 44
  "........apOOoOOOOOaOOooa..aua.....",  // 45
  ".......aOOOOoOOOOOaOOooa..aua.....",  // 46
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 47
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 48
  ".......aOOOOOOOOOOaOOOooa.aua.....",  // 49
  "......assTTTTTTTTTaTTTTTa.aua.....",  // 50
  "......atttttttttttattttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

const F2 = [
  "...........................a......",  // 0
  "..........................aCa.....",  // 1
  ".........................aCxCa....",  // 2
  ".........................aCxwa....",  // 3
  "..............aaaa.......acCCa....",  // 4
  "............aaHiiHaa.....aacca....",  // 5
  "...........aHiiHHHHaa....amlda....",  // 6
  "...........aHiHHHHHHHa....ama.....",  // 7
  "...........aHHiHHHHHhha...ada.....",  // 8
  "...........aHiaeKaHHHha...aua.....",  // 9
  "...........aHHaKKKaHHha...aua.....",  // 10
  "...........aHiakaKkaHha...aua.....",  // 11
  "...........aHHaKKKkaHha...aua.....",  // 12
  "...........aiHaKKkkaHha...aua.....",  // 13
  "...........aHHaaKkkaHha...aua.....",  // 14
  ".........aHHHHhaaaaaHha...aua.....",  // 15
  "........aHHHHHhakkaHHha...aua.....",  // 16
  ".......aHiHHHHhaaaaHHha...aua.....",  // 17
  "......aHiaTsTTTTCTTaHha...aua.....",  // 18
  ".....aHiaTsTTTTTTTTaHhaa..aua.....",  // 19
  ".....aHasTTTTTTTTTTaHhhaa.aua.....",  // 20
  "....aHaOOOoaTTTTTTTtaHhaoaaua.....",  // 21
  "....aHapOOoaTTTTTTTtaHhaoaaua.....",  // 22
  "....aHapOOoaTTTTTTTtaHhaoaaua.....",  // 23
  "....aHaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHiaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHaOpOOoaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOOoaaaaaaaaaaa..aaaaaa....",  // 28
  "...aHaOOOOooaBBBBlBBba....aua.....",  // 29
  "...aHasTTTTtabBBBdBbba....aua.....",  // 30
  "..aHaaaaaaaaaaaaaaaaaa....aua.....",  // 31
  "..ahHHaKKKkapOOOOapooa....aua.....",  // 32
  "...ahHakkkkaOOOOOapooa....aua.....",  // 33
  "...ahHaa.aaaOOOOOapooa....aua.....",  // 34
  "....ahhh.aapOOOOOapOooa...aua.....",  // 35
  ".....aaa..apOOOOOapOooa...aua.....",  // 36
  "..........apoOOOOapOooa...aua.....",  // 37
  ".........aOOoOOOOapOooa...aua.....",  // 38
  ".........aOOoOOOOapOooa...aua.....",  // 39
  ".........apOoOOOOapOooa...aua.....",  // 40
  ".........apOoOOOOapOooa...aua.....",  // 41
  "........apOOoOOOOOaOOooa..aua.....",  // 42
  "........aOOOoOOOOOaOOooa..aua.....",  // 43
  "........aOOOoOOOOOaOOooa..aua.....",  // 44
  "........apOOoOOOOOaOOooa..aua.....",  // 45
  ".......aOOOOoOOOOOaOOooa..aua.....",  // 46
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 47
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 48
  ".......aOOOOOOOOOOaOOOooa.aua.....",  // 49
  "......assTTTTTTTTTaTTTTTa.aua.....",  // 50
  "......atttttttttttattttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

const F3 = [
  "...........................a......",  // 0
  "..........................aCa.....",  // 1
  ".........................aCxCa....",  // 2
  ".........................aCxwa....",  // 3
  "..............aaaa.......acCCa....",  // 4
  "............aaHiiHaa.....aacca....",  // 5
  "...........aHiiHHHHaa....amlda....",  // 6
  "...........aHiHHHHHHHa....ama.....",  // 7
  "...........aHHiHHHHHhha...ada.....",  // 8
  "...........aHiaeKaHHHha...aua.....",  // 9
  "...........aHHaKKKaHHha...aua.....",  // 10
  "...........aHiakaKkaHha...aua.....",  // 11
  "...........aHHaKKKkaHha...aua.....",  // 12
  "...........aiHaKKkkaHha...aua.....",  // 13
  "...........aHHaaKkkaHha...aua.....",  // 14
  ".........aHHHHhaaaaaHha...aua.....",  // 15
  "........aHHHHHhakkaHHha...aua.....",  // 16
  ".......aHiHHHHhaaaaHHha...aua.....",  // 17
  "......aHiaTsTTTTCTTaHha...aua.....",  // 18
  ".....aHiaTsTTTTTTTTaHhaa..aua.....",  // 19
  ".....aHasTTTTTTTTTTaHhhaa.aua.....",  // 20
  "....aHaOOOoaTTTTTTTtaHhaoaaua.....",  // 21
  "....aHapOOoaTTTTTTTtaHhaoaaua.....",  // 22
  "....aHapOOoaTTTTTTTtaHhaoaaua.....",  // 23
  "....aHaOOOoaTTTTTttaahhaOoaua.....",  // 24
  "...aHHapOOoaTTTtaaOOoaaTaaaaaa....",  // 25
  "...aHiaOOOoaaaaaOOOOoaaaaKKKka....",  // 26
  "...aHaOpOOoaaOOOOOOOoa..akKkka....",  // 27
  "...aHapOOOoaaaaaaaaaaa..aaaaaa....",  // 28
  "...aHaOOOOooaBBBBlBBba....aua.....",  // 29
  "...aHasTTTTtabBBBdBbba....aua.....",  // 30
  "...aHaaaaaaaaaaaaaaaaa....aua.....",  // 31
  "...ahHHaKKkapOOOOapooa....aua.....",  // 32
  "....ahHakkkaOOOOOapooa....aua.....",  // 33
  "....ahHaaaaaOOOOOapooa....aua.....",  // 34
  ".....ahhhaapOOOOOapOooa...aua.....",  // 35
  "......aaa.apOOOOOapOooa...aua.....",  // 36
  "..........apoOOOOapOooa...aua.....",  // 37
  ".........aOOoOOOOapOooa...aua.....",  // 38
  ".........aOOoOOOOapOooa...aua.....",  // 39
  ".........apOoOOOOapOooa...aua.....",  // 40
  ".........apOoOOOOapOooa...aua.....",  // 41
  "........apOOoOOOOOaOOooa..aua.....",  // 42
  "........aOOOoOOOOOaOOooa..aua.....",  // 43
  "........aOOOoOOOOOaOOooa..aua.....",  // 44
  "........apOOoOOOOOaOOooa..aua.....",  // 45
  ".......aOOOOoOOOOOaOOooa..aua.....",  // 46
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 47
  ".......aOOOoOOOOOOaOOooa..aua.....",  // 48
  ".......aOOOOOOOOOOaOOOooa.aua.....",  // 49
  "......assTTTTTTTTTaTTTTTa.aua.....",  // 50
  "......atttttttttttattttta.aua.....",  // 51
  "......aaaaaaaaaaaaaaaaaaa.aua.....",  // 52
  "........aNNNna..aNNNNna...aua.....",  // 53
  "........aNNNnna.aNNNNnna..aua.....",  // 54
  "........aaaaaaa.aaaaaaaa..aaa.....",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
