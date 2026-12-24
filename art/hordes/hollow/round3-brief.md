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

## HOLLOW KING, the four specials (side view first; `frames/king/<clip>/south-east`)
Start from what exists, never redraw him: `frames/king/attack/src/` (`rig.py`, `rig2.py`, `loop.py`, `body0.png`, `pal.py`: his cut
parts, legs, cape, posed arms), `frames/king/parts/` (`sword.png`, `turn.py`, head, fists), `flame()` in `frames/king/walk/south/src/kingkit.py`.
COPY the scripts you need into your own `src/`; edit nobody else's folder. First and last frame = king-3 (`king/pick/king-3.png`) exactly.
- The BODY plays every move: weight, hips, chest, head, cape late. Not a statue with a moving arm (the owner's side attack was sent
  back once for exactly that). Arms have fixed bone lengths; no arm vanishes; no stump.
- king-3's colours only (plus his teals). Hard pixels. Sword one length. The face is never covered. Planted feet never slide.
- No crosses or religious signs: a sword driven point-down with its cross-guard is the risk. Keep it tilted (at least ~12 degrees),
  burning, a hand or both on the grip, and never framed alone and upright against the ground; no praying hands, no halo.
- Teal fire on the ground is his own drawing in separate frames too: `<clip>/fx/` (transparent, same canvas) so the game can draw it
  under or over the crowd. The figure's frames carry no ground fire.
- Deliver per clip: `south-east/frame_*.png`, `anchor.json` {ox, oy, ms, hit (the peak frame)}, `strip.png` (3x, figure with fx), `loop.gif`,
  `src/`. Draw a rough of every pose first as one strip, fix the acting, then finish. At most 25 PixelLab generations a clip.
- A **RISE, MY COURT** (`rise/`, ~2400 ms, 16-18 frames): sword raised, driven point-down into the road; he drops to one knee behind it
  and bows his head a beat; teal fire runs out through cracks in the road (fx); he rises, one hand lifting palm-up as if pulling the dead
  out of the ground (the PEAK), the other on the sword; pulls it free. No bell.
- B **GRAVE TIDE** (`tide/`, ~1700 ms, 14-16 frames): the burning sword raised high in both hands, the flame doubles; he cleaves straight
  down in front (PEAK: the blade strikes the road); haul back up. Plus the WAVE as its own sprite, `tide/wave/`: a low wave of teal fire
  with two or three skulls rolling in it, travelling right, side view, ~60 x 34 px, 8-frame loop, then 5-6 frames of breaking up.
- C **SOUL TITHE** (`tithe/`, ~2000 ms, 14-16 frames): the sword lowered in the FAR hand, point down and out; the near hand reaches
  forward, open, and clenches (PEAK); he leans back pulling; teal wisps stream in to his ribs (fx, 3-4 strands from off the right side);
  eyes and ribcage flare; he straightens, bigger for a beat.
- D **THE CROWN FALLS** (`fall/`, ~2600 ms + the rise ~1800 ms): his fire gutters out (eyes, ribs, blade), knees go, he drops straight
  down into a heap of bones, plate, purple rag and the crown on top; the sword stays stuck in the road beside the heap, TILTED. A beat
  still. Then teal fire relights in the ribs, spreads, and he builds himself up again to king-3 (`fall/` = down and heap,
  `reform/` = the relight and rise). `death/`: the same collapse with the fire not coming back and the crown rolling off to the right a
  little and tipping over (last 5-6 frames); the last frame is the resting heap.

## PIXELLAB ALWAYS (the owner's rule, 2026-12-24: "Yeah let's use pixel lab always lol"; this beats every section above)
PixelLab draws and animates every figure. Our hands only CLEAN: loose pixels, the fixed colours, the anchor, joins, and copying the
figure's own approved PixelLab pixels back over a one-frame fault (a smeared face or crown, a flickering jewel). No limb, hand, cape,
leg or weapon posed from cut parts, and no anatomy drawn by hand. The hand-posed clips we have are GUIDES for timing and poses.
- Tools (`mcp__pixellab-cloud__*`; load with ToolSearch; `search_help(tool="...")` is free: read it first): `edit_image_pro_flash` for a key
  pose from the approved still (one sentence of pose, one of what must not change; give the hand-posed key frame as a reference picture
  too), `inpaint_image_pro_flash` for one region, `animate_image_pixminimax` between two pinned pictures (first AND last frame), or
  `animate_with_skeleton_v3`. Recipes: `art/pixellab/PIXELLAB-GUIDE.md` (a hero straight from PixelLab; uploads; downloads through
  `api.pixellab.ai/mcp/...` only, storage links are blocked); earlier lessons in `art/briefs/pixellab-hordes.md`.
- Way of working: settle the KEY POSES first (2-4 tries each, keep the best), look at them as one strip at 4x and 1x beside the approved
  still: same size, same face, same armour, same colours, hands on the weapon. Only then animate between neighbours, pinning both ends;
  drop doubled frames; put it at the figure's timing. A key pose that is off gets a new try, not a repaint.
- ONE job at a time per artist (five artists share the limit), starts 6-8 s apart. Budget ~40 generations a clip. If it can't be done in
  that, STOP and hand over PixelLab's best two with what is wrong; never fall back to drawing by hand.
- Never upload anybody else's pictures, only our own figures. No token, no account details in any file. No crosses or religious signs.
- Output size drift: scale is fixed by the approved still (check height and head width in pixels). Snap to the figure's own colours at
  the end by script. Keep PixelLab's raw frames in the clip's `src/raw/`.
- Report: generations spent, tries turned down and why (one sheet with them), what was cleaned by hand, weak spots, NOT CHECKED.

**Trap: the Grave Amalgam in the game is still the SMALL one** (main, 2026-12-24). `game/amalgam.json` already describes the BIG one, so building
from it (`build-pixellab-hero.mjs hl_amalgam`) switches him over. `scripts/build-hollow-horde.sh` leaves him out on purpose. To put the big one in
once the owner has picked his back walk (`frames/amalgam/north5` the heave | `north5-low` the knuckle walk): copy the pick into `soft/walk/north`, run
`scripts/crisp.py amalgam`, put `amalgam` back in the build script, run it, and set `{ ...blow(7, 11), per: 3.4 }` in pixrigs.js.
