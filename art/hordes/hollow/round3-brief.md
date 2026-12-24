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

## WARDEN, four short attack patterns for the owner to pick from (`frames/crypt/attack4/<a|b|c|d>/`)
Owner, on attack3: "it's still kinda busted. Let's see some other attack patterns maybe." What was wrong there: arms crossing behind his
back, both elbows over his head, helmet and chest changing shape from frame to frame. So: SHORT, simple, clean.
Start and end on `attack4/rest.png` (176 x 176, ground row 132, already in the finished crisp palette; the approved arm and fist).
- A RAM: draws the hammer back along his hip, then drives the head straight forward like a battering ram with a step of the front foot.
  Hammer level all the way.
- B LOW SWEEP: turns at the waist, the head of the hammer low behind his near side, then a flat sweeping arc across in front at knee
  height, body following, cape swinging.
- C PILE DRIVER: lifts the hammer upright in front of his chest (head up, both fists before the breastplate, never behind his head), holds,
  drops it straight down onto the ground before him; knees bend, the gem flares.
- D UPPERCUT: the head drags low in front, then a rising scoop up and across to shoulder height, and the weight brings it back down.
Rules for all:
- Side view (south-east) only. 8-10 frames, about 1000-1200 ms, the blow a little past the middle, held 1-2 frames.
- BUILD IT FROM HIS OWN PIXELS: cut rest.png into parts once (head + helmet, breastplate, near arm in two bones, far arm in two bones, legs,
  cape, tabard, hammer) and pose them by script; helmet, chest, gem and skull are pasted unchanged, moved or tilted only a little. Redraw
  by hand only what an opened joint shows. PixelLab only as a guide for a hard pose, 1 job at a time, 30 generations at most.
- Hammer one size, shaft one straight piece of one length (`attack3/src/ham.py` turns his hammer cleanly), both fists on it in the same
  order as at rest all the way: the near hand at the butt, the far hand by the head.
- Elbows bend only the natural way; every forearm joins its fist; plates and gold bands on both arms, no plain sleeves. No arm behind the
  back, no elbow above the head. Feet flat and planted except a step you mean. Same bulk in every frame.
- Finished palette only (rest.png's colours), hard pixels, 1-px dark outline, no loose pixels. Gem on the hammer never a cross.
- Look at every frame at 4x, then the overlay of neighbours. If it cannot be made clean, say so plainly: a dropped pattern is better than a
  broken one.
- Deliver `frame_000.png`.. on one canvas, `anchor.json` {ox, oy, ms, hit}, `strip.png` (all frames 3x), `loop.gif`, and your script + parts in
  `attack4/<x>/src/`. Report the hit frame, how far ahead of his anchor the hammer lands, weak spots.

## A back view is not the front's limbs on the back's body (rule, 2026-12-24)
Owner, on the amalgam's new back walk: "Those new arms in the behind view look like they are facing us." Hands and feet reach AWAY from us,
so they sit HIGHER on screen than the joint that carries them; we see elbow, back of the forearm, heel of the hand, never spread fingers or
nails coming at us.

## AMALGAM, both back arms again (`frames/amalgam/soft/walk/north`)
Both arms on the ground (big one screen left, small one screen right) are front-view arms. He crawls AWAY from us. From behind:
- The hands land AHEAD of him, up the screen: the elbow is the part nearest us (lowest, biggest), out to the side of the body; the forearm
  runs from it away from us, up and slightly outward, foreshortened, the hand at its far end, planted higher on screen than the feet and
  partly hidden by the forearm or the body.
- We see the back of the arm: elbow point, back of the forearm, the rope shackle round it. Of the hand only wrist and heel / back of the
  hand, fingers pointing up-screen, short, NO nails, no spread fingers toward us.
- The big arm stays big (screen left, green-tan, same bulk as in the other views), the small one small. In the walk each arm reaches (slides up
  the screen), plants, then the body comes up to it: the hand moves UP the screen when it reaches, never down toward us.
- The little arm over his right shoulder is fine. Body, ropes, faces, cloth, legs unchanged.
ONE still first (frame 0, body locked: PixelLab inpaint of the two arms, or by script), checked beside the Ironclad and the Troll from behind
(`art/hordes/greenwood/frames/*/walk/north`) for how arms read. Then stop and report. The 12 frames only after the still is agreed.

## HOLLOW KING, the basics (`frames/king/<clip>/`)
PICKED by the owner: `king/pick/king-3.png` (side), `king-front.png`, `king-back.png`. Exactly this size (90 px crown to sole) and finish.
- WALK, three views, ~1400 ms, 8-12 frames, slow and heavy, a dead king's tread: weight going into each planted foot, both hands on the
  sword all the time, cape and rags dragging late, crown steady (1 px bob at most), the flame licking upward and looping with the walk, no
  jump at the seam. Feet planted flat, legs passing under him, not sideways. Mantle hem about the same width in all three views (~72-78).
- ATTACK, side: a wide two-handed cut across with the flame trailing. ~1300 ms, 10-14 frames, first and last frame the walk's standing pose.
  Wind-up on his near side, one big arc in front of him, a held finish, a heavy recovery. Elbows natural, sword one length and one drawing
  turned by script, hands never swapping, nothing behind his head, crown and face visible in every frame.
- Lessons that cost us most: PixelLab melts long weapons and faces. Sword, crown and face are STAMPS of his own drawing, set per frame by
  script over the generated body; the body comes from PixelLab (`animate_*` from his still; see `anim-round2.md`) or from his own cut parts.
  Build frames in the finished palette (snap every generated frame to the still's own colours, clean lone pixels), so nothing shimmers.
- No crosses anywhere. Canvas one size per view, ground row the same in every frame. Deliver frames, `anchor.json` {ox, oy, ms, hit}, a 3x
  strip, a GIF, scripts and sources in the clip's `src/`. Report generations spent, weak spots, the hit frame.
