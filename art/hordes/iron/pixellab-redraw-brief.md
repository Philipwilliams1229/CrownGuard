# Iron: the hand-drawn parts redrawn by PixelLab (2026-12-24)

The owner: "Yes put what's ready in the game and have pixel lab do the drawing always." Some parts of approved foes were drawn by our own
scripts. PixelLab draws them again; WE ONLY CLEAN (loose pixels, colours snapped to the figure's own, anchors, joins at the mask's edge).
No hand-placed letter grids, limbs or emblems: if PixelLab cannot do a frame, report it, don't draw it.

**The target is today's look**: the owner approved these shapes. Same part, same place, same size, same colours; everything else of the
figure byte for byte the same. The motion does not change.

## Where
- Today's (wired) frames: `frames/<foe>/<clip>/<dir>/`. NEVER write there. Write `frames/<foe>/pl/<take>/<clip>/<dir>/`.
- Scripts `scripts/pl-<foe>.py`; before | after strips at 4x (today above, PixelLab below) `pass7/<foe>-<take>-<clip>-<dir>.png`.
- Save every raw result in `frames/<foe>/pl/raw/`.

## How (cheap and steady first)
1. **A sheet of crops.** Crop the same box round the part from each frame of a clip (a 32-64 px box, sides multiples of 4), lay them in a
   grid up to 256 x 256, and run ONE `inpaint_image_pro_flash` with a mask over the part in every cell (9 generations up to 256 px,
   6 up to 208, 5 up to 96). One call draws the part in every frame together, so it stays one design. Paste each cell back.
2. **`edit_animation`** on the same crops: up to 16 frames of 64 px a call, 10 generations, text ("the same knight, his shield is ...").
   Keep only the part's pixels from the result (through your mask); the rest stays today's.
3. Single-frame inpaint (5-6) only to mend one or two bad frames.
What goes under the mask: try it once with today's hand-drawn part left in the picture as the guide (edit_animation) and once blank.
Describe the part in full in the text: shape, colours, how it is held, "pixel art, one-pixel dark outline, flat hard-edged tones".
Uploads: `get_upload_url`, then `upload:<id>`. Jobs are asynchronous: `wait_for_jobs`, `get_image`. `search_help(tool=...)` is free.
Never put a token anywhere; the network fills it in.

## Limits
~40 generations for your foe, then STOP, even if clips are missing: get one or two clips right first (the ones named in your task) in up
to TWO takes, so the owner can choose. Finish the other clips only if generations remain. Count them and report the number.
No git that changes anything, nothing in `src/`, stay in the repo. Others work beside you: touch only your foe's folder and files.

## Check
Every frame at 4x and 1x: the part keeps one shape and size across frames; it joins the body with no seam; outline closed; no stray pixels;
no new colours; the pixel diff against today lies only inside your mask. Report honestly which frames are weaker than today's.
