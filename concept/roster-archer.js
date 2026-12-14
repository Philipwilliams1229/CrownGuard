// The heroes' followers (art/briefs/roster-followers.md), step 1: WREN'S ARCHER, today's field bowman
// (src/render/pix/fig-fieldbow.js, PIX.bowman) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size:
// body 41 rows (hood crown to sole). One navy line, three tones a material, one sun upper left, three-quarter to
// screen-right like Wren. Wren's GREEN is his signature (jerkin, skirt, sleeves); a brown wool hood with a short tail and a
// shoulder cowl; a leather belt with a small gold buckle; a leather quiver on his back, three cream fletchings over his
// shoulder; Wren's grey-brown trousers and dark boots. Plainer and smaller than Wren: no cape, feather, braid or hat.
// THE BOW IS CARRIED upright in the far (left) fist at his side, string toward the body, no arrow nocked (as the game's
// bowman and Wren stand); walking it rides in the fist, tilted a little forward. END ON: toward us it stands upright at his
// screen-right side, string inboard; from behind on screen-left, outboard of the fist.
// Idle (the followers' middle ground, 4 frames, 1600 ms): F1 the hood's tail sways a pixel; F2 the breath (everything
// above the belt up 1 px); F3 breath + sway + a blink.
// These grids are the archer rig's own idle (concept/hero-rig-archer.js), written out by scratchpad/archer/still.mjs,
// so the still and the animation are the same drawing.

export const NAME = "Wren's archer: today remastered";
export const NOTE = "Today's field bowman (brown hood, green jerkin, quiver, bow upright in the far fist) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  f: "#30624a",
  F: "#4e8f58",
  v: "#8ab86c",
  q: "#34282a",
  Q: "#5a4436",
  U: "#7d6248",
  n: "#4b434b",
  N: "#936e57",
  b: "#b98c68",
  c: "#8f8a8c",
  C: "#c4bda9",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  i: "#5a3a2c",
  m: "#a85a56",
  p: "#2f2b2e",
  P: "#544a4a",
  t: "#72655f",
  j: "#2e2220",
  J: "#5c3f2e",
  l: "#7d573c"
};

const F0 = [
  "..............................",  // 0
  "..............................",  // 1
  "............aaaa..............",  // 2
  "..........aaQUUUa........a....",  // 3
  ".........aqQQQUUUa......ana...",  // 4
  "........aqQQQQQQQUa.....ana...",  // 5
  ".......aqQQqssssssa.....caa...",  // 6
  "..aCa.aaqQqsaaSSaSa.....cana..",  // 7
  ".aCaaaqaqqqsCiSSiSka....cana..",  // 8
  "..aCaaqaqqqsSSSmmSa....c.ana..",  // 9
  "..aaaaaaaqqassSSSa.....c.anna.",  // 10
  ".aNNnnna..aqqssaaaa....c..ana.",  // 11
  ".aNnnnaaaaqQUUQqaafa..c...ana.",  // 12
  "..aNnavvfaQUUUQQqqaa..c...ana.",  // 13
  "..aNnavFfaQQQQQqqqaa..c..abna.",  // 14
  "..aNnavFfaqaaaqqqaaa.c...abna.",  // 15
  "...aNavFffFFFFnFffaa.c...ana..",  // 16
  "...aNavFffFFFFFnffaaac...ana..",  // 17
  "...aaaaaaFFFFFFFnfaacaaaabna..",  // 18
  "....aCCaaFfFFFFFfnaNcNaaabna..",  // 19
  "....aCaNaaaaFFFFffaNcNasaNna..",  // 20
  "....aaNbbbaaaFFFffacnnaaana...",  // 21
  ".....aaNNNaksaFffa.caaaaNna...",  // 22
  ".......aaaassaaaaa.c...ana....",  // 23
  "........anNaaaNNnac...aNna....",  // 24
  "........aaaaaaaaaac...ana.....",  // 25
  "........avFFFFFFfac..aNna.....",  // 26
  ".......avFFFFFFFffa..ana......",  // 27
  ".......aFFfFFFfffa..aNna......",  // 28
  ".......aaaFfaaFfaaaaNna.......",  // 29
  "........ataaa.aaPpaNnaa.......",  // 30
  "........aPPpa.apPpana.........",  // 31
  "........aPPpa..aPpaa..........",  // 32
  "........aaPpa..aPaa...........",  // 33
  "........ajapa.aaajaa..........",  // 34
  ".......alJja...alJja..........",  // 35
  ".......alJja...alJja..........",  // 36
  ".......aljaa...alJja..........",  // 37
  ".......aJja....aJJja..........",  // 38
  "......aJJJa....aJJJa..........",  // 39
  "......aJJJJJa..aJJJJJa........",  // 40
  "......ajjjjja..ajjjjja........",  // 41
  ".......aaaaa....aaaaa.........",  // 42
];

const F1 = [
  "..............................",  // 0
  "..............................",  // 1
  "............aaaa..............",  // 2
  "..........aaQUUUa........a....",  // 3
  ".........aqQQQUUUa......ana...",  // 4
  "........aqQQQQQQQUa.....ana...",  // 5
  ".......aqQQqssssssa.....caa...",  // 6
  "..aCa.aaqQqsaaSSaSa.....cana..",  // 7
  ".aCaaaqaqqqsCiSSiSka....cana..",  // 8
  "..aCaqaaqqqsSSSmmSa....c.ana..",  // 9
  "..aaaaaaaqqassSSSa.....c.anna.",  // 10
  ".aNNnnna..aqqssaaaa....c..ana.",  // 11
  ".aNnnnaaaaqQUUQqaafa..c...ana.",  // 12
  "..aNnavvfaQUUUQQqqaa..c...ana.",  // 13
  "..aNnavFfaQQQQQqqqaa..c..abna.",  // 14
  "..aNnavFfaqaaaqqqaaa.c...abna.",  // 15
  "...aNavFffFFFFnFffaa.c...ana..",  // 16
  "...aNavFffFFFFFnffaaac...ana..",  // 17
  "...aaaaaaFFFFFFFnfaacaaaabna..",  // 18
  "....aCCaaFfFFFFFfnaNcNaaabna..",  // 19
  "....aCaNaaaaFFFFffaNcNasaNna..",  // 20
  "....aaNbbbaaaFFFffacnnaaana...",  // 21
  ".....aaNNNaksaFffa.caaaaNna...",  // 22
  ".......aaaassaaaaa.c...ana....",  // 23
  "........anNaaaNNnac...aNna....",  // 24
  "........aaaaaaaaaac...ana.....",  // 25
  "........avFFFFFFfac..aNna.....",  // 26
  ".......avFFFFFFFffa..ana......",  // 27
  ".......aFFfFFFfffa..aNna......",  // 28
  ".......aaaFfaaFfaaaaNna.......",  // 29
  "........ataaa.aaPpaNnaa.......",  // 30
  "........aPPpa.apPpana.........",  // 31
  "........aPPpa..aPpaa..........",  // 32
  "........aaPpa..aPaa...........",  // 33
  "........ajapa.aaajaa..........",  // 34
  ".......alJja...alJja..........",  // 35
  ".......alJja...alJja..........",  // 36
  ".......aljaa...alJja..........",  // 37
  ".......aJja....aJJja..........",  // 38
  "......aJJJa....aJJJa..........",  // 39
  "......aJJJJJa..aJJJJJa........",  // 40
  "......ajjjjja..ajjjjja........",  // 41
  ".......aaaaa....aaaaa.........",  // 42
];

const F2 = [
  "..............................",  // 0
  "............aaaa..............",  // 1
  "..........aaQUUUa.............",  // 2
  ".........aqQQQUUUa.......a....",  // 3
  "........aqQQQQQQQUa.....ana...",  // 4
  ".......aqQQqssssssa.....ana...",  // 5
  "..aCa.aaqQqsaaSSaSa.....caa...",  // 6
  ".aCaaaqaqqqsCiSSiSka....cana..",  // 7
  "..aCaaqaqqqsSSSmmSa.....cana..",  // 8
  "..aaaaaaaqqassSSSa.....c.ana..",  // 9
  ".aNNnnna..aqqssa.......c.anna.",  // 10
  ".aNnnnaaaaqQUUQqaaa....c..ana.",  // 11
  "..aNnavvfaQUUUQQqqaa..c...ana.",  // 12
  "..aNnavFfaQQQQQqqqaa..c...ana.",  // 13
  "..aNnavFfaqaaaqqqaaa..c..abna.",  // 14
  "...aNavFffFFFFnFffaa.c...abna.",  // 15
  "...aNavFffFFFFFnffaa.c...ana..",  // 16
  "...aaFFfaFFFFFFFnfaaac...ana..",  // 17
  "....aaaaaFfFFFFFfnaacaaaabna..",  // 18
  "....aCCaaFFFFFFFffaNcNaaabna..",  // 19
  "....aCaNaaaaFFFFffaNcNasaNna..",  // 20
  "....aaNbbbaaaFFFfaacnnaaana...",  // 21
  ".....aaNNNaksaFffa.caaaaNna...",  // 22
  ".......aaaassaaaaa.c...ana....",  // 23
  "........anNaaaNNnac...aNna....",  // 24
  "........aaaaaaaaaac...ana.....",  // 25
  "........avFFFFFFfac..aNna.....",  // 26
  ".......avFFFFFFFffa..ana......",  // 27
  ".......aFFfFFFfffa..aNna......",  // 28
  ".......aaaFfaaFfaaaaNna.......",  // 29
  "........ataaa.aaPpaNnaa.......",  // 30
  "........aPPpa.apPpana.........",  // 31
  "........aPPpa..aPpaa..........",  // 32
  "........aaPpa..aPaa...........",  // 33
  "........ajapa.aaajaa..........",  // 34
  ".......alJja...alJja..........",  // 35
  ".......alJja...alJja..........",  // 36
  ".......aljaa...alJja..........",  // 37
  ".......aJja....aJJja..........",  // 38
  "......aJJJa....aJJJa..........",  // 39
  "......aJJJJJa..aJJJJJa........",  // 40
  "......ajjjjja..ajjjjja........",  // 41
  ".......aaaaa....aaaaa.........",  // 42
];

const F3 = [
  "..............................",  // 0
  "............aaaa..............",  // 1
  "..........aaQUUUa.............",  // 2
  ".........aqQQQUUUa.......a....",  // 3
  "........aqQQQQQQQUa.....ana...",  // 4
  ".......aqQQqssssssa.....ana...",  // 5
  "..aCa.aaqQqsaaSSaSa.....caa...",  // 6
  ".aCaaaqaqqqsssSSsSka....cana..",  // 7
  "..aCaqaaqqqsSSSmmSa.....cana..",  // 8
  "..aaaaaaaqqassSSSa.....c.ana..",  // 9
  ".aNNnnna..aqqssa.......c.anna.",  // 10
  ".aNnnnaaaaqQUUQqaaa....c..ana.",  // 11
  "..aNnavvfaQUUUQQqqaa..c...ana.",  // 12
  "..aNnavFfaQQQQQqqqaa..c...ana.",  // 13
  "..aNnavFfaqaaaqqqaaa..c..abna.",  // 14
  "...aNavFffFFFFnFffaa.c...abna.",  // 15
  "...aNavFffFFFFFnffaa.c...ana..",  // 16
  "...aaFFfaFFFFFFFnfaaac...ana..",  // 17
  "....aaaaaFfFFFFFfnaacaaaabna..",  // 18
  "....aCCaaFFFFFFFffaNcNaaabna..",  // 19
  "....aCaNaaaaFFFFffaNcNasaNna..",  // 20
  "....aaNbbbaaaFFFfaacnnaaana...",  // 21
  ".....aaNNNaksaFffa.caaaaNna...",  // 22
  ".......aaaassaaaaa.c...ana....",  // 23
  "........anNaaaNNnac...aNna....",  // 24
  "........aaaaaaaaaac...ana.....",  // 25
  "........avFFFFFFfac..aNna.....",  // 26
  ".......avFFFFFFFffa..ana......",  // 27
  ".......aFFfFFFfffa..aNna......",  // 28
  ".......aaaFfaaFfaaaaNna.......",  // 29
  "........ataaa.aaPpaNnaa.......",  // 30
  "........aPPpa.apPpana.........",  // 31
  "........aPPpa..aPpaa..........",  // 32
  "........aaPpa..aPaa...........",  // 33
  "........ajapa.aaajaa..........",  // 34
  ".......alJja...alJja..........",  // 35
  ".......alJja...alJja..........",  // 36
  ".......aljaa...alJja..........",  // 37
  ".......aJja....aJJja..........",  // 38
  "......aJJJa....aJJJa..........",  // 39
  "......aJJJJJa..aJJJJJa........",  // 40
  "......ajjjjja..ajjjjja........",  // 41
  ".......aaaaa....aaaaa.........",  // 42
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
