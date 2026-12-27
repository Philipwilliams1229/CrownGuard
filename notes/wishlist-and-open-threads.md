# The owner's wishlist, and what is still open

Split out of CLAUDE.md on 2026-12-27, word for word. **Do NOT build anything here unasked.** Add a new wish here, dated, with the owner's words.

**Moved to their topics**
- Several heroes in one battle: built, `heroes-and-soldiers.md`. The mid-chapter lieutenants: wired in as placeholders, `foes.md`.
- The WebGL renderer: `performance-and-crashes.md`. The effect rounds: `effects.md`. Joints, old-style leftovers and aiming: `figures.md`. The fog: `weather-and-time-of-day.md`.

**Parked, told in full elsewhere:** the bosses' own pass, the dragon, the Raft Goblin, the Burrower, the Houndmaster (`foes-look.md`, `foes.md`, `art/briefs/iron-new-foes.md`); the Kraken (`figures.md`, "The roster and scenery concept round").

**See also:** `art/STORY.md` (the story and the list of names), `art/ZONES-4-5.md` (a fifth zone), `art/briefs/speed-pass-2026-12-27.md` (the owner's open questions of December).

## The owner's wishlist (ideas for later: do NOT build unasked)

The live backlog; KICKOFF.md's old list is all built. Add new wishes here, dated.

- **Boss levels fight back** (2026-12-11, owner, with the extra heroes: "make the crowd swell more and the bosses
  tougher. They're too easy to kill rn"): on each chapter's boss level (gw5, ir5, hl5, the Jarl's Fjord) a bigger crowd
  swell (waves.js `crowd` / a level's own lever) and tougher bosses (the dragon, the Lord Marshal, the Hollow King, the Rime
  Jarl: health, armor or phases). Re-sim each against the one-hero numbers before showing the owner.

- **A story layer** (2026-11-29, owner, WIP; one page a chapter in `art/story/`): a kingdom in decline, the campaign a comeback; the
  king murdered in secret by his brother the Lord Marshal, the heroes' adviser until the Iron Marches (moved to the
  last chapter); the Hollow King is the dead king raised. Everything decided and open is in
  `art/STORY.md`; keep it current as the owner decides. Nothing built.
- **Hidden mechanics** (2026-11-20): secrets the game never shows or explains. First idea: two
  Powder Keg Runs facing each other whose kegs MEET mid-roll go up together in one much bigger
  blast. The owner would like more like it over time; put ideas to the owner before building any.
- **The dragon's second life** (2026-11-29): a second health bar. When the first runs out the dragon is
  knocked out of the sky, folds its wings in and keeps coming ON FOOT: walking the road, spraying fire,
  biting the soldiers on the ground (so knights can block it then, unlike in the air). Needs a grounded
  dragon figure (walk, fire spray, bite clips, front / back views) and engine rules (a phase change at
  0 hp, ground-only halls able to hit it, its blows). Put the design to the owner before building.
- **Night maps** (2026-11-21): levels fought at night.
- **A standalone session on bridge logic** (2026-11-30, owner, on the Iron review page: "We need to have a
  standalone session that just focuses on bridge logic. It's been too much back and forth. Put it in the todo."):
  one session owning how every bridge is drawn and walked (up-screen vs across spans, lift on the deck, ramps
  past the engine's span, piers, puddles and pools, the overhaul's `deckLift` / `drawnSpans` / `bridgeBlocks`)
  for every chapter, so bridges stop being reworked a piece at a time inside other passes.
- **The foes' exits on every board** (2026-11-30, owner: "that exit needs work as well anyways. They all do for
  all chapters"): the spawn where the column comes out (the Greenwood crag and wood, the Iron camp gate, the Rime
  gate, the Hollow's barrow mound) gets a rework in every chapter. Until then keep places clear of it.
- **Garrisoned ruins** (2026-11-29, from the Iron overhaul notes: "I have a plan for the future (note this)"): some of
  the ruined or whole castle pieces placed as scenery get resident soldiers or archers who help defend, not
  upgradeable and not under the player's control.
- **Farmland ground (cultivated fields)** (2026-11-22, parked by the owner: "lets drop the farm textures for now,
  maybe we can revisit it in the future? like the terraces"): a generated patchwork of fields per board
  (`concept/overhaul2-ground.js`, notes "Round 3c" in its `.md`). What the owner liked: Cinderholt's version (big
  plots, the board still full of farm, split plots that keep one crop); what failed: small lots and crop textures
  changing too often; rules they asked for: a minimum size for any cultivated field, no slivers by the road, no two
  maps alike. Three options (A big fields, B blocks of one crop, C Cinderholt's recipe) were drawn and not picked.
  Not in the first overhaul build: the Greenwood's ground is the calm meadow.
- **Terraced ground ("bold steps")** (2026-11-22, parked by the owner: "take this out for now, put it on the to do"):
  earth scarps stepping the land on hilly Greenwood levels. Start again from ROUND 2's look (long steps;
  `concept/overhaul2-ground.js`, `?r2=1` in its lab), which the owner preferred ("round 3 is much worse"); how a step
  meets the road is the unsolved part. Not in the first overhaul build.
- **The campaign map takes the time of day** (2026-11-22, "wishlist stuff ... for sure"): once the board's
  new look is nailed down, "likeminded changes" to the campaign map, with dynamic lighting: finishing a level
  fought in the afternoon opens the map at the same time of day; "marching" to the next level moves the sun on
  to the next marker (more steps if the levels are further apart).
- **Time of day changes play** (2026-11-22, owner: "look only for now, but mark it down as a future
  thing to think about"): a low sun doing something in the rules (e.g. glare for halls shooting into
  it). Put ideas to the owner before building any.
- **Sunsets elsewhere** (2026-11-22, owner: "sunset lighting type things in the other levels as well ...
  this is a good first step"): the Blood Moon's dusk wash and night lighting (render/bloodmoon.js,
  render/nightlight.js) are the starting point.

## Open threads (as of 2026-09-29)

Bring these up with the owner; don't act on them unasked.

- **A new name for the game** (2026-11-26, owner: "I still don't like crownguard"; "we'll come back to
  this"; 2026-11-29, from the story: "Kingsworn I feel is close", parked again; the list is in
  `art/STORY.md`, Open questions). Ruled out: Siegebreaker / Siege Breaker(s) / Siege Break (a 2024 tower defense on Steam is
  "Siegebreaker"; Halfbrick's iOS "Siege Breakers"; a "Siege Break" app; several more). The owner turned
  down long lists of castle compounds (Marchward, Gatehold...), castle words (Portcullis, Barbican...)
  and "<world> Defense" names. Closest so far: The Best Defense (liked the saying "the best defense is a
  good offense", then "eh" on variations), Sally Port, Sortie!, Gatecrashers. Not done: mock the title
  screen with 3-4 names in the game's lettering; check the pick on the App Store, Steam, Google Play and
  the USPTO (a name is trademark, not copyright). Only the shown name changes: never the appId.
- **Fire and frost don't mix** (owner's idea, 2026-11-21, "for future, hidden mechanics"): NOT built.
  Today a burn and a slow stack freely on one foe (neither clears the other). Possible rules to put to
  them: a burn thaws a slow (or a freeze) and a chill puts a burn out early, or the second one cancels
  the first. Ask before building; it changes balance (Bladewheel's Brazier, Frost Altar, Dragonbreath).

- **BEFORE PUBLISHING (owner, 2026-11-07): no "Retry Wave" in the campaign.**
  "Makes it more challenging. Keep it how it is for now, but before publishing
  I'll want that change." Not done yet on purpose. The button is on the defeat
  card in CrownguardGame.jsx (`ui.canRestart` -> `restartWave`); in a campaign
  battle hide it, so Restart Level becomes the gold button, and reword the
  card's "Retry the wave with your gold and towers restored" line to match.
  Free Play keeps it. Ask the owner whether the Endless March after a
  campaign win counts as campaign. The retry-wave snapshot (`snapshot`) can
  stay in the engine.

- **Waiting on the owner's playtest:** the range cut (every hall ×0.75),
  the pricier later levels, the hero xp curve, the Siege Ram rework, the
  Powder Works numbers (still the strongest on armor) and the Cairnfields'
  850 start gold. Details are under "Balance and testing".
- **Put to the owner, no answer yet:** a small pond bunches 3–4 River Watch
  boats close together.
- **Known, not fixed:** `mPierce` does nothing (see the Powder Works
  notes); square snow patches on the Frostfang map (the Rimewater boards repaint their turf and have none).
