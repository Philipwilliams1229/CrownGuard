## Recommendation: untangle by plan, not by style. Six changes, all in `layout()` / `plan()` of `/home/user/CrownGuard/concept/castle-city-g2.js`.

I read all 21 crops and the whole-screen shot. Nothing below is rendered or tested; measures come from the code and the shots, and the gate-tower positions are my own arithmetic. Check them in the first bake.

**What tangles today (the cause, not the symptom)**
- Every run is drawn from tower centre to tower centre. At 42 degrees anything south of a tower draws over its south face, so the palisade and walk appear to climb each watch tower like a rope ladder, spiral through each drum, and slice each blockhouse deck.
- The V jogs (750 -> 778 -> 750) eat 28 of the ~65 units of town in sight and show one leg from behind on stilts. The small S-kinks (756/764/751) read as a wobbly boardwalk.
- The Watch Oak is five things in one spot: trunk, boughs, deck and stair, house, crown, plus a rope bridge crossing a roof and the walk. Its sprite is 118 units wide at x 813-824, so the crown also covers the wall.
- Houses are packed until full (gap 4-6 in plan). A house hides ~20 units of screen north of itself, so every roof sits on the next house's front.

**1. Wall: one straight line, x = 762, both sides of the gate**
- Remove every V jog and S-kink. One bend a flank only: the run to the gate's north tower flank (757, -57), and the existing diagonal from the south gate tower (817, 42) to the first drum at (762, +110).
- Banners move from palisade faces to the towers' south faces.

**2. Towers stand OUTSIDE the line, touching it; no palisade inside any tower's footprint**
- Watch tower (square, roofed; keep its 22-30 degree turn): centre 12 west of the line (x 750). Its townward corner touches the walk; a dark door there at walk height.
- Drum (open, round): radius 12 (was 14.2), centre 13 west (x 749). The palisade stops at the ring, with a 6-unit gap in the ring's pickets on the town side and three plank steps up from the walk.
- Remove the "yard" blockhouse outright. It is the worst deck tangle and its mason is gone; wizards and the spare ballista take the drums.
- Pitch 110 +/- 10 along the wall, alternating drum and watch, counted from each flank's end.
- Remove the drum at -128: it stacks on the gate's hoarding drum as a double barrel. No wall tower within 105 of the gate's centre on the north.
- Skip any tower within 45 (y) of the hall's porch.
- Water gate: a stone block that replaces the wall for its width; the palisade butts its ends.

**3. Wall walk: one unbroken deck at z 20.5, x 762-771**
- It passes behind every tower, never through, under or over one.
- It ends only at a door in each gate tower's flank.
- One ladder a run. Nothing else in the air anywhere: no bridges, no second walk.

**4. Watch Oak: a tree and nothing else**
- Remove the tree house, its deck, struts, winding stair, hoist, crow's nest with its flag, and the rope bridge (and the +10 "tall" tower it needed).
- Trunk at x = 830, so the crown's left edge (~771) clears the walk.
- A bare green of radius 26 round the trunk. Nothing taller than a fence in the crown's screen box (66 wide, from 26 to 100 north of the trunk).
- Keep the falling leaves, hens and a bench at the roots.

**5. Moot hall: same building, same -48 degree turn, room round it**
- Centre x = 822, 165-200 from the gate's centre, on the side with more board.
- Forecourt: 22 units clear before the porch steps (no house, garden, tower, pole).
- No house in its screen shadow (50 units north across its width) and none tucked behind the gable.

**6. Houses: two columns, 8-10 in sight a board (about half of today)**
- Lane at x = 812 +/- 4 (was 803 +/- 7).
- West column: centres x 792, w 20-24, d 14-17, at least 9 clear of the walk.
- East column: centres x >= 832, roofs half under the tray.
- Pitch at least 40 (board y) between houses in a column; the east column staggered by 20.
- Doors on the south wall, turned 14-30 degrees toward the lane.
- No loft storeys in the west column.
- Small things (woodpiles, ricks, washing, plots): half as many, only beside a door, never in the 9 units under the walk.

**7. Trees in the strip**
- The Watch Oak, plus at most two back-row oaks a board at x >= 832, at least 120 apart.
- Remove the three inside-wall oaks at x 768-772, the pine at 838, and the oaks at (829, -24) and (836, 98) beside the gate towers.
- Apples (orchard) and bushes stay.
- No crown's screen box may touch wall, walk, tower, gate, hall or a roof.

**Rules for all eight cities**
1. Towers flank the wall from outside; the wall never enters a tower's footprint.
2. One walk, one height, unbroken, behind the towers.
3. At most one bend a gate flank; straight otherwise.
4. Nothing built in or on a tree. Nothing on another building, except the gate's warden house.
5. Nothing spans the air between two structures.
6. The screen-shadow rule: a thing z tall hides 0.74 x z of screen to its north; nothing with a front stands there.
7. Each landmark gets a clear forecourt of 22.
8. Big trees only in the back row, their crown box empty.
9. Houses in columns at 40 pitch, doors to the camera.
10. No two wall towers of the same kind adjacent; none within 105 of the gate.

**Watch for**
- Rerun `node scripts/build-city.mjs forest` after the change: it regenerates `src/data/citySpots.js`, so shot origins move. Run `--endure` on the seven levels.
- Drums reach to about x 735, as today. Confirm no hall footing collides on boards with a tight right edge.
- Gullwick's sea and the river boards: the straight line at 762 must still clear `inSea` / `inRiver`; the river layout's own x values need the same shift.
- The whole-screen shot shows the hero's tiles covering the strip's foot. Put no landmark in the bottom 90 units of a board.
- Pilot on gw1 (The Vale Road, Greenwood 1) and Gullwick Sands (Greenwood 3) before all seven.