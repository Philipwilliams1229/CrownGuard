# The world map: THE FULL PAINT (owner's go, 2026-12-15)

You are the lead of the full paint of Crownguard's world map. Read this whole file before anything else, then
`CLAUDE.md`'s world-map section (its START HERE block first). Everything you need is in the repo.

## The owner's words to you (verbatim)

> This is using so much of my usage. I want this to look amazing so I dont have to do it again. If you dont have time
> to do it right once, what makes you thinkg you have time to do it twice? Do everything in your power to get a nice
> layer of polish across the whole thing. I want the entire thing to look like it was made by one artist. Right now it
> has many different hodgpodged styles, it needs to all come together now. Detailed, but not so much so that it wont
> run on a phone. Focus on the things we learned in this long refining session. Work autonomously until done. Use the
> agents as you need, but limit fable usage to advising and hard reviewer roles.

And, the same message: "We are going for the full paint. All at once. I think its ready."

What that means in practice:
- **One pass, whole map, done right.** Not a pilot region, not another sketch round. No check-ins for approval along
  the way: the owner looks at the END. Stop only for a true blocker (see "When to stop").
- **One artist's hand.** The map was painted by ~15 agents over many rounds (one file a place). The job now is to make
  it ONE picture: one palette logic, one line, one light, one way of drawing stone, roofs, trees, water, roads,
  fields, cliffs, at every place in every region.
- **Polish over novelty.** Do not redesign what the owner approved (list below). Finish it.
- **Phone-safe.** The map ships as pre-baked tiles; detail costs bytes and a little live work, not painter time.
- **Usage matters.** Spend it on drawing and on checking by script. Fable ONLY as advisor / hard reviewer (a named
  question or a pass/fail review of finished shots), never drawing, never in the daily loop. Artists are Opus for new
  drawing and anything that came back weak once; Sonnet may do mechanical sweeps on files with a clear recipe.

## Where things stand (2026-12-15)

- Branch: `claude/blissful-hypatia-j11s2o` (work and push ONLY here; never `claude/worldmap-paint`; no PR unless asked).
- The painter is `mapgen/` (nothing in `src/` imports it, and must not): `world.js` (ground, heights, oblique camera,
  sprites, ways, claims), `kit/` (core, relief, water, roads + roads-route, sites, settle, woods, stamp; API in
  `mapgen/kit/README.md`), `regions/` (greenwood, rime, hollow, crown, ashcrown), `places/` (seats and stops, one file
  each; `crown-masonry.js` is the shared wall painter), `install.js` (touch it after CREATING a file under mapgen/).
- The layout is `concept/worldmap/layout-final.js` (shape Y, the owner's marches, the Hollowfen peninsula, Aldmouth
  Bay, the Marshal's Wall, the Kingsgate). **The layout is approved. Do not move coasts, stops, marches or walls.**
- Painted at NOON only. `public/map/noon` tiles are STALE (baked before nine rounds of fixes). Morning and golden have
  never been baked or looked at.
- Review page (the owner draws on it): private Artifact "Painted map fixes",
  https://claude.ai/artifact/YG93ADMjzCa9axvmffGFg8, Version 9. Round briefs with the owner's words and drawings:
  `art/briefs/worldmap-painted-r1.md` ... `-r8.md`, `art/briefs/ref/painted-r*/`.
- The approved LOOK references (close-up patches, not to be stitched, to be matched): `concept/worldmap/style-*.js`,
  rules in `art/briefs/worldmap-patch-fixes.md`, `worldmap-look-r2.md`, `-r2-fixes.md`, `-r3.md`,
  `worldmap-patches-r4.md`. The technical plan: `art/briefs/worldmap-build-plan.md`. The first paint run:
  `art/briefs/worldmap-paint-run.md`.

### Two notes from the owner's last look that are NOT done yet (do them in this pass)

Drawings: `art/briefs/ref/painted-r9/drawn_p9_*.png`.
1. **Rivers too strong for their sources** (`p9_after`, ringed: the Greenwood's south-west, about x 118-263, y 762-921,
   and x 345-435, y 701-775): "some rivers seem very wide or strong for how small their source is ... Maybe some large
   lakes, without changing the size of the rivers, would look nice." Give those rivers proper source lakes (several
   times today's ponds, shaped by the land, not ovals), rivers' widths unchanged. Apply the rule map-wide: a river's
   width at its head must be believable for its source (a big lake, a glacier, a range's foot with tributaries, or it
   starts as a thread and widens). `scripts/worldmap-rivers.mjs` should learn to flag a wide river on a small source.
2. **Kingshold's north ward junction** (`p9_kh_n`): "make it go like dat". The east ward lane should run straight on
   along the white line (about 766,652 -> 755,655) to meet the west lane as ONE through road crossing the north road;
   the red-scribbled diagonal spur up to the north road goes. General rule: lanes meet as clean crossings or T's, not
   as two near-miss offsets with a kink.

Still open asks the owner has not answered (decide sensibly yourself, say what you chose at the end): bend the march
square to Kingshold's south-west gate (the wall-first rule says the ROAD bends: do it); the outer east gate with no
road beyond (give it a short lane to the nearest road or field track rather than a dead gate); the dark wheel ruts on
dirt roads (thin them: they now read as edges); Ironmouth's west road (bend it south-west so a real gatehouse with an
arch faces the viewer).

## Approved by the owner: KEEP (polish, never redesign)

Their words are in the round briefs. Do not change the design, position or size of:
- The continent's shape, the Hoarfirth, Ashcrown (outline, volcano, painting: "dont worry about the volcano anymore"),
  the Ravenbeak cape and its islets, the plateau as STEPS with rock faces, the vale, the Hollowfen's shape, Aldmouth
  Bay, all sixty stops and the marches, the boat legs.
- Heights and the rule that every river runs downhill; the Kingsgate fall ("Looks great!"); the Dust Water and Dust Run.
- The Throne of Dust as one fortress on the south bank ("that's sick"); Wightwood ("fine as is for now").
- Both big walls' designs: the Marshal's Wall shore to shore with one shut gate, sea towers ("love this"), level at
  y 1092 through its gatehouse; the Kingsgate wall with its water gate.
- Wall towers built INTO the wall ("miles ahead"), flat tops with trap doors, short cones only at gates ("Much
  better."), walkways on the big walls.
- Kingshold: the ring on the Aldwater, tiers, the castle, the cathedral with its stairs and forecourt ("love it"), the
  big market, no white edge lines, the outer wall and ward with lane-strip plots, gates in the wall line.
- Ironmouth: gatehouses on the routed road, the open lamp bridge, the south gate in line with its wall.
- The Barrowfields: crown masonry in ruin ("Actually incredible!"), flat lanes ("perfect").
- Kestrel Head: bigger islet, dry rock under every wall, no stray tracks.

## The rules this long session taught (every one came from an owner note; all are law)

Geography and water
- Choose ground kinds from terrain fields (height, aspect, distance to water / road), never from region polygons or
  round noise blobs. No Voronoi, no rounded plots, no camouflage patches.
- Every water has a source and an end. Rivers run downhill (`worldmap-downhill.mjs`). A river widens smoothly into
  what it joins: no line across a join, no pinch, no square banks (`unionDepth`: overlapping waters are ONE body).
- A river's strength must suit its source (note 1 above). No inlet longer than ~3x its breadth. Lakes are not clean
  ovals; nothing in a river is a clean triangle, circle or oval.
- No farmland within 30 units of the sea. A coast per region (beach / cliff / fjord / flats / marsh / rock).
- Mountains: ranges arch and split, peaks get smaller toward their ends; snow from terrain (height, aspect, cold),
  not a flat cap with a straight edge.

Roads, towns, walls
- **The wall decides a gate.** A gatehouse sits in the wall's line, turned to the wall, its towers touching the wall
  ends: no hole, no broken edge, no wall that stops short. Then the road bends to the arch. Never the reverse.
- **Every road is flat**: its own colour and texture, a soft dithered verge, no light edge one side / dark the other.
- Roads join as one surface (no edge inside another road). A road keeps back from step lips. No road to nowhere.
  Anything that must sit on a road is placed FROM the routed road at build time, never from fixed numbers.
- Nothing built on a road (`worldmap-items-check.cjs`). No stop marker hidden (`worldmap-stops-check.cjs`).
- A bridge deck is the road continued (same line, heading, width); the road bends on land before the bank.
- Walls have depth: a walk you can stand on, battlements, towers as one depth-tested body with the wall, the nearer
  thing covers the farther (`footY`), every foot on the ground (a front piece on a thick wall stands on its NEAR
  foot). Gate tops have a deck. Wall tops step in flights. Ruins are the same builder's work, broken.
- Nothing stands in water unless it is meant to (dry checks for Kingshold and Kestrel; extend the idea to every town).
- No near-white highlight lines on edges; a lip reads by the dark face below it.
- Villages are built ALONG their lane with a croft behind each house; plots are strips off the nearest lane, bounded
  by roads, streams and hedges, minimum ~56 x 40 art px, no grid of equal squares, no slivers, no stickers of farmland
  inside a round outline.
- No barrow mounds, standing stones or stone circles as decoration. Towns, villages and hamlets in every region in
  its own style; dilapidated outposts and castles.

Working method
- Seam-safe always: decisions from world values only (a 0-px seam test is the proof).
- A fault the owner sends back twice goes to the Fable advisor for a DIAGNOSIS before anyone redraws.
- Look at every shot yourself before it counts. Name weak spots; never ship one silently.
- One `shot=` per bake call. A bake server of your own, never the shared 5173.
- Artists own files, never run git that changes anything, and report NOT CHECKED honestly.

## What "one artist" has to fix (the known hodgepodge)

Audit first (see Phase A), but these are already known:
- **Stone:** `crown-masonry.js` is the good stone. `mapgen/kit/sites.js` `wallRun`, houses' stone, Wightwood's ring,
  Rime's ring-fort, Jarlshall, the Throne, bridges, ruins and towers at stops each draw stone their own way. One
  masonry language (coursing, batter, slits, streaks, lit top / mid face / shaded side), recoloured per region.
- **Buildings and roofs:** kit `houseSprite` / `STYLES`, Kingshold's own modeller, Ironmouth's, the seats' halls. One
  construction (roof planes, eave shadow, ridge, door, window rhythm, chimney), per-region materials.
- **Trees and woods:** woods.js crowns vs region scatter vs place-planted trees; round even Crownlands woods; taiga on
  snow; fen carr. One crown language, species by region, ragged edges, clearings.
- **Ground:** the Greenwood is the most finished; the Crownlands tawny but plain; the fen "one dark tone from far up";
  the snow country "the plainest" with a heavy dark cliff rim on every shore and striped ledges; fen shores still
  paint as sand; step-lip field edges; the Throne's airbrushed dust edge.
- **Cliffs and rock:** `stepRock` (plateau), relief.js massifs, coast cliffs, the Kingsgate gorge, Kestrel's rock, the
  Throne's crag: one rock rule (stacked ledges, lit top, mid face, shaded shoulder, scree, no long straight
  dry-stone-wall courses, no flat dark slabs, no busy speckle).
- **Water:** rivers are good; lakes too oval; sea colour and surf differ by coast kind; glaciers are straight banded.
- **Ink and light:** one outline rule (the one-pixel tinted line, never pure black), ONE sun direction and shadow
  length for every sprite and cliff at a given sun, one shadow colour logic. Check every place file for its own
  constants.
- **Scale:** small ruins and thin villages vanish at full-map size; the Warrens' burrows and Barrowfields' burnt
  houses are boxy; Kingshold's north-east ward stripes; up-screen gates show only a deck between cones.
- **Unsettled checker failures:** 8 in `worldmap-wall-towers.cjs` (2 Kingsgate drums, 4 Barrowfields ruin drums,
  Kingshold inner drum 0 by the castle rock, Kestrel's sea-gate wall end). Fix the drawing or the rule, each on purpose.
- **Straight dark diagonal** where a range lies on the Rimewater | Crownlands border; the Aldwater's width change at
  the Kingsgate; the Greywall corner's peaks; the march nearly straight across the fen.

## The plan

**Phase A. The style bible (before any repaint).** One Opus art lead + you. Bake the whole continent and ~20 windows
(every seat, one plain stretch a region, every border). List every place where two files draw the same THING
differently (grep each place / region file for its own ramps, ink, sun, shadow, lift constants: there are many).
Write `art/briefs/worldmap-style-bible.md`: the palette per region as ramps in `kit/core.js`, the ink rule, the light
and shadow rule, and ONE recipe each for stone, roofs, timber, trees, rock, water edge, road, field, snow, fen. Pick
the best existing example of each as the reference (most are already in the repo: crown-masonry, the Greenwood ground,
the rivers, the plateau's rock). Fable reviews the bible ONCE, hard, against the shots, before artists start.

**Phase B. Shared painters into the kit.** Move the winning recipes into `mapgen/kit/` (masonry out of
`places/crown-masonry.js` into a kit file with a palette argument; one building constructor; one rock painter; one
tree set; one shadow / light helper). Owners: one artist a kit file. Prove each by re-baking a window that used the
old painter beside the new. Seams 0 px after each.

**Phase C. Region passes, in parallel.** One Opus artist per region owning its region file and place files
(Greenwood, Rimewater, Hollowfen, Crownlands; Ashcrown untouched), all on the bible and the kit. Each: swap local
painters for the kit's, bring the ground / coast / woods to the bible, then polish every seat and stop, then the plain
country between (88% of the map is not a seat: it must look finished too). The two owner notes above belong here.
Borders (Greenwood | Crownlands vale and steps, Crownlands | Rimewater ranges, the wall's neck, the delta) get their
own artist at the end of the phase.

**Phase D. The other suns and the phone.** Morning and golden through the whole pipeline (look at them: shadows flip,
snow and water take the colour); the live layer (`live.json`: flow dashes, smoke, boats, lit windows, fog loops at
half speed on closed paths); tiles for three suns (`scripts/worldmap-tiles.cjs`), measured: MB per sun and in total,
lossless vs a tested lossy setting that keeps 1-px lines, decode and pan on a phone-sized viewport in Chromium's
emulation. Budget: aim under ~75 MB for three suns, ~24 tiles alive, no painter code in `src/`.

**Phase E. The hard review.** Fable as reviewer, twice at most: the whole continent + every seat + six random plain
windows at each sun, asked ONE question: "where does this not look like one artist made it, and where is it unfinished?"
Fix everything it names that you agree with; log what you declined and why. Then the full check suite.

**Phase F. Hand back.** Publish a NEW version of the review page (new picture ids, `p10_*`): the continent at three
suns, before | after for every seat and a plain stretch a region, the checks table, an honest weak list. Update
`CLAUDE.md` (the START HERE block and a dated paragraph). Message the parent session (`send_message`, `@parent`).
The map screen in the game (`src/ui/worldmap/` behind a Display switch) is NOT part of this pass unless everything
above is done and checked; if you start it, keep the old map as the default.

## Definition of done

- The owner's two open notes are drawn; the four open asks decided and drawn.
- Every item under "What one artist has to fix" is either fixed or listed as weak with the reason.
- No place or region file carries its own stone / roof / tree / rock / ink / sun recipe where the kit has one.
- Checks, all green or each exception written down on purpose: `worldmap-check.mjs opt=final` FAIL 0; rivers 0 bad
  (incl. the new source rule); downhill 0 climbing; items 0 on a road (whole map); stops 60 of 60; dry checks; the
  wall-tower checker with no unsettled failure; the FULL seam grid 0 px at 4, 2 and 1 px, at all three suns.
- Tiles for three suns baked from the final code, sizes measured, `index.json` written, committed at the end only.
- Every seat and one plain window a region LOOKED AT by the lead at 8 px and at full-map size, at three suns.
- The review page republished; CLAUDE.md current; everything committed and pushed.

## How to run it (mechanics that already work)

- Bake server: `CG_NO_HMR=1 PORT=5175 bash scripts/dev-server.sh up` (stop with `PORT=5175 ... stop`); give each
  artist its own port (5176+). Never touch 5173.
- Bake: `NODE_PATH=$(npm root -g) BASE=http://127.0.0.1:5175/ node scripts/worldmap-bake.cjs continent=1 cz=2` |
  `px=8 shot=x0,y0,x1,y1:name` (ONE shot a call) | `seam=1 at=x,y`. Shots land in `.shots/map/`.
- Checks: the scripts named above (`worldmap-*.mjs` need no server; `*.cjs` need `BASE=`).
- The page: `scripts/worldmap-painted-run-page.mjs words=<json> out=<html>` (the words file needs `prefix`, `areas`,
  `checks`, `weak`, `asks`; see `scripts/worldmap-painted-r9-page.json`); ImageMagick's `convert` must answer to
  `magick` on PATH; publish to the same Artifact URL with the title "Painted map fixes"; skill `draw-review` for
  reading drawings back.
- Agents: resume by id where a file's artist still exists (ids are in the previous lead's transcript; a fresh Opus
  artist with the file's own header and this brief works too). `subagent_type: "artist"`, `model: "opus"`; advisor
  `subagent_type: "advisor"`, `model: "fable"`. A tool-call budget in every brief. Commit WIP snapshots (files must
  `node --check`) whenever a turn ends; stage only named paths.
- Commit messages end with the session's attribution lines; no model names in anything pushed.

## When to stop

Only for: a change that would break something on the KEEP list; a check that cannot be made green without moving the
approved layout; usage running out (then commit, write exactly where you are at the end of this file under
"STATUS", and stop cleanly). Otherwise keep going until the definition of done is met.

## STATUS

(the lead of the full paint keeps this current: phase, what is done, what is next, anything declined and why)
- 2026-12-15: brief written by the session that ran the nine fix rounds. Nothing of the full paint started.
- 2026-12-15/20: PAUSED by the owner ("I'm gonna have pixel lab do this"): the full paint moves to PixelLab. Done before
  the pause (all committed, branch `claude/blissful-hypatia-j11s2o`): the owner's two r9 notes (Thornmere one lake
  feeding the Wolfrun and Thornbrook, Oakmere in three lobes feeding the Millrace; fen streams `thread: true` rise thin;
  `worldmap-rivers.mjs` asks a lake source to suit its river: 18 / 0 bad; Kingshold's north ward one clean crossing),
  three of the four open asks (the march square to Kingshold's south-west gate via a place `routes(R, W)` hook in
  install.js, a track from the east gate to the march, fainter ruts; Ironmouth's west road NOT done), sprites take their
  region's ink (world.js). Phase A: `art/briefs/worldmap-style-bible.md` (audit + recipes; its LAST section, the
  advisor's corrections, overrides the rest) and `art/briefs/worldmap-fullpaint-artist.md` (the shared artist brief).
  Wave 1 artists were started and stopped before changing any file. Nothing of Phases B-F is done; tiles still stale.
  The map as it stands: `art/briefs/ref/worldmap-handoff/continent-noon-2px.png` (2 px a map unit, 3040 x 2860) and
  `continent-noon-small.jpg`.
- 2026-12-20: guide images for PixelLab made (`art/briefs/worldmap-pixellab.md`, `art/briefs/ref/worldmap-guide/`). No painting.
