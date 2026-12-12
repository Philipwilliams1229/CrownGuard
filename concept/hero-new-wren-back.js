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
  ".....abNac.aooooHHHHHhaaRaaRa.....",  // 11
  ".....abNac.aSoooHHhHHhaaCaCCa.....",  // 12
  "....abNac..aSooHHhHHhhaCaCaca.....",  // 13
  "....abNac..asaoHHhHhhhacacaca.....",  // 14
  "....abnac...asHHhHHhha.aaaaaa.....",  // 15
  "....abNac....aahaGgaa..abbNna.....",  // 16
  "...abNac....aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvvaoHHhaFFabNnna.....",  // 18
  "...abnac..avvvFaoHhaFFabNnna......",  // 19
  "...abNac.avvFFFFaHhaFFabNnna......",  // 20
  "..abNac..avFFFFaaHaFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaaFFFFabNnna......",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaaaaavFFFavFFFfFaNnnnaaa.....",  // 26
  "..aNakSsaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNaSSsa.avFFaFFFFfFaaaaafaa.....",  // 28
  "..aNasssa.aaaaaFFFFffFffffaa......",  // 29
  "..aNaaaa..abNNaFFFFffFffffa.......",  // 30
  "..aNnac...aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "...aNnac.aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaFaFFfaFFfffa.........",  // 37
  "...aNnac..aabaaaaaaaaaaa..........",  // 38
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
  ".....abNac.aooooHHHHHhaaRaaRa.....",  // 12
  ".....abNac.aSoooHHhHHhaaCaCCa.....",  // 13
  "....abNac..aSooHHhHHhhaCaCaca.....",  // 14
  "....abNac..asaoHHhHhhhacacaca.....",  // 15
  "....abnac...asHHhHHhha.aaaaaa.....",  // 16
  "....abNac....aahaGgaa..abbNna.....",  // 17
  "...abNac....aaaaoHHhaaaabNnna.....",  // 18
  "...abNac...avvvaoHHhaFFabNnna.....",  // 19
  "...abnac..avvvFaoHhaFFabNnna......",  // 20
  "...abNac.avvFFFFaHhaFFabNnna......",  // 21
  "..abNac..avFFFFaaHaFFFaGgGga......",  // 22
  "..abNac.aFaFFFanaaFFFFabNnna......",  // 23
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 24
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 25
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 26
  "..abNaaaaavFFFavFFFfFaNnnnaaa.....",  // 27
  "..aNakSsaavFFFavFFFfFannnnaaa.....",  // 28
  "..aNaSSsa.avFFaFFFFfFaaaaafaa.....",  // 29
  "..aNasssa.aaaaaFFFFffFffffaa......",  // 30
  "..aNaaaa..abNNaFFFFffFffffa.......",  // 31
  "..aNnac...aaaaaFFFFffFffffa.......",  // 32
  "..aNnac...avFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFffffa.......",  // 34
  "..aNnac..avFFFaFFFfffFfffa........",  // 35
  "..aNnac..aFFFFaFFFfffFfffa........",  // 36
  "...aNnac.aFFfFaFFffffFfffa........",  // 37
  "...aNnac.aFfaFaFFfaFFfffa.........",  // 38
  "...aNnac..aabaaaaaaaaaaa..........",  // 39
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
  ".....abNac.aooooHHHHHhaaRaaRa.....",  // 11
  ".....abNac.aSoooHHhHHhaaCaCCa.....",  // 12
  "....abNac..aSooHHhHHhhaCaCaca.....",  // 13
  "....abNac..asaoHHhHhhhacacaca.....",  // 14
  "....abnac...asHHhHHhha.aaaaaa.....",  // 15
  "....abNac....aahaGgaa..abbNna.....",  // 16
  "...abNac....aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvvaoHHhaFFabNnna.....",  // 18
  "...abnac..avvvFaoHhaFFabNnna......",  // 19
  "...abNac.avvFFFFaHhaFFabNnna......",  // 20
  "..abNac..avFFFFaaHaFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaaFFFFabNnna......",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaa......",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaaaaavFFFavFFFfFaNnnnaaa.....",  // 26
  "..aNakSsaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNaSSsa.avFFaFFFFfFaaaaafaa.....",  // 28
  "..aNasssa.aaaaaFFFFffFffffasa.....",  // 29
  "..aNaaaa..abNNaFFFFffFffffaa......",  // 30
  "..aNnac...aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "...aNnac.aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaaFFfaFFfffa..........",  // 37
  "...aNnac..aabaaaaaaaaaaa..........",  // 38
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
  ".....abnac.aooooHHHHHhaaRaaRa.....",  // 11
  ".....abNac.aSoooHHhHHhaaCaCCa.....",  // 12
  ".....abNac.aSooHHhHHhhaCaCaca.....",  // 13
  "....abNac..asaoHHhHhhhacacaca.....",  // 14
  "....abNac...asHHhHHhha.aaaaaa.....",  // 15
  "....abnac....aahaGgaa..abbNna.....",  // 16
  "....abNac...aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvvvaoHHhaFabNnna.....",  // 18
  "...abNac..avvvFFaoHhaFabNnna......",  // 19
  "...abnac.avvFFFFaaHhaFabNnna......",  // 20
  "...abNac.avFFFFanaHaFFaGgGga......",  // 21
  "..abNac..aFFFFanaFaFFFabNnna......",  // 22
  "..abNac.aFaFfaFFFfaFFabNnnaa......",  // 23
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaabNnaFFFavFFFfFaNnnnaaa.....",  // 26
  "..abNaaaaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNakSsa.avFFaFFFFfFaaaaafaa.....",  // 28
  "..aNaSSsa.aaaaaFFFFffFffffasa.....",  // 29
  "..aNasssa.abNNaFFFFffFffffaa......",  // 30
  "..aNaaaa..aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "..aNnac..aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaaFFfaFFfffa..........",  // 37
  "...aNnac..aabaaaaaaaaaaa..........",  // 38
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
  ".....abnac.aooooHHHHHha.aRaaRa....",  // 11
  ".....abNac.aSoooHHhHHha.aCaCCa....",  // 12
  ".....abNac.aSooHHhHHhhaaCaCaca....",  // 13
  "....abNac..asaoHHhHhhhaacacaca....",  // 14
  "....abNac...asHHhHHhha.aaaaaa.....",  // 15
  "....abnac....aahaGgaa..abbNna.....",  // 16
  "....abNac...aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvvvaoHHhaFabNnna.....",  // 18
  "...abNac..avvvFFaoHhaFabNnna......",  // 19
  "...abnac.avvFFFFaaHhaFabNnna......",  // 20
  "...abNac.avFFFFanaHaFFaGgGga......",  // 21
  "..abNac..aFFFFanaFaFFFabNnna......",  // 22
  "..abNac.aFaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaabNnaFFFavFFFfFaNnnnaaa.....",  // 26
  "..abNaaaaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNakSsa.avFFaFFFFfFaaaaafaa.....",  // 28
  "..aNaSSsa.aaaaaFFFFffFffffaa......",  // 29
  "..aNasssa.abNNaFFFFffFffffa.......",  // 30
  "..aNaaaa..aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "..aNnac..aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaFaFFfaFFfffa.........",  // 37
  "...aNnac..aabaaaaaaaaaaa..........",  // 38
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
  ".....abnac.aooooHHHHHha.aRaaRa....",  // 12
  ".....abNac.aSoooHHhHHha.aCaCCa....",  // 13
  ".....abNac.aSooHHhHHhhaaCaCaca....",  // 14
  "....abNac..asaoHHhHhhhaacacaca....",  // 15
  "....abNac...asHHhHHhha.aaaaaa.....",  // 16
  "....abnac....aahaGgaa..abbNna.....",  // 17
  "....abNac...aaaaoHHhaaaabNnna.....",  // 18
  "...abNac...avvvaoHHhaFFabNnna.....",  // 19
  "...abNac..avvvFaoHhaFFabNnna......",  // 20
  "...abnac.avvFFFFaHhaFFabNnna......",  // 21
  "...abNac.avFFFFaaHaFFFaGgGga......",  // 22
  "..abNac..aFFFFanaaFFFFabNnna......",  // 23
  "..abNac.aFaFfaFFFfaFFabNnnaaa.....",  // 24
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 25
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 26
  "..abNaabNnaFFFavFFFfFaNnnnaaa.....",  // 27
  "..abNaaaaavFFFavFFFfFannnnaaa.....",  // 28
  "..aNakSsa.avFFaFFFFfFaaaaafaa.....",  // 29
  "..aNaSSsa.aaaaaFFFFffFffffaa......",  // 30
  "..aNasssa.abNNaFFFFffFffffa.......",  // 31
  "..aNaaaa..aaaaaFFFFffFffffa.......",  // 32
  "..aNnac...avFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFffffa.......",  // 34
  "..aNnac..avFFFaFFFfffFfffa........",  // 35
  "..aNnac..aFFFFaFFFfffFfffa........",  // 36
  "..aNnac..aFFfFaFFffffFfffa........",  // 37
  "...aNnac.aFfaFaFFfaFFfffa.........",  // 38
  "...aNnac..aabaaaaaaaaaaa..........",  // 39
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
  ".....abnac.aooooHHHHHhaaRaaRa.....",  // 11
  ".....abNac.aSoooHHhHHhaaCaCCa.....",  // 12
  ".....abNac.aSooHHhHHhhaCaCaca.....",  // 13
  "....abNac..asaoHHhHhhhacacaca.....",  // 14
  "....abNac...asHHhHHhha.aaaaaa.....",  // 15
  "....abnac....aahaGgaa..abbNna.....",  // 16
  "....abNac...aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvvaoHHhaFFabNnna.....",  // 18
  "...abNac..avvvFaoHhaFFabNnna......",  // 19
  "...abnac.avvFFFFaHhaFFabNnna......",  // 20
  "...abNac.avFFFFaaHaFFFaGgGga......",  // 21
  "..abNac..aFFFFanaaFFFFabNnnaa.....",  // 22
  "..abNac.aFaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abnacaFfaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaabNnaFFFavFFFfFaNnnnaaa.....",  // 26
  "..abNaaaaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNakSsa.avFFaFFFFfFaaaaafa......",  // 28
  "..aNaSSsa.aaaaaFFFFffFffffa.......",  // 29
  "..aNasssa.abNNaFFFFffFffffa.......",  // 30
  "..aNaaaa..aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "..aNnac..aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaFFaFFfaFFfffa........",  // 37
  "...aNnac..aabaaaaaaaaaaaa.........",  // 38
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
  ".....abNac.aooooHHHHHhaaRaaRa.....",  // 11
  ".....abNac.aSoooHHhHHhaaCaCCa.....",  // 12
  "....abNac..aSooHHhHHhhaCaCaca.....",  // 13
  "....abNac..asaoHHhHhhhacacaca.....",  // 14
  "....abnac...asHHhHHhha.aaaaaa.....",  // 15
  "....abNac....aahaGgaa..abbNna.....",  // 16
  "...abNac....aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvaoHHhaaFFabNnna.....",  // 18
  "...abnac..avvvaoHhaaFFabNnna......",  // 19
  "...abNac.avvFFFaHhaFFFabNnna......",  // 20
  "..abNac..avFFFFaHaFFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaFFFFFabNnnaa.....",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaaaaavFFFavFFFfFaNnnnaaa.....",  // 26
  "..aNakSsaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNaSSsa.avFFaFFFFfFaaaaafa......",  // 28
  "..aNasssa.aaaaaFFFFffFffffa.......",  // 29
  "..aNaaaa..abNNaFFFFffFffffa.......",  // 30
  "..aNnac...aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "...aNnac.aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaFFaFFfaFFfffa........",  // 37
  "...aNnac..aabaaaaaaaaaaaa.........",  // 38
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
  ".....abNac.aooooHHHHHhaRaaRa......",  // 11
  ".....abNac.aSoooHHhHHhaCaCCa......",  // 12
  "....abNac..aSooHHhHHhaCaCaca......",  // 13
  "....abNac..asaoHHhHhhacacaca......",  // 14
  "....abnac...asHHhHHhha.aaaaaa.....",  // 15
  "....abNac....aahaGgaa..abbNna.....",  // 16
  "...abNac....aaaaoHHhaaaabNnna.....",  // 17
  "...abNac...avvaoHHhaaFFabNnna.....",  // 18
  "...abnac..avvvaoHhaaFFabNnna......",  // 19
  "...abNac.avvFFFaHhaFFFabNnna......",  // 20
  "..abNac..avFFFFaHaFFFFaGgGga......",  // 21
  "..abNac.aFaFFFanaFFFFFabNnna......",  // 22
  "..abnacaFfaFfaFFFfaFFabNnnaaa.....",  // 23
  "..abNaabNnaaFaaaaaFaaabNnnaaa.....",  // 24
  "..abNaabNnaFFFavFFFfFabNnnaaa.....",  // 25
  "..abNaaaaavFFFavFFFfFaNnnnaaa.....",  // 26
  "..aNakSsaavFFFavFFFfFannnnaaa.....",  // 27
  "..aNaSSsa.avFFaFFFFfFaaaaafaa.....",  // 28
  "..aNasssa.aaaaaFFFFffFffffaa......",  // 29
  "..aNaaaa..abNNaFFFFffFffffa.......",  // 30
  "..aNnac...aaaaaFFFFffFffffa.......",  // 31
  "..aNnac...avFFaFFFfffFffffa.......",  // 32
  "..aNnac..avFFFaFFFfffFffffa.......",  // 33
  "..aNnac..avFFFaFFFfffFfffa........",  // 34
  "..aNnac..aFFFFaFFFfffFfffa........",  // 35
  "...aNnac.aFFfFaFFffffFfffa........",  // 36
  "...aNnac.aFfaFaFFfaFFfffa.........",  // 37
  "...aNnac..aabaaaaaaaaaaa..........",  // 38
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
