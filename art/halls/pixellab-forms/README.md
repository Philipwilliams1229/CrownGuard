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
slug 219cebaf-de40-4153-b6a7-c1669ac1e090), Keep / Change with a note box each. **Answered the same day: Keep on all but six** (below, "The six changes").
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

## The six changes on batch 1 (owner, 2026-12-24), shown at the top of batch 2's page
- **Archer level 2** ("make sure they are actually standing on the platform behind the little fence"): done on ALL nine archer forms. The decks
  share one geometry, so `tools/c3sc.py` has one fence mask (`rail(form)`, `DY` = each deck's drop) drawn back over the men. The rule for every
  deck, in the game too: feet on the boards, the front fence over their shins.
- **Steel Tempest**: the upper wheel moved 5 art px right, onto the lower one's axle. **Solar Crown**: the sun removed. **Catapult level 2**:
  regrown from level 1, light wood with iron only at joints and wheels. All three in `picked/`.
- **Hamstringer** (hooks turned down: "I don't like it lol") has three options, `options/hamstringer_{chains,sickles,barbs}.png`; **the Ballista's
  operator** ("I just don't like the engineer being the operator") is `options/man_ballista_gunner.png` or a green archer. **Picked: the Barbs, and the old gunner** (`picked/spiker_ab.png`, `picked/man_ballista_gunner.png`; owner, 2026-12-24).

## Batch 2 (2026-12-24): Trapsmith, Gold Works, River Watch, Falconry
Private Artifact "Crownguard Trapsmith, Gold Works, River Watch, Falconry, Every Form (PixelLab)" (https://claude.ai/artifact/3AKPQFM3aPvceb7faG8YRq,
slug 117f4d5a-7072-40c8-aeca-e040c50d6624). **Answered: Keep on all but the Harbour Patrol, the Crown Navy, their two skiffs and the Skyknight** (below, "The changes on batch 2").
- `trapsmith.png`, `goldworks.png`, `riverwatch.png`, `falconry.png` with crews; every form in `picked/`, people as `man_<who>[_<path>]`, six skiffs
  `man_skiff_<form>`, the Skyknight on the war-eagle. Tools `d1jobs.py`, `d2jobs.py`, `d3jobs.py`, `d3sc.py` (scenes), `d3page.py`; seeds in `d1pick.json`, `d2pick.json`.
- **People and boats by edit too:** `edit_image_pro_flash` on the picked person or skiff keeps the face, size and pose and changes only the clothes
  or gear (6 generations). White trim on the old watchman in blue made him Santa: his coat was recoloured in code instead.
- The filter refused "caltrops ... four-pointed steel spikes": "small grey metal jacks like the children's toy" worked. It took the guillotine.
- Trapsmith level 1, first seed: the hanging jaw trap on a chain read as a noose; the second seed is used.
- Storm Falcons came out the aviary's royal blue: its timbers were turned slate in code.
- Weak: Springworks is close to level 3 (a cog and springs); Storm Falcons is close to the Royal Aviary in shape; the Skyknight's rider is small on his eagle.
- For the game: the watchman must stand clear of the pier's gun, pot or winch; the Falconry's fence is low, so it only covers her ankles.

Spent on the six changes and batch 2: about 570 generations (4,905 left of the cycle's 10,000).

## The changes on batch 2 (owner, 2026-12-24), shown at the top of batch 3's page
- **"Blue boat no likey"**: the patrol and navy skiffs' hulls turned to wood in code (`tools/e2boat.py`), crews untouched. Lesson: no blue boats, and go
  easy on blue on the water's halls. **Harbour Patrol** has a slate roof (`picked/`) or its blue one (`options/riverwatch_a_blue_roof.png`): the owner picked the SLATE roof.
- **The Crown Navy** ("I don't like the mast watchtower on the dock"): no mast; slate and gold roofs, two brass cannons, a golden lion on the pier.
- **Skyknight** ("still clearly be the girl from before"): the royal falconer herself on the eagle, `create_image_pro` with her picture and the eagle as two
  references. Sword ready (`picked/`) or sword high (`options/skyknight_sword_high.png`): the owner picked sword READY.

## Batch 3, the last four (2026-12-24): Assassin's Covert, Powder Works, Sunforge, King's Band
Private Artifact "Crownguard Covert, Powder Works, Sunforge, King's Band, Every Form (PixelLab)" (https://claude.ai/artifact/KczWDGwXtnBDf1x7VEmzit,
slug 96caf738-f018-41e1-b3e4-90d3a4c5afb1). **Answered (2026-12-24): Keep on everything but the armored bombardier** (below). With it every form of all thirteen halls is drawn.
- `assassin.png`, `gunpowder.png`, `sunforge.png`, `band.png` with crews, `batch3_lineup.png`; every form in `picked/`, new people `man_blade[_<form>]`,
  `man_bombardier[_a|_ab]`, `man_musketeer[_b|_ba|_bb]`, `man_kettle`, `man_herald`, `man_warhorn`. Tools `e1jobs.py` ... `e7band.py`, `e3sc.py` (scenes), `e3page.py`.
- Done in code after PixelLab: the Silent Court's crescent moon (a religious symbol) became a little gold mask, which its two finals inherited; tiny gold marks
  on the heralds' banners read as crosses and are gone; the Powder Works' flagpoles are 26 px taller so the flag clears the crew's heads; the Royal
  Fanfare's posts are 15 px taller so hats clear the canopy (`band_ba_front.png` is the canopy and front posts, drawn over the players).
- The Royal Tattoo and Thunder Drums came out too wide (108 and 94) and were redrawn to 88 and 83 with `/v2/resize`; the level 1 tent to 70.
- Powder Works: the front fence goes back over the men's shins (`rail3`); the Flak Crew's bombardier stands on the ground by his mortar, as in the game.
- The Covert keeps no lights and no idle people: the blades in the scenes are the working ones.
- Weak: the Grapeshot Crew's four barrels read a little like logs; the band hides most of its stage's banners; Sunforge level 1 is as tall as level 3.

Spent on the changes and batch 3: about 600 generations (4,303 left of the cycle's 10,000).

## The bombardier, redone (2026-12-24)
Owner, on the armored one: "I actually don't think this model looks like he belongs in the game. Let's do some new ones." Cause: the round-1 man has a
big cartoon head and a squat body where every other crew has a small head on a straight five-heads body, in all three of his looks, so the whole
character is replaced (the old ones are in `options/bombardier_r1_turned_down/`). Six new people in `options/bombardier/` (`sheet.png`; `<name>`, `_a`
armored for the Bombard Yard and Grand Battery, `_ab` with a rocket for the Flak Crew): grenadier, oldgunner ("Old powder man" on the page), sapper, powdergirl,
masked, bruiser. What worked: the approved musketeer as a labelled reference for PROPORTIONS only, and "not chibi, not squat, no big head" in the words.
120 generations. Private Artifact "Crownguard New Bombardier (PixelLab)" (slug 2e67f22e-8505-4943-89a1-51fbdb3873f6). **Picked: the Old powder man** (`oldgunner*`, now `picked/man_bombardier[_a|_ab].png`). Every hall form and every crew is picked.
