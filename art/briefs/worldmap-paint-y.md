# The world map: paint the continent (shape Y), 2026-12-13

The owner picked the shape (`concept/worldmap/layout-y.js`): "yep thats the shape, go ahead and paint it."
`concept/worldmap/layout-final.js` is now a copy of Y (checker FAIL 0 / warn 0). This pass turns the flat sketch into
ONE painted whole-continent picture the owner sees BEFORE any region is detailed (they want a quick look at every step).
Read: CLAUDE.md "The world map rework" (all of it), `art/briefs/worldmap-build-plan.md`, the rule lists in
`art/briefs/worldmap-look-r3.md` and `worldmap-patch-fixes.md`, the headers of `concept/worldmap/kit.js`,
`mapgen/world.js`, `mapgen/kit/core.js`. Look references (their LOOK stands, their coordinates do not):
`concept/worldmap/style-*-r2.js`, the r4 patches.

## What failed before (do not repeat)
- The first bake of the old layout: "Bare continent ... looks quite bad": a blob with a snow cap, regions as blocks
  with straight borders, the same scalloped coast all round with a ring of islets.
- Every first draft made the snow country a flat-bottomed cap over one straight mountain line. Ranges ARCH, split into
  named ranges with gaps; snow thins into the lowlands through foothills, tree line and passes, not along a ruled edge.
- Today's bake of Y (`.shots/map/continent_noon_z1.png` after
  `NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs continent=1 cz=1`): no woods at all; Greenwood / Crownlands /
  fen are three flat colour blocks with a hard line between; Ashcrown is painted as snow; mountains are thin worms;
  rivers hairlines; the fen roads are white wires; one glow-ring coast everywhere.

## Owner-approved: NEVER move or reshape
The Hoarfirth ("the bay is perfect": its whole shore from Skald Head round the head under the Citadel and back out to
Saltness); Ashcrown's size and place (round, ~165 across, centre ~(228,200)); the Greenwood's north-west headland
pulled back (x ~166); the northern horn curling toward the island (tip ~(574,102)); the Crownlands central, touching all
three; the Greenwood and the fen meeting along the lower Aldwater and its delta. No level waypoint (`pos`) moves more
than ~6 units, and only to keep it on land / on its water.

## Shared contract: new optional layout fields (the layout artist writes them, the painters read them)
- `volcano: { x, y, r, crater: { x, y, r }, flows: [ { pts: [[x,y]...], w } ] }`   Ashcrown: cone centre and foot
  radius, crater, lava-flow lobes running from the crater to the shore (each ends in a small lobe of new land).
- `glaciers: [ { pts: [[x,y]...], w } ]`   ice tongues (the Aldwater's glacier ends IN its lake across its width).
- `coast: [ { from: [x,y], to: [x,y], kind } ]`   coast character by stretch, going round clockwise; kind is one of
  `beach | cliff | fjord | flats | marsh | rock`. Painters fall back to a per-region default where none is given.
- `woods` entries may carry `kind: "broadleaf" | "pine" | "taiga" | "dead" | "carr" | "willow"` and may be polygons
  `{ pts: [[x,y]...], kind }` as well as ellipses. Woods are big uneven masses with ragged edges, not ovals.
`concept/worldmap/kit.js` (the planning map and checker) must keep working: unknown fields are ignored there.

## Jobs and file ownership (edit ONLY your files; anything else goes in your report)
A. LAYOUT: `concept/worldmap/layout-final.js` (and may add drawing of the new fields to `concept/worldmap/kit.js`'s
   planning map, small). Shape the sketch-level spots:
   1. Ashcrown as a real volcano: keep it round and in place, but a volcanic outline (lava lobes pushing the shore
      out, a breached side, one or two black-sand coves), the `volcano` field, a rock or two that belong to it.
   2. The Greenwood's north-west shoulder: a short rounded nub remains above Wolfrun Bay (~(166-205, 373-421)); make it
      one calm natural curve.
   3. The Rimewater's lower coast: the Jarl's Fjord and Skald Inlet are two straight parallel slots side by side
      ("a comb"). Make them winding fjords of different length, breadth and bearing (troughs, not triangles, heads that
      are water up to their boats). Their heads must stay at Jarlshall / Skaldhold (pos jarlsfjord, skaldhold).
      Same check on the north coast's Frost Notch / Ice-Fjord / Whale Fjord and the Kraken Firth: no two alike, none ruled.
   4. The northern horn: its tip is blunt and its white (north) side is thin. Give the tip a shaped point with a
      stack or two, and enough breadth that snow reads on the north side and green on the south.
   5. A coast character per region, in the OUTLINE itself: Greenwood west = long beaches and one or two cliffed heads;
      Rimewater = fjords, nesses, skerries only where rock runs into the sea; Hollowfen = low, frayed, creeks and
      flats; Crownlands = the firth's shore. NO ring of islets, NO even scallops. Then write `coast`.
   6. Woods as masses (`woods` with `kind`, polygons welcome): the Greenwood should be a forest country with
      clearings round its levels, the Eldwood down the Eldscarp, the King's Chase, Rime taiga in valleys and at fjord
      heads, the fen's carr and the dead Wightwood. Mountains: check every `ranges` entry arches; add foothill
      chains where a range ends abruptly. `glaciers`.
   Check: `node scripts/worldmap-check.mjs opt=final` FAIL 0 / warn 0 after every change. Look:
   `NODE_PATH=$(npm root -g) node scripts/worldmap-shot.cjs "worldmap-lab.html?opt=final"` -> `.shots/wm_final.png`.
B. GROUND, RELIEF, COASTS, BORDERS: `mapgen/world.js`, `mapgen/kit/core.js`, new `mapgen/kit/relief.js`,
   `mapgen/regions/*.js` (+ new `mapgen/regions/ashcrown.js`), `worldmap-bake.html` (imports).
   1. Ashcrown in its own colours: dark basalt and ash, a cone that reads at continent size, crater with a glow,
      lava lobes, scrub green low on the wet side, black sand. It is in no region: add a wild / volcanic skin.
      Read `volcano`; until the layout artist adds it, default from the `ranges` mark at (220-240, 200).
   2. Mountains by the rock rule at continent scale: ranges with mass and width, lit and shaded faces from the sun,
      snow caps by height in every region (the Greyfells are green-footed on the Greenwood side, white on the Rime
      side), foothills, passes visible as gaps (the Ravengate, the Kingsgate Gorge). Glaciers.
   3. Regions blend by NATURAL borders: Greenwood | Crownlands along the Eldscarp (a scarp + the Eldwood, the
      ground colour changing across height and wood, never a ruled colour edge); Crownlands | Hollowfen through the
      Sallow Marshes (dithered pasture into reed); Greenwood | Hollowfen across the delta (already soft; keep);
      snow line following height and distance from the ranges, with a thawing fringe, never the region polygon.
      The Crownlands should read as autumn farm country (check the approved patch tones), not a flat brown block.
   4. A coast per kind (`coast` field or the region default): beach (sand band, surf), cliff (rock face, dark
      water), fjord (steep, deep navy right at the shore), flats (pale tidal sand, shallow wide), marsh (reed fringe).
      Deep vs shallow sea from real shore distance; no uniform glow ring.
   5. Rivers that read at continent size (the Aldwater a real river, widening smoothly to its mouths; tributaries
      thinner), lakes with shores. Roads calm: thin, region-toned, not white wires (they are the march; ribbons and
      markers come later in the UI).
   Keep: seam test 0 px (`worldmap-bake.cjs seam=1`), determinism, the layer registry, bake times sane.
C. WOODS: new `mapgen/kit/woods.js` only (registered as a layer before "roads"; tell the lead the one import line
   `worldmap-bake.html` needs, B owns that file). Forest masses from `woods` (ellipses and polygons, `kind`) with
   ragged, noise-broken edges, clearings round level waypoints and along roads and rivers, canopy texture that reads
   at 1 px a unit (tone mass, lit west / shaded east edge, a cast shadow) and at 4 px a unit (crowns), species by kind
   and region (Greenwood summer broadleaf, Crownlands autumn, Rime snow-laden taiga, fen carr and dead wood), thinning
   to scattered trees at the edges; no trees on water, roads, snowfields above the tree line, or the volcano's cone.
   Deterministic by world cell (use `scatter` / the core noise), seam test 0 px.

## Looking at your work (dev server on 5173 is shared: never stop or restart it)
- Whole continent: `NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs continent=1 cz=1` (also `cz=2`).
- A window at 4 px: `... worldmap-bake.cjs shot=x0,y0,x1,y1:<yourprefix>_name` -> `.shots/map/<name>.png`.
- Read images sparingly and cropped (`ffmpeg -i in.png -vf crop=... out.png`); name every shot with your prefix;
  delete scratch PNGs. `node --check` every file after editing. No git commands that change anything.
- Judge at continent size FIRST: does it read as a painted land at a glance, or as coloured blocks?

## Report (short)
What you changed, the checks' output (checker / seam), shot paths, and every weak spot named plainly as
"WEAK: ..." with what you tried. "NOT CHECKED: ..." for anything you did not look at.
