# Two new Iron foes: the Siege Bombardier and the Houndmaster (2026-12-22)

Designs only, from the Iron Marches' balance pass (`balance-iron.md`). Nothing is built, animated or in a wave. Numbers are
starting points: size them by playing (`scripts/player/`), then put them to the owner.

## The gaps in the army
1. **Nothing in the rank and file touches a hall.** Only lightning and the Gryphon Marshal ever stop one, so a kill zone once
   built is never questioned. That is odd for the army with the siege engines.
2. **Nothing cheap is fast.** The Greenwood has wolves, the fen has ghouls. Iron's only quick foot is the cavalier (180 health behind a
   shield): there is no light rush to punish a player whose every hall stands in one knot.
3. **Shields only ever ask one question** ("have you steel?"), and a couple of Bladewheels answer it for the whole chapter.
4. **The column has no pace of its own:** frost and mud slow everyone but the sergeants and rams equally.

Four proposals, one a gap. The first two are designed in full below.
- **Siege Bombardier** (gap 1): stops and lobs a bomb at a hall, which falls silent for a few seconds.
- **Houndmaster** (gap 2): walks in the column with mastiffs on the leash and lets them slip when he meets your line.
- **Pavisier** (gap 3): plants a man-high shield on the road; arrows and bolts from in front stop at it and everyone within 40 behind it is
  covered. Answer: magic, splash, halls behind him. (Close to the Shield-bearer the owner passed over for the Greenwood.)
- **Field Drummer** (gap 4): his column keeps step, so nothing within 95 of him can be slowed; no speed of his own to give. Answer: the Covert, silence, or steel first.

## Siege Bombardier: he shoots at your halls
- **How he fights:** marches with the foot. When a hall that is up and working comes within 125 he stops, sets his feet (0.9 s, the mortar
  tipping up), and lobs one bomb in a high arc (1.1 s in the air, its shadow on the ground, a ring round the hall it is meant for). Where it lands
  that ONE hall is stunned 3 s, exactly as by lightning: its men on the road fight on. He reloads for 9 s and walks while he does. He never aims at
  a hall another bomb is already in the air for, nor one still stunned, so no hall can be held down for good.
- **Numbers:** hp 150, speed 66, armor 0.25, no shield, bounty 16, 2 lives, blow 12 if a knight has him. He never shoots at soldiers.
- **How he marches:** in a ram's lee (`1 ram, 60 levy + 3 bombardier`), so the ram soaks the fire while his bombs fall; or behind sergeants. From war-wave
  14 or so, two to four a wave, never more than five. Alone (two of them) the first time.
- **The answer:** he has no shield, so magic and fire take him at once; the Covert's **Ranged** order; a hero sent past the front; halls spread along
  the road rather than all inside one circle of 125. The brighter play: a cheap hall stood forward as the mark.
- **Where he comes in:** Gallows Cross (9), whose crossroads make everybody build one tight knot. Not in the storm's first strong levels as well: the
  storm already stuns halls on every Iron level from Blackcliff or so, so his count must be tuned WITH the weather on.
- **The engine work: small.** `hurl` in `engine/lieutenants.js` is already this (a hall within `range` stops for `shock` ms). New: he halts to throw, the bomb
  takes time to arrive (queue it like `g.ghastHits`), the "one bomb a hall" rule, `coverClass` -> ranged. A bomb, its arc and shadow in `fx.js`.
- **Look:** a stocky soldier under a kettle hat in a blast apron over crimson, a fat iron hand-mortar hugged across him, bombs on his back. The big round
  muzzle is his outline.
- **Clips later:** walk in three views, `lob` (set, tip, thump, recoil).

**IN THE GAME** (2026-12-24, owner: "Pick this one", bombardier 1; then "Yep" to the recommendation under "His numbers"). `bombardier` in enemies.js is `written` (never in Free Play); the Field
Guide lists him. Two a wave on Iron 9-13 and 15, inside the first foot column, never a level's last wave, never on Coldwater (Iron 14).
- Frames: `art/hordes/iron/frames/bombardier/` (PixelLab's own in `orig/`), made by `art/hordes/iron/scripts/bombardier-install.py` (its header says what was done), clips in
  `game/bombardier.json`. Walk 900 ms; `lob` 13 frames, 1400 ms, the same beats in all three views, the bomb away at frame 8; `attack` the shove. The side walk plays PixelLab's
  one good step twice (it always shortened the near leg's), so the same leg leads each time: hard to see under the apron, but it is so. In the lob the two small sparks of the
  lit fuse and the kick (2 px down over planted boots) are painted by the script; PixelLab's own reach for the next bomb turned him to face us or grew an arm, so he does not reach.
- The flying bomb is PixelLab's too (a 24-px still, tumbled by pixminimax on a padded 40-px canvas so the fuse is never cut).
- Rules: `src/engine/bombard.js` (its header); the bomb, its shadow and the ring: `src/render/bombs.js`; look at it with `bombard-lab.html`.

## Houndmaster: the leash
**PARKED** (owner, 2026-12-24: "Let's park this for now. Idk if I'm gonna use it"). Do not draw or build him or the mastiff; the files stay.
- **How he fights:** he walks in the column with 4 mastiffs, who keep to his side and cannot be singled out from him while leashed (they trot within 14 of him at his
  pace, and are ordinary foes to splash). The leash slips once, the first time either happens: **a soldier of yours comes within 70 of him**, or **he is killed**.
  He blows his horn (0.6 s), and the hounds run: they go round soldiers already holding someone and make for the gate. Loosed or not, he then fights as a plain soldier.
- **Numbers:** Houndmaster hp 160, speed 72, armor 0.2, shield 1, 14 a blow, bounty 14, 2 lives. **War Mastiff** hp 55, speed 78 leashed and 150 loose, no armor, no
  shield, bite 12 every 0.7 s, bounty 3, 1 life, `trapBane` 1.5 (as every four-legged Iron foe).
- **How he marches:** at a column's back or in a ram's lee, so his hounds are let go PAST a line that is already full of levies: `70 levy + 1 magister, 3 houndmaster`.
  The fair warning is the horn and that you can see the dogs coming the whole way.
- **The answer:** kill him early, far up the road, so the hounds run the whole length under your halls; anything splashing or burning (mastiffs carry no
  shield); traps; a hall, the militia or the Gate Guard behind the line. The wrong answer is one great knot of halls round one knot of knights.
- **Where he comes in:** Undercliff (7), where three lanes pass each other and loose hounds are seen by everyone; then sparingly; Crowstair (11) in numbers.
- **The engine work: medium.** `leash: { type, n, at }`: the hounds are real foes tied to an id (as `raisedBy` ties the risen to their necromancer), given his speed
  until loosed; the loosing in update.js beside the death loop; "goes round held fights" is what every unheld foe does already. The wave preview counts the hounds.
- **Look:** see the pictures. Clips later: walk in three views and `loose` for him; run in three views and a bite for the mastiff, who still needs a design of his own.

## Drawing them
`create_character_pro_flash`, 6 generations a take, our own finished crossbowman / sergeant as the style picture. Pictures `art/hordes/iron/pass5/`, ids
`art/hordes/iron/ids-new-foes.json`. Free Play and the Endless March: not in the Iron roster until the owner says so.

**His numbers** (2026-12-24; the last column, without Coldwater, is what the owner said yes to and what is in waves-iron.js). Same saves, ordinary player, 16 tries a level (scratch copies of the waves; one try either way is noise):
| Level | Without him | 2 / 3 / 4 a wave (4 in the last wave) | 2 / 3, never the last wave | At most 2, never the last wave |
|---|---|---|---|---|
| Gallows Cross (Iron 9) | 16 | 16 | 16 | 16 |
| Greyhelm Pass (Iron 10) | 15 | 12 | 13 | 13 |
| Crowstair (Iron 11) | 15 | 9 | 15 | 15 |
| Warden Moor (Iron 12) | 14 | 12 | 11 | 13 |
| Ironford (Iron 13) | 15 | 13 | 12 | 13 |
| Coldwater (Iron 14) | 12 | 10 | 11 | 10 |
| The Citadel Gate (Iron 15) | 14 | 13 | 13 | 12 |
| All, of 112 | 101 | 85 | 91 | 92 |

**The whole chapter with him in, as shipped** (`campaign.mjs average --chapter iron --players 8 --tries 4` from `after-hollow.json`): 109 of 120 first tries won, 3 careers stopped (Blackcliff, Crowstair, Coldwater); without him 106 and 3. Noise: he makes the chapter no harder.

Recommended: at most two a wave, inside the first foot column behind the ram, never a level's last wave, and not on Coldwater (already the hardest). Waves: Gallows Cross 9 12 15 19 21 23 24;
Greyhelm 15 19 21 24; Crowstair 12 15 18 19 22 24; Warden Moor 9 12 15 18 19 21 24; Ironford 9 12 15 17 20 22 24; Citadel Gate 9 15 18 21 24 27. The Coldwater column above had him on 12 15 18 21 24.
The player does not hunt him on purpose, so these are on the hard side.

**First looks drawn (2026-12-22):** 24 generations, no re-rolls. My picks: **bombardier 1** (the hugged mortar with its wide mouth reads at once, bombs on
his back from behind) and **houndmaster 2** (a man with a face, and the mastiff shows what he is for). Weak: bombardier 2's mortar reads
as a drinking horn over his shoulder; houndmaster 1's wolf pelt became a wolf's head and paints a grinning face on his back. In houndmaster 2 man and mastiff are ONE
picture: before animating, the mastiff must be made again as a figure of his own (`template_id: "dog"`, about 6 generations) and the man without him.
