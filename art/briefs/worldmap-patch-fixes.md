# World map look: the fix pass on the four patches (2026-12-11)

Fable's recipes for the weak spots in `concept/worldmap/style-<region>.js`. Each artist copies its file to
`concept/worldmap/style-<region>-fix.js` and applies its list plus THE ONE MAP rules there (the first file stays
as the owner's "before"). Sizes are art px at the patch's 4 px a map unit.

## THE ONE MAP (all four)

1. **Water. Reference: Crownlands (the Hoarfirth and river).** Flat stepped bands, a foam or pale edge line, short
   pixel flow dashes. Each region keeps its own ramp (Hollow black-green, Rime navy) but the same band count, edge
   line and dash marks. River mouths take Greenwood's bars and shoals. Greenwood drops its gradients; Hollow adds
   the pale edge line where water meets land.
2. **Road. Reference: Hollowfen's cobble causeway with edge lines.** 12 px wide, a 1-px lit line on the north-west
   edge and a 1-px shaded tinted line on the south-east edge, material by region (Greenwood dirt, Crownlands paving,
   Rime packed snow with sledge ruts, Hollow cobble), gentle land-following bends. A stop is a trampled clearing,
   never a disc or ring.
3. **Building scale. Reference: Crownlands' town houses after its fix 4.** A cottage is 10-14 px with a two-plane
   roof (lit west slope, dark east slope, 1-px ridge) and 2x2 windows. Landmarks (mill, chapel, longhouse, outwork)
   are 2-3x a cottage, so every place reads at half size.
4. Trees: Greenwood's massed wood and Hollow's lone trees are the pair to copy.
5. Flat stepped tones are the house look; no airbrush gradients, no per-pixel speckle, no dither inside rock planes.

## GREENWOOD

1. **Ruined outwork.** One mass: a broken round tower stump ~20 x 26, plus an L of curtain wall ~40 long x 10 tall
   ending in a stepped break. Three stone tones (lit top rim 2 px, mid south face, shaded east face), tinted 1-px
   line outside only, 3-4 dark slits or a doorway, one fallen block pile. Clear the trees 12 px round it, cast
   shadow lower right, lift the knoll (lit west flank, one darker east band). Delete the loose wall bits.
2. **Crags.** 2-3 stacked loaves each by the rock rule: light warm-grey top (~40%) with a 1-px lighter upper-left
   rim, mid-grey south face 4-6 px with a stepped bottom, dark east shoulder, 1-2 crack lines in the face only, a
   2-px moss lip on one top, scree dots at the foot. The long scarp: lit top strip, face with vertical joints every
   10-16 px unevenly.
3. **Lone trees.** Copy the Hollowfen's: three overlapping clumps, 12-14 wide, lopsided, three tones; trunk 2 px,
   off-centre, tucked under; flat ellipse shadow touching the base. Plant in twos and threes along hedges and banks;
   delete about half the singles in open meadow.
4. **Lit windows at golden.** 2x2 bright yellow (~#ffd870) with one orange pixel beside or below; wall round it one
   step darker; two a cottage, three on the mill; a 3x2 warm spill under the door. No soft glow.
5. **Delta and creek.** Three ranks: one main channel 14-18 px, two secondaries 7-9, threads 3-4 that die out into
   reed; wide outside bends, pinched between; uneven spacing (two close, then a big gap with one large reed island).
   Merge the lens ponds into 3-4 oxbow crescents beside channels. Upper creek banks: a 2-px dark wet edge on the
   shaded east bank only, a pale sand point bar inside each bend, grass to the water elsewhere. Give the
   ruler-straight west mill stream two bends and a width change.
6. **Crispness.** Sea in five flat bands (foam line, pale teal, teal, blue, navy) with wavy edges and at most a 2-px
   ordered dither at each join; mere in three bands plus a 1-px dark bank line north and west; meadow in three flat
   greens in broad shapes following the ground; hill shadows hard-edged, one step darker.

## CROWNLANDS

1. **Rimewall.** Remove the zigzag chevron bands and blue flecks. 4-5 ridges, each a spine lower-left to
   upper-right: west of it one light warm-grey plane, east one dark plane, one mid tone for gullies; planes at least
   20 px across. Snow only on west planes above one snowline, 2-3 big patches with a stepped lower edge and
   pale-blue shade on the east. Scree as a mid-tone triangle at each ridge foot; foothills two olive-brown steps.
2. **Undercliff's crag.** 4-5 buttresses of unequal width (16-40 px): lit cap 3 px, mid face, dark east return;
   scree aprons between, pines on the cap, a pale shelf at the foot for half its length. Dark covers at most a third.
3. **River arms and ring road.** West arm wider (~26 px), slower, one outward bulge and a gravel bar; east arm
   narrower (~14) with a tighter kink; fork ~20 px off the citadel's axis with a pointed shoal; one small eyot in
   the west arm; quay wall on the city side only, grass bank with a 2-px shade line elsewhere. The road: 3-4
   straightish legs with soft corners that bend toward each bridge, hug a field edge, swing wide round the wood.
4. **Edge-of-town houses.** Footprints 10x7, 14x7 and an L; a third turned gable-on; two-plane roof, 1-px eave
   shadow, 1x2 chimney; a yard hedge or lean-to each; stagger rows 2-4 px, leave lanes.
5. **Smoke.** Puffs 3x3, 4x4, 5x4 in two solid tones, all drifting one way; about one house in six, plus the citadel
   and port; no alpha below 70%; delete the 1-px "+" sparkles.
6. Loop: the cloud shadow and the cog must not jump at the loop's end (fade or wrap them).

## RIMEWATER

1. **Snow and crags.** Snow in three flat tones (white, pale blue-grey, blue-violet lee) in large dune shapes, crisp
   crest, soft lee; delete the contour squiggles and brown flecks. Rock by the rock rule, snow cap one solid shape
   with a stepped drip edge, no checker dither, at most 3-4 strata lines; 5-6 big faces, not a hundred specks.
2. **Glacier.** 6-8 ogive arcs, spacing 6 px at the head to 18 at the snout, bulging more toward the snout, each
   broken once or twice; two dark 2-px medial moraines; 5-8 short crevasse dashes at bends and snout; a 2-px shaded
   trench on the east edge.
3. **Pack ice.** Fast ice at the shore as 2-3 huge plates with long leads, then floes 20-40 px, then brash 4-8 px
   thinning into open water; angular 4-6 sided plates, 1-px bright upper-left rim, 2-px teal submerged shelf lower
   right, no interior cracks; one open polynya.
4. **Steading and ships.** Longhouse 40x16, bowed ridge, snow west slope, dark east slope, 2-px doorway glow, smoke;
   outbuildings 14x10; longships 34x8 on a darker shingle patch; the group on a trampled grey-blue yard.
5. **Gravel fan.** One clean fan from valley mouth to fjord head, two tones, 3-4 braided 2-px teal channels, hard
   edge west, ragged east.
6. **Stops.** A trampled patch ~44 px, one tone darker and bluer than snow, broken edge, 1-px tracks into the road,
   a rune stone or cairn at the rim. No ring.
7. **Golden shadows.** One direction, far edge following the ridge profile in 2-px stairs; one flat blue-violet tone
   plus a 3-px ordered-dither band at the far edge; stop at rock already in shade; never solid across fjord water;
   tree shadows thin spikes merged under woods.
8. **Surf.** A solid white 1-2 px waterline broken every 8-20 px, a dashed pale-teal line 4-5 px out, a 6-px bright
   teal shallows band, white collars round skerries and seaward floe edges.
9. The road reads as a tarmac highway (centre dashes): use the road rule.

## HOLLOWFEN

1. **Windows.** 2x2 amber with a 1-px darker frame on the shaded side; cottage walls one step darker; at golden and
   in mist a hard 3x3 single-tone warm halo; two a cottage; chapel lancets 1x3.
2. **Road and bridge.** Add the two edge lines; a 2-px dark ditch beside it on fen stretches; mist under the road
   or at half strength over it. Bridge 20 px long, 2 px wider than the road each side, pale parapet lines, one dark
   arch shadow on the water south-east, abutment blocks.
3. **A resting place.** Clear a calm lawn of open fen ~200x120 px west of the hamlet (one tone, broad mist). Merge
   the ~20 small pools into 3 large meres; cluster willows into 4-5 carrs with gaps; rust patches only on the barrow
   side and near the abbey; halve the 4-px bush dots.
4. **Barrow Downs.** One long barrow ~60x24 and two round barrows 30 px: lit north-west flank, dark south-east
   flank, 2-px cast shadow, a kerb of 5-7 stones, a dark 3x4 entrance with two orthostats on the long one, bracken
   rust on the lee; raise the down with one stepped scarp on its north-west edge.
5. **Chapel.** Nave 22x10, steep two-plane slate roof, gable showing; west tower 8x8 rising 8 px over the ridge with
   a pyramid cap; three 1x3 lancets, a 2x3 door; a lichen patch; a low churchyard wall. Walls mid grey, only the
   roof edge light.

## Before you report

Look at noon, golden and the half-size still of the fix beside your first version. List each recipe as DONE, PARTLY
(what is left) or NOT DONE (why). `node --check` the file. Shots: `.shots/wms_<region>-fix*.png` (the style lab takes
`?mod=<region>-fix`). Delete scratch shots. Stay inside the repo; edit only your `-fix` file.
