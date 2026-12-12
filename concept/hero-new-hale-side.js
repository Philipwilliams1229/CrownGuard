// Hero style round 22, step A2 (art/briefs/hero-style.md; art/HERO-DIRECTION.md): Captain Hale in PROFILE, facing screen-right.
// On the picked figure concept/hero-new-hale-face-3.js: the same LEGEND letter for letter, the same height (feet on the last
// row, helm top 6), head size, kettle helm (the brim a thin ring from the side), grey moustache, steel coif, breastplate,
// navy gambeson sleeves, navy skirt with its gold hem, steel legs and leather boots; the halberd (the pick's own head and
// tassel) upright in his NEAR fist, held forward of the face. Grid 40 x 58 (two rows taller than the pick for the
// halberd: in the walk it is carried two rows off the ground). Far arm and far leg one tone darker.
// Literal grids written by scratchpad/hale_side/gen.mjs.
// For the attack (step B): near shoulder ~(16, 24), near fist round the haft at cols 26-32, rows 31-34;
// haft cols 27-30 (wood at 28-29); far shoulder ~(15, 23); hips (15-16, 39).

export const NAME = "Captain Hale, side view (facing right)";
export const NOTE = "Profile facing right: kettle helm, grey moustache, breastplate over navy gambeson, navy skirt with a gold hem, the halberd upright in his near fist ahead of his face, the red tassel trailing as he walks.";

export const LEGEND = {
  a: "#050824",
  d: "#4d5e79",
  m: "#8592a5",
  l: "#b3c0ce",
  w: "#dde5f1",
  b: "#2c3f74",
  B: "#4463a4",
  c: "#6a8cc6",
  r: "#6e1a28",
  R: "#a82c3a",
  P: "#cf4a54",
  g: "#9c7426",
  G: "#d8ac40",
  n: "#4b434b",
  N: "#936e57",
  s: "#8a5a4c",
  S: "#b5836a",
  k: "#d2a486",
  i: "#5a3a2c",
  o: "#b0605e"
};

const STAND = [
  "........................................",  // 0
  "........................................",  // 1
  "............................aa..........",  // 2
  "...........................alma.........",  // 3
  "...........................almaaaaa.....",  // 4
  "...........................almamllwa....",  // 5
  "...............aaaaa......aalmdmmllwa...",  // 6
  "..............amlwmda....admlmdmmmlwa...",  // 7
  ".............amllmmdda...adalmddmmmla...",  // 8
  ".............amlmmmdda...aaalmdddmmla...",  // 9
  "..........aaaadmmmmddaaa...almaddmlaa...",  // 10
  ".........amlwaaaaaaaaamdda.almaaaaa.....",  // 11
  ".........amllllllmmmmmddda.aGGaaa.......",  // 12
  "..........aammmmmmmmddddaa.aNnaPRa......",  // 13
  ".............aaaaaddddaa...aNnaRRa......",  // 14
  ".............adddaSaaSa....aNnaRra......",  // 15
  ".............adddaSliSa....aNnaaa.......",  // 16
  ".............adddaSSkSsa...aNna.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNNa.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNna.........",  // 24
  "...........aadmmmdddaddda..aNna.........",  // 25
  "...........aaaaaaaaaaaaa...aNNa.........",  // 26
  "...........aadacBBBbaada...aNna.........",  // 27
  "...........aaddacBBBcbaaa..aNna.........",  // 28
  "...........aBaaacBBBBBccbaaaNna.........",  // 29
  "..........aBbadmacBBBBBBBcbaNna.........",  // 30
  "..........aBbaddmaacBBBBBBaaaaaaa.......",  // 31
  "..........aBbanNNNNaaacBBBamlwmma.......",  // 32
  "...........aaaaaaaaaaaaacBadmmmda.......",  // 33
  "...........aabBcBBBBBba.aaaaaaaaa.......",  // 34
  "...........aabBcBBBBBBba...aNna.........",  // 35
  "...........abBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNna.........",  // 38
  "...........abbBBBBBBBBBba..aNna.........",  // 39
  "...........abbbBBBBBBBbba..aNNa.........",  // 40
  "...........agGGGGGGGGGGGa..aNna.........",  // 41
  "...........aaaaaaaaaaaaaa..aNna.........",  // 42
  "...........amalmmmda.......aNna.........",  // 43
  "...........amalmmmda.......aNna.........",  // 44
  "...........amalmwmda.......aNna.........",  // 45
  "...........amalmmmda.......aNna.........",  // 46
  "...........amalmmmda.......aNNa.........",  // 47
  "...........amalmmmda.......aNna.........",  // 48
  "...........amalmmmda.......aNna.........",  // 49
  "...........amalmmmda.......aNna.........",  // 50
  "..........amdalmmmda.......aNna.........",  // 51
  "..........amdalmmmda.......aNna.........",  // 52
  "..........amdalmmmda.......aNna.........",  // 53
  "..........amaalaaaaaa......aNNa.........",  // 54
  "...........annanNNNNnaa....adma.........",  // 55
  "...........annannNNNNNna...adda.........",  // 56
  "............aaaaaaaaaaa....aaaa.........",  // 57
];
const W0 = [
  ".............................aa.........",  // 0
  "............................alma........",  // 1
  "............................almaaaaa....",  // 2
  "............................almamllwa...",  // 3
  "...........................aalmdmmllwa..",  // 4
  "..........................admlmdmmmlwa..",  // 5
  "...............aaaaa......adalmddmmmla..",  // 6
  "..............amlwmda.....aaalmdddmmla..",  // 7
  ".............amllmmdda......almaddmlaa..",  // 8
  ".............amlmmmdda......almaaaaa....",  // 9
  "..........aaaadmmmmddaaa....aGGaaa......",  // 10
  ".........amlwaaaaaaaaamdda..aNnaRa......",  // 11
  ".........amllllllmmmmmddda..aNnaRa......",  // 12
  "..........aammmmmmmmddddaa..aNnaa.......",  // 13
  ".............aaaaaddddaa....aNna........",  // 14
  ".............adddaSaaSa.....aNna........",  // 15
  ".............adddaSliSa.....aNna........",  // 16
  ".............adddaSSkSsa....aNNa........",  // 17
  ".............adddasSllla....aNna........",  // 18
  "..............addasSosa.....aNna........",  // 19
  ".............aaaaaaaaa......aNna........",  // 20
  "............adaaaaaamdda....aNna........",  // 21
  "............aamlwlmdadda....aNna........",  // 22
  "............amllmmmddadda...aNna........",  // 23
  "............amlmmmdddadda...aNNa........",  // 24
  "............admmmdddaddda...aNna........",  // 25
  "............aaaaaaaaaaaa....aNna........",  // 26
  "............admacBBBbaaa....aNna........",  // 27
  "............addacBBBBcbaaa..aNna........",  // 28
  ".............aaaacBBBBBccbaaaNna........",  // 29
  ".............admlacBBBBBBBcbaNna........",  // 30
  ".............addmmaacBBBBBBaaaaaaa......",  // 31
  ".............anNNNNgaacBBBBamlwmma......",  // 32
  "............aaaaaaaaaaaaacBadmmmda......",  // 33
  "............abBcBBBBBbaa.aaaaaaaaa......",  // 34
  "............abBcBBBBBBba....aNna........",  // 35
  "...........abBccBBBBBBba....aNna........",  // 36
  "...........abBBcBBBBBBBba...aNna........",  // 37
  "...........abBBBBBBBBBBba...aNNa........",  // 38
  "...........abbBBBBBBBBBba...aNna........",  // 39
  "..........aabbbBBBBBBBbba...aNna........",  // 40
  "..........aagGGGGGGGGGGGa...aNna........",  // 41
  "..........aaaaaaaaaaaaaaa...aNna........",  // 42
  ".........amdddalmmmmda......aNna........",  // 43
  ".........amldddalmwmda......aNna........",  // 44
  "........amdddddalmmmmda.....aNNa........",  // 45
  "........amdddddalmmmmda.....aNna........",  // 46
  ".......amddddda.almmmda.....aNna........",  // 47
  "......amddddda..almmmmda....aNna........",  // 48
  "......amddddda..almmmmda....aNna........",  // 49
  ".....amddddda....almmmda....aNna........",  // 50
  ".....amddddda....almmmmda...aNna........",  // 51
  ".....aaaaaaa.....almmmmdaa..aNNa........",  // 52
  ".....annnnnaa.....aaaaaaNna.adma........",  // 53
  "......annnnnna....anNNNNNna.adda........",  // 54
  ".......aannnnna...annNNnaa..aaaa........",  // 55
  ".........aaaaa.....aaaaa................",  // 56
  "........................................",  // 57
];
const W1 = [
  "........................................",  // 0
  ".............................aa.........",  // 1
  "............................alma........",  // 2
  "............................almaaaaa....",  // 3
  "............................almamllwa...",  // 4
  "...........................aalmdmmllwa..",  // 5
  "..........................admlmdmmmlwa..",  // 6
  "...............aaaaa......adalmddmmmla..",  // 7
  "..............amlwmda.....aaalmdddmmla..",  // 8
  ".............amllmmdda......almaddmlaa..",  // 9
  ".............amlmmmdda......almaaaaa....",  // 10
  "..........aaaadmmmmddaaa....aGGaaa......",  // 11
  ".........amlwaaaaaaaaamdda..aNnaRa......",  // 12
  ".........amllllllmmmmmddda..aNnaRa......",  // 13
  "..........aammmmmmmmddddaa..aNnaa.......",  // 14
  ".............aaaaaddddaa....aNna........",  // 15
  ".............adddaSaaSa.....aNna........",  // 16
  ".............adddaSliSa.....aNna........",  // 17
  ".............adddaSSkSsa....aNNa........",  // 18
  ".............adddasSllla....aNna........",  // 19
  "..............addasSosa.....aNna........",  // 20
  ".............aaaaaaaaa......aNna........",  // 21
  "............adaaaaaamdda....aNna........",  // 22
  "............aamlwlmdadda....aNna........",  // 23
  "............amllmmmddadda...aNna........",  // 24
  "............amlmmmdddadda...aNNa........",  // 25
  "............admmmdddaddda...aNna........",  // 26
  "............aaaaaaaaaaaa....aNna........",  // 27
  "............admacBBBbaaa....aNna........",  // 28
  "............addacBBBBcbaaa..aNna........",  // 29
  ".............aaaacBBBBBccbaaaNna........",  // 30
  ".............admlacBBBBBBBcbaNna........",  // 31
  ".............addmmaacBBBBBBaaaaaaa......",  // 32
  ".............anNNNNgaacBBBBamlwmma......",  // 33
  "............aaaaaaaaaaaaacBadmmmda......",  // 34
  "............abBcBBBBBba..aaaaaaaaa......",  // 35
  "............abBcBBBBBBba....aNna........",  // 36
  "...........abBccBBBBBBba....aNna........",  // 37
  "...........abBBcBBBBBBBba...aNna........",  // 38
  "...........abBBBBBBBBBBba...aNNa........",  // 39
  "...........abbBBBBBBBBBba...aNna........",  // 40
  "...........abbbBBBBBBBbba...aNna........",  // 41
  "...........agGGGGGGGGGGGa...aNna........",  // 42
  "..........aaaaaaaaaaaaaaa...aNna........",  // 43
  "..........amdalmmmmda.......aNna........",  // 44
  ".........amdddalmmmda.......aNna........",  // 45
  ".......aamddldalmwmda.......aNNa........",  // 46
  ".....aammdddddalmmmda.......aNna........",  // 47
  "....ammdddddddalmmmda.......aNna........",  // 48
  "...amdddddddddalmmmda.......aNna........",  // 49
  "...amdddddddaaalmmmda.......aNna........",  // 50
  "...aaaaaadaa..almmmda.......aNna........",  // 51
  "...annnnnaa...almmmda.......aNna........",  // 52
  "....annnnnna..almmmmda......aNNa........",  // 53
  ".....aannnnna.almmmmda......adma........",  // 54
  ".......aaaaa..alaaaaaa......adda........",  // 55
  "...............anNNNNnaa....aaaa........",  // 56
  "...............annNNNNNna...............",  // 57
];
const W2 = [
  "............................aa..........",  // 0
  "...........................alma.........",  // 1
  "...........................almaaaaa.....",  // 2
  "...........................almamllwa....",  // 3
  "..........................aalmdmmllwa...",  // 4
  ".........................admlmdmmmlwa...",  // 5
  "...............aaaaa.....adalmddmmmla...",  // 6
  "..............amlwmda....aaalmdddmmla...",  // 7
  ".............amllmmdda.....almaddmlaa...",  // 8
  ".............amlmmmdda.....almaaaaa.....",  // 9
  "..........aaaadmmmmddaaa...aGGaaa.......",  // 10
  ".........amlwaaaaaaaaamdda.aNnaPRa......",  // 11
  ".........amllllllmmmmmddda.aNnaRRa......",  // 12
  "..........aammmmmmmmddddaa.aNnaRra......",  // 13
  ".............aaaaaddddaa...aNnaaa.......",  // 14
  ".............adddaSaaSa....aNna.........",  // 15
  ".............adddaSliSa....aNna.........",  // 16
  ".............adddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNNa.........",  // 24
  "............admmmdddaddda..aNna.........",  // 25
  "............aaaaaaaaaaaa...aNna.........",  // 26
  "............adacBBBbaada...aNna.........",  // 27
  "............addacBBBcbaaa..aNna.........",  // 28
  "............aaaacBBBBBccbaaaNna.........",  // 29
  "............aadmacBBBBBBBcbaNna.........",  // 30
  "............aaddmaacBBBBBBaaaaaaa.......",  // 31
  "............aanNNNNaaacBBBamlwmma.......",  // 32
  "............aaaaaaaaaaaacBadmmmda.......",  // 33
  "............abBcBBBBBba.aaaaaaaaa.......",  // 34
  "............abBcBBBBBBba...aNna.........",  // 35
  "...........abBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNNa.........",  // 38
  "..........abbBBBBBBBBBba...aNna.........",  // 39
  "..........abbbBBBBBBBbba...aNna.........",  // 40
  "..........agGGGGGGGGGGGa...aNna.........",  // 41
  "..........aaaaaaaaaaaaaa...aNna.........",  // 42
  "............aalmmmda.......aNna.........",  // 43
  "............aalmmmda.......aNna.........",  // 44
  "............aalwmmda.......aNNa.........",  // 45
  "...........amalmmmda.......aNna.........",  // 46
  "..........amdalmmmda.......aNna.........",  // 47
  ".........amddalmmmda.......aNna.........",  // 48
  "........amdddalmmmda.......aNna.........",  // 49
  "........amddalmmmmda.......aNna.........",  // 50
  ".......amdddalmmmmda.......aNna.........",  // 51
  ".......amaaaalmmmmda.......aNNa.........",  // 52
  "........annnalmmmmda.......adma.........",  // 53
  "........annnalaaaaaa.......adda.........",  // 54
  ".........aaaaanNNNNnaa.....aaaa.........",  // 55
  ".............annNNNNNna.................",  // 56
  "..............aaaaaaaa..................",  // 57
];
const W3 = [
  "............................aa..........",  // 0
  "...........................alma.........",  // 1
  "...........................almaaaaa.....",  // 2
  "...........................almamllwa....",  // 3
  "..........................aalmdmmllwa...",  // 4
  ".........................admlmdmmmlwa...",  // 5
  "...............aaaaa.....adalmddmmmla...",  // 6
  "..............amlwmda....aaalmdddmmla...",  // 7
  ".............amllmmdda.....almaddmlaa...",  // 8
  ".............amlmmmdda.....almaaaaa.....",  // 9
  "..........aaaadmmmmddaaa...aGGaaa.......",  // 10
  ".........amlwaaaaaaaaamdda.aNnaPRa......",  // 11
  ".........amllllllmmmmmddda.aNnaRRa......",  // 12
  "..........aammmmmmmmddddaa.aNnaRra......",  // 13
  ".............aaaaaddddaa...aNnaaa.......",  // 14
  ".............adddaSaaSa....aNna.........",  // 15
  ".............adddaSliSa....aNna.........",  // 16
  ".............adddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "...........aamlmmmdddadda..aNNa.........",  // 24
  "..........aBadmmmdddaddda..aNna.........",  // 25
  "..........aBaaaaaaaaaaaa...aNna.........",  // 26
  ".........aBbadacBBBbaada...aNna.........",  // 27
  ".........aBbaddacBBBcbaaa..aNna.........",  // 28
  ".........aBbbaaacBBBBBccbaaaNna.........",  // 29
  "........aBbbbadmacBBBBBBBcbaNna.........",  // 30
  "........aBbbbaddmaacBBBBBBaaaaaaa.......",  // 31
  "........aBbbbanNNNNaaacBBBamlwmma.......",  // 32
  ".........aaaaaaaaaaaaaaacBadmmmda.......",  // 33
  ".........admabBcBBBBBba.aaaaaaaaa.......",  // 34
  ".........addabBcBBBBBBba...aNna.........",  // 35
  ".........aaabBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNNa.........",  // 38
  "..........abbBBBBBBBBBba...aNna.........",  // 39
  "..........abbbBBBBBBBbba...aNna.........",  // 40
  "..........agGGGGGGGGGGGa...aNna.........",  // 41
  "..........aaaaaaaaaaaaaa...aNna.........",  // 42
  "...........almmmmdadda.....aNna.........",  // 43
  "...........almmmdaldda.....aNna.........",  // 44
  "...........alwmmdaddda.....aNNa.........",  // 45
  "..........almmmmdaddda.....aNna.........",  // 46
  "..........almmmdadddda.....aNna.........",  // 47
  "..........almmmdaddddda....aNna.........",  // 48
  ".........almmmmdaddddda....aNna.........",  // 49
  ".........almmmmdamdddda....aNna.........",  // 50
  ".........almmmdaamdddda....aNna.........",  // 51
  "........almmmmdaamddddaaa..aNNa.........",  // 52
  "........alaaaaaaamaaaaanna.adma.........",  // 53
  "........aanNNNnaaannnnnnna.adda.........",  // 54
  ".........aanNNNNnannnnnaa..aaaa.........",  // 55
  "..........aaanNNNnaaaaa.................",  // 56
  ".............aaaaa......................",  // 57
];
const W4 = [
  "...........................aa...........",  // 0
  "..........................alma..........",  // 1
  "..........................almaaaaa......",  // 2
  "..........................almamllwa.....",  // 3
  ".........................aalmdmmllwa....",  // 4
  "........................admlmdmmmlwa....",  // 5
  "...............aaaaa....adalmddmmmla....",  // 6
  "..............amlwmda...aaalmdddmmla....",  // 7
  ".............amllmmdda....almaddmlaa....",  // 8
  ".............amlmmmdda....almaaaaa......",  // 9
  "..........aaaadmmmmddaaa..aGGaaa........",  // 10
  ".........amlwaaaaaaaaamddaaNnaRa........",  // 11
  ".........amllllllmmmmmdddaaNnaRa........",  // 12
  "..........aammmmmmmmddddaaaNnaa.........",  // 13
  ".............aaaaaddddaa..aNna..........",  // 14
  ".............adddaSaaSa...aNna..........",  // 15
  ".............adddaSliSa...aNna..........",  // 16
  ".............adddaSSkSsa..aNNa..........",  // 17
  ".............adddasSllla..aNna..........",  // 18
  "..............addasSosa...aNna..........",  // 19
  ".............aaaaaaaaa....aNna..........",  // 20
  "............adaaaaaamdda..aNna..........",  // 21
  "............aamlwlmdadda..aNna..........",  // 22
  "...........aamllmmmddadda.aNna..........",  // 23
  "...........aamlmmmdddadda.aNNa..........",  // 24
  "..........aBadmmmdddaddda.aNna..........",  // 25
  ".........aBbaaaaaaaaaaaa..aNna..........",  // 26
  "........aBbbadacBBBbaada..aNna..........",  // 27
  ".......aBbbbaddacBBBcbaa..aNna..........",  // 28
  ".......aBbbbbaaacBBBBBcbaaaNna..........",  // 29
  "......aBbbbbaadmacBBBBBBcbaNna..........",  // 30
  "......aBbbba.addmaacBBBBBaaaaaaa........",  // 31
  ".......aaaaa.anNNNNaacBBBamlwmma........",  // 32
  ".......admdaaaaaaaaaaaacBadmmmda........",  // 33
  ".......adddaabBcBBBBBbaaaaaaaaaa........",  // 34
  ".......aaaaaabBcBBBBBBba..aNna..........",  // 35
  "...........abBccBBBBBBba..aNna..........",  // 36
  "...........abBBcBBBBBBBba.aNna..........",  // 37
  "...........abBBBBBBBBBBba.aNNa..........",  // 38
  "...........abbBBBBBBBBBba.aNna..........",  // 39
  "...........abbbBBBBBBBbba.aNna..........",  // 40
  "...........agGGGGGGGGGGGa.aNna..........",  // 41
  "...........aaaaaaaaaaaaaa.aNna..........",  // 42
  "..........almmmmdadda.....aNna..........",  // 43
  "..........alwmmdaldda.....aNna..........",  // 44
  ".........almmmmdadddda....aNNa..........",  // 45
  ".........almmmmdadddda....aNna..........",  // 46
  "........almmmmdamdddda....aNna..........",  // 47
  ".......almmmmdaamddddda...aNna..........",  // 48
  ".......almmmmdaamddddda...aNna..........",  // 49
  "......almmmmda..amdddda...aNna..........",  // 50
  "......almmmmda..amddddda..aNna..........",  // 51
  "......aaaaaaa...amdddddaa.aNNa..........",  // 52
  "......anNNNnaa...aaaaaannaadma..........",  // 53
  ".......anNNNNna..annnnnnnaadda..........",  // 54
  "........aanNNNna.annnnnaa.aaaa..........",  // 55
  "..........aaaaa...aaaaa.................",  // 56
  "........................................",  // 57
];
const W5 = [
  "........................................",  // 0
  "...........................aa...........",  // 1
  "..........................alma..........",  // 2
  "..........................almaaaaa......",  // 3
  "..........................almamllwa.....",  // 4
  ".........................aalmdmmllwa....",  // 5
  "........................admlmdmmmlwa....",  // 6
  "...............aaaaa....adalmddmmmla....",  // 7
  "..............amlwmda...aaalmdddmmla....",  // 8
  ".............amllmmdda....almaddmlaa....",  // 9
  ".............amlmmmdda....almaaaaa......",  // 10
  "..........aaaadmmmmddaaa..aGGaaa........",  // 11
  ".........amlwaaaaaaaaamddaaNnaRa........",  // 12
  ".........amllllllmmmmmdddaaNnaRa........",  // 13
  "..........aammmmmmmmddddaaaNnaa.........",  // 14
  ".............aaaaaddddaa..aNna..........",  // 15
  ".............adddaSaaSa...aNna..........",  // 16
  ".............adddaSliSa...aNna..........",  // 17
  ".............adddaSSkSsa..aNNa..........",  // 18
  ".............adddasSllla..aNna..........",  // 19
  "..............addasSosa...aNna..........",  // 20
  ".............aaaaaaaaa....aNna..........",  // 21
  "............adaaaaaamdda..aNna..........",  // 22
  "............aamlwlmdadda..aNna..........",  // 23
  "............amllmmmddadda.aNna..........",  // 24
  "...........aamlmmmdddadda.aNNa..........",  // 25
  "...........aadmmmdddaddda.aNna..........",  // 26
  "..........aBaaaaaaaaaaaa..aNna..........",  // 27
  "..........aBadacBBBbaada..aNna..........",  // 28
  ".........aBbaddacBBBcbaa..aNna..........",  // 29
  ".........aBbbaaacBBBBBcbaaaNna..........",  // 30
  "........aBbbbadmacBBBBBBcbaNna..........",  // 31
  "........aBbbbaddmaacBBBBBaaaaaaa........",  // 32
  "........aBbbbanNNNNaacBBBamlwmma........",  // 33
  ".........aaaaaaaaaaaaaacBadmmmda........",  // 34
  ".........admabBcBBBBBbaaaaaaaaaa........",  // 35
  ".........addabBcBBBBBBba..aNna..........",  // 36
  ".........aaabBccBBBBBBba..aNna..........",  // 37
  "...........abBBcBBBBBBBba.aNna..........",  // 38
  "...........abBBBBBBBBBBba.aNNa..........",  // 39
  "...........abbBBBBBBBBBba.aNna..........",  // 40
  "...........abbbBBBBBBBbba.aNna..........",  // 41
  "...........agGGGGGGGGGGGa.aNna..........",  // 42
  "...........aaaaaaaaaaaaaa.aNna..........",  // 43
  "...........almmmmdaa......aNna..........",  // 44
  "..........almmmmdada......aNna..........",  // 45
  "........aalmmwmmdada......aNNa..........",  // 46
  "......aallmmmmmmdada......aNna..........",  // 47
  ".....allmmmmmmmdadda......aNna..........",  // 48
  "....almmmmmmmmdaddda......aNna..........",  // 49
  "....almmmmmmdaadddda......aNna..........",  // 50
  "....aaaaaadaaamdddda......aNna..........",  // 51
  "....anNNNnaa.amdddda......aNna..........",  // 52
  ".....anNNNNnaamddddda.....aNNa..........",  // 53
  "......aanNNNnamddddda.....adma..........",  // 54
  "........aaaaaamaaaaaa.....adda..........",  // 55
  "..............annnnnnaa...aaaa..........",  // 56
  "..............annnnnnnna................",  // 57
];
const W6 = [
  "............................aa..........",  // 0
  "...........................alma.........",  // 1
  "...........................almaaaaa.....",  // 2
  "...........................almamllwa....",  // 3
  "..........................aalmdmmllwa...",  // 4
  ".........................admlmdmmmlwa...",  // 5
  "...............aaaaa.....adalmddmmmla...",  // 6
  "..............amlwmda....aaalmdddmmla...",  // 7
  ".............amllmmdda.....almaddmlaa...",  // 8
  ".............amlmmmdda.....almaaaaa.....",  // 9
  "..........aaaadmmmmddaaa...aGGaaa.......",  // 10
  ".........amlwaaaaaaaaamdda.aNnaPRa......",  // 11
  ".........amllllllmmmmmddda.aNnaRRa......",  // 12
  "..........aammmmmmmmddddaa.aNnaRra......",  // 13
  ".............aaaaaddddaa...aNnaaa.......",  // 14
  ".............adddaSaaSa....aNna.........",  // 15
  ".............adddaSliSa....aNna.........",  // 16
  ".............adddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNNa.........",  // 24
  "............admmmdddaddda..aNna.........",  // 25
  "............aaaaaaaaaaaa...aNna.........",  // 26
  "............adacBBBbaada...aNna.........",  // 27
  "............addacBBBcbaaa..aNna.........",  // 28
  "............aaaacBBBBBccbaaaNna.........",  // 29
  "............aadmacBBBBBBBcbaNna.........",  // 30
  "............aaddmaacBBBBBBaaaaaaa.......",  // 31
  "............aanNNNNaaacBBBamlwmma.......",  // 32
  "............aaaaaaaaaaaacBadmmmda.......",  // 33
  "............abBcBBBBBba.aaaaaaaaa.......",  // 34
  "............abBcBBBBBBba...aNna.........",  // 35
  "...........abBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNNa.........",  // 38
  "..........abbBBBBBBBBBba...aNna.........",  // 39
  "..........abbbBBBBBBBbba...aNna.........",  // 40
  "..........agGGGGGGGGGGGa...aNna.........",  // 41
  "..........aaaaaaaaaaaaaa...aNna.........",  // 42
  "............aalmmmda.......aNna.........",  // 43
  "............aalmmmmda......aNna.........",  // 44
  "............aalmwmmda......aNNa.........",  // 45
  "............almmmmmda......aNna.........",  // 46
  "...........almmmmmda.......aNna.........",  // 47
  "..........almmmmmda........aNna.........",  // 48
  ".........almmmmmdaa........aNna.........",  // 49
  ".........almmmmmdaa........aNna.........",  // 50
  "........almmmmmdada........aNna.........",  // 51
  "........alaaaaaadda........aNNa.........",  // 52
  ".........anNNNNnaaa........adma.........",  // 53
  ".........annNNNNNna........adda.........",  // 54
  "..........aaaaaaaanaa......aaaa.........",  // 55
  "............annnnnnnna..................",  // 56
  ".............aaaaaaaa...................",  // 57
];
const W7 = [
  "............................aa..........",  // 0
  "...........................alma.........",  // 1
  "...........................almaaaaa.....",  // 2
  "...........................almamllwa....",  // 3
  "..........................aalmdmmllwa...",  // 4
  ".........................admlmdmmmlwa...",  // 5
  "...............aaaaa.....adalmddmmmla...",  // 6
  "..............amlwmda....aaalmdddmmla...",  // 7
  ".............amllmmdda.....almaddmlaa...",  // 8
  ".............amlmmmdda.....almaaaaa.....",  // 9
  "..........aaaadmmmmddaaa...aGGaaa.......",  // 10
  ".........amlwaaaaaaaaamdda.aNnaPRa......",  // 11
  ".........amllllllmmmmmddda.aNnaRRa......",  // 12
  "..........aammmmmmmmddddaa.aNnaRra......",  // 13
  ".............aaaaaddddaa...aNnaaa.......",  // 14
  ".............adddaSaaSa....aNna.........",  // 15
  ".............adddaSliSa....aNna.........",  // 16
  ".............adddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNNa.........",  // 24
  "............admmmdddaddda..aNna.........",  // 25
  "............aaaaaaaaaaaa...aNna.........",  // 26
  "............adacBBBbaada...aNna.........",  // 27
  "............addacBBBcbaaa..aNna.........",  // 28
  ".............aaacBBBBBccbaaaNna.........",  // 29
  ".............admacBBBBBBBcbaNna.........",  // 30
  ".............addmaacBBBBBBaaaaaaa.......",  // 31
  ".............anNNNNaaacBBBamlwmma.......",  // 32
  "............aaaaaaaaaaaacBadmmmda.......",  // 33
  "............abBcBBBBBba.aaaaaaaaa.......",  // 34
  "............abBcBBBBBBba...aNna.........",  // 35
  "...........abBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNNa.........",  // 38
  "..........abbBBBBBBBBBba...aNna.........",  // 39
  "..........abbbBBBBBBBbba...aNna.........",  // 40
  "..........agGGGGGGGGGGGa...aNna.........",  // 41
  "..........aaaaaaaaaaaaaa...aNna.........",  // 42
  "..........amdddalmmmmda....aNna.........",  // 43
  "..........amdddalmmwmda....aNna.........",  // 44
  "..........amldddalmmmda....aNNa.........",  // 45
  ".........amdddddalmmmda....aNna.........",  // 46
  ".........amddddaalmmmda....aNna.........",  // 47
  ".........amddddaalmmmmda...aNna.........",  // 48
  "........amdddddaalmmmmda...aNna.........",  // 49
  "........amddddda.almmmda...aNna.........",  // 50
  "........amdddda..almmmda...aNna.........",  // 51
  ".......amddddda..almmmdaaa.aNNa.........",  // 52
  ".......amaaaaaa..alaaaaaNnaadma.........",  // 53
  ".......aannnnnaa..anNNNNNnaadda.........",  // 54
  "........aannnnnna.annNNnaa.aaaa.........",  // 55
  ".........aaannnnna.aaaaa................",  // 56
  "............aaaaa.......................",  // 57
];

export const CLIPS = {
  stand: { ms: 1600, frames: [STAND] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
