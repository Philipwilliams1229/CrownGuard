// Hero style round 22 (art/briefs/hero-style.md, "# Round 22", step A2 "back"; the direction is art/HERO-DIRECTION.md):
// Ysolde the Stormcaller TURNED ROUND ON THE SPOT, three-quarter from behind (she now faces up-screen and to the left).
// The pick is concept/hero-new-ysolde-mouth-2.js: its LEGEND letter for letter, its size (34 x 56, feet on the last row).
// What the pick shows on screen-right (the staff) is now on screen-left, held in her near fist, drawn over everything;
// the crystal head is the pick's, unmirrored, so its light stays upper left. No face: the back of the pale hair, a sliver
// of cheek and the nape at the left, the hair gathered in a silver tie and falling down her back to the waist over the
// slate shoulder cape; the far sleeve and hand hang at the right edge in the robe's dark tones. The robe's back falls in
// folds to the storm-blue hem band. stand = a 1 px breath of the head and cape (4 frames, the pick's 1750 ms).
// walk = walking AWAY, 8 frames, 800 ms: contact, down, passing, up, twice; each foot in its own column; a foot that has
// just landed is higher and smaller (further away), then comes back to the ground row as she passes over it, lifts its
// heel (the sole shows), swings under the hem (the hem on that side kicks up a row), lands far again. Body, staff and fist
// bob down 1 on contact and down frames. Literal grids written by scratchpad/ysolde_bk/gen.mjs.

export const NAME = "Ysolde the Stormcaller, new direction, from behind (stand + walk away)";
export const NOTE = "The picked Ysolde turned round: the back of her pale hair in a silver tie falling down her back, slate shoulder cape, the robe's folds; the staff now on the left in her near fist, the crystal lit from the upper left; walking away, heels and soles one after the other.";

export const LEGEND = {
  a: "#050824",
  q: "#37387a",
  Q: "#55579f",
  V: "#7d82be",
  s: "#354064",
  S: "#56638e",
  T: "#7f8eb6",
  h: "#767ba2",
  H: "#a4aac8",
  I: "#c2c8dc",
  k: "#8a5f5c",
  K: "#b98a78",
  L: "#d6ad96",
  c: "#2f67a6",
  C: "#62a6dc",
  X: "#a6dcff",
  d: "#4d5e79",
  m: "#8592a5",
  l: "#b3c0ce",
  w: "#dde5f1",
  p: "#3d2b44",
  P: "#6a4c6e",
  n: "#4b3a34",
  N: "#7c604c",
  O: "#a08062",
  b: "#2a2944",
  B: "#4d4b72",
  i: "#3a7fd0",
  r: "#b0605e"
};

const STAND_0 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca.........................",  // 4
  "..amaCcada.....aaaaaaaa...........",  // 5
  "..alaaaada....aIIIHHHHha..........",  // 6
  "..allmmdda...aIIIHHHHhhha.........",  // 7
  "...awmdda...aIIIHHHHHhhhha........",  // 8
  "...amddda...aIIHHhHHHHhhha........",  // 9
  "....aaaa....aIHHHHhHHHhhha........",  // 10
  "....aOna....aKaHHHHhHHhhha........",  // 11
  "....aOna....aKaHHHHhHhhhha........",  // 12
  "....aOna....akahHHHhHhhhha........",  // 13
  "....aOna.....akahHHHhhhha.........",  // 14
  "....aNna.....akkahHHhhha..........",  // 15
  "....aNna.....akkaCCccca...........",  // 16
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 17
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 18
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 19
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 20
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 21
  "....aNnaSSSSSsssaIHHhhasssssssa...",  // 22
  "...aaaaaaaaaaaaaaIHHHhaaaaaaaaa...",  // 23
  "...aLKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 24
  "...aKKKkaVVQaVQQaIHhhhaqqqaQqqa...",  // 25
  "...akkkkaVQQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aaaaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aNna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aOna...aVQQQaIHhhaqqqqaaaaa...",  // 34
  "....aNna...aVQQQQaIhaqqqqqaKkka...",  // 35
  "....aNna...aVQQQQQaaaqqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aNna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aNnaaQQQQQQQQQQqqqqqqqqqa.....",  // 49
  "....aaaaaCCCCCCCcccccccccccca.....",  // 50
  "....aldaaQQQQQQQQQqqqqqqqqqqa.....",  // 51
  "....amda.aaaaaaaaaaaaaaaaaaa......",  // 52
  "....amda...aBBbba...aBBbba........",  // 53
  "....amda...abBbba...abBbba........",  // 54
  ".....aa.....aaaa.....aaaa.........",  // 55
];

const STAND_1 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca.........................",  // 4
  "..amaCcada.....aaaaaaaa...........",  // 5
  "..alaaaada....aIIIHHHHha..........",  // 6
  "..allmmdda...aIIIHHHHhhha.........",  // 7
  "...awmdda...aIIIHHHHHhhhha........",  // 8
  "...amddda...aIIHHhHHHHhhha........",  // 9
  "....aaaa....aIHHHHhHHHhhha........",  // 10
  "....aOna....aKaHHHHhHHhhha........",  // 11
  "....aOna....aKaHHHHhHhhhha........",  // 12
  "....aOna....akahHHHhHhhhha........",  // 13
  "....aOna.....akahHHHhhhha.........",  // 14
  "....aNna.....akkahHHhhha..........",  // 15
  "....aNna.....akkaCCccca...........",  // 16
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 17
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 18
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 19
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 20
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 21
  "....aNnaSSSSSsssaIHHhhasssssssa...",  // 22
  "...aaaaaaaaaaaaaaIHHHhaaaaaaaaa...",  // 23
  "...aLKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 24
  "...aKKKkaVVQaVQQaIHhhhaqqqaQqqa...",  // 25
  "...akkkkaVQQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aaaaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aNna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aOna...aVQQQQaIHhhaqqqaaaaa...",  // 34
  "....aNna...aVQQQQQaIhaqqqqaKkka...",  // 35
  "....aNna...aVQQQQQQaaaqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aNna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aNnaaQQQQQQQQQQqqqqqqqqqa.....",  // 49
  "....aaaaaCCCCCCCcccccccccccca.....",  // 50
  "....aldaaQQQQQQQQQqqqqqqqqqqa.....",  // 51
  "....amda.aaaaaaaaaaaaaaaaaaa......",  // 52
  "....amda...aBBbba...aBBbba........",  // 53
  "....amda...abBbba...abBbba........",  // 54
  ".....aa.....aaaa.....aaaa.........",  // 55
];

const STAND_2 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca......aaaaaaaa...........",  // 4
  "..amaCcada....aIIIHHHHha..........",  // 5
  "..alaaaada...aIIIHHHHhhha.........",  // 6
  "..allmmdda..aIIIHHHHHhhhha........",  // 7
  "...awmdda...aIIHHhHHHHhhha........",  // 8
  "...amddda...aIHHHHhHHHhhha........",  // 9
  "....aaaa....aKaHHHHhHHhhha........",  // 10
  "....aOna....aKaHHHHhHhhhha........",  // 11
  "....aOna....akahHHHhHhhhha........",  // 12
  "....aOna.....akahHHHhhhha.........",  // 13
  "....aOna.....akkahHHhhha..........",  // 14
  "....aNna.....akkaCCccca...........",  // 15
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 16
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 17
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 18
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 19
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 20
  "....aNnaSSSSSsssaIHHhhasssssssa...",  // 21
  "....aNnaaaaaaaaaaIHHHhaaaaaaaaa...",  // 22
  "...aaaaaaVVQaVVQaIHHhhaqqqaQqqa...",  // 23
  "...aLKKkaVVQaVQQaIHhhhaqqqaQqqa...",  // 24
  "...aKKKkaVQQaVQQaIHhhhaqqqaQqqa...",  // 25
  "...akkkkaQQqaQQqaHHhhhaqqqaqqqa...",  // 26
  "....aaaaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aNna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aOna...aVQQQQaIHhhaqqqaaaaa...",  // 34
  "....aNna...aVQQQQQaIhaqqqqaKkka...",  // 35
  "....aNna...aVQQQQQQaaaqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aNna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aNnaaQQQQQQQQQQqqqqqqqqqa.....",  // 49
  "....aaaaaCCCCCCCcccccccccccca.....",  // 50
  "....aldaaQQQQQQQQQqqqqqqqqqqa.....",  // 51
  "....amda.aaaaaaaaaaaaaaaaaaa......",  // 52
  "....amda...aBBbba...aBBbba........",  // 53
  "....amda...abBbba...abBbba........",  // 54
  ".....aa.....aaaa.....aaaa.........",  // 55
];

const STAND_3 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca......aaaaaaaa...........",  // 4
  "..amaCcada....aIIIHHHHha..........",  // 5
  "..alaaaada...aIIIHHHHhhha.........",  // 6
  "..allmmdda..aIIIHHHHHhhhha........",  // 7
  "...awmdda...aIIHHhHHHHhhha........",  // 8
  "...amddda...aIHHHHhHHHhhha........",  // 9
  "....aaaa....aKaHHHHhHHhhha........",  // 10
  "....aOna....aKaHHHHhHhhhha........",  // 11
  "....aOna....akahHHHhHhhhha........",  // 12
  "....aOna.....akahHHHhhhha.........",  // 13
  "....aOna.....akkahHHhhha..........",  // 14
  "....aNna.....akkaCCccca...........",  // 15
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 16
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 17
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 18
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 19
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 20
  "....aNnaSSSSSsssaIHHhhasssssssa...",  // 21
  "....aNnaaaaaaaaaaIHHHhaaaaaaaaa...",  // 22
  "...aaaaaaVVQaVVQaIHHhhaqqqaQqqa...",  // 23
  "...aLKKkaVVQaVQQaIHhhhaqqqaQqqa...",  // 24
  "...aKKKkaVQQaVQQaIHhhhaqqqaQqqa...",  // 25
  "...akkkkaQQqaQQqaHHhhhaqqqaqqqa...",  // 26
  "....aaaaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aNna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aOna...aVQQQaIHhhaqqqqaaaaa...",  // 34
  "....aNna...aVQQQQaIhaqqqqqaKkka...",  // 35
  "....aNna...aVQQQQQaaaqqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aNna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aNnaaQQQQQQQQQQqqqqqqqqqa.....",  // 49
  "....aaaaaCCCCCCCcccccccccccca.....",  // 50
  "....aldaaQQQQQQQQQqqqqqqqqqqa.....",  // 51
  "....amda.aaaaaaaaaaaaaaaaaaa......",  // 52
  "....amda...aBBbba...aBBbba........",  // 53
  "....amda...abBbba...abBbba........",  // 54
  ".....aa.....aaaa.....aaaa.........",  // 55
];

const WALK_0 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca.........................",  // 4
  "..amaCcada........................",  // 5
  "..alaaaada.....aaaaaaaa...........",  // 6
  "..allmmdda....aIIIHHHHha..........",  // 7
  "...awmdda....aIIIHHHHhhha.........",  // 8
  "...amddda...aIIIHHHHHhhhha........",  // 9
  "....aaaa....aIIHHhHHHHhhha........",  // 10
  "....aOna....aIHHHHhHHHhhha........",  // 11
  "....aOna....aKaHHHHhHHhhha........",  // 12
  "....aOna....aKaHHHHhHhhhha........",  // 13
  "....aOna....akahHHHhHhhhha........",  // 14
  "....aNna.....akahHHHhhhha.........",  // 15
  "....aNna.....akkahHHhhha..........",  // 16
  "....aNna.....akkaCCccca...........",  // 17
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 18
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 19
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 20
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 21
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 22
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 23
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 24
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 25
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 27
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 29
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 30
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 31
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 32
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 33
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 34
  "....aNna...aVQQQaIHhhaqqqqaaaaa...",  // 35
  "....aNna...aVQQQQaIhaqqqqqaKkka...",  // 36
  "....aNna...aVQQQQQaaaqqqqqakkka...",  // 37
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 38
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 39
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 40
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 42
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 46
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 47
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 48
  "....aNnaaQQQQQQaQQQccccccccca.....",  // 49
  "....aaaaaCCCCCCCcccqqqqqqqqqa.....",  // 50
  "....aldaaQQQQQQQQQqaaaaaaaaa......",  // 51
  "....amda.aaaaaaaaaa...............",  // 52
  "....amda....aBba....aBBbba........",  // 53
  "....amda....aaaa....aNNnna........",  // 54
  ".....aa..............aaaa.........",  // 55
];

const WALK_1 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca.........................",  // 4
  "..amaCcada........................",  // 5
  "..alaaaada.....aaaaaaaa...........",  // 6
  "..allmmdda....aIIIHHHHha..........",  // 7
  "...awmdda....aIIIHHHHhhha.........",  // 8
  "...amddda...aIIIHHHHHhhhha........",  // 9
  "....aaaa....aIIHHhHHHHhhha........",  // 10
  "....aOna....aIHHHHhHHHhhha........",  // 11
  "....aOna....aKaHHHHhHHhhha........",  // 12
  "....aOna....aKaHHHHhHhhhha........",  // 13
  "....aOna....akahHHHhHhhhha........",  // 14
  "....aNna.....akahHHHhhhha.........",  // 15
  "....aNna.....akkahHHhhha..........",  // 16
  "....aNna.....akkaCCccca...........",  // 17
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 18
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 19
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 20
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 21
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 22
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 23
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 24
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 25
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 27
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 29
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 30
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 31
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 32
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 33
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 34
  "....aNna...aVQQQQaIHhhaqqqaaaaa...",  // 35
  "....aNna...aVQQQQQaIhaqqqqaKkka...",  // 36
  "....aNna...aVQQQQQQaaaqqqqakkka...",  // 37
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 38
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 39
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 40
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 42
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 46
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 47
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 48
  "....aNnaaQQQQQQaQQQccccccccca.....",  // 49
  "....aaaaaCCCCCCCcccqqqqqqqqqa.....",  // 50
  "....aldaaQQQQQQQQQqaaaaaaaaa......",  // 51
  "....amda.aaaaaaaaaa...............",  // 52
  "....amda...aBBbba...aBBbba........",  // 53
  "....amda...abBbba...aNNnna........",  // 54
  ".....aa.....aaaa.....aaaa.........",  // 55
];

const WALK_2 = [
  "....aCca..........................",  // 0
  "...aCXCa..........................",  // 1
  "...aXXCca.........................",  // 2
  "...aCXcca.........................",  // 3
  "..amaCcada........................",  // 4
  "..alaaaada.....aaaaaaaa...........",  // 5
  "..allmmdda....aIIIHHHHha..........",  // 6
  "...awmdda....aIIIHHHHhhha.........",  // 7
  "...amddda...aIIIHHHHHhhhha........",  // 8
  "....aaaa....aIIHHhHHHHhhha........",  // 9
  "....aOna....aIHHHHhHHHhhha........",  // 10
  "....aOna....aKaHHHHhHHhhha........",  // 11
  "....aOna....aKaHHHHhHhhhha........",  // 12
  "....aOna....akahHHHhHhhhha........",  // 13
  "....aNna.....akahHHHhhhha.........",  // 14
  "....aNna.....akkahHHhhha..........",  // 15
  "....aNna.....akkaCCccca...........",  // 16
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 17
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 18
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 19
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 20
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 21
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 22
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 23
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 24
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 25
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aNna...aVQQQQaIHhhaqqqaaaaa...",  // 34
  "....aNna...aVQQQQQaIhaqqqqaKkka...",  // 35
  "....aNna...aVQQQQQQaaaqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aaaaaQQQQQQQQQQccccccccca.....",  // 49
  "....aldaaCCCCCCCcccqqqqqqqqqa.....",  // 50
  "....amdaaQQQQQQQQQqaaaaaaaaa......",  // 51
  "....amda.aaaaaaaaaa.aBBba.........",  // 52
  "....amda...aBBbba...aNNna.........",  // 53
  ".....aa....abBbba....aaa..........",  // 54
  "............aaaa..................",  // 55
];

const WALK_3 = [
  "....aCca..........................",  // 0
  "...aCXCa..........................",  // 1
  "...aXXCca.........................",  // 2
  "...aCXcca.........................",  // 3
  "..amaCcada........................",  // 4
  "..alaaaada.....aaaaaaaa...........",  // 5
  "..allmmdda....aIIIHHHHha..........",  // 6
  "...awmdda....aIIIHHHHhhha.........",  // 7
  "...amddda...aIIIHHHHHhhhha........",  // 8
  "....aaaa....aIIHHhHHHHhhha........",  // 9
  "....aOna....aIHHHHhHHHhhha........",  // 10
  "....aOna....aKaHHHHhHHhhha........",  // 11
  "....aOna....aKaHHHHhHhhhha........",  // 12
  "....aOna....akahHHHhHhhhha........",  // 13
  "....aNna.....akahHHHhhhha.........",  // 14
  "....aNna.....akkahHHhhha..........",  // 15
  "....aNna.....akkaCCccca...........",  // 16
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 17
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 18
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 19
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 20
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 21
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 22
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 23
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 24
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 25
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aNna...aVQQQaIHhhaqqqqaaaaa...",  // 34
  "....aNna...aVQQQQaIhaqqqqqaKkka...",  // 35
  "....aNna...aVQQQQQaaaqqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aaaaaQQQQQQQQQQccccccccca.....",  // 49
  "....aldaaCCCCCCCcccqqqqqqqqqa.....",  // 50
  "....amdaaQQQQQQQQQqaaaaaaaaa......",  // 51
  "....amda.aaaaaaaaaa.aBBba.........",  // 52
  "....amda...aBBbba...aNNna.........",  // 53
  ".....aa....abBbba....aaa..........",  // 54
  "............aaaa..................",  // 55
];

const WALK_4 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca.........................",  // 4
  "..amaCcada........................",  // 5
  "..alaaaada.....aaaaaaaa...........",  // 6
  "..allmmdda....aIIIHHHHha..........",  // 7
  "...awmdda....aIIIHHHHhhha.........",  // 8
  "...amddda...aIIIHHHHHhhhha........",  // 9
  "....aaaa....aIIHHhHHHHhhha........",  // 10
  "....aOna....aIHHHHhHHHhhha........",  // 11
  "....aOna....aKaHHHHhHHhhha........",  // 12
  "....aOna....aKaHHHHhHhhhha........",  // 13
  "....aOna....akahHHHhHhhhha........",  // 14
  "....aNna.....akahHHHhhhha.........",  // 15
  "....aNna.....akkahHHhhha..........",  // 16
  "....aNna.....akkaCCccca...........",  // 17
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 18
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 19
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 20
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 21
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 22
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 23
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 24
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 25
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 27
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 29
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 30
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 31
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 32
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 33
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 34
  "....aNna...aVQQQaIHhhaqqqqaaaaa...",  // 35
  "....aNna...aVQQQQaIhaqqqqqaKkka...",  // 36
  "....aNna...aVQQQQQaaaqqqqqakkka...",  // 37
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 38
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 39
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 40
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 42
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 46
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 47
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 48
  "....aNnaaCCCCCCCcccqqaqqqqqqa.....",  // 49
  "....aaaaaQQQQQQQQQqccccccccca.....",  // 50
  "....alda.aaaaaaaaaaqqqqqqqqqa.....",  // 51
  "....amda...........aaaaaaaaa......",  // 52
  "....amda...aBBbba....aBba.........",  // 53
  "....amda...aNNnna....aaaa.........",  // 54
  ".....aa.....aaaa..................",  // 55
];

const WALK_5 = [
  ".....aa...........................",  // 0
  "....aCca..........................",  // 1
  "...aCXCa..........................",  // 2
  "...aXXCca.........................",  // 3
  "...aCXcca.........................",  // 4
  "..amaCcada........................",  // 5
  "..alaaaada.....aaaaaaaa...........",  // 6
  "..allmmdda....aIIIHHHHha..........",  // 7
  "...awmdda....aIIIHHHHhhha.........",  // 8
  "...amddda...aIIIHHHHHhhhha........",  // 9
  "....aaaa....aIIHHhHHHHhhha........",  // 10
  "....aOna....aIHHHHhHHHhhha........",  // 11
  "....aOna....aKaHHHHhHHhhha........",  // 12
  "....aOna....aKaHHHHhHhhhha........",  // 13
  "....aOna....akahHHHhHhhhha........",  // 14
  "....aNna.....akahHHHhhhha.........",  // 15
  "....aNna.....akkahHHhhha..........",  // 16
  "....aNna.....akkaCCccca...........",  // 17
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 18
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 19
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 20
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 21
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 22
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 23
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 24
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 25
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 27
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 29
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 30
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 31
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 32
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 33
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 34
  "....aNna...aVQQaIHhhaqqqqqaaaaa...",  // 35
  "....aNna...aVQQQaIhaqqqqqqaKkka...",  // 36
  "....aNna...aVQQQQaaaqqqqqqakkka...",  // 37
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 38
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 39
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 40
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 42
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 46
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 47
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 48
  "....aNnaaCCCCCCCcccqqaqqqqqqa.....",  // 49
  "....aaaaaQQQQQQQQQqccccccccca.....",  // 50
  "....alda.aaaaaaaaaaqqqqqqqqqa.....",  // 51
  "....amda...........aaaaaaaaa......",  // 52
  "....amda...aBBbba...aBBbba........",  // 53
  "....amda...aNNnna...abBbba........",  // 54
  ".....aa.....aaaa.....aaaa.........",  // 55
];

const WALK_6 = [
  "....aCca..........................",  // 0
  "...aCXCa..........................",  // 1
  "...aXXCca.........................",  // 2
  "...aCXcca.........................",  // 3
  "..amaCcada........................",  // 4
  "..alaaaada.....aaaaaaaa...........",  // 5
  "..allmmdda....aIIIHHHHha..........",  // 6
  "...awmdda....aIIIHHHHhhha.........",  // 7
  "...amddda...aIIIHHHHHhhhha........",  // 8
  "....aaaa....aIIHHhHHHHhhha........",  // 9
  "....aOna....aIHHHHhHHHhhha........",  // 10
  "....aOna....aKaHHHHhHHhhha........",  // 11
  "....aOna....aKaHHHHhHhhhha........",  // 12
  "....aOna....akahHHHhHhhhha........",  // 13
  "....aNna.....akahHHHhhhha.........",  // 14
  "....aNna.....akkahHHhhha..........",  // 15
  "....aNna.....akkaCCccca...........",  // 16
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 17
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 18
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 19
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 20
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 21
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 22
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 23
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 24
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 25
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aNna...aVQQaIHhhaqqqqqaaaaa...",  // 34
  "....aNna...aVQQQaIhaqqqqqqaKkka...",  // 35
  "....aNna...aVQQQQaaaqqqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aaaaaCCCCCCCcccqqqqqqqqqa.....",  // 49
  "....aldaaQQQQQQQQQqccccccccca.....",  // 50
  "....amda.aaaaaaaaaaqqqqqqqqqa.....",  // 51
  "....amda...aBBba...aaaaaaaaa......",  // 52
  "....amda...aNNna....aBBbba........",  // 53
  ".....aa.....aaa.....abBbba........",  // 54
  ".....................aaaa.........",  // 55
];

const WALK_7 = [
  "....aCca..........................",  // 0
  "...aCXCa..........................",  // 1
  "...aXXCca.........................",  // 2
  "...aCXcca.........................",  // 3
  "..amaCcada........................",  // 4
  "..alaaaada.....aaaaaaaa...........",  // 5
  "..allmmdda....aIIIHHHHha..........",  // 6
  "...awmdda....aIIIHHHHhhha.........",  // 7
  "...amddda...aIIIHHHHHhhhha........",  // 8
  "....aaaa....aIIHHhHHHHhhha........",  // 9
  "....aOna....aIHHHHhHHHhhha........",  // 10
  "....aOna....aKaHHHHhHHhhha........",  // 11
  "....aOna....aKaHHHHhHhhhha........",  // 12
  "....aOna....akahHHHhHhhhha........",  // 13
  "....aNna.....akahHHHhhhha.........",  // 14
  "....aNna.....akkahHHhhha..........",  // 15
  "....aNna.....akkaCCccca...........",  // 16
  "....aNna..aaaaaaaIHHhhaaaaaaa.....",  // 17
  "....aNnaaaTTTTTSaIHHhhaSSSsssaa...",  // 18
  "....aNnaaTTTTSSSaIHHhhaSSSssssa...",  // 19
  "....aNnaTTTSSSSSaIHHhhaSSssssssa..",  // 20
  "....aNnaTSSSSSSsaIHHhhaSssssssaa..",  // 21
  "...aaaaaaSSSSsssaIHHhhasssssssa...",  // 22
  "...aLKKkaaaaaaaaaIHHHhaaaaaaaaa...",  // 23
  "...aKKKkaVVQaVVQaIHHhhaqqqaQqqa...",  // 24
  "...akkkkaVVQaVQQaIHhhhaqqqaQqqa...",  // 25
  "....aaaaaVQQaVQQaIHhhhaqqqaQqqa...",  // 26
  "....aNnaaQQqaQQqaHHhhhaqqqaqqqa...",  // 27
  "....aNnaaQqqaQQqaHHhhhaqqqaqqqa...",  // 28
  "....aNnaaaaaaaaaaIHhhhaaaaaqqqa...",  // 29
  "....aOna....aPPpaIHhhhapppaqqqa...",  // 30
  "....aOna....aaaaaHHhhhaaaaaqqqa...",  // 31
  "....aOna...aVVQQaHHhhhaqqqaqqqa...",  // 32
  "....aOna...aVVQQaIHhhhaqqqaQqqa...",  // 33
  "....aNna...aVQQQaIHhhaqqqqaaaaa...",  // 34
  "....aNna...aVQQQQaIhaqqqqqaKkka...",  // 35
  "....aNna...aVQQQQQaaaqqqqqakkka...",  // 36
  "....aNna..aVVQQQQQQqqqqqqqaaaaa...",  // 37
  "....aNna..aVVQQaQQQqqaqqqqa.......",  // 38
  "....aNna..aVVQQaQVQqqaqqqqa.......",  // 39
  "....aNna..aVQQQaQVQqqaqqqqa.......",  // 40
  "....aNna.aVVQQQaQVQqqaqqqqa.......",  // 41
  "....aNna.aVVQQQaQVQqqaqqqqqa......",  // 42
  "....aOna.aVQQQQaQVQqqaqqqqqa......",  // 43
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 44
  "....aOna.aVQQQQaQQQqqaqQqqqa......",  // 45
  "....aNnaaVVQQQQaQQVqqaqqQqqqa.....",  // 46
  "....aNnaaVQQQQQaQQVqqaqqqQqqa.....",  // 47
  "....aNnaaQQQQQQaQQQqqaqqqqqqa.....",  // 48
  "....aaaaaCCCCCCCcccqqqqqqqqqa.....",  // 49
  "....aldaaQQQQQQQQQqccccccccca.....",  // 50
  "....amda.aaaaaaaaaaqqqqqqqqqa.....",  // 51
  "....amda...aBBba...aaaaaaaaa......",  // 52
  "....amda...aNNna....aBBbba........",  // 53
  ".....aa.....aaa.....abBbba........",  // 54
  ".....................aaaa.........",  // 55
];

export const CLIPS = {
  stand: { ms: 1750, frames: [STAND_0, STAND_1, STAND_2, STAND_3] },
  walk: { ms: 800, frames: [WALK_0, WALK_1, WALK_2, WALK_3, WALK_4, WALK_5, WALK_6, WALK_7] },
};
