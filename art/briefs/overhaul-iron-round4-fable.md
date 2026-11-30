# Iron round 4: Fable's fixes for the weak spots (2026-11-29)

Owner's rule: the page shows the WEAK version beside the FIX. Before changing anything, copy each still / loop you
will re-render to the same name with `_weak` before `.png` (e.g. `ovi4_trees_wardenmoor_M_weak.png`), then re-render
the fixed one under the original name.

## 1. Trees (`concept/ovi4-trees.js`)
Deep broadleaves sample the same pixels as open ones; `deep()` at dk*0.4 does nothing visible to orange.
- Add `deepLeaf(c, dk)` for birch / rowan / oak / aspen (leave `deep()` for conifers): value x0.80 (dk 1) / x0.62
  (dk 2), then mix 12% / 24% toward #2a3a44. Targets at dk 2: oak #a8642c / #7e4826 / #4e3026; birch #a8923c /
  #7e7034 / #4c4a2c; rowan #84382a / #602c28 / #3e2428.
- Deep broadleaf masses `bias: -Math.min(1, dk)` (as conifers), losing the lit top step.
- Leaf litter under dk >= 1 trees: 40% of the count, same darkening. Aspen ignores dk (~line 377): pass it through.
- Check: no deep-wood pixel brighter than #bc6428. Keep one spruce in three, feet in front of the broadleaves.

## 2. Crags (`shrubDrift`, `concept/ovi4-crags.js`)
- `CR` = ["#2e1c22","#54242e","#6e2a34","#8a3a3c"] (wine); `RU` = ["#3a241c","#553222","#6e4226","#86542c"];
  `warm()` at half strength on shrub pixels.
- Lit pixels: hash > 0.3 -> > 0.8, top row only (j < 2).
- Olive on ~35% of clumps (R() < 0.35), rust 0.2.
- Clumps w 5-18 (5 + R()*14), h 3-6; one in four gets a twin 4-6 px east, 1 px lower; 2-3 notch pixels out of
  each top row; 1-2 olive flecks (#6a7438) inside.
- Keep threshold 0.3 away from rock feet so turf shows between; keep the feet clusters.

## 3. Places (`concept/ovi4-places.js`)
(a) Smoke (`smokeSpr`): N 20 -> 9; rad = (3 + p*11)*k; lean wind*p^1.5*h*0.3; wobble 1.5 + 4p;
a0 = min(1, p*5)*(1-p)^0.8; STEP [0.3,0.5,0.7,0.85]; bottom 6 px tinted warm (#c8a078 at 50%). Beacon h 130/140 ->
90, k 2.2. Forge: wind 0.9 -> 0.35, h 66 -> 44 (ends below the pavilion's eave).
(b) Pavilion: east roof slope and skirt c2 x0.72 (not I.oxD; keep I.oxD only for the 1.4-px eave shade); vx = w*0.24,
vy = -w*0.12; three gore stripes on the slope in I.oxL x0.72 parallel to the ridge-to-eave lines.
(c) Pit as a cut: north wall rock face 6 px (lip #c8c8cc, face #8a8a92, joints #5a5a64 every 9-13 px); a 5-px
crescent #4a4a56 under the NW rim; floor #6a6a74 with a bench line at 55% depth (1 px #cacace over 2 px #4e4e58);
three block scars 10x5 outlined #5a5a64; 6-8 pebbles SE; a 14x4 puddle #587486 SW; lit lip SE only; spoil halo <= 3 px.

## 4. Storm (`concept/ovi4-storm.js`)
(a) `shockArcs`: keep 1 px and curved; line Y[0], a 2x2 #fffbe0 mote at the end; hash on f >> 1 (each arc holds two
frames); skip % 3 -> % 4; L = clamp(w*0.3, 7, 12). Hall: n 5, arcs anchored on the silhouette edge (ax at cx +- w/2)
so half of each crosses dark grass; the struck hall's crop x0.88 while stunned.
(b) River: siltA 0.5 -> 0.3, silt [92,84,60]; scale a by the pixel's luminance (x0.6 where dark); a dithered sky
sheen #7f8c94 at 0.35 down the west third; spate flecks 16 -> 40 as 6-10 px streaks (#8a8468 at 0.5, head #f4eedb);
bank foam as broken 3-6 px runs #cfc8ae at 0.6 on outer bends only; a 1-px wet bank line #2e2a22.
(c) Feet: after staging, read P.tgt(man).b and the foe's b, shift man.y by the difference of the bottoms (b.y + b.h)
/ RES so both sole lines match.
