# Hero rig: animate the new hero designs on the game's own skeleton (handover, 2026-12-12)

## Why this exists
Round 22 (art/briefs/hero-style.md "# Round 22"; `notes/hero-style-rounds.md` "Round 22") gave the five picked hero designs walks,
side / back views and attacks. The owner turned the whole round down: "oh boy. Listen i need you to go back and
look at the animations we hade for these guys, how their bodies are rigged up, skeleton logic, etc. and try again.
Take your time ... Use as many opus agents as you want", then "wrens joints are all the wrong way."

What went wrong (the lead's diagnosis): every round-22 artist animated by hand or wrote a private, ad-hoc limb drawer
in its own scratch generator. None used the game's skeleton. Wren's side view drew arms and legs from its own two-bone
IK with the fold on the wrong side (knees and elbows bend backwards); other files move limbs by sliding pixels, so
strides are faint, arms hang still, weapons are rotated bitmaps. The lead also only judged frame strips, never motion.

## What the game already has (read these first; do not change anything in src/)
- `src/render/pix/rig.js` (137 lines): THE skeleton. A pose is a small bag of numbers (rx, drop, rise, lean, twist,
  hx, hy, aN / aF = [angle, reach, flip] for the near / far arm, fN / fF = [x, lift] for the feet). `solve(pose, BONES)`
  returns every joint (P hips, C chest, N neck, sN sF shoulders, eN eF elbows, hdN hdF hands, hN hF hips, kN kF knees,
  anN anF ankles). Bones keep their length; `ik(..., side)` picks the fold: ELBOWS FOLD BACK AND DOWN, KNEES FORWARD
  (leg side -1; arm side +1 unless flip). `walkPose(ph, {stride, lift, swing, bob})`: feet on a real path (planted half
  the cycle, swung on an arc the other half), hips sink at each footfall, shoulders counter the hips, arms swing against
  the legs. `sampleKeys(keys, ph)` eases between keyed poses; `frameAt(clip, f, B)` gives the skeleton plus two lagged
  ones (`lag1`, `lag2`) for things that trail (capes, plumes, hair, hems).
- Each hero's approved animation, as poses on that skeleton (`CLIPS` = idle / walk / attack and more, `BONES`, the
  weapon's grip derived from the solved forearm, the static depth order):
  Aldric `fig-knight.js` (the approved cut: `GUARD`, the attack's nine keys, `swordAngle`), Wren `fig-archer.js`
  (draw and loose, `AIM`), Osric `fig-friar.js`, Hale `fig-captain.js` (sweep, whirlwind `spin`), Ysolde `fig-storm.js`.
- Front and back views: `fig-<name>-views.js` and `art/briefs/views-artist.md` (the BACK stack: in BACK, higher z is
  behind him; held things at the bottom, arms just above the torso, back gear above them; shields clear of the head in
  FRONT; every weapon kept from behind; feet connected; the weapon IN the fist). Style guide: "Joints and motion",
  "Arms and the head", "Walking up and down the screen", "Front and back views", "The joint kit".
- Renders of the game's figures: `node scripts/hero-style-render.mjs fig=<knight|archer|friar|captain|storm> tag=<t>`,
  `node scripts/concept-render.mjs`, `node scripts/views-render.mjs`.

## The designs to animate (picked by the owner; concepts only, hand-pixelled grids, ~34 x 56)
Aldric `concept/hero-new-aldric.js` (too close to a stock picture to ship; two re-poses `-aldric-pose-1.js` /
`-pose-2.js` await the owner's pick: ask which, or animate pose 1 and say so), Wren `concept/hero-new-wren-eyes-2.js`,
Osric `-osric-eyes.js`, Hale `-hale-face-3.js`, Ysolde `-ysolde-mouth-2.js`. Rules: `art/HERO-DIRECTION.md`.
Round 22's files (`concept/hero-new-<hero>-{down,side,back,attack}.js`) are the REJECTED attempt: keep them for the
before | after, reuse a drawing only where it is right (heads, torsos), never their motion.

## The job
1. Study first (the lead, not only agents): play the game's five heroes' idle / walk / attack and views as LOOPS, read
   rig.js and the five fig files, and write down per hero the skeleton proportions, the walk's numbers, the attack's
   keys and what trails. An Opus agent per hero may do the per-hero study in parallel.
2. Build ONE shared rig for the new style in `concept/` (e.g. `concept/hero-rig.js`) that IMPORTS rig.js's `solve`,
   `walkPose`, `sampleKeys`, `frameAt` (read-only) and each old figure's clip poses, scaled to the new figures' size
   (they are ~56 px tall, close to the old 55-56), and draws a new-style figure from the solved joints into a letter
   grid: hand-pixelled stamps for the head and torso (cut from the picked idle) pinned to N / C / P; limbs as tubes
   through shoulder-elbow-hand and hip-knee-ankle with the design's flat tones and ONE navy 1-px line laid by the rig;
   the weapon a drawing placed by the fist and the forearm's angle (never a rotated bitmap: redraw per angle step);
   depth order per view from the old figure. Side, FRONT (toward us) and BACK (away) views. Output stays the same
   module shape (`LEGEND`, `CLIPS = { <clip>: { ms, frames } }`) so `scripts/hero-style-render.mjs` and the page work.
3. Prove the rig on ONE pilot hero (Wren: her joints were the complaint) before the others: side walk, front walk,
   back walk, attack. Check by machine that every knee bends forward and every elbow back (sign of the cross product
   at each joint, every frame) and that bone lengths never change; look at the loop PLAYING (a browser page or a GIF /
   APNG), not only strips; put it beside the game's own Wren playing the same clip.
4. Then one Opus artist per hero on the proven rig, in parallel; each owns its hero's stamps and tuning only.
5. One page for the owner with every loop playing: the game's figure | round 22 (rejected) | the rigged retry, per
   hero and clip. Weak spots go to a Fable advisor before the owner sees them (`notes/how-we-work.md`, "Who does what").

## Standing notes
Plain words to the owner, no jargon. Nothing goes in `src/`. No religious symbols on heroes. Artists never search
outside the repo and run no git that changes anything. Side views were drawn facing right only; whether left is a
mirror or its own drawing is still an open question to the owner (the game's figures mirror). Osric's mace: resting
or carried is also still open. Keep `notes/heroes-look.md` and art/HERO-DIRECTION.md current.

## STATUS (2026-12-12, the retry: "round 23")
Built, concepts only (nothing in `src/`):
- **`concept/hero-rig.js`** (the lead's): a `Sheet` that draws a skeleton solved by `src/render/pix/rig.js` into a letter
  grid: `stamp` (hand-pixelled head / armless torso / feet, moved by whole pixels), `tube` (limbs through the solved
  joints; the rig lays the navy line round each part and the three flat tones inside), `poly`, `rod`, `line`, `dot`;
  `bake(clip)` on the game's own clip shape; `viewPose(F, BONES, +1 | -1)` for walking toward / away (the game's views'
  logic); `checkSide` / `checkView` (knees forward, elbows back unless the game's pose flips the arm, bones their
  length, feet never crossing). Coordinates are the rig's (x forward, y down, ground 0).
- **`concept/hero-rig-<wren|aldric|osric|hale|ysolde>.js`**: one Opus artist each on `art/briefs/hero-rig-artist.md`;
  each imports or copies its game figure's poses (`fig-archer|knight|friar|captain|storm.js`). Clips: `walk`, `attack`,
  `front`, `back` (+ Wren `stand`, Hale `spin`). `-v1.js` = each file before Fable's fix pass (kept for the page).
- Tools: `node scripts/hero-rig-check.mjs [hero]` (0 problems on all five), `python3 scripts/hero-rig-play.py <hero>`
  (GIFs + onion sheets from the rendered strips), `node scripts/hero-rig-page.mjs out=<dir>/index.html` (the review
  page: game today | round 22 | first pass | with fixes, every loop playing; one self-contained file).
Lessons:
- The new build's shoulders are set much wider than the game's (a three-quarter stance: shN about -5.5..-7 against
  -2.6), so the game's arm numbers leave a weapon fist short of the face: Fable's fix for four heroes was a narrower
  near shoulder and / or more reach on the keys that pass the head, never a depth trick.
- Feet paths must sit under their own hips (`spread`), and strides scale with the figure ONCE (Osric's walk was scaled
  twice: a tent of a habit).
- Depth: a weapon goes UNDER the head (never over the face), the near arm over it.
Known gaps (said on the page): walking toward us uses the idle's three-quarter head (no true front heads yet; round
22's `-down.js` files are three-quarter too, not usable); sideways faces right only; Aldric uses re-pose 1.

## Second pass (same day; owner on the first rigged page: "they dont look as good as the old animations still. The other ones
were a lot more expressive and fluid ... where the shoulder meets the torso on wren. Its one shirt but there is a hard black line")
The lead's diagnosis (game's Wren beside the rigged Wren at one zoom, `python3 scripts/hero-rig-compare.py <hero> clip=`): limbs
were thin outlined tubes, every garment was cut by lines, the trunk was one rigid stamp, nothing trailed, the walk straddled.
- Rig: SAME-GARMENT WELDING (`body` / `fill` / `weld` on tube, poly, stamp; `_join` and `rows()` in hero-rig.js): a part's navy rim
  is dropped where it lies over fill of the same body near its root; a dark tone stays on its lower-right edge.
- Brief: "# Second pass" in hero-rig-artist.md (six points: solid tapered limbs at the idle's widths; one garment no line; the
  trunk split and pinned to P / C / shoulders / N; follow-through of 2-4 px; walk feet nearly on one line; attack accents in the
  trunk). Each artist resumed; `-v2.js` = what the owner saw before this pass.
- `node scripts/hero-rig-motion.mjs` prints the share of pixels changing a frame, game vs rig (a guide only: the first pass
  already scored 0.75-1.3 of the game's, so stiffness was about HOW parts move, not how many pixels change).
- Page: `node scripts/hero-rig-page.mjs out=... notes=... [prev=v2]` now shows game today | last seen | new attempt.
Weak spots were labelled on the page and NOT sent to Fable this round (a fast turn on the owner's note).

## Third pass (same day; the owner's notes on the second page, their words)
"issues with aldric shield, it sits in front of his shoulder pad. sword looks different on front view. feet look weird on new
attempt front view. his legs could be wider as well. chest plat blends into helmer when moving. Gold stripe on shoulder pad moves
separately. osric attack was actyally better in the body on the first attempt, but i like the new attack swing on the new attempt.
can you lighten his skin abit too he blends in with his robe. head separates from body on rear view. Have hale hold the lance with
one hand while awlking. More upright. side view. Can you also lighten up his armor again. On front and back views he looks
bowlegged. Ysoldes hair went grey. Also she doestnt have the lighting effect on her from her mage staff. Take this and run with it.
I want highger quality results! no floating body parts, check to make sure the legs walk correctly, polish! do your best. Review it
and fix before bringing it back to me."
Rules for every hero from these notes (not only the one named):
- NO FLOATING PARTS: `scripts/hero-rig-check.mjs` now fails any loose piece of 3+ px in any frame (8-way); free-flying fx use
  letters of their own listed in the module's `FX` export. A head always has a neck / collar joining it from every view.
- One weapon, one drawing: the weapon in FRONT / BACK is the side view's and the idle's (same size, same letters).
- A piece and its trim are ONE part on ONE anchor (a pauldron's gold stripe never moves by itself).
- Gear order follows the body: a shield hangs from the forearm BELOW / BEHIND the pauldron.
- Toward / away: feet under their hips, knees straight between (viewPose `kneeOut` 0), end-on feet drawn for that view.
- Tones stay the picked idle's (Hale's steel, Ysolde's pale hair): compare against the idle after any redraw; skin must stand
  off the garment behind it (Osric).
- A caster's light falls ON her (Ysolde): a lit rim on the parts facing the crystal, as the game's spell light.
- `-v3.js` = the second published pass (what these notes are about). The lead reviews every clip and sends work back BEFORE the
  owner sees it (owner: "Review it and fix before bringing it back to me").
Third pass DONE and republished (same Artifact, game today | `-v3.js` | new): each artist resumed with its notes; the lead
reviewed every hero's clips on a zoomed sheet and sent back Wren (a dotted band behind her cap read as a face; front legs were
stiff posts), Hale (the halberd ran up the middle of him, a twig free arm, the skirt hid the walk) and Aldric (the plume stripe
over the gold band read as a cross from behind; blade touching the helm). All five: joint + loose-parts check 0 problems.
Remaining weak spots are labelled on the page. Not sent to Fable. Page copy for a pass is edited in the built file after
`hero-rig-page.mjs ... prev=v3` (the lede and the ask are per pass).

## Fourth pass: ALL the animations for all five heroes (owner, 2026-12-12; a NEW Opus session leads it)
The owner on the third pass + Wren's cutscene pilot: "looking really good though! Lets go ahead and do the all animations for
all heroes. Start a new session with opus to do it. Im almost out of fable for the week." and "can you fix wrens knees too,
they never go straight when shes walking."
**No Fable this pass** (no advisor, no Fable artists): Opus lead, Opus artists (`subagent_type: "artist"`, `model: "opus"`).
Still concepts: NOTHING changes in `src/`. Plain words to the owner. Commit and push as you go; no PR.
1. FIRST, Wren's knees: in her side walk (`concept/hero-rig-wren.js` `walk`, and `hero-rig-wren-cut.js` `walk16`) the knee
   stays bent through the whole stride. A walking leg is STRAIGHT at heel strike and through mid-stance (the standing leg
   carries her), and bends only as it lifts and swings through. Likely cause: the hips ride too low for the leg bones
   (`drop` / bob) or the feet reach too little, so `ik` always folds the knee; raise the hips / lengthen the reach at contact
   until thigh + shin are nearly in line on the contact and passing frames. Then check the SAME on the other four heroes and
   add it to `scripts/hero-rig-check.mjs` (each leg must be nearly straight, e.g. knee angle >= ~165 degrees, on at least one
   walk frame; fail otherwise).
2. Then the full set for each hero, one Opus artist a hero, each owning only `concept/hero-rig-<hero>.js` (+ a
   `-cut.js` for cutscene clips, as `hero-rig-wren-cut.js`): everything the game's figure has that is not yet rigged (read
   each `src/render/pix/fig-*.js` and `-views.js` for its clips: idle / stand, walk, attack, abilities such as Aldric's
   Charge, Wren's sky volley, Osric's Sanctuary / Consecrate casts, Hale's spin (done) and levy horn, Ysolde's Chain Storm and
   Thunderclap casts, hurt / fall if the game has them), front and back walks, and the cutscene set the pilot proved on
   Wren: a 16-frame walk, a long standing loop, a greeting; plus acting gestures (talk, nod, point, flinch, kneel, turn: the
   owner has not picked which matter most; draw talk + nod + point first and ask).
   Known gaps to close along the way: true front-facing heads for the toward-us views (they use the three-quarter head),
   left-facing sides (ask the owner: mirror or own drawing), Aldric is re-pose 1 (pose pick still open), the cutscene pilot's
   weak spots (raised arm nearly straight, hand a stub on two frames, ~0.5 s near-still in the idle).
3. The lead reviews every clip PLAYING or on zoomed frame sheets and sends work back before the owner sees it. Every hero:
   `node scripts/hero-rig-check.mjs` 0 problems, `hero-style-render.mjs` checks ok.
4. Publish on the SAME Artifact (https://claude.ai/artifact/6HqwatvK7kdnURqGBCzrj7; `Artifact` read it first, then publish
   with `url`), built by `node scripts/hero-rig-page.mjs out=<scratchpad>/rigpage/index.html notes=<json> prev=v3` (extend the
   script for the new clips; the cutscene section is per hero now). Copy each current file to `-v4.js` before changing it so
   the page can show last seen | new. Weak spots labelled on the page.
Artists from the earlier passes cannot be resumed from a new session: brief fresh ones with `art/briefs/hero-rig-artist.md`,
this file, and each hero file's own header notes.

### Fourth pass, step 1 DONE: straight walking knees (all five + Wren's cutscene walk)
Cause (measured): rig.js puts the hips 0.7 px below a straight leg and sinks them more at each footfall, so every walk's
standing knee sat at 138-149 degrees on ALL five heroes, never straight. Fix in `concept/hero-rig.js` (the lead's, no `src/`
change): `straightWalk(pose, B, { knee = 172 })` sets the hips' height each frame from the PLANTED feet (as high as the most
stretched planted leg allows at 172 degrees); the bob now comes from the legs (highest over the standing leg, lowest at
contact). Every side walk wraps its pose in it, after any spread / scaling (Osric's: in the `SIDE` loop, after `spread`).
Now 172 degrees from heel strike through mid-stance on every hero; the swinging leg bends to 97-120. `bake()` also writes
every frame's skeleton to `BAKED`, and `scripts/hero-rig-check.mjs` FAILS any side walk (a bake named with "walk") where a
planted leg at or ahead of its hip is under 165 degrees, or a leg never straightens; it now also checks the `-cut.js` files.
`-v4.js` = every file as the owner last saw it (third pass + Wren's pilot), kept for the page's last seen | new.
Any NEW walk (a 16-frame cutscene walk, a march, a carry) must wrap its pose in `straightWalk` too.

### Fourth pass DONE and republished (2026-12-12, Opus lead + five Opus artists, no Fable)
(The `artist` agent type did not load in this session: the session started one folder above the repo. The artists were
general Opus agents told to read and follow `.claude/agents/artist.md`; same rules, same result.)
Every hero now has, board file `concept/hero-rig-<hero>.js`: `idle`, `walk`, `front` (a true FRONT-FACING head on all five),
`back`, `attack`, and its two abilities: Aldric `slam`, `charge`; Wren `volley`, `heart`; Osric `sanctuary`, `consecrate`;
Hale `sweep`, `levy` (+ `spin`); Ysolde `storm`, `thunder`. Cut file `concept/hero-rig-<hero>-cut.js`: `walk16`, `idle`
(28-32 frames, 3.5-4 s), `hail`, `talk`, `nod`, `point` (one-shots start and end on the idle pose so they chain).
`node scripts/hero-rig-check.mjs`: 0 problems on all ten files (knees straight, joints, loose parts, sizes).
The lead's review (zoomed frame sheets of every new clip) sent back: Wren (hail and point acted BEHIND her: the near shoulder
sits ~6 px back; fixed with a per-clip `fwdN` that brings the near shoulder forward and re-solves the arm with `R.ik`),
Aldric (hail too small -> a real sword salute with a `tilt` wrist key; the charge's run-in had no flight phase; slam's
wind-up hid the shield), Hale (the levy horn unreadable -> bigger, across the chest; the horn now hangs on his belt in every
side clip so it never pops in; the attack's first frame jumped -> blended over 0.2). Ysolde and Osric passed first time.
Lessons: (1) this build's near shoulder sits far back, so any gesture with the near arm (wave, point, talk, horn) must turn
the shoulders into it or it happens behind the body; (2) a weapon held in a fixed grip limits salutes and pointing: add a
keyed wrist term in the hero's own file, never a turned bitmap; (3) the nod is 1-2 px on every hero (the head moves as a
whole stamp): it reads at 4x, faint at 1x.
Page republished on the same Artifact (game today | `-v4.js` | new; a cutscene section per hero; weak spots from
`art/briefs/hero-rig-notes-v5.json`). Questions put to the owner: do the knees look right; do the abilities read; which acting
clips next (flinch, kneel, turn not made); Hale's horn always on the belt or only when used; the gold diamond on Hale's tabard
(from the picked idle) can read as a "+" at 1x: keep or reshape; facing left mirror or own drawing; Aldric re-pose 1 or 2.

## Fifth pass: the owner's notes on the fourth page (their words, 2026-12-12)
"aldric new attempt walking towards us helmet took a step back, looks great in all the other ones. osrics mace looks a lot
less like a mace. Hales body looks a bit too thin now, the shoulder of the arm holding the halberd is weirdly forward on the
walking twoards us. Also the halberd design took a step back. his legs also need some work in the front and back walking
views. his body separates on the sound the levy animation. cutscene version of his wlak has his head being removed.
ysolde looks great."
Fifth pass DONE and republished (same Artifact, last seen = `-v5.js` | new; `-v5` cut copies import their own `-v5` board
copies so "last seen" stays frozen; weak spots `art/briefs/hero-rig-notes-v6.json`):
- Aldric: `front` back to the v4 three-quarter helm (a face-on helm rebuilt from v4's pixels was not clearly better).
- Osric: the mace redrawn as the GAME's (sent back once: a flanged gold head still read as a corn cob / lantern): a round
  light-steel ball (new letters `L`, `V`) with six short gold points, an iron collar, a brown wooden haft, a gold butt; one
  `drawMace`, every clip and view. Lesson: a weapon reads by the game figure's silhouette and VALUE (pale steel on a dark
  robe), not by detail; compare against the game's figure at the same zoom before redrawing.
- Hale: bulk back to the picked idle (legs 3.8 / 3.4 / 3.0 and knee cops, thicker arms, wider side skirt, a back-plate edge
  from the side); near pauldron level toward us; the halberd redrawn as the idle's (2-px wooden haft, gold collar, broad
  axe blade, back beak, tassel) everywhere; front / back legs on Wren's `liftLegs`; levy's belt-to-skirt gap closed (the
  skirt's top always meets the belt under the chest); cut walk16's head no longer lags off the collar (the helm takes its
  height from the chest, only its x trails). Lessons: a part on a lag must never open a gap with what it sits on (lag only
  the free direction); compare thickness against the picked idle after every pass (limbs drift thin).
Still open to the owner: Hale's horn always on the belt or only when used; his tabard's diamond; which acting clips next;
facing left; Aldric's re-pose.

## Sixth pass: the owner's notes on the fifth page (their words)
"Looking so much better. Wrens arm goes upside down when she shoots, watch that elbow bending the wrong way. And also the feet in
the front and back walking views look strange. Can we try to fix that? It looks like she's like pidgeontoed"
Owner, same pass, on Hale: "Hales body still needs work, and the halberd still needs work. Hales body moves side to side a lot
when walking, and just looks skinny. Especially his hips are set really wide."
Sixth pass DONE and republished (last seen = `-v6.js`; weak spots `art/briefs/hero-rig-notes-v7.json`):
- Wren's elbow: the fold changed side while the arm was bent (after the loose, and from rest into the draw), so the arm turned
  upside down for a frame. Now the fold changes only where the arm is straight (reach ~0.99), the elbow stays back / up
  through draw, release and the reach to the quiver; her file's PROBLEMS fail any side frame with the near hand above the
  shoulder and the elbow below the shoulder-hand line (not in cut clips: a waving arm's elbow is rightly below it).
  RULE for every hero: an arm's fold (flip) may change only on a nearly straight arm.
- Wren's feet toward / away: no inward tuck on a lifted foot (it rises under its own hip), hips / feet a little wider,
  end-on boots per side (mirrored, re-lit from the upper left), toes a hair out. RULE: never tuck a foot toward the middle.
- Hale: hips toward / away 4.6 -> 3.9 (legs ~1 px apart, inside the tabard), sway 0.9 -> 0.1 and the planted-foot shift
  halved (a heavy figure moves by its legs, not by rocking), side march steps 0.8 of the game's, pauldrons out to the idle's
  chest + pauldron width, thicker sleeves, the halberd head redrawn (tall spike, ~10 x 7 crescent blade, back beak, langets,
  gold collar, tassel, haft 66). RULE: copying another hero's view code (Wren's liftLegs) must be re-tuned to the build.

## Seventh pass: the owner's notes on the sixth page (their words)
"Just make wrens feet narrower. The look like duck feet. Elbow still bends up on attack animation. On the draw of the bow.
Feet fix needs to go in for all. Hales body looks even thinner now?!"
Seventh pass DONE and republished (last seen = `-v7.js`; weak spots `art/briefs/hero-rig-notes-v8.json`):
- Wren's draw: with her near shoulder ~6.5 px behind the chest, a hand at the chin could only be reached by folding the
  elbow up by the hat. The near shoulder now comes forward for the draw (`fwdN` / `shiftNear` in the board file, the arm
  re-solved with `R.ik`), `handAt()` puts the string hand under the chin, the elbow straight back at its height, the forearm
  level along the arrow (the game archer's full draw). PROBLEMS fails an elbow > 1.5 px above the hand at draw > 0.8.
- THE FEET RULE (owner: "Feet fix needs to go in for all"), toward / away: end-on feet about the shin's width + 1 (a boot,
  not a flipper), toe straight ahead, no outward flare (duck feet), no inward tuck (pigeon toes), each under its own hip,
  the lifted foot rising straight up. Wren's redrawn (6 px); Aldric and Ysolde already met it; Osric's sandals were cut off
  by the sheet's bottom edge or hidden by the hem (ground raised 3 rows in front / back, sandals over the hem's edge); Hale's
  lifted foot lost its tuck.
- Hale "even thinner": measured, the front was the idle's width; the LONG halberd (haft 66) made him read tall and lanky,
  and the side trunk was narrow. Haft back to the idle's length (55: the head's top just above the helm's top), the side
  breastplate curved 2-3 px forward (trunk ~16 deep), skirt wider, thighs ~8 px, front / back legs 7-8 px with wider knee
  cops. RULE: judge thinness against the picked idle at the same zoom, and watch what makes a figure read TALLER.

## Eighth pass: the owner's note on Hale, with a marked-up screenshot (`art/briefs/ref/hero-rig-hale-owner-v8.png`)
"Here's the problem with hale. His left side in this photo goes in a lot, makes him look skinny. And on the back his back
should be the same width as his waist. Make his upper back a bit wider to make sure the shoulders don't float off"
(Correction from the owner: "It's more the screen left side I'm concerned about": his right, the halberd side.)
Eighth pass DONE and republished (last seen = `-v8.js`; weak spots `art/briefs/hero-rig-notes-v9.json`): `drawView` in
hero-rig-hale.js lays a 15-px steel trunk block under the chest stamp, shoulders to tabard, front and back; the halberd
arm hangs against it (elbow 9 px out, fist 10, the haft moved in beside him), the free arm too (8.6); from behind the
block makes the back as wide as the waist with the pauldrons seated on its top corners. RULE: toward / away, a figure is
ONE solid block from shoulder to hip: no background between a hanging arm and the trunk, no step in under the pauldrons.

## Ninth pass: the owner, on Hale: "Ok and then can you add a blue feather to hale?"
Ninth pass DONE and republished (last seen = `-v9.js`; weak spots `art/briefs/hero-rig-notes-v10.json`): Hale's blue feather
(`feather` drawer in hero-rig-hale.js): in the helm's band at the back of the crown on his left (away from the halberd),
~8 px, 3-4 px of colour, the tabard's light blue on the upper / outer half, mid blue the rest, dark only as a 1-px shade, a
pale quill, a gentle curve back; every clip and view; the tip lags (board: lag skeletons; cut: a head spring). Sent back
once (it first read as a dark grey spike). The owner also asked "What's repose 2?": shown a picture (pick, re-pose 1,
re-pose 2: today's game stance, sword upright before the chest, shield tucked behind, more red cape and skirt); their pick
is still open (`.shots/aldric_reposes.png`).

## Tenth pass: owner notes relayed from the handover session (session_01WzVf1kKcNbCCx8oHtANB5K), their words
Typed there by mistake about the FOURTH-pass page; the other session says the owner stands by them. Not yet confirmed
in this session: prepare, but republish only after the owner confirms here.
"osric took some major steps back this round. Can you bring back his animations from the last round? the arm in this
attack is awful. and the carrying the weapon down does not look good."
"hale also needs some more work. In the attack animation it looks like the far arm is going through his body. And that
same arm (his left arm) is weidly pegged to his body. and there is that cape thing. Can you make that like a sideways off
the shoulder cape thing? that would cover that shoulder in teh walking animation. from the back and from the front."
Then, on the ninth-pass page: "ah ok i see this looks much better now. Hales back view still needs a touch up, the
shoulder armour is visible outside of the cape. heres the type of shit im tryna pull" + `art/briefs/ref/hale-cape-ref.png`
(a costume photo, for the cape's CUT only: a half-cape worn off ONE shoulder, held by two leather straps crossing the chest
diagonally, covering that shoulder and arm, falling in long folds to about the knee, longer at the back).
`-v10.js` = the ninth pass (what the owner saw last).
CORRECTION (owner, via the handover session): the Osric notes and Hale's attack-arm / "pegged" notes above were about an
older page and "can be discarded"; the current page "looks much better now". The ONLY live note is Hale's back view (the
shoulder armour showing outside the cape) + the half-cape reference. Osric stays as `-v10.js`.
Tenth pass DONE and republished (owner: "oh yeah my man lookin sick. Yes publish it"; last seen = `-v10.js`; weak spots
`art/briefs/hero-rig-notes-v11.json`): Hale's half-cape off his LEFT shoulder (the reference's cut, his tabard blue, two
leather straps across the chest, long folds to the knee, longer at the back), replacing the full cloak in every view;
toward / away his left arm and hand are drawn UNDER it (fully hidden), the halberd's depth over his right sleeve and fist
toward us (owner: "his arm should be full hidden from behind, and the front ... Make sure the halberd is in front of his arm").
From the side the cape drapes over the far pauldron and one strap shows.

## The owner's answers to the open questions (2026-12-13)
- Aldric: KEEP re-pose 1 (`concept/hero-new-aldric-pose-1.js`). Settled.
- Hale's horn: ONLY when he blows it (not hanging on his belt in other clips).
- Hale's tabard diamond: REMOVE it (plain tabard).
- Facing left: a MIRROR of facing right (as the game does). No left-facing drawings.
- More cutscene acting clips (flinch, kneel, turn, shake head): later.
`-v11.js` = what the owner saw before these two Hale changes.
Eleventh pass DONE and republished (last seen = `-v11.js`; notes `art/briefs/hero-rig-notes-v12.json`): Hale's tabard plain
(the diamond's stamp removed in the side and front views), his horn only in `levy` (off the belt everywhere else).

## Aldric's own session (2026-12-13, owner: "just for aldric"; his own page, private Artifact
"Sir Aldric animations", https://claude.ai/artifact/Dm6qs4RFW63379xU75JX3w)
Owner's aim: nail his helmet, then play with his colour scheme. First note, on `front` (walking toward us), their words:
"the helmet has the dent on the bottom left from our view, i think its from the cape being pinned on the shoulder, the artist
read that as a gap in the helmet ... It should go down like normal, as it is in back view. can you also make front view look
directly at the camera instead of off to the side."
Done: `front` now uses `HEAD_FR` in `concept/hero-rig-aldric.js`: a FACE-ON helm in the BACK view's outline, 12 wide (a 13-wide try was "too fat") and the OLD front helm's length, 13 rows down to the gorget (a try with the back view's neck showing was "too short"; toward us no neck shows; the T stem is a navy column + a dark shadow column so it reads centred),
sides straight down (the side stamp's lower-left notch was where the cape pin covered the helm; never reuse it toward us).
Then (owner: the shield "is bouncing around under his shoulder pad. should be infront"): toward us the shield is drawn IN FRONT
of the near pauldron and rides with the chest only (no arm-swing bob); from behind unchanged. The T's stem moved one column right (owner: "one px off"), col 6 of 12: with the lit left wider it reads
centred; the eye slit lost a pixel on the left (cols 3-9) so the stem is its exact middle (owner). His right leg "sticks out from his body ... disconnects when that foot is down": the chest and skirt stamps are
13 wide on ax 5 (the body's middle is sx + 1), so toward us the legs move 1 px over to sit under it. Only `front` changed; 0 problems. `-v12.js` (+ `-cut-v12.js`) = what the owner saw before it. Open: the plume still sweeps to
one side toward us (could rise over the middle); his colour scheme next.
Colour trials (owner: "I was thinking blue instead of red. Give me a version with just all the red turned blue, and then give me
one where the armour is like a lighter whiter color with the blue"): recolours only, every board and cutscene clip (cut clips as
`cut_<clip>`): `concept/hero-rig-aldric-col-blue.js` (r / R / P -> `#1d2a63 / #2c4a9a / #4870c4`, the same darkness as the red) and
`-col-white.js` (that blue + steel lifted to `#8e9ab0 / #c3ccd9 / #e5eaf1`, glint white; the navy line unchanged). Render tags
`rigaldricblue`, `rigaldricwhite`. Weak, labelled: with white steel the blade is lost across his chest from the side, the shield
face goes white too, the blue reads darker beside white. Owner: "lets leave him red for now. interesting to see though": RED STAYS;
the two trial files are kept for reference only.
The lead's own three (owner: "wanna give me 3 of your own color variations too?"), recolours of every clip: `concept/hero-rig-aldric-col-mine.js`
holds the schemes; `-col-mine-<black|forest|bronze>.js` render them (tags `rigaldric<black|forest|bronze>`): blackened knight (gunmetal steel,
brighter gold, richer crimson), forest green (cloth only), bronze and teal (bronze armour, teal cloth, silver trim). Weak, labelled: black's
plates blur into the line at 1x; green vanishes on the grass board; bronze turns the sword bronze too (the blade shares the steel letters).
On his page beside today's red. Red still the choice unless the owner says otherwise.

## Wren's own session (2026-12-13, owner: a session just for Wren, as for Aldric; her own page, private Artifact)
First notes, their words: "walking towards us foot goes high, he feet also both like point to screen right, more straight on
would be better. Lifting up her hat a bit more so we can see more face, and then lets brighten up her skin again. from behind
her left arm is behind the cape, it should be pretty hidden. Same with right, could be more hidden. Make the cape a bit longer
and more flowy."
`-v12.js` (+ `-cut-v12.js`) = what the owner saw before this pass (same as `-v11`).
Then: "in her standing enimation, can you stand her up a bit more, she is croucehd at the knees."
Then: "for color i liked it when her cape was a bit darker. Do a darker forest green for the cape."
Wren's first pass DONE (one Opus artist; the lead sent the back-view cape back once: a flat box -> a bell with folds and an
uneven swinging hem): toward us the lifted foot rises ~1.8 px (was ~7), boots symmetric about the shin (they sat 1 px to
screen-right); hat + feather a row higher (face rows 5 -> 6) in every view; skin `#b27a62 / #e2aa84 / #f0c69c` (was
`#9a6b62 / #c9977e / #dcb18f`); cape its own darker forest green `#1d3a30 / #2c5640 / #467652` (letters d / D / e; tunic, hat,
mantle keep theirs), hem hip + 9.5 (was + 6) with two lagging waves; from behind both arms under the cape, only the bow fist
shows; standing knees 172 (was 149) via `standTall` (board) / `tall` (cut), shots keep a slight brace (156-168). 0 problems.
Wren's own page: private Artifact "Wren animations" (https://claude.ai/artifact/8cv2sMfFYkpQdcf6ncgSXj), built with
`hero-rig-page.mjs ... prev=v12` then filtered to Wren's sections; weak spots `art/briefs/hero-rig-notes-wren-1.json`
(the back of her head is still a flat orange shape; the back-view folds busy at 4x).
Then: "could you make her boots a bit darker brown too" -> boots and feet their own brown `#2e2220 / #5c3f2e / #7d573c` (letters j / J / l), legs and bow keep n / N / b. The lead did it (a recolour).
Then: "they are boots so the part that goes up as well. Think like riding boots. below the kneee" -> `boot()` (both files) runs from 15% down the shin (just under the knee) to the ankle, light cuff on top. The lead did it.
Then: "Make her pants meet it. It kinda looks like she has leg showing?" -> the trousers were the bow's tan leather (n / N / b) and read as skin; now their own cool grey-brown cloth `#2f2b2e / #544a4a / #72655f` (letters p / P / t) in every leg tube, both files. The lead did it.
Then: "CAN YOU MAKE THE COWL a bit of a darker shade of green too? Theres like a line between it and the cape" -> the artist: cowl its own green `#22473a / #356849 / #57895a` (letters w / W / u; `cowlize` repaints the stamps), and `softSeam` turns any navy pixel lying wholly between cowl and cape into the cape's dark tone (the seam showed from behind; side / front the two do not touch). Tunic, sleeves, hat keep their greens.
Then: "she rocks just a bit too much side to side in the towards and away walking animations" -> the lead: viewPose sway 0.55 -> 0.2, liftLegs' planted-foot shift x0.4, the cape's side swing halved (front t*0.25, back hs 0.9), the back mantle stamp no longer jogs on its own. Measured drift from behind 2.5 -> ~1.2 px; toward us the belt holds still.
Aldric's page rebuilt as Wren's (owner, relayed by the handover session: "pull up the character animation sheet like wrens"):
`hero-rig-page.mjs ... prev=v12 notes=art/briefs/hero-rig-notes-aldric-1.json` filtered to his two sections, same Artifact
(https://claude.ai/artifact/Dm6qs4RFW63379xU75JX3w): game today | before this session (`-v12`) | now, size / speed controls.
Then (owner, on `back`): "slightly bigger shoulder pads ... like how they are in the in the game today version", and a green line at
the neck ("raise his cape to cover that green line"): from behind `pauldron(..., big)` (radius 4.5, a wider gold rim; toward us
unchanged), and the cape's top rises to the helm's nape (chY - 4.6) and spreads over the shoulders, so no ground shows beside the
neck. 0 problems. Page republished.

## Osric's own session (2026-12-14, owner: a session just for Osric, as for Aldric and Wren; his own page, private Artifact
"Osric animations", https://claude.ai/artifact/JsdVneuzQ46StZfEodiNik)
Page built with `hero-rig-page.mjs ... notes=art/briefs/hero-rig-notes-osric-1.json prev=v12`, then filtered to Osric's sections and
cut to two columns (game today | Osric today), since nothing is redrawn yet. `-v12.js` (+ `-cut-v12.js`) = what the owner sees on it
(identical to `-v11`). Lead's weak spots, on the page: the attack's wind-up holds the mace flat like a stick and the blow lands at his
belt; the mace upright by his face in nearly every clip, the book arm still; the book reads as a dark box; the tonsure's grey patch;
pointing done with the mace. Asked: keep the high mace carry? keep the book? Awaiting the owner's notes.
Owner's notes on that page (their words): "yeah he looks kinda barefoot can you give himn some sandals? for his walking and standing
pose, lets change the mace and arm position. something more relaxed. everything else is pretty good honestly." (Earlier, relayed:
"Mostly concerned with overall design, attack, and walking animations.") One Opus artist on both files: real sandals (a leather sole
and straps, toes showing) in every clip and view; in the walks (side, toward, away, walk16) and standing (board and cut idle) the near
arm hangs relaxed with the mace head-down, swinging with the stride, the book arm swinging a little; attack and abilities unchanged.

## Ysolde's own session (2026-12-14, a session just for Ysolde, as for Aldric and Wren; her own page, private Artifact
"Ysolde animations", https://claude.ai/artifact/LsyAggSwAdf7P68jQrSiqB)
Published as she stands (unchanged since the fifth pass, "ysolde looks great"): `hero-rig-page.mjs ... prev=v11` filtered to her
two sections; weak spots `art/briefs/hero-rig-notes-ysolde-1.json` (walking, the hair swings out behind as one flat white sheet;
toward us it flicks to one side only; from behind the back of her head is a flat white shape; talk is small; the greeting hand
can read as two fingers up). Checks: 0 problems on both files. Awaiting the owner's notes.
Owner's first note, their words: "yeah lets do the hair, back of head seems fine to me. no worries about the acting stuff rn. Mostly
concerned with overall design, attack, and walking animations." `-v12.js` (+ `-cut-v12.js`) = what the owner saw (same as `-v11`).
One Opus artist on the hair: hang close down her back and taper (not a flat white sheet standing off her back), sway at the tip,
toward us falling behind both shoulders (not flicking to one side). The back of her head stays as it is.

## Hale's own session (2026-12-14, owner: a session just for Hale, as for Aldric and Wren; his own page, private Artifact
"Hale animations", https://claude.ai/artifact/KTYokfR4Yu3NZy51brdMWQ)
`-v12.js` (+ `-cut-v12.js`) = Hale as the owner sees him on that page (the same as today's files; the cut copy imports the board copy).
Page: `hero-rig-page.mjs ... notes=art/briefs/hero-rig-notes-hale-1.json prev=v12`, then filtered to Hale's two sections.
Checked by the lead, playing: from behind no shoulder armour shows outside the cape on his left in any frame (the steel shoulder seen is his
right, uncovered one); his left arm is hidden front and back. Weak, labelled: the cape hangs as a flat board (square top corner, wider than the
shoulder) instead of rolling over the shoulder as in the reference; the feather from behind reads as a big blue drop. Awaiting the owner's notes.
Owner's first notes on Hale's page (their words): "Yeah the walk, Id like him to be a bit more standing straight, no hunch. And you can make
the halberd more like the game today version, with the way he holds it too. cape honestly seems fine to me, it sways when he walks already.
What I want to fix are his knees in the walking towards us. They are square, and seem to sit really low. lets also lighten up his skin tone.
with the attack animation, something is going on with that hand behind the cloak. I would like it to be more like the hand leaves the cloak
to grab the halberd for a swing. And instead of thrusting up like he does, id like it to be more of a horizontal sweep. We can have the cape
flow as well." The CAPE STAYS as it is (only its flow in the attack is new). One Opus artist on `concept/hero-rig-hale.js` (+ `-cut.js`).
Then: "yeah in standing too his knees look realy low, and he could also use straighter posture." and "with halberd sweep id like to see it be
more of a 360 spin move. thatd be dope." (Halberd Sweep becomes a full turn on the spot, halberd level in both hands.)
Hair DONE (one Opus artist, reviewed): the lock hangs close down her back, tapers to a split tip, only the tip sways (~2 px;
spring 600 / 30 / cap 3), toward us a lock behind each shoulder. Then the owner: "I want to also visit the cowl type thing she has on
her chest. It moves a lot in the walking towards us and it almost reads like big breasts lol." Brief `art/briefs/ysolde-mantle.md`;
three Opus artists, one a trial: `concept/hero-rig-ysolde-mantle-a.js` (flat capelet), `-b.js` (hood lying back; sent back once:
from behind the hood hid the hair), `-c.js` (high collar and stole; sent back once: the collar's pale flares read as spikes / wings).
The lead laid the new hair onto each trial (3-way merge of v12 -> the hair file). Page republished (same Artifact): each clip five
ways (last seen | new hair | A | B | C), page built by a scratch copy of `hero-rig-page.mjs`; notes `art/briefs/hero-rig-notes-ysolde-2.json`.
Awaiting the pick; the picked mantle then goes into `hero-rig-ysolde.js` (the cut file follows through `drawSide`).
Owner's pick and notes, their words: "I like the hood. , it moves just a bit too blocky in the walking animation. on the walking
towards us. in her attack animation her close arm goes through it. also the hood in the back comes out a bit far. Seems like its
separate form her body. It has this look in the standing animation too. it should show less on the outside part of he arm, and
more between the arm and the body." and "new hair looks great in all animations except for walking away ... the walking away looks
unchanged!" THE HOOD (trial B) IS HER MANTLE: `hero-rig-ysolde.js` = `-mantle-b.js` (with the new hair). `-v13.js` (+ cut) = the hair
alone, before the hood. The hood's artist fixes the hood in the main file; the hair artist redoes the back-view hair in a work copy
`concept/hero-rig-ysolde-hairback.js`, merged by the lead after.
Done (one Opus artist, reviewed by the lead playing; republished on Hale's page, middle column = `-v12`; notes `art/briefs/hero-rig-notes-hale-2.json`):
upright (march lean 0, twist offset 0.25; idle, attack, levy, spin and the standing cut clips through `standTall`, knees 166-172); bones thigh 6.2 /
shin 7.1 (knee higher), knee cops small round discs on the joint in every view; the GAME's halberd drawing scaled 0.95 (haft 60), carried slanted
(0.42-0.45 rad, the head past the near shoulder, 5-7 px clear of the face), left arm under the cape walking and standing; skin `#a87060 /
#d6a07e / #ecbf98`; attack: the left hand out of the cape to the haft, a level sweep at the waist with a smear, the cape flowing a beat late, the hand
back under; `sweep` a 360 spin (14 f, 1100 ms: side, back, flipped side, front, side; smear ring, cape flare). Weak, labelled on the page.
Owner on that page: "yeah much better. On the walking sideways one, just drop his elbow a bit and have him hole the halberd a bit lower, like
he is in the in the game today version. knees look much better. in that animation though he has no hand. I should be able to see it holding
the halberd. lol walking away, they dont need to have knee caps on the back of their legs. You can just make where the thigh meets the calf a
line. that new attacking animation is awesome. however the blade looks like its not facing the right way on the halberd, like hes striking
them with the back of it. same for 360 spin. also what is the whirlwind? it ha sbeen a broken animation this entire time. Where is it used?"
The whirlwind = `spin`, two still frames the GAME picks between on a clock during Halberd Sweep (src/render/heroes/hale.js: three full turns,
side "spin" frames mirrored + front / back spin views by the blade's bearing); played alone as a loop it looks broken. The new 360 `sweep`
shows the whole turn, so the whirlwind row is off Hale's page (the clip stays in the file for the game's use).
Osric's first pass DONE (one Opus artist; the lead reviewed every changed clip, nothing sent back): sandals in every clip and view
(leather `B #3f2214` straps, `E #6b3a1b` sole, `F #93562a` lit edge; side 8 x 4, toward / away 6 x 5, drawn over the hem's edge);
walks and both idles carry the mace hanging head-down (near arm reach 0.92, mace ~35 degrees forward of straight down, following the
forearm a beat late), swinging with the stride, the book arm swinging too; talk / nod keep the hanging carry; hail / point blend from
and back to it. Attack and abilities unchanged (they still start from the old guard pose: the owner is asked whether to blend them).
Page republished (game today | `-v12` | new); notes `art/briefs/hero-rig-notes-osric-2.json`.
Osric's second pass (owner, relayed from Ysolde's session: use the folded-hood LOGIC on Osric "but keep the design language of
osric"; then "i actually like the shape of the front of his hood right now ... Just apply the logic of the movement"; "blend the
attack in from the relaxed stance"; "the arm also bends the wrong way on the sanctuary"). `-v13` = what the owner saw before. Done,
same artist, reviewed by the lead: the cowl's front shape kept (`CHEST_FRONT`, v13's pixels), toward / away the chest and cowl share
the head's whole-pixel column and row (eye-to-clasp identical every frame); from the side the cowl's back hump cut to 1 px past the
habit, the near arm always over it; attack wrapped in `fromIdle` (in over the first 18%, back to the idle by 88%); Sanctuary's and
the cut hail's raised arm no longer flips (aN reach 0.95-0.99, a per-key mace `grip`), and `checkArm` in both files fails a bent near
arm whose elbow rises above the shoulder-hand line. Weak, labelled (`art/briefs/hero-rig-notes-osric-3.json`): the attack's backswing
frame shows only the ball past his back; Sanctuary / Consecrate still start from the old guard (owner asked whether to blend).
Osric's third pass (owner: "that hood should be wider across the top, same length as ... 'what you saw last time' make sure it
stays over his shoulder unless his arm is raised fully up. It should drape over both shoulders. you can blend consecrate and
sanctuary too"). `-v14` = before. Side cowl `CAPE_S`: wider (over both shoulders, the near end rounding onto the upper arm), v13's
length, stepped slopes and soft corners, a dark fold each side (sent back once: it first read as a flat square shelf); drawn OVER the
near upper arm (reverses the second pass's rule), a fully raised arm rises out of its top edge with no gap. Sanctuary and consecrate
wrapped in `fromIdle`. Notes `art/briefs/hero-rig-notes-osric-4.json`. Republished (game | `-v14` | new).
Osric's fourth pass (owner: "the cowl needs to deform with the close arm when hes doing those raising animations. Its too still.
and from the back its not there, make the cowl 360 with the hood resting on top (dont touch the hood, just draw 'under' it").
`-v15` = before. Side: `cowlSide` = the neck / far-shoulder stamp (anchored to the head) + a near-shoulder cloth polygon driven by
the solved near upper arm each frame (lift = smoothstep of elbow height above the shoulder; up to 2.2 px along the arm + 1.2 px up,
weighted 0 at the neck to 1 at the edge; a second fold bunches past lift 0.35), drawn over the arm's root. Back: `BAND_B`, a shoulder
cape across the upper back over both shoulders, under the unchanged hood (`HOOD_B`). RULE for every hero: cloth over a shoulder moves
with the arm under it. Notes `art/briefs/hero-rig-notes-osric-5.json`; republished (game | `-v15` | new).
Osric's fifth pass (owner: his left arm "the shoulder just comes out too much on the walking towards us and in the walking sideways.
Just pin it to his torso better"; "change his book to a new color, it blends in too well with his robes. A blue? or green").
`-v16` = before. `BONES.shF` 7.5 -> 4.5 (the book arm hangs against his side, angled a little forward so the book shows at the hip);
toward / away the book arm pinned to the trunk (shoulder / elbow / hand 5.6 / 6.6 / 6.6 px from centre; behind 6.6 / 7.2 / 7.4).
Book cover blue `o #1e2a4f / p #31497a / P #4f6c9e`; green trial `concept/hero-rig-osric-book-green.js` (tag `rigosricgreen`).
Page has a blue | green section. Weak: toward us the pinned book is a narrow strip. Notes `art/briefs/hero-rig-notes-osric-6.json`.
Owner: "thats fantastic for the attack, it went a bit too far on the walking towards us and walking away. when i said pin it i meant
more the shoulder, not the whole arm. blue is good." BLUE BOOK PICKED (the green file is reference only). `-v17` = before. Toward /
away only the book arm's shoulder stays pinned (5.6 / 6.6 px from centre); elbow and hand hang at v16's distance and swing (side views
unchanged). RULE: "pin the shoulder" means the joint, not the whole arm. Notes `art/briefs/hero-rig-notes-osric-7.json`.
Owner: "thats good, osric is done for now". OSRIC SIGNED OFF (2026-12-14): `concept/hero-rig-osric.js` + `-cut.js` as of this commit.
Then (owner: "can you give his mace an outline? kinda reads like a shiny ball"): `drawMace` gives the head the navy line all round,
the six gold points on navy bases, the ball 3.2 -> 3.6 px radius so the steel inside the line stays the same. `-v18` = before.
Notes `art/briefs/hero-rig-notes-osric-8.json`; republished.
Owner: "thats no good ... try a few new designs" -> three mace designs, then "repaint them in the gold and white", then the morning star
picked (spikes 1 px shorter, one facing us): `drawMace` is the morning star now; record in `art/briefs/osric-mace.md`; mace page private
Artifact "Osric's mace" (https://claude.ai/artifact/UUHA31TdhBAfcB1faV56YA). Owner: "osric is done for now" (2026-12-14): OSRIC SIGNED OFF
again, `concept/hero-rig-osric.js` + `-cut.js` as of this commit (page https://claude.ai/artifact/JsdVneuzQ46StZfEodiNik). Don't change him unasked.
Then (owner): "make sure the bottom neck part of the helmet goes behind the shoulder pads", "make them 1 px shorter ... take it
out of the middle", "apply those shoulder pads across the board", and "when attacking, his arm goes through that pad, can you make
it turn with his arm". `pauldron` is now one pad everywhere (side, toward, away, cutscenes): `PAD_W` 9 wide x 8 tall (the 4.5
circle with its middle row removed), gold rim two rows above its bottom; given (shoulder, elbow) it turns about the shoulder with
the upper arm past a 0.45-rad dead zone (walks and stands unchanged; the rim becomes a line). From behind the helm's z is under the
pads (head 5.45). 0 problems both files. Weak, labelled: the turned rim reads stair-stepped mid-swing.
Hood fixes DONE (its artist resumed, reviewed): toward us the hood keeps the head's column (eye-to-clasp fixed on all 8 frames);
the near (free) arm is drawn over the hood once raised or swung round; from the side the hood's back is tucked between the far arm
and the body, swing halved. Walking-away hair DONE in the work copy (fuller, tip ~3 px side to side) and merged by the lead (3-way,
no conflicts). Page republished (last seen `-mantle-b` | now; notes `art/briefs/hero-rig-notes-ysolde-3.json`). Lead's tip: artists'
scratch cleanups wipe the scratchpad, so keep lead tools in a subfolder.
Owner on that page, their words: "woah that right arm in attack breaks dramatically lol. It can stay down or maybe raise it up
slightly, but it doesnt need to grab the staff. its also f'ed on the thiunderclap. and chainstorm." and "hair, the top half of her
hair doesnt move on the walking away animation. Can you fix? and her one strand in the front." `-v14.js` (+ cut) = what they saw.
The hood's artist on the free arm (main file); the hair artist in a fresh work copy `-hairback.js` (merged by the lead after).
Done (artist resumed, reviewed playing; notes `art/briefs/hero-rig-notes-hale-3.json`): side walk fist at the belt (~(4.7, -27.3)), march slant 0.48;
toward us the right fist drawn over the haft every frame; from behind no knee cops, a 1-px line at the knee; attack / 360 sweep / spin: the
blade's edge leads the swing, turning over edge-on on the gather and settle. Whirlwind row off the page. Republished.
Then (owner): "his back foot is always up when hes attacking, can you plant him properly?" -> in `attack` and `slam` the back
(near) foot is drawn FLAT through the lunge (it went up on its toe whenever the feet were over 7 px apart); the charge keeps its
toe-off. 0 problems.
Arm and hair DONE, reviewed, merged (3-way, no conflicts): the free arm re-keyed low in attack / storm / thunder (`FREE_ATTACK`,
`FREE_STORM`, `FREE_THUNDER`; storm one-handed; the across-the-collar special case removed); walking away the whole fall is one
poly on the `hairB` chain under a one-row tie stamp; the front strand painted out of `MANTLE` and redrawn on a `strand` spring;
toward us two short locks continue the face's hair onto the collar. Page republished (`-v14` | now; notes `-ysolde-4.json`).
Owner: "she looks great." Then asked for the folded-hood logic to go to the Osric session ("use the logic, but keep the design
language of osric"); sent (straight-edged V, no lobes; anchored on the head so it never moves on its own; tucked between far arm
and body from the side; the arm always over it; under the hair from behind).
Then (owner): in the attacks "where his legs connect to the hips, his leg separates ... making his armor skirt ... cover them even
when it sways" -> the side view's faulds take their lower corners at least 4 px past each thigh a third of the way to its knee,
and as low (every side clip; unchanged where they already covered). 0 problems both files.
Owner: "can i see how that would look in game then, the full animation?" / standing "looks like hes about to pee himself. Maybe the knees
read turned in?" / "still dont love the knee pads actually, can you look at aldrics legs". Done (artist resumed, reviewed): legs on Aldric's
pattern (one plated leg, a small joined knee plate, toe caps toward us; from behind still a knee line), standing clips on wider hips
(-3.1 / +3.3: the A-shape came from the walk's narrow hips under apart feet), knees 175. Page: a row of Halberd Sweep as the game plays it
(the 360's turn frames looped three times at 520 ms a turn: data/heroes/hale.js lead 320, gap 520, beats 3). Open: legs in Aldric's darker steel.
Then (owner): "fix the walking towards us animation to match ... and the red stole thing doesnt move, reads triangle. also his
standing pose his foot is still up" -> toward us the SKIRT stamp is replaced (from behind it stays): faulds that reach over both
thighs' tops (as from the side), a leather belt with the gold buckle, and the red panel a square-cut hanging cloth whose hem swings
a beat behind the sway and lifts over the knee coming forward. The back foot is flat in every side clip but the charge (the idle's
wide stance had tipped it onto its toe). 0 problems both files.
Owner: feet "have some pixels that go towards the middle when his foot hits the ground ... pidgeon toed. Aldric has the same issue"; the attack's
wind-up "looks like it goes under his cape"; the sweep's away frames' legs "back to the old design". Cause of the toes: the planted foot stamps
taken from Aldric (FOOT_F2, HEEL) are 8 wide on ax 4 and used for both feet, so one foot reaches a pixel inward; fix: 9-wide stamps on ax 4
(symmetric about the shin). RULE: an end-on foot stamp used for both feet is an ODD width centred on the shin. The halberd pointing away
draws over the cape (z 0.7). The sweep's away legs were already the walk-away legs; asked the owner. Fix sent to Aldric's session.
Then (owner, relayed by the Hale session: "pixels that go towards the middle when his foot hits the ground. Makes him look
pidgeon toed. Aldric has the same issue"): the planted end-on stamps FOOT_F2 / HEEL are 9 wide on ax 4 (were 8, reaching a
column further inward on the screen-right foot), as Hale's. 0 problems.
Owner: "lighten up the steel, and yes feet look good! almost there. A little less wide overall in the front and back views." (the legs' steel
back to Hale's lighter tones; front / back 2-3 px narrower, still one solid block).
Done (artist resumed, reviewed): legs in Hale's light steel (Aldric's shape kept); toward / away ~2 px narrower (stance 4.3 -> 3.7 a side, arms
and pauldrons 0.5 in, trunk block 7.6 -> 7.1, skirt 7.2 -> 6.9, cape edge ~0.7 in), still one solid block. Republished (notes -hale-6.json).
Owner: "can you make them narrower still? dowsnt look like much changed." Done: toward / away ~15-20% slimmer (cloth span front ~20 -> ~17,
back ~23 -> ~20; pauldrons and arms ~1.3 in a side, trunk block 14.2 -> 12, skirt 6.0 a side, cape edge ~2 in, stance 3.4). LESSON: a width
change under ~3 px does not read to the owner; show a before | after pair. Republished (notes -hale-7.json).
Then: "her torso still jitters too mcuh in that same one" -> measured: the torso jumped a whole pixel (up / down with the side walk's bob, and sideways from rounding) on 2-4 of 8 frames. The lead: end-on views have NO sway and no planted-foot shift; the chest / back mantle stamps ride the hips' rounded row (one block); `calm()` damps the bob to 35% about its mean for the front / back bakes (every skeleton point and its lags shifted alike, feet on the ground). Torso pixels changed between frames: front 1401 -> ~480, back 2109 -> ~420 a loop. RULE (end-on walks at 8 frames): a 0.5-px drift is a 1-px pop; keep the torso still and let legs, arms and cloth carry the walk.
Owner: "were back in the pidgeon toed look. Just make them symmetrical"; the screen-right shoulder "too close in" toward us and "missing the
dark line" away. Cause: the haft's butt covered the outer edge of one foot (only its inner half showed) and sway / weight-shift put the feet
on fractional columns. Fix: toward / away hips and feet at +-4.5, no sway, whole-column mirror pair, 2 px gap; haft upright at 10.5 with grass
beside the foot, the arm hanging straight (fist 8.6: no enclosed grass), its core wood brown; far pauldron 5.7 -> 6.6; the back right pauldron
cut with its bottom navy row. RULE: toward / away a weapon's butt never overlaps a foot. Republished (notes -hale-8.json).
Then: "ok but now it doesnt moove at all?" -> damped to 35% the torso was still; `calm` k 0.7 gives one clean 1-px bob (down at each footfall, up 3 frames while passing; both steps alike), torso as one block, still no side shift (a 1-px weight shift reads as a lean to one side only). RULE: steady is not still: keep a whole-block 1-px bob on the beat.
Then: "add a gentle shoulder sway too" -> `shoulderSway(V)`: end-on, the hips stay on sx; the upper body (chest / back mantle, head, arms, quiver, the cape top; from behind the whole cape) moves ONE whole pixel over the planted foot while she is on one leg (3 frames each side), centred at each footfall. 0 problems.
Owner: "i want his body to sway still? ... legs super skinner, and they are not properly covered bu the skirt ... if we need to undo the last
feet change thats fine"; "i said screen right for the shoulder but i meant screen left, the armored shoulder". Front / back legs, sway (0.1),
weight shift and 3.4 stance restored from e5eef7e; kept: the haft beside the foot, arm straight, brown core, the back pauldron's line; each foot
snapped to a whole column so its stamp is centred on its own shin under sway; the ARMORED pauldron toward us 6.2 -> 7.2, the cape-side back
at 5.7. LESSON (lead): never trade the walk's motion or the legs' bulk for exact symmetry; compare legs against the last-seen version before
publishing. Republished (notes -hale-9.json).
Then: "just a bit too far out" / "make her just sway towards the bow and then back" -> `shoulderSway(V, bow)` leans one pixel toward the bow (front +1, back -1) only while she stands on the bow-side leg (3 frames), centred the rest; never the other way.
Owner: "legs are still too skinny brah", "the shoulder needs to come out more", "the shooulder pad should go behind the halberd on front view".
Done: toward / away legs at Aldric's half-widths 3.5 / 3.0 / 3.0 / 3.4 (planted feet 9 wide, centred), the tabard hem 1 px wider a side; the armored
pauldron toward us 7.2 -> 9, the pole at 11.2 crossing its outer column (drawn over it). Republished (notes -hale-10.json).
Owner: "yep great." `-v13.js` (+ `-cut-v13.js`) = Wren as approved here.
### Wren's hair round (owner: "ok quick hair pass. Can we see some options for hair? front and back view. 3 new styles, plus 1 remastered ponytail.")
One Opus artist a version, each a copy of `-v13` with ONLY the hair changed, in the walks toward (`front`) and away (`back`):
`concept/hero-rig-wren-hair-a.js` the ponytail remastered, `-hair-b.js` a long braid, `-hair-c.js` a low knot / bun at the
nape, `-hair-d.js` loose shoulder-length waves. Check with `node scripts/hero-rig-check.mjs wren-hair-<x>`; tags `rigwrenhair<x>`.
Owner: "you made the feet wide as hell again! legs look fine. Dont touch them. Just trim a few pixels out of the feet." The lead trimmed the
planted FOOT_F2 / HEEL to 7 wide on ax 3 (as the lifted ones), centred on the shin. RULE: toward / away a foot is no wider than the bottom of
its leg. Republished (notes -hale-11.json).
**Owner: "It looks good now, lets leave it. I think hes done." HALE IS DONE (2026-12-14).** Final = `concept/hero-rig-hale.js` (+ `-cut.js`), frozen as
`-v13.js` (+ `-cut-v13.js`); his page https://claude.ai/artifact/KTYokfR4Yu3NZy51brdMWQ (notes `art/briefs/hero-rig-notes-hale-11.json`). Drawn by one Opus
artist throughout (the owner does not want Sonnet drawing). Weak spots left, labelled on his page: the far hand faint at 1x in the attack's strike;
the spin's two facing-left frames a flipped drawing; the hail hand beside the tassel; the pole and pad edge one dark line at 1x toward us.
Owner: "ok shes done." YSOLDE IS DONE: `concept/hero-rig-ysolde.js` + `-cut.js` (the hood, the new hair, the free arm low). The
mantle trials `-mantle-a|b|c.js` and `-v12..v14` copies are kept for reference; the hair work copy is removed. Final page:
https://claude.ai/artifact/LsyAggSwAdf7P68jQrSiqB.
Then (owner): "ask the captain hale session about how they got the feet right, then do the same", "in walking towards us his shield
holding shoulder is too close to his chest, move it out to be the same as the shoulder for the sword", "make his shield a tad bigger,
and throw a gold border on that thang". Feet: Hale's other fix taken too (each end-on foot snapped to a whole column before its leg and
stamp, so both centre on one column); Aldric keeps the 9-wide stamps (his legs are 7 wide; Hale went to 7 for slimmer legs). Toward us
the far arm, pauldron and shield sit 2 px further out (the chest's middle is sx + 1, so the shoulders now mirror about it). SHIELD is
hand-drawn 12 x 19 (was the idle's 10 x 18) with a gold rim inside the line (G lit, g shade), the chevron kept; SHIELD_BK the same size
with a gold edge; both on ax 6, ay 9, every clip and view. 0 problems both files.
Hair round DONE (lead sent C back once: its back knot read as a square box -> a round bun bulging over the cowl). All four 0 problems. Page: private Artifact "Wren's hair options" (https://claude.ai/artifact/6mzCPkaEKGkXHiy1Z61xtA), built by `python3 scripts/wren-hair-page.py <out> art/briefs/hero-rig-notes-wren-hair.json`. Awaiting the pick.
The Hale session's answer (its four points): 7-wide planted feet on ax 3 (a foot no wider than its leg's bottom; its owner found 9
"wide as hell"), feet snapped to a column, nothing (haft) covering a foot's outer edge, and keep the sway. Aldric now has 7-wide
planted FOOT_F2 / HEEL on ax 3 (planted and lifted), each `a#####a` straight under its `almmmda` shin (checked as text, front / back
frames 0-6); his sword, shield and cape edges cover no foot; the sway kept. 0 problems.
**ALDRIC IS DONE** (owner, 2026-12-14: "fawk yeah. hes done"). His approved set is `concept/hero-rig-aldric.js` + `-cut.js` as of
this commit (red; face-on helm toward us; the 9 x 8 pads everywhere, turning with the arm; the 12 x 19 gold-rimmed shield; feet 7 wide
under the shin; faulds over the thighs; planted back foot). Page: https://claude.ai/artifact/Dm6qs4RFW63379xU75JX3w. Don't change him unasked.
After done, owner: "make his cape like 2 pixels wider? makes him look like hs got a gimp arm. forward and away views". The lead widened the
half-cape's outer edge 2 px top to hem toward / away (`cw = 2` in drawView; the fold 1.2 px out). Final is now `-v14.js` (+ `-cut-v14.js`);
republished (notes `-hale-12.json`).
Owner: "go with the long braid. sick." -> `concept/hero-rig-wren.js` = `-hair-b.js` (pixel-identical); `-v14.js` its frozen
copy. The braid artist ports it into `-cut.js` (it still had the ponytail).
### Wren's side face round (owner: "Can we do a similar style round for her face in the side views? i like it from the front but the side needs work. 3 new, 1 remastered.")
Brief `art/briefs/wren-face.md` (the lead's read: the side face's front edge is one straight navy column, square jaw, two
front-on eyes on a turned head, flat cheek). One Opus artist a version, copies of v14, only the side head:
`concept/hero-rig-wren-face-a.js` today's face remastered, `-b.js` a true profile, `-c.js` a fuller three-quarter,
`-d.js` the determined huntress (brow, cheekbone, jaw). Tags `rigwrenface<x>`.
Side face round DONE: all four 0 problems, none sent back (all read as real faces; weak spots labelled). The braid is in `-cut.js` too (its artist). Page: private Artifact "Wren's side face options" (https://claude.ai/artifact/4kArEqcYMyDLobR98f14sz), `python3 scripts/wren-face-page.py <out> art/briefs/hero-rig-notes-wren-face.json`. Awaiting the pick; the picked face then goes into `-cut.js` (its own head stamps).
Owner: "those are all bad haha. A is maybe close but the chin is too long, the mouth is not visible (2px at least) and the nose is too long." -> `concept/hero-rig-wren-face-a2.js` (A's artist): shorter chin, a 2-px rose mouth, a smaller nose.
A2 done (0 problems): chin a row shorter, 2-px rose mouth, a 1-px upturned nose tip. Face page republished (today | A | A2).
Side face round 2 DONE (three takes from A2, all 0 problems, none sent back): `-face-a3-1` middle by shape, `-a3-2` rebalanced lower face, `-a3-3` softest profile; nose tip a row higher in all (lash to tip 2 -> 1 rows). Face page republished.
Owner: "take the middle by shape, but add a few pixels to screen left side of her face, she has too angular of a jaw. And then remove the bump out for her nose." -> `-face-a4.js` (its artist): fuller rounded jaw on the screen-left, no nose bump in the outline.
`-face-a4` done (0 problems): jaw filled and rounded on the screen-left, the outline straight past the nose (one s pixel inside marks it). Face page republished (today | a3-1 | a4).
Owner on a4: "nah now she fat. Add the black jaw line like the one from today has" -> `-face-a5.js`: v14's navy jaw line back (its position and run), a4's nose / mouth / chin kept.
Owner: "honestly go ahead and give me the today version unchanged except for a 2px mouth" -> the lead: `mouth2()` on the side HEAD / HEAD_BLINK in both files (row 14 col 10 S -> m); one pixel a frame in the side clips, front / back identical. The a2-a5 face files stay as the record. `-v15.js` (+ `-cut-v15.js`) = Wren now (braid + 2-px mouth). Both pages republished.
Owner: "ok today with two pixel mouth is it lol thats all it needed. Ok shes done!" WREN IS DONE: `concept/hero-rig-wren.js` + `-cut.js` = `-v15.js` (+ `-cut-v15.js`). Lesson: when a face round keeps missing, offer the smallest change to what is already there first (here one pixel of mouth).
