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
  ".........................",  // 0
  ".........................",  // 1
  ".........................",  // 2
  ".........................",  // 3
  "...............a.........",  // 4
  "...............a.........",  // 5
  "..............ama........",  // 6
  "..............ama........",  // 7
  "..............ama........",  // 8
  "..............ama...a....",  // 9
  "..............aaa.aama...",  // 10
  "..............ada.allma..",  // 11
  "..............adaalllwma.",  // 12
  "..............adallllwma.",  // 13
  "..............adallllwma.",  // 14
  "..............adallllwma.",  // 15
  "..............adamlllwma.",  // 16
  "..............adaalllwma.",  // 17
  "..............adaamllwma.",  // 18
  ".............araa.ammma..",  // 19
  ".............araa.aaaa...",  // 20
  "......aaaaa..araa........",  // 21
  "....aamllwwaaaraa........",  // 22
  "...admmmllwwmmaaa........",  // 23
  "...addmmmmmmmddaa........",  // 24
  "...addddddddddmlwa.......",  // 25
  "...admaSaaSaaaaaa........",  // 26
  "...admaSwiSia.aNa........",  // 27
  "...addasSSkka.aNa........",  // 28
  "...aadassSoSa.aNa........",  // 29
  "....adaasssa..aNa........",  // 30
  "....aaddmmmdaaaNa........",  // 31
  "..aadmmllmmmmdaNa........",  // 32
  ".admmllmmmmmmmaNa........",  // 33
  ".admllmammmmmdaNa........",  // 34
  ".addmmadammmmdaNa........",  // 35
  "..aaaadmdaaaaaaNa........",  // 36
  "...aBcalmdaBbbaNa........",  // 37
  "...aBBadmmdaaaaaa........",  // 38
  "...aBBBadmmllmaaa........",  // 39
  "...aBBBBaddddaSkSa.......",  // 40
  "...aBBBBBaaaaasSsa.......",  // 41
  "...aaaaaaaaaaaaaa........",  // 42
  "...anNNNgGNNNnaNa........",  // 43
  "...aaaaaaaaaaaaNa........",  // 44
  "...aBcBBBBBbbbaNa........",  // 45
  "...aBBBBBBBbbbaNa........",  // 46
  "..aBBBBBBBbbbbaNa........",  // 47
  "..aBBBBBBbbbbbaNa........",  // 48
  "..agGGGGGGGGGgaNa........",  // 49
  "..aaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHhaaNa........",  // 51
  "...aHHha.aHHhaaNa........",  // 52
  "...aJHha.aJHhaaNa........",  // 53
  "...aJHha.aJHhaaNa........",  // 54
  "...aaaaa.aaaaaaNa........",  // 55
  "...annqa.annqaaNa........",  // 56
  "...annqa.annqaaNa........",  // 57
  "...annqa.annqaaNa........",  // 58
  "...aNnnnaaNnnnaaa........",  // 59
  "...aNnnnnaNnnnada........",  // 60
  "...aaaaaaaaaaaaaa........",  // 61
];

const F1 = [
  ".........................",  // 0
  ".........................",  // 1
  ".........................",  // 2
  ".........................",  // 3
  "...............a.........",  // 4
  "...............a.........",  // 5
  "..............ama........",  // 6
  "..............ama........",  // 7
  "..............ama........",  // 8
  "..............ama...a....",  // 9
  "..............aaa.aama...",  // 10
  "..............ada.allma..",  // 11
  "..............adaalllwma.",  // 12
  "..............adallllwma.",  // 13
  "..............adallllwma.",  // 14
  "..............adallllwma.",  // 15
  "..............adamlllwma.",  // 16
  "..............adaalllwma.",  // 17
  "..............adaamllwma.",  // 18
  ".............araa.ammma..",  // 19
  ".............araa.aaaa...",  // 20
  "......aaaaa..araa........",  // 21
  "....aamllwwaaaraa........",  // 22
  "...admmmllwwmmaaa........",  // 23
  "...addmmmmmmmddaa........",  // 24
  "...addddddddddmlwa.......",  // 25
  "...admaSaaSaaaaaa........",  // 26
  "...admaSwiSia.aNa........",  // 27
  "...addasSSkka.aNa........",  // 28
  "...aadassSoSa.aNa........",  // 29
  "....adaasssa..aNa........",  // 30
  "....aaddmmmdaaaNa........",  // 31
  "..aadmmllmmmmdaNa........",  // 32
  ".admmllmmmmmmmaNa........",  // 33
  ".admllmammmmmdaNa........",  // 34
  ".addmmadammmmdaNa........",  // 35
  "..aaaadmdaaaaaaNa........",  // 36
  "...aBcalmdaBbbaNa........",  // 37
  "...aBBadmmdaaaaaa........",  // 38
  "...aBBBadmmllmaaa........",  // 39
  "...aBBBBaddddaSkSa.......",  // 40
  "...aBBBBBaaaaasSsa.......",  // 41
  "...aaaaaaaaaaaaaa........",  // 42
  "...anNNNgGNNNnaNa........",  // 43
  "...aaaaaaaaaaaaNa........",  // 44
  "...aBcBBBBBbbbaNa........",  // 45
  "...aBBBBBBBbbbaNa........",  // 46
  "..aBBBBBBBbbbbaNa........",  // 47
  "..aBBBBBBbbbbbaNa........",  // 48
  "..agGGGGGGGGGgaNa........",  // 49
  "..aaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHhaaNa........",  // 51
  "...aHHha.aHHhaaNa........",  // 52
  "...aJHha.aJHhaaNa........",  // 53
  "...aJHha.aJHhaaNa........",  // 54
  "...aaaaa.aaaaaaNa........",  // 55
  "...annqa.annqaaNa........",  // 56
  "...annqa.annqaaNa........",  // 57
  "...annqa.annqaaNa........",  // 58
  "...aNnnnaaNnnnaaa........",  // 59
  "...aNnnnnaNnnnada........",  // 60
  "...aaaaaaaaaaaaaa........",  // 61
];

const F2 = [
  ".........................",  // 0
  ".........................",  // 1
  ".........................",  // 2
  ".........................",  // 3
  "...............a.........",  // 4
  "...............a.........",  // 5
  "..............ama........",  // 6
  "..............ama........",  // 7
  "..............ama........",  // 8
  "..............ama...a....",  // 9
  "..............aaa.aama...",  // 10
  "..............ada.allma..",  // 11
  "..............adaalllwma.",  // 12
  "..............adallllwma.",  // 13
  "..............adallllwma.",  // 14
  "..............adallllwma.",  // 15
  "..............adamlllwma.",  // 16
  "..............adaalllwma.",  // 17
  "..............adaamllwma.",  // 18
  ".............araa.ammma..",  // 19
  "......aaaaa..araa.aaaa...",  // 20
  "....aamllwwaaaraa........",  // 21
  "...admmmllwwmmaaa........",  // 22
  "...addmmmmmmmddaa........",  // 23
  "...addddddddddmlwa.......",  // 24
  "...admaSaaSaaaaaa........",  // 25
  "...admaSwiSia.aNa........",  // 26
  "...addasSSkka.aNa........",  // 27
  "...aadassSoSa.aNa........",  // 28
  "....adaasssa..aNa........",  // 29
  "....aaddmmmdaaaNa........",  // 30
  "..aadmmllmmmmdaNa........",  // 31
  ".admmllmmmmmmmaNa........",  // 32
  ".admllmammmmmdaNa........",  // 33
  ".addmmadammmmdaNa........",  // 34
  "..aaaadmdaaaaaaNa........",  // 35
  "...aBcaldaBBbbaNa........",  // 36
  "...aBBadmdaBbbaNa........",  // 37
  "...aBBBammdaaaaaa........",  // 38
  "...aBBBadmmllmaaa........",  // 39
  "...aBBBBaddddaSkSa.......",  // 40
  "...aBBBBBaaaaasSsa.......",  // 41
  "...aaaaaaaaaaaaaa........",  // 42
  "...anNNNgGNNNnaNa........",  // 43
  "...aaaaaaaaaaaaNa........",  // 44
  "...aBcBBBBBbbbaNa........",  // 45
  "...aBBBBBBBbbbaNa........",  // 46
  "..aBBBBBBBbbbbaNa........",  // 47
  "..aBBBBBBbbbbbaNa........",  // 48
  "..agGGGGGGGGGgaNa........",  // 49
  "..aaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHhaaNa........",  // 51
  "...aHHha.aHHhaaNa........",  // 52
  "...aJHha.aJHhaaNa........",  // 53
  "...aJHha.aJHhaaNa........",  // 54
  "...aaaaa.aaaaaaNa........",  // 55
  "...annqa.annqaaNa........",  // 56
  "...annqa.annqaaNa........",  // 57
  "...annqa.annqaaNa........",  // 58
  "...aNnnnaaNnnnaaa........",  // 59
  "...aNnnnnaNnnnada........",  // 60
  "...aaaaaaaaaaaaaa........",  // 61
];

const F3 = [
  ".........................",  // 0
  ".........................",  // 1
  ".........................",  // 2
  ".........................",  // 3
  "...............a.........",  // 4
  "...............a.........",  // 5
  "..............ama........",  // 6
  "..............ama........",  // 7
  "..............ama........",  // 8
  "..............ama...a....",  // 9
  "..............aaa.aama...",  // 10
  "..............ada.allma..",  // 11
  "..............adaalllwma.",  // 12
  "..............adallllwma.",  // 13
  "..............adallllwma.",  // 14
  "..............adallllwma.",  // 15
  "..............adamlllwma.",  // 16
  "..............adaalllwma.",  // 17
  "..............adaamllwma.",  // 18
  ".............araa.ammma..",  // 19
  "......aaaaa..araa.aaaa...",  // 20
  "....aamllwwaaaraa........",  // 21
  "...admmmllwwmmaaa........",  // 22
  "...addmmmmmmmddaa........",  // 23
  "...addddddddddmlwa.......",  // 24
  "...admaSaaSaaaaaa........",  // 25
  "...admaSSSSSa.aNa........",  // 26
  "...addasSSkka.aNa........",  // 27
  "...aadassSoSa.aNa........",  // 28
  "....adaasssa..aNa........",  // 29
  "....aaddmmmdaaaNa........",  // 30
  "..aadmmllmmmmdaNa........",  // 31
  ".admmllmmmmmmmaNa........",  // 32
  ".admllmammmmmdaNa........",  // 33
  ".addmmadammmmdaNa........",  // 34
  "..aaaadmdaaaaaaNa........",  // 35
  "...aBcaldaBBbbaNa........",  // 36
  "...aBBadmdaBbbaNa........",  // 37
  "...aBBBammdaaaaaa........",  // 38
  "...aBBBadmmllmaaa........",  // 39
  "...aBBBBaddddaSkSa.......",  // 40
  "...aBBBBBaaaaasSsa.......",  // 41
  "...aaaaaaaaaaaaaa........",  // 42
  "...anNNNgGNNNnaNa........",  // 43
  "...aaaaaaaaaaaaNa........",  // 44
  "...aBcBBBBBbbbaNa........",  // 45
  "...aBBBBBBBbbbaNa........",  // 46
  "..aBBBBBBBbbbbaNa........",  // 47
  "..aBBBBBBbbbbbaNa........",  // 48
  "..agGGGGGGGGGgaNa........",  // 49
  "..aaaaaaaaaaaaaNa........",  // 50
  "...aHHha.aHHhaaNa........",  // 51
  "...aHHha.aHHhaaNa........",  // 52
  "...aJHha.aJHhaaNa........",  // 53
  "...aJHha.aJHhaaNa........",  // 54
  "...aaaaa.aaaaaaNa........",  // 55
  "...annqa.annqaaNa........",  // 56
  "...annqa.annqaaNa........",  // 57
  "...annqa.annqaaNa........",  // 58
  "...aNnnnaaNnnnaaa........",  // 59
  "...aNnnnnaNnnnada........",  // 60
  "...aaaaaaaaaaaaaa........",  // 61
];

export const CLIPS = {
  idle: { ms: 1600, frames: [F0, F1, F2, F3] },
};
