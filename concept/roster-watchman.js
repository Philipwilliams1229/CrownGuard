// The roster, Hale's follower (art/briefs/roster-followers.md), step 1, the STILL: Hale's watchman, today's halberdier
// (src/render/pix/fig-halberdier.js, the Gate Guard) REMASTERED in the new style (art/CHARACTER-DESIGN.md) at SOLDIER size:
// body 41 rows (cap crown to sole), the halberd's spike ~16 rows above the cap. An open steel cap with a short peak over a mail
// coif and a mail aventail on the shoulders, Hale's NAVY tabard (his signature colour) belted in leather with a gold buckle and
// a gold hem, mail sleeves, grey hose, dark calf boots; the halberd (ash haft, one solid crescent axe blade, a short low hook,
// a spike, Hale's red tassel at the collar) planted UPRIGHT in his near fist in front of him, as the game stands him.
// Plainer than Hale: no plate, no cape, no feather, gold only on the buckle and hem. No badge on the chest (today's small gold
// crown would read as a cross at this size).
// HOW THE HALBERD IS CARRIED (decided for step 2): at rest planted, the fist at mid-chest; on the march the same hold, the butt
// a hand off the flags, the haft nearly upright; END ON it stands upright at his near side (toward us screen-left, away
// screen-right), the blade turned outboard, seen edge-on from behind.
// Idle (4 frames, 1600 ms): F1 the tassel sways a pixel; F2 the breath (shoulders, aventail and head up 1 px, the fist stays on
// the planted haft); F3 breath + sway + a blink.
// Frozen from concept/hero-rig-watchman.js's idle (its stamps are the design: head, aventail, tabard, fist, boots, the halberd's
// drawing) by scratchpad/watchman/gen-still.mjs, so the animated idle IS this still, cell for cell.

export const NAME = "Hale's watchman: today remastered";
export const NOTE = "Today's halberdier (open steel cap, mail aventail, tabard, halberd planted upright) in Hale's navy, at soldier size.";

export const LEGEND = {
  a: "#050824",
  d: "#4d5e79",
  m: "#8592a5",
  l: "#b3c0ce",
  w: "#dde5f1",
  b: "#2c3f74",
  B: "#4463a4",
  c: "#6a8cc6",
  r: "#6e1a28",
  R: "#a82c3a",
  P: "#cf4a54",
  g: "#9c7426",
  G: "#d8ac40",
  n: "#4b434b",
  N: "#936e57",
  q: "#2e2a34",
  h: "#3a3f50",
  H: "#565e72",
  J: "#767f94",
  s: "#8a5a4c",
  S: "#b5836a",
  k: "#d2a486",
  i: "#5a3a2c",
  o: "#b0605e"
};

const F0 = [
  "...........................",  // 0
  "...........................",  // 1
  "...........................",  // 2
  "...........................",  // 3
  ".................a.........",  // 4
  ".................a.........",  // 5
  "................ama........",  // 6
  "................ama........",  // 7
  "................ama........",  // 8
  "................ama........",  // 9
  "................aaa.aaa....",  // 10
  "................adaallmaa..",  // 11
  "................adaalllwa..",  // 12
  "................adallllwa..",  // 13
  "................adallllwma.",  // 14
  "................adallllwma.",  // 15
  "................adallllwma.",  // 16
  "................adamlllwma.",  // 17
  "...............aadaalllwa..",  // 18
  "...............araaammmma..",  // 19
  "..............araNa.aaaa...",  // 20
  "......aaaaa...araNa........",  // 21
  "....aamllwwaa.araNa........",  // 22
  "...admmmllwwmmaaaNa........",  // 23
  "...addmmmmmmmddaaaa........",  // 24
  "...addddddddddmlwaa........",  // 25
  "...admaSaaSaaaaaaNa........",  // 26
  "...admaSwiSia...aNa........",  // 27
  "...addasSSkka...aNa........",  // 28
  "...aadassSoSa...aNa........",  // 29
  "....adaasssa....aNa........",  // 30
  "....aaaammmdaa..aNa........",  // 31
  "..aaalldammmmddaaNa........",  // 32
  ".admalmdammmmmddaNa........",  // 33
  ".admadmmdammmdddaNa........",  // 34
  ".addmadmmdammdddaNa........",  // 35
  "..aaaaadmmdaaaaaaaa........",  // 36
  "...aBcBadmmmlllmaaa........",  // 37
  "...aBBBBadmmmmmaSkSa.......",  // 38
  "...aBBBBaadddddasSsa.......",  // 39
  "...aBBBBBBaaaaaaaaa........",  // 40
  "...aBBBBBBbbbba.aNa........",  // 41
  "...aaaaaaaaaaaa.aNa........",  // 42
  "...anNNNgGNNNna.aNa........",  // 43
  "...aaaaaaaaaaaa.aNa........",  // 44
  "...aBcBBBBBbbba.aNa........",  // 45
  "...aBBBBBBBbbba.aNa........",  // 46
  "..aBBBBBBBbbbbbaaNa........",  // 47
  "..aBBBBBBbbbbbbaaNa........",  // 48
  "..agGGGGGGGGGggaaNa........",  // 49
  "..aaaaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHha..aNa........",  // 51
  "...aHHha.aHHha..aNa........",  // 52
  "...aJHha.aJHha..aNa........",  // 53
  "...aJHha.aJHha..aNa........",  // 54
  "...aaaaa.aaaaa..aNa........",  // 55
  "...annqa.annqa..aNa........",  // 56
  "...annqa.annqa..aNa........",  // 57
  "...annqa.annqa..aNa........",  // 58
  "...aNnnnaaNnnna.aaa........",  // 59
  "...aNnnnnaNnnnnaada........",  // 60
  "...aaaaaaaaaaaaaaaa........",  // 61
];

const F1 = [
  "...........................",  // 0
  "...........................",  // 1
  "...........................",  // 2
  "...........................",  // 3
  ".................a.........",  // 4
  ".................a.........",  // 5
  "................ama........",  // 6
  "................ama........",  // 7
  "................ama........",  // 8
  "................ama........",  // 9
  "................aaa.aaa....",  // 10
  "................adaallmaa..",  // 11
  "................adaalllwa..",  // 12
  "................adallllwa..",  // 13
  "................adallllwma.",  // 14
  "................adallllwma.",  // 15
  "................adallllwma.",  // 16
  "................adamlllwma.",  // 17
  "...............aadaalllwa..",  // 18
  "...............araaammmma..",  // 19
  "...............araa.aaaa...",  // 20
  "......aaaaa....araa........",  // 21
  "....aamllwwaa..araa........",  // 22
  "...admmmllwwmma.aaa........",  // 23
  "...addmmmmmmmddaara........",  // 24
  "...addddddddddmlwaa........",  // 25
  "...admaSaaSaaaaaaNa........",  // 26
  "...admaSwiSia...aNa........",  // 27
  "...addasSSkka...aNa........",  // 28
  "...aadassSoSa...aNa........",  // 29
  "....adaasssa....aNa........",  // 30
  "....aaaammmdaa..aNa........",  // 31
  "..aaalldammmmddaaNa........",  // 32
  ".admalmdammmmmddaNa........",  // 33
  ".admadmmdammmdddaNa........",  // 34
  ".addmadmmdammdddaNa........",  // 35
  "..aaaaadmmdaaaaaaaa........",  // 36
  "...aBcBadmmmlllmaaa........",  // 37
  "...aBBBBadmmmmmaSkSa.......",  // 38
  "...aBBBBaadddddasSsa.......",  // 39
  "...aBBBBBBaaaaaaaaa........",  // 40
  "...aBBBBBBbbbba.aNa........",  // 41
  "...aaaaaaaaaaaa.aNa........",  // 42
  "...anNNNgGNNNna.aNa........",  // 43
  "...aaaaaaaaaaaa.aNa........",  // 44
  "...aBcBBBBBbbba.aNa........",  // 45
  "...aBBBBBBBbbba.aNa........",  // 46
  "..aBBBBBBBbbbbbaaNa........",  // 47
  "..aBBBBBBbbbbbbaaNa........",  // 48
  "..agGGGGGGGGGggaaNa........",  // 49
  "..aaaaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHha..aNa........",  // 51
  "...aHHha.aHHha..aNa........",  // 52
  "...aJHha.aJHha..aNa........",  // 53
  "...aJHha.aJHha..aNa........",  // 54
  "...aaaaa.aaaaa..aNa........",  // 55
  "...annqa.annqa..aNa........",  // 56
  "...annqa.annqa..aNa........",  // 57
  "...annqa.annqa..aNa........",  // 58
  "...aNnnnaaNnnna.aaa........",  // 59
  "...aNnnnnaNnnnnaada........",  // 60
  "...aaaaaaaaaaaaaaaa........",  // 61
];

const F2 = [
  "...........................",  // 0
  "...........................",  // 1
  "...........................",  // 2
  "...........................",  // 3
  ".................a.........",  // 4
  ".................a.........",  // 5
  "................ama........",  // 6
  "................ama........",  // 7
  "................ama........",  // 8
  "................ama........",  // 9
  "................aaa.aaa....",  // 10
  "................adaallmaa..",  // 11
  "................adaalllwa..",  // 12
  "................adallllwa..",  // 13
  "................adallllwma.",  // 14
  "................adallllwma.",  // 15
  "................adallllwma.",  // 16
  "................adamlllwma.",  // 17
  "...............aadaalllwa..",  // 18
  "...............araaammmma..",  // 19
  "......aaaaa...araNa.aaaa...",  // 20
  "....aamllwwaa.araNa........",  // 21
  "...admmmllwwmmaraNa........",  // 22
  "...addmmmmmmmddaaNa........",  // 23
  "...addddddddddmlwaa........",  // 24
  "...admaSaaSaaaaaaNa........",  // 25
  "...admaSwiSia...aNa........",  // 26
  "...addasSSkka...aNa........",  // 27
  "...aadassSoSa...aNa........",  // 28
  "....adaasssa....aNa........",  // 29
  "....aaaammmdaa..aNa........",  // 30
  "..aaalldammmmddaaNa........",  // 31
  ".admalmdammmmmddaNa........",  // 32
  ".admadmmdammmdddaNa........",  // 33
  ".addmadmmdammdddaNa........",  // 34
  "..aaaaalmdaaaaaaaNa........",  // 35
  "...aBcadmmdaaaaaaaa........",  // 36
  "...aBBBadmmmlllmaaa........",  // 37
  "...aBBBBadmmmmmaSkSa.......",  // 38
  "...aBBBBBadddddasSsa.......",  // 39
  "...aBBBBBBaaaaaaaaa........",  // 40
  "...aBBBBBBbbbba.aNa........",  // 41
  "...aaaaaaaaaaaa.aNa........",  // 42
  "...anNNNgGNNNna.aNa........",  // 43
  "...aaaaaaaaaaaa.aNa........",  // 44
  "...aBcBBBBBbbba.aNa........",  // 45
  "...aBBBBBBBbbba.aNa........",  // 46
  "..aBBBBBBBbbbbbaaNa........",  // 47
  "..aBBBBBBbbbbbbaaNa........",  // 48
  "..agGGGGGGGGGggaaNa........",  // 49
  "..aaaaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHha..aNa........",  // 51
  "...aHHha.aHHha..aNa........",  // 52
  "...aJHha.aJHha..aNa........",  // 53
  "...aJHha.aJHha..aNa........",  // 54
  "...aaaaa.aaaaa..aNa........",  // 55
  "...annqa.annqa..aNa........",  // 56
  "...annqa.annqa..aNa........",  // 57
  "...annqa.annqa..aNa........",  // 58
  "...aNnnnaaNnnna.aaa........",  // 59
  "...aNnnnnaNnnnnaada........",  // 60
  "...aaaaaaaaaaaaaaaa........",  // 61
];

const F3 = [
  "...........................",  // 0
  "...........................",  // 1
  "...........................",  // 2
  "...........................",  // 3
  ".................a.........",  // 4
  ".................a.........",  // 5
  "................ama........",  // 6
  "................ama........",  // 7
  "................ama........",  // 8
  "................ama........",  // 9
  "................aaa.aaa....",  // 10
  "................adaallmaa..",  // 11
  "................adaalllwa..",  // 12
  "................adallllwa..",  // 13
  "................adallllwma.",  // 14
  "................adallllwma.",  // 15
  "................adallllwma.",  // 16
  "................adamlllwma.",  // 17
  "...............aadaalllwa..",  // 18
  "...............araaammmma..",  // 19
  "......aaaaa....araa.aaaa...",  // 20
  "....aamllwwaa..araa........",  // 21
  "...admmmllwwmmaaraa........",  // 22
  "...addmmmmmmmddaaaa........",  // 23
  "...addddddddddmlwaa........",  // 24
  "...admaSaaSaaaaaaaa........",  // 25
  "...admaSSSSSa...aNa........",  // 26
  "...addasSSkka...aNa........",  // 27
  "...aadassSoSa...aNa........",  // 28
  "....adaasssa....aNa........",  // 29
  "....aaaammmdaa..aNa........",  // 30
  "..aaalldammmmddaaNa........",  // 31
  ".admalmdammmmmddaNa........",  // 32
  ".admadmmdammmdddaNa........",  // 33
  ".addmadmmdammdddaNa........",  // 34
  "..aaaaalmdaaaaaaaNa........",  // 35
  "...aBcadmmdaaaaaaaa........",  // 36
  "...aBBBadmmmlllmaaa........",  // 37
  "...aBBBBadmmmmmaSkSa.......",  // 38
  "...aBBBBBadddddasSsa.......",  // 39
  "...aBBBBBBaaaaaaaaa........",  // 40
  "...aBBBBBBbbbba.aNa........",  // 41
  "...aaaaaaaaaaaa.aNa........",  // 42
  "...anNNNgGNNNna.aNa........",  // 43
  "...aaaaaaaaaaaa.aNa........",  // 44
  "...aBcBBBBBbbba.aNa........",  // 45
  "...aBBBBBBBbbba.aNa........",  // 46
  "..aBBBBBBBbbbbbaaNa........",  // 47
  "..aBBBBBBbbbbbbaaNa........",  // 48
  "..agGGGGGGGGGggaaNa........",  // 49
  "..aaaaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHha..aNa........",  // 51
  "...aHHha.aHHha..aNa........",  // 52
  "...aJHha.aJHha..aNa........",  // 53
  "...aJHha.aJHha..aNa........",  // 54
  "...aaaaa.aaaaa..aNa........",  // 55
  "...annqa.annqa..aNa........",  // 56
  "...annqa.annqa..aNa........",  // 57
  "...annqa.annqa..aNa........",  // 58
  "...aNnnnaaNnnna.aaa........",  // 59
  "...aNnnnnaNnnnnaada........",  // 60
  "...aaaaaaaaaaaaaaaa........",  // 61
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
