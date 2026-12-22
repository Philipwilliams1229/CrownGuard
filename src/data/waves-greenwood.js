// ============ THE GREENWOOD'S WAVES, WRITTEN BY HAND ============
// (owner, 2026-12-22: "get away from ... the random waves", waves "more tailored to how far along the player would
// actually be".) One list a level, one line a wave: "24 goblin, 8 wolf" marches 24 goblins and then 8 wolves. The
// heads are the REAL heads (no swell, no push: what is written is what comes). Gaps follow from the heads (gapOf);
// "12 orc @400" sets one by hand, in ms. The shaman, the necromancer and the warchief find their own places in the
// column (waves.js), a warchief brings a goblin party if the line has none, and the level's lieutenant or boss is
// added to its last line by `window.lieut` / `window.boss`.
// Rules these were written by:
//   - a foe the player has not met comes ALONE, or nearly, before it comes in a crowd, and each level teaches at
//     most one or two: wolf, orc (1), bat (2), boar rider (3), ironclad (4), shaman (5), necromancer (6), troll (7),
//     warchief (9);
//   - every level has a character of its own (its heading), and no two waves of a level are the same;
//   - waves climb in steps of three or four, a hard one and then a breather; the last is the hardest;
//   - sizes were set by playing them: scripts/player/tune.mjs (ordinary players, on the save they would have).
// How tough each body is, and what a held wave pays, still climb with the level's `window` from -> to (waves.js).
import { ENEMIES } from "./enemies.js";

const W = {};

// 1. The Vale Road: goblins, badly led. Wolves, then the first orcs.
W.gw1 = `
9 goblin
14 goblin
18 goblin
14 goblin, 6 wolf
22 wolf
40 goblin
30 goblin, 20 wolf
22 orc
44 goblin, 14 orc
58 goblin
60 wolf
44 orc
40 goblin, 22 wolf
34 orc, 30 goblin
64 goblin
52 orc
30 wolf, 38 goblin
28 orc, 42 wolf
32 orc, 38 goblin
24 wolf, 28 orc, 46 goblin`;

// 2. Thornbrook Ford: the sky. Bats a few at a time, wolves ahead of the foot.
W.gw2 = `
12 goblin
10 goblin, 4 wolf
11 bat
14 goblin, 4 bat
12 orc
18 wolf
24 bat
12 orc, 14 goblin
22 bat, 26 wolf
52 goblin
26 orc, 16 bat
44 wolf
42 bat, 28 goblin
50 orc
28 wolf, 48 goblin
78 bat
36 orc, 42 wolf
62 goblin, 18 bat
44 orc, 38 bat
26 wolf, 30 bat, 24 orc, 30 goblin`;

// 3. Gullwick Sands: things that run. Wolf packs, and the first boar riders.
W.gullwick = `
12 goblin
10 wolf
5 orc, 6 goblin
14 wolf
4 boarrider
20 goblin, 7 wolf
18 orc
9 boarrider, 24 goblin
44 wolf
34 bat, 40 goblin
34 orc, 18 wolf
18 boarrider
68 wolf
34 orc, 34 goblin
22 boarrider, 50 wolf
42 bat, 46 wolf
80 goblin, 10 boarrider
52 orc, 40 wolf
38 boarrider, 56 goblin
60 wolf, 14 boarrider, 24 orc, 30 goblin`;

// 4. Millrace: iron. Armour that arrows bounce off, a few suits at a time.
W.millrace = `
14 goblin
11 orc
3 armored, 16 goblin
22 wolf, 11 goblin
8 armored
24 orc, 20 goblin
11 bat, 8 wolf
12 armored, 30 goblin
10 boarrider, 28 goblin
60 wolf
22 armored
18 orc, 11 bat
94 goblin
18 armored, 30 orc
22 boarrider, 42 wolf
22 bat, 16 goblin
30 armored, 22 goblin
52 orc, 52 wolf
24 armored, 20 boarrider
22 armored, 36 orc, 32 wolf, 54 goblin`;

// 5. Foxmere: the chant. Shamans mending the warband while it walks its circle.
W.foxmere = `
10 goblin, 4 wolf
8 orc
18 goblin
14 goblin, 1 shaman
5 armored, 6 orc
24 wolf
20 orc, 1 shaman
18 bat, 12 goblin
10 boarrider, 16 goblin
16 armored, 1 shaman
72 goblin, 3 shaman
38 orc, 22 wolf
34 bat, 24 wolf
24 armored, 16 orc
20 boarrider, 32 goblin
60 orc, 4 shaman
96 goblin, 16 armored
66 wolf, 30 bat
22 armored, 26 orc, 3 shaman
12 boarrider, 36 orc, 20 armored, 50 goblin, 4 shaman`;

// 6. Oakmere Hollow: the dead get up. One necromancer, then the night the wood empties.
W.gw3 = `
18 goblin
11 orc, 7 wolf
16 wolf, 12 bat
7 armored, 14 goblin
24 orc
30 goblin, 1 necro
10 boarrider, 18 wolf
18 armored, 2 shaman
60 goblin, 14 bat
42 orc, 16 armored
56 wolf, 26 bat
74 goblin, 1 necro
24 boarrider, 26 orc
32 armored, 4 shaman
62 bat, 42 goblin
64 orc, 30 wolf
84 goblin, 34 orc, 1 necro
104 wolf, 20 boarrider
42 armored, 42 orc, 4 shaman
40 wolf, 80 goblin, 32 orc, 18 armored, 3 shaman, 2 necro`;

// 7. Bramblewick: the first trolls, one in the lane at a time, then all of the farm at once.
W.bramblewick = `
8 orc
14 goblin, 6 wolf
1 troll
6 armored, 9 goblin
14 bat, 12 wolf
18 orc, 1 shaman
3 troll, 20 goblin
12 boarrider
50 goblin, 1 necro
18 armored, 12 orc
54 wolf
5 troll, 20 orc
40 bat, 28 goblin
38 orc, 20 armored, 3 shaman
22 boarrider, 40 wolf
7 troll, 52 goblin, 2 shaman
88 goblin, 36 orc, 1 necro
38 bat, 26 wolf
9 troll, 28 armored, 4 shaman
20 boarrider, 50 orc, 82 goblin, 26 armored, 8 troll, 3 shaman, 1 necro`;

// 8. The Barrowfields: trolls out of the mounds, their healers walking with them. The Troll Warlord last.
W.gw4 = `
11 orc, 11 goblin
28 goblin, 12 wolf
8 armored, 11 orc
3 troll
36 wolf, 14 bat
40 orc, 2 shaman
4 troll, 54 goblin
34 armored
24 boarrider, 44 goblin
8 troll, 5 shaman
104 goblin, 20 orc
52 bat, 30 wolf
68 orc, 26 armored, 5 shaman
10 troll, 42 goblin
94 goblin, 38 wolf, 1 necro
42 boarrider, 36 orc
14 troll, 26 armored, 5 shaman
110 wolf, 30 bat
62 armored, 52 orc
16 troll, 78 goblin, 5 shaman
48 bat, 42 goblin
122 goblin, 24 boarrider, 1 necro
66 orc, 38 armored, 6 shaman
20 troll, 36 orc, 8 shaman
48 wolf, 112 goblin, 38 orc, 6 troll, 3 shaman`;

// 9. Wolfrun Ford: the warchief. His horn brings goblins; the wolves run before him.
W.wolfrun = `
10 orc
18 wolf
16 goblin, 6 bat
7 armored, 8 orc
3 troll, 18 wolf
1 hobgoblin, 20 goblin
44 wolf
26 orc, 10 armored, 1 shaman
14 boarrider, 18 wolf
72 goblin, 18 bat
6 troll, 34 orc
1 hobgoblin, 42 goblin, 34 wolf
36 armored, 2 shaman
36 bat, 22 wolf
64 goblin, 42 orc, 1 necro
28 boarrider, 52 wolf
12 troll, 32 armored, 5 shaman
1 hobgoblin, 72 orc, 58 goblin
152 wolf
38 bat, 30 goblin
38 armored, 26 orc, 3 shaman
14 troll, 92 wolf
134 goblin, 24 boarrider, 1 necro
2 hobgoblin, 64 goblin, 64 orc, 30 armored
120 wolf, 76 goblin, 38 orc, 8 troll, 1 hobgoblin, 3 shaman`;

// 10. Thistlecrag: heavy feet on the switchbacks. Trolls and plate, few and slow.
W.thistlecrag = `
10 orc, 8 goblin
7 armored
2 troll
32 goblin, 12 wolf
22 orc, 7 armored
22 bat, 16 goblin
4 troll, 1 shaman
20 armored, 12 orc
16 boarrider, 26 wolf
7 troll, 44 goblin
52 orc, 2 shaman
92 goblin, 22 armored
38 bat, 18 wolf
10 troll, 28 armored
1 hobgoblin, 50 orc, 42 goblin
36 boarrider, 40 goblin
12 troll, 4 shaman
56 armored, 30 orc
116 goblin, 46 wolf, 1 necro
14 troll, 42 orc, 2 shaman
32 bat, 22 wolf
1 hobgoblin, 52 armored, 42 goblin
68 orc, 26 boarrider, 3 shaman
20 troll, 32 armored, 4 shaman
46 wolf, 92 goblin, 46 orc, 38 armored, 12 troll, 5 shaman`;

// 11. The Kingstones: necromancers at the old stones. What falls comes round again.
W.kingstones = `
28 goblin
18 orc, 10 wolf
26 goblin, 1 necro
16 armored, 12 orc
30 bat, 18 wolf
7 troll, 34 goblin
90 goblin, 1 necro
48 orc, 20 armored, 2 shaman
28 boarrider, 28 goblin
100 wolf, 30 bat
78 orc, 1 necro
1 hobgoblin, 104 goblin
46 armored, 5 shaman
14 troll, 52 goblin
116 goblin, 46 wolf, 1 necro
54 bat, 30 goblin
44 boarrider, 50 orc
62 armored, 36 orc, 1 necro
146 wolf, 30 boarrider
16 troll, 62 orc, 5 shaman
174 goblin, 2 necro
62 bat, 42 wolf
1 hobgoblin, 74 orc, 60 armored
20 troll, 102 goblin, 1 necro
54 wolf, 122 goblin, 46 orc, 22 armored, 5 troll, 3 shaman, 2 necro`;

// 12. Ravenscar: the ravens' ridge. The sky thickens a flight at a time.
W.ravenscar = `
12 bat
10 orc, 7 goblin
18 goblin, 6 bat
9 armored, 9 goblin
22 bat
32 wolf, 18 goblin
4 troll, 18 bat
30 orc, 11 armored
44 bat, 16 wolf
20 boarrider, 22 goblin
88 goblin, 1 necro
60 bat, 1 shaman
22 armored, 18 orc
10 troll, 40 bat
66 wolf, 44 bat
1 hobgoblin, 50 orc, 34 goblin
64 bat
42 boarrider, 50 wolf
32 armored, 38 bat, 2 shaman
18 troll, 62 orc
62 goblin, 44 bat
80 wolf, 40 bat, 18 boarrider
1 hobgoblin, 46 armored, 46 goblin
70 bat, 12 orc
60 bat, 30 wolf, 46 goblin, 22 orc, 16 armored, 5 troll, 2 shaman`;

// 13. Blackbriar: the wood they came out of. Goblins without end, and trolls you hear first.
W.blackbriar = `
34 goblin
18 orc, 11 goblin
3 troll
44 goblin, 11 wolf
12 armored, 12 orc
20 bat, 12 goblin
86 goblin
6 troll, 1 shaman
1 hobgoblin, 70 goblin
28 boarrider, 28 wolf
44 orc, 26 armored, 2 shaman
112 goblin, 1 necro
11 troll, 38 goblin
26 bat, 16 wolf
1 hobgoblin, 60 orc, 60 goblin
50 armored, 4 shaman
164 goblin, 26 orc
16 troll, 30 armored
136 wolf, 38 boarrider
2 hobgoblin, 134 goblin, 1 necro
34 bat, 26 goblin
72 orc, 46 armored, 5 shaman
206 goblin, 1 hobgoblin
24 troll, 50 orc, 4 shaman
160 goblin, 50 wolf, 38 orc, 24 armored, 11 troll, 4 shaman, 1 necro`;

// 14. Cinderholt: the whole horde takes its turn. Riders first; everything at the end.
W.cinderholt = `
5 boarrider, 10 goblin
20 orc
54 goblin, 14 wolf
14 armored, 1 shaman
14 boarrider, 18 wolf
4 troll, 18 goblin
20 bat, 10 goblin
1 hobgoblin, 34 orc, 28 goblin
90 wolf
30 armored, 38 orc, 2 shaman
124 goblin, 1 necro
38 boarrider, 38 goblin
12 troll, 28 armored
30 bat, 16 wolf
1 hobgoblin, 124 goblin, 28 orc
80 orc, 4 shaman, 1 necro
52 boarrider, 60 wolf
60 armored, 48 goblin, 2 shaman
100 wolf, 22 bat
16 troll, 60 orc, 4 shaman
186 goblin, 2 necro
40 bat, 8 boarrider
2 hobgoblin, 56 orc, 42 armored
40 boarrider, 86 wolf, 9 troll
54 wolf, 78 goblin, 28 orc, 18 armored, 16 boarrider, 5 troll, 32 bat, 1 hobgoblin, 2 shaman, 2 necro`;

// 15. The Goblin Warrens: thirty waves at the mouth of the burrow. The dead rise, and the dragon is home.
W.gw5 = `
36 goblin
20 orc, 12 goblin
24 wolf, 8 bat
42 goblin, 1 necro
22 armored, 16 orc
7 troll, 24 goblin
30 boarrider, 44 goblin
36 bat, 12 wolf
1 hobgoblin, 102 goblin
56 orc, 32 armored, 2 shaman
130 goblin, 52 wolf, 1 necro
16 troll, 5 shaman
156 wolf, 36 boarrider
38 bat, 18 goblin
78 orc, 42 armored, 1 necro
2 hobgoblin, 156 goblin
68 boarrider, 62 orc
20 troll, 52 armored, 3 shaman
204 goblin, 2 necro
82 wolf, 30 bat
104 orc, 68 armored, 5 shaman
46 bat, 20 goblin
24 troll, 156 goblin, 1 necro
2 hobgoblin, 114 orc, 62 armored
62 boarrider, 162 wolf
220 goblin, 2 necro, 4 shaman
22 troll, 54 armored, 4 shaman
50 bat, 36 wolf, 10 boarrider
2 hobgoblin, 96 goblin, 46 orc, 26 armored, 2 necro
40 wolf, 80 goblin, 30 orc, 20 armored, 5 troll, 26 bat, 1 hobgoblin, 2 shaman, 2 necro`;

// ms between heads: a small group keeps its stride, a crowd packs in (never a solid wall)
const STRIDE = { goblin: 480, wolf: 420, bat: 400, orc: 720, boarrider: 850, armored: 850, troll: 1900, shaman: 4200, hobgoblin: 5000, necro: 5000 };
export const gapOf = (type, n) => Math.max(100, Math.round((STRIDE[type] || 600) * Math.min(1, (10 / n) ** 0.6)));
// A crowd pays less a head, so the purse grows far slower than the horde: a line whose bounties add up to B pays B
// while it is small and about 11 x B^0.55 past that (B 300 -> 250, 1000 -> 490, 2000 -> 720).
const payOf = (heads) => { const B = heads.reduce((s, [t, n]) => s + n * (ENEMIES[t]?.bounty || 0), 0); return B > 0 ? Math.min(1, 11 * B ** -0.45) : 1; };

// "24 goblin, 8 wolf @300" -> [["goblin", 24, gap, pay], ["wolf", 8, 300, pay]]
export const readWave = (line) => {
  const heads = line.split(",").map((s) => {
    const m = /^\s*(\d+)\s+(\w+)(?:\s*@(\d+))?\s*$/.exec(s);
    if (!m || !ENEMIES[m[2]]) throw new Error(`waves: can't read "${s}"`);
    return [m[2], +m[1], m[3] ? +m[3] : gapOf(m[2], +m[1])];
  });
  const pay = payOf(heads);
  return heads.map((h) => [...h, pay]);
};
export const readWaves = (text) => text.trim().split("\n").map(readWave);
export const GREENWOOD_TEXT = W;
export const GREENWOOD_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
