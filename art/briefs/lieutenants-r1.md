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
