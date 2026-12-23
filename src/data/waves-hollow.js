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
24 skeleton
38 skeleton
32 skeleton > 8 ghoul
80 skeleton
30 ghoul
68 skeleton | 68 skeleton
106 skeleton > 30 ghoul
230 skeleton
48 ghoul | 56 ghoul
132 skeleton > 62 ghoul
170 skeleton | 144 skeleton
134 ghoul
280 skeleton > 44 ghoul
330 skeleton
132 ghoul | 206 skeleton
228 skeleton > 116 ghoul
178 skeleton | 172 skeleton
234 ghoul
362 skeleton
220 skeleton > 100 ghoul | 190 skeleton > 84 ghoul`;

// 2. Saltgrave Strand: bows behind the bones. The first blood moon.
W.saltgrave = `
22 skeleton
16 ghoul
22 skeleton + 3 bonearcher
54 skeleton
30 skeleton > 18 ghoul
62 skeleton + 8 bonearcher
40 ghoul | 30 ghoul
172 skeleton
116 skeleton + 20 bonearcher
100 skeleton > 62 ghoul
90 ghoul
222 skeleton + 32 bonearcher
294 skeleton
130 skeleton + 20 bonearcher > 64 ghoul
128 ghoul
180 skeleton | 162 skeleton
234 skeleton + 46 bonearcher
120 skeleton > 106 ghoul
356 skeleton + 18 bonearcher
186 skeleton + 32 bonearcher > 80 ghoul | 132 skeleton > 52 ghoul`;

// 3. The Sunken Causeway: the wraiths. One, then three, then drifting over a flood.
W.hl2 = `
26 skeleton
20 ghoul
38 skeleton + 4 bonearcher
54 skeleton
24 skeleton | 26 ghoul
36 skeleton > 24 ghoul
50 ghoul | 40 skeleton
136 skeleton
58 skeleton + 12 bonearcher, 1 wraith
82 ghoul
98 skeleton > 50 ghoul
3 wraith | 96 skeleton
336 skeleton
158 skeleton + 26 bonearcher
3 wraith > 66 ghoul
136 skeleton > 3 wraith
146 ghoul
170 skeleton + 30 bonearcher > 76 ghoul
388 skeleton
222 skeleton + 30 bonearcher > 5 wraith | 170 skeleton > 104 ghoul`;

// 4. Bellmarsh: the first bells. A caller in the thick of the flood, and the flood has a source.
W.bellmarsh = `
24 skeleton
24 skeleton > 8 ghoul
20 skeleton + 1 gravecaller
32 ghoul
66 skeleton + 10 bonearcher
60 skeleton + 1 gravecaller
100 skeleton > 34 ghoul
2 wraith, 100 skeleton
124 skeleton + 1 gravecaller
88 ghoul
90 skeleton + 20 bonearcher > 52 ghoul
98 skeleton + 1 gravecaller > 3 wraith
360 skeleton
154 skeleton + 1 gravecaller | 116 ghoul
206 skeleton + 50 bonearcher
206 ghoul
208 skeleton + 1 gravecaller | 168 skeleton + 1 gravecaller
106 skeleton > 5 wraith | 72 ghoul
374 skeleton + 28 bonearcher
136 skeleton + 1 gravecaller > 56 ghoul | 126 skeleton + 14 bonearcher + 1 gravecaller > 4 wraith`;

// 5. The Stillmere: the lids. Crypt Wardens walking the shore, and what hides behind them.
W.stillmere = `
28 skeleton
20 ghoul
48 skeleton + 6 bonearcher
2 crypt
70 skeleton > 26 ghoul
74 skeleton + 1 gravecaller
5 crypt > 58 skeleton
66 ghoul
6 crypt + 16 bonearcher
140 skeleton > 4 wraith
7 crypt > 80 ghoul
242 skeleton + 1 gravecaller
14 crypt
350 skeleton + 28 bonearcher
9 crypt + 24 bonearcher > 118 skeleton
134 ghoul
136 skeleton + 1 gravecaller > 4 wraith
11 crypt > 160 skeleton
264 skeleton > 66 ghoul
8 crypt + 20 bonearcher > 128 skeleton | 158 skeleton + 1 gravecaller > 100 ghoul`;

// 6. The Lantern Fen: lights that swell and burst. Plague Ghasts, and wraiths among the reeds.
W.lanternfen = `
28 skeleton
22 ghoul
2 ghast, 26 skeleton
56 skeleton + 7 bonearcher
50 skeleton > 5 ghast
54 ghoul
2 wraith, 76 skeleton
92 skeleton + 1 gravecaller
10 ghast | 68 ghoul
5 crypt > 92 skeleton
146 skeleton > 10 ghast
3 wraith > 68 ghoul
232 skeleton + 1 gravecaller
18 ghast | 100 skeleton
150 skeleton + 30 bonearcher > 68 ghoul
9 crypt > 14 ghast
11 ghast > 4 wraith | 120 skeleton
206 ghoul
308 skeleton + 1 gravecaller
224 skeleton > 20 ghast | 184 skeleton + 24 bonearcher + 1 gravecaller > 7 wraith`;

// 7. Abbeymere: the stitched dead. An amalgam is a wall that turns into ghouls.
W.abbeymere = `
36 skeleton
22 ghoul
60 skeleton + 9 bonearcher
1 amalgam
94 skeleton > 7 ghast
2 amalgam > 60 skeleton
76 ghoul
120 skeleton + 1 gravecaller
6 crypt + 22 bonearcher
5 amalgam > 88 ghoul
166 skeleton > 3 wraith
18 ghast | 138 ghoul
394 skeleton
6 amalgam > 156 skeleton + 1 gravecaller
266 ghoul
11 crypt + 24 bonearcher > 104 skeleton
234 skeleton + 1 gravecaller > 18 ghast
4 amalgam > 4 wraith | 88 ghoul
416 skeleton + 24 bonearcher
4 amalgam > 128 skeleton + 1 gravecaller > 70 ghoul | 7 crypt > 116 skeleton`;

// 8. Wightwood: the rot, and the bone priest. Everything taught so far, then the Head Necromancer with his guard.
W.hl3 = `
38 skeleton
30 ghoul
7 ghast, 34 skeleton
76 skeleton + 11 bonearcher
88 skeleton + 1 gravecaller
5 crypt > 66 skeleton
110 ghoul
148 skeleton > 12 ghast
2 amalgam > 90 skeleton
206 skeleton + 1 gravecaller
3 wraith, 138 ghoul
130 skeleton + 34 bonearcher > 74 ghoul
24 ghast | 112 skeleton
298 skeleton + 1 gravecaller
10 crypt > 166 skeleton
278 ghoul
5 amalgam > 18 ghast | 148 skeleton
224 skeleton + 38 bonearcher + 1 gravecaller
18 ghast > 6 wraith | 176 skeleton
390 skeleton
12 crypt + 32 bonearcher > 142 ghoul
164 skeleton > 26 ghast | 164 skeleton > 90 ghoul
6 amalgam > 206 skeleton + 1 gravecaller
306 skeleton + 30 bonearcher > 104 ghoul
7 crypt > 208 skeleton > 16 ghast | 224 skeleton + 22 bonearcher > 106 ghoul`;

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
130 skeleton + 1 gravecaller > 3 wraith
188 ghoul
1 wight | 130 skeleton > 10 ghast
276 skeleton
10 crypt > 130 ghoul
188 skeleton + 30 bonearcher + 1 gravecaller
1 wight, 4 wraith | 130 ghoul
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
1 wight, 4 wraith | 138 skeleton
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
188 skeleton > 3 wraith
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
3 wraith > 76 ghoul
138 skeleton > 88 ghoul
200 ghoul
4 amalgam > 100 ghoul
138 skeleton + 1 gravecaller
150 ghoul | 150 ghoul
250 skeleton
10 crypt + 18 bonearcher > 138 ghoul
1 wight, 4 wraith | 138 skeleton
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
3 wraith | 112 skeleton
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
3 wraith | 138 skeleton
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
