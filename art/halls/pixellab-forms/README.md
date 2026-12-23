# Every form of the picked halls, PixelLab (concepts): the Knight Garrison and the Wizard Spire first

2026-12-23. The owner agreed to start with these two, to check the approach before the other halls. Private Artifact "Crownguard
Garrison and Spire, Every Form (PixelLab)" (https://claude.ai/artifact/ATDmJbgUovY6nGZLTJMjPL, slug
4c8b73b3-db48-4508-bbef-64ae38830c27). **Awaiting the owner's keep / change list.** Nothing in `src/`.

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

Weak spots: Tempest Court is close to the Stormcaller; the Lancer's lance is short at his size; the Grand Champion hall keeps a bit
of the old blue roof behind its tall tower. Spent: about 400 generations for the two halls and 14 people.
