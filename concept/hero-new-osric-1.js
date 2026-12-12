// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; art/HERO-DIRECTION.md): Brother Osric, the battle friar,
// in the new hero direction, version 1. A 34 x 56 grid, turned three-quarter to screen-right like Sir Aldric
// (concept/hero-new-aldric.js): the cowl UP does the head (two dark eye pixels in its shadow, nothing else of a face),
// a broad cowl cape over the shoulders (his widest part), a plain brown habit to the feet with the cream rope belt and
// its knotted tails, the flanged gold mace held upright at rest in his near fist (its head beside his shoulder, never
// over his head), a small gold pendant on the cape and a gold-cornered book in his far hand at the hip. Not fat
// (owner, round 3): the habit falls straight. One dark navy line round everything and between every part.
// Idle: a 1 px breath of everything above the belt; the rope's tails swing.
// Literal grids written by scratchpad/new-osric-1/gen.mjs.

export const NAME = "Brother Osric, new direction, version 1";
export const NOTE = "Cowl up with two eye pixels in its shadow, a broad cowl cape, a straight brown habit with the cream rope belt and knotted tails, the flanged gold mace upright at rest in the near fist, a gold pendant and a gold-cornered book at the far hip.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // the habit (brown wool, muted to the steel's darkness): deepest (the scapular's shade), dark, body, lit
  e: "#45332e", h: "#634a40", H: "#937260", L: "#b9947a",
  // skin, in the cowl's shadow: dark, body
  s: "#8a5c4a", S: "#b8846a",
  // the cream rope belt: dark, body, lit
  k: "#6f6858", c: "#a39880", C: "#c8bea4",
  // gold (the mace's head, the pendant, the book's corners): dark, body, glint
  g: "#9c7426", G: "#d8ac40", y: "#f0d890",
  // the steel collar of the mace: dark, mid, light; w the glint on the head
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // leather (the haft, the sandals, the book): dark, body
  n: "#4b434b", N: "#936e57",
};

const F0 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  ".............aa...................",  // 6
  "............ahhaaa................",  // 7
  "...........aHLLHhhaa..............",  // 8
  "...........aHHLLLHhha.............",  // 9
  "...........aHLLHHHHhha............",  // 10
  "...........aHHHHHHHHhha...........",  // 11
  "....aa.....aHHHHHHHLLha...........",  // 12
  "...ayga....aHHHHHHaaaaa...........",  // 13
  "..agGgga...ahhhHHasasaa...........",  // 14
  ".aGaGgaga..ahhhHHassSSa...........",  // 15
  "ayGaGgagga.aahhhhhasssa...........",  // 16
  "aGGaGgaggaaHHahhhhhaaahaaa........",  // 17
  "aggaGgaggaLLLHaaaaaaahhhhha.......",  // 18
  "aggaggaggaLLLHHHHHHHHHhhhhha......",  // 19
  ".aggggggaLHHHLHHHHHHHHHhhhhha.....",  // 20
  "..aaaaaaaaaaHHHHHHHaaHHHhhhhha....",  // 21
  "...aaaaaHHhhaHHHHHayGaHHhhhhha....",  // 22
  "...aNnaaHHHhhaHHHHaGgaHhhhhhaha...",  // 23
  "...aNnaHLLHhhaHHHHHaahhhhhhaHha...",  // 24
  "...aNnaHLHHhhahHLLHHhhhhhhaaHha...",  // 25
  "...aNnaLHHHhhaahhLHhhhhhaahaLha...",  // 26
  "...aNnaLLHHhhaHaahhhhhaahhhaLha...",  // 27
  "...aNnaHHHHhhaHHaaaaaaeahhhaHha...",  // 28
  "...aaaahhhhhhaHHaHhhhheahhhaHha...",  // 29
  "..aSSssahhhhhaaaaaaaaaaaaaaaaha...",  // 30
  "..assssahhhhhaaaCkCCCkCCkaSssaa...",  // 31
  "..assssaaaaaaCCkaaaaaaaaaasssa....",  // 32
  "..aaaaaa.aHHaakaahhhhheaaGassaa...",  // 33
  "...aGga..aHHaCacaHhhhheaaGnaana...",  // 34
  "....aa...aLLaCakaHHhhheaanynnna...",  // 35
  "........aHLLacakaHhhhheaanGnnna...",  // 36
  "........aHLHaCakahhhhheaannnnna...",  // 37
  "........aHHHakakahhhhheaaGnnnna...",  // 38
  "........aHHHacakahhhhheahaaaaa....",  // 39
  "........aHHHaCacahhhhheahhhha.....",  // 40
  "........aHLLaCakahhhhheahhhha.....",  // 41
  "........aHLHacakahhhhheahHhhha....",  // 42
  "........aHHHaCaaahhhhheahHhhha....",  // 43
  "........aHHHakaHahhhhheahHhhha....",  // 44
  "........aHHHacaHahhhhheahHhhha....",  // 45
  "........aHHHhaHhahhhhheahHhhha....",  // 46
  ".......aHHHHhHHhaeeeeeeahHhhha....",  // 47
  ".......aHHHHhHHhHaaaaaaHhHhhha....",  // 48
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 49
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 50
  "........aaaaaaaaaaaaaaaaaaaaa.....",  // 51
  ".........assssa....assssa.........",  // 52
  ".........aNNnnna...aNNnnna........",  // 53
  ".........annnnnna..annnnnna.......",  // 54
  "..........aaaaaa....aaaaaa........",  // 55
];

const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  ".............aa...................",  // 6
  "............ahhaaa................",  // 7
  "...........aHLLHhhaa..............",  // 8
  "...........aHHLLLHhha.............",  // 9
  "...........aHLLHHHHhha............",  // 10
  "...........aHHHHHHHHhha...........",  // 11
  "....aa.....aHHHHHHHLLha...........",  // 12
  "...ayga....aHHHHHHaaaaa...........",  // 13
  "..agGgga...ahhhHHasasaa...........",  // 14
  ".aGaGgaga..ahhhHHassSSa...........",  // 15
  "ayGaGgagga.aahhhhhasssa...........",  // 16
  "aGGaGgaggaaHHahhhhhaaahaaa........",  // 17
  "aggaGgaggaLLLHaaaaaaahhhhha.......",  // 18
  "aggaggaggaLLLHHHHHHHHHhhhhha......",  // 19
  ".aggggggaLHHHLHHHHHHHHHhhhhha.....",  // 20
  "..aaaaaaaaaaHHHHHHHaaHHHhhhhha....",  // 21
  "...aaaaaHHhhaHHHHHayGaHHhhhhha....",  // 22
  "...aNnaaHHHhhaHHHHaGgaHhhhhhaha...",  // 23
  "...aNnaHLLHhhaHHHHHaahhhhhhaHha...",  // 24
  "...aNnaHLHHhhahHLLHHhhhhhhaaHha...",  // 25
  "...aNnaLHHHhhaahhLHhhhhhaahaLha...",  // 26
  "...aNnaLLHHhhaHaahhhhhaahhhaLha...",  // 27
  "...aNnaHHHHhhaHHaaaaaaeahhhaHha...",  // 28
  "...aaaahhhhhhaHHaHhhhheahhhaHha...",  // 29
  "..aSSssahhhhhaaaaaaaaaaaaaaaaha...",  // 30
  "..assssahhhhhaaaCkCCCkCCkaSssaa...",  // 31
  "..assssaaaaaaCCkaaaaaaaaaasssa....",  // 32
  "..aaaaaa.aHHaakaahhhhheaaGassaa...",  // 33
  "...aGga..aHHaCacaHhhhheaaGnaana...",  // 34
  "....aa...aLLaCakaHHhhheaanynnna...",  // 35
  "........aHLLacakaHhhhheaanGnnna...",  // 36
  "........aHLHaCakahhhhheaannnnna...",  // 37
  "........aHHHakakahhhhheaaGnnnna...",  // 38
  "........aHHHacakahhhhheahaaaaa....",  // 39
  "........aHHHHaCacahhhheahhhha.....",  // 40
  "........aHLLHaCakahhhheahhhha.....",  // 41
  "........aHLHHacakahhhheahHhhha....",  // 42
  "........aHHHHaCaahhhhheahHhhha....",  // 43
  "........aHHHhakaahhhhheahHhhha....",  // 44
  "........aHHHhacaahhhhheahHhhha....",  // 45
  "........aHHHhHahahhhhheahHhhha....",  // 46
  ".......aHHHHhHHhaeeeeeeahHhhha....",  // 47
  ".......aHHHHhHHhHaaaaaaHhHhhha....",  // 48
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 49
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 50
  "........aaaaaaaaaaaaaaaaaaaaa.....",  // 51
  ".........assssa....assssa.........",  // 52
  ".........aNNnnna...aNNnnna........",  // 53
  ".........annnnnna..annnnnna.......",  // 54
  "..........aaaaaa....aaaaaa........",  // 55
];

const F2 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  ".............aa...................",  // 5
  "............ahhaaa................",  // 6
  "...........aHLLHhhaa..............",  // 7
  "...........aHHLLLHhha.............",  // 8
  "...........aHLLHHHHhha............",  // 9
  "...........aHHHHHHHHhha...........",  // 10
  "...........aHHHHHHHLLha...........",  // 11
  "....aa.....aHHHHHHaaaaa...........",  // 12
  "...ayga....ahhhHHasasaa...........",  // 13
  "..agGgga...ahhhHHassSSa...........",  // 14
  ".aGaGgaga..aahhhhhasssa...........",  // 15
  "ayGaGgaggaaHHahhhhhaaahaaa........",  // 16
  "aGGaGgaggaLLLHaaaaaaahhhhha.......",  // 17
  "aggaGgaggaLLLHHHHHHHHHhhhhha......",  // 18
  "aggaggaggaHHHLHHHHHHHHHhhhhha.....",  // 19
  ".aggggggaaaaHHHHHHHaaHHHhhhhha....",  // 20
  "..aaaaaaHHhhaHHHHHayGaHHhhhhha....",  // 21
  "...aaaaaHHHhhaHHHHaGgaHhhhhhaha...",  // 22
  "...aNnaHLLHhhaHHHHHaahhhhhhaHha...",  // 23
  "...aNnaHLHHhhahHLLHHhhhhhhaaHha...",  // 24
  "...aNnaLHHHhhaahhLHhhhhhaahaLha...",  // 25
  "...aNnaLLHHhhaHaahhhhhaahhhaLha...",  // 26
  "...aNnaHHHHhhaHHaaaaaaeahhhaHha...",  // 27
  "...aNnaHHHHhhaHHaHhhhheahhhaHha...",  // 28
  "...aaaahhhhhhaHHahhhhheahhhaHha...",  // 29
  "..aSSssahhhhhaaaaaaaaaaaaaaaaha...",  // 30
  "..assssahhhhhaaaCkCCCkCCkaSssaa...",  // 31
  "..assssaaaaaaCCkaaaaaaaaaasssa....",  // 32
  "..aaaaaa.aHHaakaahhhhheaaGassaa...",  // 33
  "...aGga..aHHaCacaHhhhheaaGnaana...",  // 34
  "....aa...aLLaCakaHHhhheaanynnna...",  // 35
  "........aHLLacakaHhhhheaanGnnna...",  // 36
  "........aHLHaCakahhhhheaannnnna...",  // 37
  "........aHHHakakahhhhheaaGnnnna...",  // 38
  "........aHHHacakahhhhheahaaaaa....",  // 39
  "........aHHHHaCacahhhheahhhha.....",  // 40
  "........aHLLHaCakahhhheahhhha.....",  // 41
  "........aHLHHacakahhhheahHhhha....",  // 42
  "........aHHHHaCaahhhhheahHhhha....",  // 43
  "........aHHHhakaahhhhheahHhhha....",  // 44
  "........aHHHhacaahhhhheahHhhha....",  // 45
  "........aHHHhHahahhhhheahHhhha....",  // 46
  ".......aHHHHhHHhaeeeeeeahHhhha....",  // 47
  ".......aHHHHhHHhHaaaaaaHhHhhha....",  // 48
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 49
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 50
  "........aaaaaaaaaaaaaaaaaaaaa.....",  // 51
  ".........assssa....assssa.........",  // 52
  ".........aNNnnna...aNNnnna........",  // 53
  ".........annnnnna..annnnnna.......",  // 54
  "..........aaaaaa....aaaaaa........",  // 55
];

const F3 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  ".............aa...................",  // 5
  "............ahhaaa................",  // 6
  "...........aHLLHhhaa..............",  // 7
  "...........aHHLLLHhha.............",  // 8
  "...........aHLLHHHHhha............",  // 9
  "...........aHHHHHHHHhha...........",  // 10
  "...........aHHHHHHHLLha...........",  // 11
  "....aa.....aHHHHHHaaaaa...........",  // 12
  "...ayga....ahhhHHasasaa...........",  // 13
  "..agGgga...ahhhHHassSSa...........",  // 14
  ".aGaGgaga..aahhhhhasssa...........",  // 15
  "ayGaGgaggaaHHahhhhhaaahaaa........",  // 16
  "aGGaGgaggaLLLHaaaaaaahhhhha.......",  // 17
  "aggaGgaggaLLLHHHHHHHHHhhhhha......",  // 18
  "aggaggaggaHHHLHHHHHHHHHhhhhha.....",  // 19
  ".aggggggaaaaHHHHHHHaaHHHhhhhha....",  // 20
  "..aaaaaaHHhhaHHHHHayGaHHhhhhha....",  // 21
  "...aaaaaHHHhhaHHHHaGgaHhhhhhaha...",  // 22
  "...aNnaHLLHhhaHHHHHaahhhhhhaHha...",  // 23
  "...aNnaHLHHhhahHLLHHhhhhhhaaHha...",  // 24
  "...aNnaLHHHhhaahhLHhhhhhaahaLha...",  // 25
  "...aNnaLLHHhhaHaahhhhhaahhhaLha...",  // 26
  "...aNnaHHHHhhaHHaaaaaaeahhhaHha...",  // 27
  "...aNnaHHHHhhaHHaHhhhheahhhaHha...",  // 28
  "...aaaahhhhhhaHHahhhhheahhhaHha...",  // 29
  "..aSSssahhhhhaaaaaaaaaaaaaaaaha...",  // 30
  "..assssahhhhhaaaCkCCCkCCkaSssaa...",  // 31
  "..assssaaaaaaCCkaaaaaaaaaasssa....",  // 32
  "..aaaaaa.aHHaakaahhhhheaaGassaa...",  // 33
  "...aGga..aHHaCacaHhhhheaaGnaana...",  // 34
  "....aa...aLLaCakaHHhhheaanynnna...",  // 35
  "........aHLLacakaHhhhheaanGnnna...",  // 36
  "........aHLHaCakahhhhheaannnnna...",  // 37
  "........aHHHakakahhhhheaaGnnnna...",  // 38
  "........aHHHacakahhhhheahaaaaa....",  // 39
  "........aHHHaCacahhhhheahhhha.....",  // 40
  "........aHLLaCakahhhhheahhhha.....",  // 41
  "........aHLHacakahhhhheahHhhha....",  // 42
  "........aHHHaCaaahhhhheahHhhha....",  // 43
  "........aHHHakaHahhhhheahHhhha....",  // 44
  "........aHHHacaHahhhhheahHhhha....",  // 45
  "........aHHHhaHhahhhhheahHhhha....",  // 46
  ".......aHHHHhHHhaeeeeeeahHhhha....",  // 47
  ".......aHHHHhHHhHaaaaaaHhHhhha....",  // 48
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 49
  ".......ahhhhhhhhhhahhhhhhhhhha....",  // 50
  "........aaaaaaaaaaaaaaaaaaaaa.....",  // 51
  ".........assssa....assssa.........",  // 52
  ".........aNNnnna...aNNnnna........",  // 53
  ".........annnnnna..annnnnna.......",  // 54
  "..........aaaaaa....aaaaaa........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
