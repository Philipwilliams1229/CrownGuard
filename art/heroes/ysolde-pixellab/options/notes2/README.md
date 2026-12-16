# Ysolde, the owner's three notes (2026-12-15/16)

Owner: "her hair is flyin even in her standing still animation, we should let it drop"; "her robe has lots of gold
emblems on it, can we remove those? Not the trim, but the icons around the bottom of the dress"; "make her staff ...
have a bit of movement in walking towards you animations". Page: private Artifact "Crownguard: Ysolde, your three
notes" (https://claude.ai/artifact/NvXggR8hbkR2vLLU1f5o4a). Nothing here is in the game yet.

- `keyframe-hair-down.png`: the game idle's frame 0 edited by PixelLab (edit_image_pro_flash) so her hair hangs.
- `raw/idleA`: pixminimax from that keyframe, calm breathing, hair still (group 76f2b222-d020-4d69-8e37-84f91c9202a8).
- `raw/idleB`: the same, a light breeze on the cape's hem (group 0f78a453-ae0f-4f1e-9d6b-ee20b7fb36b8).
- `raw/frontA`: pixminimax south walk from the game's front frame 0, the staff's parts named, swaying with the steps
  (group cf09e3fc-a36e-4bf0-845d-24ca6a29b6bd).
- `raw/frontB`: options/clothB's front with the staff's top lifted 1 px on frames 2,3,6,7 by `bob-staff.mjs`
  (her own pixels; the hair that swings into the staff's box is never moved).
- `deemblem.mjs`: `node deemblem.mjs <in dir> <out dir>` takes the gold emblems off her lower skirt, keeps the trim
  (hem band, opening edges, centre line, belt, cuffs, the panel-tip chevron), refills from the nearest purple snapped
  to purples already in the frame. Rules + hand exceptions (`EXC`, keyed by the last three folder parts) in `P`/`EXC`.
  A new clip of her may need its own exceptions: check a before | after sheet. Back views keep the hem as a dashed
  gold line (PixelLab drew it as patches there).
- `clean/`: the script's output for every game clip (`clean/frames/<clip>`), the cloth options (`clean/options/cloth{A,B}`)
  and this round's clips (`clean/notes2/<clip>`). Whichever the owner picks goes in from `clean/`.
