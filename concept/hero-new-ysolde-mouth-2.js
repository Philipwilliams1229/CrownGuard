// Hero style round 16 (art/briefs/hero-style.md, "# Round 16"; the direction is art/HERO-DIRECTION.md): Ysolde the
// Stormcaller, eyes 2, the further step. Take 2 (concept/hero-new-ysolde-2.js) pixel for pixel outside the head block
// (x 8..21, rows 5..15; one row up on the breath). The head: two rows taller, the hair pulled back off the near cheek,
// 7 x 6 px of skin, a brow, a navy lash over a 2-px blue eye (glint + iris; she looks screen-right), a nose shade,
// a 2-px mouth. Idle = take 2's loop plus one blink frame. Literal grids written by scratchpad/new-ysolde-eyes2/gen.mjs.

export const NAME = "Ysolde the Stormcaller, new direction, eyes 2, mouth 2 (two rose pixels, centred)";
export const NOTE = "Take 2 with the face opened up: hair pulled back from the cheek, 2-px storm-blue eyes under a lash, brow, nose shade, small mouth; the body, staff and light are take 2's.";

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

const IDLE_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  ".........................aCXcca...",  // 4
  "...........aaaaaaaa.....amaCcada..",  // 5
  "..........aHHIIIHHHa....alaaaada..",  // 6
  ".........aHIIIIHHHHha...allmmdda..",  // 7
  "........aHIIIHHHHhhhha...awmdda...",  // 8
  "........aHIIHaaLKKaaha...amddda...",  // 9
  "........aHIHaLhhKhhKha....aaaa....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aOna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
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
  ".........................aCXcca...",  // 4
  "...........aaaaaaaa.....amaCcada..",  // 5
  "..........aHHIIIHHHa....alaaaada..",  // 6
  ".........aHIIIIHHHHha...allmmdda..",  // 7
  "........aHIIIHHHHhhhha...awmdda...",  // 8
  "........aHIIHaaLKKaaha...amddda...",  // 9
  "........aHIHaLhhKhhKha....aaaa....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aOna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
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
  ".........................aXXXca...",  // 3
  "...........aaaaaaaa......aXXCca...",  // 4
  "..........aHHIIIHHHa....amaCcada..",  // 5
  ".........aHIIIIHHHHha...alaaaada..",  // 6
  "........aHIIIHHHHhhhha..allmmdda..",  // 7
  "........aHIIHaaLKKaaha...awmdda...",  // 8
  "........aHIHaLhhKhhKha...amddda...",  // 9
  "........aHIHaLaaKaaKha....aaaa....",  // 10
  "........aHHhaLXiKXikha....aOna....",  // 11
  "........aHHhaLLKkKKkha....aOna....",  // 12
  "........aHhhaKKrrKkaha....aOna....",  // 13
  "........aHHhhaKKkkaIha....aOna....",  // 14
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
  ".........................aXXXca...",  // 3
  "...........aaaaaaaa......aXXCca...",  // 4
  "..........aHHIIIHHHa....amaCcada..",  // 5
  ".........aHIIIIHHHHha...alaaaada..",  // 6
  "........aHIIIHHHHhhhha..allmmdda..",  // 7
  "........aHIIHaaLKKaaha...awmdda...",  // 8
  "........aHIHaLhhKhhKha...amddda...",  // 9
  "........aHIHaLaaKaaKha....aaaa....",  // 10
  "........aHHhaLXiKXikha....aOna....",  // 11
  "........aHHhaLLKkKKkha....aOna....",  // 12
  "........aHhhaKKrrKkaha....aOna....",  // 13
  "........aHHhhaKKkkaIha....aOna....",  // 14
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

const IDLE_4 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  ".........................aCXcca...",  // 4
  "...........aaaaaaaa.....amaCcada..",  // 5
  "..........aHHIIIHHHa....alaaaada..",  // 6
  ".........aHIIIIHHHHha...allmmdda..",  // 7
  "........aHIIIHHHHhhhha...awmdda...",  // 8
  "........aHIIHaaLKKaaha...amddda...",  // 9
  "........aHIHaLhhKhhKha....aaaa....",  // 10
  "........aHIHaLKKKKKKha....aOna....",  // 11
  "........aHHhaLaaKaakha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aOna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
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
  idle: { ms: 1750, frames: [IDLE_0, IDLE_1, IDLE_2, IDLE_3, IDLE_4] },
};
