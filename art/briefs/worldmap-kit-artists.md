# The world map kit: the four kit artists (phase 1 of the paint run, 2026-12-13)

You are one of four Opus artists building the SHARED drawing kit of the Crownguard world map. Four area sessions
(Greenwood, Rimewater, Hollowfen, Crownlands) will paint the whole continent with what you make, so it must be general,
fast, seam-safe and in the approved look. One file each; the lead (Opus) reviews and commits.

## Read first (in this order)
1. `mapgen/kit/README.md`: the contract (how a bake works, the seam rules, what world.js gives you). Binding.
2. `art/briefs/worldmap-paint-run.md`: the rules at the top (1-9) bind you. The layout is read-only.
3. `CLAUDE.md`, section "The world map rework" (long; skim for the owner's rules: RULES FOR EVERY MAP PATCH, round 5).
4. `art/briefs/worldmap-patch-fixes.md` (THE ONE MAP rules: water, road, building scale), `worldmap-look-r3.md`.
5. `mapgen/world.js` (its default layers `waterLayer`, `bankLayer`, `roadLayer` are what you replace or extend: copy
   from them, do not edit world.js), `mapgen/kit/core.js`, `mapgen/kit/stamp.js`, `mapgen/kit/woods.js` (a finished
   kit layer: how it stays seam-safe with a margin buffer).
6. Your reference patch (below): `concept/worldmap/style-<name>.js` (look at its recipes and copy them, NEVER its
   positions). Render it: `NODE_PATH=$PW BASE=$BASE node scripts/worldmap-shot.cjs "worldmap-style-lab.html?mod=<name>&only=still"`
   -> `.shots/wms_<name>.png`.

## Tools (this Mac)
- `PW=/private/tmp/claude-501/s/882011115843/scratchpad/pw/node_modules`, `BASE=http://127.0.0.1:5175/` (the lead's
  bake server; no live reload; never stop it, never start one on 5173). `NODE_PATH=$PW BASE=$BASE node scripts/...`
- Bake a window: `node scripts/worldmap-bake.cjs px=4 "shot=x0,y0,x1,y1:<prefix>_name"` -> `.shots/map/<prefix>_name.png`
  (map units; 1520 x 1430 map; ~0.3-1.5 s a window after a ~6 s world build). The status line names any part that FAILED.
- Seam: `node scripts/worldmap-bake.cjs seam=1 at=x,y px=4` (and px=2): east seam at x + 256, south at y + 256 (4 px).
- The continent at 2 px: `node scripts/worldmap-bake.cjs continent=1 cz=2` (~12 s) -> `.shots/map/continent_noon_z2.png`.
  Crop with `sips` (`sips -c H W --cropOffset Y X in --out out`) before reading a big PNG.
- `node scripts/worldmap-items-check.cjs rect=...`: sprites standing on a road (settle / sites).
- `node --check <file>` after every scripted edit (a syntax error breaks every other artist's bake).

## Rules
- Edit ONLY your file (and new files named `mapgen/kit/<yourfile>-*.js` if you must split). Never world.js, core.js,
  stamp.js, install.js, woods.js, the regions, the layout, `src/`. If you need a world.js change, STOP that part and
  put it in your report (exact function, why); the lead does it.
- No git commands that change anything. Scratch files in `scratchpad/kit-<yourfile>/` (the session scratchpad
  `/private/tmp/claude-501/s/882011115843/scratchpad/`), shots prefixed `k<letter>_` in `.shots/map/`; delete big
  scratch PNGs you no longer need.
- Never search outside the repo (no `find /`, no `~`). Stay in the worktree
  `/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/worldmap-paint-45429d`.
- The approved look: flat stepped tones, 1-px tinted lines, no gradients, no per-pixel speckle, light from the
  upper left at noon (read `S.sun`), the house ink. Every region keeps its own ramps (`M.REGIONS[r].<ramp>`): you may ADD
  keys a region lacks by falling back to a default ramp in your file (the area sessions will add theirs to the skins).
- Speed: a 1024-px window at 4 px should stay under ~3 s in all. Measure before / after.
- Budget: about 120 tool calls. Commit nothing; report.

## Before you report
- Bakes of your work at 4 px in at least three regions, and one at 2 px (the continent's look must stay calm).
- Seams 0 px at 4 and 2 px with your work ON the seam (pick `at`).
- `node scripts/worldmap-check.mjs opt=final`: FAIL 0.
- A side-by-side of your work beside the reference patch still (ffmpeg hstack of crops is fine) for the lead.
- Report: what you drew, the EXPORTED API (every function: name, arguments, one line each: it goes into the README as
  the frozen contract), the numbers (speed, seams), what is weak (say NOT CHECKED / weak honestly, never shrug), shot paths.

---

## A. `mapgen/kit/water.js` (shots `ka_`; reference `style-crown-fix` (the Hoarfirth and the river) + `style-greenwood-fix` (bars, shoals, the delta))
Replace the `water` and `banks` layers (`M.register("water", fn)`, `M.register("banks", fn)` replace the defaults).
Start from a copy of world.js's `waterLayer` / `bankLayer` / `waterCol` / `seaCol` (they handle the region blend, the
mouths' funnels, flats, surf, coast kinds: keep all of that working) and raise it to the patches' detail at 4 px:
- Rivers: flat bands (pale edge or foam line, shallows, channel), the shaded bank's 2-px wet edge, point bars of sand
  or gravel inside bends, short static flow dashes along `S.flowX/Y` (sparse, world-placed), shoals; a pinched or
  braided look where the layout's river is wide. A river widens smoothly into the sea (no pinch, no square bank).
- Mouths: bars and shoals off the mouth, the river's colour carried out, the delta's channels (the Aldwater delta at
  the south-west and the fen's creeks read as the patches' delta: channels of three ranks, reed islands, oxbows).
- Islands and bars IN rivers: never a clean triangle, circle or oval; an outline shaped by the flow, a shallows ring,
  a wet edge, a top that says what it is (gravel, reed, a wooded eyot), lit and shaded sides. Placed on world cells
  where the river is wide enough.
- Lakes: a shelf (pale shallows ring, darker middle), a 1-px dark bank line on the north and west, reed fringes where
  wet, a beach where the shore is sandy; mouths of rivers into lakes open without a line.
- The sea's edge: keep the coast kinds (beach surf, cliff dark water close in, fjord navy, flats); five flat bands with
  wavy edges, at most a 2-px ordered dither at each join.
- At 2 and 1 px the map stays calm: fewer marks, no noise.
- Exports for the areas, e.g. `riverAt(W, x, y)` (width, depth, flow, name), `bandOf(...)`, an `isle` / `bar` helper an
  area can call from its own layer to add one at a spot, and whatever else you find they need.

## B. `mapgen/kit/roads.js` (shots `kb_`; reference `style-hollow-fix` (the cobble causeway) and the road rules in worldmap-patch-fixes.md "THE ONE MAP" 2; bridges: `art/BRIDGES.md`'s physics, and the round-3 rule "a bridge deck is the road continued")
Replace the `roads` layer and give the march a real route:
- `build(W, M)`: RE-ROUTE the march between the FIXED stops (`W.chapters`, `W.stops`; the links between chapters; never
  the boat legs `W.boats`) over the land: gentle land-following bends, round lakes and steep ground, through the passes
  (`W.passes`), crossing a river at a bridge or (a stream) a ford, never along a river bed or into the sea. A coarse
  grid search (2-unit cells, costs from height, slope, water) then smoothed is fine. Keep every stop ON its road.
  Replace `W.roadIx` (and `W.marchSegs`) with the routed lines (a SegIndex like world.js builds); record the crossings
  in `W.bridges` `[{ x, y, ang, span, kind: "bridge"|"ford"|"causeway", river, ch }]`. Lead: world.js reads W.roadIx
  in paintWindow, so assigning it in build is enough.
- The layer: the march and every way (`S.way`, `W.ways[S.wayI[k]]` kind and hw) by kind: the march 12 px at 4 px (hw
  ~1.5 units), roads ~8-10, lanes ~4-6, tracks 2-3; a lit 1-px north-west edge and a shaded tinted south-east edge
  (S.roadNW / S.wayNW); material by region (Greenwood dirt, Crownlands paving, Rime packed snow with sledge ruts,
  Hollow cobble); at 2 px a calm line, at 1 px a thread.
- Bridges: the deck IS the road continued (same centre line, heading, width) over the water, with parapets and mirrored
  piers / arches as sprites (`M.registerSprites`, items `onRoad: true`), one long span where the river is narrow, the
  boats' opening in the middle; the road bends on land before the bank. Fords: the road's material dithered into
  shallow water with stepping stones. Causeways (the fen): a raised cobbled bank with edge lines over wet ground.
- The boat routes (`W.boats`): a dashed sea lane (pale dashes on the water, curved, keeping off land and islets) from a
  quay at one stop to a quay at the other; quay sprites (a timber or stone jetty with a boat or two), the stop's way
  running onto it.
- Exports for the areas: `route(W, a, b, opts)` -> pts (a land-following line for a lane), `bridgeSprites(...)` or a
  `bridge(W, { x, y, ang, span, style })` maker, `quay(...)`, the road colour by region and kind.

## C. `mapgen/kit/sites.js` (shots `kc_`; reference the r4 patches: `style-greenwood-warrens`, `style-rime-jarlshall`, `style-hollow-throne`, `style-crown-kestrel` (and `style-greenwood-barrow`, `style-hollow-wightwood` for the boss seats))
The sixty level seats and the generic built things a seat or an outpost needs:
- `build(W, M)`: claim a small ground round every stop (`M.claim(W, { x, y, r }, "site:<id>", ...)` with `noTrees` near
  the middle) so settle and the woods keep the marker spot clear. The finished map draws a marker (~15 px, a flag or a
  shield) ON the stop: nothing taller than a few px may stand in the 4 units south of it or ON it, and no hill or
  building may hide it (it stands at the stop's projected point).
- A layer (`sites`, before `woods`): the stop's ground as a trampled, readable clearing that shows the board's water kind
  (`concept/worldmap/levels.json`: river / pond / coast / none; import it): a landing stage or a ford at a river stop, a
  jetty or reed bank at a lake, a beach or slip at the coast, a crossroads green at a dry one. Never a disc or ring:
  shaped by the road and the ground. The two seats of each chapter (`seat` "mid" and "last") are left to the areas
  (they get only the claim and a bigger cleared ground), but you give them the parts:
- Sprite makers for the areas (each with a region `style`: "greenwood" timber and grey stone, "rime" timber halls,
  turf roofs, stone, snow on the roofs, "hollow" black drowned stone and rot, "crown" dressed pale stone and slate):
  `wallRun(pts, style, opts)` (a curtain wall or palisade following a polyline: towers at corners, a gate where a way
  crosses it, breaches), `tower(style, opts)`, `keep(style, opts)`, `gate(style, opts)`, `ruin(...)` (a broken tower,
  a roofless hall, a fallen wall), `outpost(style, opts)` (a watchtower, a small fort, a beacon), `camp(style, opts)`
  (tents, a fire, a palisade). Each returns sprites (`stamp.js`) or emits items; sizes per the README.
- RULE: no barrow mounds, no standing stones, no stone circles, anywhere. Three boss seats must not be three ovals
  (give `wallRun` real polylines: L-shapes, a cliff-edge line, a river-bound wall).
- Exports: the makers above, `stopKind(id)` (river / pond / coast / dry), `seatClear(W, id)` (the marker's spot).

## D. `mapgen/kit/settle.js` (shots `kd_`; reference `style-greenwood-barrow` (its street village and hamlet), `style-crown-fix` (town houses, fields), `style-crown-wealdstow`)
Fields, farms, hamlets, villages, towns:
- FIELDS: square-ish plots bounded by roads, lanes, streams and hedges; minimum ~56 x 40 art px (14 x 10 units); no
  slivers by a road; NEVER rounded, Voronoi or noise-blob plots ("looks like stickers"); no field inside a round
  outline; a field pattern that differs across the map; the owner disliked crop textures changing too often between
  neighbours (bigger plots, one crop over several neighbours). Set `W.groundFieldsOff = true` in your build and paint
  them in your own layer (`fields`, after `ground`): world.js's ground layer then leaves its old `fieldAt` fields to you
  (read that code: the Crownlands' plain near a road, water or a town is farmed). Fields by region: Crownlands autumn
  stubble / plough / pasture (the skin's `fields` ramps), Greenwood summer meadow and hay and a little wheat, Rimewater
  almost none (infield by the halls, turf-walled), Hollowfen drained strips by the dykes.
- Hedges and walls: 1-px lines with hedge trees (Greenwood, Crownlands), drystone (Crownlands high ground, Rime turf
  walls), dykes (fen).
- VILLAGES are built ALONG their lane with a croft behind each house; never a village-coloured block cut out of the
  fields, never stair-stepped field edges. Hamlets (3-6 houses), farms (a house, a barn, a yard), villages (10-25 along a
  street, a church or hall), towns (a market place, a wall perhaps). Houses in each region's own style (from the
  patches): Greenwood thatch and timber, Crownlands stone and slate / tile, Rime turf-roofed longhouses with snow, Hollow
  stilt and black-timber houses. NOTHING built on a road (`M.onWay`), nothing in water.
- A DEFAULT pass (`build`: plan settlements across the map from world fields: by the march, rivers, good low ground; a
  village's lane added with `M.addWay`; claims respected) driven by each region skin's optional `settle` settings
  (`M.REGIONS[r].settle`: density, house style, what kinds; default per region in your file), and the sprite pass that
  stands the houses up. PRIMITIVES the areas can call: `village(W, M, { x, y, ang, n, style, ... })`,
  `hamlet(...)`, `farm(...)`, `town(...)`, `house(style, opts)` sprite makers, `fieldsIn(W, poly)`, so an area can place
  its own named villages and towns where it wants.
- Exports: the above, plus how a region turns the default pass off for a stretch (a claim, or `settle: false`).
