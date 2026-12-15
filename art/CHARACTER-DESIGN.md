# Crownguard character design: the system (2026-12-14)

The owner: "take every possible design lesson weve gotten out of these long sessions, and use them to create a new
design doc for characters. I want to get this new style working across the rosters."

This is the rulebook for every character drawn from now on: heroes (done), their followers, soldiers, crews,
foes, lieutenants and bosses. It is distilled from the five heroes' sessions (rounds 8-22 of the style search,
then some sixty passes of animation notes from the owner). Where a rule came from an owner's note, the note is
quoted, because the words are the test.

- The record behind it: `art/HERO-DIRECTION.md` (the heroes' picks), `art/briefs/hero-style.md` (the style
  rounds), `art/briefs/hero-rig.md` (every animation pass, the owner's words in order).
- **Where it stands** (2026-12-14): the five heroes AND their five followers are finished and in the game behind the
  "New heroes" switch (Settings, Display). Next: the tower crews (handoff `art/briefs/crews-handoff.md`), then the
  crown's soldiers and the armies (`art/briefs/roster-plan.md`).
- The five worked examples, FINAL and approved (do not change them unasked):
  `concept/hero-rig-<aldric|wren|osric|hale|ysolde>.js` (board clips) and `-cut.js` (cutscene clips), built on
  the shared rig `concept/hero-rig.js`. Their pages: Aldric https://claude.ai/artifact/Dm6qs4RFW63379xU75JX3w,
  Wren https://claude.ai/artifact/8cv2sMfFYkpQdcf6ncgSXj, Osric https://claude.ai/artifact/JsdVneuzQ46StZfEodiNik,
  Hale https://claude.ai/artifact/KTYokfR4Yu3NZy51brdMWQ, Ysolde https://claude.ai/artifact/LsyAggSwAdf7P68jQrSiqB.
- The five followers, FINAL (the soldier-size examples): `concept/hero-rig-<squire|archer|templar|watchman|apprentice>.js`,
  stills `concept/roster-<name>.js`. Page: https://claude.ai/artifact/LbFx551A3naREt1PWmeqH2. A soldier, crewman or
  man-sized foe starts from the follower nearest it, not from a hero.
- Everything else in the game (halls, scenery, effects) still follows `art/STYLE-GUIDE.md`.

The owner on the look: "That looks so good forreal. That's like my original idea in my head for the game."

---

## 1. The look in one paragraph

Small, grown-up, solid figures drawn by hand on a coarse grid: about five heads tall with a small head, a 1-px
line round the outside and between parts (drawn navy, shown in the game as a dark shade of each part's own colour), three flat tones a material with hard edges, leaning dark,
light only in small patches on the upper left. A figure is told apart by its silhouette, its gear and one
signature colour, not by its face. Then it MOVES on the game's own skeleton, so nothing floats, bends the wrong
way or slides.

What was tried and turned down, so nobody offers it again: big-headed "chibi" figures with faces as the main
read (rounds 1-7); soft tinted outlines and 5-6 blended tones; detailed HD-2D sprites; hand-animated limbs
(round 22: "wrens joints are all the wrong way"); all-new constructions when a small change would do.

## 2. Drawing rules (the still figure)

1. **Grid and size.** A hero is 34 x 56: the body about 49 tall on the last row, about 30 wide with what he
   carries; hats, plumes, bows and staff heads use the rows above. One art pixel must matter: no 1-px noise.
   Other figures scale from this by the size ladder (section 6), never by blowing a drawing up.
2. **The line** is 1 px, round the whole figure and between parts of DIFFERENT materials (skin on cloth, steel on
   cloth, a weapon on anything). About 35-40% of a still figure's pixels are line.
   - **In the game it is TINTED, not navy** (owner, 2026-12-14/15, after the five heroes side by side: "i like that
     better!", then "yeah thats FLIPPIN fantastic"): each line pixel is a much darker shade of the part it borders, in
     that part's own hue, with its red cut hard and no plum ink (steel gets a neutral dark grey, brown a dark umber,
     blue a deep blue, violet an indigo; "that dark brown red color ... doesnt look good on most of them"), a step
     lighter on the sunny upper-left outer edge. The part a line pixel borders is its right / lower neighbour first,
     then left, then above.
   - **Artists still draw it as the navy `a` (`#050824`)**, one colour, never black, never a second line colour.
     `scripts/lib/tint-line.mjs` turns it into the tinted line when the game data is built (`scripts/build-hero-sheets.mjs`,
     every hero, follower and crewman) and in review renders (`node scripts/hero-style-render.mjs mod=... tint=1`), so
     always judge and show figures with `tint=1`.
   - **Face marks stay navy:** a small island of line (up to 10 px) that touches no empty pixel: eyes, lashes, brows,
     a mouth line. A mark that must read black and joins the outline (Sir Aldric's visor slit, the owner: "make
     aldrics slit in his helm black") is its own LEGEND letter, not `a` (Aldric's `v`, `#08080c`).
3. **One garment, no line.** Parts of the SAME cloth or plate join with no line between them ("Its one shirt but
   there is a hard black line connecting the two pieces. It should be green all through"): shoulder into chest,
   sleeve into mantle, thigh into trousers, hood into cowl. A dark tone on the lower-right edge is enough.
   Two cloths that meet get their own tones, not a navy seam (Wren's cowl and cape).
4. **Tones.** Dark, body, light for every material; metal adds one glint. Mostly dark and body; light in small
   irregular patches on the upper left of each part; one glint a plate. No even bevels, gradients, dithering or
   texture. The shared ramps:
   - Steel `#4d5e79 / #8592a5 / #b3c0ce`, glint `#dde5f1`. Gold `#9c7426 / #d8ac40`. Leather `#4b434b / #936e57`.
   - Red `#6e1a28 / #a82c3a / #cf4a54`.
   - Anything else: three tones from the figure's own colours, pulled to the same darkness and the same slightly
     cool, muted range (nothing brighter than the steel's light tone except a glint).
5. **One sun, upper left.** Facing left is a MIRROR of facing right (settled by the owner), as the game does.
6. **Proportions.** Head 9-10 wide, about a fifth of the height. Shoulders the widest part. Straight sturdy
   legs. A neck, a waist and hips on a lighter build ("Wren is very blocky, she could use some more shape ...
   Maybe needs a thicker neck"). Upright: a curved back "looks like he hurts".
7. **Colour budget.** Mostly ONE dark-leaning material, one signature colour in two or three places, a few gold
   or metal pixels. At board size the signature colour is what is seen.
8. **Neighbouring things must stand apart in VALUE.** Skin off the garment behind it ("he blends in with his
   robe"); a book off a robe (it became blue); trousers that are not skin-coloured ("It kinda looks like she has
   leg showing?"); boots darker than the legs. If two touching things share a tone, change one.
9. **Weapons and props read by silhouette and value, not detail.** "osrics mace looks a lot less like a mace",
   then "kinda reads like a shiny ball": the fix was a bolder shape (a morning star) in pale tones against the
   dark robe, checked from the side, toward us, from behind and mid-swing. Compare against the game's own figure
   at the same zoom before redrawing a weapon. One weapon = ONE drawing used in every view and clip.
10. **Hands** are closed blocks of 2-3 px (4 x 4 at most); no fingers ("They got a little big ... Finger detail
    isn't super necessary"). The hand holding something must be SEEN holding it ("he has no hand. I should be
    able to see it holding the halberd").
11. **Feet** are small plain blocks flat on the ground; boots are boots ("riding boots. below the knee").
12. **No religious symbols**, and nothing that reads as one by accident: no "+" from flanges, spikes, a plume
    stripe over a band, a diamond on a tabard. Check at 1x.
13. **Every drawing is our own.** A reference shows HOW to draw, never what: no traced outlines.

### Heads and faces
- A helm, hood, cowl or hat does the work; a closed helm needs no face (Aldric's thin T visor: "Thin").
- A visible face: a 2-px navy lash over 2 px of eye (a glint + an iris in the figure's own colour), both eyes
  looking the way the head is turned; a 1-2 px muted ROSE mouth (never plum or grey: "looks a bit weird");
  a brow only where a row is free. A blink frame in the idle.
- Give the face room before detail: a row from the hat ("take it from the hat"), the hat a row higher. Never
  drop the eyes to clear a brim: turn the brim's bottom line over the eyes to one of the hat's own tones.
- At 1x only BIG marks read (white teeth, a dark-red open mouth, a red cut). Subtle expressions are for
  portraits and cutscenes. Full recipes: `art/HERO-DIRECTION.md`, "Draft face rules".
- When a face round keeps missing, change the smallest thing first: Wren's side face took four rounds and ended
  at "today with two pixel mouth is it lol thats all it needed".
- Seen straight on (walking toward us) a head is drawn FACE-ON, symmetrical, its own stamp: never the
  three-quarter head reused ("make front view look directly at the camera instead of off to the side").

## 3. Motion rules (how a figure moves)

**THE rule: every limb in every frame comes from the game's skeleton** (`src/render/pix/rig.js`: `solve`,
`walkPose`, `sampleKeys`, `frameAt`), through `concept/hero-rig.js`. Nobody writes a limb solver, slides limb
pixels by hand or turns a bitmap. Round 22 was thrown away whole for breaking this.

### How a figure is built
- **Stamps** (hand-pixelled, moved by whole pixels, never squashed): head, armless torso, skirt, feet, back
  gear, shield. **Tubes** for limbs through the solved joints, tapered like limbs (thigh > knee > shin), as
  thick as the still figure's ("Limbs are wires" was the first rigged pass's fault). **Polys** for cloth.
- **The trunk is several pieces**, each on its own skeleton point: hips / skirt on the hips, chest on the chest,
  pauldrons on the shoulders, head on the neck. One rigid torso stamp reads as a board.
- **A piece and its trim are one part on one anchor** ("Gold stripe on shoulder pad moves separately").
- **How a hand holds a long weapon** (owner, 2026-12-14, the watchman, squire and templar: "as his halberd is hidden
  by his hand in walking away, so should the hand be hidden by the halberd in walking towards"). Side view: the near
  fist is drawn over the haft / grip. TOWARD us: the haft is drawn over the fist, the fist a pixel wider each side so
  the fingers show wrapped round it. AWAY from us: the fist is drawn over the haft. The haft visibly joins the weapon's
  head in every view (never hidden behind a pad so the head seems stuck to the shoulder). Check the depth in every
  front and back frame.
- **The carrying shoulder stays at rest** (owner, the watchman: "sits a bit high, its like shrugged in all his
  photos"): the carrying arm's sleeve starts under the cape's or pad's edge, never rising up through it toward the
  neck; the upper arm hangs from there and the forearm angles to the haft. Move the grip along the haft, not the
  shoulder, to keep the butt planted at rest or a hand off the ground on the march.
- **An arm that reaches behind comes back in FRONT** (owner, 2026-12-14, the tower bowman's reload: "make sure when he
  pulls his draw string arm to knock the bow that it doesn't go 'behind' his head. It disappears for a few frames and
  looks like it goes through his body"), then on his drawing: "His arms should be covering his face in these frames.
  Moving in between his face and the camera": a figure facing sideways reaches its back (a quiver, a sheath) with the
  arm passing IN FRONT of the face and body, drawn over them the whole way; never behind the head or trunk.
- **A bow is drawn to the CHEST, never the cheek** (owner, 2026-12-14, the tower bowman: "It still goes through his
  neck. When he pulls back to draw. Keep the arm lower ... look at how we did wren"): the arrow at shoulder height, the
  string hand stops on the chest under the chin, the forearm a clear bar across the chest, the head free above it; on the
  loose the hand springs back a few pixels, never past the ear. Steep aims move the hand with the aim but keep it below
  the chin. The same for crossbows and muskets brought to the shoulder: the arm never crosses the head or neck.
- **Spell light is painted into a caster's own frames** (owner, the apprentice: "light up our mage lady when she
  casts!"): only the silhouette edge facing the light takes a lighter tone of its own colour (soft, then full,
  near-white at the hottest), never the lines inside the figure; the outline stays (it may take the spell's colour).
  It follows the spell frame by frame: builds over the gather, peaks on the release (a 1-px glow ring at the source),
  fades over the follow-through and is back to the idle's level on the last frame, so the clip chains. The source is
  where the spell is: the palm while it gathers, then where the bolt or orb went.
- **Nothing comes apart, in ANY frame** (owner, 2026-12-14, the squire's wind-up: "he comes apart a bit in his attack
  animation. I feel like that should not be happenig anymore"). His raised arm hung beside the helm with its
  shoulder pad gone, joined to the body only where it brushed the helm, so the machine's loose-piece test passed it.
  The rule: every piece seen at rest (pads, helm, belt, cloth) is drawn in EVERY frame, swapped for its moving version
  (a turning pad), never dropped; a limb's root sits under its pad or inside the torso, with no background between a
  raised arm and the shoulder it hangs from; touching another part (a helm, a weapon) does not count as joined. The
  fast frames of an attack (wind-up, strike, follow-through) are where it happens: the artist and the lead look at
  EACH attack frame on its own at 4x, not only the clip playing. `hero-rig-check` warns where a bone is not covered
  ("may come apart: LOOK at this frame"); a warning must be looked at and answered in the report.
- **No floating parts, ever** ("no floating body parts ... polish!"): the checker fails any loose piece of 3+ px.
  A head always has a neck or collar joining it, from every view ("head separates from body on rear view").
- **Gear order follows the body**: a shield hangs from the forearm; from the side it sits behind the pauldron,
  toward us in FRONT of it; the helm's neck goes behind the shoulder pads. A weapon goes UNDER the head, never
  across the face; the near arm over it.
- **Rigid gear turns with the limb under it** ("his arm goes through that pad, can you make it turn with his
  arm"). **Cloth over a joint deforms with it** ("the cowl needs to deform with the close arm ... Its too
  still"). **Skirts and faulds cover the hip joint at every sway** ("his leg separates ... making his armor
  skirt cover them even when it sways").
- **Design all the way round**: a cape, cowl or hood exists from behind too ("from the back its not there, make
  the cowl 360"); hidden things are hidden from both sides ("his arm should be full hidden from behind, and the
  front").

### Joints
- Knees bend forward, elbows back and down. Checked by machine on every frame.
- **A standing or planted leg is straight** ("they never go straight when shes walking"; "she is crouched at the
  knees"; "looks like hes about to pee himself"): `straightWalk` / `standTall`, knee 166-175 degrees; the
  checker fails a bent standing knee. Knees sit at the real joint, not low ("square, and seem to sit really low").
- **An arm's fold may change side only when the arm is nearly straight** ("Wrens arm goes upside down when she
  shoots"). A raised arm's elbow never rises above the shoulder-hand line unless it is a wave.
- If a hand cannot reach where it must (a bowstring at the chin, a salute), move the SHOULDER into it and
  re-solve the arm; never cheat depth or fold the elbow the wrong way.
- "Pin it" means the joint named, not the whole limb ("when i said pin it i meant more the shoulder").

### Walking sideways
- Feet plant and pass on nearly one line (the wide stance is for standing only), stride and bob readable at 1x.
- Arms swing against the legs; a carried weapon is carried RELAXED and low, the way the game's figure holds it
  ("something more relaxed"; "hold the halberd a bit lower, like he is in the in the game today version").
- Posture upright: "no hunch".
- Everything soft trails a beat and overshoots 2-4 px at the tip: capes, hair, plumes, tassels, hems. A thing on
  a lag must never open a gap with what it sits on (lag only its free direction).
- Hair hangs close and tapers, only the tip swaying; never "one flat white sheet" standing off the back.

### Walking toward us and away (the hardest views; most notes were here)
- **One solid block from shoulder to hip.** No background between a hanging arm and the trunk, no step in under
  the pauldrons; the back as wide as the waist ("His left side ... goes in a lot, makes him look skinny").
- **THE FEET RULE** ("Feet fix needs to go in for all"): each foot under its own hip, toe straight ahead, no wider
  than the bottom of its leg ("duck feet"; "wide as hell"), never tucked inward ("pigeon-toed"), the lifted foot
  rising straight up and only a little ("foot goes high"). A foot stamp used for both feet is an ODD width
  centred on the shin; snap each foot to a whole column. Nothing (a haft's butt, a cape edge) may cover a
  foot's outer edge.
- Knees straight between hip and foot ("bowlegged"). From behind there are no knee caps: a 1-px line where thigh
  meets calf.
- **Steady, not still.** At 8 frames a half-pixel drift is a one-pixel pop ("her torso still jitters too much"),
  but damping everything is wrong too ("ok but now it doesnt moove at all?"): the torso moves as ONE block with a
  clean 1-px bob on the beat, plus at most a 1-px shoulder sway; legs, arms and cloth carry the walk. A heavy
  figure "moves by its legs, not by rocking"; never trade the walk's life or the legs' bulk for symmetry.
- Shoulders mirror about the body's true middle (check the stamp's centre column).
- A weapon keeps its side-view drawing; its edge faces the way it cuts ("like hes striking them with the back
  of it").

### Attacks and abilities
- Keep the game figure's keys and timing; the wind-up, strike and settle must show in the TRUNK and HEAD, not
  only the weapon arm. A smear on the fastest frame is welcome.
- Blend in from the relaxed stance and back out to it (`fromIdle`), so clips chain without a jump.
- Feet planted: "his back foot is always up when hes attacking, can you plant him properly?"
- A free arm stays low and quiet unless it has a job ("that right arm in attack breaks dramatically").
- A caster's light falls ON the caster.
- Ask what the move should be before polishing it: Hale's thrust became "a horizontal sweep", his Halberd Sweep
  "a 360 spin move. thatd be dope".

### Idle and cutscenes
- Idle: a breath above the belt, one small thing swaying, a blink. Nothing else.
- These figures are also the cutscene actors: judged at 4x and up. Clips bake at any frame count from the same
  poses (8 for the board, 16 for a cutscene walk). One-shot gestures start and end on the idle pose.

## 4. Checking a figure (nothing goes to the owner unchecked)

1. `node scripts/hero-style-render.mjs mod=<file> tag=<tag>` prints "checks ok".
2. `node scripts/hero-rig-check.mjs <name>`: 0 problems (knees, elbows, bone lengths, straight standing knee,
   loose parts, feet).
3. PLAYING, not as strips: `python3 scripts/hero-rig-play.py <name>` (GIFs, onion sheets) or the page. Ask:
   do the feet plant and pass, does the body bob once a step, does the weapon stay in the fist, does anything
   pop by a pixel or detach?
4. At 1x first, then 2x, then 4x. Beside the still design (limbs drift thin over passes; watch what makes a
   figure read TALLER, such as a long weapon) and beside the game's figure at the same zoom
   (`scripts/hero-rig-compare.py`).
5. Beside a finished hero, drawn from its FINAL rig file (`concept/hero-rig-<hero>.js` `CLIPS.idle`), never the
   older `hero-new-*.js` idles (owner, 2026-12-14: "is that the most up to date aldric? he doesnt have the gold trim"):
   same line weight, same darkness, the right height on the size ladder. "If it looks
   like it came from another game, it is wrong."
6. The lead looks at every clip and sends weak work back BEFORE the owner sees it ("Review it and fix before
   bringing it back to me"). What is left weak is labelled on the page in plain words.

## 5. Working with the owner (what made the sessions go well, and badly)

- **One session a character (or a small group), its own page.** Mixed pages and relayed notes caused the worst
  confusion of the whole project. The page: every clip playing, game today | last seen | now, size and speed
  controls, pictures inside the page (`scripts/hero-rig-page.mjs`).
- **Freeze what the owner saw** before every change (`-vN` copies), so "last seen" stays true.
- **The owner cares most about** "overall design, attack, and walking animations". Abilities and acting come after.
- **Use the owner's words as the test**, and turn each note into a rule for every figure, not only the one named.
- **A change under about 3 px does not read** ("doesnt look like much changed"): show a before | after pair.
- **Screen-left / screen-right** get mixed up: repeat back which side you understood before drawing.
- **Options rounds**: three new plus one "remastered" version of today's; one artist a version; each a copy of
  the approved file with ONE thing changed. Recolour trials are cheap and welcome. When rounds keep missing,
  offer the smallest change to what exists.
- **Opus artists only** for drawing (owner, 2026-12-14); the lead reviews; plain words, no jargon.
- **Done means done**: a signed-off figure is not touched again unasked.
- Copying one figure's view code to another needs re-tuning to the new build (width, bulk, stance).

## 6. Taking it across the roster

### The size ladder
Figures draw at 0.5 board px an art px. The heroes' body is ~49 art px. Keep each figure's CLASS as the game has
it today (heroes taller than soldiers: "Heroes should be bigger than the normal soldiers"; riders' mounts not
grown: "that horse is too big"), measured against the old figure's height:

| Class | Today (art px tall) | In this style |
|---|---|---|
| Hero, Grand Champion | 55-56 | 49 body + headgear (the heroes as built) |
| Soldier, militia, crews, man-sized foes (levy, risen, thrall) | ~44 | ~39-40 body: same five heads, a slightly smaller grid |
| Small foes (goblin) | ~30 | ~26-28: FEWER heads tall (a bigger head on a short body), not a shrunken man |
| Heavies (orc, sergeant, huscarl) | 55-65 | hero height, wider |
| Giants and bosses (troll, frost giant, Marshal, Hollow King) | 90-110 | "few big pixels" still: bigger shapes, the SAME 1-px line and three tones, more plates, not more noise |
| Mounted, beasts, fliers | as today | as today; the rider at a soldier's size |

Line stays 1 px and tones stay three at EVERY size: a small figure simply has fewer parts.

### What changes from the heroes' process (they took ~15 passes each; the roster cannot)
- **Archetype rigs.** Most of the roster shares a few builds: light biped, plated biped, robed biped, small
  goblin-kin, heavy biped, rider on a mount, four-legged, flier. Build each archetype once on `concept/hero-rig.js`
  from the hero closest to it (Wren = light, Aldric / Hale = plated, Osric / Ysolde = robed), then a figure is
  stamps + palette + its own weapon and poses from its existing `fig-*.js`.
- **The shared helpers are in `concept/rig-kit.js`** (2026-12-14): `standTall`, `liftLegs` (THE FEET RULE end-on;
  `HALE_LEGS` for a heavy man), `shoulderSway`, `makeCalm` / `bobMean` (steady, not still), `fromIdle` /
  `idleWeight`, the turning `pauldron`, `endOnFoot` ("boot" / "sabaton"). The heroes now call them and bake
  pixel-identical (`node scripts/hero-rig-hash.mjs` before and after: all 66 clips the same). A roster figure
  imports the kit instead of copying a hero's code. NOT moved: cloth over a shoulder (Wren's cowl, Hale's half-cape
  cap) is drawing, different on every figure; copy the nearest hero's and re-tune it.
- **Army palettes before figures.** One page per army: its dark-leaning material, its signature colour, its
  metal, on the shared ramps (style guide, "The three armies' colours" still decides the hues). The owner signs
  the palette and ONE pilot figure per army before the rest are drawn.
- **Clips a roster figure needs:** idle (heroes and soldiers), walk, front, back, attack (+ a cast / shoot /
  special where the game has one). No cutscene set unless the story needs that figure.
- **Order proposed** (the owner decides; the followers are DONE): the heroes' followers (squires, Wren's archers, templars, watchmen,
  apprentices: they stand beside the new heroes and will look oldest), the crown's soldiers and castle people,
  the Greenwood horde (goblin pilot), then Iron, Hollow, Rime; lieutenants and bosses as their own sessions
  (big bodies test "few big pixels" hardest); tower crews last (they are small and half hidden).
- **Old and new will share the board** for a while. That is expected; say so on each page.

### What the pilot (Aldric's squire, 2026-12-14) taught
- Design to signed-off animations took: 3 still options (one fix pass each), 3 small owner changes to the pick
  (straight blade; upright tried and dropped; hilt on the blade's slant), then ONE rigging pass by one Opus artist
  (~12 min, 63 tool calls) that passed the lead's review first time, because it started from the nearest finished
  hero's file (Aldric) and the shared kit.
- Decide how the weapon is CARRIED in the still design (low / upright / on the shoulder) and how it looks end-on,
  before rigging: it changes the idle, the walks and the attack's first frames.
- Measure the bones from a straight standing leg (`standTall`) before matching the still: the rig's default sag cost
  passes. Diff the idle against the still cell by cell rather than by eye.
- Wanted in the kit next (artist's notes): a weapon that is a stamp at rest and a drawn shape in motion, switched by
  angle; a breathing stamp (top rows lift, the bottom stays); a rule for the free arm when a follower borrows a
  shield-bearer's attack keys.

### What the followers (2026-12-14) taught
- **One session a figure, all running at once, checked together** worked: the owner asked for "a subsession for each
  one", the four (archer, templar, watchman, apprentice) each took about one turn on a shared brief
  (`art/briefs/roster-followers.md`) with 0 problems, and the owner looked at all four on ONE page. The lead looked at
  every clip frame by frame before that page went up.
- **Remaster, don't redesign** a figure the owner already likes: no options round; today's figure in the new style,
  then animated. The squire's options round was only for the pilot.
- **Repeat a note back before drawing when a word is unclear.** "his halberd carrying should sits a bit high" was
  "shoulder"; then "i was just talking about the grip, not the shoulder" for the other two. A note covers only the
  part it names: the shoulder fix went on the watchman alone, the grip fix on all three.
- **A note about one figure is checked on all of them**: the grip rule (section 3, "How a hand holds a long weapon")
  was found on the watchman and was wrong on the squire and templar too.
- **Signed off means the file of that version**: freeze `-vN` copies at every page, and say which one is current.
- **Holy figures without holy signs**: the templar's cross and sign became a plain visor slit and a round sun.

### Getting a figure into the game
The five heroes are in through generated sheets (see "The new heroes are in the game" in CLAUDE.md for the
files, the build script, the switch and what is not wired). A roster figure follows the same road: approved
concept file -> build script -> generated data in `src/` -> its `PIX` entry -> checked on the real board.
The followers took it further (2026-12-14): `scripts/build-hero-sheets.mjs` lists them in `FOLLOWERS` (a clip that
duplicates another can be skipped: `SKIP`); pixrigs.js `sheetHero(name, data, { atk, hit, legacy, nofx })` gives
each its game entry with the OLD figure's frame counts, `hit` and four `legacy` fight frames, so the engine's timing
is untouched. **When the old figure is shared by others, the new one gets its OWN key**: the retinue draws
`retSquire|retArcher|retTemplar|retWatchman|retApprentice` (pixrigs.js `RETINUE_KEY`, enemies.js `retinueKey`), so the
Paladin Order, the Levy, the Gate Guard and Hale's levy keep their old look until their own turn. Anything the game
painted OVER the old figure (the apprentice's floating orb) is switched off for the new one when the drawing carries
it. `newhero-lab.html?hero=<h>&lvl=15` shows a hero with both followers on a real board.

**A tower crew** (2026-12-14, `art/briefs/crews-bowman.md`) takes the same road with three additions: `CREW = true` (no
walks), `LOOKS` (each hall form's colours as a palette of the one drawing) and `MARKS` (each frame's named points, for the
hall's live things and the engine's shot point); `src/render/pix/newcrews.js` maps the hall's old clip / frame / variant
onto them, so no hall file changes. A figure that aims is baked at every 10-degree step (`shoot@<deg>`), each from the
skeleton: steep aims may turn the bow less than the arrow and slide the drawing hand along it to keep the face clear.

The engine reads shot points and timings from the OLD figures: a new figure must keep its weapon hand, muzzle
and strike frame where the old one had them, or the engine's numbers must be moved on purpose, with sims.

**Every shooter's shot leaves what is DRAWN** (owner, 2026-12-14: "fix the arrows and orbs ... include it in the
design doc"). A new figure that shoots, throws or casts is not finished until its shot starts where the drawing lets
it go: the arrow at the bow grip, the orb at the open palm, the bolt at the crystal or staff tip, the ball at the
muzzle, on the frame the engine fires (the clip's `hit`). How, every time:
- Measure the point off the approved concept file, never by eye: the hand or tip from the baked skeleton
  (`BAKED[i].drawn` / `.sks`: `hdF`, `hdN`, or the file's own tip function) on the release frame, art px / 2 =
  board units from the feet (+y down, facing right). A figure whose tip is computed inside the file (Ysolde's
  `tipOf`) is measured through a temporary copy that exports it; the concept file itself is not changed.
- Wire it behind the same switch as the drawing, so the old figures keep their old numbers: muzzles.js
  `sheetsOn()`; `SHEET_BOW` (Wren, her archers), heroes/ysolde.js `NEW_TIP` (her shot on attack frame 7, Chain
  Storm on storm frame 8). The sims have no screen and keep the old numbers, so they stay identical.
- New figures are drawn level, with no per-angle aim: give them no AIM table (`bandKey` "sheet"), or the shot
  leaves a turned bow the drawing never shows.
- Prove it: draw the figure's release frame through the real `drawRig` and put a 1-px dot at the engine's start
  point (a page script in `newhero-lab.html`, saved through `/__shot`); the dot must sit on the grip, palm or
  crystal. Check the frame names: a sheet figure is asked for `"<clip>.<frame>"` (`"shoot.8"`, `"cast.7"`);
  a plain number on the "fight" sheet is the four legacy frames.
- The thing in flight matches the drawing's scale: a follower's orb is a SMALL one (projectile `small`,
  proj-sprites.js `orbSprite(el, f, "s")`), about the orb she holds (owner: "make the magic orbs smaller").

## 7. Decided, and still open
Decided (owner, 2026-12-14; the work list is `art/briefs/roster-plan.md`):
- **Tower crews** (2026-12-14, `art/briefs/crews-bowman.md`): figures that AIM keep today's smooth tracking ("Can we
  not make it like the smooth tracking like it is now? I really like that"): the shot clip is baked at every 10-degree
  step from -70 to +70 (`shoot@<deg>`), each from the skeleton, and the engine's eased aim picks the step as today.
  Crews are soldier size (~41 body); each tower form's colours are a palette swap of one drawing, with own frames only
  where the gear changes shape. The buildings: one hall restyled beside today's was shown; the owner: "Let's do just the guys first, maybe tower later"
  (the buildings stay as they are for now).
- The heroes' followers are done and in the game. The apprentice's orb stays storm blue in her hand; the orb she
  throws is the game's violet, small.
- Order: the heroes' followers first, then crown soldiers, then each army; lieutenants and bosses in their own
  sessions after; tower crews last. Pilot: Aldric's squire.
- Faces on small foes: decided figure by figure (the artist proposes, the owner picks).
- Idles for followers and soldiers: a middle ground, 4 frames: a breath above the belt and a blink, one soft
  thing may sway a pixel. Heroes keep their 8.

Still open:
- Spell light and the time-of-day light on the new figures (the old sculpts are re-lit by the sun; flat sheets
  are not).

- Marks: halls draw live things at a crew figure's named points (the Spire's orb at `tip`, the musket flash at
  `muzzle`, the falcon on the `glove`); sheets carry none yet. The build script must export them per frame.
