// Hero style round 22, step A1, version 2 (art/briefs/hero-style.md "# Round 22"): Sir Aldric re-posed in the stance
// of TODAY's game Aldric (fig=knight): the sword held upright before the chest in the near fist, the blade beside the
// helm (never across it), the steel shield with its gold chevron behind it on the far arm, the red cape hanging long
// behind the near shoulder to the knee, the legs close together. The picked helm, LEGEND, line and plate drawing
// (concept/hero-new-aldric.js), 34 x 56, three-quarter to screen-right. Written by scratchpad/aldric_pose2/gen.py.

export const NAME = "Sir Aldric, round 22 pose 2 (today's stance)";
export const NOTE = "The stance of today's game Aldric in the new look: sword upright before the chest, shield behind it, the cape hanging long on the left, the legs together.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // steel: dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // red (plume, cloth, cape): dark, body, lit
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  // gold: dark, body
  g: "#9c7426", G: "#d8ac40",
  // leather (grip, boots): dark, body
  n: "#4b434b", N: "#936e57",
};

const F0 = [
  "..................................",  // 0
  "..................................",  // 1
  "...........aaaaa..................",  // 2
  ".........aaRPPPRa.................",  // 3
  "........aRRRrrrRRa................",  // 4
  "........aRraaaarRa.......aa.......",  // 5
  "........aRra..aaraaa....awla......",  // 6
  ".........aaa.addmmlwa...awla......",  // 7
  "............addmmllwma..awla......",  // 8
  "............adddmmlmda..awla......",  // 9
  "...........addmdmmlwmda.alma......",  // 10
  "...........adddmmmmlmda.alma......",  // 11
  "...........agGGGGGGGGga.alma......",  // 12
  "...........addmmaaaaaaa.alma......",  // 13
  "...........addmmllwalma.alma......",  // 14
  "..........arrradmllamma.alma......",  // 15
  "..........arRradmmlamda.alma......",  // 16
  ".........aaaaaadmmmamda.alma......",  // 17
  "........aaaaaaaaammmmdaaalma......",  // 18
  ".......admllmammllwmmmdaalma......",  // 19
  "......admlwmmammllmmmmddalmaaaaaa.",  // 20
  ".....aadmlmmdammlmmmmmddalmalwmmda",  // 21
  ".....aaddmmddadmmmmmmdddalmammmmda",  // 22
  ".....aaaaaaaaammmmmmmdddalmammmmda",  // 23
  "....arRadmmdaaaaaaaaaaaaaaaaaaadda",  // 24
  "....arRaaaaaaddmlmmmmaGGGGGGGgamda",  // 25
  "....arRadmlaadddmmmmmaaaaaaaaaamda",  // 26
  "....arRadmmaaaaaaaaaaaalwmdammmdda",  // 27
  "....arPadmmmllwmmmmmmmalmmdammmmda",  // 28
  "...arPradddddmmmmmmdddaddmdammGmda",  // 29
  "...arPraaaaaaaaaaaaaaaaaaaaamGgGda",  // 30
  "...arPrRrrrradddddmmddddannaGgmgGa",  // 31
  "...arRrRrrraaaaaaaaaaaaaaGgagmmdga",  // 32
  "...arRrPrrranNNNnGGnNNnnaaaammmdda",  // 33
  "...arRrPrrraaaaaaaaaaaaaa..admmda.",  // 34
  "...arRrPrrraPRRrPRRrRRrra..addmda.",  // 35
  "...arRrRrrraPRRrPRRrRRrra...adda..",  // 36
  "..aRRrrRrrarRRRrRRRrRRrra...adda..",  // 37
  "..aRRrrRrrarRRRrRRRrRrrra....aa...",  // 38
  "..aRRrrRrrarRRrrRRrrRrrra.........",  // 39
  "..aRRrrRrrarrRrrrRrrrrrra.........",  // 40
  "..aRRrrRrraaaaaaaaaaaaaaa.........",  // 41
  "..aRRrrRrrradmladdma..............",  // 42
  "...aRRrRrrradmladmda..............",  // 43
  "...aRRrRrraamlwaddda..............",  // 44
  "...aRRrRraadmmdaaaaa..............",  // 45
  "...aaaaaaaaaaaaaddma..............",  // 46
  "...........admladdma..............",  // 47
  "...........admladdma..............",  // 48
  "...........admmaddma..............",  // 49
  "...........addmaddda..............",  // 50
  "...........addmaddda..............",  // 51
  "...........aaaaaaaaa..............",  // 52
  "...........anNnanNNnaa............",  // 53
  "...........annNNanNNNna...........",  // 54
  "...........aaaaaaaaaaaa...........",  // 55
];

const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "...........aaaaa..................",  // 2
  ".........aaRPPPRa.................",  // 3
  ".......aaRRRrrrRRa................",  // 4
  ".......aRrraaaarRa.......aa.......",  // 5
  ".......aRa....aaraaa....awla......",  // 6
  ".......aaa...addmmlwa...awla......",  // 7
  "............addmmllwma..awla......",  // 8
  "............adddmmlmda..awla......",  // 9
  "...........addmdmmlwmda.alma......",  // 10
  "...........adddmmmmlmda.alma......",  // 11
  "...........agGGGGGGGGga.alma......",  // 12
  "...........addmmaaaaaaa.alma......",  // 13
  "...........addmmllwalma.alma......",  // 14
  "..........arrradmllamma.alma......",  // 15
  "..........arRradmmlamda.alma......",  // 16
  ".........aaaaaadmmmamda.alma......",  // 17
  "........aaaaaaaaammmmdaaalma......",  // 18
  ".......admllmammllwmmmdaalma......",  // 19
  "......admlwmmammllmmmmddalmaaaaaa.",  // 20
  ".....aadmlmmdammlmmmmmddalmalwmmda",  // 21
  ".....aaddmmddadmmmmmmdddalmammmmda",  // 22
  ".....aaaaaaaaammmmmmmdddalmammmmda",  // 23
  "....arRadmmdaaaaaaaaaaaaaaaaaaadda",  // 24
  "....arRaaaaaaddmlmmmmaGGGGGGGgamda",  // 25
  "....arRadmlaadddmmmmmaaaaaaaaaamda",  // 26
  "....arRadmmaaaaaaaaaaaalwmdammmdda",  // 27
  "....arPadmmmllwmmmmmmmalmmdammmmda",  // 28
  "...arPradddddmmmmmmdddaddmdammGmda",  // 29
  "...arPraaaaaaaaaaaaaaaaaaaaamGgGda",  // 30
  "...arPrRrrrradddddmmddddannaGgmgGa",  // 31
  "...arRrRrrraaaaaaaaaaaaaaGgagmmdga",  // 32
  "...arRrPrrranNNNnGGnNNnnaaaammmdda",  // 33
  "...arRrPrrraaaaaaaaaaaaaa..admmda.",  // 34
  "...arRrPrrraPRRrPRRrRRrra..addmda.",  // 35
  "...arRrRrrraPRRrPRRrRRrra...adda..",  // 36
  "..aRRrrRrrarRRRrRRRrRRrra...adda..",  // 37
  "..aRRrrRrrarRRRrRRRrRrrra....aa...",  // 38
  "..aRRrrRrrarRRrrRRrrRrrra.........",  // 39
  "..aRRrrRrrarrRrrrRrrrrrra.........",  // 40
  "..aRRrrRrraaaaaaaaaaaaaaa.........",  // 41
  "..aRRrrRrrradmladdma..............",  // 42
  "...aRRrRrrradmladmda..............",  // 43
  "...aRRrRrraamlwaddda..............",  // 44
  "...aRRrRraadmmdaaaaa..............",  // 45
  "...aaaaaaaaaaaaaddma..............",  // 46
  "...........admladdma..............",  // 47
  "...........admladdma..............",  // 48
  "...........admmaddma..............",  // 49
  "...........addmaddda..............",  // 50
  "...........addmaddda..............",  // 51
  "...........aaaaaaaaa..............",  // 52
  "...........anNnanNNnaa............",  // 53
  "...........annNNanNNNna...........",  // 54
  "...........aaaaaaaaaaaa...........",  // 55
];

const F2 = [
  "..................................",  // 0
  "...........aaaaa..................",  // 1
  ".........aaRPPPRa.................",  // 2
  ".......aaRRRrrrRRa................",  // 3
  ".......aRrraaaarRa.......aa.......",  // 4
  ".......aRa....aaraaa....awla......",  // 5
  ".......aaa...addmmlwa...awla......",  // 6
  "............addmmllwma..awla......",  // 7
  "............adddmmlmda..awla......",  // 8
  "...........addmdmmlwmda.alma......",  // 9
  "...........adddmmmmlmda.alma......",  // 10
  "...........agGGGGGGGGga.alma......",  // 11
  "...........addmmaaaaaaa.alma......",  // 12
  "...........addmmllwalma.alma......",  // 13
  "..........arrradmllamma.alma......",  // 14
  "..........arRradmmlamda.alma......",  // 15
  ".........aaaaaadmmmamda.alma......",  // 16
  "........aaaaaaaaammmmdaaalma......",  // 17
  ".......admllmammllwmmmdaalma......",  // 18
  "......admlwmmammllmmmmddalmaaaaaa.",  // 19
  ".....aadmlmmdammlmmmmmddalmalwmmda",  // 20
  ".....aaddmmddadmmmmmmdddalmammmmda",  // 21
  ".....aaaaaaaaammmmmmmdddalmammmmda",  // 22
  "....arRadmmdaaaaaaaaaaaaaaaaaaadda",  // 23
  "....arRaaaaaaddmlmmmmaGGGGGGGgamda",  // 24
  "....arRadmlaadddmmmmmaaaaaaaaaamda",  // 25
  "....arRadmmaaaaaaaaaaaalwmdammmdda",  // 26
  "....arPadmmmllwmmmmmmmalmmdammmmda",  // 27
  "...arPradddddmmmmmmdddaddmdammGmda",  // 28
  "...arPraaaaaaaaaaaaaaaaaaaaamGgGda",  // 29
  "...arPrRrrrradddddmmddddannaGgmgGa",  // 30
  "...arPrRrrrradddddmmddddannaGgmgGa",  // 31
  "...arRrRrrraaaaaaaaaaaaaaGgagmmdga",  // 32
  "...arRrPrrranNNNnGGnNNnnaaaammmdda",  // 33
  "...arRrPrrraaaaaaaaaaaaaa..admmda.",  // 34
  "...arRrPrrraPRRrPRRrRRrra..addmda.",  // 35
  "...arRrRrrraPRRrPRRrRRrra...adda..",  // 36
  "..aRRrrRrrarRRRrRRRrRRrra...adda..",  // 37
  "..aRRrrRrrarRRRrRRRrRrrra....aa...",  // 38
  "..aRRrrRrrarRRrrRRrrRrrra.........",  // 39
  "..aRRrrRrrarrRrrrRrrrrrra.........",  // 40
  "..aRRrrRrraaaaaaaaaaaaaaa.........",  // 41
  "..aRRrrRrrradmladdma..............",  // 42
  "...aRRrRrrradmladmda..............",  // 43
  "...aRRrRrraamlwaddda..............",  // 44
  "...aRRrRraadmmdaaaaa..............",  // 45
  "...aaaaaaaaaaaaaddma..............",  // 46
  "...........admladdma..............",  // 47
  "...........admladdma..............",  // 48
  "...........admmaddma..............",  // 49
  "...........addmaddda..............",  // 50
  "...........addmaddda..............",  // 51
  "...........aaaaaaaaa..............",  // 52
  "...........anNnanNNnaa............",  // 53
  "...........annNNanNNNna...........",  // 54
  "...........aaaaaaaaaaaa...........",  // 55
];

const F3 = [
  "..................................",  // 0
  "...........aaaaa..................",  // 1
  ".........aaRPPPRa.................",  // 2
  "........aRRRrrrRRa................",  // 3
  "........aRraaaarRa.......aa.......",  // 4
  "........aRra..aaraaa....awla......",  // 5
  ".........aaa.addmmlwa...awla......",  // 6
  "............addmmllwma..awla......",  // 7
  "............adddmmlmda..awla......",  // 8
  "...........addmdmmlwmda.alma......",  // 9
  "...........adddmmmmlmda.alma......",  // 10
  "...........agGGGGGGGGga.alma......",  // 11
  "...........addmmaaaaaaa.alma......",  // 12
  "...........addmmllwalma.alma......",  // 13
  "..........arrradmllamma.alma......",  // 14
  "..........arRradmmlamda.alma......",  // 15
  ".........aaaaaadmmmamda.alma......",  // 16
  "........aaaaaaaaammmmdaaalma......",  // 17
  ".......admllmammllwmmmdaalma......",  // 18
  "......admlwmmammllmmmmddalmaaaaaa.",  // 19
  ".....aadmlmmdammlmmmmmddalmalwmmda",  // 20
  ".....aaddmmddadmmmmmmdddalmammmmda",  // 21
  ".....aaaaaaaaammmmmmmdddalmammmmda",  // 22
  "....arRadmmdaaaaaaaaaaaaaaaaaaadda",  // 23
  "....arRaaaaaaddmlmmmmaGGGGGGGgamda",  // 24
  "....arRadmlaadddmmmmmaaaaaaaaaamda",  // 25
  "....arRadmmaaaaaaaaaaaalwmdammmdda",  // 26
  "....arPadmmmllwmmmmmmmalmmdammmmda",  // 27
  "...arPradddddmmmmmmdddaddmdammGmda",  // 28
  "...arPraaaaaaaaaaaaaaaaaaaaamGgGda",  // 29
  "...arPrRrrrradddddmmddddannaGgmgGa",  // 30
  "...arPrRrrrradddddmmddddannaGgmgGa",  // 31
  "...arRrRrrraaaaaaaaaaaaaaGgagmmdga",  // 32
  "...arRrPrrranNNNnGGnNNnnaaaammmdda",  // 33
  "...arRrPrrraaaaaaaaaaaaaa..admmda.",  // 34
  "...arRrPrrraPRRrPRRrRRrra..addmda.",  // 35
  "...arRrRrrraPRRrPRRrRRrra...adda..",  // 36
  "..aRRrrRrrarRRRrRRRrRRrra...adda..",  // 37
  "..aRRrrRrrarRRRrRRRrRrrra....aa...",  // 38
  "..aRRrrRrrarRRrrRRrrRrrra.........",  // 39
  "..aRRrrRrrarrRrrrRrrrrrra.........",  // 40
  "..aRRrrRrraaaaaaaaaaaaaaa.........",  // 41
  "..aRRrrRrrradmladdma..............",  // 42
  "...aRRrRrrradmladmda..............",  // 43
  "...aRRrRrraamlwaddda..............",  // 44
  "...aRRrRraadmmdaaaaa..............",  // 45
  "...aaaaaaaaaaaaaddma..............",  // 46
  "...........admladdma..............",  // 47
  "...........admladdma..............",  // 48
  "...........admmaddma..............",  // 49
  "...........addmaddda..............",  // 50
  "...........addmaddda..............",  // 51
  "...........aaaaaaaaa..............",  // 52
  "...........anNnanNNnaa............",  // 53
  "...........annNNanNNNna...........",  // 54
  "...........aaaaaaaaaaaa...........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
