// Hero style round 22, step A2 (art/briefs/hero-style.md, "# Round 22"): Brother Osric TURNED ROUND ON THE SPOT,
// three-quarter from behind (the pick, concept/hero-new-osric-eyes.js, turned 180 degrees: his mace hand, screen-left
// in the pick, is now screen-right and on the FAR side, the book hand near on screen-left). No face: the bald crown,
// the ring of hair round the back of the head, an ear on the near side, the cowl lying on his back, the rope belt
// round the back. The mace stays at its true depth: the robe covers the left end of its head, the rest shows.
// Light upper left, the one navy line, the pick's LEGEND (minus the face letters i, r). 34 x 56 grid.
// CLIPS.stand: 2 frames (a 1 px breath). CLIPS.walk: 8 frames, 800 ms, walking AWAY up the screen: each foot in its
// own column; contact (near heel lands, small and high), far heel rises showing the sole, far foot swings under the
// lifted hem, far heel lands; then the same for the near foot. 1 px bob of everything above the belt (down on the
// contacts), the book and the mace sway 1 px against the legs, the hem swings 1 px. Written by
// scratchpad/osric_bk/gen.mjs.

export const NAME = "Brother Osric, new direction, from behind";
export const NOTE = "Turned round on the spot: three-quarter from behind, standing and walking away. Bald crown and hair ring, cowl on his back, rope belt, book near, mace far at its true depth.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // the habit's brown wool: dark, body, light
  k: "#573b33", h: "#8a654e", H: "#b08c6b",
  // skin (crown of the head, nape, hands, heels): dark, body, light
  s: "#80564a", S: "#b78468", T: "#d3a785",
  // the ring of hair: dark, body
  q: "#4f463f", Q: "#84766a",
  // the rope belt and the book's page edge: dark, body, light
  c: "#7d7666", C: "#b1a992", O: "#c9c2ab",
  // gold (mace head, book clasp): dark, body, one glint
  g: "#9c7426", G: "#d8ac40", Y: "#f1dc8c",
  // steel (the mace's collar): dark, mid
  d: "#4d5e79", m: "#8592a5",
  // leather and wood (haft, book cover, sandal soles): dark, body
  n: "#4b434b", N: "#936e57",
};

const S0 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSsa............",  // 9
  "............aTTSSSSssa............",  // 10
  "............aSQQQQQQqa............",  // 11
  "............asQqQQQqqa............",  // 12
  "............aaqqqqqqqa............",  // 13
  "............asSSSsssaa............",  // 14
  "...........aHasSSsssaha...........",  // 15
  "..........aHHassssssahka..........",  // 16
  ".........aHHHhaaaaaahhhka.........",  // 17
  "........aHHHhhhhhhhhhhhhkka.......",  // 18
  ".......aHHaHHHhhhhhhhhkahhka......",  // 19
  "......aHHHaHHhhhhhhhhkkahhka......",  // 20
  "......aHHhaHaHhhhhhkkahahhka......",  // 21
  "......aHhhaHhaHhhhkkahkahhka......",  // 22
  "......aHhhaHhhaHhhkahkkahkka......",  // 23
  "......ahhkaHHhhahkahhkkahkka......",  // 24
  "......ahhkaHhhhhaahhkkkahkka......",  // 25
  "......ahhkaHhhhhhhhhkkkahkka......",  // 26
  "......ahkkahHhhhhhhhkkkahkka......",  // 27
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 28
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 29
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 30
  "....aaaaSSahhhhhhhkkkkkaaSSssa....",  // 31
  "....aNNaSsahhhhhhkkkkkkaaSsssa....",  // 32
  "....aNnaaaaOCcOCcCcCcccaaaaaaa....",  // 33
  "....aNnnnCaaaaaaaaaaaaaa.aNna.....",  // 34
  "....aNnnGCaHHhhhhhhhhkka.aNna.....",  // 35
  "....annnnCaHHHhhhhhhhkka.aNna.....",  // 36
  "....aaaaaaaHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 43
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkammdda....",  // 46
  "........ahhhhhhhkhhhkhkkaaaaaa....",  // 47
  "........ahhhhhhhkhhhkhkkaGGaGga...",  // 48
  "........ahhhhhhhkhhhkhkkaYGaGGaa..",  // 49
  "........ahhhhhhhkhhhkhkkaYGaGgaga.",  // 50
  "........ahhhhhhhkhhhkhkkaGGaGgaa..",  // 51
  "........aaaaaaaaaaaaaaaaaGgagga...",  // 52
  ".........aSSssa..assssa.aGGgga....",  // 53
  ".........aNNNna..annnna..aGga.....",  // 54
  ".........aaaaaa..aaaaaa..aaaa.....",  // 55
];

const S1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..............aaaaaa..............",  // 6
  ".............aTTTSSSa.............",  // 7
  "............aTTTTSSSsa............",  // 8
  "............aTTSSSSssa............",  // 9
  "............aSQQQQQQqa............",  // 10
  "............asQqQQQqqa............",  // 11
  "............aaqqqqqqqa............",  // 12
  "............asSSSsssaa............",  // 13
  "...........aHasSSsssaha...........",  // 14
  "..........aHHassssssahka..........",  // 15
  ".........aHHHhaaaaaahhhka.........",  // 16
  "........aHHHhhhhhhhhhhhhkka.......",  // 17
  ".......aHHaHHHhhhhhhhhkahhka......",  // 18
  "......aHHHaHHhhhhhhhhkkahhka......",  // 19
  "......aHHhaHaHhhhhhkkahahhka......",  // 20
  "......aHhhaHhaHhhhkkahkahhka......",  // 21
  "......aHhhaHhhaHhhkahkkahkka......",  // 22
  "......ahhkaHHhhahkahhkkahkka......",  // 23
  "......ahhkaHhhhhaahhkkkahkka......",  // 24
  "......ahhkaHhhhhhhhhkkkahkka......",  // 25
  "......ahkkahHhhhhhhhkkkahkka......",  // 26
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 27
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 28
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 29
  "....aaaaSSahhhhhhhkkkkka..........",  // 30
  "....aNNaSsahhhhhhkkkkkkaaSSssa....",  // 31
  "....aNnaaaaOCcOCcCcCcccaaSsssa....",  // 32
  "....aNnnnCaaaaaaaaaaaaaaaaaaaa....",  // 33
  "....aNnnGCa..............aNna.....",  // 34
  "....annnnCaHHhhhhhhhhkka.aNna.....",  // 35
  "....aaaaaaaHHHhhhhhhhkka.aNna.....",  // 36
  "..........aHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 43
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkammdda....",  // 46
  "........ahhhhhhhkhhhkhkkaaaaaa....",  // 47
  "........ahhhhhhhkhhhkhkkaGGaGga...",  // 48
  "........ahhhhhhhkhhhkhkkaYGaGGaa..",  // 49
  "........ahhhhhhhkhhhkhkkaYGaGgaga.",  // 50
  "........ahhhhhhhkhhhkhkkaGGaGgaa..",  // 51
  "........aaaaaaaaaaaaaaaaaGgagga...",  // 52
  ".........aSSssa..assssa.aGGgga....",  // 53
  ".........aNNNna..annnna..aGga.....",  // 54
  ".........aaaaaa..aaaaaa..aaaa.....",  // 55
];

const W0 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..................................",  // 7
  "..............aaaaaa..............",  // 8
  ".............aTTTSSSa.............",  // 9
  "............aTTTTSSSsa............",  // 10
  "............aTTSSSSssa............",  // 11
  "............aSQQQQQQqa............",  // 12
  "............asQqQQQqqa............",  // 13
  "............aaqqqqqqqa............",  // 14
  "............asSSSsssaa............",  // 15
  "...........aHasSSsssaha...........",  // 16
  "..........aHHassssssahka..........",  // 17
  ".........aHHHhaaaaaahhhka.........",  // 18
  "........aHHHhhhhhhhhhhhhkka.......",  // 19
  ".......aHHaHHHhhhhhhhhkahhka......",  // 20
  "......aHHHaHHhhhhhhhhkkahhka......",  // 21
  "......aHHhaHaHhhhhhkkahahhka......",  // 22
  "......aHhhaHhaHhhhkkahkahhka......",  // 23
  "......aHhhaHhhaHhhkahkkahkka......",  // 24
  "......ahhkaHHhhahkahhkkahkka......",  // 25
  "......ahhkaHhhhhaahhkkkahkka......",  // 26
  "......ahhkaHhhhhhhhhkkkahkka......",  // 27
  "......ahkkahHhhhhhhhkkkahkka......",  // 28
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 29
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 30
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 31
  "....aaaaSSahhhhhhhkkkkkaaaaaaa....",  // 32
  "....aNNaSsahhhhhhkkkkkka.aNna.....",  // 33
  "....aNnaaaaOCcOCcCcCccca.aNna.....",  // 34
  "....aNnnnCaaaaaaaaaaaaaa.aNna.....",  // 35
  "....aNnnGCaHHHhhhhhhhkka.aNna.....",  // 36
  "....annnnCaHHHhhkhhhhkka.aNna.....",  // 37
  "....aaaaaaaHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 43
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 44
  "........aHHhhhhhkHhhkhkkammdda....",  // 45
  "........ahhhhhhhkHhhkhkkaaaaaa....",  // 46
  "........ahhhhhhhkhhhkhkkaGGaGga...",  // 47
  "........ahhhhhhhkhhhkhkkaYGaGGaa..",  // 48
  "........ahhhhhhhkhhhkhkkaYGaGgaga.",  // 49
  "........ahhhhhhhkhhhkhkkaGGaGgaa..",  // 50
  "........ahhhhhhhkhhhkhkkaGgagga...",  // 51
  "........aaaaaaaaaaaaaaaaaGGgga....",  // 52
  "..........aSSsa..assssa..aGga.....",  // 53
  "..........aaaaa..annnna..aaaa.....",  // 54
  ".................aaaaaa...........",  // 55
];

const W1 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSsa............",  // 9
  "............aTTSSSSssa............",  // 10
  "............aSQQQQQQqa............",  // 11
  "............asQqQQQqqa............",  // 12
  "............aaqqqqqqqa............",  // 13
  "............asSSSsssaa............",  // 14
  "...........aHasSSsssaha...........",  // 15
  "..........aHHassssssahka..........",  // 16
  ".........aHHHhaaaaaahhhka.........",  // 17
  "........aHHHhhhhhhhhhhhhkka.......",  // 18
  ".......aHHaHHHhhhhhhhhkahhka......",  // 19
  "......aHHHaHHhhhhhhhhkkahhka......",  // 20
  "......aHHhaHaHhhhhhkkahahhka......",  // 21
  "......aHhhaHhaHhhhkkahkahhka......",  // 22
  "......aHhhaHhhaHhhkahkkahkka......",  // 23
  "......ahhkaHHhhahkahhkkahkka......",  // 24
  "......ahhkaHhhhhaahhkkkahkka......",  // 25
  "......ahhkaHhhhhhhhhkkkahkka......",  // 26
  "......ahkkahHhhhhhhhkkkahkka......",  // 27
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 28
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 29
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 30
  "....aaaaSSahhhhhhhkkkkkaaaaaaa....",  // 31
  "....aNNaSsahhhhhhkkkkkka.aNna.....",  // 32
  "....aNnaaaaOCcOCcCcCccca.aNna.....",  // 33
  "....aNnnnCaaaaaaaaaaaaaa.aNna.....",  // 34
  "....aNnnGCaHHhhhhhhhhkka.aNna.....",  // 35
  "....annnnCaHHHhhhhhhhkka.aNna.....",  // 36
  "....aaaaaaaHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 43
  ".........aHHhhhhkHhhkhkkammdda....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkaGGaGga...",  // 46
  ".........ahhhhhhhkhhhkhkkaGaGGaa..",  // 47
  ".........ahhhhhhhkhhhkhkkaGaGgaga.",  // 48
  ".........ahhhhhhhkhhhkhkkaGaGgaa..",  // 49
  ".........ahhhhhhhkhhhkhkkagagga...",  // 50
  ".........ahhhhhhhkhhhkhkkaGgga....",  // 51
  ".........aaaaaaaaaaaaaaaaaGga.....",  // 52
  ".........aSSssa..annnna..aaaa.....",  // 53
  ".........aNNNna..annnna...........",  // 54
  ".........aaaaaa...aaaa............",  // 55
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
  "............aTTTTSSSsa............",  // 8
  "............aTTSSSSssa............",  // 9
  "............aSQQQQQQqa............",  // 10
  "............asQqQQQqqa............",  // 11
  "............aaqqqqqqqa............",  // 12
  "............asSSSsssaa............",  // 13
  "...........aHasSSsssaha...........",  // 14
  "..........aHHassssssahka..........",  // 15
  ".........aHHHhaaaaaahhhka.........",  // 16
  "........aHHHhhhhhhhhhhhhkka.......",  // 17
  ".......aHHaHHHhhhhhhhhkahhka......",  // 18
  "......aHHHaHHhhhhhhhhkkahhka......",  // 19
  "......aHHhaHaHhhhhhkkahahhka......",  // 20
  "......aHhhaHhaHhhhkkahkahhka......",  // 21
  "......aHhhaHhhaHhhkahkkahkka......",  // 22
  "......ahhkaHHhhahkahhkkahkka......",  // 23
  "......ahhkaHhhhhaahhkkkahkka......",  // 24
  "......ahhkaHhhhhhhhhkkkahkka......",  // 25
  "......ahkkahHhhhhhhhkkkahkka......",  // 26
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 27
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 28
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 29
  "....aaaaSSahhhhhhhkkkkkaaSsssa....",  // 30
  "....aNNaSsahhhhhhkkkkkkaaaaaaa....",  // 31
  "....aNnaaaaOCcOCcCcCccca.aNna.....",  // 32
  "....aNnnnCaaaaaaaaaaaaaa.aNna.....",  // 33
  "....aNnnGCa..............aNna.....",  // 34
  "....annnnCaHHhhhhhhhhkka.aNna.....",  // 35
  "....aaaaaaaHHHhhhhhhhkka.aNna.....",  // 36
  "..........aHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 43
  ".........aHHhhhhkHhhkhkkammdda....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkaGGaGga...",  // 46
  ".........ahhhhhhhkhhhkhkkaGaGGaa..",  // 47
  ".........ahhhhhhhkhhhkhkkaGaGgaga.",  // 48
  ".........ahhhhhhhkhhhkhkkaGaGgaa..",  // 49
  ".........ahhhhhhhkhhhkhkkagagga...",  // 50
  ".........ahhhhhhhkaaaaaaaaGgga....",  // 51
  ".........aaaaaaaaa.......aGga.....",  // 52
  ".........aSSssa...annna..aaaa.....",  // 53
  ".........aNNNna...aaaaa...........",  // 54
  ".........aaaaaa...................",  // 55
];

const W3 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSsa............",  // 9
  "............aTTSSSSssa............",  // 10
  "............aSQQQQQQqa............",  // 11
  "............asQqQQQqqa............",  // 12
  "............aaqqqqqqqa............",  // 13
  "............asSSSsssaa............",  // 14
  "...........aHasSSsssaha...........",  // 15
  "..........aHHassssssahka..........",  // 16
  ".........aHHHhaaaaaahhhka.........",  // 17
  "........aHHHhhhhhhhhhhhhkka.......",  // 18
  ".......aHHaHHHhhhhhhhhkahhka......",  // 19
  "......aHHHaHHhhhhhhhhkkahhka......",  // 20
  "......aHHhaHaHhhhhhkkahahhka......",  // 21
  "......aHhhaHhaHhhhkkahkahhka......",  // 22
  "......aHhhaHhhaHhhkahkkahkka......",  // 23
  "......ahhkaHHhhahkahhkkahkka......",  // 24
  "......ahhkaHhhhhaahhkkkahkka......",  // 25
  "......ahhkaHhhhhhhhhkkkahkka......",  // 26
  "......ahkkahHhhhhhhhkkkahkka......",  // 27
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 28
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 29
  "....aaaaSSahhhhhhhhkkkkaaaaaaa....",  // 30
  "....aNNaSsahhhhhhhkkkkkaaSsssa....",  // 31
  "....aNnaaaahhhhhhkkkkkkaaaaaaa....",  // 32
  "....aNnnnCaOCcOCcCcCccca.aNna.....",  // 33
  "....aNnnGCaaaaaaaaaaaaaa.aNna.....",  // 34
  "....annnnCaHHhhhhhhhhkka.aNna.....",  // 35
  "....aaaaaaaHHHhhhhhhhkka.aNna.....",  // 36
  "..........aHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 43
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 44
  "........aHHhhhhhkHhhkhkkammdda....",  // 45
  "........ahhhhhhhkHhhkhkkaaaaaa....",  // 46
  "........ahhhhhhhkhhhkhkkaGGaGga...",  // 47
  "........ahhhhhhhkhhhkhkkaYGaGGaa..",  // 48
  "........ahhhhhhhkhhhkhkkaYGaGgaga.",  // 49
  "........ahhhhhhhkhhhkhkkaGGaGgaa..",  // 50
  "........ahhhhhhhkaaaaaaaaGgagga...",  // 51
  "........aaaaaaaaa.......aGGgga....",  // 52
  ".........aSSssa...annna..aGga.....",  // 53
  ".........aNNNna...aaaaa..aaaa.....",  // 54
  ".........aaaaaa...................",  // 55
];

const W4 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..................................",  // 7
  "..............aaaaaa..............",  // 8
  ".............aTTTSSSa.............",  // 9
  "............aTTTTSSSsa............",  // 10
  "............aTTSSSSssa............",  // 11
  "............aSQQQQQQqa............",  // 12
  "............asQqQQQqqa............",  // 13
  "............aaqqqqqqqa............",  // 14
  "............asSSSsssaa............",  // 15
  "...........aHasSSsssaha...........",  // 16
  "..........aHHassssssahka..........",  // 17
  ".........aHHHhaaaaaahhhka.........",  // 18
  "........aHHHhhhhhhhhhhhhkka.......",  // 19
  ".......aHHaHHHhhhhhhhhkahhka......",  // 20
  "......aHHHaHHhhhhhhhhkkahhka......",  // 21
  "......aHHhaHaHhhhhhkkahahhka......",  // 22
  "......aHhhaHhaHhhhkkahkahhka......",  // 23
  "......aHhhaHhhaHhhkahkkahkka......",  // 24
  "......ahhkaHHhhahkahhkkahkka......",  // 25
  "......ahhkaHhhhhaahhkkkahkka......",  // 26
  "......ahhkaHhhhhhhhhkkkahkka......",  // 27
  "......ahkkahHhhhhhhhkkkahkka......",  // 28
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 29
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 30
  "....aaaaSSahhhhhhhhkkkkaaaaaaa....",  // 31
  "....aNNaSsahhhhhhhkkkkkaaSsssa....",  // 32
  "....aNnaaaahhhhhhkkkkkkaaaaaaa....",  // 33
  "....aNnnnCaOCcOCcCcCccca.aNna.....",  // 34
  "....aNnnGCaaaaaaaaaaaaaa.aNna.....",  // 35
  "....annnnCaHHHhhhhhhhkka.aNna.....",  // 36
  "....aaaaaaaHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 43
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkammdda....",  // 46
  "........ahhhhhhhkhhhkhkkaaaaaa....",  // 47
  "........ahhhhhhhkhhhkhkkaGGaGga...",  // 48
  "........ahhhhhhhkhhhkhkkaYGaGGaa..",  // 49
  "........ahhhhhhhkhhhkhkkaYGaGgaga.",  // 50
  "........ahhhhhhhkhhhkhkkaGGaGgaa..",  // 51
  "........aaaaaaaaaaaaaaaaaGgagga...",  // 52
  ".........aSSssa...asssa.aGGgga....",  // 53
  ".........aNNNna...aaaaa..aGga.....",  // 54
  ".........aaaaaa..........aaaa.....",  // 55
];

const W5 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSsa............",  // 9
  "............aTTSSSSssa............",  // 10
  "............aSQQQQQQqa............",  // 11
  "............asQqQQQqqa............",  // 12
  "............aaqqqqqqqa............",  // 13
  "............asSSSsssaa............",  // 14
  "...........aHasSSsssaha...........",  // 15
  "..........aHHassssssahka..........",  // 16
  ".........aHHHhaaaaaahhhka.........",  // 17
  "........aHHHhhhhhhhhhhhhkka.......",  // 18
  ".......aHHaHHHhhhhhhhhkahhka......",  // 19
  "......aHHHaHHhhhhhhhhkkahhka......",  // 20
  "......aHHhaHaHhhhhhkkahahhka......",  // 21
  "......aHhhaHhaHhhhkkahkahhka......",  // 22
  "......aHhhaHhhaHhhkahkkahkka......",  // 23
  "......ahhkaHHhhahkahhkkahkka......",  // 24
  "......ahhkaHhhhhaahhkkkahkka......",  // 25
  "......ahhkaHhhhhhhhhkkkahkka......",  // 26
  "......ahkkahHhhhhhhhkkkahkka......",  // 27
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 28
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 29
  "....aaaaSSahhhhhhhhkkkkaaaaaaa....",  // 30
  "....aNNaSsahhhhhhhkkkkkaaSsssa....",  // 31
  "....aNnaaaahhhhhhkkkkkkaaaaaaa....",  // 32
  "....aNnnnCaOCcOCcCcCccca.aNna.....",  // 33
  "....aNnnGCaaaaaaaaaaaaaa.aNna.....",  // 34
  "....annnnCaHHhhhhhhhhkka.aNna.....",  // 35
  "....aaaaaaaHHHhhhhhhhkka.aNna.....",  // 36
  "..........aHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 43
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 44
  "........aHHhhhhhkHhhkhkkammdda....",  // 45
  "........ahhhhhhhkHhhkhkkaaaaaa....",  // 46
  ".......ahhhhhhhkhhhkhkkaYGGaGga...",  // 47
  ".......ahhhhhhhkhhhkhkkaaYGaGGaa..",  // 48
  ".......ahhhhhhhkhhhkhkkaaYGaGgaga.",  // 49
  ".......ahhhhhhhkhhhkhkkaaGGaGgaa..",  // 50
  ".......ahhhhhhhkhhhkhkkaGGgagga...",  // 51
  ".......aaaaaaaaaaaaaaaaaaGGgga....",  // 52
  ".........aNNNna..assssa..aGga.....",  // 53
  ".........anNnna..annnna..aaaa.....",  // 54
  "..........aaaa...aaaaaa...........",  // 55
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
  "............aTTTTSSSsa............",  // 8
  "............aTTSSSSssa............",  // 9
  "............aSQQQQQQqa............",  // 10
  "............asQqQQQqqa............",  // 11
  "............aaqqqqqqqa............",  // 12
  "............asSSSsssaa............",  // 13
  "...........aHasSSsssaha...........",  // 14
  "..........aHHassssssahka..........",  // 15
  ".........aHHHhaaaaaahhhka.........",  // 16
  "........aHHHhhhhhhhhhhhhkka.......",  // 17
  ".......aHHaHHHhhhhhhhhkahhka......",  // 18
  "......aHHHaHHhhhhhhhhkkahhka......",  // 19
  "......aHHhaHaHhhhhhkkahahhka......",  // 20
  "......aHhhaHhaHhhhkkahkahhka......",  // 21
  "......aHhhaHhhaHhhkahkkahkka......",  // 22
  "......ahhkaHHhhahkahhkkahkka......",  // 23
  "......ahhkaHhhhhaahhkkkahkka......",  // 24
  "......ahhkaHhhhhhhhhkkkahkka......",  // 25
  "......ahkkahHhhhhhhhkkkahkka......",  // 26
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 27
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 28
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 29
  "....aaaaSSahhhhhhhkkkkkaaSsssa....",  // 30
  "....aNNaSsahhhhhhkkkkkkaaaaaaa....",  // 31
  "....aNnaaaaOCcOCcCcCccca.aNna.....",  // 32
  "....aNnnnCaaaaaaaaaaaaaa.aNna.....",  // 33
  "....aNnnGCa..............aNna.....",  // 34
  "....annnnCaHHhhhhhhhhkka.aNna.....",  // 35
  "....aaaaaaaHHHhhhhhhhkka.aNna.....",  // 36
  "..........aHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 43
  ".........aHHhhhhkHhhkhkkammdda....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkaGGaGga...",  // 46
  ".......ahhhhhhhkhhhkhkkaaYGaGGaa..",  // 47
  ".......ahhhhhhhkhhhkhkkaaYGaGgaga.",  // 48
  ".......ahhhhhhhkhhhkhkkaaGGaGgaa..",  // 49
  ".......ahhhhhhhkhhhkhkkaGGgagga...",  // 50
  ".......aaaaaaaaahhhkhkkaaGGgga....",  // 51
  "................aaaaaaaa.aGga.....",  // 52
  "..........aNNna..assssa..aaaa.....",  // 53
  "..........aaaaa..annnna...........",  // 54
  ".................aaaaaa...........",  // 55
];

const W7 = [
  "..................................",  // 0
  "..................................",  // 1
  "..................................",  // 2
  "..................................",  // 3
  "..................................",  // 4
  "..................................",  // 5
  "..................................",  // 6
  "..............aaaaaa..............",  // 7
  ".............aTTTSSSa.............",  // 8
  "............aTTTTSSSsa............",  // 9
  "............aTTSSSSssa............",  // 10
  "............aSQQQQQQqa............",  // 11
  "............asQqQQQqqa............",  // 12
  "............aaqqqqqqqa............",  // 13
  "............asSSSsssaa............",  // 14
  "...........aHasSSsssaha...........",  // 15
  "..........aHHassssssahka..........",  // 16
  ".........aHHHhaaaaaahhhka.........",  // 17
  "........aHHHhhhhhhhhhhhhkka.......",  // 18
  ".......aHHaHHHhhhhhhhhkahhka......",  // 19
  "......aHHHaHHhhhhhhhhkkahhka......",  // 20
  "......aHHhaHaHhhhhhkkahahhka......",  // 21
  "......aHhhaHhaHhhhkkahkahhka......",  // 22
  "......aHhhaHhhaHhhkahkkahkka......",  // 23
  "......ahhkaHHhhahkahhkkahkka......",  // 24
  "......ahhkaHhhhhaahhkkkahkka......",  // 25
  "......ahhkaHhhhhhhhhkkkahkka......",  // 26
  "......ahkkahHhhhhhhhkkkahkka......",  // 27
  ".....aHhkkahhhhhhhhhkkkahhkkka....",  // 28
  ".....ahhkkahhhhhhhhkkkkahkkkka....",  // 29
  ".....aaaaaahhhhhhhhkkkkaaaaaaa....",  // 30
  "....aaaaSSahhhhhhhkkkkkaaaaaaa....",  // 31
  "....aNNaSsahhhhhhkkkkkka.aNna.....",  // 32
  "....aNnaaaaOCcOCcCcCccca.aNna.....",  // 33
  "....aNnnnCaaaaaaaaaaaaaa.aNna.....",  // 34
  "....aNnnGCaHHhhhhhhhhkka.aNna.....",  // 35
  "....annnnCaHHHhhhhhhhkka.aNna.....",  // 36
  "....aaaaaaaHHHhhkhhhhkka.aNna.....",  // 37
  "..........aHHHhhkhhhhkka.aNna.....",  // 38
  ".........aHHHhhhkHhhhkka.aNna.....",  // 39
  ".........aHHhhhhkHhhhkka.aNna.....",  // 40
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 41
  ".........aHHhhhhkHhhkhkkaaNna.....",  // 42
  ".........aHHhhhhkHhhkhkkaaaaaa....",  // 43
  ".........aHHhhhhkHhhkhkkammdda....",  // 44
  "........aHHhhhhhkHhhkhkkaaaaaa....",  // 45
  "........ahhhhhhhkHhhkhkkaGGaGga...",  // 46
  "........ahhhhhhhkhhhkhkkaYGaGGaa..",  // 47
  "........ahhhhhhhkhhhkhkkaYGaGgaga.",  // 48
  "........ahhhhhhhkhhhkhkkaGGaGgaa..",  // 49
  "........ahhhhhhhkhhhkhkkaGgagga...",  // 50
  "........aaaaaaaaahhhkhkkaGGgga....",  // 51
  ".................aaaaaaaaaGga.....",  // 52
  "..........aNNna..assssa..aaaa.....",  // 53
  "..........aaaaa..annnna...........",  // 54
  ".................aaaaaa...........",  // 55
];

export const CLIPS = {
  stand: { ms: 1400, frames: [S0, S1] },
  walk: { ms: 800, frames: [W0, W1, W2, W3, W4, W5, W6, W7] },
};
