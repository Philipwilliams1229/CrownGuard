# Effects: hits, fire, frost, novas, raising the dead, rings

Split out of CLAUDE.md on 2026-12-27, word for word. What each effect looks like, which option the owner picked, where it is drawn, and what was turned down.

**Newest rules** (the look in the game now)
- **A foe on fire:** the body's own outline burns (Round 5 B) with Round 18 A's small tongues.
- **A slowed foe:** cold mist for frost (Round 6 C), dust and drag for every other slow (Round 21 A).
- **The fire wizard's blast** is `fireboom`: smokeless, with an inner ring (Round 10 A). Bombs keep `boom`, the Powder Works `keg`.
- **Dragonbreath:** Round 17's version 1. **The Brazier's ring** flies through the air at chest height, from half its reach outward (Round 19 A).
- **Fire in flight, burning logs, burning ground, torches:** Round 20's picks.
- **Raising the dead:** Round 5 B, no grave clods. **The frost nova:** Round 5 B + C. **The Plague Ghast:** Round 8 A, no pool.
- **Rings:** range rings are TRUE circles, with no tile or square under the build ghost. Blast and nova pictures keep their own squash. Both were tried as one oval and undone: don't squash range rings again unasked.
- A ground ring is never drawn over a body.
- No star or other religious sign in any spell.

**See also:** `art/STYLE-GUIDE.md` "Effects on the ground", `towers.md` "Slower blasts" (the damage rides the wave), `weather-and-time-of-day.md` (rain, lightning, fog), `performance-and-crashes.md` (lightning marks, crowd detail), `heroes-look.md` (abilities), the skill `concept-round` (how to run the next round).

## The effects pass (2026-11-15, owner request)

"Apply a graphics pass to the effects ... status effects, splash damage, raising dead ... I do like
the flashing rings of the magic spells." Concept page: private Artifact "Crownguard Effects
Concepts" (`fx-concepts.html` + `concept/fx-concepts.js`; `node scripts/build-fx-concepts.mjs`
writes `.shots/fx-concepts/` with Today / A / B / C pick buttons). **The owner's picks (all in the
game):** burn B, poison A, slow B, frozen B, stun A, shield pips A, crack A, physical hit B,
shrapnel B, heal wave B, death poof B; magic hit, catapult / keg blast and raising the dead kept
as they were. `src/render/statusfx.js` bakes each mark / hit / death poof per kind, size bucket
and frame and blits it (cache cap 900); fx.js `drawStatus`, enemies.js's pips and draw.js's `hit`
and `death` branches call it; the shrapnel tail is in fx.js, the heal swell in rings.js. Measured:
drawStatus for 200 foes 1.30 -> 0.79 ms; 300 hits + 50 shards + 50 poofs 0.30 -> 0.26 ms. No body
tint (it would need tinted rigs); the death smoke is easy to miss in a crowd.

**Round 2** (owner, 2026-11-16; brief `art/briefs/fx-round2.md`): raising the dead is IN the game as the
owner's mix, the original violet / green witch-fire over concept B's ground (rings.js `case "raise"`:
`graveS`, `mistS`, clods, drawn at fx.y + 6, a goblin's feet); a LEVEL upgrade now has a pix mason
(builders.js `workerSprite`) on the scaffold knocking twice, `RAISE_SECS.level` 0.45 -> 0.72 s
(buildanim.js `raiseLevel`). Concepts for the bell toll, plague burst, level up, path / final,
fire on a foe (again) and burning ground: private Artifact "Crownguard Effects Concepts, Round 2"
(`node scripts/build-fx-concepts.mjs round2` -> `.shots/fx-concepts-round2/`). The owner picked (same day): **toll B, plague burst B** (bubbles of many sizes that slowly pop; its
effect now lasts 1.4 s), **level up A, path / final A** (now `case "levelup"/"evolve"` in rings.js;
the green / gold dot `burst` pushes are gone from actions.js), and **fire on a foe between A and B**
(statusfx.js `burnSprite`: joined flame clusters on the back and at the feet, face clear, ground glow,
embers, a wisp; 200 burning foes 1.36 -> 1.24 ms). Ground rings never draw over a body, only under it;
the rings round a hall keep their front half over its base (style guide, "Effects on the ground"). Burning ground was redone (take 2): private
Artifact "Crownguard Effects Concepts, Burning Ground" (`build-fx-concepts.mjs round3`): the owner
picked **B**, now in the game (flames.js `drawFireGround` + `drawFireFront`, the front tongues drawn
after the figures in draw.js; baked per radius bucket, shape and frame; `fxfire-lab.html`). `fx3g-lab.html` shows the rings with a real hall and foes standing in them.

**Round 4** (2026-11-17, owner: "have Fable do a sweep"): Fable's report of old-style art and weak effects is
`art/briefs/fable-sweep-2026-11-17.md`; the brief `art/briefs/fx-round4.md`. Three Sonnet artists drew A/B/C for
puddles + wet road, flooded road, lightning on the ground (`concept/fx-r4-water.js`), fire and frost novas, lava /
plague / spore pools (`fx-r4-novas.js`), longship landing / sinking, serpent surfacing, frozen hall
(`fx-r4-rime.js`); gathered by `concept/fx-r4.js`. Private Artifact "Crownguard Effects Concepts, Round 4"
(`node scripts/build-fx-concepts.mjs round4`; this round's viewer plays each option first, frames below, the
owner's ask). **The owner's picks, IN THE GAME (2026-11-17, pending their look):** puddles A,
"show up more gradually, and disappear more gradually" (weatherfx.js `puddleLevel`: staggered thresholds, each grows
from its middle, drains over `PUD_DRY` 170 s of combat, freezes between waves; ground-coloured `puddle(wu, v, kind)`);
flood B (`floodDress`, `FLOOD_R` 27); lightning ground B (`crackSprite`, `steamPuff`); storm ground +0.55 ms a frame.
Fire / frost nova B, both squashed to 0.55 "to maintain that 3D effect" (ringflash.js follows), the frost's inside
fill dialled back; pools B (fx.js `poolSprite`, 6 frames). Longship / sinking / serpent boil / frozen hall B
(rimefx.js: pixel kit, `drawFrostShells` per-hall masks baked per form and phase, `drawFrostGround` called in
draw.js under the foes, `warmFrost` bakes one form a frame while a freezer lives). The lab reloads on any `fx-r4*.js` edit and stalls in a hidden pane.

**The last old-style art** (2026-11-17, owner: "just do all"; brief `art/briefs/old-art-last.md`, the
checked list at the end of `art/briefs/fable-sweep-2026-11-17.md`; pending the owner's look): the halls'
moving rings are stepped pixel rings (`src/render/halls/pixrings.js` `pxArc` / `pxRing`; the Warden pulse
now lies on the ground at 0.7 and was not seen firing in a lab); the vale pieces are pix sculpts
(`src/render/pix/vale-pix.js`; mill wheel and cottage smoke still the old live painters; marram and thistle
untouched; weak: the upturned boat, the haywain's wheels); the title screen's flags, banners, smoke and
birds are sculpted (titleCrowd.js; the torch flames are buildkit's); the campaign map's buildings got shared
masonry / tile / lit-window helpers in mapArt.js and the crown castle was redrawn (its gate had been hidden
behind the keep); then the bergs, seal rocks, rune stones, Rime pines and kraken's arms, marram, thistle,
the upturned boat and haywain wheels. **Range rings** (owner, same day: "the range ring looks dated"; brief
`art/briefs/range-rings.md`): `src/render/rangering.js` `drawRangeRing` (a true circle, one-pixel lit / shaded
line, outer tinted shade, Bayer band fading inward, drifting dashes; baked per radius, colour, fill) ; no tile or square under
the build ghost (owner: "i dont want the square at all"; `drawPlate` is unused); draw.js's `rangeRing` wraps it, every caller unchanged; selected gold
is now rgba(240,176,40). `rr-lab.html` (`mode=sel|build&build=<kind>&wx=1&old=1`). ~+0.05 ms a ring.

**Round 5** (2026-11-18, owner: "The on fire effect, i dont like", the raise-dead spiral should coil "around the enemy
being raised, not in front", "some lighting effects", and "revisit nova effect for ice"; brief `art/briefs/fx-round5.md`):
FOUR options a row (A-D; the lab and viewer take an optional `D`), all with light painted as `addLight` would.
`concept/fx-r5-{burn,raise,nova}.js` (rows `burn5`, `raise5`, `frostnova5`), gathered by `concept/fx-r5.js`; private
Artifact "Crownguard Effects Concepts, Round 5" (`node scripts/build-fx-concepts.mjs round5`). **The owner's picks, IN THE GAME
(same day; brief `art/briefs/fx-round5-build.md`; pending their look):** fire **B** (statusfx.js `statusBurn`: the outline of the
very frame drawn burns, read through `e._rf` set in enemies.js, edge data per frame canvas in a WeakMap, baked once per frame and
step, at most 2 bakes a frame; a burning foe is a small `addLight`, 12 a frame, draw.js); raise **B** without the clods or the
grave's lines (rings.js `case "raise"`: three ribbons whose far half is in the GR layer, under the risen; the grave, its ring and ribbons centred on the risen's SOLE line `fx.fy` (= y + size x 0.55, set at all four raise pushes in update.js), and a climbing walker clipped at the ground (enemies.js `climbing`), so he comes up out of the dark earth whatever his size (owner: "looks like he's floating", then "his feet need to be in the dark spot"; Fable's diagnosis: the effect was pushed at the body's centre); the lab's TODAY raise places him as enemies.js does); frost nova **B + C**
(rings.js `case "frostnova"`: C's lit glass floor and glaze, B's see-through spikes rising in turn round the circle, the glass floor
coming in WITH them, swept from the top with curled, wobbling edges, no straight spoke (owner: "have it come in with the icicles", "more rounded irregular sweep"; rings.js `novaWedge`, `curl`), over `NOVA_SWEEP` 0.45 of its 800 ms (owner: "i liked the spinny effect from b"; the nova was 500 ms, both pushes now carry `life: 800`), then shattering; ringflash.js flashes each foe as its spike rises). The risen look
(rigs.js `boneify`) was redone: a five-step bone ramp keeping the figure's shading, rags keep a dim hint of their colour, the eyes
witch-fire green each in its own socket, ribs only on small upright figures.
The same day the **Rimecaller's nova fires only with a foe in its aura** (update.js: the clock charges, then holds until a
live, non-neutral, surfaced foe is within range; it used to go off every `novaEvery` even between waves), and the Warden
Mage's slow-aura pulse (halls/warden.js, the "second ring") lies at the nova's 0.55, not 0.7.

## One ground for every ring: tried and undone (2026-11-30, owner)

The owner asked why the perspective "makes no sense" (range rings round, blasts squashed 0.7, novas 0.55,
pools 0.62). One oval for every ring AND the rules (reach measured as an oval of equal area, squash 0.6) was
built and pushed to main, then the owner, shown 0.6 / 0.7 / 0.8 / 0.9: "undo that back to what it was at
the beginning. The range circles should be flat." Reverted the same day: the code is exactly as before.
Range rings stay TRUE circles (the reach rule); don't squash them again unasked.

## The later rounds, from Round 6 on (from "Open threads")

- **The novas are settled** (owner, 2026-11-17: "novas look great!"): Round 4's B look, angled,
  coming out of the hall (style guide, "Effects on the ground").

### Slowed foes

- **The slow's look, Round 6** (2026-11-21): today's frost ring at the feet read as part of the stun
  when a foe was both. The owner wants a new look "like the fire" (the body's outline, Round 5 B);
  brief `art/briefs/fx-round6.md`, row `slow6` in `concept/fx-r6-slow.js`,
  `node scripts/build-fx-concepts.mjs round6`. Private Artifact "Crownguard Effects Concepts, Round 6"
  (slug fd2dba94-116f-4103-8043-3937261a295e): Today / A hoarfrost edge / B creeping ice / C cold mist /
  D chilled colours, plus B on a burning foe (fire + frost). The owner picked **C, cold mist** (it
  overlaps least with fire, stun and poison); IN THE GAME the same day, a step stronger than the
  concept (brief `art/briefs/slow-mist-build.md`): statusfx.js `statusSlow` (the old ring is only
  the fallback for a figure with no `e._rf`), no star wheel over the head. 200 slowed foes 0.37 ->
  0.41 ms through statusSlow (the old path also blitted the star wheel); ~4-5 MB of mist bakes for 8
  types. A newly slowed type fills in over a few frames (2 bakes a frame). Pending the owner's look.

- **The plain slow, Round 21** (2026-11-27, owner: "a different visual effect for frost slow and normal slow like from
  traps. Frost is great"): the cold mist (Round 6 C) stays for FROST slows; the plain ones (Trapsmith strips, Caltrop Field,
  Hamstringer, Earthshaker, Harpooners, the War Horn, logs, Osric) get a look of their own. Brief
  `art/briefs/fx-round21.md`, kit `concept/fx-r21-kit.js`, one file an option `concept/fx-r21-{a,b,c}.js` (row `slow21`,
  `threeABC`, TODAY = `slowmist`, the mist read from the frame), `build-fx-concepts.mjs round21` (then the labels renamed by
  hand). A (Opus) dust and drag (subtlest), B (Opus) two grey afterimages a step behind, C (Fable) ball and chain (the
  dragged weight runs ~12 px behind the feet). Private Artifact "Crownguard Effects Concepts, Round 21" (slug
  812f7bc6-4fdb-47cd-b4e4-57d50d5c6bfa). Awaiting the pick. Building it needs the ENGINE to tell the kinds apart: today
  every slow sets only `slowUntil` / `slowPct`; a frost source (Warden Mage aura and line, frost orbs) must also mark the
  foe (e.g. `e.slowCold`), and fx.js `drawStatus` picks the mist or the new look by it (both when both apply).
  The owner picked **A, dust and drag** (same day): IN THE GAME (statusfx.js `statusDust`, ported from
  `concept/fx-r21-a.js` without its 1-px dip; baked per figure frame, strength and view like the mist, grit only on a
  side walk at walk frames 2 / 6, the climb capped at 6 / 9 / 13 art px). Frost = only the Warden Mage line's aura
  (what `frostProof` blocks): update.js sets render-only `e.auraCold` there and `e.auraDrag` for the caltrops' ground;
  fx.js `drawStatus` draws the mist for `auraCold`, the dust for any timed slow or `auraDrag`, both when both. The
  rules still read only `slowUntil` / `slowPct` / `auraSlow` (gw3 sim identical). `slow-lab.html`. Pending the owner's look.

### The Plague Ghast's burst

- **The Plague Ghast's burst, Round 7** (2026-11-21, owner: "needs a rework"): brief
  `art/briefs/fx-round7.md`, row `plague7` in `concept/fx-r7-plague.js` (true scale, two knights at
  the 55 reach, today's pool after), `node scripts/build-fx-concepts.mjs round7`. Private Artifact
  "Crownguard Effects Concepts, Round 7" (slug 6324774e-371d-49b1-b9ec-f5433984e833): A gut-burst,
  B gas cloud, C bold blast ring, D swarm of flies. Weak: B's puffs read as balls, C's stain is flat
  noise, D's flies are 1-2 px at board size, the pool's hand-over jumps. Building any option needs
  the engine's pool (laid at the death, update.js `deathBurst`) held back or drawn under its stain.
  The owner picked **A's first half, no pool** (same day): IN THE GAME (brief
  `art/briefs/ghast-burst-build.md`; rings.js `case "plagueburst"`, baked `gb*` frames shared by all
  bursts): a lumpy swell on the body (220 ms), a white flash, gobbets thrown out in arcs that land
  out to the rim, splats fading by 900 ms, nothing left on the road. The DAMAGE (owner): 75 once, no
  pool or damage over time (was 26 + a 3.5 s pool of 12 a second); each soldier in 55 is struck as
  the rot reaches him (`GHAST_SWELL` 220 + `GHAST_FLY` 300 x distance / reach, `g.ghastHits`,
  update.js `runGhastHits`; cleared by a retried wave). `deathBurst` with `dps` would still lay a
  pool. Measured `--chapter hollow --endure`, better doctrine, seeds 1/2: 9551 / 9199 -> 9824 /
  10507 (the Dead Weir 994 -> 1676 on seed 2); all 15 held, none stuck. Pending the owner's playtest.
  Then (owner: "looks a bit whack. Maybe because the biggest bubbles fall towards the outside?")
  **Round 8** variations on the burst (brief `art/briefs/fx-round8.md`, row `burst8` in
  `concept/fx-r8-burst.js`, `build-fx-concepts.mjs round8`): private Artifact "Crownguard Effects
  Concepts, Round 8" (slug 67072951-4f90-4be3-9fe8-abd0357b8df3): A heavy falls close, B streaked
  splatter, C spray burst (droplets vanish fast), D bouncing gobbets + a ring of droplets on the rim.
  All keep the engine's timing. The owner picked **A** (2026-11-22): IN THE GAME (rings.js `gbGobs`:
  4 big gobbets low and short near the middle, 8 middling mid-way, 56 flecks with satellites to the
  rim; swell, flash and timing unchanged; 10 bursts at once ~0.19 ms a frame). Pending their look.

### The fire wizard's blast

- **The fire wizard's blast, Round 9** (2026-11-24, owner: the fire mage's explosion is "the same or very close to
  the bombardier throw ... good for a bomb, bad for a wizard"): it IS the same: a fireball with `p.burn` and the
  Powder Works' shell both push `{ type: "boom" }` (update.js ~3325, fx.js `BLAST.boom`). Brief
  `art/briefs/fx-round9.md`, row `fireblast9` in `concept/fx-r9-fireblast.js`, `build-fx-concepts.mjs round9`
  (then the page's labels were renamed by hand). Private Artifact "Crownguard Effects Concepts, Round 9: Fire Wizard
  Blast" (slug d450c58e-8640-47a8-83db-4693dc44cadc): A flame bloom, B fire sigil (no star: rejected as a
  religious symbol), C fire vortex, D molten splash; all smokeless, wave at the rim by 384 ms, gone by 530 ms.
  Weak: D's pools a little heart-shaped, C's glow a bit ribbon-like. The owner turned all four down.
  **Round 10** (owner: "keep its cool magic rings around the outer edge ... less smoke, less explosivity"): today's
  `boom` ground layer (the ring) drawn by the game's own drawBlast, only the "a" layer softened (brief
  `art/briefs/fx-round10.md`, row `fireblast10`, `build-fx-concepts.mjs round10`): A no smoke, B a smaller flame,
  C a flare (no fireball), D C + a faint inner ring. Private Artifact "Crownguard Effects Concepts, Round 10: Fire
  Wizard Blast, Softer" (slug 8c0d04cd-f73d-4634-aad8-feb7b7dcbb25). **The owner picked A with D's inner ring**: IN THE
  GAME (not pushed until the owner has seen it) as its own blast type `fireboom` (fx.js `BLAST.fireboom`: boom's ground
  ring + a broken inner ring of fire at 0.6 of the reach, `INNER` tones; boom's fireball and embers with `smoke` off and
  nine sparks lifting off; `BLAST_PACE`, ringflash `RING` and SEEDS entries). Only a fireball with `p.burn` uses it
  (update.js); the Powder Keg Run, the trap bombs and the spores keep `boom`, the Powder Works' charge is `keg`.
  Shown as private Artifact "Crownguard Effects, Round 11: Fire Wizard Blast as Built" (slug
  bfb190bb-f3af-45c2-afe3-89c8c667a8a9; row `fireblast11`, `build-fx-concepts.mjs round11`, `threeCols`).
  The owner approved it and (same day) cut its blast area 15%: Pyromancer `splash` 36 -> 31, Inferno Throne 38 -> 32
  (the picture follows the damage circle; the Inferno's every-fifth fire pool, `poolR` 36, unchanged). Not simmed.

### Dragonbreath, then every other fire (the Brazier's ring, burning foes, fireballs, logs, burning ground, torches)

- **Dragonbreath's flame, Round 12** (2026-11-24, owner: "fixing the dragons breath as well ... 3 options, animated"):
  today (flames.js `drawBreath`) reads as a smoky hose of lumpy balls. Brief `art/briefs/fx-round12.md`, row `breath12`
  in `concept/fx-r12-breath.js` (the real spire, a 16-frame held, sweeping loop; the hall's time held still),
  `build-fx-concepts.mjs round12`. Two drafts were sent back (a thin rope dropping onto a carpet of identical spikes;
  then a flat striped triangle): variations of today work, new constructions did not. Shown: A today cleaned (no smoke,
  warm far end), B streaked flame, C A + a fire ring at the staff and a broken arc on the far edge. Private Artifact
  "Crownguard Effects Concepts, Round 12: Dragonbreath" (slug 8de5408a-e422-4184-ad27-7f6adbed86bd). Awaiting the pick.
  The owner turned all three down ("None of those, have fable draw us one"). **Round 13** (brief
  `art/briefs/fx-round13.md`, row `breath13` in `concept/fx-r13-breath.js`, `oneCol: true` = TODAY + one option,
  `build-fx-concepts.mjs round13`): Fable 5.2 designed and drew it as an artist (`subagent_type: "artist"`, `model:
  "fable"`, at the owner's request): a blade of flame from a spell ring at the staff down to the road short of the foes,
  a flare where it lands, and three surges of knee-high flame patches (burning ground B's tongues on a broken fireboom
  line) rolling out to the wedge's far arc, an ember line on the arc, no smoke. Weak: aimed up-screen the patches stand
  in columns; not baked (building it needs the blade baked per aim bucket). Private Artifact "Crownguard Effects
  Concepts, Round 13: Dragonbreath by Fable" (slug 30614481-f5ca-4358-8ff5-c1d33d68275f). Awaiting the owner's look.
  Round 13 was turned down ("looks like a fountain"), then the owner: "the fable one is close but I don't like the
  ground splatter", and sent a REFERENCE (`art/briefs/ref/dragonbreath-ref.jpg`: a side-on pixel flamethrower jet, thin
  white needle widening into a dense mottled orange mass with a pale core, ragged licks, a big rounded head; no smoke,
  nothing on the ground). **Round 14** (brief `art/briefs/fx-round14.md`; shared cell `concept/fx-r14-kit.js`, one file
  an option `concept/fx-r14-{a,b,c}.js` exporting `paint(c, e)` + `note`, gathered by `fx-r14-breath.js`, `threeABC`;
  `build-fx-concepts.mjs round14`): A (Opus) the reference faithful, B (Opus) pumped surges and the head landing on the
  road, C (Fable) its Round 13 jet with no ground fires. Owner asked for two Opus and one Fable. All three are steep (the
  staff stands ~130 art px above the road, so a straight jet to the foes falls 50-75 degrees on screen). Private Artifact
  "Crownguard Effects Concepts, Round 14: Dragonbreath after your reference" (slug 1f40569c-0069-4c7a-99dc-a43e91ef30f3).
  The owner picked Round 14's **B** ("much closer to my vision") and asked for a wider stem before the flare, the lit trail
  on the road from the hall removed ("didn't land"), and three more Opus variations. **Round 15** (brief
  `art/briefs/fx-round15.md`, row `breath15`, files `concept/fx-r15-{a,b,c}.js` (each began as a copy of fx-r14-b.js),
  `build-fx-concepts.mjs round15`; the first strip is Round 14's B): 1 B fixed (straight taper to half the head), 2 a
  heavier torrent (wide from a fifth of the way, smaller head, only the head's foot in front of goblins), 3 a stronger
  pump (a lopsided bright bulge down the stem, the head squashes wide on arrival and springs back). Weak in all: at the
  sweep's ends the head lands on the grass beside the road (the kit's aim). Private Artifact "Crownguard Effects
  Concepts, Round 15: Dragonbreath, variations on B". Awaiting the pick.
  The owner picked Round 15's **variation 1** ("looking good") and asked for the flare's bottom, where it meets the road,
  "just a tad wider", two versions. **Round 16** (row `breath16`, `concept/fx-r16-{a,b}.js`, copies of fx-r15-a.js with
  dials `FOOT` / `FLAT` / `GLOW` at the top, `twoAB`, `build-fx-concepts.mjs round16`): 1 the foot 1.2x, still round;
  2 the foot 1.4x, a little flattened along the road, the glow 1.2x (reads slightly bell-shaped on frames 2-6). Private
  Artifact "Crownguard Effects Concepts, Round 16: Dragonbreath, a wider foot". Awaiting the pick, then build it into
  flames.js `drawBreath` (bake the jet per aim step and frame) and show it before pushing.
  The owner picked Round 16's **version 2** ("2 for sure") and asked for the flare "just a bit more transparent", two
  options. **Round 17** (row `breath17`, `concept/fx-r17-{a,b}.js`, copies of fx-r16-b.js; each flame pixel carries an
  opacity in steps of 0.05, eased in with dithered steps from where the flare starts, the 1-px outline kept near solid):
  1 the head evenly ~80% (`HEAD_A`); 2 centre ~95%, rim ~60%, the foot partway (`CENTRE_A`, `RIM_A`, `FOOT_THIN`).
  Weak: see-through deep red over the tan road turns salmon. Private Artifact "Crownguard Effects Concepts, Round 17:
  Dragonbreath, a see-through flare". Awaiting the pick.
  The owner picked **Round 17's version 1** ("lets do 1"): IN THE GAME (flames.js `drawBreath`, ported from
  `concept/fx-r17-a.js`, the old billow / smoke code removed; not pushed until the owner has looked). The whole jet is ONE
  baked sprite per (48 aim steps, 16 frames at 110 ms of game time, 6 `on` buckets, reach, mouth), at most
  `BREATH_BAKES` 2 bakes a frame (a missing frame borrows the nearest), cache `BREATH_BUDGET` 32 MB, `breathStats()`.
  Drawn over the fray (no depth sort; the 80% head lets foes show through); a faint dither marks the wedge on the road,
  `GLOW_A` 0.5. Bake ~2.9 ms a sprite; 0.04 ms a hall a frame once baked. Weak: steep up-screen aims give a short jet.
  **Next, owner's ask (2026-11-24):** once Dragonbreath is settled, look at the OTHER fire effects with the same look and
  the same concept loop ("this actually looks so much better than what we have everywhere else").
  **Round 18** (2026-11-24, the owner's first two of the other fire effects, "Opus, give me three variations on each";
  brief `art/briefs/fx-round18.md`, `build-fx-concepts.mjs round18`): row `firering18` (`concept/fx-r18-ring.js`, the
  Brazier Wheel line's `firenova` ring on the real Bladewheel, flames redone in Dragonbreath's look, ring and timing
  kept; A a mottled wall, B a low fast front see-through behind, C A + a white-hot edge and sparks; the centre burst and
  heat haze dropped; the hall's own spike flames now look old) and row `burn18` (`concept/fx-r18-burn.js`, statusBurn's
  outline and glow kept line for line, only the flames new, smoke puffs dropped; A small mottled tongues, B tall licks
  streaming back, C A + sparks and a white-hot root). Found: statusBurn bakes 12 steps but plays 8 (`frameOf` mod `FX_N`
  then `BN`), so the outline's roll jumps each loop; the concept uses 16. Private Artifact "Crownguard Effects Concepts,
  Round 18: flame rings and foes on fire". Awaiting the picks.
  The owner on Round 18: burn **A** ("looks great": being built into statusfx.js); the ring: "I don't want it to go
  across the ground. I like the direction in B, but can we have it go through the air? And make it start a little bit
  further out, so we're not burning our operator." **Round 19** (row `firering19`, `concept/fx-r19-ring.js`, first strip
  Round 18's B): a hoop of fire flying outward at a height, nothing on the ground but a faint light under it, first seen
  at half the reach (the operator stands ~19 units out), reaching the rim on today's clock: A at a goblin's chest, B
  thinner at head height and more see-through, C thrown from the wheel's rim, rising as it flies and guttering. Weak: on
  screen the near half still crosses the operator in the first frames (clear on screen would need A 38 / B 49 units).
  Private Artifact "Crownguard Effects Concepts, Round 19: the ring of fire through the air". Awaiting the pick.
  Burn **A** is IN THE GAME (statusfx.js `statusBurn`; not pushed until the owner has looked): the outline, ground pool,
  warm ring and wash unchanged; Round 18 A's tongues in pairs (2-4 burning, scaled with height up to 1.7x), no smoke,
  three sparks in Dragonbreath's tones; `BN` 16 baked AND played (step `floor(time*12 + id*3) % 16`); LRU cache
  `BURN_BUDGET` 24 MB (500-canvas cap kept), `burnStats()`. 200 burning foes 0.385 -> 0.395 ms a frame (same page,
  side by side); MB per figure about doubles (every step baked now: goblin 0.55 -> 1.21). Not seen in a live battle:
  shotlab's one-draw snaps bake too little to show it (the 2-bakes-a-frame budget).
  Ring **A** of Round 19 is IN THE GAME (owner: "A looks great!"; not pushed until the owner has looked): rings.js
  `case "firenova"` draws the chest-height hoop from half the reach to the hall's range (65 / 69 / 74) on today's clock,
  its far half in the ground layer and near half in the air layer; baked by the block above `drawRingFx` (`hoopBake` /
  `hoopAt` / `hoopStats`: per 2-art-px radius step and fade step, one bake a frame, LRU 12 MB; the three Brazier
  ranges ~9.4 MB); ringflash.js's `firenova` front now `0.5 + 0.5 * easeOut(p * 1.15)`. Six halls firing together 1.30 ->
  0.093 ms a frame once baked. `flameS`, `charS`, `behindHall`, `clipFront` and the old centre burst are unused now.
  Weak: foes outside the ring draw in the wrong order against it (two layers only); foes in the inner half never flash.
  **The Bladewheel's other effects start out from the wheel too** (owner, 2026-11-28: "same changes for all the
  animations this tower has"): a spike is hidden until it has flown `SPIKE_CLEAR` 24 from the hub (fx.js; the engine
  still launches and strikes from the hub, so sims are unchanged; the spike carries render-only `sx` / `sy`), and the
  release sparks and the Brazier's flash ring start at the rim + 10 (was + 4; halls/spiker.js). Pending the owner's look.
  The three above were pushed (2026-11-24). **Round 20** (owner: "lets work with the other fire effects"; brief
  `art/briefs/fx-round20.md`, four Opus artists, `build-fx-concepts.mjs round20`): `fireball20` (`concept/fx-r20-
  fireball.js`: the Pyromancer fireball, the Comet Sling's stone (today it flies with NO fire on it) and the fire pot,
  one shared flame painter keyed on heading and age; the pot's muzzle flash and landing burst redone too), `logs20`
  (`fx-r20-logs.js`: calls the real `drawLog` with `burn` off and adds the flames; only the Powder Keg Run carries
  `logBurn` in the game), `pools20` (`fx-r20-pools.js`: beds kept line for line, flames redone; WEAK after a fix pass:
  still small spikes over a busy crack web, the lava's flames hard to see), `torch20` (`fx-r20-torch.js`: real halls by
  day and under the Blood Moon, hall `live` "flame" entries replaced; at night the new flames are drawn over the shade,
  so building it changes draw order in pix/halls.js and castle.js). Lab lesson: use literal `import("/src/...")` in a
  concept file; a variable import is a second copy of the module with its own caches. Private Artifact "Crownguard
  Effects Concepts, Round 20: the rest of the fire". Awaiting the picks.
  The owner's Round 20 picks, IN THE GAME (2026-11-24): **fire in flight A** (`src/render/flightfire.js`: fireball per
  normal / big x 32 headings x 12 age steps, the Comet Sling's BIG stone wrapped in flame (two layers round the game's own
  stone), the fire pot's shot / flash / burst; LRU 8 MB, 4 bakes a frame; fx.js `drawOrb` / "rock" branch and musketfx.js
  `drawMusketShot` call it; `?oldfire=1` shows today's for labs; `flight-lab.html`); **logs A + the burning outline**
  (logs.js: statusBurn's recipe on the barrel's silhouette, baked per kind / width / 64 headings / step, LRU 12 MB,
  `logBurnStats()`); **ground fire B** (flames.js `fireBaseS` / `fireFlamesS` / `patchMass`, flame height `LOOK.hk` raised
  0.7 -> 0.85 to read at board size, 16 steps, no sparks; `drawLavaFlames` in fx.js's lava path, under foes on the pool);
  **torches A** (`src/render/torchflame.js` `torchSprite` / `stampTorch`; pix/halls.js `live` "flame", halls/spiker.js pots,
  castle.js gate torches, buildkit.js `flame`; under the Blood Moon they queue and `bloodmoonPaint` flushes them over the
  shade, `drawTorchesLate`). Not yet: the Inferno Throne's crown flames (hall-wizard.js `crownFlame`, old look); the fire
  pot not seen in a live battle; shotlab with `warm=0` throws (`g.grounds` not iterable), use `warm=0.02`.
