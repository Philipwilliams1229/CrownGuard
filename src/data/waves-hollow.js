// ============ THE HOLLOWFEN'S WAVES, WRITTEN BY HAND ============
// The chapter of the FLOOD (owner: "this should be the flood of enemies chapter"). The language (`,` `+` `>` `|`) and the
// rules of a good wave are at the top of waves-greenwood.js; these are the Hollow Court's own (2026-12-22):
//   - speeds: amalgam 36, crypt 40, necro 44, gravecaller 55 (with his company, 13% slower), bonearcher 68, skeleton 70, wight 75,
//     ghast 84, wraith 98, ghoul 138. So nearly everything can be overtaken by ghouls, and ghasts by wraiths.
//   - each foe is taught once: Risen and Ghouls (1), Barrow Archer and Bonesetter (2), Wraith (3), Gravecaller (4), Crypt Warden (5), Plague
//     Ghast (6), Grave Amalgam and Necromancer (7), the Head Necromancer (8), Keening Widow (9), Barrow Wight (10).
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
//   - the BONESETTER goes inside a big flood of bones (`172 skeleton + 1 bonesetter`): what steel fells within 85 of him gets up
//     again, moon or no moon. One a wave until the Cairnfields, two after; no caller in his column before the Dead Weir.
//   - the NECROMANCER (from the Greenwood, owner 2026-12-26) comes at the tail of bones, archers or ghouls (`394 skeleton, 1 necro`):
//     he raises the Risen, Ghouls and Barrow Archers of the wave, five at a time. Never with a caller or a Bonesetter in the
//     same column; one a wave until the Cairnfields, two after.
//   - the KEENING WIDOW goes inside what the line will be holding, with something fast behind (`10 crypt + 1 widow > 134
//     ghoul`): her wail opens the line just as they come up. One a wave, two on the last two levels.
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
116 ghoul
280 skeleton > 44 ghoul
330 skeleton
132 ghoul | 206 skeleton
228 skeleton > 116 ghoul
178 skeleton | 172 skeleton
98 ghoul | 98 ghoul
362 skeleton
220 skeleton > 100 ghoul | 190 skeleton > 84 ghoul`;

// 2. Saltgrave Strand: bows behind the bones, and from the eighth wave the Bonesetter: a taste of the first blood moon.
W.saltgrave = `
22 skeleton
16 ghoul
22 skeleton + 3 bonearcher
54 skeleton
30 skeleton > 18 ghoul
62 skeleton + 8 bonearcher
40 ghoul | 30 ghoul
172 skeleton + 1 bonesetter
116 skeleton + 20 bonearcher
100 skeleton + 1 bonesetter > 62 ghoul
90 ghoul
222 skeleton + 32 bonearcher
294 skeleton + 1 bonesetter
130 skeleton + 20 bonearcher > 64 ghoul
128 ghoul
180 skeleton | 162 skeleton
234 skeleton + 46 bonearcher
120 skeleton > 106 ghoul
356 skeleton + 18 bonearcher
186 skeleton + 32 bonearcher > 80 ghoul | 132 skeleton > 52 ghoul`;

// 3. The Sunken Causeway: the wraiths. One on the tail of a wave, then three, then drifting over a flood.
W.hl2 = `
26 skeleton
20 ghoul
40 skeleton + 4 bonearcher
58 skeleton
26 skeleton | 28 ghoul
38 skeleton > 26 ghoul
48 ghoul | 38 skeleton
146 skeleton + 1 bonesetter
62 skeleton + 12 bonearcher, 1 wraith
84 ghoul
106 skeleton > 54 ghoul
3 wraith | 110 skeleton
348 skeleton + 1 bonesetter
184 skeleton + 30 bonearcher
3 wraith > 64 ghoul
148 skeleton > 3 wraith
156 ghoul
188 skeleton + 34 bonearcher > 84 ghoul
388 skeleton
224 skeleton + 30 bonearcher > 4 wraith | 172 skeleton > 104 ghoul`;

// 4. Bellmarsh: the first bells. A caller in the thick of the flood, and the flood has a source.
W.bellmarsh = `
24 skeleton
24 skeleton > 8 ghoul
20 skeleton + 1 gravecaller
32 ghoul
66 skeleton + 10 bonearcher
60 skeleton + 1 gravecaller
100 skeleton + 1 bonesetter > 34 ghoul
100 skeleton, 1 wraith
124 skeleton + 1 gravecaller
88 ghoul
90 skeleton + 20 bonearcher + 1 bonesetter > 52 ghoul
98 skeleton + 1 gravecaller > 3 wraith
360 skeleton
154 skeleton + 1 gravecaller | 116 ghoul
206 skeleton + 50 bonearcher
206 ghoul
208 skeleton + 1 gravecaller | 168 skeleton + 1 gravecaller
106 skeleton > 5 wraith | 72 ghoul
374 skeleton + 28 bonearcher + 1 bonesetter
136 skeleton + 1 gravecaller > 56 ghoul | 126 skeleton + 14 bonearcher + 1 gravecaller > 4 wraith`;

// 5. The Stillmere: the lids. Crypt Wardens walking the shore, and what hides behind them.
W.stillmere = `
28 skeleton
20 ghoul
48 skeleton + 6 bonearcher
2 crypt
70 skeleton + 1 bonesetter > 26 ghoul
74 skeleton + 1 gravecaller
5 crypt > 58 skeleton
66 ghoul
6 crypt + 16 bonearcher
140 skeleton + 1 bonesetter > 4 wraith
7 crypt > 80 ghoul
242 skeleton + 1 gravecaller
14 crypt
350 skeleton + 28 bonearcher + 1 bonesetter
9 crypt + 24 bonearcher > 118 skeleton
134 ghoul
136 skeleton + 1 gravecaller > 3 wraith
11 crypt > 160 skeleton
264 skeleton > 66 ghoul
8 crypt + 20 bonearcher > 128 skeleton | 158 skeleton + 1 gravecaller > 100 ghoul`;

// 6. The Lantern Fen: lights that swell and burst. Plague Ghasts, and wraiths among the reeds.
W.lanternfen = `
28 skeleton
22 ghoul
2 ghast, 26 skeleton
56 skeleton + 7 bonearcher
50 skeleton + 1 bonesetter > 5 ghast
54 ghoul
64 skeleton | 36 ghoul
92 skeleton + 1 gravecaller
10 ghast | 68 ghoul
5 crypt > 60 skeleton, 1 wraith
146 skeleton + 1 bonesetter > 10 ghast
2 wraith > 68 ghoul
232 skeleton + 1 gravecaller
18 ghast | 100 skeleton
150 skeleton + 30 bonearcher + 1 bonesetter > 68 ghoul
9 crypt > 14 ghast
16 ghast | 2 wraith, 120 skeleton
206 ghoul
308 skeleton + 1 gravecaller
224 skeleton > 20 ghast | 184 skeleton + 24 bonearcher + 1 gravecaller > 5 wraith`;

// 7. Abbeymere: the stitched dead, and who stitched them. An amalgam is a wall that turns into ghouls; the first necromancers.
W.abbeymere = `
36 skeleton
22 ghoul
60 skeleton + 9 bonearcher
1 amalgam
94 skeleton > 7 ghast
2 amalgam > 60 skeleton + 1 bonesetter
76 ghoul
120 skeleton + 1 gravecaller
6 crypt + 22 bonearcher, 1 necro
5 amalgam > 88 ghoul
166 skeleton + 1 bonesetter > 3 wraith
18 ghast | 138 ghoul
394 skeleton, 1 necro
6 amalgam > 156 skeleton + 1 gravecaller
266 ghoul
11 crypt + 24 bonearcher > 104 skeleton, 1 necro
234 skeleton + 1 gravecaller > 18 ghast
4 amalgam > 4 wraith | 88 ghoul
416 skeleton + 24 bonearcher, 1 necro
4 amalgam > 128 skeleton + 1 gravecaller > 70 ghoul | 7 crypt > 116 skeleton`;

// 8. Wightwood: the rot, and the bone priest. Everything taught so far, then the Head Necromancer with his guard.
W.hl3 = `
38 skeleton
30 ghoul
7 ghast, 34 skeleton
76 skeleton + 11 bonearcher
88 skeleton + 1 gravecaller
5 crypt > 66 skeleton, 1 necro
110 ghoul
148 skeleton + 1 bonesetter > 12 ghast
2 amalgam > 90 skeleton
206 skeleton + 1 gravecaller
3 wraith, 138 ghoul
130 skeleton + 34 bonearcher > 74 ghoul
24 ghast | 112 skeleton, 1 necro
298 skeleton + 1 gravecaller
10 crypt > 166 skeleton + 1 bonesetter
278 ghoul
5 amalgam > 18 ghast | 148 skeleton
224 skeleton + 38 bonearcher + 1 gravecaller
18 ghast > 4 wraith | 176 skeleton
390 skeleton, 1 necro
12 crypt + 32 bonearcher > 142 ghoul
164 skeleton > 26 ghast | 164 skeleton > 90 ghoul
6 amalgam > 206 skeleton + 1 gravecaller
306 skeleton + 30 bonearcher > 104 ghoul
7 crypt > 208 skeleton > 16 ghast | 224 skeleton + 22 bonearcher > 106 ghoul`;

// 9. Drownholm: the wardens take the bridges, and the Widow opens them. Slow doors, and the village running out from behind.
W.drownholm = `
34 skeleton
3 crypt
30 ghoul
64 skeleton + 10 bonearcher
4 crypt > 40 ghoul
92 skeleton + 1 gravecaller
100 ghoul
7 crypt + 14 bonearcher
164 skeleton + 1 widow > 10 ghast
12 crypt
3 wraith | 176 skeleton, 1 necro
10 crypt + 1 widow > 134 ghoul
166 skeleton + 1 gravecaller | 112 skeleton
18 crypt + 1 widow > 142 skeleton, 1 necro
248 ghoul
220 skeleton + 42 bonearcher + 1 bonesetter
14 crypt + 22 bonearcher > 148 ghoul
18 ghast > 4 wraith | 160 skeleton, 1 necro
318 skeleton + 1 gravecaller
5 amalgam > 14 crypt | 148 ghoul
272 skeleton + 1 widow > 136 ghoul
22 crypt + 30 bonearcher
280 ghoul
11 crypt > 178 skeleton + 1 gravecaller
14 crypt + 20 bonearcher + 1 widow > 136 skeleton | 112 skeleton + 1 gravecaller > 124 ghoul`;

// 10. The Barrowdowns: the old kings wake. The first Barrow Wight, alone; then with his household.
W.barrowdowns = `
48 skeleton
30 ghoul
82 skeleton + 12 bonearcher
6 crypt > 44 skeleton
110 skeleton + 1 gravecaller
94 ghoul
16 ghast, 90 skeleton, 1 necro
1 wight, 130 skeleton
254 skeleton + 1 widow > 92 ghoul
10 crypt + 30 bonearcher
208 skeleton + 1 gravecaller > 3 wraith
274 ghoul
1 wight | 202 skeleton > 16 ghast
416 skeleton, 1 necro
12 crypt + 1 widow > 166 ghoul
306 skeleton + 48 bonearcher + 1 gravecaller
1 wight, 3 wraith | 126 ghoul
8 amalgam > 266 skeleton + 1 bonesetter
348 ghoul
382 skeleton + 1 gravecaller > 20 ghast
2 wight | 16 crypt > 144 skeleton, 1 necro
436 skeleton + 32 bonearcher + 1 widow
146 ghoul | 146 ghoul
5 amalgam > 130 skeleton + 1 gravecaller > 3 wraith
8 crypt + 20 bonearcher > 146 skeleton | 1 wight, 110 skeleton + 1 gravecaller > 84 ghoul`;

// 11. The Cairnfields: every cairn a door. The bells ring in pairs.
W.hl4 = `
46 skeleton
44 skeleton > 8 ghoul
38 ghoul
94 skeleton + 16 bonearcher
86 skeleton + 1 gravecaller
6 crypt > 60 skeleton, 1 necro
116 ghoul
176 skeleton + 2 gravecaller
190 skeleton + 1 widow > 20 ghast
286 skeleton + 30 bonearcher + 1 bonesetter
212 skeleton + 1 gravecaller | 144 skeleton + 1 gravecaller
312 ghoul
6 amalgam > 190 skeleton + 1 gravecaller
402 skeleton + 2 gravecaller
16 crypt + 1 widow > 190 ghoul
358 skeleton + 58 bonearcher + 2 bonesetter
1 wight, 3 wraith | 188 skeleton, 1 necro
204 skeleton + 2 gravecaller > 22 ghast
286 ghoul
9 crypt > 122 skeleton + 2 gravecaller
474 skeleton, 2 necro
7 amalgam > 164 ghoul | 164 skeleton + 1 gravecaller
188 skeleton + 30 bonearcher + 2 gravecaller
4 wraith > 114 ghoul | 134 skeleton + 1 widow
130 skeleton + 2 gravecaller > 70 ghoul | 5 crypt > 116 skeleton + 1 gravecaller`;

// 12. The Reedmaze: the slow tide. Amalgams wading, and everything quicker pouring round them.
W.reedmaze = `
40 skeleton
34 ghoul
2 amalgam
82 skeleton + 12 bonearcher
3 amalgam > 60 skeleton
102 skeleton + 1 gravecaller
112 ghoul
14 ghast | 96 skeleton, 1 necro
5 amalgam > 90 ghoul
224 skeleton + 1 widow > 3 wraith
10 crypt + 24 bonearcher
178 skeleton + 1 gravecaller > 108 ghoul
11 amalgam
410 skeleton, 2 necro
7 amalgam > 166 skeleton + 1 gravecaller
304 ghoul
11 crypt + 1 widow > 160 skeleton > 12 ghast
300 skeleton + 46 bonearcher + 2 bonesetter
10 amalgam > 178 ghoul
1 wight | 276 skeleton + 1 gravecaller
14 ghast > 4 wraith | 158 ghoul
400 skeleton + 28 bonearcher + 1 widow
9 amalgam > 12 crypt
180 skeleton + 2 gravecaller > 136 ghoul
7 amalgam > 170 skeleton + 1 gravecaller > 96 ghoul | 180 skeleton + 20 bonearcher > 12 ghast`;

// 13. The Lichgate: the court at a run. The shortest road in the fen, and ghouls down the whole of it.
W.lichgate = `
24 ghoul
60 skeleton
44 skeleton > 32 ghoul
4 crypt > 40 ghoul
98 skeleton + 1 gravecaller
106 ghoul
24 ghast | 86 ghoul
212 skeleton + 30 bonearcher + 1 bonesetter
3 wraith > 94 ghoul
216 skeleton + 1 widow > 138 ghoul
204 ghoul
7 amalgam > 170 ghoul
262 skeleton + 1 gravecaller
224 ghoul | 224 ghoul
456 skeleton, 2 necro
16 crypt + 30 bonearcher + 1 widow > 228 ghoul
1 wight, 3 wraith | 142 skeleton, 1 necro
432 ghoul
248 skeleton + 1 gravecaller > 30 ghast
10 amalgam > 232 ghoul
456 skeleton + 42 bonearcher + 1 widow
210 ghoul | 224 ghoul
11 crypt > 132 skeleton + 1 gravecaller
18 ghast > 4 wraith | 168 ghoul
6 amalgam > 150 ghoul | 150 skeleton + 1 gravecaller > 16 ghast | 130 ghoul`;

// 14. The Dead Weir: the last door. Every pair they have, one after another.
W.deadweir = `
52 skeleton
36 ghoul
5 crypt + 10 bonearcher
102 skeleton + 1 gravecaller
16 ghast, 78 skeleton
86 ghoul
4 amalgam > 84 skeleton + 1 bonesetter
3 wraith | 124 skeleton, 1 necro
184 skeleton + 1 gravecaller > 100 ghoul
16 crypt + 1 widow > 154 skeleton
350 skeleton + 40 bonearcher + 1 bonesetter
1 wight | 238 ghoul
14 ghast > 3 wraith | 90 skeleton
330 skeleton + 2 gravecaller
306 ghoul
14 crypt + 28 bonearcher + 1 widow > 114 ghoul
10 amalgam > 204 skeleton + 1 gravecaller
490 skeleton, 2 necro
2 wight | 120 skeleton > 16 ghast
4 wraith > 220 ghoul
12 crypt > 150 skeleton + 1 gravecaller
424 skeleton + 42 bonearcher + 2 widow
8 amalgam > 132 ghoul | 122 skeleton, 1 necro
168 skeleton + 2 gravecaller > 18 ghast | 90 ghoul
9 crypt + 18 bonearcher + 1 widow > 120 skeleton | 4 amalgam > 116 skeleton + 1 gravecaller > 64 ghoul | 1 wight, 60 skeleton`;

// 15. The Throne of Dust: thirty waves under the red moon from the first horn. The King comes last.
W.hl5 = `
50 skeleton
38 ghoul
60 skeleton + 9 bonearcher
56 skeleton + 1 gravecaller
6 crypt > 54 skeleton
136 ghoul
16 ghast | 138 skeleton
4 amalgam > 102 skeleton + 1 bonesetter
168 skeleton + 1 gravecaller > 76 ghoul
3 wraith | 198 skeleton, 1 necro
326 skeleton + 30 bonearcher + 1 bonesetter
308 ghoul
14 crypt + 1 widow > 164 skeleton + 1 gravecaller
1 wight | 246 skeleton
28 ghast > 5 wraith | 172 ghoul
456 skeleton, 2 necro
11 amalgam > 236 ghoul
326 skeleton + 2 gravecaller
22 crypt + 44 bonearcher + 1 widow > 220 skeleton
490 ghoul
2 wight | 350 skeleton + 1 gravecaller
38 ghast | 310 skeleton > 146 ghoul
468 skeleton + 44 bonearcher + 1 bonesetter + 1 widow
8 amalgam > 142 skeleton + 1 gravecaller > 94 ghoul
216 ghoul | 216 ghoul
13 crypt > 160 skeleton + 2 gravecaller
20 ghast > 5 wraith | 178 skeleton, 2 necro
318 skeleton + 22 bonearcher + 2 widow
9 amalgam > 208 ghoul | 2 wight
9 crypt + 18 bonearcher + 1 widow > 150 skeleton + 1 gravecaller | 5 amalgam > 130 ghoul, 1 necro | 2 wight, 150 skeleton > 16 ghast`;

// what a head pays, as a share of its bounty's usual worth in a crowd (wave-lines.js payOf): keeps a level's purse where the old
// random waves had it, though half as many again march (more would only make the player too rich, here and in the Iron Marches)
export const PAY = 0.78;
export const TEXT = W;
export const HOLLOW_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t, PAY)]));
