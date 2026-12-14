// The tower crews (art/briefs/crews-artist.md): THE STANDER, today's standing tradesman (src/render/pix/fig-stander.js)
// remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size. One navy line, three tones a material, one sun upper
// left, three-quarter to screen-right. Two trades, one build:
// the Gold Works' CLERK: a velvet beret on a gold band, a white quill raked back in it, a slate doublet with gold buttons and a
// cream collar, a belt with a gold buckle, a leather purse, the red ledger open on his far forearm, his near hand on the page;
// the River Watch's WATCHMAN: a steel kettle hat over a cloth coif, a short mantle over a quilted coat, a pale belt, leather
// gloves, the shut brass spyglass in his near hand at the belt.
// LEGEND here is the clerk's look; the watchman is drawn in it too (WATCH frames) and wears his own colours through LOOKS in
// concept/hero-rig-stander.js (watch, watch|a, watch|b).
// Idles (4 frames): F1 the clerk's finger lifts off the page / the shut glass dips; F2 the breath (everything above the belt up
// 1 px); F3 breath + that + a blink. These grids are the rig's own idles, written out by the scratch script still.mjs.

export const NAME = "The stander (clerk and watchman): today remastered";
export const NOTE = "Today's Gold Works clerk (beret and quill, slate doublet, red ledger) and River Watch watchman (kettle hat, coif, quilted coat, spyglass) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  s: "#8a5a4c",
  S: "#b5836a",
  k: "#d2a486",
  i: "#5a3a2c",
  o: "#b0605e",
  w: "#dde5f1",
  z: "#3a2a26",
  Z: "#5e4434",
  q: "#1e2240",
  Q: "#2e3662",
  U: "#48528c",
  f: "#323a50",
  F: "#535d76",
  v: "#737d96",
  g: "#9c7426",
  G: "#d8ac40",
  n: "#4b434b",
  N: "#7e5e4c",
  h: "#20242e",
  H: "#323848",
  y: "#4a5266",
  j: "#1c1a22",
  J: "#3a3036",
  X: "#564a4a",
  d: "#4d5e79",
  m: "#8592a5",
  L: "#b3c0ce",
  Y: "#e0c272",
  c: "#fff3d2",
  r: "#6e1a28",
  P: "#cf4a54",
  u: "#b4a688",
  W: "#e8dcc0"
};

const C0 = [
  ".............................",  // 0
  ".............................",  // 1
  ".............................",  // 2
  "..aaaaaa.....................",  // 3
  "...aauuua..aaaaaa............",  // 4
  ".....aauuaaQQUUUUaa..........",  // 5
  ".......aaQQQQQUUUQQa.........",  // 6
  ".......aqQQQQQQQQQQQa........",  // 7
  ".......aqqQQQQQQQQQQa........",  // 8
  "........aqqqgGGGGGGGa........",  // 9
  "........azzaSaaSaaSa.........",  // 10
  "........aZzaSwiSSiSa.........",  // 11
  "........azZaSSSSSSSka........",  // 12
  ".........azasSSSSoSa.........",  // 13
  "..........aasssSSa...........",  // 14
  "............aaaaaaaa.........",  // 15
  ".........aaaauWWuavfa........",  // 16
  "........avvfaauuuaffa........",  // 17
  "........avFffFaaafffa........",  // 18
  "........afFffFFFFffa.........",  // 19
  "........affFfaFFGffa.....a...",  // 20
  "........avavfaFFFaaaaa.aaua..",  // 21
  "........avafFaaaaUaSkSaWuua..",  // 22
  "........avFaavvaqQasSsauaaaa.",  // 23
  "........avFafFffaqqaaaaaaPra.",  // 24
  "........avFFafaaaaaaaaPPrrrG.",  // 25
  "........afFFFaFaaaPPPrrraaa..",  // 26
  "........aaaaaaaarPrrraaa.....",  // 27
  "........aaaaaaaGGraaakSa.....",  // 28
  ".........avFFFFFaa.asSsa.....",  // 29
  "........aaaaFFFFFfa.aaa......",  // 30
  "........aNGNaFFfFfa..........",  // 31
  "........aNNnaFFfFfa..........",  // 32
  "........anNnaFFfFfa..........",  // 33
  "........aaaaFFFfFfa..........",  // 34
  "........avFFFFFfFfa..........",  // 35
  "........afffffffffa..........",  // 36
  ".......aaaaaaaaaaaa..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const C1 = [
  ".............................",  // 0
  ".............................",  // 1
  ".............................",  // 2
  ".aaaaaaa.....................",  // 3
  "..aaauuua..aaaaaa............",  // 4
  ".....aauuaaQQUUUUaa..........",  // 5
  ".......aaQQQQQUUUQQa.........",  // 6
  ".......aqQQQQQQQQQQQa........",  // 7
  ".......aqqQQQQQQQQQQa........",  // 8
  "........aqqqgGGGGGGGa........",  // 9
  "........azzaSaaSaaSa.........",  // 10
  "........aZzaSwiSSiSa.........",  // 11
  "........azZaSSSSSSSka........",  // 12
  ".........azasSSSSoSa.........",  // 13
  "..........aasssSSa...........",  // 14
  "............aaaaaaaa.........",  // 15
  ".........aaaauWWuavfa........",  // 16
  "........avvfaauuuaffa........",  // 17
  "........avFffFaaafffa........",  // 18
  "........afFFfaFFFffa.........",  // 19
  "........affFfaFFGaaaaa...a...",  // 20
  "........avafFfaFaUaSkSaaaua..",  // 21
  "........avFaFFaaqQasSsaWuua..",  // 22
  "........avFafavvaqqaaauuaaaa.",  // 23
  "........avFFafFffaaauuaaaPra.",  // 24
  "........avFFFafaauaaaaPPrrrG.",  // 25
  "........afFFFFaaaaPPPrrraaa..",  // 26
  "........aaaaaaaarPrrraaa.....",  // 27
  "........aaaaaaaGGraaakSa.....",  // 28
  ".........avFFFFFaa.asSsa.....",  // 29
  "........aaaaFFFFFfa.aaa......",  // 30
  "........aNGNaFFfFfa..........",  // 31
  "........aNNnaFFfFfa..........",  // 32
  "........anNnaFFfFfa..........",  // 33
  "........aaaaFFFfFfa..........",  // 34
  "........avFFFFFfFfa..........",  // 35
  "........afffffffffa..........",  // 36
  ".......aaaaaaaaaaaa..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const C2 = [
  ".............................",  // 0
  ".............................",  // 1
  "..aaaaaa.....................",  // 2
  "...aauuua..aaaaaa............",  // 3
  ".....aauuaaQQUUUUaa..........",  // 4
  ".......aaQQQQQUUUQQa.........",  // 5
  ".......aqQQQQQQQQQQQa........",  // 6
  ".......aqqQQQQQQQQQQa........",  // 7
  "........aqqqgGGGGGGGa........",  // 8
  "........azzaSaaSaaSa.........",  // 9
  "........aZzaSwiSSiSa.........",  // 10
  "........azZaSSSSSSSka........",  // 11
  ".........azasSSSSoSa.........",  // 12
  "..........aasssSSa...........",  // 13
  "............aaaaaa...........",  // 14
  ".........aaaauWWuaaa.........",  // 15
  "........avvfaauuuaffa........",  // 16
  "........avFffFaaafffa........",  // 17
  "........afFffFFFFfffa........",  // 18
  "........aFvFfaFFGffa.........",  // 19
  "........aafFfaFFFffa.....a...",  // 20
  "........avavFfaFFaaaaa.aaua..",  // 21
  "........avafFaaaaUaSkSaWuua..",  // 22
  "........avFaavvaqQasSsauaaaa.",  // 23
  "........avFafFffaqqaaaaaaPra.",  // 24
  "........avFFafaaaaaaaaPPrrrG.",  // 25
  "........afFFFaFaaaPPPrrraaa..",  // 26
  "........aaaaaaaarPrrraaa.....",  // 27
  "........aaaaaaaGGraaakSa.....",  // 28
  ".........avFFFFFaa.asSsa.....",  // 29
  "........aaaaFFFFFfa.aaa......",  // 30
  "........aNGNaFFfFfa..........",  // 31
  "........aNNnaFFfFfa..........",  // 32
  "........anNnaFFfFfa..........",  // 33
  "........aaaaFFFfFfa..........",  // 34
  "........avFFFFFfFfa..........",  // 35
  "........afffffffffa..........",  // 36
  ".......aaaaaaaaaaaa..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const C3 = [
  ".............................",  // 0
  ".............................",  // 1
  ".aaaaaaa.....................",  // 2
  "..aaauuua..aaaaaa............",  // 3
  ".....aauuaaQQUUUUaa..........",  // 4
  ".......aaQQQQQUUUQQa.........",  // 5
  ".......aqQQQQQQQQQQQa........",  // 6
  ".......aqqQQQQQQQQQQa........",  // 7
  "........aqqqgGGGGGGGa........",  // 8
  "........azzaSaaSaaSa.........",  // 9
  "........aZzaSSSSSSSa.........",  // 10
  "........azZaSSSSSSSka........",  // 11
  ".........azasSSSSoSa.........",  // 12
  "..........aasssSSa...........",  // 13
  "............aaaaaa...........",  // 14
  ".........aaaauWWuaaa.........",  // 15
  "........avvfaauuuaffa........",  // 16
  "........avFffFaaafffa........",  // 17
  "........afFFfaFFFfffa........",  // 18
  "........affFfaFFGffa.........",  // 19
  "........avavFfaFFaaaaa...a...",  // 20
  "........avafFfaFaUaSkSaaaua..",  // 21
  "........avFaFFaaqQasSsaWuua..",  // 22
  "........avFafavvaqqaaauuaaaa.",  // 23
  "........avFFafFffaaauuaaaPra.",  // 24
  "........avFFFafaauaaaaPPrrrG.",  // 25
  "........afFFFFaaaaPPPrrraaa..",  // 26
  "........aaaaaaaarPrrraaa.....",  // 27
  "........aaaaaaaGGraaakSa.....",  // 28
  ".........avFFFFFaa.asSsa.....",  // 29
  "........aaaaFFFFFfa.aaa......",  // 30
  "........aNGNaFFfFfa..........",  // 31
  "........aNNnaFFfFfa..........",  // 32
  "........anNnaFFfFfa..........",  // 33
  "........aaaaFFFfFfa..........",  // 34
  "........avFFFFFfFfa..........",  // 35
  "........afffffffffa..........",  // 36
  ".......aaaaaaaaaaaa..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const W0 = [
  ".............................",  // 0
  ".............................",  // 1
  "............aaaaa............",  // 2
  "...........amLwwma...........",  // 3
  "..........amLLwmmda..........",  // 4
  "..........aLmmmmmda..........",  // 5
  ".........aaddddddda..........",  // 6
  ".......aaLLmmmmmmmmaa........",  // 7
  "......adLmmmmmmmmmmmda.......",  // 8
  "......aaaaaaaaaaaaaaaa.......",  // 9
  "........aqQaSaaSaaSa.........",  // 10
  "........aqQaSwiSSiSa.........",  // 11
  "........aqqaSSSSSSSka........",  // 12
  "........aqqasSSSSoSa.........",  // 13
  ".........aqqasssSSa..........",  // 14
  "........aaaqqqaaaaaa.........",  // 15
  "........aaaaUUUUUqafa........",  // 16
  ".......aavvfaQQQQQqaa........",  // 17
  ".......aavFfaQQQQqqaa........",  // 18
  ".......aafFfaqqqqaaa.........",  // 19
  "........aFvfaaaaaFfa.........",  // 20
  "........aavFfaFFfffa.........",  // 21
  "........aafFfaFFffa..........",  // 22
  "........avaFaaFFffa..........",  // 23
  "........avaafaFFffa..........",  // 24
  "........avafFfaaffa..........",  // 25
  "........afFafFanafaa.........",  // 26
  "........aaaaaanNnaana........",  // 27
  "........aaaaaaanaaaaa........",  // 28
  ".........avFFFaaNNNaYa.......",  // 29
  "........avFFFFFanNnaca.......",  // 30
  "........avFFFFFfaaaaaa.......",  // 31
  "........avFFFFFfFfaaa........",  // 32
  "........avFFFFFfFfa..........",  // 33
  "........avFFFFFfFfa..........",  // 34
  ".......affffffffffa..........",  // 35
  ".......aaaaaaaaaaaa..........",  // 36
  "........aHHha.aHHha..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const W1 = [
  ".............................",  // 0
  ".............................",  // 1
  "............aaaaa............",  // 2
  "...........amLwwma...........",  // 3
  "..........amLLwmmda..........",  // 4
  "..........aLmmmmmda..........",  // 5
  ".........aaddddddda..........",  // 6
  ".......aaLLmmmmmmmmaa........",  // 7
  "......adLmmmmmmmmmmmda.......",  // 8
  "......aaaaaaaaaaaaaaaa.......",  // 9
  "........aqQaSaaSaaSa.........",  // 10
  "........aqQaSwiSSiSa.........",  // 11
  "........aqqaSSSSSSSka........",  // 12
  "........aqqasSSSSoSa.........",  // 13
  ".........aqqasssSSa..........",  // 14
  "........aaaqqqaaaaaa.........",  // 15
  "........aaaaUUUUUqafa........",  // 16
  ".......aavvfaQQQQQqaa........",  // 17
  ".......aavFfaQQQQqqaa........",  // 18
  ".......aafFfaqqqqaaa.........",  // 19
  "........aFvfaaaaaFfa.........",  // 20
  "........aavFfaFFfffa.........",  // 21
  "........aafFfaFFffa..........",  // 22
  "........avaFaaFFffa..........",  // 23
  "........avaafaFFffa..........",  // 24
  "........avafFfaaffa..........",  // 25
  "........afFafFanafaa.........",  // 26
  "........aaaaaanNnaana........",  // 27
  "........aaaaaaanaaaaa........",  // 28
  ".........avFFFaaNNNaYa.......",  // 29
  "........avFFFFFanNnaca.......",  // 30
  "........avFFFFFfaaaaaa.......",  // 31
  "........avFFFFFfFfaaa........",  // 32
  "........avFFFFFfFfa..........",  // 33
  "........avFFFFFfFfa..........",  // 34
  ".......affffffffffa..........",  // 35
  ".......aaaaaaaaaaaa..........",  // 36
  "........aHHha.aHHha..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const W2 = [
  ".............................",  // 0
  "............aaaaa............",  // 1
  "...........amLwwma...........",  // 2
  "..........amLLwmmda..........",  // 3
  "..........aLmmmmmda..........",  // 4
  ".........aaddddddda..........",  // 5
  ".......aaLLmmmmmmmmaa........",  // 6
  "......adLmmmmmmmmmmmda.......",  // 7
  "......aaaaaaaaaaaaaaaa.......",  // 8
  "........aqQaSaaSaaSa.........",  // 9
  "........aqQaSwiSSiSa.........",  // 10
  "........aqqaSSSSSSSka........",  // 11
  "........aqqasSSSSoSa.........",  // 12
  ".........aqqasssSSa..........",  // 13
  "........aaaqqqaaaaa..........",  // 14
  "........aaaaUUUUUqaa.........",  // 15
  ".......aavvfaQQQQQqaa........",  // 16
  ".......aavFfaQQQQqqaa........",  // 17
  ".......aafFfaqqqqaafa........",  // 18
  "........aFvfaaaaaFfa.........",  // 19
  "........aavFfaFFfffa.........",  // 20
  "........aavFfaFFfffa.........",  // 21
  "........aafFfaFFffa..........",  // 22
  "........avaFaaFFffa..........",  // 23
  "........avaafaFFffa..........",  // 24
  "........avafFfaaffa..........",  // 25
  "........afFafFanafaa.........",  // 26
  "........aaaaaanNnaana........",  // 27
  "........aaaaaaanaaaaa........",  // 28
  ".........avFFFaaNNNaYa.......",  // 29
  "........avFFFFFanNnaca.......",  // 30
  "........avFFFFFfaaaaaa.......",  // 31
  "........avFFFFFfFfaaa........",  // 32
  "........avFFFFFfFfa..........",  // 33
  "........avFFFFFfFfa..........",  // 34
  ".......affffffffffa..........",  // 35
  ".......aaaaaaaaaaaa..........",  // 36
  "........aHHha.aHHha..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

const W3 = [
  ".............................",  // 0
  "............aaaaa............",  // 1
  "...........amLwwma...........",  // 2
  "..........amLLwmmda..........",  // 3
  "..........aLmmmmmda..........",  // 4
  ".........aaddddddda..........",  // 5
  ".......aaLLmmmmmmmmaa........",  // 6
  "......adLmmmmmmmmmmmda.......",  // 7
  "......aaaaaaaaaaaaaaaa.......",  // 8
  "........aqQaSaaSaaSa.........",  // 9
  "........aqQaSSSSSSSa.........",  // 10
  "........aqqaSSSSSSSka........",  // 11
  "........aqqasSSSSoSa.........",  // 12
  ".........aqqasssSSa..........",  // 13
  "........aaaqqqaaaaa..........",  // 14
  "........aaaaUUUUUqaa.........",  // 15
  ".......aavvfaQQQQQqaa........",  // 16
  ".......aavFfaQQQQqqaa........",  // 17
  ".......aafFfaqqqqaafa........",  // 18
  "........aFvfaaaaaFfa.........",  // 19
  "........aavFfaFFfffa.........",  // 20
  "........aavFfaFFfffa.........",  // 21
  "........aafFfaFFffa..........",  // 22
  "........avaFaaFFffa..........",  // 23
  "........avaafaFFffa..........",  // 24
  "........avafFfaaffa..........",  // 25
  "........afFafFanafaa.........",  // 26
  "........aaaaaanNnaana........",  // 27
  "........aaaaaaanaaaaa........",  // 28
  ".........avFFFaaNNNaYa.......",  // 29
  "........avFFFFFanNnaca.......",  // 30
  "........avFFFFFfaaaaaa.......",  // 31
  "........avFFFFFfFfaaa........",  // 32
  "........avFFFFFfFfa..........",  // 33
  "........avFFFFFfFfa..........",  // 34
  ".......affffffffffa..........",  // 35
  ".......aaaaaaaaaaaa..........",  // 36
  "........aHHha.aHHha..........",  // 37
  "........ayHha.ayHha..........",  // 38
  "........aaaaa.aaaaa..........",  // 39
  "........aXXja.aXXja..........",  // 40
  "........aXJja.aXJja..........",  // 41
  "........aJJja.aJJja..........",  // 42
  "........aJJJa.aJJJa..........",  // 43
  "........aJJJJXaJJJJXa........",  // 44
  "........ajjjjjajjjjja........",  // 45
  ".........aaaaa.aaaaa.........",  // 46
];

export const CLIPS = {
  idle: { ms: 1920, frames: [C0, C1, C2, C3] },
  watch: { ms: 2600, frames: [W0, W1, W2, W3] },
};
