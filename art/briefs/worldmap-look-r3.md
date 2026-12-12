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
