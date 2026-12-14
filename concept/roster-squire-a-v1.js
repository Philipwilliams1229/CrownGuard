// The roster pilot (art/briefs/squire-design.md), option A, TODAY REMASTERED: Aldric's squire as the game draws him
// today (src/render/pix/fig-squire.js: the garrison knight's body in Aldric's red, an open kettle helm with a red tuft,
// a red tabard to the knee over steel, the sword held upright before him in both hands, no shield), redrawn in the new
// hero style (art/CHARACTER-DESIGN.md) at SOLDIER size: body 41 rows (helm crown to sole), the tuft above. One navy line,
// steel / red / gold / leather on the shared ramps, one sun upper left, three-quarter to screen-right like Aldric.
// Less than Aldric: shorter, an open helm with the face showing, no shield, gold only on the guard and buckle.
// Idle (4 frames): F1 the tuft's tip sways a pixel; F2 the breath (everything above row 17 up 1 px); F3 breath + sway + a blink.
// Literal grids written by scratchpad/sq_a/gen.mjs.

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
  "........aa.aaaaaa....aa.......",  // 5
  "..........addmmlwa..alwa......",  // 6
  ".........addmmmllwa.alwa......",  // 7
  "........admmmmmmlla.alwa......",  // 8
  ".........admaSaaSaaalwa.......",  // 9
  ".........admaSwiSiaalwa.......",  // 10
  ".........addasSSkkaalwa.......",  // 11
  ".........aadassSoSaalwa.......",  // 12
  "..........aaaasssaalwa........",  // 13
  "......aaaaarRRRRRRalwaaa......",  // 14
  ".....admlwaPPRRRRRalwalwa.....",  // 15
  "....admlwmlaRRRRRalwadmma.....",  // 16
  "....admmmmdaRRRRRalwaddda.....",  // 17
  "....addmmddaRRagGalwaaaa......",  // 18
  "....aaaaaaaRRRRaaGGgara.......",  // 19
  ".....admlaPRRRRaNNnarra.......",  // 20
  ".....admlaaaaaaanNnarra.......",  // 21
  ".....admmmmmlmmaNNnarra.......",  // 22
  ".....adddddmmmdannnarra.......",  // 23
  ".....aaaaaaaaaaaamaaaaa.......",  // 24
  "........anNNgGNNamaNnna.......",  // 25
  "........aaaaaaaaaaaaaaa.......",  // 26
  "........aRPRRRRRRrRRrra.......",  // 27
  "........aRPRRRRRRrRRrra.......",  // 28
  "........aRRRRRRrRRrrrra.......",  // 29
  "........aRRRRRRrRRrrrra.......",  // 30
  "........aRRRRRRrRRrrrra.......",  // 31
  ".......aRRRRRRrRRRrrrra.......",  // 32
  ".......aaaaaaaaaaaaaaaaa......",  // 33
  ".........admmla.addmma........",  // 34
  ".........ammlwa.admmla........",  // 35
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
  "........araaaaaaa....aa.......",  // 5
  "........aaaddmmlwa..alwa......",  // 6
  ".........addmmmllwa.alwa......",  // 7
  "........admmmmmmlla.alwa......",  // 8
  ".........admaSaaSaaalwa.......",  // 9
  ".........admaSwiSiaalwa.......",  // 10
  ".........addasSSkkaalwa.......",  // 11
  ".........aadassSoSaalwa.......",  // 12
  "..........aaaasssaalwa........",  // 13
  "......aaaaarRRRRRRalwaaa......",  // 14
  ".....admlwaPPRRRRRalwalwa.....",  // 15
  "....admlwmlaRRRRRalwadmma.....",  // 16
  "....admmmmdaRRRRRalwaddda.....",  // 17
  "....addmmddaRRagGalwaaaa......",  // 18
  "....aaaaaaaRRRRaaGGgara.......",  // 19
  ".....admlaPRRRRaNNnarra.......",  // 20
  ".....admlaaaaaaanNnarra.......",  // 21
  ".....admmmmmlmmaNNnarra.......",  // 22
  ".....adddddmmmdannnarra.......",  // 23
  ".....aaaaaaaaaaaamaaaaa.......",  // 24
  "........anNNgGNNamaNnna.......",  // 25
  "........aaaaaaaaaaaaaaa.......",  // 26
  "........aRPRRRRRRrRRrra.......",  // 27
  "........aRPRRRRRRrRRrra.......",  // 28
  "........aRRRRRRrRRrrrra.......",  // 29
  "........aRRRRRRrRRrrrra.......",  // 30
  "........aRRRRRRrRRrrrra.......",  // 31
  ".......aRRRRRRrRRRrrrra.......",  // 32
  ".......aaaaaaaaaaaaaaaaa......",  // 33
  ".........admmla.addmma........",  // 34
  ".........ammlwa.admmla........",  // 35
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
  "........aa.aaaaaa....aa.......",  // 4
  "..........addmmlwa..alwa......",  // 5
  ".........addmmmllwa.alwa......",  // 6
  "........admmmmmmlla.alwa......",  // 7
  ".........admaSaaSaaalwa.......",  // 8
  ".........admaSwiSiaalwa.......",  // 9
  ".........addasSSkkaalwa.......",  // 10
  ".........aadassSoSaalwa.......",  // 11
  "..........aaaasssaalwa........",  // 12
  "......aaaaarRRRRRRalwaaa......",  // 13
  ".....admlwaPPRRRRRalwalwa.....",  // 14
  "....admlwmlaRRRRRalwadmma.....",  // 15
  "....admmmmdaRRRRRalwaddda.....",  // 16
  "....admmmmdaRRRRRalwaddda.....",  // 17
  "....addmmddaRRagGalwaaaa......",  // 18
  "....aaaaaaaRRRRaaGGgara.......",  // 19
  ".....admlaPRRRRaNNnarra.......",  // 20
  ".....admlaaaaaaanNnarra.......",  // 21
  ".....admmmmmlmmaNNnarra.......",  // 22
  ".....adddddmmmdannnarra.......",  // 23
  ".....aaaaaaaaaaaamaaaaa.......",  // 24
  "........anNNgGNNamaNnna.......",  // 25
  "........aaaaaaaaaaaaaaa.......",  // 26
  "........aRPRRRRRRrRRrra.......",  // 27
  "........aRPRRRRRRrRRrra.......",  // 28
  "........aRRRRRRrRRrrrra.......",  // 29
  "........aRRRRRRrRRrrrra.......",  // 30
  "........aRRRRRRrRRrrrra.......",  // 31
  ".......aRRRRRRrRRRrrrra.......",  // 32
  ".......aaaaaaaaaaaaaaaaa......",  // 33
  ".........admmla.addmma........",  // 34
  ".........ammlwa.admmla........",  // 35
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
  "........araaaaaaa....aa.......",  // 4
  "........aaaddmmlwa..alwa......",  // 5
  ".........addmmmllwa.alwa......",  // 6
  "........admmmmmmlla.alwa......",  // 7
  ".........admaSSSSSaalwa.......",  // 8
  ".........admaSaaSaaalwa.......",  // 9
  ".........addasSSkkaalwa.......",  // 10
  ".........aadassSoSaalwa.......",  // 11
  "..........aaaasssaalwa........",  // 12
  "......aaaaarRRRRRRalwaaa......",  // 13
  ".....admlwaPPRRRRRalwalwa.....",  // 14
  "....admlwmlaRRRRRalwadmma.....",  // 15
  "....admmmmdaRRRRRalwaddda.....",  // 16
  "....admmmmdaRRRRRalwaddda.....",  // 17
  "....addmmddaRRagGalwaaaa......",  // 18
  "....aaaaaaaRRRRaaGGgara.......",  // 19
  ".....admlaPRRRRaNNnarra.......",  // 20
  ".....admlaaaaaaanNnarra.......",  // 21
  ".....admmmmmlmmaNNnarra.......",  // 22
  ".....adddddmmmdannnarra.......",  // 23
  ".....aaaaaaaaaaaamaaaaa.......",  // 24
  "........anNNgGNNamaNnna.......",  // 25
  "........aaaaaaaaaaaaaaa.......",  // 26
  "........aRPRRRRRRrRRrra.......",  // 27
  "........aRPRRRRRRrRRrra.......",  // 28
  "........aRRRRRRrRRrrrra.......",  // 29
  "........aRRRRRRrRRrrrra.......",  // 30
  "........aRRRRRRrRRrrrra.......",  // 31
  ".......aRRRRRRrRRRrrrra.......",  // 32
  ".......aaaaaaaaaaaaaaaaa......",  // 33
  ".........admmla.addmma........",  // 34
  ".........ammlwa.admmla........",  // 35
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
