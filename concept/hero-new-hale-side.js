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
  ".............amddaSaaSa....aNnaRra......",  // 15
  ".............amddaSliSa....aNnaaa.......",  // 16
  ".............amddaSSkSsa...aNna.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNNa.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNna.........",  // 24
  "...........aadmmmdddaddda..aNna.........",  // 25
  "...........aaaaaaaaaaaaa...aNNa.........",  // 26
  "...........aacBbammmddda...aNna.........",  // 27
  "...........aacBbaammddda...aNna.........",  // 28
  "...........aacBBcbaaaaaaaa.aNna.........",  // 29
  "..........aBacBBBBcccccccbaaNna.........",  // 30
  "..........aBacBBBBBBBBBBBBaaaaaaa.......",  // 31
  "..........aBbaaaaacBBBBBBBamlwmma.......",  // 32
  "...........aaaaaaaaaaaaaacadmmmda.......",  // 33
  "...........aabBcBBBBBba..aaaaaaaa.......",  // 34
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
  "...........amalmmmda.......aNna.........",  // 45
  "...........amalmwlda.......aNna.........",  // 46
  "...........amalmmmda.......aNNa.........",  // 47
  "...........amaldddda.......aNna.........",  // 48
  "...........amalwmmda.......aNna.........",  // 49
  "...........amallllda.......aNna.........",  // 50
  "..........amdallllda.......aNna.........",  // 51
  "..........ammallllda.......aNna.........",  // 52
  "..........ammallllda.......aNna.........",  // 53
  "..........amaalaaaaaa......aNNa.........",  // 54
  "...........annanNNNNnaa....adma.........",  // 55
  "...........annannNNNNNna...adda.........",  // 56
  "............aaaaaaaaaaa....aaaa.........",  // 57
];
const W0 = [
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
  ".............amddaSaaSa.....aNna........",  // 16
  ".............amddaSliSa.....aNna........",  // 17
  ".............amddaSSkSsa....aNNa........",  // 18
  ".............adddasSllla....aNna........",  // 19
  "..............addasSosa.....aNna........",  // 20
  ".............aaaaaaaaa......aNna........",  // 21
  "............adaaaaaamdda....aNna........",  // 22
  "............aamlwlmdadda....aNna........",  // 23
  "............amllmmmddadda...aNna........",  // 24
  "............amlmmmdddadda...aNNa........",  // 25
  "............admmmdddaddda...aNna........",  // 26
  "............aaaaaaaaaaaa....aNna........",  // 27
  "............acBbammmddda....aNna........",  // 28
  "............acBbaaamddda....aNna........",  // 29
  "............acBBccbaaaaaaaa.aNna........",  // 30
  "............acBBBBBcccccccbaaNna........",  // 31
  ".............acBBBBBBBBBBBBaaaaaaa......",  // 32
  ".............aaaaaacBBBBBBBamlwmma......",  // 33
  "............aaaaaaaaaaaaaacadmmmda......",  // 34
  "............abBcBBBBBbaa..aaaaaaaa......",  // 35
  "............abBcBBBBBBba....aNna........",  // 36
  "...........abBccBBBBBBba....aNna........",  // 37
  "...........abBBcBBBBBBBba...aNna........",  // 38
  "...........abBBBBBBBBBBba...aNNa........",  // 39
  "...........abbBBBBBBBBBba...aNna........",  // 40
  "..........aabbbBBBBBBBbba...aNna........",  // 41
  "..........aagGGGGGGGGGGGa...aNna........",  // 42
  ".........amaaaaaaaaaaaaaa...aNna........",  // 43
  ".........amdddalmmmmda......aNna........",  // 44
  "........amdddddalmmmmda.....aNna........",  // 45
  "........amdlmddaalwlmda.....aNNa........",  // 46
  ".......amddddda.almmmmda....aNna........",  // 47
  "......amdddddda.alddddda....aNna........",  // 48
  "......amldddda...alwmmda....aNna........",  // 49
  ".....amldddda....alwmmmda...aNna........",  // 50
  ".....ammmmmda....alllllda...aNna........",  // 51
  "....ammmmmda......allllda...aNna........",  // 52
  "....amaaaaa.......allllldaa.aNNa........",  // 53
  ".....annnnnaa......aaaaaaNnaadma........",  // 54
  "......annnnnna.....anNNNNNnaadda........",  // 55
  ".......aannnnna....annNNnaa.aaaa........",  // 56
  ".........aaaaa......aaaaa...............",  // 57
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
  ".............amddaSaaSa.....aNna........",  // 16
  ".............amddaSliSa.....aNna........",  // 17
  ".............amddaSSkSsa....aNNa........",  // 18
  ".............adddasSllla....aNna........",  // 19
  "..............addasSosa.....aNna........",  // 20
  ".............aaaaaaaaa......aNna........",  // 21
  "............adaaaaaamdda....aNna........",  // 22
  "............aamlwlmdadda....aNna........",  // 23
  "............amllmmmddadda...aNna........",  // 24
  "............amlmmmdddadda...aNNa........",  // 25
  "............admmmdddaddda...aNna........",  // 26
  "............aaaaaaaaaaaa....aNna........",  // 27
  "............acBbammmddda....aNna........",  // 28
  "............acBbaaamddda....aNna........",  // 29
  "............acBBccbaaaaaaaa.aNna........",  // 30
  "............acBBBBBcccccccbaaNna........",  // 31
  ".............acBBBBBBBBBBBBaaaaaaa......",  // 32
  ".............aaaaaacBBBBBBBamlwmma......",  // 33
  "............aaaaaaaaaaaaaacadmmmda......",  // 34
  "............abBcBBBBBba...aaaaaaaa......",  // 35
  "............abBcBBBBBBba....aNna........",  // 36
  "...........abBccBBBBBBba....aNna........",  // 37
  "...........abBBcBBBBBBBba...aNna........",  // 38
  "...........abBBBBBBBBBBba...aNNa........",  // 39
  "...........abbBBBBBBBBBba...aNna........",  // 40
  "...........abbbBBBBBBBbba...aNna........",  // 41
  "...........agGGGGGGGGGGGa...aNna........",  // 42
  "...........aaaaaaaaaaaaaa...aNna........",  // 43
  "..........amdalmmmmda.......aNna........",  // 44
  "..........amddalmmmda.......aNna........",  // 45
  ".........amdddalmmmda.......aNNa........",  // 46
  "........amdddlalmwlda.......aNna........",  // 47
  ".......amdddddalmmmda.......aNna........",  // 48
  "......amddddddaldddda.......aNna........",  // 49
  ".....amldddddaalwmmda.......aNna........",  // 50
  "....ammmmmmda.allllda.......aNna........",  // 51
  "....amaaaaaa..allllda.......aNna........",  // 52
  "....aannnnnaa.alllllda......aNNa........",  // 53
  ".....aannnnnnaalllllda......adma........",  // 54
  "......aaannnnnalaaaaaa......adda........",  // 55
  ".........aaaaa.anNNNNnaa....aaaa........",  // 56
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
  ".............amddaSaaSa....aNna.........",  // 15
  ".............amddaSliSa....aNna.........",  // 16
  ".............amddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNNa.........",  // 24
  "............admmmdddaddda..aNna.........",  // 25
  "............aaaaaaaaaaaa...aNna.........",  // 26
  "............acBbammmddda...aNna.........",  // 27
  "............acBbaammddda...aNna.........",  // 28
  "............acBBcbaaaaaaaa.aNna.........",  // 29
  "............acBBBBcccccccbaaNna.........",  // 30
  "............acBBBBBBBBBBBBaaaaaaa.......",  // 31
  "............aaaaaacBBBBBBBamlwmma.......",  // 32
  "............aaaaaaaaaaaaacadmmmda.......",  // 33
  "............abBcBBBBBba..aaaaaaaa.......",  // 34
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
  "............aalmmmda.......aNNa.........",  // 45
  "...........amalwlmda.......aNna.........",  // 46
  "..........amdalmmmda.......aNna.........",  // 47
  ".........amddaldddda.......aNna.........",  // 48
  "........amdddalwmmda.......aNna.........",  // 49
  "........ammmalmmmmda.......aNna.........",  // 50
  ".......ammmmalllllda.......aNna.........",  // 51
  ".......amaaaalllllda.......aNNa.........",  // 52
  "........annnalllllda.......adma.........",  // 53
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
  ".............amddaSaaSa....aNna.........",  // 15
  ".............amddaSliSa....aNna.........",  // 16
  ".............amddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "...........aamlmmmdddadda..aNNa.........",  // 24
  "..........aBadmmmdddaddda..aNna.........",  // 25
  "..........aBaaaaaaaaaaaa...aNna.........",  // 26
  ".........aBbacBbammmddda...aNna.........",  // 27
  ".........aBbacBbaammddda...aNna.........",  // 28
  ".........aBbacBBcbaaaaaaaa.aNna.........",  // 29
  "........aBbbacBBBBcccccccbaaNna.........",  // 30
  "........aBbbacBBBBBBBBBBBBaaaaaaa.......",  // 31
  "........aBbbbaaaaacBBBBBBBamlwmma.......",  // 32
  ".........aaaaaaaaaaaaaaaacadmmmda.......",  // 33
  ".........admabBcBBBBBba..aaaaaaaa.......",  // 34
  ".........addabBcBBBBBBba...aNna.........",  // 35
  ".........aaabBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNNa.........",  // 38
  "..........abbBBBBBBBBBba...aNna.........",  // 39
  "..........abbbBBBBBBBbba...aNna.........",  // 40
  "..........agGGGGGGGGGGGa...aNna.........",  // 41
  "..........aaaaaaaaaaaaaa...aNna.........",  // 42
  "...........almmmmdadda.....aNna.........",  // 43
  "...........almmmdaddda.....aNna.........",  // 44
  "...........almmmdalmda.....aNNa.........",  // 45
  "..........almwlmdadddda....aNna.........",  // 46
  "..........almmmdamdddda....aNna.........",  // 47
  "..........alddddamlddda....aNna.........",  // 48
  ".........almmmmdammmmda....aNna.........",  // 49
  ".........allllldammmmda....aNna.........",  // 50
  ".........alllldaammmmmda...aNna.........",  // 51
  "........allllldaammmmmdaa..aNNa.........",  // 52
  "........alaaaaaa.aaaaaanna.adma.........",  // 53
  "........aanNNNnaaannnnnnna.adda.........",  // 54
  ".........aanNNNNnannnnnaa..aaaa.........",  // 55
  "..........aaanNNNnaaaaa.................",  // 56
  ".............aaaaa......................",  // 57
];
const W4 = [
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
  ".............amddaSaaSa...aNna..........",  // 16
  ".............amddaSliSa...aNna..........",  // 17
  ".............amddaSSkSsa..aNNa..........",  // 18
  ".............adddasSllla..aNna..........",  // 19
  "..............addasSosa...aNna..........",  // 20
  ".............aaaaaaaaa....aNna..........",  // 21
  "............adaaaaaamdda..aNna..........",  // 22
  "............aamlwlmdadda..aNna..........",  // 23
  "...........aamllmmmddadda.aNna..........",  // 24
  "...........aamlmmmdddadda.aNNa..........",  // 25
  "..........aBadmmmdddaddda.aNna..........",  // 26
  ".........aBbaaaaaaaaaaaa..aNna..........",  // 27
  "........aBbbacBbammmddda..aNna..........",  // 28
  ".......aBbbbacBbaammddda..aNna..........",  // 29
  ".......aBbbacBBBcbaaaaaaa.aNna..........",  // 30
  "......aBbbbacBBBBBccccccbaaNna..........",  // 31
  "......aBbbbaacBBBBBBBBBBBaaaaaaa........",  // 32
  ".......aaaaa.aaaacBBBBBBBamlwmma........",  // 33
  ".......admdaaaaaaaaaaaaacadmmmda........",  // 34
  ".......adddaabBcBBBBBba.aaaaaaaa........",  // 35
  ".......aaaaaabBcBBBBBBba..aNna..........",  // 36
  "...........abBccBBBBBBba..aNna..........",  // 37
  "...........abBBcBBBBBBBba.aNna..........",  // 38
  "...........abBBBBBBBBBBba.aNNa..........",  // 39
  "...........abbBBBBBBBBBba.aNna..........",  // 40
  "...........abbbBBBBBBBbba.aNna..........",  // 41
  "...........agGGGGGGGGGGGa.aNna..........",  // 42
  "..........aaaaaaaaaaaaaaa.aNna..........",  // 43
  "..........almmmmdadda.....aNna..........",  // 44
  ".........almmmmdadddda....aNna..........",  // 45
  ".........almwlmdalmdda....aNNa..........",  // 46
  "........almmmmdamddddda...aNna..........",  // 47
  ".......alddddddamddddda...aNna..........",  // 48
  ".......alwmmmda.amlddda...aNna..........",  // 49
  "......alwmmmda..amldddda..aNna..........",  // 50
  "......alllllda..ammmmmda..aNna..........",  // 51
  ".....alllllda....ammmmda..aNna..........",  // 52
  ".....alaaaaa.....ammmmmdaaaNNa..........",  // 53
  "......anNNNnaa....aaaaaannadma..........",  // 54
  ".......anNNNNna...annnnnnnadda..........",  // 55
  "........aanNNNna..annnnnaaaaaa..........",  // 56
  "..........aaaaa....aaaaa................",  // 57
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
  ".............amddaSaaSa...aNna..........",  // 16
  ".............amddaSliSa...aNna..........",  // 17
  ".............amddaSSkSsa..aNNa..........",  // 18
  ".............adddasSllla..aNna..........",  // 19
  "..............addasSosa...aNna..........",  // 20
  ".............aaaaaaaaa....aNna..........",  // 21
  "............adaaaaaamdda..aNna..........",  // 22
  "............aamlwlmdadda..aNna..........",  // 23
  "............amllmmmddadda.aNna..........",  // 24
  "...........aamlmmmdddadda.aNNa..........",  // 25
  "...........aadmmmdddaddda.aNna..........",  // 26
  "..........aBaaaaaaaaaaaa..aNna..........",  // 27
  "..........aBacBbammmddda..aNna..........",  // 28
  ".........aBbacBbaammddda..aNna..........",  // 29
  ".........aBacBBBcbaaaaaaa.aNna..........",  // 30
  "........aBbacBBBBBccccccbaaNna..........",  // 31
  "........aBbbacBBBBBBBBBBBaaaaaaa........",  // 32
  "........aBbbbaaaacBBBBBBBamlwmma........",  // 33
  ".........aaaaaaaaaaaaaaacadmmmda........",  // 34
  ".........admabBcBBBBBba.aaaaaaaa........",  // 35
  ".........addabBcBBBBBBba..aNna..........",  // 36
  ".........aaabBccBBBBBBba..aNna..........",  // 37
  "...........abBBcBBBBBBBba.aNna..........",  // 38
  "...........abBBBBBBBBBBba.aNNa..........",  // 39
  "...........abbBBBBBBBBBba.aNna..........",  // 40
  "...........abbbBBBBBBBbba.aNna..........",  // 41
  "...........agGGGGGGGGGGGa.aNna..........",  // 42
  "...........aaaaaaaaaaaaaa.aNna..........",  // 43
  "...........almmmmdaa......aNna..........",  // 44
  "...........almmmdada......aNna..........",  // 45
  "..........almmmmdada......aNNa..........",  // 46
  ".........almmmwldada......aNna..........",  // 47
  "........almmmmmmdada......aNna..........",  // 48
  ".......alddddddaadda......aNna..........",  // 49
  "......alwmmmmdalddda......aNna..........",  // 50
  ".....alllllldammmmda......aNna..........",  // 51
  ".....alaaaaaaammmmda......aNna..........",  // 52
  ".....aanNNNnaammmmmda.....aNNa..........",  // 53
  "......aanNNNNnammmmda.....adma..........",  // 54
  ".......aaanNNNnaaaaaa.....adda..........",  // 55
  "..........aaaaannnnnnaa...aaaa..........",  // 56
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
  ".............amddaSaaSa....aNna.........",  // 15
  ".............amddaSliSa....aNna.........",  // 16
  ".............amddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNNa.........",  // 24
  "............admmmdddaddda..aNna.........",  // 25
  "............aaaaaaaaaaaa...aNna.........",  // 26
  "............acBbammmddda...aNna.........",  // 27
  "............acBbaammddda...aNna.........",  // 28
  "............acBBcbaaaaaaaa.aNna.........",  // 29
  "............acBBBBcccccccbaaNna.........",  // 30
  "............acBBBBBBBBBBBBaaaaaaa.......",  // 31
  "............aaaaaacBBBBBBBamlwmma.......",  // 32
  "............aaaaaaaaaaaaacadmmmda.......",  // 33
  "............abBcBBBBBba..aaaaaaaa.......",  // 34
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
  "............aalmmmmda......aNNa.........",  // 45
  "............almmwlmda......aNna.........",  // 46
  "...........almmmmmda.......aNna.........",  // 47
  "..........aldddddda........aNna.........",  // 48
  ".........almmmmmdaa........aNna.........",  // 49
  ".........alllllldaa........aNna.........",  // 50
  "........alllllldada........aNna.........",  // 51
  "........alaaaaaamda........aNNa.........",  // 52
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
  ".............amddaSaaSa....aNna.........",  // 15
  ".............amddaSliSa....aNna.........",  // 16
  ".............amddaSSkSsa...aNNa.........",  // 17
  ".............adddasSllla...aNna.........",  // 18
  "..............addasSosa....aNna.........",  // 19
  ".............aaaaaaaaa.....aNna.........",  // 20
  "............adaaaaaamdda...aNna.........",  // 21
  "............aamlwlmdadda...aNna.........",  // 22
  "............amllmmmddadda..aNna.........",  // 23
  "............amlmmmdddadda..aNNa.........",  // 24
  "............admmmdddaddda..aNna.........",  // 25
  "............aaaaaaaaaaaa...aNna.........",  // 26
  "............acBbammmddda...aNna.........",  // 27
  "............acBbaammddda...aNna.........",  // 28
  "............acBBcbaaaaaaaa.aNna.........",  // 29
  "............acBBBBcccccccbaaNna.........",  // 30
  "............acBBBBBBBBBBBBaaaaaaa.......",  // 31
  ".............aaaaacBBBBBBBamlwmma.......",  // 32
  "............aaaaaaaaaaaaacadmmmda.......",  // 33
  "............abBcBBBBBba..aaaaaaaa.......",  // 34
  "............abBcBBBBBBba...aNna.........",  // 35
  "...........abBccBBBBBBba...aNna.........",  // 36
  "...........abBBcBBBBBBBba..aNna.........",  // 37
  "...........abBBBBBBBBBBba..aNNa.........",  // 38
  "..........abbBBBBBBBBBba...aNna.........",  // 39
  "..........abbbBBBBBBBbba...aNna.........",  // 40
  "..........agGGGGGGGGGGGa...aNna.........",  // 41
  "..........aaaaaaaaaaaaaa...aNna.........",  // 42
  "..........amdddalmmmmda....aNna.........",  // 43
  "..........amdddalmmmmda....aNna.........",  // 44
  "..........amddddalmwlda....aNNa.........",  // 45
  ".........amdlmddalmmmmda...aNna.........",  // 46
  ".........amdddda.aldddda...aNna.........",  // 47
  ".........amdddda.alwmmda...aNna.........",  // 48
  "........amddddda.allllda...aNna.........",  // 49
  "........ammmmmda.allllda...aNna.........",  // 50
  "........ammmmda..alllllda..aNna.........",  // 51
  ".......ammmmmda..allllldaa.aNNa.........",  // 52
  ".......amaaaaaa...aaaaaaNnaadma.........",  // 53
  ".......aannnnnaa..anNNNNNnaadda.........",  // 54
  "........aannnnnna.annNNnaa.aaaa.........",  // 55
  ".........aaannnnna.aaaaa................",  // 56
  "............aaaaa.......................",  // 57
];

export const CLIPS = {
  stand: { ms: 1600, frames: [STAND] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
