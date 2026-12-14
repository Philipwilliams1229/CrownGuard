// The heroes' followers (art/briefs/roster-followers.md), STEP 1, the still: OSRIC'S TEMPLAR, today's Paladin Order knight
// (src/render/pix/fig-paladin.js) remastered in the new style at SOLDIER size: body 42 rows (the flat crown of the great
// helm to the sole), three-quarter to screen right. Steel plate, a long IVORY tabard to the knee with a gold hem band, a
// brown belt with a gold buckle, the kite shield on the far forearm (ivory field, gold rim, a plain gold SUN DISC), and
// Osric's weapon, a MORNING STAR, smaller, carried upright-forward in the near fist before the belt as the game carries
// its mace. NO religious marks: today's helm had a gold band crossed by a gold upright beside the slit (a cross): now a
// plain eye slit and one gold rim at the helm's foot, nothing vertical; today's flanged mace (four flanges, a "+") is
// the morning star (five spikes on uneven angles, never a "+"); today's raised holy sign is not kept (the game already
// gave him this shield). Plainer and smaller than Osric: a soldier's height, no face, gold only on rims, hem and disc.
// THE CARRY (decided before rigging): the near arm reaches down and forward, the fist before the belt, the mace leaning
// forward 0.68 rad from upright so its ball stands beside the helm's face, clear of it. Toward us it stands up out of the
// fist at screen left beside the helm; from behind at screen right, the haft hidden by the shoulder, the ball by the helm.
// Idle (4 frames, 1600 ms): F1 the tabard's gold hem band sways a pixel; F2 the breath (shoulders, pads and helm up 1,
// the fist and mace stay); F3 breath + sway. A closed helm: no blink.
// Literal grids written by scratchpad/templar/gen.mjs from concept/hero-rig-templar.js's idle (the same hand-pixelled
// stamps), so the still and the animation are the same drawing.

export const NAME = "Osric's templar: today remastered";
export const NOTE = "Today's paladin (great helm, ivory tabard, kite shield, mace) redrawn in the new style at soldier size; no cross: a plain slit, a sun disc, a morning star.";

export const LEGEND = { a: "#050824", d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1", g: "#9c7426", G: "#d8ac40", Y: "#ecd27a", n: "#4b434b", N: "#936e57", c: "#837d6c", C: "#b6b09c", K: "#cdc8b4" };

const F0 = [
  "....................................",  // 0
  "....................................",  // 1
  "....................................",  // 2
  "....................................",  // 3
  "...........aaaaaaa..................",  // 4
  "..........admmmllwa.................",  // 5
  ".........admmmmmllwa................",  // 6
  ".........admmmmmmlla................",  // 7
  ".........addmmmmmmla................",  // 8
  ".........addmmaaaaaa....a...........",  // 9
  ".........addmmmmmmla....Ya..........",  // 10
  ".........addmmmmmmma...aaG..........",  // 11
  ".........agGGGGGGGga.aaawaaGY.......",  // 12
  "..........admmmmmda..YawwmaG........",  // 13
  ".......aaaaaaaaaaaacaamlYgmaY.......",  // 14
  "......admlwaKCCCCCCcalamgmaaa.......",  // 15
  ".....admlwmlaKKCCCCcaaaamaa.........",  // 16
  ".....admmmmdaKCCCCCcaagaaaY.........",  // 17
  ".....aGGGGGgamdaCCcCaaaaaaaaaaa.....",  // 18
  ".....aaaaaaaaddaCCcaNnaGGGGGGga.....",  // 19
  "........ammdaaaCCCaNnaGKKCCCcga.....",  // 20
  "........admmdaaCCaNnaaGKCCCCcga.....",  // 21
  ".........admmldaaNnacaGCCgGCcga.....",  // 22
  ".........aaddmmaaaaCcaGCgGGgcga.....",  // 23
  "..........aaaddadaaaaaGCgGggcga.....",  // 24
  "..........aNgaaaaaNNnaGCCggCcga.....",  // 25
  ".........aaaaaanaaaaaaaGCCCcga......",  // 26
  "........aCKKCagacCCCccaGCCccga......",  // 27
  "........aCKCCCaCcCCcccaaGCcga.......",  // 28
  "........aCCCCCCccCCcccaaGccga.......",  // 29
  "........aCCCCCCcCCcccca.aGga........",  // 30
  "........aCCCCCccCCcccca..aa.........",  // 31
  ".......agGGGGGGGGGGGGgga............",  // 32
  ".......aaaaaaaaaaaaaaaaa............",  // 33
  ".........admmla.admmla..............",  // 34
  ".........admmla.admmla..............",  // 35
  ".........admmla.admmla..............",  // 36
  ".........admmla.admmla..............",  // 37
  ".........admmla.admmla..............",  // 38
  ".........admmla.admmla..............",  // 39
  ".........admmla.admmla..............",  // 40
  ".........adddda.adddda..............",  // 41
  ".........aaaaaa.aaaaaa..............",  // 42
  ".........anNNna.anNNna..............",  // 43
  ".........annNNNaannNNNa.............",  // 44
  ".........aaaaaaaaaaaaaa.............",  // 45
];

const F1 = [
  "....................................",  // 0
  "....................................",  // 1
  "....................................",  // 2
  "....................................",  // 3
  "...........aaaaaaa..................",  // 4
  "..........admmmllwa.................",  // 5
  ".........admmmmmllwa................",  // 6
  ".........admmmmmmlla................",  // 7
  ".........addmmmmmmla................",  // 8
  ".........addmmaaaaaa....a...........",  // 9
  ".........addmmmmmmla....Ya..........",  // 10
  ".........addmmmmmmma...aaG..........",  // 11
  ".........agGGGGGGGga.aaawaaGY.......",  // 12
  "..........admmmmmda..YawwmaG........",  // 13
  ".......aaaaaaaaaaaacaamlYgmaY.......",  // 14
  "......admlwaKCCCCCCcalamgmaaa.......",  // 15
  ".....admlwmlaKKCCCCcaaaamaa.........",  // 16
  ".....admmmmdaKCCCCCcaagaaaY.........",  // 17
  ".....aGGGGGgamdaCCcCaaaaaaaaaaa.....",  // 18
  ".....aaaaaaaaddaCCcaNnaGGGGGGga.....",  // 19
  "........ammdaaaCCCaNnaGKKCCCcga.....",  // 20
  "........admmdaaCCaNnaaGKCCCCcga.....",  // 21
  ".........admmldaaNnacaGCCgGCcga.....",  // 22
  ".........aaddmmaaaaCcaGCgGGgcga.....",  // 23
  "..........aaaddadaaaaaGCgGggcga.....",  // 24
  "..........aNgaaaaaNNnaGCCggCcga.....",  // 25
  ".........aaaaaanaaaaaaaGCCCcga......",  // 26
  "........aCKKCagacCCCccaGCCccga......",  // 27
  "........aCKCCCaCcCCcccaaGCcga.......",  // 28
  "........aCCCCCCccCCcccaaGccga.......",  // 29
  "........aCCCCCCcCCcccca.aGga........",  // 30
  "........aCCCCCccCCcccca..aa.........",  // 31
  "......agGGGGGGGGGGGGgga.............",  // 32
  "......aaaaaaaaaaaaaaaaa.............",  // 33
  ".........admmla.admmla..............",  // 34
  ".........admmla.admmla..............",  // 35
  ".........admmla.admmla..............",  // 36
  ".........admmla.admmla..............",  // 37
  ".........admmla.admmla..............",  // 38
  ".........admmla.admmla..............",  // 39
  ".........admmla.admmla..............",  // 40
  ".........adddda.adddda..............",  // 41
  ".........aaaaaa.aaaaaa..............",  // 42
  ".........anNNna.anNNna..............",  // 43
  ".........annNNNaannNNNa.............",  // 44
  ".........aaaaaaaaaaaaaa.............",  // 45
];

const F2 = [
  "....................................",  // 0
  "....................................",  // 1
  "....................................",  // 2
  "...........aaaaaaa..................",  // 3
  "..........admmmllwa.................",  // 4
  ".........admmmmmllwa................",  // 5
  ".........admmmmmmlla................",  // 6
  ".........addmmmmmmla................",  // 7
  ".........addmmaaaaaa................",  // 8
  ".........addmmmmmmla....a...........",  // 9
  ".........addmmmmmmma....Ya..........",  // 10
  ".........agGGGGGGGga...aaG..........",  // 11
  "..........admmmmmda..aaawaaGY.......",  // 12
  ".......aaaaaaaaaaaacaYawwmaG........",  // 13
  "......admlwaKCCCCCCcaamlYgmaY.......",  // 14
  ".....admlwmlaKKCCCCcamamgmaaa.......",  // 15
  ".....admmmmdaKCCCCCcaaaamaa.........",  // 16
  ".....aGGGGGgamdaCCCcaagaaaY.........",  // 17
  ".....aaaaaaaaddaCCcCaaaaaaaaaaa.....",  // 18
  "........almdaaaCCCcaNnaGGGGGGga.....",  // 19
  "........admdaCCCCCaNnaGKKCCCcga.....",  // 20
  ".........ammdaaCCaNnaaGKCCCCcga.....",  // 21
  ".........admmldaaNnacaGCCgGCcga.....",  // 22
  ".........aaddmmaaaaCcaGCgGGgcga.....",  // 23
  "..........aaaddadaaaaaGCgGggcga.....",  // 24
  "..........aNgaaaaaNNnaGCCggCcga.....",  // 25
  ".........aaaaaanaaaaaaaGCCCcga......",  // 26
  "........aCKKCagacCCCccaGCCccga......",  // 27
  "........aCKCCCaCcCCcccaaGCcga.......",  // 28
  "........aCCCCCCccCCcccaaGccga.......",  // 29
  "........aCCCCCCcCCcccca.aGga........",  // 30
  "........aCCCCCccCCcccca..aa.........",  // 31
  ".......agGGGGGGGGGGGGgga............",  // 32
  ".......aaaaaaaaaaaaaaaaa............",  // 33
  ".........admmla.admmla..............",  // 34
  ".........admmla.admmla..............",  // 35
  ".........admmla.admmla..............",  // 36
  ".........admmla.admmla..............",  // 37
  ".........admmla.admmla..............",  // 38
  ".........admmla.admmla..............",  // 39
  ".........admmla.admmla..............",  // 40
  ".........adddda.adddda..............",  // 41
  ".........aaaaaa.aaaaaa..............",  // 42
  ".........anNNna.anNNna..............",  // 43
  ".........annNNNaannNNNa.............",  // 44
  ".........aaaaaaaaaaaaaa.............",  // 45
];

const F3 = [
  "....................................",  // 0
  "....................................",  // 1
  "....................................",  // 2
  "...........aaaaaaa..................",  // 3
  "..........admmmllwa.................",  // 4
  ".........admmmmmllwa................",  // 5
  ".........admmmmmmlla................",  // 6
  ".........addmmmmmmla................",  // 7
  ".........addmmaaaaaa................",  // 8
  ".........addmmmmmmla....a...........",  // 9
  ".........addmmmmmmma....Ya..........",  // 10
  ".........agGGGGGGGga...aaG..........",  // 11
  "..........admmmmmda..aaawaaGY.......",  // 12
  ".......aaaaaaaaaaaacaYawwmaG........",  // 13
  "......admlwaKCCCCCCcaamlYgmaY.......",  // 14
  ".....admlwmlaKKCCCCcamamgmaaa.......",  // 15
  ".....admmmmdaKCCCCCcaaaamaa.........",  // 16
  ".....aGGGGGgamdaCCCcaagaaaY.........",  // 17
  ".....aaaaaaaaddaCCcCaaaaaaaaaaa.....",  // 18
  "........almdaaaCCCcaNnaGGGGGGga.....",  // 19
  "........admdaCCCCCaNnaGKKCCCcga.....",  // 20
  ".........ammdaaCCaNnaaGKCCCCcga.....",  // 21
  ".........admmldaaNnacaGCCgGCcga.....",  // 22
  ".........aaddmmaaaaCcaGCgGGgcga.....",  // 23
  "..........aaaddadaaaaaGCgGggcga.....",  // 24
  "..........aNgaaaaaNNnaGCCggCcga.....",  // 25
  ".........aaaaaanaaaaaaaGCCCcga......",  // 26
  "........aCKKCagacCCCccaGCCccga......",  // 27
  "........aCKCCCaCcCCcccaaGCcga.......",  // 28
  "........aCCCCCCccCCcccaaGccga.......",  // 29
  "........aCCCCCCcCCcccca.aGga........",  // 30
  "........aCCCCCccCCcccca..aa.........",  // 31
  "......agGGGGGGGGGGGGgga.............",  // 32
  "......aaaaaaaaaaaaaaaaa.............",  // 33
  ".........admmla.admmla..............",  // 34
  ".........admmla.admmla..............",  // 35
  ".........admmla.admmla..............",  // 36
  ".........admmla.admmla..............",  // 37
  ".........admmla.admmla..............",  // 38
  ".........admmla.admmla..............",  // 39
  ".........admmla.admmla..............",  // 40
  ".........adddda.adddda..............",  // 41
  ".........aaaaaa.aaaaaa..............",  // 42
  ".........anNNna.anNNna..............",  // 43
  ".........annNNNaannNNNa.............",  // 44
  ".........aaaaaaaaaaaaaa.............",  // 45
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
