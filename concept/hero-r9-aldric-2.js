// Hero style round 9, version 2 (art/briefs/hero-style.md, "# Round 9"): Sir Aldric redrawn to sit beside the owner's
// knight reference (art/briefs/ref/hero-style-ref3-native.png) as the same artist's work: a 34 x 56 grid, the knight
// 30 wide and 54 tall with the plume, turned three-quarter to screen-right; a tall narrow armet leaning forward with
// two tall eye slits either side of a lit ridge; a thin RED plume curling forward over the crown; the near pauldron
// big on the left; the chest's centre line right of the middle; RED cloth between the tassets; a heater shield seen
// almost edge-on at the right, its face RED (three dark-leaning reds) in a steel rim with a small gold device; a
// longsword from the fist at the left hip down-right across the legs, gold pommel, guard and buckle.
// One very dark navy line round and between every plate; dark slate-blue steel in 4 flat tones, light only in small
// chipped clusters on the upper left of each plate. No face, no blink: the idle is a 1 px breath of the upper body,
// the plume's tip sways. Literal grids written by scratchpad/r9v2/gen.py.

export const NAME = "Sir Aldric, round 9 version 2 (red shield)";
export const NOTE = "Version 2: the knight reference's size, stance and plate layout in Aldric's colours, the shield's face red in a steel rim with a small gold device. 34 x 56, 30 wide x 54 tall.";

export const LEGEND = {
  // the one line
  a: "#050824",
  // steel: dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#d0daea",
  // red (plume, cloth, shield face): dark, body, lit
  r: "#4e1420", R: "#86222e", P: "#b8404a",
  // gold: dark, body
  g: "#a07428", G: "#e0b448",
  // leather: dark, body
  n: "#4b434b", N: "#936e57",
};

const F0 = [
  "..................................",  // 0
  "...........aaaaaa.................",  // 1
  "..........aPPPPRRaa...............",  // 2
  ".........aPRaaaaaRRa..............",  // 3
  ".........aRa.....aRa..............",  // 4
  "..........aRa.....a...............",  // 5
  "..........aRa.....................",  // 6
  "...........aRaadmmlwa.............",  // 7
  "............addmmmlwma............",  // 8
  "............admmmlmmda............",  // 9
  "...........addmmmmlwmda...........",  // 10
  "...........addmmmmmlwma...........",  // 11
  "...........addmdmmmmmda...........",  // 12
  "...........admdaaaaaaaa...........",  // 13
  "...........addmdmalwama...........",  // 14
  "..........adddamdalwada...........",  // 15
  "..........amddamdalwama...........",  // 16
  ".........aaaaaadmalwdaa...........",  // 17
  "........addmwaaaadawmaaa..........",  // 18
  ".......addlwmmaaaaaaaadwa.........",  // 19
  "......addmmmmlamwaaaawamwa........",  // 20
  "......addmmmdlammwwdwmadmda.......",  // 21
  ".....ammdddmwadmmmmdmmmadma.......",  // 22
  ".....aaalwwwaddmmmmmlmmaaaa..aaa..",  // 23
  "......adaaaaadmmmmmmlmmada.aalla..",  // 24
  ".....addddaadmmmmmmlmmdaaaaallma..",  // 25
  ".....aadddadddmmddmmdmaawlaPPRma..",  // 26
  "....admaaaadddmmdmmmlmawPPPPRRma..",  // 27
  "....admddaaaddmmmmmmldawPPRRRrma..",  // 28
  "....aaaaaa.addmmmmmmldalPGRGRGma..",  // 29
  "....adlwaa.adddmmmmdldalPGGGGGma..",  // 30
  "....addmla.aaaaddddddaalPgggggma..",  // 31
  ".....admwa.adddaaaaaaaalPRRRRrma..",  // 32
  "..aaaadmlaaddmmmmaGgamalPRRRrrma..",  // 33
  "..aGaannnaadaammarRPraalRRRRrrma..",  // 34
  "..agaddwdaaNammarRPRraalRRRRrrma..",  // 35
  "....aaddwdaNammmarRRRralRRRrrrma..",  // 36
  ".....adwwanNaamarRRRRralRRRrrma...",  // 37
  "......addaGamwaarRRRrrradRrrrma...",  // 38
  ".......aaanammwwaaaaaaaaadrrma....",  // 39
  "........anaaammmwwaaddda..amma....",  // 40
  "........aaaddaammmwwaada...aa.....",  // 41
  "..........adaaaaammmwwaa..........",  // 42
  "..........aadmma.aammmwwaa........",  // 43
  "..........addmma..aaammmwwaa......",  // 44
  "..........aaddda..aaaaammmwwa.....",  // 45
  ".........addaaa..adddaaaammmwa....",  // 46
  ".........adlmma..adlmda..aammwa...",  // 47
  ".........adlmma..adlmma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adaaa...........",  // 52
  ".........aaNNa....aaNNnaa.........",  // 53
  ".........aNNNna...aNNNNnna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

const F1 = [
  "...........aaaaaa.................",  // 0
  "..........aPPPPRRaa...............",  // 1
  ".........aPRaaaaaRRa..............",  // 2
  ".........aRa.....aRa..............",  // 3
  "..........aRa.....a...............",  // 4
  "..........aRa.....................",  // 5
  "...........aRaadmmlwa.............",  // 6
  "............addmmmlwma............",  // 7
  "............admmmlmmda............",  // 8
  "...........addmmmmlwmda...........",  // 9
  "...........addmmmmmlwma...........",  // 10
  "...........addmdmmmmmda...........",  // 11
  "...........admdaaaaaaaa...........",  // 12
  "...........addmdmalwama...........",  // 13
  "..........adddamdalwada...........",  // 14
  "..........amddamdalwama...........",  // 15
  ".........aaaaaadmalwdaa...........",  // 16
  "........addmwaaaadawmaaa..........",  // 17
  ".......addlwmmaaaaaaaadwa.........",  // 18
  "......addmmmmlamwaaaawamwa........",  // 19
  "......addmmmdlammwwdwmadmda.......",  // 20
  ".....ammdddmwadmmmmdmmmadma.......",  // 21
  ".....aaalwwwaddmmmmmlmmaaaa..aaa..",  // 22
  "......adaaaaadmmmmmmlmmada.aalla..",  // 23
  ".....addddaadmmmmmmlmmdaaaaallma..",  // 24
  ".....aadddadddmmddmmdmaawlaPPRma..",  // 25
  "....admaaaadddmmdmmmlmawPPPPRRma..",  // 26
  "....admddaaaddmmmmmmldawPPRRRrma..",  // 27
  "....aaaaaa.addmmmmmmldalPGRGRGma..",  // 28
  "....adlwaa.adddmmmmdldalPGGGGGma..",  // 29
  "....addmla.aaaaddddddaalPgggggma..",  // 30
  ".....admwa.adddaaaaaaaalPRRRRrma..",  // 31
  ".....admwa.adddaaaaaaaalPRRRRrma..",  // 32
  "..aaaadmlaaddmmmmaGgamalPRRRrrma..",  // 33
  "..aGaannnaadaammarRPraalRRRRrrma..",  // 34
  "..agaddwdaaNammarRPRraalRRRRrrma..",  // 35
  "....aaddwdaNammmarRRRralRRRrrrma..",  // 36
  ".....adwwanNaamarRRRRralRRRrrma...",  // 37
  "......addaGamwaarRRRrrradRrrrma...",  // 38
  ".......aaanammwwaaaaaaaaadrrma....",  // 39
  "........anaaammmwwaaddda..amma....",  // 40
  "........aaaddaammmwwaada...aa.....",  // 41
  "..........adaaaaammmwwaa..........",  // 42
  "..........aadmma.aammmwwaa........",  // 43
  "..........addmma..aaammmwwaa......",  // 44
  "..........aaddda..aaaaammmwwa.....",  // 45
  ".........addaaa..adddaaaammmwa....",  // 46
  ".........adlmma..adlmda..aammwa...",  // 47
  ".........adlmma..adlmma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adaaa...........",  // 52
  ".........aaNNa....aaNNnaa.........",  // 53
  ".........aNNNna...aNNNNnna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

const F2 = [
  "...........aaaaaa.................",  // 0
  "..........aPPPPRRaa...............",  // 1
  ".........aPRaaaaaRRa..............",  // 2
  ".........aRa......aRa.............",  // 3
  "..........aRa......a..............",  // 4
  "..........aRa.....................",  // 5
  "...........aRaadmmlwa.............",  // 6
  "............addmmmlwma............",  // 7
  "............admmmlmmda............",  // 8
  "...........addmmmmlwmda...........",  // 9
  "...........addmmmmmlwma...........",  // 10
  "...........addmdmmmmmda...........",  // 11
  "...........admdaaaaaaaa...........",  // 12
  "...........addmdmalwama...........",  // 13
  "..........adddamdalwada...........",  // 14
  "..........amddamdalwama...........",  // 15
  ".........aaaaaadmalwdaa...........",  // 16
  "........addmwaaaadawmaaa..........",  // 17
  ".......addlwmmaaaaaaaadwa.........",  // 18
  "......addmmmmlamwaaaawamwa........",  // 19
  "......addmmmdlammwwdwmadmda.......",  // 20
  ".....ammdddmwadmmmmdmmmadma.......",  // 21
  ".....aaalwwwaddmmmmmlmmaaaa..aaa..",  // 22
  "......adaaaaadmmmmmmlmmada.aalla..",  // 23
  ".....addddaadmmmmmmlmmdaaaaallma..",  // 24
  ".....aadddadddmmddmmdmaawlaPPRma..",  // 25
  "....admaaaadddmmdmmmlmawPPPPRRma..",  // 26
  "....admddaaaddmmmmmmldawPPRRRrma..",  // 27
  "....aaaaaa.addmmmmmmldalPGRGRGma..",  // 28
  "....adlwaa.adddmmmmdldalPGGGGGma..",  // 29
  "....addmla.aaaaddddddaalPgggggma..",  // 30
  ".....admwa.adddaaaaaaaalPRRRRrma..",  // 31
  ".....admwa.adddaaaaaaaalPRRRRrma..",  // 32
  "..aaaadmlaaddmmmmaGgamalPRRRrrma..",  // 33
  "..aGaannnaadaammarRPraalRRRRrrma..",  // 34
  "..agaddwdaaNammarRPRraalRRRRrrma..",  // 35
  "....aaddwdaNammmarRRRralRRRrrrma..",  // 36
  ".....adwwanNaamarRRRRralRRRrrma...",  // 37
  "......addaGamwaarRRRrrradRrrrma...",  // 38
  ".......aaanammwwaaaaaaaaadrrma....",  // 39
  "........anaaammmwwaaddda..amma....",  // 40
  "........aaaddaammmwwaada...aa.....",  // 41
  "..........adaaaaammmwwaa..........",  // 42
  "..........aadmma.aammmwwaa........",  // 43
  "..........addmma..aaammmwwaa......",  // 44
  "..........aaddda..aaaaammmwwa.....",  // 45
  ".........addaaa..adddaaaammmwa....",  // 46
  ".........adlmma..adlmda..aammwa...",  // 47
  ".........adlmma..adlmma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adaaa...........",  // 52
  ".........aaNNa....aaNNnaa.........",  // 53
  ".........aNNNna...aNNNNnna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

const F3 = [
  "..................................",  // 0
  "...........aaaaaa.................",  // 1
  "..........aPPPPRRaa...............",  // 2
  ".........aPRaaaaaRRa..............",  // 3
  ".........aRa......aRa.............",  // 4
  "..........aRa......a..............",  // 5
  "..........aRa.....................",  // 6
  "...........aRaadmmlwa.............",  // 7
  "............addmmmlwma............",  // 8
  "............admmmlmmda............",  // 9
  "...........addmmmmlwmda...........",  // 10
  "...........addmmmmmlwma...........",  // 11
  "...........addmdmmmmmda...........",  // 12
  "...........admdaaaaaaaa...........",  // 13
  "...........addmdmalwama...........",  // 14
  "..........adddamdalwada...........",  // 15
  "..........amddamdalwama...........",  // 16
  ".........aaaaaadmalwdaa...........",  // 17
  "........addmwaaaadawmaaa..........",  // 18
  ".......addlwmmaaaaaaaadwa.........",  // 19
  "......addmmmmlamwaaaawamwa........",  // 20
  "......addmmmdlammwwdwmadmda.......",  // 21
  ".....ammdddmwadmmmmdmmmadma.......",  // 22
  ".....aaalwwwaddmmmmmlmmaaaa..aaa..",  // 23
  "......adaaaaadmmmmmmlmmada.aalla..",  // 24
  ".....addddaadmmmmmmlmmdaaaaallma..",  // 25
  ".....aadddadddmmddmmdmaawlaPPRma..",  // 26
  "....admaaaadddmmdmmmlmawPPPPRRma..",  // 27
  "....admddaaaddmmmmmmldawPPRRRrma..",  // 28
  "....aaaaaa.addmmmmmmldalPGRGRGma..",  // 29
  "....adlwaa.adddmmmmdldalPGGGGGma..",  // 30
  "....addmla.aaaaddddddaalPgggggma..",  // 31
  ".....admwa.adddaaaaaaaalPRRRRrma..",  // 32
  "..aaaadmlaaddmmmmaGgamalPRRRrrma..",  // 33
  "..aGaannnaadaammarRPraalRRRRrrma..",  // 34
  "..agaddwdaaNammarRPRraalRRRRrrma..",  // 35
  "....aaddwdaNammmarRRRralRRRrrrma..",  // 36
  ".....adwwanNaamarRRRRralRRRrrma...",  // 37
  "......addaGamwaarRRRrrradRrrrma...",  // 38
  ".......aaanammwwaaaaaaaaadrrma....",  // 39
  "........anaaammmwwaaddda..amma....",  // 40
  "........aaaddaammmwwaada...aa.....",  // 41
  "..........adaaaaammmwwaa..........",  // 42
  "..........aadmma.aammmwwaa........",  // 43
  "..........addmma..aaammmwwaa......",  // 44
  "..........aaddda..aaaaammmwwa.....",  // 45
  ".........addaaa..adddaaaammmwa....",  // 46
  ".........adlmma..adlmda..aammwa...",  // 47
  ".........adlmma..adlmma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adaaa...........",  // 52
  ".........aaNNa....aaNNnaa.........",  // 53
  ".........aNNNna...aNNNNnna........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
