# The world map: build plan (2026-12-12, the advisor's plan; the owner agreed the four decisions the same day)

ONE world model from `concept/worldmap/layout-final.js`, painted by a shared kit plus four regional skins. The approved
patches are NOT stitched: they are acceptance targets and source material. Bake at build time in Chromium; ship only
tiles and a small JSON, so no painter code enters `src/`. Sizes and times below are estimates, not measured.

## Why not stitch
- ~8,500 lines in seven modules, zero shared imports (`SUNS` copied seven times, `hex` vs `hx`, Rime's ink `#1a1626`
  vs `#241a26`, `FRAMES` 16 or 48).
- Geometry is hard-coded in patch-local art px, not read from the layout; the oblique height lift differs (Crown `KZ`
  0.5, Rime `KP` 0.42).
- The patches bend geography (Hollow pulls the south coast ~200 units, Greenwood's coast ~20 north, Rime's Glacier Foot
  19, Kestrel's creek became a sea inlet) and cover ~12% of the map (1520 x 1430 units). 88% has never been drawn.

## Structure: a new top-level `mapgen/` (may import `src/data/sun.js`; `src/` never imports it)
- `mapgen/world.js`: fields from the layout (land, shore distance, height, water kind / width / flow, road distance,
  wetness, biome weights), coarse for the continent, refined per bake window.
- `mapgen/kit/`, ONE owner a file: `core.js` (colour, ramps, Bayer, noise, sprite sculpt / outline / stamp, shadow
  march, ONE lift constant), `water.js` (bands, edge, dashes, mouths, islands; reference Crown), `roads.js` (roads and
  bridges; reference Hollow's causeway), `settle.js` (lane villages, crofts, fields bounded by real edges, min plot,
  nothing on a road), `woods.js`, `relief.js` (mountains by the rock rule, glacier, fjord troughs).
- `mapgen/regions/<region>.js`: ramps, season, materials, house and tree styles, filler recipes.
- `mapgen/places/<name>.js`: Kingshold, Kestrel Head, Wightwood, the ring-fort, the Barrowfields burgh... in world coords.
- Borders: only two are soft (the delta, Hollow | Crown): materials and species by DITHERED biome weight, never alpha.
- Placement from a global seeded list keyed by world cell, so neighbouring bake windows agree.

## The bake
- The map is 6080 x 5720 art px (34.8 MP) at 4 px a unit.
- `worldmap-bake.html` driven like `scripts/worldmap-shot.cjs`: 1024-px windows, ~160-px gutter, `only=<rect>` re-bakes.
  In the cloud container. Never on the device.
- Tiles 512 px, three levels (4 / 2 / 1 px a unit: 12x12, 6x6, 3x3), `public/map/<sun>/<z>/`, hashed names, lazy.
- Per sun lossless: noon ~13 MB WebP, golden ~26 MB, + a third for the pyramid. Ship THREE suns (morning, noon,
  golden): ~75 MB. `ffmpeg` is installed, `cwebp` is not; test lossy on the stills before trusting it with 1-px lines.
- Moving bits: the bake writes `live.json` (flow dashes, smoke, boats, fog loops, lit windows); `src/ui/worldmap/live.js`
  draws them on ONE viewport-sized canvas at 8 fps while the map is open.
- Phone: ground as `<img>` tiles (`image-rendering: pixelated`), ~24 kept, dropped ones released.

## Stages (each ends in something the owner can look at)
0. Sync `layout-final.js` to the patches; `worldmap-check.mjs` green; 60 waypoints; label-overlap check. (1 Opus)
1. `world.js`, `core.js`, the bake harness; the whole continent, ground only, final palettes, noon. (1 Opus)
1b. (parallel) Tile viewer + `src/ui/worldmap/` behind `?map=new` / a Display switch on stage 1's tiles, ribbons / stars
   / markers moved. (1 Sonnet) -> the new map on the owner's iPhone.
2. Kit files, each proved by re-rendering its reference patch window beside the approved still. (4 Opus, a file each)
3. Pilot: the Greenwood at full detail inside the continent, including a stretch no patch covered (shown FIRST). (2 Opus)
4. Rime, Crown, Hollow (2 each, three at once; resume the patch artists for their places).
5. Soft borders, the other two suns, live layer, Fable on weak spots.
6. `check-map-water.mjs` reads the generated water table; march camera; retire `mapArt.js`.

## Cheap tests before artists start
- Tile seams: two adjacent windows baked separately, the shared gutter diffs to 0 px.
- Lift: the Rimewall strip with the Greyhelm Pass road; no road or waypoint pixel hidden, markers on their stops.
- Bake time: one window timed x ~57; over ~30 min a sun means windowed re-bakes are mandatory.
- Phone: stage 1b on fake tiles (pan / zoom frame rate, memory, heat).
- Git weight: commit tiles only at stage ends.

## The owner's decisions (CONFIRMED 2026-12-12: "yep your ideas are good")
1. Suns: three (morning, noon, golden), not seven.
2. Patch vs layout: the layout follows the patches for SHAPES, the layout wins on DISTANCES (no compressed coasts).
3. Pilot region: the Greenwood.
4. The old map stays behind a Display switch until all four regions are in.

## Also running (2026-12-12): ten more close-up patches, `art/briefs/worldmap-patches-r4.md` (last-level seats, borders,
## interiors), as look references for the country no patch covered.
