# The Iron Marches' balance pass (2026-12-23, branch `claude/balance-iron`)

Done alone on `art/briefs/balance-chapter.md`. The owner's page: private Artifact "Iron Marches balance pass" (https://claude.ai/artifact/L49i8PVGK2t5kruFsACksB, slug 9a4e3ba7-1f83-4a3f-ae3a-ca65e74f2f72).

## In one paragraph
Before: levels 1-10 all but free, 11-15 a wall. The first levels still sent bodies at their softest (war-wave 1: this was the 2nd chapter until 2026-12-21),
and the wall was GENERATED waves: one and the same (ram + ~128 levies + 12 gryphons, war-wave 23-24) stopped people on Crowstair 22, Warden Moor 21, Ironford 20 and Coldwater 19; the
Citadel's was 150 levies + 56 gryphons (wave 26). Scripted war-waves 17-18 (8 gryphons over sergeants) stopped them earlier. Now: every one of the 345 waves is written by hand in `src/data/waves-iron.js`, each
level about one thing the army does, sizes set by playing them. No foe's numbers were changed, no gold.

## Before and after
Eight ordinary players, up to 4 tries; the strong player (26 halls, `--fast`, 3 dice, not retried). "Lost at" = the waves every lost try ended on.
The "before" is today's game played by the SAME taught player from the SAME saves. The "after" was played one commit before the last light trims (below).

| Level | First tries | Stars | Gave up | Lost at | Heads | Strong (hearts) |
|---|---|---|---|---|---|---|
| The King's Road | 8/8 -> 8/8 | 5 -> 4.3 | 0 -> 0 | - -> - | 540 -> 1373 | 25 / 25 / 25 -> 25 / 25 / 25 |
| The Muster | 8/8 -> 7/8 | 5 -> 5 | 0 -> 0 | - -> 20 20 | 578 -> 1271 | 25 / 25 / 25 -> lost w20 / lost w20 / lost w20 |
| Stonewatch | 8/8 -> 6/8 | 4.5 -> 5 | 0 -> 0 | - -> 12 19 19 | 684 -> 1481 | 25 / 25 / 25 -> 25 / 25 / 25 |
| Brinewick | 8/8 -> 8/8 | 4.8 -> 4.1 | 0 -> 0 | - -> - | 731 -> 1134 | 25 / 25 / 25 -> 12 / 21 / 24 |
| Kestrel Head | 8/8 -> 8/8 | 4.6 -> 4.6 | 0 -> 0 | - -> - | 1121 -> 1632 | 25 / 16 / 16 -> 25 / 25 / 25 |
| Blackcliff | 6/8 -> 5/8 | 5 -> 4.8 | 0 -> 0 | 15 15 -> 4 6 14 16 20 | 767 -> 1412 | 25 / 25 / 25 -> 30 / 30 / lost w19 |
| Undercliff | 8/8 -> 7/8 | 5 -> 4.8 | 0 -> 0 | - -> 20 | 843 -> 1864 | 30 / 30 / 30 -> 26 / 30 / 30 |
| Ironmouth | 7/8 -> 6/8 | 4.4 -> 4.8 | 0 -> 0 | 16 -> 9 10 20 20 | 1122 -> 1547 | 30 / 30 / 30 -> 16 / 26 / 24 |
| Gallows Cross | 8/8 -> 7/8 | 4.9 -> 5 | 0 -> 0 | - -> 18 22 | 1602 -> 1968 | 30 / 30 / 30 -> 30 / 30 / 30 |
| Greyhelm Pass | 5/8 -> 6/8 | 3.4 -> 4.4 | 1 -> 1 | 11 11 13 13 15 25 25 -> 12 12 12 19 24 24 | 1864 -> 2593 | 30 / 30 / 30 -> lost w19 / lost w15 / lost w19 |
| Crowstair | 1/8 -> 5/8 | 3.8 -> 4.3 | 3 -> 2 | 9 11 12 12 12 13 22 22 22 22 22 22 22 22 22 23 25 -> 17 17 17 17 22 23 23 25 25 | 2157 -> 2472 | 30 / 30 / 19 -> 30 / 30 / 30 |
| Warden Moor | 4/8 -> 7/8 | 4.2 -> 4.9 | 3 -> 1 | 9 9 11 11 12 20 20 21 21 21 22 22 22 -> 11 11 17 25 | 2282 -> 2373 | 30 / 30 / 30 -> 30 / 30 / 30 |
| Ironford | 2/8 -> 7/8 | 5 -> 4.9 | 5 -> 1 | 4 4 4 5 5 6 8 8 10 10 10 10 11 11 11 12 20 20 20 20 20 -> 10 22 24 24 | 2421 -> 2568 | 15 / lost w25 / 13 -> 30 / 30 / 30 |
| Coldwater | 3/8 -> 6/8 | 4 -> 5 | 4 -> 0 | 10 10 11 11 11 11 18 18 19 19 19 19 19 19 19 19 22 -> 18 21 | 2702 -> 2843 | 30 / 30 / 30 -> lost w8 / 27 / 13 |
| The Citadel Gate | 2/8 -> 5/8 | 3.7 -> 4 | 5 -> 1 | 19 19 19 19 20 21 22 24 26 26 26 26 26 26 26 26 26 26 26 26 26 -> 27 27 27 27 29 30 | 4068 -> 4306 | 4 / 14 / 14 -> lost w25 / 17 / lost w25 |

Totals, first tries: levels 1-10 74 -> 68 of 80, levels 11-15 12 -> 30 of 40; careers stopped by a level (4 tries) 21 -> 6.

The last trims after that run (Greyhelm, Crowstair 17 and 23, Citadel 27, the Muster's finale lighter; Kestrel `tough` 1.3 -> 1.38), checked by 16 first tries a level (`check.mjs`):
- Muster 15/16 (finale 52 horse, 126 levies, 12 gryphons -> 44, 112, 9), Kestrel Head 12/16 (4.9 stars), Greyhelm 11/16 (waves 12, 19 and 24 lighter), Crowstair 11/16, the Citadel 10/16 (4.2 stars, three of six losses on the last wave). None stuck.
- The strong player was not replayed after the trims: his losses on the Muster, Greyhelm and the Citadel are from just before them.

## What each level is now
1 King's Road: shields up, in step (levies, crossbows, first plate; no magister yet). 2 Muster: first horse and first gryphons, then a charge. 3 Stonewatch: massed crossbows, the first magister. 4 Brinewick:
chaplains over plate, the first ram alone at 15. 5 Kestrel Head: flights, the Gryphon Marshal last. 6 Blackcliff: horse and wings together. 7 Undercliff: long levy files under magisters. 8 Ironmouth: the rams.
9 Gallows Cross: plate. 10 Greyhelm: chaplains in every company. 11 Crowstair: horse in front of, through and after the foot. 12 Warden Moor: magisters everywhere, waves in two blows. 13 Ironford: horse clears, rams hold, the
column follows. 14 Coldwater: the whole army in turn, massed bows, three rams. 15 the Citadel Gate: everything, then the Lord Marshal behind a ram inside his household plate.

The owner's fixed rules, checked by script: no ram before a level's wave 15, never more than three, horse always ahead of the ram, a magister in every column of 40+ foot from the third level on;
`sim.mjs --level crowstair --endure --check-wall`: 0 passes of a live ram, up to 173 foes in its lee.

## Every number changed, old -> new
- `levels-iron.js` windows (they now set only toughness and the wave bonus) and `tough` (was none = 1). Reason: 45 levels of castle, skills and hall XP stand behind this player.
  - The King's Road: 1-8 -> 13-21, `tough` 1 -> 1.9
  - The Muster: 2-11 -> 11-20, `tough` 1 -> 1.38
  - Stonewatch: 3-13 -> 11-20, `tough` 1 -> 1.27
  - Brinewick: 3-14 -> 12-21, `tough` 1 -> 1.15
  - Kestrel Head: 4-16 -> 12-21, `tough` 1 -> 1.38
  - Blackcliff: 4-15 -> 12-22, `tough` 1 -> 1.17
  - Undercliff: 5-17 -> 12-22, `tough` 1 -> 1.27
  - Ironmouth: 6-20 -> 12-23, `tough` 1 -> 1.02
  - Gallows Cross: 7-22 -> 12-25, `tough` 1 -> 1.17
  - Greyhelm Pass: 8-25 -> 12-27, `tough` 1 -> 1.12
  - Crowstair: 9-27 -> 11-27, `tough` 1 -> 1.01
  - Warden Moor: 9-28 -> 10-28, `tough` 1 -> 1
  - Ironford: 9-29 -> 10-29, `tough` 1 -> 0.98
  - Coldwater: 9-30 -> 10-30, `tough` 1 -> 0.88
  - The Citadel Gate: 10-34 -> 10-34, `tough` 1 -> 1.02
- `push` 1.2 off Kestrel Head (does nothing under written waves). Gold: unchanged. Enemies: unchanged.
- The Lord Marshal is named in the Citadel's last line, so he walks inside his column (he used to follow everyone, alone, his banner over nobody).

## Shared files touched (all small)
- `src/data/waves.js` `lastWave`: one condition, a written last wave may place the boss itself. `src/data/castle.js`: `wallDrums` cached, taken unchanged from `claude/balance-rime`.
- `scripts/player/play.mjs`: four new classes of need: `pips` (shields), `wall` (rams), `captain` (healers and warders), `wing` (armoured fliers); gryphons are remembered up to 8 waves ahead; a Covert's blades get their
  orders per wave (`contracts`). `bench-table.mjs` + `table.json`: those columns, `--cols`, and falconry / gunpowder / assassin / sunforge measured (the player never bought them before).
- `tune.mjs`: rams, magisters, chaplains and the Marshal keep their number; `--cap`. New: `check.mjs` (first tries on a few levels from kept saves), `fair.mjs` (saves as if earlier chapters were winnable),
  `seen.mjs` (a late wave in the real game, headless), `saves/iron-start.json`, `saves/after-iron.json`.
- **For the merge:** three sessions each taught the player. Mine keys classes off ENEMIES fields; if another branch also changed `classOf` / `CLASSES` / `needs`, keep both sets of classes and rerun `bench-table.mjs` once.

## How far to trust it
- **The starting saves are an estimate.** The Rimewater and Hollowfen as they stood were mostly lost by the player, which would have left him unfairly poor, so `fair.mjs` banks each such level as won with 15 hearts and 550 gold.
  Replay Iron from the real `after-hollow.json` once it exists: `campaign.mjs average --chapter iron --start ...`.
- The untaught player gave about the same totals (13 of 40 late first tries, 71 of 80 early), but lost for his own reason: he rated arrows on gryphons by unarmoured bats and kept no
  answer to wings. The "before" is after teaching him, so it is the waves being measured. Its walls are still mostly gryphon waves.
- Still his fault, not the level's: he builds nearly no wizards here (magic can't touch shields), so rams and gryphons fall to catapults, traps and Archers. A person with Tempest Courts will find gryphons easier.
- The strong player's losses are the many-cheap-halls plan failing against armoured horse and plate. I count that as good.
- Not seen on a phone. Most foes alive at once is in the table's run: about 305 at the Citadel (it was about 230).
- Purse: bigger columns pay more: the average gold carried home over the chapter went from 17,145 to 28,096 a player. Left as it is (the last chapter), but it is the owner's call.

## Outside my lane: proposals, not done
1. **Pay per head** on this chapter (or leave: it is the last). `payOf` in wave-lines.js is shared by all chapters.
2. **Level-3 Archers + Catapults remain the whole answer.** 26 cheap halls still hold most levels; paths and finals are rarely worth their price per gold (as the Greenwood pass found).
3. Two new foes, `iron-new-foes.md`: the Siege Bombardier (threatens halls) and the Houndmaster (a cheap fast rush). 24 generations spent. Two more proposed there in a line each.

## Undo
Remove `waves: IW.<id>, tough: n` from a level's window and restore its `from` / `to` above: that level is the old one again. Whole pass: `git revert` the merge.

## Checks
Free Play and the other three chapters: `hash.mjs` identical old tree and new (ed97a975...). `npx vite build` passes. Headless Chromium: Greyhelm 25 and Citadel 30, no page errors. No wave that never ended in any run.

## FOR CLAUDE.md
**The Iron Marches' waves are written by hand** (2026-12-23, branch `claude/balance-iron`, report `art/briefs/balance-iron.md`; pending the owner's play): `src/data/waves-iron.js` (header: how this army leaves the wood: horse, ram, foot,
bows; a magister in every column of 40+ from the third level; no ram before wave 15, at most three). The windows in levels-iron.js now start at war-wave 10-13 (a last chapter's player). First tries won by eight ordinary players, before -> after:
levels 1-10 74 -> 68 of 80, levels 11-15 12 -> 30 of 40; careers stopped by a level (4 tries) 21 -> 6. No foe changed. The Lord Marshal walks inside his last column (a written last wave may name the boss, waves.js `lastWave`). The headless player knows shields, rams, healers and gryphon
plate now (`play.mjs` classes `pips` / `wall` / `captain` / `wing`, columns in `table.json`); `check.mjs` replays a few levels from kept saves in a minute or two, `seen.mjs` shows a late wave in the real game.
The Siege Bombardier is in the game since 2026-12-24; the Houndmaster is parked (`art/briefs/iron-new-foes.md`, pictures `art/hordes/iron/pass5/`).
