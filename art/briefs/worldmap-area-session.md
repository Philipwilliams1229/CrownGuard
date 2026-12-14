# The world map: one area session's brief (phase 2 of the paint run, local desktop run, 2026-12-13)

This is the brief from `art/briefs/worldmap-paint-run.md` ("The brief each area session gets"), with the local
details filled in. Your row is in the message that started you.

You are painting ONE area of the Crownguard world map. Work on your own branch (your worktree's branch: rename it to
the branch your row names with `git branch -m <branch>` first, then push to it); you own the files your row names and
may create files only under those names. Everything else is read-only: the layout (`concept/worldmap/layout-final.js`),
the kit (`mapgen/kit/`, read `mapgen/kit/README.md`: it is the contract and lists every helper), `mapgen/world.js`,
`mapgen/install.js`, other regions, `src/`. If the kit lacks something you need, write it inside your own region file
and tell the lead in your final report; do not edit the kit. A kit BUG that blocks you: send the lead one short message
(`SendMessage` to the session that started you) and carry on with something else meanwhile.

Read `art/briefs/worldmap-paint-run.md` (the rules at the top bind you; its DECISIONS list answers the open questions)
and the briefs it lists; then `mapgen/kit/README.md`. Your look references are the approved patches for your area
(your row), rendered with `node scripts/worldmap-shot.cjs "worldmap-style-lab.html?mod=<name>&only=still"` ->
`.shots/wms_<name>.png`.

Paint, inside your region's borders only, in this order, baking and LOOKING after each step:
1. Ground polish: your area's open weak spots (your row; they come from CLAUDE.md's world-map rounds 4-6).
2. Water detail with the kit: every river, lake, shore and mouth in your area.
3. Roads: the march between your fifteen stops is routed by the kit (roads.js); check it reads as a real road (it
   fords, bridges or boards a boat where the layout says so), and add the side lanes your villages need. A leg listed
   in the layout's `boats` is a dashed sea route with a quay at each end (the kit draws it).
4. Settlement in your area's own style: farms and fields, hamlets, villages, one or two towns, and dilapidated outposts
   and castles. Sparse where the land is wild. (settle.js has a default pass driven by your skin's `settle` settings,
   and primitives to place your own named villages and towns; sites.js has walls, towers, keeps, ruins, outposts.)
5. The fifteen level seats: each stop a readable, distinct spot that shows its board's water kind (river, lake, coast
   or dry). Level 8 and the last level are the two most significant places in the area; they must not look alike, and
   no seat is a plain oval of wall.
6. A stretch no patch ever covered, at the same detail as the rest.

Run it as a lead: split the work by file among Opus artists (`Agent` with `subagent_type: "artist"`, `model: "opus"`),
one file each (your region file, and one `mapgen/places/<area>-<name>.js` per artist), and review their shots
yourself. Give each artist a tool-call budget (~100) and this brief's rules. Send each known weak spot once to a Fable
advisor (`subagent_type: "advisor"`, `model: "fable"`) with the shots, for a concrete fix, before calling it done.

## Local details (this Mac)
- Your worktree has no `node_modules`: `ln -s /Users/philiplago-williams/Desktop/CrownGuard/node_modules node_modules`
  (never `npm install` into the owner's checkout; never touch `/Users/philiplago-williams/Desktop/CrownGuard` itself:
  its working tree has another session's edits).
- Your own bake server, on YOUR port (your row), with no live reload:
  `CG_NO_HMR=1 PORT=<port> bash scripts/dev-server.sh up` (it keeps its own Vite cache). Never stop or start anything on
  5173 or another session's port. Stop yours when you are done (`PORT=<port> bash scripts/dev-server.sh stop`).
- Playwright for the bake scripts: `export NODE_PATH="/Users/philiplago-williams/Library/Application Support/Claude/side-session-notes/local_ede18da3-951e-4edf-bc18-e65a1290606a/pw/node_modules"`
  and `export BASE=http://127.0.0.1:<port>/`. Then `node scripts/worldmap-bake.cjs ...` (see its header),
  `node scripts/worldmap-items-check.cjs rect=...`, `node scripts/worldmap-check.mjs opt=final`.
- Never search outside the repo (`find /` raises privacy prompts on the owner's Mac).
- The shared notes folder (above, `.../side-session-notes/local_ede18da3-...`): read sibling sessions' notes there; leave
  large findings or hand-over notes there as `<area>-*.md`.

## Checks before you report
A noon bake of your whole area at 4 px with no `FAILED` in the status line; seams 0 px on two adjacent windows inside
your area and on one window across each border you share (`seam=1 at=x,y`, with the lead branch's other regions as they
stand); nothing built on a road (`worldmap-items-check.cjs rect=<your area's box>`: 0); every stop's marker spot visible
and not hidden behind a hill or a building; `node scripts/worldmap-check.mjs opt=final` still FAIL 0 (you did not touch
the layout).

Do not ask the owner anything. Commit (only your own paths: `git add <files>`) and push to your branch at every step.
When done, or if you are truly blocked, end with your report as your final message (it reaches the lead): what is
painted, the checks and their results, what is weak, what you had to add outside the kit, the commit / branch, and the
paths of four to six review shots (the whole area, the two seats, the uncovered stretch, a border), saved into the
shared notes folder as `<area>-*.png` so the lead can open them.

## The rows

| Area | Branch | Port | Owns (and nothing else) | Seats, in map order | Look references | Open weak spots |
|---|---|---|---|---|---|---|
| The Greenwood (summer; the vale and the Ravenbeak's green side) | `claude/worldmap-greenwood` | 5176 | `mapgen/regions/greenwood.js`, `mapgen/places/greenwood-*.js` | `levels.json` order (`W.chapters.greenwood`); level 8 the Barrowfields (gw4 in today's ids: check `W.stops`), a goblin-held walled burgh; last the Goblin Warrens (gw5) at the north tip | style-greenwood-r2, -fix, -barrow, -warrens, -eldwood, style-delta-border | the north-west shoulder and the Ravenbeak's green side never looked at closely; lone trees in the open; the delta's meadow side |
| The Rimewater (winter; the Greywall, the cape's white side, the Jarl's Ness) | `claude/worldmap-rime` | 5177 | `mapgen/regions/rime.js`, `mapgen/places/rime-*.js` | `story.rime` (`W.chapters.rime`); level 8 Glacier Foot, the jarl's ring-fort by the glacier; last the Jarl's Fjord on the Ness (Jarlshall) | style-rime-r2, -fix, -jarlshall, -hrafnhaven, -ravengate, style-crown-rimewall | the snow country is the plainest part of the map (one white body, a heavy dark cliff rim on every shore); the Jarl's Ness's south side a dark lee with striped snow ledges; the Greywall's corner at the bay: tops not separate peaks |
| The Hollowfen (dusk fen; the delta's fen side) | `claude/worldmap-hollow` | 5178 | `mapgen/regions/hollow.js`, `mapgen/places/hollow-*.js` | `levels.json` order; level 8 Wightwood (hl3), a half-drowned keep-town in a dead wood; last the Throne of Dust (hl5) | style-hollow-r2, -fix, -wightwood, -throne, -heart, style-delta-border | the fen reads as one dark tone from far up; pools as dark rings |
| The Crownlands (tawny autumn, on the plateau steps; the south-bay peninsula and the islet) | `claude/worldmap-crown` | 5179 | `mapgen/regions/crown.js`, `mapgen/places/crown-*.js` | `story.iron` (`W.chapters.iron`); the Marshal's Wall (a fortified cliff edge, `places` "The Marshal's Wall" with `pts`), Kestrel Head on the islet (the Marshal's sea-keep), level 8 Ironmouth on the Aldwater, last the Citadel at Kingshold on the river island (ir5) | style-crown-r2, -fix, -kestrel, -wealdstow, -rimewall | the woods are round and even; long straight step faces read like dry-stone walling; a gully one flat dark slab; the bay's west sea cliff a busy dark speckle; field edges on the step lips |

Ashcrown is finished and belongs to nobody: no session touches `mapgen/regions/ashcrown.js`.
