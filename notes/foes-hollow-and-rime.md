# The foes' rules: the Hollowfen's and the Rimewater's

Split out of CLAUDE.md on 2026-12-27, word for word. The dead (Risen, ghouls, wraiths, the Barrow Wight, the necromancer, the Gravecaller, the Bonesetter, the Keening Widow), then the Rime Clans (landings, frost shrouds, sea monsters, the Harpooner, the Tusker, the Frost Owl). Rules shared by every army are in `foes.md`. The numbers in force are always the ones in `src/data/enemies.js`.

**Newest rules** (where two notes below disagree, these win)
- **The necromancer is the Hollowfen's** (2026-12-26), 700 health. He walks in his warband (no standing off), raises the nearest dead within 250 steps along the road, every 3 s, at full health; his risen fall with him.
- **No foe leaves bones on the ground.** The game only remembers where they fell, for the necromancer.
- **The Gravecaller walks like the necromancer:** 10 Risen a toll. The paragraph "The Gravecaller too" (a stand-off) describes a rule that was tried and dropped.
- **Risen** (60 health) get back up only under the full Blood Moon, or near a Bonesetter.
- **Wraith:** 120 health, a claw every 800 ms, one pip; only magic and Paladins hurt it once the pip is gone; it slips away after 22 s from a man who cannot hurt it. The owner has twice asked for fewer of them.
- **The Hollow's half-flood opening** (`openRamp`) acts on generated waves only; the campaign's are written by hand.
- **The ice drake is deleted;** the Frost Owl has its place. Every Rime foe is frost-proof and takes 1.25x from fire.
- **Sea monsters** are neutral. The Kraken is parked: no more work unasked.
- The Hollow King and the Rime Jarl wait for the owner's bosses pass.
- **A foe climbing out of the ground does nothing until it is up** (2026-12-27): no shot, no claw, no standing off. Nothing can hurt it then either.
- **Sea monsters can't catch fire. A Kraken called up in Free Play with no wave on stays until it is killed** or the field is swept.

**See also:** `foes-look.md` (pictures and clips; "the Harpooner's rope": `art/briefs/rime-new-foes.md`), `art/briefs/hollow-new-foes.md`, `weather-and-time-of-day.md` (the Blood Moon, the blizzard), `balance-and-waves.md`, `campaign-and-map.md` "The Rimewater campaign", `boards-and-scenery.md` (ice, coasts), `towers.md` (what kills what).

## The necromancer is the Hollowfen's now (from "The headless player and the price pass")

**The necromancer is the Hollowfen's now, and no foe leaves bones** (owner, 2026-12-26: "take the necromancer out of greenwood and put him in the hallowfen. It doesn't really make sense narratively for them to be there ... we can drop the little skeleton
leftovers for each enemy too"): `necro` is `faction: "hollow"`, out of every Greenwood wave and Free Play's Greenwood army, in Free Play's Hollow Court. In the campaign he comes from Abbeymere (Hollowfen 7) on, 3-5 waves a level, at the tail of bones, archers or ghouls, in
the Bonesetter's place in seven of them. `src/render/remains.js` is deleted; `g.corpses` only REMEMBERS where this wave's fallen lie (never drawn, emptied when the wave ends). He raises Risen, Ghouls and Barrow Archers (`CORPSE_TYPES`; the Greenwood's types stay for mixed sandbox
armies), never a Risen already pulling itself together (`reforms`). So the Head Necromancer's own `raiseEvery`, dead until now, works at Wightwood (Hollowfen 8). 8 ordinary players, up to 3 tries, first tries won before -> after: Greenwood 103 -> 99 of 120, Hollowfen 93 -> 94
(both within the dice; Ravenscar, Greenwood 12, 6 -> 4 of 8 and Blackbriar, Greenwood 13, 8 -> 5; the Throne of Dust, Hollowfen 15, 6 -> 4; Wightwood 5 -> 8). Saves in `scripts/player/saves/` not re-made. Pending the owner's play.

## Necromancers don't drag a wave out (2026-11-17, owner request)

"Frequent jam ups at the ends of rounds where they stay back and just resurrect everything on the
board a little at a time." The owner picked two fixes, held a third ("maybe 5", a raise reach again)
until they have played these. Provisional.
- **A stand-off foe walks on once his column is gone:** `columnSpent` (update.js) is true when no
  living rank and file (`inColumn`, not `revived`) is within `COLUMN_SPAN` 260 of road of him; then a
  `standOff` foe (necromancer, magister, gravecaller) stops hanging back and marches into your line.
  Mid-wave nothing changes. Archers instead stand at most `ARCHER_STAND_MS` 15 s (owner, same day;
  `STAND_MS` 30 s stays for the stand-off foes; Iron / Hollow `--endure` seeds 1-2 flat: 10718 / 10735,
  11363 / 12320). Archers do not get the walk-on rule: giving them the same rule made Iron / Hollow ~12%
  harder (seeds 1-2), and letting them walk on mid-wave too (the magister's `columnGone`) +17% / +39%.
- **His risen fall with him:** a raise stamps `u.raisedBy` with the necromancer's id; when he dies
  (dealDamage, actions.js) each one still standing (or climbing out) crumbles, no bounty
  (`g.risenFell` counts them: 44-66 a Goblin Warrens run).
- Measured `--endure`, seeds 1-2: the Goblin Warrens' swarm doctrine played ~3% faster in all
  (necromancer waves 10-30 s shorter, e.g. wave 5 77 -> 49 s), castle damage flat (526 / 614 ->
  576 / 526); Iron flat (better doctrine 10812 / 10755 -> 10326 / 10777); Hollow 10936 / 12185 ->
  12229 / 12551 (the gravecaller walks on too; mixed). None stuck.
- **He walks; soldiers fight the dead first** (owner, 2026-11-27, provisional): no `standOff` on the
  necromancer now; he raises the NEAREST of the wave's dead within `NECRO_REACH` 250 steps ALONG THE ROAD of him,
  ahead or behind (update.js, `c.dist - e.dist`; was the newest, whole board). In runMelee
  every band but the hero takes a free risen (`freeRisen`) before any other foe, and a man holding a necromancer
  lets him go for one, so he slips past behind his dead. `necro-reach-lab.html` draws the reach on a board.
  gw5 `--endure` seed default: at 250, swarm 762 -> 960, burst 610 -> 794 (one run each; at 200 it was 864 / 561).
- **Spread through the wave** (owner, same day: "3 spawn at the very end of a wave ... more mixed in", one at
  the end is fine): `raisersLast` (waves.js) merges a wave's necromancers into one group `clock: -2`, and
  startWave spreads it over the road queue (`raiserAt`, actions.js: one at 60%, two at 35% / 80%, three+ evenly
  from 30% to the end, `RAISER_SPREAD`); `packRange` 110 keeps him at his troops' pace. Most come out with 50-65
  foes within 3 s of them. Goblin Shaman hp 132 -> 165. `--endure` seed default, before today -> now: gw5 swarm
  762 -> 1036, burst 610 -> 943; Cinderholt 586 / 371 -> 621 / 445.
  Then (owner, same day: "he's ending up in front of the hordes") `paceK` 0.87 (enemies.js, read after the
  `packRange` pace in update.js): he walks 13% slower than his company, so he drifts back into it. gw5 seed
  default 1036 / 943 -> 1001 / 691.

**The Gravecaller walks like the necromancer** (owner, 2026-11-29; a march-on rule like the archers' was tried first and dropped): no `standOff`; `packRange` 110 + `paceK` 0.87;
spread through the whole wave by `raisersLast` (waves.js `raiser`: raises or tolls up dead, not a boss, not a horn
from the wood; he left the Hollow's `gather`); the Risen he tolls up are `conjured` and count as the dead for
`freeRisen`, so soldiers fight them first and a man holding him lets him go for one. Still tolls 10 Risen just ahead
of himself every 5 s. `--endure` seeds 1 / 2, old -> new (swarm / burst): Cairnfields 1293 / 277, 1324 / 213 ->
1385 / 345, 1384 / 291; Lichgate 1005 / 821, 1524 / 1076 -> 1711 / 919, 1429 / 972; Throne of Dust 1702 / 1284,
1403 / 821 -> 2104 / 881, 2165 / 1581; Dead Weir 2904 / 856, 1899 / 630 -> 1725 / 574, 2162 / 541. None stuck.

**The Gravecaller too** (owner, 2026-11-29): his stand-off (100 from your soldiers) holds only while some of his column
on foot is further down the road; the Risen any caller TOLLED up (`u.calledBy`, set in the summon loop) don't count, or
he would never walk on (update.js `frontOf(g, tms, true)`). He keeps tolling as he marches. `--endure`, old -> new
(swarm / burst): Cairnfields 885 / 293 -> 1047 / 360, Lichgate 1389 / 1164 -> 1197 / 1141, Throne of Dust 1776 / 1835
-> 1776 / 1328, Dead Weir seeds 1-3 1837 / 720, 1683 / 643, 1882 / 785 -> 2953 / 568, 1899 / 630, 1920 / 584.

## The necromancer's, the wraiths' and the corpses' earlier steps (from "Regen, Wren, shamans, the dock")

- **Necromancer stands off and raises at full health** (owner, 2026-10-05, provisional):
  raise reach infinite (any of the wave's corpses on the board), every 3 s
  (`raiseEvery` 3000), the first at once, raised at FULL health (was half; the
  bounty is still half); the clock restarts only when a raise lands, so he is
  ready the instant a corpse exists. `standOff: 100` (enemies.js; update.js):
  like an archer he halts while any friendly soldier or hero is within 100
  (archers 98-100 now, same `pauseLeft` budget, 30 s since 2026-11-08), but he never shoots. He was
  `atk: 0`, but soldiers still seized and beat him while he never struck back
  (owner, 2026-11-07: "militia took them out no problem"), so he now has
  `atk` 30 every 1100 ms (his fight sheet plays it); gw5 `--endure` seeds 1-2
  barely moved (swarm 155/149 -> 155/203, burst unchanged). Measured `--level gw5 --endure`: swarm 58 -> 119,
  burst 957 -> 1121 castle damage (noisy). Ordinary towers never had a prey
  priority (`pickTarget` follows the tray's order only); the Covert's contract
  orders (Support / Healers / Raisers ...) are its tray choices and stay.
- **Necromancer buffed** (owner, 2026-09-30; the figures below are the older ones): hp 420 -> 700, raises every
  3.8 s (was 6), up to 5 fallen a cast (was 3) within 400 (was 150; later rounds of buffs: 170, 260, 400). gw5
  swarm doctrine 100-135 -> 165-254 castle damage; provisional.
  He also walks BEHIND his wave's groups now (`raisersLast`, waves.js), so
  there are fallen to raise; speed 52 -> 44 (Ironclad 55 -> 47), his reach 260 -> 400
  (the fallen lie ahead of him), and ironclads, boar riders and trolls now
  leave corpses too (`CORPSE_TYPES`, actions.js: before, a necromancer walking
  with ironclads had nothing to raise).

- **Raised foes are bone** (owner, 2026-09-30): the rigs' `revived` variant (`revive` + `boneify`, render/rigs.js) turns flesh to ivory bone with rib-like bars, cloth to dark rags, eyes left witch-fire green. Done on the finished bake, so every rig gets it; see it with `hrd-lab.html?m=[["orc",0.32,0,{"revived":true}]]`.
- **Corpses lie only for their wave** (since 2026-12-26 they are never drawn, only remembered; `remains.js` and `dissolveCorpses` are gone) (owner, 2026-10-01; before that they never faded and piled up): each carries the wave that felled it (`wave`); clearing a wave (or a sandbox summon fight) sets them dissolving (`dissolveCorpses`, update.js: `fadeAt`/`fadeMs` 1800 ms, `remains.js` drops the bones out piece by piece), and a necromancer raises only corpses of the CURRENT wave that are not dissolving. A raised body is untouchable while it climbs out (`isRising`, towers.js: no tower, band, skiff, blade or castle archer targets it and `dealDamage` ignores it until `riseAt + riseMs`, owner 2026-10-01; wraith risings too). The fallen a necromancer can raise (goblin, wolf, orc, ironclad, boar rider, troll; never a boss or champion) lie where they fell until raised, (raised at full health since 2026-10-05) (`CORPSE_CAP` 120, oldest give way, actions.js) and rise slowly (`NECRO_RISE_MS` 2200, update.js: held on the spot, sunk and faded in as a wraith's rising is, then they walk) and are drawn as a scatter of bones (`render/remains.js`; `hrd-lab.html?c=1`).
- **Fewer wraiths** (owner, 2026-10-01: "pretty hard"): the Hollow script's four wraith waves 6/7/10/7 -> 4/5/7/5 (war-waves 6, 11, 14, 17) and the endless roster's wraith cost 3 -> 4 (rarer). Still not fielded before wave 5 of a level (ghouls stand in). They also never stream in closer than 1.5 s apart (`minGap` on the enemy, waves.js `gapFloor`): the swell used to bunch the Cairnfields' nine into one lump. Provisional.
- **Fewer, weaker wraiths; the Brazier Wheel burns them** (owner, 2026-10-02): the script's wraith waves 4/5/7/5 -> 3/3/5/3, the endless roster's cost 4 -> 5, `CROWD_WEIGHT` 0.45 -> 0.3, blow `atk` 26 -> 23 (~-11%). The Brazier Wheel's three stat blocks carry `scorchHaunts` (towers.js): its flame ring (magic, already) now also targets and strikes a `haunts` flier — the wraith — though the wheel stays blind to every other flier (`pickTarget` and the nova loop in update.js). Provisional.

## The Bonesetter, the Keening Widow and two endless waves (from "The headless player and the price pass", 2026-12-23)

**Two new foes are in** (owner, 2026-12-23: "Lets get them in the game"; `src/engine/court.js`, `art/briefs/hollow-new-foes.md`, `court-lab.html`): the Bonesetter (Risen felled by steel within 85 of him rise once at any hour, 90% health under the moon; from Saltgrave) and the Keening Widow (her wail makes soldiers let go and back away 1.6 s, Paladins stand fast; from Drownholm). `written`: never in Free Play. The chapter plays no harder with them: whether it should bite more is the owner's call. The Head Necromancer's raise does nothing (no Hollow foe is in `CORPSE_TYPES`). Pending the owner's play.

**Two endless waves fixed:** a wraith slips after `SLIP_MS` 22 s from a holder who cannot hurt it (update.js), and the blood moon mends the Hollow King and the Head Necromancer at a fifth (`moonMend`, enemies.js).

## The Hollowfen bites (2026-11-09, owner request)

"Hallowfen was way too easy for my first level there." Provisional, pending
the owner's playtest. The sims agreed: the whole chapter bled ~500-600
castle damage (`--chapter hollow --endure`, seeds 1-2, better doctrine), the
Grave Road 6-7, all in its first two waves; the Iron Marches bleed ~8000-9000.
- **Risen get back up** (owner's pick): felled by a PHYSICAL blow (arrows,
  stones, plain steel, traps) a Risen pulls its bones together where it fell
  `reformMs` 2000 later at `reassemble` 0.5 of its health and half its
  bounty, once (enemies.js; `dealDamage` marks `e.reforms`, update.js's death
  loop raises it with the necromancer's rising: untouchable while it climbs,
  then `revived`, bone-pale). Magic, fire and holy (Paladin) blows put it down
  for good. Its magic resistance stayed 0.4 (owner), then 0.25 (owner, 2026-11-20). The Gravecaller's and
  Hollow King's conjured Risen reassemble too. `sim.mjs` prints `reformed`
  (~800-1800 a Grave Road run). Field Guide row "On death".
- **Tougher chaff:** Risen hp 44 -> 60, Ghoul 72 -> 95.
- **The Grave Road** (hl1) window 1-12 -> 2-13 (gold 400, push 2.0 kept).
  Less gold or more `push` only loaded its first waves; grave mist did nothing.
- Measured, seeds 1/2: chapter 490 / 604 -> 3941 / 3871, all 15 held, none
  stuck (the swarm doctrine bleeds 300-800 on most levels now, the burst one
  100-470; the Dead Weir 451 / 746 is the worst). The Grave Road 6-7 ->
  132-156, still the chapter's gentlest (Saltgrave ~350). Reassembly alone
  moved the Grave Road only 7 -> ~15: the sim's halls are mostly wizards,
  catapults and Paladins. Levers: `reassemble` / `reformMs`, the two hp
  figures, hl1's `window`.
- **The flood** (owner, 2026-11-10: "this should be the flood of enemies
  chapter"): Risen 60 -> 75 (back to 60 the same day, owner: "too far with
  the buffs on the skeletons"), Ghoul 95 -> 115, the Hollow's `crowdScale` 0.6
  -> 0.85 (factions.js; the crowd grows with the war-wave, so it adds most on
  the late levels). Measured without the wraith change, seeds 1/2: 8196 /
  7906, all 15 held, none stuck (Iron ~8000-9000).
- **Wraiths** (owner, 2026-11-10): hp 95 -> 143, speed 78 -> 98, a claw every
  720 ms (was 900; the owner gave no figure, so +25% like the speed).
  Then (owner, same day: "the wraiths are too strong") hp 143 -> 120 and the
  claw back to 900 ms; speed 98 and the pip kept. Next levers if still too
  much: only half their kills rise, or `BROOD_CAP` 24 -> 12 (update.js).
  With the Barrow Wight, seeds 1/2: 8922 / 9127 -> 7993 / 8743, all 15 held
  (the Dead Weir ~1120 -> ~920, the Throne ~830 -> ~640). Then (owner, same
  day: "feels pretty good") the claw to 800 ms, and the Plague Ghast got
  `mres` 0.35 (it had none), and the Grave Amalgam the same way: armor 0.2 ->
  0, `mres` 0.2.
  Then `guard` 1 (owner, same day: "kept getting taken out by early magic
  towers"). A pip like every other (owner): only a physical blow breaks
  it, magic and burns do nothing while it stands. `dealDamage` checks the
  shield BEFORE the wraith's "physical passes through" rule, so arrows and
  plain steel strip a wraith's pip though they can't hurt it after. And the
  ground-only halls' PHYSICAL blows reach a wraith while it has a pip
  (`lowShield(e)`, engine/towers.js: `haunts` and `guard` > 0): the
  catapult and Bladewheel aim at it (pickTarget), stones' splash and spikes
  strike it, Powder Works shards too (fragVictim); once its pips are gone they
  ignore it again. Traps still never touch a flier. Checked headless: a
  catapult and a Bladewheel take a wraith with a pip, none without.
  With the flood, seeds 1/2: 8525 / 8332, all 15 held, none stuck (the Grave
  Road ~200, the Dead Weir ~1070, the Lichgate ~810).
- After the rollback (Risen 60, toll 10, with the Gravecaller's hiding,
  pips and the wraith changes), seeds 1/2: 8588 / 8751, all 15 held.
- **The Gravecaller hides in the flood** (owner, 2026-11-10; since 2026-11-29 he walks like the necromancer, see "Necromancers don't drag a wave out"): 10 Risen a toll
  (25 for a few hours: the chapter simmed ~36000, 15 ~18500), packed into ~80 of road ahead of him (update.js summon loop, so a
  caller standing off never raises them behind your line); he walks amid the
  wave's biggest column (`gather: ["gravecaller"]` on the Hollow faction,
  waves.js gatherMore) at its pace (`packRange` 110) and halts `standOff` 100
  from your soldiers (the necromancer's code and 30 s budget). Two on the
  script's war-waves 15 and 17 (they come out a quarter and three quarters
  through the column, so their bells ring on their own clocks); the roster
  keeps cap 1, which genWave lifts to 2 from ten waves past the script.
  `CROWD_WEIGHT.gravecaller` 0.1 -> 0 so the swell never makes three.
  Then `guard` 3 (owner, same day): three blue pips, never refilled; each
  physical blow takes one, magic and burns glance off until they are gone
  (the Covert's blades slip under them).

## The Hollow opens on half a flood (2026-11-10, owner request)

"Couldn't even get past the first wave ... Bellmarsh. We do need to drop
flood count for earlier waves then let it ramp up as the level progressed."
Bellmarsh's wave 1 was 26 Ghouls (115 hp, speed 138) and 44 Risen against
550 gold: the level's `push` 1.5 applies unwarmed from wave 1. Now the
Hollow faction has `openRamp: { from: 0.5, waves: 6 }` (factions.js; waves.js
`openRamp`, after `push` in the campaign chain): its rank and file (crowd
weight 0.9+, Risen and Ghouls) march at half their count on a level's wave 1,
+10% a wave, whole from wave 6. Each thinned head pays 1/k more, so a wave's
purse stays the same and the halls still rise (`s.pay` above 1 now applies
too, update.js spawn). Measured `--level ... --endure`, seeds 1/2, better
doctrine, against the Log Roller build: wave 1 bleed Grave Road 67-69 ->
24-26, Saltgrave 30-57 -> 1-25, Causeway 41-52 -> 5-20, Bellmarsh 32-55 ->
3-22; level totals Grave Road 203 / 212 -> 148 / 158, Saltgrave 525 / 613 ->
461 / 461, Causeway 467 / 487 -> 454 / 435, Bellmarsh 483 / 569 -> 482 / 564.
(Without the purse kept, Bellmarsh's late waves bled ~2x: fewer kills, fewer
halls.) Levers: `from`, `waves`.

## The Barrow Wight (2026-11-10, owner request)

A heavy wraith, `wight` in enemies.js (Hollow). Provisional, pending the
owner's playtest. Everything the wraith is (flies, `holyOnly`, `haunts`,
`swarms`, `raisesOnKill`) with hp 600, speed 75, mres 0.35, `guard` 3 (pips
like every other: only physical blows break them, magic waits; the
ground-only halls reach it while it has one, `lowShield`), a blow of 60
every 1800 ms, castleDmg 4, bounty 45. **Life drain:** `drain` 0.5 heals it
for half the harm each blow does (`drainOn` in update.js, at all three places
a foe's blow lands: a held foe on its holder, a ranged band's holder, a
swarmer's claw). A soldier it kills rises as a WRAITH (`raisesAs`, read by
`raiseFrom`; the brood cap counts that type). Rare: `minGap` 4000, one on the
script's war-waves 15 and 17, the roster at cost 20 / cap 1 (2 from ten
waves past the script), `CROWD_WEIGHT` 0; `firstWave` 8 with two ghasts
standing in. First seen late on the Sunken Causeway; 3-7 a level after.
Figure: the wraith's painter (`hbWraith`) at h 34, darker, cold blue eyes,
bronze weed and a tarnished circlet (`p.crown`, rigs-hollowbeasts.js).
Field Guide rows "Life drain" and "Its kills". Measured `--chapter hollow
--endure`, seeds 1/2, better doctrine: 8588 / 8751 -> 8922 / 9127 (+4%; the
Barrowdowns ~420 -> ~645, the Reedmaze ~620 -> ~890), all 15 held, none stuck.

## The Hollow King, wraiths and Gravecallers (from "Enemy company rules")

- **The Hollow King** tolls 50 Risen every 10 s, the first at once
  (`summonFirst: 0`; the Gravecaller has the same instant first toll).
- **Wraiths bunch up** (`swarms`): any wraith within 34 of a friendly soldier
  stops and claws at it, blocker or not, so several can be on one knight and
  each kill raises another (update.js). A 22 s budget (`clawLeft`) stops a
  stalemate. Never a River Watch skiff (owner, 2026-11-20). Only wraiths do this: every other foe is held by at most one
  soldier per soldier (`blockedBy`), measured at max 6-9 held at once in the
  Hollow sims, and walks past the rest. Barrow archers and crossbowmen also
  stand still while a soldier is in reach (the archer rule above).

- **Wraith** (`holyOnly`, `haunts`, `raisesOnKill`): flying, and every
  PHYSICAL blow passes through it (arrows, stones, traps, plain/berserker
  knights); magic hurts it less its `mres` 0.25 (was 0.4) — wizards, fire, poison, and the
  Paladin tree, the only knights that can (`dealDamage`'s `holy` argument). Knights can block and fight it and it hits back; a knight it
  kills rises as a new wraith (`raiseFrom` in update.js, capped at 24 alive).
  The sim commander cannot play this puzzle (it never places paladins where
  the wraiths come), so wraith waves are what bleeds the Hollow in the sim;
  scripted counts were cut to 3-5 and CROWD_WEIGHT to 0.25 to keep it a check,
  not a wall. Pending the owner's playtest.
- **Gravecaller**: ten Risen a toll (25 briefly on 2026-11-10: ~4x the bleed). It is the Hollow's engine; the late
  script keeps callers to 1-2 a wave and the roster cap at 1 for that reason.

## Zones IV and V (owner's direction, 2026-10-03)

The plan is `art/ZONES-4-5.md`: zone IV the Rimewater (a new faction, the
Rime Clans: a frigid sea country with mid-level LANDINGS on about half the
boards, BLIZZARDS, and TOWER FREEZERS); zone V the Ashen Reach (fire
biome; the Lord Marshal returns with the Iron remnant, the goblin horde,
dragons and some new foes). A story layer is sidebarred for later.

**Zone IV mechanics are built** (engine only, behind data no campaign level
uses; existing levels sim byte-identical). Read the headers of
`src/engine/rime.js` (landings, frost shroud) and `src/engine/weather.js`:
- **Landings:** a realm's `landings: [{ at, from, beach?, sail? }]` (at = a
  road fraction or [col,row]); the faction's `landings: { warWave: [groups] }`
  / `landingGen` say who sails. `waves.js landingsOf` marks the groups
  `landing`/`ship`; `startWave` queues ONE longship a wave (puts out at 45%
  of the spawn time, ~5 s on screen, horn + red ring at the beach). Once
  its party is ashore it backs off and rows out the way it came (owner, 2026-11-18;
  render only: the `beached` effect carries `hold` / `out` / `sx, sy`, rimefx.js). The ship
  is a `swimming` foe towers and skiffs can hole; the party lands scaled by
  the hull left. A board with NO beach gets NO landing party (owner).

- **Frost shroud:** foe flags `freezeEvery/freezeRange/freezeFor` (the Rime
  Seer 9000/130/4500); a frozen hall stops everything through
  `fights(t, g)` (build.js) instead of `isBuilt`; every hall thaws the same
  (owner: no fire bonus); a frozen hall's soldiers stand still but RELEASE
  the foes they held (`releaseHeld`, rime.js); a stunned, silenced or
  burning seer can't cast; freezers are prey for the Covert. During a
  blizzard ground-only halls may hit the low fliers (`groundHitsLow`).
- **Cold-hardy** (owner): every Rime foe is `frostProof` — the Frost Altar's
  slows (every form), the frost nova's freeze and Permafrost's brittleness,
  Absolute Zero's cold DoT do nothing to them; the nova's blast damage still
  lands; non-frost slows (spikes, caltrops, Earthshaker, Harpooners, the
  Moon Prism's beam, Osric) still work.
- **The roster** (enemies.js Rime section, behaviour in rime.js):
  `berserker` (`rage`, `e.raging`; the frenzied sheet past half health),
  `rimerider` (wolf rider; half the time the rider marches on as a thrall,
  `deathSkin: "rimewolf"`), `skald` (the Marshal's banner seam as a
  war-chant, walks amid the biggest group via `gatherMore`), `frostgiant`
  (`stomp` dazes soldiers), `icedrake` (flier), boss `rimejarl` on a
  war-mammoth (trample, shroud, `callLanding`).
- **Sea monsters are NEUTRAL hazards** (owner, 2026-10-04;
  `src/engine/serpent.js`, `water: "any"`, left out of a board with no
  water): they never cost a life (`castleDmg` 0), attack whatever is near
  the water — foes, soldiers, the hero, skiffs; halls only when no creature
  is in reach — and never hold a wave open (once the hostile army is done
  every monster dives and leaves). A foe a monster kills pays nothing;
  killing a monster pays its bounty. Towers rank a monster below every
  hostile foe unless it is holding one of ours (`e.menacing`); wards,
  banners, pack pace and healers skip them (`neutral`). `seaserpent`
  swims a river (or the coast) submerged, only skiffs reach it; it surfaces
  by prey and SEIZES it (maul 40 x sqrt(mult)), or coils a hall. `kraken`
  roams like the serpent (coast first) with a 9000 hp body (x the wave; 4%
  per tentacle cut) and surfaces where a tentacle can reach someone: up to
  4 `krakenarm`s (130 hp x the wave) each seize a random one of the six
  nearest creatures and squeeze 12 x sqrt(mult) every 900 ms, smash a hall
  if no one is in reach, sink after 12 s. A SEIZED soldier (`u.seizedBy`,
  `seaHold` in runMelee) or foe (`e.seized`, treated as held) strikes the
  monster at its own pace and is freed when it dies. zoneStats: grabsFoe,
  grabsFriend, freedFoe, freedFriend, armsCut, killsFoe, killsFriend.
  Test boards `rimefjord` (river + beach), `rimeriver`, `rimedry`.
- **Rigs:** `rigs-rime.js` (thrall, huscarl, berserker/berserkerRage,
  rimeseer, skald with a chant sheet at walk 4-7, rimejarlfoot, and the
  exported `rimeJarlRider` part; joint set `rime`), `rigs-rimebeasts.js`
  (rimerider, rimewolf, frostgiant, icedrake, the mounted rimejarl,
  seaserpent, kraken, krakenarm). rimefx.js only aliases a type that has
  no rig yet.

- **Playtest previews in Free Play** (owner, 2026-10-04): the Rime Clans
  are merged into FACTIONS (`preview: true` keeps them out of "Every
  Army"), the four rime boards are a "IV. The Rimewater (preview)" group,
  and two presets exist: "The Rimewater" (rimewatch, the Rime army, 1000
  gold, 50 lives: the army is untuned) and "Ashen Eruptions" (the Ember
  Wastes under eruptions). A preset may bring its own `realm` (fromPreset).
  The lives chip's max reads the sandbox's lives in Free Play.

- Test faction `rime` (src/data/faction-rime.js) and board
  `rimewatch` (src/data/realms-rime.js); placeholder art in
  `render/rimefx.js` (longship, telegraph, ice shell, rig aliases to delete
  when `rigs-rime.js` exists) and `render/weatherfx.js`. `rim-lab.html`
  steps the real engine and snaps it (`?wave=&snaps=&towers=&squall=&crop=`).
- `node scripts/sim.mjs --free rimewatch rime --window 1,18,15 --gold 600
  --endure`; flags `--no-landings --no-weather --no-freeze`, `--window f,t,n`,
  `--gold N`. The wave preview shows a landing party as its own chip with a
  ship badge.

## The Harpooner, the Tusker and the Frost Owl; fire (from "The headless player and the price pass", 2026-12-23)

**Three new Rime foes are in** (owner, same day; `art/briefs/rime-new-foes.md`, "IN THE GAME"): the **Harpooner** (`haul`: his rope drags a soldier off the line, who lets go of whoever he held; from
Bergwater), the **Tusker** (`blubber`: a blast's spread does 40%, logs stop on him; from Frostmere) and the **Frost Owl** in the ice drake's place everywhere, Free Play too (`airline`: straight from the wood to the
gate, path.js `airPos`; `faint`: halls make it out at two thirds of their reach). The ice drake is deleted (owner, 2026-12-23: "ice drake is being removed form the game"; its figure is in git history). PixelLab figures, `scripts/build-rime-horde.sh` -> `newfoes/rm_<foe>.js`. Harpooner and Tusker are `written` (campaign waves only). Pending the owner's look.

**Fire bites the Rime Clans** (owner, 2026-12-23: "make fire stronger", having brought fire halls against them): `fireBane` 1.25 (1.5 for an hour, then "lets do 25"; enemies.js `FIRE_BANE`) on every raider and longship, not the sea monsters: burns, burning
ground, fireballs, Dragonbreath and the Brazier's ring (update.js `scorch`); bombs and burning stones only through the burn they leave. Shields still stop it all. `play.mjs` genes `only` (kinds) and `ban` (forms) make a player keep to a
kind of army: on Frostmere (Rimewater 11) mages, knights and archers alone lose at wave 15 (56 Huscarls behind shields) whether fire or lightning; catapults and traps are what hold it.

## The owner's answers after the speed pass (2026-12-27)

- **"Wait until they're up":** `rising` in update.js's `moveFoes` holds back the shot, the stand-off and the wraith's claws. A Barrow Archer used to get two arrows off from inside the ground.
- **The Kraken: "Stay until killed."** Only under `g.summonFight` (called up between waves): at the water's end it turns and swims back (serpent.js `krakenTick`). In a wave it still leaves with the last foe.
