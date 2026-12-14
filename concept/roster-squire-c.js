// Roster pilot, option C "the knight-to-be" (art/briefs/squire-design.md): Aldric's squire as a young knight in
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
  ".......addmllllllwa.........",  // 10
  ".......addmmaaaaaaa.........",  // 11
  "......adddddmllwla..........",  // 12
  "......aaaaaadmmmla..........",  // 13
  "..........aaadmmda..........",  // 14
  "...aaaaa..aaddmlaa..........",  // 15
  "..adllwmaaaaaaaaaaaaaa......",  // 16
  ".admllwwmadllwmmmdamda......",  // 17
  ".admlllmmadmlmmmmdamda......",  // 18
  ".addmmmmdadmmmmmddamda......",  // 19
  ".aadddddaadmmmmmddadda......",  // 20
  "..aaaaaaaadaPRRRadadda......",  // 21
  "...adlmmdadaRRRradadda......",  // 22
  "...admmmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admmdadaRRRraaadlllma...",  // 25
  "....addmadaRRRaadadllmmmda..",  // 26
  ".....addaannnGGaaaammlwmda..",  // 27
  ".aaalmmaGadaPRRalmammwlmda..",  // 28
  ".aGnmmdnGaaaRRRaddammmmdda..",  // 29
  ".aaadddaaGaaRRRaaaaddddda...",  // 30
  ".......addalwaRrRadaaaaa....",  // 31
  "........addalwaRRadda.......",  // 32
  "........addaalwaradda.......",  // 33
  "........addaaalwaadda.......",  // 34
  "........addma.alwada........",  // 35
  "........amlwa..alwaa........",  // 36
  ".........adma..aalwa........",  // 37
  ".........adla..adalwa.......",  // 38
  ".........adla..admaa........",  // 39
  ".........adma..adda.........",  // 40
  "........aaaaa..aaaaa........",  // 41
  "........anNNa..anNNa........",  // 42
  "........anNNa..anNNa........",  // 43
  "........annNNa.annNNNa......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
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
  ".......addmllllllwa.........",  // 10
  ".......addmmaaaaaaa.........",  // 11
  "......adddddmllwla..........",  // 12
  "......aaaaaadmmmla..........",  // 13
  "..........aaadmmda..........",  // 14
  "...aaaaa..aaddmlaa..........",  // 15
  "..adllwmaaaaaaaaaaaaaa......",  // 16
  ".admllwwmadllwmmmdamda......",  // 17
  ".admlllmmadmlmmmmdamda......",  // 18
  ".addmmmmdadmmmmmddamda......",  // 19
  ".aadddddaadmmmmmddadda......",  // 20
  "..aaaaaaaadaPRRRadadda......",  // 21
  "...adlmmdadaRRRradadda......",  // 22
  "...admmmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admmdadaRRRraaadlllma...",  // 25
  "....addmadaRRRaadadllmmmda..",  // 26
  ".....addaannnGGaaaammlwmda..",  // 27
  ".aaalmmaGadaPRRalmammwlmda..",  // 28
  ".aGnmmdnGaaaRRRaddammmmdda..",  // 29
  ".aaadddaaGaaRRRaaaaddddda...",  // 30
  ".......addalwaRrRadaaaaa....",  // 31
  "........addalwaRRadda.......",  // 32
  "........addaalwaradda.......",  // 33
  "........addaaalwaadda.......",  // 34
  "........addma.alwada........",  // 35
  "........amlwa..alwaa........",  // 36
  ".........adma..aalwa........",  // 37
  ".........adla..adalwa.......",  // 38
  ".........adla..admaa........",  // 39
  ".........adma..adda.........",  // 40
  "........aaaaa..aaaaa........",  // 41
  "........anNNa..anNNa........",  // 42
  "........anNNa..anNNa........",  // 43
  "........annNNa.annNNNa......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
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
  ".......addmllllllwa.........",  // 9
  ".......addmmaaaaaaa.........",  // 10
  "......adddddmllwla..........",  // 11
  "......aaaaaadmmmla..........",  // 12
  "..........aaadmmda..........",  // 13
  "...aaaaa..aaddmlaa..........",  // 14
  "..adllwmaaaaaaaaaaaaaa......",  // 15
  ".admllwwmadllwmmmdamda......",  // 16
  ".admlllmmadmlmmmmdamda......",  // 17
  ".addmmmmdadmmmmmddamda......",  // 18
  ".aadddddaadmmmmmddadda......",  // 19
  ".aadddddaadmmmmmddadda......",  // 20
  "..aaaaaaaadaPRRRadadda......",  // 21
  "...adlmmdadaRRRradadda......",  // 22
  "...admmmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admmdadaRRRraaadlllma...",  // 25
  "....addmadaRRRaadadllmmmda..",  // 26
  ".....addaannnGGaaaammlwmda..",  // 27
  ".aaalmmaGadaPRRalmammwlmda..",  // 28
  ".aGnmmdnGaaaRRRaddammmmdda..",  // 29
  ".aaadddaaGaaRRRaaaaddddda...",  // 30
  ".......addalwaRrRadaaaaa....",  // 31
  "........addalwaRRadda.......",  // 32
  "........addaalwaradda.......",  // 33
  "........addaaalwaadda.......",  // 34
  "........addma.alwada........",  // 35
  "........amlwa..alwaa........",  // 36
  ".........adma..aalwa........",  // 37
  ".........adla..adalwa.......",  // 38
  ".........adla..admaa........",  // 39
  ".........adma..adda.........",  // 40
  "........aaaaa..aaaaa........",  // 41
  "........anNNa..anNNa........",  // 42
  "........anNNa..anNNa........",  // 43
  "........annNNa.annNNNa......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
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
  ".......addmllllllwa.........",  // 9
  ".......addmmaaaaaaa.........",  // 10
  "......adddddmllwla..........",  // 11
  "......aaaaaadmmmla..........",  // 12
  "..........aaadmmda..........",  // 13
  "...aaaaa..aaddmlaa..........",  // 14
  "..adllwmaaaaaaaaaaaaaa......",  // 15
  ".admllwwmadllwmmmdamda......",  // 16
  ".admlllmmadmlmmmmdamda......",  // 17
  ".addmmmmdadmmmmmddamda......",  // 18
  ".aadddddaadmmmmmddadda......",  // 19
  ".aadddddaadmmmmmddadda......",  // 20
  "..aaaaaaaadaPRRRadadda......",  // 21
  "...adlmmdadaRRRradadda......",  // 22
  "...admmmdadaRRRradadda......",  // 23
  "....admmdadaRRRradaaaaaa....",  // 24
  "....admmdadaRRRraaadlllma...",  // 25
  "....addmadaRRRaadadllmmmda..",  // 26
  ".....addaannnGGaaaammlwmda..",  // 27
  ".aaalmmaGadaPRRalmammwlmda..",  // 28
  ".aGnmmdnGaaaRRRaddammmmdda..",  // 29
  ".aaadddaaGaaRRRaaaaddddda...",  // 30
  ".......addalwaRrRadaaaaa....",  // 31
  "........addalwaRRadda.......",  // 32
  "........addaalwaradda.......",  // 33
  "........addaaalwaadda.......",  // 34
  "........addma.alwada........",  // 35
  "........amlwa..alwaa........",  // 36
  ".........adma..aalwa........",  // 37
  ".........adla..adalwa.......",  // 38
  ".........adla..admaa........",  // 39
  ".........adma..adda.........",  // 40
  "........aaaaa..aaaaa........",  // 41
  "........anNNa..anNNa........",  // 42
  "........anNNa..anNNa........",  // 43
  "........annNNa.annNNNa......",  // 44
  "........aaaaaa.aaaaaaa......",  // 45
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
