# Iron overhaul concepts, round 2, panel 3: PLACES (2026-11-28)

Painter `concept/ovi2-places.js` (a copy of `ovi1-places.js` plus the round-2 block at the end), lab `ovi2-places.html`
(same query parameters as round 1; shots `.shots/ovi2_places_*`, loops `.shots/ovi2_anim_places_*`). Not in the game.

## What changed from round 1 (the owner's picks)

- **Camp = B's camp** (mud, cookfires, wagon, clothesline, forge and smith) with:
  - the tents redrawn: a real ridge tent (front gable, the roof running back up the page, a darker back edge, small
    colour-matched patches, pegs and guys), no rows;
  - the commander's pavilion at the right in oxblood and cream with gold trim (as A's), flag on the apex;
  - **A's drill group**: two ranks of three soldiers in unison (the garrison's attack clip, one swing a loop) and an officer
    facing them on a small flagged parade ground, a standard beside it.
- **Stockade** (`camp` C): kept as the variant, unchanged.
- **Beacon = C** (`hillsN` C): the timber tower on its tor inside the palisade, unchanged.
- **Quarry B and C**: a new crane `crane2(t)`: A-frame legs lashed at the crossbar, a jib with a pulley wheel at its tip,
  rope to a hook and a dressed block that rises and lowers over the loop, a backstay to a stake, and a winch with a turning
  crank. Workers: two stonecutters hammering at the faces (the smith's hammer clip), the winch operator, an overseer.
  B keeps the inn (stone, slate); C keeps the timber gate towers and palisade.
- Inn and fort: not asked, kept.

## Loops (24 frames, 2x crop, 10 fps)

`camp_B_drill` (drill swing, forge, cookfire, smoke, pennants, laundry), `beacon_C_golden`, `quarry_B_crane`,
`quarry_C_crane` (block lifts and lowers, crank turns, cutters hammer). One lift-and-lower per loop; periodic by construction.

## Cost

Unchanged from round 1 apart from `crane2`: 24 baked frames per crane variant (~70 x 60 art px each, a few ms each at
first sight); in the game it would be 8-12 frames. Figures come through the existing pix bake.

## Weak spots

Cranes are drawn beside the face, not against it; rope sags are straight lines; the drill is the attack clip, not a
proper drill routine; the pit is still a flat pale patch; no storm or sunrise shots.
