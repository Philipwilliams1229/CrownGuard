// Hero style round 22 (art/briefs/hero-style.md, "# Round 22", step A2 "side"): Ysolde the Stormcaller in true PROFILE
// facing screen-RIGHT, on the picked figure (concept/hero-new-ysolde-mouth-2.js: its LEGEND letter for letter, its staff
// head copied pixel for pixel). Grid 40 x 56. Written by scratchpad/ysolde_side/gen.mjs.

export const NAME = "Ysolde the Stormcaller, new direction, side view (profile, facing right): stand and walk";
export const NOTE = "Profile facing right: one blue eye under a navy lash, nose bump, rose mouth; silver hair down her back, slate mantle, indigo robe, the staff upright in her near fist ahead of her face.";

export const LEGEND = {
  // the one line: very dark navy
  a: "#050824",
  // robe (storm indigo): dark, body, light
  q: "#37387a", Q: "#55579f", V: "#7d82be",
  // mantle (slate storm cloth): dark, body, light
  s: "#354064", S: "#56638e", T: "#7f8eb6",
  // hair (pale): dark, body, light
  h: "#767ba2", H: "#a4aac8", I: "#c2c8dc",
  // skin: dark, body, light
  k: "#8a5f5c", K: "#b98a78", L: "#d6ad96",
  // storm blue (crystal, gem, hem band): dark, body, light (the spell light)
  c: "#2f67a6", C: "#62a6dc", X: "#a6dcff",
  // silver (cup, clasp, buckle): dark, mid, light, glint
  d: "#4d5e79", m: "#8592a5", l: "#b3c0ce", w: "#dde5f1",
  // belt (plum): dark, body
  p: "#3d2b44", P: "#6a4c6e",
  // wood (the staff): dark, body, light
  n: "#4b3a34", N: "#7c604c", O: "#a08062",
  // boots: dark, body
  b: "#2a2944", B: "#4d4b72",
  // the eyes: storm-blue iris (its glint is the crystal's light, X)
  i: "#3a7fd0",
  // the lips: a muted rose
  r: "#b0605e",
};


const STAND_0 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "...........aIIaSSSSSSSSSsa....aNna......",  // 22
  "...........aHHaSSSSSSSSaaa....aNna......",  // 23
  "...........aHIaSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  "..........aHHaaaaaaaaaaaa.....aNna......",  // 31
  "..........aIa.aVQQQQQQQqa.....aNna......",  // 32
  "..........aHa.aQQQQQQQQqa.....aNna......",  // 33
  "..........aa..aQQQQQQQQqa.....aNna......",  // 34
  "..............aVQQQQQQQqa.....aNna......",  // 35
  "..............aQQQQQQQQqa.....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  ".............aVQQQQQQQQQqa....aNna......",  // 39
  ".............aVQQQQQQQQQqa....aNna......",  // 40
  ".............aVQQQQQQQQQqa....aNna......",  // 41
  ".............aVQQQQQQQQQqa....aNna......",  // 42
  ".............aVQQQQQQQQQqa....aNna......",  // 43
  ".............aVQQQQQQQQQqa....aOna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aNna......",  // 47
  ".............aVQQQQQQQQQQqa...aNna......",  // 48
  "............aVQQQQQQQQQQQqa...aNna......",  // 49
  "............aCCCCCCCcccccca...aNna......",  // 50
  "............aQQQQQQQQQQQQQa....ala......",  // 51
  "............aaaaaaaaaaaaaaa....ama......",  // 52
  "................abbaaBBa.......ama......",  // 53
  "...............abbaaBBbbBa.....ama......",  // 54
  "...............aaaaaaaaaa.......aa......",  // 55
];

const STAND_1 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLLKka.....aOna......",  // 12
  "...........aHHHhhhhaaaaka.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "...........aIIaSSSSSSSSSsa....aNna......",  // 22
  "...........aHHaSSSSSSSSaaa....aNna......",  // 23
  "...........aHIaSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  "..........aHHaaaaaaaaaaaa.....aNna......",  // 31
  "..........aIa.aVQQQQQQQqa.....aNna......",  // 32
  "..........aHa.aQQQQQQQQqa.....aNna......",  // 33
  "..........aa..aQQQQQQQQqa.....aNna......",  // 34
  "..............aVQQQQQQQqa.....aNna......",  // 35
  "..............aQQQQQQQQqa.....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  ".............aVQQQQQQQQQqa....aNna......",  // 39
  ".............aVQQQQQQQQQqa....aNna......",  // 40
  ".............aVQQQQQQQQQqa....aNna......",  // 41
  ".............aVQQQQQQQQQqa....aNna......",  // 42
  ".............aVQQQQQQQQQqa....aNna......",  // 43
  ".............aVQQQQQQQQQqa....aOna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aNna......",  // 47
  ".............aVQQQQQQQQQQqa...aNna......",  // 48
  "............aVQQQQQQQQQQQqa...aNna......",  // 49
  "............aCCCCCCCcccccca...aNna......",  // 50
  "............aQQQQQQQQQQQQQa....ala......",  // 51
  "............aaaaaaaaaaaaaaa....ama......",  // 52
  "................abbaaBBa.......ama......",  // 53
  "...............abbaaBBbbBa.....ama......",  // 54
  "...............aaaaaaaaaa.......aa......",  // 55
];

const WALK_0 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "..........aHIaSSSSSSSSSSsa....aNna......",  // 22
  "..........aIHaSSSSSSSSSaaa....aNna......",  // 23
  "..........aHHaSSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  ".........aHHa.aaaaaaaaaaaa....aNna......",  // 31
  ".........aHa..aVQQQQQQQqaaa...aNna......",  // 32
  ".........aHa..aQQQQQQQQqaka...aNna......",  // 33
  ".........aa...aQQQQqaVQqaka...aNna......",  // 34
  "..............aVQQQqaVQQqaa...aNna......",  // 35
  "..............aQQQQQqaVQqa....aNna......",  // 36
  ".............aVQQQQQqaVQqa....aNna......",  // 37
  ".............aVQQQQQqaVQqa....aNna......",  // 38
  ".............aVQQQQQqaVQqa....aNna......",  // 39
  ".............aVQQQQQQqaVqa....aNna......",  // 40
  ".............aVQQQQQQqaVQqa...aNna......",  // 41
  ".............aVQQQQQQqaVQqa...aNna......",  // 42
  ".............aVQQQQQQQqaVqa...aNna......",  // 43
  ".............aVQQQQQQQqaVqa...aOna......",  // 44
  "............aVQQQQQQQQqaVqa...aOna......",  // 45
  "............aVQQQQQQQQqaVQqa..aOna......",  // 46
  "............aVQQQQQQQQQqaVqa..aNna......",  // 47
  "............aVQQQQQQQQQqaVqa..aNna......",  // 48
  "............aVQQQQQQQQQQQQqa..aNna......",  // 49
  "...........aCCCCCCCCcccccccca.aNna......",  // 50
  "...........aQQQQQQQQQQQQQQQQa..ala......",  // 51
  "...........aaaaaaaaaaaaaaaaaa..ama......",  // 52
  ".............abbaaba...aBBa....ama......",  // 53
  ".............aaaaaa...aBBbbBa..ama......",  // 54
  "......................aaaaaa....aa......",  // 55
];

const WALK_1 = [
  "........................................",  // 0
  "...............................aa.......",  // 1
  "..............................aCca......",  // 2
  ".............................aCXCa......",  // 3
  ".............................aXXCca.....",  // 4
  ".............................aCXcca.....",  // 5
  "...............aaaaaa.......amaCcada....",  // 6
  "..............aHIIIIHa......alaaaada....",  // 7
  ".............aHIIIIIHHa.....allmmdda....",  // 8
  "............aHIIIHHHHHha.....awmdda.....",  // 9
  "............aHIIHHHHhhhha....amddda.....",  // 10
  "...........aHIIHHHhhaaaa......aaaa......",  // 11
  "...........aHIHHhhhaLLKa......aOna......",  // 12
  "...........aHIHHhhhaLaaka.....aOna......",  // 13
  "...........aHHHhhhhaLXika.....aOna......",  // 14
  "...........aHHHhhhhaKKKKKa....aOna......",  // 15
  "...........aHHhhhhhakKKka.....aNna......",  // 16
  "...........aHHhhhhaKKKrka.....aNna......",  // 17
  "...........aHHhhhhaakKka......aNna......",  // 18
  "...........aHHhhhhhaSaKkaa....aNna......",  // 19
  "...........aHHaSSSSSSSSwma....aNna......",  // 20
  "...........aHIaSSSSSSSSCca....aNna......",  // 21
  "..........aHIaSSSSSSSSSSsa....aNna......",  // 22
  "..........aIHaSSSSSSSSSSsa....aNna......",  // 23
  "..........aHHaSSSSSSSSSaaa....aNna......",  // 24
  "..........aHHaSSSSSSaaaQqa..aaaaaa......",  // 25
  "..........aIHaSSSaaaVqaaaaaaQaLKKa......",  // 26
  "..........aHIaaaaQQaaaVQQQQQQaKKka......",  // 27
  "..........aIHa.aVQQaVVaQQQQqaakkka......",  // 28
  ".........aIHa..aaaaaaaaaaQQqaaaaaa......",  // 29
  ".........aIHa..aPPPPPallaaaaa.aNna......",  // 30
  ".........aHHa.aapppppamma.....aNna......",  // 31
  ".........aHIa.aaaaaaaaaaa.....aNna......",  // 32
  ".........aHa..aQQQQQQQQqaa....aNna......",  // 33
  "........aIa...aQQQQQQQQqaa....aNna......",  // 34
  "........aa....aVQQQQQQQqaa....aNna......",  // 35
  "..............aQQQQQQQQqaa....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  "..............aQQQQQQQQQqa....aNna......",  // 39
  "..............aVQQQQQQQQqa....aNna......",  // 40
  "..............aVQQQQQQQQqa....aNna......",  // 41
  "..............aVQQQQQQQQqa....aNna......",  // 42
  "..............aVQQQQQQQQqa....aNna......",  // 43
  "..............aVQQQQQQQQqa....aNna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aOna......",  // 47
  ".............aVQQQQQQQQQqa....aNna......",  // 48
  ".............aVQQQQQQQQQQqa...aNna......",  // 49
  ".............aCCCCCCcccccca...aNna......",  // 50
  ".............aQQQQQQQQQQQQa...aNna......",  // 51
  ".............aaaaaaaaaaaaaa....ala......",  // 52
  "...............abbaabaBBa......ama......",  // 53
  "...............aaaaaaBBbbBa....ama......",  // 54
  "....................aaaaaa.....ama......",  // 55
];

const WALK_2 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "..........aHIaSSSSSSSSSSsa....aNna......",  // 22
  "..........aIHaSSSSSSSSSaaa....aNna......",  // 23
  "..........aHHaSSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  ".........aHHa.aaaaaaaaaaa.....aNna......",  // 31
  ".........aHa..aVQQQQQQQqa.....aNna......",  // 32
  ".........aHa..aQQQQQQQQqa.....aNna......",  // 33
  ".........aa...aQQQQQQQQqa.....aNna......",  // 34
  "..............aVQQQQQQQqa.....aNna......",  // 35
  "..............aQQQQQQQQqa.....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  "..............aQQQQQQQQQqa....aNna......",  // 39
  "..............aVQQQQQQQQqa....aNna......",  // 40
  "..............aVQQQQQQQQqa....aNna......",  // 41
  "..............aVQQQQQQQQqa....aNna......",  // 42
  "..............aVQQQQQQQQqa....aNna......",  // 43
  "..............aVQQQQQQQQqa....aOna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aNna......",  // 47
  ".............aVQQQQQQQQQQqa...aNna......",  // 48
  ".............aVQQQQQQQQQQqa...aNna......",  // 49
  ".............aCCCCCCcccccca...aNna......",  // 50
  ".............aQQQQQQQQQQQQa....ala......",  // 51
  ".............aaaaaaaaaaaaaa....ama......",  // 52
  "..................aaBBaa.......ama......",  // 53
  "..................aBBbbBa......ama......",  // 54
  "..................aaaaaa........aa......",  // 55
];

const WALK_3 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "...........aIIaSSSSSSSSSsa....aNna......",  // 22
  "...........aHHaSSSSSSSSaaa....aNna......",  // 23
  "...........aHIaSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  "..........aHHaaaaaaaaaaaa.....aNna......",  // 31
  "..........aIa.aVQQQQQQQqa.....aNna......",  // 32
  "..........aHa.aQQQQQQQQqa.....aNna......",  // 33
  "..........aa..aQQQQQQQQqa.....aNna......",  // 34
  "..............aVQQQQQQQqa.....aNna......",  // 35
  "..............aQQQQQQQQqa.....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  "..............aQQQQQQQQQqa....aNna......",  // 39
  "..............aVQQQQQQQQqa....aNna......",  // 40
  "..............aVQQQQQQQQqa....aNna......",  // 41
  "..............aVQQQQQQQQqa....aNna......",  // 42
  "..............aVQQQQQQQQqa....aNna......",  // 43
  "..............aVQQQQQQQQqa....aOna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aNna......",  // 47
  ".............aVQQQQQQQQQQqa...aNna......",  // 48
  ".............aVQQQQQQQQQQqa...aNna......",  // 49
  ".............aCCCCCCcccccca...aNna......",  // 50
  ".............aQQQQQQQQQQQQa....ala......",  // 51
  ".............aaaaaaaaaaaaaa....ama......",  // 52
  ".................aBBabbaaba....ama......",  // 53
  "................aBBbbBaaaa.....ama......",  // 54
  "................aaaaaa..........aa......",  // 55
];

const WALK_4 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "..........aHIaSSSSSSSSSSsa....aNna......",  // 22
  "..........aIHaSSSSSSSSSaaa....aNna......",  // 23
  "..........aHHaSSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHaaaaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIaaaPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  ".........aHHaaaaaaaaaaaaa.....aNna......",  // 31
  ".........aHaaqaVQQQQQQQqa.....aNna......",  // 32
  ".........aHaqqaQQQQQQQQqa.....aNna......",  // 33
  ".........aaaaaaQQQQqaVQqa.....aNna......",  // 34
  "...........aKkaVQQQqaVQQqa....aNna......",  // 35
  "...........akkaQQQqaVQQQqa....aNna......",  // 36
  "...........aaaVQQQqaVQQQqa....aNna......",  // 37
  ".............aVQQQqaVQQQqa....aNna......",  // 38
  ".............aVQQqaVQQQQqa....aNna......",  // 39
  ".............aVQQqaVQQQQqa....aNna......",  // 40
  ".............aVQQqaVQQQQQqa...aNna......",  // 41
  ".............aVQqaVQQQQQQqa...aNna......",  // 42
  ".............aVQqaVQQQQQQqa...aNna......",  // 43
  ".............aVqaVQQQQQQQqa...aOna......",  // 44
  "............aVQqaVQQQQQQQqa...aOna......",  // 45
  "............aVQqaVQQQQQQQQqa..aOna......",  // 46
  "............aVqaVQQQQQQQQQqa..aNna......",  // 47
  "............aVqaVQQQQQQQQQqa..aNna......",  // 48
  "............aVQQQQQQQQQQQQqa..aNna......",  // 49
  "...........aCCCCCCCCcccccccca.aNna......",  // 50
  "...........aQQQQQQQQQQQQQQQQa..ala......",  // 51
  "...........aaaaaaaaaaaaaaaaaa..ama......",  // 52
  ".............aBBbbBa...abba....ama......",  // 53
  ".............aaaaaa...abbaaba..ama......",  // 54
  "......................aaaaaa....aa......",  // 55
];

const WALK_5 = [
  "........................................",  // 0
  "...............................aa.......",  // 1
  "..............................aCca......",  // 2
  ".............................aCXCa......",  // 3
  ".............................aXXCca.....",  // 4
  ".............................aCXcca.....",  // 5
  "...............aaaaaa.......amaCcada....",  // 6
  "..............aHIIIIHa......alaaaada....",  // 7
  ".............aHIIIIIHHa.....allmmdda....",  // 8
  "............aHIIIHHHHHha.....awmdda.....",  // 9
  "............aHIIHHHHhhhha....amddda.....",  // 10
  "...........aHIIHHHhhaaaa......aaaa......",  // 11
  "...........aHIHHhhhaLLKa......aOna......",  // 12
  "...........aHIHHhhhaLaaka.....aOna......",  // 13
  "...........aHHHhhhhaLXika.....aOna......",  // 14
  "...........aHHHhhhhaKKKKKa....aOna......",  // 15
  "...........aHHhhhhhakKKka.....aNna......",  // 16
  "...........aHHhhhhaKKKrka.....aNna......",  // 17
  "...........aHHhhhhaakKka......aNna......",  // 18
  "...........aHHhhhhhaSaKkaa....aNna......",  // 19
  "...........aHHaSSSSSSSSwma....aNna......",  // 20
  "...........aHIaSSSSSSSSCca....aNna......",  // 21
  "..........aHIaSSSSSSSSSSsa....aNna......",  // 22
  "..........aIHaSSSSSSSSSSsa....aNna......",  // 23
  "..........aHHaSSSSSSSSSaaa....aNna......",  // 24
  "..........aHHaSSSSSSaaaQqa..aaaaaa......",  // 25
  "..........aIHaSSSaaaVqaaaaaaQaLKKa......",  // 26
  "..........aHIaaaaQQaaaVQQQQQQaKKka......",  // 27
  "..........aIHa.aVQQaVVaQQQQqaakkka......",  // 28
  ".........aIHa..aaaaaaaaaaQQqaaaaaa......",  // 29
  ".........aIHa.aaPPPPPallaaaaa.aNna......",  // 30
  ".........aHHa.aapppppamma.....aNna......",  // 31
  ".........aHIaaaaaaaaaaaaa.....aNna......",  // 32
  ".........aHa.aaQQQQQQQQqa.....aNna......",  // 33
  "........aIa.aqaQQQQQQQQqa.....aNna......",  // 34
  "........aa..aaaVQQQQQQQqa.....aNna......",  // 35
  "............aKaQQQQQQQQqa.....aNna......",  // 36
  "............akaVQQQQQQQqa.....aNna......",  // 37
  "............aaaVQQQQQQQqa.....aNna......",  // 38
  "..............aQQQQQQQQQqa....aNna......",  // 39
  "..............aVQQQQQQQQqa....aNna......",  // 40
  "..............aVQQQQQQQQqa....aNna......",  // 41
  "..............aVQQQQQQQQqa....aNna......",  // 42
  "..............aVQQQQQQQQqa....aNna......",  // 43
  "..............aVQQQQQQQQqa....aNna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aOna......",  // 47
  ".............aVQQQQQQQQQqa....aNna......",  // 48
  ".............aVQQQQQQQQQQqa...aNna......",  // 49
  ".............aCCCCCCcccccca...aNna......",  // 50
  ".............aQQQQQQQQQQQQa...aNna......",  // 51
  ".............aaaaaaaaaaaaaa....ala......",  // 52
  "...............aBBbbBabba......ama......",  // 53
  "...............aaaaaabbaaba....ama......",  // 54
  "....................aaaaaa.....ama......",  // 55
];

const WALK_6 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "..........aHIaSSSSSSSSSSsa....aNna......",  // 22
  "..........aIHaSSSSSSSSSaaa....aNna......",  // 23
  "..........aHHaSSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  ".........aHHa.aaaaaaaaaaa.....aNna......",  // 31
  ".........aHa..aVQQQQQQQqa.....aNna......",  // 32
  ".........aHa..aQQQQQQQQqa.....aNna......",  // 33
  ".........aa...aQQQQQQQQqa.....aNna......",  // 34
  "..............aVQQQQQQQqa.....aNna......",  // 35
  "..............aQQQQQQQQqa.....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  "..............aQQQQQQQQQqa....aNna......",  // 39
  "..............aVQQQQQQQQqa....aNna......",  // 40
  "..............aVQQQQQQQQqa....aNna......",  // 41
  "..............aVQQQQQQQQqa....aNna......",  // 42
  "..............aVQQQQQQQQqa....aNna......",  // 43
  "..............aVQQQQQQQQqa....aOna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aNna......",  // 47
  ".............aVQQQQQQQQQQqa...aNna......",  // 48
  ".............aVQQQQQQQQQQqa...aNna......",  // 49
  ".............aCCCCCCcccccca...aNna......",  // 50
  ".............aQQQQQQQQQQQQa....ala......",  // 51
  ".............aaaaaaaaaaaaaa....ama......",  // 52
  "..................aaaaaa.......ama......",  // 53
  "..................abbaaba......ama......",  // 54
  "..................aaaaaa........aa......",  // 55
];

const WALK_7 = [
  "...............................aa.......",  // 0
  "..............................aCca......",  // 1
  ".............................aCXCa......",  // 2
  ".............................aXXCca.....",  // 3
  ".............................aCXcca.....",  // 4
  "...............aaaaaa.......amaCcada....",  // 5
  "..............aHIIIIHa......alaaaada....",  // 6
  ".............aHIIIIIHHa.....allmmdda....",  // 7
  "............aHIIIHHHHHha.....awmdda.....",  // 8
  "............aHIIHHHHhhhha....amddda.....",  // 9
  "...........aHIIHHHhhaaaa......aaaa......",  // 10
  "...........aHIHHhhhaLLKa......aOna......",  // 11
  "...........aHIHHhhhaLaaka.....aOna......",  // 12
  "...........aHHHhhhhaLXika.....aOna......",  // 13
  "...........aHHHhhhhaKKKKKa....aOna......",  // 14
  "...........aHHhhhhhakKKka.....aNna......",  // 15
  "...........aHHhhhhaKKKrka.....aNna......",  // 16
  "...........aHHhhhhaakKka......aNna......",  // 17
  "...........aHHhhhhhaSaKkaa....aNna......",  // 18
  "...........aHHaSSSSSSSSwma....aNna......",  // 19
  "...........aHHaSSSSSSSSCca....aNna......",  // 20
  "...........aHIaSSSSSSSSSsa....aNna......",  // 21
  "...........aIIaSSSSSSSSSsa....aNna......",  // 22
  "...........aHHaSSSSSSSSaaa....aNna......",  // 23
  "...........aHIaSSSSSaaaQqa..aaaaaa......",  // 24
  "..........aHHaSSSaaaVqaaaaaaQaLKKa......",  // 25
  "..........aIHaaaaQQaaaVQQQQQQaKKka......",  // 26
  "..........aHIa.aVQQaQVaQQQQqaakkka......",  // 27
  "..........aIHa.aaaaaaaaaaQQqaaaaaa......",  // 28
  "..........aHIa.aPPPPPallaaaaa.aNna......",  // 29
  "..........aHIaaapppppamma.....aNna......",  // 30
  "..........aHHaaaaaaaaaaaa.....aNna......",  // 31
  "..........aIa.aVQQQQQQQqa.....aNna......",  // 32
  "..........aHa.aQQQQQQQQqa.....aNna......",  // 33
  "..........aa..aQQQQQQQQqa.....aNna......",  // 34
  "..............aVQQQQQQQqa.....aNna......",  // 35
  "..............aQQQQQQQQqa.....aNna......",  // 36
  "..............aVQQQQQQQqa.....aNna......",  // 37
  "..............aVQQQQQQQqa.....aNna......",  // 38
  "..............aQQQQQQQQQqa....aNna......",  // 39
  "..............aVQQQQQQQQqa....aNna......",  // 40
  "..............aVQQQQQQQQqa....aNna......",  // 41
  "..............aVQQQQQQQQqa....aNna......",  // 42
  "..............aVQQQQQQQQqa....aNna......",  // 43
  "..............aVQQQQQQQQqa....aOna......",  // 44
  ".............aVQQQQQQQQQqa....aOna......",  // 45
  ".............aVQQQQQQQQQqa....aOna......",  // 46
  ".............aQQQQQQQQQQqa....aNna......",  // 47
  ".............aVQQQQQQQQQQqa...aNna......",  // 48
  ".............aVQQQQQQQQQQqa...aNna......",  // 49
  ".............aCCCCCCcccccca...aNna......",  // 50
  ".............aQQQQQQQQQQQQa....ala......",  // 51
  ".............aaaaaaaaaaaaaa....ama......",  // 52
  ".................abbaBBbbBa....ama......",  // 53
  "................abbaaaaaaa.....ama......",  // 54
  "................aaaaaa..........aa......",  // 55
];

export const CLIPS = {
  stand: { ms: 2400, frames: [STAND_0, STAND_0, STAND_0, STAND_1] },
  walk: { ms: 800, frames: [WALK_0, WALK_1, WALK_2, WALK_3, WALK_4, WALK_5, WALK_6, WALK_7] },
  // the render script's 2x / 1x rows on grass read CLIPS.idle: it is the walk, so the walk is judged at board size
  idle: { ms: 800, frames: [WALK_0, WALK_1, WALK_2, WALK_3, WALK_4, WALK_5, WALK_6, WALK_7] },
};
