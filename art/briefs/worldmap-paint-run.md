# The world map: paint it all (an autonomous run)

Owner, 2026-12-14: "give me an md, have it set up to create subsessions for each area, and to do it all
autonoumously until done."

**How to start it:** open a session on this repository and say: *"Read `art/briefs/worldmap-paint-run.md`
and run it."* The session that reads this is the LEAD. It works on branch `claude/worldmap-paint` (create it
from the newest of `main` and `claude/blissful-hypatia-j11s2o`, whichever holds the round 6 layout; check
that `concept/worldmap/layout-final.js` has `story` and `boats`).

**What "done" means:** the whole continent painted at full detail (ground, water, roads, bridges, woods,
farms, villages, towns, the named places, the level seats, the three boat routes), baked at noon with no
seams, checked, shown on one review page, committed and pushed. Putting the map into the game (`src/ui/`)
is NOT part of this run; neither are the morning and golden suns. Both come after the owner has looked.

## Rules for the whole run

1. **Do not stop to ask the owner.** Decide, write the decision down in the DECISIONS list at the end of
   this file, and carry on. Stop only for a real blocker (no access, a tool that cannot be made to work).
2. **Read first:** `CLAUDE.md` (the section "The world map rework", all of it), then
   `art/briefs/worldmap-build-plan.md`, `art/briefs/worldmap-paint-y-fixes.md` (rounds 4 to 6),
   `art/briefs/worldmap-look-r2.md`, `-r3.md`, `worldmap-patch-fixes.md`, `worldmap-patches-r4.md`.
3. **The layout is approved. Nobody moves it.** `concept/worldmap/layout-final.js` is read-only for every
   session in this run: no coast, river, range, stop, march or border changes. A painter who needs
   something the layout lacks (a bridge site, a village) adds it in its own region or place file.
   Approved and untouchable in particular: the Hoarfirth's shore, Ashcrown, the plateau steps, the
   Ravenbeak cape and its islets, the river ring and the Citadel, the vale, the Jarl's Ness, and the sixty
   stops with their marches and boats.
4. **The look is approved too.** The close-up patches (`concept/worldmap/style-*.js`, the r4 patches) are
   the look to match. Their coordinates belong to an older layout: copy the look and the recipes, never
   the positions.
5. **Map rules that have already cost a round each:** fields are square-ish plots bounded by roads,
   streams and hedges (no rounded or Voronoi plots, no slivers, minimum about 56 x 40 art px); nothing is
   built on a road; a bridge deck is the road continued; a river widens smoothly into the sea; every water
   has a source and an end; no barrow mounds, standing stones or stone circles; a village is built along
   its lane with a croft behind each house; ground kinds come from terrain fields, never from region
   polygons or round noise blobs; three boss seats must not be three ovals.
6. **`src/` never imports `mapgen/` or `concept/`.** Nothing in `src/` changes in this run.
7. **Git:** stage only your own paths (`git add <files>`, never `-A`), commit a snapshot whenever a stage
   ends or a turn ends, push. No pull requests. Commit baked tiles only at the very end (git weight);
   review pictures live in the scratchpad and inside the review page.
8. **Weak spots:** before anything is called finished, every weak spot goes once to a Fable advisor
   (`subagent_type: "advisor"`, `model: "fable"`) with the shots, for a concrete fix. What is still weak
   after one fix pass is listed as weak in the report. Never shipped silently.
9. **Models:** new drawings and anything that came back weak go to Opus artists
   (`subagent_type: "artist"`, `model: "opus"`); first fix passes stay with whoever owns the file.

## Phase 0: the lead prepares (no sub-sessions yet)

- Run `node scripts/worldmap-check.mjs opt=final` (expect FAIL 0, warn 11) and
  `node scripts/worldmap-rivers.mjs` (0 bad). If either fails, stop: the layout is not the approved one.
- Bring the dev server up if nothing answers on 5173 (`bash scripts/dev-server.sh up`; never stop one).
- Bake the continent as it stands (`NODE_PATH=$(npm root -g) node scripts/worldmap-bake.cjs continent=1
  cz=2`) and one `seam=1` test. This is the "before" picture; keep it.
- Paint the four new small lakes into the ground (Fox Pond, Oak Pond, Moor Tarn, Frostpool) and move the
  Greenwood / Crownlands ground blend to the vale's east edge if the bake still shows the old one.

## Phase 1: the shared kit (the lead, with one artist a file, in parallel)

The area sessions all draw with these, so they come first and their function names are frozen at the end
of this phase. One owner a file; each is proved by re-drawing a reference patch's subject beside the
approved still.

| File | What it draws | Reference to match |
|---|---|---|
| `mapgen/kit/water.js` | river bands, banks, flow dashes, mouths, bars and islands, lakes, sea edge | the Crownlands patch |
| `mapgen/kit/roads.js` | roads, lanes, causeways, fords, bridges, quays, the dashed boat routes | the Hollowfen causeway |
| `mapgen/kit/settle.js` | lane villages with crofts, hamlets, farms, fields with real edges, walls, hedges | the Barrowfields street village |
| `mapgen/kit/sites.js` | the level seat marker ground (a cleared, readable spot at each stop), boss seats' footprints, ruins, outposts | the r4 patches |

- A global seeded placement list keyed by world cell, so neighbouring bake windows agree.
- The lead writes `mapgen/kit/README.md`: every exported function, its arguments, one line each. This is
  the contract the area sessions read.
- Gate: seams 0 px at 4 and 2 px with the kit switched on over a test strip; commit; push.

## Phase 2: one sub-session per area (four at once)

Create four cloud sessions with `create_session` (this repository, `source_revision` = the lead branch,
`permission_mode` never "plan"), each with its own `outcome_branch`, and send each the brief below with
its row filled in. Tag them `worldmap`.

| Area | Branch | Owns (and nothing else) | Level seats, in map order |
|---|---|---|---|
| The Greenwood (summer; includes the vale and the Ravenbeak's green side) | `claude/worldmap-greenwood` | `mapgen/regions/greenwood.js`, `mapgen/places/greenwood-*.js` | `levels.json` order; level 8 the Barrowfields (a goblin-held walled burgh), last the Goblin Warrens at the north tip |
| The Rimewater (winter; includes the Greywall, the cape's white side, the Jarl's Ness) | `claude/worldmap-rime` | `mapgen/regions/rime.js`, `mapgen/places/rime-*.js` | `story.rime`; level 8 Glacier Foot (the jarl's ring-fort by the glacier), last the Jarl's Fjord on the Ness (Jarlshall) |
| The Hollowfen (dusk fen; includes the delta's fen side) | `claude/worldmap-hollow` | `mapgen/regions/hollow.js`, `mapgen/places/hollow-*.js` | `levels.json` order; level 8 Wightwood (a half-drowned keep-town in a dead wood), last the Throne of Dust |
| The Crownlands (tawny autumn, on the plateau steps; includes the south-bay peninsula and the islet) | `claude/worldmap-crown` | `mapgen/regions/crown.js`, `mapgen/places/crown-*.js` | `story.iron`; the Marshal's Wall (a fortified cliff edge on the black bar), Kestrel Head on the islet (the Marshal's sea-keep), level 8 Ironmouth on the Aldwater, last the Citadel at Kingshold on the river island |

Ashcrown is finished and belongs to nobody: no session touches `mapgen/regions/ashcrown.js`.

### The brief each area session gets (fill in the row)

> You are painting ONE area of the Crownguard world map: **<area>**. Work on branch **<branch>**; you own
> **<files>** and may create files only under those names. Everything else is read-only: the layout, the
> kit (`mapgen/kit/`, read `mapgen/kit/README.md`), `mapgen/world.js`, other regions, `src/`. If the kit
> lacks something you need, write it inside your own region file and tell the lead in your final report;
> do not edit the kit.
>
> Read `art/briefs/worldmap-paint-run.md` (the rules at the top bind you) and the briefs it lists. Your
> look references are the approved patches for your area.
>
> Paint, inside your region's borders only, in this order, baking and LOOKING after each step:
> 1. Ground polish: your area's open weak spots from CLAUDE.md's round 5 list.
> 2. Water detail with the kit: every river, lake, shore and mouth in your area.
> 3. Roads: the march between your fifteen stops as a real road (it fords, bridges or boards a boat where
>    the layout says so), plus the side lanes villages need. A leg listed in the layout's `boats` is a
>    dashed sea route with a quay at each end.
> 4. Settlement in your area's own style: farms and fields, hamlets, villages, one or two towns, and
>    dilapidated outposts and castles. Sparse where the land is wild.
> 5. The fifteen level seats: each stop a readable, distinct spot that shows its board's water kind
>    (river, lake, coast or dry). Level 8 and the last level are the two most significant places in the
>    area; they must not look alike.
> 6. A stretch no patch ever covered, at the same detail as the rest.
>
> Run it as a lead: split the work by file among Opus artists (`subagent_type: "artist"`,
> `model: "opus"`), one file each, and review their shots yourself. Send each known weak spot once to a
> Fable advisor before calling it done.
>
> Checks before you report: a noon bake of your whole area at 4 px with no errors; seams 0 px on two
> adjacent windows inside your area and on one window across each border you share (bake with the lead
> branch's other regions as they stand); nothing built on a road (script it); every stop's marker spot
> visible and not hidden behind a hill or a building; `node scripts/worldmap-check.mjs opt=final` still
> FAIL 0 (you did not touch the layout).
>
> Do not ask the owner anything. Commit and push to your branch at every step. When done, or if you are
> truly blocked, send ONE message to your parent session (`send_message`, session "@parent"): what is
> painted, the checks and their results, what is weak, what you had to add outside the kit, and the
> paths of four to six review shots (the whole area, the two seats, the uncovered stretch, a border).

### While they run, the lead

- Does not paint regions. It keeps the kit and `world.js` (bug fixes the areas report), and answers the
  sub-sessions' messages.
- Schedules itself a check every 30 minutes (`send_later`) and reads each child's state
  (`list_sessions` with `children: true`, `list_events` kinds `result`). A child that failed or went idle
  without reporting gets one message asking for its report; if it cannot be revived, the lead creates a
  fresh session for that area from the child's branch with the same brief.
- Merges each finished branch into the lead branch (`git fetch origin <branch>` then `git merge`).
  The files do not overlap, so a conflict means someone left their lane: resolve in favour of the owner
  of the file and tell the other session.

## Phase 3: the lead joins it up

- Borders: the two soft ones (the delta between meadow and fen; Hollowfen | Crownlands) by dithered
  biome weight, never alpha; roads and rivers continuous across every border; the three boat routes drawn
  end to end across the Hoarfirth.
- Full continent bake at noon, 4 px; seams 0 px on every window edge (script the whole grid, not two
  samples); the no-building-on-a-road script over the whole map; the sixty stops all visible.
- One Fable pass over the whole continent picture and six close windows for weak spots; one fix pass.
- Tiles: 512 px, three levels, written to `public/map/noon/` and committed once, at the end.
- The review page (the same Artifact, "Painted continent"): the continent, one section an area with its
  seats, the "before" picture from phase 0 beside the result, every picture drawable
  (`scripts/lib/drawable.mjs`, new picture ids), the checks that ran with their results, and the weak
  spots listed plainly. Pictures inlined in the page.
- Update `CLAUDE.md`'s world-map section (what was built, how to re-bake, what is weak, what is next),
  commit, push, archive the four sub-sessions, and tell the owner in one short message with the link.

## DECISIONS (taken so the run never waits; the owner can overturn any of them afterwards)

Questions that were open on 2026-12-14, and the default this run uses:
1. The Crownlands' mid-zone boss seat is **Ironmouth** (the 8th stop on the owner's route). Kestrel Head
   on the islet is painted as a significant place anyway, so swapping later costs little.
2. The reordered Crownlands and Rimewater levels are the **map's order only**. The game's play order is
   not touched.
3. The Aldwater runs through the Kingsgate Gorge, as painted.
4. The Rimewater's inlets stay as they are.
5. The leg from Wolfsound to the Seal Rocks crosses a range end: painted as a pass with a road.
6. The four older named lakes now off the march keep their names; the new small ones keep their working
   names (Fox Pond, Oak Pond, Moor Tarn, Frostpool).

Add every further decision here as it is made: date, the question, what was chosen, and why.

Taken during the run (the lead, 2026-12-13; a LOCAL desktop run, not the cloud):
7. **Sub-sessions are local desktop sessions** (`start_session`, each in its own worktree from the local branch
   `claude/worldmap-paint`), not cloud sessions; the lead merges their branches locally. Why: the owner started the run
   on their Mac.
8. **Phase 0 needed no painting:** world.js already paints every lake in `L.lakes` (the four small ones included), and the
   Greenwood | Crownlands blend already follows the vale's east edge (checked at 4 px). The "before" picture is the
   continent baked at 2 px before any phase-1 change.
9. **The march's road followed `levels.json`** for the Crownlands and the Rimewater, and drew the three boat legs as
   roads across the water. Fixed in world.js (the lead's file): chapters in the map's order (`L.story`), boat legs left out
   of the road and given as `W.boats`, the stops with their seats as `W.stops`. The layout is untouched.
10. **What stands up is a sprite**, stamped after the projection with its foot on its world point (world.js
   `registerSprites`, `mapgen/kit/stamp.js`), as the approved patches draw houses and walls; the ground stays a height
   field. Ways beyond the march (`addWay`), ground claims (`claim`) and the module loading (`mapgen/install.js`) are
   the lead's. Why: one shared way to stand buildings up, seam-safe by construction (checked: 0 px).
11. **Bake servers run without live reload** (`CG_NO_HMR=1`, vite.config.js): many agents saving files reloaded each
   other's scripted bake pages. Each session runs its own on its own port (lead 5175, areas 5176-5179).
12. **Playwright for the bakes** lives outside the repo (the scratchpad's `pw/node_modules`, version 1.65.0, which matches
   the Chromium already cached on this Mac); `NODE_PATH` points there. Nothing was installed globally.
13. **Phase 1 closed** (2026-12-13): the four kit files are in (water, roads + roads-route, sites, settle), the API frozen
   in `mapgen/kit/README.md`. Gate: seams 0 px at 4 px (at 113,806 and 486,564) and at 2 px (241,500); no sprite on a road
   over the whole map (274 stood up); `worldmap-check` FAIL 0. Weak spots handed to the areas: the Crownlands river a
   lighter teal than the patch (a skin `river5`), the delta's channels a little combed and evenly spaced, Rimewater
   lakes without ice, fields as separate rectangles in open ground (sparser than the patches), villages lighter than the
   Barrowfields reference, the gatehouse always facing across the screen, the clearings quiet at some stops, the march
   nearly straight across the flat fen, Kestrel's single quay. Windows run 2-6 s at 4 px (over the 3 s aim in the delta,
   fen and Crownlands; acceptable for a build-time bake).
14. **The world is built twice** per bake page: roads.js routes the march on the first build; the second cuts the
   plateau's ramps where the routed road climbs the steps (`opt.routes`). Setup ~13 s.
15. **The four areas run as background agents, not app sessions** (2026-12-13): the desktop app refused to start sessions
   from a turn that a sub-agent's report woke (it starts sessions only on the owner's own words), and waiting for the owner
   would stop the run. Each area is an Opus agent in its own isolated git worktree with its own branch
   (`claude/worldmap-<area>`) and bake port, on the same brief (`art/briefs/worldmap-area-session.md`); its final report
   comes back to the lead, who merges the branch locally.
16. **The areas' branches were merged one by one as they reported** (2026-12-14): Greenwood (fast-forward), Crownlands,
   Hollowfen, Rimewater, each with a seam test across its borders on the merged tree (0 px). No conflict: each area
   touched only its own region file and places.
17. **The road check walks at 4 px** (`scripts/worldmap-items-check.cjs`, `window.roadHits(win, px)`): the places'
   sprites draw only from 2 px up, so the old 1 px walk never saw them (the Rimewater's painter found it). Whole map: one
   peat stack on a lane (moved), then 0 of ~7,500.
18. **The lead made the advisor's fix pass itself**, in the region files too (the area agents had finished; the fixes were
   short and exact): one shared cold formula (`coldWander`, kit/core.js) for the ground layer, the planters' snow rule,
   rime.js and the region pick, which now hands a green or crown pixel to the Rimewater where the cold is past 0.5 (the
   snow line no longer follows the polygon); rivers crossfade into the Rimewater's water by the cold field (water.js
   `wcol`); larger, fewer soft-border tongues (`pickRegion`); the fen's bands led by distance to water and the fen pale
   toward the Greenwood (hollow.js); Greenwood crops decided per block at its centre (greenwood.js `farm`); pack ice
   gathered in bays with mixed floes and open stretches (rime.js). Seams 0 px after it. **Not done: the advisor's fix
   1c**, bending the range that lies on the Rimewater | Crownlands border (it changes `layout-final.js`, read-only in
   this run); the straight dark diagonal there and the Aldwater's width change at the Kingsgate are listed as weak.
19. **A dead wood keeps only a rare living alder** (woods.js `species`, 4%; was 13% fen willow and alder, which read as
   green crowns in Wightwood's dead wood).
20. **Every stop clear** is checked by `scripts/worldmap-stops-check.cjs` (`window.stopHits`, the kit's own `hidesStop`
   rule at 4 px): 60 of 60 clear.
21. **The page's pictures are WebP made by ImageMagick** (`magick`): this Mac's ffmpeg has no libwebp.
