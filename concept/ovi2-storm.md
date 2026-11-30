# Iron overhaul, concept round 2, panel 5: the storm (Ironford), look A

Painter `concept/ovi2-storm.js`, lab `ovi2-storm.html` (`?job=stills|loops&only=puddle|road|hall|board&opts=A&f=4`), copies of the
round-1 `ovi1-storm` files (their notes: `concept/ovi1-storm.md`, which still describe how the three layers are made). Nothing under `src/` is edited.

## What changed from round 1 (owner picked A)

- Look A is kept as pass 2 left it: cool slate grade, mirror puddle that reflects the foes in it, brown spate with short broken foam,
  tapered bolt with uneven segments, halls keep their own colours, bridge decks keep their stone.
- PARALYZE is now TODAY's tower shock (`weatherfx.js` `hallShocks`) in the yellow ramp (`#fffdf0 / #fff58a / #f6e03a / #c9b01c`):
  a glow on the ground at the base and 2-4 short jagged arcs that jump to a NEW place every frame (one frame in four skipped, as in
  the game), each arc in three layers (deep 3 px, pale 2 px, white 1 px) with a 2-px mote at its far end. The yellow rim, orbiting
  sparks, cage arcs and scan bands are gone.
  - On a foe or a soldier: the arcs live inside the figure's own box (spread = 1.1 x its width, height = 0.95 x its height, jump = 0.85 x
    its width), 3 arcs for the first third of the loop, then 2; the glow is an ellipse at the feet 0.85 x its width wide.
  - On a struck hall: the same, sized to the hall (0.8 x its width, 0.9 x its height, 4 arcs then 2) with a glow 1.2 x the base.
  - Each stroke's own arcs still run from the strike point to the stunned bodies (A kept those for the open stroke).
- The struck hall is the WIZARD SPIRE (the third hall placed, about 456,216): Knight Hall, Covert and River Watch are not targets any more.
- Each scene is staged on its own page run, on the clean gate road, so nothing else crowds it:
  `puddle` three foes in the pool, `road` one foe and one soldier (a Knight Hall man set down 22 units from the foe) stunned by a stroke
  on the grass beside the road, `hall` the Wizard Spire, `board` all of them together.

## Files (all in `.shots/`)

- Stills (f=4, the hot frame): `ovi2_storm_<puddle|road|hall|board>_<today|A>.png` (TODAY = the engine's own bolt, stun stars, hall shock).
- Loops, 24 frames, 6 x 4, 12 fps, 480 x 320 a frame: `ovi2_anim_storm_<puddle|road|hall>_A_c6r4_fps12.png` + `_still.png`.
  Stroke lands frame 3; the shock runs frames 4-18 and blinks out by 23, clean at 0 so it closes. The puddle jolts the bodies frames 3-8.

## Cost

The shock arcs are 2-4 short polylines a figure plus one dithered glow: live fillRects like today's `hallShocks` (no bake needed). A
foe or soldier needs the same code keyed on its box (`e.size` x 0.55 feet line, width from its `bucketHW`). The glow can be a baked
dither per size. Nothing here changes the engine; the puddle strike and the hall no-target rule are the lead's.

## Looked at / not checked / weak spots

- Looked at at 840 wide: the puddle, road and hall stills, and frames 3, 4, 6, 10 of the puddle loop, 3, 5, 8, 12 of the road and hall loops.
  On foes and the soldier the arcs read as short bright yellow dashes with a dithered glow under the feet: legible, not busy. On the
  Wizard Spire they are sparse and short (one to three dashes a frame after the skip rule) and read weaker than the glow; more arcs
  (6 instead of 4) would help if the owner wants it louder. They read as sparks more than zig-zags at this size, as today's do.
- The road scene was re-cropped (view 0.3) so the figures sit mid-frame; the stroke's ground ring lingers a few frames on the grass.
- NOT CHECKED: the board still, other suns, the `_after` frames, frames of the loops not named above, the loop seams (not measured this round).
- Weak: the spate reads brown and wide on the hall scene's top river (more like a dirt strip than today's blue water at 840 wide); the
  soldier stands close to the Wizard Spire's foot in the road scene.
