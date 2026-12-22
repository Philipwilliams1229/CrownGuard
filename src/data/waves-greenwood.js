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
62 orc
40 goblin, 22 wolf
34 orc, 30 goblin
64 goblin
66 orc
30 wolf, 38 goblin
28 orc, 42 wolf
32 orc, 38 goblin
24 wolf, 28 orc, 46 goblin`;

// 2. Thornbrook Ford: the sky. Bats a few at a time, wolves ahead of the foot.
W.gw2 = `
9 goblin
8 goblin, 3 wolf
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
14 goblin
16 wolf
9 orc, 11 goblin
22 wolf
6 boarrider
32 goblin, 12 wolf
24 orc
12 boarrider, 34 goblin
70 wolf
34 bat, 40 goblin
44 orc, 24 wolf
20 boarrider
98 wolf
50 orc, 50 goblin
22 boarrider, 50 wolf
54 bat, 60 wolf
118 goblin, 14 boarrider
64 orc, 50 wolf
34 boarrider, 50 goblin
124 wolf, 30 boarrider, 50 orc, 60 goblin`;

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
106 goblin
18 armored, 30 orc
22 boarrider, 42 wolf
22 bat, 16 goblin
30 armored, 22 goblin
56 orc, 56 wolf
24 armored, 20 boarrider
34 armored, 56 orc, 52 wolf, 86 goblin`;

// 5. Foxmere: the chant. Shamans mending the warband while it walks its circle.
W.foxmere = `
14 goblin, 8 wolf
12 orc
26 goblin
16 goblin, 1 shaman
6 armored, 8 orc
28 wolf
18 orc, 1 shaman
22 bat, 14 goblin
8 boarrider, 14 goblin
12 armored, 1 shaman
50 goblin, 2 shaman
24 orc, 14 wolf
28 bat, 20 wolf
14 armored, 10 orc
12 boarrider, 20 goblin
28 orc, 2 shaman
60 goblin, 10 armored
44 wolf, 20 bat
16 armored, 18 orc, 2 shaman
10 boarrider, 30 orc, 16 armored, 40 goblin, 3 shaman`;

// 6. Oakmere Hollow: the dead get up. One necromancer, then the night the wood empties.
W.gw3 = `
20 goblin
12 orc, 8 wolf
16 wolf, 12 bat
6 armored, 12 goblin
18 orc
24 goblin, 1 necro
8 boarrider, 14 wolf
12 armored, 1 shaman
40 goblin, 10 bat
22 orc, 8 armored
30 wolf, 14 bat
36 goblin, 1 necro
12 boarrider, 14 orc
16 armored, 2 shaman
36 bat, 24 goblin
30 orc, 14 wolf
40 goblin, 16 orc, 1 necro
50 wolf, 10 boarrider
20 armored, 20 orc, 2 shaman
30 wolf, 60 goblin, 24 orc, 14 armored, 2 shaman, 2 necro`;

// 7. Bramblewick: the first trolls, one in the lane at a time, then all of the farm at once.
W.bramblewick = `
12 orc
22 goblin, 10 wolf
1 troll
8 armored, 12 goblin
18 bat, 14 wolf
18 orc, 1 shaman
2 troll, 16 goblin
12 boarrider
40 goblin, 1 necro
14 armored, 10 orc
40 wolf
3 troll, 12 orc
34 bat, 24 goblin
24 orc, 12 armored, 2 shaman
14 boarrider, 24 wolf
4 troll, 30 goblin, 1 shaman
50 goblin, 20 orc, 1 necro
44 bat, 30 wolf
5 troll, 16 armored, 2 shaman
12 boarrider, 30 orc, 50 goblin, 16 armored, 5 troll, 2 shaman, 1 necro`;

// 8. The Barrowfields: trolls out of the mounds, their healers walking with them. The Troll Warlord last.
W.gw4 = `
10 orc, 10 goblin
24 goblin, 10 wolf
6 armored, 8 orc
2 troll
24 wolf, 10 bat
20 orc, 1 shaman
2 troll, 24 goblin
14 armored
10 boarrider, 18 goblin
3 troll, 2 shaman
50 goblin, 10 orc
34 bat, 20 wolf
26 orc, 10 armored, 2 shaman
4 troll, 16 goblin
40 goblin, 16 wolf, 1 necro
16 boarrider, 14 orc
5 troll, 10 armored, 2 shaman
60 wolf, 16 bat
24 armored, 20 orc
6 troll, 30 goblin, 2 shaman
46 bat, 40 goblin
70 goblin, 14 boarrider, 1 necro
36 orc, 20 armored, 3 shaman
8 troll, 14 orc, 3 shaman
30 wolf, 70 goblin, 24 orc, 4 troll, 2 shaman`;

// 9. Wolfrun Ford: the warchief. His horn brings goblins; the wolves run before him.
W.wolfrun = `
14 orc
24 wolf
26 goblin, 10 bat
8 armored, 10 orc
2 troll, 14 wolf
1 hobgoblin, 14 goblin
36 wolf
20 orc, 8 armored, 1 shaman
12 boarrider, 14 wolf
50 goblin, 12 bat
3 troll, 16 orc
1 hobgoblin, 24 goblin, 20 wolf
18 armored, 1 shaman
40 bat, 24 wolf
30 goblin, 20 orc, 1 necro
16 boarrider, 30 wolf
5 troll, 12 armored, 2 shaman
1 hobgoblin, 30 orc, 24 goblin
70 wolf
50 bat, 40 goblin
24 armored, 16 orc, 2 shaman
6 troll, 40 wolf
80 goblin, 14 boarrider, 1 necro
2 hobgoblin, 30 goblin, 30 orc, 14 armored
90 wolf, 50 goblin, 24 orc, 5 troll, 1 hobgoblin, 2 shaman`;

// 10. Thistlecrag: heavy feet on the switchbacks. Trolls and plate, few and slow.
W.thistlecrag = `
12 orc, 10 goblin
8 armored
2 troll
30 goblin, 12 wolf
18 orc, 6 armored
20 bat, 14 goblin
3 troll, 1 shaman
16 armored, 10 orc
12 boarrider, 20 wolf
4 troll, 24 goblin
30 orc, 1 shaman
50 goblin, 12 armored
40 bat, 20 wolf
5 troll, 14 armored
1 hobgoblin, 24 orc, 20 goblin
18 boarrider, 20 goblin
6 troll, 2 shaman
26 armored, 14 orc
60 goblin, 24 wolf, 1 necro
7 troll, 20 orc, 1 shaman
56 bat, 40 wolf
1 hobgoblin, 30 armored, 24 goblin
40 orc, 16 boarrider, 2 shaman
10 troll, 16 armored, 2 shaman
30 wolf, 60 goblin, 30 orc, 24 armored, 8 troll, 3 shaman`;

// 11. The Kingstones: necromancers at the old stones. What falls comes round again.
W.kingstones = `
26 goblin
14 orc, 8 wolf
24 goblin, 1 necro
10 armored, 8 orc
24 bat, 14 wolf
3 troll, 14 goblin
40 goblin, 1 necro
20 orc, 8 armored, 1 shaman
14 boarrider, 14 goblin
40 wolf, 12 bat
30 orc, 1 necro
1 hobgoblin, 40 goblin
18 armored, 2 shaman
5 troll, 20 goblin
50 goblin, 20 wolf, 1 necro
46 bat, 24 goblin
18 boarrider, 20 orc
24 armored, 14 orc, 1 necro
70 wolf, 14 boarrider
6 troll, 24 orc, 2 shaman
80 goblin, 2 necro
60 bat, 40 wolf
1 hobgoblin, 30 orc, 24 armored
8 troll, 40 goblin, 1 necro
40 wolf, 90 goblin, 34 orc, 16 armored, 4 troll, 2 shaman, 2 necro`;

// 12. Ravenscar: the ravens' ridge. The sky thickens a flight at a time.
W.ravenscar = `
16 bat
14 orc, 10 goblin
30 goblin, 10 bat
10 armored, 10 goblin
30 bat
24 wolf, 14 goblin
3 troll, 14 bat
22 orc, 8 armored
40 bat, 14 wolf
14 boarrider, 16 goblin
50 goblin, 1 necro
50 bat, 1 shaman
20 armored, 16 orc
5 troll, 20 bat
44 wolf, 30 bat
1 hobgoblin, 30 orc, 20 goblin
70 bat
20 boarrider, 24 wolf
26 armored, 30 bat, 2 shaman
7 troll, 24 orc
70 goblin, 50 bat
60 wolf, 30 bat, 14 boarrider
1 hobgoblin, 30 armored, 30 goblin
110 bat, 20 orc
80 bat, 40 wolf, 60 goblin, 30 orc, 20 armored, 6 troll, 2 shaman`;

// 13. Blackbriar: the wood they came out of. Goblins without end, and trolls you hear first.
W.blackbriar = `
34 goblin
16 orc, 10 goblin
3 troll
40 goblin, 10 wolf
12 armored, 12 orc
30 bat, 20 goblin
60 goblin
4 troll, 1 shaman
1 hobgoblin, 40 goblin
16 boarrider, 16 wolf
24 orc, 14 armored, 1 shaman
70 goblin, 1 necro
6 troll, 20 goblin
50 bat, 30 wolf
1 hobgoblin, 30 orc, 30 goblin
26 armored, 2 shaman
90 goblin, 14 orc
8 troll, 14 armored
70 wolf, 20 boarrider
2 hobgoblin, 70 goblin, 1 necro
66 bat, 50 goblin
40 orc, 26 armored, 3 shaman
110 goblin, 1 hobgoblin
11 troll, 24 orc, 2 shaman
130 goblin, 40 wolf, 30 orc, 20 armored, 9 troll, 3 shaman, 1 necro`;

// 14. Cinderholt: the whole horde takes its turn. Riders first; everything at the end.
W.cinderholt = `
6 boarrider, 12 goblin
18 orc
40 goblin, 10 wolf
14 armored, 1 shaman
12 boarrider, 14 wolf
4 troll, 16 goblin
40 bat, 20 goblin
1 hobgoblin, 24 orc, 20 goblin
50 wolf
16 armored, 20 orc, 1 shaman
60 goblin, 1 necro
20 boarrider, 20 goblin
6 troll, 14 armored
60 bat, 30 wolf
1 hobgoblin, 60 goblin, 14 orc
40 orc, 2 shaman, 1 necro
26 boarrider, 30 wolf
30 armored, 24 goblin, 1 shaman
90 wolf, 20 bat
8 troll, 30 orc, 2 shaman
100 goblin, 2 necro
80 bat, 16 boarrider
2 hobgoblin, 40 orc, 30 armored
28 boarrider, 60 wolf, 6 troll
70 wolf, 100 goblin, 36 orc, 24 armored, 20 boarrider, 7 troll, 40 bat, 1 hobgoblin, 3 shaman, 2 necro`;

// 15. The Goblin Warrens: thirty waves at the mouth of the burrow. The dead rise, and the dragon is home.
W.gw5 = `
30 goblin
16 orc, 10 goblin
30 wolf, 10 bat
30 goblin, 1 necro
14 armored, 10 orc
4 troll, 14 goblin
14 boarrider, 20 goblin
40 bat, 14 wolf
1 hobgoblin, 40 goblin
24 orc, 14 armored, 1 shaman
50 goblin, 20 wolf, 1 necro
6 troll, 2 shaman
60 wolf, 14 boarrider
60 bat, 30 goblin
30 orc, 16 armored, 1 necro
2 hobgoblin, 60 goblin
26 boarrider, 24 orc
8 troll, 20 armored, 1 shaman
100 goblin, 2 necro
80 wolf, 30 bat
40 orc, 26 armored, 2 shaman
90 bat, 40 goblin
9 troll, 60 goblin, 1 necro
2 hobgoblin, 44 orc, 24 armored
30 boarrider, 80 wolf
120 goblin, 2 necro, 2 shaman
12 troll, 30 armored, 2 shaman
100 bat, 70 wolf, 20 boarrider
2 hobgoblin, 100 goblin, 44 orc, 24 armored, 2 necro
60 wolf, 110 goblin, 40 orc, 26 armored, 8 troll, 40 bat, 1 hobgoblin, 3 shaman, 2 necro`;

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
