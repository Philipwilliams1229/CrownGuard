// Hero style round 22, step A2 (art/briefs/hero-style.md, "# Round 22"; the look is art/HERO-DIRECTION.md): Ysolde the
// Stormcaller walking TOWARD US (down the screen), as the picked three-quarter figure (concept/hero-new-ysolde-mouth-2.js).
// The upper body is the pick's idle frame 0 pixel for pixel, bobbed 1 px down on the two contact frames (0 and 4); the
// staff and the hand holding it rise and fall 1 px (carried, its foot off the ground except at frame 0); the hair tip,
// the mantle's hem and the near hand sway 1 px. Below the belt: the robe's hem swings (the half over the stepping leg
// drops a row as it lands, lifts a row at the passing frame), and one boot toe shows after the other, each foot in its
// own column (screen-left x 7-14, screen-right x 15-23): lifted, it is drawn smaller and higher (mostly under the hem),
// landed, a row taller and a pixel wider. The robe never splits. Same LEGEND as the pick, no new letters.
// Frames: 0 left contact, 1 right lifts, 2 right passes (knee up), 3 right reaches, 4 right contact, 5 left lifts,
// 6 left passes, 7 left reaches. Literal grids written by scratchpad/ysolde_down/gen.mjs.

export const NAME = "Ysolde the Stormcaller, walking toward us (round 22)";
export const NOTE = "The picked idle's upper body with a 1 px bob; the staff rises and falls with her fist; the robe's hem swings and one toe shows after the other.";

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

const WALK_0 = [
  "...........................aa.....",  // 0
  "..........................aCca....",  // 1
  ".........................aCXCa....",  // 2
  ".........................aXXCca...",  // 3
  ".........................aCXcca...",  // 4
  "........................amaCcada..",  // 5
  "...........aaaaaaaa.....alaaaada..",  // 6
  "..........aHHIIIHHHa....allmmdda..",  // 7
  ".........aHIIIIHHHHha....awmdda...",  // 8
  "........aHIIIHHHHhhhha...amddda...",  // 9
  "........aHIIHaaLKKaaha....aaaa....",  // 10
  "........aHIHaLhhKhhKha....aOna....",  // 11
  "........aHIHaLaaKaaKha....aOna....",  // 12
  "........aHHhaLXiKXikha....aOna....",  // 13
  "........aHHhaLLKkKKkha....aOna....",  // 14
  "........aHhhaKKrrKkaha....aNna....",  // 15
  "........aHHhhaKKkkaIha....aNna....",  // 16
  "......aaaHHHhhaaaaaIha....aNna....",  // 17
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 18
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 19
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 20
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 21
  "...aIIaSSSSSSSSSSSahhasa.aaaaa....",  // 22
  "...aIIHaSSSSSSSssssahaaaaaLKKka...",  // 23
  "...aIIHaassssaaaaaaaaaVVQaKKKka...",  // 24
  "...aIHHaVaaaaVVaQQqqaQQQQakkkka...",  // 25
  "..aHHaHaVVQqaVaQQQqqaQQQqqaaaa....",  // 26
  "..aHHahaVQQqaQaQQQqqaqqqqqaNna....",  // 27
  "..aIIahaQQQqqaaQqqqqaaqqqaaNna....",  // 28
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 29
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 30
  "..aHHaaVVQqqqammpppppa....aOna....",  // 31
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 32
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 33
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 34
  "..aHHha.aaaaaQqqQaVVqa....aNna....",  // 35
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 36
  "........akkkaaqqqaVqqqa...aNna....",  // 37
  "........aaaaqaqqqaQqqqa...aNna....",  // 38
  "........aqqqqaQQqaQqqqa...aNna....",  // 39
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 40
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 41
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 42
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 43
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 44
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 46
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 47
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 48
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 49
  ".....aQQVQaqQQQQqaQqqqaqa.aaaa....",  // 50
  ".....aQQVCCCCccccccccccca.alda....",  // 51
  ".....aCCCQQQQQQQqqqqqqqqa.amda....",  // 52
  ".....aQQaBBBbaaaaaaaaaaa..amda....",  // 53
  "......aaBBBBbbaabBbbbba...amda....",  // 54
  "........aaaaaa..aaaaaa.....aa.....",  // 55
];

const WALK_1 = [
  "..........................aCca....",  // 0
  ".........................aCXCa....",  // 1
  ".........................aXXCca...",  // 2
  ".........................aCXcca...",  // 3
  "........................amaCcada..",  // 4
  "...........aaaaaaaa.....alaaaada..",  // 5
  "..........aHHIIIHHHa....allmmdda..",  // 6
  ".........aHIIIIHHHHha....awmdda...",  // 7
  "........aHIIIHHHHhhhha...amddda...",  // 8
  "........aHIIHaaLKKaaha....aaaa....",  // 9
  "........aHIHaLhhKhhKha....aOna....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aNna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa.aaaaa....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaLKKka...",  // 22
  "...aIIHaassssaaaaaaaaaVVQaKKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQakkkka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqqaaaa....",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaNna....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqaaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aOna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  ".aHHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  ".aHHHhaaqqqqqaqqQaqqqa....aOna....",  // 33
  "aHHHaa..aaaaaQqqQaVVqa....aNna....",  // 34
  ".aaa....aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aaaa....",  // 49
  ".....aCCCCCCCccccccccccca.alda....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.amda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba...aaa......amda....",  // 53
  "........abBbbba............aa.....",  // 54
  ".........aaaaa....................",  // 55
];

const WALK_2 = [
  ".........................aCXCa....",  // 0
  ".........................aXXCca...",  // 1
  ".........................aCXcca...",  // 2
  "........................amaCcada..",  // 3
  "........................alaaaada..",  // 4
  "...........aaaaaaaa.....allmmdda..",  // 5
  "..........aHHIIIHHHa.....awmdda...",  // 6
  ".........aHIIIIHHHHha....amddda...",  // 7
  "........aHIIIHHHHhhhha....aaaa....",  // 8
  "........aHIIHaaLKKaaha....aOna....",  // 9
  "........aHIHaLhhKhhKha....aOna....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aNna....",  // 13
  "........aHhhaKKrrKkaha....aNna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa.aaaaa....",  // 20
  "...aIIaSSSSSSSSSSSahhasa.aLKKka...",  // 21
  "...aIIHaSSSSSSSssssahaaaaaKKKka...",  // 22
  "...aIIHaaassssaaaaaaaaVVQakkkka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQqaaaa....",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqqaNna....",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqaaNna....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqq.aNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aOna....",  // 29
  "..aHHaaVVQqqqammpppppa....aOna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  ".aHHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  ".aHHHhaaqqqqqaqqQaqqqa....aNna....",  // 33
  "aHHHaa..aaaaaQqqQaVVqa....aNna....",  // 34
  ".aaa....aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aOna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aaaa....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.alda....",  // 49
  ".....aCCCCCCCccQqaQqqqaqa.amda....",  // 50
  ".....aQQQQQQQQQccccccccca.amda....",  // 51
  "......aaaaaaaaaQqqqqqqqqa.amda....",  // 52
  "........aBBBbaaaaaaaaaaa...aa.....",  // 53
  "........abBbbba...................",  // 54
  ".........aaaaa....................",  // 55
];

const WALK_3 = [
  ".........................aCXCa....",  // 0
  ".........................aXXCca...",  // 1
  ".........................aCXcca...",  // 2
  "........................amaCcada..",  // 3
  "........................alaaaada..",  // 4
  "...........aaaaaaaa.....allmmdda..",  // 5
  "..........aHHIIIHHHa.....awmdda...",  // 6
  ".........aHIIIIHHHHha....amddda...",  // 7
  "........aHIIIHHHHhhhha....aaaa....",  // 8
  "........aHIIHaaLKKaaha....aOna....",  // 9
  "........aHIHaLhhKhhKha....aOna....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aNna....",  // 13
  "........aHhhaKKrrKkaha....aNna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa.aaaaa....",  // 20
  "...aIIaSSSSSSSSSSSahhasa.aLKKka...",  // 21
  "...aIIHaSSSSSSSssssahaaaaaKKKka...",  // 22
  "...aIIHaaassssaaaaaaaaVVQakkkka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQqaaaa....",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqqaNna....",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqaaNna....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqq.aNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aOna....",  // 29
  "..aHHaaVVQqqqammpppppa....aOna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  ".aHHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  ".aHHHhaaqqqqqaqqQaqqqa....aNna....",  // 33
  "aHHHaa..aaaaaQqqQaVVqa....aNna....",  // 34
  ".aaa....aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aOna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aaaa....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.alda....",  // 49
  ".....aCCCCCCCccccccccccca.amda....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.amda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "........aBBBba..abbba......aa.....",  // 53
  "........abBbbba..aaa..............",  // 54
  ".........aaaaa....................",  // 55
];

const WALK_4 = [
  "..........................aCca....",  // 0
  ".........................aCXCa....",  // 1
  ".........................aXXCca...",  // 2
  ".........................aCXcca...",  // 3
  "........................amaCcada..",  // 4
  "........................alaaaada..",  // 5
  "...........aaaaaaaa.....allmmdda..",  // 6
  "..........aHHIIIHHHa.....awmdda...",  // 7
  ".........aHIIIIHHHHha....amddda...",  // 8
  "........aHIIIHHHHhhhha....aaaa....",  // 9
  "........aHIIHaaLKKaaha....aOna....",  // 10
  "........aHIHaLhhKhhKha....aOna....",  // 11
  "........aHIHaLaaKaaKha....aOna....",  // 12
  "........aHHhaLXiKXikha....aOna....",  // 13
  "........aHHhaLLKkKKkha....aNna....",  // 14
  "........aHhhaKKrrKkaha....aNna....",  // 15
  "........aHHhhaKKkkaIha....aNna....",  // 16
  "......aaaHHHhhaaaaaIha....aNna....",  // 17
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 18
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 19
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 20
  "...aHIaSTSSSSaSaaSahhasa.aaaaa....",  // 21
  "...aIIaSSSSSSSSSSSahhasa.aLKKka...",  // 22
  "...aIIHaSSSSSSSssssahaaaaaKKKka...",  // 23
  "...aIIHaassssaaaaaaaaaVVQakkkka...",  // 24
  "...aIHHaVaaaaVVaQQqqaQQQQqaaaa....",  // 25
  "..aHHaHaVVQqaVaQQQqqaQQQqqaNna....",  // 26
  "..aHHahaVQQqaQaQQQqqaqqqqaaNna....",  // 27
  "..aIIahaQQQqqaaQqqqqaaqqq.aNna....",  // 28
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 29
  "..aIIaaVVQqqqallpppppa.aa.aOna....",  // 30
  "..aHHaaVVQqqqammpppppa....aOna....",  // 31
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 32
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 33
  "..aHHhhaaaaaaaqqQaqqqa....aNna....",  // 34
  "..aHHha.aKKkaQqqQaVVqa....aNna....",  // 35
  "...aaa..akkkaQQQQaVVqqa...aNna....",  // 36
  "........aaaaqaqqqaVqqqa...aNna....",  // 37
  "........aqqqqaqqqaQqqqa...aNna....",  // 38
  "........aqqqqaQQqaQqqqa...aNna....",  // 39
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 40
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 41
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 42
  ".......aVVQQaQVVqaqqaqqa..aOna....",  // 43
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 44
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 47
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 48
  "......aVVQaqQVVQqaQqqqaqa.aaaa....",  // 49
  ".....aQQVQaqQQQQqaQqqqaqa.alda....",  // 50
  ".....aCCCCCCCccccccccqaqa.amda....",  // 51
  ".....aQQQQQQQQQQqqqqqccca.amda....",  // 52
  "......aaaaaaaaaaaBBBbbaqa.amda....",  // 53
  "........abBbbbaaBBBBbbba...aa.....",  // 54
  ".........aaaaa..aaaaaaa...........",  // 55
];

const WALK_5 = [
  ".........................aCXCa....",  // 0
  ".........................aXXCca...",  // 1
  ".........................aCXcca...",  // 2
  "........................amaCcada..",  // 3
  "........................alaaaada..",  // 4
  "...........aaaaaaaa.....allmmdda..",  // 5
  "..........aHHIIIHHHa.....awmdda...",  // 6
  ".........aHIIIIHHHHha....amddda...",  // 7
  "........aHIIIHHHHhhhha....aaaa....",  // 8
  "........aHIIHaaLKKaaha....aOna....",  // 9
  "........aHIHaLhhKhhKha....aOna....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aNna....",  // 13
  "........aHhhaKKrrKkaha....aNna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa.aaaaa....",  // 20
  "...aIIaSSSSSSSSSSSahhasa.aLKKka...",  // 21
  "...aIIHaSSSSSSSssssahaaaaaKKKka...",  // 22
  "...aIIHaassssaaaaaaaaaVVQakkkka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQqaaaa....",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqqaNna....",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqaaNna....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqq.aNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aOna....",  // 29
  "..aHHaaVVQqqqammpppppa....aOna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaaaaaaaqqQaqqqa....aNna....",  // 33
  "..aHHha.aKKkaQqqQaVVqa....aNna....",  // 34
  "...aaa..akkkaQQQQaVVqqa...aNna....",  // 35
  "........aaaaqaqqqaVqqqa...aNna....",  // 36
  "........aqqqqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aOna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aaaa....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.alda....",  // 49
  ".....aCCCCCCCccccccccccca.amda....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.amda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  "..........aaa..aBBBbba.....aa.....",  // 53
  "...............abBbbbba...........",  // 54
  "................aaaaaa............",  // 55
];

const WALK_6 = [
  "..........................aCca....",  // 0
  ".........................aCXCa....",  // 1
  ".........................aXXCca...",  // 2
  ".........................aCXcca...",  // 3
  "........................amaCcada..",  // 4
  "...........aaaaaaaa.....alaaaada..",  // 5
  "..........aHHIIIHHHa....allmmdda..",  // 6
  ".........aHIIIIHHHHha....awmdda...",  // 7
  "........aHIIIHHHHhhhha...amddda...",  // 8
  "........aHIIHaaLKKaaha....aaaa....",  // 9
  "........aHIHaLhhKhhKha....aOna....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aNna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa.aaaaa....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaLKKka...",  // 22
  "...aIIHaaassssaaaaaaaaVVQaKKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQakkkka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqqaaaa....",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaNna....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqaaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aOna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aNna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aaaa....",  // 49
  ".....aQQVQaqQQQccccccccca.alda....",  // 50
  ".....aCCCCCCCccQqqqqqqqqa.amda....",  // 51
  ".....aQQQQQQQQQaaaaaaaaa..amda....",  // 52
  "......aaaaaaaaaaBBBbba....amda....",  // 53
  "...............abBbbbba....aa.....",  // 54
  "................aaaaaa............",  // 55
];

const WALK_7 = [
  "..........................aCca....",  // 0
  ".........................aCXCa....",  // 1
  ".........................aXXCca...",  // 2
  ".........................aCXcca...",  // 3
  "........................amaCcada..",  // 4
  "...........aaaaaaaa.....alaaaada..",  // 5
  "..........aHHIIIHHHa....allmmdda..",  // 6
  ".........aHIIIIHHHHha....awmdda...",  // 7
  "........aHIIIHHHHhhhha...amddda...",  // 8
  "........aHIIHaaLKKaaha....aaaa....",  // 9
  "........aHIHaLhhKhhKha....aOna....",  // 10
  "........aHIHaLaaKaaKha....aOna....",  // 11
  "........aHHhaLXiKXikha....aOna....",  // 12
  "........aHHhaLLKkKKkha....aOna....",  // 13
  "........aHhhaKKrrKkaha....aNna....",  // 14
  "........aHHhhaKKkkaIha....aNna....",  // 15
  "......aaaHHHhhaaaaaIha....aNna....",  // 16
  ".....aHhaaaaaaSaaSaIha....aNna....",  // 17
  "....aHIaSTTTTSawmaaHhaa...aNna....",  // 18
  "...aHIaSTTTSSaaCcaaHhasa..aNna....",  // 19
  "...aHIaSTSSSSaSaaSahhasa..aNna....",  // 20
  "...aIIaSSSSSSSSSSSahhasa.aaaaa....",  // 21
  "...aIIHaSSSSSSSssssahaaaaaLKKka...",  // 22
  "...aIIHaassssaaaaaaaaaVVQaKKKka...",  // 23
  "...aIHHaVaaaaVVaQQqqaQQQQakkkka...",  // 24
  "..aHHaHaVVQqaVaQQQqqaQQQqqaaaa....",  // 25
  "..aHHahaVQQqaQaQQQqqaqqqqqaNna....",  // 26
  "..aIIahaQQQqqaaQqqqqaaqqqaaNna....",  // 27
  "..aIIahaQQqqqaaaaaaaa.aqq.aNna....",  // 28
  "..aIIaaVVQqqqallpppppa.aa.aNna....",  // 29
  "..aHHaaVVQqqqammpppppa....aOna....",  // 30
  "..aHHhaQaaaqqaaaaaaaaa....aOna....",  // 31
  "..aHHhaQqqqqqaQQQaqqqa....aOna....",  // 32
  "..aHHhhaqqqqqaqqQaqqqa....aOna....",  // 33
  "..aHHha.aaaaaQqqQaVVqa....aNna....",  // 34
  "...aaa..aKKkaQQQQaVVqqa...aNna....",  // 35
  "........akkkaaqqqaVqqqa...aNna....",  // 36
  "........aaaaqaqqqaQqqqa...aNna....",  // 37
  "........aqqqqaQQqaQqqqa...aNna....",  // 38
  ".......aQQqqqaQQqaqqqqa...aNna....",  // 39
  ".......aQVQQqaQQqaqqaqa...aNna....",  // 40
  ".......aQVQQqaVVqaqqaqqa..aNna....",  // 41
  ".......aVVQQaQVVqaqqaqqa..aNna....",  // 42
  ".......aVVQqaQVQqaqqaqqa..aOna....",  // 43
  "......aQVQQaQQVQqaQqaqqa..aOna....",  // 44
  "......aQQQqaQQQQqaQqqaqa..aOna....",  // 45
  "......aQQQqaQQQQqaQqqaqa..aNna....",  // 46
  "......aVVQQaQVVQqaQqqqaa..aNna....",  // 47
  "......aVVQaqQVVQqaQqqqaqa.aNna....",  // 48
  ".....aQQVQaqQQQQqaQqqqaqa.aaaa....",  // 49
  ".....aCCCCCCCccccccccccca.alda....",  // 50
  ".....aQQQQQQQQQQqqqqqqqqa.amda....",  // 51
  "......aaaaaaaaaaaaaaaaaa..amda....",  // 52
  ".........abbba.aBBBbba....amda....",  // 53
  "..........aaa..abBbbbba....aa.....",  // 54
  "................aaaaaa............",  // 55
];

export const CLIPS = {
  walk: { ms: 800, frames: [WALK_0, WALK_1, WALK_2, WALK_3, WALK_4, WALK_5, WALK_6, WALK_7] },
};
// hero-style-render.mjs reads CLIPS.idle for its size and its 2x / 1x rows on grass: the same walk.
CLIPS.idle = CLIPS.walk;
