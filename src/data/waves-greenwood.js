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
12 goblin
10 goblin | 10 goblin
14 goblin > 6 wolf
20 wolf
34 goblin
28 goblin > 16 wolf
24 orc
14 orc > 46 goblin
56 goblin | 46 goblin
46 wolf | 52 wolf
58 orc
36 orc > 38 wolf
48 orc, 48 goblin
124 goblin
48 orc > 76 goblin
72 goblin > 56 wolf
110 orc
58 orc > 74 goblin
46 orc > 88 goblin | 48 wolf`;

// 2. Thornbrook Ford: the sky. Bats a few at a time, wolves ahead of the foot.
W.gw2 = `
9 goblin
8 goblin > 3 wolf
11 bat
12 goblin > 4 bat
11 orc
18 wolf
22 bat
10 orc > 16 goblin
26 wolf | 16 bat
50 goblin
22 orc > 12 bat
32 wolf | 36 wolf
38 goblin > 38 bat
50 orc
58 goblin > 30 wolf
76 bat | 62 bat
34 orc > 42 wolf
102 goblin > 24 bat
52 orc > 36 bat
44 orc > 76 goblin | 48 wolf, 44 bat`;

// 3. Gullwick Sands: things that run. Wolf packs, and the first boar riders.
W.gullwick = `
10 goblin
9 wolf
4 orc > 7 goblin
14 wolf
3 boarrider
20 goblin > 6 wolf
18 orc
8 boarrider, 28 goblin
28 wolf | 28 wolf
42 goblin > 28 bat
32 orc > 18 wolf
18 boarrider
66 wolf
30 orc > 42 goblin
20 boarrider, 58 wolf
50 bat > 66 wolf
102 goblin > 11 boarrider
64 orc > 54 wolf
46 boarrider, 94 goblin
42 orc > 68 goblin > 24 boarrider | 110 wolf`;

// 4. Millrace: iron. Armour that arrows bounce off, a few suits at a time.
W.millrace = `
11 goblin
9 orc
2 armored > 16 goblin
22 goblin > 12 wolf
6 armored
20 orc > 24 goblin
14 bat, 12 wolf
10 armored > 38 goblin
10 boarrider, 44 goblin
38 wolf | 40 wolf
26 armored
18 orc > 12 bat
172 goblin
26 armored > 52 orc
22 boarrider, 64 wolf
30 bat, 42 goblin
48 armored > 80 goblin
90 orc > 106 wolf
34 armored > 32 boarrider
32 armored > 60 orc | 118 goblin > 66 wolf`;

// 5. Foxmere: the chant. Shamans mending the warband while it walks its circle.
W.foxmere = `
10 goblin, 4 wolf
8 orc
24 goblin
11 orc + 1 shaman
5 armored > 9 orc
36 wolf
26 orc + 1 shaman > 20 goblin
20 goblin > 20 bat
11 boarrider, 34 goblin
18 armored + 1 shaman
134 goblin
48 orc + 2 shaman > 38 wolf
36 bat > 40 wolf
26 armored > 24 orc
22 boarrider, 62 goblin
78 orc + 4 shaman
20 armored + 1 shaman > 168 goblin
32 bat > 106 wolf
26 armored + 3 shaman > 40 orc
24 armored + 4 shaman > 48 orc | 16 boarrider, 104 goblin`;

// 6. Oakmere Hollow: the dead get up. One necromancer, then the night the wood empties.
W.gw3 = `
16 goblin
9 orc > 7 wolf
14 wolf, 10 bat
6 armored > 18 goblin
24 orc
42 goblin, 1 necro
9 boarrider, 24 wolf
18 armored + 2 shaman
104 goblin > 14 bat
20 armored > 58 orc
62 wolf | 32 bat > 62 wolf
212 goblin, 1 necro
28 boarrider, 62 goblin
38 armored + 4 shaman
74 goblin > 50 bat
136 orc > 92 wolf
194 goblin, 1 necro | 40 orc
190 wolf, 28 boarrider
40 armored + 4 shaman > 48 orc
24 armored + 4 shaman > 52 orc | 174 goblin, 2 necro | 78 wolf`;

// 7. Bramblewick: the first trolls, one in the lane at a time, then all of the farm at once.
W.bramblewick = `
6 orc
14 goblin > 5 wolf
1 troll
5 armored > 14 goblin
11 bat > 14 wolf
18 orc + 1 shaman
3 troll > 38 goblin
11 boarrider
100 goblin, 1 necro
16 armored > 18 orc
86 wolf
5 troll + 1 shaman > 34 orc
56 goblin > 30 bat
20 armored + 3 shaman > 50 orc
22 boarrider, 82 wolf
10 troll + 3 shaman > 204 goblin
206 goblin, 1 necro | 48 orc
36 bat > 58 wolf
11 troll + 5 shaman > 44 armored
8 troll + 3 shaman > 32 armored | 26 boarrider, 232 goblin, 1 necro | 64 orc`;

// 8. The Barrowfields: trolls out of the mounds, their healers walking with them. The Troll Warlord last.
W.gw4 = `
11 orc > 14 goblin
36 goblin > 14 wolf
8 armored > 14 orc
3 troll
14 bat > 52 wolf
50 orc + 2 shaman
4 troll > 98 goblin
40 armored
26 boarrider, 86 goblin
10 troll + 6 shaman
198 goblin | 32 orc
50 bat > 58 wolf
32 armored + 6 shaman > 94 orc
12 troll > 118 goblin
172 goblin, 1 necro | 78 wolf
52 boarrider, 52 orc
18 troll + 6 shaman > 36 armored
112 wolf | 32 bat > 112 wolf
70 armored > 78 orc
20 troll + 6 shaman > 192 goblin
92 goblin > 54 bat
248 goblin, 1 necro | 30 boarrider
48 armored + 7 shaman > 96 orc
26 troll + 10 shaman > 60 orc
7 troll + 4 shaman > 52 orc | 236 goblin > 96 wolf`;

// 9. Wolfrun Ford: the warchief. His horn brings goblins; the wolves run before him.
W.wolfrun = `
9 orc
18 wolf
16 goblin > 5 bat
6 armored > 9 orc
2 troll > 22 wolf
32 goblin + 1 hobgoblin
52 wolf
9 armored + 1 shaman > 26 orc
12 boarrider, 28 wolf
96 goblin > 14 bat
6 troll > 50 orc
84 goblin + 1 hobgoblin > 62 wolf
46 armored + 2 shaman
34 bat > 44 wolf
194 goblin, 1 necro | 78 orc
30 boarrider, 88 wolf
12 troll + 5 shaman > 38 armored
94 orc > 130 goblin + 1 hobgoblin
144 wolf | 144 wolf
66 goblin > 36 bat
46 armored + 3 shaman > 52 orc
20 troll > 238 wolf
274 goblin, 1 necro | 30 boarrider
40 armored > 98 orc | 170 goblin + 2 hobgoblin
8 troll + 3 shaman > 50 orc | 170 goblin + 1 hobgoblin > 192 wolf`;

// 10. Thistlecrag: heavy feet on the switchbacks. Trolls and plate, few and slow.
W.thistlecrag = `
8 orc > 8 goblin
6 armored
2 troll
40 goblin > 12 wolf
6 armored > 22 orc
24 goblin > 16 bat
5 troll + 1 shaman
20 armored > 20 orc
14 boarrider, 42 wolf
7 troll > 102 goblin
78 orc + 2 shaman
26 armored > 212 goblin
36 bat > 40 wolf
12 troll > 42 armored
92 orc > 142 goblin + 1 hobgoblin
44 boarrider, 106 goblin
20 troll + 6 shaman > 46 orc
86 armored > 68 orc
230 goblin, 1 necro | 80 wolf
22 troll + 3 shaman > 92 orc
32 bat > 54 wolf
52 armored > 98 goblin + 1 hobgoblin
102 orc + 3 shaman > 34 boarrider
22 troll + 4 shaman > 42 armored
12 troll + 5 shaman > 44 armored | 64 orc > 232 goblin | 98 wolf`;

// 11. The Kingstones: necromancers at the old stones. What falls comes round again.
W.kingstones = `
30 goblin
18 orc > 14 wolf
40 goblin, 1 necro
18 armored > 18 orc
28 bat > 36 wolf
8 troll > 72 goblin
168 goblin, 1 necro
24 armored + 2 shaman > 66 orc
34 boarrider, 70 goblin
34 bat > 170 wolf
122 orc, 1 necro
240 goblin + 1 hobgoblin
62 armored + 6 shaman
18 troll > 128 goblin
226 goblin, 1 necro | 84 wolf
80 goblin > 68 bat
60 boarrider, 76 orc
84 armored, 1 necro | 58 orc
140 wolf | 140 wolf, 42 boarrider
20 troll + 6 shaman > 96 orc
338 goblin, 2 necro
52 bat > 66 wolf
74 armored > 106 orc | 88 goblin + 1 hobgoblin
240 goblin, 1 necro | 26 troll
6 troll + 4 shaman > 30 armored | 264 goblin, 2 necro | 66 orc > 114 wolf`;

// 12. Ravenscar: the ravens' ridge. The sky thickens a flight at a time.
W.ravenscar = `
10 bat
9 orc > 10 goblin
24 goblin > 5 bat
8 armored > 16 goblin
22 bat
32 goblin > 44 wolf
4 troll > 20 bat
11 armored > 38 orc
50 wolf | 48 bat
24 boarrider, 64 goblin
264 goblin, 1 necro
66 goblin > 64 bat
32 armored > 52 orc
12 troll > 50 bat
54 bat > 158 wolf
90 orc > 130 goblin + 1 hobgoblin
48 bat | 54 bat
56 boarrider, 120 wolf
42 armored + 2 shaman > 48 bat
24 troll > 116 orc
194 goblin > 54 bat
48 bat > 200 wolf | 24 boarrider
54 armored > 144 goblin + 1 hobgoblin
46 orc > 58 bat
6 troll + 2 shaman > 24 armored | 40 orc > 182 goblin | 68 bat > 106 wolf`;

// 13. Blackbriar: the wood they came out of. Goblins without end, and trolls you hear first.
W.blackbriar = `
42 goblin
20 orc > 16 goblin
3 troll
74 goblin > 16 wolf
12 armored > 18 orc
32 goblin > 20 bat
172 goblin
6 troll + 1 shaman
146 goblin + 1 hobgoblin
32 boarrider, 62 wolf
28 armored + 2 shaman > 62 orc
262 goblin, 1 necro
11 troll > 116 goblin
26 bat > 50 wolf
80 orc > 160 goblin + 1 hobgoblin
56 armored + 4 shaman
178 goblin | 178 goblin
16 troll > 38 armored
126 wolf | 112 wolf, 44 boarrider
320 goblin + 2 hobgoblin, 1 necro
88 goblin > 32 bat
52 armored + 5 shaman > 98 orc
390 goblin + 1 hobgoblin
24 troll + 4 shaman > 68 orc
11 troll + 4 shaman > 28 armored | 348 goblin, 1 necro | 52 orc > 98 wolf`;

// 14. Cinderholt: the whole horde takes its turn. Riders first; everything at the end.
W.cinderholt = `
4 boarrider, 11 goblin
20 orc
82 goblin > 20 wolf
14 armored + 1 shaman
22 boarrider, 56 wolf
5 troll > 62 goblin
26 goblin > 14 bat
66 orc > 110 goblin + 1 hobgoblin
290 wolf
50 armored + 3 shaman > 78 orc
346 goblin, 1 necro
82 boarrider, 192 goblin
22 troll > 64 armored
26 bat > 52 wolf
50 orc > 320 goblin + 1 hobgoblin
204 orc + 8 shaman, 1 necro
112 boarrider, 224 wolf
98 armored + 3 shaman > 190 goblin
26 bat > 236 wolf
26 troll + 7 shaman > 132 orc
402 goblin, 2 necro
30 bat > 64 wolf, 7 boarrider
62 armored > 104 orc | 248 goblin + 2 hobgoblin
16 troll > 78 boarrider | 312 wolf
5 troll + 2 shaman > 20 armored | 20 boarrider, 226 goblin + 1 hobgoblin, 2 necro | 36 orc > 28 bat > 104 wolf`;

// 15. The Goblin Warrens: thirty waves at the mouth of the burrow. The dead rise, and the dragon is home.
W.gw5 = `
48 goblin
24 orc > 20 goblin
9 bat > 40 wolf
90 goblin, 1 necro
28 armored > 28 orc
9 troll > 74 goblin
42 boarrider, 138 goblin
38 bat > 44 wolf
344 goblin + 1 hobgoblin
52 armored + 3 shaman > 112 orc
260 goblin, 1 necro | 94 wolf
26 troll + 8 shaman
162 wolf | 162 wolf, 40 boarrider
76 goblin > 42 bat
78 armored > 172 orc, 1 necro
378 goblin + 2 hobgoblin
140 boarrider, 146 orc
38 troll + 6 shaman > 116 armored
394 goblin, 2 necro
48 bat > 268 wolf
92 armored + 6 shaman > 166 orc
112 goblin > 50 bat
26 troll > 388 goblin, 1 necro
82 armored > 174 orc | 162 goblin + 2 hobgoblin
76 boarrider, 350 wolf
214 goblin, 1 necro | 214 goblin, 1 necro
24 troll + 4 shaman > 70 armored
42 bat > 80 wolf | 14 boarrider
304 goblin + 2 hobgoblin, 2 necro | 42 armored > 94 orc
4 troll + 2 shaman > 18 armored | 150 goblin + 1 hobgoblin, 2 necro | 32 orc > 18 bat > 72 wolf`;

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
