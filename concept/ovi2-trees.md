# Iron round 2, panel 1: TREES (2026-11-28)
Painter `concept/ovi2-trees.js`, lab `ovi2-trees.html` (copies of the ovi1 files; those are untouched). Scenes
`?mode=scene&scene=1|2&opt=today|M&sun=late|golden&tag=_golden` (1 Warden Moor, 2 Kestrel Pass), the oak close-up `?mode=sheet`,
loops `?mode=anim&name=wind_calm|wind_mild|wind_strong|leaves_M&scene=1&sun=golden`.

## The one mixed set (option M)
Dark spruce and Scots pines (tall, leaning 18-28 art px) hold the wood's mass (today's, 90 / 78 / 66% by depth); the edge row mixes
A's gold larch (airy, trunk showing), B's rust-red rowan, C's ochre aspen and a few oaks, now ORANGE. On the moor: two larch + spruce
groves, an aspen grove, a rowan pair, one oak, three tall leaning pines, two bent thorns. Crimson shrub carpet, granite boulders, darker wood floor as in round 1.
- Oak: three colour steps side by side in `ovi2_trees_oaksteps.png` (0 russet-orange, 1 amber-orange, 2 bright orange-copper), beside rowan, aspen,
  larch and a leaning pine at 3x with a board-size copy. The scenes use step 1. The owner picks (`step` in `OAKS`, one line).
## The trunk-parting bug (wind)
Cause: a sway pose moved the crown masses by round(lean x (height / top)^1.3) but the trunk and boughs stayed put, so at large lean the crown left the
trunk. Fix: trunk, boughs, bark marks and berries of aspen, rowan, Scots pine and thorn take the same offset at their height (`swx`). Conifers and
larch already moved tiers and trunk together. Looked at frames of calm, mild and strong (strong poses in steps of 4): the aspen trunk follows its crown, no parting.
## Wind levels (same crop, golden hour; amplitude x level): calm 0.3 (bias 0.05), mild 0.8 (0.25), strong 1.5 (0.5)
Round 1's strong (C) was x2 with bias 0.6; strong here is a little under it. Poses move in steps of 2 art px; ground fronds lean with the gust.
## Cost / engine: as round 1 (sprites a few hundred ms a board, blits per frame). The sway-by-height rule for trunks would be part of the
game's pose cutting (the trunk band shifts with the same function as the crown's rows).
## Weak spots: poses are re-sculpted in the lab, not cut from a base sprite; shadows do not sway; the needles / leaves vanish on landing;
the shrub carpet still takes the old heather patches' shapes.
