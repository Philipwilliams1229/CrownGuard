**Method.** I read all 21 pictures and ran a read-only probe: the painter's solids loaded in a browser, every pair tested for overlap above the lawn (volumes in cubic units). "True" = the solids share space. "Line-up" = they only collide on screen. All lines are in castle-city-g2.js. I found no kit fault: castle-3d-kit.js simply draws the nearest solid. The fix numbers are worked out from the geometry and not yet rendered.

**RANKED**

1. **Palisade through every tower. TRUE, all boards.** Overlap is 1,300-1,950 per join, two joins a tower.
   - *Clearest:* gw1_a (370,1290) and (365,200); gw1_b (420,1230); gw1_c (370,700).
   - *Cause:* L281 runs each stretch from tower CENTRE to tower CENTRE. Log tips reach z 31.6-34.6 (L276). The round deck's floor is only 27-30 (L285) and the fort's 28.6 (L286), so a row of points crosses both floors and comes out through the front pickets. At watch towers the logs stab the overhanging room (L287).
   - *Fix:* give `run` the towers' footprints (centre = p[0]+2). Skip any log, lash, rail or walk piece inside them:
     - deck: circle 17.5
     - fort: 42x28 box at +5, turned 24, plus 2
     - watch: 26x26 box, plus 2
   - Under a deck's or watch's overhang, keep logs but stop their tips at z = h-4, so no gap opens.
   - Give each tower a dark doorway, 5x9 at z 21.9, where the walk meets it.

2. **Houses built into towers. TRUE.** Placement (L347-349) tests the wall LINE, other huts and `taken`. Towers are in none of these, yet the fort reaches x 782.
   - x784 y258 in the fort, 2,793: gw2_c (540,1370), dormer coming out of the deck; also gullwick_b, millrace_b and bramblewick_b, partly under the oak.
   - x785 y514, 2,880: gullwick_c (500,1500); millrace_c foot; bramblewick_c foot.
   - x778 y-300, 2,335: gw1_a (520,190).
   - x783 y-200, 1,230: gw2_a (480,1530), foxmere_b and gw3_b (480,570).
   - x778 y415 in the round deck, 51: gullwick_c (485,900).
   - *Fix:* before L347, push a box for EVERY tower into `boxes`: fort 50x36 at p0+7, turned 24; watch 37x37, turned 26; deck 38x38.
   - Washing and gardens also enter the round decks: gullwick_a (495,480), gw1_b (515,1340). `free()` reads `boxes`, so the same fix clears washing and random gardens. The fixed garden (L336) needs gX +5.

3. **House and tree share one space. TRUE.**
   - *Where:* gw2_a (820,700), gullwick_b (810,1580).
   - *Cause:* the oak is a flat card at world depth oY+9 (L315). The house's roof runs from -1.5 to 17.5, so the card slices it along the ridge. Boughs fork at z 42-66, exactly where the house stands (46-70), and they cross the platform's back.
   - *Fix:* platform centre y +15, radius 20, Z 36. House centre y +20. Everything is then in front of the card and below the fork. Keep the platform's back edge at or beyond +9.

4. **Two walkways on top of each other. LINE-UP.**
   - *Where:* gullwick_c (570,130), millrace_c and bramblewick_c (570,390).
   - *Cause:* the rope bridge runs from (792,310) to (765,348), straight over the palisade bend at (779,306) and parallel to its walk.
   - It also enters the watch tower through solid boards on every board (TRUE, 51-71). On gw2_a, foxmere_a and gw3_a it lies on a thatch roof (490,820).
   - *Fix:* only build it when |tower y - oak y| <= 12 and no wall bend lies between. Otherwise no bridge. Add a doorway, and reserve its strip against houses (half-width 14).

5. **Gate drum against small drum. LINE-UP, not a 3D hit; all boards.**
   - *Where:* gw1_a (370,1350).
   - *Cause:* the tower at [752,-128] (L219) stands 80 behind the gate's. The hoarding hides its body, leaving a deck stuck to the rim.
   - *Fix:* delete that tower and the bends [752,-128], [781,-84], [757,-57]. Run straight [750,-212] → [750,-140] → [748,-66], dying behind the hoarding.
   - This moves one bowman and one wizard. Runs over 96 long post a sentry, not a bowman (L280), so change that test. Re-bake the crew spots and rerun the sims.

6. **House in the south gate tower. TRUE, all boards, 886.**
   - *Where:* gw1_b (880,930), roof and chimney growing from the stone.
   - *Cause:* x837 y57 slips past L347's `y < 50`.
   - *Fix:* `keep(817.5, 41.7, 30)`, and raise that limit to 75. This also removes x851 y16 inside the gate block (783).

7. **Houses stacked on each other and the hall.** Mostly LINE-UP, some eaves TRUE.
   - *Where:* gw2_c (800,740), foxmere_c (800,1380), gw1_a (560,1080).
   - *Cause:* the gap is 6 or 4 between WALLS, but roofs overhang by 6 (+2.2 with a loft). Height is ignored: a 29-high roof rises 21 on screen.
   - Cabin x837 y196 bites the hall's eave (94: gullwick_b, millrace_b and bramblewick_b, right edge). x845 y-144 touches it.
   - *Fix:* test ROOF boxes (w+8, d+8) plus gap 3. Where x-spans overlap by more than 5, centres at least 26 board units apart in y. Keep houses out of hX-45..+30, hY-62..+30. Test houses against `CROWNS` too (gullwick_b (520,1230), swallowed hut). Fewer houses will fit, which helps.

8. **Chimneys. LINE-UP.**
   - *Where:* gw1_a (545,770), gw1_c (515,1465), gullwick_c (525,820).
   - *Cause:* set BEHIND the ridge (-D*0.12, L166), so the root is hidden. They stand 4-7 above it, against the next house's wall.
   - *Fix:* y +D*0.12, top +2. Skip one whose cap lands on another house.

9. **Live pieces drawn through solids.** TRUE order faults.
   - The porch's hidden torch burns on the small drum: gw1_a (460,1340), and gw2_b, foxmere_b, gw3_b. Drop the a=-14 torch (L309) on the north-hall layout.
   - Hens sit in the oak's crown: gw1_a (800,675). `CROWNS` is too small there (L270); use the picture's real box.
   - A townswoman is painted over the hall's flag: gullwick_b (745,430), millrace_b, gw3_b. Draw flags after folk, or move her walk (L336).

10. **Street through solids. LINE-UP/TRUE.**
    - It runs into the great oak's bole: gullwick_c (740,280).
    - Under the hall and out again.
    - Through apple trunks and hives: gullwick_c (670,800), foxmere_a (725,200).
    - Under the hay cart: gw1_c (640,760).
    - *Fix:* add bends to `street` (L226), as the pond has. Orchard aX +10, hives aX+6, cart to (774,262).

11. **Small.**
    - Gate shield (L205): its emblem repeats on the 1.4-thick edge, making a loose strip, gw1_b (527,400). Paint faces other than "s" plain gold.
    - Fort banner (L286) is cut by the wall leaving through it: gw1_a (385,285), gw1_c (375,830). Move to u -13, drop that slit.
    - South tower's torch (L206) hangs in air: add a bracket.
    - Hall porch roof runs into the aisle thatch (213), leaving a stray corner, gw1_a (520,1250). Move the porch out 5.

**RULES FOR THE PAINTER**
1. A wall ends at a tower's face, never its centre. Nothing crosses a floor.
2. Every solid reserves its widest outline (roof, deck, overhang) before anything is scattered; towers and gate first.
3. Reserve on screen too: height x 0.74 behind each solid. Every house shows its eave and front wall.
4. A walkway meets a doorway at its own height, and never runs over another walk or a roof.
5. A flat tree card is a wall at one depth: anything in the tree stands wholly in front or wholly behind.
6. Chimneys, flags and torches show their root. A live piece whose foot is hidden is not drawn.
7. The street goes round things.
8. Before each bake, run an overlap probe: fail any pair of different things sharing over 20 cubic units, except declared joins (wall/wall, gate/tower).

The probe script and its full pair list, for reuse:
/tmp/claude-0/s/550394989274/scratchpad/crit1/probe.mjs
/tmp/claude-0/s/550394989274/scratchpad/crit1/probe.txt