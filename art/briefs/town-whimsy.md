# The Forest Town, round 3: the whimsy back (handover, 2026-12-30)

Read this, then `art/briefs/town-declutter.md` (round 2: the plan, the recipe, the overlap checker) and CLAUDE.md, "The Forest Town stands in the castle's place".

## The owner's words, on round 2 ("untangled")
"Man that lost a lot of whimsy. I liked the previous versions in the fence cause it was more like uneven and stuff and the walkway looks better. Walkway could be a bit wider too."
Before that, and still standing: too many overlaps ("like the house in the tree, some of the walkways and things"); "the same crispy pixels style of the rest of the game"; "Take the little roof thing off the top of the gate".
If they like the result, the other seven cities get the same treatment (not before they say so).

## The three states
- **Live on main** (round 1): commit `0be97699`, `git show 0be97699:concept/castle-city-g2.js`. The fence and walk the owner prefers.
- **Round 2** (this branch, `f9283eed`, NOT on main): straight wall, half the houses, crisp finish. Too tidy.
- **Round 3** (to do): round 1's charm with round 2's clean joins.
Side by side, live | round 2, two crops a level: `art/briefs/town-declutter/live-vs-untangled-{gw1,millrace}.webp` (taken just before the gate's little roof came off).

## What round 1 had and round 2 lost (the lead's reading of those pictures)
- **The fence wandered:** `layout().path` in the live file: runs down the field, a jog in to x ~778 and back to 750 between towers, a different angle each time. Round 2 is one line at x 760.
- **The logs were uneven:** heights 18.4 + 3 x random with a 4.2 point, spaced 3.3, each nudged sideways, two rope lashings, blue pennants on the faces that look at the field. Round 2: 16.6 + 1, spaced 5.6-9, a neat zip.
- **The walk had character:** short cross planks (`g2deck`), posts every 13 and a rail, seen climbing and turning with the fence. Round 2: long boards, a plain brown strip.
- **Three kinds of tower,** the square log fort with its big open deck and water butt among them. Round 2 has two.
- **The town was fuller:** round huts, log cabins, woodpiles, hay, washing, gardens, an orchard, smoke, a street that winds. Round 2 is mostly lawn, a straight lane, one house at a time.

## What to do
1. **Fence:** bring back the wandering line and the uneven logs (even a little more so: some leaning, a taller one, a patched stretch). Keep round 2's fix: logs and walk STOP at a tower's face, never through it, and
   turn at a post or a tower, no logs through each other at a kink. Seen end-on the live logs read as a braid: keep them ragged but readable as separate logs.
2. **Wall-walk ("walkway"):** the live one's cross planks, posts and rail, WIDER: it is 8.4 deep now in both; try ~11-12 (rail and posts out with it, the crews' feet and the ladders too; `S.walk`, `I.bow`). It must be open to
   see, no roof or crown over it. The owner most likely means this walk, on the fence; make the dirt lane wind like the live one and a bit wider as well, so either reading is met.
3. **Towers:** the square fort back in the mix, if it stands clear.
4. **Whimsy in the town:** back up from ~25 things a phone screen toward ~35-40, still none touching: crooked houses at different angles, a round hut or two a screen, small vignettes (washing by a door, a garden, woodpile,
   hives, orchard, hay). Clusters with a gap between them, not an even spread. Round 2's sizes stay (people fit their doors).
5. **Keep:** the crisp finish (`crisp(2)`), no roof on the gate, one blue-roofed hall, no big trees over the wall or roofs, the small animals, `hidesTower` (data/city.js), no mason and no patrolling halberdier, no crosses.
   The oak: the owner has not picked; the tree house stands beside the trunk on its own ladder. A rope bridge is whimsical, but round 1's crossed other things: only if it crosses nothing.
Suggested road: build ONE board first (The Vale Road, Greenwood 1), look at it at true phone size beside the live one, then perhaps a second, bolder take of it, and show the owner that before baking all seven.
Art and Claude usage are free to spend ("usage is not an obstacle"); PixelLab generations are not, ask first.

## Numbers to hold
- `node scripts/city-overlap.mjs city-g2 [only=greenwood]`: live 74-86 fails a board, round 2 1-3. Aim under ~8, none built through each other (`a`), none on the street (`e`). Two things near each other is fine; one growing out of another is not.
- Halls stand right up to the field side: no wall or tower further west than the live one's (x ~735). The live jogs go to x 778-781: with a wider walk that leaves ~50 units of town, so ~770 may be enough.
- Every board needs 4 bowmen, 2 ballistae, 2 wizards (`src/data/citySpots.js`, GENERATED). `sim.mjs --level <id> --endure` before / after: shots start from those feet.
- River boards (Thornbrook, Millrace) and the sea (Gullwick Sands) have their own ends.

## Tools and pages
- `bash scripts/dev-server.sh up`; `node scripts/town-shot.mjs tag=<t> [only=gw1] [view=874x402]`; `node scripts/build-city.mjs forest [only=greenwood]` (about 2 min for all seven: run it in the background; needs `python3 art/maps/tools/tone.py 7` once in a
  fresh container). Then `rules-test`, `quiet-test`, `resume-test`, `packs-test`, and `play-test.mjs` on a NORMAL build (it times out on a preview-seed build, which asks for a chapter first).
- Private Artifact "Crownguard: the Forest Town, untangled" (slug d00c3dfc-7c66-4195-b6f0-c90db1b5e7ce, comment boxes; its builder: `art/briefs/town-declutter/page.py`, whose scratch paths must be changed, then `scripts/page-comments.py`). Playable: "Crownguard Preview: the
  Forest Town" (slug 301594df-2f69-4869-b479-43e0f06749e1; skill `preview-publish`).
- Weak spots carried over: a Gullwick (Greenwood 3) tower stands in the sea with no foam; the big blue flags (`concept/castle-td-live.js`) are softly shaded; no fire on the gate at heavy damage.
- `origin/main` has moved on: merge it before anything goes to main. Main deploys the live game: only on the owner's own yes to THIS version.

## Round 3 done on all seven boards (2026-12-30; then live, below)
- **The owner picked take 2** ("Take 2 is awesome let's get that in game"); take 1 is out of the code. Page: private Artifact "Crownguard: the Forest Town, charm back" (slug 3ba35066-b936-4d0a-88c4-9db176f1b423, comment boxes; builder `art/briefs/town-declutter/page4.py`; `page3.py` was the two takes).
- **How the charm works** (`concept/castle-city-g2.js`): the fence zigzags between towers (`fence()`, the same on every board): down and right shows its face of logs, down and left shows its walk (`WALK.w` 13.8, first town 8.4; little flags under the rail). Logs and walk are cut at
  `FACE[tower]`; a tower's own stakes stand open where the walk comes in (`onWalk`); a turn with no tower gets a stout post and a rounded floor. The lane is a smooth line through hand-set points (`lane`).
- **Places:** `layout(gy)` puts pieces together for three kinds of board (middle, low, high: its header says where the pockets are). Boards of one kind share a layout; thornbrook, oakmere and bramblewick build their houses another way.
- **Checker:** 9-13 fails a board, no `a` anywhere; the live town 74-86. Left on purpose: the walk behind the gate and behind each roofed tower, the lane under the oak, the hall's corner over the lane.
- **Sim** (`--endure --works archers:4,ballista:4,wizards:3`, one seed, castle damage swarm + burst over the seven): live 3500, now 3649. rules / quiet / resume / packs / play tests pass on a normal build. Not seen on a phone.
## All 15 Greenwood levels, on main (2026-12-30, owner: "Looks great put it in for all the greenwood for now")
- Levels 8-15 use the same fence and pieces; houses differ by `K` in `layout`. Wolfrun Ford (9): the river's own opening and water gate (`riverAt`). Ravenscar (12): the fence stands in the sea to the north, like Gullwick Sands (3).
- Checker on the eight new boards: 8-11 fails, no `a`. Sim over all 15 (crews full, one seed): 14505 before, 14772 after, once halls could lean on the gate's tower (`TOWER.r` 7, data/city.js). All tests pass on a normal build. Not seen on a phone.
- Don't edit `src/` or the city's file while `build-city.mjs` runs: the dev server reloads its page and the batch dies.
- **NEXT:** the other seven cities only when the owner says so. `town-shot.mjs crew=1` mans the wall. Weak: the towers in the sea (3 and 12) have no foam; the big flag is softly shaded; the hall's corner leans over the lane.
