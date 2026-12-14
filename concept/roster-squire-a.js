// The roster pilot (art/briefs/squire-design.md), option A, TODAY REMASTERED: Aldric's squire as the game draws him
// today (src/render/pix/fig-squire.js: the garrison knight's body in Aldric's red, an open kettle helm with a red tuft,
// a red tabard to the knee over steel, the sword held upright before him in both hands, no shield), redrawn in the new
// hero style (art/CHARACTER-DESIGN.md) at SOLDIER size: body 41 rows (helm crown to sole), the tuft above. One navy line,
// steel / red / gold / leather on the shared ramps, one sun upper left, three-quarter to screen-right like Aldric.
// Less than Aldric: shorter, an open helm with the face showing, no shield, gold only on the guard and buckle.
// Idle (4 frames): F1 the tuft's tip sways a pixel; F2 the breath (everything above row 17 up 1 px); F3 breath + sway + a blink.
// Literal grids written by scratchpad/sq_a/gen.mjs; the hilt (grip and pommel up-left of the fist on the blade's 2:1 slant) set by hand after.

export const NAME = "Aldric's squire, option A: today remastered";
export const NOTE = "Today's squire (open kettle helm, red tuft, red tabard, sword upright in both hands, no shield) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  g: "#9c7426", G: "#d8ac40",
  n: "#4b434b", N: "#936e57",
  // skin in the brim's shadow (Hale's ramp), the eye's iris, the rose mouth
  s: "#8a5a4c", S: "#b5836a", k: "#d2a486", i: "#5a3a2c", o: "#b0605e",
};

const F0 = [
  "..............................",  // 0
  "...........aaaa...............",  // 1
  ".........aaRPPRa..............",  // 2
  "........aRRrrrRa..............",  // 3
  "........aRraaRa...............",  // 4
  "........aa.aaaaaa.............",  // 5
  "..........addmmlwa............",  // 6
  ".........addmmmllwa...........",  // 7
  "........admmmmmmlla...........",  // 8
  ".........admaSaaSaa...........",  // 9
  ".........admaSwiSia...........",  // 10
  ".........addasSSkka...........",  // 11
  ".........aadassSoSa...........",  // 12
  "..........aaaasssa............",  // 13
  "......aaaaarRRRRRRRraaaa......",  // 14
  ".....admlwaPPRRRRRRramlwa.....",  // 15
  "....admlwmlaPPPRRRRradmma.....",  // 16
  "....admmmmdaPPRRRRRraddda.....",  // 17
  "....addmmddaPRRRRRrRraaa......",  // 18
  "....aaaaaaaRRRRRRRrRradda.....",  // 19
  ".....admlaRRRRRRRRrRradda.....",  // 20
  ".....admlaRRRRRRRrrRradda.....",  // 21
  ".....admmaRRRRRRRrrRradda.....",  // 22
  ".....addmaRRRRRRRrrRradda.....",  // 23
  "....aaadmlaaaaaaaaaaaanna.....",  // 24
  "....agGddmaNgGNNNNNNnaaaa.....",  // 25
  ".....aanNaaaaaaaaaaaaaa.......",  // 26
  ".....aNNNnaPRRRRrRRRrra.......",  // 27
  ".....aanNNagGaRRrRRrrra.......",  // 28
  "......aaaaaamlwarRRrrra.......",  // 29
  "........aRRRaamlwarrrra.......",  // 30
  "........aRRRRRaamlwarra.......",  // 31
  ".......arrrrrrrraamlwara......",  // 32
  ".......aaaaaaaaaaaaamlwa......",  // 33
  ".........admmla.addmaamlwa....",  // 34
  ".........ammlwa.admmlaaaaa....",  // 35
  ".........addmma.adddda........",  // 36
  ".........admmla.addmma........",  // 37
  ".........admmla.addmma........",  // 38
  ".........admmla.addmma........",  // 39
  ".........addmma.adddda........",  // 40
  ".........addmda.adddda........",  // 41
  ".........aaaaaa.aaaaaa........",  // 42
  ".........anNNna.anNNna........",  // 43
  ".........annNNNaannNNNa.......",  // 44
  ".........aaaaaaaaaaaaaa.......",  // 45
];

const F1 = [
  "..............................",  // 0
  "...........aaaa...............",  // 1
  ".........aaRPPRa..............",  // 2
  "........aRRrrrRa..............",  // 3
  "........aRraaRa...............",  // 4
  "........araaaaaaa.............",  // 5
  "........aaaddmmlwa............",  // 6
  ".........addmmmllwa...........",  // 7
  "........admmmmmmlla...........",  // 8
  ".........admaSaaSaa...........",  // 9
  ".........admaSwiSia...........",  // 10
  ".........addasSSkka...........",  // 11
  ".........aadassSoSa...........",  // 12
  "..........aaaasssa............",  // 13
  "......aaaaarRRRRRRRraaaa......",  // 14
  ".....admlwaPPRRRRRRramlwa.....",  // 15
  "....admlwmlaPPPRRRRradmma.....",  // 16
  "....admmmmdaPPRRRRRraddda.....",  // 17
  "....addmmddaPRRRRRrRraaa......",  // 18
  "....aaaaaaaRRRRRRRrRradda.....",  // 19
  ".....admlaRRRRRRRRrRradda.....",  // 20
  ".....admlaRRRRRRRrrRradda.....",  // 21
  ".....admmaRRRRRRRrrRradda.....",  // 22
  ".....addmaRRRRRRRrrRradda.....",  // 23
  "....aaadmlaaaaaaaaaaaanna.....",  // 24
  "....agGddmaNgGNNNNNNnaaaa.....",  // 25
  ".....aanNaaaaaaaaaaaaaa.......",  // 26
  ".....aNNNnaPRRRRrRRRrra.......",  // 27
  ".....aanNNagGaRRrRRrrra.......",  // 28
  "......aaaaaamlwarRRrrra.......",  // 29
  "........aRRRaamlwarrrra.......",  // 30
  "........aRRRRRaamlwarra.......",  // 31
  ".......arrrrrrrraamlwara......",  // 32
  ".......aaaaaaaaaaaaamlwa......",  // 33
  ".........admmla.addmaamlwa....",  // 34
  ".........ammlwa.admmlaaaaa....",  // 35
  ".........addmma.adddda........",  // 36
  ".........admmla.addmma........",  // 37
  ".........admmla.addmma........",  // 38
  ".........admmla.addmma........",  // 39
  ".........addmma.adddda........",  // 40
  ".........addmda.adddda........",  // 41
  ".........aaaaaa.aaaaaa........",  // 42
  ".........anNNna.anNNna........",  // 43
  ".........annNNNaannNNNa.......",  // 44
  ".........aaaaaaaaaaaaaa.......",  // 45
];

const F2 = [
  "...........aaaa...............",  // 0
  ".........aaRPPRa..............",  // 1
  "........aRRrrrRa..............",  // 2
  "........aRraaRa...............",  // 3
  "........aa.aaaaaa.............",  // 4
  "..........addmmlwa............",  // 5
  ".........addmmmllwa...........",  // 6
  "........admmmmmmlla...........",  // 7
  ".........admaSaaSaa...........",  // 8
  ".........admaSwiSia...........",  // 9
  ".........addasSSkka...........",  // 10
  ".........aadassSoSa...........",  // 11
  "..........aaaasssa............",  // 12
  "......aaaaarRRRRRRRraaaa......",  // 13
  ".....admlwaPPRRRRRRramlwa.....",  // 14
  "....admlwmlaPPPRRRRradmma.....",  // 15
  "....admmmmdaPPRRRRRraddda.....",  // 16
  "....admmmmdaPPRRRRRraddda.....",  // 17
  "....addmmddaPRRRRRrRraaa......",  // 18
  "....aaaaaaaRRRRRRRrRradda.....",  // 19
  ".....admlaRRRRRRRRrRradda.....",  // 20
  ".....admlaRRRRRRRrrRradda.....",  // 21
  ".....admmaRRRRRRRrrRradda.....",  // 22
  ".....addmaRRRRRRRrrRradda.....",  // 23
  "....aaadmlaaaaaaaaaaaanna.....",  // 24
  "....agGddmaNgGNNNNNNnaaaa.....",  // 25
  ".....aanNaaaaaaaaaaaaaa.......",  // 26
  ".....aNNNnaPRRRRrRRRrra.......",  // 27
  ".....aanNNagGaRRrRRrrra.......",  // 28
  "......aaaaaamlwarRRrrra.......",  // 29
  "........aRRRaamlwarrrra.......",  // 30
  "........aRRRRRaamlwarra.......",  // 31
  ".......arrrrrrrraamlwara......",  // 32
  ".......aaaaaaaaaaaaamlwa......",  // 33
  ".........admmla.addmaamlwa....",  // 34
  ".........ammlwa.admmlaaaaa....",  // 35
  ".........addmma.adddda........",  // 36
  ".........admmla.addmma........",  // 37
  ".........admmla.addmma........",  // 38
  ".........admmla.addmma........",  // 39
  ".........addmma.adddda........",  // 40
  ".........addmda.adddda........",  // 41
  ".........aaaaaa.aaaaaa........",  // 42
  ".........anNNna.anNNna........",  // 43
  ".........annNNNaannNNNa.......",  // 44
  ".........aaaaaaaaaaaaaa.......",  // 45
];

const F3 = [
  "...........aaaa...............",  // 0
  ".........aaRPPRa..............",  // 1
  "........aRRrrrRa..............",  // 2
  "........aRraaRa...............",  // 3
  "........araaaaaaa.............",  // 4
  "........aaaddmmlwa............",  // 5
  ".........addmmmllwa...........",  // 6
  "........admmmmmmlla...........",  // 7
  ".........admaSSSSSa...........",  // 8
  ".........admaSaaSaa...........",  // 9
  ".........addasSSkka...........",  // 10
  ".........aadassSoSa...........",  // 11
  "..........aaaasssa............",  // 12
  "......aaaaarRRRRRRRraaaa......",  // 13
  ".....admlwaPPRRRRRRramlwa.....",  // 14
  "....admlwmlaPPPRRRRradmma.....",  // 15
  "....admmmmdaPPRRRRRraddda.....",  // 16
  "....admmmmdaPPRRRRRraddda.....",  // 17
  "....addmmddaPRRRRRrRraaa......",  // 18
  "....aaaaaaaRRRRRRRrRradda.....",  // 19
  ".....admlaRRRRRRRRrRradda.....",  // 20
  ".....admlaRRRRRRRrrRradda.....",  // 21
  ".....admmaRRRRRRRrrRradda.....",  // 22
  ".....addmaRRRRRRRrrRradda.....",  // 23
  "....aaadmlaaaaaaaaaaaanna.....",  // 24
  "....agGddmaNgGNNNNNNnaaaa.....",  // 25
  ".....aanNaaaaaaaaaaaaaa.......",  // 26
  ".....aNNNnaPRRRRrRRRrra.......",  // 27
  ".....aanNNagGaRRrRRrrra.......",  // 28
  "......aaaaaamlwarRRrrra.......",  // 29
  "........aRRRaamlwarrrra.......",  // 30
  "........aRRRRRaamlwarra.......",  // 31
  ".......arrrrrrrraamlwara......",  // 32
  ".......aaaaaaaaaaaaamlwa......",  // 33
  ".........admmla.addmaamlwa....",  // 34
  ".........ammlwa.admmlaaaaa....",  // 35
  ".........addmma.adddda........",  // 36
  ".........admmla.addmma........",  // 37
  ".........admmla.addmma........",  // 38
  ".........admmla.addmma........",  // 39
  ".........addmma.adddda........",  // 40
  ".........addmda.adddda........",  // 41
  ".........aaaaaa.aaaaaa........",  // 42
  ".........anNNna.anNNna........",  // 43
  ".........annNNNaannNNNa.......",  // 44
  ".........aaaaaaaaaaaaaa.......",  // 45
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
