# Lasting hero levels (2026-12-14, owner request)

"Instead of it being 0-20 every level, I want a more persistent way of leveling. Overall levels."
NOTHING BUILT YET. This is the plan; the numbers in "The curve" are fitted from the sims below.

## The owner's answers (2026-12-14)

1. **Per hero, benched heroes earn half.** Each hero keeps his own level. A hero not on the field in
   a battle still earns half the XP that battle taught (so a hero a level forces on you, the boss
   levels' three, all five at the Jarl's Fjord, the level-8 companion, is never far behind).
2. **Followers are lasting-level milestones.** Squires, archers, templars, watchmen, apprentices
   join at set lasting levels and then come to every battle from the first wave.
3. **Nothing grows inside a battle** except a lasting level-up: the hero fights at his level, and
   reaching the next one mid-fight takes effect at once (as today).
4. **Valor comes from level-ups plus first wins**, not from "the level reached on this map".

## What depends on the battle level today (the code to change)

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

## How it will work

- **Profile:** each hero's record (profile.js `heroRecord`) gains `xp`, the lasting total. Level is
  derived from it (`heroLevelOf(xp)`), never stored apart, so it can't drift.
- **In battle:** the hero is fielded at his lasting level. Kills teach xp exactly as today
  (`killXp`, own kills double, a share nearby); it goes on a battle LEDGER (`b.xpGain`), and the level
  shown is the one banked xp + ledger reaches, so he still levels up mid-fight. Banked like hall XP:
  at the battle's end or when it is left (`bankLedger` beside the halls'), the profile merges with max
  so a stale React profile never takes xp back. A retried wave's snapshot keeps the ledger as it stood
  at the wave's start (no xp counted twice). The checkpoint keeps it like `towerXp`.
- **Benched half:** when a battle banks, every hero NOT on the field gets half the xp the fielded
  heroes earned (their mean, if several). Free Play and the Endless March after a win earn nothing,
  as the halls do. Lost battles: still bank (the kills happened), as the halls do.
- **Stats:** `heroStats(key, level, talents)` keeps its shape; the `perLevel` slopes are re-cut so a
  hero at the level a player usually has at each point of the campaign is about as strong as the
  time-averaged hero of today's climb there (see "The curve").
- **Abilities:** the second ability unlocks at lasting level `ABIL2_AT` (3: early in the Greenwood).
- **Followers:** the first at lasting level 10, the second at 20 (`HERO_RETINUE[*].at`).
- **Valor:** `VALOR_PER_LEVEL` a level gained (paid the moment it is banked), plus a first-win purse
  for each map (`VALOR_FIRST_WIN`), paid to every hero on the field. Replays pay xp (and so level-up
  valor) but no first-win purse. Talents and their costs unchanged. `bestBy` is kept only to read old saves.
- **Cap:** lasting level 30 (`HERO_MAX_LEVEL`).
- **Free Play:** heroes come at their lasting level; the "hero level" setting becomes an override
  ("Their own" by default). Any override above the hero's own level ends stars and XP, as today.
- **Old saves:** a hero's starting xp is worked out from what the save already shows: the valor he
  has earned (spent + unspent) mapped back onto the level curve, and at least the "expected" level for
  the campaign levels cleared (`expectedLevel(cleared)`), so nobody starts behind a new player.
  Talents bought stay bought.
- **UI:** the rail's tile shows the lasting level; its menu's xp bar is the lasting bar. The victory
  card lists each hero's xp gained, levels gained and valor paid (benched heroes on one line). The War
  Room's HEROES tab shows each hero's level, xp bar and the next milestone (ability, follower).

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
