// The tower crews (art/briefs/crews-artist.md): THE POWDER WORKS' BOMBARDIER, today's figure
// (src/render/pix/fig-bomber.js) remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size: 44 rows
// (the cap's crown to the sole). One navy line, three tones a material, one sun upper left, three-quarter to screen-right.
// The grenadier's fur cap (a brass plate with a burning grenade on its front, the red bag falling back off the crown with
// a gold tassel), a red neckcloth, a drab olive coat belted and skirted to mid thigh, a leather satchel of charges on the
// near hip and its strap across the chest, dark breeches and tall boots; the iron charge at his chest in both hands,
// its fuse sputtering. The Gold Works' alchemist (the same man: a green chaperon twisted with gold, a grey beard, a green
// flask) and his colours are the rig's Alch clips and LOOKS.alch in concept/hero-rig-bomber.js.
// Idle (4 frames, 2200 ms): F1 the bag swings; F2 the breath (everything above the belt up 1 px); F3 breath + swing + a blink.
// These grids are the rig's own idle (concept/hero-rig-bomber.js), written out by the scratch script still.mjs, so the still
// and the animation are the same drawing.

export const NAME = "The Powder Works' bombardier: today remastered";
export const NOTE = "Today's bombardier (fur grenadier cap with a red bag, drab coat, satchel of charges, a lit iron charge) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  u: "#1c1a20",
  U: "#36302e",
  y: "#56493f",
  g: "#9c7426",
  G: "#d8ac40",
  o: "#e0702e",
  r: "#6e1a28",
  R: "#a82c3a",
  X: "#cf4a54",
  f: "#433f2c",
  F: "#686248",
  v: "#8a8462",
  e: "#2a2024",
  l: "#3e2e2a",
  L: "#6e4e3a",
  b: "#8c6c56",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  C: "#c4bda9",
  i: "#4a3428",
  m: "#a85a56",
  h: "#2a1e1e",
  p: "#2a282c",
  P: "#454045",
  t: "#625b5c",
  j: "#1c1a1c",
  J: "#3a2e2a",
  q: "#58463a",
  I: "#1c1c26",
  M: "#3a3c50",
  N: "#7a7e96",
  Q: "#b3c0ce",
  z: "#b89a68",
  Z: "#fff3d2",
  O: "#ffb347"
};

const F0 = [
  "........................",  // 0
  "...aaaaaaaaaaaaa........",  // 1
  "..aRXRRRRayUyUUUa.......",  // 2
  ".arRRRRrayUUUUgGGa......",  // 3
  ".arRRraaaUUUUUgoGa......",  // 4
  ".arRa...auuUUUggGa......",  // 5
  "..aGa..auuuuuuuuuua.....",  // 6
  "...a...ahhhsssssssa.....",  // 7
  ".......ahhhsaaSSaSa.....",  // 8
  ".......ahhhsCiSSiSka....",  // 9
  ".......ahhssSSSmmSa..ZO.",  // 10
  "........ahhssSSSSa...z..",  // 11
  ".........asssSSa....z...",  // 12
  ".........aaRXRRaaaaz....",  // 13
  "......aaavrRRRRrlaaaa...",  // 14
  ".....avvfFarrrrlFaNNIa..",  // 15
  ".....avFFvfaFFFlaQMMMIa.",  // 16
  ".....affFFFaaalFaNMMMIa.",  // 17
  "......aafFavvfaaaaMMMIa.",  // 18
  "........afavFFvvFfaIIaa.",  // 19
  "........aaaffffffaaaaaa.",  // 20
  "........aFFaaaaaaasaa...",  // 21
  "........avFlFFFFfaaa....",  // 22
  "........aFFlFFFffa......",  // 23
  ".......aaaaaaaaaaa......",  // 24
  "......abLLLLlagGea......",  // 25
  "......aLLLLLlaaaaa......",  // 26
  "......aaaGaaaaFFfa......",  // 27
  "......alLLLllaFFffa.....",  // 28
  "......alLLlllafffa......",  // 29
  ".......aaaaaaaFfaaa.....",  // 30
  "........ataa..aaPpa.....",  // 31
  "........aPpa..apPpa.....",  // 32
  "........aPpa...aPpa.....",  // 33
  ".......aPapa...aPaa.....",  // 34
  ".......aajaa...aajaa....",  // 35
  ".......aqJja...aqJja....",  // 36
  ".......aqJja...aqJja....",  // 37
  ".......aqja....aqJja....",  // 38
  ".......aJja....aJJja....",  // 39
  "......aJJJa....aJJJa....",  // 40
  "......aJJJJJa..aJJJJJa..",  // 41
  "......ajjjjja..ajjjjja..",  // 42
  ".......aaaaa....aaaaa...",  // 43
];

const F1 = [
  "........................",  // 0
  "....aaaaaaaaaaaa........",  // 1
  "...aRXRRRayUyUUUa.......",  // 2
  "..arRRRRayUUUUgGGa......",  // 3
  "..arRRraaUUUUUgoGa......",  // 4
  "..arRa..auuUUUggGa......",  // 5
  "..arra.auuuuuuuuuua.....",  // 6
  "...aGa.ahhhsssssssa.....",  // 7
  "....a..ahhhsaaSSaSa.....",  // 8
  ".......ahhhsCiSSiSka....",  // 9
  ".......ahhssSSSmmSa..ZO.",  // 10
  "........ahhssSSSSa...z..",  // 11
  ".........asssSSa....z...",  // 12
  ".........aaRXRRaaaaz....",  // 13
  "......aaavrRRRRrlaaaa...",  // 14
  ".....avvfFarrrrlFaNNIa..",  // 15
  ".....avFFvfaFFFlaQMMMIa.",  // 16
  ".....affFFFaaalFaNMMMIa.",  // 17
  "......aafFavvfaaaaMMMIa.",  // 18
  "........afavFFvvFfaIIaa.",  // 19
  "........aaaffffffaaaaaa.",  // 20
  "........aFFaaaaaaasaa...",  // 21
  "........avFlFFFFfaaa....",  // 22
  "........aFFlFFFffa......",  // 23
  ".......aaaaaaaaaaa......",  // 24
  "......abLLLLlagGea......",  // 25
  "......aLLLLLlaaaaa......",  // 26
  "......aaaGaaaaFFfa......",  // 27
  "......alLLLllaFFffa.....",  // 28
  "......alLLlllafffa......",  // 29
  ".......aaaaaaaFfaaa.....",  // 30
  "........ataa..aaPpa.....",  // 31
  "........aPpa..apPpa.....",  // 32
  "........aPpa...aPpa.....",  // 33
  ".......aPapa...aPaa.....",  // 34
  ".......aajaa...aajaa....",  // 35
  ".......aqJja...aqJja....",  // 36
  ".......aqJja...aqJja....",  // 37
  ".......aqja....aqJja....",  // 38
  ".......aJja....aJJja....",  // 39
  "......aJJJa....aJJJa....",  // 40
  "......aJJJJJa..aJJJJJa..",  // 41
  "......ajjjjja..ajjjjja..",  // 42
  ".......aaaaa....aaaaa...",  // 43
];

const F2 = [
  "...aaaaaaaaaaaaa........",  // 0
  "..aRXRRRRayUyUUUa.......",  // 1
  ".arRRRRrayUUUUgGGa......",  // 2
  ".arRRraaaUUUUUgoGa......",  // 3
  ".arRa...auuUUUggGa......",  // 4
  "..aGa..auuuuuuuuuua.....",  // 5
  "...a...ahhhsssssssa.....",  // 6
  ".......ahhhsaaSSaSa.....",  // 7
  ".......ahhhsCiSSiSka....",  // 8
  ".......ahhssSSSmmSa.....",  // 9
  "........ahhssSSSSa...ZO.",  // 10
  ".........asssSSa.....z..",  // 11
  ".........aaRXRRaa...z...",  // 12
  "......aaavrRRRRrlaaz....",  // 13
  ".....avvffFrrrrlFfaaa...",  // 14
  ".....avFFfaFFFFlfaNNIa..",  // 15
  ".....afFFFfaaFlFaQMMMIa.",  // 16
  "......affFFaaalFaNMMMIa.",  // 17
  ".......aafavvfaaaaMMMIa.",  // 18
  "........aaavFFvvFfaIIaa.",  // 19
  "........aFaffffffaaaaaa.",  // 20
  "........avFaaaaaaasaa...",  // 21
  "........avFlFFFFfaaa....",  // 22
  "........aFFlFFFffa......",  // 23
  ".......aaaaaaaaaaa......",  // 24
  "......abLLLLlagGea......",  // 25
  "......aLLLLLlaaaaa......",  // 26
  "......aaaGaaaaFFfa......",  // 27
  "......alLLLllaFFffa.....",  // 28
  "......alLLlllafffa......",  // 29
  ".......aaaaaaaFfaaa.....",  // 30
  "........ataa..aaPpa.....",  // 31
  "........aPpa..apPpa.....",  // 32
  "........aPpa...aPpa.....",  // 33
  ".......aPapa...aPaa.....",  // 34
  ".......aajaa...aajaa....",  // 35
  ".......aqJja...aqJja....",  // 36
  ".......aqJja...aqJja....",  // 37
  ".......aqja....aqJja....",  // 38
  ".......aJja....aJJja....",  // 39
  "......aJJJa....aJJJa....",  // 40
  "......aJJJJJa..aJJJJJa..",  // 41
  "......ajjjjja..ajjjjja..",  // 42
  ".......aaaaa....aaaaa...",  // 43
];

const F3 = [
  "....aaaaaaaaaaaa........",  // 0
  "...aRXRRRayUyUUUa.......",  // 1
  "..arRRRRayUUUUgGGa......",  // 2
  "..arRRraaUUUUUgoGa......",  // 3
  "..arRa..auuUUUggGa......",  // 4
  "..arra.auuuuuuuuuua.....",  // 5
  "...aGa.ahhhsssssssa.....",  // 6
  "....a..ahhhsaaSSaSa.....",  // 7
  ".......ahhhssSSsSka.....",  // 8
  ".......ahhssSSSmmSa.....",  // 9
  "........ahhssSSSSa...ZO.",  // 10
  ".........asssSSa.....z..",  // 11
  ".........aaRXRRaa...z...",  // 12
  "......aaavrRRRRrlaaz....",  // 13
  ".....avvffFrrrrlFfaaa...",  // 14
  ".....avFFfaFFFFlfaNNIa..",  // 15
  ".....afFFFfaaFlFaQMMMIa.",  // 16
  "......affFFaaalFaNMMMIa.",  // 17
  ".......aafavvfaaaaMMMIa.",  // 18
  "........aaavFFvvFfaIIaa.",  // 19
  "........aFaffffffaaaaaa.",  // 20
  "........avFaaaaaaasaa...",  // 21
  "........avFlFFFFfaaa....",  // 22
  "........aFFlFFFffa......",  // 23
  ".......aaaaaaaaaaa......",  // 24
  "......abLLLLlagGea......",  // 25
  "......aLLLLLlaaaaa......",  // 26
  "......aaaGaaaaFFfa......",  // 27
  "......alLLLllaFFffa.....",  // 28
  "......alLLlllafffa......",  // 29
  ".......aaaaaaaFfaaa.....",  // 30
  "........ataa..aaPpa.....",  // 31
  "........aPpa..apPpa.....",  // 32
  "........aPpa...aPpa.....",  // 33
  ".......aPapa...aPaa.....",  // 34
  ".......aajaa...aajaa....",  // 35
  ".......aqJja...aqJja....",  // 36
  ".......aqJja...aqJja....",  // 37
  ".......aqja....aqJja....",  // 38
  ".......aJja....aJJja....",  // 39
  "......aJJJa....aJJJa....",  // 40
  "......aJJJJJa..aJJJJJa..",  // 41
  "......ajjjjja..ajjjjja..",  // 42
  ".......aaaaa....aaaaa...",  // 43
];

export const CLIPS = {
  idle: { ms: 2200, frames: [F0, F1, F2, F3] },
};
