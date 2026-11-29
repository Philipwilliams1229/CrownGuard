# Iron round 5, castle ruins: Fable's fix for pieces that read as cardboard (2026-11-29)

`watchtower` / `wallStub` in `concept/ovi5-places.js` were a front elevation with a pale flap glued on (east face
in `V.rubble`, planked, its top not meeting the front's), no tops, no wall thickness. Rebuild both as solid
masonry boxes in ONE stone, three values. References: `src/render/overhaul/decor-kit.js` `oldTower` / `dryWall`;
STYLE-GUIDE "Three values".

1. Top `I.ashL`, front `I.ash`, east `I.ashD` (`EAST_DROP` one step below the front; cool and darker at golden).
   1-px lit line down the front's west corner, 1-px dark line at the front / east corner.
2. Course the east face as stone: course height 4 meeting the front's beds, sloped at the depth angle, staggered
   joints, quoins wrapping the corner; `STONE_VAR` ~1 in 6 a tone off, 1 in 12 a missing socket.
3. Tops and thickness: `WALL_T` 3-4, `DEPTH` 10-12 tower / 6-7 wall. Whole tower: back merlons, darker deck, front
   merlons. Ruined tower: the `oldTower` recipe (inner faces of the back and west walls, lit wall-top rim along the
   break, then the front; the interior shows over the broken front; weeds or a fallen beam inside).
4. Break in STEPS: `STEP_H` 4, runs `STEP_RUN` 4-10; each tread a lit top plane, each riser a toothed half-stone; one
   or two single-stone notches. The tower falls to the east; the east face follows the SAME height function. The
   stub's broken end shows the core (dark rubble fill between two ashlar skins).
5. In the ground: `dryWall`'s foot (bigger darker base course 1 px proud, 2-px dark contact line, `V.turfD`
   hummocks over the foot); tufts only at ends and bites; `SINK` 0-2 px per 6-px run; an earth / nettle patch under
   each ruin.
6. Rubble = fallen squared blocks with lit tops, tilted, half sunk, mossy, `RUBBLE_N` 6-9 on the fall side,
   densest at the wall thinning to ~14 px, two or three inside; never in a line along the front.
7. Ivy from the ground up: `IVY_ROOTS` 2 tower / 1-2 stub; climbing runs of small overlapping clumps (r 1.2-2.2)
   narrowing upward, `V.ivy` with `V.ivyL` upper-left, a dark underside row; hugs the west corner and the break,
   spills over the rim, 1-px stems; never a floating disc, never over a doorway; `IVY_COVER` < 25%; moss on tops,
   treads, plinth; lichen dots on the lit face; ivy darker and bluer than the turf.
8. The whole pieces old (`AGE` 0-1): chipped / missing merlons, streaks under gaps and slits, damp darker bottom
   courses, a few replaced stones, one hairline crack, a small ivy root, a faded frayed banner on a weathered pole,
   at most one small lit slit and no lantern bloom; the whole wall ends in toothed stepped breaks.
9. Size and placement: keep today's sizes (tower ~24 x 40 art px, wall 17 high); vary h 34-46, some stumps 16-22;
   compose one fallen curtain (tower, stub on the same line, gap, stub, one baseline), not a row of equal boxes; a
   variant running up-screen; at most one whole piece a group, one group a strip; leave a standable wall-top on a
   ruined tower's west side (for the wishlist's garrisoned ruins).

Check: squint at 840 wide (light top, mid front, dark east; front and east never one value); golden; the mirrored
east sun.
