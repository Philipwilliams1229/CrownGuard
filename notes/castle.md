# The castle: its works, its reach, its look

Split out of CLAUDE.md on 2026-12-27, word for word. The six works the treasury buys (Wall Archers, Gate Ballista, Court Wizards, Gate Guard, Masons' Guild, the Levy), barricades, refunds, and how the castle is drawn.

**Newest rules** (where two notes below disagree, these win; the numbers in force are `CASTLE_WORKS` in `src/data/castle.js`)
- Every work has four tiers at 5000 / 10000 / 15000 / 25000. A refund gives the full price back, for all works at once.
- The last word on the numbers is "The castle works balance pass" and the paragraphs after it (2026-12-03): softer archers and wizards, ballistae that reload twice as slowly.
- The wall's reach is counted in STEPS ALONG THE ROAD from the gate, not in circles.
- The Masons' barricades are PLACED by the player on the road (60 s between them). The rows set up by themselves of 2026-09-30 are gone.
- The Gate Guard sweeps. The boiling oil is gone, and so are the ballista's fire bolts.
- The harpoon never holds a siege ram or a boss.
- The hero, Masons and militia buttons left the tray's foot on 2026-12-11 for the rail at the board's right edge (`heroes-and-soldiers.md`, "Several heroes in one battle").
- Re-cutting any work's tiers: bump `WORKS_V` and add its step in campaign.js, or an old save loses what it bought.
- A new tray aim (`g.rallyFor`) must join the game loop's keep-list.
- The gate is a mirror: gate towers flush at both ends, the keep in the middle.

**See also:** `ui.md` "The War Room" (where works are bought), `campaign-and-map.md` "The crown's gift", `art/STYLE-GUIDE.md` "The castle", `weather-and-time-of-day.md` "The time of day" (its light and shadows), `heroes-and-soldiers.md` (the militia's recall).

## Castle works are the crown's, everywhere

Buying a work takes two taps (2026-10-02, owner request): the first arms the
button (gold, a CONFIRM tag in place of the label, 3 s or a press elsewhere
disarms), the second pays. It is `useArm` inside `ui/CastleWorks.jsx`, so the
battle card and the campaign map both get it.

One castle for the whole campaign: the treasury's works stand at every level
of every realm (`loadCastle`/`saveCastle` in `src/data/campaign.js` map any
chapter id to the `crown` castle; Free Play's `free:<realm>` scopes all map
to one `free` castle). Old per-chapter saves fold in by taking the best tier
of each work. The wall's bowmen draw only while they have something to
shoot: `castleCd.loosed` (update.js) holds each one's last shot, and
render/castle.js stands them at ease (`rest`, now and then `reach`) after.

The Levy (`militia` in `CASTLE_WORKS`, owner request 2026-09-30) drills the
free militia horn: four tiers at 5000 / 10000 / 15000 / 25000 (8000 / 12000 / 18000 / 25000 until 2026-11-18). Each tier
names the whole band (count 3 / 4 / 4 / 5, `men` health 105 / 125 / 170 /
230, `dmg`, `rate`, `range`, `cooldown` 22 -> 16 s). **The men have no clock**
(owner, 2026-10-05, the same as Hale's levy): they stand until they fall,
and sounding the horn again (cooldown up) replaces whoever is left with a
fresh band (`callMilitia`); a band with no one standing is dropped (update.js);
the tiers' old `life` is gone, `MILITIA.life` is Infinity; tier 0
(nothing bought) is `MILITIA` in bands.js, exactly as it always was, so old
saves change nothing (`loadCastle` fills any missing work with 0). The
engine reads it through `militiaStats(works, ranks)` (bands.js), used by
`callMilitia` (actions.js; counts of 4+ get their own `MILITIA_STANDS` slots,
the last tier wears the squire rig via `band.rig`, enemies.js) and by the
HUD button (cooldown drain, tooltip). The endless rank is +40% health and
blows. **The upper tiers are a mixed band** (owner, 2026-10-02): tier 3 (18000,
"Swords and shortbows") is four men, two swordsmen (`yeoman`, a farmer rig with
a sword, 170 health, 19 a blow) and two archers; tier 4 (25000) is five, three
knights (`squire` rig, 210 health, 24 physical a blow: less of both than a
Paladin Order's 280 / 36 magic) and two archers (`bowman` rig). A tier's
`bows` is how many of `count` are archers (the LAST units, so the rear stands
of `MILITIA_STANDS`), `bow` their health / blow / rate / reach (physical
arrows), `bowRig` their kit; `callMilitia` marks them `u.bow` / `u.rig`, the
band loop in update.js runs the two halves as `runMelee` and `runRangedBand`
over the same units, `drawBandUnit` reads `u.rig`. Tiers 1-2 are unchanged
pitchfork farmers. `sim.mjs --levy N` plays a level with the Levy at tier N.
Provisional. A new work needs: `CASTLE_WORKS` + `emptyWorks` + `rankLabel`/`ranked`
(castle.js), `NO_WORKS` (campaign.js), `WORK_ICON` (ui/CastleWorks.jsx), and
the `castleKey` string in CrownguardGame.jsx's HUD sync.

## Court Wizards; the Gate Guard sweeps instead of oil (2026-11-18, owner request)

Provisional, pending the owner's playtest. A sixth castle work, **Court Wizards**
(`wizards` in `CASTLE_WORKS`): 1 / 2 / 2 mages (the Wizard Spire's pix figure) on the open
tops of the wall's towers nearest the gate (`wizardSpots`, castle.js; skips a tower a short
wall's bowmen took, falls back to free walk slots), each on his own clock (`castleCd.wiz` /
`wizAt`, update.js after the ballista), casting a magic orb at the most armoured foe within
`range` of the gate (then the nearest; never neutral or submerged monsters). Tiers 10k
(45 / 1600 ms / 270 road steps), 15k (52 / 1500 / 285), 25k (60 / 1400 / 300, `chain` 2 within 80 at 0.6
a bounce: the orb BOUNCES on to the next foe in a low arc, `hop` on the projectile, fx.js lifts it, and bursts in the arcane blast's look where it lands, so a tier-3 cast shows two bursts after its first hit; the blow stays single-target; owner: no lightning). Ranks +40% damage. Icon
`StaffIcon`. The Gate Guard's tier 3 is now **Halberd sweeps** (owner picked it over
murder-hole stones, a fourth man, a portcullis slam): `sweep: { every 6000, r 46, dmg 45,
stun 800, mounted 2 }`, each halberdier on his own staggered clock, only with a ground foe in
the half-circle before him, Captain Hale's `swing` (reached as `HERO_HOOKS.hale.halberdSweep`:
importing hale.js into update.js is an import cycle that breaks the page at load, though the
build passes). The oil and its cauldron are gone. `sim.mjs --works wizards:3,guards:3` sets any
works (prints `wizard-casts`, `sweeps`). Ironford `--endure` seed default: no works 720 / 545,
archers:3 542 / 309, wizards:3 555 / 376 (Iron's pips eat magic). `works-lab.html?works=...`
snaps the gate on the real engine. The wall archers and the ballista skip sea monsters too (`neutral` / `submerged`, owner, same day), like the wizards. `reach-lab.html?realm=&horn=` rings every work's reach and targeting over a board (top tier solid, first tier dashed); `&mode=road` draws the same numbers as steps along the road from the gate (an idea put to the owner, 2026-11-18).

## The wall shoots by road steps (2026-11-18, owner request)

"I do like the step way better": the Wall Archers', Gate Ballista's and Court Wizards' reach is
counted in STEPS ALONG THE ROAD back from the gate (`TOTAL_LEN - e.dist`; fliers walk the road too;
a river swimmer, with no road distance, by the straight line), not a circle round the gate, so a
winding board (the Citadel) no longer gives more than a straight one (Ironford). `steps` in
update.js's castle-works block; "nearest" (archers, the wizards' tie-break) is fewest steps too.
Owner's numbers for the top tiers: archers 400, ballista 500, wizards 300 (lower tiers scaled:
340 / 380, 420 / 460, 270 / 285). Measured `--endure --works archers:3,ballista:3,wizards:3`,
seed default, old circle -> road steps: Ironford 323 / 183 -> 287 / 232, ir5 1890 / 1377 ->
1970 / 1035, gw3 61 / 24 -> 51 / 22 (noise). `reach-lab.html?realm=` draws it (`&mode=ring`
the old circles). Provisional, pending the owner's playtest.

### The four tiers of every work, barricades, the harpoon, refunds

**Wall Archers have four tiers** (owner, same day): two bowmen, three (18 a shot, 850 ms,
360 steps), four longbows, heavy crossbows (now 5k / 10k / 15k / 25k) (reach 340 / 360 / 380 / 400). Saved castles
carry `_v` (campaign.js `WORKS_V` 2, `upgradeWorks` in loadCastle): a save without it moves an
archers tier of 2+ up one, so nobody loses what they bought. Re-cutting any work's tiers again:
bump WORKS_V and add its step there.

**Every castle work re-cut to four tiers** (owner, same day; the Levy's tiers unchanged; provisional, pending
the owner's playtest; costs, the Levy's too: 5k / 10k / 15k / 25k):
- **Gate Ballista** (reload x1.5 the same day, owner: 4800 / 4500 / 4350 / 4200 ms a ballista): one, twin, **shield-breaker** (`breaker` {amp 0.25, ms 5000}: every blue pip
  knocked off, then the falconer's mark fields `markUntil` / `markAmp`, so every blow lands 25%
  harder), **chain harpoon** on top of it (`pin` 2000: the bolt holds its foe where it stands,
  `e.pinUntil`, read as `held` in the movement; bosses and rams too, so the column waits). The fire
  bolts are gone. (Tiers 3 and 4 swapped by the owner the same day.)
- **Court Wizards:** one, two, bounce, **force orbs** (`push` 25: the first mark is thrown 25 road
  steps back and released; never a boss, ram or swimmer; dmg 72).
- **Gate Guard:** two, three, **braced plate** (`armor` 0.3 off every blow on them, a ram's crush too,
  via runMelee / `trample`'s `host.st.armor`; `brace`: a cavalier's charge breaks on the halberd, the
  man keeps his feet and holds the rider), **sweeps**. (Four men was tried and dropped: `guardSpots`
  still has a 4-post line.) The thicker gate (castle life) left them for the Masons.
- **Masons' Guild: barricades are PLACED, like the militia** (owner, same day: "a rechargeable barricade
  ability ... select them to place it where you want on the road"): the tray's **Barricade** button
  (CrownguardGame.jsx `barricadeBtn`, shown while the guild is built, a draining recharge like the
  militia's), then a tap on the road: actions.js `placeBarricade` sets ONE row of frames across the
  road there (`rows` 1 / 1 / 2 / 2 standing at once, a new one takes the oldest down; `cooldown`
  a flat 60 s every tier (was 40 / 35 / 30 / 25; frames x0.85 the same day: 128 / 255 / 408, owner), `g.masonCd`, ticked beside the militia's, kept by a retried wave). Refused (the
  tap keeps it armed): off the road, within 70 of the cave, past the Gate Guard's line, on or within 12
  of a bridge deck, within 26 of a standing row. Tiers: wood (150), iron + thicker gate (300, +5 life),
  steel + two rows (480, +5 more: 10 in all), then mend 2 a wave and the net launcher (it catches
  fliers over ANY standing row). No more gold repair and no free rows at the gate: rows keep their
  damage, a wholly broken row lies as a wreck 6 s then is cleared (update.js `syncBarricades`, which
  also re-materials standing rows when a tier is bought). `sim.mjs` sets one 100-240 back from the
  gate whenever ready (prints `barricades`; Ironford's bridges refuse every try). Citadel Gate,
  masons:4 guards:4: 87 / 63 rows a level, 20 / 14 fliers netted. The net launcher (`net` {every
  15000, hp 240, zone 30}): a flier within `zone` road steps of a standing row, never a boss, comes
  down into the net on the road (`flying` off, `e.net` {hp, maxHp}, held, no halberdier grabs it) and
  flails at it with its own blow (`max(15, atk, airAtk)` every `atkRate`, its fight clip plays) until
  the net breaks, then flies on; killed in it, the net goes with it. The net's look is
  `src/render/netlook.js` (`netify(cv, S)`, a Sonnet artist): the silhouette grown and rounded, open
  hemp mesh with knots, a 2 px rim rope, 5 px stone weights ~16 apart; it returns a bigger canvas with
  `.pad` (11 art px) and rigs.js places it. `net-lab.html` shows every flier; `net-anim.html` records
  a video sample (rename the saved .png to .mp4). Art for the rows: barricade.js `mat` looks + a wreck;
  each hurt frame shows a health bar UNDER it in a pale stone rim (`drawBarricadeBars`, drawn after the
  crowd in draw.js), so it is never hidden by, or mistaken for, the foes' bars above their heads.
- **Friendly health bars** (owner, same day): the hero, halberdiers, militia, retinue and the
  barricades show the knights' pale-blue bar (red at 40% and under; enemies.js `FRIEND_BAR`) ONLY while
  below full health, hurt or being mended, and it goes at full. The hero's bar used to show always (his
  level badge still does).
- **The chain harpoon** (owner, same day; a heavy chain in flight was tried and called "horrible"):
  only EVERY THIRD bolt of the tier-4 Ballista pins (`cd.balShots`); it flies as a plain bolt. Where
  it strikes it stays in the foe at the angle it flew (`e.pinAng`, fx.js `drawStuckBolt`), and a light
  chain (single-pixel links) shoots from it to a small stake in the road 32 steps behind the foe in
  140 ms, holds taut while the foe walks in place at half pace, straining (enemies.js `strain`), then
  SNAPS (a flash at the break, the stake's half drops, the bolt's half whips back, links fly) (`src/render/chains.js` `drawPinnedChains`, over the crowd).
  **Bosses are never pinned** (owner: "the dragon was just completely nullified"). Nor siege rams (owner, 2026-11-30: "I dont want the ballistae chain to hold back the seige ram or any of
  the bosses"; update.js `pinnable`): a harpoon due while the ballista shoots a ram or boss waits for its next bolt at a foe
  it can hold (`harpoon`), so none is wasted.
- **The hero, Masons and militia are back in the tray's foot** (owner, 2026-11-24, option A of three).
  From 11-18 they stood on the board's bottom right beside the castle band; on a phone that row covered the
  road's end and the gate on the 13 campaign maps whose road ends low (Barrowfields, Grave Road, Cairnfields,
  Crowstair, Ice-Fjord, Barrowdowns, Drakesfell, Foxmere, Oakmere, Goblin Warrens, Reedmaze, Lantern Fen,
  Drownholm), so keep them off the board. The foot (CrownguardGame.jsx, "foot", after `talentPanel`): the hero
  on a full-width row (portrait, name without title, level, health and xp bars), Masons and militia sharing the
  row under him half each (`HALF`, 50 tall; the hero 56: icon beside a label that turns into the recharge countdown). The
  Masons' icon is a sculpted pix hammer (`ui/PixHammer.jsx`, pix.js with a fixed upper-left sun); the horn's is
  the man the Levy's tier raises (`militiaStats().rig`). `ui/CrewIcon.jsx` (the pix mason) is unused now.
- Any new tray aim (`g.rallyFor` string) must be added to the game loop's keep-list in
  CrownguardGame.jsx (the line that clears an unknown `rallyFor` every frame): "barricade" was missing
  at first, so the Masons' button did nothing.
- Old saves: `WORKS_V` 3 moves an old ballista / guards tier 3 (fire bolts / sweeps) to the new 4.

**Refunds** (owner, same day: "refunds full amount no penalty", then "just one button at the top"):
the Castle Works list has ONE "Refund every work" plank under the purse (two taps, `onRefundAll`),
shown while anything is built: every tier and endless rank comes off at the full price paid
(castle.js `worksValue`). Treasury: CrownguardGame.jsx `refundTreasuryAll` (title screen and campaign
map); in battle `refundAllWorks` (actions.js `lowerAllWorks`, step by step through `lowerCastleWork`;
a thinner gate takes its lives back, never below 1). Free Play's castle is shared by every run, so
works bought in one run refund into another run's purse.

## The castle works balance pass (2026-11-30, owner request)

"A balance pass on the castle upgrades": every tier a clear step, the biggest at 25,000 (the comment above
`CASTLE_WORKS` has the old -> new table). Archers 16/18/24/44 -> 22/22/24/50 a shot; Ballista 220/240/260/280
-> 260/270/300/340 a bolt; Court Wizards tiers 1-2 45/52 -> 60/58; Gate Guard sweep every 6 s for 45 -> every
4 s for 60; the Levy tier 3 is 3 swordsmen + 2 bows (was 2 + 2), tier 4 4 knights + 2 bows (was 3 + 2;
`MILITIA_STANDS[6]` in bands.js); Masons' barricades tier 1 128 -> 160, tier 4 408 -> 520 with thorns 14 -> 18.
Costs unchanged. The ballista's harpoon never pins a ram or a boss (see "Court Wizards" above). Measured
`--endure --works archers:4,ballista:4,guards:4,masons:4,wizards:4,militia:4`, seeds 1/2, swarm/burst summed over
gw5, Crowstair, Wightwood, Skaldhold: 3491 -> 2962 castle damage (Crowstair 1483 -> 1011, the rest within
noise); none stuck. Provisional, pending the owner's playtest.
Then the same day (owner: "drop their effectiveness by like 25 percent ... large groups break my defenses and then
die against the halberdiers while the wall picks them off"): the archers', ballista's and wizards' blows and the Gate
Guard's blows, sweep and health x0.75 (archers 17/17/18/38, ballista 195/200/225/255, wizards 45/44/45/54, halberdiers
165-240 health, 17-26 a blow, sweep 45 every 4 s). The Levy and the Masons kept the pass's numbers. Same sims: 2962 ->
3430 (Crowstair 1011 -> 1465; back near the pre-pass 3491).
Then (owner, 2026-12-03): the Gate Ballista reloads twice as slowly (`rate` 9600 / 9000 / 8700 / 8400 ms a ballista),
and the archers' and wizards' blows x0.75 again (archers 13/13/14/29, wizards 34/33/34/41). Not simmed beyond a check
that ir1 runs (swarm / burst 21 / 11 with all three at tier 4).
The Court Wizards' orb looks like the Wizard Spire's at levels 1-3 (owner, 2026-11-30): the plain purple orb at every
tier and, where it first lands, the Spire's arcane blast and scorch (`WALL_BLAST` 30, update.js; look only, one foe struck).

## Barricades, first form, and where foes are stopped (from "Regen, Wren, shamans, the dock")

- **Masons' barricades** (owner, 2026-09-30; since 2026-11-18 they keep their damage and are repaired for gold, see "Court Wizards" above): after every wave the Masons'
  Guild (castle works) sets spiked stake frames, one a lane, across the road
  before the Gate Guard: tier 1 one row (150 hp a frame, 5 thorns a blow),
  tier 2 a second row (280, 9); endless ranks +40%. `syncBarricades` /
  `barricadePass` (update.js) rebuild them whole whenever the build phase
  opens; a walker with a blow (`atk` > 0) halts before its lane's frame and
  hacks it down, pricked at each blow; rams smash through, fliers pass.
  Art: `src/render/barricade.js` (look at it with `barricade-lab.html`).
  Wren's archers now join at 10 and 15, like Aldric's squires. Provisional.

- **Barricades sit clear of the halberdiers; the castle is hit at the gate** (owner, 2026-10-02): the first frame is `SPIKE_FIRST` 66 back from the Gate Guard (was 36), so a foe held at it stands 62+ px from them, past their seizing reach (range x 0.92, at most 48), and they only walk out once a frame breaks; castle archers and the ballista still shoot it. A foe that gets through now costs a life at `TOTAL_LEN - LEAK_BACK` (20, x ~736, just behind the halberds) instead of 18 px inside the gate, where it used to vanish into the arch first. Provisional.

## The castle's look (from "The new sprites; the castle pass", 2026-11-12, and "The roster and scenery concept round", 2026-11-14)

- **The same day, two castle fixes** (owner: soldiers on the home screen
  "entirely obscured by the walls in front of them"; board walls "weirdly
  clippy" or not making sense geometrically): the title castle's garrison now
  stands in the crenels (style guide, "The title screen": "Nobody hides
  behind a wall"), and the board castle got an audit pass (style guide, "The
  castle": three values, leaning south-face details, stair turrets on the
  flags, a tall gate arch with a portcullis, crews standing clear of
  merlons). `wallSlots` / `towerDeck` moved a few px (where the wall's arrows
  and bolts start; 22 of 68 realms have one walk slot fewer, the spare
  bowmen stand on tower decks). Both pending the owner's look.

- **The castle: B** (private Artifact "Crownguard Castle Concepts"; `concept/castle-concept.js`,
  `castle-concept.html`), and the owner's main ask: "the turret being too close to the top
  of the gate. That's really what I want fixed" (the north gate tower, `GATE_TOWER_N` in
  data/castle.js). The title castle (`ui/titleArt.js`) follows after the board's.
  DONE on the board (2026-11-14, pending the owner's look): castle.js IS look B now (tinted
  one-pixel ink, block edges, ivy/moss/streaks where the ground suits, tile roofs, arch
  voussoirs, baked torch and slit light pools; `bakeCastleRun` matches). The north gate
  tower stood at `gateTowerN(gy)` (-80, clamped) from the gate until the same day's symmetry
  pass, which undid it: see "The gate is a mirror" in the style guide's castle section
  (gate block +-40, a gate tower flush against each end at -66.5 / 45.5, the keep centred,
  both ballistae on a deck, the first two bowmen on the block's deck; the drums re-space,
  `DRUM_MIN` 90, and no board has a crew spot off it). Pending the owner's look. First-sight castle bake ~+30 ms. Labs:
  `castle-compare.html` (before | after; `concept/castle-before.js` is the old file).
