# The world map: the style bible (Phase A of the full paint, 2026-12-15)

Read with `art/briefs/worldmap-full-paint.md` (the owner's words, the KEEP list, the rules) and `mapgen/kit/README.md`.
This file is the law for Phases B-E: ONE palette logic, ONE line, ONE light, ONE recipe per THING. Where this file and
an older brief disagree on how a thing is DRAWN, this file wins; where it would move or redesign something on the
KEEP list, the KEEP list wins and the change is only a recolour / polish.

How it was made: every file under `mapgen/` read or grepped for its own ramps, inks, sun, shadow and lift constants;
ten windows baked at 4 px on a private server (`.shots/map/fpA_*.png`, list at the end) plus the continent at 2 px
(`.shots/map/continent_noon_z2.png`), each looked at. Line numbers are as of branch `claude/blissful-hypatia-j11s2o`
today.

---------------------------------------------------------------------------------------------------------------------

## 0. The diagnosis in one paragraph

Four regions are painted in four TECHNIQUES, not four palettes: the Greenwood in small stepped pixel texture (the
reference), the Crownlands in the same technique but plain, the Rimewater in large flat vector shapes with noise-blob
rock, the Hollowfen in big soft fbm zones that read as airbrush from far up. On top of that their value / saturation
keys differ (measured on the continent at 2 px, 120 px patches, HSL): Greenwood L 39-40 % S 40-46 %, Crownlands L 32-37 %
S 27-33 %, Hollowfen L 27-28 % S 23-29 %, Rimewater snow L 60 % / rock-heavy patch L 28 %. The built things are drawn by
~25 sprite makers with their own ramps: **1396 distinct hex colours** in `mapgen/` (top: greenwood-seats 162,
crown-kingshold 153, sites 149, settle 143). The sprite STAGE is already shared (one ink edge, one cast shadow:
`world.js` 947-990), which is the lever: most of the "one artist" work is choosing ONE ramp per material, ONE
constructor per kind of thing, and making the ground techniques agree.

---------------------------------------------------------------------------------------------------------------------

## (a) The duplicate table

### Ink (the outline colour)
| Where | Ink | Weight |
|---|---|---|
| `kit/core.js:31` `INK` (crown, greenwood, hollow skins; woods; roads; ground lines) | `#241a26` | `tint` default 0.45 |
| `regions/rime.js:233` skin ink, `kit/sites.js:80` STY.rime.ink, `places/rime-jarlshall.js:148` INKR | `#1a1626` | |
| `places/rime-jarlshall.js:237` (`s.ink` on one sprite) | `#20283e` | |
| `places/rime-steads.js:38` INKR | `#2a2440` | |
| `places/rime-glacierfoot.js:45` INKR | `#20182a` | |
| `regions/ashcrown.js:8` | `#18141a` | |
| `world.js:959` sprite stage: EVERY sprite is inked with `REGIONS[RID.crown].ink` unless the sprite sets `s.ink` | `#241a26` | 0.62 low / away edge, 0.28 near edge (`world.js:982`) |
| `world.js:1362` ground lines (water edge etc.) | region ink | 0.42 / 0.25 |
| `world.js:1281`, stepRock top edge | region ink | 0.45 |
| `kit/woods.js:422` canopy line AND canopy cast shadow (`:437`) | `INK` | shadow 0.36 |
| Near-black fills used as lines / holes: `kit/sites.js:90` DARK `#1c1618` HOLE `#141014`; `places/crown-marshal.js:37` DARK `#1c1618` HOLE `#141014` WIN `#1a1a24`; `places/hollow-throne.js:68` IN `#0e0c0e`.. and `:69` BANNER `#110e13` | | |

### Light (which side is lit, how lit)
All sprite makers read `sunLeft(sun)` (`kit/stamp.js:31`, true at noon / afternoon / late / golden) or an identical local
copy (`places/greenwood-seats.js:65` `LW`, `places/greenwood-warrens.js:278` `LW`, `:214` `LX`). Face light is computed
three ways:
| Way | Where |
|---|---|
| Lambert `0.35 + 0.65 * n.L` (the right one) | `kit/stamp.js:32` `litK`, `kit/settle.js:808` `lit` (same formula), `kit/woods.js:440` canopy (`lt`, its own scale), Kingshold `model()` (`places/crown-kingshold.js:883`, per-primitive normals) |
| Hard-coded halves: sunward half one fixed tone, far half another | `places/hollow-wightwood.js:372-412` `houseSprite` (`litL`: whole left/right half of a roof), `kit/settle.js:867` `smallTree` (`*-0.5`, `*0.4`), `places/crown-kingshold.js:613` `treeSprite` (`*0.22`, `*0.18`), most sprite makers in places/ |
| Ground: `S.light` (world normal . L) + `S.shade` (cast) | `world.js:686-696, 844`; terrain shade drops the tone 0.32 (`world.js:1126`) |
Conflict that shows: a hipped roof in `settle.houseSprite` (`kit/settle.js:827-829`) is lit on its NORTH slope (top half
bright, south slope darker); `hollow-wightwood.js` `houseSprite` lights the top row brightest and splits the slope
LEFT/RIGHT by the sun. Two roofs, same street, opposite reading.

### Cast shadow (three languages)
| What | Colour | Direction / length |
|---|---|---|
| Sprites (`world.js:946, 960-971`) | `sun.shade` (noon `[42,28,44]`) at alpha `min(0.55, a + 0.12)` = 0.42 at noon | away from the sun, `SH_K` 0.55 px per px of height, y halved; per-item `shadow` 0..1 (hollow-seats sets 26 custom strengths) |
| Woods canopy (`kit/woods.js:428-438`) | `tint(ground, 0.36, INK)`: an INK-coloured shadow | 3 samples toward the sun, `slope >= 0.35` |
| Terrain (`world.js:844`, `:1126`) | not a colour: the ramp tone drops 0.32 | `shadowSweep` (`kit/core.js:197`) |

### Stone and masonry
| Painter | Ramp | Notes |
|---|---|---|
| `places/crown-masonry.js:21` `STONE` (curtain / drumInto / drum / gatehouse; used by marshal, kingsgate, kingshold rings, ironmouth, barrowfields) | `#3e3834 #5a524a #7a7064 #998e7e #b6aa96 #d0c6b0 #e4dccc` (7) | THE REFERENCE. Coursing `faceTone` `:36`, batter, slits, streaks, moss, depth-tested drums |
| `places/greenwood-barrowfields.js:481` `RSTONE` | crown-masonry STONE mixed to `[70,76,58]` at 0.22 | the approved regional derivation |
| `kit/sites.js:66/71/76/81` STY.*.stone (tower / drum / keep / gate / ruin / wallRun at every outpost) | greenwood `#5e5758..#d6ccbc` (6), crown `#5a524a..#e8dfcc` (6), rime `#2b2735..#b0a4a6` (6), hollow `#262422..#9a9586` (6) | own simple faces, no coursing |
| `kit/settle.js:83-84` LIME / STONE (house walls) | LIME `#5a524a..#d8ceb8`; STONE `#3c3a40..#b2aba0` (cool grey) | |
| `places/crown-kingshold.js:114` STONE | `#3c3a40..#b2aba0` (= settle STONE) | houses; walls use crown-masonry |
| `places/crown-ironmouth.js:66` STONE, `:73` DARKST | `#5a524a..#e8dfcc` (= STY.crown), `#2e2c30..#86817f` | |
| `places/crown-stops.js:29` | `#5a524a..#d8ceb8` (= settle LIME) | |
| `places/greenwood-seats.js:40`, `greenwood-warrens.js:33`, `greenwood-barrowfields.js:48` | `#5e5758..#d6ccbc` (= STY.greenwood) | |
| `places/rime-jarlshall.js:146` | `#3a3644 #5a5464 #7c7686 #a29cac #c4c0cc` | a 5th rime stone |
| `places/rime-glacierfoot.js:39` ROCK used as stone | `#2b2735..#b0a4a6` (= rime skin rock) | |
| `places/hollow-wightwood.js:33` | `#1d1a18..#7a6f5b` (7) | |
| `places/hollow-throne.js:66` | `#141213..#6c6257` (9, the darkest stone on the map) | own `towerPrims/gatePrims/keepPrims/hallPrims` (`:194-247`), a THIRD solid modeller |
| `regions/hollow.js:204-205` DARK, STONE_H | `#1e1a18..`, `#262426..#625a50` | sunk roofs |
| `kit/roads.js:40` STONE_DEF (bridges) | `#3a3638..#c0b8a6` | |

### Roofs
| Material | Ramps in use (start colour) |
|---|---|
| Thatch | `kit/settle.js:78` `#3e2e1c`; `kit/sites.js:67` STY.greenwood.roof `#5a4425` = `places/greenwood-seats.js:36` `#5a4425`; `places/hollow-seats.js:40` `#2e2618` (= settle REEDT); `places/hollow-wightwood.js:37` `#241d14` |
| Slate | `kit/settle.js:80` `#22242e` = `crown-kingshold.js:112` = `crown-ironmouth.js:69` = STY.crown.roof; `greenwood-seats.js:38` `#33344a`; `hollow-seats.js:41` `#1e2024`; `hollow-wightwood.js:35` `#1e2024` (other steps); STY.hollow.roof `#2a2c30` |
| Blue cones | `crown-masonry.js:22` ROOFB = `crown-ironmouth.js:80` ROOF; STY.crown.cone `#28324a..` (5 of the same) |
| Red cones | STY.greenwood.cone `#57241e..`; Kingshold's castle cones (red, beside blue gate cones in the same city: see `fpA_kingshold`) |
| Turf | `kit/settle.js:81` `#33381f`; STY.rime.roof `#2e3424`; rime place files their own |
| Tile | `kit/settle.js:79` `#3a1c18` |

### Timber
`kit/settle.js:85` = `crown-kingshold.js:115` `#3a2a20..#c0a888`; `kit/sites.js:66` = `greenwood-seats.js:41` = warrens `:31`
= barrowfields `:49` `#3a291b..`; `rime-jarlshall.js:143` = `rime-glacierfoot.js:36` = STY.rime `#3a2619..`; STY.hollow
`#1e1a16..`; `crown-masonry.js:27` TIMB `#2a1c14..`; `kit/roads.js:38` WOOD `#3a2a1e..`; wightwood TIMB.

### Buildings (constructors)
| Constructor | Where | Callers |
|---|---|---|
| `houseSprite(o, sun)` (box + hip / gable roof, tower kinds, snow, stilts, frame) | `kit/settle.js:812` | settle, kingshold x3, ironmouth, marshal, crown-stops x5, barrowfields, greenwood-seats (`house` `:590`), hollow-seats x4, wightwood? (no: its own) |
| `model(prims, sun, feet, group)` solid modeller with normals: `roof` `:852`, `pyramid`, `cone`, boxes | `places/crown-kingshold.js:847-948` | cathedral, castle, guildhall, gates, stables, barns (Kingshold only) |
| `towerPrims/gatePrims/keepPrims/hallPrims` (a second solid modeller) | `places/hollow-throne.js:194-247` | the Throne |
| own `houseSprite(seed, st, gable, lw)` | `places/hollow-wightwood.js:372` | Wightwood (opposite roof lighting, see Light) |
| `houseS` `:398`, `keepS` `:332`, `towerS` `:260`, `gateS` `:296` | `places/greenwood-barrowfields.js` | burgh (boxy burnt houses) |
| `house` `:363`, `seaKeep` `:283`, `customsTower` `:349` | `places/crown-marshal.js` | |
| `longhouse` x3 | `rime-steads.js:51`, `rime-glacierfoot.js:195`, `rime-jarlshall.js:153` (`hallSprite`) | the same building drawn three ways |
| `hallSprite` `:279`, `burrowSprite`, `denSprite`... | `places/greenwood-warrens.js` | boxy burrows |
| `tower/keep/gate/ruin/drum/towerTimber` | `kit/sites.js:535-916` | outposts, ruins, wallRun |

### Trees
| Painter | Where |
|---|---|
| Canopy LAYER (ground-level crowns, species table `SP`, lit from the canopy's own gradient, INK line, INK-tint shadow) | `kit/woods.js:49-75` (species), `:357-490` (layer) |
| `smallTree(ramp, sun, seed, tier)` (a 3x5 / 5x7 disc) | `kit/settle.js:867` (orchards, village trees; ramps OAKC / AUTC `:88-89`) |
| `treeSprite(ramp, seed, sun)` (a 5x7 disc, different factors) | `places/crown-kingshold.js:613` |
| `bigOak`, `yew`, `bush` | `places/greenwood-seats.js:509, 532, 655` |
| `deadSprite`, `boleSprite`, `stubSprite`, `darkSprite` | `places/hollow-wightwood.js:413-460` |
| `deadTree` | `places/hollow-throne.js:276` (laid on an even grid: the "dead-tree field" east of the castle reads as a regular rectangle of marks in `fpA_throne`) |
| `stumpSprite`, `logsSprite` | `places/greenwood-warrens.js:457-458` |
| region scatter / sprites | `regions/hollow.js` (snags), `regions/greenwood.js:238` folds |

### Rock and cliffs
| Painter | Ramp | Where |
|---|---|---|
| Ground rock by slope / height | region skin `rock` / `scree` | `world.js:1139-1205` |
| `stepRock` (plateau risers: crag courses, ledges, scree fans, gullies, turf lip, INK top edge) | `REGIONS[crown].rock/scree` | `world.js:1056-1106`, called `:1275` |
| `crown:steps` layer REPAINTS the same risers afterwards | crown rock | `regions/crown.js:113` (two painters, one thing) |
| `crown:cliff` sea cliffs (strata, slumps, wet foot) | crown rock | `regions/crown.js:203` |
| Rime: cliffs, snow on ledges, outcrops, the Greywall corner | rime rock `#2b2735..#978a8e` | `regions/rime.js:52-140`, plus `world.js:1185-1197` |
| Massif ranges (heights only; colour via the ground) | - | `kit/relief.js` `massif` |
| The Throne's crag | CRAG `#2f2b27..#b6ad9b` (8) | `places/hollow-throne.js:75, 389-420` |
| Kingshold's castle rock | ROCKC `#211c24..#766a66` | `places/crown-kingshold.js:118, 138` |
| Prop rocks, the patch's rock rule | `loaf()` | `places/greenwood-seats.js:540-575`, `crag` `:577` |
| Region rock ramps | greenwood `#342f30..#cdc4b0` (7), crown `#2c2830..#9e9282` (5), rime `#2b2735..#978a8e` (5), hollow `#3a3836..#b0aa98` (6) | skins |

### Water
| What | Where | Difference |
|---|---|---|
| Sea colour | each skin's `sea` (5 bands): greenwood `#e6f5ec #8fd4c4 #4daeae #2d7d99 #1f4a6c`, crown `#d8e6e2 #8cbab0 #5e9894 #2c6274 #1a3c56`, rime `#eef5fb #5690a8 #24506f #1b3a58 #142a43`, hollow `#8e9a84 #5a7a70 #3a5c5e #28444c #1a2e36` | `kit/water.js:572` `seaCol` BLENDS them by the region weight field `W.seaW`, so the shelf is bright turquoise off the Greenwood and grey-olive off the fen (continent shot) |
| Rivers / lakes | `river5` / `lake5` per skin (`kit/water.js` `waterRamp`) | rivers are the reference: keep |
| Glacier ice | `rime.js:249` ICE = `rime-glacierfoot.js:44` ICE | `world.js:1184-1185`: crevasse bands are iso-lines of the glacier distance `(glac*0.42 + n1*0.6) % 1 < 0.13`: evenly spaced straight stripes (`fpA_rimeint`, `fpA_glacier`) |
| Surf / coast kinds | `kit/relief.js:202-221` COAST | per region defaults; flats on the fen paint with `flats` (`hollow.js:37`) = pale buff: the "fen shores as sand" |
| Floes | `regions/rime.js:184-220`, `rime-glacierfoot.js:43` FLOE | crazed white polygons (`fpA_snowcoast`) |

### Ground per region
| Region | Base ramps | Technique |
|---|---|---|
| Greenwood | `regions/greenwood.js:282-298` MEAD3 / LUSH / WETM / REED | stepped `pick` tones with 2-px ordered seams, small texture: the reference |
| Crownlands | `regions/crown.js:269-294` tawny base, olive alt, `fields` (6 crops), `hedge` | same technique, little mid texture; `crown:litter` only |
| Rimewater | `regions/rime.js:20, 234-254` SNOW, lee, tundra, fell | LARGE FLAT SHAPES (lee by aspect + fbm), rock from `ridged`/`fbm` blobs (`:67-79`) |
| Hollowfen | `regions/hollow.js:18-26` WATER, GOLD, BED, MOSS, MEAD, HEATH, RUST, MUD | broad `zone()` fbm at 160 x 70 units (`:57-60`), `patch()` fbm at 34 x 22 (`:62-65`): huge soft-edged blobs |
| Downs / plateau option c | `world.js:999` DOWNS, HEATH, CHALK | a third ramp set inside world.js |

### Fields
| Painter | Where |
|---|---|
| Plots, crofts, boundaries for every region | `kit/settle.js:704-790` `fieldsLayer`, crops `CROPS` `:91-96` (greenwood HAY / WHEAT / BARLEY / GRAZE / FALLOW; crown from skin `fields`; rime INFIELD; hollow SEDGE / REEDHAY / PEAT) |
| Hedges (Crownlands only) | `regions/crown.js:247` `hedgeLayer` |
| Kingshold's ward strips | `places/crown-kingshold.js` ward layer |
| Downs' sheepfolds | `regions/greenwood.js:238` |

### Roads
One painter (`kit/roads.js:371` `surface`), region surfaces (crown setts, hollow cobble, rime packed snow, dirt
elsewhere), lanes from `LANE` `:44`. Ruts: `:395-402` (`rut` 1.05/px wide at 0.3 hw: they read as edges, the owner's
open ask). Roads are the most unified thing on the map: keep, thin the ruts.

### Small helpers copied per file
`rp` (ramp by nearest tone) is defined 11 times (`crown-kingsgate:33`, `barrowfields:257`, `hollow-seats:55`,
`marshal:38`, `kingshold:123`, `crown-masonry:31`, `greenwood-seats:63`, `crown-stops:32`, `ironmouth:81`, `settle:809`,
`sites:99`; `rime.js:32` `step`). Sprite mirroring 4 times (`stamp.flip`, `ironmouth:125 mirror`, `hollow-seats:674/689`,
`kingshold:604 darken` + `regions/hollow.js:230 dirty`).

---------------------------------------------------------------------------------------------------------------------

## (b) ONE recipe per THING, and its reference

| THING | The reference in the repo | The recipe (all of it, everywhere) |
|---|---|---|
| **Stone / masonry** | `places/crown-masonry.js` (`faceTone :36`, `curtain :67`, `drum :524`, `gatehouse :625`); the Barrowfields ruin (`RSTONE :481`) for ruin and regional tint | Courses 2 px tall at 4 px a unit, blocks ~0.8 units staggered half a block, three close block values, joints one step darker (only from 8 px), a battered plinth, a string course on towers, slits, rain streaks from the top, moss / wet low down. Lit top (walk, deck) = the two lightest steps; sunward face mid-upper; south face mid; away face two steps down; openings `HOLE`. Ruins = the same courses slumped, merlons dropped, rubble, ivy. Recoloured per region by ONE derivation from the master ramp (section d), never a new hand-made ramp. |
| **Houses and roofs** | `kit/settle.js:812` `houseSprite` for anything <= 12 px wide (it already has the callers); `places/crown-kingshold.js:883` `model()` for anything bigger (halls, churches, keeps, castles, longhouses) | Roof planes lit by Lambert on their TRUE normals (`litK`/`model`), never by halves; eave shadow one step darker under the eave; ridge one px a step lighter; a door one px `DOOR`, windows in a rhythm (every 2-3 px), a chimney on the cold side; regional materials from section d only. A longhouse is `model()` boxes + a turf roof, ONE maker for steads, Glacier Foot and Jarlshall. |
| **Timber** | `kit/settle.js:85` TIMBER | one ramp; Hollow darker by derivation; palisades = posts every 2 px, lit tips, a dark gap line |
| **Trees** | `kit/woods.js` species `SP :49-75` and the canopy light `:440` | Every tree, layer or sprite, takes its colours from `SP` and its light from the canopy rule (lit from the crown's own gradient, a rim on the sunward edge, INK-tinted line on the lower / away edges). A sprite tree is the same crown rasterised into a sprite (lobes, not a disc). Species by region (Greenwood summer oak / beech / alder / willow / yew; Crownlands autumn larch / russet beech / olive oak / pine; Rime spruce with snow on lit tiers; fen alder / willow / birch, dead snags grey). Woods have ragged edges, glades, rides, edge thinning; no single tree in open meadow; nothing on an even grid. |
| **Rock and cliffs** | `world.js:1056` `stepRock` (the field-driven ledge painter: courses, ledges, cracks, scree fans, gullies, turf lip); `greenwood-seats.js:540` `loaf` for loose rocks | Stacked ledges: lit top, mid south face, shaded east shoulder (at noon; follows the sun), scree fans under gullies, a turf / snow lip; ledges wander (never a straight course longer than ~6 units), height varies along the face, faces broken by slumps every 6-10 units; NO light line on the lip (the lip reads by the dark face below); NO flat dark slab; no speckle finer than 2 px at 4 px. One function, fed a signed distance + half-width field, used by the plateau, the sea cliffs, the Rime coast faces, the gorge, the Throne's crag, Kingshold's rock, Kestrel's rock. |
| **Water edge** | `kit/water.js` rivers and the Greenwood mere's bank line (pale inner band, 1-px tinted line, wet edge on the shaded bank) | Lakes: shaped by the land (bays, a long axis down the valley, an outflow lip), reed / beach in ARCS not rings (`water.js:553` already says so: make the pond rims obey it); no 1-px pale ring all round; sea shelf width by coast kind only. |
| **Road** | `kit/roads.js` `surface` | Flat, its own colour and texture, dithered verge; ruts: one px, only where `vn > 0.55` (half today's), tone `at(2)` minus 1 step, never at 2 px. |
| **Field** | `regions/crown.js:247` hedges + `kit/settle.js` strip plots (the Kingshold ward strips are the approved shape) | Fields only in parishes round a settlement or lane: a block of >= 3 plots sharing boundaries; boundary = hedge / drystone / dyke by region, never a dark ink line onto open meadow; crop values within ~0.1 L of the region's meadow so a field never pops as a sticker; minimum ~56 x 40 art px. |
| **Snow** | `regions/rime.js` wind drifts at small scale (`:84-120`), not its patches | Snow is the ground: stepped tones like the Greenwood meadow (small sastrugi texture at px >= 4, blue-violet lee from ASPECT at broad scale), rock only where terrain says (slope, crest, north-facing steep), snow on rock by flatness (ledges, tops), never by fbm blobs. |
| **Fen** | the Hollowfen patch (`concept/worldmap/style-hollow-r2.js`) and `regions/hollow.js` reed belts along water (good) | Broad zones from terrain (wetness, height, distance to water and sea), stepped tones with the 2-px seam at the Greenwood meadow's texture density; pools in clusters with a pale FAR edge and a broken fringe; no soft-edged blobs. |

---------------------------------------------------------------------------------------------------------------------

## (c) The three rules: ink, light, shadow

### The ink rule
- One-pixel tinted line (`tint(c, k, ink)`), never pure black. Ink colour = the REGION's ink at the thing's foot:
  - Greenwood, Crownlands, Hollowfen: `#241a26` (`INK`)
  - Rimewater: `#1a1626`
  - Ashcrown: `#18141a` (untouched)
- Weights: sprite edge 0.62 on the low / away-from-sun edge, 0.28 on the near / sunward edge (`world.js:982`, keep);
  ground lines 0.45; a line on a dark face (cliff, fjord) 0.25 (the dark face carries it).
- Change: `world.js:959` should take `REGIONS[W.regionAt(it.x, it.y)].ink` per item (lead's file), and every place
  file's own INKR (`rime-steads:38`, `rime-glacierfoot:45`, `rime-jarlshall:148, 237`) goes.
- Openings (doors, windows, holes, gate arches) may use `HOLE #141014` / `DARK #1c1618`: these are FILLS, never lines.
  Nothing else below L 8 %.

### The light rule
- One sun vector per sun: `sunOf(id).L` (`kit/core.js:183`), from `src/data/sun.js` SUN_POS (noon `[-0.6,-0.62,0.5]`:
  light from the north-west; morning `[0.6,-0.62,0.5]` from the north-east; golden `[-0.92,-0.26,0.3]`).
- Every face's light = `litK`-style Lambert `0.35 + 0.65 * (n . L) / |n|` on the face's TRUE normal (stamp.js `litK`,
  settle `lit`, Kingshold `model` already do). Hard-coded halves (`litL(x)`) are not allowed in new code.
- Shared tone targets (t on a ramp, 0..1), so every material reads alike at one sun: flat top / walk / deck lit 0.85-1;
  sunward wall 0.65-0.75; south (camera) face 0.45-0.55; away face 0.2-0.35; under an eave / in a ledge's shade 0.1-0.2;
  openings use HOLE. Ground: the meadow's `S.light` drives `t` with the same slope across regions (`0.5 + sunward * 1.6`
  as settle `:716`; ground layer as today).
- The hour's colour only through `grade` (`kit/core.js:206`), applied once per pixel by the stage / layer; no file
  pre-warms its colours.
- `sunLeft` decides mirrored sprites; never decide light from `sun.id` names.

### The shadow rule
- ONE shadow colour: `sun.shade` rgb (noon `[42,28,44]`, morning `[40,34,66]`, golden `[36,24,70]`) at alpha
  `min(0.55, sun.shade[3] + 0.12)` (noon 0.42, golden 0.54).
- Direction: away from the sun, `-sun.dir`; length `SH_K` 0.55 px per px of height / `max(0.35, sun.slope)`, the
  y component halved for the oblique camera (`world.js:962`). At noon that is ~0.6 px per px down-right.
- Woods: the canopy's cast shadow (`kit/woods.js:437`, today `tint(.., 0.36, INK)`) changes to the same shade colour and
  alpha. Terrain `S.shade` keeps its tone drop (it is shading, not a cast colour) but at most 0.25 so a shadowed meadow
  is never darker than a wood's cast shadow.
- Per-item `shadow` strengths: 1 for buildings, 0.8 trees, 0.5 small props, 0.3-0.4 boats on water, 0 smoke / flags.
  (`hollow-seats.js` sets 26 custom values: fold them into these five.)

---------------------------------------------------------------------------------------------------------------------

## (d) Palettes per region, as named ramps for `kit/core.js`

Add to `kit/core.js` a `PAL` table (frozen) and `pal(region, name)`. Every place / region / kit file reads materials only
from it. Ramps listed light-last. Where a ramp exists today it is named; DERIVED means computed in core.js from the
master by `derive(master, tintRgb, k, valueK)` so the coursing and the steps stay the same.

| Name | Master (source) | Greenwood | Crownlands | Rimewater | Hollowfen |
|---|---|---|---|---|---|
| `stone` | crown-masonry STONE (7) `#3e3834..#e4dccc` | DERIVED: mix `[70,76,58]` 0.22 (= Barrowfields RSTONE) | master | DERIVED: mix `[40,40,70]` 0.25, value x0.9 | DERIVED: mix `[34,36,30]` 0.45, value x0.6 (lands between Wightwood and the Throne; the Throne keeps ITS darker look by `value x0.45`) |
| `lime` (render) | settle LIME `#5a524a..#d8ceb8` | master | master | - | - |
| `timber` | settle TIMBER `#3a2a20..#c0a888` | master | master | master | STY.hollow.timber `#1e1a16..#62583e` |
| `thatch` | STY.greenwood.roof / greenwood-seats `#5a4425..#c09f5b` | master | settle THATCH `#3e2e1c..#b89652` (older, browner) | - | settle REEDT `#2e2618..#84703e` |
| `slate` | settle SLATE `#22242e..#7a8498` | greenwood-seats `#33344a..#8c94a6` (keep: approved patch) | master | - | DERIVED: master value x0.8 (replaces hollow-seats/wightwood `#1e2024..`) |
| `tile` | settle TILE `#3a1c18..#bc7450` | master | master | - | - |
| `cone` | crown-masonry ROOFB `#1c2234..#8aa2c4` | STY.greenwood.cone (red) `#57241e..#cb7656` | master (blue) | `turf` | `slate` |
| `turf` | settle TURF `#33381f..#848e50` | - | - | master (+ snow cap from `snow`) | - |
| `rock` | skin rocks | `#342f30..#cdc4b0` (7) | `#2c2830..#9e9282` (5) -> extend to 7 by derivation | `#2b2735..#978a8e` -> 7 | `#3a3836..#b0aa98` |
| `snow` | rime SNOW (6) `#5c6497..#f4f8fd` | - | - | master | - |
| `ice` | rime ICE `#4c6894..#eef9fd` | - | - | master | - |
| `sea` | ONE sea for the map: crown WATER `#d8e6e2 #8cbab0 #5e9894 #2c6274 #1a3c56` with the Greenwood's band 1 `#8fd4c4` as the shallow tone | band 1 as is | as is | band 1 `#7ab4c0` (colder), deep bands the same | band 1 mixed 0.25 toward `#8e9a84` (silt), deep the same |
| `river5` / `lake5` | per skin (keep: approved) | | | | |
| `road`, `lane` | per skin (keep) | | | | |
| `meadow` (ground.base/alt/wet) | skins | keep, saturation x0.9 | keep, + mid texture | see (f) | value +10 %, see (f) |
| `leaf` | `kit/woods.js` SP | oak/beech/alder/willow/yew | larch/larch2/rbeech/aoak/pine | spruce/fir | falder/fwillow/fwillowA/fbirch/dead |
| `crops` | settle CROPS | HAY/WHEAT/BARLEY/GRAZE/FALLOW with values pulled toward the meadow (f) | skin `fields` | INFIELD | SEDGE/REEDHAY/PEAT |
| `ink` | | `#241a26` | `#241a26` | `#1a1626` | `#241a26` |

Kingshold's castle has RED cones beside the city's BLUE gate cones (`fpA_kingshold`): the castle is on the KEEP list,
so this is a question for the lead (recommend: castle cones in `cone` blue, red kept only for the Greenwood), not an
artist's call.

---------------------------------------------------------------------------------------------------------------------

## (e) The kit consolidation plan for Phase B

New / changed kit files (each with one owner; a place keeps only its PLAN: positions, which pieces, its claims):

| File | Contents | Moves in | Proof |
|---|---|---|---|
| `kit/core.js` (+ `PAL`, `pal`, `derive`, `rp`) | the palettes of section d, the one `rp`, `INK_OF[region]` | the 11 `rp` copies, every ramp in sections (a) | a dump script of every `pal()` ramp as a swatch sheet |
| `kit/light.js` (new) | `faceLit(sun, n)` (Lambert), `tone(face)` targets, `SHADE(sun)` (colour + alpha), `SH_K`, `shadowStrength(kind)` | settle `lit`, stamp `litK` (re-export), the woods shadow colour | the four sun windows of one seat |
| `kit/masonry.js` (new; from `places/crown-masonry.js`) | `curtain`, `drumInto`, `drum`, `gatehouse`, `faceTone`, + `palette` / `ruin` args, + `tower`, `keep`, `gate`, `ruin` re-written on the same faces | crown-masonry (becomes a re-export shim until callers move), `kit/sites.js` tower/drum/keep/gate/ruin, wallRun's stone body | Kingsgate, Marshal's Wall, Barrowfields byte-identical at noon (they already use it); an outpost before / after |
| `kit/building.js` (new) | `house(o, sun)` = settle `houseSprite` (moved, roof by normals), `model()` (moved from Kingshold), `longhouse`, `hall`, `chapel`, `keep` built on `model` | settle houseSprite (settle re-exports), Kingshold `model/roof/pyramid/cone`, Wightwood houseSprite, Barrowfields houseS/keepS, marshal house, the three longhouses, warrens hallSprite/burrow, Throne prims | Kingshold byte-identical; Wightwood / a rime stead before / after |
| `kit/rock.js` (new) | `ledgeRock(field)` (stepRock generalised: signed distance + half-width in, colour out), `loaf()` props | `world.js` stepRock (lead moves it), `crown:steps` (deleted), `crown:cliff`, rime coast faces, Throne crag, Kingshold ROCKC, greenwood-seats loaf/crag | plateau window `fpA_steps`, Throne, a Rime coast |
| `kit/trees.js` (new) | the `SP` table (moved from woods.js), `treeSprite(species, size, seed, sun)` (lobed crown, canopy light), `snag`, `stump`, `bush` | settle smallTree, Kingshold treeSprite, greenwood-seats bigOak/yew/bush, Wightwood dead/bole/stub/dark, Throne deadTree, warrens stump/logs | an orchard and the Throne's dead field |

File ownership for Phase B (4 artists in parallel, no shared file; the lead owns `world.js`, `stamp.js`, `install.js`):
- **Artist P (palette + light):** `kit/core.js`, `kit/light.js`. Lands FIRST (a day's head start); the others import.
- **Artist M (masonry):** `kit/masonry.js`, `kit/sites.js`, `places/crown-masonry.js` (shim).
- **Artist B (buildings):** `kit/building.js`, `kit/settle.js`.
- **Artist N (nature):** `kit/rock.js`, `kit/trees.js`, `kit/woods.js`.
- The lead: `world.js` (ink per region at `:959`, stepRock -> rock.js, glacier bands `:1185`, shadow constants -> light.js),
  `stamp.js` (litK re-export).
Phase C (regions) then swaps callers: Greenwood artist (`regions/greenwood.js`, `places/greenwood-*.js`), Rimewater
(`regions/rime.js`, `places/rime-*.js`), Hollowfen (`regions/hollow.js`, `places/hollow-*.js`), Crownlands
(`regions/crown.js`, `places/crown-*.js` except crown-masonry). `kit/water.js` (one sea) and `kit/roads.js` (ruts) are the
lead's or a fifth artist's, small.

---------------------------------------------------------------------------------------------------------------------

## (f) Ground problems, per region, with concrete fixes

**Map-wide value / saturation key** (the loudest "four hands" at full-map size). Targets for mean land L / S (HSL, 120 px
patches at 2 px): Greenwood 40 / 45 -> 37 / 38; Crownlands 32-37 / 27-33 -> 36 / 32; Hollowfen 27 / 23-29 -> 32 / 28;
Rimewater snow keeps L ~60 but its rock-heavy patches 28 -> 38 (rock and fell lighter, fewer). Measure with the same
`convert -crop 120x120 ... -colorspace HSL -scale 1x1` after each region pass.

**Rimewater** (`fpA_rimeint`, `fpA_snowcoast`, `fpA_glacier`)
1. Camouflage rock: `regions/rime.js:67-79` takes rock from `knob = ridged(x/7)` > 0.9 and snow-on-rock from
   `sPatch = fbm(x/7 ...)`: round blobs of maroon rock with holes. Fix: rock only from slope (> rockSlope), crest
   (`ridged(x/6)` > 0.74 AND h > 13) and aspect (north-facing steep); drop the `knob` outcrops in snowfields (keep a
   FEW as `loaf` props); snow on rock where the face is FLAT (`nz` > 0.85) or on a ledge (rock.js), not by fbm.
2. Flat vector snow: the lee shapes are large flat areas with hard edges at every scale. Fix: snow in 4-5 stepped tones
   with the 2-px seam and a small sastrugi texture at px >= 4 (as the Greenwood meadow's grass), the lee from aspect at
   one broad scale only.
3. Glacier stripes: `world.js:1185` evenly spaced iso-bands. Fix: crevasse ARCS bowed down-flow, broken (vn along),
   denser where the glacier steepens or turns, a medial moraine along the flow, a dirty snout.
4. Faint pale circular outlines on the snow (`fpA_rimeint`, top-left third) and a regular CHECKER GRID east of the
   glacier near world (1170, 277): NOT DIAGNOSED (suspect `rime:ice` crack pattern on a small frozen lake, or a
   claim's yard): the Rimewater artist finds and removes them.
5. Floes as crazed white polygons (`rime.js:198-220`): softer, fewer, larger pans with a blue rim; no shattered-glass
   mosaic along whole coasts.
6. The water in `fpA_snowcoast` (window 1180-1340 x 400-520) shows a near-perfect ELLIPTICAL shore with a pale 1-px line:
   check whether it is a lake (then it breaks "no clean ovals") or the layout's coast (then the coast painter, not the
   layout, must break it with coves and rock).

**Greenwood** (`fpA_gwfields`, continent)
1. Fields as pale stickers: lone rectangles (a bright yellow wheat block alone in meadow), each with a dark edge all
   round. Fix in `kit/settle.js` `fieldsLayer` (`:704-790`) + the plan: plots only in blocks of >= 3 sharing edges round a
   village or lane; boundary a hedge (move `crown.js` `hedgeLayer` into settle with `pal(region,'leaf')`), and where a
   plot meets open meadow a one-step tone change with a dithered seam, no line; HAY / WHEAT / BARLEY values pulled to
   within ~0.1 L of MEAD3 (today WHEAT and HAY are 2 steps lighter).
2. Ponds as ovals with a full pale ring (top of `fpA_gwfields`): the source-lake work of note 1 in the full-paint brief,
   and reed / beach in arcs only.
3. Lone round trees with full-ring shadows dotted on open meadow: the lone-tree rule says no single tree in the open;
   copses and hedgerow trees only.
4. The Greenwood | Crownlands edge at the vale (`fpA_steps`, left): saturated green against tawny in one dithered seam.
   Fix: a 20-40-unit transition by TERRAIN (the vale floor green, the first step's face and top turning autumn), using
   the existing `blend` b (the Eldwood) logic in woods.js `regionOf` (`:329`) for the ground as well.

**Crownlands** (`fpA_steps`, `fpA_fencrown`, continent)
1. Plateau steps read as grey bands / pale ribbons: two painters (`world.js` stepRock, then `regions/crown.js:113`
   `crown:steps` over it), a blue-grey crown rock ramp, long even faces. Fix: ONE painter (rock.js), the crown `rock` ramp
   warmed (it is the coolest rock on the map: `#2c2830`), faces broken by turf slumps, height varying along the face, the
   dark under-lip shade carrying the edge.
2. Plain tawny turf: add the meadow technique's small texture (tufts, bracken, litter) at the Greenwood's density; the
   `crown:litter` layer is too sparse to read at 4 px.
3. Crown | fen border (`fpA_fencrown`): ochre blotches dithered onto fen green in square-ish clumps, and a soft lighter
   green blob at the left. Fix: the border by terrain (the step below the plateau and the wall's neck), the fen's broad
   zones not reaching across.
4. Round even woods: `regions/crown.js` glades help; with trees.js lobes and ragged edges they should read finished.

**Hollowfen** (`fpA_fen`, `fpA_throne`, continent)
1. One dark tone from far up, airbrushed: `regions/hollow.js:57-65` `zone()` (fbm 160 x 70) and `patch()` (34 x 22) make
   huge soft shapes; at 1-2 px they become soft blur. Fix: zones from terrain (wetness, height above the water, distance
   to sea / channel), the 2-px stepped seam, a fine texture (sedge tufts, pool stipple), mean value +10 %.
2. A gold reed ring round every pool (`fpA_fen`): break into arcs on the windward / shallow side only (same rule as lakes).
3. Fen shores paint as sand: the `flats` ramp (`hollow.js:37`, pale buff) is used by `water.js:812` for the tidal flats.
   Fix: grey-brown mud with creeks and a dark wet line at the waterline (keep `flats` only for the one shell bank).
4. The Throne's dust (`places/hollow-throne.js:74` DUST): a soft airbrushed grey patch with a fuzzy edge. Fix: stepped
   dust tones with a ragged, terrain-shaped edge (downwind of the castle, along the Dust Water); the dead-tree field east of
   the castle on an even grid (`deadTree` placement): scatter by world cells with density falloff.
5. Roads in the fen read as raised grey bars with dark lines both sides (causeways at every way?): check `kind` of the
   fen ways; only the real causeway gets edges.

**Sea / coast (all)**
1. `kit/water.js:572` `seaCol` blends four region sea ramps: turquoise off the Greenwood, grey-olive off the fen, navy off
   the snow. Fix: one sea (`pal('sea')`, section d), regions differ only in shelf width (coast kind) and a band-1 tint.
2. The halo (wide pale shelf) is widest on the Greenwood beach coast: keep by coast kind, but the same tones everywhere.

**Scale (seen at full map)**: small ruins and thin villages vanish; burrows and burnt houses boxy (Barrowfields is fine
at 4 px in `fpA_barrow`; the Warrens not baked here). Building.js should give every settlement a minimum readable mass
(a cluster of >= 3 roofs, a church / hall tall enough to show at 1 px).

---------------------------------------------------------------------------------------------------------------------

## Shots made for this bible (noon, 4 px, private server)
`.shots/map/fpA_kingshold.png` (700,660,830,780), `fpA_gwfields` (250,820,410,940), `fpA_rimeint` (1020,240,1180,360),
`fpA_snowcoast` (1180,400,1340,520), `fpA_fen` (1070,1120,1230,1240), `fpA_steps` (480,700,640,820), `fpA_fencrown`
(620,1020,780,1140), `fpA_barrow` (150,690,260,770), `fpA_glacier` (1110,320,1250,420), `fpA_throne` (960,1065,1130,1200).

NOT CHECKED in Phase A: morning and golden suns; 8 px and 1 px; Ironmouth, Jarlshall, Wightwood, the Warrens, Kestrel
Head, the Marshal's Wall, the Kingsgate, Ashcrown (not baked); seams (no painter changed).

---------------------------------------------------------------------------------------------------------------------

## REVIEW CORRECTIONS (the advisor's hard review, 2026-12-15): THESE OVERRIDE ANYTHING ABOVE

Priority is by what shows at FULL-MAP size (1-2 px a unit), not by colour counts:
1. Rime rock blobs, the dark rim on every Rime shore, the straight diagonal on the Crownlands border, the Greywall's
   south-west face (a blue-white hatched streak band, a fifth technique).
2. The fen's airbrushed dark zones. 3. Field stickers (Greenwood AND fen; the fen's plateau fields with heavy outlines).
4. The saturation jump Greenwood > Crownlands > fen. 5. Sea shelf colour by region. 6. Plateau risers as pale ribbons.
7. Then stone, roofs, sprite trees.

- The Greenwood ground is NOT a clean reference either (flat green with soft dithered blobs). ONE ground helper in
  `kit/core.js` on top of `pick`: stepped tones, the 2-px seam, one tuft stipple; every region's ground uses it.
- Judge every ground recipe at 1 px and 2 px too (tiles ship at 4 / 2 / 1): texture finer than 2 px at 4 px turns to mush.
- NO `kit/building.js`, NO `kit/masonry.js` move, NO `kit/light.js`. `kit/sites.js` stone calls crown-masonry's
  `faceTone` with the region's derived ramp; light constants live in `kit/stamp.js`; "Lambert on true normals" for new
  sprites only. One `longhouse` exported from `rime-steads.js` for the other two Rime files. Redraw in place only the
  boxy Warrens burrows and Barrowfields burnt houses. Wightwood: recolour only.
- KEEP `kit/rock.js` and do it FIRST: one ledge painter (from `stepRock`) for plateau risers, Rime faces and shores, sea
  cliffs, the Greywall face. Delete `crown:steps`. The Throne's crag and Kingshold's castle rock only take the palette.
- Trees: a small lobed `treeSprite` in `kit/woods.js` (SP colours); no new file. STRIKE "no single tree in open meadow"
  (not an owner rule): cluster them and redraw the sprite. Taiga blocks get ragged edges and lobed spruce tiers.
- Shadow: do NOT cap terrain shade (it keeps the approved towering mountains and steps). Only the woods' cast shadow
  goes to `sun.shade`.
- Ink per region at the sprite stage: DONE (world.js). Only the Rime place files' own INKR remain to remove.
- Palette vs KEEP: the Throne keeps its own stone ramp as a named PAL entry; Kingshold's red castle cones STAY (the
  castle is approved, red marks the seat); Barrowfields `RSTONE` must come out identical.
- Targets (mean land HSL L / S at 2 px): Greenwood S 45 -> ~42 at most (it is the approved region); Crownlands L 36, S ~34;
  fen L 32-33, S 28-30 (mostly by killing the darkest zone tone); Rime rock lighter AND its area roughly halved, hue
  from maroon toward the ink's violet-grey.
- Fields are top three: fix once in `kit/settle.js` `fieldsLayer` for every region (blocks of >= 3, crop lightness near
  the meadow's, no ink box); call `hedgeLayer`, don't move it.
- Also: ring terraces round the frozen lakes read as drawn ovals at full size (the "pale circles"); fen roads are pale
  grey bars (brightest thing in the fen); `fpA_fencrown` left has a flat pale-green blob with neon specks (a region-weight
  leak). The elliptical bay in `fpA_snowcoast` is the approved coast: break its pale 1-px shore line with rock foreshore
  and larger, fewer floes; never move it.

Order: Wave 1 kit (A core palette + ground helper, B rock.js, C settle fields + sites stone, D woods trees/shadow/taiga +
one sea + ruts); Wave 2 regions ground first then seats (Rime, Hollow, Crown with steps and borders, Greenwood); Wave 3 a
borders artist and a Sonnet PAL sweep of place files; then the other suns and tiles.
