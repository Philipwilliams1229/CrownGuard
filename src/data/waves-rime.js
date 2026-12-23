// ============ THE RIMEWATER'S WAVES, WRITTEN BY HAND ============
// The chapter's balance pass (2026-12-22, art/briefs/balance-rime.md). The language and the rules of a good wave are at the top
// of waves-greenwood.js (`,` follows on, `+` inside its column, `>` overtakes it half way down the road, `|` a lull and a
// second blow). The Rimewater adds one mark:
//   A ~ B   B comes BY SEA: it boards the wave's one longship, which grounds as A's head comes half way down the road (or up
//           to the beach, if that is nearer), so the line is struck from both ends at once. "~ 14 thrall ~ 3 huscarl" puts both
//           aboard the same ship. Only on boards with a beach (frostwake, whalebone, wolfsound, sealrocks, krakenfirth, skaldhold,
//           jarlsfjord); with two beaches odd and even waves take them turn about. Holed at sea, she lands fewer; sunk, none.
// Speeds: frostgiant 38, huscarl 50, rimeseer 54, skald 58, berserker 66 (up to x1.8 wounded), thrall 72, rimerider 112; tusker 42, harpooner 62 (at his
// company's pace). The frost owl (58) flies the straight line from the wood to the gate, about 12 s, whatever the road does.
// Who makes whom worse:
//   - RIDERS go in FRONT of the thralls ("12 rimerider, 40 thrall"): they bowl over the first knight, the flood runs over him;
//   - a SEER walks inside huscarls or giants (`+`), never alone and never in loose thralls: mail keeps her alive long enough to sing,
//     and a hall she freezes lets go of whoever its men were holding;
//   - a SKALD makes everyone near him a quarter faster: in thralls a flood arrives as one, in huscarls the mail arrives early;
//   - GIANTS in front draw the towers and daze the knights, and the splash meant for them only wounds the BERSERKERS overtaking
//     ("6 frostgiant > 30 berserker"): half dead, a berserker is twice the man he was;
//   - OWLS are weak and easily missed: they never cross the kill zone unless it lies under their line, and halls see them late.
//     `huscarl > frostowl` sends them over while the halls are busy with the mail (in a blizzard they fly low enough for catapults);
//   - HARPOONERS go inside mail or a flood (`+`): each throw pulls a man off the line, and the company walks through the gap;
//   - TUSKERS go in front (`4 tusker > 80 thrall`): blasts spend themselves in the blubber and logs stop on them while the flood
//     comes up. Never more than six a wave; a few are a wall, a dozen are only a queue;
//   - a SHIP while heavy bodies hold the front finds the back of the line empty.
// A sea serpent or a kraken is no one's ally and never holds a wave open: always `+`, so nothing waits on it.
import { readWaves } from "./wave-lines.js";

const W = {};

// 1. Frostwake Strand: raiders on the sand. Thralls, the first mail, and the first sail behind your towers.
W.frostwake = `
20 thrall
30 thrall
32 thrall | 32 thrall
5 huscarl
80 thrall
36 thrall ~ 16 thrall
10 huscarl > 44 thrall
108 thrall
18 huscarl, 62 thrall
60 thrall | 60 thrall
74 thrall ~ 40 thrall
40 huscarl
118 thrall
18 huscarl > 102 thrall
82 thrall ~ 40 thrall ~ 8 huscarl
40 huscarl, 70 thrall
128 thrall
44 huscarl > 100 thrall
66 thrall | 66 thrall
48 huscarl > 100 thrall ~ 30 thrall ~ 6 huscarl`;

// 2. Ice-Fjord: riders on the river road. Wolf-riders ahead of the foot, and something long under the ice.
W.icefjord = `
26 thrall
5 rimerider
52 thrall
9 huscarl > 24 thrall
18 rimerider
70 thrall + 1 seaserpent
20 rimerider, 76 thrall
36 huscarl
128 thrall
38 huscarl > 40 rimerider
44 rimerider | 56 rimerider
124 thrall + 1 seaserpent
60 huscarl > 100 thrall
40 rimerider, 110 thrall
144 thrall
70 huscarl > 62 rimerider
110 rimerider
78 huscarl > 110 thrall
130 thrall + 1 seaserpent | 50 rimerider
88 huscarl > 110 thrall | 60 rimerider, 90 thrall`;

// 3. The Skerry Way: wings off the ice cliffs. Owls a few at a time, straight for the gate, then while the halls are busy with the mail.
W.skerryway = `
20 thrall
5 frostowl
6 huscarl, 16 thrall
14 rimerider
58 thrall
12 frostowl
14 huscarl > 10 frostowl
16 rimerider, 58 thrall
116 thrall + 1 seaserpent
24 huscarl
14 frostowl | 14 frostowl
72 thrall > 22 rimerider
26 huscarl > 14 frostowl
160 thrall
32 rimerider, 72 thrall
36 huscarl + 1 seaserpent
24 frostowl
30 huscarl > 102 thrall
116 thrall > 14 frostowl
30 huscarl > 16 frostowl | 28 rimerider, 102 thrall`;

// 4. Whalebone Bay: bear-mad. Berserkers, who only get worse for being hurt, and ships on either strand.
W.whalebone = `
24 thrall
6 huscarl, 11 thrall
5 berserker
40 thrall ~ 14 thrall
16 berserker
18 rimerider, 38 thrall
16 huscarl > 11 berserker
108 thrall
11 frostowl
26 huscarl ~ 20 thrall
44 berserker
36 rimerider, 106 thrall
30 huscarl > 38 berserker
88 thrall ~ 26 thrall ~ 11 berserker
184 thrall
22 huscarl > 11 frostowl
50 berserker + 1 seaserpent
56 rimerider ~ 32 thrall
50 huscarl > 126 thrall
52 huscarl > 58 berserker | 120 thrall ~ 30 thrall ~ 14 berserker`;

// 5. Wolfsound: the wolves' own country. Riders in packs, and the first song that stops a tower.
W.wolfsound = `
5 rimerider
26 thrall
6 huscarl + 1 rimeseer
14 rimerider, 24 thrall
18 berserker
46 thrall ~ 16 thrall
30 rimerider
24 huscarl + 1 rimeseer
138 thrall
28 rimerider | 34 rimerider
28 huscarl + 1 rimeseer > 22 berserker
9 frostowl
62 thrall ~ 24 thrall ~ 6 huscarl
50 rimerider, 136 thrall
48 huscarl + 3 rimeseer
78 berserker
96 rimerider
20 huscarl + 2 rimeseer > 10 frostowl
186 thrall ~ 24 thrall ~ 9 berserker
54 huscarl + 3 rimeseer > 60 rimerider | 150 thrall ~ 34 thrall`;

// 6. The Seal Rocks: the war-song. A skald in the thick of it, and the whole warband at a run.
W.sealrocks = `
28 thrall
6 huscarl
36 thrall + 1 skald
16 rimerider ~ 12 thrall
22 berserker, 24 thrall
16 huscarl + 1 rimeseer
100 thrall + 1 skald
10 frostowl
20 huscarl ~ 16 thrall
40 rimerider, 72 thrall
34 huscarl + 1 skald
58 berserker
50 thrall ~ 14 thrall ~ 4 huscarl
22 huscarl + 2 rimeseer > 9 frostowl
222 thrall + 2 skald
58 rimerider | 64 rimerider
64 huscarl + 1 skald + 3 rimeseer
96 berserker ~ 38 thrall
62 huscarl > 156 thrall + 1 skald
52 huscarl + 3 rimeseer > 62 berserker | 172 thrall + 2 skald ~ 34 thrall ~ 8 huscarl`;

// 7. Saltreach: giants on the tideline. One at a time, then with the berserkers let loose round their knees.
W.saltreach = `
7 huscarl, 16 thrall
14 rimerider, 24 thrall
1 frostgiant
70 thrall + 1 skald
28 berserker
3 frostgiant > 42 thrall
12 frostowl
26 huscarl + 2 rimeseer
126 thrall + 1 kraken
5 frostgiant > 24 berserker
48 rimerider
26 huscarl + 1 skald > 12 frostowl
168 thrall + 1 skald
7 frostgiant + 1 rimeseer > 24 huscarl
36 rimerider, 112 thrall
68 berserker + 1 kraken
46 huscarl + 3 rimeseer
9 frostgiant > 154 thrall
26 frostowl | 48 rimerider
8 frostgiant + 2 rimeseer > 36 huscarl | 140 thrall + 2 skald > 36 rimerider`;

// 8. Glacier Foot: the Shield-maiden's muster, on the short road by the ice. She comes last, with her berserkers.
W.glacierfoot = `
50 thrall
9 huscarl > 22 thrall
24 rimerider
4 frostgiant
82 thrall + 1 skald
20 berserker > 7 frostowl
26 huscarl + 2 rimeseer
172 thrall
36 rimerider, 88 thrall
9 frostgiant > 38 berserker
14 frostowl + 1 seaserpent
50 huscarl + 1 skald
244 thrall + 1 skald
16 frostgiant + 4 rimeseer
96 berserker
26 huscarl > 11 frostowl
66 rimerider | 66 rimerider
16 frostgiant > 190 thrall + 1 skald
62 huscarl + 3 rimeseer
106 berserker > 54 rimerider
274 thrall + 2 skald
30 huscarl + 2 rimeseer > 14 frostowl
22 frostgiant > 96 berserker
78 rimerider, 212 thrall
11 frostgiant + 4 rimeseer > 58 huscarl | 210 thrall + 2 skald`;

// 9. Runestead: the singers' field. No ships, no sea: seers in the mail, skalds in the flood, one song over the other.
W.runestead = `
56 thrall
9 huscarl + 1 rimeseer
46 thrall + 1 skald
24 rimerider
30 berserker + 1 skald
5 frostgiant + 1 rimeseer
114 thrall + 1 skald
36 huscarl + 2 rimeseer
12 frostowl
34 huscarl + 1 skald > 34 berserker
180 thrall
10 frostgiant + 3 rimeseer > 32 huscarl
38 rimerider, 116 thrall + 1 skald
64 berserker + 2 skald
58 huscarl + 5 rimeseer
14 frostowl > 38 rimerider
206 thrall + 2 skald
12 frostgiant + 3 rimeseer > 60 berserker
64 huscarl + 2 skald
146 thrall | 146 thrall + 1 skald
36 huscarl + 3 rimeseer > 16 frostowl
102 berserker + 2 skald
76 rimerider, 140 thrall
16 frostgiant + 4 rimeseer > 56 huscarl
10 frostgiant + 3 rimeseer > 52 huscarl + 3 rimeseer | 192 thrall + 3 skald > 52 rimerider`;

// 10. Drakesfell: the owls' own cliffs. The sky thickens a flight at a time, always over something that needs shooting.
W.drakesfell = `
7 frostowl
48 thrall
7 huscarl > 4 frostowl
24 rimerider
16 frostowl
66 thrall + 1 skald > 14 frostowl
5 frostgiant > 14 frostowl
22 huscarl + 2 rimeseer
90 thrall + 1 seaserpent
24 frostowl | 20 frostowl
60 berserker
32 huscarl > 20 frostowl
248 thrall + 1 skald
16 frostgiant > 62 berserker
50 rimerider, 130 thrall
40 frostowl
62 huscarl + 4 rimeseer
150 thrall > 32 frostowl
82 berserker > 54 rimerider
42 huscarl + 1 skald > 28 frostowl
294 thrall + 2 skald
14 frostgiant + 2 rimeseer > 34 frostowl
56 huscarl > 60 berserker
52 frostowl | 74 rimerider
10 frostgiant + 3 rimeseer > 44 huscarl | 170 thrall + 2 skald > 42 frostowl`;

// 11. Frostmere: the giants' march. Few and slow between the black meres, the berserkers they shelter, and the first Tuskers: two alone in wave 4.
W.frostmere = `
2 frostgiant
54 thrall
8 huscarl + 1 rimeseer
2 tusker
32 berserker
26 rimerider, 36 thrall
9 frostgiant + 1 rimeseer
132 thrall + 1 skald
11 frostowl
9 frostgiant > 38 berserker
34 huscarl + 2 rimeseer
3 tusker > 200 thrall
18 frostgiant + 3 rimeseer
74 rimerider
11 frostgiant > 56 huscarl
96 berserker + 1 skald
94 thrall + 1 skald > 14 frostowl
4 tusker > 190 thrall
62 huscarl + 3 rimeseer
70 rimerider, 156 thrall
36 frostgiant + 5 rimeseer
76 berserker > 16 frostowl
346 thrall + 2 skald
5 tusker > 120 berserker
16 frostgiant + 3 rimeseer > 50 huscarl | 70 berserker > 164 thrall + 2 skald`;

// 12. Bergwater: the shield-wall. House-warriors in ranks round the mere, and never one song but two. The first harpooners, behind the thralls of wave 5 and in the mail from there on.
W.bergwater = `
8 huscarl
68 thrall
14 huscarl + 1 rimeseer
34 rimerider
82 thrall + 3 harpooner
34 huscarl
9 frostgiant > 44 berserker
14 frostowl
166 thrall
54 huscarl + 6 harpooner
42 huscarl > 42 rimerider
78 berserker
74 huscarl + 2 skald
218 thrall + 1 skald
14 frostgiant + 2 rimeseer > 54 huscarl
64 rimerider, 128 thrall
46 huscarl + 5 harpooner > 18 frostowl
72 huscarl + 4 rimeseer
116 berserker + 1 skald
4 tusker > 190 thrall
60 huscarl | 68 huscarl + 7 harpooner
22 frostowl > 56 rimerider
282 thrall + 2 skald
64 huscarl + 8 harpooner > 64 berserker
52 huscarl + 3 rimeseer > 20 frostowl | 10 frostgiant > 176 thrall + 2 skald`;

// 13. Kraken Firth: the sea takes a side for no one. Ships up the firth into the back of the line, arms out of the black water.
W.krakenfirth = `
42 thrall
9 huscarl ~ 10 thrall
48 berserker
126 thrall + 1 kraken
28 rimerider ~ 14 thrall
12 frostgiant + 3 rimeseer
38 huscarl ~ 18 thrall ~ 3 berserker
248 thrall + 1 skald
16 frostowl
16 frostgiant ~ 32 thrall
58 huscarl + 7 harpooner
142 berserker + 1 kraken
90 rimerider, 178 thrall
78 huscarl ~ 28 thrall ~ 8 huscarl
340 thrall + 8 harpooner
30 frostgiant > 112 berserker
16 frostowl | 38 rimerider
70 huscarl + 3 rimeseer ~ 30 thrall
222 thrall + 1 skald ~ 20 berserker
5 tusker > 66 huscarl + 6 harpooner
190 berserker + 1 kraken
102 rimerider ~ 34 thrall ~ 9 huscarl
390 thrall + 2 skald
42 huscarl + 2 rimeseer > 16 frostowl
16 frostgiant + 2 rimeseer > 52 huscarl + 4 harpooner | 180 thrall + 2 skald ~ 26 thrall ~ 9 berserker`;

// 14. Skaldhold: every verse of it. Skalds in every company, berserkers at a run, and the last ship under your own walls.
W.skaldhold = `
56 thrall + 1 skald
20 berserker
12 huscarl + 1 skald
36 rimerider, 40 thrall
12 frostowl
76 thrall + 2 skald ~ 9 thrall
60 berserker + 1 skald
42 huscarl + 3 rimeseer
238 thrall
3 tusker > 80 berserker
90 rimerider
46 huscarl + 6 harpooner ~ 14 thrall
296 thrall + 2 skald
22 frostowl > 42 rimerider
20 frostgiant > 82 huscarl + 1 skald
142 berserker + 2 skald
130 thrall ~ 14 thrall ~ 5 berserker
100 huscarl + 5 rimeseer
84 rimerider, 210 thrall + 2 skald
6 tusker > 146 berserker
22 frostowl | 24 frostowl
112 huscarl + 3 skald + 10 harpooner
410 thrall + 3 skald
20 frostgiant + 4 rimeseer > 80 huscarl
38 huscarl + 2 rimeseer > 46 berserker + 1 skald | 156 thrall + 3 skald ~ 16 thrall ~ 5 berserker`;

// 15. The Jarl's Fjord: thirty waves of the whole war-host, a sail at either crest, and the mammoth at the end.
W.jarlsfjord = `
64 thrall
10 huscarl > 30 thrall
34 rimerider
56 berserker ~ 16 thrall
12 frostgiant + 2 rimeseer
14 frostowl
228 thrall + 2 skald
46 huscarl + 5 harpooner
44 rimerider, 70 thrall ~ 16 thrall
4 tusker > 90 berserker
324 thrall
32 huscarl > 18 frostowl
172 berserker + 2 skald
74 huscarl + 4 rimeseer ~ 28 thrall ~ 5 huscarl
5 tusker > 350 thrall + 2 skald
152 rimerider + 1 kraken
24 frostgiant + 4 rimeseer > 80 huscarl
40 frostowl | 78 rimerider
190 thrall + 1 skald ~ 30 thrall ~ 9 berserker
116 huscarl + 3 skald + 10 harpooner
36 frostgiant > 168 berserker
408 thrall + 2 skald
56 huscarl + 3 rimeseer > 24 frostowl
150 rimerider, 232 thrall ~ 40 thrall
228 berserker + 2 skald
26 frostgiant + 4 rimeseer > 78 huscarl
6 tusker > 420 thrall + 3 skald
92 huscarl + 4 rimeseer ~ 24 thrall ~ 7 huscarl
100 berserker > 24 frostowl | 90 rimerider
12 frostgiant + 3 rimeseer > 58 huscarl + 4 harpooner | 60 berserker > 180 thrall + 2 skald`;

export const RIME_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
export const TEXT = W;     // (scripts/player/tune.mjs)
