// Hero style round 13, VERSION 2 (art/briefs/hero-style.md, "# Round 13"; the direction is art/HERO-DIRECTION.md): WREN
// redrawn freely from the picked take 2 (concept/hero-new-wren-2.js), same gear and colours. The owner: "Wren is very
// blocky, she could use some more shape ... something is wrong with her head and neck proportions. Maybe needs a
// thicker neck." A lighter hunter's stance: weight on the near leg (straight under the hip), the far leg relaxed and
// set out; shoulders the widest part, the waist taken in under the belt, the tunic flaring over the hips with a dagged
// hem, legs tapering to the boots; the near arm bent with its elbow out and the hand resting on the hip, the far arm
// reaching to the longbow's grip; the cloak hangs off the shoulders and falls BEHIND her with a hem swept back. The
// head sits on a 3-px neck below the collar. One navy line round and between every part, light from the upper left.
// Idle: a 1 px breath of everything above the belt, the feather tip swaying.
// Literal grids written by scratchpad/r13-wren-2/gen.py (parts in painter's order, each part lined on its own edge).

export const NAME = "Wren, round 13 version 2 (a freer redraw of her figure)";
export const NOTE = "A lighter hunter's stance: weight on one leg, shoulders, a waist under the belt, hips, tapering legs, a bent arm with the hand on the hip, the cloak falling behind her; the head on a visible 3-px neck.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // forest green (cap, tunic, cloak): dark, body, light
  f: "#30624a", F: "#4e8f58", v: "#8ab86c",
  // leather and wood (belt, bracers, boots, trousers, quiver, bow): dark, body, light
  n: "#4b434b", N: "#936e57", b: "#b98c68",
  // skin: dark (the beak's shadow), body, light
  s: "#9a6b62", S: "#c9977e", k: "#dcb18f",
  // auburn hair: dark, body, light
  h: "#6e2a24", H: "#a44a2e", o: "#cc7240",
  // feather, fletching and bowstring cream: dark, body; their red tips: dark, body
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
  "...........aca...........aa.......",  // 5
  "............aCaaa.......abNa......",  // 6
  ".............avvFaa......abNa.....",  // 7
  ".....a.aRa..avvFFFfa.....abNa.....",  // 8
  "....aRaaCa..aGgFFFffa....abNa.....",  // 9
  "....aCCaCa..avvvvFFFfaa..abNa.....",  // 10
  ".....acaca..aaaffffffffa.cabNa....",  // 11
  ".....acacaaaaaaaaaaaaaaaacabNa....",  // 12
  ".....aanaaHoaHooasssssa..cabNa....",  // 13
  ".....abNnaHoaHoHakaSkaSa.cabNa....",  // 14
  ".....abNaHoHaHHakkkSSsa..c.abNa...",  // 15
  ".....abNaHHoaHHaSkSSSSa..c.abNa...",  // 16
  ".....aNNahHHaaaaSSSSsa...c.abNa...",  // 17
  ".....annahHha.aSssssa....c.abNa...",  // 18
  ".....aaaaHhaaaaaaSSsaaaa.c..abNa..",  // 19
  "......aFaaaaaaFFFaaaFfffaa..abNa..",  // 20
  ".....avFavFFFaFFFFGFFfffaa..abNa..",  // 21
  "....avFavFFFaFnvFFgFffffaa..abNa..",  // 22
  "....avFaFFFfaFFnFFFFfffafa..abNa..",  // 23
  "....avaFFFfaFFFFnFFFfffaffa.aNna..",  // 24
  "....aFaFFffaFFFFFnFFffaaaaa.aNna..",  // 25
  "....aFaFFfafaFFFFFnfffaabNNaaana..",  // 26
  "....aFaaaaaaaaFFFFFnfa.aNNakkSaa..",  // 27
  "....aFabbNNNaaaaFFFfna..aaakSSaa..",  // 28
  "....aFFabNNNakSSaaaaaaa..caSSsaa..",  // 29
  "....aFFfaaNNaSSSaGgNNna..c.aaana..",  // 30
  "...aFFfffaaaaSSsaaaaaaa..c..aNna..",  // 31
  "...aFFfffa..aaaaFFFFffa..c..aNna..",  // 32
  "...aFFfffa.avvFFFFFFffa..c..aNna..",  // 33
  "...aFFfffa.avFFFFFFFfffa.c..aNna..",  // 34
  "...aFFfffa.aaaaFFFaffffa.c..aNna..",  // 35
  "...aFFffa...abNaaaNaaaaa.c..aNna..",  // 36
  "...aFFffa...abbNNabNNna..c..aNna..",  // 37
  "...aFFffa...abNNNabNNna..c.aNna...",  // 38
  "...aFFffa...abNNnaaNNnna.c.aNna...",  // 39
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 40
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 41
  "...aFFfa.....abNNa.aNNna.caNna....",  // 42
  "...aFFa......aNNNa.aNNna.caNna....",  // 43
  "...aFa.......aNNNa.aNna..caNna....",  // 44
  "...aa.......aaaaaaaaaaaa.caNna....",  // 45
  "...a........abNNNaaNNNNa.aNna.....",  // 46
  "............abNNNa.aNNNnaaNna.....",  // 47
  "............abNNna.aNNNnaaNna.....",  // 48
  "............aNNNna.aNNNnaaNna.....",  // 49
  "............aNNNna.aNNNnaNna......",  // 50
  "............aNNNna.aNNNnaaa.......",  // 51
  "............aNNNnnaaNNNna.........",  // 52
  "............aNNNnnnaNNNnna........",  // 53
  "............annnnnnannnnna........",  // 54
  "............aaaaaaaaaaaaaa........",  // 55
];

const F1 = [
  "..................................",  // 0
  ".........a........................",  // 1
  "........aRa.......................",  // 2
  "........arRa......................",  // 3
  "..........aRCa....................",  // 4
  "...........aca...........aa.......",  // 5
  "............aCaaa.......abNa......",  // 6
  ".............avvFaa......abNa.....",  // 7
  ".....a.aRa..avvFFFfa.....abNa.....",  // 8
  "....aRaaCa..aGgFFFffa....abNa.....",  // 9
  "....aCCaCa..avvvvFFFfaa..abNa.....",  // 10
  ".....acaca..aaaffffffffa.cabNa....",  // 11
  ".....acacaaaaaaaaaaaaaaaacabNa....",  // 12
  ".....aanaaHoaHooasssssa..cabNa....",  // 13
  ".....abNnaHoaHoHakaSkaSa.cabNa....",  // 14
  ".....abNaHoHaHHakkkSSsa..c.abNa...",  // 15
  ".....abNaHHoaHHaSkSSSSa..c.abNa...",  // 16
  ".....aNNahHHaaaaSSSSsa...c.abNa...",  // 17
  ".....annahHha.aSssssa....c.abNa...",  // 18
  ".....aaaaHhaaaaaaSSsaaaa.c..abNa..",  // 19
  "......aFaaaaaaFFFaaaFfffaa..abNa..",  // 20
  ".....avFavFFFaFFFFGFFfffaa..abNa..",  // 21
  "....avFavFFFaFnvFFgFffffaa..abNa..",  // 22
  "....avFaFFFfaFFnFFFFfffafa..abNa..",  // 23
  "....avaFFFfaFFFFnFFFfffaffa.aNna..",  // 24
  "....aFaFFffaFFFFFnFFffaaaaa.aNna..",  // 25
  "....aFaFFfafaFFFFFnfffaabNNaaana..",  // 26
  "....aFaaaaaaaaFFFFFnfa.aNNakkSaa..",  // 27
  "....aFabbNNNaaaaFFFfna..aaakSSaa..",  // 28
  "....aFFabNNNakSSaaaaaaa..caSSsaa..",  // 29
  "....aFFfaaNNaSSSaGgNNna..c.aaana..",  // 30
  "...aFFfffaaaaSSsaaaaaaa..c..aNna..",  // 31
  "...aFFfffa..aaaaFFFFffa..c..aNna..",  // 32
  "...aFFfffa.avvFFFFFFffa..c..aNna..",  // 33
  "...aFFfffa.avFFFFFFFfffa.c..aNna..",  // 34
  "...aFFfffa.aaaaFFFaffffa.c..aNna..",  // 35
  "...aFFffa...abNaaaNaaaaa.c..aNna..",  // 36
  "...aFFffa...abbNNabNNna..c..aNna..",  // 37
  "...aFFffa...abNNNabNNna..c.aNna...",  // 38
  "...aFFffa...abNNnaaNNnna.c.aNna...",  // 39
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 40
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 41
  "...aFFfa.....abNNa.aNNna.caNna....",  // 42
  "...aFFa......aNNNa.aNNna.caNna....",  // 43
  "...aFa.......aNNNa.aNna..caNna....",  // 44
  "...aa.......aaaaaaaaaaaa.caNna....",  // 45
  "...a........abNNNaaNNNNa.aNna.....",  // 46
  "............abNNNa.aNNNnaaNna.....",  // 47
  "............abNNna.aNNNnaaNna.....",  // 48
  "............aNNNna.aNNNnaaNna.....",  // 49
  "............aNNNna.aNNNnaNna......",  // 50
  "............aNNNna.aNNNnaaa.......",  // 51
  "............aNNNnnaaNNNna.........",  // 52
  "............aNNNnnnaNNNnna........",  // 53
  "............annnnnnannnnna........",  // 54
  "............aaaaaaaaaaaaaa........",  // 55
];

const F2 = [
  ".........a........................",  // 0
  "........aRa.......................",  // 1
  "........arRa......................",  // 2
  "..........aRCa....................",  // 3
  "...........aca....................",  // 4
  "............aCaaa........aa.......",  // 5
  ".............avvFaa.....abNa......",  // 6
  ".....a.aRa..avvFFFfa.....abNa.....",  // 7
  "....aRaaCa..aGgFFFffa....abNa.....",  // 8
  "....aCCaCa..avvvvFFFfaa..abNa.....",  // 9
  ".....acaca..aaaffffffffa.abNa.....",  // 10
  ".....acacaaaaaaaaaaaaaaaacabNa....",  // 11
  ".....aanaaHoaHooasssssa..cabNa....",  // 12
  ".....abNnaHoaHoHakaSkaSa.cabNa....",  // 13
  ".....abNaHoHaHHakkkSSsa..cabNa....",  // 14
  ".....abNaHHoaHHaSkSSSSa..c.abNa...",  // 15
  ".....aNNahHHaaaaSSSSsa...c.abNa...",  // 16
  ".....annahHha.aSssssa....c.abNa...",  // 17
  ".....aaaaHhaaaaaaSSsaaaa.c.abNa...",  // 18
  ".......aaaaaaaFFFaaaFfffaa..abNa..",  // 19
  "......aFavFFFaFFFFGFFfffaa..abNa..",  // 20
  ".....avavFFFaFnvFFgFffffaa..abNa..",  // 21
  "....avFaFFFfaFFnFFFFfffafa..abNa..",  // 22
  "....avaFFFfaFFFFnFFFfffaffa.abNa..",  // 23
  "....avaFFffaFFFFFnFFffaFffa.aNna..",  // 24
  "....aFaFFfafaFFFFFnfffaaaaa.aNna..",  // 25
  "....aFaFffafaaFFFFFnfa.abNNaaana..",  // 26
  "....aFaaaaaaaaFFFFFfna.aNNakkSaa..",  // 27
  "....aFabbNNNaaaaFFFffa..aaakSSaa..",  // 28
  "....aFFabNNNakSSaaaaaaa..caSSsaa..",  // 29
  "....aFFfaaNNaSSSaGgNNna..c.aaana..",  // 30
  "...aFFfffaaaaSSsaaaaaaa..c..aNna..",  // 31
  "...aFFfffa..aaaaFFFFffa..c..aNna..",  // 32
  "...aFFfffa.avvFFFFFFffa..c..aNna..",  // 33
  "...aFFfffa.avFFFFFFFfffa.c..aNna..",  // 34
  "...aFFfffa.aaaaFFFaffffa.c..aNna..",  // 35
  "...aFFffa...abNaaaNaaaaa.c..aNna..",  // 36
  "...aFFffa...abbNNabNNna..c..aNna..",  // 37
  "...aFFffa...abNNNabNNna..c.aNna...",  // 38
  "...aFFffa...abNNnaaNNnna.c.aNna...",  // 39
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 40
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 41
  "...aFFfa.....abNNa.aNNna.caNna....",  // 42
  "...aFFa......aNNNa.aNNna.caNna....",  // 43
  "...aFa.......aNNNa.aNna..caNna....",  // 44
  "...aa.......aaaaaaaaaaaa.caNna....",  // 45
  "...a........abNNNaaNNNNa.aNna.....",  // 46
  "............abNNNa.aNNNnaaNna.....",  // 47
  "............abNNna.aNNNnaaNna.....",  // 48
  "............aNNNna.aNNNnaaNna.....",  // 49
  "............aNNNna.aNNNnaNna......",  // 50
  "............aNNNna.aNNNnaaa.......",  // 51
  "............aNNNnnaaNNNna.........",  // 52
  "............aNNNnnnaNNNnna........",  // 53
  "............annnnnnannnnna........",  // 54
  "............aaaaaaaaaaaaaa........",  // 55
];

const F3 = [
  "..........a.......................",  // 0
  ".........aRa......................",  // 1
  ".........arRa.....................",  // 2
  "..........aRCa....................",  // 3
  "...........aca....................",  // 4
  "............aCaaa........aa.......",  // 5
  ".............avvFaa.....abNa......",  // 6
  ".....a.aRa..avvFFFfa.....abNa.....",  // 7
  "....aRaaCa..aGgFFFffa....abNa.....",  // 8
  "....aCCaCa..avvvvFFFfaa..abNa.....",  // 9
  ".....acaca..aaaffffffffa.abNa.....",  // 10
  ".....acacaaaaaaaaaaaaaaaacabNa....",  // 11
  ".....aanaaHoaHooasssssa..cabNa....",  // 12
  ".....abNnaHoaHoHakaSkaSa.cabNa....",  // 13
  ".....abNaHoHaHHakkkSSsa..cabNa....",  // 14
  ".....abNaHHoaHHaSkSSSSa..c.abNa...",  // 15
  ".....aNNahHHaaaaSSSSsa...c.abNa...",  // 16
  ".....annahHha.aSssssa....c.abNa...",  // 17
  ".....aaaaHhaaaaaaSSsaaaa.c.abNa...",  // 18
  ".......aaaaaaaFFFaaaFfffaa..abNa..",  // 19
  "......aFavFFFaFFFFGFFfffaa..abNa..",  // 20
  ".....avavFFFaFnvFFgFffffaa..abNa..",  // 21
  "....avFaFFFfaFFnFFFFfffafa..abNa..",  // 22
  "....avaFFFfaFFFFnFFFfffaffa.abNa..",  // 23
  "....avaFFffaFFFFFnFFffaFffa.aNna..",  // 24
  "....aFaFFfafaFFFFFnfffaaaaa.aNna..",  // 25
  "....aFaFffafaaFFFFFnfa.abNNaaana..",  // 26
  "....aFaaaaaaaaFFFFFfna.aNNakkSaa..",  // 27
  "....aFabbNNNaaaaFFFffa..aaakSSaa..",  // 28
  "....aFFabNNNakSSaaaaaaa..caSSsaa..",  // 29
  "....aFFfaaNNaSSSaGgNNna..c.aaana..",  // 30
  "...aFFfffaaaaSSsaaaaaaa..c..aNna..",  // 31
  "...aFFfffa..aaaaFFFFffa..c..aNna..",  // 32
  "...aFFfffa.avvFFFFFFffa..c..aNna..",  // 33
  "...aFFfffa.avFFFFFFFfffa.c..aNna..",  // 34
  "...aFFfffa.aaaaFFFaffffa.c..aNna..",  // 35
  "...aFFffa...abNaaaNaaaaa.c..aNna..",  // 36
  "...aFFffa...abbNNabNNna..c..aNna..",  // 37
  "...aFFffa...abNNNabNNna..c.aNna...",  // 38
  "...aFFffa...abNNnaaNNnna.c.aNna...",  // 39
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 40
  "...aFFffa....abNNa.aNNna.c.aNna...",  // 41
  "...aFFfa.....abNNa.aNNna.caNna....",  // 42
  "...aFFa......aNNNa.aNNna.caNna....",  // 43
  "...aFa.......aNNNa.aNna..caNna....",  // 44
  "...aa.......aaaaaaaaaaaa.caNna....",  // 45
  "...a........abNNNaaNNNNa.aNna.....",  // 46
  "............abNNNa.aNNNnaaNna.....",  // 47
  "............abNNna.aNNNnaaNna.....",  // 48
  "............aNNNna.aNNNnaaNna.....",  // 49
  "............aNNNna.aNNNnaNna......",  // 50
  "............aNNNna.aNNNnaaa.......",  // 51
  "............aNNNnnaaNNNna.........",  // 52
  "............aNNNnnnaNNNnna........",  // 53
  "............annnnnnannnnna........",  // 54
  "............aaaaaaaaaaaaaa........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
