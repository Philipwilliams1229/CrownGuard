// Hero style round 22, step A2 (art/briefs/hero-style.md; art/HERO-DIRECTION.md): Captain Hale TURNED ROUND ON THE
// SPOT, three-quarter from behind. The pick is concept/hero-new-hale-face-3.js; what it shows on screen-left (the
// halberd in his near fist, the near pauldron and arm) is now on screen-right, what it shows on screen-right (the far
// pauldron, sleeve and hand, the narrow navy panel with its red lining) on screen-left. No face: the kettle helm's
// bowl and brim from behind, the steel coif under the brim, the back plate in two lames, the navy skirt (its gold
// diamond is on the front, wholly hidden) with the gold hem. Light upper left, re-shaded, never a mirrored drawing.
// CLIPS.stand: 2 frames, a 1 px breath above the waist and the tassel swaying; the halberd planted.
// CLIPS.walk: 8 frames, walking AWAY up the screen: each foot in its own column under its hip; the foot that steps
// lands two rows higher and a pixel smaller (farther away), slides back to the base row as the body passes over it,
// then lifts showing its sole. Body bobs 1 px down on the two contact frames (0, 4). The halberd is carried: the haft
// slides two rows up through the fist (the butt clears the ground), the far hand swings against the legs.
// Grid 34 x 58 (two rows over the pick's 56 for the carried halberd's spike; the figure's own size is the pick's).
// Literal grids written by scratchpad/hale_bk/gen.mjs from scratchpad/hale_bk/stand.txt.

export const NAME = "Captain Hale, from behind";
export const NOTE = "Turned round on the spot: kettle helm from behind, steel coif, back plate, navy skirt with the gold hem, the halberd in his near fist on the right, the far arm and its navy panel with the red lining on the left.";

export const LEGEND = {
  a: "#050824",
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  b: "#2c3f74", B: "#4463a4", c: "#6a8cc6",
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  g: "#9c7426", G: "#d8ac40",
  n: "#4b434b", N: "#936e57",
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486",
  i: "#5a3a2c",
  o: "#b0605e",
};

const S0 = [
  "..................................",  // 0
  "..................................",  // 1
  "............................aa....",  // 2
  "...........................alma...",  // 3
  ".......................aaaaalma...",  // 4
  "......................awllmalma...",  // 5
  ".............aaaa....awllmmdlmaa..",  // 6
  "...........aalwmdaa..awlmmmdlmmda.",  // 7
  "..........adllmmmdda.almmmddlmada.",  // 8
  "..........admlmmddda.almmdddlmaaa.",  // 9
  ".......aaaadmmmddddaaaalmddalma...",  // 10
  "......amlwlaaaaaaaamdddaaaaalma...",  // 11
  ".......amllllllmmmmddda..aaaGGa...",  // 12
  "........aammmmmmddddaa..aPRaNna...",  // 13
  "..........adddddddda....aRRaNna...",  // 14
  "..........admmmmddda....aRraNna...",  // 15
  "..........amlmmmddda.....aaaNna...",  // 16
  "..........amllmmddda.......aNna...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNNa...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNna...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNNa...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbadmdaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbamldaabBcBBBBBba.....aNna...",  // 35
  "...aBbadddaabBccBBBBbba....aNna...",  // 36
  "...aBbaaaaaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNna...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNNa...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNna...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNNa...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......admdda...admmmda....aNna...",  // 50
  ".......admdda...admmdda....aNna...",  // 51
  ".......adddda...addmdda....aNna...",  // 52
  ".......adddda...addddda....aNna...",  // 53
  ".......aaaaaa...aaaaaaa....aNNa...",  // 54
  ".......aNNNna...aNNNNna....adma...",  // 55
  "......aNnnnna..aNNnnnna....adda...",  // 56
  "......aaaaaaa..aaaaaaaa....aaaa...",  // 57
];

const S1 = [
  "..................................",  // 0
  "..................................",  // 1
  "............................aa....",  // 2
  "...........................alma...",  // 3
  "......................aaaaaalma...",  // 4
  ".............aaaa....awwllmalma...",  // 5
  "...........aalwmdaa..awllmmdlmaa..",  // 6
  "..........adllmmmdda.allmmmdlmmda.",  // 7
  "..........admlmmddda.almmmddlmada.",  // 8
  ".......aaaadmmmddddaaaammdddlmaaa.",  // 9
  "......amlwlaaaaaaaamdddlmddalma...",  // 10
  ".......amllllllmmmmdddaaaaaalma...",  // 11
  "........aammmmmmddddaa...aaaGGa...",  // 12
  "..........adddddddda....aPRaNna...",  // 13
  "..........admmmmddda....aRRaNna...",  // 14
  "..........amlmmmddda...aRraaNna...",  // 15
  "..........amllmmddda....aaaaNna...",  // 16
  "..........admmmmddda.......aNna...",  // 17
  "...........addmmdda........aNna...",  // 18
  "..........aaaaaaaaaaaaaaa..aNNa...",  // 19
  "......aaaaadmmlmmddamllwma.aNna...",  // 20
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 21
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 22
  "...aaammddamllwmmmdammmddddaNna...",  // 23
  "...abaaaaaamlwlmmddammddddaaNna...",  // 24
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNNa...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbadmdaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbamldaabBcBBBBBba.....aNna...",  // 35
  "...aBbadddaabBccBBBBbba....aNna...",  // 36
  "...aBbaaaaaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNna...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNNa...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNna...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNNa...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......admdda...admmmda....aNna...",  // 50
  ".......admdda...admmdda....aNna...",  // 51
  ".......adddda...addmdda....aNna...",  // 52
  ".......adddda...addddda....aNna...",  // 53
  ".......aaaaaa...aaaaaaa....aNNa...",  // 54
  ".......aNNNna...aNNNNna....adma...",  // 55
  "......aNnnnna..aNNnnnna....adda...",  // 56
  "......aaaaaaa..aaaaaaaa....aaaa...",  // 57
];

const W0 = [
  "..................................",  // 0
  "............................aa....",  // 1
  "...........................alma...",  // 2
  ".......................aaaaalma...",  // 3
  ".......................wllmalma...",  // 4
  ".......................llmmdlmaa..",  // 5
  "......................almmmdlmmda.",  // 6
  ".............aaaa....awmmmddlmada.",  // 7
  "...........aalwmdaa..awmmdddlmaaa.",  // 8
  "..........adllmmmdda.allmddalma...",  // 9
  "..........admlmmddda.alaaaaalma...",  // 10
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 11
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 12
  ".......amllllllmmmmddda.aRRaNna...",  // 13
  "........aammmmmmddddaa..aRraNna...",  // 14
  "..........adddddddda.....aaaNna...",  // 15
  "..........admmmmddda.......aNna...",  // 16
  "..........amlmmmddda.......aNna...",  // 17
  "..........amllmmddda.......aNNa...",  // 18
  "..........admmmmddda.......aNna...",  // 19
  "...........addmmdda........aNna...",  // 20
  "..........aaaaaaaaaaaaaaa..aNna...",  // 21
  "......aaaaadmmlmmddamllwma.aNna...",  // 22
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 23
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 24
  "...aaammddamllwmmmdammmddddaNNa...",  // 25
  "...abaaaaaamlwlmmddammddddaaNna...",  // 26
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 27
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 28
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 29
  "...aBbabbbadmlmmddda..abBBBbana...",  // 30
  "...aBbabbbadmmmdddda....abBBbaa...",  // 31
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 32
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 33
  "...aBbadmdaaaaaaaaaaaa...admmmda..",  // 34
  "...aBbamldaabBcBBBBBba...aaaaaaa..",  // 35
  "...aBbadddaabBcBBBBBba.....aNna...",  // 36
  "...aBbaaaaaabBccBBBBbba....aNna...",  // 37
  "...aBbaBbbaabBBcBBBBbba....aNna...",  // 38
  "...aBbRaBbbabBBBBBBBbba....aNNa...",  // 39
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 40
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 41
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 42
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 43
  "...aBbRammdda...ammmdda....aNna...",  // 44
  "...aaaaamnNnda..amnNNnd....aNna...",  // 45
  ".......aammdaa..aammmda....aNNa...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......admdda...addmdda....aNna...",  // 50
  ".......admdda...addddda....aNna...",  // 51
  ".......adddda...aaaaaaa....aNna...",  // 52
  ".......adddda...aNNNna.....aNNa...",  // 53
  ".......aaaaaa..aNNnnna.....adma...",  // 54
  ".......aNNNna..aaaaaaa.....adda...",  // 55
  "......annnnna..............aaaa...",  // 56
  "......aaaaaaa.....................",  // 57
];

const W1 = [
  "............................aa....",  // 0
  "...........................alma...",  // 1
  ".......................aaaaalma...",  // 2
  ".......................wllmalma...",  // 3
  ".......................llmmdlmaa..",  // 4
  "......................almmmdlmmda.",  // 5
  ".............aaaa....awmmmddlmada.",  // 6
  "...........aalwmdaa..awmmdddlmaaa.",  // 7
  "..........adllmmmdda.allmddalma...",  // 8
  "..........admlmmddda.alaaaaalma...",  // 9
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 10
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 11
  ".......amllllllmmmmddda.aRRaNna...",  // 12
  "........aammmmmmddddaa..aRraNna...",  // 13
  "..........adddddddda.....aaaNna...",  // 14
  "..........admmmmddda.......aNna...",  // 15
  "..........amlmmmddda.......aNna...",  // 16
  "..........amllmmddda.......aNNa...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNna...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNNa...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbadmdaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbamldaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbadddaabBcBBBBBba.....aNna...",  // 35
  "...aBbaaaaaabBccBBBBbba....aNna...",  // 36
  "...aBbaBbbaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNNa...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNNa...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......admdda...addmdda....aNna...",  // 50
  ".......adddda...addddda....aNna...",  // 51
  ".......adddda...aaaaaaa....aNNa...",  // 52
  ".......aaaaaa...aNNNna.....adma...",  // 53
  ".......aNNNna..aNNnnna.....adda...",  // 54
  ".......annnna..aaaaaaa.....aaaa...",  // 55
  "........aaaa......................",  // 56
  "..................................",  // 57
];

const W2 = [
  "............................aa....",  // 0
  "...........................alma...",  // 1
  ".......................aaaaalma...",  // 2
  ".......................wllmalma...",  // 3
  ".......................llmmdlmaa..",  // 4
  "......................almmmdlmmda.",  // 5
  ".............aaaa....awmmmddlmada.",  // 6
  "...........aalwmdaa..awmmdddlmaaa.",  // 7
  "..........adllmmmdda.allmddalma...",  // 8
  "..........admlmmddda.alaaaaalma...",  // 9
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 10
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 11
  ".......amllllllmmmmddda.aRRaNna...",  // 12
  "........aammmmmmddddaa.aRraaNna...",  // 13
  "..........adddddddda....aaaaNna...",  // 14
  "..........admmmmddda.......aNna...",  // 15
  "..........amlmmmddda.......aNna...",  // 16
  "..........amllmmddda.......aNNa...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNna...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNNa...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbadmdaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbamldaabBcBBBBBba.....aNna...",  // 35
  "...aBbadddaabBccBBBBbba....aNna...",  // 36
  "...aBbaaaaaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNNa...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNNa...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......adddda...admmdda....aNna...",  // 50
  ".......adddda...addmdda....aNna...",  // 51
  ".......aaaaaa...addddda....aNNa...",  // 52
  ".......aNNNna...aaaaaaa....adma...",  // 53
  ".......annnna...aNNNNna....adda...",  // 54
  "........aaaa...aNNnnnna....aaaa...",  // 55
  "...............aaaaaaaa...........",  // 56
  "..................................",  // 57
];

const W3 = [
  "............................aa....",  // 0
  "...........................alma...",  // 1
  ".......................aaaaalma...",  // 2
  ".......................wllmalma...",  // 3
  ".......................llmmdlmaa..",  // 4
  "......................almmmdlmmda.",  // 5
  ".............aaaa....awmmmddlmada.",  // 6
  "...........aalwmdaa..awmmdddlmaaa.",  // 7
  "..........adllmmmdda.allmddalma...",  // 8
  "..........admlmmddda.alaaaaalma...",  // 9
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 10
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 11
  ".......amllllllmmmmddda.aRRaNna...",  // 12
  "........aammmmmmddddaa.aRraaNna...",  // 13
  "..........adddddddda....aaaaNna...",  // 14
  "..........admmmmddda.......aNna...",  // 15
  "..........amlmmmddda.......aNna...",  // 16
  "..........amllmmddda.......aNNa...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNna...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNNa...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbadmdaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbamldaabBcBBBBBba.....aNna...",  // 35
  "...aBbadddaabBccBBBBbba....aNna...",  // 36
  "...aBbaaaaaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNNa...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNNa...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......adddda...admmmda....aNna...",  // 50
  ".......adddda...admmdda....aNna...",  // 51
  ".......aaaaaa...addmdda....aNNa...",  // 52
  ".......aNNna....addddda....adma...",  // 53
  "......aNnnna....aaaaaaa....adda...",  // 54
  "......aaaaaa....aNNNNna....aaaa...",  // 55
  "...............aNNnnnna...........",  // 56
  "...............aaaaaaaa...........",  // 57
];

const W4 = [
  "..................................",  // 0
  "............................aa....",  // 1
  "...........................alma...",  // 2
  ".......................aaaaalma...",  // 3
  ".......................wllmalma...",  // 4
  ".......................llmmdlmaa..",  // 5
  "......................almmmdlmmda.",  // 6
  ".............aaaa....awmmmddlmada.",  // 7
  "...........aalwmdaa..awmmdddlmaaa.",  // 8
  "..........adllmmmdda.allmddalma...",  // 9
  "..........admlmmddda.alaaaaalma...",  // 10
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 11
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 12
  ".......amllllllmmmmddda.aRRaNna...",  // 13
  "........aammmmmmddddaa..aRraNna...",  // 14
  "..........adddddddda.....aaaNna...",  // 15
  "..........admmmmddda.......aNna...",  // 16
  "..........amlmmmddda.......aNna...",  // 17
  "..........amllmmddda.......aNNa...",  // 18
  "..........admmmmddda.......aNna...",  // 19
  "...........addmmdda........aNna...",  // 20
  "..........aaaaaaaaaaaaaaa..aNna...",  // 21
  "......aaaaadmmlmmddamllwma.aNna...",  // 22
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 23
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 24
  "...aaammddamllwmmmdammmddddaNNa...",  // 25
  "...abaaaaaamlwlmmddammddddaaNna...",  // 26
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 27
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 28
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 29
  "...aBbabbbadmlmmddda..abBBBbana...",  // 30
  "...aBbabbbadmmmdddda....abBBbaa...",  // 31
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 32
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 33
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 34
  "...aBbaBbbaabBcBBBBBba...aaaaaaa..",  // 35
  "...aBbadmdaabBcBBBBBba.....aNna...",  // 36
  "...aBbamldaabBccBBBBbba....aNna...",  // 37
  "...aBbadddaabBBcBBBBbba....aNna...",  // 38
  "...aBbRaaaaabBBBBBBBbba....aNNa...",  // 39
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 40
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 41
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 42
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 43
  "...aBbRammdda...ammmdda....aNna...",  // 44
  "...aaaaamnNnda..amnNNnd....aNna...",  // 45
  ".......aammdaa..aammmda....aNNa...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......adddda...admmmda....aNna...",  // 50
  ".......adddda...admmdda....aNna...",  // 51
  ".......aaaaaa...addmdda....aNna...",  // 52
  ".......aNNna....addddda....aNNa...",  // 53
  "......aNnnna....aaaaaaa....adma...",  // 54
  "......aaaaaa....aNNNNna....adda...",  // 55
  "...............annnnnna....aaaa...",  // 56
  "...............aaaaaaaa...........",  // 57
];

const W5 = [
  "............................aa....",  // 0
  "...........................alma...",  // 1
  ".......................aaaaalma...",  // 2
  ".......................wllmalma...",  // 3
  ".......................llmmdlmaa..",  // 4
  "......................almmmdlmmda.",  // 5
  ".............aaaa....awmmmddlmada.",  // 6
  "...........aalwmdaa..awmmdddlmaaa.",  // 7
  "..........adllmmmdda.allmddalma...",  // 8
  "..........admlmmddda.alaaaaalma...",  // 9
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 10
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 11
  ".......amllllllmmmmddda.aRRaNna...",  // 12
  "........aammmmmmddddaa..aRraNna...",  // 13
  "..........adddddddda.....aaaNna...",  // 14
  "..........admmmmddda.......aNna...",  // 15
  "..........amlmmmddda.......aNna...",  // 16
  "..........amllmmddda.......aNNa...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNna...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNNa...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbaBbbaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbadmdaabBcBBBBBba.....aNna...",  // 35
  "...aBbamldaabBccBBBBbba....aNna...",  // 36
  "...aBbadddaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaaaaabBBBBBBBbba....aNNa...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNNa...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......adddda...admmdda....aNna...",  // 50
  ".......adddda...addmdda....aNna...",  // 51
  ".......aaaaaa...addddda....aNNa...",  // 52
  ".......aNNna....aaaaaaa....adma...",  // 53
  "......aNnnna....aNNNNna....adda...",  // 54
  "......aaaaaa....annnnna....aaaa...",  // 55
  ".................aaaaa............",  // 56
  "..................................",  // 57
];

const W6 = [
  "............................aa....",  // 0
  "...........................alma...",  // 1
  ".......................aaaaalma...",  // 2
  ".......................wllmalma...",  // 3
  ".......................llmmdlmaa..",  // 4
  "......................almmmdlmmda.",  // 5
  ".............aaaa....awmmmddlmada.",  // 6
  "...........aalwmdaa..awmmdddlmaaa.",  // 7
  "..........adllmmmdda.allmddalma...",  // 8
  "..........admlmmddda.alaaaaalma...",  // 9
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 10
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 11
  ".......amllllllmmmmddda.aRRaNna...",  // 12
  "........aammmmmmddddaa.aRraaNna...",  // 13
  "..........adddddddda....aaaaNna...",  // 14
  "..........admmmmddda.......aNna...",  // 15
  "..........amlmmmddda.......aNna...",  // 16
  "..........amllmmddda.......aNNa...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNna...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNNa...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbadmdaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbamldaabBcBBBBBba.....aNna...",  // 35
  "...aBbadddaabBccBBBBbba....aNna...",  // 36
  "...aBbaaaaaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNNa...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNNa...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......admdda...addmdda....aNna...",  // 50
  ".......adddda...addddda....aNna...",  // 51
  ".......adddda...aaaaaaa....aNNa...",  // 52
  ".......aaaaaa...aNNNNna....adma...",  // 53
  ".......aNNNna...annnnna....adda...",  // 54
  "......aNnnnna....aaaaa.....aaaa...",  // 55
  "......aaaaaaa.....................",  // 56
  "..................................",  // 57
];

const W7 = [
  "............................aa....",  // 0
  "...........................alma...",  // 1
  ".......................aaaaalma...",  // 2
  ".......................wllmalma...",  // 3
  ".......................llmmdlmaa..",  // 4
  "......................almmmdlmmda.",  // 5
  ".............aaaa....awmmmddlmada.",  // 6
  "...........aalwmdaa..awmmdddlmaaa.",  // 7
  "..........adllmmmdda.allmddalma...",  // 8
  "..........admlmmddda.alaaaaalma...",  // 9
  ".......aaaadmmmddddaaaa..aaaGGa...",  // 10
  "......amlwlaaaaaaaamddd.aPRaNna...",  // 11
  ".......amllllllmmmmddda.aRRaNna...",  // 12
  "........aammmmmmddddaa.aRraaNna...",  // 13
  "..........adddddddda....aaaaNna...",  // 14
  "..........admmmmddda.......aNna...",  // 15
  "..........amlmmmddda.......aNna...",  // 16
  "..........amllmmddda.......aNNa...",  // 17
  "..........admmmmddda.......aNna...",  // 18
  "...........addmmdda........aNna...",  // 19
  "..........aaaaaaaaaaaaaaa..aNna...",  // 20
  "......aaaaadmmlmmddamllwma.aNna...",  // 21
  ".....amlmdadmmmmdddamlwlmmaaNna...",  // 22
  ".....ammddaaaaaaaaaamllmmddaNna...",  // 23
  "...aaammddamllwmmmdammmddddaNNa...",  // 24
  "...abaaaaaamlwlmmddammddddaaNna...",  // 25
  "...aBbaBbbamllmmmddaaaaaaaaaNna...",  // 26
  "...aBbaBbbamlmmmdddaabBcBBbaNna...",  // 27
  "...aBbaBbbaaaaaaaaaa.abBcBBbana...",  // 28
  "...aBbabbbadmlmmddda..abBBBbana...",  // 29
  "...aBbabbbadmmmdddda....abBBbaa...",  // 30
  "...aBbaBbbaaaaaaaaaaa...aaaaaaaa..",  // 31
  "...aBbabbbaNNNNNNnnna....amlwmma..",  // 32
  "...aBbaaaaaaaaaaaaaaaa...admmmda..",  // 33
  "...aBbadmdaabBcBBBBBba...aaaaaaa..",  // 34
  "...aBbamldaabBcBBBBBba.....aNna...",  // 35
  "...aBbadddaabBccBBBBbba....aNna...",  // 36
  "...aBbaaaaaabBBcBBBBbba....aNna...",  // 37
  "...aBbRaBbbabBBBBBBBbba....aNNa...",  // 38
  "...aBbRaBbbabbBBBBBBbba....aNna...",  // 39
  "...aBbRabbbabbbBBBBbbba....aNna...",  // 40
  "...aBbRagggaGGGGGGGGGga....aNna...",  // 41
  "...aBbRaaaaaaaaaaaaaaaa....aNna...",  // 42
  "...aBbRammdda...amllmda....aNna...",  // 43
  "...aaaaammdda...ammmdda....aNna...",  // 44
  ".......amnNnda..amnNNnd....aNNa...",  // 45
  ".......aammdaa..aammmda....aNna...",  // 46
  ".......amlmda...amlwmda....aNna...",  // 47
  ".......ammmda...amllmda....aNna...",  // 48
  ".......ammdda...ammlmda....aNna...",  // 49
  ".......admdda...addmdda....aNna...",  // 50
  ".......admdda...addddda....aNna...",  // 51
  ".......adddda...aaaaaaa....aNNa...",  // 52
  ".......adddda...aNNNna.....adma...",  // 53
  ".......aaaaaa..aNNnnna.....adda...",  // 54
  ".......aNNNna..aaaaaaa.....aaaa...",  // 55
  "......aNnnnna.....................",  // 56
  "......aaaaaaa.....................",  // 57
];

export const CLIPS = {
  stand: { ms: 1400, frames: [S0, S1] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
// the renderer's board-size rows read CLIPS.idle: the standing breath
CLIPS.idle = CLIPS.stand;
