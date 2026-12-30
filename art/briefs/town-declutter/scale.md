**SCALE, CAMERA, DEPTH ORDER.** Nothing in the repo was changed. I looked at all 21 pictures, plus battle shots I staged on gw1, foxmere and gullwick (foes moved to the gate, castle crews bought). In the `_a/_b/_c` pictures 6.63 px = 1 board unit. "g2" = `concept/castle-city-g2.js`, "idx" = `src/render/city/index.js`. The fixes are reasoned from code and pictures, not test-baked.

**Correct already, leave alone:** foes going under the arch are clipped cleanly, `goin` included. Gate Guards and the crews' feet on the decks and walks are right. The pond, ducks and wash lines are a fair size.

## Ranked faults

**1. The palisade runs through the towers. Every board, 4-6 times.**
- See gw1_a (370,1290), foxmere_a (360,860), gullwick_b (430,340) and every square yard. A line of log points crosses each deck, climbs the tower's south face to the eave, and cuts the yard's banner to a sliver (foxmere_b 380,530).
- Cause: g2:281 calls `run(PATH[i],PATH[i+1])` from tower centre to tower centre. Log heads reach z 32-35 (g2:276); deck floors are at z 27-30 (g2:285-286).
- Fix: in `run`, pull each end that is a tower back along the run, in world units: deck 15.5, watch 11.5, yard 14 (24 along its long side). Clear the walk and rail the same way. Move the yard banner (g2:286) from u 0 to u -12.

**2. Townsfolk are twice their doors.**
- Measured on screen: woman 14.2 units, child 9.5, crews about 26-28. A door is 10 world units, but the 42° camera makes that 7.4 on screen (×0.743). People are flat pictures at full height. A hut's wall shows only about 9, so a woman is taller than the wall she stands by. The board cottage's door is also about 7.
- Fix: adults 10 units, child 7. Redraw `folkPic` (g2:125-130) at 20 and 14 art px; don't scale it. Match the 24×34 canvas and 6/15.5 anchor (idx's BITS, g2:252), the step divisor 1.6→1.15, and the shadow 4→3 (idx:120).
- Raise doors to h 11.5 (g2:156) and walls `H0` to 13 / 13.5 (g2:154).
- This also takes the gw1 hooded woman's head out of the oak leaves (gw1_b 620,1560).

**3. A woman stands on the great flag.**
- Gullwick_b (740,430), millrace_b (740,690), bramblewick_b (740,690). On gw1, gw2, foxmere and gw3 the flag touches her hem.
- Cause: `cityWalls` draws flags (idx:114), then `cityFront` draws people (idx:120). The hall's flagpole is nearer the viewer than she is. Her walk (x 807-818) crosses the cloth (x 794-814).
- Fix: draw flags in `cityFront` after people and hens, before smoke. Check that a tower pennant doesn't then cover a wall crewman; if it does, move only the "standard". Also move her south-layout walk (g2:336) to x gX-24 → gX-12, y gY+16, and `keep()` it before the random bushes are placed.

**4. Hens sit in a tree.**
- White and brown hens on the dark oak's leaves: gw1_a (805,675) and (825,635), gw2_a (805,1315), foxmere_b and gw3_b (805,370).
- Cause: g2:336 pushes two hens by hand at gX+19 / gX+22 without the `bad()` / CROWNS test. The oak at [838,-212] (g2:340) covers them.
- Fix: delete those two and add "hen" and "henb" to the tested list at g2:358.

**5. Fires in the wrong places.**
- (a) A flame burns on the wooden deck's rim: gw1_a (460,1340), gw2_b (460,400), foxmere_b and gw3_b (460,1035). It is the porch's west torch (g2:309, a = -14); its post is hidden behind the deck at [752,-128], but the flame is live-drawn over everything. Fix: when `north`, push only a = +14.
- (b) On every board the gate's first torch sits on the banner's top corner, so the banner looks alight. The south tower's flame hangs on bare stone above a hut. Neither has a bracket. Fix (g2:206): move the first about 6 units right of the banner, and draw an iron arm (`box` 1×4×1, "iron") under both.

**6. Yard things are as big as houses.**
- Drawn widths: woodpile 20 units, skeps 21, cart 21, haystack 18, well 18×22, bush 17, fern 18. Huts are 21-32. A woodpile hides half a cabin (gw1_c 490,465); one skep is as tall as a door.
- Fix, `SIZE` (g2:135): 0:0.42, 2:0.40, 4:0.45, 6:0.45, 9:0.50, 10:0.50, 11:0.50, 12:0.45, 13:0.42. Cut the radii at g2:354 by a third. Bees at y-6, not y-9 (idx:125). This also frees a lot of lawn.
- Reeds (g2:132) are about 13 units, as tall as a person: h = 8+rnd×7 px.
- Apples (g2:117) are about 3 units, the size of a head: a 2×2 px red with one dark pixel.

**7. Two drums are jammed together at the gate. All boards.**
- The gate's hoarding hides the front of the deck drum behind it (gw1_a 390,1290; millrace_a 390,650). With crews bought, the ballista's bow crosses the wizard, and a crossbowman is wedged beside them.
- Fix: drop `"deck"` from [752,-128] (g2:219), leaving a plain bend. The second wizard then falls back to a yard (`wizB`, g2:364). This also cures 5a. `citySpots.js` changes; only where shots start moves.

**8. The Watch Oak's boughs grow out of the house roof.**
- Every board that shows it (gw1_b, foxmere_a, gullwick_b). The fork is painted 31-42 units up (g2:103). The deck shows at 34 and the house covers the fork, so the boughs have no trunk.
- Fix: Z 46→38 (g2:315), and the house at `g.at(11,9)`, 15×11×11 (g2:319), so the trunk and fork show on its left. The solid dark leaves behind (dk 2.4-3.2, g2:99) read as a hole: use 1.4-2.

**9. The orchard stands on the street. The five boards other than gw1 and gw2.**
- Trunks and skeps are planted on the lane: foxmere_a (700,180), gullwick_c (670,610-880), millrace_c (680,870-1100).
- Cause: aX 812 (g2:223), trees from aX-15, while `street` runs x 796-810.
- Fix: aX 829, two columns, skeps at aX-10.

**10. Smoke rises out of leaves.**
- Gullwick_b (925,110), millrace_b (920,360), gw1_b (950,1330). Those chimneys are hidden behind oak crowns.
- g2:365 keeps every second chimney, first ten, blind: on gw1 four of the ten are off the visible strip.
- Fix: keep only chimneys with y -60..600, x < 836 and outside CROWNS. Take six.

**11. Pennant poles are too long.** The 20-unit pole lies over the next stretch of walkway (gw1_a 385,520; gullwick_c 385,1680). Bake the wall pennant with a 12-unit pole. Drop the Watch Oak's nest and flag (g2:321): a lid floating on leaves, its flag over the hall's roof on gullwick, millrace and bramblewick.

## A standing check for all eight cities
At bake time, test every live thing (each walk point as a 6×10 box, hens, torches, chimneys) against the renderer's depth buffer (`Zb`, castle-3d-kit.js), and drop or move whatever is hidden. That catches 3, 4, 5 and 10 on any future city.

**Do first:** 1, 2, 3, 6. They change every board and need no new layout.

**Not checked:** damage steps 2-3, a phone-sized view, and townsfolk through their whole walk (one moment only).