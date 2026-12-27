# The boards: ground, water, trees, places, bridges, the land past the edge

Split out of CLAUDE.md on 2026-12-27, word for word. The overhaul look and how it is switched on, water, scenery, bridges, and the view past the board.

**Newest rules**
- **Bridges:** `art/BRIDGES.md` is the law, every chapter. Use the skill `bridge-review`.
- **The overhaul is on every Greenwood and every Iron board** (`look: "overhaul"`, `ovhSet`). The Rimewater and the Hollowfen still draw the older water and scenery. Concepts come before building any other area.
- One battle canvas covers the whole play cell (2026-12-11): anything drawn 0..W by hand must read `VIEW` (`src/render/view.js`) or it stops at the board's edge. The old apron canvas, edge canvas and flat weather veil are gone.
- River courses, widths and bridge spans are the engine's. Art may only make water look wider.
- What takes ground needs `blocks` in the realm data, or a hall can stand inside it.
- Never `import()` through a variable path in `src/`: it works on the dev server and silently fails on the live site.
- No lane ruts and no grass crown on the road. A deck stays dry.
- **PARKED by the owner:** farmland fields, terraces ("bold steps"). See `wishlist-and-open-threads.md`.
- **The Iron gatehouse throws a long shadow of its own under a low sun** (2026-12-27): worked out from its plan, not its picture (`gateShade` / `throwGate`, scenery-iron.js). A new gate gets a `throws` entry (scenery.js `spawnShadow`), its arch left open to the light, so the board and the land past it share one mask. Clear on the afternoon levels (Iron 1, 2, 3, 8, 9, 10, 13, 14); on the morning ones it falls into the wood behind.

**See also:** `art/STYLE-GUIDE.md` ("Water, roads and ground", "Hand-placed decor", "The enemy entrances", "Coasts on the board"), `weather-and-time-of-day.md` (the sun a board stands in), `castle.md`, `foes-hollow-and-rime.md` (landing beaches), `CODE-RULES.md` "Drawing", the skills `board-shots` and `before-after`.

## Bridges follow one rulebook (2026-11-30, owner: "tired of sending bridges back to my artists")

**`art/BRIDGES.md` is the law for every bridge, new or redrawn, in every chapter**: read it before
drawing, planning, briefing or reviewing one, and brief artists with it (the artist profile says so).
It holds the engine's numbers a bridge must fit, the physics (every load reaches the ground, shore to
shore, no water in the corners, no land in the water, on the road not an embankment, boats pass under),
the owner's decisions and a 9-question report checklist. The owner's calls the same day:
- **Centred and mirrored.** terrain.js centres each span on ALL the water its road crosses (the road's full
  width, not just its centre line); every painter lays arches / piles / bents mirrored about the span's middle.
- **The boats' opening** is the middle one, clear (no pile, pier or brace), at least `NAV_BAY` 19 wide, the
  widest arch when there are several (`NAV_WIDE` 26 in bridge.js; Iron's three-arch humpback 40 / 30 / 30 %).
- **One long span** where the water cannot take three equal boat-wide arches (every stone bridge but
  Ironmouth; the Hollowfen's timber spans have no pile in the water).
- **No corner footings** on a stone span across the screen; up-screen spans keep their wing walls.
- **Walkers' feet stay on the deck**: a figure's feet are drawn ~0.55 x its size south of its point, so a deck
  narrower than the road (the Greenwood trestles, 52) needs the overhaul's `deckPose` (draw.js `onDeck`).
- Painters: Greenwood `render/overhaul/bridges.js`, Iron `render/overhaul/iron/bridges.js`, Hollow and Rime
  `render/bridge.js` (table in BRIDGES.md). Review tool: `node scripts/bridge-sheet.mjs [only=] [stage=1]`;
  staged walkers by hand: `ovh-millrace.html?realm=&faction=&stage=K&pose=0|1&frames=1`.
- **Skills** (`.claude/skills/`): `bridge-review` (the whole loop: rulebook, bridge-sheet, checklist, fix, prove)
  and `before-after` (`node scripts/before-after.mjs page=... base=<ref> | before=<page>`: a labelled pair from the
  real game, the "before" unpacked read-only from a git ref and served on a second port, never by swapping files).
- Lab lesson: a lab's own `import("/src/...")` of a module the dev server has re-served as `?t=` is a SECOND,
  empty copy (empty BRIDGES, unregistered overhaul slots): find the loaded URL in
  `performance.getEntriesByType("resource")` (as ovh-millrace.html's `loaded()` does).

## The overhaul, built: Millrace first (2026-11-22, owner: "they look good, lets build")

ONE board, Millrace, carries every approved overhaul look in the real game, behind a per-realm switch; every
other board is pixel-identical (18 realm x sun hashes) and gw1's sim byte-identical. NOT pushed; the owner
has not played it. Brief, slot rules, STATUS: `art/briefs/overhaul-build-millrace.md`.
- **The switch:** a realm's `look: "overhaul"` (`season: "summer"`); `src/render/overhaul/index.js` (`ovhOn()`,
  the `OVH` slot table whose defaults are today's painters, `register`, `OVH.flags` hem / butterflies / bridgeCast);
  seams in world.js `groundLayer`, draw.js, scenery.js `drawTree` / `decorShadowItem`, builders.js, weatherfx.js,
  daygrade.js, apron.js. `overhaul/all.js` imports each builder module, then `wire.js` (the lead's: slots shared
  by several modules). Nothing in src/ imports from `concept/`.
- **Modules** (`src/render/overhaul/`): water.js + field.js + waterlive.js + waterlife.js (a distance field from
  terrain's own river segments, baked per sun; shallow profile, point bars, edge zones in `PLANS.<realm>`; flow
  dashes, weir, reeds, lilies, ducks, a heron; exports `waterDist`, `openWater`); bridges.js + bridge-bake.js
  (trestles as one battered solid on the up-screen rule; ramps drawn past the engine's span; `deckLift`,
  `bridgeBlocks`); trees.js + treeart.js + wood.js + sway.js + life.js (treatment 4, welded trunks, lazy bakes a
  few a frame, see-through crowns in front of halls, wildlife that flees); decor.js + decor-kit.js +
  decor-layout.js + lights.js (the farm, rocks, lamps via `noteLamp`); meadow.js + apron.js (the calm meadow,
  repainted in the ground bake, running past the board's edge).
- **Engine truth kept:** river courses / widths and bridge spans unchanged (art only; the water reads narrower
  than the concepts). New data: a realm's `blocks` ellipses (no hall on the farm, toll hut, sluice; read by
  `buildableAt`) and `layout` (a kept battle is dropped when it changes, data/checkpoint.js).
- **Measured (dev Mac):** 4.3 ms a frame against 2.9 for today's Millrace; first frame ~2.5 s of bakes (as
  before); bakes ~4 MB. Sim `--level millrace --endure` with the blocks: 139 / 52 (was 226 / 55: noise).
- **Labs:** `ovh-millrace.html?sun=&weather=&blood=1&frames=6&dt=150&x=&y=&w=&h=&zoom=&perf=1&tag=` (use
  `frames=` or the trees are not baked yet in the shot), `ovh-identity.html?tag=` (compare the `.json.png`).
- **Weak / not done:** the up-screen farm trestle reads as a plank way; across spans are bulky; trees and the
  farm sit bright under the Blood Moon and cast no long shadow there; sway is very subtle; trees appear over the
  first frames of a level; the River Watch's lit water (waterreach.js) uses today's geometry; only summer;
  nothing seen on a phone. Next boards: add `PLANS.<realm>`, bridge kinds, a farm layout if any, and `look`.

### The whole Greenwood

**The whole Greenwood is on the overhaul** (2026-11-23, owner after playing Millrace: "runs great, go ahead and
apply to the whole first area"; brief `art/briefs/overhaul-greenwood-rollout.md`). All fifteen Greenwood realms carry
`look: "overhaul"`; `greenwoodVariant` (maps.js) copies the first board WITHOUT `look` / `season` / `blocks` /
`layout`, so each realm states its own. Pending the owner's look at the other fourteen boards.
- `?ovh=1` / `?ovh=0` in a lab URL forces the look on / off for any realm (`ovh-millrace.html?realm=<id>&ovh=1...`).
- Water: `PLANS.<realm>` for Thornbrook, Wolfrun, Millrace; `autoPlan` for any other river; ponds are lake bodies
  (`LAKE_PLAN`: Foxmere the long mere, Oakmere a mere with growth, Bramblewick the tarn) kept inside the engine's
  ellipse; coast boards keep today's sea. River bank faces lie on the LAND side of the engine's waterline (owner:
  rivers "wider only"; visible water measured >= today's), so a hall at the water's edge stands over the bank face.
- Bridges: `KINDS` per realm in overhaul/bridges.js (toll / mill / farm trestle, `flat` / `flatlamp` = today's
  bridge updated); Wolfrun's four are all toll trestles (owner, 2026-11-26), a hut and `blocks` entry at each; Millrace's up-screen crossing is `flat` now (`?bk=2:farm` in a lab).
- Places (`decor-layout.js` `LAYOUTS`): Millrace farm, Gullwick village details + the ruined tower, the croft on the
  first board, Bramblewick's steading, Foxmere's chapel; each has `blocks` + `layout: 1` in its realm data. Rocks by
  the rock rule everywhere. The pale clumps on the meadow are its tall-grass stands, not old bushes.
- Trees: crowns west of the castle wall are drawn again in front of it (`OVH.overCastle`, draw.js after
  `drawCastleWorks`); sway poses and see-through crowns are cut from the base sprite by row shifts (under 1 ms, one
  a frame), never re-sculpted; under the Blood Moon owned trees take an extra shade and cast long moon shadows.
- Checks: ten levels' sims exact; Gullwick 37 / 95 -> 51 / 104 and Wolfrun 221 / 303 -> 335 / 253 (blocks); Iron,
  Rime, Hollow boards pixel-identical. Steady state +0.4 to +1.8 ms a frame. **`ovh-identity.html` hashes depend on
  the ORDER of realms and suns in the run** (some cache carries state between cases): always compare runs made with
  the same list in the same order.
- **New water on three dry boards** (owner: "you can add more lakes and streams yes"; pushed 2026-11-23): a stream
  on Barrowfields, a spring-fed mere + stream on Kingstones (its field wall trimmed), a reed fen on Cinderholt, each
  entry `minor: true` (too small for the campaign map: the map check's snapshot, `concept/worldmap/levels.json`, leaves it out) and the realm
  `layout: 1`. No bridges; sims: Barrowfields and Kingstones exact, Cinderholt 419 / 338 -> 446 / 371.
- NOT done: other
  seasons; anything seen on a phone beyond Millrace. Next area: the Iron Marches, CONCEPTS FIRST
  (`art/briefs/overhaul-iron-questions.md`).

### The Iron Marches

**The Iron Marches overhaul: Ironford built** (2026-11-29; concepts `art/briefs/overhaul-iron-round1.md` ... `round6.md`,
build `art/briefs/overhaul-build-ironford.md`). The overhaul's slots now have PAINTER SETS: a realm's `ovhSet` ("greenwood"
by default, "iron") picks whose modules fill them (`register(name, impl, set)`, `ovhSet()`, per-set flags `ovhFlags()`
in overhaul/index.js); Iron's modules are `src/render/overhaul/iron/` (water / bridges / trees / crags + road / places /
storm, combined in `iron/wire.js`). New storm slots (`stormBolt`, `stormFoot`, `stormFlash`, `stormGround`,
`stormWetRoad`, `stunSparks`, `unitSparks`, `stormNoteHall`, `stormHallShock`), every default today's. Ironford only so
far: the granite gorge, humpbacks and a flat middle bridge (walkers at lift 0), the Iron tree set with storm-driven
wind, erratics and the patched road, the beacon (its ground blocked), yellow lightning, the c-spark paralyze, the
puddle strike's look. **Then every Iron board** (2026-11-29, owner: "Go for the rest"; `art/briefs/overhaul-iron-rollout.md`):
the 14 others switch on in maps.js (`IRON_OVH`); places (camps, stockade, beacons, castle ruins, the inn, the grindstone,
quarries) take ground through `src/data/iron-places.js` (`blocks`, and the decor they replace is REMOVED from DECOR in
terrain.js, so nothing invisible blocks a hall); walled rivers on Coldwater, stone tanks on the Muster, the crag line on
Greyhelm / Crowstair / Blackcliff. Review page "Crownguard: the Iron Marches, every board" (slug
be52c81a-f49a-4c9b-afd0-c02307f44331); the owner's notes there were done, then (2026-11-30: "Looks so so good. Any
fixes are minor. Push to main and I'll fix as I play") it went to main. Pending the owner's play on a device.
**Fixed 2026-12-22: on the LIVE site only, trees stood on the Iron places** (the Muster's camp was buried): iron/trees.js loaded
the places' blocks with `import(/* @vite-ignore */ path)`, which works on the dev server but asks the built game for files that
do not exist (a silent 404). Never import through a variable path in `src/`; check a built copy for 404s, not just the dev
server. Its groves now also keep clear of a block's whole box plus a crown's width and height (`inBlocks`).

## The drawn map runs past the board (2026-12-11, owner: "extend the drawn map, but not the playable area")

On a screen not 3:2 (an iPad: above and below the board; a phone: its left) the land past the board was a
separate css canvas (the old apron) with its own copies of the painters, a flat weather veil and an edge canvas:
it looked like another picture, overhaul rivers stopped dead at the edge, most weather and light stopped there.
Now ONE battle canvas covers the whole play cell. Fable's plan C (brief `art/briefs/extend-view.md`, four Opus agents).
- `src/render/view.js`: `VIEW {x0,y0,x1,y1}` (world units; board = 0..W x 0..H; margins capped at 160; the
  right edge is always W), `setView` (CrownguardGame's `viewOf(boardCss)`), `spread()`. **Labs and sims never
  set it: VIEW = the board, so every lab, hash and sim is unchanged.** draw() sizes its canvas to the VIEW and
  translates by `-VIEW.x0, -VIEW.y0`; any painter that drew 0..W / 0..H by hand must read VIEW to reach the margin.
- Play is the board: taps past it fold the tray (`handleTap`), no hover or build ghost there (`boardPos`).
  `boardPx` maps a screen point to the board's screen units (below 0 / past W beside the board).
- apron.js `drawApronGround` / `drawApronFront` (draw.js): world-space strips at RES for the margin, baked per
  realm / VIEW / sun / overhaul. No baked light in them: atmosphere.js `gradeLayer` covers the VIEW with the
  margin's falloff folded in; daygrade.js and bloodmoon.js bake over the VIEW when it has a margin.
- Rivers past the edge: `src/render/riverout.js` `riverOut` is THE course for every river past the board (the
  apron and the live water both read it; ends that meet off the board run on as one). overhaul field.js
  `bodies()` runs each off-board end on; `riverIndex(rv)` maps the apron's copy to its board river (the bug:
  `RIVERS.indexOf` of a copy was -1, so nothing drew). Live marks and the sea's swell run over the margin.
- Weather: weatherfx.js paints every kind over the VIEW (`VR()`, `VA()`); `paintWeatherEdge` / `weatherVeil`
  are no-ops (their DOM layers are gone). Lightning, puddles, floods, scorches stay on the board.
- Foes past the board's edge fade out over 25 units (enemies.js `edgeFade`).
- Look at it: `node scripts/view-shot.mjs level=<id> [view=1180x820] [wx=storm:1|bloodmoon:1:whole|...]
  [sun=golden] [fight=1] [clock=S]` (dev-only `?wx=` / `?sun=` knobs in startLevel).
- Measured (headless, noisy): the margin bake ~1 s once per level (3.5 MB), its frame cost ~0.1 ms; the whole-
  view light passes cost ~1.3x (the area), the Blood Moon's three passes 8.4-9.8 -> 11-14 ms in software
  Chromium. Not seen on an iPad yet. Weak: the Ember Wastes' `glow` path and the edge fade not seen in a shot;
  reeds / ducks / lilies stay on the board; a screen past the 160 cap shows the realm's GRASS colour.

## The board's size (from "Balance and testing")

- The board is 840x560 (3:2): an 80px right border holds the castle band
  (wall face at `W - WALL_W` = 738). See art/STYLE-GUIDE.md "The board's
  size" before touching W, MX/MXR or WALL_W; scatter keeps the old 800.

## The scenery and water upgrade (2026-11-22, owner request)

After the time of day ("New standard set!"): "a graphics upgrade on the foliage, ground, objects, decorative
things, old towers, mills, bridges, water ... Especially the water, I wouldnt mind a total overhaul ... make it
fancy, but watch the cost on the engine ... shaders, depths, better wave animations, river physics." Built
overnight by Opus agents by file (brief, ownership, what is left: `art/briefs/scenery-water-upgrade.md`;
before / after pairs in `.shots/preview-upgrade/`). Canvas 2D only: per-pixel work at bake, a frame only
blits. The engine is untouched (ir3 `--endure` identical). Pushed 2026-11-22 so the owner can see the water
move. **The owner's verdict: "incremental upgrades at best"; they wanted an OVERHAUL** ("Dont be afraid to change
things more radically ... Especially the bridges, they need a good rework ... feel free to repath the rivers ...
change the shore shapes, river widths (wider only ...) add some more larger puddles"), and asked for style
directions to be proposed first: a concept round follows (the brief's STATUS has it). When the owner says
overhaul, show bold options before building.
- **The overhaul concept round** (same day; brief `art/briefs/overhaul-concepts.md`): five Opus artists drew
  A / B / C for water, bridges, trees, rocks and decorations, ground, each on a real board patch beside TODAY
  (`concept/overhaul-<feature>.js` + `.md` notes, labs `overhaul-<feature>.html`, PNGs `.shots/ovh_*`). Private
  Artifact "Crownguard Overhaul Concepts" (slug 26a17ef8-c22c-4713-8e52-168dfabde95b; page built in
  `scratchpad/overhaul-page/`, republish with publish_files + slug + base_version). The team's picks all point
  at giving the land HEIGHT: water A (cut below the meadow, bank faces, weirs) with B's reeds; bridges A (the
  humpback with real arches) per chapter by material; trees A (grand trees, ~1.7x) with C's ground rings and
  seasons; decor B (places, not props) at A's scale; ground A (terraces and scarps) with C's puddles.
  **The owner's picks so far (their words in `art/briefs/overhaul-round2.md`):** water A (the near edge and the
  lake's sand and dock need work; not every edge cut in); bridges: ALL THREE kinds with variety by area (timber
  trestle for the Greenwood and Rime, humpback for Iron and the Hollow, today's design updated too), decks
  matching each area's road, the up-the-screen case reworked ("have fable take a look"); trees: C's direction
  but calmer ("chia pets"), a mix of today and C, seasons loved ("C in autumn looks awesome"), options per
  chapter before any building, more wildlife like the deer; decor: a combination (B's village details with
  today's houses, A's big rocks and tower re-sculpted, C's cliff edges and rock walls), Iron and the graveyard
  need polish, a light source in every lived-in place. Ground not reviewed yet. A second concept round is running.
  Ground (later): terraces and the worked countryside each on SOME Greenwood levels, not all ("some variety would be
  nice"), C (lush) liked but "way too detailed": a dialled-back C; A "looks cool on rimewater". **Scope: the
  Greenwood only for now** ("just focusing on the first area of the map"); the other areas and the campaign map follow.
  **Round 2 (Greenwood only) is published:** private Artifact "Crownguard Overhaul Concepts, Round 2: the
  Greenwood" (slug ec5587d2-4984-4608-afb3-9fde8967f39f; page in `scratchpad/overhaul-page2/`; painters
  `concept/overhaul2-<feature>.js` + `.md`, labs `overhaul2-<feature>.html`, PNGs `.shots/ovh2_*`), every panel on
  the real board: water A as five edge kinds (cut bank, grassy lip, shingle, reeds, quay) and a redone lake with
  a jetty; bridges by the advisor's up-the-screen rule (`art/briefs/bridges-upscreen-rule.md`: a battered solid,
  strips on both sides, never the castle's slant): toll / farm / mill trestles, today's bridge updated, one
  humpback; trees: five crown treatments between today and C, four seasons, wildlife; decor: croft / farm /
  hamlet in today's house style, the rock rule (stacked loaves: lit top, mid south face, shaded east shoulder,
  nothing pointing at the camera), ruins, night lights; ground: meadow strengths 1-3, terraces (painted steps
  recommended), quiet / patchwork countryside, a 15-level plan. Awaiting the owner's picks. Labs note: with many
  sessions editing, the dev server reloads lab pages every 20-60 s (artists used resumable queues / iframes).
  **Owner's picks from round 2 so far:** the river edges are APPROVED except the shingle beach ("I actually like all
  the rivers except for the shingle one ... I would limit mixing them so much, it can get too busy. But some is
  fine"): cut bank, grassy lip, reeds, quay; one main edge kind per stretch. The lake's sand must BLEND into the
  water (no traceable line; lighter at the shore, darker out): third pass running. The rest: "later".
  **Concept pages must show MOTION as playing loops** (owner, 2026-11-22: "include an animated view so i can see how
  things move"): spec `art/briefs/overhaul-animation.md` (a sprite-sheet PNG per loop, `ovh3_anim_<name>_c<cols>r<rows>_fps<n>.png`;
  the page plays them on a canvas). More owner picks from the page comments: trees = treatments 3 and 4 mixed, treatment 4
  wood edge with fireflies, no leaf litter under evergreens, winter trees keep their structure; the farm; the calm meadow;
  the full patchwork with a different field pattern on every map; bold steps need better road crossings.
  **Lakes** (started over after three failed passes on one design; `concept/overhaul3-lakes.js`, which runs the approved
  river painter itself so lake water IS river water): the mere, the tarn and the reed fen are APPROVED, to be varied across
  the maps; the millpond is rejected. Farmland: bigger, calmer plots on Bramblewick and Millrace and a minimum size for any
  cultivated field (in progress). Terraces are parked (wishlist).
  **The CURRENT concept page is round 3** (owner: round 2 "is getting very full"): private Artifact "Crownguard Overhaul
  Concepts, Round 3: the Greenwood" (slug e7d2c8a3-8ec4-457b-82a0-47b329aa8a92; `scratchpad/overhaul-page3/`): only the
  current version of each thing, a status table, the four questions waiting on the owner (willow reading, tree-mix reading,
  farmland calm, chapel / wall redraws), stills and playing loops together. Over ~64 MB a publish must be split in two
  calls (stills first, then the loop sheets with slug + base_version). New owner comments go there.
  **Answers to round 3's questions:** the strand willow APPROVED; trees are TREATMENT 4 ONLY now (not the 3+4 mix), with
  variety in how the foliage fills each tree's skeleton; the chapel and wall redraws APPROVED; the mere's bank "perfect";
  farmland "went too far": keep the amount of farm, bigger lots, fewer texture changes between neighbours: more options asked.
  **Round 6 notes, drawn and on the round 3 page (2026-11-22, late; awaiting the owner's look):** trees: no dead-limb
  fill; variety also from re-ordering the crown's clumps (`ord`); trunk, boughs and roots ONE welded body (`P.body(WOOD)`, the
  joint kit's rule applies to trees); four root flares, no ball under the roots; few sticks under pines. Ponds are SMALL LAKES
  (`concept/overhaul3-lakes.js` `genPond`, five variants, two with lily / rush growth on one side); the owner allows more
  lakes and streams on dry boards (`NEWWATER`: Barrowfields, Kingstones, Cinderholt drawn); Bramblewick's tarn left as is.
  **Nothing is built.** Building means wider / repathed rivers, bank faces, scarps
  and bigger scenery: every board re-laid and re-simmed, a chapter at a time, one Greenwood board first.
- **Water** (`src/render/waterlook.js`: the shared 7-step ramp per chapter kind, `waterLook`, `waterPal`,
  `shallowsLit`, glints capped at pale gold; water.js; coast.js): rivers shelve from pale shallows with the
  bed showing (point bars inside bends) to a dark channel; baked flow streaks that slide downstream, foam
  collars and V-wakes at rocks and timber piles, standing waves in narrows, eddies inside bends, a wet edge
  and the far bank's reflection, banks that swap lit / shaded sides under an eastern sun; ponds shelve too.
  The sea: sand, pale, teal, navy bands; swell in sets; near-white surf that runs up the sand and drains to
  a wet sheen; glints on the sun's side. Live cost about +0.1 ms (rivers) and +0.12 ms (sea) a frame.
  daygrade.js's static water glints were dimmed (`GRADE.glint` 0.16) and kept off bridge parapets.
- **Bridges** (bridge.js): grained planks with nails and butt joints, flagged stone decks, weathered
  parapets, lit arch undersides, wet piles, snow on Rime spans, lit from the sun's side (keyed on `DAY.id`);
  `bridgePiers()`; the near rail / parapet is a front layer sorted with the actors
  (`pushBridgeFronts(drawables, ctx)` in draw.js), so walkers on a deck pass behind it.
- **Ground** (world.js, road.js, apron.js): a long rise-and-fall field lights the turf toward the level's
  sun (`reliefOf`, `hillTone`), verge and bank grass, wildflower drifts, bluebells under the wood, a
  footpath, trampled earth at the spawn and gate, redrawn hem bushes (the apron uses the same sprite), a
  road with a cross-section, clods, a crumbled edge and damp lows (no lane ruts), fen hummocks.
- **Foliage** (scenery.js, scenery-gwpix.js): `leafClump` with serrated, dithered leaf masses; four oak
  kinds by seed (round, tall, spreading, birch; `oakTree`'s optional `form`), boughs, bark, ragged sky
  holes; five-tier pines; streamer willows; the edge wood with a cool deep interior, taller crowns and
  brambles; rocks with cracks, moss, lichen; fairy ring, fallen log, bracket fungus; the Gullwick tower as a
  coursed ruin; a slow crown sway on lone oaks and willows (`SWAY_ON`; never watched in motion).
- **Greenwood pieces** (scenery-vale.js, pix/vale-pix.js): the mill wheel sculpted (12 baked frames),
  pixel smoke, the upturned boat, haywain, standing stones with planes, lichen rosettes and carvings, net
  rack, lobster pots, skeps, a cottage garden variant.
- **Iron** (scenery-iron.js): the war camp (lashed stakes, lit logs, gate torches), cushioned paving flags,
  crags as ledged blocks, the King's tower, ridge tents, beacon. **Rime** (scenery-rime.js): snow as
  wind-carved dunes lit by the level's sun (read by their shade: a first try with line cornices read as
  scribbles), wind tails, tracks; spruce, longhouse, rack, boat, gate pelts and shields, rune staves,
  whale-rib arches, icicle curtains. **Hollow** (scenery-hollow.js): sculpted reed beds, bog pools and
  wisps on fen pixel water (`fenWater`), stepped halos (`stepGlow`), the barrow gate mound, crows, grave
  offerings, rusted fences, the throne in water, relic reflections from `waterLook`.
- Lessons: the built-in browser caps tabs at about 9 (agents without a tab work blind: the lead checks
  their work in the game); eleven agents fill the disk with 2-3 MB shots (have them delete scratch PNGs)
  and can kill the shared dev server (restart with `preview_start` "crownguard"); timings taken while
  many agents run swing 2-10x (compare old and new side by side in one page).

## The water pass (2026-10-04, owner request)

"Rivers in the world map don't blend with the oceans or lakes ... more
movement in the water on the levels ... the ice in the north could look much
better." Four artists by file (mapArt.js water, water.js, coast.js,
scenery-rime.js + water.js's ice branches); the rules are in the style guide
("The water pass", "Ice on the water", "Water meets water with one
outline"). Engine side: `actions.js` keeps halls off a river mouth's funnel
and fan (`riverMouths()`, render/water.js). Pending the owner's playtest:
the swell's speed and crest contrast, the river marks' density. The sea's
ice sheet is capped at `SEA_CAP` 11 px (scenery-rime.js) so a River Watch
skiff, rowing 16 px out, always has open water under it. The only campaign board with a river AND a coast is none: the
estuary shows on the test board `rimefjord` until a level gets one.
Lesson: the session limit cut three of four agents off; resume a cut-off
agent with a tool-call budget instead of starting a fresh one.

## The ground's first big pass (from "The roster and scenery concept round", 2026-11-14)

- **Ground and trees: C** (bolder), "but don't make the lanes in the road so obvious".
  The castle wall in that sheet was a stand-in: the castle gets its own concept round.
- **The other chapters' ground** (second concept page, "Crownguard Environment Concepts: Iron,
  Hollow, Rime"; renderers `concept/scenery-{iron,hollow,rime}.js`): **Iron B, Hollow B,
  Rime C.** look-c.js's `turf` (Iron) and `marsh` (Hollow) dials were eased to half the push.

**The ground in look C** (2026-11-14, three Sonnet artists, pending the owner's look):
`src/render/look-c.js` (a leaf module: no imports) holds the per-kind dials `LOOK_C`
(grass / turf / marsh / snow / ash: sat, spread, hue, dark) that world.js, groundblend.js
and apron.js read through `punchRamp` / `punchCols` / `toneOf`, plus `rich()` for leaves
(scenery.js re-exports it). Too loud? lower `grass.sat` / `grass.spread`. road.js: richer
dirt, stronger worn verge and pebbles, NO grass crown, ruts faint and broken (owner). The
Greenwood's oaks, pines, willows and vale pieces got bigger lit crowns and ragged cast
shadows (scenery.js, scenery-vale.js); Iron's trees share `leafClump` / `pineTree` and got
some of it. Then each chapter in its own pick: Iron B (scenery-iron.js: spruce, Scots pine,
crags, drystone wall and milestone re-sculpted in pix/pix.js, dappled cast shadows), Hollow B
(scenery-hollow.js: flags, wet sheen, peat, shadows, stepped wisp glow), Rime C
(scenery-rime.js + road.js's snow branch: blue-violet lee, bigger snow-laden spruce, rocks
with a dark body; a forest-depth shade bug fixed). Still old: bushes (world.js / apron.js
`bushSprite`), the gate threshold, the Rime longhouse / rack / whale bones / ship, the Iron
wall's stile post. rimewatch / rimefjord are the old Frostfang boards: check the Rime on
frostwake / whalebone.
