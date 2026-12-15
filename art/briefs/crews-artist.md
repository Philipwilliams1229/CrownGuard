# The tower crews in the new style: the shared brief for each crewman (2026-12-14)

The pilot (the Archer hall's bowman, `art/briefs/crews-bowman.md`) is the worked example: read its brief and its rig
`concept/hero-rig-bowman.js` first. The owner: "Let's do just the guys first, maybe tower later": the buildings stay as
they are; only the people change. One Opus artist a figure, all at once, checked together on ONE page by the lead.

## Read first, in order
1. `art/CHARACTER-DESIGN.md`, ALL of it (rules, the owner's words as the tests, "Nothing comes apart", "An arm that
   reaches behind comes back in FRONT", "Every shooter's shot leaves what is DRAWN").
2. The pilot: `art/briefs/crews-bowman.md`, `concept/hero-rig-bowman.js` (CREW, LOOKS, MARKS, per-angle clips).
3. `concept/hero-rig.js`, `concept/rig-kit.js` (import the kit; never copy a hero's private helper).
4. Your figure today: `src/render/pix/fig-<name>.js` (header: looks, clips, marks, timing) and the hall file(s) that draw
   it (`src/render/halls/<kind>.js`, `grep -rn "fig-<name>" src`): which clips and variants the hall asks for, and what it
   draws at your marks.
5. The nearest finished figure (table): start from its file, re-tuned to your man.

## The pilot's lessons (the owner's notes on the bowman, 2026-12-14; they apply to every crewman)
- "It still goes through his neck. When he pulls back to draw. Keep the arm lower ... look at how we did wren": a hand
  brought back to the body (a bowstring, a musket butt, a book, a hammer at rest) stops at the CHEST, under the chin; the
  forearm is a clear bar across the chest; no arm ever crosses the head or neck.
- "His arms should be covering his face in these frames. Moving in between his face and the camera": when a man facing
  sideways reaches his back or his far side (a quiver, a belt pouch, a sheath, a powder horn), the arm goes IN FRONT of
  his face and body, drawn over them the whole way, never behind the head or trunk. The bowman does it with a front flag
  (`fz` in his keys: the arm drawn at a z above the head while it crosses); copy the idea.
- The owner reviews on a DRAW-ON page and rings frames; expect notes frame by frame. Make every frame of a work clip read
  on its own at 4x before you report, and check every frame at 1x too.

**The line (2026-12-15):** draw it in navy `a` as always; the game shows it TINTED (a dark shade of each part's own
colour, art/CHARACTER-DESIGN.md rule 2). Render your review shots with `tint=1`
(`node scripts/hero-style-render.mjs mod=concept/hero-rig-<name>.js tag=<tag> tint=1`) so you judge what the game draws.

## What every crewman is
- Today's figure REMASTERED in the new style (no options round), at SOLDIER size (~41 body rows; casters may keep a
  little more for a hat or staff head), lit upper left, three tones a material, the navy line. Fix the weak spot named
  for your figure (style guide, "Tower crews": it is in the table).
- `export const CREW = true`; clips under the OLD figure's names with its frame counts, ms and `hit`, so the hall's
  clock lands every frame as before (an idle may drop to 4 frames: newcrews.js scales the old frame index onto it).
- `export const LOOKS = { <variant key>: LEGEND with colours swapped }`: one look a variant the hall passes today that
  only changes COLOURS. A variant that changes the GEAR's shape gets its own clips (`<clip><Gear>` like the bowman's
  `shootLong`), drawn from the same skeleton.
- `export const MARKS = { <clip>: [ { <mark>: [x, y] } a frame ] }`: every named point today's figure returns (table),
  art px from the feet facing right, +y down, read off YOUR skeleton for every frame of every clip, so the hall's live
  things (an orb, a flash, a bird, a spark, a coin) sit on what you drew, and a shot leaves it.
- Keep the feet where today's stand (the anchor), and the shot's mark within a pixel or two of where today's figure has
  it on the `hit` frame unless the drawing needs it elsewhere: then say so (the lead moves the engine's point on screen).
- No religious symbols (the priest!). Every drawing your own.

## The crewmen

| Figure (`fig-<name>.js`) | Halls | Clips today (frames / ms, hit) | Variants | Marks | Nearest finished figure | Known weak spot to fix |
|---|---|---|---|---|---|---|
| mage | Wizard Spire, Court Wizards | idle 8/2400, walk 8/760, cast 14/1150 (0.54), hold 8/1700, level 6/420, breath 8/520 | `"<level>\|<livery>"` (the staff changes with the level: gear clips) | tip, hand, head | `hero-rig-apprentice.js` | the wind-up lifts the staff's foot off the walk |
| priest | Warden Mage | idle 8/3300, bless 10/760, held 8/1900 | | palm, charm, head | `hero-rig-templar.js` / `-ysolde.js` | the raised hand reads as gripping the staff high |
| smith | Trapsmith | idle 8/2400, hammer 12/1000 (0.50) | | hammer, strike, tongs | `hero-rig-squire.js` | brown on brown machines: value apart |
| bomber | Powder Works' bombardier; Gold Works' alchemist (`alch`) | idle 8/2200, throw 14/1500 (0.54) | `alch` (flask: gear?) | charge, bomb, fuse | `hero-rig-archer.js` | |
| musketeer | Powder Works | idle 8/2300, shot 16/1900 (0.13) | the gun: `plain \| sharp \| grape` (gear clips); AIMS `@deg` like the bowman | muzzle, bore, lock | `hero-rig-watchman.js` | the ramrod barely shows; the Sharpshooters' rest in front of the bombardier |
| hooded | Assassin's Covert | DROPPED 2026-12-14: nothing draws him since the owner's 2026-11-22 call (no idle hoods at the Covert); `halls/assassin.js` imports fig-hooded but never draws it. The Covert's people are its blades (`fig-blade.js`, a band unit, not a crew) | | | | |
| mistress | Falconry | idle 8/2600, cast 14/1000 (0.62), call 8/2200 | `mews \| court \| royal` | glove | `hero-rig-archer.js` | the perched bird hides her gauntlet |
| stander | Gold Works' clerk; River Watch's watchman | idle 8/1920, flip 12/2400, write 16/3360, pay 14/1700 (0.42), watch 8/2600, glance 12/1620, glass 14/2200 | `clerk`, `watch`, `watch\|a`, `watch\|b` (two men: clerk and watchman may be two files: say) | book, hat, coin, hand | `hero-rig-watchman.js` | |
| drummer | King's Band | play 12/1200, idle 4/3200 | drum, bass, kettle, major (gear) | l, r | `hero-rig-squire.js` | |
| herald | King's Band | play 8/1200, idle 6/3000 | fife, trumpet, horn (gear) | bell, mouth | `hero-rig-squire.js` | |
| builder | the build crew raising every hall | stand 1, run 6/700 (4 kinds: run, runM, runH, runS), hammer 3/400, hand 4/400, pick 4/400, jump 3/400, land 2/400, cheer 2/400, climb 4/600 | | (the block he carries) | `hero-rig-squire.js` | |
| engineer (OWN SESSION: hardest) | Catapult, Bladewheel, the Ballista's siege bow | a clip family per machine (winch, winchIdle, winchLoose, winchRap, winchLoad, lever, leverUp, heave, reset, wheel, wheelIdle, bar, barIdle, bow, bowIdle, idle) | `engineer@deg` on the siege bow (aims) | grip, fist, far | `hero-rig-squire.js` | brown on brown machines |

## Files (yours only)
`concept/hero-rig-<name>.js` (+ `-vN.js` copies), the still `concept/roster-<name>.js`, scratch in
`/tmp/claude-0/s/146004942864/scratchpad/<name>/`, shots `.shots/<name>*`. Nothing in `src/` or `scripts/` changes; the
lead wires each crew into `src/render/pix/newcrews.js` after the owner's sign-off. Run no git that changes anything.

## Checks before you report
- `node scripts/hero-style-render.mjs mod=concept/hero-rig-<name>.js tag=<name>`: checks ok.
- `node scripts/hero-rig-check.mjs <name>`: 0 problems, every warn looked at and answered.
- Every clip frame by frame at 4x (each attack / shot / work frame ALONE), then playing (`python3 scripts/hero-rig-play.py
  <name>`), then at 1x beside today's figure (`node scripts/hero-style-render.mjs fig=<name> tag=<name>_today clips=...
  variant=...`) and beside the bowman (`.shots/hs_bowman_sheet.png`): one family.
- Your figure on its hall: `node scripts/hall-render.mjs hall=<kind> styles=B forms=... zoom=4 tag=<name>_hall` shows
  TODAY's crew on the hall; the lead stands yours there. Look that your feet and marks would land where today's do.
- A looks sheet `.shots/<name>_looks.png` (every look, idle frame 0, 1x and 4x).

## Report (under 20 lines)
Files, clips (frames / ms / hit) and how they map to today's, the looks and gear clips, the marks, what you took and
changed, weak spots in plain words ("NOT CHECKED" where you did not look), anything the kit or this brief was missing.
