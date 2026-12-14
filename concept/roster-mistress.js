// The tower crews (art/briefs/crews-artist.md): THE FALCONRY'S MISTRESS OF HAWKS, today's falconer
// (src/render/pix/fig-mistress.js) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size: body ~41 rows, the
// bycocket hat and its feather on top. One navy line, three tones a material, one sun upper left, three-quarter to screen-right.
// A bycocket (brim pointed over the brow, turned up behind), a gold band, a barred hawk's feather raked back; dark hair, a
// braid down her back tied in gold; a belted coat with a short skirt and a gold collar; dark hose and boots; on the near arm a
// long leather gauntlet, darker than the coat, its flared gilt cuff at the elbow, the fist carried well out in front (the
// hall's bird stands on it: the gauntlet and cuff show behind the bird's tail). The far arm hangs behind, a bare hand.
// LEGEND here is the mews look (russet hat, brown coat); court and royal are palette swaps: LOOKS in
// concept/hero-rig-mistress.js.
// Idle (8 frames, 2600 ms, today's count): F2-F5 the breath (everything above the belt, the glove with it, up 1 px); F3-F5
// the braid's tip and the feather a pixel behind; F6 a blink.
// These grids are the rig's own idle (concept/hero-rig-mistress.js), written out by the scratch script still.mjs.

export const NAME = "The Falconry's mistress of hawks: today remastered";
export const NOTE = "Today's falconer (bycocket hat with a raked feather, braid, belted coat, long gauntlet with a gilt cuff) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  q: "#481e22",
  Q: "#6c302c",
  U: "#8c4838",
  g: "#9c7426",
  G: "#d8ac40",
  w: "#3e2a1e",
  W: "#8e6038",
  h: "#b88850",
  f: "#4e3424",
  F: "#78543a",
  v: "#9c7450",
  e: "#2a2024",
  E: "#4a3a34",
  n: "#6a4c36",
  N: "#a27c54",
  b: "#c6a070",
  r: "#2a1a16",
  R: "#4e3022",
  O: "#704a32",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  i: "#4a3428",
  C: "#d6cfc0",
  m: "#a85a56",
  p: "#2f2b2e",
  P: "#4c4446",
  j: "#2a1e1c",
  J: "#4e3626",
  l: "#6e4e36",
};

const F0 = [
  ".............................",  // 0
  ".............................",  // 1
  "...aaaaaa....................",  // 2
  "..awwWWWwa...................",  // 3
  "...aawwwWwa..................",  // 4
  ".....aaawWwa.................",  // 5
  "........awWwa................",  // 6
  ".........awwaaaaaa...........",  // 7
  "..........aaaUUQQQa..........",  // 8
  "...........aUQQQQQqa.........",  // 9
  "........aa.aGGGGGgga.........",  // 10
  ".......aUqaUQQQQQQQqaa.......",  // 11
  "........aqqqqqqqqqqqqqa......",  // 12
  ".........aRrraaaaaaaaa.......",  // 13
  ".........aORrssssSSa.........",  // 14
  "........aORRrsaaSSaSa........",  // 15
  "........aRRRrsCiSSiSka.......",  // 16
  ".......aarRRrsSSSmmSa........",  // 17
  ".......aOarrRssSSSSa.........",  // 18
  ".......aOraarssSSa...........",  // 19
  ".......aOra.assSa............",  // 20
  ".......aRraaagGaa............",  // 21
  ".......aRraaaaFFFFaa.........",  // 22
  ".......araavvfaFFFffa........",  // 23
  "......aRraavFFfaFFffa........",  // 24
  "......aOraafFFaaaffa.........",  // 25
  "......aRravafaGGGafa.........",  // 26
  "......aRraFFaGGGaaaaa..aaaa..",  // 27
  "......aaaaFFaGGabbbbbaanbbba.",  // 28
  "......agaaaFaGGaNNNNnNNNnNNa.",  // 29
  "......aaaaavFagannnnnaanNNba.",  // 30
  ".........aFFFFaaaaaaa.anNnna.",  // 31
  ".........aaaaaaaaaa....aaaa..",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F1 = [
  ".............................",  // 0
  ".............................",  // 1
  "...aaaaaa....................",  // 2
  "..awwWWWwa...................",  // 3
  "...aawwwWwa..................",  // 4
  ".....aaawWwa.................",  // 5
  "........awWwa................",  // 6
  ".........awwaaaaaa...........",  // 7
  "..........aaaUUQQQa..........",  // 8
  "...........aUQQQQQqa.........",  // 9
  "........aa.aGGGGGgga.........",  // 10
  ".......aUqaUQQQQQQQqaa.......",  // 11
  "........aqqqqqqqqqqqqqa......",  // 12
  ".........aRrraaaaaaaaa.......",  // 13
  ".........aORrssssSSa.........",  // 14
  "........aORRrsaaSSaSa........",  // 15
  "........aRRRrsCiSSiSka.......",  // 16
  ".......aarRRrsSSSmmSa........",  // 17
  ".......aOarrRssSSSSa.........",  // 18
  ".......aOraarssSSa...........",  // 19
  ".......aOra.assSa............",  // 20
  ".......aRraaagGaa............",  // 21
  ".......aRraaaaFFFFaa.........",  // 22
  ".......araavvfaFFFffa........",  // 23
  "......aRraavFFfaFFffa........",  // 24
  "......aOraafFFaaaffa.........",  // 25
  "......aRravafaGGGafa.........",  // 26
  "......aRraFFaGGGaaaaa..aaaa..",  // 27
  "......aaaaFFaGGabbbbbaanbbba.",  // 28
  "......agaaaFaGGaNNNNnNNNnNNa.",  // 29
  "......aaaaavFagannnnnaanNNba.",  // 30
  ".........aFFFFaaaaaaa.anNnna.",  // 31
  ".........aaaaaaaaaa....aaaa..",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F2 = [
  ".............................",  // 0
  "...aaaaaa....................",  // 1
  "..awwWWWwa...................",  // 2
  "...aawwwWwa..................",  // 3
  ".....aaawWwa.................",  // 4
  "........awWwa................",  // 5
  ".........awwaaaaaa...........",  // 6
  "..........aaaUUQQQa..........",  // 7
  "...........aUQQQQQqa.........",  // 8
  "........aa.aGGGGGgga.........",  // 9
  ".......aUqaUQQQQQQQqaa.......",  // 10
  "........aqqqqqqqqqqqqqa......",  // 11
  ".........aRrraaaaaaaaa.......",  // 12
  ".........aORrssssSSa.........",  // 13
  "........aORRrsaaSSaSa........",  // 14
  "........aRRRrsCiSSiSka.......",  // 15
  ".......aarRRrsSSSmmSa........",  // 16
  ".......aOarrRssSSSSa.........",  // 17
  ".......aOraarssSSa...........",  // 18
  ".......aOra.assSa............",  // 19
  ".......aRraaagGaa............",  // 20
  ".......aRraaaaFFFFaa.........",  // 21
  ".......araavvfaFFFffa........",  // 22
  "......aRraavFFfaFFffa........",  // 23
  "......aOraafFFaaaffa.........",  // 24
  "......aRravafaGGGafa.........",  // 25
  "......aRraFFaGGGaaaaa..aaaa..",  // 26
  "......aaaaFFaGGabbbbbaanbbba.",  // 27
  "......agaaaFaGGaNNNNnNNNnNNa.",  // 28
  "......aaaaavFagannnnnaanNNba.",  // 29
  ".........aaFFFaaaaaaa.anNnna.",  // 30
  ".........aFFFFFFFfa....aaaa..",  // 31
  ".........aaaaaaaaaa..........",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F3 = [
  ".............................",  // 0
  "...aaaaaa....................",  // 1
  "..awwWWWwa...................",  // 2
  "...aawwwWwa..................",  // 3
  ".....aaawWwa.................",  // 4
  "........awWwa................",  // 5
  ".........awwaaaaaa...........",  // 6
  "..........aaaUUQQQa..........",  // 7
  "...........aUQQQQQqa.........",  // 8
  "........aa.aGGGGGgga.........",  // 9
  ".......aUqaUQQQQQQQqaa.......",  // 10
  "........aqqqqqqqqqqqqqa......",  // 11
  ".........aRrraaaaaaaaa.......",  // 12
  ".........aORrssssSSa.........",  // 13
  "........aORRrsaaSSaSa........",  // 14
  "........aRRRrsCiSSiSka.......",  // 15
  ".......aarRRrsSSSmmSa........",  // 16
  ".......aOarrRssSSSSa.........",  // 17
  ".......aOraarssSSa...........",  // 18
  "......aORra.assSa............",  // 19
  "......aRra.aagGaa............",  // 20
  "......aRraaaaaFFFFaa.........",  // 21
  "......aRraavvfaFFFffa........",  // 22
  ".....aRraFavFFfaFFffa........",  // 23
  ".....aOraaafFFaaaffa.........",  // 24
  ".....aRraavafaGGGafa.........",  // 25
  ".....aRraaFFaGGGaaaaa..aaaa..",  // 26
  ".....aaaaaFFaGGabbbbbaanbbba.",  // 27
  ".....aga.aaFaGGaNNNNnNNNnNNa.",  // 28
  ".....aaa.aavFagannnnnaanNNba.",  // 29
  ".........aaFFFaaaaaaa.anNnna.",  // 30
  ".........aFFFFFFFfa....aaaa..",  // 31
  ".........aaaaaaaaaa..........",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F4 = [
  ".............................",  // 0
  "..aaaaaa.....................",  // 1
  ".awwWWWwa....................",  // 2
  "..aawwwWwaa..................",  // 3
  "....aaawWhwa.................",  // 4
  ".......awwWwa................",  // 5
  "........aawwaaaaaa...........",  // 6
  "..........aaaUUQQQa..........",  // 7
  "...........aUQQQQQqa.........",  // 8
  "........aa.aGGGGGgga.........",  // 9
  ".......aUqaUQQQQQQQqaa.......",  // 10
  "........aqqqqqqqqqqqqqa......",  // 11
  ".........aRrraaaaaaaaa.......",  // 12
  ".........aORrssssSSa.........",  // 13
  "........aORRrsaaSSaSa........",  // 14
  "........aRRRrsCiSSiSka.......",  // 15
  ".......aarRRrsSSSmmSa........",  // 16
  ".......aOarrRssSSSSa.........",  // 17
  ".......aOraarssSSa...........",  // 18
  "......aORra.assSa............",  // 19
  "......aRra.aagGaa............",  // 20
  "......aRraaaaaFFFFaa.........",  // 21
  "......aRraavvfaFFFffa........",  // 22
  ".....aRraFavFFfaFFffa........",  // 23
  ".....aOraaafFFaaaffa.........",  // 24
  ".....aRraavafaGGGafa.........",  // 25
  ".....aRraaFFaGGGaaaaa..aaaa..",  // 26
  ".....aaaaaFFaGGabbbbbaanbbba.",  // 27
  ".....aga.aaFaGGaNNNNnNNNnNNa.",  // 28
  ".....aaa.aavFagannnnnaanNNba.",  // 29
  ".........aaFFFaaaaaaa.anNnna.",  // 30
  ".........aFFFFFFFfa....aaaa..",  // 31
  ".........aaaaaaaaaa..........",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F5 = [
  ".............................",  // 0
  "..aaaaaa.....................",  // 1
  ".awwWWWwa....................",  // 2
  "..aawwwWwaa..................",  // 3
  "....aaawWhwa.................",  // 4
  ".......awwWwa................",  // 5
  "........aawwaaaaaa...........",  // 6
  "..........aaaUUQQQa..........",  // 7
  "...........aUQQQQQqa.........",  // 8
  "........aa.aGGGGGgga.........",  // 9
  ".......aUqaUQQQQQQQqaa.......",  // 10
  "........aqqqqqqqqqqqqqa......",  // 11
  ".........aRrraaaaaaaaa.......",  // 12
  ".........aORrssssSSa.........",  // 13
  "........aORRrsaaSSaSa........",  // 14
  "........aRRRrsCiSSiSka.......",  // 15
  ".......aarRRrsSSSmmSa........",  // 16
  ".......aOarrRssSSSSa.........",  // 17
  ".......aOraarssSSa...........",  // 18
  ".......aOra.assSa............",  // 19
  ".......aRraaagGaa............",  // 20
  ".......aRraaaaFFFFaa.........",  // 21
  ".......araavvfaFFFffa........",  // 22
  "......aRraavFFfaFFffa........",  // 23
  "......aOraafFFaaaffa.........",  // 24
  "......aRravafaGGGafa.........",  // 25
  "......aRraFFaGGGaaaaa..aaaa..",  // 26
  "......aaaaFFaGGabbbbbaanbbba.",  // 27
  "......agaaaFaGGaNNNNnNNNnNNa.",  // 28
  "......aaaaavFagannnnnaanNNba.",  // 29
  ".........aaFFFaaaaaaa.anNnna.",  // 30
  ".........aFFFFFFFfa....aaaa..",  // 31
  ".........aaaaaaaaaa..........",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F6 = [
  ".............................",  // 0
  ".............................",  // 1
  "...aaaaaa....................",  // 2
  "..awwWWWwa...................",  // 3
  "...aawwwWwa..................",  // 4
  ".....aaawWwa.................",  // 5
  "........awWwa................",  // 6
  ".........awwaaaaaa...........",  // 7
  "..........aaaUUQQQa..........",  // 8
  "...........aUQQQQQqa.........",  // 9
  "........aa.aGGGGGgga.........",  // 10
  ".......aUqaUQQQQQQQqaa.......",  // 11
  "........aqqqqqqqqqqqqqa......",  // 12
  ".........aRrraaaaaaaaa.......",  // 13
  ".........aORrssssSSa.........",  // 14
  "........aORRrsaaSSaSa........",  // 15
  "........aRRRrsSSSSSSka.......",  // 16
  ".......aarRRrsSSSmmSa........",  // 17
  ".......aOarrRssSSSSa.........",  // 18
  ".......aOraarssSSa...........",  // 19
  ".......aOra.assSa............",  // 20
  ".......aRraaagGaa............",  // 21
  ".......aRraaaaFFFFaa.........",  // 22
  ".......araavvfaFFFffa........",  // 23
  "......aRraavFFfaFFffa........",  // 24
  "......aOraafFFaaaffa.........",  // 25
  "......aRravafaGGGafa.........",  // 26
  "......aRraFFaGGGaaaaa..aaaa..",  // 27
  "......aaaaFFaGGabbbbbaanbbba.",  // 28
  "......agaaaFaGGaNNNNnNNNnNNa.",  // 29
  "......aaaaavFagannnnnaanNNba.",  // 30
  ".........aFFFFaaaaaaa.anNnna.",  // 31
  ".........aaaaaaaaaa....aaaa..",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

const F7 = [
  ".............................",  // 0
  ".............................",  // 1
  "...aaaaaa....................",  // 2
  "..awwWWWwa...................",  // 3
  "...aawwwWwa..................",  // 4
  ".....aaawWwa.................",  // 5
  "........awWwa................",  // 6
  ".........awwaaaaaa...........",  // 7
  "..........aaaUUQQQa..........",  // 8
  "...........aUQQQQQqa.........",  // 9
  "........aa.aGGGGGgga.........",  // 10
  ".......aUqaUQQQQQQQqaa.......",  // 11
  "........aqqqqqqqqqqqqqa......",  // 12
  ".........aRrraaaaaaaaa.......",  // 13
  ".........aORrssssSSa.........",  // 14
  "........aORRrsaaSSaSa........",  // 15
  "........aRRRrsCiSSiSka.......",  // 16
  ".......aarRRrsSSSmmSa........",  // 17
  ".......aOarrRssSSSSa.........",  // 18
  ".......aOraarssSSa...........",  // 19
  ".......aOra.assSa............",  // 20
  ".......aRraaagGaa............",  // 21
  ".......aRraaaaFFFFaa.........",  // 22
  ".......araavvfaFFFffa........",  // 23
  "......aRraavFFfaFFffa........",  // 24
  "......aOraafFFaaaffa.........",  // 25
  "......aRravafaGGGafa.........",  // 26
  "......aRraFFaGGGaaaaa..aaaa..",  // 27
  "......aaaaFFaGGabbbbbaanbbba.",  // 28
  "......agaaaFaGGaNNNNnNNNnNNa.",  // 29
  "......aaaaavFagannnnnaanNNba.",  // 30
  ".........aFFFFaaaaaaa.anNnna.",  // 31
  ".........aaaaaaaaaa....aaaa..",  // 32
  ".........aeEEgGEEea..........",  // 33
  ".........aaaaaaaaaa..........",  // 34
  ".........avFFFFFFfa..........",  // 35
  "........avFFFFFFFffa.........",  // 36
  "........avFFfFFFfffa.........",  // 37
  "........aFFFfFFFfffa.........",  // 38
  "........aaaFfaaFfaaa.........",  // 39
  ".........aPaa..aaPpa.........",  // 40
  ".........aPpa...aPpa.........",  // 41
  ".........aPpa...apaa.........",  // 42
  ".........aaa.....aja.........",  // 43
  "........aaja....ajJja........",  // 44
  "........alJja....aja.........",  // 45
  "........alja.....aja.........",  // 46
  "........aJja.....aja.........",  // 47
  ".......aJJJa....aJJJa........",  // 48
  ".......aJJJJJa..aJJJJJa......",  // 49
  ".......ajjjjja..ajjjjja......",  // 50
  "........aaaaa....aaaaa.......",  // 51
];

export const CLIPS = {
  idle: { ms: 2600, frames: [F0, F1, F2, F3, F4, F5, F6, F7] },
};
