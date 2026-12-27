# The foes' rules: everyone's, the Greenwood's and the Iron Marches', the lieutenants

Split out of CLAUDE.md on 2026-12-27, word for word. Health, speed, shields, who walks with whom, archers, rams, riders. The Hollowfen's and the Rimewater's own foes are in `foes-hollow-and-rime.md`. The numbers in force are always the ones in `src/data/enemies.js`.

**Newest rules** (where two notes below disagree, these win)
- **Orc:** 175 health, speed 46.5 (2026-12-26). **Bat:** 12 health. **Goblin Shaman:** heals 10% of a foe's own health, only within 95.
- **The necromancer** left the Greenwood on 2026-12-26 (`foes-hollow-and-rime.md`).
- **Siege Ram:** 2000 health, speed 38, armor 0.75, magic x1.5. It tramples for 500 (only the Grand Champion lives) and takes 40% of a hero's health. Nobody mends it; the castle's harpoon never holds it; a log breaks on it.
- **Archers:** reach 100 / 98, stand at most 15 s, march on once no comrade on foot is ahead.
- **Aegis Magister:** one shield a cast every 3 s, up to 3, within 80; stands 50 off your men, follows and waits for his column.
- **Shields (blue pips):** only steel breaks them, one a blow; magic and every status slide off while one stands.
- **Who walks with whom** (parties, escorts, "amid", rams from wave 15) is engine shaping for generated waves only, that is Free Play and the Endless March. In the campaign the wave's own line says it (`balance-and-waves.md`).
- The Burrower never goes into the game unasked. The four lieutenants are in, with borrowed clips; the big bosses are parked.
- A new way of raising, holding or leaping must skip bodies still climbing out (`isRising`), and no hold may last for ever: `CODE-RULES.md`, "The engine".
- **What gets through the gate costs what its card says**, once (2026-12-27): nothing falls out of it there.
- **The Head Necromancer** breaks away from a man who gets nowhere with him in 22 s, and can't be held for 6 s.

**See also:** `foes-look.md` (how they look), `balance-and-waves.md` (how many, when), `art/briefs/greenwood-new-foes.md`, `art/briefs/iron-new-foes.md`, `art/briefs/mini-bosses.md`, `towers.md`.

## The Greenwood's foes since the hand-written waves (from "The headless player and the price pass", 2026-12-22 on)

**The Goblin Shaman heals only near him** (owner, same day: "yeah just foes near him for sure ... you can buff the healing a bit"): was a flat 8 x sqrt(mult) to every foe on the
board; now `healPct` 0.1 (0.05 for a few hours) of each foe's own health, `healCap` 48 x sqrt(mult), within 95 (never a fellow shaman), every 3.4 s: about the old amount on an orc, three times it on a troll.
Other chapters' waves are unchanged; in Free Play he now keeps to the foot column (gatherEscort's healer rule).
**Two new Greenwood foes, designs only** (owner, same day: "slinger and burrower sound good", "go ahead with the pixellab stuff"): rules, looks and engine work in
`art/briefs/greenwood-new-foes.md`; first looks (two takes each, 24 generations; ids `art/hordes/greenwood/ids-new-foes.json`) on the private Artifact "Crownguard: Goblin Slinger and
Goblin Burrower, first looks" (slug 44d3a868-2d0b-49e4-86c0-c764cd36fbfb). Picked (owner: "those are fantastic. Your picks are my picks"): slinger 1, burrower 2 (the mole).
**Animated** the same day (21 generations): slinger walk in three views + throw, burrower walk in three views + claw rake + `emerge`; frames `art/hordes/greenwood/frames/{slinger,burrower}/`,
private Artifact "Crownguard: Goblin Slinger and Goblin Burrower, animations" (slug daac96cc-a8e6-4b8a-95bc-2f1371295542). The owner: the burrower "is perfect" but stays OUT ("I want to be more in charge of how he comes into the game"): never put him in unasked.
**The Goblin Slinger is in** (owner, same day: "The slinger can go in how you see fit"): `slinger` in enemies.js (hp 40, a stone of 7 every 1.6 s at range 80, `packRange` so he keeps his company's pace), from
Thistlecrag on, behind trolls and plate. `written: true` = only in hand-written waves, never Free Play's roster; the Field Guide lists him. pixrigs.js `casts` may carry `when` (a field of the foe):
his throw plays while he stands to shoot (`aiming`), the clip filling the time between shots; the other armies' archers still stand on a frozen walk frame while they shoot (offered, not done). Shaman healing 5 -> 10% (`healCap` 24 -> 48, so a late troll gets 4-6%; owner: "let's see how it plays").

**Orcs are bruisers, not chaff** (owner, 2026-12-26: "Drop orc spawn by 50 percent. Increase health by 25"): every orc count in `waves-greenwood.js` halved (6619 -> 3314 over the chapter) and `hp` 118 -> 148 (+25%, enemies.js;
one number for the whole game, so Free Play's orcs are tougher too, their counts there unchanged). Speed, blow and bounty untouched, so the chapter's waves pay ~6% less (the Vale Road, Greenwood 1, ~12%). 8 ordinary players, up to 3 tries, before -> after:
first tries won 106 -> 103 of 120 (within the dice); Millrace (Greenwood 4) 8 -> 6 of 8, Wolfrun Ford (Greenwood 9) 7 -> 5. `tune.mjs` can scale orc counts back up (GROW): don't `--write` over this. `scripts/player/saves/` and `table.json` not re-made. Pending the owner's play.
**Orcs are tougher and slower still** (owner, same day: "Give orcs 175 points health. Make them walk 25% slower. No need to change the animation"): `hp` 148 -> 175, `speed` 62 -> 46.5 (enemies.js, so Free Play's too); stride (`per`) untouched.
They now walk at the Ironclads' pace (47): in the ~38 "armored > orc" waves they no longer run through the plate but join the back half of its column and arrive with it (marchOut works it out; no wave line changed; lint.mjs lets an equal pace pass).
Wolves, goblins and bats behind orcs leave later, to still catch them half way. Not simmed. Pending the owner's play.
**Bats have half the health** (owner, same day: "Bats need less health. Probably like 50 percent reduction"): `hp` 24 -> 12 (enemies.js), speed, bounty and counts untouched; Free Play's bats too. Not simmed (owner: "just make
the change and push"). Pending the owner's play.

## Warchief and boar riders (2026-10-03, owner requests)

Provisional, pending the owner's playtest ("spawn rates are ok but I'll let you
know with these changes").
- **Hobgoblin Warchief** never walks alone: `partyOf` (waves.js, after the ram
  and raisers are placed, before `escortOf`) gives every wave that holds one a
  goblin party of `PARTY_BASE` 7 + `PARTY_PER` 0.3 x war-wave goblins a chief
  (the wave's own goblin group if it is big enough, else grown or appended),
  and marks him `amid` it; `packRange` 110 keeps his pace with it. His horn is
  the summon engine with `summonAtStart` (enemies.js): every 20 s (first at
  12 s) 25 goblins are queued into `g.spawnQueue`, 110 ms apart, so they stream
  out of the wood at the head of the road at half bounty; a toll ring and the
  horn sound mark it. He is prey (`isPrey` reads `summonEvery`) and silence
  stops the horn. A wave with the chief and the necromancer is the heavy one.
- **Boar riders**: `splitInto: ["goblin", 1]` with `splitChance` 0.5 (rolled in
  actions.js at the kill, stored on `e.splits`, read by update.js's death
  loop): half the time the lancer drops from the saddle (`dropAt`, stunned
  650 ms) and marches on as a goblin, and the boar crumbles alone in the
  `boarMount` rig (rigs-beasts.js, `deathSkin`). A leak, a sweep or a raised
  (`revived`) boar never splits. To pay for the survivors the riders were cut:
  `CROWD_WEIGHT.boarrider` 0.5 -> 0.3 and the endless roster's cost 3.6 -> 5,
  cap 9 — Cinderholt waves 21/23/24 went 27/49/47 riders -> 15/19/20.
  `--level cinderholt --endure` bled 253/528 -> 203/473 (swarm/burst, seed
  default); the burst plan loses wave 12 with or without the change.

## The shaman's place in the column (from "Regen, Wren, shamans, the dock")

- **The goblin shaman walks amid a group:** `escort: { type: "shaman",
  gather: true }` in factions.js; `gatherEscort` (waves.js) marks every
  scripted/generated shaman group `amid` the wave's biggest group of rank and
  file (gap 0), as the magister walks; he also has `packRange` to keep the
  column's pace. A wave with only trolls/bosses keeps him as written.

## The Siege Bombardier and the six new foes (from "The hordes redone with PixelLab" and "The headless player")

**The balance update and six new foes are on main too** (2026-12-24, owner: "yes push the balance update as well"): hand-written waves on all 60 levels (`src/data/waves-<chapter>.js`), the price pass, the Slinger, Harpooner, Tusker, Frost Owl (the ice drake is deleted), Bonesetter and Keening Widow. The **Siege Bombardier** followed the same day (owner: "Yep"): two a wave at most, never in a level's last wave, on Gallows Cross (Iron 9), Greyhelm Pass (10), Crowstair (11), Warden Moor (12), Ironford (13) and The Citadel Gate (15), never on Coldwater (14); a hall his bomb hits is quiet 3 s; numbers in `art/briefs/iron-new-foes.md`. A battle kept on the old build resumes on the new waves (checked: Jarl's Fjord, Cinderholt). Not seen on a phone. The Thrall chops slower: 1100 ms, 15.5 a blow (was 850 / 12).

The Siege Bombardier is in (2026-12-24, above); the Houndmaster is designed, drawn and parked (`art/briefs/iron-new-foes.md`, pictures `art/hordes/iron/pass5/`).

## Enemy company rules (September 29 pass)

Some foes never walk alone, and these are engine rules, not just numbers:
- **Siege ram** (`roadBlock`, `single`, `escort` in `src/data/enemies.js`): a
  wall across all three lanes. No walker behind it passes while it lives;
  flyers sail over it (`capDist` pass in `update.js`, before the enemy loop,
  rebuilt every frame so the column is released the instant the ram dies; the
  column queues in its lee, per lane). Up to 3 a wave (the script's count),
  the first out of the wood first and the rest on a clock of their own,
  9 s apart (`WALL_STAGGER`; a group with `clock`, placed in startWave; SINCE
  2026-11-08 the 2nd/3rd rams are `clock: -1` and come out a third / two
  thirds of the way along the column, each leading its share, and a wave
  gets one ram per `RAM_COLUMN` 12 foot rank and file at most: the owner saw
  one roll out alone at the end of Ironmouth's wave 20; with the magister's
  wait, Iron `--endure --check-wall` seed 1: 9412 -> 9185, all 15 held, 0
  passes of a live ram). Flyers
  are drawn above the ground crowd (draw.js sorts them +1000) so they never
  clip behind a ram. The `single` flag (one alive at a time) still exists in
  the spawn queue but no foe uses it now. And
  `shapeCompany` (waves.js, applied after the swell) always sends its escort
  behind it (levies + crossbows, sized by the war-wave). Measured with
  `--endure` against the pre-wall build: the wall ALONE roughly doubled the
  Iron back half's castle damage (Crowstair 633 -> 1200-1800), mostly because
  the crowd behind a 30-speed ram arrived in one lump; speed 46 took that back
  to ~1.5x, and a big escort added more, so keep the escort lean (5+0.6a levies,
  3+0.35a bows). The ram's `speed` is the knob if it is still too much.
- **Rams from wave 15, 20 s apart; healers walk in the column** (owner,
  2026-10-04, provisional): `wallFrom: 15` on the Iron faction drops every
  `roadBlock` group from a level's waves 1-14 (waves.js, campaign windows
  only; Free Play keeps its script), so the early levels are ram-free and a
  20-wave map gets them on its last six. `WALL_STAGGER` 9000 -> 20000 ms
  between rams (second one on its own clock, a third 20 s after). `gather:
  ["chaplain"]` marks the Battle Chaplain `amid` like the magister, and
  `gatherEscort` picks a FOOT group for a healer (never riders or fliers
  unless the wave has nothing else). Iron `--endure` after: all 15 held,
  `--check-wall` 0 passes; bleed about even to a little lower (ir2 283/213 ->
  242/109, crowstair 1776/622 -> 1275/704).
- **Cavalry ride round rams** (`mounted` on the cavalier): the cavalry surge
  goes FIRST, then the ram, then the foot column with its healers and
  magisters amid it, then the archers at its back (owner, 2026-11-08: "a
  good difficult wave pattern"; before, the ram led on about half the
  waves). Healers and magisters never walk `amid` the archers' group now
  (gatherEscort / escortOf skip `rangedAtk`): on Ironmouth's wave 20 they
  had, and, the archers being amid the levies themselves, came out right
  behind the ram.
- **Archers stand and shoot** (owner, 2026-09-29): a foe with `rangedAtk`
  (crossbowman, barrow archer) halts while any friendly soldier or hero is in
  its `rangedRange` and marches on once none is left (`e.aiming`, update.js).
  Each archer has a 30 s budget of standing still (`pauseLeft`, `STAND_MS`;
  14 s until 2026-11-08), so a healed paladin cannot hold a wave open for ever.
- **A standing shield (`guard > 0`) shrugs off every status**: burn/poison
  ticks already returned in `dealDamage`; stun and slow are now ignored in
  the movement code too, and `drawStatus` draws nothing on a shielded foe.
- **Aegis Magister** (the "shield mage"; `packRange`): never his own group —
  `escortOf` (waves.js) walks him amid the biggest group of a wave, and in the
  engine he marches at the mean pace of the soldiers near him so he stays
  inside the column. Ward every 8 s. Behind a siege ram he comes only from
  war-wave 10, on ~6 waves in 10 (seeded), not every time.

- **Battle Chaplain** heals instead of warding (owner, 2026-09-29): `healPct`
  0.16 of each nearby ally's max health (capped by `healCap` 40 x sqrt(mult),
  so rams and marshals are not mended like levies) every 2.8 s within 95, and
  `packRange` keeps him at the column's pace. Only the Aegis Magister still
  lays shield pips.

- `node scripts/sim.mjs --level ir3 --check-wall` proves no foe passes a ram
  and reports the biggest jam. `--debug-stuck` dumps the live foes of a wave
  that runs over 400 s (a NaN position once hid behind one).

## Shields, the ram, escorts, riders, air fights (from "Balance and testing")

- Shields (`guard`, the blue pips): only steel breaks them (owner,
  2026-09-28). Each PHYSICAL blow takes one point and is swallowed WHOLE
  (actions.js dealDamage); while any point stands, magic blows glance off
  (no point lost) and every damage-over-time (burn, poison, cold, lava,
  beams, flame jets) does nothing. Measured the day it landed (Iron
  chapter, `--endure`, best doctrine per seed): castle damage went from
  1-32 a level to 44-2225, and an all-physical army from 2-470 to 16-990 —
  the Magister's aegis (3 pips on everything within 140, every 10 s) makes a
  column magic-proof unless steel strips it; levies at 2 pips helped only
  the opening levels. The owner's call: keep the rule and the Magister's
  3 pips, shrink his aura (`wardRange` 140 → 80) — "choosing towers
  properly will make that easier. Like assassins at the gate." At 80 the
  sim's stock armies (no assassins; the mixed one leans on wizards) still
  bleed hundreds late in the chapter (Citadel ~730, all-physical ~440):
  the chapter now asks for steel, and the Covert (wards make him prey). A
  ward-caster (`wardEvery/wardHits/wardRange`, `wardFx` for its ring,
  `wardSelf: false` to leave himself out) tops pips up around him.

- The Siege Ram (owner, 2026-09-29: "same rate, fewer in number, higher
  health, higher physical damage resistance, squashes knights dead — this is
  where the mages come in"): the same ram waves with about half the rams,
  HP 1250 → 2300, armor 0.35 → 0.6 (magic untouched), bounty 60, the
  roster's ram cost 20 / cap 2 and CROWD_WEIGHT 0. Enemy flag `crush`: a
  knight, militiaman, squire or gate guard who reaches it dies and it rolls
  on without pausing (runMelee); the hero never targets it. Measured before
  the range cut (`--chapter iron --endure`, seeds 1-4): ir1-crowstair as
  before, undercliff and ir5 roughly doubled, the knight-leaning burst plan
  collapsing at the Citadel. Variants on those two levels: HP 1900 changed
  nothing at ir5; without the crush undercliff went back to about the old
  numbers but ir5 did not. So the armor is the ram's main lever (and the
  crush the Undercliff one). PROVISIONAL pending the owner's playtest.
- Escorts: a faction's `escort` ({ type, per, max, from }) sends that foe
  along with any wave of `per`+ rank and file (waves.js `escortOf`), marked
  `amid` so startWave spreads it through the middle of the biggest group —
  the Iron Kingdom's Aegis Magister. It shows in the wave preview like any group.
- Riders: `splitInto` + `splitDrop` drops the children where a flier died
  (dazed a moment, `dropAt` makes the renderer drop them from the saddle);
  `deathSkin` names the rig its death crumbles in (the gryphon's is
  `gryphonMount`, the empty saddle).
- Air fights: a flier with `airAtk`/`airReach` (the gryphon knight) turns
  on any Skyknight war-eagle in reach — `gangOnEagle` in update.js sets
  `e.airFight`, which holds it in the air (movement treats it as held) and
  eases it to her side (`airOx/airOy`); it strikes on its own `atkRate`
  clock (meleeCd/atkAnim, so enemies.js plays its fight sheet), and a flight
  gangs up. The eagle still picks fliers first. With the sky clear she
  strafes the road (`strafe`: PASS_MS/STRIKE_MS passes, alternating
  sides); draw.js picks her frames off `eg.passAt`/`eg.blowAt`/`eg.latched`.

## The Aegis Magister hangs back (2026-11-08, owner request)

Provisional, pending the owner's playtest. Health 200 -> 300, and he stands
off your soldiers like the archers, only nearer: `standOff: 50` (enemies.js;
the necromancer's standOff code in update.js, same `pauseLeft` budget, 30 s;
archers halt at 98-100 since the same day, the necromancer at 100). At 50 the foes his column
sends into your knights still stand inside his 80 ward ring, so he keeps
shielding them while out of their reach. He still strikes back (`atk` 12) if
a soldier walks out to him. Measured `--chapter iron --endure`, seeds 1-2,
better doctrine per level: chapter total 8079 / 8237 -> 8473 / 7623 castle
damage (noise; per level the seeds disagree, e.g. ir5 975 -> 1209 on seed 1,
1229 -> 956 on seed 2). All 15 held. The sims never single him out.
Later the same day (owner) his aegis went to every 3 s (`wardEvery` 3000,
was 8000) but lays ONE shield a cast (`wardStep` 1, enemy field read in
update.js's ward loop) on everyone within 80, up to `wardHits` 3; before,
each cast refilled all three. A warder without `wardStep` still refills.
Himself he refills to all three every cast (owner, same day).
The ring and the ward sound play every cast. The Field Guide's row reads
"+1 shield every 3.0s, up to 3". Measured `--chapter iron --endure` seed 1,
better doctrine, against the gryphon change: 8447 -> 9272 (+10%; Crowstair
511 -> 852, Warden Moor 1108 -> 1302, the first levels and the Citadel flat;
all 15 held, none stuck). Provisional ("may need tweaking").
And he **follows his column** (owner, same day: he hung back at the first
knights while most of his column walked past them, unshielded):
`followColumn: true` (enemies.js) lets `columnGone` (update.js) override his
stand-off. It counts his foot troops within `COLUMN_SPAN` 260 of road: free
ones (not held, `blockedBy` null) more than `COLUMN_PAST` 40 ahead of him
against everyone else (behind, beside, or held in a fight his ring already
reaches); when the free ones ahead are the greater part, he walks on after
them, past the fight (a free knight may still seize him). Checked headless
(one knight that holds one levy, 14 levies): old rule kept 1-3 of 14 in his
ward while 13 walked past, new rule ~9 of 14; with six knights holding all
six levies he still stands off 63 back with all six in his ward. Iron
`--endure` seed 1, better doctrine: 9272 -> 9424 (Blackcliff 1399 -> 1535,
the rest within ~10; all 15 held, none stuck).
He also **waits for his column** (owner, same day: "one just charged ahead
even when there was a huge group of soldiers behind him"): `columnBehind`
(update.js) holds him while at least three of his column, and more than
are with him, are over `COLUMN_LAG` 60 behind him (a `waiting` flag in the
movement, budget `COLUMN_WAIT_MS` 20 s a foe). His column (`inColumn`) is
the foot rank and file: no archers, healers/captains (`packRange`), rams,
fliers or monsters. Headless: spawned 100-250 ahead of 12 levies, he
settles ~60 ahead of their middle with 6-10 in his ward (was ~150-190
ahead, 0-2 in it).

### The Siege Ram

**The Siege Ram gives** (owner, same day: "it was tanking the whole wave"):
`mres` -0.5 (magic hits it x1.5; a negative mres reads "Weak to magic +50%"
in the Field Guide and the enemy tooltip), `trapBane` 1.5 (a trap's blow on
it pierces its 0.6 armor and is x1.5, update.js trap loop: a level-3 spike
98 -> 147, was 39), and `castleDmg` 4 -> 5. Checked headless. Iron
`--endure` seed 1: 9424 -> 9396 (flat: the sim's commander seldom lays traps
under a ram, and rams seldom leak). The owner finds the trap bite "a bit
high" and is testing it; levers: `trapBane` 1 (pierce only, 98) or drop the
pierce in the trap loop (x1.5 on top of armor, ~59).
Later the same day (owner) its health went 2300 -> 1500 and its speed
46 -> 38 (the column walks in its lee at that pace; at 30 it once arrived
in one lump and doubled the Iron back half's bleed). `--level crowstair /
ir5 --endure --check-wall` seed 1, better doctrine: 858 -> 750 and 1478 ->
1569 (flat; 0 passes of a live ram, up to 116 / 154 foes in its lee).
Then (owner, same day) health back up 1500 -> 2000 (speed stays 38): the
same check, seed 1, better doctrine: Crowstair 750 -> 754, the Citadel Gate
1569 -> 1926; 0 passes of a live ram.
**No healer mends the Siege Ram** (owner, 2026-12-06): `noHeal: true` on its entry (enemies.js); the Goblin Shaman / Battle Chaplain heal loop in update.js skips any foe with it. Crowstair `--endure` seed default ran clean (1850 / 1753, held).
Its **crush no longer kills outright** (owner, same day): `crushDmg` 175
(enemies.js) tramples the man who steps in front of it (runMelee in
update.js; no `crushDmg` = the old kill), releases him, throws him 14 off
its path and downs him `RAM_KNOCK_MS` 1500 (`u.downUntil`); a survivor then
hacks at its FLANK as it rolls past (`u.flankOf`, never blocking it, his
own blows) and is not trampled by that ram again for `RAM_RETRAMPLE_MS`
4000. 175 kills Garrison L1-2, every militia and the Levy's farmers and
archers; Garrison L3 / Errant / Lancer / Levy knights live on 25-55;
Paladins, the Champion and the gate halberdiers shrug it off. Headless: L3
knights 200 -> 25, down 1.5 s, then 56 into its flank; L1 still dies.
**Then 500, heroes 40%** (owner, 2026-11-28: "I pretty much only want the heroes to survive. maybe the grand
champion"): `crushDmg` 500 kills every soldier through a trample (Radiant Basilica tops out at 493 with the full tree,
the tier-4 Gate Guard takes 350 through his plate) except the Grand Champion (950); a HERO loses `heroCrush` 0.4 of
his own max health instead (update.js `trample`), so one trample never kills him and a second ram's can. Headless:
Wren / Aldric / Ysolde at level 1 each left at 60%. Crowstair `--endure --check-wall`: 1975 / 1367 -> 1985 / 1343,
0 passes.
Then (owner, same day) it tramples **heroes and every reinforcement** too:
`rollOver` (update.js, run for each live `crush` foe right after the ram-wall
pass) tramples any unit of any band (garrisons, heroes, retinue, militia,
Hale's levy; not skiffs, not a band `leaving`) within `RAM_REACH` 18 of it,
whether or not he was fighting it, with the same `trample` (175, knocked
aside, downed, the re-trample grace), and a ranged unit downed by it stops
shooting for the 1.5 s. Heroes no longer keep clear of a ram: a melee hero
fights it like a knight (hacks its flank after the trample). Headless: every
hero lost 175 and went down, Wren at 100 hp died; Aldric's squires, Hale's
watchmen and crossbows hit; plain militia (95) die. `--level crowstair
--endure --check-wall` seed 1, better doctrine 754 -> 721, 0 passes.

### Foe archers

The same day the foe archers' bolts went up twice by 25% (owner: they "had
almost no effect"): Crossbowman `rangedAtk` 12 -> 15 -> 18.75, Barrow Archer
10 -> 12.5 -> 15.6. And regen's rest rate now waits for `HURT_REST_MS` 5000
without harm (bands.js; `resting` / `mended` in update.js, for a Knight
Hall's men and the hero): before, a man not in a sword fight mended at the
rest rate (2.5%, hero 3%) while archers shot him, so a lone crossbowman took
56 s to kill a level-3 Garrison knight and never killed a Paladin. Any drop
in health since the last tick counts as harm. Paladins' flat `heal` and the
Lifebinder are untouched (a lone archer still never fells a Paladin).
Measured `--chapter iron --endure` seeds 1-2, better doctrine, against the
magister change alone: 8473 / 7623 -> 7801 / 7638 (noise; all 15 held). The
sims' castle damage barely sees a knight's health. Provisional.
Then (same day, owner: archers "still just don't feel threatening") their
reach went up ~22%: Crossbowman `rangedRange` 82 -> 100, Barrow Archer 80 ->
98. It is also how far back they halt from your soldiers, so they now stand
well clear of every hall's seizing reach (range x 0.92 round the rally flag:
48-59) except the Lancer Order's (90). Not simmed. And an archer may now
stand and shoot for 30 s before it marches on (`STAND_MS`, update.js; was
14 s), and so may the necromancer and magister (same budget, same day).
Then (same day, owner: archers "showing up after the soldiers have been
killed, so towers just snap to them") archers got +25% health (Crossbowman
72 -> 90, Barrow Archer 66 -> 83) and march INSIDE the column:
`archersAmid` (waves.js, applied last in both `waveSpec` chains) marks every
`rangedAtk` group `amid` the wave's biggest foot group of rank and file (no
riders, fliers, rams, bosses, other escorts); startWave spreads them from
40% of that group's span to its end (`ARCHER_SPREAD`, actions.js), never
closer than `ARCHER_GAP` 350 ms, so a big company runs a little past the
column's tail. A wave with no such column keeps its archers as written.
Measured `--endure` seed 1, better doctrine, against the commit before it:
Iron 8140 -> 8281, Hollow 481 -> 505 castle damage (noise; all 30 held, none
stuck). Provisional, pending the owner's playtest.

### Cavaliers and Gryphon Knights

**Cavaliers lose their horse, not always their knight** (owner, 2026-11-08):
cavalier hp 120 -> 180, armor 0.1 -> 0.2 (the horse's barding; arrows still
bite). `splitInto: ["unhorsed", 1]`, `splitDrop`, `splitChance` 0.5 (the
boar rider's machinery): half the time the knight rolls clear where the horse
fell, dazed 650 ms, and fights on as an **Unhorsed Knight** (`unhorsed`: 110
hp, armor 0.5, speed 62, 24 a blow, bounty 7); the horse crumbles alone in
`cavalierMount` (the destrier painter with `p.riderless`: no rider, no
reins, rigs-ironmounts.js). His figure is the unseated knight's (`look:
"unseated"`, rigs-iron.js) in the cavalier's caparison red. Checked
headless: 516 of 1000 killed cavaliers rolled clear. Measured `--chapter
iron --endure` seed 1, better doctrine: 8281 -> 9308 castle damage (+12%;
the back half: Blackcliff 1111 -> 1501, ir5 1249 -> 1633), all 15 held,
none stuck. Provisional, pending the owner's playtest.
The same day the **Gryphon Knight** got the same coin flip: `splitChance` 0.5
(its knight used to survive every fall; a dead rider crumbles with the
gryphon whole, the `deathSkin` only plays when he rolls clear), armor 0.2 ->
0.3. A fallen rider is dazed `dropStun` ms (enemy field, default 650; 1000
for the gryphon's and the cavalier's knights, the boar and wolf riders keep
650). Checked headless: 505 of 1000 gryphons dropped a knight. Measured
`--chapter iron --endure` seed 1, better doctrine, against the cavalier change:
9308 -> 8447 (fewer knights walk on than before; all 15 held, none stuck).
Later the same day the cavalier's horse got the ram's trap weakness too
(`trapBane` 1.5: a trap's blow pierces its 0.2 armor and is x1.5, so a
level-3 spike 78 -> 147; checked headless). A 180-hp horse dies to two
level-3 spikes. Then (owner: "all mounted units like that") the Boar Rider
and the Wolf-Rider too (`trapBane` 1.5, armor 0.1: a level-3 spike 88 ->
147). Not the Gryphon Knight (it flies: only the Aerostat's balloons reach
it) nor the Rime Jarl's mammoth (a boss). Not simmed.

## Archers march on (from "Necromancers don't drag a wave out")

**Archers march on once their column is gone** (owner, 2026-11-27: "once all their compatriots are dead, they
start marching forward"): a `rangedAtk` foe (crossbowman, barrow archer) stands to shoot only while some live
comrade on foot is further down the road (`frontOf`, update.js, once a tick: fliers, swimmers, monsters and other
archers don't count, the risen do); after that it walks on, still shooting. `--endure` seed default, before ->
after (swarm / burst): Ironmouth 426 / 301 -> 466 / 331, Citadel 4051 / 2822 -> 4109 / 3228, Crowstair 1998 / 1295
-> 1975 / 1367, the Lichgate 907 / 1156 -> 1389 / 1164 (one run each). Provisional; the barrow archers keep it too
(owner: "yes").

## The Iron army is heavier (2026-11-27, owner request)

Provisional, pending the owner's playtest. Every Iron foe's `armor` +0.15 (levy 0.1 -> 0.25, crossbowman
0 -> 0.15, sergeant 0.55, cavalier 0.35, chaplain 0.25, magister 0.15, ram 0.75, gryphon 0.45, unhorsed
0.65, loose horse 0.35, unseated 0.45, Lord Marshal 0.5); the ram's magic weakness stays `mres` -0.5 (magic x1.5).
Shield pips at spawn (`guard`): Lord Marshal 5, chaplain 3, magister 3, crossbowman 3, cavalier 1. A
ward tops a foe up to the larger of `wardHits` and his own starting pips (`e.guardMax`, update.js), so
the Marshal refills to 5; the pip strip draws up to 5 (statusfx.js). `--chapter iron --endure`, better
doctrine per level, seeds 1/2: 10185 / 10518 -> 14122 / 14469 castle damage (+37%; the Citadel Gate
1793 / 2022 -> 2959 / 3231); all 15 held, none stuck.

## The four lieutenants (from "The owner's wishlist")

- **Mid-chapter mini-bosses** (2026-12-11, owner: "a second in command type battle that happens on level 8 of each place.
  Two guys there too"): level 8 of every chapter (the Barrowfields gw4, Kestrel Head, Wightwood hl3, Glacier Foot) becomes a
  battle against the chief's second in command, with 2 heroes (`window.heroes: 2`, set only once the mini-boss is in, so the
  level is not just easier). Needs a lieutenant per army (figure, rules, Field Guide row) and its wave(s); put designs to
  the owner first.
  **Designed** (2026-12-12, six rounds of the owner's answers; nothing built): `art/briefs/mini-bosses.md`. Troll Warlord
  (Barrowfields, 2nd hero Wren), Gryphon Marshal (Kestrel Head, Hale), Head Necromancer (Wightwood, Ysolde), Shield-maiden on a
  white bear (Glacier Foot, Aldric); each leads the last wave at ~2/3 of his chief's health with his own guard, strong weather
  peaking on him, ~1/5 more crowd, the muster finale, a first-win gift, the boss theme, a map marker.
  **Concept round 1** (2026-12-12, brief `art/briefs/lieutenants-r1.md`, its "Fix pass" the advisor's recipes): A / B / C per figure
  (Opus A/B, Fable C), each in `concept/lt-<troll|gryphon|necro|maiden>-<a|b|c>.js` plus a `-fix.js` copy with the advisor's two fixes;
  walk / attack / special (+ `loose` for the gryphon and bear) only. `node scripts/lieut-render.mjs mod=<file> tag=<fig>_<x>`
  writes the strips (`.shots/lt_*`); `scripts/concept-page.mjs` now takes `groups` (a tab per figure). Private Artifact
  "Crownguard Lieutenant Concepts" (https://claude.ai/artifact/Dro6a6dKYBYbZtp24pjhhf; page built in the lead's scratchpad
  from notes.json after padding each tab's strips to one shared frame). Owner's picks: troll B, gryphon A's design on
  the white gryphon, the bone priest ("sick"), maiden C with the bear's joints fixed. **Round 2** (brief's "Round 2"):
  `concept/lt-troll-r2.js` (horns, legs under the kilt), `lt-gryphon-r2-1.js` (A's plumed helm) / `-r2-2.js` (B's winged helm),
  `lt-maiden-r2.js` (bear rebuilt: pillar legs, bear joints). Private Artifact "Crownguard Lieutenant Concepts, Round 2"
  (https://claude.ai/artifact/2pMbSGSgeia7RNX3X1Wppk), also asking which bone priest (plain or fixed). Awaiting the picks.
  **PAUSED and WIRED IN as placeholders** (2026-12-12, owner: "put a pause on this ... I'm redesigning characters in another
  session ... use what we have as placeholders and go ahead and wire it all in"; on branch claude/sharp-darwin-kqdtja, not
  main): figures `src/render/pix/fig-{trollwarlord,gryphonmarshal,headnecro,shieldmaiden}.js` (copies of lt-troll-r2,
  lt-gryphon-r2-1, lt-necro-b-fix, lt-maiden-r2; side view only, no views); PIX `trollwarlord`, `gryphonmarshal` (+ riderless
  `gryphonmarshalMount`), `marshalknight` (afoot: the unhorsed knight's figure), `headnecro`, `shieldmaiden` (+ `shieldmaidenBear`),
  `maidenfoot` (afoot: the huscarl's figure). Enemies (enemies.js, `boss` + `lieutenant`, so the boss theme plays): Troll Warlord
  2500 hp (`slam` downs soldiers 2.2 s and frees whoever they held, `hurl` stuns a hall 3.5 s, calls 2 trolls every 22 s), Gryphon
  Marshal 2000 + 1300 afoot (dive `hurl`, calls 2 gryphon riders, always survives the fall), Head Necromancer 2900 (16 Risen a
  toll every 9 s, a 120-reach beam that heals him for all it takes: `drain` now works on ranged blows), Shield-maiden 2600 + 1500
  afoot (bear tramples 2, frost song, afoot she rages). `src/engine/lieutenants.js` runs `slam` / `hurl` (after rimeTick).
  Levels: `window.lieut` { type, guard } appends him and his guard to the last wave (waves.js); `window.heroes: { n: 2, with }`
  fields the player's hero plus the fixed companion (CrownguardGame.jsx `heroesWith`; if he already leads, the next saved one);
  `push` 1.2 (hl3 1.4); weather 0.9 (the fog's `back: true` rolls it back in over the last wave, weather.js fogTick); a 7500
  first-win purse (`LIEUT_GIFT`, campaign.js); the map shows the boss skull for now; Field Guide rows "Ground slam" / "Hurls at
  halls". `sim.mjs` prints `lieutenant: seen / slams / hurls`. Seeds 1-2, both doctrines, before -> after (castle damage summed):
  gw4 1515 -> 1776, Kestrel 3888 -> 4495, Wightwood 3388 -> 4411, Glacier Foot 3154 -> 3538; all held, none stuck (the sims field
  one hero). Not seen in a live battle in a browser (rigshot.html shows every figure drawing). Weak: the specials have no clips
  of their own on the board (slam / dive / mass raising play the attack), no front / back views, the afoot forms borrow figures.

## The owner's answers after the speed pass (2026-12-27)

- **A foe that gets through costs its own `castleDmg` once** (update.js, the leak: `e.splits = false`). The Grave Amalgam cost 6 where its card says 3, the Gryphon Marshal and the Shield-maiden 10 where theirs say 5.
- **"He slips past":** `outlasts: true` (the Head Necromancer; update.js `outlasting`). Held `SLIP_MS` 22 s by anyone without losing a twenty-fifth of his health, he breaks away and nobody can hold him for `LOOSE_MS`
  6 s. Brother Osric alone stood before him for ever under a full moon. A real fight never sets it off: he loses that much in a few seconds.
- **The early horn: "Make it 50."** `earlyPay(sec)` (actions.js): two gold for each second left, 50 at most; the wave button reads the same function.
