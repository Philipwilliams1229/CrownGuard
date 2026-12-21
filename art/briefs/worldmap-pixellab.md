# The world map in PixelLab: guides and style brief (2026-12-20)

The owner is having PixelLab paint the world map (the `mapgen/` full paint is paused). This file is what PixelLab
(or whoever drives it) needs: the guide images, how they line up with the game, and the style to ask for.

## The guide images (`art/briefs/ref/worldmap-guide/`)

Flat colour-code pictures of the APPROVED layout (`concept/worldmap/layout-final.js`), made by
`worldmap-guide.html` + `scripts/worldmap-guide.cjs` from the SAME world the painted map uses: the same coast,
heights, rivers and lakes, routed march, side roads and lanes (W.ways), places' ground (claims), woods (the woods
layer's own density rule, `kit/woods.js` `woodGuide`), and the same oblique lift (heights stand up toward the top of
the picture). So a guide tile and the painted tile of the same rect line up to the pixel.

- `tiles_z4/<col>_<row>.png`: 512 x 512, 4 art px a map unit (full detail; the map is 6080 x 5720). Tile (c, r) covers
  map units x [c*128, (c+1)*128], y [r*128, (r+1)*128]. Open-sea tiles are skipped (listed in `tiles_z4.json`).
- `tiles_z2/<col>_<row>.png`: the same at 2 art px a unit (tile = 256 units square), for a cheaper whole-map try.
- `overview_z4tiles.png` / `overview_z2tiles.png`: the whole continent at 1 px a unit with the tile grid, each tile's
  name, and the 60 stops as dots (yellow Greenwood, cyan Rime, violet Hollow, red Crownlands/Iron).
- `legend.json`: class -> colour.

The colour code (hillshade from the north-west is laid over land, so heights read):

| class | colour | meaning |
|---|---|---|
| deep / shelf | `#1f4f7a` / `#3f8fb8` | open sea / shallow sea along the coast |
| lake, river | `#3a86c8` | inland water (river widths are exact) |
| glacier | `#a6dcee` | glacier ice |
| greenwood / crown / hollow / rime / ash | `#78ac4c` / `#c4a060` / `#7c8450` / `#e6eaf0` / `#5c5450` | the region's open ground |
| rock, snow | `#8a8890`, `#ffffff` | steep faces (cliffs, plateau steps, gorges, mountains); snow on high steep ground |
| broadleaf / pine / taiga / willow / carr / dead | dark greens / browns | forest (dense enough for a wood) |
| march | `#b4282a` | the campaign's road (the level markers sit on it: keep it clear and readable) |
| road / lane / track / street / causeway / quay | yellows and tans | side ways |
| bridge | `#ff7a1e` | bridges (orange bars over water) |
| place (pink tint) | `#d23cc0` mixed in | ground claimed by a town, seat, fort, stead or wall |

Thin dark lines across fields are hedgerows; thin grey-violet lines are skylines where the ground steps up.

## How the art comes back into the game

1. Return each painted tile at the SAME size and rect as its guide (512 px at z4). Nothing may be shifted or scaled.
2. The game lays the tiles on the map grid; level markers, ribbons, stars and the march line are drawn on top from
   the layout's coordinates, so they land on the painted road only if the road stays where the guide has it.
3. Checks before it goes in: the march and every stop's spot still on painted road (the guide's red line), water where
   the guide has water, no seam where tiles meet.
4. The pyramid (2 and 1 px a unit) is made by downscaling the z4 art, then the tiles go in `public/map/`; the moving
   bits (water flow, smoke, boats) stay a separate small layer drawn live.

## Seams: paint with overlap

PixelLab's inpaint (`/inpaint-v3`, 512 x 512 with a mask: white = paint, black = keep) fits this grid. Suggested
order: paint tiles row by row; for each new tile, paste the already-painted strip of its west and north neighbours
(e.g. 64 px) into the input and mask it black, so the new tile continues their edges. Text: the region's style lines
below plus "follow the colour guide exactly".

## The style to ask for (from `art/briefs/worldmap-style-bible.md`; its REVIEW CORRECTIONS override)

- **One artist's hand** across all four regions: one palette logic, one line, one light. The owner's words: "Detailed,
  but not so much so that it wont run on a phone."
- **Camera:** high top-down with a slight oblique lift (mountains and buildings stand up toward the top; we see south
  faces). Not isometric.
- **Light:** one sun from the upper left (north-west). Flat tops lit, sunward faces bright, south faces mid, away
  faces dark. Cast shadows go down-right, short, one shadow colour (plum `#2a1c2c` at about 40%).
- **Line:** a one-pixel TINTED outline (never pure black): ink `#241a26` (Rimewater `#1a1626`), stronger on the
  shaded side.
- **Shading:** flat stepped tones (a few steps per material), dithering only sparingly; no airbrushed gradients,
  no soft blobs. Texture finer than 2 px reads as mush at the smaller zoom levels: keep detail chunky.
- **Regions:**
  - *Greenwood* (west): summer, lush green meadow and broadleaf forest, hedged fields kept close in value to the
    meadow (no bright "sticker" fields), thatched villages, red-cone towers.
  - *Crownlands* (centre, on a plateau): autumn (gold larch, russet beech, olive oak, dark pine), tan grassland,
    the plateau edge as rock STEPS, stone towns, Kingshold ringed by the Aldwater, blue-cone gates.
  - *Rimewater* (north-east): snow country, spruce taiga, fjords as winding troughs, glaciers, turf longhouses. Rock
    lighter and less of it than the current paint, hue violet-grey, not maroon; no dark rim on every shore.
  - *Hollowfen* (south): grey-olive fen, alder and willow carr, dead wood, black pools, reed thatch, dark slate roofs;
    less saturated than the Crownlands, never darker in big airbrushed patches.
  - *Ashcrown* (the island, north-west): volcanic, as it is ("dont worry about the volcano anymore").
- **Sea:** one sea for the whole map, pale teal shallows to deep blue (`#d8e6e2 #8cbab0 #5e9894 #2c6274 #1a3c56`),
  colder shallows by the Rimewater, silty by the fen.
- **Keep readable:** the march road (the levels sit on it), the 60 stops' spots clear of buildings and trees,
  rivers as continuous lines from source to mouth.

Approved designs to match, not redesign (see the full-paint brief's KEEP list): the continent's shape, the plateau as
steps, Kingshold, the Throne of Dust, the Marshal's Wall and the Kingsgate wall, Wightwood. The current paint,
`art/briefs/ref/worldmap-handoff/continent-noon-2px.png`, is the best reference for what each place looks like.

## First try (2026-12-20): Greenwood tile z4 2_6

`art/briefs/ref/worldmap-pixellab-try/` (sheet: guide | current paint / PixelLab from text | PixelLab matching the current
paint). Tool: `/v2/edit-images-v2` (Pro) at 512 x 512, the guide as the image to edit; `scripts/pixellab-edit-tile.py text|ref`
(run from a folder holding guide.png and painted.png). Both kept the layout: road, river, bridge, ponds, forest edge, villages
on the pink patches. Cost: 25 generations a tile (113 tiles at z4 ~2,800; the 36 z2 tiles were not priced).
Found: the guides miss settle.js's villages and fields (they are not claims), so PixelLab puts houses only where the guide has
pink. Not tested: seams between two neighbouring tiles.

## Seam test (2026-12-20): 2_6 -> 3_6, the text look (the owner's pick)

`seam_2_6-3_6_alone-vs-overlap.png`: left, 3_6 painted on its own (darker, other trees, a hard seam); right, 3_6 painted from
an input whose left 96 px are 2_6's finished right edge and the rest 3_6's guide (`3_6_overlap-input.png`), with "the left
strip is already finished art: continue it seamlessly": no visible seam. PixelLab kept that strip nearly as given (mean change
3.3 / 255). So the run paints tiles in order with the finished neighbours' strips in the input (west, and north for later rows),
keeps only the new part and cuts at the strip's edge. `scripts/pixellab-edit-tile.py file:<input.png>:<name>`.
Cost with overlap: each call adds 416 new px a side (96 overlap), so about 160 calls at z4 (~4,000 generations, more than
the balance) or about 40 at z2 (~1,000); a 48-px overlap at z4 is about 130 calls (~3,250).

## The whole map at half detail (2026-12-20, the owner's go)

`art/briefs/ref/worldmap-pixellab-z2/`: `map_z2_filled.png` (3040 x 2860, 2 px a unit, the same grid as the guides and the
old paint), `map_z2_small.png` (half size), `map_z2.png` (PixelLab's windows only, transparent where nothing was asked),
`raw/` (each window as returned), `run.log`, `stops_check.png`. Run: `scripts/pixellab-run.py z=2` over
`art/briefs/ref/worldmap-guide/windows_z2/` (48 of 56 windows have land; 18 waves of c + 2r, 4 at once; ~20 min; 1,200
generations; resumable). The guides first gained the settlements' villages (pink) and fields (pale green) through
`kit/settle.js` `settleGuide`; `tiles_z2/` and `tiles_z4/` were made BEFORE that (re-run worldmap-guide.cjs to refresh them).
After the run: the 8 open-sea windows and all open sea more than ~28 px from the shelf are filled with a tiled patch of
PixelLab's own deep water (the windows' sea tones differed a little: visible rectangles); one stand of pink-blossom trees in
the Glacier Foot town (the guide's pink taken literally) recoloured to spruce.
Result: one hand across all four regions, no seams on land, Kingshold and the coasts very good.
Weak, for the next run:
- **Stops:** about half of the 60 stops sit on painted road or street; the rest have a house, wall or courtyard under them
  (a stop's town is a pink patch, and nothing says the spot stays clear). Fix in the guide: a clear road-coloured disc at each
  stop and a thicker march.
- **The march:** kept through the towns as streets, but in places drifted or dropped (e.g. west and south of Kingshold);
  the guide's march is only 3 px wide at z2.
- Faint lines in the shelf glow offshore east of the Rimewater and the fen (window edges in shallow water).

## Next time (the owner, 2026-12-21: "thats fine for now. Ill come back later and we can iron it out")
- Iron out the weak spots above (stops kept clear, the march, the shelf lines): no choice made yet between a whole repaint
  (~1,200 generations) and spot repairs on the bad stops.
- **A more expansive forest on the western edge** (the owner: "it would take space out of the ocean so no worries on
  remapping the route"): the Greenwood's west coast grows out into the sea as forest. This changes the approved layout
  (`concept/worldmap/layout-final.js`: the coast and a new wood), so after the edit run worldmap-check / -rivers / -downhill,
  re-make the guide windows for that edge and repaint only the windows it touches. Stops and the march stay where they are.
- **The west sketch** (2026-12-21, the owner: "sketch that out for me? based on our old claude generated map"): two layout
  variants, NOT the approved layout: `concept/worldmap/layout-west-a.js` (A, the Westwood: the coast 40-50 units out from Gull
  Head to Wolfrun Bay, a new wood over it) and `layout-west-b.js` (B: A plus a broad wooded shoulder filling the west half of
  Wolfrun Bay, the Wolfrun's mouth and Ravenscar's cliffs kept). Both pass worldmap-check (no new warnings). Rendered by the
  old painter: `worldmap-bake.html?layout=<name>` / `worldmap-bake.cjs layout=<name>`; shots in
  `art/briefs/ref/worldmap-west-sketch/` (sheet: Today | A | B, map x 0-520, y 400-1120 at 2 px). Awaiting the owner's pick;
  then fold the pick into layout-final.js, re-make the guide windows there and repaint only those windows in PixelLab.
- **Draw-on page** (2026-12-21, the owner: "gimme a way to draw please"): private Artifact "World map: the western forest"
  (slug 853c28e2-378c-4923-99aa-648752bb296d, https://claude.ai/artifact/HTExgFrK1gsVrDxLoaCeGC), prefix `w1_`: Today / A / B of
  the west edge (rect 0,400,520,1120) and the whole map old and PixelLab (rect 0,0,1520,1430). Built by the draw-review skill from
  `scripts/worldmap-west-draw-page.json` (base `art/briefs/ref`); its `pics.json` is `scripts/worldmap-west-draw-pics.json`.
  Read drawings back with the skill's step 4 (db_list collection `drawings`).
- **Sketch C, the owner's drawing** (2026-12-21: a red coast line from Hart Head to Ravenscar's headland, the bay scribbled
  in, "fill that whole area with dark forest"): `concept/worldmap/layout-west-c.js`. Wolfrun Bay is land; one wood of the new
  kind `dark` (mapgen/kit/woods.js: old oak and yew in the Greenwood; guide colour #143a1c) covers it; the Wolfrun runs on
  west to the new shore. Ravenscar is a coast board, so its stop moved to the north shore (322, 368): the march now runs
  kingstones -> ravenscar 198 and doubles back (123 degrees) to blackbriar (worldmap-check warns; FAIL 0). Rivers 0 bad,
  downhill 0 climbing (`worldmap-downhill.mjs` now takes `opt=`). Pictures `art/briefs/ref/worldmap-west-sketch/c_z2.png`,
  `today_vs_c.png`.
- **The owner's second drawing** (2026-12-21, on the whole map: "Ravenscar i think is fine there"; red = fill with the dark
  forest, yellow dots = "slowly fade from the dark green to the more varied green forest style"): layout field
  `darkwood { inner, fade }` (layout-west-c.js), read by mapgen/kit/woods.js `darkField`: trees inside `inner` are dark
  (old oak / yew / a little oak, `DARK_SP`), fading by chance to the usual species out to the `fade` line, no glades inside;
  one broadleaf wood out to the yellow line, its west side far out at sea so it is dense to the shore. The guide page's
  `woodGuide` reports kind "dark" where the field is 0.5+. Pictures `c2_full_marked.png`, `c2_west_z2.png`.

