// Hero style round 22, step A2 (art/briefs/hero-style.md): WREN TURNED ROUND ON THE SPOT, three-quarter from behind,
// looking up and away to screen-left (what the pick shows on screen-left is now on screen-right). The picked figure
// (hero-new-wren-eyes-2.js) seen from the back: no face (a sliver of cheek at the left edge of the head), the cap's
// back with its brim and the feather rising to the right, the auburn ponytail over the cape's collar, the quiver on her
// back by her right shoulder with its strap across the back and its fletchings standing above the shoulder, the
// shoulder cape and long green cloak covering the back. The longbow stays in her LEFT fist (now the near hand, on
// screen-left), upright at its true depth beside her, string on the inside; her right arm is behind the cloak, only
// the sleeve past its edge shows. Light upper left. CLIPS.walk: walking AWAY up the screen, 8 frames, ms 800: each
// foot in its own column; the stepping foot goes up the screen (drawn higher and smaller, its sole showing as it
// lifts), the back foot's heel comes up as it pushes off; a 1 px bob (down on the contact frames 0 and 4), the bow
// and fist rising and falling 1 px, the cloak's hem, ponytail and fletchings swaying 1 px.
// Same LEGEND as the pick, letter for letter. Written by scratchpad/wren_bk/gen.py.

export const NAME = "Wren from behind";
export const NOTE = "The picked Wren turned round: the back of the cap, the feather, the ponytail, the quiver and cloak, the bow at her side; standing and walking away up the screen.";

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

const STAND = [
  ".......................a..........",  // 0
  "......................aRa.........",  // 1
  ".....................aRra.........",  // 2
  "...............aaa..aCRa..........",  // 3
  "..............avvFaaCca...........",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  "......aNaaavvFFFFFFffaa...........",  // 7
  "......abNafvvFFFFFFFfffa..........",  // 8
  "......abnaaafvvvFFFFFffa..........",  // 9
  ".....abnac.aaaaaaaaaaaaaaRa.a.....",  // 10
  ".....abNac.aSoHHHHHHhhhaRaaRa.....",  // 11
  ".....abNac.aSaoHHHHHhhhaCaCCa.....",  // 12
  "....abNac..asaoHHHHhhhaCaCaca.....",  // 13
  "....abNac...aaoHHHHhhhacacaca.....",  // 14
  "....abnac....asaHHHhha.aaaaaa.....",  // 15
  "....abNac.....aaHHhhaa.abbNna.....",  // 16
  "...abNac....aaaaaHhanaaabNnna.....",  // 17
  "...abNac...avvvvaHanaFFabNnna.....",  // 18
  "...abnac..avvvFFaanaFFabNnna......",  // 19
  "...abNac.avvFFFFanaaFFabNnna......",  // 20
  "..abNac..avFFFFanaaFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaFFFFFabNnna......",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaaaaaFFFFffFFFffaNnnnaaa.....",  // 26
  "..aNakSsaavFFFffFFFffannnnaaa.....",  // 27
  "..aNaSSsaavFFFffFFFffaaaaafaa.....",  // 28
  "..aNasssaavFFfffFFFfffFffffa......",  // 29
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 30
  "..aNnac..aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "...aNnac.aFFfffaFfffaffffa........",  // 36
  "...aNnac..aFfaffFfafffaffa........",  // 37
  "...aNnac..aaaNaaa.aaanaaa.........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "....aNnac..abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.aNnnna..........",  // 41
  "....aNnac..abNnna.aNnnna..........",  // 42
  "....aNnac..abNnna.aNnnna..........",  // 43
  ".....aNnac.aNnna..annna...........",  // 44
  ".....aNnac.aNnna..annna...........",  // 45
  ".....ana...aaaaa..aaaaa...........",  // 46
  ".....ana...abbNNa.aNNnna..........",  // 47
  "......a....annna..annna...........",  // 48
  "...........abNna..aNnna...........",  // 49
  "...........abNna..aNnna...........",  // 50
  "...........aNnna..annna...........",  // 51
  "...........aNnna..annna...........",  // 52
  "..........aNNNna.annnna...........",  // 53
  "..........annnnnaannnnna..........",  // 54
  "...........aaaaa..aaaaa...........",  // 55
];

const W0 = [
  "..................................",  // 0
  ".......................a..........",  // 1
  "......................aRa.........",  // 2
  ".....................aRra.........",  // 3
  "...............aaa..aCRa..........",  // 4
  "..............avvFaaCca...........",  // 5
  "............aavvFFFa..............",  // 6
  "...........avvvFFFFfa.............",  // 7
  "......aNaaavvFFFFFFffaa...........",  // 8
  "......abNafvvFFFFFFFfffa..........",  // 9
  "......abnaaafvvvFFFFFffa..........",  // 10
  ".....abnac.aaaaaaaaaaaaaaRa.a.....",  // 11
  ".....abNac.aSoHHHHHHhhhaRaaRa.....",  // 12
  ".....abNac.aSaoHHHHHhhhaCaCCa.....",  // 13
  "....abNac..asaoHHHHhhhaCaCaca.....",  // 14
  "....abNac...aaoHHHHhhhacacaca.....",  // 15
  "....abnac....asaHHHhha.aaaaaa.....",  // 16
  "....abNac.....aaHHhhaa.abbNna.....",  // 17
  "...abNac....aaaaaHhanaaabNnna.....",  // 18
  "...abNac...avvvvaHanaFFabNnna.....",  // 19
  "...abnac..avvvFFaanaFFabNnna......",  // 20
  "...abNac.avvFFFFanaaFFabNnna......",  // 21
  "..abNac..avFFFFanaaFFFaGgGga......",  // 22
  "..abNac.aFaFFFanaFFFFFabNnna......",  // 23
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 24
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 25
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 26
  "..abNaaaaaFFFFffFFFffaNnnnaaa.....",  // 27
  "..aNakSsaavFFFffFFFffannnnaaa.....",  // 28
  "..aNaSSsaavFFFffFFFffaaaaafaa.....",  // 29
  "..aNasssaavFFfffFFFfffFffffa......",  // 30
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFFfffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFFfffFfffffa......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "..aNnac..aFFffffFfffffffffa.......",  // 36
  "...aNnac.aFFfffaFfffaffffa........",  // 37
  "...aNnac..aFfaffFfafffaffa........",  // 38
  "...aNnac..aaaNaaa.aaanaaa.........",  // 39
  "...aNnac...abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.aNnnna..........",  // 41
  "....aNnac..aNnna..aNnnna..........",  // 42
  "....aNnac..aNnna..annna...........",  // 43
  "....aNnac..aaaaa..annna...........",  // 44
  ".....aNnac.abbNNa.aaaaa...........",  // 45
  ".....aNnac.annna..aNNnna..........",  // 46
  ".....ana...abNna..annna...........",  // 47
  ".....ana...abNna..aNnna...........",  // 48
  "......a....aNnna..aNnna...........",  // 49
  "...........aNnna..annna...........",  // 50
  "..........aNNNna..annna...........",  // 51
  "..........annnnna.annna...........",  // 52
  "...........aaaaa..annnna..........",  // 53
  "...................anna...........",  // 54
  "....................aa............",  // 55
];

const W1 = [
  ".......................a..........",  // 0
  "......................aRa.........",  // 1
  ".....................aRra.........",  // 2
  "...............aaa..aCRa..........",  // 3
  "..............avvFaaCca...........",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  "......aNaaavvFFFFFFffaa...........",  // 7
  "......abNafvvFFFFFFFfffa..........",  // 8
  "......abnaaafvvvFFFFFffa..........",  // 9
  ".....abnac.aaaaaaaaaaaaaaRa.a.....",  // 10
  ".....abNac.aSoHHHHHHhhhaRaaRa.....",  // 11
  ".....abNac.aSaoHHHHHhhhaCaCCa.....",  // 12
  "....abNac..asaoHHHHhhhaCaCaca.....",  // 13
  "....abNac...aaoHHHHhhhacacaca.....",  // 14
  "....abnac....asaHHHhha.aaaaaa.....",  // 15
  "....abNac.....aaHHhhaa.abbNna.....",  // 16
  "...abNac....aaaaaHhanaaabNnna.....",  // 17
  "...abNac...avvvvaHanaFFabNnna.....",  // 18
  "...abnac..avvvFFaanaFFabNnna......",  // 19
  "...abNac.avvFFFFanaaFFabNnna......",  // 20
  "..abNac..avFFFFanaaFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaFFFFFabNnna......",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaa......",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaaaaaFFFFffFFFffaNnnnaaa.....",  // 26
  "..aNakSsaavFFFffFFFffannnnaaa.....",  // 27
  "..aNaSSsaavFFFffFFFffaaaaafaa.....",  // 28
  "..aNasssaavFFfffFFFfffFffffaa.....",  // 29
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 30
  "..aNnac..aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "...aNnac.aFFfffaFfffaffffa........",  // 36
  "...aNnac.aFfaffFfafffaffa.........",  // 37
  "...aNnac.aaabaaaaaaanaaa..........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "....aNnac..abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.aNnnna..........",  // 41
  "....aNnac..abNnna.aNnnna..........",  // 42
  "....aNnac..aNnna..annna...........",  // 43
  ".....aNnac.aNnna..annna...........",  // 44
  ".....aNnac.aaaaa..aaaaa...........",  // 45
  ".....ana...abbNNa.aNNnna..........",  // 46
  ".....ana...annna..annna...........",  // 47
  "......a....abNna..aNnna...........",  // 48
  "...........abNna..aNnna...........",  // 49
  "...........aNnna..annna...........",  // 50
  "...........aNnna..annna...........",  // 51
  "..........aNNNna..annna...........",  // 52
  "..........annnnna.annnna..........",  // 53
  "...........aaaaa...anna...........",  // 54
  "....................aa............",  // 55
];

const W2 = [
  ".......................a..........",  // 0
  "......................aRa.........",  // 1
  ".....................aRra.........",  // 2
  "...............aaa..aCRa..........",  // 3
  "..............avvFaaCca...........",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  ".........aavvFFFFFFffaa...........",  // 7
  "......aNaafvvFFFFFFFfffa..........",  // 8
  "......abNaaafvvvFFFFFffa..........",  // 9
  "......abnacaaaaaaaaaaaaaaRa.a.....",  // 10
  ".....abnac.aSoHHHHHHhhhaRaaRa.....",  // 11
  ".....abNac.aSaoHHHHHhhhaCaCCa.....",  // 12
  ".....abNac.asaoHHHHhhhaCaCaca.....",  // 13
  "....abNac...aaoHHHHhhhacacaca.....",  // 14
  "....abNac....asaHHHhha.aaaaaa.....",  // 15
  "....abnac.....aaHHhhaa.abbNna.....",  // 16
  "....abNac...aaaaaaHanaaabNnna.....",  // 17
  "...abNac...avvvvFaanaaFabNnna.....",  // 18
  "...abNac..avvvFFFanaaFabNnna......",  // 19
  "...abnac.avvFFFFanahaFabNnna......",  // 20
  "...abNac.avFFFFanaaaFFaGgGga......",  // 21
  "..abNac..aFFFFanaFFFFFabNnna......",  // 22
  "..abNac.aFaFfaFFFfaFFabNnnaa......",  // 23
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaabNnaFFFffFFFffaNnnnaaa.....",  // 26
  "..abNaaaaavFFFffFFFffannnnaaa.....",  // 27
  "..aNakSsaavFFFffFFFffaaaaafaa.....",  // 28
  "..aNaSSsaavFFfffFFFfffFffffaa.....",  // 29
  "..aNasssaaFFFfffFFfffFfffffa......",  // 30
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "..aNnac..aFFfffaFfffaffffa........",  // 36
  "...aNnac.aFfaffFfafffaffa.........",  // 37
  "...aNnac.aaabaaaaaaanaaa..........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "...aNnac...abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.aNnnna..........",  // 41
  "....aNnac..abNnna.annna...........",  // 42
  "....aNnac..abNnna.annna...........",  // 43
  "....aNnac..aNnna..aaaaa...........",  // 44
  ".....aNnac.aNnna..aNNnna..........",  // 45
  ".....aNnac.aaaaa..annna...........",  // 46
  ".....ana...abbNNa.aNnna...........",  // 47
  ".....ana...annna..aNnna...........",  // 48
  "......a....abNna..annna...........",  // 49
  "...........abNna..annna...........",  // 50
  "...........aNnna..annna...........",  // 51
  "...........aNnna..annna...........",  // 52
  "..........aNNNna...aaa............",  // 53
  "..........annnnna.................",  // 54
  "...........aaaaa..................",  // 55
];

const W3 = [
  "........................a.........",  // 0
  ".......................aRa........",  // 1
  "......................aRra........",  // 2
  "...............aaa...aCRa.........",  // 3
  "..............avvFa.aCca..........",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  ".........aavvFFFFFFffaa...........",  // 7
  "......aNaafvvFFFFFFFfffa..........",  // 8
  "......abNaaafvvvFFFFFffa..........",  // 9
  "......abnacaaaaaaaaaaaaa.aRa.a....",  // 10
  ".....abnac.aSoHHHHHHhhhaaRaaRa....",  // 11
  ".....abNac.aSaoHHHHHhhhaaCaCCa....",  // 12
  ".....abNac.asaoHHHHhhhhaCaCaca....",  // 13
  "....abNac...aaoHHHHhhhaacacaca....",  // 14
  "....abNac....asaHHHhha.aaaaaa.....",  // 15
  "....abnac.....aaHHhhaa.abbNna.....",  // 16
  "....abNac...aaaaaaHanaaabNnna.....",  // 17
  "...abNac...avvvvFaanaaFabNnna.....",  // 18
  "...abNac..avvvFFFanaaFabNnna......",  // 19
  "...abnac.avvFFFFanahaFabNnna......",  // 20
  "...abNac.avFFFFanaaaFFaGgGga......",  // 21
  "..abNac..aFFFFanaFFFFFabNnna......",  // 22
  "..abNac.aFaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaabNnaFFFffFFFffaNnnnaaa.....",  // 26
  "..abNaaaaavFFFffFFFffannnnaaa.....",  // 27
  "..aNakSsaavFFFffFFFffaaaaafaa.....",  // 28
  "..aNaSSsaavFFfffFFFfffFffffa......",  // 29
  "..aNasssaaFFFfffFFfffFfffffa......",  // 30
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "..aNnac..aFFfffaFfffaffffa........",  // 36
  "...aNnac..aFfaffFfafffaffa........",  // 37
  "...aNnac..aaaNaaa.aaanaaa.........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "...aNnac...abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.annna...........",  // 41
  "....aNnac..abNnna.annna...........",  // 42
  "....aNnac..abNnna.aaaaa...........",  // 43
  "....aNnac..aNnna..aNNnna..........",  // 44
  ".....aNnac.aNnna..annna...........",  // 45
  ".....aNnac.aaaaa..aNnna...........",  // 46
  ".....ana...abbNNa.aNnna...........",  // 47
  ".....ana...annna..annna...........",  // 48
  "......a....abNna..annna...........",  // 49
  "...........abNna..annna...........",  // 50
  "...........aNnna..annna...........",  // 51
  "...........aNnna...aaa............",  // 52
  "..........aNNNna..................",  // 53
  "..........annnnna.................",  // 54
  "...........aaaaa..................",  // 55
];

const W4 = [
  "..................................",  // 0
  "........................a.........",  // 1
  ".......................aRa........",  // 2
  "......................aRra........",  // 3
  "...............aaa...aCRa.........",  // 4
  "..............avvFa.aCca..........",  // 5
  "............aavvFFFa..............",  // 6
  "...........avvvFFFFfa.............",  // 7
  ".........aavvFFFFFFffaa...........",  // 8
  "......aNaafvvFFFFFFFfffa..........",  // 9
  "......abNaaafvvvFFFFFffa..........",  // 10
  "......abnacaaaaaaaaaaaaa.aRa.a....",  // 11
  ".....abnac.aSoHHHHHHhhhaaRaaRa....",  // 12
  ".....abNac.aSaoHHHHHhhhaaCaCCa....",  // 13
  ".....abNac.asaoHHHHhhhhaCaCaca....",  // 14
  "....abNac...aaoHHHHhhhaacacaca....",  // 15
  "....abNac....asaHHHhha.aaaaaa.....",  // 16
  "....abnac.....aaHHhhaa.abbNna.....",  // 17
  "....abNac...aaaaaHhanaaabNnna.....",  // 18
  "...abNac...avvvvaHanaFFabNnna.....",  // 19
  "...abNac..avvvFFaanaFFabNnna......",  // 20
  "...abnac.avvFFFFanaaFFabNnna......",  // 21
  "...abNac.avFFFFanaaFFFaGgGga......",  // 22
  "..abNac..aFFFFanaFFFFFabNnna......",  // 23
  "..abNac.aFaFfaFFFfaFFabNnnaaa.....",  // 24
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 25
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 26
  "..abNaabNnaFFFffFFFffaNnnnaaa.....",  // 27
  "..abNaaaaavFFFffFFFffannnnaaa.....",  // 28
  "..aNakSsaavFFFffFFFffaaaaafaa.....",  // 29
  "..aNaSSsaavFFfffFFFfffFffffa......",  // 30
  "..aNasssaaFFFfffFFfffFfffffa......",  // 31
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFFfffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFFfffFfffffa......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "..aNnac..aFFffffFfffffffffa.......",  // 36
  "..aNnac..aFFfffaFfffaffffa........",  // 37
  "...aNnac..aFfaffFfafffaffa........",  // 38
  "...aNnac..aaaNaaa.aaanaaa.........",  // 39
  "...aNnac...abNnna.aNnnna..........",  // 40
  "...aNnac...abNnna.aNnnna..........",  // 41
  "....aNnac..abNnna.annna...........",  // 42
  "....aNnac..aNnna..annna...........",  // 43
  "....aNnac..aNnna..aaaaa...........",  // 44
  "....aNnac..aaaaa..aNNnna..........",  // 45
  ".....aNnac.abbNNa.annna...........",  // 46
  ".....aNnac.annna..aNnna...........",  // 47
  ".....ana...abNna..aNnna...........",  // 48
  ".....ana...abNna..annna...........",  // 49
  "......a....aNnna..annna...........",  // 50
  "...........aNnna.annnna...........",  // 51
  "...........aNNna.annnnna..........",  // 52
  "...........annnna.aaaaa...........",  // 53
  "............anna..................",  // 54
  ".............aa...................",  // 55
];

const W5 = [
  ".......................a..........",  // 0
  "......................aRa.........",  // 1
  ".....................aRra.........",  // 2
  "...............aaa..aCRa..........",  // 3
  "..............avvFaaCca...........",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  ".........aavvFFFFFFffaa...........",  // 7
  "......aNaafvvFFFFFFFfffa..........",  // 8
  "......abNaaafvvvFFFFFffa..........",  // 9
  "......abnacaaaaaaaaaaaaaaRa.a.....",  // 10
  ".....abnac.aSoHHHHHHhhhaRaaRa.....",  // 11
  ".....abNac.aSaoHHHHHhhhaCaCCa.....",  // 12
  ".....abNac.asaoHHHHhhhaCaCaca.....",  // 13
  "....abNac...aaoHHHHhhhacacaca.....",  // 14
  "....abNac....asaHHHhha.aaaaaa.....",  // 15
  "....abnac.....aaHHhhaa.abbNna.....",  // 16
  "....abNac...aaaaaHhanaaabNnna.....",  // 17
  "...abNac...avvvvaHanaFFabNnna.....",  // 18
  "...abNac..avvvFFaanaFFabNnna......",  // 19
  "...abnac.avvFFFFanaaFFabNnna......",  // 20
  "...abNac.avFFFFanaaFFFaGgGga......",  // 21
  "..abNac..aFFFFanaFFFFFabNnnaa.....",  // 22
  "..abNac.aFaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaabNnaFFFffFFFffaNnnnaaa.....",  // 26
  "..abNaaaaavFFFffFFFffannnnaaa.....",  // 27
  "..aNakSsaavFFFffFFFffaaaaafa......",  // 28
  "..aNaSSsaavFFfffFFFfffFffffa......",  // 29
  "..aNasssaaFFFfffFFfffFfffffa......",  // 30
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "..aNnac..aFFfffaFfffaffffa........",  // 36
  "...aNnac...aFfaffFfafffaffa.......",  // 37
  "...aNnac...aaanaaaaaaanaaa........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "...aNnac...abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.aNnnna..........",  // 41
  "....aNnac..abNnna.aNnnna..........",  // 42
  "....aNnac..aNnna..annna...........",  // 43
  "....aNnac..aNnna..annna...........",  // 44
  ".....aNnac.aaaaa..aaaaa...........",  // 45
  ".....aNnac.abbNNa.aNNnna..........",  // 46
  ".....ana...annna..annna...........",  // 47
  ".....ana...abNna..aNnna...........",  // 48
  "......a....abNna..aNnna...........",  // 49
  "...........aNnna..annna...........",  // 50
  "...........aNnna..annna...........",  // 51
  "...........aNNna.annnna...........",  // 52
  "...........annnnaannnnna..........",  // 53
  "............anna..aaaaa...........",  // 54
  ".............aa...................",  // 55
];

const W6 = [
  ".......................a..........",  // 0
  "......................aRa.........",  // 1
  ".....................aRra.........",  // 2
  "...............aaa..aCRa..........",  // 3
  "..............avvFaaCca...........",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  "......aNaaavvFFFFFFffaa...........",  // 7
  "......abNafvvFFFFFFFfffa..........",  // 8
  "......abnaaafvvvFFFFFffa..........",  // 9
  ".....abnac.aaaaaaaaaaaaaaRa.a.....",  // 10
  ".....abNac.aSoHHHHHHhhhaRaaRa.....",  // 11
  ".....abNac.aSaoHHHHHhhhaCaCCa.....",  // 12
  "....abNac..asaoHHHHhhhaCaCaca.....",  // 13
  "....abNac...aaoHHHHhhhacacaca.....",  // 14
  "....abnac....asaHHHhha.aaaaaa.....",  // 15
  "....abNac.....aaHHhhaa.abbNna.....",  // 16
  "...abNac....aaaaHhhanaaabNnna.....",  // 17
  "...abNac...avvvaHhanaFFabNnna.....",  // 18
  "...abnac..avvvFaHanaFFabNnna......",  // 19
  "...abNac.avvFFFFanaFFFabNnna......",  // 20
  "..abNac..avFFFFanaFFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaFFFFFabNnnaa.....",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaaaaaFFFFffFFFffaNnnnaaa.....",  // 26
  "..aNakSsaavFFFffFFFffannnnaaa.....",  // 27
  "..aNaSSsaavFFFffFFFffaaaaafa......",  // 28
  "..aNasssaavFFfffFFFfffFffffa......",  // 29
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 30
  "..aNnac..aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "...aNnac.aFFfffaFfffaffffa........",  // 36
  "...aNnac...aFfaffFfafffaffa.......",  // 37
  "...aNnac...aaanaaaaaaanaaa........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "....aNnac..abNnna.aNnnna..........",  // 40
  "....aNnac..abNnna.aNnnna..........",  // 41
  "....aNnac..aNnna..aNnnna..........",  // 42
  "....aNnac..aNnna..aNnnna..........",  // 43
  ".....aNnac.aaaaa..annna...........",  // 44
  ".....aNnac.abbNNa.annna...........",  // 45
  ".....ana...annna..aaaaa...........",  // 46
  ".....ana...abNna..aNNnna..........",  // 47
  "......a....abNna..annna...........",  // 48
  "...........aNnna..aNnna...........",  // 49
  "...........aNnna..aNnna...........",  // 50
  "...........aNnna..annna...........",  // 51
  "...........annna..annna...........",  // 52
  "............aaa..annnna...........",  // 53
  ".................annnnna..........",  // 54
  "..................aaaaa...........",  // 55
];

const W7 = [
  "......................a...........",  // 0
  ".....................aRa..........",  // 1
  "....................aRra..........",  // 2
  "...............aaa.aCRa...........",  // 3
  "..............avvFaCca............",  // 4
  "............aavvFFFa..............",  // 5
  "...........avvvFFFFfa.............",  // 6
  "......aNaaavvFFFFFFffaa...........",  // 7
  "......abNafvvFFFFFFFfffa..........",  // 8
  "......abnaaafvvvFFFFFffa..........",  // 9
  ".....abnac.aaaaaaaaaaaaaRa.a......",  // 10
  ".....abNac.aSoHHHHHHhhaRaaRa......",  // 11
  ".....abNac.aSaoHHHHHhhaCaCCa......",  // 12
  "....abNac..asaoHHHHhhaCaCaca......",  // 13
  "....abNac...aaoHHHHhhacacaca......",  // 14
  "....abnac....asaHHHhha.aaaaaa.....",  // 15
  "....abNac.....aaHHhhaa.abbNna.....",  // 16
  "...abNac....aaaaHhhanaaabNnna.....",  // 17
  "...abNac...avvvaHhanaFFabNnna.....",  // 18
  "...abnac..avvvFaHanaFFabNnna......",  // 19
  "...abNac.avvFFFFanaFFFabNnna......",  // 20
  "..abNac..avFFFFanaFFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaFFFFFabNnna......",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFfFFFFffabNnnaaa.....",  // 25
  "..abNaaaaaFFFFffFFFffaNnnnaaa.....",  // 26
  "..aNakSsaavFFFffFFFffannnnaaa.....",  // 27
  "..aNaSSsaavFFFffFFFffaaaaafaa.....",  // 28
  "..aNasssaavFFfffFFFfffFffffa......",  // 29
  "..aNaaaa.aFFFfffFFfffFfffffa......",  // 30
  "..aNnac..aFFFfffFFfffFfffffa......",  // 31
  "..aNnac..aFFFfffFFfffFfffffa......",  // 32
  "..aNnac..aFFffffFFfffFfffffa......",  // 33
  "..aNnac..aFFffffFfffffffffa.......",  // 34
  "..aNnac..aFFffffFfffffffffa.......",  // 35
  "...aNnac.aFFfffaFfffaffffa........",  // 36
  "...aNnac..aFfaffFfafffaffa........",  // 37
  "...aNnac..aaaNaaa.aaanaaa.........",  // 38
  "...aNnac...abNnna.aNnnna..........",  // 39
  "....aNnac..abNnna.aNnnna..........",  // 40
  "....aNnac..aNnna..aNnnna..........",  // 41
  "....aNnac..aNnna..aNnnna..........",  // 42
  "....aNnac..aaaaa..aNnnna..........",  // 43
  ".....aNnac.abbNNa.annna...........",  // 44
  ".....aNnac.annna..annna...........",  // 45
  ".....ana...abNna..aaaaa...........",  // 46
  ".....ana...abNna..aNNnna..........",  // 47
  "......a....aNnna..annna...........",  // 48
  "...........aNnna..aNnna...........",  // 49
  "...........aNnna..aNnna...........",  // 50
  "...........annna..annna...........",  // 51
  "............aaa...annna...........",  // 52
  ".................annnna...........",  // 53
  ".................annnnna..........",  // 54
  "..................aaaaa...........",  // 55
];

export const CLIPS = {
  stand: { ms: 1400, frames: [STAND] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
// hero-style-render.mjs reads CLIPS.idle for its size and its 2x / 1x rows: the same walk.
CLIPS.idle = CLIPS.walk;
