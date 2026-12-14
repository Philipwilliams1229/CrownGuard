// The tower crews (art/briefs/crews-artist.md): THE TRAPSMITH'S SMITH, today's smith (src/render/pix/fig-smith.js)
// remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size: body 43 rows (the cap's crown to
// the sole). One navy line, three tones a material, one sun upper left, three-quarter to screen-right.
// A charcoal flat cap with its brim over the brow, a short russet beard, a slate-blue linen shirt with the sleeves rolled
// over thick bare forearms, a dark leather apron (bib and knee-length skirt), slate trousers, dark boots. At his anvil:
// the hammer resting on the hot iron in the near fist, the far fist keeping the tongs on it.
// Today's weak spot (brown on brown with the hall's timber) answered by value and hue: a cool blue shirt, an apron darker
// than any timber, bright skin forearms, a steel hammer head.
// Idle (8 frames, 2400 ms, today's): F2-F5 the breath (chest and head up 1 px), F6 a blink.
// These grids are the smith rig's own idle (concept/hero-rig-smith.js), written out by a scratch script (still.mjs),
// so the still and the animation are the same drawing.

export const NAME = "The Trapsmith's smith: today remastered";
export const NOTE = "Today's smith (flat cap, russet beard, rolled sleeves, leather apron, hammer and tongs at the anvil) redrawn in the new style at soldier size, his values set apart from the hall's timber.";

export const LEGEND = {
  a: "#050824",
  K: "#2c2e38",
  L: "#4a4d5e",
  M: "#6e7186",
  H: "#2c2024",
  b: "#5c2a1c",
  B: "#8a4228",
  R: "#ad5c36",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  c: "#e8e0cc",
  i: "#3a3040",
  m: "#a85a56",
  f: "#2a3850",
  F: "#3f5674",
  v: "#5d7896",
  n: "#1e1618",
  N: "#352628",
  r: "#54403a",
  p: "#33313a",
  P: "#55525e",
  T: "#75717c",
  j: "#16110f",
  J: "#2e221e",
  l: "#4a382c",
  W: "#6a4a30",
  x: "#4d5e79",
  y: "#b3c0ce",
  Z: "#dde5f1"
};

const F0 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "......aaaaaa................",  // 3
  ".....aMMLLLLLa..............",  // 4
  "....aMLLLLLLLLa.............",  // 5
  "...aKKKLLLLLLLLLa...........",  // 6
  "....aHHsSaaSSaSa............",  // 7
  "....aHsSSciSSiSa............",  // 8
  "....abBSSSSSSSSka...........",  // 9
  "....abRBSSSBBBBa............",  // 10
  "....abBBBBBBmmBa............",  // 11
  ".....abBRBBBBBa.............",  // 12
  "....aaaabBBBaaa.............",  // 13
  "...avFFfFaaaaaaa............",  // 14
  "...aFvvfFarrrnaa.a.....aaaa.",  // 15
  "...aFvFFvfaNNnaaasaaaaaayxa.",  // 16
  "...affFFFFfaNaaasSsaWWWayxa.",  // 17
  "...aFfffFFFaakkSasaaaaaayxa.",  // 18
  "....aFaaffakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFFarNNNnaaaa..........",  // 23
  "...aaFFarNNNnaa.............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F1 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "......aaaaaa................",  // 3
  ".....aMMLLLLLa..............",  // 4
  "....aMLLLLLLLLa.............",  // 5
  "...aKKKLLLLLLLLLa...........",  // 6
  "....aHHsSaaSSaSa............",  // 7
  "....aHsSSciSSiSa............",  // 8
  "....abBSSSSSSSSka...........",  // 9
  "....abRBSSSBBBBa............",  // 10
  "....abBBBBBBmmBa............",  // 11
  ".....abBRBBBBBa.............",  // 12
  "....aaaabBBBaaa.............",  // 13
  "...avFFfFaaaaaaa............",  // 14
  "...aFvvfFarrrnaa.a.....aaaa.",  // 15
  "...aFvFFvfaNNnaaasaaaaaayxa.",  // 16
  "...affFFFFfaNaaasSsaWWWayxa.",  // 17
  "...aFfffFFFaakkSasaaaaaayxa.",  // 18
  "....aFaaffakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFFarNNNnaaaa..........",  // 23
  "...aaFFarNNNnaa.............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F2 = [
  "............................",  // 0
  "............................",  // 1
  "......aaaaaa................",  // 2
  ".....aMMLLLLLa..............",  // 3
  "....aMLLLLLLLLa.............",  // 4
  "...aKKKLLLLLLLLLa...........",  // 5
  "....aHHsSaaSSaSa............",  // 6
  "....aHsSSciSSiSa............",  // 7
  "....abBSSSSSSSSka...........",  // 8
  "....abRBSSSBBBBa............",  // 9
  "....abBBBBBBmmBa............",  // 10
  ".....abBRBBBBBa.............",  // 11
  "....aaaabBBBaaa.............",  // 12
  "...avFFfFaaaaaaa............",  // 13
  "...aFvvffarrrnaa............",  // 14
  "...aFvFFfarNNnaa.a.....aaaa.",  // 15
  "...affFFFfaaNnaaasaaaaaayxa.",  // 16
  "...aFffFFFvfaaaasSsaWWWayxa.",  // 17
  "....aFaffFFaakkSasaaaaaayxa.",  // 18
  "....aFFaafakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFarNNNnaaaaa..........",  // 23
  "...aFFFarNNNna..............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F3 = [
  "............................",  // 0
  "............................",  // 1
  "......aaaaaa................",  // 2
  ".....aMMLLLLLa..............",  // 3
  "....aMLLLLLLLLa.............",  // 4
  "...aKKKLLLLLLLLLa...........",  // 5
  "....aHHsSaaSSaSa............",  // 6
  "....aHsSSciSSiSa............",  // 7
  "....abBSSSSSSSSka...........",  // 8
  "....abRBSSSBBBBa............",  // 9
  "....abBBBBBBmmBa............",  // 10
  ".....abBRBBBBBa.............",  // 11
  "....aaaabBBBaaa.............",  // 12
  "...avFFfFaaaaaaa............",  // 13
  "...aFvvffarrrnaa............",  // 14
  "...aFvFFfarNNnaa.a.....aaaa.",  // 15
  "...affFFFfaaNnaaasaaaaaayxa.",  // 16
  "...aFffFFFvfaaaasSsaWWWayxa.",  // 17
  "....aFaffFFaakkSasaaaaaayxa.",  // 18
  "....aFFaafakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFarNNNnaaaaa..........",  // 23
  "...aFFFarNNNna..............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F4 = [
  "............................",  // 0
  "............................",  // 1
  "......aaaaaa................",  // 2
  ".....aMMLLLLLa..............",  // 3
  "....aMLLLLLLLLa.............",  // 4
  "...aKKKLLLLLLLLLa...........",  // 5
  "....aHHsSaaSSaSa............",  // 6
  "....aHsSSciSSiSa............",  // 7
  "....abBSSSSSSSSka...........",  // 8
  "....abRBSSSBBBBa............",  // 9
  "....abBBBBBBmmBa............",  // 10
  ".....abBRBBBBBa.............",  // 11
  "....aaaabBBBaaa.............",  // 12
  "...avFFfFaaaaaaa............",  // 13
  "...aFvvffarrrnaa............",  // 14
  "...aFvFFfarNNnaa.a.....aaaa.",  // 15
  "...affFFFfaaNnaaasaaaaaayxa.",  // 16
  "...aFffFFFvfaaaasSsaWWWayxa.",  // 17
  "....aFaffFFaakkSasaaaaaayxa.",  // 18
  "....aFFaafakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFarNNNnaaaaa..........",  // 23
  "...aFFFarNNNna..............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F5 = [
  "............................",  // 0
  "............................",  // 1
  "......aaaaaa................",  // 2
  ".....aMMLLLLLa..............",  // 3
  "....aMLLLLLLLLa.............",  // 4
  "...aKKKLLLLLLLLLa...........",  // 5
  "....aHHsSaaSSaSa............",  // 6
  "....aHsSSciSSiSa............",  // 7
  "....abBSSSSSSSSka...........",  // 8
  "....abRBSSSBBBBa............",  // 9
  "....abBBBBBBmmBa............",  // 10
  ".....abBRBBBBBa.............",  // 11
  "....aaaabBBBaaa.............",  // 12
  "...avFFfFaaaaaaa............",  // 13
  "...aFvvffarrrnaa............",  // 14
  "...aFvFFfarNNnaa.a.....aaaa.",  // 15
  "...affFFFfaaNnaaasaaaaaayxa.",  // 16
  "...aFffFFFvfaaaasSsaWWWayxa.",  // 17
  "....aFaffFFaakkSasaaaaaayxa.",  // 18
  "....aFFaafakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFarNNNnaaaaa..........",  // 23
  "...aFFFarNNNna..............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F6 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "......aaaaaa................",  // 3
  ".....aMMLLLLLa..............",  // 4
  "....aMLLLLLLLLa.............",  // 5
  "...aKKKLLLLLLLLLa...........",  // 6
  "....aHHsSaaSSaSa............",  // 7
  "....aHsSSSSSSSSa............",  // 8
  "....abBSSSSSSSSka...........",  // 9
  "....abRBSSSBBBBa............",  // 10
  "....abBBBBBBmmBa............",  // 11
  ".....abBRBBBBBa.............",  // 12
  "....aaaabBBBaaa.............",  // 13
  "...avFFfFaaaaaaa............",  // 14
  "...aFvvfFarrrnaa.a.....aaaa.",  // 15
  "...aFvFFvfaNNnaaasaaaaaayxa.",  // 16
  "...affFFFFfaNaaasSsaWWWayxa.",  // 17
  "...aFfffFFFaakkSasaaaaaayxa.",  // 18
  "....aFaaffakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFFarNNNnaaaa..........",  // 23
  "...aaFFarNNNnaa.............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

const F7 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "......aaaaaa................",  // 3
  ".....aMMLLLLLa..............",  // 4
  "....aMLLLLLLLLa.............",  // 5
  "...aKKKLLLLLLLLLa...........",  // 6
  "....aHHsSaaSSaSa............",  // 7
  "....aHsSSciSSiSa............",  // 8
  "....abBSSSSSSSSka...........",  // 9
  "....abRBSSSBBBBa............",  // 10
  "....abBBBBBBmmBa............",  // 11
  ".....abBRBBBBBa.............",  // 12
  "....aaaabBBBaaa.............",  // 13
  "...avFFfFaaaaaaa............",  // 14
  "...aFvvfFarrrnaa.a.....aaaa.",  // 15
  "...aFvFFvfaNNnaaasaaaaaayxa.",  // 16
  "...affFFFFfaNaaasSsaWWWayxa.",  // 17
  "...aFfffFFFaakkSasaaaaaayxa.",  // 18
  "....aFaaffakkSSssa.....ZZZZ.",  // 19
  "....aFFFaaakSSsaa....a.aaaa.",  // 20
  "....aFFFarasssaaaaaaaya.....",  // 21
  "....aFFFarNaaaaasaaaaa......",  // 22
  "...aaFFFarNNNnaaaa..........",  // 23
  "...aaFFarNNNnaa.............",  // 24
  "...aFFFarNNNna..............",  // 25
  "...aaaaarNNNna..............",  // 26
  "...NNNNarNNNna..............",  // 27
  "...aaaaarNNNna..............",  // 28
  "...apPParNNNna..............",  // 29
  "...apPParNNNna..............",  // 30
  "...aTPparNNNna..............",  // 31
  "...aTPparNNNna..............",  // 32
  "...aPPpannnnna..............",  // 33
  "...aPPpaaaaaaa..............",  // 34
  "...aPPpa.aPPpa..............",  // 35
  "...aaPpa.aaPpa..............",  // 36
  "...ajaa..ajapa..............",  // 37
  "..alJja.alJja...............",  // 38
  "..alJja.alJja...............",  // 39
  "..aJjaa.aJJja...............",  // 40
  ".aJJJa..aJJJa...............",  // 41
  ".aJJJJJaaJJJJJa.............",  // 42
  ".ajjjjjaajjjjja.............",  // 43
  "..aaaaa..aaaaa..............",  // 44
];

export const CLIPS = {
  idle: { ms: 2400, frames: [F0, F1, F2, F3, F4, F5, F6, F7] },
};
