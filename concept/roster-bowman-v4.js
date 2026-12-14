// The tower crews (art/briefs/crews-bowman.md), the pilot: THE ARCHER HALL'S BOWMAN, today's tower bowman
// (src/render/pix/fig-bowman.js) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size: body 42 rows
// (the cowl's crown to the sole). One navy line, three tones a material, one sun upper left, three-quarter to screen-right.
// The Archery's peaked cowl, its long point trailing back off the crown; the cowl over his shoulders; a belted jerkin to mid
// thigh; a leather quiver on his back, three fletchings over the shoulder; a leather bracer on the bow arm; the bow upright
// in the far fist at his side, no arrow out, the string hand easy at his side. Plainer than Wren's archer: no cuff, no cape.
// LEGEND here is the hall's base livery (a moss-green cowl, a brown jerkin); the other forms are palette swaps: LOOKS in
// concept/hero-rig-bowman.js.
// Idle (the followers' middle ground, 4 frames, 1600 ms): F1 the cowl's point droops a pixel; F2 the breath (everything
// above the belt up 1 px); F3 breath + droop + a blink.
// These grids are the bowman rig's own idle (concept/hero-rig-bowman.js), written out by the scratch script still.mjs,
// so the still and the animation are the same drawing.

export const NAME = "The Archer hall's bowman: today remastered";
export const NOTE = "Today's tower bowman (peaked green cowl with a trailing point, brown jerkin, quiver, bracer, bow upright in the far fist) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  q: "#2c4228",
  Q: "#466434",
  U: "#688a46",
  f: "#4a3422",
  F: "#74503a",
  v: "#966f4a",
  e: "#2a2024",
  E: "#4a3a34",
  g: "#9c7426",
  G: "#d8ac40",
  n: "#3e3238",
  N: "#6e5446",
  r: "#8c6c56",
  w: "#33221a",
  W: "#5c3f2e",
  B: "#7d573c",
  c: "#8f8a8c",
  C: "#c4bda9",
  z: "#c4bda9",
  Z: "#a04a3f",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  i: "#4a3428",
  m: "#a85a56",
  p: "#2f2b2e",
  P: "#544a4a",
  t: "#72655f",
  j: "#2a1e1c",
  J: "#4e3626",
  l: "#6e4e36"
};

const F0 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "..........aaaaaaaa..........",  // 3
  ".......aaaQQaUUUQQa.........",  // 4
  "....aaaqqQQaUUQQQQQa........",  // 5
  "..aaqqqqaaaqQQQQQQQQa.......",  // 6
  ".aqqaaaa..aqQQqssssssa......",  // 7
  ".aa.......aqQqsaaSSaSa.a....",  // 8
  "..........aqqqsCiSSiSkawa...",  // 9
  ".....aza.aaqqqsSSSmmSaawa...",  // 10
  "....azaaZa.aqqassSSSa.caa...",  // 11
  ".....azaza..aqqqssaaaacawa..",  // 12
  ".....aaaaaaaaqQUUQqaafcawa..",  // 13
  "....arNNavvfaQUUUQQqqacawa..",  // 14
  "....aNnnavFfaQQQQQqqqaaawwa.",  // 15
  ".....aNnavFfaqaaaqqqaaa.awa.",  // 16
  ".....aNnavFfaFFFFnFffaa.awa.",  // 17
  ".....aNnafFfaFFFFFnffaa.awa.",  // 18
  "......aNnaaaaaFFFFFnfaaaBwa.",  // 19
  "......aNnavvfaFFFFFfnaaaBwa.",  // 20
  "......aNnavFfaFFFFFffaaawa..",  // 21
  ".......aaafFfaFFFFFffanawa..",  // 22
  "..........avfaFFFFffaraBwa..",  // 23
  "..........avfaaaaaaaaraBwa..",  // 24
  "..........aFfaEgGEEeaaaawa..",  // 25
  "..........aaaaaaaaaaaasaa...",  // 26
  "..........aasaaFFFFfaaaaa...",  // 27
  "..........aaaaFFFFFffaWwa...",  // 28
  "..........aFafFFFfffaawa....",  // 29
  "..........aaaFfaaFfaaawa....",  // 30
  "...........ataaa.aaPpaa.....",  // 31
  "...........aPPpacapPpaa.....",  // 32
  "...........aPPpac.aPpaa.....",  // 33
  "...........aaPpac.aPaa......",  // 34
  "...........ajapa.aaajaa.....",  // 35
  "..........alJjac.aalJja.....",  // 36
  "..........alJjacawalJja.....",  // 37
  "..........aljaaawaalJja.....",  // 38
  "..........aJjaawa.aJJja.....",  // 39
  ".........aJJJawa..aJJJa.....",  // 40
  ".........aJJJJJa..aJJJJJa...",  // 41
  ".........ajjjjja..ajjjjja...",  // 42
  "..........aaaaa....aaaaa....",  // 43
];

const F1 = [
  "............................",  // 0
  "............................",  // 1
  "............................",  // 2
  "..........aaaaaaaa..........",  // 3
  "........aaQQaUUUQQa.........",  // 4
  "......aaqQQaUUQQQQQa........",  // 5
  "....aaqqqaaqQQQQQQQQa.......",  // 6
  "...aqqaaa.aqQQqssssssa......",  // 7
  "..aqaa....aqQqsaaSSaSa.a....",  // 8
  "..aa......aqqqsCiSSiSkawa...",  // 9
  ".....aza.aaqqqsSSSmmSaawa...",  // 10
  "....azaaZa.aqqassSSSa.caa...",  // 11
  ".....azaza..aqqqssaaaacawa..",  // 12
  ".....aaaaaaaaqQUUQqaafcawa..",  // 13
  "....arNNavvfaQUUUQQqqacawa..",  // 14
  "....aNnnavFfaQQQQQqqqaaawwa.",  // 15
  ".....aNnavFfaqaaaqqqaaa.awa.",  // 16
  ".....aNnavFfaFFFFnFffaa.awa.",  // 17
  ".....aNnafFfaFFFFFnffaa.awa.",  // 18
  "......aNnaaaaaFFFFFnfaaaBwa.",  // 19
  "......aNnavvfaFFFFFfnaaaBwa.",  // 20
  "......aNnavFfaFFFFFffaaawa..",  // 21
  ".......aaafFfaFFFFFffanawa..",  // 22
  "..........avfaFFFFffaraBwa..",  // 23
  "..........avfaaaaaaaaraBwa..",  // 24
  "..........aFfaEgGEEeaaaawa..",  // 25
  "..........aaaaaaaaaaaasaa...",  // 26
  "..........aasaaFFFFfaaaaa...",  // 27
  "..........aaaaFFFFFffaWwa...",  // 28
  "..........aFafFFFfffaawa....",  // 29
  "..........aaaFfaaFfaaawa....",  // 30
  "...........ataaa.aaPpaa.....",  // 31
  "...........aPPpacapPpaa.....",  // 32
  "...........aPPpac.aPpaa.....",  // 33
  "...........aaPpac.aPaa......",  // 34
  "...........ajapa.aaajaa.....",  // 35
  "..........alJjac.aalJja.....",  // 36
  "..........alJjacawalJja.....",  // 37
  "..........aljaaawaalJja.....",  // 38
  "..........aJjaawa.aJJja.....",  // 39
  ".........aJJJawa..aJJJa.....",  // 40
  ".........aJJJJJa..aJJJJJa...",  // 41
  ".........ajjjjja..ajjjjja...",  // 42
  "..........aaaaa....aaaaa....",  // 43
];

const F2 = [
  "............................",  // 0
  "............................",  // 1
  "..........aaaaaaaa..........",  // 2
  ".......aaaQQaUUUQQa.........",  // 3
  "....aaaqqQQaUUQQQQQa........",  // 4
  "..aaqqqqaaaqQQQQQQQQa.......",  // 5
  ".aqqaaaa..aqQQqssssssa......",  // 6
  ".aa.......aqQqsaaSSaSa......",  // 7
  "..........aqqqsCiSSiSkaa....",  // 8
  ".....aza.aaqqqsSSSmmSaawa...",  // 9
  "....azaaZa.aqqassSSSa.awa...",  // 10
  ".....azaza..aqqqssa...caa...",  // 11
  ".....aaaaaaaaqQUUQqaaacawa..",  // 12
  "....arNNavvfaQUUUQQqqacawa..",  // 13
  "....aNnnavFfaQQQQQqqqacawa..",  // 14
  ".....aNnavFfaqaaaqqqaaaawwa.",  // 15
  ".....aNnavFfaFFFFnFffaa.awa.",  // 16
  ".....aNnafFfaFFFFFnffaa.awa.",  // 17
  "......aNnavFfaFFFFFnfaa.awa.",  // 18
  "......aNnaaaaaFFFFFfnaaaBwa.",  // 19
  "......aNnavvfaFFFFFffaaaBwa.",  // 20
  ".......aaavFfaFFFFFffaaawa..",  // 21
  ".........afFfaFFFFFfaNnawa..",  // 22
  "..........avfaFFFFffaraBwa..",  // 23
  "..........avfaaaaaaaaraBwa..",  // 24
  "..........aFfaEgGEEeaaaawa..",  // 25
  "..........aaaaaaaaaaaasaa...",  // 26
  "..........aasaaFFFFfaaaaa...",  // 27
  "..........aaaaFFFFFffaWwa...",  // 28
  "..........aFafFFFfffaawa....",  // 29
  "..........aaaFfaaFfaaawa....",  // 30
  "...........ataaa.aaPpaa.....",  // 31
  "...........aPPpacapPpaa.....",  // 32
  "...........aPPpac.aPpaa.....",  // 33
  "...........aaPpac.aPaa......",  // 34
  "...........ajapa.aaajaa.....",  // 35
  "..........alJjac.aalJja.....",  // 36
  "..........alJjacawalJja.....",  // 37
  "..........aljaaawaalJja.....",  // 38
  "..........aJjaawa.aJJja.....",  // 39
  ".........aJJJawa..aJJJa.....",  // 40
  ".........aJJJJJa..aJJJJJa...",  // 41
  ".........ajjjjja..ajjjjja...",  // 42
  "..........aaaaa....aaaaa....",  // 43
];

const F3 = [
  "............................",  // 0
  "............................",  // 1
  "..........aaaaaaaa..........",  // 2
  "........aaQQaUUUQQa.........",  // 3
  "......aaqQQaUUQQQQQa........",  // 4
  "....aaqqqaaqQQQQQQQQa.......",  // 5
  "...aqqaaa.aqQQqssssssa......",  // 6
  "..aqaa....aqQqsaaSSaSa......",  // 7
  "..aa......aqqqsssSSsSkaa....",  // 8
  ".....aza.aaqqqsSSSmmSaawa...",  // 9
  "....azaaZa.aqqassSSSa.awa...",  // 10
  ".....azaza..aqqqssa...caa...",  // 11
  ".....aaaaaaaaqQUUQqaaacawa..",  // 12
  "....arNNavvfaQUUUQQqqacawa..",  // 13
  "....aNnnavFfaQQQQQqqqacawa..",  // 14
  ".....aNnavFfaqaaaqqqaaaawwa.",  // 15
  ".....aNnavFfaFFFFnFffaa.awa.",  // 16
  ".....aNnafFfaFFFFFnffaa.awa.",  // 17
  "......aNnavFfaFFFFFnfaa.awa.",  // 18
  "......aNnaaaaaFFFFFfnaaaBwa.",  // 19
  "......aNnavvfaFFFFFffaaaBwa.",  // 20
  ".......aaavFfaFFFFFffaaawa..",  // 21
  ".........afFfaFFFFFfaNnawa..",  // 22
  "..........avfaFFFFffaraBwa..",  // 23
  "..........avfaaaaaaaaraBwa..",  // 24
  "..........aFfaEgGEEeaaaawa..",  // 25
  "..........aaaaaaaaaaaasaa...",  // 26
  "..........aasaaFFFFfaaaaa...",  // 27
  "..........aaaaFFFFFffaWwa...",  // 28
  "..........aFafFFFfffaawa....",  // 29
  "..........aaaFfaaFfaaawa....",  // 30
  "...........ataaa.aaPpaa.....",  // 31
  "...........aPPpacapPpaa.....",  // 32
  "...........aPPpac.aPpaa.....",  // 33
  "...........aaPpac.aPaa......",  // 34
  "...........ajapa.aaajaa.....",  // 35
  "..........alJjac.aalJja.....",  // 36
  "..........alJjacawalJja.....",  // 37
  "..........aljaaawaalJja.....",  // 38
  "..........aJjaawa.aJJja.....",  // 39
  ".........aJJJawa..aJJJa.....",  // 40
  ".........aJJJJJa..aJJJJJa...",  // 41
  ".........ajjjjja..ajjjjja...",  // 42
  "..........aaaaa....aaaaa....",  // 43
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
