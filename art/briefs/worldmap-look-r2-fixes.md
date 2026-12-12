# World map look, round 2: the advisor's fix pass (2026-12-12)

Read `worldmap-look-r2.md` and `worldmap-patch-fixes.md` first. Coordinates are art px in the 960x640 noon shot of
each patch. Do every MUST FIX of your patch; do the "cheap lifts" if your budget allows. The noon shot from before
this pass is kept as `.shots/wms_<tag>_pre.png` (do not overwrite it): the owner's page shows before and after.
Three seats must not be three ovals: Kingshold keeps the only true ring.

## 1. Greenwood (`style-greenwood-r2.js`)
MUST FIX
- Delta oxbows and ruler-straight threads (x 620-960, y 180-560). The four oxbows (about 690,235; 890,470; 740,385;
  770,400) are fat J's of even width with a blunt round end; the threads at 930-960,180-340 and the diagonal from
  720,200 to 905,300 are ruler lines that cross in an X.
  - Oxbows: each a crescent tapering to 1 px at both tips, 5-6 px at its belly, 30-45 px long, concentric with the
    outside of the nearest main-channel bend, 10-14 px off it. One tip joins the channel by a 6-px reed-coloured scar
    (darker green, no water); tips filled with reed colour (silting). Vary: one nearly a ring, one a short comma.
  - Threads: 2-3 bends of unequal radius each, 3 px at the join narrowing to 1 px, dying into a reed patch. No two
    cross; where two meet, a Y with a 4x2 pale bar.
  - The two western channels (x 630-720) run parallel for 400 px: pinch them together once near y 330, bulge apart
    near y 480, one reed island between.
- Ruined outwork tower (about 40,105): square with a thin leg hanging south. Replace with a round stump 20 wide x 26
  tall: elliptical top rim 20x8 with a 2-px lit rim on the west half; top broken diagonally (east side 8 px lower,
  stepped 2-px stair edge, the dark inside a crescent); body mid-tone left two thirds, shaded right third; one dark
  doorway 3x5 at the foot, two slits. Delete the south arm; a 6x4 fallen-block pile where it was.
Also (not listed by the artist)
- The grey-brown wedges flanking the main river's mouth (400-500, 340-450) read as concrete ramps: two wet-sand
  tones (one step darker than the beach, not grey), a ragged seaward edge, 3-4 pale ripple lines parallel to shore.
- The delta channels meet the sea (650-720, 550) with no bar: a 10x3 pale shoal at each mouth.
Cheap lift: the stockade (about 220,145) reads as a sheepfold: back stakes a continuous 3-px strip with a 1-px lit
top, three stakes leaning, a char-black patch 10x6 with two burnt posts, the gate leaf flat (8x5 planks) in the gap.

## 2. Crownlands (`style-crown-r2.js`)
MUST FIX
- Ealdwatch (about 35,185): dark stone on dark moor. Raise the stone ramp one step; every wall top a 2-px warm
  light-grey lit rim (Kingshold's wall-top tone); dark only on east and inner faces; a pale trampled / grass patch
  (one step lighter than the moor, about 80x60) under it; the stump 4 px taller with a clear stepped diagonal break
  and a 2x3 sky-coloured window hole; a 3-px cast shadow lower right. At half size: a light broken ring with a tooth.
Also
- The Rimewall becks (160,40 to 250,200) are 1-px bright cyan zigzags (lightning cracks): 2 px in the river's own mid
  tone with a 1-px pale edge on one side, 3 px after the join.
- Where the beck meets the ring road near 255,200: a visible ford (three stones) or a 6-px culvert slab.
- The Undercliff crag strip (735-900, 480-510) reads as a masonry wall: vary the cap line by 4-8 px, break it into
  4-5 unequal buttresses.
- The tarn at 885,600: one 2-px stream leaving its rim, visibly.
- Thornhill (about 760,370) is a fourth small ring: give it a half-wall (open on one side).

## 3. Rimewater (`style-rime-r2.js`)
MUST FIX
- Glacier Foot: the rock is missing and it reads as two farmsteads. A real plinth under the main ring by the rock
  rule: a south face 12-16 px tall from x 440 to 570, three buttresses with a stepped foot, a dark east return 10 px
  wide, snow cap, scree dots at the foot; a 10-px road ramp up the west side to the gate; join the east ring to the
  main ring with two palisade runs (one stronghold, a bailey) and a gatehouse on the road side (two 8x12 posts, a
  lintel, a banner); carved crossed gable-ends 3 px above the hall's ridge; 4-5 shields on the palisade's south run;
  a camp of 5-6 hide tents on a trampled patch south-east by the road.
- The east fjord still ends as a wedge (770-900 wide at y 60, a point at 835,420 under the pale ice plate): walls
  parallel 90-110 px apart down to y 330 with one dog-leg of about 25 px; a blunt round head 60-70 px wide; a
  two-tone gravel delta 40 px deep at the head with 3 braided teal threads; the ice plate broken into 3 plates.
Cheap lift: falls. Each needs a dark rock face behind it at least 10 px wide; the fall 3 px wide (two white, one
pale-blue), a 6x3 foam fan at the foot, a 2-px ring of dark open water in the ice round it.

## 4. Hollowfen (`style-hollow-r2.js`)
MUST FIX
- The delta threads in the west third (x 0-340) are long ruler-straight diagonals that cross: bends of unequal
  radius, Y joins with a small bar, widths in three ranks (10 / 6 / 3), threads dying into reed, nothing straight
  for more than about 60 px.
- The causeway town (350-470, 320-450) is 12 identical boxes: 18-22 houses; three footprints (10x8, 14x8, an L); a
  third gable-on; two-plane slate roofs (lit west slope one step lighter, 1-px ridge); rows staggered 2-4 px; a
  second row behind the first on the west side on a plank walk (2-px pale line); one large building (guildhall or
  staithe house 22x12) by the grey hall; 3 punts at the bank, 2 more stalls, windows one to three a house.
Cheap lift: the skerry stump (about 95,600): 14 wide x 18 tall, round, a diagonal broken top with a dark crescent
inside, one 2x3 hole with the sea through it, a 5-px fallen-block spill east, 2 crows.

## 5. Kestrel Head (`style-crown-kestrel.js`)
MUST FIX
- It reads as an inland port: the fleet sits in a round pond with no sea in the patch, and Kestrel is a COAST board.
  Put open sea in the frame (shift the window toward the layout's coast if you need to; say what you chose) in the
  Crownlands firth's own bands with a foam line on the shore; the basin opens to it through a 50-60 px mouth between
  two stone moles (8 px wide, lit top, a small beacon on one tip); the rocky outflow channel becomes a reef beside
  the mouth; 3 cogs of 30-36 px (hull 30x8, mast 14, furled red sail 12x4, the Marshal's pennant) moored bow-on, one
  anchored in the roads outside the moles; the becks enter the basin's corners as small mouths with a bar each.
- Keep and rock in three values (about 520-560, 360-430): rock by the rock rule (light warm-grey top shelf, mid south
  face, dark east return only); keep walls one step lighter with a lit west face, slate-blue roof; a 2-px lit
  crenellation line on every wall top; ONE large banner (6x8 red) on the keep, 3-4 small ones on the town wall.
Cheap lift: salt pans skewed to the shore, pan size 8-14 px, 3-4 white with salt and 2 dark with brine.

## 6. Wightwood (`style-hollow-wightwood.js`)
MUST FIX
- Break the oval holm in its oval moat (holm about 455-680 x 365-490): sink the south-east third (from about x 600
  east, y 450 south): water, with 3-4 wall fragments standing in it (8-20 px, lit tops) and 4-5 drowned houses
  showing only roofs (a 1-px pale waterline); the rest a kidney with one bite on the north-west; the mere lobed: two
  arms 60-80 px out into the dead wood (west and south) with trunks standing in them, the north shore within 15 px of
  the gate; water round the holm 15 to 90 px wide.
- The Drown runs straight (about 725,20 to 690,290): three bends of unequal radius, 3 to 6 px wide; a seep pool 12x8
  with a dark wet-green patch where it leaves the top mere; a small reed delta where it enters the black mere.
Cheap lift: peat cuttings (250-420, 115-180): irregular trenches 20-30 x 6 with a black water strip, a 1-px pale lip
north-west, 3-4 turves (2x2 brown dots) beside each; staggered, not in rows.

## 7. The Barrowfields (`style-greenwood-barrow.js`)
MUST FIX
- The barrows read as cushions. Long barrows: a wedge (east head 24-26 px wide and highest, tail 10-12 px, a
  slightly lumpy edge); TWO flat tones (lit north-west flank, shaded south-east flank, a crisp spine line), no
  gradient bands; a flanking quarry ditch along each long side (a 3-px strip one step darker than the meadow); a
  facade of 4-5 pale orthostats 2x5 across the head with a 3x4 dark doorway and a pale 10x6 forecourt; a hard 3-px
  cast shadow lower right; vary (one robbed: a dark 8x4 trench across the spine and a spoil heap; one with a hawthorn
  on its tail; one with bracken rust on the lee). Round barrows: a 2-px darker ring ditch, the same cast shadow, half
  with a dished top (6x3 darker dent). The great ringed barrow: its highlight down to two tones.
- The burgh's hill and outline (about 415-630 x 160-300): an egg, not an ellipse: the south front a near-straight
  run of about 120 px with the gate in it, one rounded salient 20 px out on the north-east, the west end pinched.
  Hill: under the south and east half of the wall a scarp band 8-10 px tall in a darker olive with a stepped foot
  and a 1-px lit crest where the wall stands; under the north-west a pale lit flank 20 px wide; a dry ditch crescent
  (4 px, dark) outside the north wall; the hill's shadow 12-16 px to the lower right, hard-edged.
Cheap lift: standing stones 3x6 with a 1-px lit west edge and a 3-px shadow, in two clear rows or a ring of 7.
