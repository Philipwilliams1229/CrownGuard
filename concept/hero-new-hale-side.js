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
  "...........aadacBBbaddda...aNna.........",  // 27
  "...........aadacBBbaaaaa...aNna.........",  // 28
  "...........aBaacBBBcccbaaaaaNna.........",  // 29
  "..........aBbaacBBBBBBBcccbaNna.........",  // 30
  "..........aBbadacBBBBBBBBBaaaaaaa.......",  // 31
  "..........aBbanNacBBBBBBBBamlwmma.......",  // 32
  "...........aaaaaaaaaaaacBBadmmmda.......",  // 33
  "...........aabBcBBBBBbaaaaaaaaaaa.......",  // 34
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
  "............adacBBbaddda....aNna........",  // 28
  "............adacBBBbaaaa....aNna........",  // 29
  ".............aacBBBBcccbaaaaaNna........",  // 30
  ".............adacBBBBBBBcccbaNna........",  // 31
  ".............adacBBBBBBBBBBaaaaaaa......",  // 32
  ".............anNacBBBBBBBBBamlwmma......",  // 33
  "............aaaaaaaaaaacBBBadmmmda......",  // 34
  "............abBcBBBBBbaaaaaaaaaaaa......",  // 35
  "............abBcBBBBBBba....aNna........",  // 36
  "...........abBccBBBBBBba....aNna........",  // 37
  "...........abBBcBBBBBBBba...aNna........",  // 38
  "...........abBBBBBBBBBBba...aNNa........",  // 39
  "...........abbBBBBBBBBBba...aNna........",  // 40
  "..........aabbbBBBBBBBbba...aNna........",  // 41
  "..........aagGGGGGGGGGGGa...aNna........",  // 42
  ".........amaaaaaaaaaaaaaa...aNna........",  // 43
  ".........amdddalmmmmda......aNna........",  // 44
  "........amdldddalmwmmda.....aNna........",  // 45
  "........amdddddaalmmmda.....aNNa........",  // 46
  ".......amddddda.almmmmda....aNna........",  // 47
  "......amdddddda.almmmmda....aNna........",  // 48
  "......amddddda...almmmda....aNna........",  // 49
  ".....amddddda....almmmmda...aNna........",  // 50
  ".....amddddda....almmmmda...aNna........",  // 51
  "....amddddda......almmmda...aNna........",  // 52
  "....amaaaaa.......almmmmdaa.aNNa........",  // 53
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
  "............adacBBbaddda....aNna........",  // 28
  "............adacBBBbaaaa....aNna........",  // 29
  ".............aacBBBBcccbaaaaaNna........",  // 30
  ".............adacBBBBBBBcccbaNna........",  // 31
  ".............adacBBBBBBBBBBaaaaaaa......",  // 32
  ".............anNacBBBBBBBBBamlwmma......",  // 33
  "............aaaaaaaaaaacBBBadmmmda......",  // 34
  "............abBcBBBBBbaaaaaaaaaaaa......",  // 35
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
  ".........amddlalmwmda.......aNNa........",  // 46
  "........amddddalmmmda.......aNna........",  // 47
  ".......amdddddalmmmda.......aNna........",  // 48
  "......amddddddalmmmda.......aNna........",  // 49
  ".....amddddddaalmmmda.......aNna........",  // 50
  "....amdddddda.almmmda.......aNna........",  // 51
  "....amaaaaaa..almmmda.......aNna........",  // 52
  "....aannnnnaa.almmmmda......aNNa........",  // 53
  ".....aannnnnnaalmmmmda......adma........",  // 54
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
  "............adacBBbaddda...aNna.........",  // 27
  "............adacBBbaaaaa...aNna.........",  // 28
  "............aaacBBBcccbaaaaaNna.........",  // 29
  "............aaacBBBBBBBcccbaNna.........",  // 30
  "............aadacBBBBBBBBBaaaaaaa.......",  // 31
  "............aanNacBBBBBBBBamlwmma.......",  // 32
  "............aaaaaaaaaaacBBadmmmda.......",  // 33
  "............abBcBBBBBbaaaaaaaaaaa.......",  // 34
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
  ".........aBbadacBBbaddda...aNna.........",  // 27
  ".........aBbadacBBbaaaaa...aNna.........",  // 28
  ".........aBbbaacBBBcccbaaaaaNna.........",  // 29
  "........aBbbbaacBBBBBBBcccbaNna.........",  // 30
  "........aBbbbadacBBBBBBBBBaaaaaaa.......",  // 31
  "........aBbbbanNacBBBBBBBBamlwmma.......",  // 32
  ".........aaaaaaaaaaaaaacBBadmmmda.......",  // 33
  ".........admabBcBBBBBbaaaaaaaaaaa.......",  // 34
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
  "..........almmmmdadddda....aNna.........",  // 46
  "..........almmmdamdddda....aNna.........",  // 47
  "..........almmmdamdddda....aNna.........",  // 48
  ".........almmmmdamdddda....aNna.........",  // 49
  ".........almmmmdamdddda....aNna.........",  // 50
  ".........almmmdaamddddda...aNna.........",  // 51
  "........almmmmdaamdddddaa..aNNa.........",  // 52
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
  "........aBbbaacBBBbaddda..aNna..........",  // 28
  ".......aBbbbadacBBbaaada..aNna..........",  // 29
  ".......aBbbbbaacBBBccbaaaaaNna..........",  // 30
  "......aBbbbbaaacBBBBBBcccbaNna..........",  // 31
  "......aBbbba.aacBBBBBBBBBaaaaaaa........",  // 32
  ".......aaaaa.anacBBBBBBBBamlwmma........",  // 33
  ".......admdaaaaaaaaaaacBBadmmmda........",  // 34
  ".......adddaabBcBBBBBbaaaaaaaaaa........",  // 35
  ".......aaaaaabBcBBBBBBba..aNna..........",  // 36
  "...........abBccBBBBBBba..aNna..........",  // 37
  "...........abBBcBBBBBBBba.aNna..........",  // 38
  "...........abBBBBBBBBBBba.aNNa..........",  // 39
  "...........abbBBBBBBBBBba.aNna..........",  // 40
  "...........abbbBBBBBBBbba.aNna..........",  // 41
  "...........agGGGGGGGGGGGa.aNna..........",  // 42
  "..........aaaaaaaaaaaaaaa.aNna..........",  // 43
  "..........almmmmdadda.....aNna..........",  // 44
  ".........almwmmdalddda....aNna..........",  // 45
  ".........almmmmdadddda....aNNa..........",  // 46
  "........almmmmdamddddda...aNna..........",  // 47
  ".......almmmmmdamddddda...aNna..........",  // 48
  ".......almmmmda.amdddda...aNna..........",  // 49
  "......almmmmda..amddddda..aNna..........",  // 50
  "......almmmmda..amddddda..aNna..........",  // 51
  ".....almmmmda....amdddda..aNna..........",  // 52
  ".....alaaaaa.....amdddddaaaNNa..........",  // 53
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
  "..........aBaacBBBbaddda..aNna..........",  // 28
  ".........aBbadacBBbaaada..aNna..........",  // 29
  ".........aBbbaacBBBccbaaaaaNna..........",  // 30
  "........aBbbbaacBBBBBBcccbaNna..........",  // 31
  "........aBbbbaacBBBBBBBBBaaaaaaa........",  // 32
  "........aBbbbanacBBBBBBBBamlwmma........",  // 33
  ".........aaaaaaaaaaaaacBBadmmmda........",  // 34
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
  "...........almmmdada......aNna..........",  // 45
  "..........almmwmdada......aNNa..........",  // 46
  ".........almmmmmdada......aNna..........",  // 47
  "........almmmmmmdada......aNna..........",  // 48
  ".......almmmmmdaadda......aNna..........",  // 49
  "......almmmmmdadddda......aNna..........",  // 50
  ".....almmmmmdamdddda......aNna..........",  // 51
  ".....alaaaaaaamdddda......aNna..........",  // 52
  ".....aanNNNnaamddddda.....aNNa..........",  // 53
  "......aanNNNNnaddddda.....adma..........",  // 54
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
  "............adacBBbaddda...aNna.........",  // 27
  "............adacBBbaaaaa...aNna.........",  // 28
  "............aaacBBBcccbaaaaaNna.........",  // 29
  "............aaacBBBBBBBcccbaNna.........",  // 30
  "............aadacBBBBBBBBBaaaaaaa.......",  // 31
  "............aanNacBBBBBBBBamlwmma.......",  // 32
  "............aaaaaaaaaaacBBadmmmda.......",  // 33
  "............abBcBBBBBbaaaaaaaaaaa.......",  // 34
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
  "............adacBBbaddda...aNna.........",  // 27
  "............adacBBbaaaaa...aNna.........",  // 28
  ".............aacBBBcccbaaaaaNna.........",  // 29
  ".............aacBBBBBBBcccbaNna.........",  // 30
  ".............adacBBBBBBBBBaaaaaaa.......",  // 31
  ".............anNacBBBBBBBBamlwmma.......",  // 32
  "............aaaaaaaaaaacBBadmmmda.......",  // 33
  "............abBcBBBBBbaaaaaaaaaaa.......",  // 34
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
  ".........amdddddalmmmmda...aNna.........",  // 46
  ".........amdddda.almmmda...aNna.........",  // 47
  ".........amdddda.almmmda...aNna.........",  // 48
  "........amddddda.almmmda...aNna.........",  // 49
  "........amddddda.almmmda...aNna.........",  // 50
  "........amdddda..almmmmda..aNna.........",  // 51
  ".......amddddda..almmmmdaa.aNNa.........",  // 52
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
