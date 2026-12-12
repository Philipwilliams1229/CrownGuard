// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; the brief is art/HERO-DIRECTION.md): Captain Hale of the
// Watch in the new hero direction, version 1. Drawn in Sir Aldric's way (concept/hero-new-aldric.js): a 34 x 56 grid,
// about 5 heads tall, turned three-quarter to screen-right, one very dark navy line round everything and between every
// part, 3-4 flat tones a material leaning dark, light only in small patches on the upper left. His gear and colours from
// the game's captain (concept/hero-r5-hale-base.js): a sallet with its tail swept back and a red horsehair crest laid
// back along it, a gold brow band, the brim shading the face (two dark eyes, a two-pixel grey moustache); steel
// pauldrons and breastplate over a navy gambeson (sleeves and a long skirt with a gold cross); a navy cloak behind;
// steel greaves, leather boots; the halberd planted on his far side, the far hand on the haft, its crescent blade
// forward, a top spike and a small back hook. No banner. Idle: a 1 px breath of everything above the belt (the hand
// slides on the haft, the halberd stays planted) and the crest's tail swaying.
// Literal grids written by scratchpad/new-hale-1/gen.py.
export const NAME = "Captain Hale, new direction, version 1";
export const NOTE = "The Watch captain in Aldric's new style: sallet with a laid-back red crest and gold brow band, the brim shading two dark eyes and a grey moustache, steel over a navy gambeson, a navy cloak, the halberd planted at his far side.";

export const LEGEND = {
  a: "#050824",
  d: "#4d5e79",
  m: "#8592a5",
  l: "#b3c0ce",
  w: "#dde5f1",
  b: "#28345e",
  B: "#42568c",
  u: "#566c9e",
  r: "#6e1a28",
  R: "#a82c3a",
  P: "#cf4a54",
  g: "#9c7426",
  G: "#d8ac40",
  n: "#4b434b",
  N: "#936e57",
  k: "#6a4034",
  K: "#946250",
  s: "#b47c60",
  y: "#8e8c96",
  Y: "#b6b4ba",
  o: "#4a2e1e",
  O: "#7d5a3e",
};

const F0 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".........................awda.....",  // 2
  ".............aaaaa.......alda..aaa",  // 3
  "...........aaRPPPRa...aa.alda.amma",  // 4
  "..........aRRPRRRRRa..alaaadaawlda",  // 5
  ".........aRRrRrrrrRa..aamdadallda.",  // 6
  "........aRRraaaaaaaaa...aaadalmda.",  // 7
  "........aRraddmmllwma....amdammda.",  // 8
  "........arradmdmmllma....aaaammda.",  // 9
  "........araddddmmmlma....aGgaaddda",  // 10
  "........aagGGGGGGGGGga..aaaaa.adda",  // 11
  ".........addmmmmmlmmmdaaRaOoa..aaa",  // 12
  ".........addaaaaaaaaaaa.raOoa.....",  // 13
  ".........addakkakkaka...aaOoa.....",  // 14
  ".........admaKsKKKKKa....aOoa.....",  // 15
  "..........adaKYYyyyka....aOoa.....",  // 16
  "......aaaaaaaYkkkya......aOoa.....",  // 17
  ".....aalwllaadddmmdaaa...aOoa.....",  // 18
  "....amlwllddddammmddaaaaaaOoa.....",  // 19
  "....amllmmmdddalmmdawllddaOoa.....",  // 20
  "....amlmmmmdddammmmalmmddaOoa.....",  // 21
  "....aaaaaaaaaaammmmammmddaOoa.....",  // 22
  "....awllmmmddamllmddaaaaaaOoa.....",  // 23
  "....ammmmmdddamlmmddaddabaaaa.....",  // 24
  ".....aaaaaaaadmmmdddaddaaanNa.....",  // 25
  ".....auBBbaaaddmddddaddalanna.....",  // 26
  ".....aBBBbaaallmddddaddamaaaa.....",  // 27
  "....aaaaaaaaalmmmdddaddaaaOoa.....",  // 28
  "....awlddaaaammmmmddadda.aOoa.....",  // 29
  "....allddaaaaaaaaaaaaaaaaaOoa.....",  // 30
  "....almddaaNNNNNNGgNnnnnaaOoa.....",  // 31
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 32
  "....aaaaaauuuBBBuuBbbbba.aOoa.....",  // 33
  "....aNNnaauuBGBBuBBbbbba.aOoa.....",  // 34
  "....aNNnaauuGGGBuBbbbbba.aOoa.....",  // 35
  "....aaaaaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "....aBbbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "....aubbaBuBbBBBBbauubbbaaOoa.....",  // 38
  "....aubbaBuBbBBBBbaubbbbaaOoa.....",  // 39
  "....aubbaBBBbBBBBBabbbbbaaOoa.....",  // 40
  "....aubbaBBBbBBBBBaaaaaaaaOoa.....",  // 41
  "....aubbaaaaaaaaaaammda..aOoa.....",  // 42
  "....aubbbawlmda..awlmda..aOoa.....",  // 43
  "....aubbbammmda..ammmda..aOoa.....",  // 44
  "...aBubbballmda..allmda..aOoa.....",  // 45
  "...aBubbbawlmda..allmda..aOoa.....",  // 46
  "...aBubbballmda..almmda..aOoa.....",  // 47
  "...aaaaaaallmda..almmda..aOoa.....",  // 48
  "...aRRRrralmmda..almmda..aOoa.....",  // 49
  "...aaaaaaalmmda..almmda..aOoa.....",  // 50
  ".........almmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnna.aloa.....",  // 53
  ".........aNNNnna.aNNNnna.adda.....",  // 54
  ".........aaaaaaa.aaaaaaa.aaaa.....",  // 55
];

const F1 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".........................awda.....",  // 2
  ".............aaaaa.......alda..aaa",  // 3
  "...........aaRPPPRa...aa.alda.amma",  // 4
  "..........aRRPRRRRRa..alaaadaawlda",  // 5
  ".........aRRrRrrrrRa..aamdadallda.",  // 6
  "........aRRraaaaaaaaa...aaadalmda.",  // 7
  "........aRraddmmllwma....amdammda.",  // 8
  "........arradmdmmllma....aaaammda.",  // 9
  ".........aaddddmmmlma....aGgaaddda",  // 10
  ".........agGGGGGGGGGga..aaaaa.adda",  // 11
  ".........addmmmmmlmmmdaaRaOoa..aaa",  // 12
  ".........addaaaaaaaaaaa.raOoa.....",  // 13
  ".........addakkakkaka...aaOoa.....",  // 14
  ".........admaKsKKKKKa....aOoa.....",  // 15
  "..........adaKYYyyyka....aOoa.....",  // 16
  "......aaaaaaaYkkkya......aOoa.....",  // 17
  ".....aalwllaadddmmdaaa...aOoa.....",  // 18
  "....amlwllddddammmddaaaaaaOoa.....",  // 19
  "....amllmmmdddalmmdawllddaOoa.....",  // 20
  "....amlmmmmdddammmmalmmddaOoa.....",  // 21
  "....aaaaaaaaaaammmmammmddaOoa.....",  // 22
  "....awllmmmddamllmddaaaaaaOoa.....",  // 23
  "....ammmmmdddamlmmddaddabaaaa.....",  // 24
  ".....aaaaaaaadmmmdddaddaaanNa.....",  // 25
  ".....auBBbaaaddmddddaddalanna.....",  // 26
  ".....aBBBbaaallmddddaddamaaaa.....",  // 27
  "....aaaaaaaaalmmmdddaddaaaOoa.....",  // 28
  "....awlddaaaammmmmddadda.aOoa.....",  // 29
  "....allddaaaaaaaaaaaaaaaaaOoa.....",  // 30
  "....almddaaNNNNNNGgNnnnnaaOoa.....",  // 31
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 32
  "....aaaaaauuuBBBuuBbbbba.aOoa.....",  // 33
  "....aNNnaauuBGBBuBBbbbba.aOoa.....",  // 34
  "....aNNnaauuGGGBuBbbbbba.aOoa.....",  // 35
  "....aaaaaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "....aBbbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "....aubbaBuBbBBBBbauubbbaaOoa.....",  // 38
  "....aubbaBuBbBBBBbaubbbbaaOoa.....",  // 39
  "....aubbaBBBbBBBBBabbbbbaaOoa.....",  // 40
  "....aubbaBBBbBBBBBaaaaaaaaOoa.....",  // 41
  "....aubbaaaaaaaaaaammda..aOoa.....",  // 42
  "....aubbbawlmda..awlmda..aOoa.....",  // 43
  "....aubbbammmda..ammmda..aOoa.....",  // 44
  "...aBubbballmda..allmda..aOoa.....",  // 45
  "...aBubbbawlmda..allmda..aOoa.....",  // 46
  "...aBubbballmda..almmda..aOoa.....",  // 47
  "...aaaaaaallmda..almmda..aOoa.....",  // 48
  "...aRRRrralmmda..almmda..aOoa.....",  // 49
  "...aaaaaaalmmda..almmda..aOoa.....",  // 50
  ".........almmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnna.aloa.....",  // 53
  ".........aNNNnna.aNNNnna.adda.....",  // 54
  ".........aaaaaaa.aaaaaaa.aaaa.....",  // 55
];

const F2 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".............aaaaa.......awda.....",  // 2
  "...........aaRPPPRa......alda..aaa",  // 3
  "..........aRRPRRRRRa..aa.alda.amma",  // 4
  ".........aRRrRrrrrRa..alaaadaawlda",  // 5
  "........aRRraaaaaaaaa.aamdadallda.",  // 6
  "........aRraddmmllwma...aaadalmda.",  // 7
  "........arradmdmmllma....amdammda.",  // 8
  ".........aaddddmmmlma....aaaammda.",  // 9
  ".........agGGGGGGGGGga...aGgaaddda",  // 10
  ".........addmmmmmlmmmda.aaaaa.adda",  // 11
  ".........addaaaaaaaaaaaaRaOoa..aaa",  // 12
  ".........addakkakkaka...raOoa.....",  // 13
  ".........admaKsKKKKKa...aaOoa.....",  // 14
  "..........adaKYYyyyka....aOoa.....",  // 15
  "......aaaaaaaYkkkya......aOoa.....",  // 16
  ".....aalwllaadddmmdaaa...aOoa.....",  // 17
  "....amlwllddddammmddaaaaaaOoa.....",  // 18
  "....amllmmmdddalmmdawllddaOoa.....",  // 19
  "....amlmmmmdddammmmalmmddaOoa.....",  // 20
  "....aaaaaaaaaaammmmammmddaOoa.....",  // 21
  "....awllmmmddamllmddaaaaaaOoa.....",  // 22
  "....ammmmmdddamlmmddaddabaaaa.....",  // 23
  ".....aaaaaaaadmmmdddaddaaanNa.....",  // 24
  ".....auBBbaaaddmddddaddalanna.....",  // 25
  ".....aBBBbaaallmddddaddamaaaa.....",  // 26
  "....aaaaaaaaalmmmdddaddaaaOoa.....",  // 27
  "....awlddaaaammmmmddadda.aOoa.....",  // 28
  "....allddaaaaaaaaaaaaaaaaaOoa.....",  // 29
  "....almddaaNNNNNNGgNnnnnaaOoa.....",  // 30
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 31
  "....aaaaaaBBBBBBBBbbbbba.aOoa.....",  // 32
  "....aNNnaauuuBBBuuBbbbba.aOoa.....",  // 33
  "....aNNnaauuBGBBuBBbbbba.aOoa.....",  // 34
  "....aaaaaauuGGGBuBbbbbba.aOoa.....",  // 35
  "....aBbbaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "....aubbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "....aubbaBuBbBBBBbauubbbaaOoa.....",  // 38
  "....aubbaBuBbBBBBbaubbbbaaOoa.....",  // 39
  "....aubbaBBBbBBBBBabbbbbaaOoa.....",  // 40
  "....aubbaBBBbBBBBBaaaaaaaaOoa.....",  // 41
  "....aubbaaaaaaaaaaammda..aOoa.....",  // 42
  "....aubbbawlmda..awlmda..aOoa.....",  // 43
  "...aBubbbammmda..ammmda..aOoa.....",  // 44
  "...aBubbballmda..allmda..aOoa.....",  // 45
  "...aBubbbawlmda..allmda..aOoa.....",  // 46
  "...aaaaaaallmda..almmda..aOoa.....",  // 47
  "...aRRRrrallmda..almmda..aOoa.....",  // 48
  "...aaaaaaalmmda..almmda..aOoa.....",  // 49
  ".........almmda..almmda..aOoa.....",  // 50
  ".........almmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnna.aloa.....",  // 53
  ".........aNNNnna.aNNNnna.adda.....",  // 54
  ".........aaaaaaa.aaaaaaa.aaaa.....",  // 55
];

const F3 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".............aaaaa.......awda.....",  // 2
  "...........aaRPPPRa......alda..aaa",  // 3
  "..........aRRPRRRRRa..aa.alda.amma",  // 4
  ".........aRRrRrrrrRa..alaaadaawlda",  // 5
  "........aRRraaaaaaaaa.aamdadallda.",  // 6
  "........aRraddmmllwma...aaadalmda.",  // 7
  "........arradmdmmllma....amdammda.",  // 8
  "........araddddmmmlma....aaaammda.",  // 9
  "........aagGGGGGGGGGga...aGgaaddda",  // 10
  ".........addmmmmmlmmmda.aaaaa.adda",  // 11
  ".........addaaaaaaaaaaaaRaOoa..aaa",  // 12
  ".........addakkakkaka...raOoa.....",  // 13
  ".........admaKsKKKKKa...aaOoa.....",  // 14
  "..........adaKYYyyyka....aOoa.....",  // 15
  "......aaaaaaaYkkkya......aOoa.....",  // 16
  ".....aalwllaadddmmdaaa...aOoa.....",  // 17
  "....amlwllddddammmddaaaaaaOoa.....",  // 18
  "....amllmmmdddalmmdawllddaOoa.....",  // 19
  "....amlmmmmdddammmmalmmddaOoa.....",  // 20
  "....aaaaaaaaaaammmmammmddaOoa.....",  // 21
  "....awllmmmddamllmddaaaaaaOoa.....",  // 22
  "....ammmmmdddamlmmddaddabaaaa.....",  // 23
  ".....aaaaaaaadmmmdddaddaaanNa.....",  // 24
  ".....auBBbaaaddmddddaddalanna.....",  // 25
  ".....aBBBbaaallmddddaddamaaaa.....",  // 26
  "....aaaaaaaaalmmmdddaddaaaOoa.....",  // 27
  "....awlddaaaammmmmddadda.aOoa.....",  // 28
  "....allddaaaaaaaaaaaaaaaaaOoa.....",  // 29
  "....almddaaNNNNNNGgNnnnnaaOoa.....",  // 30
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 31
  "....aaaaaaBBBBBBBBbbbbba.aOoa.....",  // 32
  "....aNNnaauuuBBBuuBbbbba.aOoa.....",  // 33
  "....aNNnaauuBGBBuBBbbbba.aOoa.....",  // 34
  "....aaaaaauuGGGBuBbbbbba.aOoa.....",  // 35
  "....aBbbaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "....aubbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "....aubbaBuBbBBBBbauubbbaaOoa.....",  // 38
  "....aubbaBuBbBBBBbaubbbbaaOoa.....",  // 39
  "....aubbaBBBbBBBBBabbbbbaaOoa.....",  // 40
  "....aubbaBBBbBBBBBaaaaaaaaOoa.....",  // 41
  "....aubbaaaaaaaaaaammda..aOoa.....",  // 42
  "....aubbbawlmda..awlmda..aOoa.....",  // 43
  "...aBubbbammmda..ammmda..aOoa.....",  // 44
  "...aBubbballmda..allmda..aOoa.....",  // 45
  "...aBubbbawlmda..allmda..aOoa.....",  // 46
  "...aaaaaaallmda..almmda..aOoa.....",  // 47
  "...aRRRrrallmda..almmda..aOoa.....",  // 48
  "...aaaaaaalmmda..almmda..aOoa.....",  // 49
  ".........almmda..almmda..aOoa.....",  // 50
  ".........almmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnna.aloa.....",  // 53
  ".........aNNNnna.aNNNnna.adda.....",  // 54
  ".........aaaaaaa.aaaaaaa.aaaa.....",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
