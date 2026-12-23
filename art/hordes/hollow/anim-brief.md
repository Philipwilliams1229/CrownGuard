# Hollowfen horde, animations: the artists' brief (2026-12-21)

The owner approved all nine designs (`PICKS.md`, "THE FINAL NINE") and said: "go ahead with animations."
Read: `PICKS.md` (the finals and THE ARMY'S COLOURS), `artist-brief.md` (download route: the api.pixellab.ai ZIP,
never backblaze), `art/hordes/greenwood/anim-brief.md` (the worked example: tools, moves, files, checks; follow it) and
the "Lessons" in `art/briefs/pixellab-hordes.md` (Greenwood animations, round 2: front / back rotations that come out
three-quarter, `first_frame_url` taken as SOUTH, props over the face, four-legged runs posed by hand).
The account is SHARED by four sessions and low (577 at the start): spend carefully, re-roll a clip only once.

## What every foe needs
Side = **south-east** (mirrored for walking left), front = **south** (walking down), back = **north** (walking up).
1. **walk** (fliers: their hover / fly loop), 8 frames, in south-east, south AND north, ONE animation group where the
   tool allows (so the three share the motion).
2. **attack**, 8-12 frames, south-east only, with a clear wind-up, blow and recovery; note the blow's frame.
3. Its special, south-east only, where named below.

## Each final is either a PixelLab character as drawn, or an edited picture. That decides the road.
- **As drawn** (Risen, Ghoul, Grave Amalgam): animate the character itself.
- **Recoloured by a script** (Barrow Archer, Plague Ghast, Gravecaller): animate the ORIGINAL character, then lay
  the owner's colours on every frame by a colour map: pair each colour of the original rotation with the colour at the
  same pixel in the final picture (`pass1/<final>.png` is that rotation recoloured, pixel for pixel), and map every
  frame's pixels through it (nearest original colour for any colour not in the map). Write it once as
  `scripts/colormap.py <original.png> <final.png> <frames dir>` (originals kept in `frames/<foe>/orig/`).
- **Edited** (Wraith, Barrow Wight, Crypt Warden): the side view starts from the FINAL picture itself:
  `animate_character` with `mode: "pixminimax"` and `custom_start_frame_url` (upload the final picture; give it as the
  END frame too for a loop that holds the design). Front and back: first bring the character's own south / north
  rotation to the final design, then animate from it the same way: by script where the edit was a script (the wraith's
  fade and foot; the wight's flame-teal eyes; the circlet off the wight by the same drawing as `scripts/fix-wight-b.py`,
  or one `edit_image_pro_flash` "remove the circlet, keep everything else" if the script can't), and for the Crypt
  Warden by the same reference edit that made the final (`edit_image_pro_flash`, crypt-A's south / north rotation as
  the picture to keep and crypt-B's south / north as the reference: "replace the stone shield with the stone-headed war
  hammer from the reference, held in both hands"), then `scripts/fix-crypt-green.py`'s recolour.

## Per foe (today's clips in `src/render/pix/fig-<name>.js` show what each move is for)
- **Risen** (`skeleton-A`, mannequin): walk; attack = an overhead chop with the sword (`chop`).
- **Ghoul** (`ghoul-A`, dog): RUN on all fours (the Greenwood wolf's hand-posed four-legged run is the recipe if the
  library `run` pops); attack = rear up and rake / snap (`bite` or `pounce`).
- **Barrow Archer** (`bonearcher-A`, mannequin): walk with the bow held low; special **shoot** (nock, draw to the cheek,
  loose, reach for the next arrow), 10-14 frames: the shot leaves the bow, so note the loose frame. No melee attack clip.
- **Wraith** (`wraith-r2-2b` + the final picture): hover-drift loop (it has no feet: a slow bob and the tatters
  swaying); attack = a lunging rake with the clawed hand.
- **Barrow Wight** (`wight-B` + the final picture): the same as the wraith but slower and heavier.
- **Plague Ghast** (`ghast-B`, mannequin?): a shambling run, the belly swinging; attack = both arms flung up and slammed
  down. Its death burst is drawn by the game: draw no splat.
- **Crypt Warden** (`crypt-A` + the hammer edits): a heavy slow walk with the hammer; attack = the hammer heaved up and
  brought down.
- **Gravecaller** (`gravecaller-A`, mannequin): walk with the crook and lantern; attack = a swing of the crook; special
  **toll** = ON THE MARCH, the crook swung up so the bell rings (the game draws the rings of witch-fire; draw none).
- **Grave Amalgam** (`amalgam-B`, custom): a slow haul: the great arm reaches, plants and drags the mound on (8 frames);
  attack = reared back, the arm over the heads, thrown forward. pixminimax.
Draw no spell rings, splats, slash arcs or dust: the game draws its own effects. Delete any PixelLab paints.

## Files
`art/hordes/hollow/frames/<foe>/<clip>/<direction>/frame_NNN.png` (PixelLab's canvas and names; originals before any
colour map in `frames/<foe>/orig/`), and `frames/<foe>/manifest.json` as the Greenwood's
(`{ "character_id", "clips": { "walk": { "dirs", "ms", "group" }, "attack": { ..., "hit": <frame> }, "shoot": { ...,
"loose": <frame> }, "toll": { ..., "ring": <frame> } } }`). Check strips with
`python3 art/hordes/greenwood/scripts/strip.py <out.png> 3 <dir> <dir> ...` and LOOK at them at 3x and 1x; make a GIF
of each walk too (`magick -dispose background -delay 10 f*.png -loop 0 out.gif`, then check with `-coalesce`).

## Checks before you keep a clip (re-roll once if it fails; the second stands, with a note)
1. The design stays the final's every frame (colours, weapon, head, the owner's fixes). 2. The weapon stays in the
same hand and on the canvas. 3. Feet under the hips, no bow-legged straddle front / back; one ground line (fliers:
one hover height). 4. A walk loops. 5. The attack reads: wind-up, blow, recovery. 6. Nothing floats or tears loose.
Report per foe: clips, directions, frames, cost, the blow / loose / ring frames, and weak spots in plain words
("NOT CHECKED" where you did not look). Never touch `src/`, other artists' foes, or git.
