# Iron round 4, panel 1: TREES (2026-11-29)
Copies `concept/ovi4-trees.js` (= ovi3's) and `ovi4-trees.html`. Owner's notes: no trees on Kestrel's beach; falling leaves halved again; the DEEP wood gets red / orange / yellow broadleaves too, swapping out some pines.
- Beach: every tree whose foot is on sand (`onSand`) or within 50 units of the sea (`inSea(x, y, 50)`) is dropped before the shot (wood and moor); Kestrel's beach is clear.
- Deep wood (rows 2 and 3, drawn with colour dk 0 so rowan / oak / larch / aspen keep their true reds, oranges and golds, a little smaller): row 2 larch 17 / rowan 17 / oak 12 / aspen 6 / pine 6 / spruce 42%; the roof row larch 14 / rowan 12 / oak 8 / aspen 6 / spruce 60%. Conifers stay dark green; the edge row is round 3's.
- Leaves: 3 drifting leaves / needles per larch or broadleaf (round 3: 6, round 2: 12).
Shots `.shots/ovi4_trees_{wardenmoor,kestrel}_M[_golden].png`, loop `ovi4_anim_trees_leaves_M_c5r4_fps10.png`. Wind loops are round 3's (unchanged).
Weak: deep broadleaves lose their cool depth tint, so the wood is brighter at the back; sway poses re-sculpted in the lab.

## Fable's fix for the bright deep wood (same day)
`deepLeaf(c, dk)` (value x0.80 at dk 1, x0.62 at dk 2, then a 12% / 24% mix toward #2a3a44) for rowan, oak, birch, aspen and larch; the deep rows pass their real dk again;
deep broadleaf masses take `bias: -min(1, dk)` (no lit top step); leaf litter under dk >= 1 trees is 40% of the count and darkened the same; one spruce in three in the deep wood stands 9
units in front. The old stills are kept beside the new as `ovi4_trees_*_weak.png`. NOT machine-checked: "no deep pixel brighter than #bc6428" (a crude scan can't tell deep from edge trees); judged by eye.
