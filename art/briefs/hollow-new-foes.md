# Two new Hollowfen foes: the Bonesetter and the Keening Widow (2026-12-22)

From the Hollowfen's balance pass (`art/briefs/balance-hollow.md`). **Both are IN THE GAME since 2026-12-23** (owner: "love your picks for the bonesetter and the widow.
Lets get them in the game and test again. Then well see if it needs to bite more"): see "In the game" at the end, which corrects the numbers below where they differ. Pending the owner's play.

## What the roster lacks
The Court has chaff, runners, bows, ghosts, a burster, plate, a caller and a splitter. It has nobody who:
1. **makes the flood itself worth more** before the Blood Moon rises. The Risen getting back up is the army's own trick, and for the first
   half of nearly every level (and the whole of the Grave Road) it does not happen;
2. **breaks your line without killing it.** Every knight holds his foe until one of them dies, so a held road stays held;
3. **uses the water.** Ten of the fifteen boards have some, and the drowned kingdom walks in by the road;
4. **is a wall you can open.** The Grave Amalgam spills ghouls when cut down, but nothing has to be cut down at the right PLACE.

Four answers, the first two designed in full below:
| Foe | In a line |
|---|---|
| **The Bonesetter** (gap 1) | Risen felled by steel near him get up again, moon or no moon. |
| **The Keening Widow** (gap 2) | Her wail makes your soldiers let go of whoever they hold. |
| The Drowned (gap 3) | A band of Risen that wades out of the water part way down the road, on boards with a river, a mere or a shore; the ripples show where, two seconds ahead. |
| The Pallbearers (gap 4) | Four bearers with a stone coffin: kill them early and it lies shut where it fell; let them reach your line and a Barrow Wight steps out. |

## The Bonesetter: the moon in a basket
- **How he fights:** a slow old servant who walks INSIDE a flood. A Risen felled by a PHYSICAL blow within 85 of him pulls itself together once, 2 s
  later, at half health: exactly what the Blood Moon does (same rule, same look), at any hour. Magic, fire and holy blows still put it down for good, and no
  body gets up twice. When he falls, bones already lying down stay down.
- **Under the Blood Moon** the Risen get up anyway, so there he sets better: those near him rise at 90% of their health instead of 50%.
- **Numbers to start from:** hp 260, speed 62 (at his company's pace, `packRange` 110), magic resistance 0.3, NO shield (a player must be able to reach him), a
  blow of 12 a second, bounty 24, 2 lives. At most one a wave until the Cairnfields, two after.
- **How he marches:** `90 skeleton + 1 bonesetter`. Never with a Gravecaller in the same column before the last three levels: one doubles the flood, the other
  doubles it again.
- **The answer:** magic and fire on the flood (which the chapter already asks for), or reach him: "Strong" on an Archer hall or a Ballista, the Covert's Healers order (he
  should count as a healer), a hero sent past the front. He is what teaches a steel-only player, gently and early, what the moon will do later.
- **Where:** Saltgrave (2) or the Causeway (3), in the first half of the level, so he is met before the moon rises.
- **Look:** hunched under a wicker basket heaped with skulls and long bones (his whole outline), a curved needle with a thread of teal light, apron of the army's
  deep green, purple hood. Bright purple or faded: by the owner's rule he is "more alive", so bright, but look 1 came out brighter than the Gravecaller.
- **Clips:** walk in three views, a jab with the needle, `mend` (he stoops and draws the thread). The thread to the rising bones is the game's effect.

## The Keening Widow: the line lets go
- **How she fights:** every 9 s, when one of your soldiers is within 95 of her, she stops and wails for 0.9 s (always seen coming: she throws her head back, a ring
  of pale teal runs along the ground). Every soldier inside 95 then **lets go of the foe he holds and backs away from her for 1.6 s**, not striking and not holding. No harm is
  done. The foes he held walk on.
- **Not cowed:** heroes keep their feet but lose hold for 0.6 s; the Paladin tree stands fast (holy men); the Grand Champion stands fast. Halls are untouched.
- **Numbers to start from:** hp 240, speed 74, magic resistance 0.2, no shield, no armour, a claw of 14 a second, bounty 26, 2 lives. A stun, or her death, breaks off the wail.
- **How she marches:** inside something your men are holding, with something fast behind: `70 skeleton + 1 widow > 40 ghoul`. The line lets go just as the ghouls come up.
  With Crypt Wardens she is worst: the lid walks through.
- **The answer:** kill her on the way (anything hurts her, she is soft for a special), stun her, Paladins at the front, a second line of men further back, or halls that do not
  lean on the line.
- **Where:** Abbeymere (7) or Drownholm (9). One a wave, two on the last two levels, at least 6 s apart so two wails never chain.
- **Look:** tall, thin, ash-white hair to the waist, a green gown under purple rags, the open screaming mouth. Look 2 (the veil spread like wings) makes the bigger outline.
- **Clips:** walk in three views, a claw, `wail` (head back, arms out, held). The ring is the game's effect.

## The engine work
- **Bonesetter:** one test in `dealDamage` (`e.reassemble && ... && (g.moonUp || setterNear(g, e))`), the risen's share from the setter while the moon is up, a list of living
  setters built once a tick (never a scan a kill: 200 Risen die in a wave). `coverClass`: Healers. The Field Guide's row. About half a day with the look.
- **Widow:** a cast clock like the magister's, and a new soldier state `cowed` (`u.cowUntil`): `runMelee` releases the hold (`releaseHeld`, engine/rime.js, already does this for a
  frozen hall's men), steps the man back along the road and skips him until it passes; `runRangedBand` skips his shot. Militia, retinue, castle guards alike; blades and skiffs
  untouched. About a day with the look and the sound.
- Free Play and the Endless March: not in the Hollow's roster until the owner says so.

## First looks drawn (2026-12-22)
`art/hordes/hollow/new-foes/{bonesetter,widow}-{1,2}.png` (+ `-front`, `-back`), ids in `art/hordes/hollow/ids-new-foes.json`: 24 generations, no re-rolls, about 177 left on the
account (other sessions were drawing too). `create_character_pro_flash`, 56 canvas, the finished Gravecaller as the style picture. The session's picks: **bonesetter 2** (the yoke hung with
skulls, the needle's teal thread) and **widow 2** (the veil like wings): both sit in the army's colours. Weak: bonesetter 1's purple is brighter than anything in the army and his face small;
bonesetter 2's thread hangs loose from the needle and would need to be the game's effect when he moves; widow 1's eyes run into one teal patch across her face.

## In the game (2026-12-23)
Look 2 of each (12 generations, 84 left): `frames/{bonesetter,widow}/` + `manifest.json`, `game/*.json`, `src/render/pix/newfoes/hl_{bonesetter,widow}.js`. pixminimax, 12 frames: two clean steps a loop. Two clips were
redone: her walk away grew a face on the back of the hood (ask for "the back view of a figure entirely covered by a veil", never name the woman), and "jab with the needle" gave him a second blade and a painted slash (ask for "as if hooking
a fish"). Her claw's painted swoosh is erased by `scripts/fix-widow-arc.py`. They have no old figure: with "New heroes" off they keep these.
- **Rules:** `src/engine/court.js` (header). Lab `court-lab.html?who=widow|bonesetter|walk`. `written: true`: not in Free Play or the Endless March (its waves hash the same before and after).
- **The Widow changed from the design:** hp 240 -> 620, bounty 26 -> 30, `packRange` 110, `paceK` 0.93. At 74 she outwalked the wardens she was to hide among and died alone a third of the way down the road, almost never screaming. She starts with a soldier
  within 0.7 of her reach, so the ring takes in more than the first man, and a man cowed once is safe for 3 s after. Osric and his templars stand fast too.
- **The Bonesetter is as designed.** He stitches at most once in 5 s, walking on as he does it since 2026-12-23 (owner: casters who don't stop keep walking; he halted 1.2 s before); the rule works whether he is stitching or not. The Bonesetter counts as a Healer to the Covert, the Widow as Support.
- **Where:** Bonesetter from Saltgrave wave 8, two or three waves a level; Widow from Drownholm wave 9, three to five waves a level.
- **What they do, a wave, in the ordinary players' hands:** 31 bones set by each Bonesetter; 148 screams from 276 Widows, about three men turned loose a scream.

**The Keening Widow crisper** (2026-12-24, "One finish for every foe"): `python3 scripts/crisp-foe.py widow` (approved frames kept in
`frames/widow/orig-soft/`). Cloth is smoothed ALONG its folds and sharpened ACROSS them (`fold`); plain smoothing wiped the veil's folds out.

**The Bonesetter's flame eyes** (owner, 2026-12-24: "give him the blue flame smoke eyes like what we did for the berserker on rimewater. A little
less thick"): `python3 art/hordes/hollow/scripts/bonesetter-eyes.py`, every clip and view, drawn on the frames (the plain ones are kept in
`frames/bonesetter/orig/no-smoke/`), anchors fixed from the plain frames. One pixel thick. Both strands wave the SAME way: mirrored they read as horns.

**The Widow always stops to scream** (owner, 2026-12-24: "let's always make her stop to scream"): no walking wail, ever. `haltUntil` (court.js) holds her
for the whole 1.4 s clip, the wail landing on its frame 8. `wail_front` and `wail_back` are in (arms thrown HIGH: she walks with her hands out and
her mouth open, so a low fling did not read); PixelLab left the veil flat from behind, its folds are painted by `art/hordes/hollow/scripts/widow-wail-back.py`.
Look: `court-lab.html?who=wail&crop=90,80&snaps=0,0.3,0.5,0.7,1.1,1.6,2.1`. A Widow in a soldier's grip still screams side-on, as every held foe.
