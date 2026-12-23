# Iron Marches, finishing pass (2026-12-23): the brief for the artists

The Iron army is IN THE GAME (main). The owner bought a bigger PixelLab plan and said "Lets finish up our rosters".
Read FIRST: `anim-brief.md` (tools, files, recolour, checks), `LESSONS.md`, the "Lessons" in
`art/briefs/pixellab-hordes.md`, `PICKS.md`, and each foe's `frames/<foe>/manifest.json` + `game/<foe>.json`.
Download routes, the army recolour and the checks are all in `anim-brief.md`. Keep the canvas and anchors the game
uses (game manifests) so the new clips line up with the existing ones.

## PixelLab sharing (from the manager)
Up to 5 jobs running for this whole session (the three of you share it: mounts 2, casts 1, marshal 2), starts 8 s
apart, `wait_for_jobs` instead of sleeping. Budgets: mounts ~250 generations, casts ~120, marshal ~200.

## Job 1, "mounts" (Opus): front and back views for the one-view figures, and the gryphon's scale
Today the game shows these SIDE-ON when they go up or down the screen:
- **loose horse** (`game/loosehorse.json`: `frames/cavalier/riderless-gallop/east`): a riderless GALLOP toward us
  (south) and away (north), 8 frames, the same timing (640 ms) as the side. Start from the cavalier's own front / back
  gallop (`frames/cavalier/gallop/south|north`) with the rider and lance removed (edit, then animate; or remove the rider
  frame by frame from the existing clips with an edit / inpaint), saddle empty, same horse.
- **riderless cavalier horse** (`game/cavalierMount.json`, its death crumble): front and back STILLS (one frame each),
  the riderless horse standing, from the same front / back pictures.
- **riderless gryphon** (`game/gryphonMount.json`): front and back stills, no rider, from the gryphon's front / back.
- **gryphon scale**: the front / back fly (`frames/gryphon/fly/south|north`) reads BIGGER than the side (wings spread
  ~110-116 px against the side's 95 long). Make the front / back read the same size as the side: same body height and
  a wingspan about the side's length at the widest frame. Options: redo the front / back fly on a smaller canvas (a
  smaller still from an edit, then the same bounce loop), or a beat that keeps the wings higher. Never resize pixels.
New files under `frames/<foe>/<clip>/<dir>/` (e.g. `frames/cavalier/riderless-gallop/south`, `frames/gryphon/fly2/south`),
the old ones kept. Report the new folders, the anchor each needs, and before / after strips.

## Job 2, "casts" (Sonnet): the chaplain's chant and the magister's ward from the front and behind
Today the chant (`frames/chaplain/chant/south-east`, 12 frames, 1400 ms, heal at frame 5) and the ward
(`frames/magister/ward/south-east`, 11 frames, 1300 ms, staff high from frame 4) play side-on whatever the heading.
Make each in **south (toward us) and north (away)** with the SAME frame count, timing and peak frame, so the game can
swap them in. Characters: chaplain `ca6dc796-6c05-4970-afc4-d1d78ae5ad93` (its rotations are shifted 45 degrees: label
south-west = true south, north-east = true north; see `frames/chaplain/manifest.json`), magister `aa591416-a276-4460-
8484-e991d7acae09` (true directions; army.py on its frames). The front / back walk clips show what each looks like from
that side. Lantern raised in the chant; the caged crystal staff raised HIGH in the ward (a skeleton `raise_weapon` held
the staff flat once: say "staff held vertical above his head" or use pixminimax with first / last frames pinned).
New folders `frames/chaplain/chant/south|north`, `frames/magister/ward/south|north`.

## Job 3, "marshal" (Opus): the Lord Marshal, the chapter's boss, a first look
What he does in the game (`src/data/enemies.js` marshal): "Boss. His banner drives the whole column faster and harder:
every soldier near him is quicker and better armored, and he rides down the first two knights that try to hold him.
Cut down the banner and the army falters." 5000 hp, five blue shields. In the story (`art/STORY.md`) he is the dead
king's brother, the traitor who already wears the crown, and he dies at the chapter's end.
Today's figure: `today/marshal.png` (an armoured knight carrying a tall red war-banner with the grey tower, a white
plume). Draw TWO south-east pictures with `create_character_pro_flash`, levy-A or unhorsed-A as the style image so he
belongs to the same army (the army's ONE red and ONE gold: `scripts/army.py`):
- **A "ours, restyled"**: today's design in the new look: heavy plate, the war-banner on a tall pole with the tower,
  the plume, a sword or mace; bigger than the sergeant (a boss: canvas ~104-112).
- **B "fresh take"**: the usurper king leading his army: a crown worked into his great helm, a cloak, the banner borne
  on a lance or a standard fixed at his back; still clearly the army's red and gold (no blue: blue and gold are the
  player's crown colours).
Weapon clearly in the near fist, the banner and its tower readable at true size, head not hidden behind the pole.
Files `pass5/marshal-A.png`, `pass5/marshal-B.png` (+ `-raw.png`), ids in `ids-r5-marshal.json`. Fix a weak spot once
(inpaint / reference edit) and keep both versions.

## Checks (all jobs)
The design of the pick every frame; weapon in the same hand; feet under the hips; loops loop; nothing floats; no
painted effects; no crosses or religious marks. Look at 3x AND at 1x. Report weak spots in plain words.
Never touch `src/`, git, or another job's folders. Stay inside the repo and your scratchpad folder.
