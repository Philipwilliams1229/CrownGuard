// Hero style round 22, step A1, pose 1 (art/briefs/hero-style.md "# Round 22"): Sir Aldric re-posed as our own drawing.
// The picked figure (concept/hero-new-aldric.js) kept its helm (thin T visor, gold brow band, red plume), palette,
// plates and size, three-quarter to screen-right; the STANCE is new: the sword carried upright at the near shoulder
// (fist out at the hip, gold guard and pommel, the blade rising past the helm), the shield lowered on the far arm with
// its point at the knee, the legs set apart (the near leg back and out, the far foot forward), and the red cape hanging
// behind the near hip down to the knee. Idle: the plume's tip sways, everything above the belt breathes 1 px.
// Literal grids written by scratchpad/aldric_pose1/gen.mjs from hand-written rows. LEGEND is the pick's, letter for letter.

export const NAME = "Sir Aldric, re-posed 1 (sword at the shoulder)";
export const NOTE = "The picked Aldric in a stance of our own: sword upright at the near shoulder, shield lowered on the far arm, legs set apart, the red cape hanging behind the near hip. Same helm, palette, plates and size.";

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
  "...aa...aRraaaarRa................",  // 5
  "..awa...aRra..aaraaa..............",  // 6
  "..awma...aaa.addmmlwa.............",  // 7
  "..awma......addmmllwma............",  // 8
  "..alma......adddmmlmda............",  // 9
  "..awma.....addmdmmlwmda...........",  // 10
  "..awma.....adddmmmmlmda...........",  // 11
  "..awma.....agGGGGGGGGga...........",  // 12
  "..alma.....addmmaaaaaaa...........",  // 13
  "..awma.....addmmllwalma...........",  // 14
  "..awma....arrradmllamma...........",  // 15
  "..awma....arRradmmlamda...........",  // 16
  "..alma...aaaaaadmmmamda...........",  // 17
  "..awma..admmlaaaammadaaa..........",  // 18
  "..awma.admllmmaaaaaaaamla.........",  // 19
  "..awmaadmlwmmmamllaaamadma........",  // 20
  "..almaadmlmmddammlwmlmadmda.......",  // 21
  "..awmadmmddddadmmmldmmmadda.......",  // 22
  "..awmadalwwaaddmmmmlmmaaaaa.......",  // 23
  "..awmaaddaaaadmmmmmmlmdada........",  // 24
  ".aaaaaadmdaadmmmmmmddmadma........",  // 25
  "aGGGGggaddaddmmdddmmmdadda........",  // 26
  ".aaaaaaamdadddddmmmmlmaaaaaaaaaaa.",  // 27
  ".alwmmdalmaadddmmmmmldaalwlmmmmda.",  // 28
  ".almmddamdaadddmmmmmmdaallmmmmmda.",  // 29
  ".admmddaddaaddddmmmdldaammmmmmmda.",  // 30
  ".aaaaaaaaaaaaaaddddddaaammmGGmmda.",  // 31
  "..aGgaarRrradddaaaGgaaaammGggGmda.",  // 32
  "...aa.arRRradmmmmarramaamGgmmgGda.",  // 33
  "......arRRradmmarRRramdammmmmmdda.",  // 34
  "......arRRraddmarRPramdammmmmmdda.",  // 35
  "......arRRraddarRRPRramammmmmmdda.",  // 36
  "......arRrraddarRRRRramammmmmddda.",  // 37
  "......arRraaaaaaaaaaaaaaammmmdda..",  // 38
  "......arRraalmmdaaalmmdaammmddda..",  // 39
  "......arRraalmmda.almmda.ammdda...",  // 40
  "......arRaalmmda..almmda.ammdda...",  // 41
  "......arRaadmmda..admmda..amda....",  // 42
  "......araaaaaaaa..aaaaaa..amda....",  // 43
  "......araalmlmda..almmda...aa.....",  // 44
  "......aaaadmmmda..admmda..........",  // 45
  ".........aaaaaaa..aaaaaa..........",  // 46
  "........almmda.....almmda.........",  // 47
  "........almdda.....almdda.........",  // 48
  "........admdda.....admmda.........",  // 49
  ".......admmda......admdda.........",  // 50
  ".......adddda......adddda.........",  // 51
  ".......aaaaaa......aaaaaa.........",  // 52
  ".......anNna.......anNNnaa........",  // 53
  ".......annNNa......annNNNna.......",  // 54
  ".......aaaaaa......aaaaaaaa.......",  // 55
];

const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "...........aaaaa..................",  // 2
  ".........aaRPPPRa.................",  // 3
  ".......aaRRRrrrRRa................",  // 4
  "...aa..aRrraaaarRa................",  // 5
  "..awa..aRa....aaraaa..............",  // 6
  "..awma.aaa...addmmlwa.............",  // 7
  "..awma......addmmllwma............",  // 8
  "..alma......adddmmlmda............",  // 9
  "..awma.....addmdmmlwmda...........",  // 10
  "..awma.....adddmmmmlmda...........",  // 11
  "..awma.....agGGGGGGGGga...........",  // 12
  "..alma.....addmmaaaaaaa...........",  // 13
  "..awma.....addmmllwalma...........",  // 14
  "..awma....arrradmllamma...........",  // 15
  "..awma....arRradmmlamda...........",  // 16
  "..alma...aaaaaadmmmamda...........",  // 17
  "..awma..admmlaaaammadaaa..........",  // 18
  "..awma.admllmmaaaaaaaamla.........",  // 19
  "..awmaadmlwmmmamllaaamadma........",  // 20
  "..almaadmlmmddammlwmlmadmda.......",  // 21
  "..awmadmmddddadmmmldmmmadda.......",  // 22
  "..awmadalwwaaddmmmmlmmaaaaa.......",  // 23
  "..awmaaddaaaadmmmmmmlmdada........",  // 24
  ".aaaaaadmdaadmmmmmmddmadma........",  // 25
  "aGGGGggaddaddmmdddmmmdadda........",  // 26
  ".aaaaaaamdadddddmmmmlmaaaaaaaaaaa.",  // 27
  ".alwmmdalmaadddmmmmmldaalwlmmmmda.",  // 28
  ".almmddamdaadddmmmmmmdaallmmmmmda.",  // 29
  ".admmddaddaaddddmmmdldaammmmmmmda.",  // 30
  ".aaaaaaaaaaaaaaddddddaaammmGGmmda.",  // 31
  "..aGgaarRrradddaaaGgaaaammGggGmda.",  // 32
  "...aa.arRRradmmmmarramaamGgmmgGda.",  // 33
  "......arRRradmmarRRramdammmmmmdda.",  // 34
  "......arRRraddmarRPramdammmmmmdda.",  // 35
  "......arRRraddarRRPRramammmmmmdda.",  // 36
  "......arRrraddarRRRRramammmmmddda.",  // 37
  "......arRraaaaaaaaaaaaaaammmmdda..",  // 38
  "......arRraalmmdaaalmmdaammmddda..",  // 39
  "......arRraalmmda.almmda.ammdda...",  // 40
  "......arRaalmmda..almmda.ammdda...",  // 41
  "......arRaadmmda..admmda..amda....",  // 42
  "......araaaaaaaa..aaaaaa..amda....",  // 43
  "......araalmlmda..almmda...aa.....",  // 44
  "......aaaadmmmda..admmda..........",  // 45
  ".........aaaaaaa..aaaaaa..........",  // 46
  "........almmda.....almmda.........",  // 47
  "........almdda.....almdda.........",  // 48
  "........admdda.....admmda.........",  // 49
  ".......admmda......admdda.........",  // 50
  ".......adddda......adddda.........",  // 51
  ".......aaaaaa......aaaaaa.........",  // 52
  ".......anNna.......anNNnaa........",  // 53
  ".......annNNa......annNNNna.......",  // 54
  ".......aaaaaa......aaaaaaaa.......",  // 55
];

const F2 = [
  "..................................",  // 0
  "...........aaaaa..................",  // 1
  ".........aaRPPPRa.................",  // 2
  ".......aaRRRrrrRRa................",  // 3
  "...aa..aRrraaaarRa................",  // 4
  "..awa..aRa....aaraaa..............",  // 5
  "..awma.aaa...addmmlwa.............",  // 6
  "..awma......addmmllwma............",  // 7
  "..alma......adddmmlmda............",  // 8
  "..awma.....addmdmmlwmda...........",  // 9
  "..awma.....adddmmmmlmda...........",  // 10
  "..awma.....agGGGGGGGGga...........",  // 11
  "..alma.....addmmaaaaaaa...........",  // 12
  "..awma.....addmmllwalma...........",  // 13
  "..awma....arrradmllamma...........",  // 14
  "..awma....arRradmmlamda...........",  // 15
  "..alma...aaaaaadmmmamda...........",  // 16
  "..awma..admmlaaaammadaaa..........",  // 17
  "..awma.admllmmaaaaaaaamla.........",  // 18
  "..awmaadmlwmmmamllaaamadma........",  // 19
  "..almaadmlmmddammlwmlmadmda.......",  // 20
  "..awmadmmddddadmmmldmmmadda.......",  // 21
  "..awmadalwwaaddmmmmlmmaaaaa.......",  // 22
  "..awmaaddaaaadmmmmmmlmdada........",  // 23
  ".aaaaaadmdaadmmmmmmddmadma........",  // 24
  "aGGGGggaddaddmmdddmmmdadda........",  // 25
  ".aaaaaaamdadddddmmmmlmaaaaaaaaaaa.",  // 26
  ".alwmmdalmaadddmmmmmldaalwlmmmmda.",  // 27
  ".almmddamdaadddmmmmmmdaallmmmmmda.",  // 28
  ".almmddamdaadddmmmmmmdaallmmmmmda.",  // 29
  ".admmddaddaaddddmmmdldaammmmmmmda.",  // 30
  ".aaaaaaaaaaaaaaddddddaaammmGGmmda.",  // 31
  "..aGgaarRrradddaaaGgaaaammGggGmda.",  // 32
  "...aa.arRRradmmmmarramaamGgmmgGda.",  // 33
  "......arRRradmmarRRramdammmmmmdda.",  // 34
  "......arRRraddmarRPramdammmmmmdda.",  // 35
  "......arRRraddarRRPRramammmmmmdda.",  // 36
  "......arRrraddarRRRRramammmmmddda.",  // 37
  "......arRraaaaaaaaaaaaaaammmmdda..",  // 38
  "......arRraalmmdaaalmmdaammmddda..",  // 39
  "......arRraalmmda.almmda.ammdda...",  // 40
  "......arRaalmmda..almmda.ammdda...",  // 41
  "......arRaadmmda..admmda..amda....",  // 42
  "......araaaaaaaa..aaaaaa..amda....",  // 43
  "......araalmlmda..almmda...aa.....",  // 44
  "......aaaadmmmda..admmda..........",  // 45
  ".........aaaaaaa..aaaaaa..........",  // 46
  "........almmda.....almmda.........",  // 47
  "........almdda.....almdda.........",  // 48
  "........admdda.....admmda.........",  // 49
  ".......admmda......admdda.........",  // 50
  ".......adddda......adddda.........",  // 51
  ".......aaaaaa......aaaaaa.........",  // 52
  ".......anNna.......anNNnaa........",  // 53
  ".......annNNa......annNNNna.......",  // 54
  ".......aaaaaa......aaaaaaaa.......",  // 55
];

const F3 = [
  "..................................",  // 0
  "...........aaaaa..................",  // 1
  ".........aaRPPPRa.................",  // 2
  "........aRRRrrrRRa................",  // 3
  "...aa...aRraaaarRa................",  // 4
  "..awa...aRra..aaraaa..............",  // 5
  "..awma...aaa.addmmlwa.............",  // 6
  "..awma......addmmllwma............",  // 7
  "..alma......adddmmlmda............",  // 8
  "..awma.....addmdmmlwmda...........",  // 9
  "..awma.....adddmmmmlmda...........",  // 10
  "..awma.....agGGGGGGGGga...........",  // 11
  "..alma.....addmmaaaaaaa...........",  // 12
  "..awma.....addmmllwalma...........",  // 13
  "..awma....arrradmllamma...........",  // 14
  "..awma....arRradmmlamda...........",  // 15
  "..alma...aaaaaadmmmamda...........",  // 16
  "..awma..admmlaaaammadaaa..........",  // 17
  "..awma.admllmmaaaaaaaamla.........",  // 18
  "..awmaadmlwmmmamllaaamadma........",  // 19
  "..almaadmlmmddammlwmlmadmda.......",  // 20
  "..awmadmmddddadmmmldmmmadda.......",  // 21
  "..awmadalwwaaddmmmmlmmaaaaa.......",  // 22
  "..awmaaddaaaadmmmmmmlmdada........",  // 23
  ".aaaaaadmdaadmmmmmmddmadma........",  // 24
  "aGGGGggaddaddmmdddmmmdadda........",  // 25
  ".aaaaaaamdadddddmmmmlmaaaaaaaaaaa.",  // 26
  ".alwmmdalmaadddmmmmmldaalwlmmmmda.",  // 27
  ".almmddamdaadddmmmmmmdaallmmmmmda.",  // 28
  ".almmddamdaadddmmmmmmdaallmmmmmda.",  // 29
  ".admmddaddaaddddmmmdldaammmmmmmda.",  // 30
  ".aaaaaaaaaaaaaaddddddaaammmGGmmda.",  // 31
  "..aGgaarRrradddaaaGgaaaammGggGmda.",  // 32
  "...aa.arRRradmmmmarramaamGgmmgGda.",  // 33
  "......arRRradmmarRRramdammmmmmdda.",  // 34
  "......arRRraddmarRPramdammmmmmdda.",  // 35
  "......arRRraddarRRPRramammmmmmdda.",  // 36
  "......arRrraddarRRRRramammmmmddda.",  // 37
  "......arRraaaaaaaaaaaaaaammmmdda..",  // 38
  "......arRraalmmdaaalmmdaammmddda..",  // 39
  "......arRraalmmda.almmda.ammdda...",  // 40
  "......arRaalmmda..almmda.ammdda...",  // 41
  "......arRaadmmda..admmda..amda....",  // 42
  "......araaaaaaaa..aaaaaa..amda....",  // 43
  "......araalmlmda..almmda...aa.....",  // 44
  "......aaaadmmmda..admmda..........",  // 45
  ".........aaaaaaa..aaaaaa..........",  // 46
  "........almmda.....almmda.........",  // 47
  "........almdda.....almdda.........",  // 48
  "........admdda.....admmda.........",  // 49
  ".......admmda......admdda.........",  // 50
  ".......adddda......adddda.........",  // 51
  ".......aaaaaa......aaaaaa.........",  // 52
  ".......anNna.......anNNnaa........",  // 53
  ".......annNNa......annNNNna.......",  // 54
  ".......aaaaaa......aaaaaaaa.......",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
