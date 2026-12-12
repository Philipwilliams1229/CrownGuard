# The lieutenants, concept round 1 (2026-12-12)

The owner's design (`art/briefs/mini-bosses.md`): four mid-chapter bosses, each the chief's second in command,
"similar but different to the main boss of each chapter". This round draws three looks (A / B / C) for each of
the four, as playing loops on one private page. Nothing goes into `src/`; the owner picks, then a narrowing round,
then the build (more clips, views, the second life on foot) on the pick only.

Read first: `art/briefs/figure-artist.md` (the figure brief: the kit, the standard, the rules), `art/STYLE-GUIDE.md`
"The new sprites" and "The three armies' colours", and the figure you start from (below). The `.claude/agents/artist.md`
standing rules apply.

## What every option keeps

- The pixel sculptor (`src/render/pix/`), outline C (the one-pixel tinted line), ONE sun from the upper left, cloth and
  plate as tone, a face that reads, 8-frame walks, blows with anticipation and follow-through. Casters get their glow.
- His chapter's colours (style guide, "The three armies' colours") so he reads as one of his army at a glance, and
  something on him that says "the chief's man": an echo of the chief (the dragon's, the Marshal's, the Hollow King's, the
  Jarl's) without copying him.
- Bigger and grander than his rank and file, smaller than his chief. Sizes below are the lead's; stay near them.
- One file per option, exporting the pix figure contract: `BOX`, `BONES`, `CLIPS`, `draw(px, F, { variant })`, and `fx`
  if it has one. Start from a WHOLE COPY of the figure named below and redraw from there, so a pick drops straight in.

## The three clips (only these this round)

Every option has `walk` (8 frames, a loop), `attack` (his blow) and `special` (his signature move, below). Add `idle`
only if it costs nothing (a copy of the walk's first pose is fine).

## The four

**Greenwood: the Troll Warlord** (the Barrowfields). Start from `src/render/pix/fig-troll.js` (BOX 136 x 112). About
1.25x the troll's height. His blow: a two-handed club smash. `special` = the GROUND SLAM: lifts his weapon high, brings it
down on the road, a dust ring and a few flying clods (the fx layer), the road shakes. (In the game he also throws boulders
at halls and roars to call trolls: not drawn this round.)
- **A, the barrow king** (Opus): the troll grown huge, a crown hammered from barrow-gold on his brow, grave-goods hung on
  him (a torc, a bronze shield-boss as a belt plate), his club a toppled standing stone lashed to a haft.
- **B, goblin-forged** (Opus): crude riveted iron plate the goblins beat out for him (pauldrons, a horned pot helm, a
  belly plate), war paint, a chained boulder flail as his weapon (the slam swings it overhead and lands it).
- **C, the old mossback** (Fable): an ancient troll, moss and lichen on his shoulders and back, a stag-antler crest, long
  tusks, old scars, an uprooted young oak (roots and all) for a club.

**Iron: the Gryphon Marshal** (Kestrel Head). Start from `src/render/pix/fig-gryphon.js` (the owner's approved gryphon:
the wings, the bounce beat, the golden-eagle head, the held flying legs; keep its BOX 126 x 86 and its size: the owner
turned down a bigger gryphon, "keep those riders down to the same size as the normal troops"). Change the barding, the
colours, the rider, his gear: never the beat or the size. Keep its `loose` variant (the riderless gryphon) working.
`attack` = his lance or sword blow from the saddle. `special` = the DIVE: the gryphon folds and stoops steeply down, a
strike at the bottom, and climbs out (the game uses it to stun a hall).
- **A, the Marshal's colours** (Opus): the gryphon in full steel barding with an oxblood caparison edged in brass, the
  knight in a plumed great helm with a long lance flying the Marshal's swallowtail pennant.
- **B, the white gryphon** (Opus): a pale silver-white gryphon of a rarer breed, lighter scale barding, the knight in a
  winged helm with a war-horn on a baldric and a sword (he calls the gryphon riders with that horn in the game).
- **C, the black gryphon** (Fable): dark plumage, a gilded beak-guard and brow plate, the knight in blackened steel with a
  tall standard (the Marshal's banner) fixed behind the saddle.

**Hollowfen: the Head Necromancer** (Wightwood). Start from `src/render/pix/fig-necro.js` (APPROVED by the owner: "look
great"; keep its identity: the hood, the staff, the witch-fire green). About 1.2x the necromancer's height. `attack` = the
DRAIN: a beam of green life drawn out of a soldier (to his left, off-frame) into his hand, the light pulsing toward him
(fx layer). `special` = the MASS RAISING: arms and staff raised, a big ring of witch-fire on the ground, the glow at its
height.
- **A, the high necromancer** (Opus): the necromancer made grander: taller, a pointed hood with a tarnished gold circlet
  over it, robes trimmed in old gold, a skull-topped staff, a grimoire floating at his side.
- **B, the bone priest** (Opus): a mantle of ribs and finger bones over the robe, a bone mask over the face, a hanging
  lantern of green soul-fire on his staff.
- **C, the elder** (Fable): gaunt and old, a long white beard out of the hood, bare bony forearms, a staff of fen
  driftwood bound with chains, a crow on his shoulder.

**Rimewater: the Shield-maiden on her white bear** (Glacier Foot). Start from `src/render/pix/fig-wolfrider.js` (a rider
on a beast, the beast kit `beast.js`) and look at `fig-mammoth.js` (the Jarl on his mammoth) and `fig-berserker.js` /
`fig-thrall.js` (the Rime look the owner picked: C, bold). The bear: a great white bear, clearly bigger than a wolf,
far smaller than the mammoth (about 1.6x the wolf). The rider at a soldier's size (the owner's rule for every rider).
Give it a `loose` variant (the riderless bear). `attack` = her sword or spear blow while the bear rears or swipes.
`special` = the FROST SONG: she lifts her head and sings, frost breath and a cold shimmer round her (fx layer).
- **A, the clan's shield-maiden** (Opus): braided hair, a round painted shield and sword, the bear in a fur-and-iron
  harness with a war-saddle.
- **B, the bear-sister** (Opus): she wears a bear-pelt cloak, spear and shield, the bear bare of armour with rune paint
  and bone charms in its fur.
- **C, the frost-singer** (Fable): a winged helm, a frost-blue cloak, a shield rimed with ice, the bear in mail barding
  with an icicle fringe.

## Files (each artist owns ONE)

`concept/lt-troll-{a,b,c}.js`, `concept/lt-gryphon-{a,b,c}.js`, `concept/lt-necro-{a,b,c}.js`,
`concept/lt-maiden-{a,b,c}.js`. Edit nothing else. Scratch in `scratchpad/lt-<figure>-<x>/`.

## How to look

`node scripts/lieut-render.mjs mod=concept/lt-<figure>-<x>.js tag=<figure>_<x> clips=walk,attack,special zoom=4`
(add `loose:walk:loose` for the gryphon and bear). It writes the page's strips `.shots/lt_<tag>_<clip>.png` and a sheet
`.shots/lt_<tag>_sheet.png` (`frames=0,2,4` to keep it small: crop your looks, images are costly). TODAY's chiefs and
starting figures are already rendered as `lt_troll_today`, `lt_gryphon_today`, `lt_necro_today`, `lt_maiden_today` (the
Jarl on his mammoth). Judge at zoom 1 as well (the board draws 0.5 board px an art px).

## Budget

About 50 tool calls. Running short: leave the file working (`node --check` clean, all three clips render) and report.

## Before you report

- Every frame of all three clips (and `loose`) rendered and looked at, zoomed AND at 1x.
- Name every weak spot plainly as WEAK (a joint, a clip that reads poorly, a size), never shrug one off. What you did not
  check: NOT CHECKED.
- Report: the file, BOX, each clip's frames and ms, how it echoes the chief, what is weak, the sheet path.

## Fix pass (2026-12-12, the advisor's recipes)

Each artist copies their option to `concept/lt-<figure>-<x>-fix.js` (keep the original untouched: the page shows both),
applies ONLY the fixes below for their option, and renders it as `tag=<figure>_<x>fix` (same clips as before). About 15
tool calls. The advisor judged from contact sheets: pose numbers are starting values, tune by eye. Never change the
gryphon's beat or size; the maiden's rider stays soldier size.

**Shared, all three trolls:** at the top of the slam the hunch is gone (vertical spine, arm a straight pole: a lanky man,
not a troll). Keep a forward lean and a bent elbow overhead.

- **troll A:** (1) overhead hold: forward lean about 0.25-0.3 rad, elbow bent (fore about 0.5 rad off the upper arm), the
  stone hanging behind and over the head; cut the six hold frames to two or three and give the time to the fall. (2) the
  stone at ONE size throughout, about 1.3x the head's width, a lit top plane and one dark lashing band (not a grey block).
- **troll B:** (1) flail head about 1.5x (near head size); the chain sags when cocked (2-3 links dropping 4-5 px below the
  straight line, the ball lagging the handle by about 0.4 rad). (2) attack frame 3: move the arc's centre up and back
  6-8 px so the ball passes over the horns, not across the face. If budget allows: the iron reads blue-violet; warm it
  toward gunmetal about `#5a5e66` with a brighter rim on the pauldron's top edge.
- **troll C:** (1) the oak reads as a broom: trunk 5-6 px thick at the root end, root ball about 1.4x with 3-4 distinct
  roots and a lighter cut-wood face. (2) wind-up and overhead: bend the near elbow (fore about 0.6 rad), the far hand on
  the trunk (carry the SLAM key's `grip2: 1` into the wind-up keys).
- **gryphon A:** (1) it is nearly indistinguishable from today's gryphon knight: a steel chanfron on the gryphon's head
  and a peytral on its chest (in front of the wing), `STEELB` with a brass edge; drop the oxblood caparison 3-4 px lower
  with a brass hem so it shows under the wing; the pennant a SOLID oxblood swallowtail with one brass device, not stripes.
  (2) helm: a 1-px `STEELB` highlight along the crown and a brass brow band.
- **gryphon B:** (1) the dive does not read as a dive: the stoop key's `pitch` must reach about 0.7 rad and hold for at
  least 3 frames with `fold` 2 (option C's stoop frame is the target). (2) white on white: the near wing one step cooler
  and darker (coverts blue-grey about `#b8c0cc`, white primaries only), lined against the body; that also lifts the sword.
- **gryphon C:** (1) crest and flag merge: make the helm crest brass or black (the banner owns the red), or drop it.
  (2) darken the plumage's mid and shadow tones about 15%, a cold blue-grey highlight on the wing's top edge only.
- **necro A:** (1) raising pose: free hand clearly above the hood (6-8 px over the tip), staff thrust up 8-10 px, lean back
  about 0.1 rad at the peak; the grimoire flies open and rises to shoulder height in the same frames. (2) the grimoire
  reads as a crate: float it in front of him or above his free hand, tilted, pages a pale cream V with a green glow,
  2 px larger; if it won't read in budget, hide it on the walk and show it only in the casts.
- **necro B:** (1) raising pose as A's, the lantern swinging above his head. (2) the rib mantle reads as a skeleton's
  torso (a Risen, not a priest wearing bones): a shoulder-and-chest yoke of 3 rows stopping above the waist, robe visible
  between and below; spell light on the mask cut to about half so it stays bone-coloured.
- **necro C:** (1) eyes violet like the approved necromancer's; the staff's mint wash on the face halved. (2) drain
  clutter: the staff upright in the far hand behind the body, only the near hand in the beam; the crow lifts off in the
  drain as it does in the special.
- **maiden A:** (1) she looks to ride a big dog: grow the bear about 8% toward 1.6x the wolf, the rider unchanged (if that
  is over budget, raise the shoulder hump and deepen the chest 3-4 px). (2) the shield: a dark teal field, a cream device,
  a bright iron boss, a 1-px dark line where it sits over her chest.
- **maiden B:** (1) the rune paint shows only in the song: saturated woad blue about `#3a6a9c`, 2-px lines on shoulder and
  haunch in EVERY clip (the song's glow brightens them). (2) the bear head reads dog-like: shorter deeper muzzle, small
  round ears set wide, a thicker neck with no step to the head; forelegs 2 px thicker at the shoulder.
- **maiden C:** (1) the far-hand sword goes behind the bear's neck and head (z); the shield stays on the near side over
  the rider only. (2) the song: 2-px motes and 2-3 short breath puffs like A's. If budget allows: she is pale on a pale
  bear; deepen the cloak one step (about `#5a8ab8`).

## Status (2026-12-12)

All twelve options and their fixed copies are drawn and published as the private Artifact "Crownguard Lieutenant
Concepts" (https://claude.ai/artifact/Dro6a6dKYBYbZtp24pjhhf): a tab per figure, TODAY first, then A, A fixed, B, B fixed,
C, C fixed. Awaiting the owner's picks. Open for the owner: the drain beam comes from IN FRONT of the necromancer (where
soldiers block him); gryphon A fixed's lance shaft went plain wood; the necromancers' spell light is teal (the brief's
witch-fire green), not today's violet.

## Round 2 (2026-12-12, the owner's picks)

The owner, on the round 1 page:
- Troll: "I like b for the troll. But he needs some attention to detail on the horns on his helmet and his legs were
  coming out of his skirt." Start from **B fixed** (`concept/lt-troll-b-fix.js`).
- Gryphon: "I like the design of A the best, but do it in the white gryphon. But keep all the banners and flags and
  stuff I really like that helmet!" A's design (A fixed: chanfron, peytral, caparison, the solid oxblood pennant, the
  lance) on B's silver-white gryphon. Which helmet he means is not certain, so two versions: **1** keeps A's plumed
  great helm, **2** wears B's winged helm.
- Necromancer: "Bone priest is sick." Approved (option B; plain or fixed to confirm). No work this round.
- Shield-maiden: "C but the joints on the bear are all messed up so that would need a fix first." Start from
  **C fixed** (`concept/lt-maiden-c-fix.js`): fix every joint of the bear (shoulders, elbows, hips, knees, paws, neck to
  head) in every clip and in `loose`: one welded body (style guide, "The joint kit"), no gaps, no limb drawn over
  the body where it should tuck in, no bent-backward knees.

Files (each artist ONE): `concept/lt-troll-r2.js`, `concept/lt-gryphon-r2-1.js`, `concept/lt-gryphon-r2-2.js`,
`concept/lt-maiden-r2.js`. Render tags `troll_r2`, `gryphon_r21`, `gryphon_r22`, `maiden_r2` (same clips as round 1).
About 25 tool calls each. Same "Before you report" as round 1.

**Troll detail:** the horns are dragon horns on a pot helm: give them a real shape (a curve that tapers to a dark tip,
two or three growth rings, a lit edge, a socket where they meet the helm) and check them in every frame at zoom and
1x. The legs must come OUT FROM UNDER the dragon-scale kilt: the kilt is drawn over the thighs (z above them) in every
frame, its hem hangs over the knees' tops, and no thigh pixel shows over the kilt.
**Gryphon:** keep A fixed's rider, barding, caparison, pennant and lance exactly; take B's gryphon colours (silver-white
plumage, the cooler blue-grey near wing from B fixed so it stands off the body), B's beak and talon colours. Keep the
dive from B fixed (pitch 0.78 held 3 frames). Size and beat unchanged.
