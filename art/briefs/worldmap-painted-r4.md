# The painted world map: the owner's fourth notes (2026-12-14)

On "Painted map fixes" Version 3 (pictures `p4_*`, words `scripts/worldmap-painted-r4-page.json`). Drawings rendered
over their pictures: `art/briefs/ref/painted-r4/drawn_<id>.png`; raw strokes `drawings.json` there. The rules at the top
of `art/briefs/worldmap-painted-r1.md` still bind. Map units; the map is 1520 x 1430.

- `p4_kh_s` (Kingshold's square): "Good fix". The road joins stand.
1. **`p4_gw_a` (the Kingsgate wall): "I think the angle of the towers is off. Can you take another look here?"** The
   wall runs up the screen (north-west to south-east) but its towers and curtain pieces do not sit on one believable
   line / lean: check each tower's foot against the wall line and the slope, the curtain's faces against the camera
   (LIFT 0.45 from the south), and that towers stand upright on the wall, evenly, not stepping sideways.
2. **`p4_im_a` (Ironmouth): "Fantastic only thing is they look kinda flat, like they do t have the back part of the
   wall or anywhere to stand."** The town's curtain walls are flat slabs: they need thickness, a wall-walk on top and
   an inner (back) face, like the long wall's new masonry. Applies to Kingshold's town wall too.
3. **`p4_kh_a` (Kingshold): "Can you make the city more tiered? Like how we did with the steps going from greenwood
   to crown lands. Then buff out the market area a bit more."** The city rises in terraces (stepped rock faces between
   tiers, streets climbing them by ramps / steps), the castle on the top tier; the market is a bigger, busier place.
4. **`p4_kh_g`, a ring at about (756-767, 770-778): "This house is in the water. Mirror it?"** The mill house by the
   south gate's bridge stands in the Aldwater: put it on the bank (mirror it to the other side of its race / wheel).
5. **`p4_lw_g`, two rings: "Great just make sure the whole gatehouse is visible "in front of" the wall. Also make sure
   the wall is connected the whole way. I circled the problems."** (a) at about (577-584, 1083-1099) the curtain and
   a drum tower are drawn OVER the gatehouse's west flanking tower: the whole gatehouse draws in front of the wall.
   (b) at about (558-567, 1087-1101) there is a GAP between the main curtain and the beach apron: the wall is one
   unbroken line from sea tower to sea tower (check every joint along its whole length, both walls).
6. **`p4_lw_m`, a ring at about (661-669, 1018-1037): "Should add some stairs on the top of the wall for these
   sections going up cliffs."** Where the wall climbs (the wall-walk changes height along a run), the walk is drawn
   as flights of steps, on both walls.
7. **`p4_th_a`, a line from the Dust Water's upper end north-east to the Hoarfirth's shore at about (1118,1066):
   "Yeah that's sick. Make this river connect to the bay though."** The Throne of Dust stands as it is. The Dust
   Water runs on from its spring to the bay along the drawn line: (1046,1102) -> (1063,1090) -> (1090,1074) ->
   (1118,1066). Water must still run downhill end to end (`node scripts/worldmap-downhill.mjs`).
