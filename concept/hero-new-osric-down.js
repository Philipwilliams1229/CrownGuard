// Hero style round 22, step A2 (art/briefs/hero-style.md, "# Round 22"; art/HERO-DIRECTION.md): Brother Osric walking
// TOWARD US (down the screen) as the picked three-quarter figure (concept/hero-new-osric-eyes.js, frame 0).
// Upper body = the pick's frame 0 pixel for pixel, 1 px lower on the two contact frames (0 and 4) than on the rest. The
// mace arm (forearm, fist, haft, head) is one piece that swings 1 px (forward = the forearm foreshortened 1 px higher);
// the mace is carried 1-3 px off the ground (it rests on it in the idle). The book arm swings opposite: forward, the book
// drops 1 px and the cuff lengthens over it. The rope tassel swings (the pick's own frame-1 tassel on frames 2, 3, 6, 7).
// Below row 48 the habit is hand-built per foot: each foot stays in its own column (screen-left x 10-16, screen-right
// x 18-26); a stepping foot comes up under a hem lifted 2 rows (smaller), comes down, lands bigger and nearer, then
// passes back under a hem dropped 1 row. The robe never splits: one hem line with a step where the sides differ.
// Frames: 0 left foot lands / right pushes off, 1-2 right knee up, 3 right comes down, 4 right lands / left pushes off,
// 5-6 left knee up, 7 left comes down. Written by scratchpad/osric_down/gen.mjs.

export const NAME = "Brother Osric, new direction, walking toward us";
export const NOTE = "The picked idle's upper body with a 1 px bob; the mace and the book swing 1 px against each other; the habit's hem swings and one sandal shows after the other.";

export const LEGEND = {
  // the one line: very dark navy (also the lashes)
  a: "#050824",
  // the habit's brown wool: dark, body, light
  k: "#573b33", h: "#8a654e", H: "#b08c6b",
  // skin: dark, body, light
  s: "#80564a", S: "#b78468", T: "#d3a785",
  // the ring of hair: dark, body
  q: "#4f463f", Q: "#84766a",
  // the rope belt and the book's pages (cream): dark, body, light (O is also the eyes' glint)
  c: "#7d7666", C: "#b1a992", O: "#c9c2ab",
  // gold (mace head, the chest clasp, the book clasp): dark, body, one glint
  g: "#9c7426", G: "#d8ac40", Y: "#f1dc8c",
  // steel (the mace's collar): dark, mid
  d: "#4d5e79", m: "#8592a5",
  // leather and wood (haft, book, sandals): dark, body
  n: "#4b434b", N: "#936e57",
  // the face: iris (his brown eyes), the mouth (muted rose)
  i: "#5e3516", r: "#a4544f",
};

const W0 = [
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
  "............aQQQSaaSaa............",  // 11
  "............aqQqSOisia............",  // 12
  "............aqqsSTSssa............",  // 13
  "..........aaaqSSTTrrsa............",  // 14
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
  "....aaHHhkkaHHHhaGgakkahhkka......",  // 27
  "....aHHhhkkahHhhhaakhkahhkkka.....",  // 28
  "....akkkkkkaHhhhahkkkkakkkkka.....",  // 29
  "....aaaaaaaahkkkahhkkkakkkkka.....",  // 30
  "....aTTSsa.ahkkkahhkkkkaaaaaaa....",  // 31
  "....aSsssa.aaaaaaaaaaaaaSSaNCa....",  // 32
  "....aaaaaa.aOCcCOOCCcCcaSsaNCa....",  // 33
  ".....aNNa..aaaaaaaaaaaaaaaanCa....",  // 34
  ".....aNNa..akkkaCaCakkkaannGCa....",  // 35
  ".....aNNa..aHHHaCacakkkaannnca....",  // 36
  ".....aNNa..aHHHacaCahhhkannnca....",  // 37
  ".....aNNa..aHHHaCaCaHhkkaaaaaa....",  // 38
  ".....aNna..aHHhaCaCaHhkka.........",  // 39
  ".....aNna..aHHhaCacahhkka.........",  // 40
  ".....aNna..aHHhacaCahhhka.........",  // 41
  ".....aNna.aaHHhaCaaahhhka.........",  // 42
  ".....aNna.ahHHaaCahHHhhka.........",  // 43
  "....aaaaaaaHHhaaOahHHhkka.........",  // 44
  "....ammddaaHHhaaaahHHhkka.........",  // 45
  "....aaaaaaaHHhahkkhHhakka.........",  // 46
  "...aGGaGGGaHhhahkkhHhakka.........",  // 47
  "..aaYYaGGagHhhakkkhhhakka.........",  // 48
  ".aYaYGaGgagHhhakkkhhkakkka........",  // 49
  "..aaGGaGgagHhhakkkhhkakkka........",  // 50
  "...aggaGgGaHhhakkkhhkakkka........",  // 51
  "....aGGgGaaaaaaaaahhkakkka........",  // 52
  ".....aGga.annNNNa.aaaaaaaa........",  // 53
  ".....aaaa.anNNNNa..anNNNa.........",  // 54
  "..........aaaaaaa..aaaaaa.........",  // 55
];

const W1 = [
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
  "............aQQQSaaSaa............",  // 10
  "............aqQqSOisia............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTrrsa............",  // 13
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
  "....aaHHhkkaHHHhaGgakkahhkka......",  // 26
  "....aHHhhkkahHhhhaakhkahhkkka.....",  // 27
  "....akkkkkkaHhhhahkkkkakkkkka.....",  // 28
  "....aaaaaaaahkkkahhkkkakkkkka.....",  // 29
  "....aTTSsa.ahkkkahhkkkkaaaaaaa....",  // 30
  "....aSsssa.aaaaaaaaaaaaaSSaNCa....",  // 31
  "....aaaaaa.aOCcCOOCCcCcaSsaNCa....",  // 32
  ".....aNNa..aaaaaaaaaaaaaaaanCa....",  // 33
  ".....aNNa..akkkaCaCakkkaannGCa....",  // 34
  ".....aNNa..aHHHaCacakkkaannnca....",  // 35
  ".....aNNa..aHHHacaCahhhkannnca....",  // 36
  ".....aNNa..aHHHaCaCaHhkkaaaaaa....",  // 37
  ".....aNna..aHHhaCaCaHhkka.........",  // 38
  ".....aNna..aHHhaCacahhkka.........",  // 39
  ".....aNna..aHHhacaCahhhka.........",  // 40
  ".....aNna.aaHHhaCaaahhhka.........",  // 41
  ".....aNna.ahHHaaCahHHhhka.........",  // 42
  "....aaaaaaaHHhaaOahHHhkka.........",  // 43
  "....ammddaaHHhaaaahHHhkka.........",  // 44
  "....aaaaaaaHHhahkkhHhakka.........",  // 45
  "...aGGaGGGaHhhahkkhHhakka.........",  // 46
  "..aaYYaGGagHhhakkkhhhakka.........",  // 47
  ".aYaYGaGgagahhakkkhhkakkka........",  // 48
  "..aaGGaGgagHhhakkkhhkakkka........",  // 49
  "...aggaGgGaHhhakkkaaaaaaaa........",  // 50
  "....aGGgGaaHhhakkk.anNNNa.........",  // 51
  ".....aGga.aaaaaaaa.anNNNa.........",  // 52
  ".....aaaa..annNNa..aaaaaa.........",  // 53
  "...........anNNNa.................",  // 54
  "...........aaaaaa.................",  // 55
];

const W2 = [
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
  "............aQQQSaaSaa............",  // 10
  "............aqQqSOisia............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTrrsa............",  // 13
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
  "....aaHHhkkaHHHhaGgakkahhkka......",  // 26
  "....aHHhhkkahHhhhaakhkahhkkka.....",  // 27
  "....akkkkkkaHhhhahkkkkakkkkka.....",  // 28
  "....aaaaaaaahkkkahhkkkakkkkka.....",  // 29
  "....aTTSsa.ahkkkahhkkkkaaaaaaa....",  // 30
  "....aSsssa.aaaaaaaaaaaaaSSaNCa....",  // 31
  "....aaaaaa.aOCcCOOCCcCcaSsaNCa....",  // 32
  ".....aNNa..aaaaaaaaaaaaaaaanCa....",  // 33
  ".....aNNa..akkkaCaCakkkaannGCa....",  // 34
  ".....aNNa..aHHHaCacakkkaannnca....",  // 35
  ".....aNNa..aHHHacaCahhhkannnca....",  // 36
  ".....aNNa..aHHHaCaCaHhkkaaaaaa....",  // 37
  ".....aNna..aHHhaaCahHhkka.........",  // 38
  ".....aNna..aHHaCacahhhkka.........",  // 39
  ".....aNna..aHHacaCahhhhka.........",  // 40
  ".....aNna.aaHHaCaaahhhhka.........",  // 41
  ".....aNna.ahHHaCakhHHhhka.........",  // 42
  "....aaaaaaaHHhaOakhHHhkka.........",  // 43
  "....ammddaaHHhaaaahHHhkka.........",  // 44
  "....aaaaaaaHHhahkkhHhakka.........",  // 45
  "...aGGaGGGaHhhahkkhHhakka.........",  // 46
  "..aaYYaGGagHhhakkkhhhakka.........",  // 47
  ".aYaYGaGgagahhakkkhhkakkka........",  // 48
  "..aaGGaGgagHhhakkkhhkakkka........",  // 49
  "...aggaGgGaHhhakkkaaaaaaaa........",  // 50
  "....aGGgGaaHhhakkk.anNNNa.........",  // 51
  ".....aGga.aaaaaaaa.anNNNa.........",  // 52
  ".....aaaa..annNNa..aaaaaa.........",  // 53
  "...........anNNNa.................",  // 54
  "...........aaaaaa.................",  // 55
];

const W3 = [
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
  "............aQQQSaaSaa............",  // 10
  "............aqQqSOisia............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTrrsa............",  // 13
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
  "....aaHHhkkaHHHHaYGakkaHhhka......",  // 25
  "....aHHhhkkaHHHhaGgakkahhkka......",  // 26
  "....akkkkkkahHhhhaakhkahhkkka.....",  // 27
  "....aaaaaaaaHhhhahkkkkakkkkka.....",  // 28
  "....aTTSsa.ahkkkahhkkkaaaaaaaa....",  // 29
  "....aSsssa.ahkkkahhkkkkaSSaNCa....",  // 30
  "....aaaaaa.aaaaaaaaaaaaaSsaNCa....",  // 31
  ".....aNNa..aOCcCOOCCcCcaaaanCa....",  // 32
  ".....aNNa..aaaaaaaaaaaaaannGCa....",  // 33
  ".....aNNa..akkkaCaCakkkaannnca....",  // 34
  ".....aNNa..aHHHaCacakkkaannnca....",  // 35
  ".....aNNa..aHHHacaCahhhkaaaaaa....",  // 36
  ".....aNna..aHHHaCaCaHhkka.........",  // 37
  ".....aNna..aHHhaaCahHhkka.........",  // 38
  ".....aNna..aHHaCacahhhkka.........",  // 39
  ".....aNna.aaHHacaCahhhhka.........",  // 40
  ".....aNna.aaHHaCaaahhhhka.........",  // 41
  "....aaaaaaahHHaCakhHHhhka.........",  // 42
  "....ammddaaHHhaOakhHHhkka.........",  // 43
  "....aaaaaaaHHhaaaahHHhkka.........",  // 44
  "...aGGaGGGaHHhahkkhHhakka.........",  // 45
  "..aaYYaGGagHhhahkkhHhakka.........",  // 46
  ".aYaYGaGgagHhhakkkhhhakka.........",  // 47
  "..aaGGaGgagahhakkkhhkakkka........",  // 48
  "...aggaGgGaHhhakkkhhkakkka........",  // 49
  "....aGGgGaaHhhakkkhhkakkka........",  // 50
  ".....aGga.aHhhakkkaaaaaaaa........",  // 51
  ".....aaaa.aHhhakkkannNNNNa........",  // 52
  "..........aaaaaaaaanNNNNNa........",  // 53
  "............anNNa.aaaaaaaa........",  // 54
  "............aaaaa.................",  // 55
];

const W4 = [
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
  "............aQQQSaaSaa............",  // 11
  "............aqQqSOisia............",  // 12
  "............aqqsSTSssa............",  // 13
  "..........aaaqSSTTrrsa............",  // 14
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
  "....aaHHhkkaHHHHaYGakkaHhhka......",  // 26
  "....aHHhhkkaHHHhaGgakkahhkka......",  // 27
  "....akkkkkkahHhhhaakhkahhkkka.....",  // 28
  "....aaaaaaaaHhhhahkkkkakkkkka.....",  // 29
  "....aTTSsa.ahkkkahhkkkaaaaaaaa....",  // 30
  "....aSsssa.ahkkkahhkkkkaSSaNCa....",  // 31
  "....aaaaaa.aaaaaaaaaaaaaSsaNCa....",  // 32
  ".....aNNa..aOCcCOOCCcCcaaaanCa....",  // 33
  ".....aNNa..aaaaaaaaaaaaaannGCa....",  // 34
  ".....aNNa..akkkaCaCakkkaannnca....",  // 35
  ".....aNNa..aHHHaCacakkkaannnca....",  // 36
  ".....aNNa..aHHHacaCahhhkaaaaaa....",  // 37
  ".....aNna..aHHHaCaCaHhkka.........",  // 38
  ".....aNna..aHHhaCaCaHhkka.........",  // 39
  ".....aNna..aHHhaCacahhkka.........",  // 40
  ".....aNna.aaHHhacaCahhhka.........",  // 41
  ".....aNna.aaHHhaCaaahhhka.........",  // 42
  "....aaaaaaahHHaaCahHHhhka.........",  // 43
  "....ammddaaHHhaaOahHHhkka.........",  // 44
  "....aaaaaaaHHhaaaahHHhkka.........",  // 45
  "...aGGaGGGaHHhahkkhHhakka.........",  // 46
  "..aaYYaGGagHhhahkkhHhakka.........",  // 47
  ".aYaYGaGgagHhhakkkhhhakka.........",  // 48
  "..aaGGaGgagHhhakkkhhkakkka........",  // 49
  "...aggaGgGaHhhakkkhhkakkka........",  // 50
  "....aGGgGaaHhhakkkhhkakkka........",  // 51
  ".....aGga.aHhhakkkaaaaaaaa........",  // 52
  ".....aaaa.aaaaaaaaannNNNNNa.......",  // 53
  "............anNNa.anNNNNNNa.......",  // 54
  "............aaaaa.aaaaaaaaa.......",  // 55
];

const W5 = [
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
  "............aQQQSaaSaa............",  // 10
  "............aqQqSOisia............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTrrsa............",  // 13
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
  "....aaHHhkkaHHHHaYGakkaHhhka......",  // 25
  "....aHHhhkkaHHHhaGgakkahhkka......",  // 26
  "....akkkkkkahHhhhaakhkahhkkka.....",  // 27
  "....aaaaaaaaHhhhahkkkkakkkkka.....",  // 28
  "....aTTSsa.ahkkkahhkkkaaaaaaaa....",  // 29
  "....aSsssa.ahkkkahhkkkkaSSaNCa....",  // 30
  "....aaaaaa.aaaaaaaaaaaaaSsaNCa....",  // 31
  ".....aNNa..aOCcCOOCCcCcaaaanCa....",  // 32
  ".....aNNa..aaaaaaaaaaaaaannGCa....",  // 33
  ".....aNNa..akkkaCaCakkkaannnca....",  // 34
  ".....aNNa..aHHHaCacakkkaannnca....",  // 35
  ".....aNNa..aHHHacaCahhhkaaaaaa....",  // 36
  ".....aNna..aHHHaCaCaHhkka.........",  // 37
  ".....aNna..aHHhaCaCaHhkka.........",  // 38
  ".....aNna..aHHhaCacahhkka.........",  // 39
  ".....aNna.aaHHhacaCahhhka.........",  // 40
  ".....aNna.aaHHhaCaaahhhka.........",  // 41
  "....aaaaaaahHHaaCahHHhhka.........",  // 42
  "....ammddaaHHhaaOahHHhkka.........",  // 43
  "....aaaaaaaHHhaaaahHHhkka.........",  // 44
  "...aGGaGGGaHHhahkkhHhakka.........",  // 45
  "..aaYYaGGagHhhahkkhHhakka.........",  // 46
  ".aYaYGaGgagHhhakkkhhhakka.........",  // 47
  "..aaGGaGgagahhakkkhhkakkka........",  // 48
  "...aggaGgGaHhhakkkhhkakkka........",  // 49
  "....aGGgGaaaaaaaaahhkakkka........",  // 50
  ".....aGga...anNNa.hhkakkka........",  // 51
  ".....aaaa...anNNa.aaaaaaaa........",  // 52
  "............aaaaa.annNNNNa........",  // 53
  "..................anNNNNNa........",  // 54
  "..................aaaaaaaa........",  // 55
];

const W6 = [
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
  "............aQQQSaaSaa............",  // 10
  "............aqQqSOisia............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTrrsa............",  // 13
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
  "....aaHHhkkaHHHhaGgakkahhkka......",  // 26
  "....aHHhhkkahHhhhaakhkahhkkka.....",  // 27
  "....akkkkkkaHhhhahkkkkakkkkka.....",  // 28
  "....aaaaaaaahkkkahhkkkakkkkka.....",  // 29
  "....aTTSsa.ahkkkahhkkkkaaaaaaa....",  // 30
  "....aSsssa.aaaaaaaaaaaaaSSaNCa....",  // 31
  "....aaaaaa.aOCcCOOCCcCcaSsaNCa....",  // 32
  ".....aNNa..aaaaaaaaaaaaaaaanCa....",  // 33
  ".....aNNa..akkkaCaCakkkaannGCa....",  // 34
  ".....aNNa..aHHHaCacakkkaannnca....",  // 35
  ".....aNNa..aHHHacaCahhhkannnca....",  // 36
  ".....aNNa..aHHHaCaCaHhkkaaaaaa....",  // 37
  ".....aNna..aHHhaaCahHhkka.........",  // 38
  ".....aNna..aHHaCacahhhkka.........",  // 39
  ".....aNna..aHHacaCahhhhka.........",  // 40
  ".....aNna.aaHHaCaaahhhhka.........",  // 41
  ".....aNna.ahHHaCakhHHhhka.........",  // 42
  "....aaaaaaaHHhaOakhHHhkka.........",  // 43
  "....ammddaaHHhaaaahHHhkka.........",  // 44
  "....aaaaaaaHHhahkkhHhakka.........",  // 45
  "...aGGaGGGaHhhahkkhHhakka.........",  // 46
  "..aaYYaGGagHhhakkkhhhakka.........",  // 47
  ".aYaYGaGgagahhakkkhhkakkka........",  // 48
  "..aaGGaGgagHhhakkkhhkakkka........",  // 49
  "...aggaGgGaaaaaaaahhkakkka........",  // 50
  "....aGGgGa..anNNa.hhkakkka........",  // 51
  ".....aGga...anNNa.aaaaaaaa........",  // 52
  ".....aaaa...aaaaa.annNNNNa........",  // 53
  "..................anNNNNNa........",  // 54
  "..................aaaaaaaa........",  // 55
];

const W7 = [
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
  "............aQQQSaaSaa............",  // 10
  "............aqQqSOisia............",  // 11
  "............aqqsSTSssa............",  // 12
  "..........aaaqSSTTrrsa............",  // 13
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
  "....aaHHhkkaHHHhaGgakkahhkka......",  // 26
  "....aHHhhkkahHhhhaakhkahhkkka.....",  // 27
  "....akkkkkkaHhhhahkkkkakkkkka.....",  // 28
  "....aaaaaaaahkkkahhkkkakkkkka.....",  // 29
  "....aTTSsa.ahkkkahhkkkkaaaaaaa....",  // 30
  "....aSsssa.aaaaaaaaaaaaaSSaNCa....",  // 31
  "....aaaaaa.aOCcCOOCCcCcaSsaNCa....",  // 32
  ".....aNNa..aaaaaaaaaaaaaaaanCa....",  // 33
  ".....aNNa..akkkaCaCakkkaannGCa....",  // 34
  ".....aNNa..aHHHaCacakkkaannnca....",  // 35
  ".....aNNa..aHHHacaCahhhkannnca....",  // 36
  ".....aNNa..aHHHaCaCaHhkkaaaaaa....",  // 37
  ".....aNna..aHHhaaCahHhkka.........",  // 38
  ".....aNna..aHHaCacahhhkka.........",  // 39
  ".....aNna..aHHacaCahhhhka.........",  // 40
  ".....aNna.aaHHaCaaahhhhka.........",  // 41
  ".....aNna.ahHHaCakhHHhhka.........",  // 42
  "....aaaaaaaHHhaOakhHHhkka.........",  // 43
  "....ammddaaHHhaaaahHHhkka.........",  // 44
  "....aaaaaaaHHhahkkhHhakka.........",  // 45
  "...aGGaGGGaHhhahkkhHhakka.........",  // 46
  "..aaYYaGGagHhhakkkhhhakka.........",  // 47
  ".aYaYGaGgagahhakkkhhkakkka........",  // 48
  "..aaGGaGgagHhhakkkhhkakkka........",  // 49
  "...aggaGgGaHhhakkkhhkakkka........",  // 50
  "....aGGgGaaaaaaaaahhkakkka........",  // 51
  ".....aGga..annNNa.hhkakkka........",  // 52
  ".....aaaa..anNNNa.aaaaaaaa........",  // 53
  "...........aaaaaa..anNNNa.........",  // 54
  "...................aaaaaa.........",  // 55
];

export const CLIPS = {
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
// hero-style-render.mjs reads CLIPS.idle for its size and its 2x / 1x rows on grass: the same walk.
CLIPS.idle = CLIPS.walk;
