# Lasting hero levels (2026-12-14, owner request)

"Instead of it being 0-20 every level, I want a more persistent way of leveling. Overall levels."
BUILT the same day (see "How it works"); pending the owner's playtest. "The curve" has the fitted numbers.

## The owner's answers (2026-12-14)

1. **Per hero, benched heroes earn half.** Each hero keeps his own level. A hero not on the field in
   a battle still earns half the XP that battle taught (so a hero a level forces on you, the boss
   levels' three, all five at the Jarl's Fjord, the level-8 companion, is never far behind).
2. **Followers are lasting-level milestones.** Squires, archers, templars, watchmen, apprentices
   join at set lasting levels and then come to every battle from the first wave.
3. **Nothing grows inside a battle** except a lasting level-up: the hero fights at his level, and
   reaching the next one mid-fight takes effect at once (as today).
4. **Valor comes from level-ups plus first wins**, not from "the level reached on this map".

## What depended on the battle level (the code that was changed)

| Piece | Where |
|---|---|
| Level, xp, level-up (to `HERO_MAX_LEVEL` 20) | update.js `levelHero`; bands.js `heroXpFor`, `KILL_XP` |
| Health / damage / ability damage `perLevel` | bands.js `heroStats`, each hero's `data/heroes/<key>.js` |
| Second ability locked to battle level 5 | `unlock` on each ability; actions.js ability state (`b.level < a.unlock`) |
| Followers at battle levels 10 / 15 | `HERO_RETINUE[*].at`, update.js `syncRetinueOf` / `retinueAt` |
| Valor = level reached, best per map | profile.js `heroStarsFor` / `bankHeroStars` (`bestBy`); CrownguardGame.jsx victory card |
| Every hero starts a battle at level 1 | actions.js `fieldHero`; the retry snapshot keeps `level` / `xp` |
| Free Play "hero level" 1-20 | sandbox.js `heroLevel` (in `isHonest`), SandboxSetup.jsx |
| The rail's level badge and xp bar | HeroRail.jsx, CrownguardGame.jsx hero UI (`next: heroXpFor`) |
| Sims | sim.mjs fields every hero at 1 (`--hero-xp` prints the xp a battle taught) |

## How it works (BUILT 2026-12-14, pending the owner's playtest)

- **Profile:** each hero's record (profile.js `heroRecord`) has `xp`, the lasting total; the level is
  always `heroLevelOf(xp)` (bands.js), never stored apart. `bankHeroXp(key, gain, { firstWin })` adds it
  and pays the valor; it reads and writes storage fresh, like the halls' xp.
- **In battle:** `fieldHero(g, key, level, x, y, talents, baseXp)`; the band carries `baseXp` (banked
  before the battle) and `gain` (learned in it). `dealDamage` adds each kill's `killXp` to the wave's
  pool (`g.wavePool`, and `g.xpPool` for the whole battle) and to each hero's `waveXp`; when a wave is
  cleared `heroesLearn` (update.js) gives every hero `WAVE_XP` 10 x his share, and `levelHero` raises
  him to whatever baseXp + gain reaches, at once (the level-up flash and sound, a new follower or the
  second ability waking). Free Play, the sandbox and the Endless March after a win teach nothing.
- **Banking** (CrownguardGame.jsx `bankHeroes`): when a campaign battle ends (won or lost) or is left
  (`parkBattle`, `leaveBattle`), each fielded hero's `gain` goes to the profile and into `baseXp` in the
  band, the retry snapshot and the kept battle (checkpoint), so nothing counts twice; a resumed battle
  takes the larger of its kept baseXp and the profile's. Every hero NOT on the field learns
  `BENCH_SHARE` 0.5 of the fielded heroes' mean.
- **Stats:** `heroStats(key, level, talents)` reads `heroPower(level)` = 3 + (L-1) x 11/29, the old
  per-battle level a lasting level stands for (level 1 = the old 3, level 30 = the old 10;
  `POWER_FROM` / `POWER_TO`), so the `perLevel` slopes are unchanged.
- **Wraiths slip a hold** they take no harm from for 15 s (update.js `HAUNT_HOLD_MS`), unholdable 6 s:
  a high-level hero outhealed a wraith's claw and held it for ever (a stuck wave in the sims). The owner is unsure of this rule
  (2026-12-14): marked for review, see CLAUDE.md, Open threads.
- **Abilities:** the second wakes at lasting level `ABIL2_AT` 3. **Followers:** `RETINUE_AT` 10 and 20,
  from the first wave (kit.js; every hero's sheet reads them).
- **Valor:** `VALOR_PER_LEVEL` 8 a level gained, `VALOR_FIRST_WIN` 3 to each hero on the field in a
  level's first win. Talents and costs unchanged. `bestBy` stays in old records, read only by the seed.
- **Cap:** `HERO_MAX_LEVEL` 30 (about 4,770 xp).
- **Free Play:** Hero and Pace tab, "Hero level" (`heroAt`, sandbox.js): 0 = "His own" (the default),
  1-30 sets it for the run; set above 1 ends stars and XP as before.
- **Old saves** (`seedHeroXp`, run once a save file at CrownguardGame.jsx's load, `heroXpV`): every hero
  starts at `expectedHeroXp` of the level after the furthest one cleared (campaign.js, share 0.35); a
  hero who never fought (no `bestBy`, no valor) half of it. Valor and talents kept.
- **UI:** the rail's tiles and the hero's menu show the lasting level and an xp bar into it; the
  victory and defeat cards list each hero's xp, levels and valor, and one line for the heroes at the
  castle; the War Room's HEROES tab shows his level, xp bar, next milestone, and his numbers at his level.
- **Sims:** `sim.mjs --hero-level auto|N` (auto, the default: `expectedHeroXp` of the level played);
  `--hero-xp` prints what each hero learned and the battle's pool.

## The curve

(Filled from the sims: `node scripts/sim.mjs --all --endure --hero-at <0.35|0.5|0.65> --hero-xp`.)

**Why not kills as today:** a well-placed hero's xp per map (today's `killXp`, best of three posts,
one clear each) sums to ~18,000 over the Greenwood, ~6,000 over the Iron Marches, ~41,000 over the
Hollowfen, ~16,000 over the Rimewater: Iron's few tough foes teach little, the Hollow's floods of
1-bounty Risen teach a floor of 1 xp each. A lasting level on that would stall in Iron and leap in
the Hollow. **His SHARE of the fighting is steady:** xp / the battle's whole pool (`g.xpPool`, what
a hero with every kill would have learned; `sim.mjs --hero-xp` prints both), best post: Greenwood
0.43, Iron 0.37, Hollow 0.52, Rime 0.48 (each level 0.14-0.71); averaged over three posts 0.20-0.26.

**So a wave teaches its share:** at each wave's end a hero banks `WAVE_XP` 10 x (his `killXp` that
wave / the wave's pool). Placement still decides it (own kills x2, a share nearby), every map is worth
the same a wave in every chapter, and the level-up shows at the wave's end. The campaign is 1378
waves, so one clear of everything at share s pays 13,780 s.

**The level curve:** `xpFor(L)` = 90 x 1.04^(L-1) (90 for level 2, ~280 for level 30); 30 needs ~4,800 in all.
| Share | Where that player stands |
|---|---|
| 0.45 (well placed) | ~L14 after the Greenwood, ~L22 after Iron, L30 late in the Hollowfen |
| 0.35 (decent) | ~L12, ~L19, ~L25, L30 at the Jarl's Fjord |
| 0.24 (anywhere) | ~L9, ~L15, ~L20, ~L24 |
| benched (half the fielded hero's) | about half the levels' xp: ~L15-L18 by the end |

**Strength:** the five heroes' own `perLevel` numbers stay; lasting level L fights as today's battle
level `power(L)` = 3 + (L - 1) x 11 / 29 (fractional): a fresh hero is today's level-3 hero, a level-30
one today's level 14. **Milestones:** second ability at lasting 3, first follower at 10, second at 20.
**Valor:** `VALOR_PER_LEVEL` 8, `VALOR_FIRST_WIN` 3 to every hero on the field: the main hero ~410 over
the campaign (294 maxes a hero's talents), a benched one ~130-150.

**Balance to check when built:** the hero is now flat across a map (today he starts at 1 and ends at
9-15), and followers march from wave 1 once earned. Sim each chapter with the hero at the level the
0.35 row gives there (`sim.mjs --hero-level N`, to add) against today's numbers before the owner plays.

## Measured (2026-12-14)

`--all --endure`, better doctrine per level, castle damage summed per chapter, before (heroes climbing
from 1 each battle) -> after (each hero at `--hero-level auto`). Seeds 1+2 with `POWER_TO` 14:
Greenwood 9702 -> 9262, Iron 36063 -> 31889, Hollow 30382 -> 21463, Rime 16496 -> 13860 (every level
held; the Reedmaze stuck once, fixed by the wraith rule). Seed 1 with `POWER_TO` 10 (what is in the
game): Iron 18272 -> 16000, Hollow 15376 -> 11896, Rime (13 levels) 8099 -> 7152, so the later
chapters still run 10-25% easier. Power barely moved Iron: most of the ease is the FOLLOWERS riding out
from wave 1 (one from level 10, two from 20) where today's hero earned his first only near a map's end.
Levers if the owner finds it soft: `RETINUE_AT` (e.g. 15 / 25), `POWER_TO`, `EXPECTED_SHARE` (how
high the sims seat the hero), or the levels' own crowds. The sims never fire abilities.
