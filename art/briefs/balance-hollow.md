# The Hollowfen's balance pass (2026-12-22/23)

Branch `claude/balance-hollow`, brief `art/briefs/balance-chapter.md`. Every wave of the fifteen levels is written by hand (`src/data/waves-hollow.js`). Measured with the headless
player: eight ordinary players, up to four tries, on the REAL saves of the finished Rimewater (`after-rime.json`); the old waves played by the same player on the same saves.

## Before and after
First tries won / where they lost (wave x times, all tries) / gold carried home by a winner. "Many catapults" = the strong player's three blind tries (26 halls, see below).

| Level | Heads | First tries | Lost at, before | Lost at, after | Gold home | Many catapults |
|---|---|---|---|---|---|---|
| Grave Road | 2422 -> 4280 | 6 -> 8 | 16 17 | - | 1032 -> 1928 | 3 -> 3 |
| Saltgrave | 2185 -> 3459 | 8 -> 7 | - | 14 | 1197 -> 2257 | 2 -> 0 |
| Causeway | 2124 -> 3094 | 6 -> 7 | 12 17 | 15 20 | 1811 -> 2314 | 3 -> 0 |
| Bellmarsh | 2308 -> 3352 | 5 -> 6 | 11 15x3 | 12 15 | 1876 -> 2614 | 3 -> 0 |
| Stillmere | 2185 -> 2633 | 5 -> 7 | 1x2 8 9 12x2 13x3 14 | 17 20 | 999 -> 2307 | 3 -> 1 |
| Lantern Fen | 2112 -> 2546 | 6 -> 6 | 1 12 | 12 20 | 943 -> 2549 | 3 -> 0 |
| Abbeymere | 2360 -> 3011 | 6 -> 5 | 11x3 15x3 | 11 14 18 | 1798 -> 3016 | 2 -> 0 |
| Wightwood (lieutenant) | 3510 -> 5081 | 8 -> 5 | - | 11 24 25 | 2918 -> 4394 | 3 -> 3 |
| Drownholm | 2748 -> 4046 | 6 -> 7 | 10 14 | 21 25 | 1424 -> 2893 | 3 -> 0 |
| Barrowdowns | 2740 -> 5290 | 8 -> 6 | - | 6 9 17 20 21 | 1768 -> 3037 | 2 -> 1 |
| Cairnfields | 3069 -> 5557 | 6 -> 5 | 8 12 16 | 20 24 25x4 | 2117 -> 3224 | 3 -> 0 |
| Reedmaze | 3395 -> 4524 | 8 -> 7 | - | 25 | 2288 -> 5076 | 3 -> 3 |
| Lichgate | 3629 -> 5852 | 7 -> 7 | 8 14 | 17 | 2495 -> 3288 | 0 -> 0 |
| Dead Weir | 3794 -> 5215 | 4 -> 2 (*) | 1x3 9 12x2 | 19 25x7 | 2337 -> 3605 | 3 -> 2 |
| Throne of Dust (King) | 5608 -> 7672 | 6 -> 4 | 8x2 30x2 | 10 21 26 27 30x3 | 15890 -> 21237 | 0 -> 0 |
| **All** | 44189 -> 65612 | **95 -> 89 of 120** | | | | |

(*) The Dead Weir's last wave was a wall in that run; it was eased AFTER it and checked alone: 12 of 16 first tries won. The whole chapter was not replayed after that last edit. Eight players a level is a small
sample: the same level moved by up to four wins between two runs with nearly the same waves.

- **Waves that never ended:** 8 -> 0. Longest wave of any other kind 448 -> 277 s.
- **Won without a scratch:** 108 of 118 wins -> 84 of 119. **Stars at the win** (1..5): 2 1 1 1 113 -> 3 2 4 3 107. **Given up after four tries:** 2 -> 1.

## The Bonesetter and the Keening Widow put in (2026-12-23, after the pass above)
The same eight players and saves (`saves/after-rime.json`, the player joined from all four chapters), the chapter without the two and with them; nothing else changed (72 of the two added over the chapter, no other head changed):

| | Without | With |
|---|---|---|
| First tries won | 95 of 120 | 100 of 120 |
| Wins, stars 1..5 | 4 2 4 4 105 | 6 3 5 5 101 |
| Wins without losing a heart | 89 | 87 |
| Given up after four tries | 1 | 0 |
| Longest wave | 269 s | 420 s (Throne wave 29, two Barrow Wights; neither new foe is in it) |

**They change how waves play, not how hard the chapter is:** every difference is inside the dice. Neither foe reached the gate itself in any run. The strong player's blind catapult plan is as uneven as before (he won 14 of 45 without them, 19 of 45 with). **Should it bite
more is the owner's to say.** The advice given: a little, from the Barrowdowns on, by a second Widow a wave and more ghouls behind her (small leaks), not by `tough`, which brings back lost levels instead of close ones.
A first play with the Widow at 240 health and her own pace gave 98 of 120, 104 at five stars: she was only scenery.

## What was wrong
1. **It was all or nothing.** The old waves either never touched the castle or ended the level on one wave, and that wave was nearly always one with wraiths in it.
2. **Two kinds of wave could go on for ever** (one battle of each replayed and watched, and fixed, below).
   - *A hero holding a wraith.* Sir Aldric's sword cannot hurt a wraith, but he seizes it like anyone; its claws are slower than his mending; and they stand there for good. Endless waves turned up on nine of the fifteen levels over the runs; the one looked at closely was this.
   - *The Hollow King.* The blood moon mended him 1.5% of his health a second, 300 a second on his own level, more than the man holding him could take off.
3. **The first wraiths came before their answer.** One Paladin hall stops six wraiths; three level-3 mages stop none (a wraith crosses a mage's reach in the time of one bolt). A Paladin hall costs 735 gold in all (80 + 95 + 145 + 415),
   more than the level starts with. The first wraith of the chapter now comes at wave 9 of the Causeway, alone, on the tail of a wave.
4. **Nearly half the waves of an early level repeated the wave before** (two of a level's waves landing on one war-wave), and the later levels ended on random ones.

## Each level in a line
1 Grave Road: Risen and ghouls, nothing else, more of them than ever. 2 Saltgrave: bows behind the bones, the first red moon. 3 Causeway: the first wraith. 4 Bellmarsh: the first bells, always inside a flood. 5 Stillmere: Crypt
Wardens and what hides behind their lids. 6 Lantern Fen: Plague Ghasts. 7 Abbeymere: Amalgams, a wall that turns into ghouls. 8 Wightwood: everything so far, then the Head Necromancer. 9 Drownholm: slow doors, ghouls round them. 10
Barrowdowns: the first Barrow Wight, alone. 11 Cairnfields: bells in pairs. 12 Reedmaze: the slow tide, the quick pouring past. 13 Lichgate: ghouls down the shortest road. 14 Dead Weir: every pair they have. 15 Throne of Dust: thirty waves
under the red moon, then the King. The great floods of bones stand after moonrise (wave 13 / 14), the ghoul waves before it or as its breathers.

## Every number changed
- **Levels** (`levels-hollow.js`): `waves` and `tough` added, `push` removed (2.0 / 1.8 / 1.6 / 1.5 / 1.4 / 1.35 / 1.3, Wightwood 1.4). `tough` in order: 3, 2.4, 1.65, 2.3, 2.05, 1.9, 2.3, 2.4, 1.9, 1.85, 1.8, 1.5, 1.55, 1.4, 1.5. It is largest on the first
  level because the bodies there start softest (`from` 2). Starting gold and `from` / `to` unchanged. Eight blurbs reworded to say what the level now teaches.
- **Pay:** a head pays 0.78 of its usual share (`PAY`), so what the written waves pay is about what the old ones did (Dead Weir 16434 -> 14166, Grave Road 8262 -> 9304).
- **The Hollow King and the Head Necromancer** (`enemies.js`): `moonMend` 1 -> 0.2 (0.3% a second). `tough` makes the King's body 1.5 x tougher than before.
- **A wraith slips free** (`update.js`): after 22 s in all in the grip of someone whose blows pass through it, and no such man can hold it again. Paladins, Brother Osric and Ysolde hold as before.
- No hall, hero, castle work, price or XP number changed. Free Play and the Endless March send exactly the same waves (hash `1cf5fb30...` on both trees); the two fixes above do apply in Free Play, since they are how foes behave.

## Shared files touched
`src/engine/update.js` (SLIP_MS and its two reads in runMelee / runRangedBand; `moonMend` on the moon's line), `src/data/wave-lines.js` (`minGap` kept in `gapOf`; `readWave(s)(text, k)`: a pay share), `src/data/castle.js` (the Rimewater's, unchanged),
`scripts/player/play.mjs` (class `ghost`, `ward`, bells counted, `holy()`, `through`, `dumpAt`), `bench-table.mjs` (`--only`, the `ghost` stream, four more halls), `table.json`, `tune.mjs` (`--cap --tough --toughest`, `PAY`), new `level.mjs`; `fair.mjs` is the Iron
session's, unchanged.

## Proposals outside this lane (measured, not done)
1. **Archers shoot at wraiths they cannot hurt.** Once steel has broken a wraith's shield, arrows pass through it, but Archer halls and catapults still aim at it; mages likewise aim at one still shielded. Letting each hall prefer a foe it can hurt made magic halls deal 2-4
   times as much to a steady stream of wraiths on the bench (Thunder Sovereign 47 -> 122, Paladins 42 -> 74), but hardly helped against a single wave of six. It would mostly free the archers for the flood. One line in `pickTarget`.
2. (Fixed 2026-12-26: the Hollow's dead can be raised now.) **The Head Necromancer never raises anybody.** He has the necromancer's raise, but only Greenwood foes leave bones it can use (`CORPSE_TYPES`), so on Wightwood only his calling works. Either let the Hollow's dead be raised, or drop the words.
3. **The Trapsmith does half the work.** 44-70% of ordinary players' damage came from it, mostly caltrops. The player may overrate it; worth a look in real play.
4. **The Throne of Dust carries 21,000 gold home** (it was 16,000 before): with every hall built there is nothing left to buy, and the King's Risen keep paying. The Iron Marches start on that.

## Weak or unproven
- **Winners still mostly finish with full hearts** (107 of 119 at five stars; the aim was three to four). The player's defence either holds a wave whole or breaks. More small leaks need a foe made to leak; the Keening Widow would.
- Gold carried home is up on every level although the waves pay the same: fewer battles are cut short and players stop buying sooner.
- The "many catapults" player loses nine levels he used to win. He builds 25 catapults and little else, and stones fall behind running ghouls. That is a one-sided army being punished, but it is a harder chapter for anyone who plays that way.
- The simulated player never builds a Covert or a King's Band, seldom a Sunforge or Falconry, and does not move his hero out of trouble. He was taught that wraiths need a Paladin hall; a new player who does not know it will lose to them.
- Seen in headless Chromium only (Throne wave 28: 250 foes on the road, no page errors), not on a phone. Over a quarter more foes are alive at once than before (up to 296, was 232).
- The two moon fixes were checked by replaying the stuck battles, not by hand.

## To undo it
Take `waves:` and `tough:` out of a level's `window` and put its `push` back (list above): that level plays its old waves again. The two fixes: `SLIP_MS` to Infinity; the two `moonMend` lines out.

## FOR CLAUDE.md
**The Hollowfen's waves are written by hand** (2026-12-23, owner: "do the same with the other areas"; report `art/briefs/balance-hollow.md`): `src/data/waves-hollow.js` (its header has the Court's own rules), pay a head `PAY` 0.78. Measured on the real
Rimewater saves, 8 ordinary players, old waves -> new: first tries won 95 -> 89 of 120, heads 44,000 -> 66,000, waves that never end 8 -> 0, wins without a scratch 108 -> 84. **One Paladin hall stops six wraiths, three level-3 mages stop none:** never send a wraith before
about wave 9 of a level that teaches it. **Two endless waves fixed:** a wraith slips after `SLIP_MS` 22 s from a holder who cannot hurt it (update.js), and the blood moon mends the Hollow King and the Head Necromancer at a fifth (`moonMend`, enemies.js). `scripts/player/level.mjs`
plays one level and says who got through on which wave. **Two new foes are in** (owner, 2026-12-23: "Lets get them in the game"; `src/engine/court.js`, `art/briefs/hollow-new-foes.md`, `court-lab.html`): the Bonesetter (Risen felled by steel within 85 of him rise once at any hour, 90% health under the moon; from Saltgrave) and the Keening Widow (her wail makes soldiers let go and back away 1.6 s, Paladins stand fast; from Drownholm). `written`: never in Free Play. With them the chapter plays no harder (first tries 95 -> 100 of 120, five stars 105 -> 101): whether it should bite more is the owner's call. `level.mjs` prints bones set and wails. The Head Necromancer's raise does nothing (no Hollow foe is in `CORPSE_TYPES`). Pending the owner's play.
