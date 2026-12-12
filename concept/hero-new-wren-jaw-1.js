// Hero style round 14, jaw and mouth version 1 (only the face changes from figure fix 1: the jaw tapers to a chin that
// stands 2 px forward of the neck, a notch behind the jaw, the neck's top row in shadow, a 2 px muted-red mouth).
// Hero style round 13, figure fix version 1 (the smallest change to take 2: a two-row neck with the head sitting on it,
// square shoulders, a waist taken in at the belt, hips, thighs tapering to slim boots, an elbow in the near arm, and the
// cloak hanging narrow from the shoulders). Take 2's header follows.
// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; the direction is art/HERO-DIRECTION.md): WREN of the
// Greenwood in the new hero direction, attempt 2. A 34 x 56 grid; she stands three-quarter to screen-right, weight on
// both feet, the longbow upright in the far fist (its tips above her cap and by her shin, never across the head), the
// near arm hanging with a leather bracer, the quiver's fletchings behind the near shoulder, a dark cloak behind her.
// One very dark navy line round everything and between every part; forest green leaning dark, light only in small
// patches on each part's upper left. Her marks: the hunting cap with its forward beak and the red-tipped feather, the
// auburn ponytail, gold at the cap, the throat and the buckle. The face is flat skin in the beak's shadow with two
// dark eye pixels. The idle is a 1 px breath of everything above the belt and the feather's tip swaying.
// Literal grids written by scratchpad/new-wren-jaw-1/gen.mjs (parts in painter's order, hand-placed tones).

export const NAME = "Wren, jaw and mouth 1";
export const NOTE = "Wren in Aldric's style: slim, the same height, forest green leaning dark with a leather belt, bracers and boots; the hunting cap's beak shades a flat face with two eye pixels; the longbow upright in the far fist, the quiver behind the near shoulder, a dark cloak behind.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // the mouth: a muted red
  m: "#a85a50",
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
  "..........aRCa.aaa................",  // 4
  "...........acCavvFa...............",  // 5
  "............aavvvFfaa.............",  // 6
  ".............avvFFFffa....a.......",  // 7
  ".............aFGFFFfffaa.aNa......",  // 8
  "........a...afvvvvvFFfffaaNa......",  // 9
  ".....a.aRa..aaaaffffffffffana.....",  // 10
  "....aRaaCa.aHHHaaaaaaaaaaaNna.....",  // 11
  "....aCCaCa.aoohassasasa..aNna.....",  // 12
  ".....acacaaooHhaskkSSSa...abna....",  // 13
  ".....acacaaHHHhaskmmSa....abna....",  // 14
  ".....aanaaooHahhasSkSa....aNna....",  // 15
  ".....abNnaoHhaaasssaa.....aNna....",  // 16
  ".....abNnaHHhaaasSSaaa....cabna...",  // 17
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFaFFFfffa.caNna...",  // 19
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 20
  "......aaavvvFFvfFgFFFffffac.abna..",  // 21
  "......avaaaaFfFFfFFffffffac.abna..",  // 22
  "......aavFFfaafffaaaFffaaac.abna..",  // 23
  "......aavFFfavaaaFFFaaaaFFaaaNna..",  // 24
  "......avvFfaavvvNFFFffaffFabaNna..",  // 25
  "......avFFfaavvFFnFFffaaffaNaaaa..",  // 26
  "......aFFFfaFaFfFFnFffa.afaakSsa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...casssa..",  // 29
  ".....avFabNNnabbGGNNnna...c.aaaa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aNna..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.abna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.caNna...",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affabbNna..abNna...aNna....",  // 41
  "........aaabbNna..aNnna...aNna....",  // 42
  "..........abnNna..annna...aNna....",  // 43
  "...........aNnna..aNnna..aNna.....",  // 44
  "...........aNnna..aNnna..aNna.....",  // 45
  "...........aaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa.abNNNa..ana......",  // 47
  "...........annna..annna..ana......",  // 48
  "...........abNna..aNNna...a.......",  // 49
  "...........abNna..aNNna...........",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNnna..aNnna...........",  // 52
  "...........aNNNna.aNNNna..........",  // 53
  "...........annnnnaannnnna.........",  // 54
  "............aaaaa..aaaaa..........",  // 55
];

const F1 = [
  "..................................",  // 0
  ".........a........................",  // 1
  "........aRa.......................",  // 2
  "........arRa......................",  // 3
  ".........aRCaa.aaa................",  // 4
  "..........acaCavvFa...............",  // 5
  "...........aaavvvFfaa.............",  // 6
  ".............avvFFFffa....a.......",  // 7
  ".............aFGFFFfffaa.aNa......",  // 8
  "........a...afvvvvvFFfffaaNa......",  // 9
  ".....a.aRa..aaaaffffffffffana.....",  // 10
  "....aRaaCa.aHHHaaaaaaaaaaaNna.....",  // 11
  "....aCCaCa.aoohassasasa..aNna.....",  // 12
  ".....acacaaooHhaskkSSSa...abna....",  // 13
  ".....acacaaHHHhaskmmSa....abna....",  // 14
  ".....aanaaooHahhasSkSa....aNna....",  // 15
  ".....abNnaoHhaaasssaa.....aNna....",  // 16
  ".....abNnaHHhaaasSSaaa....cabna...",  // 17
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFaFFFfffa.caNna...",  // 19
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 20
  "......aaavvvFFvfFgFFFffffac.abna..",  // 21
  "......avaaaaFfFFfFFffffffac.abna..",  // 22
  "......aavFFfaafffaaaFffaaac.abna..",  // 23
  "......aavFFfavaaaFFFaaaaFFaaaNna..",  // 24
  "......avvFfaavvvNFFFffaffFabaNna..",  // 25
  "......avFFfaavvFFnFFffaaffaNaaaa..",  // 26
  "......aFFFfaFaFfFFnFffa.afaakSsa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...casssa..",  // 29
  ".....avFabNNnabbGGNNnna...c.aaaa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aNna..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.abna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.caNna...",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affabbNna..abNna...aNna....",  // 41
  "........aaabbNna..aNnna...aNna....",  // 42
  "..........abnNna..annna...aNna....",  // 43
  "...........aNnna..aNnna..aNna.....",  // 44
  "...........aNnna..aNnna..aNna.....",  // 45
  "...........aaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa.abNNNa..ana......",  // 47
  "...........annna..annna..ana......",  // 48
  "...........abNna..aNNna...a.......",  // 49
  "...........abNna..aNNna...........",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNnna..aNnna...........",  // 52
  "...........aNNNna.aNNNna..........",  // 53
  "...........annnnnaannnnna.........",  // 54
  "............aaaaa..aaaaa..........",  // 55
];

const F2 = [
  ".........a........................",  // 0
  "........aRa.......................",  // 1
  "........arRa......................",  // 2
  ".........aRCaa.aaa................",  // 3
  "..........acaCavvFa...............",  // 4
  "...........aaavvvFfaa.............",  // 5
  ".............avvFFFffa....a.......",  // 6
  ".............aFGFFFfffaa.aNa......",  // 7
  "........a...afvvvvvFFfffaaNa......",  // 8
  ".....a.aRa..aaaaffffffffffana.....",  // 9
  "....aRaaCa.aHHHaaaaaaaaaaaNna.....",  // 10
  "....aCCaCa.aoohassasasa..aNna.....",  // 11
  ".....acacaaooHhaskkSSSa...abna....",  // 12
  ".....acacaaHHHhaskmmSa....abna....",  // 13
  ".....aanaaooHahhasSkSa....aNna....",  // 14
  ".....abNnaoHhaaasssaa.....aNna....",  // 15
  ".....abNnaHHhaaasSSaaa....cabna...",  // 16
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 17
  ".....aNNnaaavvvvFaFFFfffa.caNna...",  // 18
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 19
  "......aaavvvFFvfFgFFFffffac.abna..",  // 20
  "......avaaaaFfFFfFFffffffac.abna..",  // 21
  "......aavFFfaafffaaaFffaaac.abna..",  // 22
  "......aavFFfavaaaFFFaaaaFFaaaNna..",  // 23
  "......avvFfaavvvNFFFffaffFabaNna..",  // 24
  "......avFFfaavvFFnFFffaaffaNaaaa..",  // 25
  "......aFFFfaFaFfFFnFffa.afaakSsa..",  // 26
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...casssa..",  // 29
  ".....avFabNNnabbGGNNnna...c.aaaa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aNna..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.abna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.caNna...",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affabbNna..abNna...aNna....",  // 41
  "........aaabbNna..aNnna...aNna....",  // 42
  "..........abnNna..annna...aNna....",  // 43
  "...........aNnna..aNnna..aNna.....",  // 44
  "...........aNnna..aNnna..aNna.....",  // 45
  "...........aaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa.abNNNa..ana......",  // 47
  "...........annna..annna..ana......",  // 48
  "...........abNna..aNNna...a.......",  // 49
  "...........abNna..aNNna...........",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNnna..aNnna...........",  // 52
  "...........aNNNna.aNNNna..........",  // 53
  "...........annnnnaannnnna.........",  // 54
  "............aaaaa..aaaaa..........",  // 55
];

const F3 = [
  "..........a.......................",  // 0
  ".........aRa......................",  // 1
  ".........arRa.....................",  // 2
  "..........aRCa.aaa................",  // 3
  "...........acCavvFa...............",  // 4
  "............aavvvFfaa.............",  // 5
  ".............avvFFFffa....a.......",  // 6
  ".............aFGFFFfffaa.aNa......",  // 7
  "........a...afvvvvvFFfffaaNa......",  // 8
  ".....a.aRa..aaaaffffffffffana.....",  // 9
  "....aRaaCa.aHHHaaaaaaaaaaaNna.....",  // 10
  "....aCCaCa.aoohassasasa..aNna.....",  // 11
  ".....acacaaooHhaskkSSSa...abna....",  // 12
  ".....acacaaHHHhaskmmSa....abna....",  // 13
  ".....aanaaooHahhasSkSa....aNna....",  // 14
  ".....abNnaoHhaaasssaa.....aNna....",  // 15
  ".....abNnaHHhaaasSSaaa....cabna...",  // 16
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 17
  ".....aNNnaaavvvvFaFFFfffa.caNna...",  // 18
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 19
  "......aaavvvFFvfFgFFFffffac.abna..",  // 20
  "......avaaaaFfFFfFFffffffac.abna..",  // 21
  "......aavFFfaafffaaaFffaaac.abna..",  // 22
  "......aavFFfavaaaFFFaaaaFFaaaNna..",  // 23
  "......avvFfaavvvNFFFffaffFabaNna..",  // 24
  "......avFFfaavvFFnFFffaaffaNaaaa..",  // 25
  "......aFFFfaFaFfFFnFffa.afaakSsa..",  // 26
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...casssa..",  // 29
  ".....avFabNNnabbGGNNnna...c.aaaa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aNna..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.abna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.caNna...",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affabbNna..abNna...aNna....",  // 41
  "........aaabbNna..aNnna...aNna....",  // 42
  "..........abnNna..annna...aNna....",  // 43
  "...........aNnna..aNnna..aNna.....",  // 44
  "...........aNnna..aNnna..aNna.....",  // 45
  "...........aaaaa..aaaaa..aNna.....",  // 46
  "..........abbNNa.abNNNa..ana......",  // 47
  "...........annna..annna..ana......",  // 48
  "...........abNna..aNNna...a.......",  // 49
  "...........abNna..aNNna...........",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNnna..aNnna...........",  // 52
  "...........aNNNna.aNNNna..........",  // 53
  "...........annnnnaannnnna.........",  // 54
  "............aaaaa..aaaaa..........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
