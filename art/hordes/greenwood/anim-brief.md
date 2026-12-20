# Greenwood horde, animations: the artists' brief (2026-12-20)

The owner approved the designs (`PICKS.md`) and said: "Go ahead with the animations and the different directions."
Read `PICKS.md`, `artist-brief.md` (download route: the api.pixellab.ai ZIP, never backblaze), and the "Lessons" in
`art/briefs/pixellab-hordes.md`. Each foe's PixelLab character id is in `ids.json` (key `<foe>-A`, or as noted below).

## What every foe needs
The game shows a foe from three sides: **side = south-east** (mirrored for walking left), **front = south** (walking
down the screen), **back = north** (walking up). So:
1. **walk** (or run / fly), 8 frames, in south-east, south AND north: ONE animation group (all three directions in the
   same call, so they share the motion).
2. **attack**, 8-12 frames, south-east only.
3. **cast** where the foe has one (named below), south-east only.

## Tools that worked (the lead's pilot on the goblin)
- Two-legged characters (template mannequin): `animate_character` with `mode: "skeleton-v3"`, an `action_description`,
  and a library `move`, e.g. walk: `move {"name": "walk", "energy": 1.0}`, `frame_count 8`,
  `directions ["south-east","south","north"]`, `animation_name "walk"`: 3 generations a direction. Attack:
  `move {"name": "stab"|"slash"|"chop"|"bash", "energy": 1.2}`, frame_count 10, `directions ["south-east"]`. Casts:
  `cast`, `cast_down`, `raise_weapon`, `arms_overhead`. (`action_description` is required even with a move.)
- Four-legged (template dog): the same with the beast moves (`run`, `trot`, `walk`, `bite`, `pounce`, `growl`, `howl`).
- `custom` characters (no skeleton: the bat, the boar rider): `mode: "pixminimax"`, `action_description`, frame_count 8,
  ONE direction a call (1 generation each); give the three directions the same words. Or `template_action "running"`.
- A poor result: `delete_animation` it and re-roll once, or try the next mode (skeleton-v3, then v3, then pixminimax).
- Pilot findings: the walk's legs move clearly from the side, only a little from front and back (acceptable); in the
  stab the shield vanished for a few frames (watch held items in attacks; re-roll if a weapon disappears or swaps hands).
- At most 3 PixelLab jobs running for you (three artists share 10), starts 8 s apart; `wait_for_jobs`, not sleeping.

## Files
Download the character ZIP when done and copy frames to
`art/hordes/greenwood/frames/<foe>/<clip>/<direction>/frame_NNN.png` (keep PixelLab's canvas and names), and write
`art/hordes/greenwood/frames/<foe>/manifest.json`:
`{ "character_id": "...", "clips": { "walk": { "dirs": ["south-east","south","north"], "ms": 800, "group": "..." },
"attack": { "dirs": ["south-east"], "ms": 900, "group": "...", "hit": <frame index of the blow> }, ... } }`.
Make a check strip with `python3 art/hordes/greenwood/scripts/strip.py <out.png> 3 <dir> <dir> ...` (one row a
direction) into your scratchpad and LOOK at it at 3x, and at 1x.

## Checks before you keep a clip (re-roll once if it fails; the second stands, with a note)
1. The design stays the same every frame (colours, weapon, head). 2. The weapon stays in the same hand and on screen.
3. Feet under the hips, no bow-legged straddle in front / back; feet on one ground line. 4. A walk loops (last frame
leads into the first). 5. The attack has a clear wind-up, blow and recovery. 6. Nothing floats or tears loose.
Report per foe: clips, directions, frames, cost, the blow frame, and weak spots in plain words. Never touch `src/`,
other artists' foes, or git.
