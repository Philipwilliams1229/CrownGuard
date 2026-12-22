# The world map kit: the contract (the paint run, 2026-12-13)

Read this before painting anything in `mapgen/`. It says what each file draws, what it exports, and the rules every
painter follows so 1024-px bake windows meet with no seam. The run's brief is `art/briefs/worldmap-paint-run.md`.

## How a bake works

`worldmap-bake.html` calls `setup(L, opt)` (`mapgen/install.js`): it builds the world (`mapgen/world.js`), loads the
kit files below, the regions' hooks and every `mapgen/places/*.js`, runs their **build** hooks, then bakes windows:

1. `paintWindow` fills a SAMPLE GRID (one sample an art px, world units in, `S.xs(i)` / `S.ys(j)`) with fields
   (`S.land`, `S.kind` water kind, `S.h` height, `S.shore`, `S.depth`, `S.wid`, `S.flowX/Y`, `S.road` + `S.roadNW`
   the march, `S.way` / `S.wayI` / `S.wayNW` every other way, `S.region` / `S.r2` / `S.w2` the dithered region pick,
   `S.light`, `S.slope`, `S.shade`, `S.wet`, `S.cold`, `S.ck` coast kind, `S.snow`, `S.noTree`, ...: the full list
   is the `S = {...}` block in `paintWindow`).
2. The LAYERS run in order, each writing colour into `S.rgb` (3 bytes a sample): `ground`, [`fields`], `water`,
   `banks`, [`sites`], `woods`, `roads`, then the regions' and places' own layers (inserted before `roads` unless they
   say otherwise). `M.layers()` lists them.
3. The PROJECTION stands every sample up by its height (oblique, `LIFT` 0.45, from the south).
4. The SPRITE stage stands up what is built (houses, walls, towers, boats, cranes, fences, ruins), sorted north to
   south, each with the house ink, the hour's grade and a cast shadow (`world.js` `registerSprites`,
   `mapgen/kit/stamp.js`).

## The rules that keep tiles seamless (break one and the seam test fails)

- **World values only.** Everything a painter decides comes from world coordinates and world fields (`W.*`,
  `scatter`, `h2(i, j, seed)` on WORLD cells), never from the window, its size or a random number.
- **Place by world cell.** Candidates come from `scatter(cell, seed, x0, y0, x1, y1, n)` (world.js) or your own grid
  on world cells; keep or drop each by world functions.
- **A layer may read neighbours only inside the grid's apron** (one sample) or by recomputing from world fields; a
  wider look (a blur, a distance) must be computed from world data for a margin, as woods.js does.
- **Sprites:** a sprite pass gets the world rect `Q.x0..Q.y1` (window + margins: 36 units east / west, 8 north,
  34 + the lift south) and must emit the SAME items for the same world rect in every window. Emit everything whose
  foot is inside `Q`; the stage clips. A sprite wider than ~140 px or taller than ~140 px needs the margins raised:
  tell the lead.
- **No `Math.random`, no `Date`.** `h2`, `vn`, `fbm`, `rng(seed)` from core.js.

Check: `NODE_PATH=<playwright> BASE=http://127.0.0.1:<port>/ node scripts/worldmap-bake.cjs seam=1 at=x,y px=4`
(and `px=2`): 0 px differ on both seams, with `at` chosen so your work sits on the seam (the east seam is at
x + 256, the south at y + 256, at 4 px).

## What world.js gives you (the lead's file; ask for changes, do not edit)

| Name | What |
|---|---|
| `W.stops` | the 60 stops `{ id, ch, n, x, y, seat }` in the MAP's order; `seat` "mid" (the 8th) / "last" (the 15th) / null |
| `W.boats` | the boat legs `{ from, to, a: [x, y], b: [x, y], ch }` (NOT road: dashed sea routes with a quay at each end) |
| `W.chapters` | each chapter's stop ids in map order |
| `W.roadIx` / `W.marchSegs` | the march's road (chapters in map order, links between chapters; boat legs left out) |
| `M.addWay(W, { pts, kind, hw, owner, ...extra })` | add a way (build hooks only). kind: road / lane / track / causeway / street / quay / ford / bridge |
| `W.ways`, `W.wayIx` | every way; `S.way` / `S.wayI` / `S.wayNW` in the grid |
| `M.onWay(W, x, y, pad)` | true on the march or any way (+ pad units) |
| `M.claim(W, { rect } \| { pts } \| { x, y, r }, owner)` + `noTrees: true` | ground a place owns; settle and the woods keep off |
| `M.claimedBy(W, x, y)` | the owner or null |
| `W.regionAt(x, y)` | region index (`M.RID`: crown 0, rime 1, hollow 2, greenwood 3, ash 4; -1 none) |
| `W.landAt`, `W.waterAt` (null / sea / lake / river), `W.heightAt`, `W.snowAt`, `W.noTrees`, `W.stopNear` | world lookups |
| `W.at(x, y)` | every field at a point (slow: checks and planners only) |
| `M.REGIONS[r]` | the region's skin (ramps: ground, rock, snow, sea, river, lake, road, fields...) |
| `scatter`, `fieldAt`, `COAST` | the global scatter, the field-strip pattern, coast kinds |
| `M.register(name, fn, before)`, `M.registerSprites(name, fn)` | add a layer / a sprite pass |

## stamp.js (the lead's)

`sprite(w, h, ox, oy)`, `sset(s, i, j, rgb, lk)`, `rect(...)`, `flip(s)`, `cached(key, make)`, `sunLeft(sun)`,
`litK(sun, face)`. Sizes at 4 px a unit: a cottage 7-10 px wide, a hall or church 12-18, a keep 20-30, the Citadel
60-90, a level's marker on the finished map ~15 px. Copy the approved patches' sprite recipes (`houseSprite`,
`towerSprite`, `keepSprite` ... in `concept/worldmap/style-*.js`), NEVER their positions.

## The four kit files (phase 1: one owner each; the API below is FROZEN at the end of phase 1)

Each file exports `install(M)` (registers its layers / sprite passes) and may export `build(W, M)` (runs once after
the world is built: places, then regions, then water, roads, sites, settle). The exported helpers are listed by each
file's owner in the sections below at the end of phase 1.

### water.js (reference: the Crownlands patch)
Replaces the `water` and `banks` layers: river bands, banks, mouths, bars and islands, lakes, the sea's edge, flow
marks. Areas call its helpers to add their own water details.

### roads.js (reference: the Hollowfen causeway)
Replaces the `roads` layer. Re-routes the march between the FIXED stops along the land (fords, bridges, passes) and
draws it and every way by kind; bridges (the deck is the road continued, mirrored piers, see `art/BRIDGES.md` for the
physics), fords, causeways, quays; the boat routes as dashed sea lanes with a quay at each end. Helpers for areas: a
router for new lanes, a bridge maker.

### sites.js (reference: the r4 patches)
The 60 level seats: a cleared, readable spot at every stop that shows its board's water kind; footprints and sprite
makers for boss seats (walls, gates, keeps, ring-forts, burghs), ruins, outposts. The marker the game draws on a stop
must never sit behind a hill or a building.

### settle.js (reference: the Barrowfields street village)
Fields with real edges (square-ish plots bounded by roads, streams, hedges; min ~56 x 40 art px; no slivers; never
round), hedges and walls, farms, hamlets, lane villages (houses along the lane, a croft behind each), towns. A default
pass driven by each region skin's `settle` settings, and primitives an area can call itself.

## The regions and places (phase 2: the area sessions)

- `mapgen/regions/<area>.js`: the skin (ramps, season) plus optional hooks: `build(W, M)`, `layers: [{ name,
  before, fn }]`, `sprites(Q, W)`, and `settle: { ... }` settings for settle.js's default pass.
- `mapgen/places/<area>-<name>.js`: one named place each (a seat, a town, a ruin): `export default { id, region,
  build(W, M), layers, sprites }`. Claim your ground in `build` so the generic planters keep off it.
- A layer from a region or place paints ONLY its own ground (`S.region[k] === M.RID.<area>` or inside its claim).

## Checks every painter runs before reporting

- A bake of your work at 4 px with no `FAILED` in the status line (`node scripts/worldmap-bake.cjs shot=...`).
- The seam test with your work on both seams, 4 px and 2 px: 0 px.
- `node scripts/worldmap-check.mjs opt=final`: FAIL 0 (nobody touches the layout).
- Nothing built on a road: `node scripts/worldmap-items-check.cjs` (the lead's, phase 1) lists every sprite whose
  footprint touches a way or the march.

## The frozen API (end of phase 1, 2026-12-13)

Every helper below is the kit owners' own list; their weak spots are in the run brief's DECISIONS. Bakes build the
world TWICE (install.js): roads.js routes the march on the first, the second cuts the plateau's ramps where the routed
road climbs (world.js `opt.routes`) and roads.js reuses the same routes. `W.kit` (the loaded kit modules) is set before
any build hook, so a region or place can call `W.kit.roads.route(...)` etc.

### water.js
- `install(M)`: the `water` and `banks` layers. `build(W, M)`: isles, delta channels, creeks, oxbows; wraps `W.waterAt`
  (an isle -> null, a channel -> "river", an oxbow -> "lake") and `W.noTrees`.
- `bandOf(kind, depth, hw, px=4)`: band index (0 edge / shallows .. deeper).
- `waterRamp(r, key)`: a region's ramp: `river5`, `lake5`, `bar`, `face`, `wetc`, `reed`, also `alt` / `base` / `snow` /
  `ink` / `wood`. A SKIN may override `river5`, `lake5`, `bar`, `face`, `wetEdge`, `isleKind`, `isleWood`.
- `riverAt(W, x, y)` -> `{ name, rank, kind, hw, d, depth, lat, along, tot, fx, fy, curv }` | null (layout rivers + channels).
- `addChannel(W, { pts, hw, hw1, rank, kind, name, smooth, join, sea })`, `addOxbow(W, { x, y, r, ang, hw, open })`,
  `addIsle(W, { x, y, len, wid, kind, fx, fy, hw, bulge, seed })` (build hooks only); `channels(W)`, `isles(W)`,
  `isleAt(W, x, y)`.
- `waterLayer`, `bankLayer`.

### roads.js (+ roads-route.js underneath)
- `install(M)`: the `roads` layer and the `roads` sprites (boats at the quays). `build(W, M)`: routes the march; fills
  `W.marchSegs`, `W.roadIx`, `W.march` [{ ch, ids, line }], `W.routes`, `W.bridges` [{ x, y, ang, span, len, kind
  ("bridge" | "ford" | "causeway"), river, ch, ax, ay, bx, by, za, zb, rw, hw, mat }], `W.deckIx`, `W.lanes`,
  `W.laneIx`, `W.quays`; adds the quay ways.
- `route(W, a, b, { margin, reuse=true, dry, costK, step=5, dense=3 })` -> a smoothed land line [[x, y]...] | null
  (reuse: following the march costs 0.4x; crossings are not spliced in). 1.5-8 ms once the cost grid is built.
- `bridge(W, spec)`: adds a crossing (fields as `W.bridges`) and its deck; returns its index.
- `quay(W, M, stop, toward)`: a jetty on the nearest sea within 60 units of the stop + the stop's way onto it.
- `roadRamp(r, kind)`, `roadHalf(kind, px, hw)`, `stats()`.
- roads-route.js: `costGrid(W)`, `findPath(W, a, b, opts)`, `shape(W, cells, opts)`, `crossings(W, line, ds)`.

### sites.js
- `install(M)`: the `sites` layer (before `woods`) and the `sites` sprites. `build(W, M)`: `W.sites`, `W.siteById`,
  `W.siteHidden`; tracks and claims (every stop r 9 noTrees; the six seats r 18, bigger clear ground, no dressing).
- `stopKind(id)` -> "river" | "pond" | "coast" | "dry". `seatClear(W, id)` -> `{ x, y, r, keep, sx, sy, hidden }`.
  `hidesStop(W, x, y, hPx=8, wPx=8, px=4)` -> the stop a sprite there would cover | null. `siteOf(W, id)`.
  `styleOf(v)` (chapter id, region name or index -> "greenwood" | "crown" | "rime" | "hollow").
- Sprite makers (4 px a unit): `tower(style, { r=3, h=10, top: "cone"|"flat", broken, banner, sun })`,
  `keep(style, { w=20, d=9, h=16, broken, sun })`, `gate(style, { w=15, h=10, timber, broken, sun })`,
  `ruin(style, { kind: "tower"|"hall"|"wall", seed, sun })`, `prop(kind, style, { seed, sun, dir, beached })` (boat,
  well, signpost, cross, lantern, pole, netrack, tent, fire, stakes, watch, beacon, rubble).
- Item makers (return items to emit): `wallRun(pts, style, { W, px, sun, kind: "stone"|"palisade", h, thick, closed,
  towers, towerR, towerEvery, towerTop, gates, gateAt, breaches, seed, key, id })` (towers at turns > 35 degrees and
  open ends, a gate where a way crosses, breaches step to rubble; the gatehouse always faces across the screen: put
  gates on cross-screen stretches), `outpost(style, { W, px, sun, x, y, kind: "watch"|"fort"|"beacon", ang, seed, id })`,
  `camp(style, { W, px, sun, x, y, r=6, n, seed, palisade, gateDir, id })`. `emit(Q, items)` emits those inside Q,
  scaled to Q.px. `scaled(s, k)`.

### settle.js
- `install(M)`: the `fields` layer (before `water`) and the `settle` sprites. `build(W, M)`: runs queued primitive
  calls, then the default pass; sets `W.groundFieldsOff`, `W.fieldAt`, `W.farmed`, wraps `W.noTrees`; `W.settleStats()`.
- `village(W, M, { x, y, ang, len, n, style, street, hw, church, green, lead, owner, seed })`, `hamlet(...)`,
  `town(...)`, `farm(W, M, { x, y, ang, style, owner, track, seed })`. Calls made before settle's build are QUEUED
  (so a region or place can call them in its own build). Pass `owner` = your claim's owner to build inside your claim.
- `fieldsIn(W, poly, { crops, bound })`, `noFields(W, poly)`, `noSettle(W, M, poly)`.
- `followRoad(W, x, y, ux, uy, len)`, `laneRoute(W, M, ax, ay, dx, dy, len, seed, o)`.
- `houseSprite(o, sun)` (o: w, d, wh, rise, roof, wall, gable, chim, snow, stilts, frame, tower "spire"|"battle"|"hall"|
  "lean", win, door, big), `itemSprite(it, sun, tier)`, `plotAt(W, x, y)`, `fieldInfo(W, x, y)`, `STYLES`, `DEF`.
- A region turns the default pass off: any `M.claim` (fields and buildings keep off); skin `settle: false`; skin
  `settle: { off: [[x0, y0, x1, y1], ...], ...overrides of DEF }`.

### A new file under mapgen/
Vite lists `mapgen/kit/` and `mapgen/places/` when it first serves install.js: after CREATING a file there,
`touch mapgen/install.js` (mtime only) before the next bake.
