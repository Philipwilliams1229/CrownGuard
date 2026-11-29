# Iron overhaul, concept round 4, panel 5: the storm (Ironford), look A

Painter `concept/ovi4-storm.js`, lab `ovi4-storm.html` (`?job=stills|loops&only=puddle|road|hall&opts=A&f=4`), copies of the
round-2 `ovi2-storm` files (how the layers are made: `concept/ovi1-storm.md`). Nothing under `src/` is edited.

## The owner's three notes (round 4) and what was done

1. **Paralyze arcs rounder, thinner, fewer, shorter**: each arc is now ONE 1-px line (pale lemon) along a quadratic curve with
   a bulge, ~0.3 x the figure's width long, with a single white-hot pixel at the end; one arc fewer than before (1 on a foe or
   soldier late in the loop, 2 at the start; hall 3 then 1) and one frame in three skipped. The ground glow under the body stays.
2. **"The impact looks to be in the air"**: the stroke now lands ON THE ROAD between the soldier and the foe (the strike's y is the
   figures' feet line), and the stroke's radius (45 units, flattened to 0.5) lies lit on the dry ground: it grows out over 3-4
   frames, holds, then fades by frame 17, with a one-pixel lemon ring on its rim. It is painted in the ground pass, UNDER the
   bodies, so figures standing in the radius are visibly inside the light. In the puddle scene the light fills the puddle's own
   irregular shape instead (unchanged from round 2, flags showing through).
3. **No thin arcs from the strike to the figures**: removed everywhere (puddle and road).

Also: staged foes are plain levies with their fight / hold / flash fields cleared, because a held foe drew pale and ghost-like
in the pool.

## Files (`.shots/`)

- Stills (f=4): `ovi4_storm_<puddle|road|hall>_A.png` and `_today.png`.
- Loops (24 frames, 6 x 4, 12 fps, 480 x 320 a frame): `ovi4_anim_storm_<puddle|road|hall>_A_c6r4_fps12.png` + `_still.png`.

## Weak spots

- The road scene's crop frames the strike in the top third, with the Wizard Spire's roof below it.
- Arcs are now very small at board size: a 1-px curve beside a 20-px foe reads as a faint crackle; the glow under the feet carries
  the paralyze. If the owner wants them more visible, the dial is `n` and `L` in `shockArcs`.
- The soldier's feet line is a little below the foe's (a unit's `y` was taken as the feet).
- Same as round 2: the brown spate reads more like a dirt strip on the hall scene's river.

## Fable's pass (item 4 of `art/briefs/overhaul-iron-round4-fable.md`)

Before / after pairs kept: every `ovi4_storm_<scene>_A.png` and loop has a `_weak` twin (the version before this pass).
- Arcs: still 1 px and curved, now white-hot (`#fffdf0`) with a 2x2 `#fffbe0` mote at the end, each arc held two frames, one in four
  skipped, 7-12 px long. The struck hall gets 5 arcs anchored on its silhouette edge (half of each crosses the dark grass) and its
  stone is x0.88 while stunned.
- River: lighter silt (0.3, `[92,84,60]`, less on dark pixels), a dithered sky sheen down the west third, 40 short 6-10 px streaks,
  broken 3-6 px foam runs on the outer bends only, a 1-px wet bank line: it reads as grey-brown water, not a dirt strip.
- Road scene: the soldier's sole line is matched to the foe's (`fixSole`: bottoms of both boxes read, the soldier shifted, the scene
  re-prepared).
- NOT CHECKED: loop frames of the fixed version (only the three stills were looked at), the loop seams.
