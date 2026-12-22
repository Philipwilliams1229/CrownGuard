// ============ THE GREENWOOD'S WAVES, WRITTEN BY HAND ============
// (owner, 2026-12-22: "get away from ... the random waves", waves "more tailored to how far along the player would
// actually be"; then "real hordes", and foes that "leave together" so they make sense.) One list a level, one line a
// wave. The heads are the REAL heads (no swell, no push: what is written is what comes); gaps follow from them (gapOf;
// "12 orc @400" sets one by hand, in ms). HOW THEY MARCH is written too (`marchOut`, waves.js):
//   A , B   B follows on behind A. A raiser (necromancer) comes at A's very tail, so there are dead to raise: put him
//           behind chaff that dies on the way, never first.
//   A + B   B walks spread INSIDE A's column: shamans in a company that lives long enough to be mended (trolls,
//           ironclads, orcs; never loose goblins), a warchief in the goblins his banner speeds and armours.
//   A > B   B leaves later but FASTER, and overtakes A half way down the road, so both hit the line at once: slow
//           bodies in front draw the towers' fire while goblins, wolves or bats run through. B must be the faster:
//           troll 40, necro 44, armored 47, shaman 60, orc 62, hobgoblin 64, goblin 82-94, boarrider 108, bat 135, wolf 145.
//   A | B   a lull (LULL ms), then B: the second blow, when the player thinks the wave is over.
// A boar charge goes in FRONT of its goblins ("20 boarrider, 60 goblin"): it flattens the first knight, they run over him.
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
10 goblin | 10 goblin
14 goblin > 6 wolf
22 wolf
40 goblin
34 goblin > 20 wolf
22 orc
14 orc > 46 goblin
36 goblin | 30 goblin
30 wolf | 34 wolf
46 orc
24 orc > 24 wolf
34 orc, 34 goblin
74 goblin
26 orc > 40 goblin
44 goblin > 34 wolf
56 orc
36 orc > 44 goblin
30 orc > 56 goblin | 30 wolf`;

// 2. Thornbrook Ford: the sky. Bats a few at a time, wolves ahead of the foot.
W.gw2 = `
12 goblin
10 goblin > 4 wolf
11 bat
14 goblin > 5 bat
12 orc
18 wolf
24 bat
12 orc > 18 goblin
30 wolf | 22 bat
58 goblin
28 orc > 16 bat
26 wolf | 28 wolf
36 goblin > 40 bat
54 orc
56 goblin > 30 wolf
44 bat | 36 bat
40 orc > 46 wolf
80 goblin > 20 bat
50 orc > 38 bat
28 orc > 46 goblin | 30 wolf, 30 bat`;

// 3. Gullwick Sands: things that run. Wolf packs, and the first boar riders.
W.gullwick = `
12 goblin
10 wolf
5 orc > 8 goblin
14 wolf
4 boarrider
24 goblin > 8 wolf
18 orc
9 boarrider, 30 goblin
26 wolf | 26 wolf
46 goblin > 34 bat
38 orc > 20 wolf
18 boarrider
80 wolf
34 orc > 44 goblin
22 boarrider, 60 wolf
42 bat > 52 wolf
100 goblin > 12 boarrider
58 orc > 46 wolf
38 boarrider, 72 goblin
28 orc > 44 goblin > 16 boarrider | 72 wolf`;

// 4. Millrace: iron. Armour that arrows bounce off, a few suits at a time.
W.millrace = `
14 goblin
11 orc
3 armored > 18 goblin
24 goblin > 14 wolf
8 armored
24 orc > 24 goblin
11 bat, 8 wolf
12 armored > 38 goblin
10 boarrider, 36 goblin
34 wolf | 36 wolf
22 armored
20 orc > 14 bat
116 goblin
18 armored > 34 orc
22 boarrider, 52 wolf
22 bat, 24 goblin
30 armored > 40 goblin
58 orc > 62 wolf
24 armored > 22 boarrider
24 armored > 40 orc | 70 goblin > 40 wolf`;

// 5. Foxmere: the chant. Shamans mending the warband while it walks its circle.
W.foxmere = `
10 goblin, 4 wolf
8 orc
20 goblin
10 orc + 1 shaman
5 armored > 8 orc
28 wolf
22 orc + 1 shaman > 14 goblin
14 goblin > 18 bat
10 boarrider, 24 goblin
16 armored + 1 shaman
96 goblin
40 orc + 2 shaman > 28 wolf
34 bat > 30 wolf
24 armored > 20 orc
20 boarrider, 44 goblin
64 orc + 4 shaman
18 armored + 1 shaman > 120 goblin
30 bat > 78 wolf
24 armored + 3 shaman > 32 orc
22 armored + 4 shaman > 40 orc | 14 boarrider, 74 goblin`;

// 6. Oakmere Hollow: the dead get up. One necromancer, then the night the wood empties.
W.gw3 = `
18 goblin
11 orc > 9 wolf
16 wolf, 12 bat
7 armored > 18 goblin
24 orc
36 goblin, 1 necro
10 boarrider, 24 wolf
18 armored + 2 shaman
90 goblin > 14 bat
16 armored > 46 orc
40 wolf | 24 bat > 40 wolf
104 goblin, 1 necro
24 boarrider, 44 goblin
32 armored + 4 shaman
70 goblin > 56 bat
70 orc > 44 wolf
150 goblin, 1 necro | 34 orc
120 wolf, 20 boarrider
42 armored + 4 shaman > 46 orc
18 armored + 3 shaman > 36 orc | 110 goblin, 2 necro | 50 wolf`;

// 7. Bramblewick: the first trolls, one in the lane at a time, then all of the farm at once.
W.bramblewick = `
8 orc
16 goblin > 6 wolf
1 troll
6 armored > 12 goblin
14 bat > 14 wolf
18 orc + 1 shaman
3 troll > 26 goblin
12 boarrider
70 goblin, 1 necro
18 armored > 16 orc
70 wolf
5 troll + 1 shaman > 24 orc
44 goblin > 36 bat
20 armored + 3 shaman > 42 orc
22 boarrider, 60 wolf
7 troll + 2 shaman > 84 goblin
130 goblin, 1 necro | 36 orc
36 bat > 40 wolf
9 troll + 4 shaman > 30 armored
8 troll + 3 shaman > 26 armored | 20 boarrider, 130 goblin, 1 necro | 44 orc`;

// 8. The Barrowfields: trolls out of the mounds, their healers walking with them. The Troll Warlord last.
W.gw4 = `
11 orc > 14 goblin
34 goblin > 14 wolf
8 armored > 14 orc
3 troll
14 bat > 50 wolf
44 orc + 2 shaman
4 troll > 80 goblin
34 armored
24 boarrider, 70 goblin
8 troll + 5 shaman
150 goblin | 26 orc
44 bat > 46 wolf
26 armored + 5 shaman > 74 orc
10 troll > 80 goblin
130 goblin, 1 necro | 60 wolf
42 boarrider, 40 orc
14 troll + 5 shaman > 28 armored
80 wolf | 26 bat > 80 wolf
56 armored > 60 orc
16 troll + 5 shaman > 130 goblin
66 goblin > 44 bat
190 goblin, 1 necro | 26 boarrider
38 armored + 6 shaman > 74 orc
20 troll + 8 shaman > 44 orc
6 troll + 3 shaman > 40 orc | 170 goblin > 70 wolf`;

// 9. Wolfrun Ford: the warchief. His horn brings goblins; the wolves run before him.
W.wolfrun = `
10 orc
20 wolf
20 goblin > 6 bat
7 armored > 10 orc
3 troll > 24 wolf
26 goblin + 1 hobgoblin
58 wolf
10 armored + 1 shaman > 28 orc
14 boarrider, 28 wolf
100 goblin > 18 bat
6 troll > 40 orc
66 goblin + 1 hobgoblin > 50 wolf
36 armored + 2 shaman
32 bat > 36 wolf
100 goblin, 1 necro | 44 orc
28 boarrider, 72 wolf
12 troll + 5 shaman > 34 armored
76 orc > 96 goblin + 1 hobgoblin
100 wolf | 100 wolf
50 goblin > 32 bat
38 armored + 3 shaman > 40 orc
14 troll > 130 wolf
200 goblin, 1 necro | 26 boarrider
30 armored > 70 orc | 110 goblin + 2 hobgoblin
8 troll + 3 shaman > 42 orc | 130 goblin + 1 hobgoblin > 150 wolf`;

// 10. Thistlecrag: heavy feet on the switchbacks. Trolls and plate, few and slow.
W.thistlecrag = `
10 orc > 10 goblin
7 armored
2 troll
44 goblin > 14 wolf
7 armored > 24 orc
24 goblin > 20 bat
4 troll + 1 shaman
20 armored > 18 orc
16 boarrider, 40 wolf
7 troll > 70 goblin
58 orc + 2 shaman
22 armored > 140 goblin
34 bat > 30 wolf
10 troll > 30 armored
56 orc > 76 goblin + 1 hobgoblin
36 boarrider, 70 goblin
12 troll + 4 shaman > 24 orc
56 armored > 40 orc
170 goblin, 1 necro | 60 wolf
14 troll + 2 shaman > 50 orc
30 bat > 40 wolf
52 armored > 80 goblin + 1 hobgoblin
74 orc + 3 shaman > 26 boarrider
20 troll + 4 shaman > 36 armored
12 troll + 5 shaman > 38 armored | 50 orc > 160 goblin | 70 wolf`;

// 11. The Kingstones: necromancers at the old stones. What falls comes round again.
W.kingstones = `
34 goblin
18 orc > 14 wolf
36 goblin, 1 necro
16 armored > 16 orc
26 bat > 30 wolf
7 troll > 50 goblin
120 goblin, 1 necro
20 armored + 2 shaman > 52 orc
28 boarrider, 50 goblin
28 bat > 120 wolf
84 orc, 1 necro
150 goblin + 1 hobgoblin
46 armored + 5 shaman
14 troll > 80 goblin
160 goblin, 1 necro | 60 wolf
50 goblin > 50 bat
44 boarrider, 54 orc
62 armored, 1 necro | 40 orc
90 wolf | 90 wolf, 30 boarrider
16 troll + 5 shaman > 66 orc
260 goblin, 2 necro
56 bat > 60 wolf
60 armored > 80 orc | 60 goblin + 1 hobgoblin
150 goblin, 1 necro | 20 troll
5 troll + 3 shaman > 24 armored | 180 goblin, 2 necro | 50 orc > 80 wolf`;

// 12. Ravenscar: the ravens' ridge. The sky thickens a flight at a time.
W.ravenscar = `
12 bat
10 orc > 10 goblin
24 goblin > 6 bat
9 armored > 14 goblin
22 bat
28 goblin > 40 wolf
4 troll > 18 bat
11 armored > 34 orc
30 wolf | 40 bat
20 boarrider, 40 goblin
130 goblin, 1 necro
40 goblin > 56 bat
22 armored > 30 orc
10 troll > 38 bat
42 bat > 90 wolf
50 orc > 60 goblin + 1 hobgoblin
30 bat | 34 bat
42 boarrider, 70 wolf
32 armored + 2 shaman > 38 bat
18 troll > 66 orc
110 goblin > 44 bat
36 bat > 110 wolf | 18 boarrider
46 armored > 90 goblin + 1 hobgoblin
40 orc > 60 bat
5 troll + 2 shaman > 18 armored | 26 orc > 100 goblin | 54 bat > 60 wolf`;

// 13. Blackbriar: the wood they came out of. Goblins without end, and trolls you hear first.
W.blackbriar = `
40 goblin
18 orc > 14 goblin
3 troll
60 goblin > 14 wolf
12 armored > 16 orc
24 goblin > 18 bat
120 goblin
6 troll + 1 shaman
100 goblin + 1 hobgoblin
28 boarrider, 44 wolf
26 armored + 2 shaman > 50 orc
180 goblin, 1 necro
11 troll > 80 goblin
24 bat > 36 wolf
64 orc > 110 goblin + 1 hobgoblin
50 armored + 4 shaman
130 goblin | 130 goblin
16 troll > 34 armored
90 wolf | 80 wolf, 38 boarrider
220 goblin + 2 hobgoblin, 1 necro
60 goblin > 30 bat
46 armored + 5 shaman > 78 orc
320 goblin + 1 hobgoblin
24 troll + 4 shaman > 54 orc
11 troll + 4 shaman > 26 armored | 240 goblin, 1 necro | 42 orc > 70 wolf`;

// 14. Cinderholt: the whole horde takes its turn. Riders first; everything at the end.
W.cinderholt = `
5 boarrider, 14 goblin
20 orc
70 goblin > 18 wolf
14 armored + 1 shaman
14 boarrider, 30 wolf
4 troll > 34 goblin
24 goblin > 18 bat
38 orc > 54 goblin + 1 hobgoblin
120 wolf
30 armored + 2 shaman > 42 orc
180 goblin, 1 necro
38 boarrider, 70 goblin
12 troll > 30 armored
26 bat > 40 wolf
34 orc > 190 goblin + 1 hobgoblin
86 orc + 4 shaman, 1 necro
52 boarrider, 84 wolf
60 armored + 2 shaman > 90 goblin
20 bat > 140 wolf
16 troll + 4 shaman > 64 orc
290 goblin, 2 necro
36 bat > 60 wolf, 8 boarrider
42 armored > 64 orc | 130 goblin + 2 hobgoblin
9 troll > 40 boarrider | 130 wolf
5 troll + 2 shaman > 20 armored | 20 boarrider, 170 goblin + 1 hobgoblin, 2 necro | 32 orc > 28 bat > 80 wolf`;

// 15. The Goblin Warrens: thirty waves at the mouth of the burrow. The dead rise, and the dragon is home.
W.gw5 = `
40 goblin
20 orc > 16 goblin
8 bat > 34 wolf
64 goblin, 1 necro
22 armored > 20 orc
7 troll > 44 goblin
30 boarrider, 80 goblin
32 bat > 30 wolf
180 goblin + 1 hobgoblin
32 armored + 2 shaman > 62 orc
220 goblin, 1 necro | 80 wolf
16 troll + 5 shaman
120 wolf | 120 wolf, 36 boarrider
50 goblin > 34 bat
42 armored > 84 orc, 1 necro
260 goblin + 2 hobgoblin
68 boarrider, 66 orc
20 troll + 3 shaman > 56 armored
330 goblin, 2 necro
28 bat > 130 wolf
68 armored + 5 shaman > 112 orc
70 goblin > 40 bat
24 troll > 260 goblin, 1 necro
62 armored > 122 orc | 100 goblin + 2 hobgoblin
62 boarrider, 240 wolf
180 goblin, 1 necro | 180 goblin, 1 necro
22 troll + 4 shaman > 58 armored
44 bat > 70 wolf | 14 boarrider
160 goblin + 2 hobgoblin, 2 necro | 28 armored > 56 orc
5 troll + 2 shaman > 22 armored | 140 goblin + 1 hobgoblin, 2 necro | 34 orc > 22 bat > 70 wolf`;

// ms between heads: a small group keeps its stride, a crowd packs in (never a solid wall)
const STRIDE = { goblin: 480, wolf: 420, bat: 400, orc: 720, boarrider: 850, armored: 850, troll: 1900, shaman: 4200, hobgoblin: 5000, necro: 5000 };
export const gapOf = (type, n) => Math.max(100, Math.round((STRIDE[type] || 600) * Math.min(1, (10 / n) ** 0.6)));
// A crowd pays less a head, so the purse grows far slower than the horde: a line whose bounties add up to B pays B
// while it is small and about 11 x B^0.55 past that (B 300 -> 250, 1000 -> 490, 2000 -> 720).
const payOf = (heads) => { const B = heads.reduce((s, [t, n]) => s + n * (ENEMIES[t]?.bounty || 0), 0); return B > 0 ? Math.min(1, 11 * B ** -0.45) : 1; };

// "8 troll + 2 shaman > 60 goblin, 1 necro" -> [{ n: 8, t: "troll", how: null }, { n: 2, t: "shaman", how: "+" }, ...]
export const partsOf = (line) => line.split(/([,+>|])/).reduce((out, s, i, all) => {
  if (i % 2) return out;
  const m = /^\s*(\d+)\s+(\w+)(?:\s*@(\d+))?\s*$/.exec(s);
  if (!m || !ENEMIES[m[2]]) throw new Error(`waves: can't read "${s}" in "${line}"`);
  return [...out, { n: +m[1], t: m[2], gap: m[3] ? +m[3] : null, how: i ? all[i - 1] : null }];
}, []);
export const lineOf = (parts) => parts.map((p) => `${p.how === "," ? "," : p.how ? ` ${p.how}` : ""}${p.how ? " " : ""}${p.n} ${p.t}${p.gap ? ` @${p.gap}` : ""}`).join("");
// ...and as a wave: [["troll", 8, gap, pay], ...], each group's `how` beside it for marchOut (waves.js)
export const readWave = (line) => {
  const parts = partsOf(line), pay = payOf(parts.map((p) => [p.t, p.n]));
  return parts.map((p) => Object.assign([p.t, p.n, p.gap ?? gapOf(p.t, p.n), pay], { how: p.how || "," }));
};
export const readWaves = (text) => text.trim().split("\n").map(readWave);
export const GREENWOOD_TEXT = W;
export const GREENWOOD_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
