# Balance: the headless player, the waves, the sims

Split out of CLAUDE.md on 2026-12-27, word for word. How to measure the campaign, how every level's waves are written, what each pass changed, and the older sims.

**Newest rules**
- **Judge the campaign with `scripts/player/`, not `sim.mjs`.** The sims are a floor: they catch engine faults, stuck waves and big swings. The owner's play decides.
- **All 60 levels' waves are written by hand** in `src/data/waves-<greenwood|rime|hollow|iron>.js` (real heads; the header of the Greenwood's file is the grammar). To change a level, edit its lines and replay it. The older levers (the crowd swell, `push`, `finale`, `openRamp`, faction scripts, escorts and parties) act only on generated waves: Free Play and the Endless March.
- Don't run `tune.mjs --write` over the Greenwood: it can scale the halved orc counts back up. `scripts/player/saves/` are from 2026-12-23, before the orcs, the bats and the necromancer changed; `table.json` was measured again on 2026-12-27.
- **Agreed with the owner:** an ordinary player wins most levels first try with 3-4 stars; no replays needed; real hordes, not a few tough foes; a change to stats outside the waves goes to the owner first.
- Never send a wraith before about wave 9 of a level that teaches it. A Bombardier is never in a last wave.
- After a hall's combat numbers change, rerun `bench-table.mjs`.
- After the owner's rule answers of 2026-12-27 (fires stack, early horn 50...): Greenwood 118, Hollowfen 112, Iron 105 first tries won of 120, all within the dice of the runs before (116, 109, 110).

**See also:** `art/briefs/balance-campaign.md` and `balance-<rime|hollow|iron>.md` (each chapter's report), `foes.md` and `foes-hollow-and-rime.md` (a foe's own numbers: orcs, bats, the necromancer, the new foes), `towers.md` (prices, each hall), `campaign-and-map.md` (gold, gifts, unlocks), `CODE-RULES.md` "Tests to run".

## The headless player and the price pass (2026-12-22, owner request)

"Create a fresh game and play it through ... be smart about it ... our old way of checking was not the most reliable", and
the waves should be "more tailored to how far along the player would actually be" instead of random. **Judge the campaign's
balance with `scripts/player/`, not `sim.mjs`** (played for lives, sim.mjs's commander loses 14 of the 15 Greenwood levels with 4-6 halls up,
and `--xp-gate` hangs it: it retries a refused path for ever). It plays the real engine from an empty save, level by level,
and banks and spends everything a player would (treasury -> castle works, stars -> skill trees, hall XP gates, valor -> talents, gifts, unlocks), with
hero abilities, militia and barricades. `play.mjs` (one battle; how it thinks is in its header), `save.mjs` (banking / spending),
`campaign.mjs` (the whole chapter), `plans.mjs` (plans it tries), `table.json` (what each hall form deals, MEASURED by
`bench-table.mjs`: rerun after changing a hall's combat numbers).
- `node scripts/player/campaign.mjs average --players 6 --tries 3 --quiet` (~7 min): ordinary people (13 halls, variety, slips, slow hands).
- `... strong --fast` (~3 min): plays each level blind on 3 dice; without `--fast` it also studies each board (`--tries N`). `--genes '{"maxHalls":14}'` caps
  its halls. `--prices '{"l2base":1.2,"path":0.75}'`, `--surcharge '{"from":3,"by":0.15}'`, `--levels file.json` ({ id: { window, gold } }) try numbers without editing the game.
- A level nobody holds still opens the next. Hearts over 20 come from the Masons. The average player is NOT yet calibrated against the owner's own play.
**What it found (Greenwood, old prices; 6-8 ordinary players):** levels 1-6 are all but free (47 of 48 first tries won, 4-5 stars); from Bramblewick it
turns, and Wolfrun to the Warrens are mostly lost at first (Cinderholt won once in 14 careers). **The first wall on six levels is one and the same random
wave** (war-wave 20 or so of genWave: ~126 bats + 87 goblins: Wolfrun 17, Thistlecrag 16, Kingstones / Ravenscar 15, Blackbriar 13, Cinderholt 12).
97 of the chapter's 345 waves are generated, 86 more repeat the war-wave before. The strong player never loses: 26+ halls, mostly level-3 Archers (73-93% of the
damage on most levels), almost never a path. Gold home is ~500-1900 a level, so after the gift the second castle work comes about level 5-6 and most stay at tier 1.

**Agreed with the owner:** an average player wins most levels first try with 3-4 stars, five stars takes a plan, the Barrowfields and the Warrens may take a few
tries; no replays needed; change only the Greenwood's waves and starting gold (other stats go to the owner first); Free Play and the Endless March keep random waves.

### The Greenwood's waves, and the language waves are written in

**The Greenwood's waves are written by hand** (owner, same day: "yes start on the new waves"): `src/data/waves-greenwood.js`, one line a wave ("24 goblin, 8 wolf": the REAL
heads, no swell, no push; its header has the rules), read through a level's `window.waves` (waves.js `waveSpec`). Each level has a character and teaches one or two foes (wolf, orc on
the Vale Road; bats Thornbrook; boar riders Gullwick; ironclads Millrace; shamans Foxmere; necromancer Oakmere; trolls Bramblewick; warchief Wolfrun). `from` / `to` there only set
how tough the bodies are and the wave bonus; `tough` (new) is the last wave's extra hide, eased in over the level. Sizes set by `node scripts/player/tune.mjs [--from id] [--to id]
[--saves f.json] [--write]` (~15 min for all; it aims each wave at a depth down the road and a number of lives lost), then edited by hand. To change a level: edit its lines, replay.
Measured, 8 ordinary players, up to 4 tries, before -> after: first tries won 1-6 47/48 -> 43/48, 7-8 9/16 -> 11/16, 9-13 6/40 -> 29/40, Cinderholt 0/8 -> 4/8, the Warrens 2/8 -> 3/8;
nobody gives up on any level now, losses are spread over many waves, 3-5 stars at the win. The strong player (26 halls) still holds nearly everything untouched, but all-archers
now loses Ravenscar if its armour is heavier. Other chapters, Free Play and the Endless March send exactly the waves they did (hashed). On main since 2026-12-24; pending the owner's play.
**Hordes, and who leaves with whom** (owner, same day: "I typically like to see real hordes. Can we find a balance?", then "having the necromancies come later in a wave to
pick up bodies, shamans in groups"): the first sizing had halved the late crowds and doubled the hide; `tune.mjs --horde` lets the heads lead and `tough` follow. Each level now has
about the old random waves' heads or more (the Warrens 6179 -> 7000). A wave line says HOW IT MARCHES: `A , B` follows on (a necromancer at A's very tail), `A + B` B inside A's
column (shamans in trolls / ironclads / orcs, a warchief in his goblins), `A > B` the faster B overtakes A half way down the road, `A | B` a 9 s lull and a second blow (`marchOut`,
waves.js; the file's header has the rules and every speed). `node scripts/player/march.mjs <level> <waves>` prints when each group passes 25 / 50 / 75% of the road.

### The other chapters, and the Rimewater's waves

**The other three chapters** (owner, same day: "spin off some new sessions ... do it all autonomously"): one session each on `claude/balance-rime | -hollow | -iron`, brief `art/briefs/balance-chapter.md`, reports in
`art/briefs/balance-<chapter>.md`; this session merges them. The wave language moved to `src/data/wave-lines.js`; `campaign.mjs` / `tune.mjs` take `--chapter`, `--start` / `--end` saves; `lint.mjs`, `losses.mjs`, `hash.mjs` are new.
Replayed with the local shaman (8 ordinary players): 107 of 120 first tries won, nobody stuck; the strong player keeps 15+ hearts on every level.
**The Rimewater's waves are written by hand** (2026-12-23, its own session; `art/briefs/balance-rime.md`): `src/data/waves-rime.js`, the Greenwood's way, plus one mark: `~` = by sea (one longship a wave, grounding as the column before it comes half way down the road or up to the beach; odd / even waves
take a two-beach board's strands turn about). No foe's numbers or gold changed, only waves and `tough`. The old walls were two ice drake waves repeated on nine levels. Eight ordinary players: first tries won 51 -> 101 of 120, beaten in the end 70 -> 119 of 120. The player now learns from what gets through (`hurt` / `fear`, play.mjs), in every chapter.
`castle.js` `wallDrums` is kept per board (it was half of a battle's time on river boards). `node scripts/player/try.mjs <saves> <level>` = one level's first tries in under a minute.

Pending the owner's play.

### The Hollowfen's waves

**The Hollowfen's waves are written by hand** (2026-12-23, owner: "do the same with the other areas"; report `art/briefs/balance-hollow.md`): `src/data/waves-hollow.js` (its header has the Court's own rules), pay a head `PAY` 0.78. Measured on the real
Rimewater saves, 8 ordinary players, old waves -> new: first tries won 95 -> 89 of 120, heads 44,000 -> 66,000, waves that never end 8 -> 0, wins without a scratch 108 -> 84. **One Paladin hall stops six wraiths, three level-3 mages stop none:** never send a wraith before
about wave 9 of a level that teaches it.

`scripts/player/level.mjs`
plays one level and says who got through on which wave.

### The Iron Marches' waves

**The Iron Marches' waves are written by hand** (2026-12-23, branch `claude/balance-iron`, report `art/briefs/balance-iron.md`; pending the owner's play): `src/data/waves-iron.js` (header: how this army leaves the wood: horse, ram, foot,
bows; a magister in every column of 40+ from the third level; no ram before wave 15, at most three). The windows in levels-iron.js now start at war-wave 10-13 (a last chapter's player). First tries won by eight ordinary players, before -> after:
levels 1-10 74 -> 68 of 80, levels 11-15 12 -> 30 of 40; careers stopped by a level (4 tries) 21 -> 6. No foe changed. The Lord Marshal walks inside his last column (a written last wave may name the boss, waves.js `lastWave`). The headless player knows shields, rams, healers and gryphon
plate now (`play.mjs` classes `pips` / `wall` / `captain` / `wing`, columns in `table.json`); `check.mjs` replays a few levels from kept saves in a minute or two, `seen.mjs` shows a late wave in the real game.

### The whole campaign replayed

**The whole campaign replayed with all four chapters in** (2026-12-23, `art/briefs/balance-campaign.md`): 8 ordinary players win 417 of 480 first tries with the five new foes in (Greenwood 112, Rimewater 102, Hollowfen 97, Iron 106 of 120), five careers
stopped by a level. Saves after each chapter: `scripts/player/saves/after-<chapter>.json`; the preview build starts from them (previewSeed.js asks which chapter; private Artifact "Crownguard Preview: the balance pass, all four chapters", slug 301594df-2f69-4869-b479-43e0f06749e1). Pending the owner's play.

## Balance and testing

- `node scripts/sim.mjs --level <id> --endure` — castle damage per wave for
  a campaign level (both army doctrines); `--all`, `--ledger`, `--perf`.
- `node scripts/marathon.mjs --realm thornbrook --to 160 --endure` — a long
  Endless run with all 13 halls and all 52 final forms; reports engine
  errors, per-form damage and income.
- `node scripts/sim.mjs --chapter iron` runs one chapter's levels. The
  sims are noisy (the commander's plan swings with the dice): judge a
  change on several `--seed`s, not one run.
- Levers: the crowd (`crowd`, `CROWD_WEIGHT`, `crowdScale` per faction —
  Greenwood 1, Iron 0.6, Hollow 0.6 — `overlap` in
  `src/data/waves.js`), `SPLASH_CAP` in `src/engine/update.js`, bounty cap and
  wave bonus, per-level gold in `src/data/campaign.js` (and
  `levels-iron.js` / `levels-hollow.js`), tower stats in
  `src/data/towers.js`, castle works and endless ranks in `src/data/castle.js`.
- The Iron Marches were retuned 2026-09-27 to be clearly harder than the
  Greenwood from the first level (the owner beat them "with minimal towers"):
  bigger script counts (factions.js), tougher bodies (enemies.js), three
  shield pips on every levy, the Aegis Magister and gryphon riders that fall
  and march on. (2026-09-28, the owner: the Magister "went down real easy" —
  he now shields himself too, every 10 s. The better doctrine per seed barely
  moved; an all-heavy-hitter army bleeds far more at the Citadel, since each
  pip eats a Longbowman's shot whole.) Measured with `--endure` over 4 seeds, taking the better of
  the two doctrines per seed: 1-32 castle damage a level (it was 0-4), while
  a one-sided army bleeds hundreds — the chapter asks for a mix. Crowd 0.7+
  or the magister at every 22 heads blew the late levels up tenfold; the
  bleed sits in each level's OPENING waves, so start gold (and a level's
  `window.from`) is the finest lever there.

- Measuring today's balance (`--all --endure`, seeds 1-2, better doctrine
  per seed, with the stuck-wave fixes below): the whole day's changes
  (range cut, ram, Powder Works, hero xp, before the prices) took the
  campaign from 5224 castle damage to 13660; the Greenwood got clearly harder
  (bramblewick ~3 → ~190, blackbriar 0 → 100-460, gw5 ~24 → ~200), the Iron
  Marches' back half roughly doubled (crowstair ~190 → ~1000, undercliff
  ~440 → ~1580, ir5 ~470 → ~1120), the Hollow Court stayed near 0. The
  pricier later levels then brought it back to 9615 (gw5 ~60, crowstair
  ~640, undercliff ~970, ir5 ~790): the sim's commander buys the cheapest
  next step, so dearer finals push it into more halls on the road. The sims
  are a floor; the owner's playtest decides. (Earlier figures for ir4/ir5
  in this file came from runs that had stalled — see the stuck-wave notes.)
- Stuck waves: a wave ends only when every foe is dead, so a hold that never
  ends stalls the game. Two were found and fixed on 2026-09-29: a Paladin
  Order (magic blows, stun, heal) holding a shielded foe forever — a holy
  knight's blade is still steel, so while a pip stands his blow takes it
  (runMelee); and a foe held by a soldier no longer on the field (a band that
  stood down) — each combat tick releases any hold whose holder is gone.
  `sim.mjs --endure` prints `STUCK at wave n/N` for a run that never
  finished, and `CG_STUCK_DUMP=1` dumps the stuck wave's foes, halls and bands.

- **A level may write its own last wave** (owner, 2026-11-27: Cinderholt's 25th, a generated flight of bats and
  shamans, was "super underwhelming"): `finale: [[type, count, gap], ...]` in a level's `window` (campaign.js)
  replaces wave `count`'s spec and goes through the same swell and shaping (waves.js `waveSpec`). Cinderholt's:
  the whole horde, ~580 heads after the swell (goblins, wolves, orcs, armored, 11 trolls, riders, 2 warchiefs, 3
  necromancers, shamans, 148 bats). `--endure` wave 25 (swarm / burst): seed 1 3 / 95 -> 93 / 151, seed 2 186 / 221 with it, now
  the level's hardest wave; the level held on all four.
- **Every Greenwood level ends on its hardest wave** (owner, same day: "the final waves of all the first chapter
  ... should definitely be the hardest"): the other thirteen non-boss levels carry `finale: "muster"`: waves.js
  `musterFinale` merges the raw groups of the level's last `FINALE_SPAN` 3 war-waves by type, `FINALE_K` 0.5 of
  the summed heads (necromancers whole, a warchief no more than one wave sent, `FINALE_CAP`), then swells it as
  usual. Total health of the last wave 1.3-2x the level's next biggest (it was rank 3-5 on seven levels). Pairs on
  the same war-waves share a finale (Thornbrook / Gullwick, Thistlecrag / Kingstones). `--endure` seed default,
  last wave's castle damage old -> new (swarm / burst): Gullwick 5 / 19 -> 27 / 57, Millrace 20 / 0 -> 79 / 23,
  Bramblewick 0 / 0 -> 73 / 68, Wolfrun 16 / 4 -> 95 / 60, Thistlecrag 12 / 0 -> 132 / 84, Kingstones 22 / 0 ->
  176 / 18, Ravenscar 0 / 0 -> 84 / 0; the Vale Road and the Barrowfields still ~0 (the sim plays them
  cleanly); all held.
- **The Goblin Warrens (gw5) start with 1500 gold** (was 1000; owner,
  2026-11-07: "couldn't get past wave 3", with the Fierce fog lingering).
  `--endure` seeds 1-2: the opening waves bleed ~0; swarm 388/156 ->
  170/439 (noise), burst 1064/1076 -> 856/691.

- The owner playtests; the sims are a floor, not a target.

## The older push lever and where the sims stood (from "Enemy company rules")

- **`window.push`** (levels-hollow.js, applied in waves.js `push`): multiplies
  the rank-and-file heads of an early level from wave 1, unwarmed, for a
  player who arrives with the last chapter's towers. Hollow: hl1 x2.0 down to
  hl3 x1.2. A pure "more zombies" lever that never touches late levels.

- Sim status at the end of the pass (the Iron chapter was already lost by the
  sim commander before it — the owner's own hard pass): Hollow hl1-drownholm
  held with 1-10 castle damage each (they bled 0 before), but The Lichgate,
  Wightwood (some seeds) and The Throne of Dust are lost by the sim commander
  — pending the owner's playtest, before any easing.
