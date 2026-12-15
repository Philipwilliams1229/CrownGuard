# Tower crews, round 5: the owner's notes on round 4 (2026-12-15)

The owner drew on the draw-on page (private Artifact "Crownguard: tower crews, draw-on review", prefix `r4_`) and said
"this is as far as i got for now": more notes may follow on the crewmen not mentioned here. Their drawings, rendered
over the real pictures, are in `art/briefs/ref/crews-r4-notes/` (`drawn_r4_<pic>.png`, plus two close crops).

Every artist: read `art/briefs/crews-artist.md` first (the shared brief: files, checks, report) and
`art/CHARACTER-DESIGN.md`. Render your review pictures with `tint=1` (the game's tinted line). Change ONLY what your
note asks, in every clip and frame and every look it touches; everything else stays pixel for pixel. A note on one
picture is a rule for the whole figure.

## The notes, word for word, and how the lead reads them

1. **Bowman** (`r4_bow_loop`, `concept/hero-rig-bowman.js`): "i actually dont like his long little hoody thing. Can you
   shorten it? i drew kinof a new shape. I want it to still clearly be a hood."
   Reading: the hood's long pointed tail (the liripipe) that sticks out behind his head goes. His white line
   (`bow_crop.png`) is the new BACK of the hood: from the crown of the hood it bulges back only a pixel or two past the
   back of his head and curves down to his shoulders, a rounded cowl. Still clearly a hood: keep the face opening, the
   dark inside edge, the hood's own fold over the brow and the cape onto the shoulders. Every clip, every aim, every
   look (the wall bowmen too).

2. **Alchemist** (`r4_alch_loop`, `concept/hero-rig-bomber.js`, the `Alch` clips and the `alch` look): "make his beard
   white again". Today's alchemist has a white beard and hair; the new one reads brown. White beard (and hair at the
   chaperon's edge) with today's shading, in both Alch clips; the bombardier unchanged.

3. **Mage** (`r4_mage_looks`, `concept/hero-rig-mage.js`): "itd be funny to make his beard get longer from base level to
   fully leveled." Today's file already grows it over levels 1-3 (bare, trimmed, long over the chest). The owner saw only
   the looks sheet (level 3 in every livery), so: keep 1-3, then the PATHS (looks `a`, `b`) a step longer than level 3
   and the FINALS (`aa ab ba bb`) the longest, a comic length (to the belt or past it), still a beard that moves with him.
   The forms are only palette looks today, so this needs clip sets per tier (e.g. suffix `P` for the paths and `F` for
   the finals beside the plain level-3 names); name them and say how the lead maps a form to them.

4. **Falconer** (`r4_mist_call` and `r4_mist_looks`, `concept/hero-rig-mistress.js`): "her right eye is blending into her
   moutn, looks cursed lol" (a ring round the far eye and the mouth, `mist_crop.png`) and "yreah mouth placement needs
   work". Reading: the far eye and the rose mouth sit stacked in one column at the front of the face with no cheek between
   them, so they merge. Put the mouth where a profile's mouth sits (lower, under the nose, a clear row or two of skin
   between it and the eye), and keep the far eye clearly an eye. Every clip and look (the call's open mouth too).

5. **River watchman** (`r4_watch_glass`, `concept/hero-rig-stander.js`, the watchman's spyglass clips): "hands cvoer the
   spyglass too much, cant tell what it is." Reading: the spyglass must read as a spyglass: a long brass tube with its
   bands and the lens end, the hands holding it at the ends (or one hand at the eyepiece), not wrapped round the middle.
   Lower it from his eye in the idle so the tube shows whole, and when he looks through it the tube sticks out well clear
   of the hand. The clerk unchanged.

No one has said anything yet about the mage's other parts, the priest, smith, bombardier, musketeer, drummer, herald,
builder or engineer: leave them.

## Done (same day), published as draw-review round `r5_` on the same page
Files: `art/briefs/crews-draw-r5-words.json` / `-pics.json`; loops made with `scripts/crew-pair-loop.py` (A..F columns
in the scratch copy) from tags `t4_<name>` (what the owner saw), `r5n_<name>` (now, `tint=1`), `<name>_today*` (today).
1. Bowman: `POINT` stamp gone, the cowl's back in `HEAD` (16 x 12, `HEAD_AX` 9); game data rebuilt (he is wired). Weak:
   the hood covers the fletchings but their tips; 1-9 strap line pixels a frame stay navy (closed little islands count as
   face marks in tint-line.mjs; a "face marks need a light neighbour" rule was tried and dropped: it re-tinted hundreds of
   pixels on the approved heroes). `concept/roster-bowman.js` still shows the old cowl (a still, not used by the game).
2. Alchemist: own beard letters c / d / n in LEGEND (white whatever the look). Render him with `look=alch`: round 4's page
   showed him without it (brown beard, red neckcloth), which is half of why the owner saw brown.
3. Mage: clips `idleP walkP castP holdP levelP breathP` (paths) and `...F` (finals). Wiring: variant "L|key": key "" ->
   level L's names, key length 1 -> P, length 2 -> F; look = key.
4. Falconer: mouth row 11, cols 9-10 (Wren's layout), the call's whistle on the mouth row.
5. Watchman: a 15-px three-section brass glass held by the eyepiece; the `lens` mark moved (rest ~(13,-11), raised
   ~(21,-38)): the River Watch hall's lens glint reads it when he is wired.

## The owner's notes on round 5 (2026-12-15), word for word
- Mage (`r5_mage_cast`): "Lmao the final is too long. Make the path length the final length, and give me a middle ground
  between 3 and path." -> F takes round 5's P beard (mid-thigh); P a new middle length; the belt-tucked bush dropped.
- Falconer (`r5_mist_call`): "Good fix" (approved).
- Watchman (`r5_watch_glass`): "Great" (the glass clip approved); (`r5_watch_glance`): "Let's not have him hold it from his
  groin…. Lol" -> the rest carry (watch, glance) moves off the crotch: under the arm, across the chest or on the shoulder.
- No notes this round on the bowman's hood or the alchemist's beard.
Drawings rendered over the pictures: `art/briefs/ref/crews-r5-notes/`. Round 6 goes up as prefix `r6_`.
