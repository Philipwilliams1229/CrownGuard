# Hollowfen animations, round 2: the weak clips redone (2026-12-23)

The owner bought the bigger PixelLab plan: "Whatever is left to finish tell them to finish." Budget is no longer the limit
(10,000 on the account; this session may use ~1,500 and run 5 jobs at once: **each artist at most 2 at a time**), so roll a clip
as often as it takes: 3-4 tries of a clip, keep the best. Quality bar: it must be plainly BETTER than the clip in the game now, at
1x, playing. If no try beats it, say so and keep the old one.

Read first: `PICKS.md` (finals, colours), `anim-brief.md` (roads, files, checks: still the rules), the Hollowfen lessons in
`art/briefs/pixellab-hordes.md`, and the walk recipes in `art/pixellab/PIXELLAB-GUIDE.md` (hand-written `poses`: foot lands,
sinks, the other leg passes, rises; feet pulled in under the hips).

**Files.** Before replacing a clip, move the old folder to `frames/<foe>/old-r1/<clip>/<dir>/`. New frames go in the same place
as before (`frames/<foe>/<clip>/<dir>/frame_NNN.png`), and `manifest.json` gets the new count, `ms` and blow frame. Drop tries you
rejected. Touch only your own foes. Never `src/`, `game/*.json`, other foes, or git.
**Every clip in a view must keep the approved design**: same head, colours, weapon, height (measure: within 2 px of the side view).
No painted slash arcs, dust or glow trails. No crosses or religious marks. Deep green, faded or bright purple, flame teal `#00c6b3`.

## Artist 1: the fliers (wraith, wight)
- **Wraith, front and back:** the big hooked claw of the final (`pass1/wraith-r2-2b-hand3b.png`) is on the side view only. Give the
  south and north stills the same claw on the same arm (the reaching one; `edit_image_pro_flash`, method reference, or a graft by
  script in his own colours), get the still right FIRST, then animate the hover from it. The hover should read: a clear 2-3 px bob
  and the tatters trailing. The foot-like teal bit under the hem goes (the owner had it removed from the side). In the back
  view the chain is a bright orange X: make it rusted dark iron as in the side view.
- **Wight, front and back:** a flat-topped block where the circlet was cut off; the back has NO HEAD at all, only a collar. Draw a
  proper bare head: a gaunt skull-like crown with thin white hair as in the side final (`pass1/wight-B-nocirclet.png`), front with
  its teal eyes, back with hair falling over the collar. Stills first, then the hover.
## Artist 2: the walkers (crypt, gravecaller)
- **Crypt Warden, front and back walks:** he sways without stepping. A heavy march: each knee lifts, the foot plants flat under the
  hip, the body sinks 1-2 px on the plant, the hammer rocks. Try skeleton-v3 with hand-written poses first. The front view also shows
  a stray spiked lump over his other shoulder (the haft's end); it should read as the haft or go. **Side walk:** the last frame
  lifts a leg and the loop hitches: redo it as a true loop.
- **Gravecaller, front and back walks:** the robe hides the legs, so the STEP must show in the hem: hem swinging side to side, a
  boot tip showing under it each step, a 1-2 px bob, the crook planted in time and the lantern swinging. **Remove the small white
  cross-shaped thing on the belt in the front view** in every frame (no religious marks). Clear the grey smudge by the crook in
  the attack's three frames. Check the other views and clips for the cross too.
## Artist 3: the rest (ghoul, ghast, bonearcher, amalgam)
- **Ghoul:** the side run is lumpy: a loping run on all fours with a clear gather and stretch, back level, head steady. North
  (running away): it reads as a headless man on two bowed legs; it must read as a beast on ALL FOURS seen from behind (haunches
  high, the arms reaching past, the back of the skull visible above the shoulders). South: check it matches.
- **Ghast attack:** both arms flung up, a held beat, then SLAMMED down with the whole belly dropping, 10-12 frames, blow named.
- **Barrow Archer:** the bow is dark and lost against the cloak in every moving frame, but brown in the final
  (`pass1/bonearcher-A-fix.png`): colour the bow (only the bow) that brown in all four clips by a script that knows where the
  bow is (per-frame region or connected strokes), eyes steady teal in every frame that shows the face, and mend the front walk's
  frame that kicks a leg out. NEW clips: **shoot in south and in north** (same 12-frame timing as the side one, loose at frame 7),
  so he can be seen shooting on roads that run up and down the screen. No arrow in flight painted.
- **Amalgam:** the attack's blow frame has a cut across the hand (it looks like a comb): mend it. Check the walk's loop seam.

## Eyes (all artists, your own foes)
For the Blood Moon the game lights the eyes. For every clip and direction that shows the face, write `frames/<foe>/eyes.json`:
`{ "<clip>/<dir>": [ [[x,y],...] per frame ] }` in the frame PNG's own pixel coordinates: the 1-4 pixels that ARE the eyes or
the sockets (empty list for a frame where none show; leave the north views out). Find them by looking at 8x crops; a glowing hood
rim, rune, sore or lantern is not an eye. The Amalgam: its main head's eyes only. Include the clips you did not redo.

## Report
Per clip: tries, cost, blow / loose frame, what is better than before, and what is still weak ("NOT CHECKED" where you did not
look). Look at 3x strips and 1x, and a GIF for each loop. Save before | after strips to your scratch folder.

## BIG foes are BIG (owner, 2026-12-23: "I like that some enemies are big. Like the trolls ... Its actually cool that they are bigger than the heroes")
Three of ours are redrawn BIGGER (side view, art px, body to the top of the head, weapon not counted; heroes ~62):
**Grave Amalgam 84-92 tall and WIDE** (many dead stitched together: it must look able to hold the three ghouls it splits into),
**Crypt Warden 80-86** (his hammer in proportion), **Plague Ghast 56-60**, bloated WIDE rather than tall.
- REDRAW at the bigger size with the approved final as the reference (same design, colours, one-pixel line, MORE detail where there is
  room). Never enlarge the old picture. Road: `create_character_pro_flash` on a canvas that fits (about 112-128 for the warden and the
  amalgam, 80-88 for the ghast), the approved final as `style_image` ("this exact character, same design, drawn larger") + a
  full description; 3-5 tries, keep the closest; reference edits (`edit_image_pro_flash`) for a part that drifts. It must be the same
  creature the owner approved, seen side by side.
- Save the still as `pass2/<foe>-big.png` (+ `-south`, `-north`), then make ALL its clips new from it: walk in three views, attack, eyes.json;
  the weak-spot fixes above are folded in (not done on the small one). Old clips to `old-r1/`. Ids in `ids-big.json`.
- The weight must show: slower steps, the body sinking on each plant.
