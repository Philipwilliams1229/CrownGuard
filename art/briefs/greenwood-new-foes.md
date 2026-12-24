# Two new Greenwood foes: the Goblin Slinger and the Goblin Burrower (2026-12-22)

The owner, from a list of four gaps in the Greenwood's roster: "slinger and burrower sound good". (The Sapper and the
Shield-bearer were offered too and not picked.) Nothing is built or drawn yet. Numbers are starting points: size them by
playing (`scripts/player/`), then put them to the owner.

## Goblin Slinger: the horde's first shooter
- **The gap:** nothing in the Greenwood hurts a soldier who is not being held by a foe, so a knot of knights and a hero
  stand for free. He also teaches the archers of later chapters gently.
- **How he fights:** a weak ranged foe (`rangedAtk`, the crossbowman's own rules: he halts while one of your soldiers is in
  reach, at most `ARCHER_STAND_MS`, and walks on once no comrade is ahead of him). About hp 40, speed 78, a stone of 7
  every 1.6 s at range 80 (the crossbowman: 18.75 at 100), 1 life, bounty 6. He leaves a corpse a necromancer can raise.
- **How he marches:** inside something slower and tougher (`20 troll + 12 slinger`), never alone after his first wave.
- **The answer:** he dies to anything. Splash, a hero sent past the front, Wren, the Covert's Ranged order, bowmen.
- **Where:** first seen on Thistlecrag (10), after the warchief: a level whose trolls he hides behind. Then in moderation.
- **Look:** a skinny goblin, goblin height (41 px), green skin, leather browns; a long leather sling swung overhead, a sack of
  stones at the hip, a rag band round the brow. The raised, whirling sling must read at game size: it is his whole outline.

## Goblin Burrower: only at the Goblin Warrens
- **The gap:** every foe walks the whole road, so one kill zone near the wood answers everything.
- **How he fights:** he goes under at the wood and comes up part way down the road (about 45%), then walks and fights as a
  tough goblin (about hp 90, speed 74, 16 a blow, 2 lives, bounty 10). Below ground nothing can hit him, and he hits nothing.
- **Fair warning, always:** a crawling ridge of earth follows him along the road, and the mound heaves for 1.5 s before he breaks
  out. He climbs out slowly and can be hit from that moment. The same few holes on the board every time, so a player can plan
  for them (never on a bridge, never within 25% of the gate).
- **How he marches:** a band of burrowers timed so the holes open as the front wave reaches your line (`>` with a fixed point).
- **The answer:** halls further back, traps by the holes, a hero or militia kept home.
- **Where:** the Warrens (15) only: its own surprise. First alone and few, about wave 6.
- **Look:** a broad, low goblin (about 38 px) with huge clawed iron digging gauntlets, a miner's leather cap with a candle stub on it, big
  pale eyes, dirt on everything. The oversized gauntlets are his outline.
- **Clips:** walk in three views, attack, and `emerge` (the ground heaves, hands, head, out). The ridge and the hole are the game's
  own effects, not PixelLab's.

## The engine work
- Slinger: data only, plus his stone's look and shot point (`foeShotFrom`, muzzles.js), `archersAmid` left to the written waves.
- Burrower: a new state (`burrowUntil` as a road distance): not targetable, not blockable, no aura or splash; drawn as the ridge.
  Every "is this foe a target" read must skip him: copy how `submerged` (the sea serpent) and `isRising` are skipped.
- Free Play and the Endless March: not in the Greenwood's roster until the owner says so (their waves were promised unchanged).

## Drawing them
`art/briefs/pixellab-hordes.md` is the recipe (`create_character_pro_flash`, a 48 canvas, our own finished goblin
`goblin-A.png` as the style picture). First look: two takes a foe, 6 generations each, about 24 with no re-rolls; animations after the picks, about
25-35 a foe. **The account was at 248 on 2026-12-22 until the 2027-01-15 refill, under that brief's 300 floor: the owner decides.**

**First looks drawn (2026-12-22, owner: "go ahead with the pixellab stuff"):** `art/hordes/greenwood/pass1/{slinger,burrower}-{1,2}.png` (+ `-front`, `-back`), 24 generations,
224 left. All four worked on the first try with the finished bare goblin as the style picture (56 canvas for the slinger, so the sling has headroom; 48 for the burrower). Lead's
picks: slinger 1, burrower 2 (the mole). Weak: burrower 1's ear covers his face from the side; slinger 2's sling reads as a ladle.

**Picked and animated (2026-12-22):** slinger 1, burrower 2. 21 generations. pixminimax gave everything of the slinger's (12 frames for a walk is what gets TWO steps and a clean loop of the
whirling sling: 8 gave one step) and the burrower's `emerge` (it painted heaved dirt round him, kept: it suits); skeleton-v3 `walk` and `slash` the burrower's walk and rake. The painted swoosh in the
throw is erased by `scripts/fix-slinger-arc.py`. Play orders and the blow's frame are in each `frames/<foe>/manifest.json`. Next, on the owner's word: `game/<foe>.json`, the build script, the engine work above.

**The owner (2026-12-22):** the burrower "is perfect"; the slinger "almost perfect", his legs crossed walking away. The prompt had asked for "legs crossing under the hips": from the front or
behind ask instead for parallel legs, each foot on its own side, the lifted foot showing its sole. Redone (2 generations).

**He throws as he walks too (2026-12-23):** three views, standing and walking (`shoots: true`); PixelLab's front / back throws (2 generations)
cleaned and laid over his approved walk by `art/hordes/greenwood/scripts/walkcast-slinger.py`.

**In the game (2026-12-22): the slinger only** (owner: "can go in how you see fit"; the burrower waits for the owner's own idea of how he comes in). First seen on Thistlecrag wave 3 behind two trolls; two to five waves a level after.
