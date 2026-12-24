# Every form of the picked halls, PixelLab (concepts): the Knight Garrison and the Wizard Spire first

2026-12-23. The owner agreed to start with these two, to check the approach before the other halls. Private Artifact "Crownguard
Garrison and Spire, Every Form (PixelLab)" (https://claude.ai/artifact/ATDmJbgUovY6nGZLTJMjPL, slug
4c8b73b3-db48-4508-bbef-64ae38830c27). **Round 2 (the owner's change list) is on the same page; see below.** Nothing in `src/`.

- `knight.png`, `wizard.png`: the nine forms with crews. `picked/<hall>_<form>.png`, `picked/man_<who>.png` (also the Warden Mage's
  darker robe, `man_warden_dark.png`). `tries/`: every candidate. `tools/`: the prompts (`forms1.py`, `forms2.py`) and the page.

## The recipe: EDIT the pick, never describe it again
- `edit_image_pro_flash` on the picked building (6 generations, one picture): it keeps the size, deck, door and base to the pixel
  and changes only stone, roofs, banners and ornaments. `create_image_pro` with the pick as a reference drew a different building.
- Order: levels 1, 2 and both paths from the level-3 pick; each final from ITS PATH's edit. Two seeds each. Say what goes and
  "the flat crown is empty"; end with "keep the exact size, position, outline ... no people, no crosses, no letters".
- A lower tower: cut rows out of the shaft first (`forms1.py` `cut`: 14 for level 2, 28 for level 1, as today's decks step), then
  let the edit mend the seam. The canvas (112 x 192 / 112 x 152, foot 6 from the bottom) is shared, so every form lines up.
- New crew: `create_image_pro` 48x68 with `sty_small.png` as style and the picked man as reference (16 tries for 10). One that came
  out too big and cut off (the Inferno mage) was made by editing the Pyromancer instead. Errant, champion and lancer were brought
  down to crew / hero / rider size with `/v2/resize`.
- Watch for crosses: window bars, light glints in windows, crossing gold lines on horse cloth all had to be fixed.

## Deck heights drawn (feet above the tower's foot, art px): Spire 79 / 93 / 107 at levels 1 / 2 / 3, 107 on every path and final.
Not yet checked against the engine's `spireH` per form (engine/muzzles.js `staffFrom`).

Weak spots: the Lancer's lance is short at his size.

## Round 2: the owner's changes (2026-12-23)
Kept as they were: Radiant Basilica, Knights Errant, Lancer Order, Crossbow Company; Spire levels 1-2, Pyromancer, Dragonbreath, Tempest
Court's tower; every person but the ones below. Changed, in the owner's words, all in `picked/` (what they saw first is in `round1/`):
- Garrison levels 1-3: "a blue tile roof. and the banner blue as well. a tad taller". Every Garrison's walls went up 5 art px, the kept
  ones too, or the house would shrink on an upgrade (told to the owner). Paladin Order: a white shingle roof like the Basilica's, the
  tower still blue. Grand Champion: a banner instead of the big hammer; the bit of blue roof behind its tower is gone.
- Inferno Throne: no fire on the seat (gold balls; the two braziers stay). Stormcaller: no copper rod. Paladin: no wings on the helmet.
  Stormcaller and Tempest Court mages swapped robes and hats, each keeping his own staff. Warden Mage: a dark navy robe.
- **Everything is picked** (owner, 2026-12-24: Keep on all of it; the Grand Champion's roof WHITE; two GOLD BOLTS behind the Thunder
  Sovereign). `picked/` holds the final nine of each. Turned down, in `options/`: the blue Champion roof, the thunderbird, thundercloud
  and storm crystals.
- How: recolours, taller walls, robe swaps and removals were done on the approved pixels in code (`tools/r2base.py`, `r2men.py`:
  `remap` moves a surface onto another picture's own colours by brightness rank). Only the banner, throne tops, helmet and thunder ideas
  went to PixelLab (15 edits, 90 generations), and only the edited area was put back on the original.

Spent: about 500 generations for the two halls and 14 people, both rounds.

## Batch 1 of the other halls (2026-12-24): Archer Tower, Bladewheel, Catapult, Warden Mage
Private Artifact "Crownguard Archer, Bladewheel, Catapult, Warden, Every Form (PixelLab)" (https://claude.ai/artifact/59js7MTdnxsBKwCPmLnygb,
slug 219cebaf-de40-4153-b6a7-c1669ac1e090), Keep / Change with a note box each. **Awaiting the owner's answers.** Left: Trapsmith, Gold Works,
River Watch, Falconry (batch 2); Covert, Powder Works, Sunforge, King's Band (batch 3).
- `archer.png`, `spiker.png`, `catapult.png`, `support.png`: nine forms each with crews. `picked/` holds every form and new man
  (`man_briar1-3`, `man_hawkeye1-3`, `man_longbow`, `man_dragonslayer`, `man_ballista` (the siege bow), `man_warden_<form>`). Tools `b1*.py`, `b2*.py`, `b3jobs.py`.
- Archer decks step as the engine's `archerLayout` does (16 art px a level, the longbow path 24 higher: rows cut from / added to the shaft).
- A form that is a different machine (trebuchet, log roller): `create_image_pro` with the pick (materials, angle) AND today's drawing, turned
  to face the pick's way, as two references; then edits for its finals. The log roller came out wide: `/v2/resize` to 96 before its finals.
- Leave 25+ px of empty canvas above a tall part, or an edit pushes it off the top (the trebuchet's arm, redone on 136 x 156).
- The safety filter refused "powder keg" and "fuse": say "red barrel with black hoops, a rope and a small sparkle".
- The healer's face came out darker than the picked woman's: `b2men.py` `pale` maps skin to her own tones. `plus` cuts plus-shaped sparkles to a dot.
- Weak: Catapult level 2 is very close to level 3; the engineer hides much of the Ballista's bow.

Spent on batch 1: about 520 generations (6 an edit, 10 a `create_image_pro`).
