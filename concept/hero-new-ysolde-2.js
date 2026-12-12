// Hero style round 11 (art/briefs/hero-style.md, "# Round 11"; the direction is art/HERO-DIRECTION.md): Ysolde the
// Stormcaller in the new hero direction, version 2. Drawn from scratch beside concept/hero-new-aldric.js: a 34 x 56
// grid, the one navy line round everything and between every part, flat dark-leaning tones, light in small patches
// on the upper left. She stands turned three-quarter to screen-right, weight on both feet, the staff planted at her
// forward side with its crystal above her head, her near arm hanging in its bell sleeve. Her marks: the long PALE HAIR
// as one flat mass down her back, the storm-indigo robe, STORM BLUE at the crystal, the clasp's gem and the hem band.
// No face beyond flat skin and two dark eye pixels. Idle: a 1 px breath of everything above the belt (the staff and
// the fist on it hold still), the hair's tip swaying, the crystal's light a pixel bigger on the breath.
// Literal grids written by scratchpad/new-ysolde-2/gen.mjs (shapes laid as parts, toned by hand-placed patches).

export const NAME = "Ysolde the Stormcaller, new direction, version 2";
export const NOTE = "Ysolde in the new hero direction: storm-indigo robe under a short slate mantle, long pale hair as a flat mass down her back, the staff planted at her forward side with a storm-blue crystal in a silver cup above her head. Storm blue also at the clasp and the hem band.";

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
};

const F0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  ".........................aCXcca...",  // 4
  "........................amaCcada..",  // 5
  "........................alaaaada..",  // 6
  "...........aaaaaaa......allmmdda..",  // 7
  "..........aHHHIIHHa......awmdda...",  // 8
  ".........aHIIIIHHhha.....amddda...",  // 9
  "........aHIIIHHHaaaha.....aaaa....",  // 10
  "........aHIIIHaakkkaa.....aOna....",  // 11
  "........aHIHHaKKKKKaa.....aOna....",  // 12
  "........aHIaHaLaKakaa.....aOna....",  // 13
  "........aHHaHaLLKKkaa.....aOna....",  // 14
  "........aHHahhaKkkaIha....aNna....",  // 15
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

const F1 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  ".........................aCXcca...",  // 4
  "........................amaCcada..",  // 5
  "........................alaaaada..",  // 6
  "...........aaaaaaa......allmmdda..",  // 7
  "..........aHHHIIHHa......awmdda...",  // 8
  ".........aHIIIIHHhha.....amddda...",  // 9
  "........aHIIIHHHaaaha.....aaaa....",  // 10
  "........aHIIIHaakkkaa.....aOna....",  // 11
  "........aHIHHaKKKKKaa.....aOna....",  // 12
  "........aHIaHaLaKakaa.....aOna....",  // 13
  "........aHHaHaLLKKkaa.....aOna....",  // 14
  "........aHHahhaKkkaIha....aNna....",  // 15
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

const F2 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXXca...",  // 3
  ".........................aXXCca...",  // 4
  "........................amaCcada..",  // 5
  "...........aaaaaaa......alaaaada..",  // 6
  "..........aHHHIIHHa.....allmmdda..",  // 7
  ".........aHIIIIHHhha.....awmdda...",  // 8
  "........aHIIIHHHaaaha....amddda...",  // 9
  "........aHIIIHaakkkaa.....aaaa....",  // 10
  "........aHIHHaKKKKKaa.....aOna....",  // 11
  "........aHIaHaLaKakaa.....aOna....",  // 12
  "........aHHaHaLLKKkaa.....aOna....",  // 13
  "........aHHahhaKkkaIha....aOna....",  // 14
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

const F3 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXXca...",  // 3
  ".........................aXXCca...",  // 4
  "........................amaCcada..",  // 5
  "...........aaaaaaa......alaaaada..",  // 6
  "..........aHHHIIHHa.....allmmdda..",  // 7
  ".........aHIIIIHHhha.....awmdda...",  // 8
  "........aHIIIHHHaaaha....amddda...",  // 9
  "........aHIIIHaakkkaa.....aaaa....",  // 10
  "........aHIHHaKKKKKaa.....aOna....",  // 11
  "........aHIaHaLaKakaa.....aOna....",  // 12
  "........aHHaHaLLKKkaa.....aOna....",  // 13
  "........aHHahhaKkkaIha....aOna....",  // 14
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

export const CLIPS = {
  idle: { ms: 1400, frames: [F0, F1, F2, F3] },
};
