// Hero style round 12 (art/briefs/hero-style.md, "# Round 12"; the direction is art/HERO-DIRECTION.md): Ysolde the
// Stormcaller, face B: a slightly bigger head. Take 2 (concept/hero-new-ysolde-2.js) pixel for pixel below the head;
// the head grown to 12 wide x 12 tall inside its line (14 x 13 with it), the hair grown with it, set on the same
// shoulders. Her face gets 7 x 7 px of skin: 2-px eyes (a light white and a pupil; she looks screen-right), 2-px brows
// in a darker tone than her pale hair, a nose shade, a 2-3 px mouth, a blush tone. Clips: idle (take 2's breath and
// hair sway, one blink, the crystal's light steady), happy, angry, hurt, shout, worn; only the face changes in them.
// Literal grids written by scratchpad/new-ysolde-fb/gen.mjs.

export const NAME = "Ysolde the Stormcaller, new direction, face B (bigger head)";
export const NOTE = "Take 2 with the head grown to about 12 x 12 so the face can carry expressions: 2-px eyes, brows, a nose shade, a small mouth, a blush; idle with a blink, and happy / angry / hurt / shout / worn faces.";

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
  // face: brows, pupils, eye whites, mouth, open mouth, blush
  g: "#2e2b52", y: "#1c2046", Y: "#e6eaf2", r: "#6e2e3a", R: "#3a1426", u: "#d0867e",
};

const IDLE_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahhLKhKkha...amddda...",  // 9
  "........aHIHaLggKggkha....aaaa....",  // 10
  "........aHHhaLYyKYykha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKKKKKkha....aOna....",  // 13
  "........aHhhaKKrrkkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const IDLE_1 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahhLKhKkha...amddda...",  // 9
  "........aHIHaLggKggkha....aaaa....",  // 10
  "........aHHhaLkkKkkkha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKKKKKkha....aOna....",  // 13
  "........aHhhaKKrrkkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  ".aHHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  ".aHHHhaaqqqqqaqqQaqqqa....aOna....",  // 33
  "aHHHaa..aaaaaQqqQaVVqa....aOna....",  // 34
  ".aaa....aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const IDLE_2 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  "............aaaaa........aXXCca...",  // 3
  "..........aaHIIHhaa......aCXcca...",  // 4
  ".........aHIIIhHHHha....amaCcada..",  // 5
  "........aHIIIHhHHIHha...alaaaada..",  // 6
  "........aHIHHHHhHHHHha..allmmdda..",  // 7
  "........aHIHahhLKhKkha...awmdda...",  // 8
  "........aHIHaLggKggkha...amddda...",  // 9
  "........aHHhaLYyKYykha....aaaa....",  // 10
  "........aHHhaLLKKkKkha....aOna....",  // 11
  "........aHhhaKKKKKKkha....aOna....",  // 12
  "........aHhhaKKrrkkaha....aOna....",  // 13
  "........aHHhhaKKKkaIha....aOna....",  // 14
  "......aaaHHHhhaaaaaIha....aNna....",  // 15
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 16
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 17
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 18
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 19
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 20
  "...aIIHaSSSSSSSssssahaaaaaaNna....",  // 21
  "...aIIHaassssaaaaaaaaaVVQQaaaa....",  // 22
  "...aIHHaVaaaaVVaQQqqaQQQQaLKKka...",  // 23
  "..aHHaHaVVQqaVVaQQqqaQQQqaKKKka...",  // 24
  "..aHHahaVQQqaVaQQQqqaqqqqakkkka...",  // 25
  "..aIIahaQQQqqaaQQQqqaaqqqqaaaa....",  // 26
  "..aIIahaQQqqqaaQqqqqa.aqqaaNna....",  // 27
  "..aIIaaVVQqqqaaaaaaaa..aa.aNna....",  // 28
  "..aHHaaVVQqqqallpppppa....aNna....",  // 29
  "..aHHhaQaaaqqammpppppa....aNna....",  // 30
  ".aHHHhaQqqqqqaaaaaaaaa....aOna....",  // 31
  ".aHHHhaaqqqqqaQQQaqqqa....aOna....",  // 32
  "aHHHaa..aaaaaQqqQaqqqa....aOna....",  // 33
  ".aaa....aKKkaQqqQaVVqa....aOna....",  // 34
  "........akkkaQQQQaVVqqa...aNna....",  // 35
  "........aaaaQaqqqaVqqqa...aNna....",  // 36
  "........aqqqqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const IDLE_3 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  "............aaaaa........aXXCca...",  // 3
  "..........aaHIIHhaa......aCXcca...",  // 4
  ".........aHIIIhHHHha....amaCcada..",  // 5
  "........aHIIIHhHHIHha...alaaaada..",  // 6
  "........aHIHHHHhHHHHha..allmmdda..",  // 7
  "........aHIHahhLKhKkha...awmdda...",  // 8
  "........aHIHaLggKggkha...amddda...",  // 9
  "........aHHhaLYyKYykha....aaaa....",  // 10
  "........aHHhaLLKKkKkha....aOna....",  // 11
  "........aHhhaKKKKKKkha....aOna....",  // 12
  "........aHhhaKKrrkkaha....aOna....",  // 13
  "........aHHhhaKKKkaIha....aOna....",  // 14
  "......aaaHHHhhaaaaaIha....aNna....",  // 15
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 16
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 17
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 18
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 19
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 20
  "...aIIHaSSSSSSSssssahaaaaaaNna....",  // 21
  "...aIIHaassssaaaaaaaaaVVQQaaaa....",  // 22
  "...aIHHaVaaaaVVaQQqqaQQQQaLKKka...",  // 23
  "..aHHaHaVVQqaVVaQQqqaQQQqaKKKka...",  // 24
  "..aHHahaVQQqaVaQQQqqaqqqqakkkka...",  // 25
  "..aIIahaQQQqqaaQQQqqaaqqqqaaaa....",  // 26
  "..aIIahaQQqqqaaQqqqqa.aqqaaNna....",  // 27
  "..aIIaaVVQqqqaaaaaaaa..aa.aNna....",  // 28
  "..aHHaaVVQqqqallpppppa....aNna....",  // 29
  "..aHHhaQaaaqqammpppppa....aNna....",  // 30
  "..aHHhaQqqqqqaaaaaaaaa....aOna....",  // 31
  "..aHHhhaqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHha.aaaaaQqqQaqqqa....aOna....",  // 33
  "...aaa..aKKkaQqqQaVVqa....aOna....",  // 34
  "........akkkaQQQQaVVqqa...aNna....",  // 35
  "........aaaaQaqqqaVqqqa...aNna....",  // 36
  "........aqqqqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const HAPPY_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahggKggkha...amddda...",  // 9
  "........aHIHaLKKKKKkha....aaaa....",  // 10
  "........aHHhaLYyKYykha....aOna....",  // 11
  "........aHHhaLLKKkukha....aOna....",  // 12
  "........aHhhaKrKKKrkha....aOna....",  // 13
  "........aHhhaKKrrrkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const ANGRY_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahgLKhgkha...amddda...",  // 9
  "........aHIHaLKgKgKkha....aaaa....",  // 10
  "........aHHhaLYyKYykha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKKKKkkha....aOna....",  // 13
  "........aHhhaKKrrrkaha....aOna....",  // 14
  "........aHHhharKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const HURT_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahhgKgKkha...amddda...",  // 9
  "........aHIHaLgKKKgkha....aaaa....",  // 10
  "........aHHhaLkyKYykha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKKKKKkha....aOna....",  // 13
  "........aHhhaKKrRrkaha....aOna....",  // 14
  "........aHHhhaKKrkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const HURT_1 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahhgKgKkha...amddda...",  // 9
  "........aHIHaLgKKKgkha....aaaa....",  // 10
  "........aHHhaLykKkykha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKKKKKkha....aOna....",  // 13
  "........aHhhaKKrRrkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const SHOUT_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahgLKhgkha...amddda...",  // 9
  "........aHIHaLKgKgKkha....aaaa....",  // 10
  "........aHHhaLYyKYykha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKrrrKkha....aOna....",  // 13
  "........aHhhaKKRRRkaha....aOna....",  // 14
  "........aHHhhaKrRraIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const SHOUT_1 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahgLKhgkha...amddda...",  // 9
  "........aHIHaLKgKgKkha....aaaa....",  // 10
  "........aHHhaLYyKYykha....aOna....",  // 11
  "........aHHhaLLKKkKkha....aOna....",  // 12
  "........aHhhaKKrrrKkha....aOna....",  // 13
  "........aHhhaKKRRrkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const WORN_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahhLKhKkha...amddda...",  // 9
  "........aHIHaLKgKgKkha....aaaa....",  // 10
  "........aHHhaLgyKygkha....aOna....",  // 11
  "........aHHharkkKkKkha....aOna....",  // 12
  "........aHhhaKrKKKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

const WORN_1 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  "............aaaaa........aCXcca...",  // 4
  "..........aaHIIHhaa.....amaCcada..",  // 5
  ".........aHIIIhHHHha....alaaaada..",  // 6
  "........aHIIIHhHHIHha...allmmdda..",  // 7
  "........aHIHHHHhHHHHha...awmdda...",  // 8
  "........aHIHahhLKhKkha...amddda...",  // 9
  "........aHIHaLKgKgKkha....aaaa....",  // 10
  "........aHHhaLgkKkgkha....aOna....",  // 11
  "........aHHharkkKkKkha....aOna....",  // 12
  "........aHhhaKrKKKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aOna....",  // 14
  "........aHHhhaKKKkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa..aNna....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaaaaa....",  // 22
  "...aIIHaassssaaaaaaaaaVVQaLKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQaKKKka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqakkkka...",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaaaa....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqqaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqqaaNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aNna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aOna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aNna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aNna....",  // 49
  ".....aCCCCCCCccccccccccca.aaaa....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.alda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba.aBBBbba....amda....",  // 53
  "........abBbbbaabBbbbba...amda....",  // 54
  ".........aaaaa..aaaaaa.....aa.....",  // 55
];

export const CLIPS = {
  idle: { ms: 1400, frames: [IDLE_0, IDLE_1, IDLE_2, IDLE_3] },
  happy: { ms: 900, frames: [HAPPY_0] },
  angry: { ms: 900, frames: [ANGRY_0] },
  hurt: { ms: 700, frames: [HURT_0, HURT_1] },
  shout: { ms: 500, frames: [SHOUT_0, SHOUT_1] },
  worn: { ms: 1600, frames: [WORN_0, WORN_1] },
};
