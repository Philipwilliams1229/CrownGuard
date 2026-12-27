# The halls' rules and numbers

Split out of CLAUDE.md on 2026-12-27, word for word. Prices and footings first, then hall by hall. The numbers in force are always the ones in `src/data/towers.js`.

**Newest rules** (where two notes below disagree, these win)
- **Prices:** level 2 costs 1.2 x the hall, level 3 1.8 x (2026-12-22). Paths and finals keep the 2026-09-29 raise.
- **The Trebuchet line** reloads twice as slowly with a blind circle of 110 (2026-11-30). **The Rimecaller** reaches 72, its finals 76.
- **The Covert:** two tents at most; no flag; a new mark only inside its range.
- **Falcons** take new prey only inside the hall's range (2026-11-09), then chase it anywhere.
- **The Powder Works** was cut twice on 2026-11-30. Dragon's Breath is gone: the Flak Crew has its place, and since 2026-12-03 it throws at fliers only.
- **The Log Roller** no longer pierces armor, loses speed with each body, and breaks on a siege ram.
- **Traps** are laid only in a wave; strips and jaws last, bombs go off once.
- **Knights Errant** took the place of the Berserker path. The ids did not change (saves).
- Halls stand by their real footing. The old 15-unit circle and `reach` are gone.
- Slows go through `slowFoe`, a burn is signed with its hall, and a new hall clock must be added to `settle`: `CODE-RULES.md`, "The engine".
- A path's or final's `desc` is 100 characters at most.
- **Fires stack** (2026-12-27): the hottest whole, a second hall's at half, a third's at a quarter, three at most, a hall never with itself. **Marks never do:** the strongest, for its own time.
- **A Trapsmith's new traps take the place of those he laid before his path or final.** Skill ranks reach the Skyknight and the Log Roller.

**See also:** `halls-look.md` (pictures), `effects.md` (blasts, flames, rings), `campaign-and-map.md` "Tower XP and the hall unlocks" (when a hall is learned, when paths open), `heroes-and-soldiers.md` (how any soldier fights), `balance-and-waves.md` (measuring: `bench-hall.mjs`, `bench-table.mjs`), `weather-and-time-of-day.md` (what a storm does to halls), `foes-hollow-and-rime.md` (frozen halls).

## Prices (from "The headless player and the price pass", 2026-12-22)

**Prices** (owner: "some upgrades are cheaper than the base tower, and that feels wrong"): level 2 = 1.2 x the hall, level 3 = 1.8 x (towers.js; paths and
finals unchanged). Provisional. Per gold a path or final still adds about a third of what a new hall does; a 25% path / final cut and a 15% surcharge on every
4th+ hall of a kind were tried: neither stopped the many-halls plan on its own.

## Costs, reach and the first two seconds (from "Balance and testing")

- The later levels of every hall cost more (owner, 2026-09-29: "They're
  pretty easy to get early on if you play it right"): level 3 ×1.15, the
  paths ×1.3, the finals ×1.5, rounded to 5; levels 1-2 unchanged. A hall's
  full climb went from 1200-1450 to 1610-1930.

- Every hall's reach was cut by a quarter (owner, 2026-09-29): `range`,
  `mRange`, `auraRange` and `minRange` in towers.js ×0.75, `RALLY_RANGE`
  96 → 72; range 0 and the whole-map 900/999 halls, hall spacing (`reach`)
  and lightning's jumps (`arcRange`/`chainRange`) untouched.

- A new hall holds its fire (shots, auras, its knights/blades/skiffs) until
  its build animation puts its person in, about 2 game s after purchase
  (`src/engine/build.js`: `buildClock`, `isBuilt`, `t.readyAt`); the sims
  include it. Upgrades never hold fire. It tipped one map: The Cairnfields
  (hl4) went 750 → 850 start gold to absorb it — PROVISIONAL, pending the
  owner's playtest (more gold is not monotonic in the sim there: 800, 900
  and 950 each lost seeds that 850 won).

## Halls stand by the shape of their base (2026-11-18, owner request)

"Smaller bases can be built in smaller places, bigger bases take up more space." Before, every
hall kept one 15-unit circle (30 between any two, 48 from the road's centre). Now each hall has
a FOOTING, an ellipse measured from its art (`scripts/hall-footprints.mjs` -> `src/data/hallfoot.js`,
read by `src/engine/footing.js`; rerun the script after changing a hall's ground-level art). The
owner's calls: room for the hall's WIDEST form, so an upgrade never collides; the true shape side
by side even where big halls now need more room than before; a little room front to back
(`TOP_K` 0.5). Two Archer halls: 34 apart side by side (was 30), 25 front to back (was 30); a
Covert / Knight / Gold Works needs more, a Bladewheel less. The road, rivers, sea, ponds (now an
ellipse, not a box) and scenery test the footing too. A tap picks the NEAREST hall within 30
(`towerNear`). The Covert's blades wait clear of neighbours' footings. `roadClear` now only picks
the narrow ground art; `reach` is gone. Greedy packing, old -> new halls on a board: Bladewheel
~350 -> ~390, Archer ~205 -> ~240, Knight ~205 -> ~175. `sim.mjs` now places by kind; `--endure`
seed 1, better doctrine, old -> new: Greenwood 3480 -> 3594, Iron 10885 -> 10585 (noise; all held).
Pending the owner's playtest.

## Smaller blasts, a slower catapult that loads by hand (2026-11-17, owner request)

Provisional ("we'll see how that feels"). `aoe-lab.html` showed every blast PICTURE is exactly
as wide as its damage circle (the picture squashes to 0.7 tall; the damage circle is round), so
the owner cut the AREAS: every wizard `splash` halved (55-76 -> 28-38), every catapult throwing
step's x0.75 (58-105 -> 44-79). Catapult levels 1-3 reload x1.25 (`rate` 2600/2500/2400 ->
3250/3125/3000; the Trebuchet line unchanged). Its stones leave no scorch now (update.js; the
dust burst stays). The reload shows it: the arm is winched down by `COCK_END` 0.5 of the reload,
then the engineer stoops, lifts a stone from beside his feet and heaves it overhead into the cup
(fig-engineer.js `winchLoad`, `LOAD_PICK`; halls/catapult.js `loadPlan`, the stone flies the last
`LOAD_FLY` 200 ms); only then is it loaded. The trebuchet loads its sling the same way. The cup
is bigger (hall-catapult.js `armInto`). `--endure` seed 1, better doctrine, old -> new: gw3 33 ->
82, ir3 425 -> 557 castle damage (all held). The raise-dead ground (rings.js `graveS`) is turned
earth now, not near-black, and fades in over the first 40% of the rise.
**The Trebuchet line reloads twice as slowly** (owner, 2026-11-30: "Theres like no tradeoff for his huge range"):
Trebuchet / Earthshaker / Comet Sling `rate` 4200 / 4400 / 4200 -> 8400 / 8800 / 8400 ms, blind circle `minRange`
75 -> 110 (catapult levels 1-3 keep 52). Bench (x3 hp, seeds 2) crowd / armor: Trebuchet 68 / 27 (not benched before; below
its own level 3, 101 / 34), so (owner: "bring it up to 90, but ... a bit weaker") its stone 200 -> 260 and blast 66 -> 73:
93 / 39, Earthshaker 194 / 87 -> 105 / 47, Comet Sling 244 / 117 -> 120 / 58. Provisional.

## Slower blasts, a softer keg, a smaller Rimecaller (2026-11-18, owner request)

"Make it so explosions propagate a bit slower. I like seeing the wave of damage emanate from the
centre." `BLAST_PACE` (update.js, the effects tick) plays boom / keg / arcane / frost / dust effects
at 0.6 speed, so the picture, the ring and its white flash (ringflash.js) all run ~1.7x longer
together. Then (owner: "I want this yes") the DAMAGE rides the wave too: a splash
shot's and the Powder Keg's blast pick their victims at the blow as before, then `queueHit` /
`blastDelay` strike each as the ring's front reaches its distance (up to ~384 ms out at the rim;
`g.blastHits`, run in the effects tick, cleared by a retried wave); a foe dead or gone meanwhile is
skipped. Burn / slow / crack land with the hit. Traps' bombs and the Powder Works' charge are untouched. The Powder Keg Run's blast AREA halved
(`logBlast` 96 -> 48; its damage 220 kept); the Rimecaller's `range` 101 -> 51 and its finals' 109 ->
55 (Absolute Zero, Permafrost Heart). Provisional. Then (owner, 2026-11-20: "touch the far side of the
track when placed on the other side") 72 / finals 76: a Warden Mage hugging the road stands 39-45 from its
centre line (footing `support`), so the far marching lane (+21) is 60-66 away and the road's far edge 71-77.

## The Stormcaller line hits harder (2026-11-21, owner request)

"Increase the lightning mage's power, he does a lot less dps than the fire mage." Provisional. An `arc`
is the number of foes a bolt strikes in all (the first included), each `arcFall` of the last. Stormcaller
dmg 42 -> 58, arc 3 -> 4, arcFall 0.7 -> 0.75; Tempest Court dmg 46 -> 64, arcFall 0.8 -> 0.85; Thunder
Sovereign dmg 125 -> 145. `bench-hall.mjs --kind wizard` (x3 hp, seeds 2), crowd / armor, old -> new:
Stormcaller 66 / 71 -> 113 / 121 (Pyromancer 130 / 80), Tempest Court 129 / 134 -> 200 / 210 (Inferno
Throne 245 / 140, Dragonbreath 190 / 115), Thunder Sovereign 181 / 198 -> 211 / 229. Lightning now trails
fire a little on a packed crowd and leads it on a sparse armoured line. Not simmed.

## Knights Errant replace the Berserker path (2026-10-05, owner request)

Provisional, pending the owner's playtest ("barbarians don't fit the aesthetic").
The Knight Garrison's path `b` (ids unchanged, so saves keep their forms):
- **Knights Errant** (was Berserker Hall): 4 plate knights, dmg 38 / 640 ms /
  180 hp (the berserkers were 20 / 320 ms / 150: same dps, heavier blows).
  Livery: gunmetal plate, forest green, brass, off-white plume (distinct from
  the base knight's steel+navy, the paladins' ivory+gold, Aldric's red, Iron's
  oxblood). Rigs `errant`, `errantRider`, `errantBow`; hall in halls/garrison.js.
- **Lancer Order** (b.a, was Wolf Lodge): the same four mounted
  (`rider: true`, `unitSpeed` 150, `errantRider` = the Iron destrier painter with
  `p.house: "crown"`); the rally slots spread wider for a horse's length.
- **Crossbow Company** (b.b, was Blood Frenzy): `count` 4 with `bows: 2` and
  flat `bowHp/bowDmg/bowRate/bowRange`. syncUnits flags the LAST `bows` units
  `u.bow` (`u.rig = "errantBow"`); `runGarrison` (update.js) runs the knights
  with `runMelee` and the bowmen with `runRangedBand` over the same units, as
  the Levy's mixed bands do, so the bolts hit ANY foe in reach, fliers included.
  Skill-tree perks scale the `bow*` stats too (withPerks, BOW_PERK).
- `frenzy` / `lifesteal` stay in the engine but no hall uses them. The old
  `berserk` and `wolfrider` rigs are still registered (rimefx.js aliases name
  them); nothing in the army draws them.
- Lab note: `shotlab.html` and `bench-hall.mjs` now need `freeplay: true` in
  the game state or the tower-XP gate refuses the paths (shotlab has it; the
  bench still reports one number for every knight form).

## The Knight Hall's flag (from "Regen, Wren, shamans, the dock" and "Heroes stand on the road")

- **Knight Halls post themselves** (owner, 2026-09-30): `defaultRally`
  (engine/towers.js) puts a new hall's rally flag on the nearest point of the
  road's centre line, slid onto the rally circle's rim if the road lies
  beyond it. A retried wave (`snapshot`) now keeps the flags you posted. New
  men step out of the hall's door and march to the flag, and the build phase
  runs garrisons (`runMelee`, update.js) so they move before the horn too.

**Soldiers too** (owner, 2026-11-20): a Knight Hall's rally flag goes on the road (`onRoadNear`,
engine/path.js: the road spot within `LANE_OFF` of the centre line nearest the tap AND within the
rally reach; a hall with no road in reach keeps the old rim clamp; CrownguardGame.jsx `postRally`),
and the militia horn musters on the road (`callMilitia` runs the call through `onRoad`). Checked
headless: 824 taps round knight halls on Thornbrook and Ironford, every flag on the road and in reach.

- **Knight rally flag reach +25%** (owner, 2026-10-02): `RALLY_RANGE` 72 -> 90 (constants.js; drawn circle, flag placement, `defaultRally`). The Covert's flag keeps 72 (`ASSASSIN_RALLY_RANGE`). Provisional.

## The Covert reworked (2026-11-09, owner request)

**At most two Covert tents stand at once** (owner, 2026-12-17: "Limited number of assassins coverts on the field. Maybe just 2"): a hall def may carry `maxOnField` (towers.js; the Covert's is 2). `atHallCap` (engine/actions.js) is checked first in `buildableAt`, so the ghost goes red, `placeTower` / `placeMasterTower` refuse, and the tray tile (and master card) is disabled and reads "2 of 2 built"; selling one frees a place. Not simmed (the sims seldom field a Covert). Provisional.

(2026-11-22, owner: the Covert keeps no light and no idle people: no lamp post, no night light, no hood in
the doorway or lookout out front; only the working blades, drawn with the bands.)

"Make the assassin class a bit better." Provisional, pending the owner's playtest.
- **No rally flag:** the reach is a ring round the TENT (`pickPrey` centres on
  `t.x/t.y`; the blades drop a mark once it is past `range` + half its body
  from the tent, so they cut for as long as it is in reach) and idle blades
  wait beside it OFF the road (owner, same day): `coverSlots` (engine/towers.js)
  tries spots round the tent, front first, then the sides, then behind, at
  22 / 30 / 38 out, keeping each clear of the road's centre line by
  `PATH_HALF` + 4 and 13 from the others (cached per tent; `unitSlots` uses
  it, `coverMuster` is its first spot, and the loop pulls an old save's flag
  home every tick). Headless, 31 tents by the road on five boards: no idle
  blade nearer the centre line than 36, 52 of 62 in front of their tent. The "Move Rally Flag"
  plank and the tap-to-move are gone for it (`ASSASSIN_RALLY_RANGE` and
  postRally's branch are dead code now). Range x1.25 on all nine steps
  (72-92 -> 90-115), and attack speed +25% (`rate` x0.8: 2000-1500 ->
  1600-1200 ms, owner, same day). Then damage and attack speed +15% more
  (owner, same day: two level-2 blades couldn't kill a Magister before he
  left their reach): `dmg` x1.15 (46-150 -> 53-172), `rate` /1.15 (1600-1200
  -> 1391-1043 ms). Headless, a Magister walking past one Covert (he is in
  its reach ~2.5-4 s; x = his wave health): level 2 kills him at x1 only
  (300 hp), level 3 at up to x3 (900 hp, was x1.5).
- **They hunt past their reach, each on his own order** (owner, same day):
  a blade takes a NEW mark only within the tent's range, but keeps after it
  until it is `COVER_CHASE` 2 x the range from the tent (engine/towers.js;
  was range + half its body). Each blade may hold his own order (`u.aim`,
  null = the hall's; `pickPrey` / `orderFilter` take an `aim`), with the
  same All / 1 / 2 / 3 row in the targets list as the skiffs and falcons
  (`crewOf` / `CREW_NAME` in CrownguardGame.jsx). A bought blade steps out at
  once (actions.js syncs a Covert's units on every upgrade; before, the new
  one came at the next horn). Headless, the Magister test again: level 2
  now kills him up to x2 (600 hp), level 3 at x3; two blades told Healers and
  Support took the chaplain and the magister walking side by side.
- **Blades slip under shields:** `dealDamage`'s 9th argument `slips` skips
  the blue-pip block (no pip spent, the cut lands whole); the Covert's cuts
  pass it, and so do its venom ticks (the poison tick checks
  `poisonSrc`'s kind). Headless: a 3-pip chaplain took 4 cuts and kept all
  3 pips.
- **Nothing stops for a blade:** crossbowmen / barrow archers take a blade
  as their mark ONLY while it is ON the road (`PATH_HALF` of the centre
  line) and fighting (owner, same day: "only if they are on the road engaged
  and fighting something"); then they halt and shoot it as any soldier.
  Headless: three crossbowmen killed two level-3 blades cutting a chaplain
  in ~6 s, and never aimed at blades idling by the tent. StandOff
  foes (necromancer, magister) never hang back from one, wraiths never claw
  one, and a ram's `rollOver` never tramples one (they cut from the side).
  Before the rework the archers shot a blade anywhere in reach.
- **The Battle Chaplain is prey:** `isPrey` and the Healers order read
  `healPct` too (the chaplain heals by `healPct`, so he was never on the
  Covert's contract before).
- **One class a foe, four orders** (owner, same day: "take armor off of the
  options. Enemies should only get one category. Magister goes to
  support"): `coverClass(e)` (engine/towers.js) puts each support foe in ONE
  class, in this order: heals -> Healers (Goblin Shaman, Battle Chaplain);
  raises or summons -> Raisers (Necromancer, Gravecaller, the Hollow King,
  and the Hobgoblin Warchief, whose horn calls goblins though he also bears a
  banner); wards, frost, a banner or war-chant -> Support (Aegis Magister,
  Rime Seer, the Rime Jarl, Lord Marshal, Skald); shoots -> Ranged. Support is
  its own class now, not every support foe. The Armor order (`brute`) is
  gone; a save that held it falls back to Support. `isPrey` (the blades'
  `preyMult` and the other prey reads) is still every support foe.
  Then (owner, same day) **Banners folded into Support** (Lord Marshal,
  Skald) and a **Ranged** order took its place: foes with `rangedAtk`
  (Crossbowman, Barrow Archer). A saved "banner" falls back to Support.
  Ranged foes are not `isPrey`, so the blades cut them at plain damage (no
  `preyMult`). Headless: a blade on Ranged took a crossbowman, its sister on
  Support the magister beside it.
- **The (i) beside each order** (TargetsBar `explain`, only the Covert): says
  what the order hunts and lists examples READ from the roster through
  `PREY_FILTERS` (`ui/coverOrders.js`, fliers / swimmers / neutrals left
  out, bosses' capitals turned to names), so a retuned foe lists itself. On a
  short screen the orders go one a row when they carry an (i), and the note
  scrolls into view. Checked in headless Chromium at 1180x820 and 844x390.
- `marathon.mjs --to 40` (every hall): no engine errors. `--chapter iron
  --endure` seed 1, better doctrine: 9245 -> 9131 (the sims seldom field a
  Covert); all 15 held, none stuck.

## The King's Band, a 14th hall (2026-11-18, owner request)

"A kings marching band ... a tower that buffs other towers." Designed by Fable, then the owner's calls
(`art/briefs/kings-band.md` has the tree, the rules and the answers). Provisional, pending the owner's
playtest. It never fights. `engine/band.js` (the rules, `tuned(st, t)`), `engine/bandplay.js` (`layBands`,
run first in every updateGame tick, lays `t.tune` on the halls each band plays for; `bandSoldiers` after the
Warden loop). The tune goes on in `getStatsClear` after the skill trees and before the weather, so the
tray, range rings, upgrade previews and sims all read buffed numbers; two bands never add up (max per stat);
a band never plays for a band; a frozen / struck band plays nothing; weather never shrinks its earshot.
- tempo (every clock key / (1 + t)), might (damage, payout, mending), reach (range keys under 900; not a
  knight's seizing circle), swell (blast keys). Levels: tempo 10 / 14 / 18%. Drum Corps (path a) plays for
  EVERY hall in earshot; Royal Tattoo + soldiers `atkBuff` 0.2; Thunder Drums + swell 15% and a 3 s roll at
  +50% every 12 s (`t.rollUntil`). King's Heralds (path b) play for `picks` halls the player TAPS (owner):
  the tray's "Choose 2 Halls" / "Choose the Hall" arms `g.rallyFor = band.id`, a tapped hall in earshot joins
  `t.solo` (newest pushes out the oldest); empty places take the nearest. Royal Fanfare: one hall, +45%
  might; War Horn: every 15 s foes within 110 slowed 40% 2 s (bosses not) and marked +20% 4 s (`t.hornAt`).
- **Watch list** (owner: "dont leave out those towers ... mark them but include them for now"): the Gold
  Works (payout), Trapsmith, Warden Mage and Log Roller ARE tuned: `BAND_WATCH` in band.js.
- Learned on the Stillmere (level 35); XP: the Warden's quarter share of kills by halls it plays for.
- Look: the bandstand (`pix/hall-band.js`, `halls/band.js`, Sonnet artists) with `fig-drummer.js` (drum,
  bass, kettle, major) and `fig-herald.js` (fife, trumpet, horn), all on one 1200 ms clock (`BEAT_MS` 600).
  Every tuned hall puffs a note on the beat (`render/bandnotes.js`; gold drums, crimson heralds); selecting a
  band rings the feet of its halls; a tuned hall's banner name ends in a note. Mute (owner: no band sound).
- `bench-hall.mjs --band 3,a,b` stands a band beside the benched hall (and the bench now sets `freeplay`).
  Measured (x3 hp, crowd, seeds 2): an L3 Archer 66 -> ~79 dps with a Full Company or Drum Corps, ~107 with
  a Royal Fanfare; Earthshaker 173 -> 311 with Thunder Drums. Not simmed: the sim commander never builds one.
- Weak spots to show the owner: players crowd each other on the busiest stands; the War Horn has one player.

## Falcons hunt one by one (2026-11-09, owner request)

Provisional, pending the owner's playtest. `flyFalcons` (update.js, before
the generic tower fire; the Skyknight keeps its old path):
- **A bird a level:** `falconCount` (muzzles.js) is 1 / 2 / 3, and every path
  and final keeps three (the Skyknight's hall still shows two). Level 3 is
  labelled "Third Falcon" (was Master Falconer).
- **Each bird hunts alone:** `t.birds` (`syncBirds`, muzzles.js) holds each
  bird's own clock, order (`aim`, null = the hall's) and prey. The tray's
  targets list gains an All / 1 / 2 / 3 row as the River Watch's skiffs do
  (`crewOf` in CrownguardGame.jsx: a skiff's or a bird's `aim`; TargetsBar
  `crewName`). A bird passes over a foe a sister already hunts while it has
  another choice.
- **A bird chases its own prey anywhere:** a bird takes a NEW prey only
  within the hall's range (since 2026-11-09, owner: "Falconry seems to have
  unlimited range"; at first any marked foe anywhere was fair game, so
  Kingsight's board-wide mark and other halls' marks pulled the birds across
  the map), and goes back to the foe it last struck, anywhere on the board,
  until that foe is dead (`bird.preyId`). A far stoop lands later (up to x3
  `STOOP_HIT`). Headless: a levy struck twice in range was struck 4 more
  times out to 388 away; a levy marked far off and never in range, 0.
- **The flock strikes as often as the hall did:** a bird's clock is `rate` x
  birds / `shots` (Talon Rain's 3 strikes a cast became its 3 birds' clocks),
  so the hall's numbers on the card still read true. The falconer's cast pose
  follows bird 0 (`t.castRate`). Measured (one hall by the road, 40 sturdy
  levies, 40 s, old -> new damage): L1 215 -> 225, L2 340 -> 393, L3 656 ->
  725, Royal Aviary 1173 -> 1218, Warhawk Court 611 -> 682, Storm Falcons
  2129 -> 2368, Talon Rain 1458 -> 2030, Kingsight 1401 -> 1662 (measured while
  marked foes anywhere were fair game). Talon Rain's text now says it
  dives three times as often; a Falconry's `shots` row reads "Dives".

## The Log Roller loses momentum (2026-11-10, owner request)

"Log roller is so op for these guys" (the Hollow's floods: one log rolled
down a straight causeway took the whole column). Provisional ("we'll see how
that feels"). update.js rolling logs: every body a log crushes costs it
`logDrag` of its momentum (towers.js: Log Roller 0.03, Iron Drum 0.015,
Powder Keg Run 0.05), its speed falls with it, and at `LOG_STALL` 0.25 it
stops and breaks apart (25 / 50 / 15 bodies); the Powder Keg goes up right
there (`logBlast`), or as before when it leaves the field. Its blows no
longer pierce armor, and the falloff's floor `LOG_FLOOR` is 0.2 (was 0.4).
The card shows "Momentum -3% a foe" (towerText.js `logDrag`). Checked with a
counter on a scratch copy (Wightwood seed 1): 19 logs stalled, all at 25
bodies. The sim's commander aims logs ACROSS the road (3 bodies a log on
average, 22 at most), so the sims barely see this; the owner rolls them down
it. Chapter sim `--chapter hollow --endure --ledger`, seeds 1/2, better
doctrine, against the build before it (wraith 800 ms, ghast and amalgam
mres): 8457 / 9067 -> 8626 / 9120 castle damage (all 15 held, none stuck);
the Log Rollers' damage fell ~28% (1526k / 1612k -> 1089k / 1176k over ~35
halls a chapter) even with the sim's short rolls.
**The Powder Keg goes up on the road** (owner, 2026-11-20): at launch `kegFuse` (update.js) walks the
log's bearing to the board's edge and finds where it leaves the road for the LAST time (a bearing
that crosses two stretches rolls on over the first): the last point of that stretch within the outer
lanes (`LANE_OFF`), else its last point on the road. The keg blows there (`lg.fuse`, `lg.rolled`);
it still blows where it stalls in a crowd first; a bearing that never meets the road goes up at the
edge as before. Headless, 200 random aims on five boards: every keg whose bearing met the road blew
on it, and all 55 that crossed two stretches blew on the last.

**A siege ram stops a log** (owner, 2026-11-28): a log (every Log Roller form) that meets a `roadBlock` foe
breaks on it: it strikes the ram ONCE for its full first-body weight through the plate (`lg.dmg`, pierce: 110 /
Iron Drum 190 / Powder Keg 135), crushes whoever stands in front of the ram first, and nothing behind it is touched;
the Powder Keg goes up against it (+ its blast). The ram catches a log `LOG_RAM_REACH` 0.9 x its size out (update.js).
Headless, a log down the road and one across it: both stopped at the ram, the levies in its lee untouched. Crowstair
`--endure` unchanged (the sim rolls its logs across the road, never into a ram). Lever if too soft / hard: drop the
pierce (armor 0.75 takes it to ~28).

## The Trapsmith lays only in a wave (2026-11-08, owner request)

"Trap layer started covering the field before the first wave started": the
smith now arms the road only while `g.phase === "combat"` (update.js, the
trapsmith loop); before the first horn and between waves he waits. His bench
still stocks charges then, up to `maxCharges` (the rack on the hall shows
them), so at each horn he lays them out one every 420 ms. The sweep between
waves is unchanged. A Free Play summon fight between waves is combat, so he
lays for it. Checked headless; not simmed.

**Spike strips, one-shot bombs** (owner, same day). The levels and the
Caltrop Field lay strips that STAY DOWN: a trap with `trapHits` (towers.js)
is laid with `hitsLeft`/`hitsMax` and a `hit` Set; each ground foe that
walks within 15 is stabbed once (`trapDmg`, the level's slow, `trapBane`
riders/ram through armor x1.5), no blast; it goes when `hitsLeft` runs out
(update.js trap loop) and draws fainter as it wears (render/traps.js `worn`).
Levels: 14 / 18 / 24 a stab, 5 / 10 / 10 foes a strip, `maxCharges` 10 / 10 /
15. `maxCharges` is now ALSO the most of a smith's traps on the road at once
(the laying loop counts them), so a worn strip makes room for the next.
Caltrop Field: `layCount` 3 caltrops a charge, 12 a stab, 12 foes each,
slow 55% 2.2 s, 30 on the road; its old root and slowing ground are gone.
Then (same day) the JAWS re-set: a trap with `trapCatches` (laid with
`catchLeft`/`catchMax`, a `hit` Set, `holdId`/`holdUntil`/`rearmAt`) bites
ONE ground foe once (`trapDmg`), holds it `root` ms (stunUntil; bosses are
bitten, never held), springs open 300 ms after, and goes when its catches
are spent. Springworks: 110 a bite, hold 2 s, 3 catches, 10 on the road.
Guillotine Gate: 130, hold 3 s, 3 catches, 10 on the road; a catch left
under `execute` 20% (not a boss) is killed and SPENDS the jaw. One-shot
bombs: Blastworks 175 -> 190 (splash 58), Minefield Doctrine 165 -> 240,
splash 54 -> 64, Aerostat Yard 210 -> 270, splash 66 -> 72: no fire on any
of them now (the Aerostat keeps its stun and balloons, the Minefield its
self-seeding). Damage per goblin on the real engine (one hall beside the
road, 60 goblins at 1e5 hp, a head every 0.5 s / 0.15 s; scratch harness,
not in scripts/): level 3 114/87, Springworks 136/73 (+ the holds),
Guillotine 143/72 (+ holds, + finishing), Caltrop Field 129/131,
Blastworks 118/152, Minefield 191/249, Aerostat 110/239 (half its charges
are balloons for fliers).
Checked headless (`scripts`-style test: 30 sturdy goblins through each form)
and `marathon.mjs --to 40` (no errors). The sims never build a Trapsmith.

## The River Watch shoots fliers (2026-11-08, owner request)

The skiffs' mark scan (update.js, "the River Watch") no longer skips
`e.flying`; every step carries `hitsAir: true` (so the card and the Field
Guide say "hits fliers"), and every step's `range` went up 10% (94-128 ->
103-141). A Fireship's splash, burn and stun still touch only the ground
round the mark (a flier takes them only as the mark itself), and the
Hellburner leaves no fire pool under a flier. Checked headless (Ironford, a
level-3 dock alone killed 27 of 60 bats); not simmed. Provisional.

## The River Watch's dock, burns, the Bladewheel's reach (from "Regen, Wren, shamans, the dock")

- **River Watch is a dock:** `buildableAt` demands `atWaterEdge` (terrain.js:
  within `DOCK_EDGE` 8 px of a river bank, the same inside a pond's rowable
  ellipse, or within ~22 px of the beach). Its skiffs row only `PATROL_LEN`
  (`W / 3`) of a river or the coast, centred on the dock and slid inside the
  route's ends (`patrolOf`, terrain.js; used by `launchSkiffs`, update.js, and
  `watchRoute` / `drawWatchWater`, waterreach.js, whose lit water is clipped
  to the same stretch). A pond's ring is rowed whole.
  **Each skiff takes her own order** (owner, 2026-09-30): `u.aim` on a unit
  (null = follow the hall's `t.aim`), read in update.js's River Watch loop;
  the tray's targets list gains an All / 1 / 2 / 3 row (`fleet`, `who` in
  `TargetsBar`), the bar reads "Mixed" when the boats differ, and the board
  lights the boat being ordered: a big
  blue caret, never hidden by a sister (`g.skiffPick`, waterreach.js `CARET_PICK`). Choosing All clears every boat's own order.
  Skiffs are numbered by their place in `t.units`, not along the river.
  Provisional, pending the owner's playtest.

- **Burns cut to 75% of their old damage a second** (owner, 2026-09-30;
  durations unchanged — a brief 2.5 s-for-all was reverted): `burn`, `mBurn`,
  `igniteBurn`, `logBurn` x0.75 (towers.js, the castle ballista's fire bolts),
  and the Dragon's Breath musket's hot shot lowered again, 24 -> 12 a second
  (~41 a hit). The owner's aim is ~40 total damage per application on average;
  with the cut the 22 burns averaged ~29. Then (same day) the Log Roller's
  burning logs were halved (20 -> 10 a second, ~30: it hits everything) and
  Dragonbreath raised 6 -> 13 a second (~20). Fire pools and the 1.3 s spread are untouched.

- **Bladewheel reach -20%, every step** (owner, 2026-10-02: one Steel Tempest at the Cairnfields' gate "was beating the whole thing"): `range` x0.8 on all nine steps of the hall, both paths included (66-93 -> 53-74; it is also how far the spikes fly and how wide the flame ring is). Steel Tempest's pierce is 2 (was 4). Spikes a volley then went 10/12/14 -> 6/8/10 (levels), Razor Gale 14 -> 10, Steel Tempest 18 -> 12, Hamstringer 16 -> 10 (the Tempest still leads its path). Then `dmg` x0.8 on every step, and the Brazier branch's `burn` too (Tempest 18 -> 14; Brazier 43/76/52 -> 34/61/42, burns 9/14/12 -> 7/11/10). Provisional.

## The Powder Works, the Gold Works, Noon Eternal (from "Balance and testing")

- The Powder Works (reworked 2026-09-29; owner: "Powder keg has crazy high
  damage (700 dps) ... it shoots out pieces of fragment around a small
  explosion ... Shrapnel is physical damage not magic"). Its paths are ways
  of working together, never one man over the other.
  - The bombardier's charge homes on ONE ground foe and blasts only it
    (`dmg`, the card's "Charge": physical, plus the form's burn and crack),
    then bursts into `frags` shards of `fragDmg`, spread evenly round the
    circle (a random turn, some jitter), flying `fragReach` (the burst lies
    on the ground, 0.8 as tall as wide), each striking the FIRST foe in its
    path — never the charge's own mark, never fliers. `burstCharge` /
    `fragVictim` / `pierceStrike` in update.js: the musket ball's
    hitIds/hitsLeft, but a shard sweeps its whole step, so a fast game can't
    step it over a goblin.
  - Upgrades add shards: 4 / 5 / 7, Bombard Yard 12, Long Muskets 9, Grand
    Battery 32 (one charge — its second, `shells`, is gone), Dragon's Breath
    14, Sharpshooters 10, Grapeshot Crew 12. No step shows a red row in the ⓘ
    (the Shrapnel row weighs count × damage).
  - Bombard Yard family: the charge AND every shard `crack` armor, and the
    musket shoots the cracked first. Dragon's Breath: red-hot shards
    (`fragBurn`) set what they strike alight, and the fire spreads. Long
    Muskets: the charges home on the musket's mark (`spot`), to its reach.
  - Shields: every shard is a physical blow a pip swallows. First-in-path
    piles the shards onto the bodies nearest the mark, so a burst strips
    whole shields off a few rather than a pip off everyone (16 levies, 48
    pips: a Grand Battery burst lands ~25 of 32 shards and takes ~11 pips;
    the old two splash charges took 32). Iron at x3 HP, Grand Battery old →
    new: a sparse column (a head every 380 ms) 192 → 134 dps, a packed one
    (150 ms) 89 → 190. A wider spread: narrow `fragVictim`'s body
    (size × 0.5 + 2 → ~0.35).
  - The skill tree drives the shards: the `dmg` perk scales `fragDmg` too
    (engine/towers.js `withPerks`) and "Wider Bursts" (g3) is +5%
    `fragReach` a rank. The tree never touches the musket.
  - Each man takes his OWN order (owner, 2026-11-09): `t.crew` [bombardier,
    musketeer] (`powderCrew`, engine/towers.js; `{ aim }`, null = the hall's
    `t.aim`), with a Both / Bombs / Musket row in the targets list (the
    skiffs' `fleet` row; `CREW_LABELS` in CrownguardGame.jsx names its
    buttons). The hall offers "Most" now (`aimModes`): the bombardier starts
    on it (where the most foes stand within `fragReach`, as he always threw),
    the musketeer on the hall's First; a musketeer on Most shoots the
    thickest knot within 40. The Long Muskets' spotting still overrides the
    bombardier's order. Headless: Strong / Last / First each took the right
    foe for each man. Selecting or placing the hall draws BOTH reaches: the
    bombardier's gold ring (`range`) and the musketeer's steel-blue one
    (`mRange`, `musketRing` in draw.js), each with its clear-weather ring and
    the armed upgrade's preview. The bombs (charge and shards) never touch a flier,
    the musket hits anything; the card says so (towerText.js traits "bombs
    hit the ground only" / "musket hits fliers", the Field Guide's `frags`
    trait; owner, 2026-11-09). Headless (Bombard Yard, musket held, 20 s):
    goblins lost 1373, the bats flying over them 0.
  - Measure with `node scripts/bench-hall.mjs`: one hall beside the road, a
    steady stream (crowd / armor / iron; `--mix all` adds ironpack), the
    real engine, dps per second a foe is in reach. `--peers` adds the other
    halls' finals, `--kind k --forms "1;2;3;3,a"` benches any hall, `--set
    k=v` tries numbers without editing towers.js, `--perks max` buys every
    skill tree.
  - At x3 HP the finals read 327–468 dps on a packed crowd (other halls'
    area finals 311–591; the old Grand Battery ~1046) and 276–407 on an
    armored column — still the strongest there (Solar Crown 326, Ballista
    173), put to the owner. Trimming `crack` barely moves it (−2 to −3%);
    about half of it is the musket. With every skill tree maxed
    (`--perks max`) the finals read 416–626 on the crowd (other area finals
    429–749) and 346–557 on plate (Solar Crown 656, Steel Tempest 596).
  - **Cut 2026-11-30** (owner: "too strong"): every path and final's `fragDmg` x0.6 and `mDmg` x0.7, levels
    1-3 untouched. Bench (x3 hp, seeds 2) crowd / armor, old -> new: Bombard Yard 312 / 239 -> 254 / 180, Long
    Muskets 299 / 236 -> 255 / 171, Grand Battery 483 / 379 -> 393 / 281, Dragon's Breath 422 / 318 -> 377 / 257,
    Sharpshooters 364 / 420 -> 307 / 320, Grapeshot 375 / 257 -> 293 / 185. Still above the other finals (~150-270
    / 65-230): the charge's own blow and the burns were not cut.
    Then the finals were trimmed to the top of the others (same day, owner: "Trim Powder first"): Grand Battery
    charge 100, 18 shards of 24, burn 6; Dragon's Breath 11 shards of 26, burns 5 / musket 6; Sharpshooters charge 130,
    8 shards, musket 180; Grapeshot 10 shards, balls 105. Bench crowd / armor: 277 / 199, 275 / 198, 265 / 228, 269 /
    170. Weak: a final is now only ~5-10% above its path (254 / 255) for 1020 more.
  - **The Flak Crew replaced Dragon's Breath** (rank4 `ab`, same day; owner picked it from five ideas). `flak`: the
    bombardier throws at a FLIER in reach first (his order's "Most" = most fliers within the shard reach); the charge
    bursts in the air (`p.air`, no scorch) and its shards strike only fliers (fragVictim); an air burst hits `flakMult`
    x4 harder; with none flying he throws on the ground as before. The musketeer shoots fliers first. No fire. Bench
    (x3 hp, seeds 2, `--mix crowd,armor,iron,air`; the `air` mix is new: bats and a gryphon): 234 / 152 / 23 / 185
    (Grand Battery air 42, Storm Falcons 209, Tempest Court 195). Its hall wears the Bombard Yard's store for now
    (`dragon` forced off in pix/hall-gunpowder.js and halls/gunpowder.js); the air burst is the ground keg blast drawn
    at the flier.
    (owner, 2026-12-03) **Fliers only**: the bombardier never throws at the ground now (update.js, the ground branch
    skips `st.flak`); with nothing flying in reach he waits. He stands on the GROUND behind the sky mortar's breech
    (halls/gunpowder.js `FLAK_MAN`, drawn after the hall's front, facing the road) and heaves each shell into it; the
    shell leaves the mortar's mouth (muzzles.js `shellFrom`). The star shell is bigger (flakburst.js): its 40 stars fly
    out to the shards' own reach (`r` = `fragReach` on the effect, 0.8 as tall, baked per reach), 3-px heads, 2-3 px
    trails, a bigger flash and bloom, glitter through the reach. `flak-lab.html?tag=&r=` shows the hall through a
    throw (both facings) and the burst's 16 frames inside a ring of its reach.
    **Its look, IN THE GAME** (concept round 1, 2026-11-30, brief `art/briefs/flak-crew.md`, private Artifact "Crownguard
    Flak Crew Concepts", slug fcaba651-78e7-42c5-9d1f-39ead80e4f4a). The owner picked burst **B fixed** without its shards
    ("we can actually do without the shrapnel grey pieces, just the spark effect is really nice") and tower **A fixed**.
    The air burst is `src/render/flakburst.js` (the star shell: flash, 18 gold stars with drooping trails and crackling
    pops, hanging stars, a smoke wisp, a faint light 30 art px below; 16 frames baked once and stamped), pushed by
    burstCharge as `{ type: "flakburst" }` at the flier's body (`p.ty - 10`), drawn in draw.js's air pass; an air burst no
    longer lays the keg blast or a scorch, and fx.js draws nothing for an air shard (`p.air`; the shards still strike).
    The tower: pix/hall-gunpowder.js `flak` (a long iron sky mortar at ~70 degrees on timber cheeks with a brass trunnion,
    an iron track and a handspike; a rack of fused shells; a wind vane on the taller rear post); halls/gunpowder.js
    `mouthOf(..., s)` puts the mortar flash at its muzzle. Concepts: `concept/fx-r22-*.js` (lab rows `flak22` /
    `flak22fix`; fx-concepts.html takes a per-row `zoom`), `concept/flak-hall-*.js` (`hall-render.mjs mod=`).
  - Known: the musket ball's strike passes pierce false, so `mPierce`
    ("punches through armor") does nothing today; making it work lifts the
    Long Muskets family on plate (241 / 407 / 276 → 295 / 456 / 339).

- **The Gold Works pay more** (owner, 2026-11-20): levels 1-3 pay 10 / 25 / 50 a wave held (was
  10 / 18 / 28; towers.js `income`), so level 3 (340 gold in all) pays itself back in ~7 waves.
  The Royal Mint line +22 to match: Royal Mint 40 -> 62, Dragon's Hoard 60 -> 82, Philosopher's
  Stone 55 -> 77 (compounding unchanged); the Transmuter path still pays no wage.
- **Noon Eternal splits its light** (owner, 2026-11-20): four beams (`split` 4, towers.js), each on
  a foe of its own (the toughest in reach not already held) ramping its own focus and igniting at full
  focus (update.js `splitBeams`, `t.lances` [{ id, ramp }]; draw.js draws each at its own heat). The
  spill (`beamSplash`) is gone from it; `dps` 92 -> 40 a beam. Bench (x3 hp, seeds 2), crowd / armor:
  160 / 229 -> 271 / 343 (Sun Spear 174 / 246, Eclipse 183 / 224); a lone foe takes at most 160/s
  (was 368), so Sun Spear is the boss path. Lever: `dps`.

## The owner's answers after the speed pass (2026-12-27)

Provisional, pending the owner's play. Each has a block in `scripts/rules-test.mjs`, shown failing on the code before.
- **Fires add up** ("Can we make them stack? Maybe at .5 strength for new instances"): `src/engine/fire.js`. Every burn is lit with `lightFire(e, dps, ms, hall, tms, leaps)`,
  never by hand: `e.fires` holds up to three, one a hall, the hottest first, dealt at `FIRE_SHARE` 1 / 0.5 / 0.25 and each paid to its own hall. Two Pyromancers burn 12 a second (8
  alone), three 14, more no higher. Before, the last fire to land took the place of a hotter one. `e.burnUntil` (when the last is out) is all the painters read. A sea monster never catches fire.
- **Marks do not** ("Strongest mark only"): `src/engine/mark.js` `markFoe` / `shredFoe`. The strongest counts for its own time; a weaker one that outlasts it waits underneath. The Warhawk Court's
  armor strip runs on a clock of its own. Before, Wren's 15% landing on a falcon's 30% kept the 30% going.
- **"Only fix the towers":** `FORM_PERK` (engine/towers.js) takes the Falconry's ranks to the eagle's two blows and their clocks, the Catapult's to a log's weight, its keg, its momentum
  (for "+5% range") and its width and keg blast (for "+5% blast radius"). They did nothing before. Wren's Hobbling Shot gets a new talent instead of a slow.
- **The Trapsmith:** a throw may put down as many of the NEW form's traps as it allows, whatever lies there from before; over the limit the oldest old one goes. Traps of the form he has still count as they did.
- **Left as they are, by the owner's word:** the ~1% every hall loses to rounding at a reload (Steel Tempest up to 10% at 2x and 4x); armor stops musket balls. Gravity Well's words now say who walks on.
