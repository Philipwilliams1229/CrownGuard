// The roster, the heroes' followers (art/briefs/roster-followers.md, step 1): YSOLDE'S APPRENTICE, TODAY REMASTERED.
// Today's figure (src/render/pix/fig-mage.js variant "1|ysolde": the Wizard Spire's level-1 mage in Ysolde's robe, a short
// pointed hat, a young bare face, no staff, the orb floating over his open palm) redrawn in the new style
// (art/CHARACTER-DESIGN.md) at SOLDIER size: 41 rows from the hat brim to the sole (the squire's class), the hat's cone above, 51 tall.
// The palm under the floating orb is lit by it (f / F, the cast's light at its faintest).
// One navy line; Ysolde's storm indigo robe, her slate (the cowl's cloth) for the hat, her STORM BLUE as the signature
// in three places (hat band, cuffs, hem band) and in the orb; her plum belt with a silver buckle; brown hair. Plainer
// and smaller than Ysolde: no staff, no cowl, no crystal, one band.
// HOW HE CARRIES HIS MAGIC: the conjuring hand (the far arm, the game's aA) held palm up before his belt, out from the
// robe, the orb a hand's breadth over it; the near hand cupped toward it over the belt. End on: toward us the orb hand
// is on screen right before his hip, from behind on screen left, out from the robe so the orb shows past his hip.
// Idle (4 frames, 1600 ms): F1 the hat's tip sways a pixel; F2 the breath (shoulders, arms, head and orb up 1 px);
// F3 breath + sway + a blink.
// These grids are concept/hero-rig-apprentice.js's own idle, written out by scratchpad/apprentice/gen-still.mjs, so the
// animated figure and the design are the same pixels.

export const NAME = "Ysolde's apprentice: today remastered";
export const NOTE = "Today's level-1 Spire apprentice in Ysolde's robe, redrawn in the new style at soldier size: pointed slate hat, storm-blue bands, the orb over his palm.";

export const LEGEND = {
  a: "#050824",
  q: "#37387a",
  Q: "#55579f",
  V: "#7d82be",
  s: "#354064",
  S: "#56638e",
  T: "#7f8eb6",
  c: "#2f67a6",
  C: "#62a6dc",
  h: "#3f2a28",
  H: "#6a4636",
  J: "#8e6448",
  k: "#8a5f5c",
  K: "#b98a78",
  L: "#d6ad96",
  i: "#3a7fd0",
  w: "#e8ecf4",
  r: "#b0605e",
  p: "#3d2b44",
  P: "#6a4c6e",
  m: "#8592a5",
  b: "#2a2944",
  B: "#4d4b72",
  x: "#62a6dc",
  y: "#eaf8ff",
  z: "#a6dcff",
  f: "#c4aebc",
  F: "#e2d8ee"
};

const F0 = [
  "...........................",  // 0
  "...........................",  // 1
  "........aa.................",  // 2
  ".......aTa.................",  // 3
  ".......aTSa................",  // 4
  "........aTSa...............",  // 5
  "........aTSsa..............",  // 6
  ".......aTSSsa..............",  // 7
  ".......aTTSSsa.............",  // 8
  "......aTTSSSSsa............",  // 9
  "......aCCCCCcca............",  // 10
  "....aaTTTSSSSssaa..........",  // 11
  "....asssssssssssa..........",  // 12
  ".....aaaaaaaaaaa...........",  // 13
  "......aHJLLLLKa............",  // 14
  "......aHhaaLaaa............",  // 15
  "......aHhwiKwia............",  // 16
  "......aHhLKKKkKa...........",  // 17
  "......ahhKKKKka............",  // 18
  "......aahaKrKka............",  // 19
  "......ahaakkkaaa...........",  // 20
  ".....aaaaakkaVVqa..........",  // 21
  "....aVVqaaaaaqqqa..........",  // 22
  "....aVQqqVVVVVqqa..........",  // 23
  "....aqQqqVQQQqqqa...zzx....",  // 24
  ".....aqQqaQQQqqqa..zyyzx...",  // 25
  ".....aQVqaQQQqqqa..zyyxx...",  // 26
  ".....aaqQqaQQqqqa..xzxxx...",  // 27
  ".....aqaQqaaaaaqaa..xxx....",  // 28
  "......aaqQaVVqCqVqaa.......",  // 29
  "......aaaqaqqaCaKkaC.......",  // 30
  "......aPPaaaqaCakkaaaaaa...",  // 31
  "......appppmaaCaaaCaFfffa..",  // 32
  ".....aaaaaaaaaaa..C.akkka..",  // 33
  ".....aVQQVqQqqqa.....aaa...",  // 34
  ".....aVQQVqQqqqqa..........",  // 35
  ".....aVQQVqQqqqqa..........",  // 36
  ".....aVQVqQQqqqqa..........",  // 37
  "....aVQQVqQQqqqqa..........",  // 38
  "....aVQQVqQQqqqqa..........",  // 39
  "....aVQQVqQQqqqqa..........",  // 40
  "....aVQVqQQQqqqqqa.........",  // 41
  "....aVQVqQQQqqqqqa.........",  // 42
  "...aVQQVqQQQqqqqqa.........",  // 43
  "...aVQQVqQQQqqqqqa.........",  // 44
  "...aVQVqQQQQqqqqqa.........",  // 45
  "...aVQVqQQQQqqqqqa.........",  // 46
  "...aVQVqQQQQqqqqqa.........",  // 47
  "..aVQQQCCcccccccca.........",  // 48
  "..aCCCCaaaaaaaaaaa.........",  // 49
  "..aaaaa.aBBbaBba...........",  // 50
  "........abBbbabba..........",  // 51
  ".........aaaaaaa...........",  // 52
];

const F1 = [
  "...........................",  // 0
  "...........................",  // 1
  ".......aa..................",  // 2
  "......aTa..................",  // 3
  "......aTSa.................",  // 4
  ".......aTSa................",  // 5
  ".......aTSsa...............",  // 6
  "......aTSSsa...............",  // 7
  ".......aTTSSsa.............",  // 8
  "......aTTSSSSsa............",  // 9
  "......aCCCCCcca............",  // 10
  "....aaTTTSSSSssaa..........",  // 11
  "....asssssssssssa..........",  // 12
  ".....aaaaaaaaaaa...........",  // 13
  "......aHJLLLLKa............",  // 14
  "......aHhaaLaaa............",  // 15
  "......aHhwiKwia............",  // 16
  "......aHhLKKKkKa...........",  // 17
  "......ahhKKKKka............",  // 18
  "......aahaKrKka............",  // 19
  "......ahaakkkaaa...........",  // 20
  ".....aaaaakkaVVqa..........",  // 21
  "....aVVqaaaaaqqqa..........",  // 22
  "....aVQqqVVVVVqqa..........",  // 23
  "....aqQqqVQQQqqqa...zzx....",  // 24
  ".....aqQqaQQQqqqa..zyyzx...",  // 25
  ".....aQVqaQQQqqqa..zyyxx...",  // 26
  ".....aaqQqaQQqqqa..xzxxx...",  // 27
  ".....aqaQqaaaaaqaa..xxx....",  // 28
  "......aaqQaVVqCqVqaa.......",  // 29
  "......aaaqaqqaCaKkaC.......",  // 30
  "......aPPaaaqaCakkaaaaaa...",  // 31
  "......appppmaaCaaaCaFfffa..",  // 32
  ".....aaaaaaaaaaa..C.akkka..",  // 33
  ".....aVQQVqQqqqa.....aaa...",  // 34
  ".....aVQQVqQqqqqa..........",  // 35
  ".....aVQQVqQqqqqa..........",  // 36
  ".....aVQVqQQqqqqa..........",  // 37
  "....aVQQVqQQqqqqa..........",  // 38
  "....aVQQVqQQqqqqa..........",  // 39
  "....aVQQVqQQqqqqa..........",  // 40
  "....aVQVqQQQqqqqqa.........",  // 41
  "....aVQVqQQQqqqqqa.........",  // 42
  "...aVQQVqQQQqqqqqa.........",  // 43
  "...aVQQVqQQQqqqqqa.........",  // 44
  "...aVQVqQQQQqqqqqa.........",  // 45
  "...aVQVqQQQQqqqqqa.........",  // 46
  "...aVQVqQQQQqqqqqa.........",  // 47
  "..aVQQQCCcccccccca.........",  // 48
  "..aCCCCaaaaaaaaaaa.........",  // 49
  "..aaaaa.aBBbaBba...........",  // 50
  "........abBbbabba..........",  // 51
  ".........aaaaaaa...........",  // 52
];

const F2 = [
  "...........................",  // 0
  "........aa.................",  // 1
  ".......aTa.................",  // 2
  ".......aTSa................",  // 3
  "........aTSa...............",  // 4
  "........aTSsa..............",  // 5
  ".......aTSSsa..............",  // 6
  ".......aTTSSsa.............",  // 7
  "......aTTSSSSsa............",  // 8
  "......aCCCCCcca............",  // 9
  "....aaTTTSSSSssaa..........",  // 10
  "....asssssssssssa..........",  // 11
  ".....aaaaaaaaaaa...........",  // 12
  "......aHJLLLLKa............",  // 13
  "......aHhaaLaaa............",  // 14
  "......aHhwiKwia............",  // 15
  "......aHhLKKKkKa...........",  // 16
  "......ahhKKKKka............",  // 17
  "......aahaKrKka............",  // 18
  "......ahaakkkaaa...........",  // 19
  ".....aaaaakkaVVqa..........",  // 20
  "....aVVqaaaaaqqqa..........",  // 21
  "....aVQqqVVVVVqqa..........",  // 22
  "....aqQqqVQQQqqqa...zzx....",  // 23
  ".....aqQqaQQQqqqa..zyyzx...",  // 24
  ".....aQVqaQQQqqqa..zyyxx...",  // 25
  ".....aaqQqaQQqqqa..xzxxx...",  // 26
  ".....aVaQqaaaaaqaa..xxx....",  // 27
  ".....aqaqQaVVqCqVqaa.......",  // 28
  "......aVaqaqqaCaKkaC.......",  // 29
  "......aaaaaaqaCakkaaaaaa...",  // 30
  "......aPPPPmaaCaaaCaFfffa..",  // 31
  "......appppmmppa..C.akkka..",  // 32
  ".....aaaaaaaaaaa.....aaa...",  // 33
  ".....aVQQVqQqqqa...........",  // 34
  ".....aVQQVqQqqqqa..........",  // 35
  ".....aVQQVqQqqqqa..........",  // 36
  ".....aVQVqQQqqqqa..........",  // 37
  "....aVQQVqQQqqqqa..........",  // 38
  "....aVQQVqQQqqqqa..........",  // 39
  "....aVQQVqQQqqqqa..........",  // 40
  "....aVQVqQQQqqqqqa.........",  // 41
  "....aVQVqQQQqqqqqa.........",  // 42
  "...aVQQVqQQQqqqqqa.........",  // 43
  "...aVQQVqQQQqqqqqa.........",  // 44
  "...aVQVqQQQQqqqqqa.........",  // 45
  "...aVQVqQQQQqqqqqa.........",  // 46
  "...aVQVqQQQQqqqqqa.........",  // 47
  "..aVQQQCCcccccccca.........",  // 48
  "..aCCCCaaaaaaaaaaa.........",  // 49
  "..aaaaa.aBBbaBba...........",  // 50
  "........abBbbabba..........",  // 51
  ".........aaaaaaa...........",  // 52
];

const F3 = [
  "...........................",  // 0
  ".......aa..................",  // 1
  "......aTa..................",  // 2
  "......aTSa.................",  // 3
  ".......aTSa................",  // 4
  ".......aTSsa...............",  // 5
  "......aTSSsa...............",  // 6
  ".......aTTSSsa.............",  // 7
  "......aTTSSSSsa............",  // 8
  "......aCCCCCcca............",  // 9
  "....aaTTTSSSSssaa..........",  // 10
  "....asssssssssssa..........",  // 11
  ".....aaaaaaaaaaa...........",  // 12
  "......aHJLLLLKa............",  // 13
  "......aHhLLLLKa............",  // 14
  "......aHhaaKaaa............",  // 15
  "......aHhLKKKkKa...........",  // 16
  "......ahhKKKKka............",  // 17
  "......aahaKrKka............",  // 18
  "......ahaakkkaaa...........",  // 19
  ".....aaaaakkaVVqa..........",  // 20
  "....aVVqaaaaaqqqa..........",  // 21
  "....aVQqqVVVVVqqa..........",  // 22
  "....aqQqqVQQQqqqa...zzx....",  // 23
  ".....aqQqaQQQqqqa..zyyzx...",  // 24
  ".....aQVqaQQQqqqa..zyyxx...",  // 25
  ".....aaqQqaQQqqqa..xzxxx...",  // 26
  ".....aVaQqaaaaaqaa..xxx....",  // 27
  ".....aqaqQaVVqCqVqaa.......",  // 28
  "......aVaqaqqaCaKkaC.......",  // 29
  "......aaaaaaqaCakkaaaaaa...",  // 30
  "......aPPPPmaaCaaaCaFfffa..",  // 31
  "......appppmmppa..C.akkka..",  // 32
  ".....aaaaaaaaaaa.....aaa...",  // 33
  ".....aVQQVqQqqqa...........",  // 34
  ".....aVQQVqQqqqqa..........",  // 35
  ".....aVQQVqQqqqqa..........",  // 36
  ".....aVQVqQQqqqqa..........",  // 37
  "....aVQQVqQQqqqqa..........",  // 38
  "....aVQQVqQQqqqqa..........",  // 39
  "....aVQQVqQQqqqqa..........",  // 40
  "....aVQVqQQQqqqqqa.........",  // 41
  "....aVQVqQQQqqqqqa.........",  // 42
  "...aVQQVqQQQqqqqqa.........",  // 43
  "...aVQQVqQQQqqqqqa.........",  // 44
  "...aVQVqQQQQqqqqqa.........",  // 45
  "...aVQVqQQQQqqqqqa.........",  // 46
  "...aVQVqQQQQqqqqqa.........",  // 47
  "..aVQQQCCcccccccca.........",  // 48
  "..aCCCCaaaaaaaaaaa.........",  // 49
  "..aaaaa.aBBbaBba...........",  // 50
  "........abBbbabba..........",  // 51
  ".........aaaaaaa...........",  // 52
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
