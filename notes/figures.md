# Figures: the sculpted figures, the views, joints and aim

Split out of CLAUDE.md on 2026-12-27, word for word. How the figures drawn in code came to be, the front / back views, the gryphon's wings, joints and motion, aiming.

**Newest rules**
- **PixelLab draws every figure now** (2026-12-24). The foes, the heroes and the crews on the board are PixelLab's: `foes-look.md`, `heroes-look.md`, `halls-look.md`. The figures sculpted in code here are the fallback behind the "New heroes" and "New towers" switches. Do not draw new ones. Still sculpted in the game: the big bosses, the four lieutenants, the Raft Goblin and the sea monsters.
- Views are side, front and back only, and a view change is a plain switch. The squeeze turn, the in-between turning poses and the front / back drawings by sprite stacking were all dropped.
- Facing left is a mirror (`heroes-look.md`).
- The cavalier is 1.25x since 2026-12-23 (`foes-look.md`, Iron round 5): the "keep those riders down" size below is older. The Gryphon Knight's look in the game stays; a bigger, crisper repaint was turned down.
- Wren's cap and feather became a green hood, and the necromancer lost his skull staff (2026-12): the picks of 2026-11 below are history.
- "New sprites" is not a setting any more. Notes that say "New sprites off" describe code that is gone.

**See also:** `art/STYLE-GUIDE.md` ("Joints and motion", "The new sprites", "Walking up and down the screen", "The joint kit"), `art/CHARACTER-DESIGN.md`, `art/briefs/aim-contract.md`.

## The new sprites; the castle pass (2026-11-12, owner request)

The owner wants the sprites "a little more premium": readable body parts
and faces, "more fluid and natural animations", spell light on casters.
Two rounds of concepts settled the look, and **the first figures are in
the game**: Sir Aldric, Wren and (since 2026-11-13, "Yes, the horde next")
the whole Greenwood horde: goblin (hooded and bare), orc, Ironclad, troll,
shaman, warchief, wolf, boar rider, bat, dragon, necromancer, drawn by the
pixel sculptor in `src/render/pix/`. Read `art/STYLE-GUIDE.md` "The new
sprites" before touching any figure: it has the contract and how to add the
next one.
- **Decided by the owner** (their words): "i love the direction"; outline C
  (the one-pixel tinted line); "Definitely want just one sun!"; "I love the
  spell light", go with the recommendation (on by default, a switch in
  Settings); Sir Aldric clean-shaven ("the moustache isn't reading well");
  Wren in the hunting cap and feather ("C for sure that's awesome"), after
  two hoods were rejected ("that hood is really bad sorry"); the mage,
  goblin, orc and necromancer "look great".
- **Provisional, pending the owner's playtest:** the figures on the
  board (8-frame walks, 11-16 frame attacks timed off the attack clock, a real
  idle for heroes), firelight from Dragonbreath on any new figure in the jet,
  and two Display switches, "New sprites" and "Spell light" (`data/prefs.js`).
  Old and new figures share the board until the rest are redrawn, so the
  heavier old outline shows beside the new one: that is expected for now
  (the Greenwood's FOES are all new; its soldiers, crews and the other three
  armies are not). The owner has NOT yet seen the horde's nine new figures:
  the goblin, orc and necromancer are the only foes they have approved.
  The shaman's chant, the warchief's horn and the necromancer's raise show
  on the march (`casts` in `PIX`); the dragon's fire-breath clip is drawn
  but unused (the boss has no blow).

- **Next, in the order agreed with the owner:** the rest of the rigs a few
  at a time (crown soldiers, then Iron, Hollow, Rime) (keep each chapter's colours: style guide, "The three armies'
  colours"), the castle's people and the build crew (`fig-halberdier.js` is
  drawn, not wired), then the joint lab on the new skeleton. Ask before
  changing a figure the owner has already approved.
- The concept sheet is still published to the owner as a private Artifact
  page ("Crownguard Sprite Concepts"); `node scripts/build-concept-sheet.mjs`
  rebuilds it from `concept-sheet.html` + `concept/sheet.js`.
- The measured answer to "how feasible is more fidelity": the board has no
  spare pixels (an art pixel is 1 to 1.3 screen pixels); the gain is better
  pixels and more frames, plus 2x sculpts for menus and the title screen.
  Light measured at about +0.8 ms for 300 lit figures on the dev Mac.
- How it ran: the lead wrote the kit and the first figure (the mage), then
  two artists drew the goblin + orc and the necromancer against it as the
  worked example, each in its own `fig-*.js`. The horde ran the same way with
  four artists (heavies; goblin kin; four-legged, who also wrote `beast.js`;
  fliers) on one shared brief, each reporting its `BOX`, clips, the blow's
  phase and the four legacy frames, which is all the lead needs to fill a
  `PIX` entry. The usage limit cut all four off mid-pass: a WIP commit, then
  `SendMessage` with a tool-call budget, brought each back with its context.
  Artists look at their work with `node scripts/concept-render.mjs` (no
  browser); only the lead puts figures on the board and checks them in
  `shotlab.html` (`&set=healCd:900,hp:9999` lays fields on the lab's foes, to
  catch a cast or keep a foe alive).

## "New sprites" is no longer a setting (owner, 2026-11-15)

"You can take out the use old sprites thing": the switch is gone from Settings' Display tab
and `prefs.newSprites` is forced true at load (a saved false is ignored). **The old
painters were then deleted** (same day, `art/briefs/cleanup-old-sprites.md`): every hall's
old building and crew, the old rig painters (rigs-horde / beasts / iron / ironmounts /
hollow / hollowbeasts / rime / covert.js and folk-workers.js are gone; `RIGS` is built
from `PIX` plus the kraken and its arm; rigs-crown.js keeps `CROWN_FIGHT_FRAMES` and a
measured `stormStaffTip`), the old castle crews, title garrison, projectile shapes, decor
rings and scenery painters. KEPT on purpose: what the engine and sims read
(muzzles.js: `archerPose`, `mageTip`, `musketMuzzle`, `musketPoint`, `mistressGlove`, the
skiff functions; checked identical to before), the kraken's old rigs, src/sprites/ (icons,
draw.js). Removed labs that only showed the old drawings: joint-lab.html, joint-sets/,
crew-lab.html, sheet.html. Notes below that mention "New sprites off" or the old rigs
describe code that no longer exists.

## The roster and scenery concept round (2026-11-14, owner's picks)

The private Artifact "Crownguard Roster and Scenery Concepts" showed A faithful / B storied /
C bold for three heroes, two figures per army and the ground. The owner picked, per figure:
- **Osric A**; **Hale C without the banner on the halberd**; **Ysolde A**.
- **Iron:** levy **B** ("they all have some shield clipping issues": fix the shield); Aegis
  Magister **A with C's caged-crystal staff**.
- **Hollow:** Risen **A**; wraith **B**.
- **Rime:** thrall **C**; berserker **C**.

The rest of each army follows its picks (Iron leans B, Hollow A-B, Rime C).
**The whole roster is in** (2026-11-14, Sonnet artists in two waves, the lead wiring `PIX`
and checking each group with `rigshot.html`): every hero, the crown's soldiers (garrison,
Paladin, squire, militia farmer/yeoman, Knights Errant, Crossbow Company, Lancers as the
cavalier's `errant` variant, Champion, field bowmen `fig-fieldbow.js`), all of Iron, Hollow
and Rime, the war-mammoth, the sea serpent, the gryphon, the ram. NOT yet seen in the game
by the owner. Held back or left:
- (Owner, 2026-11-14: "the kraken might not make it into the final game": don't spend more on it unasked.)
- **The kraken** (body and arm): `fig-kraken.js` / `fig-krakenarm.js` are drawn but NOT in
  `PIX`: the body still read as a cartoon after two passes, and a seized victim's coil is
  painted by the old `drawSeaHold` (rigs-rimebeasts.js), which would clash. Redo both together.
- The skald's `chant` clip is drawn, unused: the engine keeps no clock for his war-chant.
- Hale's crossbowmen use the Iron `crossbow` figure (they did before too).
- Still old: the castle's people (wall bowmen, halberdiers: `fig-halberdier.js` drawn, not
  wired), the build crew, the title crowd, the Covert's blades (rigs-covert.js).

- The recap (private Artifact "Crownguard: the graphics pass, before and after") was built with
  `recap-figs.html` (old vs new figure sheets, "New sprites" flipped in memory) and
  `hallshot.html?tag=recap`. Spotted then: the new ram, cavalier and gryphon draw smaller than the old.
- Sea monsters ask for named frames (`"sub.2"`): pixrigs.js `clipFrame` reads them, and
  drawSeaRig lays a new figure's `sub.*` at 0.55 alpha, the kraken's `deep.*` at 0.4. Figures in
`src/render/pix/fig-{friar,captain,storm,levy,magister,risen,wraith,thrall,berserker}.js`;
the scenery concept in `concept/scenery.js` + `scripts/scenery-render.mjs`.

## Joints and motion (September 28 pass)

The owner saw "broken arms when casting or attacking" and stiff, two-frame
animation. The rules are in `art/STYLE-GUIDE.md` "Joints and motion"; the
mechanics:
- Crews are built from `src/render/folk-kit.js`: `arm()` solves the elbow
  with fixed bones and the natural fold (`flip` only for an arm raised out
  to the side — a bow draw, a cocked throw), `legs(..., { hip })` shifts
  the weight, and `keyed` / `arcMix` / `frameOf` make eased in-betweens.
  The old `bend` option is gone. `limb2` makes a two-bone limb ONE inked
  part (the rigs do the same), and `hat(ctx, x, y, kind, pal, o)` puts a
  trade's headwear on a bare head (style guide: "Limbs and layers",
  "Crews' headwear"). Figures live in `folk-archer.js`,
  `folk-casters.js`, `folk-workers.js`, `folk-gunners.js`; `folk.js`
  re-exports them and keeps the build crew.
- `joint-lab.html?set=<set>` measures every pose (sets in `joint-sets/`;
  the rig files log their arms and legs too) — nothing ships red.
  `hallstrip.html` shows a hall frame by frame through a firing cycle;
  `shotlab.html` runs the real engine on one hall and snaps it in motion.
- Every shot starts at its weapon: `src/engine/muzzles.js` (the bow hand,
  the muzzle, the staff head, the throwing hand), fed by the figures' own
  pose functions. The Falconry's damage lands when the bird's talons do
  (`resolveStrikes`, STOOP_HIT ms after the cast), not at the cast.
- Fight frames come from the attack clock, not a free-running timer
  (`src/render/enemies.js`): soldiers and blades from `u.atkCd`/`u.swing`
  (`fightFrame`), foes from `e.meleeCd`/`e.atkAnim`. A rig with four fight
  frames (guard, wind-up, strike, follow-through) says so — `fightN: 4` on
  its RIGS entry, or `CROWN_FIGHT_FRAMES` in rigs-crown.js.

## Walking up the screen; the squeeze turn (2026-11-17, owner request)

"When they are walking up, it almost looks like they are moonwalking." The cheap fix
(no new art): on up / down stretches every two-legged figure plays a foreshortened walk
made from its own side walk (feet under the body), blended in round corners, and a
change of facing is a 200 ms SQUEEZE (narrow, mirror, widen) instead of a one-frame flip.
Render only, the engine is untouched. Style guide, "Walking up and down the screen";
`march-lab.html` (today vs fix on the goblin). The squeeze was DROPPED the same day (owner,
after seeing the goblin's front / back views without it: "drop it"): `SQUEEZE = false` in
src/render/march.js, a facing change is the plain one-frame flip again.
**Front and back views** (same day, owner: "front and back views look great"): the goblin's
FRONT (walking down) and BACK (walking up) walks are drawn, `src/render/pix/fig-goblin-views.js`
(brief `art/briefs/goblin-views.md`, a Sonnet artist), IN THE GAME the same day (PIX
`views`, style guide "Front and back views"), then "lets get started on the rest";
`views-lab.html?fig=<name>` shows any figure's.
**The whole cast has views** (same day: ~66 PIX types, 15 Sonnet artists plus one Opus for the
war-mammoth's front). Owner's rules for every view (art/briefs/views-artist.md): shields clear of
the head in FRONT; every weapon kept from BEHIND at its true depth (hidden only by the body); feet
connected; the weapon IN the fist. Each figure switches on through `VIEWS_ON` (pixrigs.js) once the
lead has checked it. **Owner feedback page:** private Artifact "Crownguard Front and Back Views"
(slug 8fb9b2d0-5e54-4d21-be4c-af059cc36945): every figure animated side / front / back, its frames,
a note box per figure. Notes land in its db collection `feedback` (`db_list`); answer by setting
`reply` (and `done: true`) on the note with `db_write`. Rebuild: `node scripts/build-views-preview.mjs`,
then republish `scratchpad/views-preview/` with publish_files (slug + base_version).
**The big ones and the fliers have views too** (2026-11-29, owner: "dragon, gryphon, and siege ram need their
front and back angles as well", then "all the enemies that are missing"; brief `art/briefs/views-big.md`, Sonnet
artists): dragon, ram, bat, ice drake, wraith and Barrow Wight are in `VIEWS_ON`. FLIERS now take views too
(enemies.js: a `def.fly` type with `PIX[skin].views` goes through `vertSheet` with its heading; checked live in Free
Play, each switched front / back on up / down stretches). The wight's side is `fig-wraith.js`'s `WIGHT` export:
`SIDE_OF` in scripts/lib/views-cases.mjs and views-render.mjs maps it. The gryphon's views
(`fig-gryphon-views.js`) are ON (2026-11-30), redrawn on the owner's new gryphon (feathered wings, golden-eagle head,
the bounce, the flying legs with talons and hooves; brief `art/briefs/gryphon-wings.md`); its legs are one block
(`===== THE LEGS =====`) reading the side's held pose. Sea serpent: no views (it
swims mostly under water). The dragon's tail SWISHES (owner, same day): a travelling S-wave once a loop, ~13 px at the spade
in the side (fig-dragon.js `spineAt`), side to side in FRONT/BACK; from behind the tail hangs low toward us, so
views-check ACCEPTS "dragon BACK ground". **The Siege Ram is a MAGIC machine now** (owner: "I always figured the siege ram was
some kind of magic powered machine ... the guys inside look silly"): no crew; the Aegis Magister's pale-blue ward
crystal in an iron cage on the ridge drives it (`glow` pose: pulses with the roll, flares on the wind-back), a
dithered blue underglow and pool under the shed, glowing hubs and rune bands on the log, a blue flash at the head on
`hit`; `draw` returns the crystal's light. Weak: the wheels' rune rings and the skirt's blue rim did not show (emissive
dots over the wheel's wood came out dark), the BACK crystal is drawn over the nearer pennant pole. Pending the owner's look. **Its wheels** (owner, 2026-11-30: "a fourth row of wheels ... the body sat properly on those wheels ... that dark space underneath ... reads like a wall"; brief `art/briefs/ram-wheels.md`): four a side (`WX`); then (owner: "symmetrical on the coming and going", "drop the chassis a bit so it sits on those axles") everything above the wheels lowered by `DROP` 8 so the sill rests ON the axles (the hub line) and the wheels rise beside the body like a cart's; FRONT / BACK wheels built from one geometry mirrored about the centre (`mx`, fixed wheel tones); a darker far row set back and up (`FDX` / `FDY`) with axles across, and NO dark fill underneath (transparent, the ground shows through; a faint dithered glow and the pool). The attack's lurch now carries the wheels. Its `fx` had called `px.raw.dot` on the plain Pix bake.js passes, so every attack frame with sparks threw; fixed. Before | after: private Artifact "Crownguard: the Siege Ram's wheels" (slug b248bfba-5542-4705-8767-156255c1f164). Weak: the side's lowered wall hides most of the far row (dark rims), the FRONT ram's head hangs low over the underside. Pushed 2026-11-30 (owner: "push all!"); pending their play.
**Deaths crumble in the view they died in** (owner, 2026-12-11): the death effect carries `mv`, the foe's last heading up / down the screen (render/march.js `vertOf`, `e._mv`; undefined in sims); draw.js picks `vertSheet(etype, "walk", mv)`, so the white flash and the crumble use the BACK view walking up, FRONT walking down (or the foreshortened walkU / walkD on a figure without views), never mirrored (`rigCrumble(type, variant, sheet)`, rigs.js). The riderless `deathSkin`s (boar, cavalier, gryphon, rime wolf) are drawn by figures with views, so they turn too; a rider who rolls clear (update.js split drop) and a reassembling Risen take the fallen one's heading (`_mv`), so they land in the same view. `death-lab.html?foes=&realm=&faction=` kills each foe heading up / across / down a board on the real engine and draw() (`.shots/death_<tag>.png`).
**Back views use their own depth stack** (Fable's diagnosis, same day, after the owner kept seeing
arms "folded behind the back"): in BACK higher z is BEHIND him, so held things go at the bottom,
arms just above the torso, back gear above them (art/briefs/views-artist.md, "The BACK stack").
Every BACK view was rebuilt on it. Artists: never search outside the repo (a `find /` raised macOS
privacy prompts on the owner's Mac). Three-quarter turning poses at the corners were drawn and
rejected the same day (owner: "it was better before. Lets leave it as just side, front, and
back"): a view change is a plain switch; don't add in-between turn frames unasked. A sprite-stacked goblin was tried first and set aside
(`stack-lab.html`, `concept/stack-goblin.js`: turns to any angle but reads blobby at our camera).
The bigger option put to them and NOT started: real front / back views (a yaw in the
skeleton plus a hand-drawn front and back head for every figure; weeks of artist work).

## The gryphon's wings: a concept round (2026-11-29/30, owner request; IN THE GAME, views pending)

"Wings on the gryphon ... need a redo ... even for the side view. More feathers ... more detail", and "fix the knight's
legs flopping up and down". Brief `art/briefs/gryphon-wings.md`, Fable's fix `art/briefs/gryphon-wings-fix.md`. Each option is
a whole copy of fig-gryphon.js with new wings: `concept/gryphon-wings-{a,b,c}.js` (A layered eagle wing, B the same with steel
barding on the leading edge, C bold fingered primaries that spread and close) and `-fix.js` copies with Fable's fix (the
spline through mirror-image key shapes collapsed the wing to a strip mid-beat: drawn keys at wp 1.5 / 2.5, three tone
bands for game size). The knight's leg never moved (44 identical pixels every frame): the grey steel wing edge beside it and the
beast's foreleg swinging under the boot made it read as flopping; every option drops the steel edge or keeps it behind him and
stills the foreleg. `node scripts/gryphon-wings-render.mjs mod=<file> tag=<t>` renders strips + a sheet to `.shots/gw_<t>_*`.
Private Artifact "Crownguard Gryphon Wing Concepts" (slug d952fa3a-5087-4986-8588-7557dfafb30d; page builder and notes in the
lead's scratchpad, rebuild from the strips). The gryphon's front / back views are switched OFF (not in `VIEWS_ON`) until they are
redrawn with the picked wing and the seated legs (`fig-gryphon-views.js`).
**Round 2** (owner picked **A fixed**: "make that last two shades a little less dark", the wing "should be in front" of the
knight, "maybe don't have it flap so high, or we can reposition man", and "make the gryphon's face a little more eagle like"):
wings `concept/gryphon-wings-r2-{1,2,3}.js` (lighter darks, near wing in front of the rider; 1 lower flap, 2 rider moved back,
which cannot work, 3 half of each), heads `concept/gryphon-head-1.js` (golden eagle) and `-3.js` (fiercer), each on A fixed
with only the head changed (`-2.js` is an abandoned draft). Private Artifact "Crownguard Gryphon Wings, Round 2" (slug
a15e4267-5c41-40fd-a39b-ccac8a919bfa), built with `scripts/concept-page.mjs`. Picks: wing 1's MOTION, the knight where he sits,
wing 2's LOOK, head 1 (golden eagle), and (later) "the down stroke of the wing covers the guy's leg". **Round 3:** base
`concept/gryphon-wings-r3-base.js` (wing 1 + head 1, the lead's transplant), then `r3-1.js` (wing 2's upright fan flapped lower)
and `r3-2.js` (wing 1's beat with a broad raised wing), both with the downstroke over his leg. Private Artifact "Crownguard Gryphon
Wings, Round 3" (slug 2349e31e-dbef-4e62-b199-b2278e18783b). The owner picked **Version 2** (r3-2) but "it should really be a simple
bounce loop animation. Up, hit ceiling, down, hit floor": **Round 4** `concept/gryphon-wings-r4.js` (the beat ping-pongs between the
raised wing and the downstroke, `bounce(wp)`, wing position `1 - cos(2 pi ph)`; the attack's upswing retraces). Private Artifact
"Crownguard Gryphon Wings, Round 4" (slug 90508564-b111-4bd8-888f-75886609ebdc). The owner: "that's beautiful, wire it in": **r4 IS
`src/render/pix/fig-gryphon.js` now** (pixel-identical to the approved r4; BOX 126 x 78, ox 62, oy 76; PIX entries unchanged). Next: the
FRONT / BACK views redrawn on it (`fig-gryphon-views.js`, the new wing + head + seated legs), then back into `VIEWS_ON`.
**Round 5, the legs** (owner, with a reference painting of a flying hippogriff, pose only: "make his legs look like this
while flying", then "add some hooves on those back legs ... no change on the length"): `concept/gryphon-legs-1.js` (held pose)
and `-2.js` (legs in motion: talons open on the downstroke, hind legs swing), both with forelegs reaching forward-down, talons
spread, hind legs hanging with bent knees and dark hooves. Private Artifact "Crownguard Gryphon Legs, Round 5" (slug
16164fba-a47a-42d4-8e84-b47eccd62d80). After "too grabby human ... the forearm goes practically in line parallel with the body, then
the long foot with sharp talons at the end" both were redone; the owner picked **Version 1 (held pose)**, now IN `fig-gryphon.js`
(pixel-identical to concept/gryphon-legs-1.js; BOX 126 x 86, ox 62, oy 76; `give` in `beat()`, legs held at leg 0.5 / talon 0.3).

## Heroes and big figures at their right size (from "Smaller blasts, a slower catapult that loads by hand", 2026-11-17)

**Scale pass, same day** (owner: "Heroes should be bigger than the normal soldiers. Grand
champion should be the same size as the heroes", and "Redraw them taller", not a blown-up sprite):
every hero is 55-56 art px tall (was 40-51), the Champion 68 -> 55, a garrison knight stays 44.
The figures were rebuilt at the bigger size through a scaling wrapper in each fig file (shapes
rasterised at the new size, 1-px lines and dots kept 1 px, heads regrown); Aldric's and Osric's
approved swings keep their keyframes. Wren's `AIM` scales with her (muzzles.js reads it live);
Ysolde's `STORM_TIP` (rigs-crown.js) x1.22. The siege ram is back to the old rig's footprint
(~102 x 61 board px, BOX 252 x 140; it had drawn at half that) with 1-px detail, `per` 1.74 -> 3.5.
Brief `art/briefs/scale-pass.md`; `scale-lab.html` lines the figures up on one ground line (copy
old versions to `src/render/pix/zzold-<name>.js` for a BEFORE row). The cavalier and gryphon were
redrawn at the old rigs' size (72 / 94 art px) and the owner turned it down: "that horse is too
big, and griffin too ... keep those riders down to the same size as the normal troops"; they stay
at 58 / 62 (their riders at a soldier's size). Don't grow them again unasked. Figures draw at one fixed 0.5 board px an art px.

## Left over from the graphics pass, and aiming (from "Open threads")

- **TO DO / WORTH A LOOK after the graphics pass (owner, 2026-11-14: "keep that ... I'll
  check them out later"):** the ram was put back to its old size 2026-11-17 (the cavalier and
  gryphon stay smaller than their old rigs: the owner's call, same day); bushes, the gate threshold and a few Rime props (longhouse, rack,
  whale bones, ship) still old style; the skald's chant clip never plays (no engine clock);
  Hale's crossbowmen wear the Iron crossbowman; at the steepest aims the siege bow stands
  almost upright and a shooter may turn fast if it switches mark just before a shot;
  **rough joint connections on the big figures, "particularly on the elephants" (the Rime
  Jarl's war-mammoth, fig-mammoth.js) "and other large guys"** (frost giant, troll, Hollow
  King, amalgam, crypt warden, the Marshal...); none of it seen by the owner on a real
  phone or iPad. Also (same day, later): the falcons (pix/bird-falcon.js, birds.js,
  halls/falconry.js) and the Skyknight's war-eagle (pix/bird-eagle.js, `PIX.eagle` set from
  rigs-eagle.js) are redrawn; the Eyrie's wheel birds still show as brown hawks, not the
  king plumage (check what kind the hall passes); the projectiles (pix/proj-sprites.js:
  32 headings, world-space sun; fx.js drawProjectile / drawQuarrel) and logs (logs.js:
  resampled to art pixels each frame, ~6k pixel reads a log: watch it on an older iPhone)
  are redrawn; the Archer hall's level 3 is timber-topped, its green path stone-topped.
  The kraken is parked (may not ship).
  **Joints and clipping (2026-11-15, Fable's plan `art/briefs/joints-clipping-plan.md`):**
  the joint kit (one body per creature, welded limb chains, wrap, depth along a part, named
  layers, tags; style guide "The joint kit") is applied to the mammoth, troll, frost giant,
  amalgam, crypt warden, Hollow King, Marshal, Rime Jarl, Champion, the horse, boar, wolves,
  gryphon and sea serpent; clipping fixed on the bows and crossbows (all aims) and the levy,
  unhorsed knight, sergeant shields and the war-eagle's wing. NOT yet touched: the approved
  figures (Aldric, Wren, mage, goblin, orc, necromancer: show the owner a before / after
  first; the orc ranks 7th for seams) and the rest of the roster by the audit's ranking
  (ram, eagle body, captain, ironclad, levy's joints...).
  Owner (2026-11-15), on the approved-figure drafts (scratchpad/apr/, .shots/apr_*.png):
  "leave this alone for now. A lot of what I'm seeing is the colour between the arm and the
  body now blend too much" (being worked on in the fork session "Opus-centered workflow
  optimization (fork)"). So welding can over-blend an arm into the torso: keep arms that
  cross the body visibly separate (value or outline) when applying the joint kit. The six
  approved figures stay unchanged until the owner says otherwise. Frame picker: private
  Artifact "Crownguard Frame Picker" (`node scripts/frame-picker.mjs` rebuilds it; each clip
  ends with a box that plays it). **Hero swings (2026-11-15, four rounds, then the owner:
  "ALDRIC IS PERFECT ... Same for Osric"):** Aldric's and Osric's attacks are APPROVED as of
  commit 2ee808b (near arm never behind the head, weapon locked to the hand; style guide,
  "Arms and the head"). Hale's attack is a rising sweep (owner: "a lot better ... leave it for
  now"). The same rules were then applied across the armies (`art/briefs/arms-weapons-sweep.md`,
  five Sonnet artists by army, 2026-11-15), NOT yet seen by the owner. Left: the frost giant's
  dragged club (a fixed grip can't both drag it and chop), the levy's spear and the cavalier /
  gryphon lances (couched poles, still free), the shaman's swat (wrist widened), the troll's
  wind-up arm covers most of his face. The audit's `eyes` rule only bites on figures whose head
  goes through `stampFace` (heroes, crown, Iron); on the others it reports "rules checked none".
  **Old-style sweep (2026-11-15):** `art/briefs/old-style-sweep.md` lists what still drew
  old; `art/briefs/props-artist.md` is the brief. Done that day: every decor piece's ring
  is the tinted one-pixel line (scenery.js decorSprite, `tintRing` in scenery-gwpix.js;
  `inkTint` in inktint.js for traps / rings / effects; bridge.js and coast.js likewise);
  Greenwood rocks, mushrooms, dead trees, Gullwick tower; Iron camp, tents, wagons, pikes,
  standards, King's tower, ruins, drill field, salt works, eyrie, quay; Hollow trees,
  graves, fence, barrows, water relics; Rime gate poles, longhouse, longship, rack, whale
  bones, boats, stones, spruce; the build crew (fig-builder.js); barricades; corpses; the
  Covert's blades (fig-blade.js, 7 forms) and the River Watch skiffs (fig-skiff.js). Props
  re-sculpted into a chapter's `flat` list have NO "New sprites off" fallback (a board's
  decor bakes once). The leftovers followed the same day: the cave mouth's line and rim,
  the build scaffold (buildanim.js), the Hollow shrine / bell-stones / candles / throne /
  weir, the Rime rocks, icefall, seal rocks, floes, bergs, skerries and the landing longship
  (rimefx.js, a striped sail), the campaign map's lines (mapArt.js: tinted, nothing moved;
  its towns and castles were not re-sculpted), and the blades' cut timed off the attack
  clock. STILL OLD: the `part()` inner lines in paint.js on older painters (a bake-time
  tinted ink there would finish many pieces at once), the reed beds and bog pools (judged
  fine). Weak: the skiff gunner reads a bit large; the scaffold costs ~+1 ms a frame while
  a hall is being built. The recap page is the private
  Artifact "Crownguard: the graphics pass, before and after".

- **Shooters aim; shots fly straight (owner, 2026-11-14): DONE, pending the owner's look.**
  The rules are `art/briefs/aim-contract.md`. `src/engine/aim.js` (aimDeg / quantAim, 10-degree
  steps, +-70) and `muzzles.js planShot` (the muzzle = `rotAbout(AIM.pivot, AIM.muzzle, deg)`
  from the figure's exported `AIM`; old tables with "New sprites" off and in the sims). Shots
  that aim (arrows, crossbow and ballista bolts, musket balls, foe arrows) carry `straight`,
  fly to a led aim point (`leadPoint`), never home, and still hit a live target on arrival
  (no new misses: gw1 / ir3 `--endure` within noise). Figures read `"<variant>@<deg>"`:
  fig-bowman (hall + castle wall), fig-archer (Wren), fig-fieldbow, fig-bonearcher,
  fig-crossbow, fig-errantbow, fig-musketeer, fig-engineer (`engineer@deg` on the siege bow's
  handles, though halls/archer.js does not yet pitch the machine itself); the castle's
  ballistae pitch to `castleCd.balAim`. Not aimed on purpose: the Wizard Spire's curving
  bolts, catapult, bombardier, skiffs, Sunforge, falcons, Ysolde. Follow-ups (same day):
  every aimed shooter TRACKS its target between shots (`easeAim`, 240 deg/s, aim.js; the
  shot leaves from the eased angle); bowmen turn the upper body and lean up to 8 degrees so
  the string hand stays on the nock at every aim; the Ballista path's siege bow pitches
  (`siegeBow(loosed, flip, aim)`, hall-archer.js; `SIEGE_AIM` in fig-engineer.js, read by
  planShot's "siege" key) and its engineer follows. Weak spot: the tracked mark is sticky,
  re-picked in the last 500 ms before a shot.
