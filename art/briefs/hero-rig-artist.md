# Hero rig: the artist's brief (one hero each, 2026-12-12)

Read first: `art/briefs/hero-rig.md` (why this exists: round 22 was turned down because its limbs were animated by
hand and Wren's joints bent the wrong way), `art/HERO-DIRECTION.md` (the look), then the two files you build on:
`concept/hero-rig.js` (the shared rig: read all of it) and `concept/hero-rig-wren.js` (the worked example).
Concepts only: NOTHING changes in `src/`. Stay inside the repo. Run no git command that changes anything.

## The one rule
Every limb in every frame comes from the GAME'S skeleton: `src/render/pix/rig.js` (`solve`, `walkPose`, `sampleKeys`,
`frameAt`) with YOUR HERO'S OWN POSES from the game's figure (`src/render/pix/fig-<knight|archer|friar|captain|storm>.js`:
its `CLIPS.walk` and `CLIPS.attack` pose functions, its rest pose, how the weapon is placed from the fist and forearm;
its `-views.js` for how the walk toward / away from us is built). Copy the pose numbers; scale lengths by the old
figure's own draw scale (its `SC`, if it has one) and tune only so the new build reads. You never write a limb solver,
never slide limb pixels by hand, never turn a bitmap. If the rig cannot do something, say so in your report
("BLOCKED: ...") or add a small helper in YOUR file; do not edit `concept/hero-rig.js` (the lead owns it).

## What you make: `concept/hero-rig-<hero>.js`
Same shape as the Wren example: `LEGEND`, `BONES`, `CLIPS = { walk, front, back, attack }`, `PROBLEMS`.
- **walk** (side, facing RIGHT, three-quarter like the picked idle): the game figure's walk pose (8 frames, its ms).
- **attack** (side): the game figure's attack keys, frame count and ms. The weapon is drawn every frame from the fist
  and the forearm's angle with `tube` / `rod` / `line` / `poly` (as the old figure derives its grip), never over the face.
- **front** (walking toward us, down the screen) and **back** (away, up the screen): `viewPose(F, BONES, +1 | -1)`
  on the side walk's clip, as the game's views do. FRONT may use the picked idle's own three-quarter head and torso
  stamps (as Wren does). BACK needs a head and torso seen from behind: cut them from round 22's
  `concept/hero-new-<hero>-back.js` where that drawing is right (heads, torsos, back gear ONLY: none of its limbs or
  motion), or draw them. BACK depth order: `art/briefs/views-artist.md` "The BACK stack" (held things lowest, arms just
  above the torso, back gear above them, head on top); every weapon stays visible from behind; the weapon IN the fist.
- Stamps (head, armless torso, feet, hands, back gear) are cut from the picked idle with `cut(...)` or hand-pixelled in
  the idle's own letters. The torso stamp must have the arms PAINTED OUT (see Wren's `TORSO`). Stamps move by whole
  pixels; they are never squashed.
- Things that trail (cape, plume, hair, hem, robe skirt) use `lag1` / `lag2` or the phase, a beat behind, as the old
  figure does. A long robe (Osric, Ysolde): the legs still walk on the skeleton under it; draw the skirt as a `poly`
  whose hem follows the two ankles / knees so the stride shows as the cloth swinging, feet below it.
- Keep the look: one navy line `a` round every part (the rig lays it), 3 tones a material in the idle's letters,
  the idle's proportions. A limb is about as thick as in the idle.

## The designs (the owner's picks)
Aldric `concept/hero-new-aldric-pose-1.js` (game figure `fig-knight.js`; its attack is APPROVED: keep its nine keys
and `swordAngle`; no round-22 views exist, draw his back stamps); Wren `concept/hero-new-wren-eyes-2.js`
(`fig-archer.js`); Osric `concept/hero-new-osric-eyes.js` (`fig-friar.js`; mace carried in the fist while walking);
Hale `concept/hero-new-hale-face-3.js` (`fig-captain.js`; halberd; do `walk`, `front`, `back`, `attack`, and if budget
allows his `spin`); Ysolde `concept/hero-new-ysolde-mouth-2.js` (`fig-storm.js`; staff, casting attack with its light
as a few lit pixels at the staff head). No religious symbols on any hero.

## Checking (every pass)
1. `node scripts/hero-style-render.mjs mod=concept/hero-rig-<hero>.js tag=rig<hero> zoom=4` must print "checks ok";
   read `.shots/hs_rig<hero>_sheet.png` (crop it with ffmpeg before reading: it is wide). Judge the 1x and 2x rows too.
2. `node scripts/hero-rig-check.mjs <hero>` must print 0 problems (knees forward, elbows back, bones their length,
   feet never crossing in front / back). A flipped elbow is allowed only where the game's own pose flips it.
3. Motion: `python3 scripts/hero-rig-play.py <hero>` writes `.shots/rigplay_<hero>_<clip>.gif` and an onion-skin sheet
   `.shots/rigplay_<hero>_<clip>_onion.png` (each frame over the last, ghosted): read the onion sheets. Ask of each
   clip: do the feet plant and pass? does the body bob once a step? do the arms swing against the legs? does the weapon
   stay in the fist? does anything pop, jitter by a pixel, or detach? Compare with the game's own figure:
   `node scripts/concept-render.mjs fig=<fig> clips=walk,attack zoom=3 tag=rigstudy_<fig>`.
4. At most three look-fix passes. Delete scratch PNGs you made beyond the ones named above.

## Report (short)
The file, the clips made, the pose numbers you changed from the game's and why, the check's output, each weak spot
you see named plainly ("WEAK: ..."), anything "NOT CHECKED" or "BLOCKED". Budget: about 90 tool calls.
