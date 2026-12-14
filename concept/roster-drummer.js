// The tower crews (art/briefs/crews-artist.md): THE KING'S BAND'S DRUMMER, today's bandsman (src/render/pix/fig-drummer.js)
// remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size (body ~41 rows, the hat above). One navy line, three
// tones a material, one sun upper left, three-quarter to screen-right. A royal-blue coatee with a high gold collar, gold
// buttons, a white cross-belt and waist belt, coat tails behind, a bandsman's wing on the near shoulder, gold cuffs, grey-cream
// trousers, black gaiters. Four gears, each with its own hat: the side drum (shako), the bass drum (busby), the kettle player
// (tricorn; the hall draws his kettledrums), the drum major (bearskin, a long gilt mace).
// LEGEND here is the base look (royal blue); the heralds' crimson and the finals' gold dress are palette swaps: LOOKS in
// concept/hero-rig-drummer.js.
// Idle (4 frames, 3200 ms): F2 the breath (everything above the belt up 1 px); F3 breath + a blink.
// These grids are the rig's own idles (concept/hero-rig-drummer.js), written out by the scratch script still.mjs, so the still
// and the animation are the same drawing.

export const NAME = "The King's Band's drummer: today remastered";
export const NOTE = "Today's bandsman (royal-blue coatee, white belts, gold braid; a side drum, bass drum, kettle mallets or the drum major's mace) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  c: "#233862",
  C: "#34548c",
  K: "#5274ae",
  o: "#34548c",
  v: "#233862",
  g: "#9c7426",
  G: "#d8ac40",
  E: "#c8c0aa",
  d: "#8c8676",
  p: "#6a6662",
  P: "#9c978c",
  t: "#bdb7a8",
  j: "#1e1a1e",
  J: "#38303a",
  l: "#54485a",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  i: "#4a3428",
  m: "#a85a56",
  h: "#3a2a22",
  H: "#5e4232",
  f: "#1c1a22",
  F: "#322f3c",
  u: "#4c4858",
  y: "#8a8474",
  Y: "#b4ad9a",
  z: "#d0c9b4",
  n: "#9c7426",
  N: "#d8ac40",
  r: "#5a1622",
  R: "#8e2632",
  q: "#b8404a",
  w: "#a49c86",
  W: "#d2cab2",
  x: "#233862",
  X: "#34548c",
  b: "#c4a478",
  V: "#4a3022",
  Z: "#f2e2b0"
};

const idle_0 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  "......................",  // 7
  ".......aaa............",  // 8
  "......azzYa...........",  // 9
  "......aYYya...........",  // 10
  "....aaaaYyaa..........",  // 11
  "...aKKCCCCCca.........",  // 12
  "...aKCCCCCCca.........",  // 13
  "...aCCCCCCCca.........",  // 14
  "...aNNNNNNNna.........",  // 15
  "..aaaaaaaaaaaaa.......",  // 16
  "..ahHHhsssssaa........",  // 17
  "..ahHsSaaSSaSa........",  // 18
  "..ahhsSWiSSiSka.......",  // 19
  "...ahsSSSSmmSa........",  // 20
  "....asssSSSSa.........",  // 21
  ".....aSSsSaaa.........",  // 22
  "...aaaaGGGaKca........",  // 23
  "..aaaaaGGGaCca........",  // 24
  "..aKCCcaCCCGaa........",  // 25
  "..avvvvaECooa.........",  // 26
  "..aaaaaaEEGCa.........",  // 27
  "..aacCaaaEEoa.........",  // 28
  "..aCaaKKcaaaaaaaaaa...",  // 29
  "...aCaKCCaGaaaWWWWwa..",  // 30
  "...acaccagaasaaaaawwa.",  // 31
  "...acCaaaagaaaaaaaaRa.",  // 32
  "....aCCCCaaaaXgaaabaa.",  // 33
  "....aCCCCaxXgXXgXXaxa.",  // 34
  "....aacCCarRRRRRRRrra.",  // 35
  "...aadacccaaaaaaaaaa..",  // 36
  "...aaaaaaaaaa.........",  // 37
  "..aCCCCCatPpa.........",  // 38
  "..aCCCcaapPpa.........",  // 39
  "..aCCcaa.atpa.........",  // 40
  "..acCcaa.atpa.........",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idle_1 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  "......................",  // 7
  ".......aaa............",  // 8
  "......azzYa...........",  // 9
  "......aYYya...........",  // 10
  "....aaaaYyaa..........",  // 11
  "...aKKCCCCCca.........",  // 12
  "...aKCCCCCCca.........",  // 13
  "...aCCCCCCCca.........",  // 14
  "...aNNNNNNNna.........",  // 15
  "..aaaaaaaaaaaaa.......",  // 16
  "..ahHHhsssssaa........",  // 17
  "..ahHsSaaSSaSa........",  // 18
  "..ahhsSWiSSiSka.......",  // 19
  "...ahsSSSSmmSa........",  // 20
  "....asssSSSSa.........",  // 21
  ".....aSSsSaaa.........",  // 22
  "...aaaaGGGaKca........",  // 23
  "..aaaaaGGGaCca........",  // 24
  "..aKCCcaCCCGaa........",  // 25
  "..avvvvaECooa.........",  // 26
  "..aaaaaaEEGCa.........",  // 27
  "..aacCaaaEEoa.........",  // 28
  "..aCaaKKcaaaaaaaaaa...",  // 29
  "...aCaKCCaGaaaWWWWwa..",  // 30
  "...acaccagaasaaaaawwa.",  // 31
  "...acCaaaagaaaaaaaaRa.",  // 32
  "....aCCCCaaaaXgaaabaa.",  // 33
  "....aCCCCaxXgXXgXXaxa.",  // 34
  "....aacCCarRRRRRRRrra.",  // 35
  "...aadacccaaaaaaaaaa..",  // 36
  "...aaaaaaaaaa.........",  // 37
  ".aCCCCCaatPpa.........",  // 38
  ".aCCCcaaapPpa.........",  // 39
  ".aCCcapa.atpa.........",  // 40
  ".acCcapa.atpa.........",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idle_2 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  ".......aaa............",  // 7
  "......azzYa...........",  // 8
  "......aYYya...........",  // 9
  "....aaaaYyaa..........",  // 10
  "...aKKCCCCCca.........",  // 11
  "...aKCCCCCCca.........",  // 12
  "...aCCCCCCCca.........",  // 13
  "...aNNNNNNNna.........",  // 14
  "..aaaaaaaaaaaaa.......",  // 15
  "..ahHHhsssssaa........",  // 16
  "..ahHsSaaSSaSa........",  // 17
  "..ahhsSWiSSiSka.......",  // 18
  "...ahsSSSSmmSa........",  // 19
  "....asssSSSSa.........",  // 20
  ".....aSSsSaaa.........",  // 21
  "...aaaaGGGaKca........",  // 22
  "..aaaaaGGGaCca........",  // 23
  "..aKCCcaCCCGaa........",  // 24
  "..avvvvaECooa.........",  // 25
  "..aaaaaaEEGCa.........",  // 26
  "..aacCCcaEEoa.........",  // 27
  "..aCaCaaaCEGa.........",  // 28
  "...aaaKKcaaaaaaaaaa...",  // 29
  "...acaKCCaGaaaWWWWwa..",  // 30
  "...acaccagaasaaaaawwa.",  // 31
  ".....aaaaagaaaaaaaaRa.",  // 32
  "....aCCCCaaaaXgaaabaa.",  // 33
  "....aCCCCaxXgXXgXXaxa.",  // 34
  "....aacCCarRRRRRRRrra.",  // 35
  "...aadacccaaaaaaaaaa..",  // 36
  "...aaaaaaaaaa.........",  // 37
  "..aCCCCCatPpa.........",  // 38
  "..aCCCcaapPpa.........",  // 39
  "..aCCcaa.atpa.........",  // 40
  "..acCcaa.atpa.........",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idle_3 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  ".......aaa............",  // 7
  "......azzYa...........",  // 8
  "......aYYya...........",  // 9
  "....aaaaYyaa..........",  // 10
  "...aKKCCCCCca.........",  // 11
  "...aKCCCCCCca.........",  // 12
  "...aCCCCCCCca.........",  // 13
  "...aNNNNNNNna.........",  // 14
  "..aaaaaaaaaaaaa.......",  // 15
  "..ahHHhsssssaa........",  // 16
  "..ahHsSaaSSaSa........",  // 17
  "..ahhsSssSSsSka.......",  // 18
  "...ahsSSSSmmSa........",  // 19
  "....asssSSSSa.........",  // 20
  ".....aSSsSaaa.........",  // 21
  "...aaaaGGGaKca........",  // 22
  "..aaaaaGGGaCca........",  // 23
  "..aKCCcaCCCGaa........",  // 24
  "..avvvvaECooa.........",  // 25
  "..aaaaaaEEGCa.........",  // 26
  "..aacCCcaEEoa.........",  // 27
  "..aCaCaaaCEGa.........",  // 28
  "...aaaKKcaaaaaaaaaa...",  // 29
  "...acaKCCaGaaaWWWWwa..",  // 30
  "...acaccagaasaaaaawwa.",  // 31
  ".....aaaaagaaaaaaaaRa.",  // 32
  "....aCCCCaaaaXgaaabaa.",  // 33
  "....aCCCCaxXgXXgXXaxa.",  // 34
  "....aacCCarRRRRRRRrra.",  // 35
  "...aadacccaaaaaaaaaa..",  // 36
  "...aaaaaaaaaa.........",  // 37
  ".aCCCCCaatPpa.........",  // 38
  ".aCCCcaaapPpa.........",  // 39
  ".aCCcapa.atpa.........",  // 40
  ".acCcapa.atpa.........",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleBass_0 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  ".........aa...........",  // 6
  "........azYa..........",  // 7
  ".......aaYya..........",  // 8
  "....aaaaFYya..........",  // 9
  "...aFuFFFaaa..........",  // 10
  "..aFuFFFFFFfa.........",  // 11
  "..aFFFFFFFFfa.........",  // 12
  "..aFFFFFFFFfa.........",  // 13
  "..aFFFFFFFFfa.........",  // 14
  "..aNNNNNNNNna.........",  // 15
  "..aaaaaaaaaaa.........",  // 16
  "..ahHHhssssssa........",  // 17
  "..ahHsSaaSSaSa........",  // 18
  "..ahhsSWiSSiSka.......",  // 19
  "...ahsSSSSmmSa........",  // 20
  "....asssSSSSa.........",  // 21
  ".....aSSsSa...........",  // 22
  ".....aaGGGaaa.........",  // 23
  "...aaaaaGGaKca........",  // 24
  "..aaKCCcaCCGaa.aaa....",  // 25
  "..aavvvvaCaaaaaasaaaa.",  // 26
  "..acaaaaaaaaaaaaaaRqa.",  // 27
  "..accccaKKKaGasaaRRWa.",  // 28
  "..aCCaaaKCagGaaaXXXWa.",  // 29
  "...aCCCacccagaaaaXgWa.",  // 30
  "...acCCCaaaaagXaagXWa.",  // 31
  "...acCCCCaXXgXXXaaaWa.",  // 32
  "....aCCCCaxXXXXaWWwaa.",  // 33
  "....aCCCCaxXXXXaWwwaa.",  // 34
  "....aacCCaxXXXXawwwaa.",  // 35
  "...aadaccarRRRRRaaaWa.",  // 36
  "...aaaaaaaRrrrrrrrRwa.",  // 37
  "..aCCCCCataaaaaaaaaaa.",  // 38
  "..aCCCcaapPpa.........",  // 39
  "..aCCcaa.atpa.........",  // 40
  "..acCcaa.atpa.........",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleBass_1 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  ".........aa...........",  // 6
  "........azYa..........",  // 7
  ".......aaYya..........",  // 8
  "....aaaaFYya..........",  // 9
  "...aFuFFFaaa..........",  // 10
  "..aFuFFFFFFfa.........",  // 11
  "..aFFFFFFFFfa.........",  // 12
  "..aFFFFFFFFfa.........",  // 13
  "..aFFFFFFFFfa.........",  // 14
  "..aNNNNNNNNna.........",  // 15
  "..aaaaaaaaaaa.........",  // 16
  "..ahHHhssssssa........",  // 17
  "..ahHsSaaSSaSa........",  // 18
  "..ahhsSWiSSiSka.......",  // 19
  "...ahsSSSSmmSa........",  // 20
  "....asssSSSSa.........",  // 21
  ".....aSSsSa...........",  // 22
  ".....aaGGGaaa.........",  // 23
  "...aaaaaGGaKca........",  // 24
  "..aaKCCcaCCGaa.aaa....",  // 25
  "..aavvvvaCaaaaaasaaaa.",  // 26
  "..acaaaaaaaaaaaaaaRqa.",  // 27
  "..accccaKKKaGasaaRRWa.",  // 28
  "..aCCaaaKCagGaaaXXXWa.",  // 29
  "...aCCCacccagaaaaXgWa.",  // 30
  "...acCCCaaaaagXaagXWa.",  // 31
  "...acCCCCaXXgXXXaaaWa.",  // 32
  "....aCCCCaxXXXXaWWwaa.",  // 33
  "....aCCCCaxXXXXaWwwaa.",  // 34
  "....aacCCaxXXXXawwwaa.",  // 35
  "...aadaccarRRRRRaaaWa.",  // 36
  "...aaaaaaaRrrrrrrrRwa.",  // 37
  ".aCCCCCaataaaaaaaaaaa.",  // 38
  ".aCCCcaaapPpa.........",  // 39
  ".aCCcapa.atpa.........",  // 40
  ".acCcapa.atpa.........",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleBass_2 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  ".........aa...........",  // 5
  "........azYa..........",  // 6
  ".......aaYya..........",  // 7
  "....aaaaFYya..........",  // 8
  "...aFuFFFaaa..........",  // 9
  "..aFuFFFFFFfa.........",  // 10
  "..aFFFFFFFFfa.........",  // 11
  "..aFFFFFFFFfa.........",  // 12
  "..aFFFFFFFFfa.........",  // 13
  "..aNNNNNNNNna.........",  // 14
  "..aaaaaaaaaaa.........",  // 15
  "..ahHHhssssssa........",  // 16
  "..ahHsSaaSSaSa........",  // 17
  "..ahhsSWiSSiSka.......",  // 18
  "...ahsSSSSmmSa........",  // 19
  "....asssSSSSa.........",  // 20
  ".....aSSsSa...........",  // 21
  ".....aaGGGaaa.........",  // 22
  "...aaaaaGGaKca........",  // 23
  "..aaKCCcaCCGaa........",  // 24
  "..aavvvvaCooaa.aaa....",  // 25
  "..acaaaaaEaaaaaasaaaa.",  // 26
  "..acccCCaaaaaaaaaaRqa.",  // 27
  "..aCaacaKKKaGasaaRRWa.",  // 28
  "...aCCaaKCagGaaaXXXWa.",  // 29
  "...acCCacccagaaaaXgWa.",  // 30
  "...acCCCaaaaagXaagXWa.",  // 31
  ".....aCCCaXXgXXXaaaWa.",  // 32
  "....aCCCCaxXXXXaWWwaa.",  // 33
  "....aCCCCaxXXXXaWwwaa.",  // 34
  "....aacCCaxXXXXawwwaa.",  // 35
  "...aadaccarRRRRRaaaWa.",  // 36
  "...aaaaaaaRrrrrrrrRwa.",  // 37
  "..aCCCCCataaaaaaaaaaa.",  // 38
  "..aCCCcaapPpa.........",  // 39
  "..aCCcaa.atpa.........",  // 40
  "..acCcaa.atpa.........",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleBass_3 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  ".........aa...........",  // 5
  "........azYa..........",  // 6
  ".......aaYya..........",  // 7
  "....aaaaFYya..........",  // 8
  "...aFuFFFaaa..........",  // 9
  "..aFuFFFFFFfa.........",  // 10
  "..aFFFFFFFFfa.........",  // 11
  "..aFFFFFFFFfa.........",  // 12
  "..aFFFFFFFFfa.........",  // 13
  "..aNNNNNNNNna.........",  // 14
  "..aaaaaaaaaaa.........",  // 15
  "..ahHHhssssssa........",  // 16
  "..ahHsSaaSSaSa........",  // 17
  "..ahhsSssSSsSka.......",  // 18
  "...ahsSSSSmmSa........",  // 19
  "....asssSSSSa.........",  // 20
  ".....aSSsSa...........",  // 21
  ".....aaGGGaaa.........",  // 22
  "...aaaaaGGaKca........",  // 23
  "..aaKCCcaCCGaa........",  // 24
  "..aavvvvaCooaa.aaa....",  // 25
  "..acaaaaaEaaaaaasaaaa.",  // 26
  "..acccCCaaaaaaaaaaRqa.",  // 27
  "..aCaacaKKKaGasaaRRWa.",  // 28
  "...aCCaaKCagGaaaXXXWa.",  // 29
  "...acCCacccagaaaaXgWa.",  // 30
  "...acCCCaaaaagXaagXWa.",  // 31
  ".....aCCCaXXgXXXaaaWa.",  // 32
  "....aCCCCaxXXXXaWWwaa.",  // 33
  "....aCCCCaxXXXXaWwwaa.",  // 34
  "....aacCCaxXXXXawwwaa.",  // 35
  "...aadaccarRRRRRaaaWa.",  // 36
  "...aaaaaaaRrrrrrrrRwa.",  // 37
  ".aCCCCCaataaaaaaaaaaa.",  // 38
  ".aCCCcaaapPpa.........",  // 39
  ".aCCcapa.atpa.........",  // 40
  ".acCcapa.atpa.........",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleKettle_0 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  "......................",  // 7
  "......................",  // 8
  "...aa.................",  // 9
  "..azYa................",  // 10
  "..aYya................",  // 11
  "..aYya..aaaa..........",  // 12
  "...ayaaaFFuFa.........",  // 13
  "...aNaFFFFFFFa........",  // 14
  "...aFNFFFFFFFNa.......",  // 15
  "..ahaNNNNNNNNNa.......",  // 16
  "..ahHaaaaaaaaa........",  // 17
  "..ahHsSaaSSaSa........",  // 18
  "..ahhsSWiSSiSka.......",  // 19
  "...ahsSSSSmmSa........",  // 20
  "....asssSSSSa.........",  // 21
  ".....aSSsSa...........",  // 22
  ".....aaGGGaaa.........",  // 23
  "...aaaaaGGaKca........",  // 24
  "..aaKCCcaCCGaa........",  // 25
  "..aavvvvaCooaa........",  // 26
  "..acaaaaaaaCa.........",  // 27
  "..accccaKKcaa.........",  // 28
  "..aCCaaaKCCcaa........",  // 29
  "...aCCCaccCaaba.......",  // 30
  "...acCCCaaagGaaa......",  // 31
  "...acCCCCCaagasa......",  // 32
  "....aCCCCCaaaaaa......",  // 33
  "....aCCCCCcaba.aa.....",  // 34
  "....aacCCCcaaa.aa.....",  // 35
  "...aadacccadaba.aa....",  // 36
  "...aaaaaaaaaaaaaaba...",  // 37
  "..aCCCCCatPpaaWwaaaa..",  // 38
  "..aCCCcaapPpaawwaaWwa.",  // 39
  "..aCCcaa.atpa.aa.awwa.",  // 40
  "..acCcaa.atpa.....aa..",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleKettle_1 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  "......................",  // 7
  "......................",  // 8
  "...aa.................",  // 9
  "..azYa................",  // 10
  "..aYya................",  // 11
  "..aYya..aaaa..........",  // 12
  "...ayaaaFFuFa.........",  // 13
  "...aNaFFFFFFFa........",  // 14
  "...aFNFFFFFFFNa.......",  // 15
  "..ahaNNNNNNNNNa.......",  // 16
  "..ahHaaaaaaaaa........",  // 17
  "..ahHsSaaSSaSa........",  // 18
  "..ahhsSWiSSiSka.......",  // 19
  "...ahsSSSSmmSa........",  // 20
  "....asssSSSSa.........",  // 21
  ".....aSSsSa...........",  // 22
  ".....aaGGGaaa.........",  // 23
  "...aaaaaGGaKca........",  // 24
  "..aaKCCcaCCGaa........",  // 25
  "..aavvvvaCooaa........",  // 26
  "..acaaaaaaaCa.........",  // 27
  "..accccaKKcaa.........",  // 28
  "..aCCaaaKCCcaa........",  // 29
  "...aCCCaccCaaba.......",  // 30
  "...acCCCaaagGaaa......",  // 31
  "...acCCCCCaagasa......",  // 32
  "....aCCCCCaaaaaa......",  // 33
  "....aCCCCCcaba.aa.....",  // 34
  "....aacCCCcaaa.aa.....",  // 35
  "...aadacccadaba.aa....",  // 36
  "...aaaaaaaaaaaaaaba...",  // 37
  ".aCCCCCaatPpaaWwaaaa..",  // 38
  ".aCCCcaaapPpaawwaaWwa.",  // 39
  ".aCCcapa.atpa.aa.awwa.",  // 40
  ".acCcapa.atpa.....aa..",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleKettle_2 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  "......................",  // 7
  "...aa.................",  // 8
  "..azYa................",  // 9
  "..aYya................",  // 10
  "..aYya..aaaa..........",  // 11
  "...ayaaaFFuFa.........",  // 12
  "...aNaFFFFFFFa........",  // 13
  "...aFNFFFFFFFNa.......",  // 14
  "..ahaNNNNNNNNNa.......",  // 15
  "..ahHaaaaaaaaa........",  // 16
  "..ahHsSaaSSaSa........",  // 17
  "..ahhsSWiSSiSka.......",  // 18
  "...ahsSSSSmmSa........",  // 19
  "....asssSSSSa.........",  // 20
  ".....aSSsSa...........",  // 21
  ".....aaGGGaaa.........",  // 22
  "...aaaaaGGaKca........",  // 23
  "..aaKCCcaCCGaa........",  // 24
  "..aavvvvaCooaa........",  // 25
  "..acaaaaaEGCa.........",  // 26
  "..acccCCaaaoa.........",  // 27
  "..aCaacaKKcaa.........",  // 28
  "...aCCaaKCCcaa........",  // 29
  "...acCCaccCaaba.......",  // 30
  "...acCCCaaagGaaa......",  // 31
  ".....aCCCCaagasa......",  // 32
  "....aCCCCCaaaaaa......",  // 33
  "....aCCCCCcaba.aa.....",  // 34
  "....aacCCCcaaa.aa.....",  // 35
  "...aadacccadaba.aa....",  // 36
  "...aaaaaaaaaaaaaaba...",  // 37
  "..aCCCCCatPpaaWwaaaa..",  // 38
  "..aCCCcaapPpaawwaaWwa.",  // 39
  "..aCCcaa.atpa.aa.awwa.",  // 40
  "..acCcaa.atpa.....aa..",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleKettle_3 = [
  "......................",  // 0
  "......................",  // 1
  "......................",  // 2
  "......................",  // 3
  "......................",  // 4
  "......................",  // 5
  "......................",  // 6
  "......................",  // 7
  "...aa.................",  // 8
  "..azYa................",  // 9
  "..aYya................",  // 10
  "..aYya..aaaa..........",  // 11
  "...ayaaaFFuFa.........",  // 12
  "...aNaFFFFFFFa........",  // 13
  "...aFNFFFFFFFNa.......",  // 14
  "..ahaNNNNNNNNNa.......",  // 15
  "..ahHaaaaaaaaa........",  // 16
  "..ahHsSaaSSaSa........",  // 17
  "..ahhsSssSSsSka.......",  // 18
  "...ahsSSSSmmSa........",  // 19
  "....asssSSSSa.........",  // 20
  ".....aSSsSa...........",  // 21
  ".....aaGGGaaa.........",  // 22
  "...aaaaaGGaKca........",  // 23
  "..aaKCCcaCCGaa........",  // 24
  "..aavvvvaCooaa........",  // 25
  "..acaaaaaEGCa.........",  // 26
  "..acccCCaaaoa.........",  // 27
  "..aCaacaKKcaa.........",  // 28
  "...aCCaaKCCcaa........",  // 29
  "...acCCaccCaaba.......",  // 30
  "...acCCCaaagGaaa......",  // 31
  ".....aCCCCaagasa......",  // 32
  "....aCCCCCaaaaaa......",  // 33
  "....aCCCCCcaba.aa.....",  // 34
  "....aacCCCcaaa.aa.....",  // 35
  "...aadacccadaba.aa....",  // 36
  "...aaaaaaaaaaaaaaba...",  // 37
  ".aCCCCCaatPpaaWwaaaa..",  // 38
  ".aCCCcaaapPpaawwaaWwa.",  // 39
  ".aCCcapa.atpa.aa.awwa.",  // 40
  ".acCcapa.atpa.....aa..",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleMajor_0 = [
  "......................",  // 0
  "......................",  // 1
  "....aa................",  // 2
  "...azYa...............",  // 3
  "...aYYa...............",  // 4
  "...aYya...............",  // 5
  "....aYaaaa............",  // 6
  "....aFuuFFaa..........",  // 7
  "...aFuFFFFFFa.........",  // 8
  "..aFuFFFFFFFfa.aaa....",  // 9
  "..aFFFFFFFFFfaaGZGa...",  // 10
  "..aFFFFFFNNFfaaGGga...",  // 11
  "..aFFFFFFNZFfaagGga...",  // 12
  "..aFFFFFFFFFfa.aga....",  // 13
  "..aFFFFFFFFFfa.aa.....",  // 14
  "..aNNNNNNNNNna.aa.....",  // 15
  "..aaaaaaaaaaaa.aa.....",  // 16
  "..ahHHhssssssa.aa.....",  // 17
  "..ahHsSaaSSaSa.aa.....",  // 18
  "..ahhsSWiSSiSkaaa.....",  // 19
  "...ahsSSSSmmSa.aa.....",  // 20
  "....asssSSSSa..aa.....",  // 21
  ".....aSSsSaaa..aa.....",  // 22
  "...aaaaGGGaKca.aa.....",  // 23
  "..aaaaaaGGaCcaaVa.....",  // 24
  "..aKCCcaaCCGaaaa......",  // 25
  "..avvvvaaaaoa.aa......",  // 26
  "..aaaaaaKKcaa.aa......",  // 27
  "..aCCaaaKCCagaaa......",  // 28
  "..aCCCCaccagGaaa......",  // 29
  "...aCCCCaaaagasaa.....",  // 30
  "...acCCCCCCcaaaa......",  // 31
  "...acCCCCCCca.aa......",  // 32
  "....aCCCCCcca.aa......",  // 33
  "....aCCCCCcca.aa......",  // 34
  "....aacCCCcaaaga......",  // 35
  "...aadacccada.a.......",  // 36
  "...aaaaaaaaaa.........",  // 37
  "..aCCCCCatPpa.........",  // 38
  "..aCCCcaapPpa.........",  // 39
  "..aCCcaa.atpa.........",  // 40
  "..acCcaa.atpa.........",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleMajor_1 = [
  "......................",  // 0
  "......................",  // 1
  "....aa................",  // 2
  "...azYa...............",  // 3
  "...aYYa...............",  // 4
  "...aYya...............",  // 5
  "....aYaaaa............",  // 6
  "....aFuuFFaa..........",  // 7
  "...aFuFFFFFFa.........",  // 8
  "..aFuFFFFFFFfa.aaa....",  // 9
  "..aFFFFFFFFFfaaGZGa...",  // 10
  "..aFFFFFFNNFfaaGGga...",  // 11
  "..aFFFFFFNZFfaagGga...",  // 12
  "..aFFFFFFFFFfa.aga....",  // 13
  "..aFFFFFFFFFfa.aa.....",  // 14
  "..aNNNNNNNNNna.aa.....",  // 15
  "..aaaaaaaaaaaa.aa.....",  // 16
  "..ahHHhssssssa.aa.....",  // 17
  "..ahHsSaaSSaSa.aa.....",  // 18
  "..ahhsSWiSSiSkaaa.....",  // 19
  "...ahsSSSSmmSa.aa.....",  // 20
  "....asssSSSSa..aa.....",  // 21
  ".....aSSsSaaa..aa.....",  // 22
  "...aaaaGGGaKca.aa.....",  // 23
  "..aaaaaaGGaCcaaVa.....",  // 24
  "..aKCCcaaCCGaaaa......",  // 25
  "..avvvvaaaaoa.aa......",  // 26
  "..aaaaaaKKcaa.aa......",  // 27
  "..aCCaaaKCCagaaa......",  // 28
  "..aCCCCaccagGaaa......",  // 29
  "...aCCCCaaaagasaa.....",  // 30
  "...acCCCCCCcaaaa......",  // 31
  "...acCCCCCCca.aa......",  // 32
  "....aCCCCCcca.aa......",  // 33
  "....aCCCCCcca.aa......",  // 34
  "....aacCCCcaaaga......",  // 35
  "...aadacccada.a.......",  // 36
  "...aaaaaaaaaa.........",  // 37
  ".aCCCCCaatPpa.........",  // 38
  ".aCCCcaaapPpa.........",  // 39
  ".aCCcapa.atpa.........",  // 40
  ".acCcapa.atpa.........",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleMajor_2 = [
  "......................",  // 0
  "....aa................",  // 1
  "...azYa...............",  // 2
  "...aYYa...............",  // 3
  "...aYya...............",  // 4
  "....aYaaaa............",  // 5
  "....aFuuFFaa..........",  // 6
  "...aFuFFFFFFa.........",  // 7
  "..aFuFFFFFFFfa........",  // 8
  "..aFFFFFFFFFfa.aaa....",  // 9
  "..aFFFFFFNNFfaaGZGa...",  // 10
  "..aFFFFFFNZFfaaGGga...",  // 11
  "..aFFFFFFFFFfaagGga...",  // 12
  "..aFFFFFFFFFfa.aga....",  // 13
  "..aNNNNNNNNNna.aa.....",  // 14
  "..aaaaaaaaaaaa.aa.....",  // 15
  "..ahHHhssssssa.aa.....",  // 16
  "..ahHsSaaSSaSa.aa.....",  // 17
  "..ahhsSWiSSiSkaaa.....",  // 18
  "...ahsSSSSmmSa.aa.....",  // 19
  "....asssSSSSa..aa.....",  // 20
  ".....aSSsSaaa..aa.....",  // 21
  "...aaaaGGGaKca.aa.....",  // 22
  "..aaaaaGGGaCca.aa.....",  // 23
  "..aKCCcaCCCGaaaVa.....",  // 24
  "..avvvvaaCooa.aa......",  // 25
  "..aaaaaCaaaCa.aa......",  // 26
  "..aCaacaKKcaa.aa......",  // 27
  "..aCCCaaKCCagaaa......",  // 28
  "...aCCCaccagGaaa......",  // 29
  "...acCCCaaaagasaa.....",  // 30
  "...acCCCCCCcaaaa......",  // 31
  ".....aCCCCca..aa......",  // 32
  "....aCCCCCcca.aa......",  // 33
  "....aCCCCCcca.aa......",  // 34
  "....aacCCCcaaaga......",  // 35
  "...aadacccada.a.......",  // 36
  "...aaaaaaaaaa.........",  // 37
  "..aCCCCCatPpa.........",  // 38
  "..aCCCcaapPpa.........",  // 39
  "..aCCcaa.atpa.........",  // 40
  "..acCcaa.atpa.........",  // 41
  "..aaccaa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

const idleMajor_3 = [
  "......................",  // 0
  "....aa................",  // 1
  "...azYa...............",  // 2
  "...aYYa...............",  // 3
  "...aYya...............",  // 4
  "....aYaaaa............",  // 5
  "....aFuuFFaa..........",  // 6
  "...aFuFFFFFFa.........",  // 7
  "..aFuFFFFFFFfa........",  // 8
  "..aFFFFFFFFFfa.aaa....",  // 9
  "..aFFFFFFNNFfaaGZGa...",  // 10
  "..aFFFFFFNZFfaaGGga...",  // 11
  "..aFFFFFFFFFfaagGga...",  // 12
  "..aFFFFFFFFFfa.aga....",  // 13
  "..aNNNNNNNNNna.aa.....",  // 14
  "..aaaaaaaaaaaa.aa.....",  // 15
  "..ahHHhssssssa.aa.....",  // 16
  "..ahHsSaaSSaSa.aa.....",  // 17
  "..ahhsSssSSsSkaaa.....",  // 18
  "...ahsSSSSmmSa.aa.....",  // 19
  "....asssSSSSa..aa.....",  // 20
  ".....aSSsSaaa..aa.....",  // 21
  "...aaaaGGGaKca.aa.....",  // 22
  "..aaaaaGGGaCca.aa.....",  // 23
  "..aKCCcaCCCGaaaVa.....",  // 24
  "..avvvvaaCooa.aa......",  // 25
  "..aaaaaCaaaCa.aa......",  // 26
  "..aCaacaKKcaa.aa......",  // 27
  "..aCCCaaKCCagaaa......",  // 28
  "...aCCCaccagGaaa......",  // 29
  "...acCCCaaaagasaa.....",  // 30
  "...acCCCCCCcaaaa......",  // 31
  ".....aCCCCca..aa......",  // 32
  "....aCCCCCcca.aa......",  // 33
  "....aCCCCCcca.aa......",  // 34
  "....aacCCCcaaaga......",  // 35
  "...aadacccada.a.......",  // 36
  "...aaaaaaaaaa.........",  // 37
  ".aCCCCCaatPpa.........",  // 38
  ".aCCCcaaapPpa.........",  // 39
  ".aCCcapa.atpa.........",  // 40
  ".acCcapa.atpa.........",  // 41
  ".aaccapa.aPpa.........",  // 42
  "...aPPpa.aPpa.........",  // 43
  "...aPPpa.aPPpa........",  // 44
  "...aaPpa.apapa........",  // 45
  "...ajaa...ajaa........",  // 46
  "..alJja..ajJja........",  // 47
  "..alJja...alja........",  // 48
  "..aJJja...alja........",  // 49
  "..aJJJa...aJJJa.......",  // 50
  "..aJJJJJa.aJJJJJa.....",  // 51
  "..ajjjjja.ajjjjja.....",  // 52
  "...aaaaa...aaaaa......",  // 53
];

export const CLIPS = {
  idle: { ms: 3200, frames: [idle_0, idle_1, idle_2, idle_3] },
  idleBass: { ms: 3200, frames: [idleBass_0, idleBass_1, idleBass_2, idleBass_3] },
  idleKettle: { ms: 3200, frames: [idleKettle_0, idleKettle_1, idleKettle_2, idleKettle_3] },
  idleMajor: { ms: 3200, frames: [idleMajor_0, idleMajor_1, idleMajor_2, idleMajor_3] },
};
