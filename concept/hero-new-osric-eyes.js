// Hero style round 18 (art/briefs/hero-style.md, "# Round 18"; art/HERO-DIRECTION.md, the eye recipe): Brother Osric
// with eyes that are more than dots. A copy of concept/hero-new-osric-2.js (take 2, the plain gold clasp, no cross) with
// ONLY face pixels changed (x 16-20, the lash, eye and mouth rows of each frame): each eye is a 2-px navy lash over a
// cream glint and a brown iris, both looking screen-right (the way he is turned); a 2-px muted rose mouth under the
// nose. Idle: take 2's four frames at the same 350 ms pace, plus a fifth, frame 0 with the eyes closed to the lash
// line one row down. Written by scratchpad/new-osric-2/eyes.mjs.

export const NAME = "Brother Osric, new direction, the eye recipe";
export const NOTE = "Take 2 with the eye recipe: a navy lash over a cream glint and a brown iris in each eye, a muted rose mouth, a blink frame. Nothing outside the face changed; the head is the same size.";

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

const F4 = [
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
  "............aqQqSaaSaa............",  // 12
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

export const CLIPS = {
  idle: { ms: 1750, frames: [F0, F1, F2, F3, F4] },
};
