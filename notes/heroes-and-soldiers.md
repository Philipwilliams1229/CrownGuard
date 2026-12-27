# Heroes and soldiers: roles, abilities, levels, how a man fights

Split out of CLAUDE.md on 2026-12-27, word for word. What each hero does, XP, valor and talents, followers, and the rules every soldier shares (holding a foe, regen, bowmen, the militia).

**Newest rules** (where two notes below disagree, these win)
- **Each hero has a role** (2026-12-26, "Every hero has a role"): Aldric the wall, Hale the holder, Osric the soldiers' friend, Wren the hunter, Ysolde the storm. Their numbers there replace every older one below.
- Ysolde's specials are Freeze Blast and Sunfall. Chain Storm and Thunderclap are gone; the ids `storm` and `thunder` stay for saves.
- Hale's Halberd Sweep is a whirlwind of three full spins. His levy follows him.
- A melee hero reaches 60, like a knight. Every hero stands on the road.
- **Several heroes in one battle are in the game:** 3 on the Greenwood's, Rimewater's and Hollowfen's boss levels, 5 at the Citadel Gate, 2 with each lieutenant. Their tiles are `src/ui/HeroRail.jsx`, at the board's right edge.
- A foe is held by one man; the others gang up on it.
- The militia goes home when the horn can sound again, but finishes its fight first. Its tiers: `castle.md`.
- `killUnit` may leave the man standing (Osric): check `u.state` after it.
- Wren's "Hobbling Shot" never slowed anyone and is to be swapped for another talent, the owner's pick (2026-12-27).

**See also:** `heroes-look.md` (figures, clips), `ui.md` ("The hero's button arms his move", the War Room), `castle.md` (the Levy, the Gate Guard), `towers.md` (the Knight Hall, the Covert), `foes.md` (rams and heroes), `art/briefs/two-heroes.md`, `art/briefs/hero-tray.md`.

## The newer heroes (2026-10-02, owner's picks)

**Every hero has a role** (2026-12-26, owner: "I want each to have a specific role"; provisional, pending their play; this wins over the older notes below):
- **Aldric, the wall:** hp 560 +84 -> 740 +112, a blow 26 +5 every 720 ms -> 45 +9 every 1100 (health and damage only: no boss hunting, owner). Shield Slam breaks every blue shield in
  its ring first. Valiant Charge goes to any spot tapped (`reach` gone; 1.2 s at most). Soldiers (never heroes) within 90 of him strike 25% harder while he stands (`lead`, engine/heroes/aldric.js; owner, same day).
- **Hale, the holder:** holds 5 (was 3); those besides his first strike at half (`fend`). His spin drags foes in (`drag`, hale.js `dragIn`) for less (28 +4, was 40 +6); at 2x / 4x foes in the ring wait for the
  blade. The levy's men hit half as hard.
- **Osric, the soldiers' friend:** `mend` 5 -> 8%; soldiers (never heroes) within 70 take `ward` 20% less and come back 1.6x sooner. They also mend 2% of their health every second, fighting or not (`soldierRegen`; owner, same day). Sanctuary stands up whoever fell in its ring at half health;
  no soldier on Consecrate can fall. It works through osric.js `spare`, asked by update.js `killUnit`: a call to `killUnit` may leave the man standing, so check `u.state`.
- **Wren, the hunter:** `hunts` (update.js `huntRank`): fliers first (x2 damage), then healers / raisers / warders, then the nearest. Plain arrows a fifth weaker, and one every 620 ms, was 470 (owner, same day); whoever she hits takes 15% more
  (`mark`, 1.5 s), Heartseeker's mark 30% for 8 s (`markFoe`: a weaker mark never stretches a stronger).
- **Ysolde, the storm:** bolts unchanged. **Freeze Blast** (id `storm` kept for saved talents): all within 78 frozen 4 s; bosses, Rime foes and the stun-proof slowed 40% (`e.chillUntil`, which slows even `immSlow`);
  a blue shield keeps it out (owner). **Sunfall** (id `thunder`): 1.5 s of growing a fireball over her staff, then it flies where tapped: 170 +20 a level in 62, then lava 5 s. She falls while charging = the charge is
  handed back. Drawn in render/heroes/ysolde.js (baked ball) with the Thunderclap's clip; the blast and lava are the game's own. Chain Storm and Thunderclap are gone.

**Measuring the heroes:** `node scripts/bench-hero.mjs` (one hero alone against a steady stream: damage, foes held, falls;
`--alone` without followers, `--quiet-hands` without abilities) and `node scripts/player/heroes.mjs <saves.json> <level ...>`
(ordinary players on a real level with each hero and with none, talents made equal; ~3 min a level, noisy at 8 runs).
Bench, level 10, abilities and followers on, boss / crowd / armor / iron / undead damage a second, before -> after: Aldric 113 107 75 49 30 -> 127 124 81 45 29; Wren 134 126 117 59 69 -> 137 122 114 60 76;
Osric 102 98 102 72 113 -> 102 100 105 74 120; Hale 138 199 127 98 103 -> 90 192 128 103 109 (foes held in a crowd 3.5 -> 4.5); Ysolde 92 101 102 11 61 -> 101 112 111 19 68.
Battles of 32 won / hearts lost a battle (Cinderholt (Greenwood 14), Frostmere (Rimewater 11), Drownholm (Hollowfen 9), Gallows Cross (Iron 9); `heroes.mjs`, 8 runs each, noisy; the "before" also predates
the bats' halved health), before -> after: no hero 19 / 18.6 -> 20 / 16.3; Aldric 14 / 21.4 -> 17 / 16.9; Wren 20 / 14.4 -> 24 / 10.5; Osric 18 / 15.5 -> 17 / 17.3; Hale 21 / 15.8 -> 19 / 14.4; Ysolde 16 / 15.8 -> 18 / 14.8.
With Aldric's `lead`, Osric's `soldierRegen` and Wren's slower bow (same dice; no hero 20 / 16.3): Aldric 18 / 14.8; Osric 18 / 17.8 (best of all at Drownholm, 5 of 8, worst at Gallows Cross, 22 hearts); Wren 22 / 11.8.

**Melee heroes reach like knights** (owner, 2026-12-12: they crossed the road to fight foes on another
stretch): Aldric 100, Hale 95, Osric 90 -> `range` 60 (a Knight Hall's), and the squires, templars and
watchmen 80 -> 60 (they share the hero's post). runMelee seizes within range x 0.92 of the post. Sims,
hero posted mid-road (`--hero-at 0.5`), seed default, swarm / burst old -> new: gw3 Aldric 176 / 122 ->
269 / 132, Osric 175 / 155 -> 286 / 168, Hale 201 / 120 -> 253 / 138; ir3 within ~5%. Provisional.

Brother Osric (battle friar), Captain Hale of the Watch and Ysolde the
Stormcaller joined Aldric and Wren. Each keeps everything in files of its
own, so several sessions can work on heroes side by side:
- `src/data/heroes/<key>.js` — the whole sheet (`hero`, `abilities`,
  `talents` with `abilityLine` from `data/heroes/kit.js`, `retinue`),
  merged into HEROES / HERO_ABILITIES / HERO_TALENTS / HERO_RETINUE by
  bands.js. An ability may carry `aimHint` (the aim ribbon's words for an
  `aim: "foe"` ability).
- `src/engine/heroes/<key>.js` — hooks the shared engine calls (header of
  `engine/heroes/index.js`): `fire` (actions.js fireHeroAbility), `tick`
  (the hero branch of update.js's bands; true skips the fighting),
  `world` (every frame), `shoot` (a ranged hero's shot, runRangedBand),
  `strike` / `hurt` (runMelee and the held foe's blows), `buffs` (after the
  Support halls clear and lay atkBuff), `reset` (a retried wave).
- `src/render/heroes/<key>.js` — `pose` (enemies.js), `under` and `fx`
  (draw.js). Figures in rigs-crown.js (style guide, "The newer heroes'
  figures"). The hero's rig is `HEROES[key].rig` everywhere.
- A new hero: a data file, an engine file, a render file, a rig, an entry
  in each of the three index files, icons in `ABIL_ICON`
  (CrownguardGame.jsx), and the title crowd's WALKERS/HEROES sets
  (ui/titleCrowd.js). The pickers (campaign card, pause menu, Change hero,
  Skills & Heroes, Free Play) lay out any number of heroes as portrait tiles.
- **Osric**: holy blows (`st.magic`) + `smite` on the undead (`isUndead`:
  Hollow faction, raised, wraiths); mends soldiers near him; Sanctuary
  (heal ring, sears and stuns the undead, dazes the living), Consecrate
  (blessed ground; its burn 45 +8 a level -> 25 +4 a second, owner 2026-11-20:
  it wiped whole floods). Templar retinue (paladin rig).
- **Hale**: `holds` 3 foes at once and sweeps them all. **Halberd Sweep**
  (id `brace` kept for saved talents; owner, 2026-10-05): three swings
  (lead 260 ms, gap 520, both x game speed), each striking EVERY ground foe
  in the 180-degree half-ellipse before him (reach `r` 68, depth x0.7):
  40 +6/level physical, 700 ms stun, riders x2, a rider's trample spent on
  it, he takes 0.6 harm while it lasts. He is PLANTED for all three swings
  (owner, 2026-10-05: feet and facing locked at the press; `tick` pins them
  and skips runMelee, held foes still strike him) and plays the rig's own
  `sweep` sheet (six frames, `SWEEP` + its grips in rigs-crown.js: guard,
  blade drawn back, blade coming round, strike, follow-through, recover;
  keyed in render/heroes/hale.js `pose`). Drawn as a steel arc (alternating
  fore/backhand) plus a dotted reach ring. **Since 2026-11-24 a WHIRLWIND**
  (owner: "3 full spins, same timing as now, but they hit 360 around him"):
  `full` on u.brace strikes all round him (the Gate Guard's sweep, which
  shares `swing`, stays a half-circle); he turns one revolution a `gap`, and
  each foe in reach is struck as the blade passes its bearing, once a turn
  (owner, same day: "only get hit as the circle spins past them";
  `spinStrikes`) (`spinAt`, render/heroes/hale.js, the one
  clock for body and trail). `pose` shows him from the side (sheet `spin`,
  mirrored by `face` as the blade goes left), front (`spinFront`) or back
  (`spinBack`) by where the blade is; a hero's `pose` may now return `face`
  (enemies.js). The figure's own `spin` clips (fig-captain.js, FRONT / BACK in
  fig-captain-views.js; brief `art/briefs/hale-whirlwind.md`); without them
  pixrigs.js shows the sweep's strike pose and the views' stance. The trail is
  a steel ring at the halberd's height, far half under the figures, near half
  over. **Sound the Levy** (aim none now):
  2 watchmen (halberdier) + 2 crossbowmen (`crossbow` rig, `bows` mixed band
  as the Levy works' upper tiers) fall in ON him, soldiers a step ahead, bows
  behind; the buff ring is centred on him, the pennant planted by his shoulder.
  The crossbows take post `BOWS_BACK` 44 px back down the road from him (not
  on his spot; `bowPosts` in engine/towers.js) and are engaged like Wren (see
  "Bowmen post back and are engaged", below).
  They have no clock and never respawn: they fight until they drop (owner,
  2026-10-05), and sounding the horn again (when the 45 s cooldown is up)
  replaces whoever is left with four fresh men; a retried wave drops them.
  **They move with him** (owner, 2026-11-24: "If he moves up to attack, they
  follow"): `followLevy` (engine/heroes/hale.js `world`) re-forms the band on
  him whenever he is 6 from its rally: rally on him, watchmen 15 to either
  side across the road, crossbows `bowPosts` back from him. Their circle is
  then round him: they hold free foes coming at him and, with none, gang up
  on his (runMelee's ganging-up). Dead, he leaves them at the last spot.
  `hale-lab.html?fire=brace|levy` snaps either on the real engine. Provisional.
- **Ysolde**: ranged magic lightning that chains and prefers bare targets
  (magic glances off pips); her specials are Freeze Blast and Sunfall since 2026-12-26 (above). Retinue (owner, 2026-12-12): two apprentices at levels 10 and 15 (PIX `apprentice` = the
  Wizard Spire's level-1 mage), in her robe with white trim (fig-mage.js livery `ysolde`), casting the Spire's purple orb (magic, homing: `st.magic` in runRangedBand,
  a look-only arcane burst `BAND_BLAST` 22); their palm orb is drawn at the figure's `tip` mark (drawBandUnit).
- Measured (sims, best post and doctrine, seeds 1-2; abilities never fire
  in sims): each sits level with Aldric/Wren overall — Osric ahead in the
  Hollow, Hale ahead in the Iron Marches, Ysolde weak against Iron shields.
  Sound the Levy measured the strongest of all six abilities (`men`/`life`
  are its levers). All provisional, pending the owner's playtest.

## Levels, followers, valor and abilities (from "Balance and testing")

- Heroes (`src/data/bands.js`): level 1 at the start of every map, up to
  20, with health, damage and ability power rising per level. XP comes ONLY
  from kills (`killXp`: the foe's bounty × `KILL_XP`, doubled for the
  hero's own kills, a share for kills within `KILL_NEAR`), so placement
  matters. Each level asks a quarter more xp than the last (`heroXpFor`:
  30 × 1.25^(L-1); owner, 2026-09-29, after a hero reached 18 on the
  Citadel's thirty waves), so `KILL_XP` 0.17 puts a well-placed hero at ~level
  9-10 by the end of a 20-wave script and ~14-15 on a 30-wave map — measure by sweeping `--hero-at 0.2/0.35/0.5/0.65` with
  `node scripts/sim.mjs --level <id>` and taking the best (a player finds
  the fight; a fixed spot can sit behind the towers and earn nothing).
- Hero retinue (`HERO_RETINUE` in `src/data/bands.js`): Sir Aldric's squires
  join at levels 10 and 15 (owner, 2026-09-30), Wren's archers at 10 and 20; a follower joins the hero for that battle — squires (block,
  as knights) for Sir Aldric, archers (shoot, never block) for Wren. They
  are a `kind: "retinue"` band synced from the hero's level each tick
  (`syncRetinue`, update.js) and follow the hero's rally. A campaign hero
  reaches 10 only near the end of the script, so it barely moves the sims;
  it pays off in long maps and the Endless March.
- Hero stars, shown to the player as **VALOR** with a medal icon (`ValorIcon`, ui/hud/icons.jsx; owner,
  2026-11-26: the same star as the levels' was confusing; code names still say stars/points): a WON map pays the hero's level at the end of the scripted
  waves (never Endless) as that hero's own stars (`profile.bankHeroStars`:
  a new best on that map pays the gain in full plus half the rest; a replay
  pays half). Spent ONLY in the War Room's HEROES tab, never in
  battle: five stat talents + one upgrade line per ability, five ranks at
  `TALENT_COSTS` 5/6/8/10/13 (294 to max a hero; 45 maps since 2026-10 ×
  ~9-10 per first run). Bank the stars AFTER `bankLevel`, which saves the profile it's given.
- Hero abilities (`HERO_ABILITIES`): two per hero, fired from the hero's
  menu in battle (tap the hero button). The first is ready from the start;
  the second wakes at level 5 of that battle. Engine: `fireHeroAbility` in
  `actions.js`; the charge and the volleys run in `update.js`. Heartseeker
  takes the foe with the most max health within `pick` of the tap.

## Heroes stand on the road (2026-11-07, owner request)

"Ranged heroes are way stronger because they never go down": a hero parked in
the grass shot the column with nothing reaching him. Now every hero's post is
ON the road: `onRoad(x, y)` (engine/path.js) gives the nearest spot no further
than `LANE_OFF` (21, the outer marching lanes) from the centre line, and a tap
already inside that keeps its spot. Applied to the move order (`handleTap`,
CrownguardGame.jsx: a tap off the road sends him to the nearest spot), the
starting post (`fieldHero`, which used to stand him 40-55 px off the road on
most boards) and Aldric's Charge (its landing). So foes walk into a ranged hero
and hold her (`RANGED_ENGAGE`). The sims already posted the hero on the centre
line, so they barely move. Provisional, pending the owner's playtest.

## Bowmen post back and are engaged; the militia is recalled (2026-10-07, owner request)

Provisional, pending the owner's playtest.
- **Every bowman of a mixed band** (Crossbow Company of the Knights Errant, the
  Levy works' tiers 3-4, Hale's Sound the Levy) takes post `BOWS_BACK` 44 px back
  down the road (toward the castle) from the front line: `bowPosts(x, y, n)` in
  engine/towers.js, used by `unitSlots` (garrison, from the rally flag),
  `callMilitia` (from the call) and Hale's `fire`. The front men keep their
  stands; the archers start at the call and walk back.
- **`runRangedBand`'s hold-one-foe branch runs for every ranged band now** (it
  was heroes and retinue only): a foe that walks within `RANGED_ENGAGE` 22 of a
  bowman stops and fights him, he keeps shooting it first. So a foe that gets
  past the front men meets the archers as any soldier.
- **The militia is recalled by its own timer** (replaces "no clock", 2026-10-05):
  when `g.militiaCd` reaches 0 (the horn can sound again) the band is marked
  `recalled`; it leaves in a poof as soon as no man is fighting (state
  "fighting", or holding a foe via `blockedBy`), so a band in a fight finishes it
  (or dies) first. Hale's levy (`b.levy`) is not recalled: no clock. Sounding
  the horn again still replaces whoever is left. Wording in bands.js / castle.js.
  Checked headless: tier 4 gone at the 16 s cooldown with no foes, at ~40 s when
  a column held it; bowmen held foes in both it and the Crossbow Company.

## Idle soldiers gang up (2026-11-08, owner request)

"If there's idle knights during a battle, allow them to gang up ... Same for
militia too." `runMelee` (update.js), so every melee band: Knight Halls, the
militia and the Levy's swordsmen, the hero, retinue, Hale's watchmen. Still
ONE holder a foe (`blockedBy`); a man with no FREE foe in his circle (range x
0.92 round his post) now joins a comrade's fight on a HELD foe in it (held by
any of ours: a knight, the hero, a militiaman, a bowman a foe caught), the
one with the most health first, and keeps it while it lives. He holds
nothing: the foe strikes back only at its holder (its `meleeCd` runs only
for the holder), a cavalier's charge spends itself only on the holder, and
the leash never releases a foe he does not hold. He stands at a side of his
own (12 x 8 off the foe, by his place in the hall), and leaves for a free
foe the moment one comes in reach; if the holder falls, the joiner takes the
hold. Never a ram (`crush`), a flier or a swimmer. Headless (`x3` health):
a level-3 Garrison on one troll killed it in ~21 s, 3 men on it (before: one
man, alive after 60 s, its regen outpacing him); two trolls 28 s; six levies
9.4 -> 8.6 s; tier-0 militia on an orc (x1) killed it in 6 s (before, it
walked through them). `--endure` seed 1, better doctrine: Iron 8900 -> 9245,
Greenwood 871 -> 896 (noise: the sims' castle damage barely sees the
knights); all 30 held, none stuck. Provisional, pending the owner's playtest.

## Regen, Wren, shamans, the dock (2026-09-30, owner requests)

Provisional, pending the owner's playtest (sims barely move: the only
measured shift is gw5's swarm doctrine, 50-60 -> 100-135 castle damage, from
the shamans now walking in the thick of the warband).
- **Passive regen:** every hero heals `HERO_REGEN` 1.2% of max health a
  second (3% when not fighting, `HERO_REST_REGEN`); a Knight Hall's men
  `KNIGHT_REGEN` 1% / 2.5% at rest (all in `src/data/bands.js`; read in
  update.js's hero branch and `runMelee`). Retinue and militia do not regen.
- **Wren is not invisible:** `runRangedBand` lets a hero or retinue archer
  hold one foe that walks within `RANGED_ENGAGE` (22) of her (`blockedBy`,
  like a knight's): it stops and strikes her at its own pace, she keeps
  shooting (the engaged foe first). Rams, fliers (not wraiths), swimmers and
  foes with no melee `atk` pass her.

- **Wren's Arrow Volley** (owner, 2026-10-02: "faster, less total arrows,
  faster reload, fall from the direction of Wren, hit harder"): 4 flights
  (`beats`) of 24 +4/level, `gap` 280 ms after a 220 ms `lead`, each
  landing `flight` 460 ms after it leaves the string; cd 18 s (was 10 x 14
  over 3 s on 30 s). `u.volley` (actions.js) holds her normal shots and
  plays the rig's `sky` sheet (rigs.js passes `sky`; rigs-crown.js swings
  the bow draw up by `SKY_AIM` about each shoulder; `volleyFrame` in
  render/enemies.js). draw.js flies the shafts up from her bow, down on a
  slant from her side, and leaves them stuck till the volley fades.
  `joint-lab.html?set=crown&only=heroHunter` shows the sky frames. The sims
  never fire abilities. Provisional.

- **Sir Aldric's health doubled** (owner, 2026-09-30: "he goes down real easy"): base 280 -> 560, +84 a level (was 42); his regen scales with it. gw3 sims bled a little less (~35-45 vs 50-75).

## Several heroes in one battle (from "The owner's wishlist"; built since)

- **Two (or more) heroes on some levels** (2026-12-11, owner: "start figuring out what needs to change"; levels decided
  later): the audit and plan are `art/briefs/two-heroes.md` (engine mostly ready: heroes are bands; the work is the
  ~25 "the hero" call sites, saves, aims, and the tray's foot on a phone). Nothing built; the owner's answers (2026-12-11): harder levels, player picks all, XP and valor each as if alone, no
  duplicates, buffs don't stack, ANY number of heroes (the tray must scale).
  **The hero tray concept round** (2026-12-11, owner: "design a new hero tray ... we need an upgrade on that anyways"; the
  foot takes too much space; options for placement; the whole foot; with every hero count RAISED and its abilities OPEN):
  brief `art/briefs/hero-tray.md`; options `concept/herotray-{a,b,c}.jsx` (A slim foot, Opus; B a rail on the board's bottom
  edge, Opus; C medallions along the board's top edge that widen when picked, Fable) and `-fix.jsx` copies with Fable's fix
  (one gold count tab for ready abilities, gold only means ready, picked = the War Room's PICKED). Lab
  `herotray-lab.html?opt=&n=&state=idle|fight|dead|aim|menu&masons=` (a dev-only `window.__cgFoot` seam in
  CrownguardGame.jsx, `FOOT_LAB`, swaps the foot), shots `node scripts/herotray-render.mjs opt=<a|a-fix|...|today>`. Private
  Artifact "Crownguard Hero Tray Concepts" (slug 211e8c07-ea78-4180-80a0-04ea9116bb7a). The ENGINE for several heroes is
  built on branch `claude/multi-hero-engine` (see the brief's Status), waiting on the tray pick. Round 2 (owner: "the today
  view, but just split the box", "like B but on the right side"): D `concept/herotray-d.jsx` (today's foot, hero box split
  per hero) and E `concept/herotray-e.jsx` (B fixed as a column on the board's right edge over the castle, clear of the
  gate), added to the same page. **The owner picked E** ("I like the even boxes ... it goes vertical to keep things out of the way"); five heroes shown on the same page (cases `n5-*` in herotray-render.mjs): all five fit below the gate on a phone. Then (owner: "lets do E, but i want it pinned to the bottom of the screen, like the other menu") **E is IN THE GAME**
  (pending the owner's playtest): `src/ui/HeroRail.jsx`, rendered over the board (CrownguardGame.jsx `heroRail`): a tile
  per hero, then the Masons and the militia, standing on the SCREEN's foot (level with the wave button) down the board's
  right edge, sized 48-34 design px to fit below the gate, else running past it. The tray's foot (hero box, Masons,
  militia) and the tray's hero menu are gone; a tile opens that hero's menu fanned to its left (name, Change hero before
  the first horn with portraits of the heroes not on the field, abilities) and arms his move. `g.heroPick` is the hero
  commanded (openHeroMenu(id); a tap on any hero on the field picks the nearest). The engine branch is merged (see the
  brief's Status). A level's `window.heroes` (none set yet) or `window.__cgHeroes` in a dev lab fields several:
  `herorail-lab.html?heroes=aldric,wren,osric&realm=<level id>`. The hero's name, level and a gold XP bar show on the menu a tile opens
  (owner: "XP can be shown on clicking the hero"). **Every piece for several heroes is in** (2026-12-11, pending the owner's
  playtest): a won battle pays EACH hero his valor as if alone (`payHero` loops `heroBands`; the victory card a row each);
  a level's `window.heroes` is a COUNT (`heroesFor(n)` in CrownguardGame.jsx: the lead `heroKey` first, then the last band
  saved in `crownguard.heroes`, then roster order; an array of keys is taken as is); a Change hero in a battle of several
  saves the band for the next such level; Free Play's Hero tab has a "Riding alongside" row (`heroMore` in sandbox.js;
  any makes the run easier than Classic, so no stars or XP). Buffs already take the larger (`Math.max`).
  **The levels** (owner, 2026-12-11): `heroes: 3` on each chapter's boss level (gw5, ir5, hl5; first 2, then "3 on the
  final levels in each section instead"), `heroes: 5` on the Jarl's Fjord (the campaign's last level, "all 5 for the
  final fight"). Starting gold cut a little for it: gw5 1500 -> 1350, ir5 1400 -> 1250, hl5 1200 -> 1100, the Jarl's
  Fjord 1300 -> 1150. More to come on these levels: see the wishlist's "Boss levels fight back" and "Mid-chapter mini-bosses".
