// Hero style round 9, version 1 (art/briefs/hero-style.md, "# Round 9"): Sir Aldric redrawn to the owner's knight
// reference at its native size (art/briefs/ref/hero-style-ref3-native.png): a 34 x 56 grid, the knight ~30 x 54, turned
// three-quarter to screen-right, a tall closed armet with two slit bars either side of a lit ridge, a thin red plume
// curling back, a big near pauldron, the shield nearly edge-on (steel, a gold lozenge device), the sword from the fist
// at the near hip down-right across the legs. One very dark navy line cutting every plate, dark slate steel in 4 tones
// placed as chipped clusters, red cloth, gold only on pommel, buckle and the device. Idle: 1 px breath, plume tip sways.
// Literal grids written by scratchpad/r9v1/gen.py.

export const NAME = "Sir Aldric, round 9 version 1 (closest to the reference)";
export const NOTE = "Version 1: the knight reference's size, stance, plate layout and dark slate steel on Sir Aldric's marks: a thin red plume, red cloth, a steel shield with a gold lozenge, gold pommel and buckle.";

export const LEGEND = {
  // the one line: very dark navy, round the outside and between every plate
  a: "#050824",
  // steel: dark slate, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#d0daea",
  // red (plume, cloth): dark, body, lit
  r: "#5e1420", R: "#9a2832", P: "#c4404a",
  // gold (pommel, guard, buckle, shield device): dark, body
  g: "#94661c", G: "#dcab3c",
  // leather (belt, scabbard, boots): dark, body
  n: "#4b434b", N: "#936e57",
};

const F0 = [
  "..................................",  // 0
  "..................................",  // 1
  "...........aaaa...................",  // 2
  "..........aPPRRa..................",  // 3
  ".........aPRrrRRa.................",  // 4
  "........aRraa.aRa.................",  // 5
  "........aRa...aRaa................",  // 6
  ".........aa..addmlwaa.............",  // 7
  "............addmmmlwla............",  // 8
  "............admmmmdlda............",  // 9
  "...........addmmddllwda...........",  // 10
  "...........adddmmmmlwla...........",  // 11
  "...........addmmdmmmlda...........",  // 12
  "...........addmmaaaaaaa...........",  // 13
  "...........adddamawalma...........",  // 14
  "..........addddamawalma...........",  // 15
  "..........amddaamawamda...........",  // 16
  ".........aaaaaamlawamda...........",  // 17
  "........addmlwaaaaawaaaa..........",  // 18
  ".......addlmmwaaaaaaaadla.........",  // 19
  "......addmmmmlamwaaaawamla........",  // 20
  "......addmmdmlamlwwdlmadmda.......",  // 21
  ".....amdddddladmmmmmdmmadma.......",  // 22
  ".....aaallwwaddmmmmmlmmaaaa..aaa..",  // 23
  "......adaaaaadmmmmmmlmmadaaaalla..",  // 24
  ".....addddaadmmmmmddmmaaaalmmmda..",  // 25
  ".....aadddaddmmmddmmmdaallwmmmda..",  // 26
  "....admaaaadddddmmmmlmaallmmmmda..",  // 27
  "....admddaaaddmmmmmmldaalGmGmGda..",  // 28
  "....aaaaaa.addddmmmmmldalGGGGGda..",  // 29
  "....adllaa.addddmmmdldaalgGGGgda..",  // 30
  "....addmla.aaaaddddddaaalmmmmmda..",  // 31
  ".....admla.addaannGGnnnalmmmmmda..",  // 32
  "..aaaadmlaaddmmmmaRRramalmmmmdda..",  // 33
  "..aGaadddaadaammaRRPRaaalmmmmdda..",  // 34
  "..aggaddldaanammaRPPRamaldmmmdda..",  // 35
  "....aaddldanammmaRPPRamalddmmda...",  // 36
  ".....adllanaamaRPPPRramaalmmdda...",  // 37
  "......addanGmlaaRRPRRramadmmda....",  // 38
  ".......aaangmmlwaaaaaaaaaadmda....",  // 39
  "........anaaammmlwaaddda..amma....",  // 40
  "........aaaddaammmlwaada...aa.....",  // 41
  "..........adaaaaammmlwaa..........",  // 42
  "..........aadmma.aammmlwaa........",  // 43
  "..........aldmma..aaammmlwaa......",  // 44
  "..........aaddda..aaaaammmlwa.....",  // 45
  ".........addaaa..adddaaaammmla....",  // 46
  ".........addmla..adddda..aammla...",  // 47
  ".........adlmda..addlma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adana...........",  // 52
  ".........aanNa....aanNNaa.........",  // 53
  ".........annNNa...annnnNNa........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];
const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "...........aaaa...................",  // 3
  "..........aPPRRa..................",  // 4
  ".........aPRrrRRa.................",  // 5
  "........aRraa.aRa.................",  // 6
  "........aRa...aRaa................",  // 7
  ".........aa..addmlwaa.............",  // 8
  "............addmmmlwla............",  // 9
  "............admmmmdlda............",  // 10
  "...........addmmddllwda...........",  // 11
  "...........adddmmmmlwla...........",  // 12
  "...........addmmdmmmlda...........",  // 13
  "...........addmmaaaaaaa...........",  // 14
  "...........adddamawalma...........",  // 15
  "..........addddamawalma...........",  // 16
  "..........amddaamawamda...........",  // 17
  ".........aaaaaamlawamda...........",  // 18
  "........addmlwaaaaawaaaa..........",  // 19
  ".......addlmmwaaaaaaaadla.........",  // 20
  "......addmmmmlamwaaaawamla........",  // 21
  "......addmmdmlamlwwdlmadmda.......",  // 22
  ".....amdddddladmmmmmdmmadma.......",  // 23
  ".....aaallwwaddmmmmmlmmaaaa..aaa..",  // 24
  "......adaaaaadmmmmmmlmmadaaaalla..",  // 25
  ".....addddaadmmmmmddmmaaaalmmmda..",  // 26
  ".....aadddaddmmmddmmmdaallwmmmda..",  // 27
  "....admddaaaddmmmmmmldaalGmGmGda..",  // 28
  "....aaaaaa.addddmmmmmldalGGGGGda..",  // 29
  "....adllaa.addddmmmdldaalgGGGgda..",  // 30
  "....addmla.aaaaddddddaaalmmmmmda..",  // 31
  ".....admla.addaannGGnnnalmmmmmda..",  // 32
  "..aaaadmlaaddmmmmaRRramalmmmmdda..",  // 33
  "..aGaadddaadaammaRRPRaaalmmmmdda..",  // 34
  "..aggaddldaanammaRPPRamaldmmmdda..",  // 35
  "....aaddldanammmaRPPRamalddmmda...",  // 36
  ".....adllanaamaRPPPRramaalmmdda...",  // 37
  "......addanGmlaaRRPRRramadmmda....",  // 38
  ".......aaangmmlwaaaaaaaaaadmda....",  // 39
  "........anaaammmlwaaddda..amma....",  // 40
  "........aaaddaammmlwaada...aa.....",  // 41
  "..........adaaaaammmlwaa..........",  // 42
  "..........aadmma.aammmlwaa........",  // 43
  "..........aldmma..aaammmlwaa......",  // 44
  "..........aaddda..aaaaammmlwa.....",  // 45
  ".........addaaa..adddaaaammmla....",  // 46
  ".........addmla..adddda..aammla...",  // 47
  ".........adlmda..addlma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adana...........",  // 52
  ".........aanNa....aanNNaa.........",  // 53
  ".........annNNa...annnnNNa........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];
const F2 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..........aaaa....................",  // 3
  ".........aPPRR.a..................",  // 4
  "........aPRrrR.Ra.................",  // 5
  ".......aRraa.a.Ra.................",  // 6
  "........aRa...aRaa................",  // 7
  ".........aa..addmlwaa.............",  // 8
  "............addmmmlwla............",  // 9
  "............admmmmdlda............",  // 10
  "...........addmmddllwda...........",  // 11
  "...........adddmmmmlwla...........",  // 12
  "...........addmmdmmmlda...........",  // 13
  "...........addmmaaaaaaa...........",  // 14
  "...........adddamawalma...........",  // 15
  "..........addddamawalma...........",  // 16
  "..........amddaamawamda...........",  // 17
  ".........aaaaaamlawamda...........",  // 18
  "........addmlwaaaaawaaaa..........",  // 19
  ".......addlmmwaaaaaaaadla.........",  // 20
  "......addmmmmlamwaaaawamla........",  // 21
  "......addmmdmlamlwwdlmadmda.......",  // 22
  ".....amdddddladmmmmmdmmadma.......",  // 23
  ".....aaallwwaddmmmmmlmmaaaa..aaa..",  // 24
  "......adaaaaadmmmmmmlmmadaaaalla..",  // 25
  ".....addddaadmmmmmddmmaaaalmmmda..",  // 26
  ".....aadddaddmmmddmmmdaallwmmmda..",  // 27
  "....admddaaaddmmmmmmldaalGmGmGda..",  // 28
  "....aaaaaa.addddmmmmmldalGGGGGda..",  // 29
  "....adllaa.addddmmmdldaalgGGGgda..",  // 30
  "....addmla.aaaaddddddaaalmmmmmda..",  // 31
  ".....admla.addaannGGnnnalmmmmmda..",  // 32
  "..aaaadmlaaddmmmmaRRramalmmmmdda..",  // 33
  "..aGaadddaadaammaRRPRaaalmmmmdda..",  // 34
  "..aggaddldaanammaRPPRamaldmmmdda..",  // 35
  "....aaddldanammmaRPPRamalddmmda...",  // 36
  ".....adllanaamaRPPPRramaalmmdda...",  // 37
  "......addanGmlaaRRPRRramadmmda....",  // 38
  ".......aaangmmlwaaaaaaaaaadmda....",  // 39
  "........anaaammmlwaaddda..amma....",  // 40
  "........aaaddaammmlwaada...aa.....",  // 41
  "..........adaaaaammmlwaa..........",  // 42
  "..........aadmma.aammmlwaa........",  // 43
  "..........aldmma..aaammmlwaa......",  // 44
  "..........aaddda..aaaaammmlwa.....",  // 45
  ".........addaaa..adddaaaammmla....",  // 46
  ".........addmla..adddda..aammla...",  // 47
  ".........adlmda..addlma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adana...........",  // 52
  ".........aanNa....aanNNaa.........",  // 53
  ".........annNNa...annnnNNa........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];
const F3 = [
  "..................................",  // 0
  "..................................",  // 1
  "..........aaaa....................",  // 2
  ".........aPPRR.a..................",  // 3
  "........aPRrrR.Ra.................",  // 4
  ".......aRraa.a.Ra.................",  // 5
  ".......aRa...a.Raa................",  // 6
  ".........aa..addmlwaa.............",  // 7
  "............addmmmlwla............",  // 8
  "............admmmmdlda............",  // 9
  "...........addmmddllwda...........",  // 10
  "...........adddmmmmlwla...........",  // 11
  "...........addmmdmmmlda...........",  // 12
  "...........addmmaaaaaaa...........",  // 13
  "...........adddamawalma...........",  // 14
  "..........addddamawalma...........",  // 15
  "..........amddaamawamda...........",  // 16
  ".........aaaaaamlawamda...........",  // 17
  "........addmlwaaaaawaaaa..........",  // 18
  ".......addlmmwaaaaaaaadla.........",  // 19
  "......addmmmmlamwaaaawamla........",  // 20
  "......addmmdmlamlwwdlmadmda.......",  // 21
  ".....amdddddladmmmmmdmmadma.......",  // 22
  ".....aaallwwaddmmmmmlmmaaaa..aaa..",  // 23
  "......adaaaaadmmmmmmlmmadaaaalla..",  // 24
  ".....addddaadmmmmmddmmaaaalmmmda..",  // 25
  ".....aadddaddmmmddmmmdaallwmmmda..",  // 26
  "....admaaaadddddmmmmlmaallmmmmda..",  // 27
  "....admddaaaddmmmmmmldaalGmGmGda..",  // 28
  "....aaaaaa.addddmmmmmldalGGGGGda..",  // 29
  "....adllaa.addddmmmdldaalgGGGgda..",  // 30
  "....addmla.aaaaddddddaaalmmmmmda..",  // 31
  ".....admla.addaannGGnnnalmmmmmda..",  // 32
  "..aaaadmlaaddmmmmaRRramalmmmmdda..",  // 33
  "..aGaadddaadaammaRRPRaaalmmmmdda..",  // 34
  "..aggaddldaanammaRPPRamaldmmmdda..",  // 35
  "....aaddldanammmaRPPRamalddmmda...",  // 36
  ".....adllanaamaRPPPRramaalmmdda...",  // 37
  "......addanGmlaaRRPRRramadmmda....",  // 38
  ".......aaangmmlwaaaaaaaaaadmda....",  // 39
  "........anaaammmlwaaddda..amma....",  // 40
  "........aaaddaammmlwaada...aa.....",  // 41
  "..........adaaaaammmlwaa..........",  // 42
  "..........aadmma.aammmlwaa........",  // 43
  "..........aldmma..aaammmlwaa......",  // 44
  "..........aaddda..aaaaammmlwa.....",  // 45
  ".........addaaa..adddaaaammmla....",  // 46
  ".........addmla..adddda..aammla...",  // 47
  ".........adlmda..addlma....aaaaa..",  // 48
  ".........adlma....adlma...........",  // 49
  ".........adlma....adlma...........",  // 50
  ".........addda....addda...........",  // 51
  ".........adaaa....adana...........",  // 52
  ".........aanNa....aanNNaa.........",  // 53
  ".........annNNa...annnnNNa........",  // 54
  ".........aaaaaa...aaaaaaaa........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F1, F0, F3] },
};
