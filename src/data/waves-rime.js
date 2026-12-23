// ============ THE RIMEWATER'S WAVES, WRITTEN BY HAND ============
// The chapter's balance pass (2026-12-22, art/briefs/balance-rime.md). The language and the rules of a good wave are at the top
// of waves-greenwood.js (`,` follows on, `+` inside its column, `>` overtakes it half way down the road, `|` a lull and a
// second blow). The Rimewater adds one mark:
//   A ~ B   B comes BY SEA: it boards the wave's one longship, which grounds as A's head comes half way down the road (or up
//           to the beach, if that is nearer), so the line is struck from both ends at once. "~ 14 thrall ~ 3 huscarl" puts both
//           aboard the same ship. Only on boards with a beach (frostwake, whalebone, wolfsound, sealrocks, krakenfirth, skaldhold,
//           jarlsfjord); with two beaches odd and even waves take them turn about. Holed at sea, she lands fewer; sunk, none.
// Speeds: frostgiant 38, huscarl 50, rimeseer 54, skald 58, berserker 66 (up to x1.8 wounded), thrall 72, icedrake 96, rimerider 112.
// Who makes whom worse:
//   - RIDERS go in FRONT of the thralls ("12 rimerider, 40 thrall"): they bowl over the first knight, the flood runs over him;
//   - a SEER walks inside huscarls or giants (`+`), never alone and never in loose thralls: mail keeps her alive long enough to sing,
//     and a hall she freezes lets go of whoever its men were holding;
//   - a SKALD makes everyone near him a quarter faster: in thralls a flood arrives as one, in huscarls the mail arrives early;
//   - GIANTS in front draw the towers and daze the knights, and the splash meant for them only wounds the BERSERKERS overtaking
//     ("6 frostgiant > 30 berserker"): half dead, a berserker is twice the man he was;
//   - DRAKES over huscarls split the halls between sky and mail (in a blizzard they fly low enough for the catapults);
//   - a SHIP while heavy bodies hold the front finds the back of the line empty.
// A sea serpent or a kraken is no one's ally and never holds a wave open: always `+`, so nothing waits on it.
import { readWaves } from "./wave-lines.js";

const W = {};

// 1. Frostwake Strand: raiders on the sand. Thralls, the first mail, and the first sail behind your towers.
W.frostwake = `
20 thrall
30 thrall
28 thrall | 28 thrall
5 huscarl
72 thrall
36 thrall ~ 16 thrall
10 huscarl > 42 thrall
108 thrall
16 huscarl, 54 thrall
52 thrall | 60 thrall
74 thrall ~ 40 thrall
34 huscarl
118 thrall
18 huscarl > 102 thrall
82 thrall ~ 36 thrall ~ 4 huscarl
36 huscarl, 70 thrall
128 thrall
24 huscarl > 106 thrall
66 thrall | 66 thrall
30 huscarl > 110 thrall ~ 36 thrall ~ 5 huscarl`;

// 2. Ice-Fjord: riders on the river road. Wolf-riders ahead of the foot, and something long under the ice.
W.icefjord = `
24 thrall
5 rimerider
48 thrall
7 huscarl > 28 thrall
16 rimerider
110 thrall + 1 seaserpent
20 rimerider, 102 thrall
26 huscarl
128 thrall
24 huscarl > 36 rimerider
42 rimerider | 54 rimerider
134 thrall + 1 seaserpent
34 huscarl > 104 thrall
28 rimerider, 112 thrall
144 thrall
66 huscarl > 64 rimerider
134 rimerider
38 huscarl > 114 thrall
122 thrall + 1 seaserpent | 30 rimerider
30 huscarl > 98 thrall | 30 rimerider, 56 thrall`;

// 3. The Skerry Way: wings off the ice cliffs. Drakes a few at a time, then over the heads of the mail.
W.skerryway = `
20 thrall
5 icedrake
6 huscarl, 16 thrall
12 rimerider
40 thrall
12 icedrake
14 huscarl > 10 icedrake
14 rimerider, 40 thrall
80 thrall + 1 seaserpent
24 huscarl
14 icedrake | 14 icedrake
50 thrall > 18 rimerider
26 huscarl > 14 icedrake
110 thrall
26 rimerider, 50 thrall
36 huscarl + 1 seaserpent
24 icedrake
30 huscarl > 70 thrall
80 thrall > 14 icedrake
30 huscarl > 16 icedrake | 24 rimerider, 70 thrall`;

// 4. Whalebone Bay: bear-mad. Berserkers, who only get worse for being hurt, and ships on either strand.
W.whalebone = `
22 thrall
6 huscarl, 12 thrall
4 berserker
30 thrall ~ 10 thrall
12 berserker
14 rimerider, 30 thrall
18 huscarl > 12 berserker
70 thrall
14 icedrake
22 huscarl ~ 16 thrall
30 berserker
20 rimerider, 60 thrall
24 huscarl > 26 berserker
46 thrall ~ 14 thrall ~ 6 berserker
110 thrall
30 huscarl > 14 icedrake
44 berserker + 1 seaserpent
34 rimerider ~ 20 thrall
36 huscarl > 80 thrall
30 huscarl > 34 berserker | 70 thrall ~ 18 thrall ~ 8 berserker`;

// 5. Wolfsound: the wolves' own country. Riders in packs, and the first song that stops a tower.
W.wolfsound = `
10 rimerider
26 thrall
12 huscarl + 1 rimeseer
14 rimerider, 24 thrall
16 berserker
36 thrall ~ 12 thrall
26 rimerider
24 huscarl + 1 rimeseer
80 thrall
20 rimerider | 24 rimerider
26 huscarl + 1 rimeseer > 20 berserker
16 icedrake
40 thrall ~ 16 thrall ~ 4 huscarl
30 rimerider, 80 thrall
34 huscarl + 2 rimeseer
44 berserker
58 rimerider
28 huscarl + 2 rimeseer > 16 icedrake
120 thrall ~ 16 thrall ~ 6 berserker
32 huscarl + 2 rimeseer > 36 rimerider | 90 thrall ~ 20 thrall`;

// 6. The Seal Rocks: the war-song. A skald in the thick of it, and the whole warband at a run.
W.sealrocks = `
28 thrall
14 huscarl
30 thrall + 1 skald
16 rimerider ~ 12 thrall
18 berserker, 20 thrall
20 huscarl + 1 rimeseer
70 thrall + 1 skald
16 icedrake
24 huscarl ~ 18 thrall
28 rimerider, 50 thrall
30 huscarl + 1 skald
40 berserker
60 thrall ~ 16 thrall ~ 5 huscarl
34 huscarl + 2 rimeseer > 18 icedrake
130 thrall + 2 skald
30 rimerider | 34 rimerider
44 huscarl + 1 skald + 2 rimeseer
50 berserker ~ 20 thrall
40 huscarl > 100 thrall + 1 skald
34 huscarl + 2 rimeseer > 40 berserker | 110 thrall + 2 skald ~ 22 thrall ~ 5 huscarl`;

// 7. Saltreach: giants on the tideline. One at a time, then with the berserkers let loose round their knees.
W.saltreach = `
14 huscarl, 16 thrall
14 rimerider, 24 thrall
1 frostgiant
50 thrall + 1 skald
24 berserker
3 frostgiant > 30 thrall
16 icedrake
26 huscarl + 2 rimeseer
90 thrall + 1 kraken
5 frostgiant > 20 berserker
40 rimerider
34 huscarl + 1 skald > 16 icedrake
120 thrall + 1 skald
7 frostgiant + 1 rimeseer > 24 huscarl
30 rimerider, 80 thrall
56 berserker + 1 kraken
46 huscarl + 3 rimeseer
9 frostgiant > 110 thrall
26 icedrake | 40 rimerider
8 frostgiant + 2 rimeseer > 36 huscarl | 100 thrall + 2 skald > 30 rimerider`;

// 8. Glacier Foot: the Shield-maiden's muster, on the short road by the ice. She comes last, with her berserkers.
W.glacierfoot = `
40 thrall
14 huscarl > 20 thrall
20 rimerider
3 frostgiant
60 thrall + 1 skald
24 berserker > 14 icedrake
26 huscarl + 2 rimeseer
100 thrall
24 rimerider, 60 thrall
6 frostgiant > 24 berserker
20 icedrake + 1 seaserpent
36 huscarl + 1 skald
130 thrall + 1 skald
8 frostgiant + 2 rimeseer
50 berserker
40 huscarl > 20 icedrake
40 rimerider | 40 rimerider
8 frostgiant > 100 thrall + 1 skald
46 huscarl + 3 rimeseer
60 berserker > 30 rimerider
150 thrall + 2 skald
44 huscarl + 2 rimeseer > 24 icedrake
12 frostgiant > 50 berserker
44 rimerider, 120 thrall
6 frostgiant + 2 rimeseer > 30 huscarl | 110 thrall + 2 skald`;

// 9. Runestead: the singers' field. No ships, no sea: seers in the mail, skalds in the flood, one song over the other.
W.runestead = `
50 thrall
16 huscarl + 1 rimeseer
40 thrall + 1 skald
22 rimerider
26 berserker + 1 skald
4 frostgiant + 1 rimeseer
90 thrall + 1 skald
32 huscarl + 2 rimeseer
18 icedrake
30 huscarl + 1 skald > 30 berserker
140 thrall
8 frostgiant + 2 rimeseer > 26 huscarl
30 rimerider, 90 thrall + 1 skald
50 berserker + 2 skald
46 huscarl + 4 rimeseer
24 icedrake > 34 rimerider
160 thrall + 2 skald
10 frostgiant + 2 rimeseer > 46 berserker
50 huscarl + 2 skald
120 thrall | 120 thrall + 1 skald
46 huscarl + 4 rimeseer > 24 icedrake
80 berserker + 2 skald
60 rimerider, 110 thrall
12 frostgiant + 3 rimeseer > 44 huscarl
8 frostgiant + 2 rimeseer > 40 huscarl + 2 rimeseer | 150 thrall + 3 skald > 40 rimerider`;

// 10. Drakesfell: the drakes' own cliffs. The sky thickens a flight at a time, always over something that needs shooting.
W.drakesfell = `
14 icedrake
50 thrall
20 huscarl > 12 icedrake
24 rimerider
18 icedrake
70 thrall + 1 skald > 14 icedrake
5 frostgiant > 14 icedrake
34 huscarl + 2 rimeseer
110 thrall + 1 seaserpent
22 icedrake | 18 icedrake
40 berserker
36 huscarl > 24 icedrake
150 thrall + 1 skald
10 frostgiant > 40 berserker
30 rimerider, 80 thrall
36 icedrake
50 huscarl + 3 rimeseer
90 thrall > 30 icedrake
60 berserker > 40 rimerider
44 huscarl + 1 skald > 30 icedrake
180 thrall + 2 skald
12 frostgiant + 2 rimeseer > 30 icedrake
56 huscarl > 60 berserker
42 icedrake | 60 rimerider
10 frostgiant + 2 rimeseer > 40 huscarl | 130 thrall + 2 skald > 42 icedrake`;

// 11. Frostmere: the giants' march. Few and slow between the black meres, and the berserkers they shelter.
W.frostmere = `
3 frostgiant
60 thrall
20 huscarl + 1 rimeseer
6 frostgiant > 30 thrall
36 berserker
30 rimerider, 40 thrall
9 frostgiant + 1 rimeseer
110 thrall + 1 skald
22 icedrake
10 frostgiant > 40 berserker
44 huscarl + 2 rimeseer
160 thrall
14 frostgiant + 2 rimeseer
50 rimerider
12 frostgiant > 60 huscarl
70 berserker + 1 skald
100 thrall + 1 skald > 24 icedrake
18 frostgiant > 120 thrall
60 huscarl + 3 rimeseer
50 rimerider, 110 thrall
22 frostgiant + 3 rimeseer
90 berserker > 24 icedrake
200 thrall + 2 skald
20 frostgiant > 80 berserker
14 frostgiant + 3 rimeseer > 44 huscarl | 60 berserker > 140 thrall + 2 skald`;

// 12. Bergwater: the shield-wall. House-warriors in ranks round the mere, and never one song but two.
W.bergwater = `
16 huscarl
60 thrall
26 huscarl + 1 rimeseer
30 rimerider
70 thrall + 1 skald
40 huscarl
8 frostgiant > 40 berserker
24 icedrake
130 thrall
50 huscarl + 3 rimeseer
40 huscarl > 40 rimerider
60 berserker
60 huscarl + 2 skald
170 thrall + 1 skald
12 frostgiant + 2 rimeseer > 44 huscarl
50 rimerider, 100 thrall
50 huscarl > 30 icedrake
80 huscarl + 4 rimeseer
90 berserker + 1 skald
14 frostgiant > 140 thrall
50 huscarl | 60 huscarl
36 icedrake > 60 rimerider
220 thrall + 2 skald
70 huscarl + 3 rimeseer > 70 berserker
60 huscarl + 3 rimeseer > 30 icedrake | 12 frostgiant > 170 thrall + 2 skald`;

// 13. Kraken Firth: the sea takes a side for no one. Ships up the firth into the back of the line, arms out of the black water.
W.krakenfirth = `
50 thrall
24 huscarl ~ 14 thrall
40 berserker
80 thrall + 1 kraken
34 rimerider ~ 16 thrall
8 frostgiant + 2 rimeseer
44 huscarl ~ 20 thrall ~ 4 berserker
130 thrall + 1 skald
30 icedrake
12 frostgiant ~ 24 thrall
60 huscarl + 3 rimeseer
80 berserker + 1 kraken
50 rimerider, 100 thrall
56 huscarl ~ 20 thrall ~ 6 huscarl
190 thrall + 2 skald
16 frostgiant > 60 berserker
42 icedrake | 60 rimerider
70 huscarl + 3 rimeseer ~ 26 thrall
150 thrall + 1 skald ~ 14 berserker
18 frostgiant + 3 rimeseer > 60 huscarl
100 berserker + 1 kraken
70 rimerider ~ 24 thrall ~ 6 huscarl
240 thrall + 2 skald
80 huscarl + 4 rimeseer > 36 icedrake
14 frostgiant + 2 rimeseer > 50 huscarl | 170 thrall + 2 skald ~ 24 thrall ~ 8 berserker`;

// 14. Skaldhold: every verse of it. Skalds in every company, berserkers at a run, and the last ship under your own walls.
W.skaldhold = `
60 thrall + 1 skald
30 berserker
30 huscarl + 1 skald
36 rimerider, 40 thrall
24 icedrake
100 thrall + 2 skald ~ 12 thrall
50 berserker + 1 skald
46 huscarl + 3 rimeseer
150 thrall
10 frostgiant + 1 rimeseer > 60 berserker
60 rimerider
56 huscarl + 2 skald ~ 18 thrall
180 thrall + 2 skald
36 icedrake > 50 rimerider
14 frostgiant > 60 huscarl + 1 skald
100 berserker + 2 skald
120 thrall ~ 16 thrall ~ 6 berserker
76 huscarl + 4 rimeseer
60 rimerider, 150 thrall + 2 skald
18 frostgiant > 100 berserker
42 icedrake | 42 icedrake
80 huscarl + 3 skald
250 thrall + 3 skald
18 frostgiant + 4 rimeseer > 70 huscarl
60 huscarl + 3 rimeseer > 80 berserker + 2 skald | 200 thrall + 3 skald ~ 20 thrall ~ 6 berserker`;

// 15. The Jarl's Fjord: thirty waves of the whole war-host, a sail at either crest, and the mammoth at the end.
W.jarlsfjord = `
80 thrall
30 huscarl > 40 thrall
40 rimerider
50 berserker ~ 14 thrall
8 frostgiant + 1 rimeseer
30 icedrake
120 thrall + 2 skald
50 huscarl + 3 rimeseer
50 rimerider, 80 thrall ~ 18 thrall
14 frostgiant > 60 berserker
170 thrall
60 huscarl > 36 icedrake
90 berserker + 2 skald
70 huscarl + 4 rimeseer ~ 20 thrall ~ 4 huscarl
200 thrall + 2 skald
80 rimerider + 1 kraken
18 frostgiant + 3 rimeseer > 60 huscarl
48 icedrake | 70 rimerider
120 thrall + 1 skald ~ 24 thrall ~ 8 berserker
90 huscarl + 3 skald
22 frostgiant > 100 berserker
240 thrall + 2 skald
70 huscarl + 4 rimeseer > 48 icedrake
90 rimerider, 140 thrall ~ 24 thrall
120 berserker + 2 skald
26 frostgiant + 4 rimeseer > 80 huscarl
280 thrall + 3 skald
100 huscarl + 4 rimeseer ~ 26 thrall ~ 8 huscarl
80 berserker > 54 icedrake | 80 rimerider
14 frostgiant + 3 rimeseer > 60 huscarl | 60 berserker > 180 thrall + 3 skald`;

export const RIME_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
export const TEXT = W;     // (scripts/player/tune.mjs)
