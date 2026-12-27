# The campaign, the map, unlocks, gifts and Free Play

Split out of CLAUDE.md on 2026-12-27, word for word. The chapters and their order, how the campaign map is drawn and opens, stars, ribbons and flags, hall XP and unlocks, the treasury's gifts, the sandbox.

**Newest rules**
- **The order** is Greenwood, Rimewater, Hollowfen, Iron Marches (2026-12-21). A level's id and board never change; its place decides its window, gold, weather and sun. The numbered list is in `CLAUDE.md`.
- **Nothing on the map animates in the DOM** (2026-12-26): flags, ribbons, shields and stars are drawn on canvases (`src/ui/mapMarks.js`). Check a map change with `scripts/map-identity.mjs`, `map-check.mjs`, `map-perf.mjs`.
- Notes that name `mapArt.js`, `check-map-water.mjs` or SVG marks are older: those are gone.
- **Blue and gold are the good guys' colours** on the map (they were red).
- The compass rose never leaves the map. The volcano isle stays undiscovered for now.
- The hero is no longer chosen on the level card (`ui.md`, "The War Room"): "Mission flow" below is older on that point. The boss levels field 3 heroes, the Citadel Gate 5, the four lieutenants' levels 2.
- **Paths open at 2500 hall XP, finals at 10000.**
- Every level's waves are written by hand (`balance-and-waves.md`).
- **Free Play** (2026-12-27): the player chooses the music, and may pick the campaign-only foes and the lieutenants for an army; they never come by themselves.

**See also:** `art/STYLE-GUIDE.md` "The campaign map", `CODE-RULES.md` "The campaign map", `app-launch-and-saves.md` (saves), `castle.md` (what the treasury buys), `ui.md` (the War Room, the title), `art/STORY.md`, `weather-and-time-of-day.md` (the weather on the level card), `foes-hollow-and-rime.md` (the Rime test boards and Free Play previews).

## The new continent and the new campaign order (2026-12-21, owner request)

The Claude-made world map (`mapgen/`, layout `concept/worldmap/layout-west-c.js`, the owner's pick "Dark forest": Wolfrun
Bay filled with the old wood) IS the campaign map. Pending the owner's look on a device.
- **Order: Greenwood, Rimewater, Hollowfen, Iron Marches** (was Greenwood, Iron, Hollow, Rime; art/STORY.md), and the Rime
  and Iron levels march in a new order inside their chapters (levels-rime.js, levels-iron.js). A level's PLACE decides its
  window, gold, weather and sun; its id and board never change. Kestrel Head keeps its Gryphon Marshal, now Iron's 5th.
  The Rime boss brings 3 heroes, the Citadel Gate (the finale) 5. Falconry / Covert / Powder Works moved to whalebone /
  glacierfoot / bergwater, the same numbers on the road (19 / 23 / 27).
- **Old saves are carried over, not wiped** (campaign.js `upgradeOrder`, once a save, `order: 2`): wins, stars, money and
  castle by id as before; `halls` (already learned), `opened` (the next level of a chapter already begun, and a kept
  battle's level), `early` (old wins, which no longer teach the halls before them). Continue goes to the first level not
  won, so a save that was in the Iron Marches is sent to the Rimewater next. Tested for every point of the old campaign.
- **`--endure`, castle damage swarm / burst, old -> new:** Rime climbs 156 -> 3484 (runestead 432 -> 932, frostmere 282 ->
  1302, wolfsound 639 -> 346, saltreach 1297 -> 509), Iron 171 -> 4124 (blackcliff 2316 -> 587, undercliff 2301 -> 752,
  ironmouth 526 -> 1017, gallowscross 517 -> 1334, ir3 811 -> 2314); all held, none stuck. One seed. Provisional.
- **How it draws** (`src/ui/worldMap.js`): baked 512-px WebP tiles (`public/map/noon/<px>/`, 6.3 MB in all, only what is in
  view is fetched) on a canvas the size of the window, 0.2 ms a redraw; nothing is painted at run time, so the old map's
  long first open is gone (mapArt.js and check-map-water.mjs are deleted). Chapters not reached lie under
  thick cloud (`public/map/lands.png` says whose land). Roads: `src/ui/mapRoads.js`. From far out names hide and flags / ribbons grow (`farK`).
- **Nothing on the map animates in the DOM** (2026-12-26, owner: "World map rn is actually really laggy"): flags, shields, ribbons, stars,
  wisps and rings were one continent-sized SVG with CSS / SMIL animations inside, so each step of each flag repainted all of it: 9 frames a
  second AT REST. They are a second canvas the size of the window now (`src/ui/mapMarks.js`, its header has the rules; the walked road is
  drawn on the land's canvas), under tap targets that draw nothing. The undiscovered land's sums run in a worker (`veilCore.js` the sums,
  `veilWorker.js`, `mapVeil.js` asks and draws; the same code on the page, in slices, if a worker fails): a coarse picture of the whole
  continent stands in for a tile on its way. Headless phone, 30 won: rest 9 -> 60 fps, drag 8 -> 55, opening's longest frame 1283 -> 200 ms.
  Check a change with `scripts/map-identity.mjs` (44 hashes, against the server before), `map-check.mjs` (taps, drags, keys), `map-perf.mjs`,
  `map-shot.mjs`. Not seen on a phone yet.
- **Changing the map:** style guide, "The campaign map".
- **The map opens level by level** (owner, 2026-12-21: "the first mission would clear that area, and then as the player advances
  to the next level, the clouds ( or whatever) clear from the map"): `src/ui/mapVeil.js`. Each level owns a patch (the country
  nearest its stop and road, inside its chapter's land); winning it opens the patch, the next stop has a small clearing, every
  other stop is hidden (`inSight`; the sums are in `veilCore.js`). The Citadel's oval is always clear ("that is where the game will start in the story").
  **The volcano isle stays undiscovered** even with all 60 won (owner, 2026-12-22: "for now"): `UNKNOWN` in veilCore.js, the
  sheet's upper left corner; delete it when its zone comes.
- **Undiscovered land is the mapmaker's chart** (owner's pick of four, 2026-12-21: "mapmaker is sick"; round 1, brief
  `art/briefs/map-undiscovered.md`, Artifact "Crownguard undiscovered map concepts"): `src/ui/mapChart.js`, a painter
  `{ name, reach, blank, warm, drop, picture(env), paint(ctx, env) }`, tiled and cached by mapVeil.js. **The compass rose never
  leaves** ("leave the compass rose even after discovered"): inked on the chart, the same drawing in paint on the finished map
  (`drawRose`, under the chart, so discovery colours it in).
- **A won patch soaks in like colour on wet paper** (owner, 2026-12-22, after a day of brush strokes: "more like droplets that
  spread out you know rather than brush strokes. I don't want to actually see droplets"): mapVeil.js "a won patch, painted in"
  (`PAINT_MS` 2.8 s): it wells up at the won flag, the next stop and a few places between (`wells`), each front slowing as it
  widens, bent by noise and melted into its neighbours, paced by the area wetted (`pace`) so it never stalls or rushes; a spot
  is first damp with the chapter's pigment (`DAMP`), then the chart fades off it over `DRY` 1 s. The camera follows; the road then
  runs out to the next stop and its shield and name spring up (CampaignMap.jsx `hidden` / `late`, `Pop`, `.cg-run`). Worked out
  in slices behind the victory card (`readyWin`, worldMap.js); given back after 90 s if the map is not opened. Reduced motion
  skips it. Pictures: `scripts/veil-shot.cjs` (`t0:t1:n` in ms). 1-10 ms a frame on the dev Mac; never seen on a phone.
- **Blue is the good guys' colour** (owner, same day; it was red): the map's flags, level ribbons and open shields wear Sir
  Aldric's royal blue and gold, and their symbol is the crown on his shield (markerArt.js `BLUE`, `CROWN`). Boss stops keep
  the skull, chapter ribbons their own colours.

## Fifteen levels a chapter (2026-10-03, owner request)

Each chapter grew from 11 to 15 levels: Greenwood gullwick, millrace,
thistlecrag, kingstones (realms in the new `src/data/realms-greenwood.js`);
Iron brinewick, ironmouth, wardenmoor, blackcliff; Hollow lanternfen,
abbeymere, barrowdowns, deadweir (realms at the end of realms-iron.js /
realms-hollow.js). Shape: 7 twenty-wave levels, 7 of twenty-five and the
boss (the Greenwood 6 + 8). New levels take windows and gold BETWEEN their
neighbours', so the levels already played keep theirs.
- `isUnlocked` also opens a level that is already cleared, so an old save
  keeps what it won when a new map lands before it; "Continue" then goes to
  the first new map not yet cleared.
- `xpFor`'s depth term runs 0 -> 1.5 over a chapter whatever its length.
- The continent grew new coast lobes (see the style guide, "The campaign
  map"); `worldmap-check.mjs opt=west-c` (was `check-map-water.mjs`) holds each board's water (river / ponds /
  coast / dry) to its waypoint — a new board must keep the water kind the
  map shows. Pending the owner's playtest: Warden Moor bleeds ~2x Crowstair
  in the sim (late waves; gold barely moves it), the Lantern Fen bleeds on
  its wraith wave, the Kingstones is easy; Blackcliff's gold went 1200 ->
  1350. The vale's boards got pieces of their own (`scenery-vale.js`:
  standing stones, a watermill whose wheel turns in Millrace's race, the
  Gullwick fishing hamlet, marram, thistles); the fen's got will-o'-wisps,
  long and round barrows, a drowned bell-tower and abbey arcade standing in
  Abbeymere's water and a sluiced weir at the Dead Weir (`fenRelics`,
  `fenPools: false` for the dry Barrowdowns). Rivers can widen point by
  point (`ws`) and coasts set their cove `ease` (style guide, "Water, roads
  and ground").

## The Rimewater campaign (from "Zones IV and V")

- **The Rimewater campaign** (zone IV, 2026-10-04): chapter `rime` in
  CHAPTERS, levels in `src/data/levels-rime.js` (7 x 20, 7 x 25, the boss),
  boards in `realms-rime-a/b/c.js` made with `rimeVariant`
  (`src/data/rime-ground.js`: groundArt "rime", spawn "rimegate", the
  spruce wood, cold `coastSand`). Its art is `src/render/scenery-rime.js`
  (RIME_ART; world.js/apron.js read it too); decor types `rm*`; pieces IN
  water `rimeFloes`, pieces ON a beach or bank `strand: [...]` (terrain.js
  pushes them after the grounding pass, unmoved). Landings may set `put`
  (where the ship puts out). Music `rime-build/-fight/-boss`. On the
  continent the Rimewater is zone 5 (after the isthmus 3 and islets 4).
  Sims at publish (`--chapter rime --endure`, seeds 1-2, better doctrine):
  all 15 held, no stuck waves; 28-58 castle damage on the first five,
  ~100-460 in the middle, Kraken Firth ~730 (its landings: the sim never
  docks a River Watch to sink a ship, 0 of 7 sunk), Skaldhold ~600, the
  Jarl's Fjord 1000-1340 (about the Iron back half). Pending the owner's
  playtest.

## The star is sculpted (2026-11-26, owner's pick "B1 fuller")

The campaign star (`StarIcon`, ui/hud/icons.jsx: victory card, level card, title, War Room, save files,
Free Play) and the map's marker stars (CampaignMap.jsx) all come from ONE generator,
`src/ui/starArt.js` `starPixels(n, lit)`: a rounded gold dome lit from the upper left, a cream shine on
its crown, a one-pixel tinted outline; unearned, the same star sunk into slate (light turned round).
`starArtSize` picks the art size (1 art px a CSS px on small icons, 2 on the victory card's big ones);
StarIcon draws 1.12x its box with negative margins so layouts keep the old footprint. The map's
marker stars are NOT on the map canvas (its coarse art grid made them blobs: owner, "they look terrible
in the map"): they are drawn hard-pixelled on the marks' canvas (mapMarks.js; SVG symbols until 2026-12-26,
15 art px, 6.2 map units wide, 5.7 apart), crisp at every zoom. `starPixels(n, lit, socket)`: an unearned
star on the level card's parchment is sunk into a parchment ramp (`socket="parch"`), not the dark slate. Concepts (A bevelled, B pillowy, C thick, then B1-B3)
were drawn from a scratch lab; A was turned down for its dead dark bottom-right point.

**The map's names are ribbons** (owner, 2026-11-26, after options A hung pennants / B oak signboards / C rolled
scrolls: "I like this! Could we use that for the map level labels?", of A's chapter ribbon): every level's name and every
chapter's name is the same folded ribbon (mapMarks.js `ribbon`: cloth edged in gold (red then; Aldric's royal blue since 2026-12-21), both ends tucked under,
dropped and cut in a V, the band's gold trim carried round each tail and meeting at the V's point (`inset`); slate while sealed; `nameTag` and `title` size it). The level ribbons' tails (`tail` 5.5) are
held short so no two names touch with every level open (checked by bounding boxes on the real map: 64 labels, no
overlap; at 7 Brinewick and Ironmouth touched).
**The chapter titles** (owner, 2026-11-27, from A crested ribbon / B chart cartouche / C chapter colours: "love C, and
those emblems ... put the emblem above like in A"): mapMarks.js `title` is the same `ribbon` in the chapter's own
colour (`CHAPTER_COL`, `src/ui/chapterArt.js`: Greenwood green, Iron steel blue, Hollow purple, Rime frost blue), with a
shield standing on it bearing the chapter's gold sigil (`crestPixels(id, open, "shield")`: oak leaf, barred helm, skull,
snowflake; a padlock on slate while sealed), and a small "CHAPTER II" under the ribbon (owner: "put the chapter 1 stuff below"). The map keeps its scenery off the whole piece
(mapArt.js `BANNERS`, the crest included).
**The map's markers are sculpted** (owner, same day: B, the swallowtail, "but in the newer style", then "Flags from 2
shields from 3"): `src/ui/markerArt.js` sculpts them pixel by pixel like the star (lit from the upper left, tinted
one-pixel line): `flagPixels(style, frame)` (royal blue since 2026-12-21, gold edged, the crown from Aldric's shield, a gold ball on the pole; style 2
WAVES over `FLAG_FRAMES` 6 frames) and `shieldPixels(style, kind)` (open crown, a sword until 2026-12-21 / boss skull / locked padlock / locked
boss; style 3 has gold studs). Drawn crisp on the marks' canvas (mapMarks.js,
`FLAG_STYLE` 2, `SHIELD_STYLE` 3), not on the land's (it keeps only their ground shadows): the
flag at the stars' 2.42 art px a unit, the shield at 2.1 to stand as wide as the old one. Each won flag waves
at its own point in the ripple. Styles 1 (still) and 3 (spear point, fringe, cord and
tassel) of the flag, 1 of the shield, are drawn and unused. Seen animating in Chromium only, not yet on an iPhone.

## Mission flow (from "Enemy company rules")

- **Mission flow** (owner, 2026-09-29): the level card on the campaign map
  (`ui/CampaignMap.jsx`) has a HERO row (`heroKey`/`onHero`) beside the castle
  works; "March On" after a win goes back through the map (`marchOn` in
  CrownguardGame.jsx sets `arrive` {from,to}: the camera travels the road and
  the next level's card opens). The campaign battle has NO castle works
  button (Free Play keeps it: it has no map to buy on). Before the first horn
  (`canSwapHero`: wave 0, build phase — towers may stand) the hero's menu
  offers "Change hero": `swapHero` (actions.js) sends the hero running into
  the gate (`leaving` band, faded out), then the new one walks out of it to
  the same post (update.js).

## Tower XP and the hall unlocks (2026-10-05, owner request)

Provisional, pending the owner's playtest.
- **Three halls at the start** (archer, knight, wizard). The rest are learned
  by clearing a level (`TOWER_UNLOCKS`, campaign.js), in this order and with
  these gaps over the continent's 60 levels: Bladewheel gw1 (1), Catapult
  gullwick (3), Warden Mage gw3 (6), River Watch gw4 (8), Trapsmith
  ravenscar (12), Gold Works gw5 (15) (swapped 2026-11-07, owner: the
  Gold Works waits until the first region is won), Falconry whalebone (19), Assassin's
  Covert glacierfoot (23), Powder Works bergwater (27), Sunforge hl1 (31), King's Band stillmere (35). The
  Warden Mage is locked on the first levels now. The tray's grid lists the halls in that order (the three
  starting halls, then by unlock level: `hallRank`, campaign.js; owner, 2026-11-25), so a newly
  learned hall joins the end and none moves; the master menu uses the same order. `towerUnlocked` also opens a
  hall once ANY later level is cleared, so an old save keeps what it had.
- **Tower XP, per hall TYPE** (`src/data/towerxp.js`, header has the rules):
  levels 1-3 are free; the PATHS (tier 4) need `TIER_XP[4]` 2500 and the FINALS
  (tier 5) `TIER_XP[5]` 10000 (raised from 600 / 2400, then 1800 / 7000, the
  same day: the owner wants a harder first area) (both live in profile.js, re-exported). XP is
  earned in campaign battles by a hall's kills (1 + a tenth of the bounty),
  except the Trapsmith, which learns from the HARM it does (owner,
  2026-11-08: it wears foes down but seldom has the kill; `HARM_XP` in
  towerxp.js, dealDamage in actions.js): a blow that takes a fifth of a
  foe's max health pays a fifth of its kill XP, its own kill pays only the
  rest, overkill pays nothing, `e.harmXp` caps a mended foe at its worth.
  Every other hall still gets the full kill (sims byte-identical). In the
  Greenwood sims (`--xp --ledger`, seeds 1-2) halls earn per 1k damage:
  archer 15, knight 16, catapult 10, wizard 8, Bladewheel 7 (duty XP
  included); damage XP pays the average, so the Trapsmith should land near
  the catapult / wizard (it is never simmed). Scratch harness, a level-3
  Trapsmith upstream of a level-3 archer: at x4 hp ~1 -> ~138 XP a run.
  Also the Warden Mage's aura kills (x0.25), the Gold Works' wages (x0.3) and 6
  XP for every wave a kind stands through. The ledger is `g.towerXp` (kept
  by the retry-wave snapshot); `bankLedger` (CrownguardGame.jsx) banks it into
  `profile.towerXp` when a battle ends or is left (the profile merges with max,
  so a stale React profile never takes XP back). The gate (`tierGate`) reads
  banked + ledger, so a hall can ripen mid-battle; it guards `branchTower`,
  `ascendTower` and `placeMasterTower` (the master menu hides forms not yet
  earned). Free Play (sandbox / `g.freeplay`) opens every tier and earns
  nothing, and so does the Endless March after a win (`g.victory`, owner
  2026-10-05); `UNLOCK_ALL` opens all for testing. A save that has already
  fought gets `VETERAN_XP` (the paths) on every hall, finals still to earn.
  UI: a "Locked" card with a progress bar replaces the paths/finals cards
  (`lockNote` in towerPanel); the end-of-battle card lists "Hall experience".
- Measured with `node scripts/sim.mjs --chapter greenwood --endure --xp`: a main
  hall (archer/knight/wizard) earns ~450-600 XP a level on the first six
  levels, ~700-1000 mid-chapter, 2000+ on the Warrens (cumulative archer:
  ~1500 after Gullwick, ~4700 after the Barrowfields, ~7900 after the
  Kingstones). At 1800 / 7000 paths opened about level 4 and finals about
  level 11; at 2500 / 10000 expect about level 5-6 and level 14-15 (the
  chapter's end) for a hall used from the start; halls learned later start from zero. The sims buy
  whatever they like unless `--xp-gate` is given. Early levels bled a little
  more without the Warden Mage (gw2 / Gullwick burst plan ~100-140 vs 20-35).

## The crown's gift after the first level (2026-11-25, owner request)

"After the first level a new campaign player is rewarded 5000 extra gold so they can buy their first
upgrade for the castle." The FIRST win of the campaign's first level (gw1, The Vale Road) banks
`FIRST_WIN_GIFT` 5000 into the treasury on top of the gold carried home (data/campaign.js
`firstWinGift`, paid in CrownguardGame.jsx's end-of-battle effect); the victory card shows it as its
own line. Once per save file (it reads the level's `cleared`): a replay pays nothing, and a save that
won gw1 before the gift existed never gets it. Every castle work's first tier costs 5000.
**The king's gift** (owner, 2026-11-27): the first win of every chapter's boss level (gw5, ir5, hl5, jarlsfjord:
any level whose `window.boss` is set) banks `KING_GIFT` 10000 more on the same terms, its card line naming the
chapter it clears. Gifts are a table now, `CROWN_GIFTS` (campaign.js: gold and the victory card's words per level id;
`firstWinGift`, `giftWords`); a new gift is one entry.
The campaign's victory card has a **Castle Works** button (owner, 2026-11-25) beside Campaign Map / Main
Menu: it opens the treasury's `CastleWorksModal` (rendered outside the card's `<Fit>`, `winWorks` in
CrownguardGame.jsx, closed whenever `ui.result` changes) and buys through the battle's own `buyWork` /
`refundAllWorks`, so the treasury pays and an Endless March after it fights with the new works. Free Play's
win card has none (its castle is in the tray).

## Halls sold in the last wave (from "The headless player and the price pass", 2026-12-26)

**Halls sold in the last wave** (owner, same day: "block the sell exploit"): that gold can be spent in the battle but never goes to the treasury (actions.js `lastWaveSale`,
`g.saleGold`, `goldHome`; the victory card says what stayed behind). Selling before the last horn still counts, since the last wave must then be held without the hall.

## Free Play is a sandbox

- `src/data/sandbox.js` holds ONE settings object for a Free Play run
  (`DEFAULTS`, commented field by field; `LIMITS`; nine `PRESETS` as
  patches). `startSandbox(settings)` arms the live binding `SANDBOX` (null in
  the campaign — every engine read is `SANDBOX ? ... : normal`) and marches a
  synthetic faction from `buildArmy` (`setCustomFaction`). `tweakSandbox`
  changes a run live; `tierOpen`/`hallOpen` gate halls and tiers.
- The engine's reads: waves.js (army, boss rhythm, count/gap/HP, a
  script-less ramp, `victoryWave`, a 600-head wave cap), update.js (pace,
  bounty, infinite gold, unbreakable castle, build time, `summonFight`),
  actions.js (tier caps, sell refund, militia). `engine/sandboxTools.js` is
  the in-battle panel's hands (spawn, sweep, gold, lives, skip).
- UI: `ui/SandboxSetup.jsx` (the way into Free Play: presets + six tabs) and
  `ui/SandboxPanel.jsx` (the tray's Sandbox button in battle).
- Rewards stay honest: `isHonest(s)` (nothing easier than Classic) and the
  run latch `runHonest()` — any easier setting, or the panel's gold, lives,
  sweep or skip, ends stars and XP for the whole run. Summoning more foes
  never does, and a summoned fight between waves pays no wave bonus.
- A new setting: add it to DEFAULTS (+ LIMITS if numeric, + sanitize if
  boolean), read it in the engine behind `SANDBOX`, give it a control in
  SandboxSetup (and SandboxPanel if it makes sense live), and decide whether
  it belongs in `isHonest`.
- `node scripts/sim.mjs --sandbox <preset|all> [--realm r] [--to N]`.

## The owner's answers after the speed pass (2026-12-27)

- **Free Play's music: "Give options for player to choose from."** Chips on the Hero and Pace tab: Match the army, Match the board (what Every Army starts on), or any area's own. Sound only: not in `isHonest`.
- **"Let me pick them":** a group "From the campaign" on the Enemies tab (`guests` in sandbox.js, `withGuests`; waves.js `genWave` asks `FACTION.guests`). A picked kind comes every second wave from wave 3, in turn; one
  lieutenant halfway between two champions' waves (none with Champions off). "All", the presets and Every Army never bring them.
