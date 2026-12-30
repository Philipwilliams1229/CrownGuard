I looked at all 21 shots. No code was run, so every fix number is geometry worked out from the source, not rendered. Lines are in `concept/castle-city-g2.js`; units are board units. Enlarged crops: `/tmp/claude-0/s/550394989274/scratchpad/crit2/oak.png` and `walk.png`.

**The plan comes in three versions:**
- gw1
- gw2, foxmere, gw3 (oak north of the gate)
- gullwick, millrace, bramblewick (oak south of the gate)

## Ranked by how much a player notices

**1. The log wall runs through every tower (all 7).** A spiky "rope" crosses each round deck and yard floor.
- **Cause:** runs go centre to centre (`run` 274, loop 281). Log tips reach z 32–35 (276); tower floors are at z 27–30 (285–286).
- **Fix:** cut the logs, lashings and stone foot at each tower's edge: deck 14, yard 17, watch 10 along the run. The walk may go on underneath.

**2. No guard can enter a tower.** The walk's top is z 21.9 (275). Tower floors are z 26.8–29.8 (deck), 28.6 (yard) and 27–32 (watch). Every parapet is closed and there are no doors.
- **One level, z 22, everywhere:** deck `h` = 20.2, yard `h` = 20.4.
- **Deck:** leave out ring pickets within ±22° of where each walk arrives.
- **Yard:** leave a 9-wide gap in the front picket (`picket(g,-20,13,20,13…)`) at the walk.
- **Watch:** `h` ≥ 34, with a dark door 5 × 8 at v 22 on the south face, over the walk (u ≈ +4). Move the window (v 18) away from it.
- Crew spots move, so rebuild with `build-city.mjs`.

**3. The tree house swallows its tree (6 of 7; gw1 is cropped).** Boughs seem to grow out of the roof, over a black-green cave.
- **Cause:** the floor (Z 46 = 34 up the screen) sits at the crotch, where the boughs start (31 up, line 105). The house (319) stands in front of it. The dark puffs at line 101 fill the gap.
- **Fix:** the redesign below.

**4. The rope bridge.**
- **South-oak boards:** `near` (289) picks the tower at 348 for an oak at 306. The bridge runs diagonally on top of the wall walk, so you see two parallel ladders. This is the worst walkway tangle.
- **gw2 / foxmere / gw3:** a cottage stands right under it.
- **All:** the tower end meets blank boards under the eaves (323: `B` = bx + 13, z = the cabin's base).
- **Fix:** below.

**5. North–south walks read as ladders.** `along: 0` (275) lays planks across every 2.5 with dark gaps, like rungs. The logs, seen end-on, become a braid.
- **For runs with rot > 70:** use `along: 1` (long boards) plus one thin cross batten every 14.
- **Logs there:** spacing 5 instead of 3.3, radius 2.4, height jitter 1. They then read as separate stakes.

**6. The canopy hides the wall (far boards).** The crown's left edge is x ≈ 770, and the run 384→338→296 kinks in to x 778 behind it. The wall vanishes, then restarts as a stub.
- **Fix:** kink `[778,-338]` → `[757,-338]`, plus the narrower crown below.

**7. The lookout nest floats.** It is a brown disc with a flag, stuck on the street or on the moot hall's roof (gullwick, millrace, bramblewick).
- **Cause:** z 141 (321) is just above the crown's top, and its post is hidden by leaves.
- **Fix:** delete it. Put the pennant on the house's ridge.

**8. The street is blocked.** `street()` (226) ignores the great places:

| Thing | Where it stands | Fix |
|---|---|---|
| Watch Oak | trunk and roots on the lane | bow the lane, below |
| Moot hall | lane runs under the hall | between hY+22 and hY+70, ease the lane to x ≈ 779 so it ends at the porch steps (≈ 777, hY+34) |
| Orchard and skeps (338) | trees at aX−15, skeps at aX−13, on a lane at 796–800 | aX = 824, skeps at aX |
| South garden `[806,84]` | across the lane (804), with walk stilts in its beds | `[790,128]`, width 20 |
| North garden `[798,-258]` | bites the lane's west half | `[790,-258]` |

**9. Houses cover tower decks and walks.** A thatch roof hides the east third of a yard deck (gw1 a, gw2 c, gullwick c, gw3 b).
- **Cause:** the test at 348 measures only footprint to wall line. It knows nothing of the 41-wide yard or of roof height.
- **Fix:** before 347, `keep(p[0]+16, p[1]+20, 22)` for yards and `keep(p[0]+12, p[1]+16, 14)` for decks and watches.
- `CROWNS` is never tested for houses either (cottages half under the oak). Refuse a house if |x−oX| < 40 and y lies from oY−95 to oY−20.

**10. The walk's ends at the gate.**
- **North:** the walk (z 22) ends in a stub that seems to land on the gate deck (z 86), a 64-unit lie. Drop the kink `[781,-84]` and run straight from the deck tower to `[757,-57]`, so the end hides behind the hoarding. Move that tower from −128 to −150: the two drums overlap now.
- **South:** the walk dies in a cottage roof. Add `keep(828,60,18)` and a 5 × 8 door at z 22 in the south gate tower.

**Not faults:** the stilts do reach the ground, and the mid-run corners join.

## The Watch Oak, rebuilt

**Principle:** the bole must be seen below AND above the floor. The house stands beside the bole, never before the crotch.

```
SECTION from the south (z = above the ground, bole centre x=0)
z 145    ___crown, x -34..+45___
       (   lit clumps, no cave   )
z 80   (__   \   |   /   ________)  leaves start
z 62          \  |  /        crotch, in clear view
z 57           | B |   /\    ridge + pennant
z 48           | O |  /__\   roof 18 x 14
z 36  =bridge==| L |=|door|= floor, 1.8 thick
z 28      \____| E |____/    4 struts to the bole
        H      |   |
z 0  ___H_____/_____\___     roots -16..+28
     x -13     -9 +9
```

```
PLAN (north up)
            back half behind the bole
        .---------------.
  bridge|     (BOLE)     |
  ======|      r 9  [HOUSE]    door faces south
        '.   deck r 20  .'
          'H-----------'
           ladder
```

- **Place:** oX = 810, close beside a tower's y:
  - gw1: `[810,182]` (tower 188). Move the croft at `[783,206]` to about `[776,216]` and its garden with it.
  - Far boards: `[810,-292]` (tower −296).
  - South, no river: `[810,342]` (tower 348). The orchard goes to y 416.
  - South, river: `[810,322]` (tower 316). No board uses it today.
- **Floor:** Z 46 → 36, `ngon` centred (+3, +1), radius 20 instead of 23. One plain rope rail. No "bowl".
- **House:** 14 × 11 × 12 at (+17, +4), turned 0–6°. Roof 18 × 14 × 9, so its right edge is x ≈ 836, just inside the view. Door u −3, window u +3.
- **Bole and boughs (`giant()`, 2 px a unit):** raise the crotch from 62 to 92 px up. The bole runs straight from 0 to 92 px. Fan three big boughs, not six, from there.
- **Crown:** shift every R1 and R2 puff up 20 px, clip the left at −68 px, and drop R2 clumps lower than 125 px. Line 101: `dk` 2.4–3.2 → 1.2–1.6 and none below 120 px, so the grass shows between house and leaves. The crown keeps its size and colour.
- **Roots:** left ones cut from −56 to −32 px.
- **Way up:** delete the 15-tread spiral (320). Its back half is hidden behind the flat trunk picture, leaving two loose shelves. Instead one ladder, 5 wide, foot at (−13, +26, z 0), head at (−13, +19, z 37), a rung every 3, and a 6-wide gap in the rail above it.
- **Lane:** in `street(y)` subtract `21·exp(−((y−oY)/24)²)`, giving x ≈ 780 beside the oak. It passes under the bridge and past the ladder's foot, between the walk (≈ 763) and the roots (794).
- **Bridge:** level at about z 43 above the board (7 bank + 36). On the tower's east side, an open landing 8 × 9 at that height on two struts, from tower x +9 to +19, so it clears the 16.5 eaves, with a door behind it. Set the tower's `tall` so its cabin floor is at 43. The bridge runs from the landing to the deck's west edge (x 793), about 20 long, sag 2. Reserve a clear strip for houses: `keep(780, oY, 16)` and `keep(780, oY+16, 14)`.

**Do first:** 1, 2 and 5 are changes to `run()` and `TOWER` and clean every board. Then the oak with its bridge and lane (3, 4, 6–8). Then the keep-outs (9, 10). Two things to check in the first render: the gw1 crofts against the bowed lane, and the south oak's crown top against the moot hall's eaves.