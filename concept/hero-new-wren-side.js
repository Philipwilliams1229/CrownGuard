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
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffa.a............",  // 8
  "...........aaaaaffffffffaaaNa...........",  // 9
  "..........aHHHhaFFFFFFa...aNa...........",  // 10
  ".........aooHhhhasssaasa.cabna..........",  // 11
  "......a.aaoHHhhhakSSCiSSacabna..........",  // 12
  ".....aRaaaHHHhhhakSSSSSSSaabna..........",  // 13
  ".....aCCaaHHhhhhasSSSSsa.c.abna.........",  // 14
  "......acaaHHhhaaasSSSSma.c.abna.........",  // 15
  "......aanaHhha..assSSSa..c.abna.........",  // 16
  "......abNaHhha...asSaaa..c.abna.........",  // 17
  "......abNaHhaaaaaasSaaa..c.abna.........",  // 18
  "......abNaHhavvvFFaSaFFa.c.abna.........",  // 19
  "......abNaHavvvvaaaaFFFfac.abna.........",  // 20
  "......aNNnaavvvavFfaFFFfac.abna.........",  // 21
  "......aNnnaaavvavFfaFFffac.abna.........",  // 22
  "......aNnnaFavvavFFfaFffaa.abna.........",  // 23
  "......annnaFavFFavFFfaffanaabna.........",  // 24
  ".......aaavFaFFFavFFfafannnabna.........",  // 25
  ".........avFaFFFFavFaaaaNnnabna.........",  // 26
  "........avFfaaFFFfaabNaaaNaaana.........",  // 27
  "........avFfaaaaaaabNnaacaSssaa.........",  // 28
  "........avFfabbNNNabNnaacasssaa.........",  // 29
  "........avFfabNNNabNnanacasssaa.........",  // 30
  ".......aFFfFaaaaaabNnaaac.aaana.........",  // 31
  ".......aFFfFavvFFaaaafffa..abna.........",  // 32
  ".......aFFfFavFFakSsaffffa.abna.........",  // 33
  ".......aFFfavFFFaSSsaffffaabna..........",  // 34
  ".......aFFfavFFFasssafffffabna..........",  // 35
  "......aFFfavFFFfFaaaFfffffabna..........",  // 36
  "......aFFfaFFFffFFFFffffffabna..........",  // 37
  "......aFFfafffffffffffffffabna..........",  // 38
  "......affffaaaaaaaaaaaaaaabna...........",  // 39
  ".....afffffffaNnabNna..c.abna...........",  // 40
  "......aaaaaaaaNnabNna..c.abna...........",  // 41
  ".............aNnabNna..c.abna...........",  // 42
  ".............aNnabNna..cabna............",  // 43
  ".............aNnabNna..cabna............",  // 44
  ".............aNaabaaa..cabna............",  // 45
  ".............aaNaabba..cbna.............",  // 46
  ".............aNnnabNa..cbna.............",  // 47
  ".............aNnnabNa..aNa..............",  // 48
  ".............aNnnabNnaaNa...............",  // 49
  ".............aNnnabNna.a................",  // 50
  ".............aNnnabNna..................",  // 51
  ".............aNnnabNNaa.................",  // 52
  ".............annnaNNNNna................",  // 53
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
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffa..a...........",  // 8
  "...........aaaaaffffffffaa.aNa..........",  // 9
  "..........aHHHhaFFFFFFa....aNa..........",  // 10
  ".........aooHhhhasssaasa..cabna.........",  // 11
  "......a.aaoHHhhhakSSCiSSa.cabna.........",  // 12
  ".....aRaaaHHHhhhakSSSSSSSacabna.........",  // 13
  ".....aCCaaHHhhhhasSSSSsa..c.abna........",  // 14
  "......acaaHHhhaaasSSSSma..c.abna........",  // 15
  "......aanaHhha..assSSSa...c.abna........",  // 16
  "......abNaHhha...asSaaa...c.abna........",  // 17
  "......abNaHhaaaaaasSaaa...c.abna........",  // 18
  "......abNaHhavvvFFaSaFFa..c.abna........",  // 19
  "......abNaHavvvvaaaaFFFfa.c.abna........",  // 20
  "......aNNnaavvvavFfaFFFfa.c.abna........",  // 21
  "......aNnnaaavvavFfaFFffa.c.abna........",  // 22
  "......aNnnaFavvavFfaFFffac..abna........",  // 23
  "......annnaFavFavFfaFfffaaa.abna........",  // 24
  ".......aaavFaFFavFfafffannnaabna........",  // 25
  ".........avFaFFavFfanffannnnaana........",  // 26
  "........avFfaaFaaaaaffaaaNnaaaaa........",  // 27
  "........avFfaaaabNnaaaFa.aaSssaa........",  // 28
  "........avFfababNNnanaaa.casssaa........",  // 29
  "........avFfaabNNnaNGGna.casssaa........",  // 30
  ".......aFFfFaabNnaaaaaaa.c.aaana........",  // 31
  ".......aFFfFaaanaFFFFfffac..abna........",  // 32
  ".......aFFfakSsaFFFFFffffa..abna........",  // 33
  ".......aFFfaSSsaFFFFFffffa.abna.........",  // 34
  ".......aFFfasssafFFFFfffffaabna.........",  // 35
  "......aFFfavaaafFFFFFfffffaabna.........",  // 36
  "......aFFfaFFFffFFFFffffffaabna.........",  // 37
  "......aFFfafffffffffffffffaabna.........",  // 38
  "......affffaaaaaaaaaaaaaaaabna..........",  // 39
  ".....afffffaNnnnabNNna..c.abna..........",  // 40
  "......aaaaaNnnna.abNna..c.abna..........",  // 41
  ".........aNnnna..abNna..c.abna..........",  // 42
  ".........aNana...abNNna.cabna...........",  // 43
  ".........aaNaa...aNbNna.cabna...........",  // 44
  ".........aNnna....abaaa.cabna...........",  // 45
  "..........aNna....aabba.cbna............",  // 46
  "..........aNna.....abNa.cbna............",  // 47
  "..........aNnna....abNnaaNa.............",  // 48
  "..........aNnna....abNnaNa..............",  // 49
  "..........aNnna....abNnaa...............",  // 50
  "..........annna.....abNna...............",  // 51
  "...........annna....abNNna..............",  // 52
  "...........annna....aNNNNna.............",  // 53
  "............anna....annnna..............",  // 54
  ".............aa......aaaa...............",  // 55
];

const W1 = [
  "........................................",  // 0
  "........................................",  // 1
  "..........a.............................",  // 2
  ".........aRa............................",  // 3
  ".........arRa...aaaa....................",  // 4
  "..........aRCa.avvFFaa..................",  // 5
  "...........acCavvvFFFfaa................",  // 6
  "............aCavvFFFFffa................",  // 7
  "............aaFGFFFFFffffa..............",  // 8
  "...........afvvvvvvFFFfffa..a...........",  // 9
  "...........aaaaaffffffffaa.aNa..........",  // 10
  "..........aHHHhaFFFFFFa....aNa..........",  // 11
  "......a.aaooHhhhasssaasa..cabna.........",  // 12
  ".....aRaaaoHHhhhakSSCiSSa.cabna.........",  // 13
  ".....aCCaaHHHhhhakSSSSSSSacabna.........",  // 14
  "......acaaHHhhhhasSSSSsa..c.abna........",  // 15
  "......aanaHHhhaaasSSSSma..c.abna........",  // 16
  "......abNaHhha..assSSSa...c.abna........",  // 17
  "......abNaHhha...asSaaa...c.abna........",  // 18
  "......abNaHhaaaaaasSaaa...c.abna........",  // 19
  "......abNaHhavvvFFaSaFFa..c.abna........",  // 20
  "......aNNaHavvvvaaaaFFFfa.c.abna........",  // 21
  "......aNnnaavvvavFfaFFFfa.c.abna........",  // 22
  "......aNnnaaavvavFfaFFffa.c.abna........",  // 23
  "......annnaFavvavFfaFFffac..abna........",  // 24
  ".......aaavFavFavFfaFfffaa..abna........",  // 25
  ".........avFaFFavFFfaffannaaabna........",  // 26
  ".........avFaFFavFFfaffannnnabna........",  // 27
  "........avFfaaFFaaaaafaaaNnaaana........",  // 28
  "........avFfaaaaabNnaaFa.aaSssaa........",  // 29
  "........avFfabbabNNnaaaa.casssaa........",  // 30
  "........avFfababNNnaGGna.casssaa........",  // 31
  ".......aFFfFaabNNnaaaaaa.c.aaana........",  // 32
  ".......aFFfFaaaanaFFFfffac..abna........",  // 33
  ".......aFFfFakSsaFFFFffffa..abna........",  // 34
  ".......aFFfaaSSsaFFFFffffa.abna.........",  // 35
  ".......aFFfaasssaFFFFfffffaabna.........",  // 36
  "......aFFfavFaaaFFFFFfffffaabna.........",  // 37
  "......aFFfaFFFffFFFFffffffaabna.........",  // 38
  "......aFFaafffffffffffffffaabna.........",  // 39
  "......afannaaaaaaaaaaaaaaaabna..........",  // 40
  ".....afaNnnannaabNNna...c.abna..........",  // 41
  "......aaNnaNaaaabNna....c.abna..........",  // 42
  "........aaNnna.abNna....c.abna..........",  // 43
  ".........aNnnnaabNna....cabna...........",  // 44
  "..........aNnnaNbNna....cabna...........",  // 45
  "...........aNnaNbaaa....cabna...........",  // 46
  "............aNnaabba....cbna............",  // 47
  "............annnabNna...cbna............",  // 48
  ".............annabNna...aNa.............",  // 49
  ".............annnabNna.aNa..............",  // 50
  "..............annabNNna.a...............",  // 51
  "...............aa.abNNaa................",  // 52
  "..................aNNNNna...............",  // 53
  "..................annnnnna..............",  // 54
  "...................aaaaaa...............",  // 55
];

const W2 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffa.a............",  // 8
  "...........aaaaaffffffffaaaNa...........",  // 9
  "..........aHHHhaFFFFFFa...aNa...........",  // 10
  ".........aooHhhhasssaasa.cabna..........",  // 11
  ".........aoHHhhhakSSCiSSacabna..........",  // 12
  ".....a.aRaHHHhhhakSSSSSSSaabna..........",  // 13
  "....aRaaCaHHhhhhasSSSSsa.c.abna.........",  // 14
  "....aCCaCaHHhhaaasSSSSma.c.abna.........",  // 15
  ".....acacaHhha..assSSSa..c.abna.........",  // 16
  ".....aanaaHhha...asSaaa..c.abna.........",  // 17
  ".....abNnaHhaaaaaasSaaa..c.abna.........",  // 18
  ".....abNnaHhavvvFFaSaFFa.c.abna.........",  // 19
  ".....abNnaHavvvvaaaaFFFfac.abna.........",  // 20
  ".....abNnaaavvvavFfaFFFfac.abna.........",  // 21
  ".....aNNnavaavvavFfaFFffac.abna.........",  // 22
  ".....aNnnavFavvavFfaFFffaa.abna.........",  // 23
  ".....aNnnavFavFavFfaFfffanaabna.........",  // 24
  ".....annnaFfaFFavFFfaffannnabna.........",  // 25
  "......aaavFfaFFFavFfaffaNnnabna.........",  // 26
  "........avFfaaFFaaaaafaaaNaaana.........",  // 27
  "........avFfaaaaabNnaaFacaSssaa.........",  // 28
  ".......avFfFabbNabNnaaaacasssaa.........",  // 29
  ".......avFfFabNNabNaGGnacasssaa.........",  // 30
  ".......aFFfFaaaabNnaaaaac.aaana.........",  // 31
  ".......aFFfFavvabNnaFfffa..abna.........",  // 32
  "......aFFfFFavaaaaaFFffffa.abna.........",  // 33
  "......aFFfFavFakSsaFFffffaabna..........",  // 34
  "......aFFfFavFaSSsaFFfffffabna..........",  // 35
  "......aFFfavFFasssaFFfffffabna..........",  // 36
  ".....aFFfFaFFFfaaaFFffffffabna..........",  // 37
  ".....aFFfFafffffffffffffffabna..........",  // 38
  ".....afffffaaaaaaaaaaaaaaabna...........",  // 39
  ".....affffaNnnnnabNna..c.abna...........",  // 40
  "......aaaaaNnnnaabNna..c.abna...........",  // 41
  ".........aNnnna.abNna..c.abna...........",  // 42
  ".........aNnaaa.abNna..cabna............",  // 43
  ".........anaNNNaabNna..cabna............",  // 44
  "..........aaNnnnabana..cabna............",  // 45
  "............aNnnaabaa..cbna.............",  // 46
  ".............aNnabNna..cbna.............",  // 47
  "..............aNabNna..aNa..............",  // 48
  "..............anabNna.aNa...............",  // 49
  "...............aabNna..a................",  // 50
  "................abNnaa..................",  // 51
  "................abNNaa..................",  // 52
  "................aNNNNna.................",  // 53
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
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffaa.............",  // 8
  "...........aaaaaffffffffaaNa............",  // 9
  "..........aHHHhaFFFFFFa..aNa............",  // 10
  ".........aooHhhhasssaasacabna...........",  // 11
  ".....a.aRaoHHhhhakSSCiSSaabna...........",  // 12
  "....aRaaCaHHHhhhakSSSSSSSabna...........",  // 13
  "....aCCaCaHHhhhhasSSSSsac.abna..........",  // 14
  ".....acacaHHhhaaasSSSSmac.abna..........",  // 15
  ".....aanaaHhha..assSSSa.c.abna..........",  // 16
  ".....abNnaHhha...asSaaa.c.abna..........",  // 17
  ".....abNnaHhaaaaaasSaaa.c.abna..........",  // 18
  ".....abNnaHhavvvFFaSaFFac.abna..........",  // 19
  ".....abNnaHavvvvaaaaFFFfa.abna..........",  // 20
  ".....aNNnaaavvvavFfaFFFfa.abna..........",  // 21
  ".....aNnnavaavvavFfaFFffaaabna..........",  // 22
  ".....aNnnavFavvavFFfaFffaaabna..........",  // 23
  ".....annnavFavFFavFFfaffanabna..........",  // 24
  "......aaavFfaFFFavFFfafaNnnana..........",  // 25
  "........avFfaFFFFavFaaaaNnnana..........",  // 26
  "........avFfaaFFFfaabNaaaaaaaa..........",  // 27
  "........avFfaaaaaaabNnaaaSssaa..........",  // 28
  ".......avFfFabbNNNabNnaaasssaa..........",  // 29
  ".......avFfFabNNNabNnanaasssaa..........",  // 30
  ".......aFFfFaaaaaabNnaaa.aaana..........",  // 31
  ".......aFFfFavvFFaaaafffa.abna..........",  // 32
  "......aFFfFFavFFakSsaffffaabna..........",  // 33
  "......aFFfFavFFFaSSsaffffabna...........",  // 34
  "......aFFfFavFFFasssafffffana...........",  // 35
  "......aFFfavFFFfFaaaFfffffana...........",  // 36
  ".....aFFfFaFFFffFFFFffffffana...........",  // 37
  ".....aFFfFafffffffffffffffana...........",  // 38
  ".....afffffaaaaaaaaaaaaaaana............",  // 39
  ".....afffffffaabNNna..c.abna............",  // 40
  "......aaaaaaaaabNna...c.abna............",  // 41
  ".............abNNna...c.abna............",  // 42
  "............abbNna....cabna.............",  // 43
  "............aNbana....cabna.............",  // 44
  "............aaabaa....cabna.............",  // 45
  ".............abNna....cbna..............",  // 46
  ".............abNnaa...cbna..............",  // 47
  ".............abNnaa...aNa...............",  // 48
  "..............abNnaa.aNa................",  // 49
  "..............abNnana.a.................",  // 50
  "..............abNNanaa..................",  // 51
  "..............aNNNnanna.................",  // 52
  "...............aNNnnanna................",  // 53
  "................annnnaa.................",  // 54
  ".................aaaa...................",  // 55
];

const W4 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffa..............",  // 8
  "...........aaaaaffffffffaaa.............",  // 9
  "..........aHHHhaFFFFFFa.aNa.............",  // 10
  ".........aooHhhhasssaasaabna............",  // 11
  "......a.aaoHHhhhakSSCiSSabna............",  // 12
  ".....aRaaaHHHhhhakSSSSSSSana............",  // 13
  ".....aCCaaHHhhhhasSSSSsa.abna...........",  // 14
  "......acaaHHhhaaasSSSSma.abna...........",  // 15
  "......aanaHhha..assSSSac.abna...........",  // 16
  "......abNaHhha...asSaaac.abna...........",  // 17
  "......abNaHhaaaaaasSaaac.abna...........",  // 18
  "......abNaHhavvvFFaSaFFa.abna...........",  // 19
  "......abNaHavvvvaaaaFFFfaabna...........",  // 20
  "......aNNnaavvvavFfaFFFfaabna...........",  // 21
  "......aNnnaaavvavFFfaFffaabna...........",  // 22
  "......aNnnaFavvavFFFfaffaabna...........",  // 23
  "......annnaFavFFavFFFfafanana...........",  // 24
  ".......aaavFaFFFFavFFaaannana...........",  // 25
  ".........avFaFFFFFaaabNnannaa...........",  // 26
  "........avFfaaFFFfffabNnaaaaa...........",  // 27
  "........avFfaaaaaaaabNnaSssaa...........",  // 28
  "........avFfabbNNNNabNnasssaa...........",  // 29
  "........avFfabNNNNNabNnasssaa...........",  // 30
  ".......aFFfFaaaaaaaaaaaaaaana...........",  // 31
  ".......aFFfFavvFFFakSsafaabna...........",  // 32
  ".......aFFfFavFFFFaSSsaffabna...........",  // 33
  ".......aFFfavFFFFFasssaffana............",  // 34
  ".......aFFfavFFFfFFaaaffffaa............",  // 35
  "......aFFfavFFFfFFFFFfffffaa............",  // 36
  "......aFFfaFFFffFFFFffffffaa............",  // 37
  "......aFFfafffffffffffffffaa............",  // 38
  "......affffaaaaaaaaaaaaaaaa.............",  // 39
  ".....afffffffabNNnaa.c.abna.............",  // 40
  "......aaaaaaabNNnana.c.abna.............",  // 41
  "...........abNnnanna.c.abna.............",  // 42
  "...........abanaNnnnacabna..............",  // 43
  "...........aabaanNnnacabna..............",  // 44
  "...........abNnaaNaaacabna..............",  // 45
  "............abNaaaNNacbna...............",  // 46
  "............abNa.aNnacbna...............",  // 47
  "............abNnaaNnnaNa................",  // 48
  "............abNnaaNnnaa.................",  // 49
  "............abNnaaNnna..................",  // 50
  "............aNNNa.aNnna.................",  // 51
  ".............aNNnaaNnnna................",  // 52
  ".............aNNnaannnnna...............",  // 53
  "..............annaannnna................",  // 54
  "...............aa..aaaa.................",  // 55
];

const W5 = [
  "........................................",  // 0
  "........................................",  // 1
  "..........a.............................",  // 2
  ".........aRa............................",  // 3
  ".........arRa...aaaa....................",  // 4
  "..........aRCa.avvFFaa..................",  // 5
  "...........acCavvvFFFfaa................",  // 6
  "............aCavvFFFFffa................",  // 7
  "............aaFGFFFFFffffa..............",  // 8
  "...........afvvvvvvFFFfffaa.............",  // 9
  "...........aaaaaffffffffaaNa............",  // 10
  "..........aHHHhaFFFFFFa..aNa............",  // 11
  "......a.aaooHhhhasssaasacabna...........",  // 12
  ".....aRaaaoHHhhhakSSCiSSaabna...........",  // 13
  ".....aCCaaHHHhhhakSSSSSSSabna...........",  // 14
  "......acaaHHhhhhasSSSSsac.abna..........",  // 15
  "......aanaHHhhaaasSSSSmac.abna..........",  // 16
  "......abNaHhha..assSSSa.c.abna..........",  // 17
  "......abNaHhha...asSaaa.c.abna..........",  // 18
  "......abNaHhaaaaaasSaaa.c.abna..........",  // 19
  "......abNaHhavvvFFaSaFFac.abna..........",  // 20
  "......aNNaHavvvvaaaaFFFfa.abna..........",  // 21
  "......aNnnaavvvavFfaFFFfa.abna..........",  // 22
  "......aNnnaaavvavFfaFFffaaabna..........",  // 23
  "......annnaFavvavFFfaFffaaabna..........",  // 24
  ".......aaavFavFFavFFfaffanabna..........",  // 25
  ".........avFaFFFFavFFaaaNnabna..........",  // 26
  ".........avFaFFFFavFaNaaNnnana..........",  // 27
  "........avFfaaFFFfaabNnaNaaana..........",  // 28
  "........avFfaaaaaaaabNaaaSssaa..........",  // 29
  "........avFfabbNNNabNnaaasssaa..........",  // 30
  "........avFfabNNNNabNnaaasssaa..........",  // 31
  ".......aFFfFaaaaaaabNaaa.aaana..........",  // 32
  ".......aFFfFavvFFaaaaaffa.abna..........",  // 33
  ".......aFFfFavFFFakSsafffaabna..........",  // 34
  ".......aFFfavFFFFaSSsafffabna...........",  // 35
  ".......aFFfavFFFfasssaffffana...........",  // 36
  "......aFFfavFFFfFFaaafffffana...........",  // 37
  "......aFFfaFFFffFFFFffffffana...........",  // 38
  "......aFFfafffffffffffffffana...........",  // 39
  "......afffaaaaaaaaaaaaaaaana............",  // 40
  ".....afffabNnaNnaaa...c.abna............",  // 41
  "......aaaabNabaana....c.abna............",  // 42
  "..........aabNnana....c.abna............",  // 43
  "...........abNNnaa....cabna.............",  // 44
  "............abNNna....cabna.............",  // 45
  "............aabNna....cabna.............",  // 46
  ".............aabNna...cbna..............",  // 47
  "..............aNNNa...cbna..............",  // 48
  "..............aaNNna..aNa...............",  // 49
  "...............aNNna.aNa................",  // 50
  "...............aannaa.a.................",  // 51
  "................aaanaa..................",  // 52
  "................annnnna.................",  // 53
  "................annnnnna................",  // 54
  ".................aaaaaa.................",  // 55
];

const W6 = [
  "........................................",  // 0
  "..........a.............................",  // 1
  ".........aRa............................",  // 2
  ".........arRa...aaaa....................",  // 3
  "..........aRCa.avvFFaa..................",  // 4
  "...........acCavvvFFFfaa................",  // 5
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffa.a............",  // 8
  "...........aaaaaffffffffaaaNa...........",  // 9
  "..........aHHHhaFFFFFFa...aNa...........",  // 10
  ".........aooHhhhasssaasa.cabna..........",  // 11
  ".........aoHHhhhakSSCiSSacabna..........",  // 12
  ".....a.aRaHHHhhhakSSSSSSSaabna..........",  // 13
  "....aRaaCaHHhhhhasSSSSsa.c.abna.........",  // 14
  "....aCCaCaHHhhaaasSSSSma.c.abna.........",  // 15
  ".....acacaHhha..assSSSa..c.abna.........",  // 16
  ".....aanaaHhha...asSaaa..c.abna.........",  // 17
  ".....abNnaHhaaaaaasSaaa..c.abna.........",  // 18
  ".....abNnaHhavvvFFaSaFFa.c.abna.........",  // 19
  ".....abNnaHavvvvaaaaFFFfac.abna.........",  // 20
  ".....abNnaaavvvavFfaFFFfac.abna.........",  // 21
  ".....aNNnavaavvavFfaFFffaa.abna.........",  // 22
  ".....aNnnavFavvavFfaFFffaa.abna.........",  // 23
  ".....aNnnavFavFavFFfafffanaabna.........",  // 24
  ".....annnaFfaFFFavFfaffannnabna.........",  // 25
  "......aaavFfaFFFavFaaffaNnnabna.........",  // 26
  "........avFfaaFFavaNaaaaaNaaana.........",  // 27
  "........avFfaaaaaabNnaFacaSssaa.........",  // 28
  ".......avFfFabbNNabNaaaacasssaa.........",  // 29
  ".......avFfFabNNabNnaGnacasssaa.........",  // 30
  ".......aFFfFaaaaabNnaaaac.aaana.........",  // 31
  ".......aFFfFavvFabNaFfffa..abna.........",  // 32
  "......aFFfFFavFaaaaaFffffa.abna.........",  // 33
  "......aFFfFavFFakSsaFffffaabna..........",  // 34
  "......aFFfFavFFaSSsaFfffffabna..........",  // 35
  "......aFFfavFFFasssaFfffffabna..........",  // 36
  ".....aFFfFaFFFffaaaFffffffabna..........",  // 37
  ".....aFFfFafffffffffffffffabna..........",  // 38
  ".....afffffaaaaaaaaaaaaaaabna...........",  // 39
  ".....affffffabNNNna....c.abna...........",  // 40
  "......aaaaaaabNNnaa....c.abna...........",  // 41
  "...........abNnnana....c.abna...........",  // 42
  "...........abNaaana....cabna............",  // 43
  "...........aNabbbaa....cabna............",  // 44
  "............aabNNna....cabna............",  // 45
  "..............abNNna...cbna.............",  // 46
  "..............aabNna...cbna.............",  // 47
  "..............aNabNNa..aNa..............",  // 48
  "..............aNaNNNnaaNa...............",  // 49
  "..............aNnaNNnnaa................",  // 50
  "..............aNnnannnna................",  // 51
  "..............aNnnaaaaa.................",  // 52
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
  "............aCavvFFFFffa................",  // 6
  "............aaFGFFFFFffffa..............",  // 7
  "...........afvvvvvvFFFfffa.a............",  // 8
  "...........aaaaaffffffffaaaNa...........",  // 9
  "..........aHHHhaFFFFFFa...aNa...........",  // 10
  ".........aooHhhhasssaasa.cabna..........",  // 11
  ".....a.aRaoHHhhhakSSCiSSacabna..........",  // 12
  "....aRaaCaHHHhhhakSSSSSSSaabna..........",  // 13
  "....aCCaCaHHhhhhasSSSSsa.c.abna.........",  // 14
  ".....acacaHHhhaaasSSSSma.c.abna.........",  // 15
  ".....aanaaHhha..assSSSa..c.abna.........",  // 16
  ".....abNnaHhha...asSaaa..c.abna.........",  // 17
  ".....abNnaHhaaaaaasSaaa..c.abna.........",  // 18
  ".....abNnaHhavvvFFaSaFFa.c.abna.........",  // 19
  ".....abNnaHavvvvaaaaFFFfac.abna.........",  // 20
  ".....aNNnaaavvvavFfaFFFfac.abna.........",  // 21
  ".....aNnnavaavvavFfaFFffac.abna.........",  // 22
  ".....aNnnavFavvavFfaFFffa..abna.........",  // 23
  ".....annnavFavFavFFfafffaa.abna.........",  // 24
  "......aaavFfaFFFavFfaffannaabna.........",  // 25
  "........avFfaFFFavFfaffannnaana.........",  // 26
  "........avFfaaFFavaafaaaNnaaaaa.........",  // 27
  "........avFfaaaaaabNaaFaaaSssaa.........",  // 28
  ".......avFfFabbNabNnaaaacasssaa.........",  // 29
  ".......avFfFabNabNnaaGnacasssaa.........",  // 30
  ".......aFFfFaaabNNnaaaaac.aaana.........",  // 31
  ".......aFFfFavaaanaFFfffa..abna.........",  // 32
  "......aFFfFFaakSsaFFFffffa.abna.........",  // 33
  "......aFFfFavaSSsaFFFffffaabna..........",  // 34
  "......aFFfFavasssaFFFfffffabna..........",  // 35
  "......aFFfavFFaaaFFFFfffffabna..........",  // 36
  ".....aFFfFaFFFffFFFFffffffabna..........",  // 37
  ".....aFFfFafffffffffffffffabna..........",  // 38
  ".....afffffaaaaaaaaaaaaaaabna...........",  // 39
  ".....affffffaNnabNNna..c.abna...........",  // 40
  "......aaaaaaaNnabNna...c.abna...........",  // 41
  "...........aNnnabNna...c.abna...........",  // 42
  "..........aNNnnabNna...cabna............",  // 43
  "..........anNaaNbNna...cabna............",  // 44
  "...........aaNaNbaaa...cabna............",  // 45
  "...........aNnnaabba...cbna.............",  // 46
  "...........aNnnaabNna..cbna.............",  // 47
  "...........aNnnaabNna..aNa..............",  // 48
  "............aNnnaabNnaaNa...............",  // 49
  "............aNnnaabNNnaa................",  // 50
  "............aNnna.abNNaa................",  // 51
  "............annnnaaNNNNna...............",  // 52
  ".............annnnannnnnna..............",  // 53
  "..............annnnaaaaaa...............",  // 54
  "...............aaaa.....................",  // 55
];

export const CLIPS = {
  stand: { ms: 1600, frames: [S0] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
