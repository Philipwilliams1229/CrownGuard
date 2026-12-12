// Hero style round 22, step A2 (art/briefs/hero-style.md): WREN walking TOWARD US (down the screen), the picked
// three-quarter figure (concept/hero-new-wren-eyes-2.js). The upper body is the pick's frame 0 with a 1 px bob (down
// on the two contact frames), the bow and far fist and the near fist swinging 1 px against each other, the feather
// tip trailing (the pick's idle frame 1 on the knee-up frames). The legs follow the front-walk rule: each foot in
// its own column under its hip; the stepping knee comes up (lit cap, the thigh foreshortened), its foot 2-3 rows
// higher and a column smaller, then it lands on the last row a column bigger while the other foot stands a row
// higher (further away). 34 x 56 grid, the pick's LEGEND unchanged. Written by scratchpad/wren_down/gen.py.
export const NAME = "Wren walking toward us";
export const NOTE = "The picked Wren walking down the screen: 8 frames, each foot in its own column, the knee up and the foot higher and smaller, landing lower and bigger; a 1 px bob and arm sway.";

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

// frame 0: contact, near foot forward and down (bob down)
const W0 = [
  "..................................",  // 0
  "..................................",  // 1
  "..........a.......................",  // 2
  ".........aRa......................",  // 3
  ".........arRa..aaa................",  // 4
  "..........aRCaavvFa...............",  // 5
  "...........acCavvFfaa.............",  // 6
  ".............avvFFFffa............",  // 7
  ".............aFGFFFfffaa..........",  // 8
  "............afvvvvvFFfffa.a.......",  // 9
  "........a...aaaafffffffffaNa......",  // 10
  ".....a.aRa.aHHHaaFFFFFaaaaNa......",  // 11
  "....aRaaCa.aoohassaasasa.aana.....",  // 12
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 13
  ".....acacaaHHHhakSSSSsa..aNna.....",  // 14
  ".....acacaooHahaSSSSmSa...abna....",  // 15
  ".....aanaaoHhaaasaSSSa....abna....",  // 16
  ".....abNnaHHhaaassaaa.....aNna....",  // 17
  ".....abNnaHHhaaassSaaa....aNna....",  // 18
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 19
  ".....aNNnaaavvvvFaFFFfffa.cabna...",  // 20
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 21
  "......aaavvvFFvfFgFFFffffacaNna...",  // 22
  "......avaaaaFfFFfFFffffffac.abna..",  // 23
  "......aavFFfaafffaaaFffaaac.abna..",  // 24
  "......aavFFfavaaaFFFaaaaFFc.abna..",  // 25
  "......avvFfaavvvNFFFffaffFaaaNna..",  // 26
  "......avFFfaavvFFnFFffaaffabaNna..",  // 27
  "......aFFFfaFaFfFFnFffa.afaNaaaa..",  // 28
  ".....avaaaaaFafFfFfnffa..aaakSsa..",  // 29
  ".....avabbNnaaaaaaaaaaa...aaSSsa..",  // 30
  ".....avFabNNnabbGGNNnna...casssa..",  // 31
  ".....aFffabNnaNNGgNNnna...c.aaaa..",  // 32
  "....avFffaNaaaaaaaaaaafa..c.aNna..",  // 33
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 34
  "....avFfffaSSsavFfFFFFffa.c.abna..",  // 35
  "....avFfffasssaFffFfffffa.c.aNna..",  // 36
  "....aFFfFfaaaaFFffFfffffa.c.aNna..",  // 37
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 38
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 39
  ".....affFfabbNnnaabbNna...caNna...",  // 40
  "......afFfabbNna..aNnna...caNna...",  // 41
  ".......affabbNna..annna...aNna....",  // 42
  "........aaabnNna..aNnna...aNna....",  // 43
  "...........aNnna..aNnna...aNna....",  // 44
  "...........aNnna..aaaaa..aaNna....",  // 45
  "...........aaaaa.abNNNa..aNna.....",  // 46
  "..........abbNNa..annna..aNna.....",  // 47
  "...........annna..abNna..aNna.....",  // 48
  "...........abNna..abNna..ana......",  // 49
  "...........abNna..aNnna...na......",  // 50
  "...........aNnna..aNnna...a.......",  // 51
  "...........aNnna..aNNNna..........",  // 52
  "..........aNNNNna.annnnna.........",  // 53
  "..........annnnnna.aaaaa..........",  // 54
  "...........aaaaaa.................",  // 55
];
// frame 1: far knee comes up
const W1 = [
  "..................................",  // 0
  ".........a........................",  // 1
  "........aRa.......................",  // 2
  "........arRa...aaa................",  // 3
  ".........aRCaaavvFa...............",  // 4
  "..........acaCavvFfaa.............",  // 5
  ".............avvFFFffa............",  // 6
  ".............aFGFFFfffaa..........",  // 7
  "............afvvvvvFFfffa.a.......",  // 8
  "........a...aaaafffffffffaNa......",  // 9
  ".....a.aRa.aHHHaaFFFFFaaaaNa......",  // 10
  "....aRaaCa.aoohassaasasa.aana.....",  // 11
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 12
  ".....acacaaHHHhakSSSSsa..aNna.....",  // 13
  ".....acacaooHahaSSSSmSa...abna....",  // 14
  ".....aanaaoHhaaasaSSSa....abna....",  // 15
  ".....abNnaHHhaaassaaa.....aNna....",  // 16
  ".....abNnaHHhaaassSaaa....aNna....",  // 17
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFaFFFfffa.cabna...",  // 19
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 20
  "......aaavvvFFvfFgFFFffffacaNna...",  // 21
  "......avaaaaFfFFfFFffffffac.abna..",  // 22
  "......aavFFfaafffaaaFffaaac.abna..",  // 23
  "......aavFFfavaaaFFFaaaaFFc.abna..",  // 24
  "......avvFfaavvvNFFFffaffFaaaNna..",  // 25
  "......avFFfaavvFFnFFffaaffabaNna..",  // 26
  "......aFFFfaFaFfFFnFffa.afaNaaaa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaakSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...aaSSsa..",  // 29
  ".....avFabNNnabbGGNNnna...casssa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aaaa..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.aNna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.abna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.c.aNna..",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...caNna...",  // 40
  ".......affabbNna..annna...aNna....",  // 41
  "........aaabbNna..aNnna...aNna....",  // 42
  "..........abnNna.abbNna...aNna....",  // 43
  "...........aNnna..aaaaa..aaNna....",  // 44
  "...........aNnna.abNNNa..aNna.....",  // 45
  "...........aaaaa..annna..aNna.....",  // 46
  "..........abbNNa..abNna..aNna.....",  // 47
  "...........annna..abNna..ana......",  // 48
  "...........abNna..aNnna...na......",  // 49
  "...........abNna..aNnna...a.......",  // 50
  "...........aNnna..aNNna...........",  // 51
  "...........aNnna..annnna..........",  // 52
  "...........aNNNna..aaaa...........",  // 53
  "...........annnnna................",  // 54
  "............aaaaa.................",  // 55
];
// frame 2: passing, far knee highest
const W2 = [
  "..................................",  // 0
  ".........a........................",  // 1
  "........aRa.......................",  // 2
  "........arRa...aaa................",  // 3
  ".........aRCaaavvFa...............",  // 4
  "..........acaCavvFfaa.............",  // 5
  ".............avvFFFffa............",  // 6
  ".............aFGFFFfffaa..........",  // 7
  "............afvvvvvFFfffa.a.......",  // 8
  "........a...aaaafffffffffaNa......",  // 9
  ".....a.aRa.aHHHaaFFFFFaaaaNa......",  // 10
  "....aRaaCa.aoohassaasasa.aana.....",  // 11
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 12
  ".....acacaaHHHhakSSSSsa..aNna.....",  // 13
  ".....acacaooHahaSSSSmSa...abna....",  // 14
  ".....aanaaoHhaaasaSSSa....abna....",  // 15
  ".....abNnaHHhaaassaaa.....aNna....",  // 16
  ".....abNnaHHhaaassSaaa....aNna....",  // 17
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFaFFFfffa.cabna...",  // 19
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 20
  "......aaavvvFFvfFgFFFffffacaNna...",  // 21
  "......avaaaaFfFFfFFffffffac.abna..",  // 22
  "......aavFFfaafffaaaFffaaac.abna..",  // 23
  "......aavFFfavaaaFFFaaaaFFc.abna..",  // 24
  "......avvFfaavvvNFFFffaffFaaaNna..",  // 25
  "......avFFfaavvFFnFFffaaffabaNna..",  // 26
  "......aFFFfaFaFfFFnFffa.afaNaaaa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaakSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...aaSSsa..",  // 29
  ".....avFabNNnabbGGNNnna...casssa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aaaa..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.aNna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.abna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.c.aNna..",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...caNna...",  // 40
  ".......affabbNna..aNnna...aNna....",  // 41
  "........aaabbNna.abbNna...aNna....",  // 42
  "..........abnNna..aaaaa...aNna....",  // 43
  "...........aNnna.abNNNa..aaNna....",  // 44
  "...........aNnna..annna..aNna.....",  // 45
  "...........aaaaa..abNna..aNna.....",  // 46
  "..........abbNNa..abNna..aNna.....",  // 47
  "...........annna..aNnna..ana......",  // 48
  "...........abNna..aNnna...na......",  // 49
  "...........abNna..aNNna...a.......",  // 50
  "...........aNnna..annnna..........",  // 51
  "...........aNnna...aaaa...........",  // 52
  "...........aNNNna.................",  // 53
  "...........annnnna................",  // 54
  "............aaaaa.................",  // 55
];
// frame 3: far foot coming down
const W3 = [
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
  "....avFfffabNnavvFFFFFfa..c.abna..",  // 33
  "....avFfffakSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffaSSsaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfasssaFffFfffffa.caNna...",  // 36
  "....aFFfFfaaaaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affabbNna..aNnna...aNna....",  // 41
  "........aaabbNna..annna...aNna....",  // 42
  "..........abnNna..aNnna...aNna....",  // 43
  "...........aNnna..aNnna..aNna.....",  // 44
  "...........aNnna..aaaaa..aNna.....",  // 45
  "...........aaaaa.abNNNa..aNna.....",  // 46
  "..........abbNNa..annna..ana......",  // 47
  "...........annna..abNna..ana......",  // 48
  "...........abNna..abNna...a.......",  // 49
  "...........abNna..aNnna...........",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNnna..aNNNna..........",  // 52
  "...........aNNNna.annnnna.........",  // 53
  "...........annnnna.aaaaa..........",  // 54
  "............aaaaa.................",  // 55
];
// frame 4: contact, far foot forward (bob down)
const W4 = [
  "..................................",  // 0
  "..................................",  // 1
  "..........a.......................",  // 2
  ".........aRa......................",  // 3
  ".........arRa..aaa................",  // 4
  "..........aRCaavvFa...............",  // 5
  "...........acCavvFfaa.............",  // 6
  ".............avvFFFffa............",  // 7
  ".............aFGFFFfffaa..a.......",  // 8
  "............afvvvvvFFfffaaNa......",  // 9
  "........a...aaaafffffffffaNa......",  // 10
  ".....a.aRa.aHHHaaFFFFFaaaaana.....",  // 11
  "....aRaaCa.aoohassaasasa.aNna.....",  // 12
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 13
  ".....acacaaHHHhakSSSSsa...abna....",  // 14
  ".....acacaooHahaSSSSmSa...abna....",  // 15
  ".....aanaaoHhaaasaSSSa....aNna....",  // 16
  ".....abNnaHHhaaassaaa.....aNna....",  // 17
  ".....abNnaHHhaaassSaaa....cabna...",  // 18
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 19
  ".....aNNnaaavvvvFaFFFfffa.caNna...",  // 20
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 21
  "......aaavvvFFvfFgFFFffffac.abna..",  // 22
  "......avaaaaFfFFfFFffffffac.abna..",  // 23
  "......aavFFfaafffaaaFffaaac.abna..",  // 24
  "......aavFFfavaaaFFFaaaaFFaaaNna..",  // 25
  "......avvFfaavvvNFFFffaffFabaNna..",  // 26
  "......avFFfaavvFFnFFffaaffaNaaaa..",  // 27
  "......aFFFfaFaFfFFnFffa.afaakSsa..",  // 28
  ".....avaaaaaFafFfFfnffa..aaaSSsa..",  // 29
  ".....avabbNnaaaaaaaaaaa...casssa..",  // 30
  ".....avFabNNnabbGGNNnna...c.aaaa..",  // 31
  ".....aFffabNnaNNGgNNnna...c.aNna..",  // 32
  "....avFffaNaaaaaaaaaaafa..c.abna..",  // 33
  "....avFfffabNnavvFFFFFfa..c.abna..",  // 34
  "....avFfffakSsavFfFFFFffa.c.aNna..",  // 35
  "....avFfffaSSsaFffFfffffa.c.aNna..",  // 36
  "....aFFfFfasssaFffFfffffa.caNna...",  // 37
  "....aFFfFfaaaaaFffaaffffa.caNna...",  // 38
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 39
  ".....affFfabbNnnaabbNna...caNna...",  // 40
  "......afFfabbNna..abNna...aNna....",  // 41
  ".......affabnNna..aNnna...aNna....",  // 42
  "........aaaaNnna..annna...aNna....",  // 43
  "...........aNnna..aNnna...aNna....",  // 44
  "...........aaaaa..aNnna..aNna.....",  // 45
  "..........abbNNa..aaaaa..aNna.....",  // 46
  "...........annna.abNNNa..aNna.....",  // 47
  "...........abNna..annna..ana......",  // 48
  "...........abNna..abNna..ana......",  // 49
  "...........aNnna..abNna...a.......",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNNNna.aNnna...........",  // 52
  "...........annnnnaaNNNNna.........",  // 53
  "............aaaaa.annnnnna........",  // 54
  "...................aaaaaa.........",  // 55
];
// frame 5: near knee comes up
const W5 = [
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
  "....avFfffabNnavvFFFFFfa..c.abna..",  // 33
  "....avFfffakSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffaSSsaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfasssaFffFfffffa.caNna...",  // 36
  "....aFFfFfaaaaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affabnNna..abNna...aNna....",  // 41
  "........aaaaNnna..aNnna...aNna....",  // 42
  "..........abbNna..annna...aNna....",  // 43
  "...........aaaaa..aNnna..aNna.....",  // 44
  "..........abbNNa..aNnna..aNna.....",  // 45
  "...........annna..aaaaa..aNna.....",  // 46
  "...........abNna.abNNNa..ana......",  // 47
  "...........abNna..annna..ana......",  // 48
  "...........aNnna..abNna...a.......",  // 49
  "...........aNnna..abNna...........",  // 50
  "...........aNNna..aNnna...........",  // 51
  "...........annnna.aNnna...........",  // 52
  "............aaaa..aNNNna..........",  // 53
  "..................annnnna.........",  // 54
  "...................aaaaa..........",  // 55
];
// frame 6: passing, near knee highest
const W6 = [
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
  "....avFfffabNnavvFFFFFfa..c.abna..",  // 33
  "....avFfffakSsavFfFFFFffa.c.aNna..",  // 34
  "....avFfffaSSsaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfasssaFffFfffffa.caNna...",  // 36
  "....aFFfFfaaaaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...aNna....",  // 40
  ".......affaaNnna..abNna...aNna....",  // 41
  "........aaabbNna..aNnna...aNna....",  // 42
  "...........aaaaa..annna...aNna....",  // 43
  "..........abbNNa..aNnna..aNna.....",  // 44
  "...........annna..aNnna..aNna.....",  // 45
  "...........abNna..aaaaa..aNna.....",  // 46
  "...........abNna.abNNNa..ana......",  // 47
  "...........aNnna..annna..ana......",  // 48
  "...........aNnna..abNna...a.......",  // 49
  "...........aNNna..abNna...........",  // 50
  "...........annnna.aNnna...........",  // 51
  "............aaaa..aNnna...........",  // 52
  "..................aNNNna..........",  // 53
  "..................annnnna.........",  // 54
  "...................aaaaa..........",  // 55
];
// frame 7: near foot coming down
const W7 = [
  "..................................",  // 0
  "..........a.......................",  // 1
  ".........aRa......................",  // 2
  ".........arRa..aaa................",  // 3
  "..........aRCaavvFa...............",  // 4
  "...........acCavvFfaa.............",  // 5
  ".............avvFFFffa............",  // 6
  ".............aFGFFFfffaa..........",  // 7
  "............afvvvvvFFfffa.a.......",  // 8
  "........a...aaaafffffffffaNa......",  // 9
  ".....a.aRa.aHHHaaFFFFFaaaaNa......",  // 10
  "....aRaaCa.aoohassaasasa.aana.....",  // 11
  "....aCCaCaaooHhakkCiSiSa.aNna.....",  // 12
  ".....acacaaHHHhakSSSSsa..aNna.....",  // 13
  ".....acacaooHahaSSSSmSa...abna....",  // 14
  ".....aanaaoHhaaasaSSSa....abna....",  // 15
  ".....abNnaHHhaaassaaa.....aNna....",  // 16
  ".....abNnaHHhaaassSaaa....aNna....",  // 17
  ".....abNnaHhaFFFaSaFFFaa..cabna...",  // 18
  ".....aNNnaaavvvvFaFFFfffa.cabna...",  // 19
  ".....annnavvvvFFFGFFFFfffacaNna...",  // 20
  "......aaavvvFFvfFgFFFffffacaNna...",  // 21
  "......avaaaaFfFFfFFffffffac.abna..",  // 22
  "......aavFFfaafffaaaFffaaac.abna..",  // 23
  "......aavFFfavaaaFFFaaaaFFc.abna..",  // 24
  "......avvFfaavvvNFFFffaffFaaaNna..",  // 25
  "......avFFfaavvFFnFFffaaffabaNna..",  // 26
  "......aFFFfaFaFfFFnFffa.afaNaaaa..",  // 27
  ".....avaaaaaFafFfFfnffa..aaakSsa..",  // 28
  ".....avabbNnaaaaaaaaaaa...aaSSsa..",  // 29
  ".....avFabNNnabbGGNNnna...casssa..",  // 30
  ".....aFffabNnaNNGgNNnna...c.aaaa..",  // 31
  "....avFffaNaaaaaaaaaaafa..c.aNna..",  // 32
  "....avFfffakSsavvFFFFFfa..c.abna..",  // 33
  "....avFfffaSSsavFfFFFFffa.c.abna..",  // 34
  "....avFfffasssaFffFfffffa.c.aNna..",  // 35
  "....aFFfFfaaaaFFffFfffffa.c.aNna..",  // 36
  "....aFFfFfaFfaaFffaaffffa.caNna...",  // 37
  ".....aFfFfaaaNnafabNaafa..caNna...",  // 38
  ".....affFfabbNnnaabbbna...caNna...",  // 39
  "......afFfabbNnnaabbNna...caNna...",  // 40
  ".......affabbNna..abNna...aNna....",  // 41
  "........aaabnNna..aNnna...aNna....",  // 42
  "...........aNnna..annna...aNna....",  // 43
  "...........aNnna..aNnna..aaNna....",  // 44
  "...........aaaaa..aNnna..aNna.....",  // 45
  "..........abbNNa..aaaaa..aNna.....",  // 46
  "...........annna.abNNNa..aNna.....",  // 47
  "...........abNna..annna..ana......",  // 48
  "...........abNna..abNna...na......",  // 49
  "...........aNnna..abNna...a.......",  // 50
  "...........aNnna..aNnna...........",  // 51
  "...........aNNNna.aNnna...........",  // 52
  "...........annnnnaaNNNna..........",  // 53
  "............aaaaa.annnnna.........",  // 54
  "...................aaaaa..........",  // 55
];

export const CLIPS = {
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
// hero-style-render.mjs reads CLIPS.idle for its size and its 2x / 1x rows: the same walk.
CLIPS.idle = CLIPS.walk;
