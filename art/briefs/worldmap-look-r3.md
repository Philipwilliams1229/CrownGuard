# World map look, round 3: the owner's notes on the round-2 page (2026-12-12)

The owner's words, each with their phone screenshot (art/briefs/ref/worldmap-r3-*.png). Fix the named spot AND the
same fault anywhere else in your patch. Rules 1 and 5 are now rules for EVERY map patch.

1. Farmland (ref farm-oval, Greenwood): "Don't have these circular cuts on farmland. Makes it look like stickers.
   Should maybe have a minimum area size to avoid the tiny little plots."
   RULE: no farmland inside a round / oval / blob outline. Fields are bounded by real things (a road, a stream, a
   hedge line, a wood edge, a wall) with straight-ish, irregular sides; the outer edge of a farm is the plots' own
   edges. Minimum plot: about 14 x 10 map units (56 x 40 art px); no slivers; merge anything smaller.
2. River mouth (ref river-mouth, Greenwood): "This water connection makes no sense, looks broken."
   The wide channel pinches to a narrow square-cornered neck then widens. A river widens smoothly to the sea: no
   pinch, no square steps in the banks, water bands continuous through the mouth.
3. Glacier (ref glacier-lake, Rimewater): "Glacier doesn't connect properly with lake."
   The ice tongue must end IN the tarn across the tongue's full width: an ice front at the water, calved ice,
   meltwater; no gap of snow or a corner-only touch.
4. Fjord head (ref fjord-head, Rimewater): "I feel like this bay should be filled with water", "Up to where the
   boats are." Fill the fjord's head with water right up to the longships, which sit at the waterline. The streams
   end in that water.
5. Houses (ref house-on-road, Crownlands): "Careful with houses in the road."
   RULE: no building (or its yard fence) overlaps a road or path. Houses stand beside the road. Check every one.
6. Fog (ref fog, Hollowfen loop): "Fog moves too fast, do it at like half speed. Give it a bit longer of a path
   before turning. [B]ack around too if you can": half speed, a longer drift, and it comes back around in a smooth
   loop with no snap at the loop's seam. More FRAMES is fine.

Report: what you changed (art px), the checks you ran, NOT CHECKED items. Shots as before
(`worldmap-shot.cjs "worldmap-style-lab.html?mod=<name>&suns=golden,sunrise"`); the lead copies the old stills first.

## Later the same day (the owner, on the Crownlands picture)

7. "the bridges on crownlands dont line up great with the roads they connect."
   RULE for every map patch: a bridge's deck is the road continued: same centre line, same heading and same width as
   the road at both ends, the road running onto the deck with no sideways step, kink or gap; the bridge crosses the
   water square to the road's line there (bend the road before the bank, not on the deck).
8. "idk if this is final but the mountains above look very low res compared to everything else."
   The mountains along the Crownlands' north edge are big flat triangles. Redraw them at the patch's own detail:
   ridges and spurs, lit / mid / shaded planes by the rock rule, scree, snow lying in gullies, tree line; no flat
   facets larger than about 20 art px.

9. (the owner, after the Crownlands fixes: "thats great") "across the board the little triangles and circles in the
   rivers need some polish." These are the small things standing IN the water: the grey triangle where the Aldwater
   splits above Kingshold, the pale ovals (eyots, gravel bars, shoals, rocks) in the river arms, and their like in
   every patch. Today they are plain geometric shapes in one flat tone.
   RULE for every map patch: nothing in a river is a clean triangle, circle or oval. An island or bar is shaped by
   the flow (blunt, ragged upstream end; a tail tapering downstream; an uneven outline), sits in a ring of pale
   shallows that blends into the channel bands, has a wet darker edge, and a top that says what it is (gravel with a
   few stones, or grass / reeds / a bush or tree on a bigger one), lit on the sun's side and shaded on the other.
   A fork's point is land or shingle shaped the same way, not a wedge. A rock is a rock by the rock rule with a foam
   collar upstream and a short wake. In the loop, the flow marks part round them.

10. (the owner, on the Barrowfields) "the circles and laid down pillar things in the barrowfields also dont read like
    anything lol Idk what they are. Take them out or reqork." The round barrows (circles) and long barrows (laid-down
    pillars) do not read as burial mounds. Rework, and remove any that still do not read:
    - FEWER and BIGGER: about five or six king-barrows, not a scatter. No tiny ones, no tiny standing stones.
    - A round barrow is a grassy HILL: a tall dome in the meadow's own greens (lit NW flank, shaded SE flank, a long
      cast shadow), not a pale disc or ring. What says "tomb" is a dark stone DOORWAY on its south side: two upright
      slabs and a lintel round a black opening, a short stone-lined passage mouth, a few big kerb stones at the foot.
    - A long barrow is a long grassy RIDGE (same greens, highest at the door end, tapering away), with a stone
      facade of upright slabs and a black doorway at the high end. Never a pale bar: no stone along its length.
    - One may be broken open (goblin diggings: a dark trench into the mound, spoil heap, a ladder).
    - Test: at board size, with no label, it must read as "grass hill with a tomb door".

## Note 11 (2026-12-12): the Barrowfields' farm hamlet

Owner: "also in barrowfields i know we said square plots but that village inside the farms looks strange."

Reading: the hamlet sat in a dark green, stair-stepped cut-out of the field grid, houses dotted evenly with no street.
Rule for every map patch: a village among fields is built ALONG its lane (houses fronting the road, a small green at the
junction), each house with a long croft running back to a hedge; the fields begin where the crofts end. No
village-coloured block cut out of the fields, no stair-stepped grid-cell edges on fields or yards.

## Note 12 (2026-12-12): the barrows come out; the full map is next

Owner, after seeing the reworked barrows: "oh i see, yeah take those out. They dont look good and dont add much. The
barrows." All six barrows and the avenue are removed from the Barrowfields patch (plain meadow, quiet natural filler
only). Rule: no barrow mounds, standing stones or stone circles as map decoration unless the owner asks.

Same message: "But ok i think were about ready for the full map rework." The look round is closed; next is the whole
continent (plan: `art/briefs/worldmap-build-plan.md`, to be written).
