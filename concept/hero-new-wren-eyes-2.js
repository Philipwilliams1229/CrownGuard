// Hero style round 20: hero-new-wren-eyes.js with the eyes moved back UP a row, to where jaw-2's dots were (owner:
// "move wrens eyes back up a row"). The lashes sit right under the hat brim, so the brim's underside over the eyes
// is drawn one tone off the line (the hat's green) and the navy lashes read as their own row. The nose shadow and
// the rose mouth keep their rows, so the face below the eyes is a row shorter. Written by
// scratchpad/r18-wren-eyes/gen2.py. The round 18 header follows.
// Hero style round 18 (art/briefs/hero-style.md, "# Round 18"): Wren with the eye recipe. A copy of
// hero-new-wren-jaw-2.js (the owner's pick) with ONLY the face pixels changed: each eye is a navy lash over a cream
// glint and a green iris, the far eye a 1-px lash and iris beside the nose, the eyes one row lower than jaw-2's dots so
// a row of brow skin parts the lashes from the hat's brim, both looking right; the
// mouth a muted rose, one pixel, moved one column toward the face's front; a fifth frame blinks (the eye closes to the lash line one row down). Written by
// scratchpad/r18-wren-eyes/gen.py. The jaw-2 header follows.
// Hero style round 14, Wren's jaw version 2 (art/briefs/hero-style.md, "# Round 14"): a copy of round 13's figure fix 1
// (the owner's pick) with ONLY the head changed. The face is one row taller (the cap, brim and hair lifted 1 px; the
// feather left where it was, so it sits 1 px lower on the cap and stays inside the grid in the breath frames), the
// front of the face drawn as a profile (brow, a nose bump, lips, a chin) instead of one 45-degree slope, a jaw that
// tapers to the chin and is set off from the neck by a line under the chin and the neck's shadow, and a small mouth
// (one muted red pixel and one dark skin corner). Everything below the shoulders is fig-1's, pixel for pixel.
// Written by scratchpad/r14-wren-2/gen.py (+ face.py). Round 13 fig 1's header follows.
// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; the direction is art/HERO-DIRECTION.md): WREN of the
// Greenwood in the new hero direction. A 34 x 56 grid; she stands three-quarter to screen-right, the longbow upright in
// the far fist, the quiver's fletchings behind the near shoulder, a dark cloak behind her. One very dark navy line.

export const NAME = "Wren, the eye recipe, eyes back up a row";
export const NOTE = "Round 13's figure fix 1 with only the head redrawn: the face one row taller with a real profile (nose, lips, chin), a jaw tapering to the chin and set off from the neck by a shadow, and a small muted-red mouth; the cap, feather, ponytail and eyes kept.";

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
  // mouth: a muted rose
  m: "#a85a56",
  // the eyes: a green iris (its glint is the feather cream, C)
  i: "#4a9e62",
};

const F0 = [
  "..................................",  // 0
  "..........a.......................",  // 1
  ".........aRa......................",  // 2
  ".........arRa..aaa................",  // 3
  "..........aRCaavvFa...............",  // 4
  "...........acCavvFfaa.............",  // 5
  ".............avvFFFffa............",  // 6
  ".............aFGFFFfffaa..a.......",  // 7
  "............afvvvvvFFfffaaNa......",  // 8
  "........a...aaaafffffffffaNa......",  // 9
  ".....a.aRa.aHHHaaFFFFFaaaaana.....",  // 10
  "....aRaaCa.aoohassaasasa.aNna.....",  // 11
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 12
  ".....acacaaHHHhakSSSSsa...abna....",  // 13
  ".....acacaooHahaSSSSmSa...abna....",  // 14
  ".....aanaaoHhaaasaSSSa....aNna....",  // 15
  ".....abNnaHHhaaassaaa.....aNna....",  // 16
  ".....abNnaHHhaaassSaaa....cabna...",  // 17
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
  "........arRa...aaa................",  // 3
  ".........aRCaaavvFa...............",  // 4
  "..........acaCavvFfaa.............",  // 5
  ".............avvFFFffa............",  // 6
  ".............aFGFFFfffaa..a.......",  // 7
  "............afvvvvvFFfffaaNa......",  // 8
  "........a...aaaafffffffffaNa......",  // 9
  ".....a.aRa.aHHHaaFFFFFaaaaana.....",  // 10
  "....aRaaCa.aoohassaasasa.aNna.....",  // 11
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 12
  ".....acacaaHHHhakSSSSsa...abna....",  // 13
  ".....acacaooHahaSSSSmSa...abna....",  // 14
  ".....aanaaoHhaaasaSSSa....aNna....",  // 15
  ".....abNnaHHhaaassaaa.....aNna....",  // 16
  ".....abNnaHHhaaassSaaa....cabna...",  // 17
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
  "........arRa...aaa................",  // 2
  ".........aRCaaavvFa...............",  // 3
  "..........acaCavvFfaa.............",  // 4
  ".............avvFFFffa............",  // 5
  ".............aFGFFFfffaa..a.......",  // 6
  "............afvvvvvFFfffaaNa......",  // 7
  "........a...aaaafffffffffaNa......",  // 8
  ".....a.aRa.aHHHaaFFFFFaaaaana.....",  // 9
  "....aRaaCa.aoohassaasasa.aNna.....",  // 10
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 11
  ".....acacaaHHHhakSSSSsa...abna....",  // 12
  ".....acacaooHahaSSSSmSa...abna....",  // 13
  ".....aanaaoHhaaasaSSSa....aNna....",  // 14
  ".....abNnaHHhaaassaaa.....aNna....",  // 15
  ".....abNnaHHhaaassSaaa....cabna...",  // 16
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
  ".........arRa..aaa................",  // 2
  "..........aRCaavvFa...............",  // 3
  "...........acCavvFfaa.............",  // 4
  ".............avvFFFffa............",  // 5
  ".............aFGFFFfffaa..a.......",  // 6
  "............afvvvvvFFfffaaNa......",  // 7
  "........a...aaaafffffffffaNa......",  // 8
  ".....a.aRa.aHHHaaFFFFFaaaaana.....",  // 9
  "....aRaaCa.aoohassaasasa.aNna.....",  // 10
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 11
  ".....acacaaHHHhakSSSSsa...abna....",  // 12
  ".....acacaooHahaSSSSmSa...abna....",  // 13
  ".....aanaaoHhaaasaSSSa....aNna....",  // 14
  ".....abNnaHHhaaassaaa.....aNna....",  // 15
  ".....abNnaHHhaaassSaaa....cabna...",  // 16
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

const F4 = [
  "..................................",  // 0
  "..........a.......................",  // 1
  ".........aRa......................",  // 2
  ".........arRa..aaa................",  // 3
  "..........aRCaavvFa...............",  // 4
  "...........acCavvFfaa.............",  // 5
  ".............avvFFFffa............",  // 6
  ".............aFGFFFfffaa..a.......",  // 7
  "............afvvvvvFFfffaaNa......",  // 8
  "........a...aaaafffffffffaNa......",  // 9
  ".....a.aRa.aHHHaaFFFFFaaaaana.....",  // 10
  "....aRaaCa.aoohasssssssa.aNna.....",  // 11
  "....aCCaCaaooHhakkaaSaSa.aNna.....",  // 12
  ".....acacaaHHHhakSSSSsa...abna....",  // 13
  ".....acacaooHahaSSSSmSa...abna....",  // 14
  ".....aanaaoHhaaasaSSSa....aNna....",  // 15
  ".....abNnaHHhaaassaaa.....aNna....",  // 16
  ".....abNnaHHhaaassSaaa....cabna...",  // 17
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

export const CLIPS = {
  idle: { ms: 1750, frames: [F0, F1, F2, F3, F4] },
};
