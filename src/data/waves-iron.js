// ============ THE IRON MARCHES' WAVES, WRITTEN BY HAND ============
// (2026-12-22, the owner's balance pass: art/briefs/balance-iron.md.) The language, and what a good wave is, are at the top of
// waves-greenwood.js. This is an ARMY, not a horde, so it leaves the wood in marching order:
//   HORSE, THEN THE RAM, THEN THE FOOT, THEN THE BOWS: "20 cavalier, 1 ram, 60 levy + 1 magister, 14 crossbow". The horse
//     has ridden your first knights down before the ram arrives; nobody on foot passes a ram, so the column walks in its lee;
//     the crossbows come out behind the column's middle and shoot your knights over its heads. A second ram leads a second
//     column ("..., 1 ram, 40 levy"). Never a ram before wave 15 of a level, never more than three in a wave (the owner's rules).
//   A magister (`+`) walks inside every column of about 35 heads and more, two in about 70 (the owner's rule). Inside levies he
//     makes shields faster than single arrows strip them; inside sergeants he makes plate that magic can't touch.
//   A chaplain (`+`) goes where bodies live long enough to be mended: sergeants first, big columns next, never a few levies.
//   `>`: what is slow draws the fire while the faster passes it: sergeant 60, crossbow 74, levy 78, gryphon 88, cavalier 120.
//   A plain gryphon flight or horse charge after a `|` is the second blow, for a line still busy with the first.
// What each level teaches: shields, crossbows, plate (1), horse and gryphons (2), the magister (3), the chaplain and the first
// ram (4). After that nothing is new and every level is about one thing the army does well.
import { readWaves } from "./wave-lines.js";

const W = {};

// 1. The King's Road: shields up, in step. Levies, their crossbows, the first few suits of plate.
W.ir1 = `
14 levy
20 levy
16 levy, 4 crossbow
30 levy
3 sergeant > 14 levy
20 levy | 20 levy
14 crossbow
40 levy, 8 crossbow
8 sergeant
26 levy, 14 crossbow
7 sergeant > 34 levy
56 levy
28 levy, 8 crossbow | 28 levy
14 sergeant, 12 crossbow
12 sergeant > 44 levy
36 levy, 22 crossbow
64 levy | 24 crossbow
20 sergeant
70 levy, 16 crossbow
16 sergeant > 50 levy, 14 crossbow | 44 levy`;

// 2. The Muster: the drill field. The first horse, the first wings, a few and then a charge.
W.muster = `
18 levy
20 levy, 6 crossbow
4 cavalier
8 cavalier, 18 levy
3 gryphon
30 levy > 6 cavalier
12 sergeant
14 cavalier
6 gryphon, 24 levy
18 crossbow > 10 cavalier
48 levy, 10 crossbow
14 sergeant > 7 gryphon
20 cavalier | 14 cavalier
50 levy > 8 gryphon
16 cavalier, 14 sergeant
60 levy, 20 crossbow
12 gryphon | 12 gryphon
26 cavalier, 40 levy
20 sergeant > 60 levy
22 cavalier, 54 levy, 14 crossbow | 12 gryphon`;

// 3. Stonewatch: bows that outrange your knights, and the first Aegis Magister inside their column.
W.ir2 = `
18 levy, 6 crossbow
16 crossbow
26 levy + 1 magister
10 sergeant, 12 crossbow
12 cavalier, 14 levy
22 levy, 22 crossbow
7 gryphon, 16 levy
40 levy + 1 magister, 10 crossbow
34 crossbow
14 sergeant > 14 cavalier
12 gryphon
50 levy + 1 magister, 18 crossbow
20 cavalier, 28 crossbow
18 sergeant + 1 magister
44 crossbow | 10 gryphon
64 levy + 1 magister, 22 crossbow
16 sergeant > 60 levy
26 cavalier | 40 crossbow
14 gryphon, 50 levy + 1 magister
20 cavalier, 18 sergeant + 1 magister > 60 levy, 34 crossbow`;

// 4. Brinewick: the field chaplains, praying over plate. The first siege ram rolls down the sea-dyke at the fifteenth.
W.brinewick = `
22 levy, 6 crossbow
8 sergeant
10 cavalier, 18 levy
12 sergeant + 1 chaplain
34 levy, 12 crossbow
6 gryphon > 14 cavalier
44 levy + 1 magister
14 sergeant + 1 chaplain > 26 levy
24 cavalier
26 levy, 26 crossbow
18 sergeant + 2 chaplain
10 gryphon | 34 levy + 1 magister
20 cavalier, 40 levy, 10 crossbow
16 sergeant + 1 chaplain > 50 levy
1 ram
70 levy + 1 magister, 16 crossbow
24 sergeant + 2 chaplain
1 ram, 44 levy + 1 magister, 16 crossbow
30 cavalier | 12 gryphon
20 cavalier, 1 ram, 54 levy + 1 magister, 14 crossbow | 18 sergeant + 2 chaplain`;

// 5. Kestrel Head: the sky. Flights off the strait, more each time; the Gryphon Marshal leads the last (levels-iron.js `lieut`).
W.kestrel = `
20 levy, 10 crossbow
6 gryphon
12 cavalier, 18 levy
10 gryphon
12 sergeant + 1 chaplain
40 levy + 1 magister > 6 gryphon
8 gryphon | 8 gryphon
18 cavalier, 14 crossbow
50 levy, 16 crossbow
18 sergeant > 12 gryphon
18 gryphon
60 levy + 1 magister, 14 crossbow
26 cavalier | 12 gryphon
20 sergeant + 2 chaplain > 40 levy
24 gryphon
1 ram, 44 levy + 1 magister, 16 crossbow
30 cavalier, 40 levy > 12 gryphon
16 gryphon | 16 gryphon
24 sergeant + 2 chaplain, 24 crossbow
80 levy + 2 magister > 16 gryphon
40 cavalier
1 ram, 60 levy + 1 magister, 20 crossbow | 14 gryphon
30 gryphon
26 sergeant + 2 chaplain > 70 levy + 1 magister
20 cavalier, 1 ram, 60 levy + 1 magister, 14 crossbow | 10 gryphon`;

// 6. Blackcliff: everything that is quick. Horse on the ring road and wings across the cove, together.
W.blackcliff = `
24 levy, 10 crossbow
10 cavalier, 16 levy
8 gryphon
10 sergeant > 12 cavalier
36 levy + 1 magister, 8 crossbow
22 cavalier
14 gryphon, 20 levy
14 sergeant + 1 chaplain > 8 gryphon
50 levy > 18 cavalier
18 cavalier | 18 cavalier
60 levy + 1 magister, 16 crossbow
20 gryphon
22 sergeant > 20 cavalier
70 levy + 1 magister > 14 gryphon
34 cavalier, 1 ram, 40 levy + 1 magister
22 gryphon | 16 cavalier
26 sergeant + 2 chaplain, 24 crossbow
50 cavalier
80 levy + 2 magister, 20 crossbow | 18 gryphon
30 cavalier, 1 ram, 60 levy + 1 magister, 16 crossbow | 16 gryphon > 22 cavalier`;

// 7. Undercliff: three lanes and a column in each. Long files of levies under the magisters' shields.
W.undercliff = `
34 levy
24 levy, 14 crossbow
12 sergeant > 24 levy
44 levy + 1 magister
16 cavalier, 26 levy
30 levy, 10 crossbow | 30 levy, 10 crossbow
16 sergeant + 1 chaplain
70 levy + 1 magister
14 gryphon, 34 levy
10 gryphon > 24 cavalier
60 levy + 1 magister, 24 crossbow
20 sergeant + 2 chaplain > 50 levy
50 levy + 1 magister | 50 levy + 1 magister
30 cavalier, 36 crossbow
1 ram, 70 levy + 1 magister, 18 crossbow
22 gryphon | 44 levy + 1 magister
28 sergeant + 2 chaplain
110 levy + 2 magister
1 ram, 50 levy + 1 magister, 1 ram, 40 levy, 20 crossbow
26 cavalier, 1 ram, 80 levy + 2 magister, 24 crossbow | 22 sergeant + 2 chaplain > 50 levy`;

// 8. Ironmouth: the rams. None till the fifteenth; before it the army that will walk in their lee, and the horse that opens the road.
W.ironmouth = `
30 levy, 8 crossbow
12 sergeant > 20 levy
18 cavalier
46 levy + 1 magister, 10 crossbow
14 sergeant + 1 chaplain, 14 crossbow
12 gryphon | 30 levy
26 cavalier, 36 levy + 1 magister
44 crossbow
24 sergeant + 2 chaplain
80 levy + 2 magister
18 gryphon > 20 cavalier
70 levy + 1 magister, 30 crossbow
30 sergeant > 50 levy
40 cavalier | 16 gryphon
1 ram, 60 levy + 1 magister, 20 crossbow
90 levy + 2 magister, 24 crossbow
30 cavalier, 2 ram, 60 levy + 1 magister
34 sergeant + 3 chaplain | 20 gryphon
1 ram, 60 levy + 1 magister, 1 ram, 50 levy, 24 crossbow
36 cavalier, 1 ram, 60 levy + 1 magister, 1 ram, 60 levy + 1 magister, 1 ram, 30 sergeant + 2 chaplain, 24 crossbow`;

// 9. Gallows Cross: plate. Knight-sergeants in every wave that matters, and what hides behind them.
W.gallowscross = `
10 sergeant
36 levy, 10 crossbow
16 sergeant > 20 levy
20 cavalier
18 sergeant + 1 chaplain
50 levy + 1 magister
14 gryphon, 20 crossbow
24 sergeant > 24 cavalier
60 levy + 1 magister, 20 crossbow
28 sergeant + 1 magister
40 cavalier
22 gryphon | 40 levy
34 sergeant + 2 chaplain > 60 levy
90 levy + 2 magister
1 ram, 34 sergeant + 1 chaplain
50 crossbow > 26 cavalier
40 sergeant + 1 magister, 24 crossbow
30 gryphon
1 ram, 80 levy + 2 magister, 20 crossbow
40 sergeant + 3 chaplain | 30 cavalier
110 levy + 2 magister, 30 crossbow
50 sergeant > 24 gryphon
34 cavalier, 1 ram, 40 sergeant + 1 magister + 2 chaplain
120 levy + 2 magister | 24 gryphon
30 cavalier, 1 ram, 80 levy + 1 magister, 1 ram, 50 sergeant + 1 magister + 2 chaplain, 34 crossbow`;

// 10. Greyhelm Pass: the prayers. Chaplains in every company, so what you only wound walks on whole.
W.ir4 = `
14 sergeant + 1 chaplain
40 levy, 12 crossbow
22 cavalier
40 levy + 1 chaplain + 1 magister
20 sergeant + 2 chaplain
30 crossbow, 14 gryphon
24 sergeant + 1 chaplain > 40 levy
80 levy + 1 magister + 2 chaplain
34 cavalier | 12 gryphon
30 sergeant + 2 chaplain, 24 crossbow
70 levy + 1 magister, 34 crossbow
26 gryphon
36 sergeant + 3 chaplain
50 cavalier, 40 levy + 1 magister
1 ram, 80 levy + 1 magister + 2 chaplain, 20 crossbow
44 sergeant + 2 chaplain > 26 gryphon
110 levy + 2 magister + 2 chaplain
70 crossbow | 30 cavalier
1 ram, 44 sergeant + 1 magister + 3 chaplain
36 gryphon
40 cavalier, 1 ram, 80 levy + 1 magister, 30 crossbow
130 levy + 2 magister + 3 chaplain
54 sergeant + 3 chaplain | 70 levy > 20 gryphon
1 ram, 70 levy + 1 magister, 1 ram, 70 levy + 1 magister, 40 crossbow
40 cavalier, 1 ram, 100 levy + 2 magister + 2 chaplain, 1 ram, 50 sergeant + 3 chaplain, 34 crossbow`;

// 11. Crowstair: the horse. Charges down the long traverses, in front of the foot, through it, and after it.
W.crowstair = `
14 cavalier
40 levy, 14 crossbow
18 sergeant > 14 cavalier
50 levy + 1 magister
30 cavalier
24 crossbow, 14 gryphon
24 cavalier, 50 levy + 1 magister
28 sergeant + 2 chaplain
24 cavalier | 24 cavalier
90 levy + 2 magister, 20 crossbow
24 gryphon > 24 cavalier
36 sergeant + 1 magister > 30 cavalier
120 levy + 2 magister
56 cavalier
40 cavalier, 1 ram, 80 levy + 1 magister, 24 crossbow
44 sergeant + 3 chaplain, 40 crossbow
32 gryphon | 40 cavalier
130 levy + 2 magister > 40 cavalier
1 ram, 60 levy + 1 magister, 1 ram, 60 levy, 40 crossbow
50 sergeant + 2 chaplain > 50 cavalier
50 cavalier | 50 cavalier
50 cavalier, 1 ram, 110 levy + 2 magister, 30 crossbow
40 gryphon > 44 cavalier
160 levy + 2 magister + 2 chaplain, 50 crossbow
60 cavalier, 1 ram, 100 levy + 2 magister, 1 ram, 44 sergeant + 2 chaplain, 30 crossbow | 60 cavalier`;

// 12. Warden Moor: the shield wall at drill. Magisters everywhere, and every hard wave comes in two blows.
W.wardenmoor = `
40 levy + 1 magister
18 cavalier | 14 crossbow
22 sergeant + 1 magister
60 levy + 1 magister, 14 crossbow
20 gryphon
36 levy + 1 magister | 36 levy + 1 magister
40 crossbow + 1 magister
34 cavalier, 40 levy + 1 magister
30 sergeant + 1 magister + 1 chaplain
100 levy + 2 magister
28 gryphon | 30 cavalier
40 sergeant + 2 chaplain > 60 levy + 1 magister
70 levy + 1 magister, 20 crossbow | 70 levy + 1 magister
60 cavalier
1 ram, 110 levy + 2 magister, 24 crossbow
44 sergeant + 2 magister, 30 crossbow
40 gryphon | 60 levy + 1 magister
140 levy + 2 magister
40 cavalier, 1 ram, 50 sergeant + 1 magister + 2 chaplain
80 crossbow + 1 magister | 40 cavalier
1 ram, 90 levy + 1 magister, 1 ram, 90 levy + 1 magister
50 gryphon
60 sergeant + 2 magister + 3 chaplain | 60 cavalier
180 levy + 2 magister, 50 crossbow
50 cavalier, 1 ram, 120 levy + 2 magister, 30 crossbow | 1 ram, 60 sergeant + 1 magister + 2 chaplain | 30 gryphon`;

// 13. Ironford: the crossing. Horse to clear the ford, rams to hold it, and the column over after them.
W.ir3 = `
20 cavalier
44 levy + 1 magister, 14 crossbow
22 sergeant + 1 chaplain
24 cavalier, 40 levy
18 gryphon | 24 crossbow
80 levy + 1 magister
30 sergeant > 24 cavalier
50 crossbow
36 cavalier, 60 levy + 1 magister, 16 crossbow
28 gryphon
110 levy + 2 magister + 1 chaplain
40 sergeant + 2 chaplain, 30 crossbow
60 cavalier | 20 gryphon
120 levy + 2 magister, 30 crossbow
40 cavalier, 1 ram, 90 levy + 2 magister, 24 crossbow
50 sergeant + 1 magister + 2 chaplain
1 ram, 80 levy + 1 magister, 1 ram, 70 levy + 1 magister, 30 crossbow
40 gryphon | 50 cavalier
150 levy + 2 magister + 2 chaplain
60 cavalier, 2 ram, 60 sergeant + 1 magister + 2 chaplain
80 crossbow > 60 cavalier
1 ram, 80 levy + 1 magister, 1 ram, 80 levy + 1 magister, 1 ram, 40 levy, 40 crossbow
56 gryphon
70 sergeant + 3 chaplain > 100 levy + 1 magister
60 cavalier, 1 ram, 110 levy + 2 magister, 1 ram, 60 sergeant + 2 chaplain, 1 ram, 50 levy, 50 crossbow`;

// 14. Coldwater: the whole army takes its turn at four bridges. Massed bows, and rams that nothing slows.
W.coldwater = `
50 levy + 1 magister
30 crossbow
26 cavalier, 40 levy
26 sergeant + 2 chaplain
24 gryphon | 30 levy
70 levy + 1 magister, 40 crossbow
40 cavalier
36 sergeant + 1 magister > 50 levy
80 crossbow + 1 chaplain
130 levy + 2 magister
34 gryphon > 40 cavalier
50 sergeant + 3 chaplain, 40 crossbow
80 levy + 1 magister | 80 levy + 1 magister
70 cavalier
1 ram, 120 levy + 2 magister, 60 crossbow
60 sergeant + 2 magister
50 gryphon | 50 crossbow
50 cavalier, 1 ram, 70 levy + 1 magister, 1 ram, 70 levy + 1 magister, 40 crossbow
180 levy + 2 magister + 3 chaplain
120 crossbow > 60 cavalier
1 ram, 60 sergeant + 1 magister + 2 chaplain, 1 ram, 100 levy + 1 magister
60 gryphon
80 cavalier | 80 sergeant + 3 chaplain
1 ram, 90 levy + 1 magister, 1 ram, 90 levy + 1 magister, 1 ram, 60 levy, 90 crossbow
70 cavalier, 1 ram, 130 levy + 2 magister, 1 ram, 70 sergeant + 1 magister + 3 chaplain, 1 ram, 40 levy, 80 crossbow | 40 gryphon`;

// 15. The Citadel Gate: thirty waves at the King's own door, every company the army has, and the Lord Marshal last, behind a ram,
// in the middle of his household plate: the ram holds them all to his pace, so his banner is over every one of them.
W.ir5 = `
50 levy, 14 crossbow
24 cavalier, 30 levy
60 levy + 1 magister
26 sergeant + 1 chaplain, 20 crossbow
24 gryphon
30 cavalier, 70 levy + 1 magister, 20 crossbow
40 sergeant + 2 chaplain
60 crossbow | 30 cavalier
120 levy + 2 magister
34 gryphon > 36 cavalier
44 sergeant + 1 magister > 80 levy
70 cavalier
110 levy + 2 magister, 60 crossbow
50 gryphon | 50 levy + 1 magister
40 cavalier, 1 ram, 110 levy + 2 magister, 40 crossbow
60 sergeant + 3 chaplain
160 levy + 2 magister + 2 chaplain
1 ram, 80 levy + 1 magister, 1 ram, 80 levy + 1 magister, 60 crossbow
80 cavalier | 40 gryphon
130 crossbow + 2 magister
2 ram, 70 sergeant + 1 magister + 3 chaplain
200 levy + 2 magister, 60 crossbow
70 gryphon
70 cavalier, 1 ram, 100 levy + 1 magister, 1 ram, 100 levy + 1 magister, 60 crossbow
90 sergeant + 2 magister + 3 chaplain > 80 cavalier
110 levy + 1 magister, 50 crossbow | 110 levy + 1 magister, 50 crossbow
1 ram, 90 levy + 1 magister, 1 ram, 80 sergeant + 1 magister + 3 chaplain, 1 ram, 80 levy, 70 crossbow
100 cavalier | 60 gryphon
220 levy + 3 magister + 3 chaplain, 100 crossbow
70 cavalier, 1 ram, 120 levy + 2 magister, 1 ram, 80 levy, 70 crossbow | 40 gryphon | 1 ram, 70 sergeant + 1 marshal + 1 magister + 3 chaplain`;

export const TEXT = W;     // (scripts/player/tune.mjs, lint.mjs)
export const IRON_WAVES = Object.fromEntries(Object.entries(W).map(([id, t]) => [id, readWaves(t)]));
