# The world map rework: concept ROUND 1 (2026-12-11)

## The ask (owner's words)

"I need you on the world map rework. Look at design files from recent overhauls in iron marches and the first
area for some hints as to the quality and style that I'd like to see on the big map ... I'm thinking more
circular. With three areas around the outside and one in the middle. the goblin area bottom left, the rime
water on top, and the hallowfen bottom right. Not perfectly circular, and you can have like bays and peninsulas
and all that kind of thing. Islands are fine too. I want it to be more in the style of what we have been
developing. Higher fidelity, seasonal changes etc. quality is paramount. Also for level placement, try and make
it more like a realistic march through an area. Right now there are lots of paths that almost make no sense,
there are some that cross the entire continent only to turn and go back. If you need to make the map bigger
that's fine as well."

Their answers to the lead's questions (same day):
- **Map only for now:** the game keeps today's play order (Greenwood, Iron, Hollowfen, Rimewater); the map is
  laid out for the STORY's order (Greenwood, Rimewater, Hollowfen, then the centre) and must march sensibly in both.
- **A fixed season per region:** Greenwood summer; Rimewater frozen; Hollowfen a misty early autumn; the centre
  late autumn (bare thorn, gold larch). Seasons blend where regions meet.
- **The land's shape: "show me options".**
- **Also in:** the centre is renamed THE CROWNLANDS (the king's heartland, the capital at its heart; its levels
  keep their names; its chapter id stays `iron`); a LIVING map (moving water and surf, chimney smoke, cloud
  shadows, birds, ships, lit windows; cost on the phone watched); the map takes the TIME OF DAY (the sun of the
  level just fought). No room is being reserved for the Ashen Reach.

Read first: `CLAUDE.md` (the overhaul sections, "Who does what"), `art/STORY.md` and `art/story/*.md` (what each
region IS: the outpost, the Warrens, the capital, the Jarl's fjord, the Throne of Dust), `art/STYLE-GUIDE.md`
"The campaign map", and today's map: `.shots/map_now.png` (whole, `map-lab.html` makes it) and
`src/data/mapLayout.js`.

## What is weak today (the lead's reading of `.shots/map_now.png`)

- Three separate blobs stacked in a column plus an isthmus; nothing reads as one realm with a heart.
- The marches zigzag: the Greenwood's road runs coast to coast and back (Vale Road -> Thornbrook -> Gullwick at
  the far south-east tip -> back to Millrace -> Foxmere ...); the Marches' crosses its own country four times
  (Kestrel on the north shore, then Greyhelm, then Coldwater far south, then east, then back north-west to the
  Citadel); the fen's is three stacked zigzags. Legs cross each other.
- The art is the OLD style: flat noise-toned turf, lollipop trees, grey cone mountains, uniform blue ribbons of
  river, a hard cliff line all round. The boards have since had their overhaul (sculpted trees, shelving water
  with bank faces, crags by the rock rule, places with lights, a sun per level); the map has not.
- Every region is the same season except for its palette; no life (nothing moves).

## PART A: the continent and the march (three options, one artist each)

Each option is ONE data file, `concept/worldmap/layout-<a|b|c>.js`, default-exporting a LAYOUT (format in the
header of `concept/worldmap/kit.js`; the kit paints a PLANNING map and checks the march; do not edit the kit:
ask the lead). It is a plan to choose a shape and a march from, not the final art; put your effort into the
geography and the journey.

All three keep: the Greenwood (goblins, summer) in the bottom LEFT, the Rimewater (frozen) across the TOP, the
Hollowfen (fen, mist) in the bottom RIGHT, the Crownlands (late autumn) in the MIDDLE with the capital at its
heart. Roughly circular, never a neat circle: bays, peninsulas, capes, islands. Borders between regions are real
geography (a mountain chain with named passes, a great river, a forest, a marsh edge), never a line on turf.
Bigger than today is fine (today 850 x 1160 units; up to about 1500 x 1400).

- **A: one continent, deep bays.** A single rough ring of land; every march on foot. Great bays bite in between
  the regions (a western bay between Greenwood and Rimewater, an eastern one between Rimewater and Hollowfen, a
  southern gulf between Greenwood and Hollowfen), so each outer region is a broad peninsula-ish lobe hung on the
  Crownlands.
- **B: the Rimewater across a strait.** Greenwood, Crownlands and Hollowfen are one land; the Rimewater is its
  own cold land to the north (fjords, skerries, sea ice) reached over a narrow strait: name the crossing (a
  ferry, an ice bridge, a chain of skerries) and where it lands on each side.
- **C: an inland sea.** The three outer regions form a ring of land round a great inland sea or lake system;
  the Crownlands are a large island / peninsula in it, the capital on the water, joined to the ring by a few
  causeways, bridges or a neck of land. Say how each march reaches it.

### The march: the rules (the checker enforces most; `node scripts/worldmap-check.mjs opt=<x>`)

- The 60 levels, their order and their names are FIXED (`concept/worldmap/levels.json`: id, short name, chapter,
  boss, and each board's water: `coast`, `river`, `pond`). You choose only WHERE each stands.
- **The map tells the truth about water** (FAIL otherwise): a `coast` board within 24 units of the shore; a
  `river` board ON a river (5); a `pond` board within 20 of a lake's edge; a board with no river at least 16
  from any river; one with no pond at least 12 from any lake; a non-coast board 30+ from the shore (warn under 26).
  Give lakes and rivers names where a level is named for them (Foxmere, Oakmere, the Stillmere, Coldwater,
  Ironford, Thornbrook, Millrace, Wolfrun, Frostmere, Bergwater, the Dead Weir...).
- **A realistic march** (the owner's main complaint): each chapter is ONE campaign through its country, the way
  an army would really go: along a river valley, up a coast, through a pass, town to town. Consecutive levels are
  neighbours (legs 55-90 units, never over 110, never under 45 between ANY two waypoints). The road never crosses
  itself or another chapter's road, never doubles back over country already won (the checker warns at any turn
  over 120 degrees: none is the target), never cuts over open sea or over a mountain chain except at a pass or a
  crossing you name. A sweep, a loop round a lake or an S along a coast is fine; a zigzag is not.
- **Names fit their ground.** Read each level's name and put it where it makes sense: Gullwick Sands on a beach,
  Thistlecrag and Ravenscar on high ground / a sea cliff, the Barrowfields and Kingstones on old downland, the
  Goblin Warrens in hills at the wood's deep end; the King's Road leaving toward the capital, the Muster on a
  drill plain by its tanks, Brinewick and Ironmouth on the coast / an estuary, Gallows Cross at a crossroads,
  Kestrel on a sea crag, Greyhelm / Crowstair / Blackcliff / Undercliff on the crag line, Warden Moor on moor,
  the Citadel Gate AT THE CAPITAL; the Grave Road entering the fen, Saltgrave Strand on its shore, the Sunken
  Causeway and Bellmarsh in the wet middle, the Barrowdowns on the fen's one dry rise, the Throne of Dust deep
  in at the end; Frostwake Strand where an army first sets foot in the north, fjords and firths on the coast,
  Glacierfoot under a glacier, Drakesfell in mountains, the Jarl's Fjord at the far end.
- **The story's geography** (`art/STORY.md`): gw1 (the Vale Road) is the abandoned OUTPOST on the outer lands,
  a ride from the capital: the Greenwood's march starts near the Crownlands border and pushes OUT to the
  Warrens. In the story's order the guard then go north (the coast burns), come down into the fen from the
  Rimewater side or back through the Crownlands (say which), and at the end are called home to the capital for
  the feast: the Crownlands chapter starts on the King's Road and ends at the Citadel Gate, the capital itself.
  In today's play order the chain is Greenwood -> Crownlands -> Hollowfen -> Rimewater instead. The checker
  prints both sets of chapter links: keep every link short and sensible in BOTH (the Warrens within reach of
  both the Rime border and the King's Road; the Citadel within reach of the Grave Road; the Throne of Dust
  within reach of both the King's Road and Frostwake Strand; the Jarl's Fjord within reach of the Grave Road is
  the hardest one: do what you can and report the number).
- **Country worth looking at:** every region gets a few named landmarks beyond its levels (`places`): the
  capital, the old king's forts and ruins, a port, the abbey, the college of magic, a pass, a lighthouse isle...
  and named seas, bays, ranges and forests (`labels`). Leave open country between stops: the final art has to
  fill it with the region's own scenery.

### How to look, and the budget

`NODE_PATH=$(npm root -g) node scripts/worldmap-shot.cjs "worldmap-lab.html?opt=<x>&tag=<x>"` writes
`.shots/wm_<x>.png` (add `&order=today` for the other chapter links, `&labels=0`, `&crop=x,y,w,h&scale=4`), and
prints the check. View shots shrunk (PIL `thumbnail((1100,1100))`) to save tokens. The dev server on 5173 is
shared: never stop it; if it does not answer, `bash scripts/dev-server.sh up`. About 60 tool calls. Work in
passes: coast and regions; ranges and water; the march; names and places; then the check to zero FAILs and as
few warns as honest geography allows.

**Before you report:** the check's whole output pasted; every warn either fixed or explained in one line; a
shot of the whole map in both orders; in plain words, the journey of each chapter in two sentences (from where,
along what, to where), each chapter link in both orders with its length, and anything WEAK or NOT CHECKED.

## PART B: the look, close up (four artists, one region each)

What the finished map should look like at the zoom the player sees it, drawn at TWICE today's density: a patch
of 240 x 160 map units at 4 art px a unit (960 x 640 art px; today's map is 2 a unit). One file each,
`concept/worldmap/style-<greenwood|crown|rime|hollow>.js`, exporting `paint(cv, { frame = 0, sun = "noon" })`
(sizes the canvas itself) and `FRAMES` (8-16 for the living loop) and `note` (words for the page). Nothing in
`src/` is edited; you may IMPORT from `src/` (pix kit `src/render/pix/pix.js`, `src/render/waterlook.js`,
`src/render/overhaul/treeart.js`, `src/data/sun.js`...) with literal `import("/src/...")` paths, or write your
own helpers in your file.

The standard is the boards' overhaul, shrunk to a map: read `art/briefs/overhaul-build-millrace.md`,
`art/briefs/overhaul-iron-round5.md` / `round6.md`, the style guide's rules (outline C: the tinted one-pixel
line; ONE sun, upper left at noon; the rock rule: stacked loaves, lit top, mid south face, shaded east
shoulder, nothing pointing at the camera; three values), and LOOK at real boards first
(`node scripts/board-shots.mjs only=millrace,ironford` -> `.shots/boards/`; see `.claude/skills/board-shots`).
The map is that world seen from higher up: the same trees as tiny sculpted crowns massed into woods with a lit
canopy and a dark eave, the same shelving water (pale shallows, dark channel, bank faces, a river that widens
to a real mouth with bars and surf), crags and ranges built as lit / face / shade planes with scree and
foothills in the region's colour, places as little sculpted buildings with lit windows, fields with hedges,
roads that follow the land. No flat noise turf, no lollipop trees, no cone mountains, no hard cliff line all
round: beaches, marsh, cliffs and rock shelves vary along a coast.

Every patch shows, composed as one believable piece of country: a stretch of COAST with surf and one small
island or skerry; a RIVER from hills to its mouth; a LAKE; a WOOD; HIGH GROUND (a range end or crags); a
lived-in PLACE or two; and a campaign ROAD through three stops (draw the road only, 3 units wide, in the
region's road material, with a bridge where it crosses the river; leave each stop a clear spot ~12 units
across: the game draws its flags, shields, stars and name ribbons over the art).
- **greenwood** (summer, the goblins' wood): lush meadow, hedged fields and a village with a mill, oak and
  beech masses, a mere; toward one edge the wood turns deep and old (the way to the Warrens), a ruined outwork
  of the old king's on a knoll.
- **crown** (the Crownlands, LATE AUTUMN, the heartland): the CAPITAL in the patch (a walled city with the
  citadel on a rock, banners, a river under its walls, a stone bridge), stubble and ploughed fields, bare
  thorn hedges, GOLD LARCH and russet beech, dark Scots pine on the crag line, paved road, a beacon. It must
  read as the realm's heart, grand and a little worn.
- **rime** (frozen): a fjord with sea ice and pack floes at its mouth, a glacier tongue, snowfields with
  wind-carved dunes and blue lee shadow, snow-laden spruce, a longhouse steading with smoke and a beached
  longship, rune stones; cold sea.
- **hollow** (the fen, misty early autumn): black water and reed beds, a causeway, drowned ruins (an abbey
  arcade standing in water), willows and dead trees, a barrow rise with turning bracken, will-o'-wisp lights,
  low mist lying in bands; rust and ochre creeping into the green.

**Living loop:** `frame` 0..FRAMES-1 moves what would move in the game: surf and river flow, smoke, a cloud
shadow drifting, birds, a ship, mist, wisps, lit windows flickering. Keep the moving parts to small sprites and
bands over a still painting (the game will bake the land once and animate only those). **Time of day:** `sun`
"noon" | "golden" | "sunrise": at least golden must visibly work (warm rake from the west, long shadows off
ranges, woods and buildings, lit windows on); say how you did it and what it would cost.

How to look: `NODE_PATH=$(npm root -g) node scripts/worldmap-shot.cjs "worldmap-style-lab.html?mod=<region>"`
writes `.shots/wms_<region>.png` (noon, frame 0), `wms_<region>_golden.png`, and the loop sheet
`wms_<region>_loop_c<cols>r<rows>_fps8.png`. TODAY's look for the same kind of country: crop `.shots/map_now.png`
or `map-lab.html?tag=<t>&cleared=all&scale=2&crop=x,y,120,80`. View at 1:1 crops (a 960-wide still is fine to
read whole) AND shrunk to half (how it sits on a phone). About 90 tool calls; at least three look-fix passes.

**Before you report:** the still, golden and four frames of the loop looked at; at half size it still reads
(woods as woods, the place as a place); name plainly what is WEAK; paint time for one still (ms) and a guess at
what a whole 1200 x 1200-unit map at this density costs to paint and hold in memory; shot paths.

## Round 1b: the owner on the first three sketches (2026-12-11)

"Eh I feel like c is closer to my vision but I'm imagining more of a thin river that goes around the main area.
I'm thinking kind of the layout of oblivion. Can you give me 3 more?" (Oblivion's Cyrodiil: ONE continent, the
capital on an island in a lake at the very centre of the heartland, a ring of water and a ring road round it,
the great river draining from the lake to a long bay in the south, the provinces all round, mountains on the
rim.) So: no inland sea. One continent (bays, capes and islands on the outside), the Crownlands in the middle
set off by a THIN RIVER RING, not open water. Three sketches, `layout-d.js`, `-e.js`, `-f.js`, same kit, same
rules, same clockwise story march (kept from 1a: Warrens in the Greenwood's north; Rimewater west to east; the
Grave Road at the fen's north; the Throne of Dust on the fen's inner edge; King's Road in to the Citadel;
story links under ~200). Rivers take `even: true` now (one width; close a ring by repeating its first point).
- **D: the river ring.** Two rivers rise in the northern mountains, run round either side of the Crownlands and
  meet in the south, leaving by one great river to a long southern bay between the Greenwood and the fen. The
  Crownlands are everything inside the ring; marches cross it at a few named bridges and fords.
- **E: the Oblivion layout.** A lake in the very middle with the capital on an island in it (bridged); the
  Crownlands are the heartland round the lake, bounded by a ring river some way out; the lake drains by a great
  river south to a long bay. The Crownlands march circles the lake inward to the Citadel.
- **F: ring and spokes.** A full ring river round the Crownlands, and three rivers leaving it like spokes to
  the western bay, the eastern bay and the southern gulf: each spoke is the border between two outer regions,
  so every border on the map is water or mountain.
Mind the water rules with so much river about: a board with no river on it stays 16+ from every river, so the
ring is crossed between stops (at named bridges), and the river boards (Thornbrook, Millrace, Wolfrun,
Ironmouth, Ironford, Coldwater, the fen's and Rime's river boards) can sit on the ring, a spoke or a tributary.

## Round 1c: the owner's pick (2026-12-11)

"Ok I'm liking f the best but instead of it being a river around the whole crown lands can you make it just
around the capital, like what you have in E, where that will be the last level. I'd like it to make sense as
much as possible geographically so strategically place mountains forests rivers bays etc to split up the
'continents' naturally."

So `layout-g.js`: F's structure (one continent; the three long bays / firths reaching in between the outer
regions; the capital dead centre; F's clockwise marches and short links), WITHOUT the ring round the Crownlands.
The water ring is only round the CAPITAL: a lake or a river's loop with the city on its island (E's idea), and
the Citadel Gate, the campaign's last level, is there. Every border between regions is natural and different:
a mountain chain with a named pass, a great forest, a river, a bay head, marsh; the Crownlands are the lowland
basin those features enclose, drained by rivers that make sense (sources in the ranges, tributaries joining,
the capital's lake fed and drained, mouths at the bay heads). The outer coast drawn with intent: no scalloped
lobes; capes, fjords in the north, a drowned ragged fen coast, sandy bays in the Greenwood, islands.

## Round 1d: the owner on G / H / I (2026-12-11)

"Yeah I like I but I don't like that each one is separated by a bay." So `layout-j.js` = I (the great river, the
gorge, the river-island capital, the uneven regions, the Long Estuary) with the outer regions joined by LAND:
no Frostwake Bay and no Mourn Firth as borders. The Rimewater meets the Greenwood and the Hollowfen across
country (the mountain wall running on toward each coast with a pass, snowline taiga thinning into the
Greenwood's wood, cold moor and downs falling to the fen...), each border different. The estuary stays (it is
the great river's mouth). The Crownlands' three coast boards (Brinewick, Kestrel, Blackcliff) get their sea
from the estuary's head / shores or from a stretch of outer coast the Crownlands own, never from a bay cut in
for the purpose. Also fix I's long legs (the Rimewater smaller or its stops respaced; target every leg under 100).

## Round 1e: the owner on J (2026-12-11)

The lead showed J and its problem (the Crownlands' three coast boards, 4th / 8th / 13th in the march, had been
given two tidal arms that read as a moat) with three fixes, recommending a great lake at the heart. The owner:
"Ok yeah I like that but make the bay in between the ice and marsh, instead of between the meadow and marsh.
Make the change from meadow to marsh kinda gradual with that great river splitting off into a bunch of little
branches. 2 more sketches."

So, from J: (1) NO estuary between the Greenwood and the Hollowfen. South of the capital the great river breaks
into a DELTA: many small branching channels fanning to the south coast, the Greenwood's meadow grading east
into reed and wet ground and then true fen across it, no line (regions may overlap softly there; the Vale Road
side stays dry meadow, the Throne of Dust side is fen). (2) ONE bay, in the east / north-east, between the
Rimewater and the Hollowfen (the Jarl's Fjord on its north shore, the Grave Road on its south). (3) Rimewater |
Greenwood stays J's land border (the Greyfells spur and the Ravengate). No tidal arms round the Crownlands.
Two sketches that differ in where the Crownlands' coast boards get their water:
- **K: the lake at the heart.** The capital on an island in a GREAT LAKE (`waters` + `isles` in the kit: its
  shore counts as coast), fed by the Aldwater from the gorge and drained south to the delta. Brinewick, Kestrel
  and Blackcliff are lake ports / lake cliffs; the Crownlands march circles the lake inward to the Citadel Gate
  on the island.
- **L: the bay's head.** No great lake: the capital on its river island as in J. The eastern bay reaches in to
  the Crownlands' north-east corner, and the Crownlands get what sea they need from that bay's head and the
  delta's tidal head; the artist finds the most natural arrangement and says what it costs.

## The owner's pick: L (2026-12-11)

Shown K (a great lake at the heart) and L (the bay's head; the capital on its river island; two tidal creeks
framing the delta), with the lead recommending K, the owner answered: "L". **Layout L is the continent.**
`concept/worldmap/layout-l.js` stays as picked; the polish pass works in `layout-final.js` (the same geography:
names and places filled in, the outer coast drawn with intent, the Crownlands' west border made a real thing,
nothing the owner saw moved without saying so). PART B (the look, close up) now paints real pieces of L:
- greenwood: the south coast about Gullwick and Millrace with the delta's west edge (meadow going to reed);
- crown: Kingshold on its river island, the Hoarfirth's head and Blackcliff, the Rimewall behind;
- rime: the north fjord coast with the Aldwater's glacier (Glacier Foot);
- hollow: the delta's east side going to true fen, toward the Drowned Heart.

## Round 2: new continent shapes (2026-12-12)

The owner saw the first whole-continent bake of L (`.shots/map/continent_noon_z1.png`, the page "Crownguard World Map: the
build begins") and said: "Bare continent needs rework. Looks quite bad. Want to give me some more options, and we can
leave the circular idea behind for some." Their answers to the lead's questions:
- What is wrong: **the overall shape** (a blob with a snow cap, not a believable continent), **regions as blocks** (four
  flat colour blocks with straight borders, like a pie chart), **the coastline** (the same wavy scallop all the way round
  and a ring of little islets).
- Shapes to try: **peninsula and mainland** (the Crownlands on a peninsula or headland, the others on the mainland behind
  it), and **surprise me** (quite different shapes, one may keep a centre region).
- Borders: **natural barriers** (mountains, a big river, sea, deep forest), with one or two soft blends like the delta.
- Format: **quick flat sketches first** (like C, F, I, L), pick one, then it gets painted.
The LOOK of the close-ups stays approved; only the continent's shape and how the regions sit is reopened.

### Rules for every round-2 sketch (on top of PART A's)
1. **A believable landmass, not a blob.** Think of a real coast on an atlas page: one or two big gestures (a long
   peninsula, a deep gulf, an isthmus, a sound, a cape), then medium bays and headlands, then small coves. The three scales
   must be UNEVEN round the coast: a smooth sweeping stretch (beach, cliff line), then a shattered one (fjords, skerries),
   then a low drowned one (delta, marsh, lagoons). Never the same wobble all the way round.
2. **Islands only where they belong**: off a fjord coast, in a strait, a drowned corner of the fen, one or two named
   islands. No ring of islets round the whole continent.
3. **Regions are not blocks.** Each region's shape comes from its ground: a region may be long, bent, wrap round a gulf,
   reach a finger along a river valley. No border is a straight line; every border IS a named natural thing (a range
   with passes, a great river, a gulf or sound, a forest belt, an escarpment), drawn as that thing, except one or two soft
   blends. Regions should be clearly UNEQUAL in size and shape.
4. **The coast differs by region**: Rimewater fjords and ice; Greenwood beaches, coves, a river mouth; Crownlands cliffs,
   a harbour, an estuary; Hollowfen low, ragged, drowned.
5. Keep: the four regions and their seasons, 15 stops a chapter, today's play order must be walkable and the STORY order
   (Greenwood, Rimewater, Hollowfen, Crownlands last, ending at the Citadel) should make a sensible march; every board's
   water truth (a coast board at the sea, a river board on a river, a dry board dry: `node scripts/worldmap-check.mjs`);
   the great river (the Aldwater) with a real source and a real mouth; the capital on its river island is liked but may
   move; the level-8 seats (Barrowfields, Glacier Foot, Wightwood, Kestrel Head) and last-level seats (Goblin Warrens,
   Jarl's Fjord, Throne of Dust, the Citadel) placed as the most significant spots of their regions.
6. The Crownlands' three coast boards (Brinewick, Kestrel, Blackcliff: 4th / 8th / 13th) need sea: on a peninsula this
   is free.
7. The map need not fill a square: a wide or tall continent is fine (say so; the kit's canvas is 1520 x 1430 units, use
   what fits, leave open sea elsewhere).

### How (one Opus artist per option, ~45 tool calls)
A data file `concept/worldmap/layout-<x>.js` in exactly layout-l.js's format (read it and `concept/worldmap/kit.js` first;
do not edit kit.js), shot with `NODE_PATH=$(npm root -g) node scripts/worldmap-shot.cjs "worldmap-lab.html?opt=<x>"`
(a path, not a full URL) -> `.shots/wm_<x>.png`, checked with `node scripts/worldmap-check.mjs opt=<x>` (FAIL 0). Look at
your sketch small (as a thumbnail) FIRST: does the outline alone, filled black, read as a real place? Then against rules
1-4. Compare with `.shots/wm_final.png` (L): yours must be clearly a different shape. Report: the idea in two sentences,
the named barriers between each pair of regions, the march in both orders (longest leg, any long jump), checker output,
what you looked at, NOT CHECKED, weak spots. Only your one file; no git; stay inside the repo.

### The options
- **M (peninsula, Opus)**: the Crownlands is a great peninsula thrust south (or south-east) into the sea from a
  mountain-backed mainland; the Rimewater across the mainland's north behind the range, the Greenwood on the west
  mainland, the Hollowfen on the east, drowned lowland; the Aldwater runs down the peninsula's spine to the capital.
- **N (headland and gulf, Opus)**: a mainland wrapped round one deep gulf; the Crownlands is the headland between the
  gulf and the open sea, joined by a narrow neck; the regions ring the gulf unevenly (the fen at its drowned head).
- **O (long coast, Fable's choice of gesture)**: surprise: a long bent landmass (a crescent or an S) where the march runs
  end to end; no centre region; the Crownlands at the far end or the bend.
- **P (centre kept, Opus)**: surprise: keeps a centre region but breaks the circle: an irregular continent with one great
  gulf and one long peninsula, the centre defined by a river basin ringed by uplands, the outer regions very unequal.

## Round 3: the Crownlands in the centre, for sure (2026-12-12)

The owner on M / N / O / P: "none of those. Want the crownlands to have a centered position for sure. try again".

So: every option puts the Crownlands in the MIDDLE of the land, touching all three other regions, the Citadel
near the map's centre. Everything from Round 2 still holds (what was wrong with L: the overall shape a blob, regions
as blocks with straight borders, one scalloped coast all round with a ring of islets; natural barriers between
regions; unequal regions; a coast per region; flat sketches first). Centred does NOT mean a circle with three equal
wedges round it: that is what was turned down first.

Rules on top of Round 2's seven:
8. The Crownlands sit in the centre and border the Greenwood, the Rimewater and the Hollowfen. The Citadel (last
   stop of the story) within ~120 units of the centre of the land's bounding box.
9. The three outer regions are different sizes and sit at uneven angles and distances; none is a wedge.
10. The snow country is never a flat-bottomed cap across the top over one straight mountain line (every earlier
    round came back like that first). Ranges arch, split into named ranges with gaps and passes.
11. The Crownlands still need sea for their three coast boards (Brinewick 4th, Kestrel 8th, Blackcliff 13th): a
    gulf, firth or sound must reach in to them; say which.
12. The outline has big, medium and small gestures; islands only where a range or spit runs out to sea.

Options: Q "three arms" (a hub with three unequal peninsulas, deep bays between), R "the long vale" (a long
slanting land, the Crownlands a great river vale across its middle, snow highlands at one end), S "snow down one
side" (the Rimewater a mountain coast down the east or west flank, not the top), T "the narrow seas" (the Crownlands
a central mainland, the others across straits and sounds, joined by necks or short crossings).
Files `concept/worldmap/layout-<q..t>.js`, shot and checked as before.

## Round 4: S, with the bay moved (2026-12-12)

The owner picked **S** (snow down the east side): "Ok I like S but can you make that giant bay be what splits the snow
and the marsh? And we can bring the grasslands and the marsh back to touching with that river system in between".

So, on S: (1) the giant bay (S's Westering Gulf / Kingsfirth in the south-west) moves to the EAST / south-east: it is
the water between the Rimewater's southern end and the Hollowfen, replacing the Skaldspine land border, and it
reaches in to the Crownlands (their three coast boards sit on it). (2) The Greenwood and the Hollowfen touch again in
the south-west, where the gulf used to be, with the river system (the Aldwater's lower course / delta and its sister
rivers) as the border between them: a soft, watery border, meadow grading into fen. Everything else of S stays: the
snow cordillera down the east with its varied fjords and the long ness, the Crownlands central and irregular, the
Citadel on its river island, the Greenwood west and north-west with its cape and bay, the gorge.
Files: `layout-u.js` (S's own artist: the plain reading) and `layout-v.js` (a second artist: the bay as a long
winding sound with a narrows). Both start as copies of `layout-s.js`.
