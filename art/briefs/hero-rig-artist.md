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

# Second pass: fluid and expressive (owner, 2026-12-12)

The owner on the first rigged pass: "they dont look as good as the old animations still. The other ones were a lot more
expressive and fluid. Also watch things like where the shoulder meets the torso on wren. Its one shirt but there is a
hard black line connecting the two pieces. It should be green all through. Take another attempt!"

The lead's diagnosis, from the game's Wren and the rigged Wren side by side at the same zoom (run
`python3 scripts/hero-rig-compare.py <hero> clip=walk` after a render and READ it before you change anything):
1. **Limbs are wires.** The game's arms and legs are solid, clear shapes (a sleeve, a cuff, a fist, a thigh, a boot);
   ours are thin uniform tubes that are mostly navy line. Every limb must measure what the picked idle measures (a leg
   5-6 px wide with 3-4 px of colour, a boot wider than the shin with a real foot, a forearm with its cuff or bracer,
   a fist of 4 x 4) and taper like a limb (thigh > knee > shin; upper arm > wrist). Use per-point radii.
2. **A line cuts every garment in pieces.** Same garment = one `body`: give the torso stamp `{ body: "tunic", fill: "<its
   letters>" }` and every tube / poly of the same cloth or plate `{ body: "tunic" }`. The rig then drops the navy line where
   they join (within `weld` px of the limb's root, default 6; `weld: true` everywhere) and keeps a dark tone on the
   limb's lower-right edge. Shoulder into chest, sleeve into mantle, thigh into trousers, skirt into robe, hood into
   cowl: no line. Different materials (skin on cloth, leather on cloth, steel on cloth, a weapon) KEEP the line. Read
   `concept/hero-rig.js` `_join`.
3. **The body is a board.** One rigid torso stamp and one rigid head make the figure stiff while only the limbs move.
   Break the trunk as the game's figures do, each piece pinned to ITS OWN skeleton point and moved by whole pixels:
   hips / skirt on `P`, chest on `C` (so `lean`, `rise`, `rx` and the twist show as the chest leading or trailing the hips
   by 1-2 px), shoulders / pauldrons / mantle caps on `sN` / `sF` (they counter-swing with `twist`), head on `N` with `hx` /
   `hy`. A hem or skirt is a `poly` that swings with the legs. Nothing above the ankles should be identical in two
   neighbouring frames of a walk.
4. **Nothing follows through.** Every soft or hanging thing (cloak, cape, hair, ponytail, plume, feather, tassel, rope
   end, robe hem, quiver, scabbard) lags the body by a beat (`lag1`, `lag2`) and OVERSHOOTS: 2-4 px of travel at the tip,
   less at the root, drawn as a `poly` or a chain of points, not a stamp nudged one pixel.
5. **The stance straddles.** In the side walk the two feet's paths lie almost on one line (hip offsets about 1.5 px
   each way in the walk; keep the wide three-quarter stance only when standing), so the legs scissor and pass as in the
   game's walk. Stride, lift and bob must read at 1x: compare frame for frame with the game's row.
6. **Attacks need their accents.** Keep the game's keys and timing, but make sure the anticipation (the wind-up leans the
   chest back, the head follows), the strike (the chest and head drive forward, the back foot digs in) and the settle are
   VISIBLE in the trunk and head, not only in the weapon arm. A smear or streak on the fastest frame is welcome where the
   game's figure has one.
Keep everything from the first pass that was right: every limb on the skeleton, the check at 0 problems, the weapon in the
fist and off the face, the picked heads and faces untouched.

Checks for this pass, all three before you report:
- `node scripts/hero-style-render.mjs ...` "checks ok"; `node scripts/hero-rig-check.mjs <hero>` 0 problems.
- `python3 scripts/hero-rig-compare.py <hero> clip=walk` and `clip=attack`: read both (crop if wide). Say in your report,
  for each of the six points above, what you see in the game's row and in yours.
- `node scripts/hero-rig-motion.mjs <hero>`: report the numbers (not a target to game: a guide).
Budget: about 60 tool calls. Report as before, with WEAK / NOT CHECKED named plainly.
