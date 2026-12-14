// The tower crews (art/briefs/crews-artist.md), the still: THE WARDEN MAGE'S PRIEST (today src/render/pix/fig-priest.js)
// remastered in the new style at SOLDIER size: three-quarter to screen right, a pale ivory alb to the feet with a band of the
// hall's accent at the hem, a short accent shoulder cape closed by a round gold clasp, a gold girdle, bell sleeves with accent
// cuffs, a tall two-peaked hat (gold band, a gem on the front, two accent ribbons behind the neck), a clean-shaven calm face,
// both hands on a wooden staff planted before him, crowned with a gold cup holding a round gem (the charm).
// NO religious marks: today's stole (a gilt cross near each end) is gone, the hat's gold upright over its band is gone, the
// charm is a round gem in a cup (no cross-piece).
// Idle (4 frames, 3300 ms): F1 the ribbons sway a pixel; F2 the breath (cape, head and hands up 1); F3 breath + ribbons + blink.
// Literal grids written by scratchpad/priest/still.mjs from concept/hero-rig-priest.js's idle (the same stamps), so the still
// and the animation are the same drawing. The bottom row's lower edge is the ground; column 9 is the feet's centre.

export const NAME = "The Warden Mage's priest: today remastered";
export const NOTE = "Today's warden priest (ivory alb, accent cape and cuffs, two-peaked hat, staff with a gem) redrawn in the new style at soldier size; no crosses.";

export const LEGEND = {
  a: "#050824",
  c: "#888381",
  C: "#b4aea4",
  K: "#cdc6b8",
  o: "#989491",
  O: "#c4bfb4",
  P: "#ded9ca",
  t: "#2f566d",
  T: "#40829a",
  U: "#50aac5",
  g: "#806b3a",
  G: "#c0a046",
  s: "#866c5f",
  S: "#b59177",
  k: "#d3a885",
  i: "#376a82",
  w: "#e8ecf4",
  r: "#b0605e",
  e: "#4f362d",
  E: "#6d4831",
  N: "#644e3a",
  x: "#5a8e9b",
  X: "#79c6d0",
  y: "#c8ffff",
  j: "#2a2024",
  J: "#4a3a34",
};

const F0 = [
  "......................",  // 0
  "......................",  // 1
  ".........a............",  // 2
  "........aPa...........",  // 3
  "........aPOa....aaa...",  // 4
  ".......aPOOa...aXXxa..",  // 5
  ".......aPOOOa.aGXyxGa.",  // 6
  "....aa.aPOOOa.aGxxxga.",  // 7
  "...aoOaPOOOOa..aGgga..",  // 8
  "...aoOPOOOOOoa..aaa...",  // 9
  "...aoOOOOOxOoa..aNa...",  // 10
  "...agGGGGGGGga..aNa...",  // 11
  "...aaaaaaaaaaa..aNa...",  // 12
  "...aaEkkkkkSa...aNa...",  // 13
  "...aaEkaakaaa...aNa...",  // 14
  "...aaEewiSwia...aNa...",  // 15
  "...aaeskSSSsSa..aNa...",  // 16
  "...aaesSSSSsa...aNa...",  // 17
  "...aaaaSSrSsa...aNa...",  // 18
  "...aa.asssssa...aNa...",  // 19
  "...aaaaaaaaaaa..aNa...",  // 20
  "...aaUUUUUUaGga.aNa...",  // 21
  "...aaTTTTTaTaaa.aNa...",  // 22
  "...aaTTTUUUttTtaaaa...",  // 23
  "..aaaTTTUTTtaTtaakSa..",  // 24
  "..attttTttttataaaSsa..",  // 25
  "...aaaaaaaaaaaaTaaa...",  // 26
  "....aKCCCaKcacaaaaa...",  // 27
  "....aKCCCaKcacaUUaa...",  // 28
  "....acCCCaCCcaUTakSa..",  // 29
  ".....aGGGaCCCaUTaSsa..",  // 30
  ".....agggacCcatttaa...",  // 31
  "....aKCCCCacaaaaaNa...",  // 32
  "....aKCKCCcaca..aNa...",  // 33
  "....aKCKCCcCca..aNa...",  // 34
  "....aKCKCCcCCca.aNa...",  // 35
  "....aKKCCCcCCca.aNa...",  // 36
  "...aKCKCCCCcCca.aNa...",  // 37
  "...aKCKCCCCcCca.aNa...",  // 38
  "...aKCKCCCCcCca.aNa...",  // 39
  "...aKKCCCCCcCca.aNa...",  // 40
  "..aKCKCCCCCcCccaaNa...",  // 41
  "..aKCKCCCCCcCccaaNa...",  // 42
  "..aKCKCCCCCCcccaaNa...",  // 43
  "..aKKCCCCCCCccccaNa...",  // 44
  "..aKKCCCCCCCccccaNa...",  // 45
  ".aKCKCCCCCCCccccaNa...",  // 46
  ".attttttttttttttaNa...",  // 47
  ".aUUUUUUTTTTTTTTaNa...",  // 48
  ".aaaaaaaaaaaaaaaaNa...",  // 49
  ".....ajjJJJaJJJaaNa...",  // 50
  "......aaaaaaaaa.aaa...",  // 51
];

const F1 = [
  "......................",  // 0
  "......................",  // 1
  ".........a............",  // 2
  "........aPa...........",  // 3
  "........aPOa....aaa...",  // 4
  ".......aPOOa...aXXxa..",  // 5
  ".......aPOOOa.aGXyxGa.",  // 6
  "....aa.aPOOOa.aGxxxga.",  // 7
  "...aoOaPOOOOa..aGgga..",  // 8
  "...aoOPOOOOOoa..aaa...",  // 9
  "...aoOOOOOxOoa..aNa...",  // 10
  "...agGGGGGGGga..aNa...",  // 11
  "...aaaaaaaaaaa..aNa...",  // 12
  "...aaEkkkkkSa...aNa...",  // 13
  "...aaEkaakaaa...aNa...",  // 14
  "...aaEewiSwia...aNa...",  // 15
  "...aaeskSSSsSa..aNa...",  // 16
  "..ataesSSSSsa...aNa...",  // 17
  "..aa.aaSSrSsa...aNa...",  // 18
  "..aa..asssssa...aNa...",  // 19
  "..aa.aaaaaaaaa..aNa...",  // 20
  "..aaaUUUUUUaGga.aNa...",  // 21
  "..aaUTTTTTaTaaa.aNa...",  // 22
  "..aaUTTTUUUttTtaaaa...",  // 23
  "..aaTTTTUTTtaTtaakSa..",  // 24
  "..attttTttttataaaSsa..",  // 25
  "...aaaaaaaaaaaaTaaa...",  // 26
  "....aKCCCaKcacaaaaa...",  // 27
  "....aKCCCaKcacaUUaa...",  // 28
  "....acCCCaCCcaUTakSa..",  // 29
  ".....aGGGaCCCaUTaSsa..",  // 30
  ".....agggacCcatttaa...",  // 31
  "....aKCCCCacaaaaaNa...",  // 32
  "....aKCKCCcaca..aNa...",  // 33
  "....aKCKCCcCca..aNa...",  // 34
  "....aKCKCCcCCca.aNa...",  // 35
  "....aKKCCCcCCca.aNa...",  // 36
  "...aKCKCCCCcCca.aNa...",  // 37
  "...aKCKCCCCcCca.aNa...",  // 38
  "...aKCKCCCCcCca.aNa...",  // 39
  "...aKKCCCCCcCca.aNa...",  // 40
  "..aKCKCCCCCcCccaaNa...",  // 41
  "..aKCKCCCCCcCccaaNa...",  // 42
  "..aKCKCCCCCCcccaaNa...",  // 43
  "..aKKCCCCCCCccccaNa...",  // 44
  "..aKKCCCCCCCccccaNa...",  // 45
  ".aKCKCCCCCCCccccaNa...",  // 46
  ".attttttttttttttaNa...",  // 47
  ".aUUUUUUTTTTTTTTaNa...",  // 48
  ".aaaaaaaaaaaaaaaaNa...",  // 49
  ".....ajjJJJaJJJaaNa...",  // 50
  "......aaaaaaaaa.aaa...",  // 51
];

const F2 = [
  "......................",  // 0
  ".........a............",  // 1
  "........aPa...........",  // 2
  "........aPOa..........",  // 3
  ".......aPOOa....aaa...",  // 4
  ".......aPOOOa..aXXxa..",  // 5
  "....aa.aPOOOa.aGXyxGa.",  // 6
  "...aoOaPOOOOa.aGxxxga.",  // 7
  "...aoOPOOOOOoa.aGgga..",  // 8
  "...aoOOOOOxOoa..aaa...",  // 9
  "...agGGGGGGGga..aNa...",  // 10
  "...aaaaaaaaaaa..aNa...",  // 11
  "...aaEkkkkkSa...aNa...",  // 12
  "...aaEkaakaaa...aNa...",  // 13
  "...aaEewiSwia...aNa...",  // 14
  "...aaeskSSSsSa..aNa...",  // 15
  "...aaesSSSSsa...aNa...",  // 16
  "...aaaaSSrSsa...aNa...",  // 17
  "...aa.asssssa...aNa...",  // 18
  "...aaaaaaaaaaa..aNa...",  // 19
  "...aaUUUUUUaGga.aNa...",  // 20
  "...aaTTTTTaTaaa.aNa...",  // 21
  "...aaTTTUUUttTtaaNa...",  // 22
  "..aaaTTTUTTtaTtaaaa...",  // 23
  "..attttTttttataaakSa..",  // 24
  "...aaaaaaaaaaaaTaSsa..",  // 25
  "....aKCCCaKcacataaa...",  // 26
  "....aKCCCaKcacaaaaa...",  // 27
  "....aKCCCaCCcaUUakSa..",  // 28
  "....acCCCaCCCaUTaSsa..",  // 29
  ".....aGGGacCcatttaa...",  // 30
  ".....aggggacaaaaaaa...",  // 31
  "....aKCCCCCaca..aNa...",  // 32
  "....aKCKCCcCca..aNa...",  // 33
  "....aKCKCCcCca..aNa...",  // 34
  "....aKCKCCcCCca.aNa...",  // 35
  "....aKKCCCcCCca.aNa...",  // 36
  "...aKCKCCCCcCca.aNa...",  // 37
  "...aKCKCCCCcCca.aNa...",  // 38
  "...aKCKCCCCcCca.aNa...",  // 39
  "...aKKCCCCCcCca.aNa...",  // 40
  "..aKCKCCCCCcCccaaNa...",  // 41
  "..aKCKCCCCCcCccaaNa...",  // 42
  "..aKCKCCCCCCcccaaNa...",  // 43
  "..aKKCCCCCCCccccaNa...",  // 44
  "..aKKCCCCCCCccccaNa...",  // 45
  ".aKCKCCCCCCCccccaNa...",  // 46
  ".attttttttttttttaNa...",  // 47
  ".aUUUUUUTTTTTTTTaNa...",  // 48
  ".aaaaaaaaaaaaaaaaNa...",  // 49
  ".....ajjJJJaJJJaaNa...",  // 50
  "......aaaaaaaaa.aaa...",  // 51
];

const F3 = [
  "......................",  // 0
  ".........a............",  // 1
  "........aPa...........",  // 2
  "........aPOa..........",  // 3
  ".......aPOOa....aaa...",  // 4
  ".......aPOOOa..aXXxa..",  // 5
  "....aa.aPOOOa.aGXyxGa.",  // 6
  "...aoOaPOOOOa.aGxxxga.",  // 7
  "...aoOPOOOOOoa.aGgga..",  // 8
  "...aoOOOOOxOoa..aaa...",  // 9
  "...agGGGGGGGga..aNa...",  // 10
  "...aaaaaaaaaaa..aNa...",  // 11
  "...aaEkkkkkSa...aNa...",  // 12
  "...aaEkkkkkSa...aNa...",  // 13
  "...aaEeaaSaaa...aNa...",  // 14
  "...aaeskSSSsSa..aNa...",  // 15
  "..ataesSSSSsa...aNa...",  // 16
  "..aa.aaSSrSsa...aNa...",  // 17
  "..aa..asssssa...aNa...",  // 18
  "..aa.aaaaaaaaa..aNa...",  // 19
  "..aaaUUUUUUaGga.aNa...",  // 20
  "..aaUTTTTTaTaaa.aNa...",  // 21
  "..aaUTTTUUUttTtaaNa...",  // 22
  "..aaTTTTUTTtaTtaaaa...",  // 23
  "..attttTttttataaakSa..",  // 24
  "...aaaaaaaaaaaaTaSsa..",  // 25
  "....aKCCCaKcacataaa...",  // 26
  "....aKCCCaKcacaaaaa...",  // 27
  "....aKCCCaCCcaUUakSa..",  // 28
  "....acCCCaCCCaUTaSsa..",  // 29
  ".....aGGGacCcatttaa...",  // 30
  ".....aggggacaaaaaaa...",  // 31
  "....aKCCCCCaca..aNa...",  // 32
  "....aKCKCCcCca..aNa...",  // 33
  "....aKCKCCcCca..aNa...",  // 34
  "....aKCKCCcCCca.aNa...",  // 35
  "....aKKCCCcCCca.aNa...",  // 36
  "...aKCKCCCCcCca.aNa...",  // 37
  "...aKCKCCCCcCca.aNa...",  // 38
  "...aKCKCCCCcCca.aNa...",  // 39
  "...aKKCCCCCcCca.aNa...",  // 40
  "..aKCKCCCCCcCccaaNa...",  // 41
  "..aKCKCCCCCcCccaaNa...",  // 42
  "..aKCKCCCCCCcccaaNa...",  // 43
  "..aKKCCCCCCCccccaNa...",  // 44
  "..aKKCCCCCCCccccaNa...",  // 45
  ".aKCKCCCCCCCccccaNa...",  // 46
  ".attttttttttttttaNa...",  // 47
  ".aUUUUUUTTTTTTTTaNa...",  // 48
  ".aaaaaaaaaaaaaaaaNa...",  // 49
  ".....ajjJJJaJJJaaNa...",  // 50
  "......aaaaaaaaa.aaa...",  // 51
];

export const CLIPS = {
  idle: { ms: 3300, frames: [F0, F1, F2, F3] },
};
