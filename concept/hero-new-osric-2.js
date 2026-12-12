// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; the direction: art/HERO-DIRECTION.md): Brother Osric,
// the battle friar, version 2. Our own drawing in Sir Aldric's style (concept/hero-new-aldric.js): a 34 x 56 grid, one
// very dark navy line round everything and between every part, three flat tones a material, leaning dark, light only in
// small patches on the upper left. A three-quarter turn to screen-right. Gear and colours from the game's friar: a brown
// habit with the cowl down as a short shoulder cape, the tonsure (a bald crown over a ring of grey-brown hair), a cream
// rope belt with two hanging tails, the gold flanged mace hanging head-down from the near fist, a plain round gold clasp on the
// chest and a leather book with a gold clasp at the far hip. Not fat: the habit falls straight from the shoulders.
// Idle: a 1 px breath of everything above the belt; the rope tails' ends sway.
// Literal grids written by scratchpad/new-osric-2/gen.mjs (parts as row spans, tone patches placed by hand).

export const NAME = "Brother Osric, new direction, version 2";
export const NOTE = "The battle friar in the new hero direction: tonsured head, brown habit with the cowl down over the shoulders, cream rope belt, the gold flanged mace hanging low from the near fist, a plain round gold clasp on the chest, a book at the far hip.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // the habit's brown wool: dark, body, light
  k: "#573b33", h: "#8a654e", H: "#b08c6b",
  // skin: dark, body, light
  s: "#80564a", S: "#b78468", T: "#d3a785",
  // the ring of hair: dark, body
  q: "#4f463f", Q: "#84766a",
  // the rope belt and the book's pages (cream): dark, body, light
  c: "#7d7666", C: "#b1a992", O: "#c9c2ab",
  // gold (mace head, the chest clasp, the book clasp): dark, body, one glint
  g: "#9c7426", G: "#d8ac40", Y: "#f1dc8c",
  // steel (the mace's collar): dark, mid
  d: "#4d5e79", m: "#8592a5",
  // leather and wood (haft, book, sandals): dark, body
  n: "#4b434b", N: "#936e57",
};

const F0 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSSa............",  // 9
  "............aTTTSSSSSa............",  // 10
  "............aQQQSssssa............",  // 11
  "............aqQqSasasa............",  // 12
  "............aqqsSTSssa............",  // 13
  "..........aaaqSSTTSSsa............",  // 14
  ".........aHHhaSSSSsssa............",  // 15
  ".........aHhkaSsssssa.............",  // 16
  ".........ahkkkassssaaaa...........",  // 17
  ".........ahhhhhaaaahhhha..........",  // 18
  "........ahHHHHhhahhaHHHhaa........",  // 19
  ".......aHHHHHhhhahhaHhhhkka.......",  // 20
  "......aaHHHhhkkkhaahhkkkkka.......",  // 21
  "......ahaahkkkkkhhhhhkkkaaa.......",  // 22
  "......aHHhaaaaaaaaaaaaaaHhka......",  // 23
  "......aHHhkakkkkkkakkkaHHhka......",  // 24
  "......aHHhkaHHHHhaakhkaHhhka......",  // 25
  "......aHhhkaHHHHaYGakkaHhhka......",  // 26
  "......aHhkkaHHHhaGgakkahhkka......",  // 27
  "....aaHHhkkahHhhhaakhkahhkkka.....",  // 28
  "....aHHhhkkaHhhhahkkkkakkkkka.....",  // 29
  "....akkkkkkahkkkahhkkkaaaaaaaa....",  // 30
  "....aaaaaaaahkkkahhkkkkaSSaNCa....",  // 31
  "....aTTSsa.aaaaaaaaaaaaaSsaNCa....",  // 32
  "....aSsssa.aOCcCOOCCcCcaaaanCa....",  // 33
  "....aaaaaa.aaaaaaaaaaaaaannGCa....",  // 34
  ".....aNNa..akkkaCaCakkkaannnca....",  // 35
  ".....aNNa..aHHHaCacakkkaannnca....",  // 36
  ".....aNNa..aHHHacaCahhhkaaaaaa....",  // 37
  ".....aNNa..aHHHaCaCaHhkka.........",  // 38
  ".....aNNa..aHHhaCaCaHhkka.........",  // 39
  ".....aNna..aHHhaCacahhkka.........",  // 40
  ".....aNna..aHHhacaCahhhka.........",  // 41
  ".....aNna..aHHhaCaaahhhka.........",  // 42
  ".....aNna.ahHHaaCahHHhhka.........",  // 43
  ".....aNna.aHHhaaOahHHhkka.........",  // 44
  "....aaaaaaaHHhaaaahHHhkka.........",  // 45
  "....ammddaaHHhahkkhHhakka.........",  // 46
  "....aaaaaaaHhhahkkhHhakka.........",  // 47
  "...aGGaGGGaHhhakkkhhhakka.........",  // 48
  "..aaYYaGGagahhakkkhhkakkka........",  // 49
  ".aYaYGaGgaggakakkkhhkakkka........",  // 50
  "..aaGGaGgagakkakkkhhkakkka........",  // 51
  "...aggaGgGaaaaaaaaaaaaaaaa........",  // 52
  "....aGGgGa.annNNa.annNNNNa........",  // 53
  ".....aGga..anNNNa.anNNNNNa........",  // 54
  ".....aaaa..aaaaaa.aaaaaaaa........",  // 55
];

const F1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSSa............",  // 9
  "............aTTTSSSSSa............",  // 10
  "............aQQQSssssa............",  // 11
  "............aqQqSasasa............",  // 12
  "............aqqsSTSssa............",  // 13
  "..........aaaqSSTTSSsa............",  // 14
  ".........aHHhaSSSSsssa............",  // 15
  ".........aHhkaSsssssa.............",  // 16
  ".........ahkkkassssaaaa...........",  // 17
  ".........ahhhhhaaaahhhha..........",  // 18
  "........ahHHHHhhahhaHHHhaa........",  // 19
  ".......aHHHHHhhhahhaHhhhkka.......",  // 20
  "......aaHHHhhkkkhaahhkkkkka.......",  // 21
  "......ahaahkkkkkhhhhhkkkaaa.......",  // 22
  "......aHHhaaaaaaaaaaaaaaHhka......",  // 23
  "......aHHhkakkkkkkakkkaHHhka......",  // 24
  "......aHHhkaHHHHhaakhkaHhhka......",  // 25
  "......aHhhkaHHHHaYGakkaHhhka......",  // 26
  "......aHhkkaHHHhaGgakkahhkka......",  // 27
  "....aaHHhkkahHhhhaakhkahhkkka.....",  // 28
  "....aHHhhkkaHhhhahkkkkakkkkka.....",  // 29
  "....akkkkkkahkkkahhkkkaaaaaaaa....",  // 30
  "....aaaaaaaahkkkahhkkkkaSSaNCa....",  // 31
  "....aTTSsa.aaaaaaaaaaaaaSsaNCa....",  // 32
  "....aSsssa.aOCcCOOCCcCcaaaanCa....",  // 33
  "....aaaaaa.aaaaaaaaaaaaaannGCa....",  // 34
  ".....aNNa..akkkaCaCakkkaannnca....",  // 35
  ".....aNNa..aHHHaCacakkkaannnca....",  // 36
  ".....aNNa..aHHHacaCahhhkaaaaaa....",  // 37
  ".....aNNa..aHHHaCaCaHhkka.........",  // 38
  ".....aNNa..aHHhaaCahHhkka.........",  // 39
  ".....aNna..aHHaCacahhhkka.........",  // 40
  ".....aNna..aHHacaCahhhhka.........",  // 41
  ".....aNna..aHHaCaaahhhhka.........",  // 42
  ".....aNna.ahHHaCakhHHhhka.........",  // 43
  ".....aNna.aHHhaOakhHHhkka.........",  // 44
  "....aaaaaaaHHhaaakhHHhkka.........",  // 45
  "....ammddaaHHhahkkhHhakka.........",  // 46
  "....aaaaaaaHhhahkkhHhakka.........",  // 47
  "...aGGaGGGaHhhakkkhhhakka.........",  // 48
  "..aaYYaGGagahhakkkhhkakkka........",  // 49
  ".aYaYGaGgaggakakkkhhkakkka........",  // 50
  "..aaGGaGgagakkakkkhhkakkka........",  // 51
  "...aggaGgGaaaaaaaaaaaaaaaa........",  // 52
  "....aGGgGa.annNNa.annNNNNa........",  // 53
  ".....aGga..anNNNa.anNNNNNa........",  // 54
  ".....aaaa..aaaaaa.aaaaaaaa........",  // 55
];

const F2 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..............aaaaaa..............",  // 6
  ".............aTTTSSSa.............",  // 7
  "............aTTTTSSSSa............",  // 8
  "............aTTTSSSSSa............",  // 9
  "............aQQQSssssa............",  // 10
  "............aqQqSasasa............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTSSsa............",  // 13
  ".........aHHhaSSSSsssa............",  // 14
  ".........aHhkaSsssssa.............",  // 15
  ".........ahkkkassssaaaa...........",  // 16
  ".........ahhhhhaaaahhhha..........",  // 17
  "........ahHHHHhhahhaHHHhaa........",  // 18
  ".......aHHHHHhhhahhaHhhhkka.......",  // 19
  "......aaHHHhhkkkhaahhkkkkka.......",  // 20
  "......ahaahkkkkkhhhhhkkkaaa.......",  // 21
  "......aHHhaaaaaaaaaaaaaaHhka......",  // 22
  "......aHHhkakkkkkkakkkaHHhka......",  // 23
  "......aHHhkaHHHHhaakhkaHhhka......",  // 24
  "......aHhhkaHHHHaYGakkaHhhka......",  // 25
  "......aHhkkaHHHhaGgakkahhkka......",  // 26
  "....aaHHhkkahHhhhaakhkahhkkka.....",  // 27
  "....aHHhhkkaHhhhahkkkkakkkkka.....",  // 28
  "....akkkkkkahkkkahhkkkaaaaaaaa....",  // 29
  "....aaaaaaaahkkkahhkkkkaSSaNCa....",  // 30
  "....aTTSsa.ahhhhhhhhhhhaSsaNCa....",  // 31
  "....aSsssa.aaaaaaaaaaaaaaaanCa....",  // 32
  "....aaaaaa.aOCcCOOCCcCcaannGCa....",  // 33
  ".....aNNa..aaaaaaaaaaaaaannnca....",  // 34
  ".....aNNa..akkkaCaCakkkaannnca....",  // 35
  ".....aNNa..aHHHaCacakkkaaaaaaa....",  // 36
  ".....aNNa..aHHHacaCahhhka.........",  // 37
  ".....aNNa..aHHHaCaCaHhkka.........",  // 38
  ".....aNNa..aHHhaaCahHhkka.........",  // 39
  ".....aNna..aHHaCacahhhkka.........",  // 40
  ".....aNna..aHHacaCahhhhka.........",  // 41
  ".....aNna..aHHaCaaahhhhka.........",  // 42
  ".....aNna.ahHHaCakhHHhhka.........",  // 43
  ".....aNna.aHHhaOakhHHhkka.........",  // 44
  "....aaaaaaaHHhaaakhHHhkka.........",  // 45
  "....ammddaaHHhahkkhHhakka.........",  // 46
  "....aaaaaaaHhhahkkhHhakka.........",  // 47
  "...aGGaGGGaHhhakkkhhhakka.........",  // 48
  "..aaYYaGGagahhakkkhhkakkka........",  // 49
  ".aYaYGaGgaggakakkkhhkakkka........",  // 50
  "..aaGGaGgagakkakkkhhkakkka........",  // 51
  "...aggaGgGaaaaaaaaaaaaaaaa........",  // 52
  "....aGGgGa.annNNa.annNNNNa........",  // 53
  ".....aGga..anNNNa.anNNNNNa........",  // 54
  ".....aaaa..aaaaaa.aaaaaaaa........",  // 55
];

const F3 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..............aaaaaa..............",  // 6
  ".............aTTTSSSa.............",  // 7
  "............aTTTTSSSSa............",  // 8
  "............aTTTSSSSSa............",  // 9
  "............aQQQSssssa............",  // 10
  "............aqQqSasasa............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTSSsa............",  // 13
  ".........aHHhaSSSSsssa............",  // 14
  ".........aHhkaSsssssa.............",  // 15
  ".........ahkkkassssaaaa...........",  // 16
  ".........ahhhhhaaaahhhha..........",  // 17
  "........ahHHHHhhahhaHHHhaa........",  // 18
  ".......aHHHHHhhhahhaHhhhkka.......",  // 19
  "......aaHHHhhkkkhaahhkkkkka.......",  // 20
  "......ahaahkkkkkhhhhhkkkaaa.......",  // 21
  "......aHHhaaaaaaaaaaaaaaHhka......",  // 22
  "......aHHhkakkkkkkakkkaHHhka......",  // 23
  "......aHHhkaHHHHhaakhkaHhhka......",  // 24
  "......aHhhkaHHHHaYGakkaHhhka......",  // 25
  "......aHhkkaHHHhaGgakkahhkka......",  // 26
  "....aaHHhkkahHhhhaakhkahhkkka.....",  // 27
  "....aHHhhkkaHhhhahkkkkakkkkka.....",  // 28
  "....akkkkkkahkkkahhkkkaaaaaaaa....",  // 29
  "....aaaaaaaahkkkahhkkkkaSSaNCa....",  // 30
  "....aTTSsa.ahhhhhhhhhhhaSsaNCa....",  // 31
  "....aSsssa.aaaaaaaaaaaaaaaanCa....",  // 32
  "....aaaaaa.aOCcCOOCCcCcaannGCa....",  // 33
  ".....aNNa..aaaaaaaaaaaaaannnca....",  // 34
  ".....aNNa..akkkaCaCakkkaannnca....",  // 35
  ".....aNNa..aHHHaCacakkkaaaaaaa....",  // 36
  ".....aNNa..aHHHacaCahhhka.........",  // 37
  ".....aNNa..aHHHaCaCaHhkka.........",  // 38
  ".....aNNa..aHHhaCaCaHhkka.........",  // 39
  ".....aNna..aHHhaCacahhkka.........",  // 40
  ".....aNna..aHHhacaCahhhka.........",  // 41
  ".....aNna..aHHhaCaaahhhka.........",  // 42
  ".....aNna.ahHHaaCahHHhhka.........",  // 43
  ".....aNna.aHHhaaOahHHhkka.........",  // 44
  "....aaaaaaaHHhaaaahHHhkka.........",  // 45
  "....ammddaaHHhahkkhHhakka.........",  // 46
  "....aaaaaaaHhhahkkhHhakka.........",  // 47
  "...aGGaGGGaHhhakkkhhhakka.........",  // 48
  "..aaYYaGGagahhakkkhhkakkka........",  // 49
  ".aYaYGaGgaggakakkkhhkakkka........",  // 50
  "..aaGGaGgagakkakkkhhkakkka........",  // 51
  "...aggaGgGaaaaaaaaaaaaaaaa........",  // 52
  "....aGGgGa.annNNa.annNNNNa........",  // 53
  ".....aGga..anNNNa.anNNNNNa........",  // 54
  ".....aaaa..aaaaaa.aaaaaaaa........",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
