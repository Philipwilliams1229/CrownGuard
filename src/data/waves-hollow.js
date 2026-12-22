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
26 skeleton
24 skeleton > 6 ghoul
50 skeleton
24 ghoul
34 skeleton | 34 skeleton
64 skeleton > 18 ghoul
104 skeleton
28 ghoul | 32 ghoul
76 skeleton > 36 ghoul
90 skeleton | 76 skeleton
78 ghoul
150 skeleton > 24 ghoul
206 skeleton
64 ghoul | 100 skeleton
130 skeleton > 66 ghoul
134 skeleton | 130 skeleton
140 ghoul
244 skeleton
150 skeleton > 70 ghoul | 130 skeleton > 56 ghoul`;

// 2. Saltgrave Strand: bows behind the bones. The first blood moon.
W.saltgrave = `
20 skeleton
14 ghoul
18 skeleton + 3 bonearcher
44 skeleton
26 skeleton > 16 ghoul
40 skeleton + 6 bonearcher
30 ghoul | 24 ghoul
90 skeleton
60 skeleton + 12 bonearcher
62 skeleton > 38 ghoul
76 ghoul
96 skeleton + 16 bonearcher
130 skeleton
80 skeleton + 14 bonearcher > 40 ghoul
104 ghoul
110 skeleton | 100 skeleton
120 skeleton + 26 bonearcher
90 skeleton > 80 ghoul
210 skeleton + 12 bonearcher
140 skeleton + 26 bonearcher > 60 ghoul | 100 skeleton > 40 ghoul`;

// 3. The Sunken Causeway: the wraiths. One, then three, then drifting over a flood.
W.hl2 = `
22 skeleton
16 ghoul
30 skeleton + 4 bonearcher
40 skeleton
1 wraith, 26 skeleton
34 skeleton > 22 ghoul
3 wraith, 30 ghoul
94 skeleton
50 skeleton + 12 bonearcher > 3 wraith
74 ghoul
80 skeleton > 40 ghoul
5 wraith | 70 skeleton
150 skeleton
90 skeleton + 18 bonearcher
5 wraith > 60 ghoul
120 skeleton > 5 wraith
110 ghoul
110 skeleton + 22 bonearcher > 50 ghoul
200 skeleton
130 skeleton + 20 bonearcher > 6 wraith | 100 skeleton > 60 ghoul`;

// 4. Bellmarsh: the first bells. A caller in the thick of the flood, and the flood has a source.
W.bellmarsh = `
20 skeleton
26 skeleton > 8 ghoul
20 skeleton + 1 gravecaller
34 ghoul
44 skeleton + 8 bonearcher
40 skeleton + 1 gravecaller
70 skeleton > 24 ghoul
3 wraith, 56 skeleton
70 skeleton + 1 gravecaller
80 ghoul
60 skeleton + 16 bonearcher > 34 ghoul
90 skeleton + 1 gravecaller > 4 wraith
150 skeleton
80 skeleton + 1 gravecaller | 60 ghoul
80 skeleton + 22 bonearcher
120 ghoul
110 skeleton + 1 gravecaller | 90 skeleton + 1 gravecaller
90 skeleton > 6 wraith | 60 ghoul
210 skeleton + 18 bonearcher
120 skeleton + 1 gravecaller > 50 ghoul | 110 skeleton + 14 bonearcher + 1 gravecaller > 5 wraith`;

// 5. The Stillmere: the lids. Crypt Wardens walking the shore, and what hides behind them.
W.stillmere = `
24 skeleton
18 ghoul
34 skeleton + 5 bonearcher
2 crypt
50 skeleton > 18 ghoul
50 skeleton + 1 gravecaller
4 crypt > 30 skeleton
56 ghoul
4 crypt + 10 bonearcher
90 skeleton > 4 wraith
6 crypt > 50 ghoul
100 skeleton + 1 gravecaller
9 crypt
150 skeleton + 14 bonearcher
7 crypt + 14 bonearcher > 60 skeleton
110 ghoul
120 skeleton + 1 gravecaller > 5 wraith
10 crypt > 100 skeleton
200 skeleton > 50 ghoul
8 crypt + 16 bonearcher > 90 skeleton | 110 skeleton + 1 gravecaller > 70 ghoul`;

// 6. The Lantern Fen: lights that swell and burst. Plague Ghasts, and wraiths among the reeds.
W.lanternfen = `
26 skeleton
20 ghoul
2 ghast, 20 skeleton
44 skeleton + 6 bonearcher
36 skeleton > 5 ghast
50 ghoul
3 wraith, 50 skeleton
60 skeleton + 1 gravecaller
9 ghast | 40 ghoul
5 crypt > 60 skeleton
90 skeleton > 9 ghast
5 wraith > 60 ghoul
140 skeleton + 1 gravecaller
16 ghast | 60 skeleton
90 skeleton + 20 bonearcher > 40 ghoul
8 crypt > 12 ghast
12 ghast > 5 wraith | 90 skeleton
130 ghoul
180 skeleton + 1 gravecaller
120 skeleton > 16 ghast | 100 skeleton + 14 bonearcher + 1 gravecaller > 8 wraith`;

// 7. Abbeymere: the stitched dead. An amalgam is a wall that turns into ghouls.
W.abbeymere = `
30 skeleton
22 ghoul
40 skeleton + 6 bonearcher
1 amalgam
50 skeleton > 5 ghast
2 amalgam > 40 skeleton
70 ghoul
70 skeleton + 1 gravecaller
4 crypt + 12 bonearcher
3 amalgam > 40 ghoul
110 skeleton > 4 wraith
12 ghast | 60 ghoul
160 skeleton
4 amalgam > 70 skeleton + 1 gravecaller
120 ghoul
9 crypt + 16 bonearcher > 60 skeleton
110 skeleton + 1 gravecaller > 12 ghast
5 amalgam > 6 wraith | 80 ghoul
220 skeleton + 14 bonearcher
5 amalgam > 110 skeleton + 1 gravecaller > 60 ghoul | 9 crypt > 100 skeleton`;

// 8. Wightwood: the rot, and the bone priest. Everything taught so far, then the Head Necromancer with his guard.
W.hl3 = `
34 skeleton
26 ghoul
6 ghast, 26 skeleton
50 skeleton + 8 bonearcher
60 skeleton + 1 gravecaller
4 crypt > 40 skeleton
70 ghoul
80 skeleton > 9 ghast
2 amalgam > 50 skeleton
110 skeleton + 1 gravecaller
4 wraith, 80 ghoul
70 skeleton + 20 bonearcher > 40 ghoul
18 ghast | 60 skeleton
160 skeleton + 1 gravecaller
8 crypt > 90 skeleton
150 ghoul
4 amalgam > 14 ghast | 80 skeleton
120 skeleton + 24 bonearcher + 1 gravecaller
14 ghast > 5 wraith | 100 skeleton
210 skeleton
10 crypt + 20 bonearcher > 80 ghoul
90 skeleton > 20 ghast | 90 skeleton > 50 ghoul
5 amalgam > 120 skeleton + 1 gravecaller
180 skeleton + 20 bonearcher > 60 ghoul
6 crypt > 120 skeleton > 14 ghast | 130 skeleton + 14 bonearcher > 60 ghoul`;

// 9. Drownholm: the wardens take the bridges. Slow doors, and the village running out from behind them.
W.drownholm = `
30 skeleton
3 crypt
24 ghoul
46 skeleton + 8 bonearcher
4 crypt > 30 ghoul
60 skeleton + 1 gravecaller
80 ghoul
6 crypt + 10 bonearcher
90 skeleton > 8 ghast
10 crypt
3 wraith | 100 skeleton
9 crypt > 80 ghoul
90 skeleton + 1 gravecaller | 60 skeleton
14 crypt > 80 skeleton
150 ghoul
120 skeleton + 26 bonearcher
12 crypt + 16 bonearcher > 90 ghoul
14 ghast > 5 wraith | 90 skeleton
180 skeleton + 1 gravecaller
4 amalgam > 12 crypt | 90 ghoul
160 skeleton > 80 ghoul
20 crypt + 20 bonearcher
200 ghoul
14 crypt > 150 skeleton + 1 gravecaller
18 crypt + 20 bonearcher > 120 skeleton | 100 skeleton + 1 gravecaller > 110 ghoul`;

// 10. The Barrowdowns: the old kings wake. The first Barrow Wight, alone; then with his household.
W.barrowdowns = `
36 skeleton
26 ghoul
50 skeleton + 8 bonearcher
5 crypt > 30 skeleton
60 skeleton + 1 gravecaller
70 ghoul
10 ghast, 40 skeleton
1 wight, 60 skeleton
110 skeleton > 40 ghoul
6 crypt + 14 bonearcher
90 skeleton + 1 gravecaller > 4 wraith
130 ghoul
1 wight | 90 skeleton > 10 ghast
190 skeleton
10 crypt > 90 ghoul
130 skeleton + 24 bonearcher + 1 gravecaller
1 wight, 6 wraith | 90 ghoul
5 amalgam > 110 skeleton
160 ghoul
180 skeleton + 1 gravecaller > 14 ghast
2 wight | 14 crypt > 90 skeleton
240 skeleton + 20 bonearcher
130 ghoul | 130 ghoul
6 amalgam > 120 skeleton + 1 gravecaller > 6 wraith
12 crypt + 20 bonearcher > 150 skeleton | 2 wight, 110 skeleton + 1 gravecaller > 90 ghoul`;

// 11. The Cairnfields: every cairn a door. The bells ring in pairs.
W.hl4 = `
40 skeleton
30 skeleton + 1 gravecaller
40 ghoul
56 skeleton + 10 bonearcher
60 skeleton + 1 gravecaller
5 crypt > 40 skeleton
90 ghoul
80 skeleton + 2 gravecaller
80 skeleton > 10 ghast
120 skeleton + 14 bonearcher
90 skeleton + 1 gravecaller | 60 skeleton + 1 gravecaller
140 ghoul
3 amalgam > 80 skeleton + 1 gravecaller
170 skeleton + 2 gravecaller
10 crypt > 100 ghoul
150 skeleton + 26 bonearcher
1 wight, 6 wraith | 110 skeleton
120 skeleton + 2 gravecaller > 16 ghast
190 ghoul
12 crypt > 130 skeleton + 2 gravecaller
260 skeleton
5 amalgam > 100 ghoul | 100 skeleton + 1 gravecaller
150 skeleton + 26 bonearcher + 2 gravecaller
6 wraith > 120 ghoul | 140 skeleton
160 skeleton + 2 gravecaller > 100 ghoul | 9 crypt > 160 skeleton + 2 gravecaller`;

// 12. The Reedmaze: the slow tide. Amalgams wading, and everything quicker pouring round them.
W.reedmaze = `
40 skeleton
36 ghoul
2 amalgam
60 skeleton + 10 bonearcher
3 amalgam > 50 skeleton
70 skeleton + 1 gravecaller
100 ghoul
12 ghast | 60 skeleton
5 amalgam > 60 ghoul
130 skeleton > 5 wraith
8 crypt + 16 bonearcher
100 skeleton + 1 gravecaller > 60 ghoul
9 amalgam
220 skeleton
6 amalgam > 100 skeleton + 1 gravecaller
180 ghoul
12 crypt > 120 skeleton > 14 ghast
170 skeleton + 30 bonearcher
10 amalgam > 120 ghoul
1 wight | 160 skeleton + 1 gravecaller
18 ghast > 7 wraith | 140 ghoul
260 skeleton + 20 bonearcher
12 amalgam > 16 crypt
160 skeleton + 2 gravecaller > 120 ghoul
12 amalgam > 160 skeleton + 1 gravecaller > 110 ghoul | 170 skeleton + 20 bonearcher > 20 ghast`;

// 13. The Lichgate: the court at a run. The shortest road in the fen, and ghouls down the whole of it.
W.lichgate = `
30 ghoul
46 skeleton
40 skeleton > 30 ghoul
4 crypt > 40 ghoul
60 skeleton + 1 gravecaller
90 ghoul
14 ghast | 40 ghoul
90 skeleton + 14 bonearcher
5 wraith > 60 ghoul
110 skeleton > 70 ghoul
160 ghoul
4 amalgam > 80 ghoul
110 skeleton + 1 gravecaller
120 ghoul | 120 ghoul
200 skeleton
10 crypt + 16 bonearcher > 110 ghoul
1 wight, 6 wraith | 110 skeleton
220 ghoul
130 skeleton + 1 gravecaller > 20 ghast
8 amalgam > 150 ghoul
240 skeleton + 24 bonearcher
150 ghoul | 160 ghoul
14 crypt > 140 skeleton + 1 gravecaller
24 ghast > 7 wraith | 180 ghoul
9 amalgam > 200 ghoul | 150 skeleton + 1 gravecaller > 24 ghast | 180 ghoul`;

// 14. The Dead Weir: the last door. Every pair they have, one after another.
W.deadweir = `
50 skeleton
40 ghoul
5 crypt + 10 bonearcher
70 skeleton + 1 gravecaller
12 ghast, 50 skeleton
110 ghoul
4 amalgam > 60 skeleton
5 wraith | 90 skeleton
90 skeleton + 1 gravecaller > 60 ghoul
11 crypt > 80 skeleton
170 skeleton + 20 bonearcher
1 wight | 130 ghoul
16 ghast > 5 wraith | 80 skeleton
160 skeleton + 2 gravecaller
200 ghoul
14 crypt + 24 bonearcher > 90 ghoul
8 amalgam > 130 skeleton + 1 gravecaller
260 skeleton
2 wight | 100 skeleton > 20 ghast
6 wraith > 210 ghoul
18 crypt > 170 skeleton + 1 gravecaller
280 skeleton + 30 bonearcher
10 amalgam > 140 ghoul | 130 skeleton
180 skeleton + 2 gravecaller > 24 ghast | 120 ghoul
16 crypt + 24 bonearcher > 150 skeleton | 8 amalgam > 170 skeleton + 2 gravecaller > 120 ghoul | 2 wight, 6 wraith`;

// 15. The Throne of Dust: thirty waves under the red moon from the first horn. The King comes last.
W.hl5 = `
40 skeleton
34 ghoul
50 skeleton + 8 bonearcher
50 skeleton + 1 gravecaller
5 crypt > 40 skeleton
100 ghoul
10 ghast | 70 skeleton
3 amalgam > 60 skeleton
90 skeleton + 1 gravecaller > 40 ghoul
4 wraith | 110 skeleton
160 skeleton + 16 bonearcher
160 ghoul
10 crypt > 90 skeleton + 1 gravecaller
1 wight | 130 skeleton
18 ghast > 5 wraith | 90 ghoul
220 skeleton
7 amalgam > 120 ghoul
160 skeleton + 2 gravecaller
14 crypt + 24 bonearcher > 110 skeleton
240 ghoul
2 wight | 170 skeleton + 1 gravecaller
26 ghast | 170 skeleton > 80 ghoul
290 skeleton + 30 bonearcher
10 amalgam > 150 skeleton + 1 gravecaller > 100 ghoul
170 ghoul | 170 ghoul
20 crypt > 180 skeleton + 2 gravecaller
26 ghast > 7 wraith | 180 skeleton
340 skeleton + 24 bonearcher
12 amalgam > 220 ghoul | 2 wight
14 crypt + 20 bonearcher > 170 skeleton + 2 gravecaller | 8 amalgam > 170 ghoul | 2 wight, 180 skeleton > 24 ghast`;

export const TEXT = W;
export const HOLLOW_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
