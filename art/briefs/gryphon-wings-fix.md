# Gryphon wings: Fable's fix for the thin mid-beat wing (2026-11-29)

All three options share one weak spot: around the level moments of the beat the near wing reads as a thin
strip or a closed stub. The advisor's diagnosis (read the code, untested):

**Cause:** `shape()` blends key POINTS with a spline. A raised wing and a lowered wing are near mirror images,
so their midpoint is a collapsed wing: chord near zero, wrist on the shoulder. Walk frames 3 and 5 sit on those
midpoints (wp 1.5, 2.5). It is not a depth or tone problem. Fix: give the level moments DRAWN keys.

The owner's rule: the page shows the weak version AND the fix side by side. So: copy your option to
`concept/gryphon-wings-<x>-fix.js` (keep the original untouched), apply the recipe there, render with
`tag=<x>fix`. Budget about 20 tool calls.

## A (`gryphon-wings-a.js`)
- Make `KEYS` six entries and remap in `shape()`: knots wp `[0,1,1.5,2,2.5,3,4]` -> key index
  `[0,1,2,3,4,5,6]`, mod 6. Attack `wp` values stay valid.
- New key at 1.5, downstroke level, wing toward the viewer (short span, full chord, pre-scale units):
  `E [0,-1], W [3.5,1.5], T [[9.5,4.5],[7,8.5],[3,10.5],[-1,11],[-4.5,10]], B [-12,1]`.
- New key at 2.5, upstroke level, a folded "M" draped on the flank:
  `E [-3,-4], W [-1.5,1], T [[-5,9],[-7.5,8],[-9.5,6.5],[-11,4.5],[-12,2]], B [-12,1]`.
- Guard in `wing()` after `T`: if the mean distance from the tips to the E-W line is under `10*sc`, scale
  `T` about `W` up to it.

## B (`gryphon-wings-b.js`)
- Key 1 is already a level pose: add only the 2.5 key above (five keys, same remap) and the chord guard.
- Walk 2: shift key 1 back and down about 3 px (`W [2,-2]`) so the fan clears the lance arm.
- Stop the lames at the wrist on the folded key.

## C (`gryphon-wings-c.js`)
- `AK` has the same collapse between keys 2 and 3: add a fifth key at 2.5: `E [-6,-2], W [-2,3]`;
  `HK` becomes `[-100,-62,48,120,190]`; extend `WY` to index five keys.
- `sg` passes through 0 near 2.75 (attack 10): make it snap as it does at 1.5:
  `SX [...,2.5,2.75,2.7501,3,4]`, `SY [...,-0.8,-0.6,0.6,0.6,0.9]`.
- Use `sign(sg)*max(|sg|,0.6)` in the fan term `(10 - 95*f)*sg`.

## Game size (all three)
Commit to three bands on purpose, with wider value gaps: pale lead and lesser coverts (about `#b89868`), mid
coverts, dark flight feathers; one 2-px pale wing-bar along the greater-covert tips; drop the 1-px lines
between secondaries and keep the scalloped trailing edge.

## Watch for
- the 1.5 key's fan covering the knight's leg or the eagle's head;
- the far wing needing the same keys at 0.9 scale;
- pops at C's `sg` snap: check walk 5-6 and attack 9-11 at 1x.
These are starting numbers, not law: adjust until every walk and attack frame shows a real wing. Keep the
seated-legs fix. Report what changed, before/after for the weak frames, and any WEAK left.
