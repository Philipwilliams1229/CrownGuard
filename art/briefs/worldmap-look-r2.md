# World map look, round 2 (2026-12-12): the owner's notes on the four patches

The owner saw "Crownguard World Map: the continent and the look" (the four `-fix` patches). **The look is approved**
("I think that feels right!"). Their notes, word for word:

- "Take special care to get the small details good, like water sources and things like that."
- "Also the glacier I think looked better in the first pass rather than after fixes."
- "In the rime water, there's like two big triangles jutting down, can you make that more natural feeling?"
- "Also love the lil city. Can you add a couple more smaller ones? And a medium sized one for level 8."
- "Let's do some version of cities and housing like that in each area of the map. I'd also like to see some
  dilapidated little outposts and castles."

## What it means for every patch

Work in a NEW file `concept/worldmap/style-<region>-r2.js`, copied from your `-fix` file (the `-fix` file stays as the
owner saw it). Keep THE ONE MAP rules of `art/briefs/worldmap-patch-fixes.md` (water, road, building scale, flat
stepped tones). Lab: `worldmap-style-lab.html?mod=<region>-r2`.

1. **Water has a source and an end.** Every river, stream and beck in the patch must BEGIN somewhere you can see and
   believe: a spring under a rock with a wet green patch, a tarn, a snow patch or glacier snout, a marsh seep, a
   waterfall off a cliff, or it enters at the patch's edge as a full river. None starts as a blunt end in a meadow.
   Streams are thin at the source and gain width where a side stream joins (draw the joins as real confluences, a
   Y with a small bar, never a T). Where water drops (a cliff, a mill weir, a ford) show it: a white fall, a pool
   under it, stones in a ford. A mere or tarn has an inflow AND an outflow (or a reason: a seep, a sink). Mouths
   keep their bars and shoals. Wells and troughs in settlements, a well-head in every village.
2. **Settlements in the region's own style**, at the Crownlands' quality (the owner: "love the lil city"): each patch
   gets places of clearly different sizes, built from cottages of 10-14 px, each with a reason to be there (a
   bridge, a harbour, a crossroads, a mill, a mine) and the small things that make it real: a well, a market
   cross or green, yards and gardens, a lane to the road, boats or carts, smoke, lit windows at golden.
3. **Dilapidated outposts and castles**: at least one ruin per patch that reads at half size as a RUIN: broken
   curtain wall with a stepped break, a roofless tower with sky through its windows, fallen blocks, grass and ivy
   on the wall tops, a tree growing inside, crows. Lit like everything else (rock rule), tinted 1-px outline.
   Vary them: a hill fort, a watchtower stump on a headland, a gutted keep, a burnt stockade.

## Per region

- **Greenwood**: a small market town (a dozen-plus houses round a green or a market cross, a church, an inn at the
  road) in the Greenwood's timber-and-thatch style, besides the villages; your ruined outwork stays (make the
  tower round); add a second, different ruin (an abandoned stockade outpost with a fallen gate, by the road: gw1's
  story is an abandoned outpost). Fix the delta's stiff T joins and stamped oxbows under rule 1; the mere needs an
  inflow and outflow; the mill stream's source.
- **Crownlands**: Kingshold stays. Add "a couple more smaller ones": two small walled or half-walled towns of
  different shape (e.g. a bridge town at the North Bridge, a hill town by the fields), each a fraction of
  Kingshold, with their own gate, church or hall, and a lane net. A ruin: a dilapidated castle or border fort
  (Ealdwatch is at 612,556 on the layout, just off your patch's west edge: you may draw it at your west edge).
  Rule 1: where do the Rimewall becks begin (snow patch, fall, spring line)? the Undercliff tarn's in and out.
- **Rimewater**: (a) PUT BACK the first pass's glacier (`style-rime.js`: the owner prefers it to the fix's), keeping
  the fix's cleaner snow and rock around it; you may keep the medial moraines if they sit well on the old ice.
  (b) The two fjords read as "two big triangles jutting down": reshape both so they feel natural. A real fjord is a
  long winding trough of near-even width, not a wedge: steep parallel walls, a dog-leg or two, a side arm, a narrow
  sill or island partway, a delta of gravel at its head where a river comes in, hanging valleys with falls on the
  walls. Make the two different from each other (one long and narrow with a dog-leg, one broader with an island and
  a side arm), and break the straight coast between them with skerries and a headland. You may leave layout L's
  coast line for this; report the new shape so the layout can follow.
  (c) Settlements: a real Rime village besides the steading (longhouses round a hall, boat sheds, drying racks, a
  jetty), and a ruin: a broken ring-fort or a burnt hall on a headland.
- **Hollowfen**: the hamlet grows into a small causeway town in the fen's own style (dark timber, slate, lanterns,
  a market on the causeway), plus a few lone fen cottages on their holms with punts. Ruins are this region's
  strength: a gutted castle or tower-house half in the water (Dusthold's kin), besides the abbey arches. Rule 1:
  where the meres drain, sluices, the delta threads' joins.

## Before you report

Noon, golden and the half-size still beside your `-fix` version; the loop still runs with no jump; `node --check`.
List each item DONE / PARTLY (what is left) / NOT DONE (why), and anything NOT CHECKED. Shots `.shots/wms_<region>-r2*.png`
(render golden and sunrise: `&suns=golden,sunrise`). Edit only your `-r2` file. Stay inside the repo. Delete scratch.

## Level 8 of every chapter is a boss seat (owner, 2026-12-12)

"Yeah level 8 on all is going to be a new mid chapter boss. So they should have more significant looking cities or
something in the map." (A planned mid-chapter boss on the 8th level of each chapter; nothing built in the game.)
On the map the 8th level's place must be the most significant in its region after the last level's: a seat a boss
would hold, readable at half size, about half of Kingshold or its equal in presence (a fortress, a hall-town, a
great ruin), in the region's own style, with the land round it showing who holds it (banners, camps, palisades,
damage). The four:
- **Greenwood: The Barrowfields** (gw4, layout-final 290,1115; dry: no river, pond or coast). New patch
  `style-greenwood-barrow.js`: a field of great old king-barrows with an old fortified hill-burgh among them,
  half ruined and held by the goblin horde (palisade patches in the broken wall, war camp, totems, cook fires).
- **Rimewater: Glacier Foot** (glacierfoot; in the Rime patch, at the glacier's snout by the young Aldwater): a
  jarl's stronghold, a ring-fort hall-town (great hall, longhouses, palisade on a rock, boat sheds on the tarn).
- **Hollowfen: Wightwood** (hl3, layout-final 1360,942; a pond board). New patch `style-hollow-wightwood.js`: a dead
  drowned wood round a black mere, and in it the necromancers' seat: a gutted tower-house or small drowned town
  with witch-lit windows, grave-rows, a causeway in.
- **Crownlands: Kestrel Head** (kestrel; `style-crown-kestrel.js`): the port town, made a seat: a keep or sea-fort
  over the harbour, the Marshal's banners, a fleet at the quay.
