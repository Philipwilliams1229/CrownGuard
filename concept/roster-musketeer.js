// The tower crews (art/briefs/crews-artist.md): THE POWDER WORKS' MUSKETEER, today's crewman (src/render/pix/fig-musketeer.js)
// remastered in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size: one navy line, three tones a material, one sun upper
// left, three-quarter to screen-right. The broad dark hat with its tall crown and buff band, long hair, a chin beard, the falling
// linen collar, the blue coat skirted to mid thigh with the buff cross-belt and the leather belt, the powder flask on the back
// hip, tall boots; the long gun held at the port, diagonal before him (the near fist on the wrist, the far hand up the stock).
// Idle (the followers' middle ground, 4 frames, 2300 ms): F2 the breath (everything above the belt up 1 px); F3 breath + blink.
// These grids are the rig's own idle (concept/hero-rig-musketeer.js), written out by the scratch script still.mjs.

export const NAME = "The Powder Works' musketeer: today remastered";
export const NOTE = "Today's Powder Works musketeer (broad dark hat with a buff band, long hair and chin beard, linen collar, blue coat with a buff cross-belt, powder flask, tall boots, the long gun at the port) redrawn in the new style at soldier size.";

export const LEGEND = {
  a: "#050824",
  q: "#1c1a28",
  Q: "#2e2c40",
  O: "#4a4862",
  u: "#8a7448",
  U: "#b89c62",
  V: "#d6c08a",
  g: "#9c7426",
  G: "#d8ac40",
  r: "#3a2418",
  R: "#5e3c26",
  s: "#b27a62",
  S: "#e2aa84",
  k: "#f0c69c",
  z: "#e8dcc0",
  i: "#3a2c30",
  m: "#a85a56",
  c: "#253456",
  B: "#3a5078",
  L: "#5a76a2",
  w: "#8e846f",
  W: "#bfb59d",
  e: "#2e2428",
  E: "#5a4440",
  N: "#7e6250",
  p: "#232634",
  P: "#373c4e",
  t: "#4e5468",
  d: "#1c1a20",
  D: "#38323a",
  o: "#544a52",
  f: "#3a2618",
  F: "#64442a",
  v: "#8a623c",
  X: "#8592a5",
  Y: "#b3c0ce"
};

const F0 = [
  "......................",  // 0
  "......................",  // 1
  "........aaaa..........",  // 2
  ".......aOQQqa.........",  // 3
  "......aOQQQqqa........",  // 4
  "......aOQQQqqa........",  // 5
  "......aOQQQqqa........",  // 6
  "......aVUUUGua........",  // 7
  "...aaaOQQQQQqqaaa.....",  // 8
  "..aOOQQQQQQQQQqqqa....",  // 9
  "..aaaRaaaaaaaaaaa.....",  // 10
  "....aRRRsSSSSSSa......",  // 11
  "....aRRrsaaSSaSa......",  // 12
  "....aRRrSziSSiSka..a..",  // 13
  "....aRRrsSSSSSSa..aXa.",  // 14
  "....aRrrsSRmmRa..aYYa.",  // 15
  "....aRraasRRRa...aXa..",  // 16
  "......awWWWWaaa.aXa...",  // 17
  "..aaaaWWWWWWwaaaXXa...",  // 18
  ".aLLccawwwwwaBcaXfa...",  // 19
  ".aLBBcaUBBBBBcaXFfaa..",  // 20
  ".acBBBcaUBBBBaXXfasa..",  // 21
  "..accBBaaaBBBaXfassa..",  // 22
  "...aacaLLcaaaXXfaaa...",  // 23
  "...aBaaLBacaaXfaaa....",  // 24
  "...aBBacacLaaaaa......",  // 25
  "...aBBBaaacassaa......",  // 26
  "....aBBBBaaaaaa.......",  // 27
  "....aaaaaavGaaa.......",  // 28
  "....aeEEavFfaea.......",  // 29
  "...agaaaavfaaaa.......",  // 30
  "..aENeaafFfacca.......",  // 31
  "..aEEeaBaffacca.......",  // 32
  "..aeEeaBBaaacca.......",  // 33
  "...aaaBcaaBccaa.......",  // 34
  "....ataa..aaapa.......",  // 35
  "....aPpa..apPpa.......",  // 36
  "....aPpa...aPpa.......",  // 37
  "...aPPpa...aPpa.......",  // 38
  "...atPpa...apPpa......",  // 39
  "...aaaa.....aaaa......",  // 40
  "..aooda.....aooda.....",  // 41
  "..aoDda.....aoDda.....",  // 42
  "..aoDda.....aoDda.....",  // 43
  ".aDDDa......aDDDa.....",  // 44
  ".aDDDDDa....aDDDDDa...",  // 45
  ".addddda....addddda...",  // 46
  "..aaaaa......aaaaa....",  // 47
];

const F1 = [
  "......................",  // 0
  "......................",  // 1
  "........aaaa..........",  // 2
  ".......aOQQqa.........",  // 3
  "......aOQQQqqa........",  // 4
  "......aOQQQqqa........",  // 5
  "......aOQQQqqa........",  // 6
  "......aVUUUGua........",  // 7
  "...aaaOQQQQQqqaaa.....",  // 8
  "..aOOQQQQQQQQQqqqa....",  // 9
  "..aaaRaaaaaaaaaaa.....",  // 10
  "....aRRRsSSSSSSa......",  // 11
  "....aRRrsaaSSaSa......",  // 12
  "....aRRrSziSSiSka..a..",  // 13
  "....aRRrsSSSSSSa..aXa.",  // 14
  "....aRrrsSRmmRa..aYYa.",  // 15
  "....aRraasRRRa...aXa..",  // 16
  "......awWWWWaaa.aXa...",  // 17
  "..aaaaWWWWWWwaaaXXa...",  // 18
  ".aLLccawwwwwaBcaXfa...",  // 19
  ".aLBBcaUBBBBBcaXFfaa..",  // 20
  ".acBBBcaUBBBBaXXfasa..",  // 21
  "..accBBaaaBBBaXfassa..",  // 22
  "...aacaLLcaaaXXfaaa...",  // 23
  "...aBaaLBacaaXfaaa....",  // 24
  "...aBBacacLaaaaa......",  // 25
  "...aBBBaaacassaa......",  // 26
  "....aBBBBaaaaaa.......",  // 27
  "....aaaaaavGaaa.......",  // 28
  "....aeEEavFfaea.......",  // 29
  "...agaaaavfaaaa.......",  // 30
  "..aENeaafFfacca.......",  // 31
  "..aEEeaBaffacca.......",  // 32
  "..aeEeaBBaaacca.......",  // 33
  "...aaaBcaaBccaa.......",  // 34
  "....ataa..aaapa.......",  // 35
  "....aPpa..apPpa.......",  // 36
  "....aPpa...aPpa.......",  // 37
  "...aPPpa...aPpa.......",  // 38
  "...atPpa...apPpa......",  // 39
  "...aaaa.....aaaa......",  // 40
  "..aooda.....aooda.....",  // 41
  "..aoDda.....aoDda.....",  // 42
  "..aoDda.....aoDda.....",  // 43
  ".aDDDa......aDDDa.....",  // 44
  ".aDDDDDa....aDDDDDa...",  // 45
  ".addddda....addddda...",  // 46
  "..aaaaa......aaaaa....",  // 47
];

const F2 = [
  "......................",  // 0
  "........aaaa..........",  // 1
  ".......aOQQqa.........",  // 2
  "......aOQQQqqa........",  // 3
  "......aOQQQqqa........",  // 4
  "......aOQQQqqa........",  // 5
  "......aVUUUGua........",  // 6
  "...aaaOQQQQQqqaaa.....",  // 7
  "..aOOQQQQQQQQQqqqa....",  // 8
  "..aaaRaaaaaaaaaaa.....",  // 9
  "....aRRRsSSSSSSa......",  // 10
  "....aRRrsaaSSaSa......",  // 11
  "....aRRrSziSSiSka.....",  // 12
  "....aRRrsSSSSSSa...a..",  // 13
  "....aRrrsSRmmRa...aXa.",  // 14
  "....aRraasRRRa...aYYa.",  // 15
  "......awWWWWa....aXa..",  // 16
  "..aaaaWWWWWWwaa.aXa...",  // 17
  ".aLLccawwwwwaBcaXXa...",  // 18
  ".aLBBcaUBBBBBccaXfa...",  // 19
  ".acBBBcaUBBBBcaXFfaa..",  // 20
  "..acBBBcaUBBBaXXfasa..",  // 21
  "...acBBaaaUBBaXfassa..",  // 22
  "...aacaLLcaaaXXfaaa...",  // 23
  "...aBaaLBacaaXfaaa....",  // 24
  "...aBBacacLaaaaa......",  // 25
  "....aLBaaacassa.......",  // 26
  "....aBBBBaaaaaa.......",  // 27
  "....aaaaaavGaaa.......",  // 28
  "....aeEEavFfaea.......",  // 29
  "...agaaaavfaaaa.......",  // 30
  "..aENeaafFfacca.......",  // 31
  "..aEEeaBaffacca.......",  // 32
  "..aeEeaBBaaacca.......",  // 33
  "...aaaBcaaBccaa.......",  // 34
  "....ataa..aaapa.......",  // 35
  "....aPpa..apPpa.......",  // 36
  "....aPpa...aPpa.......",  // 37
  "...aPPpa...aPpa.......",  // 38
  "...atPpa...apPpa......",  // 39
  "...aaaa.....aaaa......",  // 40
  "..aooda.....aooda.....",  // 41
  "..aoDda.....aoDda.....",  // 42
  "..aoDda.....aoDda.....",  // 43
  ".aDDDa......aDDDa.....",  // 44
  ".aDDDDDa....aDDDDDa...",  // 45
  ".addddda....addddda...",  // 46
  "..aaaaa......aaaaa....",  // 47
];

const F3 = [
  "......................",  // 0
  "........aaaa..........",  // 1
  ".......aOQQqa.........",  // 2
  "......aOQQQqqa........",  // 3
  "......aOQQQqqa........",  // 4
  "......aOQQQqqa........",  // 5
  "......aVUUUGua........",  // 6
  "...aaaOQQQQQqqaaa.....",  // 7
  "..aOOQQQQQQQQQqqqa....",  // 8
  "..aaaRaaaaaaaaaaa.....",  // 9
  "....aRRRsSSSSSSa......",  // 10
  "....aRRrsaaSSaSa......",  // 11
  "....aRRrSssSSsSka.....",  // 12
  "....aRRrsSSSSSSa...a..",  // 13
  "....aRrrsSRmmRa...aXa.",  // 14
  "....aRraasRRRa...aYYa.",  // 15
  "......awWWWWa....aXa..",  // 16
  "..aaaaWWWWWWwaa.aXa...",  // 17
  ".aLLccawwwwwaBcaXXa...",  // 18
  ".aLBBcaUBBBBBccaXfa...",  // 19
  ".acBBBcaUBBBBcaXFfaa..",  // 20
  "..acBBBcaUBBBaXXfasa..",  // 21
  "...acBBaaaUBBaXfassa..",  // 22
  "...aacaLLcaaaXXfaaa...",  // 23
  "...aBaaLBacaaXfaaa....",  // 24
  "...aBBacacLaaaaa......",  // 25
  "....aLBaaacassa.......",  // 26
  "....aBBBBaaaaaa.......",  // 27
  "....aaaaaavGaaa.......",  // 28
  "....aeEEavFfaea.......",  // 29
  "...agaaaavfaaaa.......",  // 30
  "..aENeaafFfacca.......",  // 31
  "..aEEeaBaffacca.......",  // 32
  "..aeEeaBBaaacca.......",  // 33
  "...aaaBcaaBccaa.......",  // 34
  "....ataa..aaapa.......",  // 35
  "....aPpa..apPpa.......",  // 36
  "....aPpa...aPpa.......",  // 37
  "...aPPpa...aPpa.......",  // 38
  "...atPpa...apPpa......",  // 39
  "...aaaa.....aaaa......",  // 40
  "..aooda.....aooda.....",  // 41
  "..aoDda.....aoDda.....",  // 42
  "..aoDda.....aoDda.....",  // 43
  ".aDDDa......aDDDa.....",  // 44
  ".aDDDDDa....aDDDDDa...",  // 45
  ".addddda....addddda...",  // 46
  "..aaaaa......aaaaa....",  // 47
];

export const CLIPS = {
  idle: { ms: 2300, frames: [F0, F1, F2, F3] },
};
