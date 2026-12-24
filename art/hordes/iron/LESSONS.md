# The Iron Marches, first pass (2026-12-21): lessons
(Kept here, not in `art/briefs/pixellab-hordes.md`, so this branch does not collide with the Greenwood branch's edits
of the brief; fold it into the brief's "Lessons" when the branches meet.)

Status: 10 foes x A/B in `art/hordes/iron/pass1/` (tries `*-try1.png`, fixes `*-fix.png`), today's figures in `today/`
(`scripts/today.mjs fig= variant=` renders any pix figure trimmed and transparent), ids and prompts in `ids-*.json`,
artists' brief `artist-brief.md`, page `page.py` + `notes.json` (`todayLabels`, `extra` cells). Private Artifact
"Crownguard: the Iron Marches army redone in the heroes' style (first look)" (https://claude.ai/artifact/THycXg7WowetLZ49MiCDU2).
Awaiting the owner's picks. Cost ~186 generations (pilot 12, infantry 60, riders ~74, ram 24, Fable's fixes 16).

- `create_character_pro_flash` again worked first try for most foot soldiers (6 a try). Canvas fill for humans with a
  tall weapon: 80 -> 67 (levy with spear), 64 -> 56 (crossbow), 68 -> 60 (sergeant).
- **Mounts: `template_id: "horse"` holds four legs and the stockings, but canvas 96 gave a figure 50% too tall; 64 gave
  the target (~57).** Mounts fill 85-90% of the canvas. A horse at 64 still turns a little toward the viewer.
- **The gryphon (custom template) always came out head-on and rearing, three tries.** What worked first try (Fable):
  `edit_image_pro_flash` in REFERENCE mode with TODAY's approved figure (centred on an 88 canvas) as the source and the
  best PixelLab try as the reference: the pose, side view and size stay, the rendering is PixelLab's. Use this for any
  owner-approved design whose pose the generator won't hold. It gives a straight SIDE view, not south-east, and a
  picture (not a character): animate it later with pixminimax + a custom start frame. The same edit for B pulled B toward
  today's colours (lost its black-and-red wings): the reference's palette does not carry over strongly.
- **The ram: `create_image_pro_flash` at a custom size (200 x 100-124), 6 a try, with "south-east" in the prompt gave a
  true three-quarter view directly.** No object tools needed (`create_object_pro_flash` always draws south first). The
  first try came out a short wagon on two wheels; "very long and low, about twice as long as tall, a row of exactly four
  spoked wheels along the near side, the body resting on their axles" fixed it.
- Script fixes did the rest for free (Fable's recipes, `scripts/fix-*.py`): a lance shaft drawn to an existing tip, a
  navy horse turned charcoal (blue + saffron read as the player's colours), a mace drawn into an empty fist, a cross-like
  vertical brass band erased from a chasuble, the levy's face pasted under the crossbowman's kettle hat.
- PixelLab adds a vertical band + hem band to church robes that reads as a cross: check every robed foe at 1x.
- The shared account rule arrived mid-pass (2 jobs at once for the whole session): pausing one artist and running the
  others one job each worked; Sonnet artists ran ~20-25 min each at one job at a time.

## Round 2 (same day): the owner's notes; ~59 generations (fixes 15, gryphon + ram tries 44)
Brief `round2-brief.md`, pictures `pass2/` (`*-raw.png` = PixelLab's, `*.png` = army colours), page notes `notes2.json`,
private Artifact "Crownguard: the Iron Marches army, round 2" (https://claude.ai/artifact/TebqfaxGDgUPacS7tYNQru).
- **One army, one red and one gold** (owner): `scripts/army.py` maps a picture's reds and golds onto levy-A's ramps by
  brightness rank, keeping the shading (free). It CANNOT run unmasked on animals or wood: it turned gryphon fur and wing
  coverts saffron, dark flight feathers red, and the ram's wheels orange. `scripts/armymask.py` keeps only big connected
  red areas (and bright brass) for creatures and machines. Skin can read as gold: the chaplain needed `goldsat=0.6`.
- Part changes by `inpaint_image_pro_flash` on a rectangle worked first try (crossbow held lower; the sergeant's closed
  helm). A rider made to match another picture: `edit_image_pro_flash` reference mode (source = the character's EAST
  rotation, padded so the lance fits; reference = the knight on foot), then a script mapping the rider's steel onto the
  foot knight's steel ramp.
- **The gryphon in flight**: `create_image_pro_flash` (side view, the knight's picture as the style image) gave the
  only true flying, side-on gryphon; reference edits of today's figure keep today's hanging legs.
- The ram: `create_image_pro_flash` with ram-A as the style image pulls every try toward the same shed (tries 1 and 2
  came out cousins); for a different design, use a different style image (levy-A gave the wedge-and-tower). PixelLab
  painted crosses on shields: erased by script. "Three wheels" was held 3 times of 4.
- Lead's own check caught a gold band painted across the chaplain's brow (a "blindfold"): put trim on the garment, never
  on skin rows.

## Round 3 (same day): the ram side-on; 42 generations
Private Artifact "Crownguard: the Iron Marches army, round 3: the Siege Ram" (https://claude.ai/artifact/BkxdjC3LqoHLKTTdhy4h38),
notes `notes3.json`, pictures `pass3/`. Every other foe picked (`PICKS.md`).
- A side view: `create_image_pro_flash` 200-208 x 112-116 with "Straight SIDE VIEW, front points to the RIGHT, slightly from
  above" held for all six, first try. A design's own earlier picture as the style image keeps it while turning it.
- Variety: a different style image per fresh design (crops of cavalier-A, magister-A, gryphon-3) gave three distinct
  machines; recolour wood carefully (armymask.py's row limit keeps wheel spokes wood).
- A front end that read as a cannon was fixed by one inpaint on a rectangle (6).

## Round 4 (the ram, owner's mix of 2 + 1 + 5)
- edit_image_pro_flash (text) changes proportions well: "bigger wheels" and "plates on the roof" took in one go; "shorter" took a second edit of that result ("20 percent less long", wheels "close together"). A pixel target ("135 px long") dropped a wheel.
- To copy one feature from another design, a reference edit with that design as the reference worked (round 3's tortoise scales onto the roof); a text-only "scales" edit came out noisy.

## Animations (2026-12-21; brief `anim-brief.md`, frames `frames/<foe>/`, page `anim-page.py` + `anim-notes.json`)
- Two artists, one PixelLab job each at a time: foot (Sonnet) ~68 generations, mounts and ram (Opus) ~64.
- Edited picks (crossbow, sergeant, chaplain): `create_character_pro_flash` + `first_frame_url` (1 generation) then
  pixminimax: the look held, no recolour needed (army.py turned tan cloth orange: skip it on them). Rotations shift 45
  degrees: label south = true SE, south-west = true S, north-east = true N. pixminimax echoes the input as frame 0: drop it.
- Image picks (cavalier, gryphon, ram): pixminimax on the still with first AND last frame pinned to the pick; front / back
  stills from `edit_image_pro_flash` text ("the same ... seen straight from the FRONT / BEHIND"), one try each. A loop
  started from a standing pose stalls: key it on a mid-motion frame. Pad the canvas so a big swing stays on it.
- The ram's roof was redrawn every frame: paste the still's roof back by script. Its stroke is better built by script
  (slide back, drive in) than drawn by PixelLab (smear + dust).
- Fable fixed five weak clips by script with no generations (shield put back from a good frame, a built in-between,
  a lance redrawn, shrunken frames dropped and a held frame added, wheels re-turned at an even step). The advisor is
  read-only: it leaves scripts in the scratchpad for the lead to copy and run.
- A character download answers 423 while one of its animations is still generating.

## Into the game (2026-12-21)
- Same road as the Greenwood; `sheetHero` needs `front` and `back` clips, so a one-view figure (riderless deaths, the loose
  horse) gives its side clip for all three (`sheetStill` in pixrigs.js, `atk: "walk"`, no attack clip).
- A figure whose clips share one canvas (the mounts artist padded every side clip the same) should carry ONE fixed
  `ox`/`oy` in the manifest for walk, attack and the riderless still, else each clip's anchor is read off its own
  frame 0 and the figure jumps between walking and striking. A flier is anchored by mass (its lowest pixel is a talon).
- A foe that shoots needs its muzzle re-measured off the new loose frame (muzzles.js `foeShotFrom`, only when `sheetsOn()`,
  so sims stay identical).

## Round 5 (2026-12-23)
- **Stamp a picked head; never let the generator redraw it.** The Marshal's helm drifted on every PixelLab edit (narrower, murkier, crown thinned); the owner wanted the first B's head exactly. Cut the head from the picked picture once (down to the gorget: B's angular, prow-like chin was lost when the stamp box stopped at the visor) and paste it on every frame.
- **Enlarged figures come back soft** (Rimewater's frost giant: "too smooth, lost his pixellated look"). At 1.5x ask for 3-4 hard tones a surface and named small detail (rivets, plate edges, scratches), and check beside Aldric at the same zoom.
- **Seen from behind, a couched lance is mostly hidden by the rider**: show the butt under the elbow and a thin pole to a tapered tip beside the helm, all on one line, no pennant (the owner's pick after two misses; Fable's fix).
- **Glow for casts is drawn into the frames** (dithered halo, bright core, a 1-px warm or cool edge, a few motes) so it shows with Lighting effects off; draw.js `CAST_LIGHT` adds a real light when it is on.
- **A push GitHub refuses with "missing necessary objects"** went through with `git -c protocol.version=0 push`.
- **Crisp big figures (the Marshal's two takes, 2026-12-23):** the frost giant's recipe (`edit_image_pro_flash`, text; see
  `art/briefs/pixellab-hordes.md`) worked first try on take 2. Take 1 stayed soft until the prompt said "completely replace the smooth
  shaded tubes of his arms and legs with segmented plate: a stack of separate overlapping plates with a black gap line between them".
  After it: `army.py`, plate greys x0.74 (the edit lightens dark iron), the approved head stamped back pixel for pixel, a red eye slit
  repainted orange. Soft originals: `pass5/marshal-take<n>-soft.png`. Animation frames can go soft again: check every one.
- **Walking casts (2026-12-23, chantWalk / wardWalk / shootWalk; `scripts/walkcast.py`)** cost 2 generations for nine clips: clean the held
  thing off the walk frame, lay the approved cast's upper body over it, bend the rows under the seam by landmarks (edge, trim, edge).
  Anchors = the walk's own `ox`/`oy`. `walkStart` in each manifest is the walk frame the cast starts on; 1.5-stride casts end at
  `walkStart` + 4. A shooter's walking shot keeps the standing shot's frame count and loose frame.
- **The Gryphon Knight at 1.2x, crisp (2026-12-24, `scripts/gryphon12.py`): TURNED DOWN** ("The 'in the game today' model looks so much
  better. Can you bring that one back?"). A crisp repaint that enlarges a detailed animal loses its feather detail and colour depth: don't
  offer it for the wolf, the boar or the horses. The clips (`fly12`, `attack12`, `riderless12`) are kept, unused.
- **The Crossbowman's "stick" (2026-12-24, `scripts/crossbow-stick.py`):** a weapon carried across the body leaves its stock poking up past
  the far arm in the front / back views, and at game size it reads as a loose stick. End it under the hand; from behind, leave it out.
  Fix the front / back anchors when a repair changes the figure's weight (`mass` anchors move). `walkcast.py` applies the repair itself.
- **PixelLab draws, we only clean** (owner, 2026-12-24, relayed: "Yeah let's use pixel lab always lol", after hand-drawn hands were
  spotted on a Hollowfen foe): anything new on a foe (a shield, an emblem, an arm) is drawn and animated by PixelLab; our hands only
  clean (loose pixels, colours, anchors, joins). Drawn by hand BEFORE the rule: the Sergeant's and Unseated Knight's shields, the
  Crossbowman's left arm, the Magister's free arm and hand (and his staff's shaft in the attack).
- **Redrawing one part in PixelLab (2026-12-24, `pixellab-redraw-brief.md`, `scripts/pl-*.py`):** 156 generations for five foes. What
  worked: crops of the part from every frame laid on one sheet, `edit_animation` (10 for up to 16 frames of 64 px) with today's part left
  in as the guide, only the masked pixels pasted back. Drawing BLANK under a mask failed for the Magister's hand and the Sergeant's
  shield (no hand, no rim, a new design each frame); it worked for the Levy's tower and the Crossbowman's arm. PixelLab still varies a part
  by a pixel from frame to frame: carry one of its drawings to the frames that hold it the same way.
- **The five redraws are in the game** (owner, 2026-12-24, relayed: "get everything into the game! Except the bosses"): Magister C, Crossbowman
  a, Levy b, Sergeant t2, Unseated Knight t3. `game/<foe>.json` points at `frames/<foe>/pl/<take>/`; the frames before them are untouched in
  the ordinary folders (the `pl-*.py` scripts read those as their base), so going back is only the `dir` lines and a rebuild.
