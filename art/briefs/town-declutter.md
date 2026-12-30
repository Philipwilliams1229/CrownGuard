# The Forest Town, untangled (2026-12-30; the pilot for all eight cities)

Owner, after seeing it live: "the town just has lots of overlapping elements. Like the house in the tree, some of the walkways
and things. Can you take a closer look, maybe throw a few agents at it to see what they see. Again usage is not an obstacle."
Then: "If we like the results we can do the same for the other" cities. 0 PixelLab generations: the town is drawn by our own code.

## What it is
- The painter: `concept/castle-city-g2.js` (header first; `layout(gy)` = the wall's line, `plan(S, {...})` = what stands where, `hut()` one
  house, `gate()`, `giant()` the Watch Oak) on `concept/castle-3d-kit.js` (a small 3D pixel renderer; camera pitch 42 degrees). It is painted
  ahead by `scripts/build-city.mjs forest` into `src/render/city/forest/` (GENERATED); the game (`src/render/city/index.js`) only blits.
- The player sees ONLY x 738..840 board units of it (the tray covers the rest): a strip ~100 wide and ~560 (+ margin) tall. The gate stands
  where each board's road ends (gy), so each of the seven boards shows a different stretch of the same plan above and below it.
- Shots of the real game: `node scripts/town-shot.mjs tag=<yours> [only=gw1]` -> `.shots/town/<tag>_<level>_{a,b,c}.png` (6 px a unit or so).
  `v1_*` = as it is live now. Levels: gw1 The Vale Road (Greenwood 1), gw2 Thornbrook Ford (2), gullwick Gullwick Sands (3), millrace (4),
  foxmere (5), gw3 Oakmere Hollow (6), bramblewick (7).

## What must stay
- The owner LOVES the town's look ("these are incredible and I love them"): the thatch, the mossed gate, the moot hall's blue roof, the palisade,
  the great oak, the colours, the light. This is untangling, not a new design. The gate over the road, the crews on the walls, no mason, no
  patrolling halberdier. No cross-like marks. The little life (hens, ducks, townsfolk, smoke) stays.

## The four critics agree (their full reports: `art/briefs/town-declutter/{clipping,walkways,density,fable}.md`)
1. The palisade is drawn from tower CENTRE to tower CENTRE, so its spikes cross every tower's floor and climb its face (true 3D clipping).
2. The random house placer tests a point against the wall's line: houses are built into towers, into the south gate tower, into the hall's eaves, and
   roofs land on the fronts of the houses behind (a thing z tall hides 0.74 x z of screen to its north).
3. 50-60 things on a phone's screen, no lawn bigger than 19 x 19. The oak and its house share one depth; the rope bridge crosses a roof or another walk.

## THE PLAN (the lead's decision where they differ)
**Wall.** One straight line at x ~760 on both flanks; at most one bend a flank, at the gate. No V jogs, no S-kinks. The stakes stop at a tower's
face. Seen end-on they must read as separate stakes, not a braid (wider spacing, less jitter), and the walk's planks as a floor, not a ladder.
**Towers** stand on the line's FIELD side, touching it (never further west than today's, x ~735: halls stand right up to there), two kinds only: the
roofed watch tower and the open drum. The square "yard" forts go. ~110-130 apart, never two alike in a row, none within 105 of the gate's middle on the
north (the double barrel at -128 goes). A dark door (5 x 9) where the walk meets each one; the drum's ring has a gap there and a step or two.
**Walk.** One unbroken floor at one height, passing BEHIND the towers, ending at a door in each gate tower. One ladder a run. No bridges over anything.
**Places are set by hand, not scattered:** a list a board-layout reads (hall, oak, pond, cottages, one garden, one washing line, apple pair, hives...),
big thing, lawn, big thing, lawn. At most ~25 things on a phone's screen (see density.md's table of what each board's phone shows).
**Cottages:** 8-10 a board at most, a little bigger, roofs at least 12 apart ON SCREEN (drawn, height and overhang included), 20 clear of the hall, 8 of
the walk or a tower; doors to the south; no two neighbours in one roof colour (gold thatch, silver-grey thatch or shingle); none behind the hall,
none cut to less than half by the board's right edge (840), none against the gatehouse. Chimneys show their root and stand clear of other roofs.
**Hall:** same building; a clear forecourt of ~22; its porch a clean join to its eaves.
**Lane:** goes round things, never under a roof, trunk, plot or cart.
**Trees:** the Watch Oak, and at most two more at the back (x >= 830). No crown over the wall, walk, a tower, the hall or a roof.
**Small life** kept but never behind a flag, on a crown or on a roof; no smoke across another house's front.
**Crews:** the wall must still man 4 bowmen, 2 ballistae, 2 wizards on every board (citySpots); a mason and a pacing halberdier never.
**The Watch Oak is drawn two ways** (the owner picks): A a great tree and nothing in it; B a tree house rebuilt so both read (walkways.md's section:
bare bole seen below AND above the floor, house beside the bole wholly in front of the leaves, one ladder, no bridge, no nest, no spiral stair).
**Sizes** (scale.md): adults 10 units tall, a child 7 (redrawn, not scaled: the board's own cottage door is ~7 on screen); doors 11.5 and walls 13 in the
model; woodpile, hives, cart, hay, well, bushes and reeds a third smaller; apples a few pixels; wall pennants on a 12-unit pole.
**Order:** flags, smoke, fire, people and hens are drawn by the game over the baked picture (`src/render/city/index.js`), so each must stand where nothing
baked is in front of it: test it against the renderer's depth buffer at bake time and drop or move what is hidden. Flags over people never.

## The machine's check
`node scripts/city-overlap.mjs city-g2 [only=greenwood,millrace] [all=1]` (~25 s for seven boards): FAIL lines a (built through each other) b (hidden /
drawn over) c (roofs under 4 apart) d (walk out of sight) e (on the street), pictures `.shots/town/overlap_city-g2_<realm>.png`. The live town: 74-86
fails a board (The Vale Road (Greenwood 1) 83, Thornbrook 74, Gullwick 83, Millrace 84, Foxmere 81, Oakmere 81, Bramblewick 86). Every new solid gets
an `S.tag("name#")` (the kit's header). Goal: under 10 a board, no `a` and no `e` left, each one that stays named and defended.

## Done (2026-12-30), and the recipe for the other seven cities
1. `town-shot.mjs` of every board it stands on; five critics side by side, each ONE lens (solids through solids; walk the walls; density at phone size; scale and draw order; Fable's fresh eye), given the pictures, not
   the lead's opinions. All five found the same three causes here.
2. `S.tag` every solid (kit header), then `city-overlap.mjs` for a number to bring down.
3. ONE owner of the city's file rebuilds: wall and towers, then the hand-set places, then sizes. Set pieces (the oak) and the finish go to other artists in files of their own, so nobody waits.
4. The finish: `crisp(2)`; the city's own materials need crisp twins in castle-crisp.js (the `g2*` ones are done).
5. Look at the strip at true phone size before any close-up. Sims before / after (crews' spots move): here identical on six levels, Foxmere 396 -> 392.
What it came to: The Vale Road (Greenwood 1) 83 -> 1, Thornbrook 74 -> 1, Gullwick 83 -> 3, Millrace 84 -> 1, Foxmere 81 -> 1, Oakmere 81 -> 1, Bramblewick 86 -> 1 (the one left: the walk passes behind the tall gate).
