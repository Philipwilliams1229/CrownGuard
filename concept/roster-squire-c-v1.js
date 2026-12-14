// Roster pilot, option C "the knight-to-be" -- FROZEN v1, as the lead first saw it (art/briefs/squire-design.md): Aldric's squire as a young knight in
// half-plate: a steel breastplate, ONE big pauldron on the near shoulder, a closed sallet with a short red plume (a
// smaller echo of Aldric's), a narrow red tabard down the front, a buckler in the far hand, the sword held at the near
// hip like Aldric's. Soldier size (body 40 tall on a 28 x 46 grid). Idle: a 1 px breath above the chest, the plume tip
// swaying a pixel. Written by scratchpad/sq_c/gen.mjs.
export const NAME = "Aldric's squire, option C: the knight-to-be";
export const NOTE = "Half-plate with one pauldron, a closed sallet with a short red plume, a red tabard, a buckler.";
export const LEGEND = {
  a: "#050824",
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  r: "#6e1a28", R: "#a82c3a", P: "#cf4a54",
  g: "#9c7426", G: "#d8ac40",
  n: "#4b434b", N: "#936e57",
};
const F0 = [
  "............................",  // 0
  "............................",  // 1
  "..........aaaa..............",  // 2
  "........aaRPPRa.............",  // 3
  ".......aRRRRRra.............",  // 4
  "......arrRRrra..............",  // 5
  "......ara.aaaaaaa...........",  // 6
  ".......a.addmmmlwa..........",  // 7
  "........addmmmmmlwa.........",  // 8
  "........admmmmmmmla.........",  // 9
  ".......addmmmmmmmla.........",  // 10
  ".......addmmaaaaaaa.........",  // 11
  "......adddddmllwla..........",  // 12
  "......aaaaaadmmmla..........",  // 13
  "..........aaadmmda..........",  // 14
  "....aaaa..addmmlaaa.........",  // 15
  "...admlwaaaaaaaaaadda.......",  // 16
  "..admllwmadllwmmddadda......",  // 17
  "..admlmmmadmlmmmddadda......",  // 18
  "..aaaaaaaaddmmmmddadda......",  // 19
  "..admmmddadaaaaaadadda......",  // 20
  "...aaaaaaadaPRRRadadda......",  // 21
  "....admmdadaRRRradadda......",  // 22
  "....adlmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admdaannnGGnnnadlllma...",  // 25
  "....addmadaPRRRraadllmmmda..",  // 26
  ".aaadmmaGaaRRRRRaalmmlwmda..",  // 27
  ".aGndmdnGaaRRRRRaadmmwlmda..",  // 28
  ".aaadddaaGaRRRRRaadmmmmdda..",  // 29
  "........aalwaRrRadaddddda...",  // 30
  "........amalwarRamaaaaaa....",  // 31
  "........adaalwaRada.........",  // 32
  "........adaralwaada.........",  // 33
  "........adaaaalwada.........",  // 34
  "........admla.alwaa.........",  // 35
  "........admla.aalwa.........",  // 36
  "........aamla.aaalwa........",  // 37
  "........admma.admalwa.......",  // 38
  "........admla.addmaa........",  // 39
  "........admla.admla.........",  // 40
  "........addma.addda.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........anNna.anNNna........",  // 43
  "........annNNaannNNNa.......",  // 44
  "........aaaaaaaaaaaaa.......",  // 45
];

const F1 = [
  "............................",  // 0
  "............................",  // 1
  "..........aaaa..............",  // 2
  "........aaRPPRa.............",  // 3
  ".......aRRRRRra.............",  // 4
  "......arrRRrra..............",  // 5
  ".....ara..aaaaaaa...........",  // 6
  "......a..addmmmlwa..........",  // 7
  "........addmmmmmlwa.........",  // 8
  "........admmmmmmmla.........",  // 9
  ".......addmmmmmmmla.........",  // 10
  ".......addmmaaaaaaa.........",  // 11
  "......adddddmllwla..........",  // 12
  "......aaaaaadmmmla..........",  // 13
  "..........aaadmmda..........",  // 14
  "....aaaa..addmmlaaa.........",  // 15
  "...admlwaaaaaaaaaadda.......",  // 16
  "..admllwmadllwmmddadda......",  // 17
  "..admlmmmadmlmmmddadda......",  // 18
  "..aaaaaaaaddmmmmddadda......",  // 19
  "..admmmddadaaaaaadadda......",  // 20
  "...aaaaaaadaPRRRadadda......",  // 21
  "....admmdadaRRRradadda......",  // 22
  "....adlmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admdaannnGGnnnadlllma...",  // 25
  "....addmadaPRRRraadllmmmda..",  // 26
  ".aaadmmaGaaRRRRRaalmmlwmda..",  // 27
  ".aGndmdnGaaRRRRRaadmmwlmda..",  // 28
  ".aaadddaaGaRRRRRaadmmmmdda..",  // 29
  "........aalwaRrRadaddddda...",  // 30
  "........amalwarRamaaaaaa....",  // 31
  "........adaalwaRada.........",  // 32
  "........adaralwaada.........",  // 33
  "........adaaaalwada.........",  // 34
  "........admla.alwaa.........",  // 35
  "........admla.aalwa.........",  // 36
  "........aamla.aaalwa........",  // 37
  "........admma.admalwa.......",  // 38
  "........admla.addmaa........",  // 39
  "........admla.admla.........",  // 40
  "........addma.addda.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........anNna.anNNna........",  // 43
  "........annNNaannNNNa.......",  // 44
  "........aaaaaaaaaaaaa.......",  // 45
];

const F2 = [
  "............................",  // 0
  "..........aaaa..............",  // 1
  "........aaRPPRa.............",  // 2
  ".......aRRRRRra.............",  // 3
  "......arrRRrra..............",  // 4
  ".....ara..aaaaaaa...........",  // 5
  "......a..addmmmlwa..........",  // 6
  "........addmmmmmlwa.........",  // 7
  "........admmmmmmmla.........",  // 8
  ".......addmmmmmmmla.........",  // 9
  ".......addmmaaaaaaa.........",  // 10
  "......adddddmllwla..........",  // 11
  "......aaaaaadmmmla..........",  // 12
  "..........aaadmmda..........",  // 13
  "....aaaa..addmmlaaa.........",  // 14
  "...admlwaaaaaaaaaadda.......",  // 15
  "..admllwmadllwmmddadda......",  // 16
  "..admlmmmadmlmmmddadda......",  // 17
  "..aaaaaaaaddmmmmddadda......",  // 18
  "..aaaaaaaaddmmmmddadda......",  // 19
  "..admmmddadaaaaaadadda......",  // 20
  "...aaaaaaadaPRRRadadda......",  // 21
  "....admmdadaRRRradadda......",  // 22
  "....adlmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admdaannnGGnnnadlllma...",  // 25
  "....addmadaPRRRraadllmmmda..",  // 26
  ".aaadmmaGaaRRRRRaalmmlwmda..",  // 27
  ".aGndmdnGaaRRRRRaadmmwlmda..",  // 28
  ".aaadddaaGaRRRRRaadmmmmdda..",  // 29
  "........aalwaRrRadaddddda...",  // 30
  "........amalwarRamaaaaaa....",  // 31
  "........adaalwaRada.........",  // 32
  "........adaralwaada.........",  // 33
  "........adaaaalwada.........",  // 34
  "........admla.alwaa.........",  // 35
  "........admla.aalwa.........",  // 36
  "........aamla.aaalwa........",  // 37
  "........admma.admalwa.......",  // 38
  "........admla.addmaa........",  // 39
  "........admla.admla.........",  // 40
  "........addma.addda.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........anNna.anNNna........",  // 43
  "........annNNaannNNNa.......",  // 44
  "........aaaaaaaaaaaaa.......",  // 45
];

const F3 = [
  "............................",  // 0
  "..........aaaa..............",  // 1
  "........aaRPPRa.............",  // 2
  ".......aRRRRRra.............",  // 3
  "......arrRRrra..............",  // 4
  "......ara.aaaaaaa...........",  // 5
  ".......a.addmmmlwa..........",  // 6
  "........addmmmmmlwa.........",  // 7
  "........admmmmmmmla.........",  // 8
  ".......addmmmmmmmla.........",  // 9
  ".......addmmaaaaaaa.........",  // 10
  "......adddddmllwla..........",  // 11
  "......aaaaaadmmmla..........",  // 12
  "..........aaadmmda..........",  // 13
  "....aaaa..addmmlaaa.........",  // 14
  "...admlwaaaaaaaaaadda.......",  // 15
  "..admllwmadllwmmddadda......",  // 16
  "..admlmmmadmlmmmddadda......",  // 17
  "..aaaaaaaaddmmmmddadda......",  // 18
  "..aaaaaaaaddmmmmddadda......",  // 19
  "..admmmddadaaaaaadadda......",  // 20
  "...aaaaaaadaPRRRadadda......",  // 21
  "....admmdadaRRRradadda......",  // 22
  "....adlmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admdaannnGGnnnadlllma...",  // 25
  "....addmadaPRRRraadllmmmda..",  // 26
  ".aaadmmaGaaRRRRRaalmmlwmda..",  // 27
  ".aGndmdnGaaRRRRRaadmmwlmda..",  // 28
  ".aaadddaaGaRRRRRaadmmmmdda..",  // 29
  "........aalwaRrRadaddddda...",  // 30
  "........amalwarRamaaaaaa....",  // 31
  "........adaalwaRada.........",  // 32
  "........adaralwaada.........",  // 33
  "........adaaaalwada.........",  // 34
  "........admla.alwaa.........",  // 35
  "........admla.aalwa.........",  // 36
  "........aamla.aaalwa........",  // 37
  "........admma.admalwa.......",  // 38
  "........admla.addmaa........",  // 39
  "........admla.admla.........",  // 40
  "........addma.addda.........",  // 41
  "........aaaaa.aaaaa.........",  // 42
  "........anNna.anNNna........",  // 43
  "........annNNaannNNNa.......",  // 44
  "........aaaaaaaaaaaaa.......",  // 45
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
