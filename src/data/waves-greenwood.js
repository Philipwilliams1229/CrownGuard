// ============ THE GREENWOOD'S WAVES, WRITTEN BY HAND ============
// (owner, 2026-12-22: "get away from ... the random waves", waves "more tailored to how far along the player would
// actually be"; then "real hordes", and foes that "leave together" so they make sense.) One list a level, one line a
// wave. The heads are the REAL heads (no swell, no push: what is written is what comes); gaps follow from them (gapOf;
// "12 orc @400" sets one by hand, in ms). HOW THEY MARCH is written too (`marchOut`, waves.js):
//   A , B   B follows on behind A. A raiser (the Hollowfen's necromancer) comes at A's very tail, so there are dead to raise:
//           put him behind chaff that dies on the way, never first.
//   A + B   B walks spread INSIDE A's column: shamans in a company that lives long enough to be mended (trolls,
//           ironclads, orcs; never loose goblins), slingers hidden behind trolls and plate, a warchief in the goblins his banner speeds and armours.
//   A > B   B leaves later but FASTER, and overtakes A half way down the road, so both hit the line at once: slow
//           bodies in front draw the towers' fire while goblins, wolves or bats run through. B must be the faster:
//           troll 35, armored 35, orc 46, shaman 60, hobgoblin 64, slinger 78 (at his company's pace), goblin 82-94, boarrider 108, bat 135, wolf 145.
//           (Ironclads walk at the trolls' pace since 2026-12-30: in "troll > armored" they join the back half of that column and arrive with it.)
//   A | B   a lull (LULL ms), then B: the second blow, when the player thinks the wave is over.
// A boar charge goes in FRONT of its goblins ("20 boarrider, 60 goblin"): it flattens the first knight, they run over him.
// Rules these were written by:
//   - a foe the player has not met comes ALONE, or nearly, before it comes in a crowd, and each level teaches at
//     most one or two: wolf, orc (1), bat (2), boar rider (3), shaman (5), troll (7),
//     ironclad and warchief (9; no ironclad before it: owner, 2026-12-30), slinger (10);
//   - every level has a character of its own (its heading), and no two waves of a level are the same;
//   - waves climb in steps of three or four, a hard one and then a breather; the last is the hardest;
//   - sizes were set by playing them: scripts/player/tune.mjs (ordinary players, on the save they would have).
// How tough each body is, and what a held wave pays, still climb with the level's `window` from -> to (waves.js).
import { readWaves } from "./wave-lines.js";

const W = {};

// 1. The Vale Road: THE INTRO (owner, 2026-12-31: ten waves, "keep big hordes down to a minimum"; the lessons played over
// them are data/lessons.js, which counts on wolves first in wave 5 and orcs first in wave 8: change them together).
// Goblins, then wolves, then one small company of orcs, then a little of each.
W.gw1 = `
6 goblin
9 goblin
7 goblin | 7 goblin
16 goblin
9 wolf
12 goblin > 4 wolf
20 goblin
4 orc
3 orc > 12 goblin
4 orc > 12 goblin | 6 wolf`;

// (Owner, 2026-12-31: "1 and 5 yes": the step from the intro's 22 foes to 148 here and 223 on Gullwick was too big. The biggest wave
// climbs 22, 68, 148, 236 over the first four levels now. Bats come first in wave 3: a lesson before it says so, data/lessons.js.)
// 2. Thornbrook Ford: the sky. Bats a few at a time, wolves ahead of the foot.
W.gw2 = `
8 goblin
10 goblin
8 bat
12 goblin > 3 wolf
5 orc
12 wolf
14 bat
4 orc > 12 goblin
14 wolf | 10 bat
28 goblin
8 orc > 8 bat
16 wolf | 18 wolf
20 goblin > 16 bat
14 orc
32 goblin > 14 wolf
26 bat | 24 bat
12 orc > 22 wolf
46 goblin > 10 bat
14 orc > 18 bat
10 orc > 28 goblin | 16 wolf, 14 bat`;

// 3. Gullwick Sands: things that run. Wolf packs, and the first boar riders.
W.gullwick = `
10 goblin
9 wolf
2 orc > 7 goblin
14 wolf
3 boarrider
18 goblin > 6 wolf
8 orc
6 boarrider, 20 goblin
18 wolf | 20 wolf
30 goblin > 16 bat
12 orc > 14 wolf
13 boarrider
44 wolf
12 orc > 30 goblin
14 boarrider, 36 wolf
34 bat > 44 wolf
66 goblin > 8 boarrider
24 orc > 36 wolf
30 boarrider, 60 goblin
16 orc > 46 goblin > 16 boarrider | 70 wolf`;

// 4. Millrace: weight. Orcs in companies, goblins and riders breaking round them. (Its ironclads went to Wolfrun: owner, 2026-12-30.)
W.millrace = `
11 goblin
5 orc
3 orc > 16 goblin
22 goblin > 12 wolf
9 orc
10 orc > 24 goblin
14 bat, 12 wolf
9 orc > 38 goblin
10 boarrider, 44 goblin
38 wolf | 40 wolf
22 orc
9 orc > 12 bat
172 goblin
34 orc > 12 boarrider
22 boarrider, 64 wolf
30 bat, 42 goblin
34 orc > 80 goblin
45 orc > 106 wolf
25 orc > 32 boarrider
52 orc | 118 goblin > 66 wolf`;

// 5. Foxmere: the chant. Shamans mending the warband while it walks its circle.
W.foxmere = `
10 goblin, 4 wolf
4 orc
24 goblin
6 orc + 1 shaman
7 orc > 12 goblin
36 wolf
13 orc + 1 shaman > 20 goblin
20 goblin > 20 bat
11 boarrider, 34 goblin
16 orc + 1 shaman > 6 boarrider
134 goblin
24 orc + 2 shaman > 38 wolf
36 bat > 40 wolf
28 orc > 40 goblin
22 boarrider, 62 goblin
39 orc + 4 shaman
14 orc + 1 shaman > 168 goblin
32 bat > 106 wolf
32 orc + 3 shaman > 56 wolf
42 orc + 4 shaman | 16 boarrider, 104 goblin`;

// 6. Oakmere Hollow: the night the wood empties. (The necromancers went to the Hollowfen: owner, 2026-12-26.)
W.gw3 = `
16 goblin
5 orc > 7 wolf
14 wolf, 10 bat
4 orc > 18 goblin
12 orc
42 goblin
9 boarrider, 24 wolf
16 orc + 2 shaman
104 goblin > 14 bat
36 orc > 10 boarrider
62 wolf | 32 bat > 62 wolf
212 goblin
28 boarrider, 62 goblin
36 orc + 4 shaman
74 goblin > 50 bat
68 orc > 92 wolf
194 goblin | 20 orc
190 wolf, 28 boarrider
48 orc + 5 shaman > 16 boarrider
42 orc + 4 shaman | 174 goblin | 78 wolf`;

// 7. Bramblewick: the first trolls, one in the lane at a time, then all of the farm at once.
W.bramblewick = `
3 orc
14 goblin > 5 wolf
1 troll
5 orc > 14 goblin
11 bat > 14 wolf
9 orc + 1 shaman
3 troll > 38 goblin
11 boarrider
100 goblin
20 orc > 20 goblin
86 wolf
5 troll + 1 shaman > 17 orc
56 goblin > 30 bat
38 orc + 3 shaman
22 boarrider, 82 wolf
10 troll + 3 shaman > 204 goblin
206 goblin | 24 orc
36 bat > 58 wolf
11 troll + 5 shaman > 36 orc
8 troll + 3 shaman > 26 orc | 26 boarrider, 232 goblin | 32 orc`;

// 8. The Barrowfields: trolls out of the mounds, their healers walking with them. The Troll Warlord last.
W.gw4 = `
6 orc > 14 goblin
36 goblin > 14 wolf
12 orc
3 troll
14 bat > 52 wolf
25 orc + 2 shaman
4 troll > 98 goblin
34 orc > 10 boarrider
26 boarrider, 86 goblin
10 troll + 6 shaman
198 goblin | 16 orc
50 bat > 58 wolf
68 orc + 6 shaman
12 troll > 118 goblin
172 goblin | 78 wolf
52 boarrider, 26 orc
18 troll + 6 shaman > 30 orc
112 wolf | 32 bat > 112 wolf
8 troll > 74 orc
20 troll + 6 shaman > 192 goblin
92 goblin > 54 bat
248 goblin | 30 boarrider
8 troll + 7 shaman > 62 orc
26 troll + 10 shaman > 30 orc
7 troll + 4 shaman > 26 orc | 236 goblin > 96 wolf`;

// 9. Wolfrun Ford: iron, armour that arrows bounce off, and the warchief. His horn brings goblins; the wolves run before him.
W.wolfrun = `
5 orc
18 wolf
16 goblin > 5 bat
6 armored
2 troll > 22 wolf
32 goblin + 1 hobgoblin
52 wolf
9 armored + 1 shaman > 13 orc
12 boarrider, 28 wolf
96 goblin > 14 bat
6 troll > 25 orc
84 goblin + 1 hobgoblin > 62 wolf
46 armored + 2 shaman
34 bat > 44 wolf
194 goblin | 39 orc
30 boarrider, 88 wolf
12 troll + 5 shaman > 38 armored
47 orc > 130 goblin + 1 hobgoblin
144 wolf | 144 wolf
66 goblin > 36 bat
46 armored + 3 shaman > 26 orc
20 troll > 238 wolf
274 goblin | 30 boarrider
40 armored > 49 orc | 170 goblin + 2 hobgoblin
8 troll + 3 shaman > 25 orc | 170 goblin + 1 hobgoblin > 192 wolf`;

// 10. Thistlecrag: heavy feet on the switchbacks. Trolls and plate, few and slow.
W.thistlecrag = `
4 orc > 8 goblin
6 armored
2 troll + 5 slinger
40 goblin > 12 wolf
6 armored > 11 orc
24 goblin > 16 bat
5 troll + 1 shaman
20 armored > 10 orc
14 boarrider, 42 wolf
7 troll + 10 slinger > 102 goblin
39 orc + 2 shaman
26 armored > 212 goblin
36 bat > 40 wolf
12 troll + 14 slinger > 42 armored
46 orc > 142 goblin + 1 hobgoblin
44 boarrider, 106 goblin
20 troll + 6 shaman > 23 orc
86 armored + 24 slinger > 34 orc
230 goblin | 80 wolf
22 troll + 3 shaman > 46 orc
32 bat > 54 wolf
52 armored > 98 goblin + 1 hobgoblin
51 orc + 3 shaman > 34 boarrider
22 troll + 4 shaman > 42 armored
12 troll + 5 shaman + 16 slinger > 44 armored | 32 orc > 232 goblin | 98 wolf`;

// 11. The Kingstones: the horde at the old stones, every kind of it, twice round the ring.
W.kingstones = `
30 goblin
9 orc > 14 wolf
40 goblin
18 armored > 9 orc
28 bat > 36 wolf
8 troll > 72 goblin
168 goblin
24 armored + 2 shaman > 33 orc
34 boarrider, 70 goblin
34 bat > 170 wolf
61 orc + 16 slinger
240 goblin + 1 hobgoblin
62 armored + 6 shaman
18 troll + 20 slinger > 128 goblin
226 goblin | 84 wolf
80 goblin > 68 bat
60 boarrider, 38 orc
84 armored | 29 orc
140 wolf | 140 wolf, 42 boarrider
20 troll + 6 shaman > 48 orc
338 goblin
52 bat > 66 wolf
74 armored + 26 slinger > 53 orc | 88 goblin + 1 hobgoblin
240 goblin | 26 troll
6 troll + 4 shaman > 30 armored | 264 goblin | 33 orc > 114 wolf`;

// 12. Ravenscar: the ravens' ridge. The sky thickens a flight at a time.
W.ravenscar = `
10 bat
5 orc > 10 goblin
24 goblin > 5 bat
8 armored > 16 goblin
22 bat
32 goblin > 44 wolf
4 troll > 20 bat
11 armored > 19 orc
50 wolf | 48 bat
24 boarrider, 64 goblin
264 goblin
66 goblin > 64 bat
32 armored > 26 orc
12 troll + 16 slinger > 50 bat
54 bat > 158 wolf
45 orc > 130 goblin + 1 hobgoblin
48 bat | 54 bat
56 boarrider, 120 wolf
42 armored + 2 shaman > 48 bat
24 troll > 58 orc
194 goblin > 54 bat
48 bat > 200 wolf | 24 boarrider
54 armored + 22 slinger > 144 goblin + 1 hobgoblin
23 orc > 58 bat
6 troll + 2 shaman > 24 armored | 20 orc > 182 goblin | 68 bat > 106 wolf`;

// 13. Blackbriar: the wood they came out of. Goblins without end, and trolls you hear first.
W.blackbriar = `
42 goblin
10 orc > 16 goblin
3 troll
74 goblin > 16 wolf
12 armored > 9 orc
32 goblin > 20 bat
172 goblin
6 troll + 1 shaman
146 goblin + 1 hobgoblin
32 boarrider, 62 wolf
28 armored + 2 shaman > 31 orc
262 goblin
11 troll + 16 slinger > 116 goblin
26 bat > 50 wolf
40 orc > 160 goblin + 1 hobgoblin
56 armored + 4 shaman
178 goblin | 178 goblin
16 troll + 22 slinger > 38 armored
126 wolf | 112 wolf, 44 boarrider
320 goblin + 2 hobgoblin
88 goblin > 32 bat
52 armored + 5 shaman > 49 orc
390 goblin + 1 hobgoblin
24 troll + 4 shaman > 34 orc
11 troll + 4 shaman > 28 armored | 348 goblin | 26 orc > 98 wolf`;

// 14. Cinderholt: the whole horde takes its turn. Riders first; everything at the end.
W.cinderholt = `
4 boarrider, 11 goblin
10 orc
82 goblin > 20 wolf
14 armored + 1 shaman
22 boarrider, 56 wolf
5 troll + 8 slinger > 62 goblin
26 goblin > 14 bat
33 orc > 110 goblin + 1 hobgoblin
290 wolf
50 armored + 3 shaman > 39 orc
346 goblin
82 boarrider, 192 goblin
22 troll + 28 slinger > 64 armored
26 bat > 52 wolf
25 orc > 320 goblin + 1 hobgoblin
102 orc + 8 shaman
112 boarrider, 224 wolf
98 armored + 3 shaman > 190 goblin
26 bat > 236 wolf
26 troll + 7 shaman > 66 orc
402 goblin
20 bat > 56 wolf, 7 boarrider
62 armored + 28 slinger > 52 orc | 248 goblin + 2 hobgoblin
16 troll > 78 boarrider | 312 wolf
5 troll + 2 shaman > 20 armored | 20 boarrider, 226 goblin + 1 hobgoblin | 18 orc > 28 bat > 104 wolf`;

// 15. The Goblin Warrens: thirty waves at the mouth of the burrow. The Goblin King walks in his own goblins on the last,
// his warchiefs round him (his horn calls none: owner, 2026-12-31). His fall ends the wave (engine/goblinking.js).
W.gw5 = `
48 goblin
12 orc > 20 goblin
9 bat > 40 wolf
90 goblin
28 armored > 14 orc
9 troll + 12 slinger > 74 goblin
42 boarrider, 138 goblin
38 bat > 44 wolf
344 goblin + 1 hobgoblin
52 armored + 3 shaman > 56 orc
260 goblin | 94 wolf
26 troll + 8 shaman
162 wolf | 162 wolf, 40 boarrider
76 goblin > 42 bat
78 armored > 86 orc
378 goblin + 2 hobgoblin
140 boarrider, 73 orc
28 troll + 5 shaman + 30 slinger > 88 armored
394 goblin
48 bat > 268 wolf
68 armored + 4 shaman > 66 orc
112 goblin > 50 bat
26 troll > 388 goblin
82 armored + 34 slinger > 87 orc | 162 goblin + 2 hobgoblin
76 boarrider, 350 wolf
214 goblin | 214 goblin
24 troll + 4 shaman + 28 slinger > 70 armored
42 bat > 80 wolf | 14 boarrider
304 goblin + 2 hobgoblin | 42 armored > 47 orc
6 troll + 3 shaman > 30 armored | 270 goblin + 3 hobgoblin + 1 goblinking | 28 orc > 24 bat > 110 wolf`;

export { partsOf, lineOf, readWave, readWaves, gapOf } from "./wave-lines.js";
export const GREENWOOD_TEXT = W;
export const GREENWOOD_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
export const TEXT = W;     // (scripts/player/tune.mjs)
