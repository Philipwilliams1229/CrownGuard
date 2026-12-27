# Menus, the tray, Settings, taps

Split out of CLAUDE.md on 2026-12-27, word for word. The War Room, the title, the tower menu, Settings, and how taps behave.

**Newest rules**
- **The War Room** always opens on CASTLE. Gold means only "you can afford something here"; the open tab is slate with a cream line. "Home screen: Skills & Heroes, Castle Works" is the older layout.
- The title has six buttons, two by two: War Room | Free Play, Stats | Field Guide, Save Files | Settings, under CONTINUE.
- The hero, Masons and militia stand on the rail at the board's right edge, not in the tray's foot (`heroes-and-soldiers.md`, "Several heroes in one battle").
- Buying, restarting, erasing and refunding take two taps.
- A new little toggle uses `ui/useTap.js`: an iPhone's echoed click closes it otherwise.
- Never set `visibility: "visible"` on anything inside a hidden layer. A path's or final's `desc` is 100 characters at most.
- Live numbers go through `hud.*` and `<Live>`, never into `ui`: `CODE-RULES.md`, "Drawing".
- Lighting effects and Weather effects are in Settings > Display, both off by default.
- **The aiming ribbon moves out of the way** (2026-12-27): top of the board, or its foot when the finger, the ghost or a parked hall comes near the top.

**See also:** `art/STYLE-GUIDE.md` ("Type (HUD)", "Screen sizes", "The title screen"), `campaign-and-map.md` (the map, the level card, Free Play), `castle.md` (what works do), `app-launch-and-saves.md` (save files), `sound.md`, `towers.md` (the Covert's orders, each crew's own order).

## The War Room: one upgrades screen (2026-11-25, owner request)

"The separated upgrades menus (towers, heroes, castle) is confusing." `ui/WarRoom.jsx` (was
WarCouncil.jsx) is ONE screen laid over whatever opened it (render it outside any `<Fit>`), with tabs
CASTLE / TOWERS / HEROES. It ALWAYS opens on CASTLE (owner: no guessing what the player wants). A tab with
something affordable wears a slow gold rim glow (`cgRimGlow`; `castleCan` / `towersCan` / `heroesCan`), and gold
means ONLY that (owner, 2026-11-26): the open tab is a lighter slate with a cream underline (`PICKED`), no gold.
The glow is a NOTIFICATION (owner, 2026-11-26): a tab looked at and LEFT (another tab, or the room closed)
goes quiet, and lights again only when its money (treasury / free tower stars / all heroes' valor) is above
what it held when last left; the mark falls with the purse, so spending never relights it and the next
earning does. `crownguard.warroom.v1` (per save file). The tabs are wider (`tabW`) and centred on the
screen (a 1fr | auto | 1fr header).
The header shows the tab's own money (treasury gold, the towers' shared stars, the shown hero's stars)
and every tab's REFUND in the same spot, two taps, full price back: every castle work, the tower shown,
the hero shown (the hero sheet's Reset cell and the tree's one-tap Refund are gone). TOWERS shows each
hall's HALL EXPERIENCE (bar to the finals, a tick at the paths; a thin line under each picker tile; a
hall not yet learned says which level teaches it); the picker follows the tray's order (`hallRank`).
Opened from: the title's WAR ROOM button (its line shows stars and gold waiting), the campaign map's
header (WAR ROOM + treasury) and the victory card (castle works bought through the battle's own
`buyWork`, as before); `roomOpen` in CrownguardGame.jsx. The name is `WAR_ROOM` in ui/theme.js.
CastleWorksModal.jsx is gone; `CastleWorksList` takes `noPurse` when the caller shows the purse.
The all-time stats are their own **STATS** button beside it on the title (`ui/StatsPanel.jsx`: rank,
the reckoning, the wipe), so the title keeps six buttons two by two (owner, 2026-11-26: War Room | Free Play, Stats | Field Guide, Save Files | Settings; `menuPairs` in HomeScreen.jsx). **The hero is no longer chosen on the
map's level card** (owner: on a phone the row hid the weather): he is changed in battle before the
first horn (the hero's menu, "Change hero") or in the pause menu. Pending the owner's look.

## Home screen: Skills & Heroes, Castle Works (2026-10-05, owner request)

(Superseded 2026-11-25 by "The War Room" above: the pair is WAR ROOM | STATS now.)
Provisional, pending the owner's look (not yet seen in a browser by the session that wrote it).
- The title menu has a row of two under CONTINUE: **SKILLS & HEROES** (the old
  War Council; the name is `COUNCIL_NAME` in `ui/theme.js`, read by the button and
  the screen's heading, so renaming is one line) and **CASTLE WORKS** (the crown's
  treasury, the same box the campaign map opens: `ui/CastleWorksModal.jsx`, used by
  both; `buyTreasuryWork` in CrownguardGame.jsx pays for either). Over a save,
  NEW CAMPAIGN (still two taps) sits lower: under CONTINUE on wide/column, beside
  FREE PLAY in the compact grid.
- The screen's tabs read TOWERS / HEROES / ALL-TIME (was SKILL TREES). The HEROES
  tab shows ONE hero at a time on every layout, picked from a row (wide), rail
  (phone on its side) or toggle (upright), as the towers' tab does; before, the
  wide layout showed every hero's sheet at once.
- Other names offered to the owner: Training Grounds, Barracks, Upgrades, War Room.

## The tower menu is the tray (2026-09-30, owner's design)

Selecting a tower turns the tray into its edit menu; nothing floats over the
board any more. Pictures: `src/ui/TowerEdit.jsx` (`TowerBanner`,
`TargetsBar`, `UpgradeTree`); the actions, the two-tap buying and the
upgrade cards stay in `towerPanel` in `src/CrownguardGame.jsx`; skin in
`hud.css` ("the tower edit menu"). Top to bottom:
- **Head** (wave, pause) and **foot** (hero, militia) stay. The Castle /
  Sandbox / Master row is hidden while a tower is edited.
- **Banner** (`cg-panel`): picture, name, level pips with a damage-type symbol after them (a
  blade = physical, an orb = magic; none for halls that deal no damage,
  like the Gold Works), the ⓘ level with the
  pips (so a name gets the whole line; `nameSize` steps the type down for
  names up to 19 letters, a phone lets it wrap to two), then FOUR numbers
  (the first four rows of `formStats`; arming an upgrade shows the new
  value in green with a ▸ in the same cell), then kills and dps (+ gold
  paid for the Gold Works). No ✕: tap the field to leave (handleTap
  already clears the selection). Names read `levels[n].label` at levels
  1-3, then the path's, then the final's.
- **Edit panel**: the TARGETS bar (current choice, a caret) drops its list
  over the panel with a scrim behind it; a knight/assassin/catapult-roller
  hall also gets a "Move Rally Flag" / "Aim the Roll" plank under it; a
  hall that always hunts one foe shows the bar locked; halls that take no
  orders (Gold Works, traps, auras) have no bar. Below, the live upgrade
  step (level card, path cards, final cards, or the "Fully upgraded" slip
  with the numbers past the banner's four and the traits) fills the rest;
  SELL (two taps) is pinned at the foot and never scrolls.
- **The ⓘ's layer** (`UpgradeTree`, `cg-layer`) slides down over the panel
  and the ⓘ becomes a ✕: the hall's whole road as a tree — levels 1-3 in a
  row, the two paths under level 3, each path's two finals under it. Tap a
  step to read its name, cost and tale (no damage numbers); the tower's
  own step glows, the steps it took are gold, the rest dim. "Open in Field
  Guide" opens `FieldGuide` on this hall (`start={{ tab, pick }}`). The
  level steps have no tales in `towers.js`, so `treeNodes` writes neutral
  ones; the paths and finals use their `desc`.
- One layer at a time (`towerLayer`: "targets" | "info" | null), reset when
  another tower is selected.
- **Rules that stand:** paths' and finals' `desc` in `src/data/towers.js`
  stay at 100 characters at most; two taps to buy (arming turns a card gold,
  CONFIRM in its fixed slot); never set `visibility: "visible"` on anything
  inside a hidden layer. A short screen (phone on its side, `compact`):
  the Targets bar loses its label and shares a row with a slim SELL, its
  list lays the orders two to a row and is capped to the room under the bar
  (it scrolls rather than run off the panel: a mage's fifth order, "Most",
  was once cut off), the
  level card drops its numbers (the banner previews them), the banner's
  picture shrinks; the panel scrolls where it must (SELL, the bar and the
  banner never do).

## The Settings window (2026-10-01, owner request)

`ui/SettingsPanel.jsx`, opened from the title screen's SETTINGS button and
the pause menu's Settings button. A new tab is one entry in its `TABS`
(`needsReset: true` for one that needs the `onCampaignReset` handler).
- **Sound**: `SoundPanel` (audio/settings.js).
- **Display**: screen shake and floating numbers, in `data/prefs.js`
  (`crownguard.prefs.v1`). draw.js reads `prefs.shake` / `prefs.floats`; the
  HUD half is two flags on `<html>` (`data-no-shake`, `data-no-floats`) that
  hud.css reads. A new switch: a field in prefs.js DEFAULTS, a read where it
  matters, a `Switch` in `DisplayPanel`.
- **Progress** (both; from the pause menu it warns that these end the
  battle, and a campaign started over leaves for the map): a save code (`data/backup.js`: every
  `crownguard.*` key plus `cg-type`, base64 behind `CROWNGUARD-SAVE:`) to
  copy, share or paste; Restore replaces the device's save whole and
  reloads. "Start the campaign over" (was the campaign map's Abandon button,
  now gone from the map; over a save the title screen leads with CONTINUE
  and its NEW CAMPAIGN takes two taps) and "Erase everything" (reloads). Every one of
  these is two taps. A new saved key under `crownguard.` travels in the code
  with no change.

## Restarting takes two taps (2026-11-09, owner request)

Every restart button now arms on the first tap and acts on the second (the
game's `upArm`, `useArm` from ui/HeroTalents.jsx: 3 s, a press elsewhere
disarms; the label reads "Tap again to restart" / "Tap again to retry"):
the pause menu's Restart Wave (`restart-wave`; its Restart Level already
did) and the defeat card's Retry Wave (`retry-wave`) and Restart Level
(`retry-level`). Checked in headless Chromium: one tap armed Restart Wave and
the wave ran on; the second put it back to its build phase.

## One tap opens an info pop-up (2026-11-07, owner report)

"The first tap on an enemy type flashes the info and closes it; the second
stays" (wave info panel; the weather (i) too). A finger sends emulated mouse
events: the chip opened on `mouseenter` and the click that followed toggled it
shut. Tap-to-open toggles now use `ui/useTap.js`: a finger acts on lift (not if
it slid), the browser's echoing click is ignored; a mouse acts on click. The
wave chips hover only for a real mouse (`onPointerEnter`, pointerType
"mouse"). Used by the chips (CrownguardGame.jsx `waveChips`), WeatherForecast
and WeatherBrief; use it for any new little toggle. Checked in Chromium's
iPhone/iPad emulation, not yet on a real iOS device.

## The hero's button arms his move (2026-11-08, owner request)

Tapping the hero's button in the tray's foot, or the hero himself on the
field, opens his menu AND arms the move: the first tap on the field sends him
there (onto the road, as before) and leaves the menu open; the next tap on
the field (or his button again) folds it away. The menu's Move
(flag) plank is gone. `openHeroMenu` (CrownguardGame.jsx) does both; a
`useEffect` on `talentsOpen` (up with the other hooks, above the screens'
early returns) clears `g.rallyFor === "hero"` whenever the menu folds by any
road (its ✕, a second tap on the button, a tower picked from the grid, the
castle or militia). Picking an ability hands the aim to it. A fallen hero's
menu opens without arming, and a hero who falls while armed is disarmed.
Checked in headless Chromium (mouse at 1180x820, touch at 844x390).

## A hall dropped where it can't stand waits on the board (2026-11-08, owner request)

Dragging a hall out of the tray: the picture riding above the finger has no
dark socket behind it now (a drop shadow only). A finger that lifts where the
hall can't stand (road, water, too near another hall) no longer loses it: the
ghost stays there in red (`park`, `parkRef` / `parked` in CrownguardGame.jsx)
and the ribbon says to drag it to a clear spot. A finger dragged ANYWHERE on
the board then nudges the parked hall by its own movement (`dragRef.nudge`,
so the hall never hides under the finger), and lifting builds it if the spot
is clear, else it waits again; a plain tap still tries the tapped spot. The
✕, the tile tapped again or another hall picked drops it. A mouse is
unchanged. Checked in headless Chromium with touch events; not yet on a device.

## Open notes (from "Open threads")

- **Tower menu is built** (see "The tower menu is the tray"), pending the
  owner's playtest. (The Free Play tray's Castle / Sandbox / Master row shows
  words only when all three stand there: 2026-12-27.)

- **Type:** a device that once opened a `?type=` link keeps that option
  (localStorage `cg-type`); `?type=tidy3` returns it to the default.

## The owner's answers after the speed pass (2026-12-27)

- **The ribbon: "Slide out of the way."** `src/ui/AimRibbon.jsx`, used by every aim (placing a hall, the hero, the militia, barricades, abilities, the rally flag). It never lies over the hero rail, the wave button or the
  tray, and hides for a moment when a finger is at the foot and the hall at the top. React hears only of a change of side.
- **The wave preview's foe card** shows the blue pips ("only physical blows break them") and how hard it shoots; the words are shared with the Field Guide (`src/ui/foeWords.jsx`).
- **Turning the phone back: "Wait for a tap."** The card says a battle waits, paused, until Resume is tapped (`TurnDevice.jsx`).
- **Behind the victory card** the battle is painted about four times a second after its first second and a half (the main loop, `phase === "won"`); the Endless March is back at full pace.
