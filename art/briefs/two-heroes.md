# Two (or more) heroes on one level: what has to change

Owner, 2026-12-11: "start figuring out what needs to change in order for us to use two heroes (or
more) at once on some levels. We can decide what levels later." This is the audit and a plan.
Nothing is built.

## The short answer

The engine is most of the way there already. A hero is a BAND (`kind: "hero"`, actions.js
`fieldHero`), and the fighting, the hooks (`heroHook(b.hero)`), the per-hero `world` / `buffs`
passes (update.js runs every hero file's hooks), Hale's levy (`heroId`) and the drawing all loop
over bands. Two heroes standing in `g.bands` would mostly fight correctly today.

What breaks is everything that asks for "THE hero": about 25 call sites of
`g.bands.find((b) => b.kind === "hero")` / `heroBand(g)`, plus one-of-a-kind state (`g.heroSwap`,
the `"hero"` / `"ab:<id>"` aims, the snapshot's `hero`, the saved `crownguard.hero` key, the tray's
one hero row). The real work is the UI on a phone and a few rules the owner must pick.

Rough size: engine + saves ~1 day; the tray / hero menu / pickers ~1-2 days; sims and balance after.

## What changes, by place

### Engine (one hero assumed)
| Where | Today | Change |
|---|---|---|
| actions.js `heroBand(g)` | first hero band | keep as "the picked hero" (`g.heroPick` id, else first); add `heroBands(g)` |
| actions.js `fieldHero` | one post, gx-70 | a list of posts: second hero a step up the road (`onRoad`) |
| actions.js `fireHeroAbility(g, id, x, y)` | the one hero | take the band: `fireHeroAbility(g, bandId, id, x, y)` |
| actions.js kill XP (~line 524) | only the first hero earns | every hero: own kills full, share if within `KILL_NEAR` (see "Rules") |
| actions.js `takeSnapshot` / `restartWave` | `hero: {...}` | `heroes: [...]`; read an old `hero` as a list of one (kept battles on players' phones) |
| actions.js `canSwapHero` / `swapHero`, `g.heroSwap` | one swap | swap per band: `g.heroSwap` keyed by band id; refuse a hero already on the field |
| update.js `syncRetinue` | one retinue band | one per hero (find by `heroId`); slots round each hero |
| update.js leaving hero (~1481) | reads `g.heroSwap` | read the swap for that band |
| engine/heroes/*.js | g-level lists (`g.consecrated`, `g.thunderheads`, `g.haleFx`) | fine for two DIFFERENT heroes; forbid the same hero twice and nothing else changes |
| render/heroes/hale.js `hale(g)` | first Hale | fine with no duplicates |

### The game component (CrownguardGame.jsx)
- `initGame`: field a list (`opts.heroKeys`), from the level's count and the player's picks.
- Aims: `g.rallyFor === "hero"` becomes `"hero:<bandId>"`, `"ab:<id>"` becomes `"ab:<bandId>:<id>"`;
  the keep-list in the loop, the ribbons, `handleTap` and the dead-hero disarm follow.
- Tapping a hero on the field opens THAT hero's menu (the nearest within 16).
- HUD sync: `ui.hero` becomes `ui.heroes` (the `heroKeyUi` signature joins both).
- End of battle: `payHero` pays each hero's stars (`bankHeroStars` per key, already per hero per map).
- `resumeBattle`: each kept hero wears his current talents.
- Saved pick: `crownguard.hero` becomes a list (`crownguard.heroes`), the old key read as slot 1.
- Change hero (before the first horn) and the pause menu pick per slot.

### The tray's foot (the hardest part, on a phone)
Today: the hero on a full-width 56-tall row, Masons and militia half each under him. Two heroes
need room. Options to draw for the owner (concept round before building):
- **A** two half-width hero rows (portrait, level, health bar; no names), Masons | militia under.
- **B** one hero row with a toggle (tap to switch which hero it shows; a small second portrait).
- **C** four quarter tiles in one row: hero, hero, Masons, militia.
The hero menu (`talentPanel`) stays one hero at a time, opened from that hero's tile.

### Data
- A level's `window` (campaign.js) gets `heroes: 2` (default 1). Free Play: a "Heroes 1-3" choice in
  the Hero tab (`sandbox.js`, `heroKeys` list instead of `heroKey`; not in `isHonest`; no upper limit).
- The map's level card: a "Two heroes" line so the player knows before the battle.

### Tools
- `sim.mjs --hero aldric,wren`, posts with `--hero-at 0.6,0.9`; `bench-hall.mjs` untouched.
- The phone harness (`src/dev/repro.js`) reads `window.__cg`; check it after the rename.

## The owner's answers (2026-12-11)
1. Two-hero levels get HARDER to match (more / tougher foes or less gold); which levels, later.
2. The player picks both heroes.
3. XP: each hero earns as if alone.
4. Valor: both bank their own stars on a win.
5. Never the same hero twice.
6. Overlapping damage boosts: the larger applies (as today, `Math.max`).
7. ANY number of heroes: no cap in the code; the tray needs a layout that scales (scrolling or switching),
   so the tray concept round must show how three or more fit on a phone.

**The hero tray gets a redesign** (owner, 2026-12-11: "We can design a new hero tray for when this happens.
I've been thinking we need an upgrade on that anyways"): not just room for more heroes, an upgrade of the
hero's part of the tray for every level, one hero or many. A concept round (the `concept-round` skill).

## Rules the owner was asked (kept for the record)
1. **Which levels**, and do they get harder to match (more foes, less gold), or is a second hero a
   reward / a level gimmick? A second hero is a big jump (Hale's levy measured the strongest ability).
2. **Who picks:** the player picks both, or the level names one (e.g. a story level: "Wren rides
   with you") and the player picks the other?
3. **XP:** each hero earns as if alone (both level as fast as one does today), or kills are shared
   (each levels slower)? Recommended: each as if alone; it keeps the level curve and the stars.
4. **Stars (valor):** both heroes bank their level's stars on a win? Recommended: yes, each his own.
5. **The same hero twice:** never (recommended; the hero files keep shared lists on `g`).
6. **Buffs that overlap** (Hale's levy horn and another hero's): today `atkBuff` takes the larger
   (`Math.max`), so they never add up. Keep it.
7. **More than two:** the engine change is the same for any number; the tray is what limits it.
   Recommended: design for two, cap at three.

## Order of work
1. Engine + saves behind a list (one hero behaves exactly as today: sims byte-identical, kept battles
   from before still resume). 2. A Free Play switch to play two heroes with the current tray (a
   plain second row) for the owner to feel it. 3. Tray concept round (A / B / C). 4. Campaign levels.

## Status (2026-12-11, evening)

- **Engine: done** on branch `claude/multi-hero-engine` (commit "Engine: several heroes on one battlefield"),
  to be merged once the tray is picked. Every hero is its own band; kill XP pays each as if alone; one retinue
  per hero (update.js `syncRetinue` / `syncRetinueOf`); the retry snapshot and the kept battle hold `heroes: [...]`
  (actions.js `snapHeroes` still reads an old one-hero `hero`); `swapHero(g, key, talents, id)` per hero, keyed
  `g.heroSwap[bandId]`, never into a hero already out or already coming; `fireHeroAbility(g, id, x, y, heroId)`;
  `heroBand(g, id)` falls back to `g.heroPick` then the first; `initGame` takes `opts.heroKeys`; `sim.mjs --hero a,b`.
  One-hero sims byte-identical (gw3, ir2 with Hale). Two / three heroes run clean (gw3 aldric+wren 129 / 118, ir2
  hale+osric+ysolde 182 / 153).
- **Not done (waits on the tray pick):** `ui.heroes` and every "the hero" read in CrownguardGame.jsx (the `"hero"`
  and `"ab:<id>"` aims set `g.heroPick`), `payHero` per hero, the saved hero list, the pickers, level data
  `window.heroes`, Free Play `heroKeys`.
- **The tray:** concept round `art/briefs/hero-tray.md` (A slim foot, B the board's edge, C expanding portraits).

## Built (2026-12-11, night)

The tray (option E, `src/ui/HeroRail.jsx`) and everything on the "Not done" list above: `ui.heroes`, per-hero aims,
`payHero` per hero, `window.heroes` as a count with the saved band (`crownguard.heroes`), Change hero per tile saving the
band, Free Play's `heroMore`. Checked headless: 2 / 3 heroes from a count, a swap saved, a win paying both, Free Play
fielding three. Left: choosing which levels field several (the owner's call) and their tuning.
