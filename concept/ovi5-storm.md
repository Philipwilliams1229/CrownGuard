# Iron round 5, storm (copies of ovi4: `concept/ovi5-storm.js`, `ovi5-storm.html`; shots `.shots/ovi5_*`)
Owner's picks kept: the puddle strike and the struck hall; feet aligned, bolt ends on the ground.
- Arcs: each starts AND ends on the silhouette (picked from the figure's / hall's own edge pixels), bows outward as one
  1-px white curve with a 2x2 mote at each landing, 5-16 px long, one frame in four skipped, held two frames.
- No glow circle under a struck hall or a stunned figure; on the road no ring or disc at all (the AOE is invisible; the bolt's
  foot is a small star). The puddle keeps its own irregular lit shape.
- Weak: at board size the arcs hug the outline and read as a faint sparkle; the round-4 versions (`ovi4_*`, glow under the figure) read
  louder. NOT CHECKED: loop frames other than 4, 6, 8, 9, 12, 13; seams.

## Yellow pass
Arcs recoloured: a 1-px saturated lemon line, a pale core pixel every other step, a 1-px amber edge on the side away from the body, 2x2 pale motes where each end lands. Bow 1.5x further out (control point 1.35 x chord), length up to 26 px, held 3 frames, 3-4 arcs on a hall, 1-3 on a figure. `_weak` copies keep the white version.
Weak: at board size the arcs read on figures and the hall as small yellow loops (clear in frames 4-13), but the hall's lean toward its base (most edge pixels lie there).

## Round 6: the paralyze crackle (owner: "make the arcs paths smaller ... like lower case c ... the paralyze effect from Pokemon sapphire")
`shockArcs` redrawn: small hooked sparks, each a lowercase c 4-7 px across (an arc of 200-260 degrees, lopsided, a slight spiral,
a 1-px zigzag kink on the bigger ones) whose gap faces the body, both ends on the silhouette. 1-px lemon line, a pale core pixel at
the crown, a 1-px amber edge outside the curl (deeper amber where it lies over a lit puddle). Each lives 1-2 frames, then pops up
elsewhere; 4-5 slots on a figure, 9 on a hall (a slot goes dark now and then; never two within 10 px). Placed by DIRECTION round
the outline (`edgeRing` + `atAngle`), top included: the outer outline only (no door / window holes), loose mask bits under 40% of
the biggest piece dropped, health bars above the head skipped, no sparks under a figure's soles or a hall's footing.
`_r5` copies keep the round-5 loops. Weak: on the lit puddle's brightest frames (5-8) the sparks on the soldiers' lower halves
are faint; at board size the hall's sparks are small yellow specks along its sides; a hall's lower-left foot spark lands beside
its foot stone.

## Round 7 (owner: "All the arcs look the same ... some a bit longer path ... some on the front of the soldier and tower")
About a third of the outline sparks are crooked arcs 9-16 px (1-2 one-pixel kinks) from one outline pixel to another,
bulging to whichever side keeps the path's middle off the silhouette (else a c-hook instead). New arcs crawl over the FRONT
(`E.inner`): 6-11 px on a figure (1-2 at once), 7-14 px on a hall (2-3), the whole path on solid body (1 px clear of holes on
a figure, 2 on a hall: off doors and windows). `_r6` copies keep round 6.
