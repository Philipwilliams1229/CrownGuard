// Hero style round 22, step A2 (art/briefs/hero-style.md, "# Round 22"): WREN in true PROFILE facing screen-RIGHT, on
// the picked figure hero-new-wren-eyes-2.js (same LEGEND, letter for letter; same height and head size). A 40 x 56 grid.
// The hunting cap and its red-tipped feather, the auburn ponytail, the quiver on her back with red fletchings over the
// shoulder, the green mantle with its gold clasp, the belt with its gold buckle, the green skirt, leather trousers and
// boots. The longbow stays in her FAR fist (her left hand, as in the pick), upright, its top tilted forward; the far arm
// and far leg are one tone darker. One eye by the eye recipe (navy lash over a cream glint and a green iris), a nose bump,
// a rose mouth pixel. CLIPS.stand (1 frame) and CLIPS.walk (8 frames, 800 ms: contact, down, passing, up, twice; arms
// counter-swing, 1 px bob on the down frames, ponytail and quiver trail a frame behind).
// Written by scratchpad/wren_side/gen.py (+ emit.py).
export const NAME = "Wren in profile, facing right";
export const NOTE = "Side view: stand and an 8-frame walk; the bow stays in her far fist, the far limbs a tone darker.";


export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // forest green (cap, mantle, tunic, cloak): dark, body, light
  f: "#30624a", F: "#4e8f58", v: "#8ab86c",
  // leather and wood (belt, bracers, boots, trousers, quiver, bow): dark, body, light
  n: "#4b434b", N: "#936e57", b: "#b98c68",
  // skin: dark, body, light
  s: "#9a6b62", S: "#c9977e", k: "#dcb18f",
  // auburn hair: dark, body, light
  h: "#6e2a24", H: "#a44a2e", o: "#cc7240",
  // feather and fletching cream: dark, body; their red tips: dark, body
  c: "#8f8a8c", C: "#c4bda9", r: "#6e1a28", R: "#a82c3a",
  // gold: dark, body
  g: "#9c7426", G: "#d8ac40",
  // mouth: a muted rose
  m: "#a85a56",
  // the eye: a green iris (its glint is the feather cream, C)
  i: "#4a9e62",
};


const S0 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaa............",  // 8
  "...........aaaaaafffffffffffa...........",  // 9
  "..........aHHHHaaFFFFFFFaaaa............",  // 10
  ".........aooHhhassssaasa.cbna...........",  // 11
  ".........aoHHhhakSSSCiSSaabna...........",  // 12
  "........aoHHHhhakSSSSSSSSabna...........",  // 13
  "........aHHHhhaakSSSSSSsaabna...........",  // 14
  "........aHHhhaa.asSSSSSmaabna...........",  // 15
  ".........aHhha..assSSSSac.abna..........",  // 16
  ".........aHhha...asSaaa.c.abna..........",  // 17
  "........aaHhaaaaaasSaaa.c.abna..........",  // 18
  ".......acaHhavaaaFaSaFFa..abna..........",  // 19
  ".......acaHavavFfaFaFFFfa.abna..........",  // 20
  "......aRCaaavavFfaFGFFFfaaabna..........",  // 21
  "......aCCaNaaavvffagFFffaaabna..........",  // 22
  ".......acaNNavavffaFFFffaaabna..........",  // 23
  ".......aNaNNavavvfaFFfffanabna..........",  // 24
  "........aNnnaFavvaaafffaNnana...........",  // 25
  "........abNnaFFaabNafffaNnana...........",  // 26
  "........abNnaaFaabnaafaaaaaaa...........",  // 27
  "........aNNnaaaaabnaaaFaSssaa...........",  // 28
  "........aNnnabbNabnanaaasssaa...........",  // 29
  ".........annabNabbnaGGnasssaa...........",  // 30
  ".........aNnaaaabbnaaaaaaaana...........",  // 31
  ".........aNnavvaaaaaFfffaabna...........",  // 32
  ".........aaaavFakSsaFffffana............",  // 33
  "...........avFFaSSsaFffffana............",  // 34
  "...........avFFasssaFfffffaa............",  // 35
  "..........avFFFfaaaFFffffffa............",  // 36
  "..........aFFFffFFFffffaffffa...........",  // 37
  "..........aFFfaafffaaa.aaaaa............",  // 38
  "...........aaaNNaaanna.abna.............",  // 39
  ".............aNNabbnna.abna.............",  // 40
  ".............aNNabbnnaabna..............",  // 41
  ".............aNNabbnnaabna..............",  // 42
  ".............anNaNNnnaabna..............",  // 43
  ".............aNNabbnnabna...............",  // 44
  ".............aNaabaanabna...............",  // 45
  ".............aaNaabbabna................",  // 46
  ".............aNNabbnnana................",  // 47
  ".............aNNabbnnaa.................",  // 48
  ".............aNNnabnna..................",  // 49
  ".............aNNnabnna..................",  // 50
  ".............annnaNnna..................",  // 51
  ".............aNNnabbNaa.................",  // 52
  ".............annnaNNNNNa................",  // 53
  ".............annnannnnnna...............",  // 54
  "..............aaaaaaaaaa................",  // 55
];

const W0 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaaa...........",  // 8
  "...........aaaaaafffffffffffaa..........",  // 9
  "..........aHHHHaaFFFFFFFaaaaNa..........",  // 10
  ".........aooHhhassssaasa...cbna.........",  // 11
  ".........aoHHhhakSSSCiSSa.cabna.........",  // 12
  "........aoHHHhhakSSSSSSSSacabna.........",  // 13
  "........aHHHhhaakSSSSSSsa.cabna.........",  // 14
  "........aHHhhaa.asSSSSSma.cabna.........",  // 15
  ".........aHhha..assSSSSa..c.abna........",  // 16
  ".........aHhha...asSaaa...c.abna........",  // 17
  "........aaHhaaaaaasSaaa...c.abna........",  // 18
  ".......acaHhavaaaFaSaFFa.c..abna........",  // 19
  ".......acaHavavFfaFaFFFfac..abna........",  // 20
  "......aRCaaavavFfaFGFFFfac..abna........",  // 21
  "......aCCaNaaavffaFgFFffac..abna........",  // 22
  ".......acaNNavvffaFFFFffaa..abna........",  // 23
  ".......aNaNNavvfaFFFFfffana.abna........",  // 24
  "........aNnnaaffaFFFfffannnabna.........",  // 25
  "........abNaabafaFfffffannnabna.........",  // 26
  "........abNabbnaFfffffaaanaaana.........",  // 27
  "........aNNabnnaaaaaaaFacaSssaa.........",  // 28
  "........aNnabnaNNNNnnaaacasssaa.........",  // 29
  ".........aabbnaNNNNNGGnacasssaa.........",  // 30
  ".........aabnnaaaaaaaaaac.aaana.........",  // 31
  ".........aaaaavFFFFFFfffa..abna.........",  // 32
  ".........akSsaFFFFFFFffffaabna..........",  // 33
  ".........aSSsaFFFFFFFffffaabna..........",  // 34
  ".........asssaFFfFFFFfffffabna..........",  // 35
  "..........aaaFFfFFFFFffffffana..........",  // 36
  "..........aFFFffFFFffffaffffa...........",  // 37
  "..........aFFfaafffaaa.aaaaaa...........",  // 38
  "...........aaaNnaaanna.c.abna...........",  // 39
  "............aNNnabbnnac..abna...........",  // 40
  "...........anNnnnabbnna.abna............",  // 41
  "...........annnnaabbnna.abna............",  // 42
  "..........anNnnnaaNNbNa.abna............",  // 43
  "..........aNanna.aNbbnnabna.............",  // 44
  "..........aaNana..abaaaabna.............",  // 45
  "..........aNnna....abbbana..............",  // 46
  "..........aNnna....abbnana..............",  // 47
  ".........aNNnna....abbnna...............",  // 48
  ".........aNNnna.....abnna...............",  // 49
  ".........aNnna......abbna...............",  // 50
  ".........anNna......abNnnaa.............",  // 51
  "........annnna.......abbNaNa............",  // 52
  ".........annna.......aNNNNnna...........",  // 53
  "..........annna......annnnaa............",  // 54
  "...........aana.......aaaa..............",  // 55
];

const W1 = [
  "........................................",  // 0
  "........................................",  // 1
  "..........a.............................",  // 2
  ".........aRa............................",  // 3
  ".........arRa...aaaa....................",  // 4
  "..........aRCa.avvFFaa..................",  // 5
  "...........acCavvvFFFfaa................",  // 6
  "............aCavvFFFFfffaa..............",  // 7
  "............aaFGFFFFFfffffa.............",  // 8
  "...........afvvvvvvFFFffffaa............",  // 9
  "...........aaaaaafffffffffffa...........",  // 10
  "..........aHHHHaaFFFFFFFaaaaa...........",  // 11
  ".........aooHhhassssaasa..cbna..........",  // 12
  ".........aoHHhhakSSSCiSSacabna..........",  // 13
  "........aoHHHhhakSSSSSSSSaabna..........",  // 14
  "........aHHHhhaakSSSSSSsacabna..........",  // 15
  "........aHHhhaa.asSSSSSmacabna..........",  // 16
  ".........aHhha..assSSSSa.c.abna.........",  // 17
  ".........aHhha...asSaaa..c.abna.........",  // 18
  "........aaHhaaaaaasSaaa..c.abna.........",  // 19
  ".......acaHhavaaaFaSaFFac..abna.........",  // 20
  ".......acaHavavFfaFaFFFfa..abna.........",  // 21
  "......aRCaaavavFfaFGFFFfa..abna.........",  // 22
  "......aCCaNaaavffaFgFFffaa.abna.........",  // 23
  ".......acaNNaavffaFFFFffaa.abna.........",  // 24
  ".......aNaNNaavffaFFFfffanaabna.........",  // 25
  "........aNnnavvffaFFfffaNnnana..........",  // 26
  "........abNnaFaafafffffaNNnana..........",  // 27
  "........abNnaabnafffffaaaaaaaa..........",  // 28
  "........aNNnabbnaaaaaaFaaSssaa..........",  // 29
  "........aNnnabnnaNNnnaaaasssaa..........",  // 30
  ".........anabbnaNNNNGGnaasssaa..........",  // 31
  ".........aNabnnaaaaaaaaa.aaana..........",  // 32
  ".........aNaaaaFFFFFFfffa.abna..........",  // 33
  ".........aakSsaFFFFFFffffabna...........",  // 34
  "..........aSSsaFFFFFFffffabna...........",  // 35
  "..........asssaFfFFFFfffffana...........",  // 36
  "..........aaaaFfFFFFFffffffaa...........",  // 37
  "..........aFFFffFFFffffaffffa...........",  // 38
  "..........aFFfaafffaaacaaaaa............",  // 39
  "........aanaaanaaaana.c.abna............",  // 40
  ".......anNnnnnnabbnnac..abna............",  // 41
  ".......aNNaannaabbnnac.abna.............",  // 42
  ".......anaNNaa.abbnnac.abna.............",  // 43
  "........aNNna..aNNnnac.abna.............",  // 44
  "........aNNnna.abbnnacabna..............",  // 45
  ".........aNnna.abbaaacabna..............",  // 46
  ".........aNNna.aNabbacbna...............",  // 47
  ".........aNNnna.aabnnabna...............",  // 48
  "..........anNna..abbnnaa................",  // 49
  ".........annnna...abnna.................",  // 50
  "..........annnna..abNnna................",  // 51
  "...........aanna...abbNaa...............",  // 52
  ".............ana...aNNNNNa..............",  // 53
  "..............a....annnnnna.............",  // 54
  "....................aaaaaa..............",  // 55
];

const W2 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaa............",  // 8
  "...........aaaaaafffffffffffa...........",  // 9
  "..........aHHHHaaFFFFFFFaaaa............",  // 10
  ".........aooHhhassssaasa.cbna...........",  // 11
  ".........aoHHhhakSSSCiSSaabna...........",  // 12
  "........aoHHHhhakSSSSSSSSabna...........",  // 13
  ".......aHHH.hhaakSSSSSSsaabna...........",  // 14
  ".......aHHh.haa.asSSSSSmaabna...........",  // 15
  "........aHh.ha..assSSSSac.abna..........",  // 16
  "........aHh.ha...asSaaa.c.abna..........",  // 17
  ".......aaHh.aaaaaasSaaa.c.abna..........",  // 18
  "......acaHh.avaaaFaSaFFa..abna..........",  // 19
  "......acaHa.vavFfaFaFFFfa.abna..........",  // 20
  ".....aRCaaa.vavFfaFGFFFfaaabna..........",  // 21
  ".....aCCaNa.aavvfaFgFFffaaabna..........",  // 22
  "......acaNN.aavvfaFFFFffaaabna..........",  // 23
  "......aNaNN.aavvfaFFFfffanabna..........",  // 24
  ".......aNnn.aavvfaFFfffaNnana...........",  // 25
  ".......abNn.aaFaaafffffaNnana...........",  // 26
  ".......abNn.aaabnaffffaaaaaaa...........",  // 27
  ".......aNNn.aabbnaaaaaFaSssaa...........",  // 28
  ".......aNnn.aabbnaNnnaaasssaa...........",  // 29
  "........ann.aabbnaNNGGnasssaa...........",  // 30
  "........aNn.aabbnaaaaaaaaaana...........",  // 31
  ".........aNnaabbnaFFFfffaabna...........",  // 32
  ".........aaaaaaaaaFFFffffana............",  // 33
  "...........avakSsaFFFffffana............",  // 34
  "...........avaSSsaFFFfffffaa............",  // 35
  "..........avFasssaFFFffffffa............",  // 36
  "..........aFFFaaaFFffffaffffa...........",  // 37
  "..........aFFfaafffaaa.aaaaa............",  // 38
  "...........aaaNaaaanac.abna.............",  // 39
  "..........anNNnabbnna..abna.............",  // 40
  ".........annnnnabbnna.abna..............",  // 41
  ".........aNnnanabbnna.abna..............",  // 42
  "........anNnaNaaNNnna.abna..............",  // 43
  ".........anaNnnaNbNnaabna...............",  // 44
  "..........aannnaNaanaabna...............",  // 45
  "...........annnnabbaabna................",  // 46
  "............annnabNnabna................",  // 47
  ".............anNabnnaNa.................",  // 48
  "..............anabnnaa..................",  // 49
  "..............anabnna...................",  // 50
  "...............aaNnnaa..................",  // 51
  "................abbNaa..................",  // 52
  "................aNNNNNa.................",  // 53
  "................annnnnna................",  // 54
  ".................aaaaaa.................",  // 55
];

const W3 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaa............",  // 8
  "...........aaaaaafffffffffffa...........",  // 9
  "..........aHHHHaaFFFFFFFaaaa............",  // 10
  ".........aooHhhassssaasacbna............",  // 11
  ".........aoHHhhakSSSCiSSabna............",  // 12
  "........aoHHHhhakSSSSSSSSana............",  // 13
  ".......aHHH.hhaakSSSSSSsabna............",  // 14
  ".......aHHh.haa.asSSSSSmabna............",  // 15
  "........aHh.ha..assSSSSa.abna...........",  // 16
  "........aHh.ha...asSaaac.abna...........",  // 17
  ".......aaHh.aaaaaasSaaac.abna...........",  // 18
  "......acaHh.avaaaFaSaFFa.abna...........",  // 19
  "......acaHa.vavFfaFaFFFfaabna...........",  // 20
  ".....aRCaaa.vavFfaFGFFFfaabna...........",  // 21
  ".....aCCaNa.aavvffagFFffaaana...........",  // 22
  "......acaNN.avavffaFFFffaabna...........",  // 23
  "......aNaNN.avavvfaFFfffaabna...........",  // 24
  ".......aNnn.aFavvaaafffanana............",  // 25
  ".......abNn.aFFaabNafffanana............",  // 26
  ".......abNn.aaFaabnaafaaaana............",  // 27
  ".......aNNn.aaaaabnaaaFassaa............",  // 28
  ".......aNnn.abbNabnanaaassaa............",  // 29
  "........ann.abNNabnnaGnassaa............",  // 30
  "........aNn.aaaaabnnaaaaaana............",  // 31
  ".........aNnavvFaaaaafffabna............",  // 32
  ".........aaaavFFakSsaffffaa.............",  // 33
  "...........avFFFaSSsaffffaa.............",  // 34
  "...........avFFFasssafffffa.............",  // 35
  "..........avFFFfFaaaFffffffa............",  // 36
  "..........aFFFffFFFffffaffffa...........",  // 37
  "..........aFFfaafffaaaaaaaaa............",  // 38
  "...........aaaNaaaana.abna..............",  // 39
  ".............aNabbnna.abna..............",  // 40
  ".............aabbbnnaabna...............",  // 41
  ".............aaNNnna.abna...............",  // 42
  ".............aaNbNna.abna...............",  // 43
  ".............aabbnnaabna................",  // 44
  ".............aaaaanaabna................",  // 45
  ".............aabbbaabna.................",  // 46
  "..............abnnanana.................",  // 47
  "..............abnnanna..................",  // 48
  ".............abbnnannna.................",  // 49
  ".............abbnanNNnaa................",  // 50
  ".............aNNnaannnnna...............",  // 51
  ".............abbNaannnnnna..............",  // 52
  ".............aNNNNaaaaaaa...............",  // 53
  ".............annnnNa....................",  // 54
  "..............aaaana....................",  // 55
];

const W4 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaa............",  // 8
  "...........aaaaaafffffffffffa...........",  // 9
  "..........aHHHHaaFFFFFFFaaaa............",  // 10
  ".........aooHhhassssaasana..............",  // 11
  ".........aoHHhhakSSSCiSSaa..............",  // 12
  "........aoHHHhhakSSSSSSSSa..............",  // 13
  "........aHHHhhaakSSSSSSsaa..............",  // 14
  "........aHHhhaa.asSSSSSmaa..............",  // 15
  ".........aHhha..assSSSSabna.............",  // 16
  ".........aHhha...asSaaaabna.............",  // 17
  "........aaHhaaaaaasSaaaabna.............",  // 18
  ".......acaHhavaaaFaSaFFabna.............",  // 19
  ".......acaHavavFfaFaFFFfana.............",  // 20
  "......aRCaaavavFffaGFFFfaaa.............",  // 21
  "......aCCaNaaaFFffagFFffaaa.............",  // 22
  ".......acaNNavaFFffaFFffaaa.............",  // 23
  ".......aNaNNavFaFFfaafffaaa.............",  // 24
  "........aNnnaFFFaFabaafana..............",  // 25
  "........abNnaFFFaabbnafana..............",  // 26
  "........abNnaaFFFabbnaaaaa..............",  // 27
  "........aNNnaaaaaaabnaFaaa..............",  // 28
  "........aNnnabbNNNabnaaaaa..............",  // 29
  ".........annabNNNNabnanaaa..............",  // 30
  ".........aNnaaaaaaaaaaaana..............",  // 31
  ".........aNnavvFFFakSsafaa..............",  // 32
  ".........aaaavFFFFaSSsaffa..............",  // 33
  "...........avFFFFFasssaffa..............",  // 34
  "...........avFFFfFFaaaffffa.............",  // 35
  "..........avFFFfFFFFFffffffa............",  // 36
  "..........aFFFffFFFffffaffffa...........",  // 37
  "..........aFFfaafffaaanaaaaa............",  // 38
  "...........aaaabaaanabna................",  // 39
  "..............abbnnaabna................",  // 40
  ".............aNbnnnaana.................",  // 41
  ".............aNNnnanana.................",  // 42
  "............aNbNnnanana.................",  // 43
  "............abannaNnna..................",  // 44
  "............aabanaaaaa..................",  // 45
  "............abNnaaNNNa..................",  // 46
  "............abnnaaNNna..................",  // 47
  "...........abbnnaaNNnna.................",  // 48
  "...........abbnnaNaNnna.................",  // 49
  "...........abNna.aaNNna.................",  // 50
  "...........aNbna..aNnnnaa...............",  // 51
  "..........anNNNa...aNNnana..............",  // 52
  "...........annNa...annnnnna.............",  // 53
  "............annNa..annnnaa..............",  // 54
  ".............aana...aaaa................",  // 55
];

const W5 = [
  "........................................",  // 0
  "........................................",  // 1
  "..........a.............................",  // 2
  ".........aRa............................",  // 3
  ".........arRa...aaaa....................",  // 4
  "..........aRCa.avvFFaa..................",  // 5
  "...........acCavvvFFFfaa................",  // 6
  "............aCavvFFFFfffaa..............",  // 7
  "............aaFGFFFFFfffffa.............",  // 8
  "...........afvvvvvvFFFffffaa............",  // 9
  "...........aaaaaafffffffffffa...........",  // 10
  "..........aHHHHaaFFFFFFFaaaa............",  // 11
  ".........aooHhhassssaasabna.............",  // 12
  ".........aoHHhhakSSSCiSSana.............",  // 13
  "........aoHHHhhakSSSSSSSSaa.............",  // 14
  "........aHHHhhaakSSSSSSsana.............",  // 15
  "........aHHhhaa.asSSSSSmana.............",  // 16
  ".........aHhha..assSSSSaabna............",  // 17
  ".........aHhha...asSaaa.abna............",  // 18
  "........aaHhaaaaaasSaaa.abna............",  // 19
  ".......acaHhavaaaFaSaFFaabna............",  // 20
  ".......acaHavavFfaFaFFFfabna............",  // 21
  "......aRCaaavavFfaFGFFFfaana............",  // 22
  "......aCCaNaaavvffagFFffaaaa............",  // 23
  ".......acaNNavavffaFFFffaana............",  // 24
  ".......aNaNNavavvfaFFfffaana............",  // 25
  "........aNnnaFavvaaafffanaa.............",  // 26
  "........abNnaFFaabNafffanaa.............",  // 27
  "........abNnaaFabbnaffaaaaa.............",  // 28
  "........aNNnaaaaabnaaaFasaa.............",  // 29
  "........aNnnabbNabnnaaaasaa.............",  // 30
  ".........annabNNabbnaGnasaa.............",  // 31
  ".........aNnaaaaaabnaaaaana.............",  // 32
  ".........aNnavvFFaaaaaffana.............",  // 33
  ".........aaaavFFFakSsafffa..............",  // 34
  "...........avFFFFaSSsafffa..............",  // 35
  "...........avFFFfasssaffffa.............",  // 36
  "..........avFFFfFFaaaffffffa............",  // 37
  "..........aFFFffFFFffffaffffa...........",  // 38
  "..........aFFfaafffaaabaaaaa............",  // 39
  "..........aaaabnaaaa.abna...............",  // 40
  ".........aNbNNnnnaa..abna...............",  // 41
  ".........abbaannana.abna................",  // 42
  ".........aNabbaanna.abna................",  // 43
  "..........abbnannna.abna................",  // 44
  "..........abbnnannaabna.................",  // 45
  "...........abnnaaaaabna.................",  // 46
  "...........abbnaNNabna..................",  // 47
  "...........abbnnannana..................",  // 48
  "............aNbnaNnna...................",  // 49
  "...........anNNNaNnna...................",  // 50
  "............annNNannna..................",  // 51
  ".............aannaNNnaa.................",  // 52
  "...............anannnnna................",  // 53
  "................aannnnnna...............",  // 54
  "..................aaaaaa................",  // 55
];

const W6 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaa............",  // 8
  "...........aaaaaafffffffffffa...........",  // 9
  "..........aHHHHaaFFFFFFFaaaa............",  // 10
  ".........aooHhhassssaasacbna............",  // 11
  ".........aoHHhhakSSSCiSSabna............",  // 12
  "........aoHHHhhakSSSSSSSSana............",  // 13
  ".......aHHH.hhaakSSSSSSsabna............",  // 14
  ".......aHHh.haa.asSSSSSmabna............",  // 15
  "........aHh.ha..assSSSSa.abna...........",  // 16
  "........aHh.ha...asSaaac.abna...........",  // 17
  ".......aaHh.aaaaaasSaaac.abna...........",  // 18
  "......acaHh.avaaaFaSaFFa.abna...........",  // 19
  "......acaHa.vavFfaFaFFFfaabna...........",  // 20
  ".....aRCaaa.vavFfaFGFFFfaabna...........",  // 21
  ".....aCCaNa.aavvfaFgFFffaaana...........",  // 22
  "......acaNN.aavvfaFFFFffaabna...........",  // 23
  "......aNaNN.aavvfaFFFfffanana...........",  // 24
  ".......aNnn.aavvffaFfffannaa............",  // 25
  ".......abNn.aaFaafaffffaNnaa............",  // 26
  ".......abNn.aaabNaafffaaaaaa............",  // 27
  ".......aNNn.aaabnnaaaaFassaa............",  // 28
  ".......aNnn.ababnnannaaassaa............",  // 29
  "........ann.ababnnaNGGnassaa............",  // 30
  "........aNn.aaabnnaaaaaaaana............",  // 31
  ".........aNnavabnnaFFfffabna............",  // 32
  ".........aaaavaaaaaFFffffaa.............",  // 33
  "...........avFakSsaFFffffaa.............",  // 34
  "...........avFaSSsaFFfffffa.............",  // 35
  "..........avFFasssaFFffffffa............",  // 36
  "..........aFFFfaaaFffffaffffa...........",  // 37
  "..........aFFfaafffaaaaaaaaa............",  // 38
  "...........aaabbaaaac.abna..............",  // 39
  "............aNbbnnac..abna..............",  // 40
  "...........aNNNnnnac.abna...............",  // 41
  "...........abNnanaac.abna...............",  // 42
  "..........aNbNabanac.abna...............",  // 43
  "...........aNabNnaacabna................",  // 44
  "............aaNNnnacabna................",  // 45
  ".............aNNNnnabna.................",  // 46
  "..............aNNNnnana.................",  // 47
  "..............aaNbbNaa..................",  // 48
  "..............aNaNNNNa..................",  // 49
  "..............aNannnnna.................",  // 50
  "..............annaaaaana................",  // 51
  "..............aNNnaa..a.................",  // 52
  "..............annnnna...................",  // 53
  "..............annnnnna..................",  // 54
  "...............aaaaaa...................",  // 55
];

const W7 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFfffaa..............",  // 6
  "............aaFGFFFFFfffffa.............",  // 7
  "...........afvvvvvvFFFffffaa............",  // 8
  "...........aaaaaafffffffffffa...........",  // 9
  "..........aHHHHaaFFFFFFFaaaaa...........",  // 10
  ".........aooHhhassssaasa..cbna..........",  // 11
  ".........aoHHhhakSSSCiSSacabna..........",  // 12
  "........aoHHHhhakSSSSSSSSaabna..........",  // 13
  ".......aHHH.hhaakSSSSSSsacabna..........",  // 14
  ".......aHHh.haa.asSSSSSmacabna..........",  // 15
  "........aHh.ha..assSSSSa.c.abna.........",  // 16
  "........aHh.ha...asSaaa..c.abna.........",  // 17
  ".......aaHh.aaaaaasSaaa..c.abna.........",  // 18
  "......acaHh.avaaaFaSaFFac..abna.........",  // 19
  "......acaHa.vavFfaFaFFFfa..abna.........",  // 20
  ".....aRCaaa.vavFfaFGFFFfa..abna.........",  // 21
  ".....aCCaNa.aavvfaFgFFffaa.abna.........",  // 22
  "......acaNN.aavvfaFFFFffaa.abna.........",  // 23
  "......aNaNN.aavvfaFFFfffanaabna.........",  // 24
  ".......aNnn.aavvfaFFfffaNnabna..........",  // 25
  ".......abNn.aaFaaafffffaNnnana..........",  // 26
  ".......abNn.aaabnaffffaaaaaana..........",  // 27
  ".......aNNn.aabbnaaaaaFaaSssaa..........",  // 28
  ".......aNnn.aabnnaNnnaaaasssaa..........",  // 29
  "........ann.abbnaNNNGGnaasssaa..........",  // 30
  "........aNn.abnnaaaaaaaa.aaana..........",  // 31
  ".........aNnaaaaFFFFFfffa.abna..........",  // 32
  ".........aaakSsaFFFFFffffabna...........",  // 33
  "...........aSSsaFFFFFffffabna...........",  // 34
  "...........asssafFFFFfffffana...........",  // 35
  "..........avaaafFFFFFffffffaa...........",  // 36
  "..........aFFFffFFFffffaffffa...........",  // 37
  "..........aFFfaafffaaacaaaaa............",  // 38
  "...........aaaNaaaana.c.abna............",  // 39
  ".............aNabbnnac..abna............",  // 40
  "............aNNabbnnac.abna.............",  // 41
  "............annabbnnac.abna.............",  // 42
  "............anNaNNnnac.abna.............",  // 43
  "............aNNabNnaacabna..............",  // 44
  "............aaaabNabacabna..............",  // 45
  "............aNNaNabNnabna...............",  // 46
  "............aNnnaaNNnnana...............",  // 47
  "............aNnna.aNNnna................",  // 48
  "...........aNNnna.aNNNnna...............",  // 49
  "...........aNNna...aNbbNaa..............",  // 50
  "...........annna....aNNNNNa.............",  // 51
  "...........aNNna....annnnnna............",  // 52
  "...........annnna....aaaaaa.............",  // 53
  "...........annnnna......................",  // 54
  "............aaaana......................",  // 55
];

export const CLIPS = {
  stand: { ms: 1600, frames: [S0] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
  // hero-style-render.mjs draws its 2x / 1x board-size rows from CLIPS.idle: this is the walk again, for that row
  idle: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
