# Hollowfen round 3 (2026-12-24): the owner's notes on four foes
Shared rules for every artist here. Read `art/briefs/pixellab-hordes.md` ("Big figures must stay crisp", "One finish"),
`art/hordes/hollow/anim-round2.md` (the foes' PixelLab ids, sizes and lessons) and the end of `PICKS.md` first.
- Own ONLY the files your job names. Never touch `scripts/crisp.py`, `src/`, `CLAUDE.md`, another foe's frames. No git commands that change
  anything. Stay in the repo and the session scratchpad. Never write the PixelLab token anywhere; never upload other people's pictures.
- PixelLab: tools `mcp__pixellab-cloud__*` (load with ToolSearch). At most 2 jobs at once per artist. Downloads only through
  https://api.pixellab.ai/mcp/characters/<id>/download. Say how many generations you spent.
- Hard pixels only: opaque or empty, no blended edges, no rescaling, the figure's own colours. No crosses, no blue with gold.
- Look at EVERY frame at 4x and at 1x and 2x beside Aldric (`art/heroes/aldric-pixellab/frames/idle/frame_000.png`). A clip that is "nearly"
  right is not done. Known faults go in the report in plain words, with the frame numbers.
- Report: the files, what changed, shot paths, what is weak or unchecked.

## WARDEN, the grip (`frames/crypt/walk/*`)
Owner: "So effin cool. Just make him crispier. And make his hand closest to the hammer hold it underhand, then give him a new attack
animation, this one is wonky. Design is great though." Design, size and walks stay. On every frame of all three walks the hand nearest the
hammer's HEAD holds the shaft from BELOW, palm up: gauntlet's back under the shaft, fingers curling up over its front, forearm coming in from
underneath, elbow bent and low. The other hand (butt end) stays overhand. One fist-and-wrist drawing per view, set on every frame at the
place the old fist was; hammer, shaft, body and silhouette elsewhere untouched. It must read as a hand carrying a weight at 2x.
Do the side view's frame 0 FIRST and save it as `frames/crypt/grip/side-still.png` (the attack artist waits for it); then all frames.
Keep the frames as they were in `frames/crypt/oldgrip/walk/<view>/`. The crisp finish is the lead's, after you.

## WARDEN, the new attack (`frames/crypt/attack3/south-east`, side view, about 12 frames)
Wonky today: his face vanishes behind his own arms for four frames, the head turns to a blur of plate, the shaft bends and changes length,
the arms melt together, the hammer jumps from overhead to his cheek to the ground with no arc. The new one, with the underhand grip of
`frames/crypt/grip/side-still.png` (wait for that file; plan meanwhile): from the carry he hauls the hammer back and down behind his hip on his
far side, weight on the back foot, chest turned away, FACE CLEAR; one big rising arc up over the BACK shoulder (never before the face) and
down in front with a long step, body behind it; it slams the road ahead, he sinks with it, holds 2 frames; then levers it up to the carry.
Rules: the shaft one straight piece of one length in every frame, both fists on it, the hammer head one size and turning with the shaft, the
skull visible in every frame, one smooth arc with the fastest frames just before the blow, feet planted except the step, first and last frame
the walk's rest pose. FIRST three or four key stills (haul back, top of the arc, impact, recover), saved in `frames/crypt/attack3/keys/` with
a 4x sheet: STOP there and report to the lead. The loop comes after the stills are agreed.

## AMALGAM, the back walk (`frames/amalgam/soft/walk/north`)
Owner: "He gets two big hands in the away, there is only 1 everywhere else." Side and front: the big swollen arm is his LEFT, so from behind
it sits on the LEFT of the picture: keep that one, as thick as in the front view; it is the arm that hauls. On the RIGHT of the picture the
swollen arm goes; there he has what the front view shows on that side: the thin pale human arms (one crawling hand reaching the ground, one
hooked over the shoulder), same skin and thickness as in front. Cloak, ropes, faces, lumps stay. Fix the back STILL first (show it at 4x
beside the front), then re-animate the back walk from it: 12 frames, timing and gait as the front (`soft/walk/south`: big arm hauls while the
thin ones scrabble). Same canvas size and ground row as today's. New frames go to `frames/amalgam/north2/`; the lead puts them in
place and gives them the crisp finish. Front and back side by side: same number of arms, same sizes, mirrored.

## WIGHT, the head from the front and back (`frames/wight/walk/south`, `walk/north`)
Owner: "Don't like the rounder head." The side view and attack stay exactly as they are. The FRONT and BACK views wear a round bald dome, a
different head from the side's. Make both match the SIDE's head: the same low dark crown with its flat-ish top, grey hair at the sides, gaunt
pale face with the teal eyes under the brow and the white beard from the front; from behind the same dark crown with grey hair falling from
under it over the collar (not a headless collar, not a dome). Same head height and width as the side. Only the head: one drawing per
view set on every frame (following his hover), body untouched, in the side view's own colours. Keep the old frames in
`frames/wight/old-dome/walk/<view>/`. Update the teal eye pixels in `frames/wight/eyes.json` for those views in its existing format.

## HOLLOW KING, the picked design at his picked size (`king/pick/`)
Owner: "Yeah b body with sword from A. I like this size here." Read `king-brief.md` too.
- Design: king-B's body, face, crown, fur collar, dark plate, the hole over the heart with teal fire, the long rotting purple mantle, the
  green tabard. King-A's SWORD in place of the mace: the great dark blade with teal flame streaming off its edge, gold cross guard, held
  upright before him in BOTH gauntlets as A holds it, elbows bent, the crown and face clear of the blade.
- Size: 90 px from crown to sole as drawn in the game (the blade may rise above the crown). DRAWN at that size, never shrunk from the 119 px
  one; crisp from the start: 3-5 hard tones a material, contrast, dark ink outline, no specks (like `frames/crypt` and Aldric).
- ONE still, side view (south-east), beside Aldric (62 px idle) and the Crypt Warden at 1x, 2x, 4x. Two or three takes; the best plus any
  runner-up worth showing. Only then front and back stills, if the lead says so. Nothing is animated.
- Later he needs three walks, a two-handed cleave, and calling the dead (blade driven point down, or raised high): the pose must allow it.
