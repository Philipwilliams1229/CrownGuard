// ============ THE IRON MARCHES' WAVES, WRITTEN BY HAND ============
// (2026-12-22, the owner's balance pass: art/briefs/balance-iron.md.) The language, and what a good wave is, are at the top of
// waves-greenwood.js. This is an ARMY, not a horde, so it leaves the wood in marching order:
//   HORSE, THEN THE RAM, THEN THE FOOT, THEN THE BOWS: "20 cavalier, 1 ram, 60 levy + 1 magister, 14 crossbow". The horse
//     has ridden your first knights down before the ram arrives; nobody on foot passes a ram, so the column walks in its lee;
//     the crossbows come out behind the column's middle and shoot your knights over its heads. A second ram leads a second
//     column ("..., 1 ram, 40 levy"). Never a ram before wave 15 of a level, never more than three in a wave (the owner's rules).
//   A magister (`+`) walks inside every column of about 40 heads and more, two in the biggest (the owner's rule); none on the first two
//     levels, before he has been met. Inside levies he
//     makes shields faster than single arrows strip them; inside sergeants he makes plate that magic can't touch.
//   A chaplain (`+`) goes where bodies live long enough to be mended: sergeants first, big columns next, never a few levies.
//   `>`: what is slow draws the fire while the faster passes it: sergeant 60, crossbow 74, levy 78, gryphon 88, cavalier 120.
//   A plain gryphon flight or horse charge after a `|` is the second blow, for a line still busy with the first.
//   A siege bombardier (`+`) walks inside the first foot column, behind its ram: two a wave at most, never in a level's last wave,
//     from Gallows Cross (9) on, and never on Coldwater (14), the hardest already (owner, 2026-12-24; numbers in iron-new-foes.md).
// What each level teaches: shields, crossbows, plate (1), horse and gryphons (2), the magister (3), the chaplain and the first
// ram (4). After that nothing is new and every level is about one thing the army does well.
import { readWaves } from "./wave-lines.js";

const W = {};

// 1. The King's Road: shields up, in step. Levies, their crossbows, the first few suits of plate.
W.ir1 = `
10 levy
12 levy
12 levy, 5 crossbow
22 levy
5 sergeant > 14 levy
19 levy | 19 levy
19 crossbow
37 levy, 9 crossbow
12 sergeant
34 levy, 19 crossbow
10 sergeant > 43 levy
77 levy
47 levy, 16 crossbow | 47 levy
27 sergeant, 22 crossbow
22 sergeant > 77 levy
78 levy, 50 crossbow
118 levy | 47 crossbow
50 sergeant
141 levy, 37 crossbow
30 sergeant > 88 levy, 28 crossbow | 70 levy`;

// 2. The Muster: the drill field. The first horse, the first wings, a few and then a charge.
W.muster = `
18 levy
20 levy, 6 crossbow
4 cavalier
8 cavalier, 18 levy
2 gryphon
30 levy > 6 cavalier
18 sergeant
18 cavalier
4 gryphon, 36 levy
30 crossbow > 18 cavalier
74 levy, 16 crossbow
24 sergeant > 5 gryphon
32 cavalier | 22 cavalier
80 levy > 6 gryphon
28 cavalier, 24 sergeant
114 levy, 38 crossbow
11 gryphon | 11 gryphon
46 cavalier, 84 levy
50 sergeant > 148 levy
44 cavalier, 112 levy, 28 crossbow | 9 gryphon`;

// 3. Stonewatch: bows that outrange your knights, and the first Aegis Magister inside their column.
W.ir2 = `
18 levy, 6 crossbow
16 crossbow
26 levy + 1 magister
11 sergeant, 12 crossbow
12 cavalier, 14 levy
28 levy, 28 crossbow
4 gryphon, 20 levy
60 levy + 1 magister, 16 crossbow
62 crossbow
22 sergeant > 22 cavalier
9 gryphon
86 levy + 1 magister, 30 crossbow
30 cavalier, 44 crossbow
38 sergeant + 1 magister
80 crossbow | 8 gryphon
116 levy + 1 magister, 40 crossbow
36 sergeant > 134 levy + 1 magister
48 cavalier | 72 crossbow
11 gryphon, 90 levy + 1 magister
34 cavalier, 30 sergeant + 1 magister > 102 levy, 58 crossbow`;

// 4. Brinewick: the field chaplains, praying over plate. The first siege ram rolls down the sea-dyke at the fifteenth.
W.brinewick = `
22 levy, 6 crossbow
8 sergeant
11 cavalier, 18 levy
12 sergeant + 1 chaplain
34 levy, 12 crossbow
3 gryphon > 14 cavalier
44 levy + 1 magister
14 sergeant + 1 chaplain > 28 levy
24 cavalier
38 levy, 38 crossbow
28 sergeant + 2 chaplain
6 gryphon | 46 levy + 1 magister
28 cavalier, 58 levy + 1 magister, 14 crossbow
28 sergeant + 1 chaplain > 88 levy
1 ram
124 levy + 1 magister, 28 crossbow
54 sergeant + 2 chaplain
1 ram, 68 levy + 1 magister, 26 crossbow
46 cavalier | 8 gryphon
26 cavalier, 1 ram, 72 levy + 1 magister, 18 crossbow | 24 sergeant + 2 chaplain`;

// 5. Kestrel Head: the sky. Flights off the strait, more each time; the Gryphon Marshal leads the last (levels-iron.js `lieut`).
W.kestrel = `
20 levy, 10 crossbow
3 gryphon
12 cavalier, 18 levy
5 gryphon
14 sergeant + 1 chaplain
44 levy + 1 magister > 3 gryphon
6 gryphon | 6 gryphon
24 cavalier, 20 crossbow
74 levy + 1 magister, 24 crossbow
26 sergeant > 9 gryphon
14 gryphon
86 levy + 1 magister, 20 crossbow
38 cavalier | 8 gryphon
30 sergeant + 2 chaplain > 60 levy
18 gryphon
1 ram, 70 levy + 1 magister, 26 crossbow
48 cavalier, 64 levy + 1 magister > 9 gryphon
12 gryphon | 12 gryphon
38 sergeant + 2 chaplain, 38 crossbow
114 levy + 2 magister > 11 gryphon
64 cavalier
1 ram, 96 levy + 1 magister, 32 crossbow | 10 gryphon
24 gryphon
42 sergeant + 2 chaplain > 112 levy + 1 magister
40 cavalier, 1 ram, 110 levy + 2 magister, 30 crossbow | 12 gryphon`;

// 6. Blackcliff: everything that is quick. Horse on the ring road and wings across the cove, together.
W.blackcliff = `
22 levy, 9 crossbow
9 cavalier, 16 levy
4 gryphon
9 sergeant > 11 cavalier
34 levy + 1 magister, 8 crossbow
22 cavalier
6 gryphon, 18 levy
14 sergeant + 1 chaplain > 4 gryphon
60 levy + 1 magister > 22 cavalier
24 cavalier | 24 cavalier
98 levy + 1 magister, 26 crossbow
11 gryphon
36 sergeant > 32 cavalier
66 levy + 1 magister > 6 gryphon
44 cavalier, 1 ram, 54 levy + 1 magister
16 gryphon | 24 cavalier
54 sergeant + 2 chaplain, 52 crossbow
88 cavalier
136 levy + 2 magister, 34 crossbow | 16 gryphon
64 cavalier, 1 ram, 128 levy + 1 magister, 34 crossbow | 16 gryphon > 48 cavalier`;

// 7. Undercliff: three lanes and a column in each. Long files of levies under the magisters' shields.
W.undercliff = `
30 levy
22 levy, 12 crossbow
11 sergeant > 22 levy
46 levy + 1 magister
16 cavalier, 26 levy
42 levy + 1 magister, 14 crossbow | 42 levy, 14 crossbow
22 sergeant + 1 chaplain
94 levy + 1 magister
7 gryphon, 36 levy
6 gryphon > 26 cavalier
88 levy + 1 magister, 36 crossbow
30 sergeant + 2 chaplain > 76 levy
90 levy + 1 magister | 90 levy + 1 magister
40 cavalier, 48 crossbow
1 ram, 98 levy + 1 magister, 26 crossbow
10 gryphon | 40 levy + 1 magister
50 sergeant + 2 chaplain
182 levy + 2 magister
1 ram, 76 levy + 1 magister, 1 ram, 60 levy, 30 crossbow
36 cavalier, 1 ram, 112 levy + 2 magister, 34 crossbow | 30 sergeant + 2 chaplain > 70 levy`;

// 8. Ironmouth: the rams. None till the fifteenth; before it the army that will walk in their lee, and the horse that opens the road.
W.ironmouth = `
24 levy, 7 crossbow
10 sergeant > 16 levy
13 cavalier
34 levy + 1 magister, 8 crossbow
12 sergeant + 1 chaplain, 12 crossbow
6 gryphon | 26 levy
22 cavalier, 32 levy + 1 magister
70 crossbow
26 sergeant + 2 chaplain
96 levy + 2 magister
6 gryphon > 16 cavalier
86 levy + 1 magister, 36 crossbow
40 sergeant > 68 levy + 1 magister
36 cavalier | 8 gryphon
1 ram, 90 levy + 1 magister, 30 crossbow
112 levy + 2 magister, 30 crossbow
40 cavalier, 2 ram, 88 levy + 1 magister
40 sergeant + 3 chaplain | 10 gryphon
1 ram, 88 levy + 1 magister, 1 ram, 72 levy, 34 crossbow
30 cavalier, 1 ram, 50 levy + 1 magister, 1 ram, 50 levy + 1 magister, 1 ram, 24 sergeant + 2 chaplain, 20 crossbow`;

// 9. Gallows Cross: plate. Knight-sergeants in every wave that matters, and what hides behind them.
W.gallowscross = `
9 sergeant
36 levy, 10 crossbow
16 sergeant > 20 levy
20 cavalier
22 sergeant + 1 chaplain
64 levy + 1 magister
8 gryphon, 20 crossbow
28 sergeant > 28 cavalier
74 levy + 1 magister + 2 bombardier, 24 crossbow
34 sergeant + 1 magister
44 cavalier
12 gryphon | 38 levy + 2 bombardier
42 sergeant + 2 chaplain > 76 levy
116 levy + 2 magister
1 ram, 44 sergeant + 1 chaplain + 2 bombardier
64 crossbow > 34 cavalier
52 sergeant + 1 magister, 30 crossbow
19 gryphon
1 ram, 102 levy + 2 magister + 2 bombardier, 26 crossbow
52 sergeant + 3 chaplain | 38 cavalier
142 levy + 2 magister + 2 bombardier, 38 crossbow
64 sergeant + 1 magister > 18 gryphon
44 cavalier, 1 ram, 52 sergeant + 1 magister + 2 chaplain + 2 bombardier
154 levy + 2 magister + 2 bombardier | 18 gryphon
34 cavalier, 1 ram, 84 levy + 1 magister, 32 crossbow | 1 ram, 54 sergeant + 1 magister + 2 chaplain`;

// 10. Greyhelm Pass: the prayers. Chaplains in every company, so what you only wound walks on whole.
W.ir4 = `
9 sergeant + 1 chaplain
30 levy, 9 crossbow
16 cavalier
36 levy + 1 chaplain + 1 magister
20 sergeant + 2 chaplain
22 crossbow, 6 gryphon
26 sergeant + 1 chaplain > 44 levy
104 levy + 1 magister + 2 chaplain
34 cavalier | 7 gryphon
42 sergeant + 2 chaplain, 34 crossbow
104 levy + 1 magister, 50 crossbow
12 gryphon
56 sergeant + 3 chaplain
52 cavalier, 42 levy + 1 magister
1 ram, 140 levy + 1 magister + 2 chaplain + 2 bombardier, 34 crossbow
44 sergeant + 2 chaplain > 11 gryphon
210 levy + 2 magister + 2 chaplain
134 crossbow | 58 cavalier
1 ram, 72 sergeant + 1 magister + 3 chaplain + 2 bombardier
20 gryphon
52 cavalier, 1 ram, 104 levy + 1 magister + 2 bombardier, 38 crossbow
248 levy + 2 magister + 3 chaplain
80 sergeant + 3 chaplain | 102 levy > 18 gryphon
1 ram, 76 levy + 1 magister + 2 bombardier, 1 ram, 76 levy + 1 magister, 42 crossbow
30 cavalier, 1 ram, 84 levy + 2 magister + 2 chaplain, 26 crossbow | 40 sergeant + 3 chaplain`;

// 11. Crowstair: the horse. Charges down the long traverses, in front of the foot, through it, and after it.
W.crowstair = `
11 cavalier
32 levy, 12 crossbow
16 sergeant > 12 cavalier
48 levy + 1 magister
28 cavalier
22 crossbow, 7 gryphon
24 cavalier, 48 levy + 1 magister
30 sergeant + 2 chaplain
26 cavalier | 26 cavalier
90 levy + 2 magister, 20 crossbow
12 gryphon > 22 cavalier
40 sergeant + 1 magister + 2 bombardier > 32 cavalier
132 levy + 2 magister
64 cavalier
46 cavalier, 1 ram, 92 levy + 1 magister + 2 bombardier, 28 crossbow
54 sergeant + 3 chaplain, 48 crossbow
15 gryphon | 38 cavalier
146 levy + 2 magister + 2 bombardier > 46 cavalier
1 ram, 72 levy + 1 magister + 2 bombardier, 1 ram, 72 levy, 48 crossbow
64 sergeant + 2 chaplain > 64 cavalier
62 cavalier | 62 cavalier
60 cavalier, 1 ram, 132 levy + 2 magister + 2 bombardier, 36 crossbow
16 gryphon > 34 cavalier
160 levy + 2 magister + 2 chaplain + 2 bombardier, 50 crossbow
46 cavalier, 1 ram, 78 levy + 2 magister, 1 ram, 34 sergeant + 2 chaplain, 24 crossbow | 46 cavalier`;

// 12. Warden Moor: the shield wall at drill. Magisters everywhere, and every hard wave comes in two blows.
W.wardenmoor = `
30 levy + 1 magister
18 cavalier | 14 crossbow
22 sergeant + 1 magister
60 levy + 1 magister, 14 crossbow
9 gryphon
36 levy + 1 magister | 36 levy + 1 magister
40 crossbow + 1 magister
34 cavalier, 40 levy + 1 magister
30 sergeant + 1 magister + 1 chaplain + 2 bombardier
100 levy + 2 magister
18 gryphon | 30 cavalier
40 sergeant + 2 chaplain + 2 bombardier > 60 levy + 1 magister
70 levy + 1 magister, 20 crossbow | 70 levy + 1 magister
60 cavalier
1 ram, 110 levy + 2 magister + 2 bombardier, 24 crossbow
44 sergeant + 2 magister, 30 crossbow
24 gryphon | 60 levy + 1 magister
140 levy + 2 magister + 2 bombardier
40 cavalier, 1 ram, 50 sergeant + 1 magister + 2 chaplain + 2 bombardier
80 crossbow + 1 magister | 40 cavalier
1 ram, 90 levy + 1 magister + 2 bombardier, 1 ram, 90 levy + 1 magister
25 gryphon
60 sergeant + 2 magister + 3 chaplain | 60 cavalier
180 levy + 2 magister + 2 bombardier, 50 crossbow
50 cavalier, 1 ram, 120 levy + 2 magister, 30 crossbow | 1 ram, 60 sergeant + 1 magister + 2 chaplain | 18 gryphon`;

// 13. Ironford: the crossing. Horse to clear the ford, rams to hold it, and the column over after them.
W.ir3 = `
11 cavalier
34 levy + 1 magister, 11 crossbow
18 sergeant + 1 chaplain
18 cavalier, 32 levy
9 gryphon | 18 crossbow
84 levy + 1 magister
28 sergeant > 24 cavalier
56 crossbow
32 cavalier, 52 levy + 1 magister + 2 bombardier, 14 crossbow
14 gryphon
112 levy + 2 magister + 1 chaplain
46 sergeant + 2 chaplain + 2 bombardier, 36 crossbow
58 cavalier | 11 gryphon
146 levy + 2 magister, 36 crossbow
38 cavalier, 1 ram, 88 levy + 2 magister + 2 bombardier, 24 crossbow
56 sergeant + 1 magister + 2 chaplain
1 ram, 82 levy + 1 magister + 2 bombardier, 1 ram, 72 levy + 1 magister, 30 crossbow
15 gryphon | 38 cavalier
192 levy + 2 magister + 2 chaplain
68 cavalier, 2 ram, 68 sergeant + 1 magister + 2 chaplain + 2 bombardier
96 crossbow > 72 cavalier
1 ram, 76 levy + 1 magister + 2 bombardier, 1 ram, 76 levy + 1 magister, 1 ram, 38 levy, 38 crossbow
21 gryphon
86 sergeant + 3 chaplain + 2 bombardier > 122 levy + 1 magister
46 cavalier, 1 ram, 96 levy + 2 magister, 36 crossbow | 1 ram, 48 sergeant + 1 magister + 2 chaplain`;

// 14. Coldwater: the whole army takes its turn at four bridges. Massed bows, and rams that nothing slows.
W.coldwater = `
22 levy + 1 magister, 6 crossbow
22 crossbow
20 cavalier, 30 levy
20 sergeant + 2 chaplain
6 gryphon | 26 levy
56 levy + 1 magister, 32 crossbow
34 cavalier
38 sergeant + 1 magister > 54 levy
84 crossbow + 1 chaplain
130 levy + 2 magister
8 gryphon > 26 cavalier
50 sergeant + 3 chaplain, 40 crossbow
96 levy + 1 magister | 96 levy + 1 magister
92 cavalier
1 ram, 116 levy + 2 magister, 58 crossbow
76 sergeant + 2 magister
12 gryphon | 34 crossbow
44 cavalier, 1 ram, 62 levy + 1 magister, 1 ram, 62 levy + 1 magister, 36 crossbow
258 levy + 2 magister + 3 chaplain
146 crossbow > 72 cavalier
1 ram, 76 sergeant + 1 magister + 2 chaplain, 1 ram, 126 levy + 1 magister
19 gryphon
76 cavalier | 76 sergeant + 3 chaplain
1 ram, 68 levy + 1 magister, 1 ram, 68 levy + 1 magister, 1 ram, 46 levy, 68 crossbow
40 cavalier, 1 ram, 80 levy + 2 magister, 40 crossbow | 1 ram, 40 sergeant + 1 magister + 2 chaplain | 8 gryphon`;

// 15. The Citadel Gate: thirty waves at the King's own door, every company the army has, and the Lord Marshal last, behind a ram,
// in the middle of his household plate: the ram holds them all to his pace, so his banner is over every one of them.
W.ir5 = `
50 levy + 1 magister, 14 crossbow
24 cavalier, 30 levy
60 levy + 1 magister
26 sergeant + 1 chaplain, 20 crossbow
14 gryphon
30 cavalier, 70 levy + 1 magister, 20 crossbow
40 sergeant + 2 chaplain
60 crossbow | 30 cavalier
120 levy + 2 magister + 2 bombardier
20 gryphon > 36 cavalier
44 sergeant + 1 magister > 80 levy
70 cavalier
110 levy + 2 magister, 60 crossbow
24 gryphon | 50 levy + 1 magister
40 cavalier, 1 ram, 110 levy + 2 magister + 2 bombardier, 40 crossbow
60 sergeant + 3 chaplain
160 levy + 2 magister + 2 chaplain
1 ram, 80 levy + 1 magister + 2 bombardier, 1 ram, 80 levy + 1 magister, 60 crossbow
80 cavalier | 20 gryphon
130 crossbow + 2 magister
2 ram, 70 sergeant + 1 magister + 3 chaplain + 2 bombardier
200 levy + 2 magister, 60 crossbow
30 gryphon
70 cavalier, 1 ram, 100 levy + 1 magister + 2 bombardier, 1 ram, 100 levy + 1 magister, 60 crossbow
90 sergeant + 2 magister + 3 chaplain > 80 cavalier
110 levy + 1 magister, 50 crossbow | 110 levy + 1 magister, 50 crossbow
1 ram, 76 levy + 1 magister + 2 bombardier, 30 crossbow | 1 ram, 64 sergeant + 1 magister + 2 chaplain, 1 ram, 56 levy, 30 crossbow
100 cavalier | 27 gryphon
220 levy + 3 magister + 3 chaplain, 100 crossbow
60 cavalier, 1 ram, 110 levy + 2 magister, 1 ram, 70 levy, 60 crossbow | 18 gryphon | 1 ram, 60 sergeant + 1 marshal + 1 magister + 2 chaplain`;

export const TEXT = W;     // (scripts/player/tune.mjs, lint.mjs)
export const IRON_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
