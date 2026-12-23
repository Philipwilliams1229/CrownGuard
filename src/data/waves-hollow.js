// ============ THE HOLLOWFEN'S WAVES, WRITTEN BY HAND ============
// The chapter of the FLOOD (owner: "this should be the flood of enemies chapter"). The language (`,` `+` `>` `|`) and the
// rules of a good wave are at the top of waves-greenwood.js; these are the Hollow Court's own (2026-12-22):
//   - speeds: amalgam 36, crypt 40, gravecaller 55 (with his company, 13% slower), bonearcher 68, skeleton 70, wight 75,
//     ghast 84, wraith 98, ghoul 138. So nearly everything can be overtaken by ghouls, and ghasts by wraiths.
//   - each foe is taught once: Risen and Ghouls (1), Barrow Archer (2), Wraith (3), Gravecaller (4), Crypt Warden (5), Plague
//     Ghast (6), Grave Amalgam (7), the Head Necromancer (8), Barrow Wight (10).
//   - BELLS go INSIDE a flood (`90 skeleton + 1 gravecaller`): the halls spend themselves on what walks in front of him, the
//     more so since he tolls up ten more. Never two callers close together before the Cairnfields.
//   - ARCHERS go inside bones or behind sarcophagus lids (`8 crypt + 14 bonearcher`), never in front.
//   - `ghast > wraith`: the ghasts burst over the knights just as the wraiths come up, and a knight the rot has half killed
//     is one the wraiths finish, and he rises as another. The cruellest pair they have: late levels only.
//   - WRAITHS and WIGHTS never bunch (minGap: 1.5 s and 4 s between heads, wave-lines.js), never in a level's first waves
//     (a Paladin hall or good magic must be up), and never the whole wave on their own.
//   - THE BLOOD MOON (weather-plan.js) rises at wave 13 of the twenty-wave levels, 14 of the twenty-five; from then on Risen
//     felled by steel get up again and all the dead mend. So the great floods of bones and the slow heavy bodies stand
//     AFTER it, and the ghoul waves (which gain least by it) before it or as its breathers.
//   - the last wave is the hardest, and brings what the level was about.
// Sizes were set by playing them (scripts/player/tune.mjs --chapter hollow), then by hand.
import { readWaves } from "./wave-lines.js";

const W = {};

// 1. The Grave Road: the flood itself. Bones that walk, ghouls that run, and nothing else.
W.hl1 = `
18 skeleton
28 skeleton
28 skeleton > 7 ghoul
62 skeleton
32 ghoul
46 skeleton | 46 skeleton
92 skeleton > 26 ghoul
150 skeleton
40 ghoul | 46 ghoul
110 skeleton > 52 ghoul
130 skeleton | 110 skeleton
114 ghoul
218 skeleton > 34 ghoul
298 skeleton
92 ghoul | 144 skeleton
188 skeleton > 96 ghoul
194 skeleton | 188 skeleton
204 ghoul
354 skeleton
218 skeleton > 102 ghoul | 188 skeleton > 82 ghoul`;

// 2. Saltgrave Strand: bows behind the bones. The first blood moon.
W.saltgrave = `
20 skeleton
16 ghoul
20 skeleton + 3 bonearcher
54 skeleton
34 skeleton > 20 ghoul
56 skeleton + 7 bonearcher
44 ghoul | 34 ghoul
130 skeleton
88 skeleton + 16 bonearcher
90 skeleton > 56 ghoul
110 ghoul
140 skeleton + 20 bonearcher
188 skeleton
116 skeleton + 18 bonearcher > 58 ghoul
150 ghoul
160 skeleton | 144 skeleton
174 skeleton + 34 bonearcher
130 skeleton > 116 ghoul
304 skeleton + 16 bonearcher
204 skeleton + 34 bonearcher > 88 ghoul | 144 skeleton > 58 ghoul`;

// 3. The Sunken Causeway: the wraiths. One, then three, then drifting over a flood.
W.hl2 = `
22 skeleton
18 ghoul
34 skeleton + 4 bonearcher
48 skeleton
1 wraith, 34 skeleton
46 skeleton > 30 ghoul
3 wraith, 44 ghoul
136 skeleton
72 skeleton + 16 bonearcher > 3 wraith
108 ghoul
116 skeleton > 58 ghoul
5 wraith | 102 skeleton
218 skeleton
130 skeleton + 22 bonearcher
5 wraith > 88 ghoul
174 skeleton > 5 wraith
160 ghoul
160 skeleton + 28 bonearcher > 72 ghoul
290 skeleton
188 skeleton + 26 bonearcher > 6 wraith | 144 skeleton > 88 ghoul`;

// 4. Bellmarsh: the first bells. A caller in the thick of the flood, and the flood has a source.
W.bellmarsh = `
20 skeleton
28 skeleton > 9 ghoul
24 skeleton + 1 gravecaller
42 ghoul
58 skeleton + 9 bonearcher
56 skeleton + 1 gravecaller
102 skeleton > 34 ghoul
3 wraith, 82 skeleton
102 skeleton + 1 gravecaller
116 ghoul
88 skeleton + 20 bonearcher > 50 ghoul
130 skeleton + 1 gravecaller > 4 wraith
218 skeleton
116 skeleton + 1 gravecaller | 88 ghoul
116 skeleton + 28 bonearcher
174 ghoul
160 skeleton + 1 gravecaller | 130 skeleton + 1 gravecaller
130 skeleton > 6 wraith | 88 ghoul
304 skeleton + 22 bonearcher
174 skeleton + 1 gravecaller > 72 ghoul | 160 skeleton + 18 bonearcher + 1 gravecaller > 5 wraith`;

// 5. The Stillmere: the lids. Crypt Wardens walking the shore, and what hides behind them.
W.stillmere = `
24 skeleton
20 ghoul
40 skeleton + 5 bonearcher
2 crypt
64 skeleton > 24 ghoul
68 skeleton + 1 gravecaller
4 crypt > 44 skeleton
82 ghoul
4 crypt + 12 bonearcher
130 skeleton > 4 wraith
6 crypt > 72 ghoul
144 skeleton + 1 gravecaller
9 crypt
218 skeleton + 18 bonearcher
7 crypt + 18 bonearcher > 88 skeleton
160 ghoul
174 skeleton + 1 gravecaller > 5 wraith
10 crypt > 144 skeleton
290 skeleton > 72 ghoul
8 crypt + 20 bonearcher > 130 skeleton | 160 skeleton + 1 gravecaller > 102 ghoul`;

// 6. The Lantern Fen: lights that swell and burst. Plague Ghasts, and wraiths among the reeds.
W.lanternfen = `
26 skeleton
22 ghoul
2 ghast, 24 skeleton
54 skeleton + 7 bonearcher
46 skeleton > 5 ghast
68 ghoul
3 wraith, 72 skeleton
88 skeleton + 1 gravecaller
9 ghast | 58 ghoul
5 crypt > 88 skeleton
130 skeleton > 9 ghast
5 wraith > 88 ghoul
204 skeleton + 1 gravecaller
16 ghast | 88 skeleton
130 skeleton + 26 bonearcher > 58 ghoul
8 crypt > 12 ghast
12 ghast > 5 wraith | 130 skeleton
188 ghoul
260 skeleton + 1 gravecaller
174 skeleton > 16 ghast | 144 skeleton + 18 bonearcher + 1 gravecaller > 8 wraith`;

// 7. Abbeymere: the stitched dead. An amalgam is a wall that turns into ghouls.
W.abbeymere = `
30 skeleton
24 ghoul
46 skeleton + 7 bonearcher
1 amalgam
64 skeleton > 5 ghast
2 amalgam > 56 skeleton
102 ghoul
102 skeleton + 1 gravecaller
4 crypt + 16 bonearcher
3 amalgam > 58 ghoul
160 skeleton > 4 wraith
12 ghast | 88 ghoul
232 skeleton
4 amalgam > 102 skeleton + 1 gravecaller
174 ghoul
9 crypt + 20 bonearcher > 88 skeleton
160 skeleton + 1 gravecaller > 12 ghast
5 amalgam > 6 wraith | 116 ghoul
320 skeleton + 18 bonearcher
5 amalgam > 160 skeleton + 1 gravecaller > 88 ghoul | 9 crypt > 144 skeleton`;

// 8. Wightwood: the rot, and the bone priest. Everything taught so far, then the Head Necromancer with his guard.
W.hl3 = `
34 skeleton
28 ghoul
6 ghast, 30 skeleton
62 skeleton + 9 bonearcher
78 skeleton + 1 gravecaller
4 crypt > 56 skeleton
102 ghoul
116 skeleton > 9 ghast
2 amalgam > 72 skeleton
160 skeleton + 1 gravecaller
4 wraith, 116 ghoul
102 skeleton + 26 bonearcher > 58 ghoul
18 ghast | 88 skeleton
232 skeleton + 1 gravecaller
8 crypt > 130 skeleton
218 ghoul
4 amalgam > 14 ghast | 116 skeleton
174 skeleton + 30 bonearcher + 1 gravecaller
14 ghast > 5 wraith | 144 skeleton
304 skeleton
10 crypt + 26 bonearcher > 116 ghoul
130 skeleton > 20 ghast | 130 skeleton > 72 ghoul
5 amalgam > 174 skeleton + 1 gravecaller
260 skeleton + 26 bonearcher > 88 ghoul
6 crypt > 174 skeleton > 14 ghast | 188 skeleton + 18 bonearcher > 88 ghoul`;

// 9. Drownholm: the wardens take the bridges. Slow doors, and the village running out from behind them.
W.drownholm = `
30 skeleton
3 crypt
28 ghoul
56 skeleton + 9 bonearcher
4 crypt > 40 ghoul
82 skeleton + 1 gravecaller
116 ghoul
6 crypt + 12 bonearcher
130 skeleton > 8 ghast
10 crypt
3 wraith | 144 skeleton
9 crypt > 116 ghoul
130 skeleton + 1 gravecaller | 88 skeleton
14 crypt > 116 skeleton
218 ghoul
174 skeleton + 34 bonearcher
12 crypt + 20 bonearcher > 130 ghoul
14 ghast > 5 wraith | 130 skeleton
260 skeleton + 1 gravecaller
4 amalgam > 12 crypt | 130 ghoul
232 skeleton > 116 ghoul
20 crypt + 26 bonearcher
290 ghoul
14 crypt > 218 skeleton + 1 gravecaller
18 crypt + 26 bonearcher > 174 skeleton | 144 skeleton + 1 gravecaller > 160 ghoul`;

// 10. The Barrowdowns: the old kings wake. The first Barrow Wight, alone; then with his household.
W.barrowdowns = `
36 skeleton
28 ghoul
58 skeleton + 9 bonearcher
5 crypt > 36 skeleton
78 skeleton + 1 gravecaller
96 ghoul
10 ghast, 58 skeleton
1 wight, 88 skeleton
160 skeleton > 58 ghoul
6 crypt + 18 bonearcher
130 skeleton + 1 gravecaller > 4 wraith
188 ghoul
1 wight | 130 skeleton > 10 ghast
276 skeleton
10 crypt > 130 ghoul
188 skeleton + 30 bonearcher + 1 gravecaller
1 wight, 6 wraith | 130 ghoul
5 amalgam > 160 skeleton
232 ghoul
260 skeleton + 1 gravecaller > 14 ghast
2 wight | 14 crypt > 130 skeleton
348 skeleton + 26 bonearcher
188 ghoul | 188 ghoul
6 amalgam > 174 skeleton + 1 gravecaller > 6 wraith
12 crypt + 26 bonearcher > 218 skeleton | 2 wight, 160 skeleton + 1 gravecaller > 130 ghoul`;

// 11. The Cairnfields: every cairn a door. The bells ring in pairs.
W.hl4 = `
40 skeleton
32 skeleton + 1 gravecaller
44 ghoul
64 skeleton + 11 bonearcher
70 skeleton + 1 gravecaller
5 crypt > 48 skeleton
112 ghoul
100 skeleton + 2 gravecaller
100 skeleton > 10 ghast
150 skeleton + 16 bonearcher
112 skeleton + 1 gravecaller | 76 skeleton + 1 gravecaller
176 ghoul
3 amalgam > 100 skeleton + 1 gravecaller
212 skeleton + 2 gravecaller
10 crypt > 124 ghoul
188 skeleton + 30 bonearcher
1 wight, 6 wraith | 138 skeleton
150 skeleton + 2 gravecaller > 16 ghast
238 ghoul
12 crypt > 162 skeleton + 2 gravecaller
324 skeleton
5 amalgam > 124 ghoul | 124 skeleton + 1 gravecaller
188 skeleton + 30 bonearcher + 2 gravecaller
6 wraith > 150 ghoul | 176 skeleton
200 skeleton + 2 gravecaller > 124 ghoul | 9 crypt > 200 skeleton + 2 gravecaller`;

// 12. The Reedmaze: the slow tide. Amalgams wading, and everything quicker pouring round them.
W.reedmaze = `
40 skeleton
38 ghoul
2 amalgam
74 skeleton + 11 bonearcher
3 amalgam > 64 skeleton
96 skeleton + 1 gravecaller
144 ghoul
12 ghast | 88 skeleton
5 amalgam > 88 ghoul
188 skeleton > 5 wraith
8 crypt + 20 bonearcher
144 skeleton + 1 gravecaller > 88 ghoul
9 amalgam
320 skeleton
6 amalgam > 144 skeleton + 1 gravecaller
260 ghoul
12 crypt > 174 skeleton > 14 ghast
246 skeleton + 38 bonearcher
10 amalgam > 174 ghoul
1 wight | 232 skeleton + 1 gravecaller
18 ghast > 7 wraith | 204 ghoul
376 skeleton + 26 bonearcher
12 amalgam > 16 crypt
232 skeleton + 2 gravecaller > 174 ghoul
12 amalgam > 232 skeleton + 1 gravecaller > 160 ghoul | 246 skeleton + 26 bonearcher > 20 ghast`;

// 13. The Lichgate: the court at a run. The shortest road in the fen, and ghouls down the whole of it.
W.lichgate = `
30 ghoul
48 skeleton
44 skeleton > 32 ghoul
4 crypt > 44 ghoul
70 skeleton + 1 gravecaller
108 ghoul
14 ghast | 50 ghoul
112 skeleton + 16 bonearcher
5 wraith > 76 ghoul
138 skeleton > 88 ghoul
200 ghoul
4 amalgam > 100 ghoul
138 skeleton + 1 gravecaller
150 ghoul | 150 ghoul
250 skeleton
10 crypt + 18 bonearcher > 138 ghoul
1 wight, 6 wraith | 138 skeleton
276 ghoul
162 skeleton + 1 gravecaller > 20 ghast
8 amalgam > 188 ghoul
300 skeleton + 28 bonearcher
188 ghoul | 200 ghoul
14 crypt > 176 skeleton + 1 gravecaller
24 ghast > 7 wraith | 224 ghoul
9 amalgam > 250 ghoul | 188 skeleton + 1 gravecaller > 24 ghast | 224 ghoul`;

// 14. The Dead Weir: the last door. Every pair they have, one after another.
W.deadweir = `
50 skeleton
42 ghoul
5 crypt + 10 bonearcher
78 skeleton + 1 gravecaller
12 ghast, 58 skeleton
132 ghoul
4 amalgam > 76 skeleton
5 wraith | 112 skeleton
112 skeleton + 1 gravecaller > 76 ghoul
11 crypt > 100 skeleton
212 skeleton + 24 bonearcher
1 wight | 162 ghoul
16 ghast > 5 wraith | 100 skeleton
200 skeleton + 2 gravecaller
250 ghoul
14 crypt + 28 bonearcher > 112 ghoul
8 amalgam > 162 skeleton + 1 gravecaller
324 skeleton
2 wight | 124 skeleton > 20 ghast
6 wraith > 262 ghoul
18 crypt > 212 skeleton + 1 gravecaller
350 skeleton + 34 bonearcher
10 amalgam > 176 ghoul | 162 skeleton
224 skeleton + 2 gravecaller > 24 ghast | 150 ghoul
16 crypt + 28 bonearcher > 188 skeleton | 8 amalgam > 212 skeleton + 2 gravecaller > 150 ghoul | 2 wight, 6 wraith`;

// 15. The Throne of Dust: thirty waves under the red moon from the first horn. The King comes last.
W.hl5 = `
40 skeleton
36 ghoul
54 skeleton + 8 bonearcher
56 skeleton + 1 gravecaller
5 crypt > 46 skeleton
120 ghoul
10 ghast | 88 skeleton
3 amalgam > 76 skeleton
112 skeleton + 1 gravecaller > 50 ghoul
4 wraith | 138 skeleton
200 skeleton + 18 bonearcher
200 ghoul
10 crypt > 112 skeleton + 1 gravecaller
1 wight | 162 skeleton
18 ghast > 5 wraith | 112 ghoul
276 skeleton
7 amalgam > 150 ghoul
200 skeleton + 2 gravecaller
14 crypt + 28 bonearcher > 138 skeleton
300 ghoul
2 wight | 212 skeleton + 1 gravecaller
26 ghast | 212 skeleton > 100 ghoul
362 skeleton + 34 bonearcher
10 amalgam > 188 skeleton + 1 gravecaller > 124 ghoul
212 ghoul | 212 ghoul
20 crypt > 224 skeleton + 2 gravecaller
26 ghast > 7 wraith | 224 skeleton
424 skeleton + 28 bonearcher
12 amalgam > 276 ghoul | 2 wight
14 crypt + 24 bonearcher > 212 skeleton + 2 gravecaller | 8 amalgam > 212 ghoul | 2 wight, 224 skeleton > 24 ghast`;

export const TEXT = W;
export const HOLLOW_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
