# The maps' art from PixelLab (concept round 1, the Greenwood, 2026-12-27)

Owner: "get pixel lab to start generating the elements ... for the actual game maps ... Trees, road textures, WATERRRR, broken
castles, set pieces". Nothing is in `src/`: a lab page swaps the scenery inside the real running game. The owner has now picked every Greenwood map piece (2026-12-29); the castle is still being drawn in its own session.
Page: private Artifact "Greenwood maps by PixelLab" (slug 4f62794f-34c1-4673-a4bd-5922c7b17e79, comment boxes).

## How pictures follow a layout that is data
- **Ground, road, river, beach:** PixelLab paints ONE 512 x 512 sample at our scale over a flat colour guide (`paintings/guide*.png`).
  `tools/quilt.py` + `ground.py` build each board from 28 px pieces of it, picked by distance to that board's real road / river / sea
  and joined on least-difference seams. Pixels are only copied. ~15 s a board, 0 generations, so a changed layout costs nothing.
- **River motion:** PixelLab animates three 256 px windows of the sample (16 frames, first = last, 2 generations each,
  `paintings/wC0-2`); the quilt's source map replays them on every river.
- **Sea motion:** PixelLab's windows tear along a long beach (256 px is its limit), so `surf.py` slides the still's own pixels along the shore.
- **Standing things** are sprites stamped 1 art px to 1, never scaled. Birch, old oak and willow came out yellow: hue shifted (`recoloured/`).

## Rebuild a board
Dev server up, then in an empty work folder: `node <tools>/export.mjs . <realm>`; `python3 <tools>/ground.py <realm>`
(a coast board: `ground.py <realm> still`, then `surf.py <realm>`). Still only: copy `c_<realm>.png` to `greenwood/round1/boards/<realm>.png`.
Water frames (`boards/*_w<n>.png`, ~0.8 MB each) are git-ignored: rebuild them. Checked: Millrace and Gullwick rebuild byte-identical.
Look: `pxl-map-lab.html?realm=<id>&water=16&towers=...&behind=0` (its header lists the rest; `water=0` without frames; `px=0` = today), painters in
`concept/pixellab-map.js` (hand-placed `PLACES` for the first three boards). `tools/shot.mjs "<query>" ...` shoots several at once.

## The colours: shadows are darker shades of the same colour (owner, 2026-12-27)
Owner: "Pixel lab is a lot darker. On our side the shadows are conveyed with darker shades of the same color, but in pixel lab they are dark dark
shadows ... loses some of its whimsy. Remember the idea was like dark fantasy designs with lighter and more vibrant colors." **This is the rule for
every map picture, and for prompts** (say it when asking PixelLab). `tools/tone.py 1 2` (~12 s, 0 generations) gives each near-black pixel the hue of the
lit colour near it and lifts it, leaves most, into `greenwood/round1/tone<n>/` (git-ignored: rerun it); the lab shows it with `tone=1|2`.
Pixels darker than 0.35 (OKLab lightness): today's game ~6%, as painted ~12%, strength 1 ~5%, strength 2 ~2-3%. Strength 1 recommended; awaiting the pick.

## Calmer, and a new sea (owner, 2026-12-27)
Owner: "Possibly it's too busy now as well. I liked it on its simpler side so that the towers stand out more", and of the ruins "again it's like a contrast
thing". `tools/tone.py 3 4` (0 generations, ~35 s) = strength 1's colours, specks filtered into the tone round them, light and dark moved closer, then
every pixel snapped to a short colour list (`snap`), without which it reads blurred; the lab's `tone=3|4` also drops half / four fifths of the small pieces.
3 recommended; 4's mills and ruins fade. **Ask PixelLab for plain, uncluttered ground from now on: towers and figures carry the detail.**
The sea was turned down ("let pixel lab have some fresh tries of its own design ... I never really liked it"); the river "looks great". Four new seas, 256 px,
16 frames each (`greenwood/round1/seas/<Lagoon|River|Free|Rollers>/`, jobs `sea2.json`, `sea2mv.json`, 48 generations): Lagoon recommended (simplest, brightest),
Rollers weak (its foam goes messy mid-loop). Not laid on a coast yet: do it for the pick only.

## The owner's picks so far, and the sun (2026-12-27)
- **"Brighter 1 is the vibe very nice! Still a bit too busy though on the road texture."** Then "Quiet road is great": **`tone.py 5` is the Greenwood's look** (`6`, nearly one colour, is unused).
- **No birches in the Greenwood**; the evergreens were "reading too blue": `tone.py` `green()` turns their teal to green (every tone). `tries/birch` is kept, unused.
- **Broken towers and castles: "Looks good."** The river: "looks great". Said before the Calm versions (tone 3) were on the page.
- **Lighting works on these pictures** (asked: sunset on ruins, trees, bridges): in the lab `sun=golden|sunrise...&light=1`. The game's own code does it: `shadowItem` /
  `shadowExtras` hand sceneryday.js each picture's silhouette for its long shadow, `sunRim` lights the sunward edge, daygrade warms the board; under an eastern
  sun trees, rocks and ruins are mirrored so their painted light sits on the sun's side (houses and mills are not). The painted shading itself stays put; PixelLab
  normal maps (as the heroes have) could reshade ruins and trees, not tried. Weak: the wood's shadow over the meadow is heavy at golden hour. Storm, fog unseen.

## Forest entrances instead of caves (owner, 2026-12-27: "just dense forest entrances instead of the caves for the goblins")
In the lab, `wood=1`: our own trees stood close along the road's first 74 units, the near side's crowns over the road, green shade under them in hard steps; works
on any board from `posAt(0)` / `posAt(70)`, 0 generations (recommended for most maps). `wood=2|3|4`: PixelLab's showpieces (`tries/wood/0-2`: oak arch, leaf tunnel,
hollow; 256 x 232, 10 generations each, `jobs/wood.json`), each cut into a back and near parts (`MOUTH.front`) so goblins walk out THROUGH it. Weak: the hollow's skull
and banner fall off Wolfrun's board edge. In the game this needs a new `REALM.spawn` kind (the lab's "wood" only works because no crag is baked for it).
Also approved the same day: "Small pieces and rocks" and "Not used yet: caves and bridges" ("They look great!"), the 4th mill ("I actually like that 4th mill house!",
now on Millrace, Greenwood 4), side-turned cottages. Our own artists drawing instead: "maybe not" (much usage to save few generations): **PixelLab draws the map art.**
**Picked: the plain dense forest (`wood=1`), "Looks good."** The oak arch, leaf tunnel and hollow are turned down: "Some enemies are walking over the trunks"; the
tunnel is "cool in theory but same problem". The column is three lanes wide (outer lanes 21 off the centre line, plus the bodies): any arch or gate over the
road needs an opening wider than that, checked with a full wave walking through, before it is shown. 
## Third round of notes (2026-12-27): the sea on the coast, wide entrances, light maps, black in the deepest shadows
- **Sea 2 (`seas/River`) is the Greenwood's sea.** `ground.py <realm> still dry` lays the board without a coast, then `coast.py <realm>` bends PixelLab's 256 px sample along the smoothed
  shoreline: straight columns where the coast runs across, nearest point round the turn. Pixels are only copied, all 16 frames play, 0 generations. It turns back at column 200 so the big rocks do
  not stand in mirrored pairs everywhere (one pair is left). `boards/<realm>_sea.png` marks its pixels: tone.py leaves their colours alone. The drawn shore is smoother than the engine's by a few
  units: match them before it ships. In the lab always pass `water=16` on a coast, or the game's own shore lines show through. Sea 4 is for the Rimewater (its foam needs mending), Sea 3 is out.
- **Wide entrances** (`tries/gate`, lab `wood=5|6|7`): what made PixelLab get the geometry right was a flat LAYOUT SKETCH as the first reference (`jobs/gate.json`; far trunk foot at a third of the
  height, near trunk lower and further left, everything between open) and saying who must fit through. `gate.py` matches the greens to our oaks, gives the tunnel the hollow's dark, and splits off
  the parts nearer than the road (`<i>f.png`). Tested with a packed wave of orcs. They fit roads that leave the wood going right, centre line at y 112 to 122: The Barrowfields (Greenwood 8),
  Blackbriar (13), The Goblin Warrens (15), Gullwick Sands (3), near enough Cinderholt (14); lower roads would show their flat top edge, roads going down the screen need their own drawing.
- **Black shadows:** `tone.py 7` = 5 with each picture's darkest few percent taken down to near-black (about 10-20% of a piece, against 0 in tone 5). The ground stays as tone 5.
- **Light maps:** `normals.py`, one picture a call (0.1 each; "lite" looked the same as "pro"; submitted too fast they fail with "wait longer", the script asks again). The lab's `relight`
  (concept/pixellab-map.js) is the heroes' recipe, stronger, in hard steps; the warm edge is 0.3 on leaves (at 0.8 the wood turned to autumn), 0.8 on stone. `relight=0` turns it off.
Spent so far: 281 + 48 (seas) + 30 (entrances) + 45 (wide entrances) + about 8 (light maps) + 36 (waves on the rocks) = 448; 2,929 left.

## Fourth round of notes (2026-12-27): waves on the sea rocks
- **No rings round rocks** (owner: "The circle ripples on the rocks look unnatural ... looks like the rocks being dropped in", they want "waves hitting"). The word "rings" in our own prompt made them, but
  PixelLab closes foam into a ring round anything standing in water even when told not to; whole-sea retries (`seas/rocks/rkA|rkB|rkC`) were too wild. What works: the sea WITHOUT its rocks
  (`tools/searocks_cut.py` lifts them out; `seas/River2`, 16 frames), and each rock animated alone on transparency at 64 px (`seas/rocks/<rock><take>.png`, 13 takes, 2 generations each,
  `tools/jobs/searocks.json`). `tools/searocks.py` wipes the spent foam on the seaward side so only what runs on to the beach stays, lays a good wave on other rocks of the same size, and stands
  the rocks along the shore, struck at different moments. `coast.py <realm> low|splash`: the owner PICKED **low**, and "I like rock wave animation 8 ... too" (`big2`, the
  roller with the thick curl): every other big rock takes it in the low set (`big8`). PixelLab drew it coming in on a diagonal ("now it's coming from a different angle you goose"): `straight()` turns its foam 36
  degrees, frame for frame, so every wave rolls in square to the beach. Check any new wave for its direction first. Splash is kept, unused.
- **Filming a coast: `frames=16&dt=190`** (the sea steps every 190 ms of GAME time, a river every 110; `dt` in the lab counts game time now; play the film at 237 ms a frame, the game's own pace).
  The first two clips shown used 111 and played half the loop: check that the last frame leads back to the first.
- The sample joins itself along a least-difference seam now (`ring()` in coast.py) instead of being turned about: mirrored stones looked like faces. Rocks only stand where the shore runs across the
  screen (the waves are drawn coming from below).
- **The wide entrances are dropped** ("Let's drop them for now"; "Close tree is off the ground"): plain dense forest on every Greenwood map. `wood=5|6|7` and `tries/gate/` are kept, unused.
- **Approved:** light maps ("GAH DAM those light maps look good"), black in the darkest shadows ("Very nice"), all four maps together ("Looking real good"). **To do when it goes in the game:** the cast
  shadows on the ground ("Our shadow artist will need some updating"): sunset.js / dayshadows.js / sceneryday.js cast for today's sprites.
- Show the owner EVERY variant PixelLab sends back, the unused ones too ("Sure show me all the variants you get back").

## The castle and the animals (2026-12-27, owner: "Go ahead and do the castle too"; "the little animals ... I don't want to lose those")
- **Three castles, all TURNED DOWN (see the next section)** (`castle_raw/`, five pictures at 384 x 688, 25 generations each, `jobs/castle.json`, `castle2.json`; `tools/castle.py` cleans them into `tries/castle/`). A today's castle repainted
  (exact layout), B round towers (weak: narrow gate, crews off the round tops), **C the old storybook castle (recommended)**: big mossy stones, sandy floors, ivy, blue roofs, a timbered keep.
  What held the layout: A's own picture as the layout reference for the second B and C; a flat colour sketch alone was followed loosely.
- **C fits any board for 0 generations:** `node tools/drums.mjs <realm>...` prints where the gate and towers stand, `python3 tools/castle_run.py <tone dir> '<that json>'` stands the gate and copies of its lower tower there, each cut out
  along its own battlements over the plain wall of the one above. Lab: `castle=A|B|C`, `works=1` (every crew), `calm=1` (no wave). Run castle_run.py again after every `tone.py 7`.
- C still needs: four damage looks, light maps, gate torches, flags, birds' perches, the wall past the board's edge, a wider arch (40 units against the road's 54), the upper ballista 14 lower and the sentry's walk moved.
- **Animals:** the lab had switched the game's own off with the old scenery. `concept/pixellab-animals.js` brings them back as PixelLab's drawings (`tries/animals/<animal>_<move>.png`, 16 frames of 64 px, foot at 32, 56;
  `animals_raw/` every still sent): hens, rooster, chicks, cat, sheep, goat, pig round the cottages (`YARDS`), a doe or two and a stag that step out of the wood, graze and go back in, rabbits, ducks. They run from foes as today's do. **The deer are approved** ("Love that they run away ... Great touch").
  Robins, butterflies, squirrel, owl and fireflies are still the game's own. The fox is animated, not placed. Small animals were redrawn smaller by `/v2/resize` (`tools/animals_small.py`, 1 each) to stand right beside a soldier.
  A 32 px `create_image_pro` call sends 64 tries for 10 generations and wanders off the subject: the cat call brought a whole farm.
Spent: 448 + 125 (castles) + 103 (animals) = 676; 2,701 left.

## The castle, built again from pieces (2026-12-27; TURNED DOWN)
- Owner: "Not good. I didn't want you to use PL generations. I wanted you to draw the castle that we have now, from the more top down look but drawn by you." Next: `art/briefs/castle-topdown.md` (a session of its own).
- Owner, on `castle-new.js` below: "Can you try again? Instead of tracing exactly take some more liberties but keep the general layout. Pay special attention to things like the roofs, which right now
  just look like flat triangles. Show me your best." Lesson: "use as much usage as it takes" did NOT mean generations; ask before spending them. Don't show that one again.
- **`concept/castle-r3.js`**: PixelLab drew every piece (walls, round towers, turrets with cone roofs, keep, gate, town houses); code cuts and stands them down the right edge for any board: wall stretches between the tower
  feet, the gate on the road's end (`DX`, `GN`, `GS`), towers every 120 or so (`wallDrums`). `standing(gy)` lists every piece in order. It also builds the land past the board (`bakeCastleRun`). Bakes in ~60-120 ms.
- Pictures: `greenwood/round2/castle/raw/` -> `python3 tools/castle_pieces.py` -> the cut pieces + `pieces.json`. `normals/` = PixelLab light maps (the level's sun turns the shading); `damaged/` = a battered drawing of
  14 pieces, swapped in tier by tier (`worn`). Prompts: `tools/jobs/castle_*.json`. An eastern sun throws the pieces' shadows west (`dayGroundShadow`).
- What made it work: one piece a picture ("filling the whole picture"), the approved halls as the style, and today's layout only as a plan. `/v2/resize` upwards changes the style: ask again bigger instead.
- See it: `castle-new-lab.html?mod=castle-r3&...`, or `newcastle=r3` in a `tools/shot.mjs` query (the real game). Page: `tools/page_castle_r3.py`. Its before / after slider moves by pointer events on the whole picture: an invisible range input does not drag on an iPhone (owner: "Slider isn't working on my phone"), so copy this one, not the older pages'.
- Looked at: Greenwood 1, 3, 4, 9 at noon, sunset (1, 4), sunrise (1), three damage stages, goblins at the gate, a storm on Ironford (Iron 13), the Blood Moon on Bellmarsh (Hollowfen 4), fog at a phone's size. Not on a real phone; no sims.
- **To do when it goes into `src/`:** foes should walk into the arch (they vanish at x ~736, on the paving); the ballistas stand a little off the engine's bolt starts, the bowmen and wizards moved too; the masons may find
  no spot on some boards; crews turn too orange at sunset / sunrise; the town behind is Greenwood green in every chapter; the crews are the older drawings.
- Spent: 680 (castle). Total 920 + 680 = 1,600; 1,777 left (refill January 23).

## The castle: today's layout, redrawn by us (2026-12-27, after both PixelLab rounds were turned down)
- Owner: "I honestly was happy with the older layout we had. Maybe you could try redrawing it in the new style". Don't offer castles A-H again. Then TURNED DOWN: traced too exactly, flat triangle roofs (see the section above).
- **`concept/castle-new.js`** is a copy of `src/render/castle.js` with the SAME geometry (walls, towers, gate, keep, crew spots, damage tiers, `bakeCastleRun`, the day's light): only the painters changed. If picked, it is copied over
  `src/render/castle.js` (put its imports back to relative ones and drop the `?roof=` knob). 0 generations.
- **What makes the look:** every tone snaps to a hard ramp read off the approved ruins (`ST`, `tone`), sandy limestone floors (`SAND`), one near-black line, stones you can count laid by the face's own height (`stoneAt`: on a west face the joints lean
  as its corners do), chunky merlons (`block`), leaf-by-leaf ivy in a few clumps, taller tiled roofs, crown banners beside the gate, no dithered washes or speckled moss. The ground at its foot takes the new meadow's greens.
- See it: `castle-new-lab.html?realm=&hp=&works=1&y=&h=&z=&tag=` (today | redrawn, `only=1`), or in the real game with `newcastle=1` in any `tools/shot.mjs` query (it serves the file in castle.js's place; `roof=red` for red roofs). Page: `tools/page_castle_redrawn.py`.
- Checked: The Vale Road (Greenwood 1), Millrace (4), Gullwick Sands (3), sunset, sunrise, all damage tiers. NOT checked: storm, fog, Blood Moon, a phone, other chapters' ground. The wall's crews and ballistae are still the older drawings. Bake ~20% slower.

## The castle started over; villagers and dogs (2026-12-27)
- **The five castles below are turned down too** (owner: "Yeah I don't really like that").
- **Castles A, B and C are turned down** (owner: "Castles are bad and need a while fresh round"). Diagnosis: they were drawn nearly from overhead to fit today's layout, a floor plan beside towers, trees and
  cottages that all show their fronts. Don't offer them again. `castle.py`, `castle_run.py`, `drums.mjs` belong to them.
- **Five new ones, TURNED DOWN** (the castle is now the castle session's, branch `claude/castle-topdown`: the owner likes its Walled Town and cities) (`tries/castle2/D|G|H|E|F` = Castle 1 twin gate towers | 2 timber gate (recommended) | 3 great keep | 4 white castle | 5 hill castle; `jobs/castle3.json`, 25 generations each, right almost first time).
  What made them good: the approved HALLS and cottages as the look-and-camera reference (`castle_raw/cas3_style.png`), a place picture with an empty strip (`cas3_place.png`), "towers STAND UP, NOT a floor plan", and no layout to follow.
  Lab `castle=D|E|F|G|H`: the gate stood on the road's end, archers on the open tops, our wood filling the rest of the strip (the castle need not run the board's full height).
- The pick still needs: a gate as wide as the road (54 units; all five are ~20), its foot (the picture ends behind trees), spots for every crew, what a high gate does (Gullwick Sands (Greenwood 3) cuts its top off), light maps, damage looks,
  flags, torches; the engine's `wallSlots` / `towerDeck` / shot points then move to it. The lab lays fresh ground at the gate over figures (x from 704): not for films of goblins going in.
- **Villagers and dogs, APPROVED 2026-12-29** ("Love the villagers and dogs very nice"; first asked: "get some doggies in there too. And some village people no? They would also run and hide when the goblins come"): farmer, farm wife, child, collie, hound, three moves each (`jobs/villagers.json`,
  `villagers_moves.json`). In `concept/pixellab-animals.js` (`HIDES`): one sees a foe, the whole house runs; round the cottage to its door, never through the walls; a dog barks 2 s first; out again 7 to 11 s after the last foe. Foes ignore them.
  People are taller than the cottage doors, so they fade at the step.
- **For later** (owner): sometimes the farmer helps fight, "he becomes a militia man basically". On the wishlist in CLAUDE.md; not built.
Spent: 676 + 150 (castles) + 94 (villagers) = 920; 2,457 left.

## Costs (281 generations this round)
- Up to 128 px: 10 for 4 candidates (64 px: 16 candidates). 129-170 px: 15. A 512 px ground: 25 for one. A 256 px 16-frame loop: 2.
- 16 different 64 px props in one call: 10 (`create_1_direction_object` with `item_descriptions`, `tools/small.py`; PNGs from
  `api.pixellab.ai/mcp/objects/<id>/download`, no other host needed). Prompts: `tools/jobs/*.json`; `tools/run.py <jobs.json>` submits and downloads.
- Estimate: 150-200 more for the Greenwood, ~250 for each other area, ~1,200 in all.

## Hand-made from a PixelLab reference (owner's question)
One oak drawn in code by an Opus artist looking at `tries/oakA/0.png`: `concept/pxl-handmade-oak.py`, `greenwood/round1/handmade/oak.png`.
0 generations, ~290k tokens. Leaves nearly match, bark and roots a step behind. Advice given: fine for trees, bushes and rocks; keep PixelLab for
ground, water, ruins and buildings (not tested by hand).

## Weak / not done
- Bridges, the cave mouth, the toll huts and the castle wall are still today's art. New caves and bridges are in `tries/`, unused: a bridge
  must follow `art/BRIDGES.md`, the cave where the foes walk out.
- Cottages and three of the four mills stand corner-on; the halls face front.
- Sun from the upper left only (noon). Other suns, storm, fog, the Blood Moon, the margin past the board, phones: not seen. Frame cost not
  measured; 16 whole-board water frames are too heavy to ship as they are (pack only the water).
- Set pieces need `blocks` (ground no hall can take) and a re-sim when they go in.

## Lessons
- Heavy wheel ruts in the sample chop into straw: ask for smooth packed dirt, and give the road's middle a plain dirt picture.
- Dark scraps near an edge get repeated everywhere: clean the sample, not the boards.
- A lab must import the game's modules statically, or it registers painters on a second copy and shows today's art.

## The castle from above, three variations (2026-12-27; PARKED: "I don't like any of them"; 0 generations)
- Brief `art/briefs/castle-topdown.md`. Private Artifact "Three castles from above" (https://claude.ai/artifact/3Gm3nAk6Z6u2mVsKaTXJTw, comment boxes): 1 today's castle fixed, 2 looser (recommended), 3 a small gate fort in the wood.
- **`concept/castle-td-kit.js`** is a height map seen from one camera (tops in plan, a south face as tall as the thing is high, a thin west band): roofs, walls, damage and the level's sun shadows all come from the heights, so
  no piece can show a front view. `concept/castle-td-live.js` `makeCastle({ plan, spots })` adds crews, flags, torches and the game's exports; `castle-td-1|2|3.js` are the drawings; `castle-td-tile.html` the tile test.
- In the real game: `newcastle=td-1|td-2|td-3` in a `tools/shot.mjs` query (two queries a call; more time out). Page: `python3 art/maps/tools/page_castle_td.py shoot`, then `build <out> art/maps/tools/page_castle_td.json`, then `scripts/page-comments.py`.
- Lessons: a hip roof seen from above reads as an envelope (use cones, or a gable whose ridge runs off the board with a stone gable end); kerbed square lawns read as hedge boxes; the yard must not be the road's colour.
- If picked: some crews' feet move (each file's `spots`), so `src/data/castle.js` and the shots' starts follow; first bake 0.8-1.8 s in headless Chromium, to be cut; other chapters need their own ground; not seen in a battle, a storm or on a phone.

## Five new castles in the round (2026-12-27; THE OWNER LIKED 4, THE WALLED TOWN; 0 generations)
- Owner: "Park it for now I don't like any of them. Actually give me five totally new takes. Make them so crazy good and detailed and perfect make no mistakes. Do whatever you want with the perspective." Brief `art/briefs/castle-five.md`; one Opus artist a castle.
- **`concept/castle-3d-kit.js`** is a small 3D pixel renderer (its header is the manual): real solids seen from a slanted camera, painted in hard tones, with a shadow map from the level's sun, openings with depth, battlements over the men's legs, damage bitten out of the solids. `makeCastle3({ pitch, plan })` returns the game's own castle exports, so `newcastle=3d-<n>` in a `tools/shot.mjs` query shows one in the real game.
- 1 Crown Citadel (cream, blue spires, waterfall) | 2 Lake Castle (drawbridge, copper roofs) | 3 Mountain Gate (cliffs, two stone knights) | 4 Walled Town | 5 Black Keep (gothic, violet windows): `concept/castle-3d-<1..5>.js`.
- Private Artifact "Five new castles" (https://claude.ai/artifact/GidxxWERHYFoh4mAiNsdTe, comment boxes; 1 recommended). Page: `python3 art/maps/tools/page_castle_five.py shoot [castles] [pictures]`, then `build <out>` (words in `page_castle_five.json`), then `scripts/page-comments.py`.
- Lessons: the flat plans failed because everything else on the maps stands up; stone people with faces do not read at board size (helms do); a low sun's long shadow must thin out before the painting's edge; keep crews 13 units apart (a man's merlons can cover his neighbour).
- If one is picked: crew spots move (muzzles follow), the 1-3 s bake must be spread or done ahead, foes should vanish inside the arch (x ~736 today), other chapters need their own ground.

## The Walled Town's gate, and a city for every chapter (2026-12-28; LOVED, WHICH ONES IS OPEN; 0 generations)
- **The angle** (owner, 2026-12-29: "a little less steep, so the lower edge doesn't touch the right side ... Not too much though ... these are incredible and I love them. They need a bit of fine tuning"): `GATE.TURN` 56 -> 62 in the
  Walled Town and seven cities, 60 -> 65 in the Lantern City (its camera is lower). The lower tower's right edge is x ~835 of 840. The south wall's end follows the tower (817, gy + 42), and the gate house's outer end, now in sight
  beside that tower, is painted as wall stone (`stones`: before, it took the tunnel's black). Everything else follows `GATE`.
- **The same day's fixes** (owner: "we can drop the knife sharpening guy from the top he's unnecessary up there", and the page's weak spots): no mason or block on any wall (`masonAt` in `concept/castle-td-live.js`; the Masons' Guild itself is untouched);
  the arch's ring widens toward its steep side (`Rw`); no halberdier pacing the wall either (owner, 2026-12-30: "take off the halberd guy that patrols the top"; `beat` in the same file; the Gate Guard on the road stays); the Forest Town's folk walk (drawn live, 4 steps); the Stilt Town and Lantern City calmed.
  The wall's archers, wizards and guards are left alone: another session redraws them (owner).
- Owner, on Castle 4: "I fux with it. Let me see a version where the the gate actually spans the road correctly. And then some variations on the cities including for things like in the rimewater and the hallowfen since the environments will be different there." Brief `art/briefs/castle-cities.md`; one Opus artist a city, then two Fable mistake hunts.
- **The gate** (`concept/castle-3d-4.js`; `-v1` is the one the owner first saw): an arch over the whole road, a tower on the grass each side. Every city lifts its numbers (`GATE`, `spanGate`, `archZ`).
- **Foes walk UNDER the arch:** `info.pass` = polygons whose castle pixels are laid with the ground (`castle-td-live.js` `cutPass`), so walkers draw over them and the arch over the walkers. Its top must be `gy - 98` and the torches above heads, or tall foes lose their heads by the north tower; board trees must keep out of that tower's box; under the Blood Moon the piece needs `northAt` (city-h1 / h2) or it goes red with a hard edge. See it with `through=1` in `tools/shot.mjs` (foes march on through the gate; the real game still ends them at x ~736).
- **The cities** (`concept/castle-city-<id>.js`, `newcastle=city-<id>`): g2 Forest Town, g3 Hill City (Greenwood) | r1 Harbour of the North, r2 Timber Hold (Rimewater) | h1 Stilt Town, h2 Lantern City (Hollowfen) | i1 Forge City, i2 Royal City (Iron; made for The Citadel Gate, Iron 15).
- **g2, the Forest Town, is built into the game on Greenwood 1-7** (2026-12-30; CLAUDE.md, "The Forest Town stands in the castle's place"; `art/maps/cities/forest.json` is the packer's record). Its file and castle-td-live.js now also serve the bake: rebuild after editing them.
- Private Artifact "The gate and the cities" (https://claude.ai/artifact/SwRU5QVFi11Mv6RohC5MmB, slug d20db552-fa7c-47ce-baab-5fa0b0e9fca2, comment boxes). Page: `python3 art/maps/tools/page_castle_cities.py shoot [gate,g2,...] [pictures]`, then `build <out>`, then `scripts/page-comments.py`. Suggested: one city a chapter, the Royal City kept for the last level.
- What the hunts kept finding (check these first): a wall that stops or hides behind a tree (reads as a way in), an unbarred arch or outside stair, a mason's bench hanging off a narrow walk, anything hung low in the arch, water with no way out, round lattice "waffle" roof holes (use city-r2's rafters), villagers bigger than their doors.
- Before one goes in: move the crews' shot points, end foes inside the arch, clear scenery from the gate's box, bake ahead (1-4 s), no foot dust past the road's end (`footfall`, it shows on the dark floor), and try a phone, a blizzard and every board.
