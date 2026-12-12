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
  B: "#384a7c",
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
  y: "#7c7c88",
  Y: "#b2b0b6",
  o: "#4a2e1e",
  O: "#7d5a3e",
};

const F0 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".........................awda.....",  // 2
  ".........................alda..aaa",  // 3
  "............aaaaa.....aa.alda.amma",  // 4
  "..........aaRPPPRaa...alaaadaawlda",  // 5
  ".........aRRPRRrrRRa..aamdadallda.",  // 6
  "........aRRrraaaaaaaa...aaadalmda.",  // 7
  "........Rrraddmmlllwa....amdammda.",  // 8
  "........rraddmdmmllwma...aaaammda.",  // 9
  "........aradddmmmmlmma...aGgaaddda",  // 10
  "........aagGGGGGGGGGGga.aaaaa.adda",  // 11
  "........addmmmmmmlmmmmdaRaOoa..aaa",  // 12
  "........addaaaaaaaaaaaaaraOoa.....",  // 13
  "........addaakkkakkaka..aaOoa.....",  // 14
  "........addmaKsKKKKKKa...aOoa.....",  // 15
  ".........admakKKyYKKa....aOoa.....",  // 16
  ".....aaaaaaaaakKKKka.....aOoa.....",  // 17
  ".....aallldaaddmlwdaaa...aOoa.....",  // 18
  "....amlwmmddddammmddaaaaaaOoa.....",  // 19
  "....amlmmmmdddalmmdallmddaOoa.....",  // 20
  "....ammmmmmdddammmdammmddaOoa.....",  // 21
  "....ammmmmmmddammmmammmddaOoa.....",  // 22
  "....aaaaaaaaaalllmmdaaaaaaOoa.....",  // 23
  "....allmmdddamlmmmmddddabaaaa.....",  // 24
  "....aaaaaaaaammmmmmddddaaanNa.....",  // 25
  "....aauBBbaammmmmmmddddamanna.....",  // 26
  "....aaBBBbaammmmmmmddddamaaaa.....",  // 27
  "....aaaaaaaaammmmmmddddaaaOoa.....",  // 28
  "....awlddaaaammmmdddddda.aOoa.....",  // 29
  "....almddaaaaaaaaaaaaaaaaaOoa.....",  // 30
  "....ammddaaNNNNNNGgNnnnnaaOoa.....",  // 31
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 32
  "...aaaaaaauuuBBBBBBbbbba.aOoa.....",  // 33
  "...aaNNnaauuBGBBBBBBbbbbaaOoa.....",  // 34
  "...aaNNnaaBBGGGBBBBbbbbbaaOoa.....",  // 35
  "...aaaaaaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "...aBBbbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "...auBbbaBBBBBBBBbabbbbbaaOoa.....",  // 38
  "...auBBBaBBBBBBBBBabbbbbbaOoa.....",  // 39
  "...aBBBBaBBBBBBBBBabbbbbbaOoa.....",  // 40
  "...aBBBBaaaaaaaaaaaaaaaaaaOoa.....",  // 41
  "..aBBBbbbaaaaaa..aaaaaa..aOoa.....",  // 42
  "..aBBBbbbawlmda..allmda..aOoa.....",  // 43
  "..aaaaaaaaaaaaa..aaaaaa..aOoa.....",  // 44
  "..aPPRrrralmmda..almmda..aOoa.....",  // 45
  "..aRRRrrralmmda..almmda..aOoa.....",  // 46
  "..aaaaaaaalmmda..almmda..aOoa.....",  // 47
  ".........almmda..almmda..aOoa.....",  // 48
  ".........almmda..ammmda..aOoa.....",  // 49
  ".........ammmda..ammmda..aOoa.....",  // 50
  ".........ammmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnnaaaloa.....",  // 53
  ".........aNNNnna.aNNNnnnaadda.....",  // 54
  ".........aaaaaaa.aaaaaaaaaaaa.....",  // 55
];

const F1 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".........................awda.....",  // 2
  ".........................alda..aaa",  // 3
  "............aaaaa.....aa.alda.amma",  // 4
  "..........aaRPPPRaa...alaaadaawlda",  // 5
  ".........aRRPRRrrRRa..aamdadallda.",  // 6
  "........aRRrraaaaaaaa...aaadalmda.",  // 7
  "........Rrraddmmlllwa....amdammda.",  // 8
  "........rraddmdmmllwma...aaaammda.",  // 9
  "........aradddmmmmlmma...aGgaaddda",  // 10
  "........aagGGGGGGGGGGga.aaaaa.adda",  // 11
  "........addmmmmmmlmmmmdaRaOoa..aaa",  // 12
  "........addaaaaaaaaaaaaaraOoa.....",  // 13
  "........addaakkkakkaka..aaOoa.....",  // 14
  "........addmaKsKKKKKKa...aOoa.....",  // 15
  ".........admakKKyYKKa....aOoa.....",  // 16
  ".....aaaaaaaaakKKKka.....aOoa.....",  // 17
  ".....aallldaaddmlwdaaa...aOoa.....",  // 18
  "....amlwmmddddammmddaaaaaaOoa.....",  // 19
  "....amlmmmmdddalmmdallmddaOoa.....",  // 20
  "....ammmmmmdddammmdammmddaOoa.....",  // 21
  "....ammmmmmmddammmmammmddaOoa.....",  // 22
  "....aaaaaaaaaalllmmdaaaaaaOoa.....",  // 23
  "....allmmdddamlmmmmddddabaaaa.....",  // 24
  "....aaaaaaaaammmmmmddddaaanNa.....",  // 25
  "....aauBBbaammmmmmmddddamanna.....",  // 26
  "....aaBBBbaammmmmmmddddamaaaa.....",  // 27
  "....aaaaaaaaammmmmmddddaaaOoa.....",  // 28
  "....awlddaaaammmmdddddda.aOoa.....",  // 29
  "....almddaaaaaaaaaaaaaaaaaOoa.....",  // 30
  "....ammddaaNNNNNNGgNnnnnaaOoa.....",  // 31
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 32
  "...aaaaaaauuuBBBBBBbbbba.aOoa.....",  // 33
  "...aaNNnaauuBGBBBBBBbbbbaaOoa.....",  // 34
  "...aaNNnaaBBGGGBBBBbbbbbaaOoa.....",  // 35
  "...aaaaaaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "...aBBbbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "...auBbbaBBBBBBBBbabbbbbaaOoa.....",  // 38
  "...auBBBaBBBBBBBBBabbbbbbaOoa.....",  // 39
  "...aBBBBaBBBBBBBBBabbbbbbaOoa.....",  // 40
  "...aBBBBaaaaaaaaaaaaaaaaaaOoa.....",  // 41
  "..aBBBbbbaaaaaa..aaaaaa..aOoa.....",  // 42
  "..aBBBbbbawlmda..allmda..aOoa.....",  // 43
  "..aaaaaaaaaaaaa..aaaaaa..aOoa.....",  // 44
  "..aPPRrrralmmda..almmda..aOoa.....",  // 45
  "..aRRRrrralmmda..almmda..aOoa.....",  // 46
  "..aaaaaaaalmmda..almmda..aOoa.....",  // 47
  ".........almmda..almmda..aOoa.....",  // 48
  ".........almmda..ammmda..aOoa.....",  // 49
  ".........ammmda..ammmda..aOoa.....",  // 50
  ".........ammmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnnaaaloa.....",  // 53
  ".........aNNNnna.aNNNnnnaadda.....",  // 54
  ".........aaaaaaa.aaaaaaaaaaaa.....",  // 55
];

const F2 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".........................awda.....",  // 2
  "............aaaaa........alda..aaa",  // 3
  "..........aaRPPPRaa...aa.alda.amma",  // 4
  ".........aRRPRRrrRRa..alaaadaawlda",  // 5
  "........aRRrraaaaaaaa.aamdadallda.",  // 6
  "........Rrraddmmlllwa...aaadalmda.",  // 7
  "........rraddmdmmllwma...amdammda.",  // 8
  "........aradddmmmmlmma...aaaammda.",  // 9
  "........aagGGGGGGGGGGga..aGgaaddda",  // 10
  "........addmmmmmmlmmmmdaaaaaa.adda",  // 11
  "........addaaaaaaaaaaaaaRaOoa..aaa",  // 12
  "........addaakkkakkaka..raOoa.....",  // 13
  "........addmaKsKKKKKKa..aaOoa.....",  // 14
  ".........admakKKyYKKa....aOoa.....",  // 15
  ".....aaaaaaaaakKKKka.....aOoa.....",  // 16
  ".....aallldaaddmlwdaaa...aOoa.....",  // 17
  "....amlwmmddddammmddaaaaaaOoa.....",  // 18
  "....amlmmmmdddalmmdallmddaOoa.....",  // 19
  "....ammmmmmdddammmdammmddaOoa.....",  // 20
  "....ammmmmmmddammmmammmddaOoa.....",  // 21
  "....aaaaaaaaaalllmmdaaaaaaOoa.....",  // 22
  "....allmmdddamlmmmmddddabaaaa.....",  // 23
  "....aaaaaaaaammmmmmddddaaanNa.....",  // 24
  "....aauBBbaammmmmmmddddamanna.....",  // 25
  "....aaBBBbaammmmmmmddddamaaaa.....",  // 26
  "....aaaaaaaaammmmmmddddaaaOoa.....",  // 27
  "....awlddaaaammmmdddddda.aOoa.....",  // 28
  "....almddaaaaaaaaaaaaaaaaaOoa.....",  // 29
  "....ammddaaNNNNNNGgNnnnnaaOoa.....",  // 30
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 31
  "...aaaaaaaBBBBBBBBbbbbba.aOoa.....",  // 32
  "...aaNNnaauuuBBBBBBbbbba.aOoa.....",  // 33
  "...aaNNnaauuBGBBBBBBbbbbaaOoa.....",  // 34
  "...aaaaaaaBBGGGBBBBbbbbbaaOoa.....",  // 35
  "...aBBbbaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "...auBbbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "...auBBBaBBBBBBBBbabbbbbaaOoa.....",  // 38
  "...aBBBBaBBBBBBBBBabbbbbbaOoa.....",  // 39
  "...aBBBBaBBBBBBBBBabbbbbbaOoa.....",  // 40
  "..aBBBbbaaaaaaaaaaaaaaaaaaOoa.....",  // 41
  "..aBBBbbbaaaaaa..aaaaaa..aOoa.....",  // 42
  "..aaaaaaaawlmda..allmda..aOoa.....",  // 43
  "..aPPRrrraaaaaa..aaaaaa..aOoa.....",  // 44
  "..aRRRrrralmmda..almmda..aOoa.....",  // 45
  "..aaaaaaaalmmda..almmda..aOoa.....",  // 46
  ".........almmda..almmda..aOoa.....",  // 47
  ".........almmda..almmda..aOoa.....",  // 48
  ".........almmda..ammmda..aOoa.....",  // 49
  ".........ammmda..ammmda..aOoa.....",  // 50
  ".........ammmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnnaaaloa.....",  // 53
  ".........aNNNnna.aNNNnnnaadda.....",  // 54
  ".........aaaaaaa.aaaaaaaaaaaa.....",  // 55
];

const F3 = [
  "..........................aa......",  // 0
  ".........................amda.....",  // 1
  ".........................awda.....",  // 2
  "............aaaaa........alda..aaa",  // 3
  "..........aaRPPPRaa...aa.alda.amma",  // 4
  ".........aRRPRRrrRRa..alaaadaawlda",  // 5
  "........aRRrraaaaaaaa.aamdadallda.",  // 6
  "........Rrraddmmlllwa...aaadalmda.",  // 7
  "........rraddmdmmllwma...amdammda.",  // 8
  "........aradddmmmmlmma...aaaammda.",  // 9
  "........aagGGGGGGGGGGga..aGgaaddda",  // 10
  "........addmmmmmmlmmmmdaaaaaa.adda",  // 11
  "........addaaaaaaaaaaaaaRaOoa..aaa",  // 12
  "........addaakkkakkaka..raOoa.....",  // 13
  "........addmaKsKKKKKKa..aaOoa.....",  // 14
  ".........admakKKyYKKa....aOoa.....",  // 15
  ".....aaaaaaaaakKKKka.....aOoa.....",  // 16
  ".....aallldaaddmlwdaaa...aOoa.....",  // 17
  "....amlwmmddddammmddaaaaaaOoa.....",  // 18
  "....amlmmmmdddalmmdallmddaOoa.....",  // 19
  "....ammmmmmdddammmdammmddaOoa.....",  // 20
  "....ammmmmmmddammmmammmddaOoa.....",  // 21
  "....aaaaaaaaaalllmmdaaaaaaOoa.....",  // 22
  "....allmmdddamlmmmmddddabaaaa.....",  // 23
  "....aaaaaaaaammmmmmddddaaanNa.....",  // 24
  "....aauBBbaammmmmmmddddamanna.....",  // 25
  "....aaBBBbaammmmmmmddddamaaaa.....",  // 26
  "....aaaaaaaaammmmmmddddaaaOoa.....",  // 27
  "....awlddaaaammmmdddddda.aOoa.....",  // 28
  "....almddaaaaaaaaaaaaaaaaaOoa.....",  // 29
  "....ammddaaNNNNNNGgNnnnnaaOoa.....",  // 30
  "....ammddaaaaaaaaaaaaaaaaaOoa.....",  // 31
  "...aaaaaaaBBBBBBBBbbbbba.aOoa.....",  // 32
  "...aaNNnaauuuBBBBBBbbbba.aOoa.....",  // 33
  "...aaNNnaauuBGBBBBBBbbbbaaOoa.....",  // 34
  "...aaaaaaaBBGGGBBBBbbbbbaaOoa.....",  // 35
  "...aBBbbaBuBBGBBBBbbbbbbaaOoa.....",  // 36
  "...auBbbaBuBBBBBBbabbbbbaaOoa.....",  // 37
  "...auBBBaBBBBBBBBbabbbbbaaOoa.....",  // 38
  "...aBBBBaBBBBBBBBBabbbbbbaOoa.....",  // 39
  "...aBBBBaBBBBBBBBBabbbbbbaOoa.....",  // 40
  "..aBBBbbaaaaaaaaaaaaaaaaaaOoa.....",  // 41
  "..aBBBbbbaaaaaa..aaaaaa..aOoa.....",  // 42
  "..aaaaaaaawlmda..allmda..aOoa.....",  // 43
  "..aPPRrrraaaaaa..aaaaaa..aOoa.....",  // 44
  "..aRRRrrralmmda..almmda..aOoa.....",  // 45
  "..aaaaaaaalmmda..almmda..aOoa.....",  // 46
  ".........almmda..almmda..aOoa.....",  // 47
  ".........almmda..almmda..aOoa.....",  // 48
  ".........almmda..ammmda..aOoa.....",  // 49
  ".........ammmda..ammmda..aOoa.....",  // 50
  ".........ammmda..ammmda..aOoa.....",  // 51
  ".........aaaaaa..aaaaaa..aOoa.....",  // 52
  ".........aNNNnna.aNNNnnaaaloa.....",  // 53
  ".........aNNNnna.aNNNnnnaadda.....",  // 54
  ".........aaaaaaa.aaaaaaaaaaaa.....",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
