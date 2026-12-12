// Hero style round 8, version A (art/briefs/hero-style.md, "# Round 8"): Sir Aldric drawn the way the owner's knight
// reference is drawn (art/briefs/ref/hero-style-ref3-knight.jpg), at its size: a 34 x 50 grid, the knight 48 tall,
// about five heads, a closed visored helm with two eye slits and a gold centre ridge, a red plume curling up and back,
// round pauldrons, a breastplate with a centre ridge, banded tassets, a red tabard between them, knee cops, greaves,
// brown boots; a heater shield on the forward arm (red, gold rim and a gold chevron), a longsword held low and angled
// down across the legs. One navy line (1 px) round the outside and between the big parts; steel in 4 flat tones
// (dark, mid, light, a white glint), red 3, gold 2, leather 2; light from the upper left. No face: no blink; the idle
// is a 1 px breath of the head, shoulders, arms, sword and shield, and the plume sways.
// Literal grids written by scratchpad/r8a/gen.mjs (hand-pixelled parts laid back to front, then the navy lines).

export const NAME = "Sir Aldric, round 8 A (the reference's size and recipe)";
export const NOTE = "Version A: the knight reference's size and economy on Sir Aldric's colours. 34 x 50, 48 tall, a closed visored helm with a gold ridge and a red plume, 4 steel tones, one navy line, a red heater shield with a gold chevron, a longsword held low.";

export const LEGEND = {
  // the one line: navy
  a: "#20243a",
  // steel: dark, mid, light, glint
  d: "#5a6480", m: "#8d98b0", l: "#bcc6d8", w: "#f2f5fa",
  // red cloth (plume, tabard, shield field): dark, body, lit
  r: "#7a1e2e", R: "#ba3444", P: "#dc5460",
  // gold trim: dark, body
  g: "#ad822c", G: "#e0b84a",
  // leather (belt, boots, grip): dark, body
  n: "#4a3020", N: "#86603e",
};

const F0 = [
  "..................................",  // 0
  "..........aaaa....................",  // 1
  ".........aPPPPa...................",  // 2
  "........aPPPRRRa..................",  // 3
  ".......aPPRraRRRa.................",  // 4
  "......aPPRra.aRRra................",  // 5
  "......aRrra..aRRra................",  // 6
  "......araa...aaaaa................",  // 7
  ".......a....allmGda...............",  // 8
  "...........alwwmGmda..............",  // 9
  "..........alwllmGmmda.............",  // 10
  "..........alllllGllda.............",  // 11
  "..........almaaaGaada.............",  // 12
  "..........almmddGddda.............",  // 13
  "..........almmmmgmdda.............",  // 14
  "........aaaadmmmgddaaaaa..........",  // 15
  ".......alllmaaaaaaaalmmma.........",  // 16
  "......alwwlmmalmmmalllmmda........",  // 17
  ".....alwllmmdawldmalwmmmdda.......",  // 18
  ".....allmmmmdalldmalmaaaaaaaaaa...",  // 19
  ".....almmmmddalldmaaawGGGGGGGGga..",  // 20
  ".....admmmmddalldmmaaGPPPRRRRrga..",  // 21
  ".....aaaaaaaaalldmmmaGPRRRRRRrga..",  // 22
  "......almmmdammldmmdaGRRRRRRRrga..",  // 23
  ".......aaaaaaaaaaaaaaGRRRGGRRrga..",  // 24
  "..aa...almmdammmmmmmaGRRGGGGRrga..",  // 25
  ".aGGa.allwmdaaaaaaaaaGRGGRRGGrga..",  // 26
  ".aggNaalwlmdaNNGGNNNaGGGRRRRGgga..",  // 27
  "..aanNadmmddannGgnnnaGRRRRRRRrga..",  // 28
  "....anaaaaaaaaaaaaaaaGRRRRRRRrga..",  // 29
  ".....alllmdadaPRRRRaaGRRRRRRRrga..",  // 30
  ".....alwmmdaaGaRRRRamaGRRRRRrga...",  // 31
  ".....admmddaGaRRRRraaaGRRRRRrga...",  // 32
  "......aaaaaGaaRRRRrammaGRRRrga....",  // 33
  "........aagawaaRRRramdaGRRRrga....",  // 34
  ".........aaamwwaaaaaaaaaGRrga.....",  // 35
  "..........alammllammmda.aGga......",  // 36
  "..........almaammlaamda..aa.......",  // 37
  "..........almmmaamllaaa...........",  // 38
  "..........almmddaammlla...........",  // 39
  "..........adlwmdadaammlaa.........",  // 40
  "..........adllmdadllaamllaa.......",  // 41
  "..........adddddadddddammlla......",  // 42
  "..........almmmdalmmmdaaama.......",  // 43
  "..........alwmmdalwmmda..a........",  // 44
  "..........almmddalmmdda...........",  // 45
  "..........aNNNnaaNNNNna...........",  // 46
  ".........aNNNNnnaNNNNnna..........",  // 47
  ".........annnnnnannnnnna..........",  // 48
  "..........aaaaaa.aaaaaa...........",  // 49
];
const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..........aaaa....................",  // 2
  ".........aPPPPa...................",  // 3
  "........aPPPRRRa..................",  // 4
  ".......aPPRraRRRa.................",  // 5
  "......aPPRra.aRRra................",  // 6
  "......aRrra..aRRra................",  // 7
  "......araa...aaaaa................",  // 8
  ".......a....allmGda...............",  // 9
  "...........alwwmGmda..............",  // 10
  "..........alwllmGmmda.............",  // 11
  "..........alllllGllda.............",  // 12
  "..........almaaaGaada.............",  // 13
  "..........almmddGddda.............",  // 14
  "..........almmmmgmddaa............",  // 15
  "........aaaadmmmgddaaaaa..........",  // 16
  ".......alllmaaaaaaaalmmma.........",  // 17
  "......alwwlmmawldmalllmmda........",  // 18
  ".....alwllmmdalldmalwmmmdda.......",  // 19
  ".....allmmmmdalldmalmaaaaaaaaaa...",  // 20
  ".....almmmmddalldmaaawGGGGGGGGga..",  // 21
  ".....admmmmddalldmmaaGPPPRRRRrga..",  // 22
  ".....aaaaaaaaamldmmdaGPRRRRRRrga..",  // 23
  "......almmmdaaaaaaaaaGRRRRRRRrga..",  // 24
  ".......aaaaaammmmmmmaGRRRGGRRrga..",  // 25
  "..aa...almmdaaaaaaaaaGRRGGGGRrga..",  // 26
  ".aGGa.allwmdaNNGGNNNaGRGGRRGGrga..",  // 27
  ".aggNaalwlmdannGgnnnaGGGRRRRGgga..",  // 28
  "..aanNadmmddaaaaaaaaaGRRRRRRRrga..",  // 29
  "....anaaaaaadaPRRRRaaGRRRRRRRrga..",  // 30
  ".....alllmdadaRRRRRaaGRRRRRRRrga..",  // 31
  ".....alwmmdaaGaRRRraaaGRRRRRrga...",  // 32
  ".....admmddaGaRRRRramaGRRRRRrga...",  // 33
  "......aaaaaGaaRRRRramdaGRRRrga....",  // 34
  ".........agawaaaaaaaaaaGRRRrga....",  // 35
  "..........aamwwaalmmmdaaGRrga.....",  // 36
  "..........alammllammmda.aGga......",  // 37
  "..........almaammlaamda..aa.......",  // 38
  "..........almmdaamllaaa...........",  // 39
  "..........adlwmdaammlla...........",  // 40
  "..........adllmdadaammlaa.........",  // 41
  "..........adddddadddaamllaa.......",  // 42
  "..........almmmdalmmmdammlla......",  // 43
  "..........alwmmdalwmmdaaama.......",  // 44
  "..........almmddalmmdda..a........",  // 45
  "..........aNNNnaaNNNNna...........",  // 46
  ".........aNNNNnnaNNNNnna..........",  // 47
  ".........annnnnnannnnnna..........",  // 48
  "..........aaaaaa.aaaaaa...........",  // 49
];
const F2 = [
  "..................................",  // 0
  "..................................",  // 1
  ".........aaaa.....................",  // 2
  "........aPPPPa....................",  // 3
  ".......aPPPRRRa...................",  // 4
  "......aPPRraRRRa..................",  // 5
  ".....aPPRra.aRRra.................",  // 6
  ".....aRrra..aRRra.................",  // 7
  ".....araa...aaaaaa................",  // 8
  "......a.....allmGda...............",  // 9
  "...........alwwmGmda..............",  // 10
  "..........alwllmGmmda.............",  // 11
  "..........alllllGllda.............",  // 12
  "..........almaaaGaada.............",  // 13
  "..........almmddGddda.............",  // 14
  "..........almmmmgmddaa............",  // 15
  "........aaaadmmmgddaaaaa..........",  // 16
  ".......alllmaaaaaaaalmmma.........",  // 17
  "......alwwlmmawldmalllmmda........",  // 18
  ".....alwllmmdalldmalwmmmdda.......",  // 19
  ".....allmmmmdalldmalmaaaaaaaaaa...",  // 20
  ".....almmmmddalldmaaawGGGGGGGGga..",  // 21
  ".....admmmmddalldmmaaGPPPRRRRrga..",  // 22
  ".....aaaaaaaaamldmmdaGPRRRRRRrga..",  // 23
  "......almmmdaaaaaaaaaGRRRRRRRrga..",  // 24
  ".......aaaaaammmmmmmaGRRRGGRRrga..",  // 25
  "..aa...almmdaaaaaaaaaGRRGGGGRrga..",  // 26
  ".aGGa.allwmdaNNGGNNNaGRGGRRGGrga..",  // 27
  ".aggNaalwlmdannGgnnnaGGGRRRRGgga..",  // 28
  "..aanNadmmddaaaaaaaaaGRRRRRRRrga..",  // 29
  "....anaaaaaadaPRRRRaaGRRRRRRRrga..",  // 30
  ".....alllmdadaRRRRRaaGRRRRRRRrga..",  // 31
  ".....alwmmdaaGaRRRraaaGRRRRRrga...",  // 32
  ".....admmddaGaRRRRramaGRRRRRrga...",  // 33
  "......aaaaaGaaRRRRramdaGRRRrga....",  // 34
  ".........agawaaaaaaaaaaGRRRrga....",  // 35
  "..........aamwwaalmmmdaaGRrga.....",  // 36
  "..........alammllammmda.aGga......",  // 37
  "..........almaammlaamda..aa.......",  // 38
  "..........almmdaamllaaa...........",  // 39
  "..........adlwmdaammlla...........",  // 40
  "..........adllmdadaammlaa.........",  // 41
  "..........adddddadddaamllaa.......",  // 42
  "..........almmmdalmmmdammlla......",  // 43
  "..........alwmmdalwmmdaaama.......",  // 44
  "..........almmddalmmdda..a........",  // 45
  "..........aNNNnaaNNNNna...........",  // 46
  ".........aNNNNnnaNNNNnna..........",  // 47
  ".........annnnnnannnnnna..........",  // 48
  "..........aaaaaa.aaaaaa...........",  // 49
];
const F3 = [
  "..................................",  // 0
  ".........aaaa.....................",  // 1
  "........aPPPPa....................",  // 2
  ".......aPPPRRRa...................",  // 3
  "......aPPRraRRRa..................",  // 4
  ".....aPPRra.aRRra.................",  // 5
  ".....aRrra..aRRra.................",  // 6
  ".....araa...aaaaaa................",  // 7
  "......a.....allmGda...............",  // 8
  "...........alwwmGmda..............",  // 9
  "..........alwllmGmmda.............",  // 10
  "..........alllllGllda.............",  // 11
  "..........almaaaGaada.............",  // 12
  "..........almmddGddda.............",  // 13
  "..........almmmmgmdda.............",  // 14
  "........aaaadmmmgddaaaaa..........",  // 15
  ".......alllmaaaaaaaalmmma.........",  // 16
  "......alwwlmmalmmmalllmmda........",  // 17
  ".....alwllmmdawldmalwmmmdda.......",  // 18
  ".....allmmmmdalldmalmaaaaaaaaaa...",  // 19
  ".....almmmmddalldmaaawGGGGGGGGga..",  // 20
  ".....admmmmddalldmmaaGPPPRRRRrga..",  // 21
  ".....aaaaaaaaalldmmmaGPRRRRRRrga..",  // 22
  "......almmmdammldmmdaGRRRRRRRrga..",  // 23
  ".......aaaaaaaaaaaaaaGRRRGGRRrga..",  // 24
  "..aa...almmdammmmmmmaGRRGGGGRrga..",  // 25
  ".aGGa.allwmdaaaaaaaaaGRGGRRGGrga..",  // 26
  ".aggNaalwlmdaNNGGNNNaGGGRRRRGgga..",  // 27
  "..aanNadmmddannGgnnnaGRRRRRRRrga..",  // 28
  "....anaaaaaaaaaaaaaaaGRRRRRRRrga..",  // 29
  ".....alllmdadaPRRRRaaGRRRRRRRrga..",  // 30
  ".....alwmmdaaGaRRRRamaGRRRRRrga...",  // 31
  ".....admmddaGaRRRRraaaGRRRRRrga...",  // 32
  "......aaaaaGaaRRRRrammaGRRRrga....",  // 33
  "........aagawaaRRRramdaGRRRrga....",  // 34
  ".........aaamwwaaaaaaaaaGRrga.....",  // 35
  "..........alammllammmda.aGga......",  // 36
  "..........almaammlaamda..aa.......",  // 37
  "..........almmmaamllaaa...........",  // 38
  "..........almmddaammlla...........",  // 39
  "..........adlwmdadaammlaa.........",  // 40
  "..........adllmdadllaamllaa.......",  // 41
  "..........adddddadddddammlla......",  // 42
  "..........almmmdalmmmdaaama.......",  // 43
  "..........alwmmdalwmmda..a........",  // 44
  "..........almmddalmmdda...........",  // 45
  "..........aNNNnaaNNNNna...........",  // 46
  ".........aNNNNnnaNNNNnna..........",  // 47
  ".........annnnnnannnnnna..........",  // 48
  "..........aaaaaa.aaaaaa...........",  // 49
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3, F0] },
};
