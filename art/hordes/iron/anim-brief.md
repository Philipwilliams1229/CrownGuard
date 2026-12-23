# Iron Marches army, animations: the artists' brief (2026-12-21)

The owner picked every Iron foe (`PICKS.md`) and said: "go ahead with the animations". Read FIRST:
- `PICKS.md` (the picked picture of each foe: THAT is the look every frame must keep),
- `artist-brief.md` (download route: `https://api.pixellab.ai/mcp/characters/<id>/download` ZIP and
  `https://api.pixellab.ai/mcp/images/<job>/download?index=N`; backblaze URLs are blocked),
- `LESSONS.md` and the "Lessons" in `art/briefs/pixellab-hordes.md`, ESPECIALLY "Animations" and "Greenwood animations,
  round 2" (they cost the Greenwood session real money to learn),
- `../greenwood/anim-brief.md` (the tools that worked: skeleton-v3 + library moves, templates, pixminimax).
Character ids: `ids-lead.json`, `ids-inf.json`, `ids-ride.json`, `ids-fix.json`. Pictures without a character (edited or
image-only picks) are listed below with the route to try.

## The army rule (owner): ONE red and ONE gold for the whole army
Every finished frame goes through the same recolour as its picked still: `scripts/army.py` (run from the REPO ROOT:
`python3 art/hordes/iron/scripts/army.py <in> <out> [red] [gold] [goldsat=..]`) or `scripts/armymask.py` for creatures
and machines (see `ids-r2-big.json`, `ids-r4.json` for the arguments used on each). Keep PixelLab's raw frames in
`frames/<foe>/raw/...` and the recoloured ones in `frames/<foe>/<clip>/<dir>/frame_NNN.png`. Compare frame 0 with the picked
still side by side (`scripts/side.py`) before going on: if the colours differ, fix the script call, not PixelLab.

## What every foe needs
The game shows a foe from three sides: **side = south-east** (mirrored for walking left), **front = south** (walking down
the screen), **back = north** (walking up). So:
1. **walk** (or fly / roll), 8 frames, in south-east, south AND north, in ONE animation group (all three directions in one
   call so they share the motion).
2. **attack**, 8-12 frames, south-east only. Note the frame index of the blow (`hit`).
3. **specials** where the foe has one (below), south-east only.

## The foes, what they do in the game (`roles.json` has the plain words; the page shows them beside the clips)
Artist "foot" (Sonnet), 7 foes:
- **levy** (`levy-A` 4726cab7...): spear walk; attack = a spear thrust (`stab`; watch the lesson: stab can crouch and turn
  away in its second half: cut or reorder frames rather than re-roll twice).
- **crossbow** (pick = `pass2/crossbow-A.png`, crossbow held LOWER at the hip; an inpaint of character `crossbow-A`
  73499ef9...): walk with the crossbow at the hip; attack = he SHOOTS (lift slightly, loose, recoil, lower), no bolt
  drawn (the game draws the bolt). Route: the edited still is not a character; try making it one with
  `create_character_pro_flash` + `first_frame_url` (NOTE the lesson: it takes the picture as the SOUTH view, so the 8
  rotations shift by 45 degrees: find which rotation is the true side / front / back), or animate the original
  character and check how far the crossbow sits from the pick. Pick the route that keeps the pick's look; report it.
- **sergeant** (pick = `pass2/sergeant-A.png`, CLOSED helm, an inpaint of character `sergeant-A` 67323164...): walk with
  sword and shield; attack = a heavy sword `slash` or `chop`. Same route question as the crossbow (the helm is the edit).
- **chaplain** (pick = `pass2/chaplain-A.png`, made by script from character `chaplain-A-small` 58672842...: army red and
  gold, goldsat 0.6, and GOLD on the mitre's rim and the lantern's frame by `scripts/fix-chaplain2.py` / `fix-chaplain3.py`;
  NEVER a gold band across his brow (that was sent back once as a "blindfold")): walk with mace and lantern; attack = a
  mace swing; special **chant** (his heal: lantern raised, a short prayer; `cast` / `raise_weapon` / pixminimax).
  The gold on the mitre / lantern must be redone on every frame: adapt the fix scripts to find those parts per frame.
- **magister** (`magister-A` aa591416...): walk with the caged-crystal staff upright; attack = a staff strike; special
  **ward** (the staff raised, the crystal held high: his shield spell). Keep the staff rigid (lesson: hold the hand at
  its rest spot relative to the pelvis).
- **unhorsed** (`unhorsed-A` 2d26f952...): walk, attack = sword slash. Must stay the SAME knight as the cavalier's rider.
- **unseated** (`unseated-A` 021b0556...): walk, attack = sword slash. Same knight as the gryphon's rider.

Artist "mounts and machine" (Opus), 3 foes plus the riderless forms:
- **cavalier** (pick = `pass2/cavalier-A.png`: side-on facing RIGHT, a reference edit of the east rotation of character
  `cavalier-A` b6836a2c..., rider = the unhorsed knight): **gallop** in three views (side, toward us, away: the horse's
  head toward the viewer / away), attack = the lance thrust as he rides a man down. Look for a horse template
  (`search_help` on animate_character is free). Side view = the PICKED side-on picture (facing right), not a three-quarter.
- **riderless horse** (the same horse, no rider, saddle empty): the game's **loose horse** bolts across the field (a gallop,
  side view at least) and the cavalier's horse dies alone half the time (its death crumble uses the riderless still).
- **gryphon** (pick = `pass2/gryphon-3.png`, an image job, no character: side-on flying, facing right, rider = the unseated
  knight): **fly** loop (the owner's old rule for the gryphon's wings: "a simple bounce loop. Up, hit ceiling, down, hit
  floor"), side view first, then toward us and away; attack = a lance thrust in the air (it duels war-eagles).
  Route: `animate_image` / pixminimax on the still (`custom_start_frame_url`, the image's api download URL), or a
  character made from it. Plus a **riderless gryphon** still (its death crumble when the knight rolls clear).
- **ram** (pick = `pass4/ram-f1.png`, image job 04178d8e-b6dc-4a6d-9c36-0b837d10664c, side view facing right): **roll**
  loop (wheels turning, the crystal pulsing, a slight sway), attack = the battering stroke (wind back, lurch forward, the
  head strikes; it hits barricades and the gate). Try `animate_object` / `animate_image` / pixminimax. Then its FRONT
  and BACK views (it walks up and down the screen too): a new still each (edit from the pick: "the same machine seen
  from the front / from behind"), then the roll on each. If the front / back stills come out weak after two tries, stop
  and report: the lead decides.

## Sharing PixelLab (hard rule from the main session)
The account is shared by several sessions. **ONE PixelLab job running for you at a time** (the two of you make two), starts
at least 8 s apart, `wait_for_jobs` instead of sleeping. Budget: foot ~100 generations, mounts ~100. Read
`get_balance` first and after; if the account falls under 300 generations, STOP starting jobs and report.

## Files
`frames/<foe>/<clip>/<dir>/frame_NNN.png` (recoloured, PixelLab's canvas kept), raw in `frames/<foe>/raw/<clip>/<dir>/`,
and `frames/<foe>/manifest.json`:
`{ "character_id": "...", "clips": { "walk": { "dirs": ["south-east","south","north"], "ms": 800, "group": "...", "count": 8 },
"attack": { "dirs": ["south-east"], "ms": 900, "group": "...", "hit": <blow frame>, "count": N }, ... } }`
(a clip may carry `"frames": [...]` to reorder / drop frames without touching the files). Ids and costs to
`ids-anim-<foot|mounts>.json`. Check strips: `python3 art/hordes/iron/scripts/strip.py <out.png> 3 <dir> <dir> ...` into
YOUR scratchpad folder `scratchpad/<foot|mounts>/`; look at 3x AND at 1x.

## Checks before you keep a clip (re-roll once if it fails; the second stands, with a note)
1. The design is the PICK's every frame (colours after the recolour, weapon, head, helm). 2. The weapon stays in the same
hand and on the canvas. 3. Feet under the hips, no bow-legged straddle toward us / away; feet on one ground line.
4. A loop loops. 5. The attack has a clear wind-up, blow and recovery. 6. Nothing floats or tears loose. 7. No painted
effects (slash arcs, dust, sparks, bolts in flight): the game draws those; delete them by script. 8. No crosses or
religious marks, no blue-and-gold crown colours on a foe.
Fix by script first (reorder, drop, patch from a neighbour frame), re-roll only when a script can't.

Report per foe: clips, directions, frames, cost, the blow frame, the route taken, and weak spots in plain words.
Never touch `src/`, the other artist's foes, or git. Stay inside the repo and your scratchpad.
