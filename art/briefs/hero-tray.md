# The hero tray: a concept round (2026-12-11)

## The ask
Owner, 2026-12-11: some levels will field two or more heroes (`art/briefs/two-heroes.md`; ANY number, the player
picks them all), and "We can design a new hero tray for when this happens. I've been thinking we need an upgrade on
that anyways". What bothers them most about today's: **it takes too much space**. Placement: "show me options"
(the tray's foot, a slim strip along the board's edge, portraits that expand). Masons and militia are redesigned
WITH the heroes, as one piece.

## Today (`.shots/ht_today_*`, CrownguardGame.jsx `heroBtn`, `barricadeBtn`, `militiaBtn`, the "foot" block)
The tray's foot: the hero on a full-width 56-px row (portrait, short name, level, health bar, xp bar), then the
Masons and the militia sharing a 50-px row under him, half each (full width when only one). Tapping the hero opens
his menu (`talentPanel`: his two abilities, Change hero) in the tray, over the build grid on a phone, and arms his
move (the next tap on the road sends him). Weak: on a phone (844x390) the foot is ~118 of the tray's ~390 px, a
third of it, for one hero; a second hero would need another 56; the abilities are hidden behind a tap; the bars are
thin and say little at a glance; the dead hero is a dark shutter over the row.

## What every option must do
- Show, for EACH hero, at a glance: who (the real pix figure), alive / dead and coming back (seconds or a fill),
  health, level, and whether an ability is READY (today a gold horn glow, `cg-horn`). XP is optional at a glance.
- Scale from 1 to 5 heroes on a PHONE (844x390) without growing past today's foot; one hero must take clearly LESS
  room than today. The `n4` shots are the test.
- Commanding a hero: pick him, then (a) move him (next tap on the road), (b) fire his abilities (two each; the
  second locked until his level 5; cooling shows seconds). Show the "picked" and "aiming" states (`state=aim`,
  `menu`). Change hero stays reachable before the first horn (a small button in the menu is enough).
- Masons (barricade) and militia (horn): tap to arm, recharge drains visibly, both ready / both cooling; the Masons
  only when the guild is built (`masons=0` shot).
- Never cover: the gold and lives chips (top left), the wave chip and speed buttons (bottom left), the road's end and
  the gate at the board's right edge (13 maps have the road end low), the tray's head (wave, pause).
- Touch targets at least ~40 design px on a phone. The game's own look: slate panels, `cg-btn` / `cg-btn--slate` /
  `cg-well` / `cg-bar` (src/ui/hud/hud.css), the pixel fonts already on the page, gold only for "ready/affordable"
  (the War Room rule), the real figures (`HeroFace`), the real icons (`abilIcon`, `PixHammer`, militia rig).
- An iPad (1180x820) too: it may use its room, never look broken.

## The options (one artist each, one file each)
- **A, the slim foot** (Opus): everything stays in the tray's foot, redesigned to take about half of today's height.
  E.g. one row of square hero tiles (figure, level pip, a health rim or bar, a ready glow), with the two crews as
  smaller tiles at the row's end or in a thin row; more heroes than fit: they shrink or the row scrolls. The picked
  hero's abilities open as a compact row over the foot, not a whole panel.
- **B, the board's edge** (Opus): the heroes (and crews, if it reads well) leave the tray for a slim strip along an
  edge of the BOARD (left edge, or the bottom between the wave chip and the castle), portraits only, the tray keeps
  all its height for the grid and the tower menu. Abilities fan out from the picked portrait. Must stay readable over
  every board's ground and never sit on the road's end; say which edge and why.
- **C, the expanding portraits** (Fable): small round or shield medallions for every hero and crew; the hero you are
  commanding (or one with something to tell: ready ability, just died) grows into a card with bars and abilities while
  the rest stay small. Placement is the artist's call, but it must differ clearly from A and B.

## Files and tools
- Your file: `concept/herotray-<a|b|c>.jsx`, default export `{ Foot, Board, hideMenu }` (each optional): `Foot`
  renders in the tray's foot (design px, the tray scales it), `Board` renders over the board cell (a full-size
  `pointerEvents: none` layer: set `auto` on your own pieces; props `{ ui, compact, vp, s, board }`, `board` = the
  board's CSS box). `hideMenu: true` hides today's hero menu so yours replaces it. Read state with `useLab()`, data
  with `mockHeroes(lab)` / `mockCrews(lab)` (concept/herotray-kit.jsx; ask the lead for any change there).
- NEVER edit `src/`, the kit, the lab or the render script. Stay inside the repo.
- Look: `node scripts/herotray-render.mjs opt=<a|b|c> [only=phone] [cases=n2-idle,n4-idle]` writes
  `.shots/ht_<opt>_<size>_<case>.png` (2x); the dev server on 5173 must answer (`bash scripts/dev-server.sh status`,
  never stop it). Today for comparison: `.shots/ht_today_*`. Crop what you need with python3/PIL to check details.
- Budget: about 50 tool calls.

## Before you report
Render every case on both sizes. Look at each at full size AND at 1x (how a phone shows it). Check: nothing covered
(list above), 1-5 heroes fit, every state reads, no text clipped. Report: the file, what you drew and why, how much
room it takes on a phone vs today (px), and every WEAK spot named plainly (or NOT CHECKED).

## Added (2026-12-11, owner): "include views for when the heroes are raised in and their abilities open"

Every option must show a hero PICKED (raised, lifted, standing out from the others) with his abilities OPEN, at
every hero count: render cases `n1-menu`, `n3-menu`, `n4-menu`, `n4-aim` (phone) and `n1-menu`, `n4-menu` (iPad)
are added to `scripts/herotray-render.mjs`. With 3-4 heroes the open abilities must still fit beside or above the
others without covering the gold / lives chips, the wave chip or the road's end.

## Fable's fix for the weak spots (2026-12-11), applied in `concept/herotray-<a|b|c>-fix.jsx`

One shared vocabulary in all three, so the owner compares placements, not marks:
- **Ability state = ONE corner tab** (16 x 14 design px, 1 px ink border), not lamps or pips. Ready: gold plate with the
  COUNT of ready abilities ("1" / "2"), `var(--numeric)` 12, `var(--wood-deep)`, no text shadow. Cooling with none
  ready: the tab in `var(--slate-dk)` filling from the bottom in `#8a7a92` (the nearest ability's progress), no digit.
  Locked only, or dead: no tab. It may pop once when it turns gold; nothing depends on a pulse.
- **Gold nowhere else on an idle tile:** the level digit is cream (`var(--cream)`), size 12-13; no `cg-horn` on any hero
  tile or medallion, nor on ability rows beside a picked hero (ready ability buttons stay gold, still).
- **Picked = the War Room's PICKED** (`src/ui/WarRoom.jsx` ~line 99): background `#4a5162`, `inset 0 -3px 0 #e8e0c8`,
  plus the option's own lift; a cream caret. No gold rim or gold caret. Aiming = picked + the flag tab, cream text.
- Dimming the other heroes dims only their FIGURE, never the tab or health bar.
Per option: A drops the xp hair and makes the health bar 7 high; its wide n1 tile gets the same tab. B drops the rail's
backing panel and divider (tiles float apart, 2 px ink outline, `0 3px 0 rgba(20,12,22,0.45)`, GAP 6, PAD 0); its cover of
the low road stays a labelled weak spot. C: the widened card alone is the picked state; the panel opens only from "⋮",
two single-line rows of 28 (icon, name, Ready / 8s / Lv 5) and one foot row (xp + Change hero); before the first horn a
24 x 40 Change-hero `⇄` button replaces the "⋮"; the level badge 17 x 14, font 12; crew armed state cream not gold.
Check n4-idle and n4-menu at 1x beside the originals.

## Round 2 (2026-12-11, owner): "the today view, but just split the box", and "an option like B but on the right side (can go over the castle)"

Two more options, drawn to the SAME vocabulary as the fixed versions (one gold count tab for ready abilities, gold only
means ready, picked = the War Room's PICKED: `#4a5162` + `inset 0 -3px 0 #e8e0c8`, lift, cream caret; level digit cream).
- **D, today split** (`concept/herotray-d.jsx`): today's foot exactly as it is (hero row on top, Masons | militia under it,
  the same heights, `HALF` 50 / hero 56, the same look), only the hero row's ONE box is split into one box per hero side by
  side. With one hero it is today's box unchanged (portrait, name, level, health and xp bars). With 2-4 the boxes narrow:
  keep the portrait, the health bar and the level; drop or shorten the name as room runs out; add the ready tab. Tapping a
  hero opens today's hero menu (his abilities, Change hero) for THAT hero; mimic today's `talentPanel` look in the tray
  (your own component, `hideMenu: true`). With 5 heroes say how it holds (arithmetic is fine).
- **E, the right rail** (`concept/herotray-e.jsx`, start from `concept/herotray-b-fix.jsx`): B fixed's floating tiles in a
  COLUMN down the board's RIGHT edge, over the castle band (the owner allows covering the castle), top to bottom heroes then
  a gap then Masons and militia. The picked hero's abilities fan out to the LEFT of his tile, over the board. Keep the
  column clear of the gold / lives chips, the wave chip, speed buttons and the tray head. Check where the road meets the gate
  (it ends on the right): the column should not sit over the gate itself if it can be avoided.
Render with `node scripts/herotray-render.mjs opt=d` / `opt=e` (all phone and iPad cases).

## The pick (2026-12-11)

The owner picked **E** ("E for sure. I like the even boxes. and i like how it goes vertical to keep things
out of the way"). Asked to see five heroes: rendered `n5-idle / fight / menu / aim / dead` (phone) and
`n5-idle / menu` (iPad) and added at the top of the page. All five tiles, the Masons and the militia fit
below the gate on a phone; the menu fans left over the board's last stretch of road. The tray's foot is
now empty on the right, room to spare. Not built yet.

## Built (2026-12-11)

Owner: "lets do E, but i want it pinned to the bottom of the screen, like the other menu. On the ipad ones you shows
me its way high up." The column now stands on the screen's foot on every screen (concept/herotray-e.jsx too), and E is
in the game as `src/ui/HeroRail.jsx` (see `notes/heroes-and-soldiers.md`, "Several heroes in one battle"). Checked headless: phone and iPad, 1 / 2 / 3 / 5 heroes, a tile
picks its hero and moves him, Shield Slam fires for the hero whose tile it is, Change hero swaps Wren for Osric while
Aldric stays, the Barrowfields (gate low) keeps the column on the wall beside the gate.
