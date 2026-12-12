// THE PICK (owner, 2026-12-12: "Thin. That looks so good forreal. That is like my original idea in my head for the game"): Sir Aldric in the new hero direction
// (art/HERO-DIRECTION.md). A copy of concept/hero-r10-aldric-1.js; the worked example for every other hero.
// Hero style round 10, version 1: a copy of concept/hero-r9-aldric-3.js with ONLY the visor redrawn as a T
// (rows 14-18 of each frame; scratchpad/r9v3/gen10.mjs). The original header follows.
// Hero style round 9, version 3 (art/briefs/hero-style.md, "# Round 9: closer to the knight reference"): Sir Aldric
// redrawn to the owner's knight reference's measurements (art/briefs/ref/hero-style-ref3-native.png): a 34 x 56 grid,
// the knight 30 wide and 54 tall, turned three-quarter to screen-right; a tall narrow helm, the big near pauldron on
// the left, the shield on the right edge, the sword from the fist at the left hip down-right across the legs. One very
// dark navy line round everything and between every plate; dark slate-blue steel in irregular clusters, light only in
// small patches on each plate's upper left. Aldric's marks: a RED plume, RED cloth under the belt, GOLD on the sword's
// guard and pommel, the buckle and the shield's chevron. Version 3 adds a short dark-red cape edge behind the near
// shoulder (beside the helm), at the hip (between arm and body) and behind the near thigh, and a thin gold brow band.
// No face: the idle is a 1 px breath of everything above the belt and the plume's tip swaying.
// Literal grids written by scratchpad/r9v3/gen.mjs from hand-written rows.

export const NAME = "Sir Aldric, round 10 version 1 (a narrow T visor)";
export const NOTE = "Round 9's version 3 with only the visor changed: a narrow T, one dark eye slit 1 px tall under the gold brow band and one dark stem 1 px wide dropping from its middle to the chin.";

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
  "........aRraaaarRa................",  // 5
  "........aRra..aaraaa..............",  // 6
  ".........aaa.addmmlwa.............",  // 7
  "............addmmllwma............",  // 8
  "............adddmmlmda............",  // 9
  "...........addmdmmlwmda...........",  // 10
  "...........adddmmmmlmda...........",  // 11
  "...........agGGGGGGGGga...........",  // 12
  "...........addmmaaaaaaa...........",  // 13
  "...........addmmllwalma...........",  // 14
  "..........arrradmllamma...........",  // 15
  "..........arRradmmlamda...........",  // 16
  ".........aaaaaadmmmamda...........",  // 17
  "........admmlaaaammadaaa..........",  // 18
  ".......admllmmaaaaaaaamla.........",  // 19
  "......admlwmmmamllaaamadma........",  // 20
  "......admlmmddammlwmlmadmda.......",  // 21
  ".....admmddddadmmmldmmmadda.......",  // 22
  ".....adalwwaaddmmmmlmmaaaaa..aaa..",  // 23
  "......addaaaadmmmmmmlmdada.aaala..",  // 24
  ".....addmdaadmmmmmmddmaaaaalwlma..",  // 25
  ".....aadddaddmmdddmmmdamllmddmla..",  // 26
  "....admaaaadddddmmmmlmammmdmmlma..",  // 27
  "....admldaaadddmmmmmldammmmmmlma..",  // 28
  "....aaaaaaradddmmmmmmdammmmmmlma..",  // 29
  "....adlwmaraddddmmmdldammmGGmlla..",  // 30
  "....admlmaraaaaddddddaammGggGmma..",  // 31
  ".....admlaradddaaaGgaaamGgmmgGma..",  // 32
  "..aaaadmlaaddmmmmarramammmmmmlma..",  // 33
  "..aGaannnaadaammarRRraammmmmmlma..",  // 34
  "..aagaddldaaGammarRRramamdmmmlma..",  // 35
  "....aaddldaGammmarRPramamddmmlma..",  // 36
  ".....adllagGaamarRRPRramamddmla...",  // 37
  "......addagamlaarRRRRramamddmda...",  // 38
  ".......aaagammlwaaaaaaaaaamdda....",  // 39
  "........agaaammlwwaaddda..adma....",  // 40
  ".......araaddaammlwwaada...aa.....",  // 41
  ".......arRadaaaaammlwwaa..........",  // 42
  ".......arraadmma.aammlwwaa........",  // 43
  ".......aaraddmla..aaammlwwaa......",  // 44
  "........aaaaddda..aaaaammlwwa.....",  // 45
  ".........admaaa..addmaaaammlwa....",  // 46
  ".........addmla..addmda..aamlwa...",  // 47
  ".........admmda..addmla....aaaaa..",  // 48
  ".........admla....admda...........",  // 49
  ".........admla....addma...........",  // 50
  ".........addma....addda...........",  // 51
  ".........aaaaa....aaaaa...........",  // 52
  ".........anNna....anNNnaa.........",  // 53
  ".........annNNa...annNNNna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "...........aaaaa..................",  // 2
  ".........aaRPPPRa.................",  // 3
  ".......aaRRRrrrRRa................",  // 4
  ".......aRrraaaarRa................",  // 5
  ".......aRa....aaraaa..............",  // 6
  ".......aaa...addmmlwa.............",  // 7
  "............addmmllwma............",  // 8
  "............adddmmlmda............",  // 9
  "...........addmdmmlwmda...........",  // 10
  "...........adddmmmmlmda...........",  // 11
  "...........agGGGGGGGGga...........",  // 12
  "...........addmmaaaaaaa...........",  // 13
  "...........addmmllwalma...........",  // 14
  "..........arrradmllamma...........",  // 15
  "..........arRradmmlamda...........",  // 16
  ".........aaaaaadmmmamda...........",  // 17
  "........admmlaaaammadaaa..........",  // 18
  ".......admllmmaaaaaaaamla.........",  // 19
  "......admlwmmmamllaaamadma........",  // 20
  "......admlmmddammlwmlmadmda.......",  // 21
  ".....admmddddadmmmldmmmadda.......",  // 22
  ".....adalwwaaddmmmmlmmaaaaa..aaa..",  // 23
  "......addaaaadmmmmmmlmdada.aaala..",  // 24
  ".....addmdaadmmmmmmddmaaaaalwlma..",  // 25
  ".....aadddaddmmdddmmmdamllmddmla..",  // 26
  "....admaaaadddddmmmmlmammmdmmlma..",  // 27
  "....admldaaadddmmmmmldammmmmmlma..",  // 28
  "....aaaaaaradddmmmmmmdammmmmmlma..",  // 29
  "....adlwmaraddddmmmdldammmGGmlla..",  // 30
  "....admlmaraaaaddddddaammGggGmma..",  // 31
  ".....admlaradddaaaGgaaamGgmmgGma..",  // 32
  "..aaaadmlaaddmmmmarramammmmmmlma..",  // 33
  "..aGaannnaadaammarRRraammmmmmlma..",  // 34
  "..aagaddldaaGammarRRramamdmmmlma..",  // 35
  "....aaddldaGammmarRPramamddmmlma..",  // 36
  ".....adllagGaamarRRPRramamddmla...",  // 37
  "......addagamlaarRRRRramamddmda...",  // 38
  ".......aaagammlwaaaaaaaaaamdda....",  // 39
  "........agaaammlwwaaddda..adma....",  // 40
  ".......araaddaammlwwaada...aa.....",  // 41
  ".......arRadaaaaammlwwaa..........",  // 42
  ".......arraadmma.aammlwwaa........",  // 43
  ".......aaraddmla..aaammlwwaa......",  // 44
  "........aaaaddda..aaaaammlwwa.....",  // 45
  ".........admaaa..addmaaaammlwa....",  // 46
  ".........addmla..addmda..aamlwa...",  // 47
  ".........admmda..addmla....aaaaa..",  // 48
  ".........admla....admda...........",  // 49
  ".........admla....addma...........",  // 50
  ".........addma....addda...........",  // 51
  ".........aaaaa....aaaaa...........",  // 52
  ".........anNna....anNNnaa.........",  // 53
  ".........annNNa...annNNNna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

const F2 = [
  "..................................",  // 0
  "...........aaaaa..................",  // 1
  ".........aaRPPPRa.................",  // 2
  ".......aaRRRrrrRRa................",  // 3
  ".......aRrraaaarRa................",  // 4
  ".......aRa....aaraaa..............",  // 5
  ".......aaa...addmmlwa.............",  // 6
  "............addmmllwma............",  // 7
  "............adddmmlmda............",  // 8
  "...........addmdmmlwmda...........",  // 9
  "...........adddmmmmlmda...........",  // 10
  "...........agGGGGGGGGga...........",  // 11
  "...........addmmaaaaaaa...........",  // 12
  "...........addmmllwalma...........",  // 13
  "..........arrradmllamma...........",  // 14
  "..........arRradmmlamda...........",  // 15
  ".........aaaaaadmmmamda...........",  // 16
  "........admmlaaaammadaaa..........",  // 17
  ".......admllmmaaaaaaaamla.........",  // 18
  "......admlwmmmamllaaamadma........",  // 19
  "......admlmmddammlwmlmadmda.......",  // 20
  ".....admmddddadmmmldmmmadda.......",  // 21
  ".....adalwwaaddmmmmlmmaaaaa..aaa..",  // 22
  "......addaaaadmmmmmmlmdada.aaala..",  // 23
  ".....addmdaadmmmmmmddmaaaaalwlma..",  // 24
  ".....aadddaddmmdddmmmdamllmddmla..",  // 25
  "....admaaaadddddmmmmlmammmdmmlma..",  // 26
  "....admldaaadddmmmmmldammmmmmlma..",  // 27
  "....admldaaadddmmmmmldammmmmmlma..",  // 28
  "....aaaaaaradddmmmmmmdammmmmmlma..",  // 29
  "....adlwmaraddddmmmdldammmGGmlla..",  // 30
  "....admlmaraaaaddddddaammGggGmma..",  // 31
  ".....admlaradddaaaGgaaamGgmmgGma..",  // 32
  "..aaaadmlaaddmmmmarramammmmmmlma..",  // 33
  "..aGaannnaadaammarRRraammmmmmlma..",  // 34
  "..aagaddldaaGammarRRramamdmmmlma..",  // 35
  "....aaddldaGammmarRPramamddmmlma..",  // 36
  ".....adllagGaamarRRPRramamddmla...",  // 37
  "......addagamlaarRRRRramamddmda...",  // 38
  ".......aaagammlwaaaaaaaaaamdda....",  // 39
  "........agaaammlwwaaddda..adma....",  // 40
  ".......araaddaammlwwaada...aa.....",  // 41
  ".......arRadaaaaammlwwaa..........",  // 42
  ".......arraadmma.aammlwwaa........",  // 43
  ".......aaraddmla..aaammlwwaa......",  // 44
  "........aaaaddda..aaaaammlwwa.....",  // 45
  ".........admaaa..addmaaaammlwa....",  // 46
  ".........addmla..addmda..aamlwa...",  // 47
  ".........admmda..addmla....aaaaa..",  // 48
  ".........admla....admda...........",  // 49
  ".........admla....addma...........",  // 50
  ".........addma....addda...........",  // 51
  ".........aaaaa....aaaaa...........",  // 52
  ".........anNna....anNNnaa.........",  // 53
  ".........annNNa...annNNNna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

const F3 = [
  "..................................",  // 0
  "...........aaaaa..................",  // 1
  ".........aaRPPPRa.................",  // 2
  "........aRRRrrrRRa................",  // 3
  "........aRraaaarRa................",  // 4
  "........aRra..aaraaa..............",  // 5
  ".........aaa.addmmlwa.............",  // 6
  "............addmmllwma............",  // 7
  "............adddmmlmda............",  // 8
  "...........addmdmmlwmda...........",  // 9
  "...........adddmmmmlmda...........",  // 10
  "...........agGGGGGGGGga...........",  // 11
  "...........addmmaaaaaaa...........",  // 12
  "...........addmmllwalma...........",  // 13
  "..........arrradmllamma...........",  // 14
  "..........arRradmmlamda...........",  // 15
  ".........aaaaaadmmmamda...........",  // 16
  "........admmlaaaammadaaa..........",  // 17
  ".......admllmmaaaaaaaamla.........",  // 18
  "......admlwmmmamllaaamadma........",  // 19
  "......admlmmddammlwmlmadmda.......",  // 20
  ".....admmddddadmmmldmmmadda.......",  // 21
  ".....adalwwaaddmmmmlmmaaaaa..aaa..",  // 22
  "......addaaaadmmmmmmlmdada.aaala..",  // 23
  ".....addmdaadmmmmmmddmaaaaalwlma..",  // 24
  ".....aadddaddmmdddmmmdamllmddmla..",  // 25
  "....admaaaadddddmmmmlmammmdmmlma..",  // 26
  "....admldaaadddmmmmmldammmmmmlma..",  // 27
  "....admldaaadddmmmmmldammmmmmlma..",  // 28
  "....aaaaaaradddmmmmmmdammmmmmlma..",  // 29
  "....adlwmaraddddmmmdldammmGGmlla..",  // 30
  "....admlmaraaaaddddddaammGggGmma..",  // 31
  ".....admlaradddaaaGgaaamGgmmgGma..",  // 32
  "..aaaadmlaaddmmmmarramammmmmmlma..",  // 33
  "..aGaannnaadaammarRRraammmmmmlma..",  // 34
  "..aagaddldaaGammarRRramamdmmmlma..",  // 35
  "....aaddldaGammmarRPramamddmmlma..",  // 36
  ".....adllagGaamarRRPRramamddmla...",  // 37
  "......addagamlaarRRRRramamddmda...",  // 38
  ".......aaagammlwaaaaaaaaaamdda....",  // 39
  "........agaaammlwwaaddda..adma....",  // 40
  ".......araaddaammlwwaada...aa.....",  // 41
  ".......arRadaaaaammlwwaa..........",  // 42
  ".......arraadmma.aammlwwaa........",  // 43
  ".......aaraddmla..aaammlwwaa......",  // 44
  "........aaaaddda..aaaaammlwwa.....",  // 45
  ".........admaaa..addmaaaammlwa....",  // 46
  ".........addmla..addmda..aamlwa...",  // 47
  ".........admmda..addmla....aaaaa..",  // 48
  ".........admla....admda...........",  // 49
  ".........admla....addma...........",  // 50
  ".........addma....addda...........",  // 51
  ".........aaaaa....aaaaa...........",  // 52
  ".........anNna....anNNnaa.........",  // 53
  ".........annNNa...annNNNna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
