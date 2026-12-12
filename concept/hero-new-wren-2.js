// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; the direction is art/HERO-DIRECTION.md): WREN of the
// Greenwood in the new hero direction, attempt 2. A 34 x 56 grid; she stands three-quarter to screen-right, weight on
// both feet, the longbow upright in the far fist (its tips above her cap and by her shin, never across the head), the
// near arm hanging with a leather bracer, the quiver's fletchings behind the near shoulder, a dark cloak behind her.
// One very dark navy line round everything and between every part; forest green leaning dark, light only in small
// patches on each part's upper left. Her marks: the hunting cap with its forward beak and the red-tipped feather, the
// auburn ponytail, gold at the cap, the throat and the buckle. The face is flat skin in the beak's shadow with two
// dark eye pixels. The idle is a 1 px breath of everything above the belt and the feather's tip swaying.
// Literal grids written by scratchpad/new-wren-2/gen.mjs (parts in painter's order, hand-placed tones).

export const NAME = "Wren, the new direction, attempt 2";
export const NOTE = "Wren in Aldric's style: slim, the same height, forest green leaning dark with a leather belt, bracers and boots; the hunting cap's beak shades a flat face with two eye pixels; the longbow upright in the far fist, the quiver behind the near shoulder, a dark cloak behind.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // forest green (cap, mantle, tunic, cloak): dark, body, light
  f: "#30624a", F: "#4e8f58", v: "#8ab86c",
  // leather and wood (belt, bracers, boots, trousers, quiver, bow): dark, body, light
  n: "#4b434b", N: "#936e57", b: "#b98c68",
  // skin: dark (the beak's shadow), body, light
  s: "#9a6b62", S: "#c9977e", k: "#dcb18f",
  // auburn hair: dark, body, light
  h: "#6e2a24", H: "#a44a2e", o: "#cc7240",
  // feather and fletching cream: dark, body; their red tips: dark, body
  c: "#8f8a8c", C: "#c4bda9", r: "#6e1a28", R: "#a82c3a",
  // gold: dark, body
  g: "#9c7426", G: "#d8ac40",
};

const F0 = [
  "..................................",  // 0
  "..........a.......................",  // 1
  ".........aRa......................",  // 2
  ".........arRa.....................",  // 3
  "..........aRCa....................",  // 4
  "...........aca.aaa................",  // 5
  "............aCavvFa...............",  // 6
  "............aavvvFfaa.....a.......",  // 7
  ".............avvFFFffa...aNa......",  // 8
  "........a....aFGFFFfffaa.aNa......",  // 9
  ".....a.aRa..afvvvvvFFfffaaNna.....",  // 10
  "....aRaaCa..aaaaffffffffffana.....",  // 11
  "....aCCaCa.aHHHaaaaaaaaaaaNna.....",  // 12
  ".....acacaaHoohassasasa...abna....",  // 13
  ".....acacaHooHhaskkSSSa...abna....",  // 14
  ".....aanaaooHhhaskSSsa....aNna....",  // 15
  ".....abNnaoHhahasSSsa.....aNna....",  // 16
  ".....abNnaHHhaaasssaaa....cabna...",  // 17
  ".....abNnaHhaFFFaaaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFFFFFfffa.caNna...",  // 19
  ".....annnavvvvFFFGFFFffffacaNna...",  // 20
  ".....aaaavvvFFvFFgFFFffffac.abna..",  // 21
  ".....aFFaaaaFFFFFFFffffffac.abna..",  // 22
  ".....aFavFFfaafffaaaFffaaac.abna..",  // 23
  "....aFFavvFfavaaaFFFaaaaFFaaaNna..",  // 24
  "....avFavvFfavvvNFFFfffafFabaNna..",  // 25
  "....avFavFFfaFvFFnFFfffaffaNaaaa..",  // 26
  "....avFaFFffaFFFFFnFfffaafaakSsa..",  // 27
  "....avFfaaaaaFFFFFfnfffa.aaaSSsa..",  // 28
  "....aFFfabNNnaaaaaaaaaaa..casssa..",  // 29
  "....aFFfabNNnabNGGNNNnna..c.aaaa..",  // 30
  "....aFFffabNnaNNGgNNNnna..c.aNna..",  // 31
  "....aFFffaNaaaaaaaaaaaafa.c.abna..",  // 32
  "....aFFfffakSsavFFFFFfffa.c.abna..",  // 33
  "....aFFfffaSSsaFFFFFFfffa.c.aNna..",  // 34
  "....aFFfffasssaFffFfffffa.c.aNna..",  // 35
  "....avFFFfaaaaFFffFfffffa.caNna...",  // 36
  "....avFFFfaFfaaFffaaffffa.caNna...",  // 37
  "....aFFFFfaaaNnafaaNaafa..caNna...",  // 38
  "....aFFFFfabbNnaa.abNna...caNna...",  // 39
  "....aFFFFfabbNna..abNna...aNna....",  // 40
  "....afffffabbNna..abNna...aNna....",  // 41
  "....afffafabbNna..aNnna...aNna....",  // 42
  "....affa.aabNNna..aNnna...aNna....",  // 43
  ".....aa...aNNnna..aNnna..aNna.....",  // 44
  "..........aNNnna..aNnna..aNna.....",  // 45
  "..........aaaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa..aNNNa..ana......",  // 47
  "..........annnna..annna..ana......",  // 48
  "..........abNNna..aNNna...a.......",  // 49
  "..........abNNna..aNNna...........",  // 50
  "..........aNNnna..aNnna...........",  // 51
  "..........aNNnna..aNnna...........",  // 52
  "..........aNNNNna.aNNNna..........",  // 53
  "..........annnnna.annnnna.........",  // 54
  "...........aaaaa...aaaaa..........",  // 55
];

const F1 = [
  "..................................",  // 0
  ".........a........................",  // 1
  "........aRa.......................",  // 2
  "........arRa......................",  // 3
  ".........aRCa.....................",  // 4
  "..........acaa.aaa................",  // 5
  "...........aaCavvFa...............",  // 6
  "............aavvvFfaa.....a.......",  // 7
  ".............avvFFFffa...aNa......",  // 8
  "........a....aFGFFFfffaa.aNa......",  // 9
  ".....a.aRa..afvvvvvFFfffaaNna.....",  // 10
  "....aRaaCa..aaaaffffffffffana.....",  // 11
  "....aCCaCa.aHHHaaaaaaaaaaaNna.....",  // 12
  ".....acacaaHoohassasasa...abna....",  // 13
  ".....acacaHooHhaskkSSSa...abna....",  // 14
  ".....aanaaooHhhaskSSsa....aNna....",  // 15
  ".....abNnaoHhahasSSsa.....aNna....",  // 16
  ".....abNnaHHhaaasssaaa....cabna...",  // 17
  ".....abNnaHhaFFFaaaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFFFFFfffa.caNna...",  // 19
  ".....annnavvvvFFFGFFFffffacaNna...",  // 20
  ".....aaaavvvFFvFFgFFFffffac.abna..",  // 21
  ".....aFFaaaaFFFFFFFffffffac.abna..",  // 22
  ".....aFavFFfaafffaaaFffaaac.abna..",  // 23
  "....aFFavvFfavaaaFFFaaaaFFaaaNna..",  // 24
  "....avFavvFfavvvNFFFfffafFabaNna..",  // 25
  "....avFavFFfaFvFFnFFfffaffaNaaaa..",  // 26
  "....avFaFFffaFFFFFnFfffaafaakSsa..",  // 27
  "....avFfaaaaaFFFFFfnfffa.aaaSSsa..",  // 28
  "....aFFfabNNnaaaaaaaaaaa..casssa..",  // 29
  "....aFFfabNNnabNGGNNNnna..c.aaaa..",  // 30
  "....aFFffabNnaNNGgNNNnna..c.aNna..",  // 31
  "....aFFffaNaaaaaaaaaaaafa.c.abna..",  // 32
  "....aFFfffakSsavFFFFFfffa.c.abna..",  // 33
  "....aFFfffaSSsaFFFFFFfffa.c.aNna..",  // 34
  "....aFFfffasssaFffFfffffa.c.aNna..",  // 35
  "....avFFFfaaaaFFffFfffffa.caNna...",  // 36
  "....avFFFfaFfaaFffaaffffa.caNna...",  // 37
  "....aFFFFfaaaNnafaaNaafa..caNna...",  // 38
  "....aFFFFfabbNnaa.abNna...caNna...",  // 39
  "....aFFFFfabbNna..abNna...aNna....",  // 40
  "....afffffabbNna..abNna...aNna....",  // 41
  "....afffafabbNna..aNnna...aNna....",  // 42
  "....affa.aabNNna..aNnna...aNna....",  // 43
  ".....aa...aNNnna..aNnna..aNna.....",  // 44
  "..........aNNnna..aNnna..aNna.....",  // 45
  "..........aaaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa..aNNNa..ana......",  // 47
  "..........annnna..annna..ana......",  // 48
  "..........abNNna..aNNna...a.......",  // 49
  "..........abNNna..aNNna...........",  // 50
  "..........aNNnna..aNnna...........",  // 51
  "..........aNNnna..aNnna...........",  // 52
  "..........aNNNNna.aNNNna..........",  // 53
  "..........annnnna.annnnna.........",  // 54
  "...........aaaaa...aaaaa..........",  // 55
];

const F2 = [
  ".........a........................",  // 0
  "........aRa.......................",  // 1
  "........arRa......................",  // 2
  ".........aRCa.....................",  // 3
  "..........acaa.aaa................",  // 4
  "...........aaCavvFa...............",  // 5
  "............aavvvFfaa.....a.......",  // 6
  ".............avvFFFffa...aNa......",  // 7
  "........a....aFGFFFfffaa.aNa......",  // 8
  ".....a.aRa..afvvvvvFFfffaaNna.....",  // 9
  "....aRaaCa..aaaaffffffffffana.....",  // 10
  "....aCCaCa.aHHHaaaaaaaaaaaNna.....",  // 11
  ".....acacaaHoohassasasa...abna....",  // 12
  ".....acacaHooHhaskkSSSa...abna....",  // 13
  ".....aanaaooHhhaskSSsa....aNna....",  // 14
  ".....abNnaoHhahasSSsa.....aNna....",  // 15
  ".....abNnaHHhaaasssaaa....cabna...",  // 16
  ".....abNnaHhaFFFaaaFFFaa..cabna...",  // 17
  ".....aNNnaaavvvvFFFFFfffa.caNna...",  // 18
  ".....annnavvvvFFFGFFFffffacaNna...",  // 19
  ".....aaaavvvFFvFFgFFFffffac.abna..",  // 20
  ".....aFFaaaaFFFFFFFffffffac.abna..",  // 21
  ".....aFavFFfaafffaaaFffaaac.abna..",  // 22
  "....aFFavvFfavaaaFFFaaaaFFaaaNna..",  // 23
  "....avFavvFfavvvNFFFfffafFabaNna..",  // 24
  "....avFavFFfaFvFFnFFfffaffaNaaaa..",  // 25
  "....avFaFFffaFFFFFnFfffaafaakSsa..",  // 26
  "....avFfaaaaaFFFFFfnfffa.aaaSSsa..",  // 27
  "....avFfaaaaaFFFFFfnfffa.aaaSSsa..",  // 28
  "....aFFfabNNnaaaaaaaaaaa..casssa..",  // 29
  "....aFFfabNNnabNGGNNNnna..c.aaaa..",  // 30
  "....aFFffabNnaNNGgNNNnna..c.aNna..",  // 31
  "....aFFffaNaaaaaaaaaaaafa.c.abna..",  // 32
  "....aFFfffakSsavFFFFFfffa.c.abna..",  // 33
  "....aFFfffaSSsaFFFFFFfffa.c.aNna..",  // 34
  "....aFFfffasssaFffFfffffa.c.aNna..",  // 35
  "....avFFFfaaaaFFffFfffffa.caNna...",  // 36
  "....avFFFfaFfaaFffaaffffa.caNna...",  // 37
  "....aFFFFfaaaNnafaaNaafa..caNna...",  // 38
  "....aFFFFfabbNnaa.abNna...caNna...",  // 39
  "....aFFFFfabbNna..abNna...aNna....",  // 40
  "....afffffabbNna..abNna...aNna....",  // 41
  "....afffafabbNna..aNnna...aNna....",  // 42
  "....affa.aabNNna..aNnna...aNna....",  // 43
  ".....aa...aNNnna..aNnna..aNna.....",  // 44
  "..........aNNnna..aNnna..aNna.....",  // 45
  "..........aaaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa..aNNNa..ana......",  // 47
  "..........annnna..annna..ana......",  // 48
  "..........abNNna..aNNna...a.......",  // 49
  "..........abNNna..aNNna...........",  // 50
  "..........aNNnna..aNnna...........",  // 51
  "..........aNNnna..aNnna...........",  // 52
  "..........aNNNNna.aNNNna..........",  // 53
  "..........annnnna.annnnna.........",  // 54
  "...........aaaaa...aaaaa..........",  // 55
];

const F3 = [
  "..........a.......................",  // 0
  ".........aRa......................",  // 1
  ".........arRa.....................",  // 2
  "..........aRCa....................",  // 3
  "...........aca.aaa................",  // 4
  "............aCavvFa...............",  // 5
  "............aavvvFfaa.....a.......",  // 6
  ".............avvFFFffa...aNa......",  // 7
  "........a....aFGFFFfffaa.aNa......",  // 8
  ".....a.aRa..afvvvvvFFfffaaNna.....",  // 9
  "....aRaaCa..aaaaffffffffffana.....",  // 10
  "....aCCaCa.aHHHaaaaaaaaaaaNna.....",  // 11
  ".....acacaaHoohassasasa...abna....",  // 12
  ".....acacaHooHhaskkSSSa...abna....",  // 13
  ".....aanaaooHhhaskSSsa....aNna....",  // 14
  ".....abNnaoHhahasSSsa.....aNna....",  // 15
  ".....abNnaHHhaaasssaaa....cabna...",  // 16
  ".....abNnaHhaFFFaaaFFFaa..cabna...",  // 17
  ".....aNNnaaavvvvFFFFFfffa.caNna...",  // 18
  ".....annnavvvvFFFGFFFffffacaNna...",  // 19
  ".....aaaavvvFFvFFgFFFffffac.abna..",  // 20
  ".....aFFaaaaFFFFFFFffffffac.abna..",  // 21
  ".....aFavFFfaafffaaaFffaaac.abna..",  // 22
  "....aFFavvFfavaaaFFFaaaaFFaaaNna..",  // 23
  "....avFavvFfavvvNFFFfffafFabaNna..",  // 24
  "....avFavFFfaFvFFnFFfffaffaNaaaa..",  // 25
  "....avFaFFffaFFFFFnFfffaafaakSsa..",  // 26
  "....avFfaaaaaFFFFFfnfffa.aaaSSsa..",  // 27
  "....avFfaaaaaFFFFFfnfffa.aaaSSsa..",  // 28
  "....aFFfabNNnaaaaaaaaaaa..casssa..",  // 29
  "....aFFfabNNnabNGGNNNnna..c.aaaa..",  // 30
  "....aFFffabNnaNNGgNNNnna..c.aNna..",  // 31
  "....aFFffaNaaaaaaaaaaaafa.c.abna..",  // 32
  "....aFFfffakSsavFFFFFfffa.c.abna..",  // 33
  "....aFFfffaSSsaFFFFFFfffa.c.aNna..",  // 34
  "....aFFfffasssaFffFfffffa.c.aNna..",  // 35
  "....avFFFfaaaaFFffFfffffa.caNna...",  // 36
  "....avFFFfaFfaaFffaaffffa.caNna...",  // 37
  "....aFFFFfaaaNnafaaNaafa..caNna...",  // 38
  "....aFFFFfabbNnaa.abNna...caNna...",  // 39
  "....aFFFFfabbNna..abNna...aNna....",  // 40
  "....afffffabbNna..abNna...aNna....",  // 41
  "....afffafabbNna..aNnna...aNna....",  // 42
  "....affa.aabNNna..aNnna...aNna....",  // 43
  ".....aa...aNNnna..aNnna..aNna.....",  // 44
  "..........aNNnna..aNnna..aNna.....",  // 45
  "..........aaaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa..aNNNa..ana......",  // 47
  "..........annnna..annna..ana......",  // 48
  "..........abNNna..aNNna...a.......",  // 49
  "..........abNNna..aNNna...........",  // 50
  "..........aNNnna..aNnna...........",  // 51
  "..........aNNnna..aNnna...........",  // 52
  "..........aNNNNna.aNNNna..........",  // 53
  "..........annnnna.annnnna.........",  // 54
  "...........aaaaa...aaaaa..........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
