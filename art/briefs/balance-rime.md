# The Rimewater's balance pass (2026-12-22/23)

Brief: `art/briefs/balance-chapter.md`. Branch `claude/balance-rime`. Everything here is measured with the simulated player (`scripts/player/`), which is a floor, not the owner.
The owner's page: private Artifact "The Rimewater rebalanced" (https://claude.ai/artifact/EEWYniWaXYsEWYnEHEFwvQ).

## Before and after
Eight ordinary players, up to four tries a level, starting from the saves the Greenwood leaves them; then the strong player, three plays a level. Same player before and after.
**First tries won 51 of 120 -> 101 of 120. Levels beaten in the end 70 -> 119 of 120.** No wave that never ends, no engine errors.

| Level | First tries won of 8 | Beaten in the end | Stars at the win | Lost at wave, before (times, worst three) | ...after | Heads | Strong player before (hearts) | ...after |
|---|---|---|---|---|---|---|---|---|
| 1. Frostwake Strand | 7 -> **8** | 8 -> 8 | 3.2 -> 4.5 | 17 (x1) | - | 548 -> 1833 | 10 / 12 / 16 | 7 / 10 / 6 |
| 2. Ice-Fjord | 8 -> **7** | 8 -> 8 | 4.2 -> 5.0 | - | 20 (x1) | 602 -> 2181 | 20 / 20 / 20 | 20 / 8 / 9 |
| 3. The Skerry Way | 8 -> **7** | 8 -> 8 | 3.2 -> 4.5 | - | 17 (x1), 20 (x1) | 675 -> 1295 | 20 / 20 / 20 | 20 / 20 / 20 |
| 4. Whalebone Bay | 5 -> **7** | 8 -> 8 | 3.2 -> 4.4 | 18 (x1), 19 (x3) | 20 (x1) | 813 -> 1549 | 20 / 20 / 19 | 20 / 20 / 20 |
| 5. Wolfsound | 8 -> **8** | 8 -> 8 | 4.0 -> 4.5 | - | - | 967 -> 1526 | 20 / 18 / 19 | 20 / 20 / 20 |
| 6. The Seal Rocks | 6 -> **8** | 8 -> 8 | 4.1 -> 4.4 | 16 (x3) | - | 981 -> 1715 | 20 / 20 / 20 | 20 / 20 / 20 |
| 7. Saltreach | 2 -> **8** | 3 -> 8 | 3.7 -> 4.1 | 13 (x2), 20 (x19) | - | 1064 -> 1417 | 20 / 20 / 20 | 20 / 20 / 20 |
| 8. Glacier Foot | 2 -> **6** | 3 -> 8 | 3.3 -> 4.5 | 14 (x1), 15 (x10), 22 (x12) | 20 (x1), 25 (x1) | 1735 -> 2633 | lost w15 / lost w15 / lost w15 | 20 / 20 / 20 |
| 9. Runestead | 0 -> **7** | 3 -> 8 | 5.0 -> 4.1 | 12 (x2), 19 (x20), 20 (x2) | 21 (x1) | 1793 -> 2377 | lost w19 / lost w19 / lost w19 | 25 / 25 / 25 |
| 10. Drakesfell | 2 -> **5** | 3 -> 7 | 3.7 -> 4.6 | 4 (x1), 10 (x7), 17 (x12) | 12 (x2), 16 (x2), 17 (x3) | 1979 -> 2338 | lost w17 / lost w23 / lost w21 | 25 / 25 / 25 |
| 11. Frostmere | 1 -> **7** | 3 -> 8 | 2.3 -> 4.5 | 4 (x3), 10 (x8), 16 (x9) | 22 (x1) | 2157 -> 2446 | lost w16 / lost w16 / lost w10 | 25 / 25 / 25 |
| 12. Bergwater | 1 -> **5** | 2 -> 8 | 3.5 -> 3.1 | 8 (x4), 14 (x19), 18 (x1) | 6 (x2), 24 (x1) | 2471 -> 2594 | lost w14 / lost w14 / lost w14 | 25 / 25 / 25 |
| 13. Kraken Firth | 0 -> **8** | 3 -> 8 | 4.0 -> 2.9 | 8 (x2), 13 (x20), 14 (x1) | - | 2876 -> 3315 | lost w13 / lost w13 / lost w13 | 25 / 25 / 25 |
| 14. Skaldhold | 1 -> **5** | 2 -> 8 | 3.0 -> 3.4 | 7 (x9), 9 (x6), 12 (x5) | 21 (x2), 25 (x1) | 2871 -> 3136 | lost w18 / lost w12 / lost w16 | 25 / 25 / 25 |
| 15. The Jarl's Fjord | 0 -> **5** | 0 -> 8 | - -> 4.1 | 12 (x21), 20 (x3), 27 (x4) | 20 (x1), 26 (x1), 30 (x2) | 4311 -> 5111 | lost w12 / lost w12 / lost w12 | 25 / 25 / 25 |

The "after" columns were run before the last trim of three drake lines (Skaldhold 21, Runestead 16, Drakesfell 16). Those three levels were looked at again with first tries only: 6, 6 and 7 of 8 won.
Heads over the chapter: 25,843 -> 35,460. Ice drakes among them: 4,043 -> 1,031.

## What was wrong
1. **Two waves were the whole difficulty, and both were ice drakes.** Script wave 15 (17 huscarls, 3 seers, 18 drakes, 12 berserkers) and generated wave 20 (78 drakes and a few riders) came round again on level after level: Saltreach 13 and 20,
   Glacier Foot 15 and 22, Runestead 12 and 19, Drakesfell 10 and 17, Frostmere 10 and 16, Bergwater 14, Kraken Firth 13, Skaldhold 7, 9 and 12, the Jarl's Fjord 12. Even the strong player with 26 halls lost every level from Glacier Foot on.
   The proof: on Frostmere, with the drakes made harmless and nothing else changed, the same strong player won with every heart; with the huscarls thinned instead he still lost.
2. **Everything else was thin.** Outside those waves most were 20 to 60 foes, fewer than the Greenwood's last levels.
3. **Repeats and random waves:** a level's waves came in identical pairs, and a long level's last waves were generated ones.
4. Mail in the first three waves is a wall of its own: the starting purse buys about four halls, and 16 huscarls walk through them.

## What each level is now
1. Frostwake Strand: thralls, the first mail, and the first sail behind your towers.
2. Ice-Fjord: wolf-riders ahead of the foot, a serpent under the ice.
3. The Skerry Way: the first drakes, a few at a time, then over the heads of the mail.
4. Whalebone Bay: berserkers, and ships on either strand.
5. Wolfsound: riders in packs, and the first seer.
6. The Seal Rocks: the first skald, the warband at a run.
7. Saltreach: the first giants, then berserkers round their knees; the kraken.
8. Glacier Foot: the Shield-maiden's muster; she comes last, with her six berserkers as designed.
9. Runestead: seers in the mail, skalds in the flood. No sea.
10. Drakesfell: the drakes' own level, always over something that needs shooting.
11. Frostmere: the giants' march.
12. Bergwater: the shield-wall.
13. Kraken Firth: ships into the back of the line, arms out of the water.
14. Skaldhold: a skald in nearly every company, the last ship under your own walls.
15. The Jarl's Fjord: thirty waves of all of it, the Jarl last.

**How they leave together** (header of `src/data/waves-rime.js`): riders in front of thralls (they knock down the first knight, the flood runs over him); seers only inside huscarls or giants, so they live to sing; skalds in floods (all arrive at once)
or in mail (arrives early); giants in front of berserkers, so the splash meant for the giants only makes the berserkers angrier; a ship that lands as the front reaches your line.

## Ships in a written wave
A new mark, `~`: `30 huscarl > 60 thrall ~ 20 thrall ~ 4 huscarl` puts the last two groups aboard the wave's one longship. She grounds as the head of the column before the mark comes half way down the road, or up to the beach if that is nearer. A board with two beaches takes them turn
about, odd and even waves. One ship a wave (as before); a board without a beach gets none (`lint.mjs` says so). The next-wave preview shows the ship as it did.

## Every number changed
- Waves: all 345 written by hand (`src/data/waves-rime.js`). `push: 1.2` on Glacier Foot removed (it no longer did anything).
- `tough` (the last wave's extra hide, eased in over the level), 1 -> Frostwake 1.9, Ice-Fjord 2.15, Skerry Way 1.35, Whalebone 1.75, Wolfsound 1.65, Seal Rocks 1.75, Saltreach 1.5, Glacier Foot 2.0, Runestead 1.95, Drakesfell 1.4, Frostmere 1.4, Bergwater 1.3, Kraken Firth 1.42, Skaldhold 1.35, the Jarl's Fjord 1.55.
- **No foe's numbers, no starting gold, no window, no hall, hero, castle work or price was changed.**

## Shared files touched (for the merge)
- `src/data/wave-lines.js`: reads `~`. `src/data/waves.js`: `marchOut` places a `~` group (and takes the wave number). `src/engine/rime.js` `queueLanding`: a written ship's own clock.
- `src/data/castle.js` `wallDrums`: kept per board. The wall's archers recomputed it every tick, and on a board with a river it was half of a whole battle's running time. Same results, about three times faster in the sims; it runs on phones too.
- `src/CrownguardGame.jsx`: one React key in the next-wave button (the same foe by road and by sea shared a key: a console warning since the landings were added).
- `scripts/player/play.mjs`: the player keeps some halls past a beach, buys little frost against the Rime, ignores sea monsters when planning, and **learns from what gets through** (after drakes cost him nine hearts he used to go on building catapults). `campaign.mjs`, `tune.mjs`: he remembers it on the next try.
  **This changes him in every chapter**: the Greenwood's published numbers were measured with the old one.
- `bench-table.mjs`, `table.json`: the Falconry and the Powder Works measured. `tune.mjs`: Rime sizes, skalds and monsters keep their number. `lint.mjs`: seers, skalds, monsters, ships. New `try.mjs`: one level, under a minute.
- `scripts/player/saves/after-rime.json`: eight saves at the end of the chapter, for the Hollowfen.
- Free Play, the Endless March and the other three chapters: `hash.mjs` identical before and after.

## Outside this lane: measured, for the owner to decide
- **Trapsmith and Catapult do 83% of an ordinary player's damage in this chapter** (46% and 37%; Archer 10%, everything else 7%). It was 71% before. Part of that is the player's own taste, part is real: nothing on the ground resists a blast or avoids a trap. The Tusker (below) is meant for exactly this.
- **The strong player still loses almost nothing** (26 halls). The same finding as in the Greenwood, and waves do not fix it: a limit or a rising price on the number of halls would.
- **Gold home from the Jarl's Fjord is about 6,300**, three times any other level here: with 30 waves he runs out of things to buy at 13 halls.

**(Settled 2026-12-23: the Frost Owl took his place, and the Harpooner and Tusker are in the game: `rime-new-foes.md`, "IN THE GAME".)**

## The ice drake: replace him? (the owner, 2026-12-23: "I want to replace the ice drakes with something else anyways")
The numbers agree with the owner. But the chapter needs SOMETHING in the air: Falconry is learned at Whalebone, and with no flier an Archer hall has little to do that a Catapult doesn't do better. Suggestions, best first:
1. **The Valkyrie: a winged shield-maiden who carries a raider over your line.** She flies in with a thrall or a huscarl in her arms and sets him down past your knights. Shoot her down and he falls with her. Few and important instead of many and samey: 2 to 8 a wave, about hp 220, speed 80. The answer is the
   same Archer hall, but WHERE it stands matters. She suits the clans better than a dragon does, and the engine already has most of it (riders who drop from a fallen gryphon).
2. **Ravens: a black cloud of them**, 30 to 80, hp about 25, fast, one heart each two birds. They die to anything that shoots up, so they punish having nothing rather than not having enough. Cheap to draw. Good beside the Valkyrie: the ravens come first and draw the arrows.
3. **The Frost Owl: big, white, silent.** Halls only see it from two thirds of their reach. Simple to understand, but it is the drake's role again with a twist.
To swap: every drake is a separate group in `waves-rime.js` (1031 heads in about 55 places), so a new flier is one word a line plus one tuning run. The other two foes designed in this pass are the Harpooner and the Tusker: `art/briefs/rime-new-foes.md`.

## Weak or unproven
- The player never builds a Covert (the natural answer to seers) and never fires on a ship on purpose: a person does better against both. No ship was looked at being sunk.
- Stars at the win average 4.2, a little over the 3 to 4 asked for. Ice-Fjord (5.0) is the softest: his long road eats everything short of a wall of mail.
- Drakesfell is still the one level somebody never beat (one of eight).
- The `tough` hide also stays on the Endless March after a win on that level (as in the Greenwood): the waves there are the same, the bodies up to 2.15x tougher.
- One late wave was watched in the real game in headless Chromium (the Jarl's Fjord 28: 117 foes on the road, a ship, frozen halls, no page errors). Nothing was seen on a phone. Most foes alive at once: 213.
- The boss is stronger than his old level in heads, not in himself: the Jarl's own numbers were left alone.

## How to undo it
In `src/data/levels-rime.js` take `waves: RW.<id>, tough: <n>` out of a level's `window`: that level plays its old waves again. All of it: revert this branch's merge.

## FOR CLAUDE.md
**The Rimewater's waves are written by hand** (2026-12-23, its own session; `art/briefs/balance-rime.md`): `src/data/waves-rime.js`, the Greenwood's way, plus one mark: `~` = by sea (one longship a wave, grounding as the column before it comes half way down the road or up to the beach; odd / even waves
take a two-beach board's strands turn about). No foe's numbers or gold changed, only waves and `tough`. The old walls were two ice drake waves repeated on nine levels. Eight ordinary players: first tries won 51 -> 101 of 120, beaten in the end 70 -> 119 of 120. The player now learns from what gets through (`hurt` / `fear`, play.mjs), in every chapter.
`castle.js` `wallDrums` is kept per board (it was half of a battle's time on river boards). `node scripts/player/try.mjs <saves> <level>` = one level's first tries in under a minute. Two new foes designed and drawn, not in the game: Harpooner, Tusker (`art/briefs/rime-new-foes.md`). The owner wants the ice drakes replaced: suggestions in the report.
Pending the owner's play.

## Fire, and the 15% blizzard (2026-12-23, owner)
`fireBane` 1.5 (cut to 1.25 the same evening on the owner's word; not replayed) on every raider and longship; every blizzard cuts reach by 15% at its height (was 7-20% by strength). Eight ordinary players, up to four tries: first tries won 101 -> 109 of 120, nobody stopped
(Bergwater, Rimewater 12: 4 of 8, now the hardest; Drakesfell, Rimewater 10: 5 of 8). A fire-leaning mix, 12 first tries, old -> new: Frostmere (11) 7 -> 8, Bergwater (12) 6 -> 7: small. Only archers, knights, mages and
Bladewheels on Frostmere: 0 of 8 before and after, 1 of 8 at x2, 3 of 8 at x2.5; most fall at waves 10 and 15 (berserkers, then 56 shielded Huscarls).
**Then 1.25** (owner, same day: "idk about 50. lets do 25"; the numbers above are at 1.5): the same replay, 106 of 120 first tries won; hardest Bergwater (12) 5 of 8, Ice-Fjord (2), Drakesfell (10) and the Jarl's Fjord (15) 6 of 8.
