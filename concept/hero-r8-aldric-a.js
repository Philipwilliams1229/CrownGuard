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
  "........aPPRRRRa..................",  // 3
  ".......aPRaaaRRra.................",  // 4
  ".......ara...aRra.................",  // 5
  "........a....aaaaa................",  // 6
  "............allmGda...............",  // 7
  "...........alwwmGmda..............",  // 8
  "..........alwllmGmmda.............",  // 9
  "..........allmmmGmmda.............",  // 10
  "..........almaaaGaada.............",  // 11
  "..........almmmmGmmda.............",  // 12
  "..........almmmmGmdda.............",  // 13
  "..........almmmmgmdda.............",  // 14
  "........aaaadmmmgddaaaaa..........",  // 15
  ".......alllmaaaaaaaalmmma.........",  // 16
  "......alwwlmmalmmmalllmmda........",  // 17
  ".....alwllmmdawldmalwaaaaaaaaaa...",  // 18
  ".....allmmmmdalldmalawGGGGGGGGga..",  // 19
  ".....almmmmddalldmaaaGPPPRRRRrga..",  // 20
  ".....admmmmddalldmmaaGPRRRRRRrga..",  // 21
  ".....aaaaaaaaalldmmmaGRRRRRRRrga..",  // 22
  "......alaaaaallldmmmaGRRRGGRRrga..",  // 23
  ".......almmdammmdmmdaGRRGGGGRrga..",  // 24
  ".......aaaadaaaaaaaaaGRGGRRGGrga..",  // 25
  ".......allmammmmmmmmaGGGRRRRGgga..",  // 26
  "...a..alwlmdaaaaaaaaaGRRRRRRRrga..",  // 27
  "..aGa..aaaaaNNNGGNNNaGRRRRRRRrga..",  // 28
  "...anaalmmdannnGgnnnaGRRRRRRRrga..",  // 29
  "....anaaaaaaaaaaaaaaaaGRRRRRrga...",  // 30
  ".....alllmdadaPRRRRalaGRRRRRrga...",  // 31
  ".....alwmmdaaaRRRRRammaGRRRrga....",  // 32
  ".....admmddaGaRRRRraaaaGRRRrga....",  // 33
  "......aaaaaGaaRRRRRammdaGRrga.....",  // 34
  "........aagawaaRRRramddaaGga......",  // 35
  ".........aaamwwaaRrraaa..aa.......",  // 36
  "..........alammllaaamda...........",  // 37
  "..........almaammlaamda...........",  // 38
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
const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..........aaaa....................",  // 2
  ".........aPPPPa...................",  // 3
  "........aPPRRRRa..................",  // 4
  ".......aPRaaaRRra.................",  // 5
  ".......ara...aRra.................",  // 6
  "........a....aaaaa................",  // 7
  "............allmGda...............",  // 8
  "...........alwwmGmda..............",  // 9
  "..........alwllmGmmda.............",  // 10
  "..........allmmmGmmda.............",  // 11
  "..........almaaaGaada.............",  // 12
  "..........almmmmGmmda.............",  // 13
  "..........almmmmGmdda.............",  // 14
  "..........almmmmgmddaa............",  // 15
  "........aaaadmmmgddaaaaa..........",  // 16
  ".......alllmaaaaaaaalmmma.........",  // 17
  "......alwwlmmawldmalllmmda........",  // 18
  ".....alwllmmdalldmalwaaaaaaaaaa...",  // 19
  ".....allmmmmdalldmalawGGGGGGGGga..",  // 20
  ".....almmmmddalldmaaaGPPPRRRRrga..",  // 21
  ".....admmmmddalldmmaaGPRRRRRRrga..",  // 22
  ".....aaaaaaaaalldmmmaGRRRRRRRrga..",  // 23
  "......alaaaaammmdmmdaGRRRGGRRrga..",  // 24
  ".......almmdaaaaaaaaaGRRGGGGRrga..",  // 25
  ".......aaaadammmmmmmaGRGGRRGGrga..",  // 26
  ".......allmaaaaaaaaaaGGGRRRRGgga..",  // 27
  "...a..alwlmdaNNGGNNNaGRRRRRRRrga..",  // 28
  "..aGa..aaaaannnGgnnnaGRRRRRRRrga..",  // 29
  "...anaalmmdaaaaaaaaaaGRRRRRRRrga..",  // 30
  "....anaaaaaadaPRRRRalaGRRRRRrga...",  // 31
  ".....alllmdadaRRRRRamaGRRRRRrga...",  // 32
  ".....alwmmdaaaRRRRraaaaGRRRrga....",  // 33
  ".....admmddaGaRRRRRammaGRRRrga....",  // 34
  "......aaaaaGaaRRRRramddaGRrga.....",  // 35
  ".........agawaaRRRrraaa.aGga......",  // 36
  "..........aamwwaaaaamda..aa.......",  // 37
  "..........alammllammmda...........",  // 38
  "..........almaammlaadda...........",  // 39
  "..........adlwmaamllaaa...........",  // 40
  "..........adllmdaammlla...........",  // 41
  "..........adddddadaammlaa.........",  // 42
  "..........almmmdalmmaamllaa.......",  // 43
  "..........alwmmdalwmmdammlla......",  // 44
  "..........almmddalmmddaaama.......",  // 45
  "..........aNNNnaaNNNNna..a........",  // 46
  ".........aNNNNnnaNNNNnna..........",  // 47
  ".........annnnnnannnnnna..........",  // 48
  "..........aaaaaa.aaaaaa...........",  // 49
];
const F2 = [
  "..................................",  // 0
  "..................................",  // 1
  ".........aaaa.....................",  // 2
  "........aPPPPa....................",  // 3
  ".......aPPRRRRa...................",  // 4
  "......aPRaaaRRra..................",  // 5
  "......ara...aRra..................",  // 6
  ".......a....aaaaaa................",  // 7
  "............allmGda...............",  // 8
  "...........alwwmGmda..............",  // 9
  "..........alwllmGmmda.............",  // 10
  "..........allmmmGmmda.............",  // 11
  "..........almaaaGaada.............",  // 12
  "..........almmmmGmmda.............",  // 13
  "..........almmmmGmdda.............",  // 14
  "..........almmmmgmddaa............",  // 15
  "........aaaadmmmgddaaaaa..........",  // 16
  ".......alllmaaaaaaaalmmma.........",  // 17
  "......alwwlmmawldmalllmmda........",  // 18
  ".....alwllmmdalldmalwaaaaaaaaaa...",  // 19
  ".....allmmmmdalldmalawGGGGGGGGga..",  // 20
  ".....almmmmddalldmaaaGPPPRRRRrga..",  // 21
  ".....admmmmddalldmmaaGPRRRRRRrga..",  // 22
  ".....aaaaaaaaalldmmmaGRRRRRRRrga..",  // 23
  "......alaaaaammmdmmdaGRRRGGRRrga..",  // 24
  ".......almmdaaaaaaaaaGRRGGGGRrga..",  // 25
  ".......aaaadammmmmmmaGRGGRRGGrga..",  // 26
  ".......allmaaaaaaaaaaGGGRRRRGgga..",  // 27
  "...a..alwlmdaNNGGNNNaGRRRRRRRrga..",  // 28
  "..aGa..aaaaannnGgnnnaGRRRRRRRrga..",  // 29
  "...anaalmmdaaaaaaaaaaGRRRRRRRrga..",  // 30
  "....anaaaaaadaPRRRRalaGRRRRRrga...",  // 31
  ".....alllmdadaRRRRRamaGRRRRRrga...",  // 32
  ".....alwmmdaaaRRRRraaaaGRRRrga....",  // 33
  ".....admmddaGaRRRRRammaGRRRrga....",  // 34
  "......aaaaaGaaRRRRramddaGRrga.....",  // 35
  ".........agawaaRRRrraaa.aGga......",  // 36
  "..........aamwwaaaaamda..aa.......",  // 37
  "..........alammllammmda...........",  // 38
  "..........almaammlaadda...........",  // 39
  "..........adlwmaamllaaa...........",  // 40
  "..........adllmdaammlla...........",  // 41
  "..........adddddadaammlaa.........",  // 42
  "..........almmmdalmmaamllaa.......",  // 43
  "..........alwmmdalwmmdammlla......",  // 44
  "..........almmddalmmddaaama.......",  // 45
  "..........aNNNnaaNNNNna..a........",  // 46
  ".........aNNNNnnaNNNNnna..........",  // 47
  ".........annnnnnannnnnna..........",  // 48
  "..........aaaaaa.aaaaaa...........",  // 49
];
const F3 = [
  "..................................",  // 0
  ".........aaaa.....................",  // 1
  "........aPPPPa....................",  // 2
  ".......aPPRRRRa...................",  // 3
  "......aPRaaaRRra..................",  // 4
  "......ara...aRra..................",  // 5
  ".......a....aaaaaa................",  // 6
  "............allmGda...............",  // 7
  "...........alwwmGmda..............",  // 8
  "..........alwllmGmmda.............",  // 9
  "..........allmmmGmmda.............",  // 10
  "..........almaaaGaada.............",  // 11
  "..........almmmmGmmda.............",  // 12
  "..........almmmmGmdda.............",  // 13
  "..........almmmmgmdda.............",  // 14
  "........aaaadmmmgddaaaaa..........",  // 15
  ".......alllmaaaaaaaalmmma.........",  // 16
  "......alwwlmmalmmmalllmmda........",  // 17
  ".....alwllmmdawldmalwaaaaaaaaaa...",  // 18
  ".....allmmmmdalldmalawGGGGGGGGga..",  // 19
  ".....almmmmddalldmaaaGPPPRRRRrga..",  // 20
  ".....admmmmddalldmmaaGPRRRRRRrga..",  // 21
  ".....aaaaaaaaalldmmmaGRRRRRRRrga..",  // 22
  "......alaaaaallldmmmaGRRRGGRRrga..",  // 23
  ".......almmdammmdmmdaGRRGGGGRrga..",  // 24
  ".......aaaadaaaaaaaaaGRGGRRGGrga..",  // 25
  ".......allmammmmmmmmaGGGRRRRGgga..",  // 26
  "...a..alwlmdaaaaaaaaaGRRRRRRRrga..",  // 27
  "..aGa..aaaaaNNNGGNNNaGRRRRRRRrga..",  // 28
  "...anaalmmdannnGgnnnaGRRRRRRRrga..",  // 29
  "....anaaaaaaaaaaaaaaaaGRRRRRrga...",  // 30
  ".....alllmdadaPRRRRalaGRRRRRrga...",  // 31
  ".....alwmmdaaaRRRRRammaGRRRrga....",  // 32
  ".....admmddaGaRRRRraaaaGRRRrga....",  // 33
  "......aaaaaGaaRRRRRammdaGRrga.....",  // 34
  "........aagawaaRRRramddaaGga......",  // 35
  ".........aaamwwaaRrraaa..aa.......",  // 36
  "..........alammllaaamda...........",  // 37
  "..........almaammlaamda...........",  // 38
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

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3, F0] },
};
