# The Ironclad, scrappier (2026-12-30)

Owner: "Ironclad look out of place in the game. Can we get another generation or two in the crispy pixel style?", then "he's like too well dressed
for the goblins aesthetic". **IN THE GAME** (branch `claude/vibrant-bell-bxzxc5`): see the end. Private Artifact "Crownguard: a scrappier Ironclad"
(slug d81fd2ad-0cac-47a2-a60f-2ff0c55c3a28; `page.py`, then `scripts/page-comments.py`). 31 generations.

- `r1-crude0..3` = A-D, `r1-scrap0..1` = E, F: `create_image_pro` 96 x 96 (10 generations, 4 tries), the big orc as the STYLE image, the Warchief as a
  labelled reference (crude also today's Ironclad: "who he is, not the chrome shading"). Words that worked: "scavenged scrap", "nothing matches",
  "crude blackened iron", "not a knight, no polished steel".
- Not shown: `r1-faithful` (`edit_image_pro_flash` on today's figure: darker, still a knight), `scrap2` (no shield), `scrap3` (no helmet).
- They come back 79-92 px tall; `small.py` (PixelLab's resize, 1 generation each) redraws them at his 72. It blurs the eyes and leaves stray red
  dots: clean the picked one before animating (eyes amber: rigs.js `boneify` looks for them).
- After the pick: south and north views, walk in three views, attack; `art/briefs/pixellab-hordes.md` "Crisp stills into moving clips".

## Round 2 (same day)

Owner on F: "Yeah this is the vibe. But it's not quite there. Give me three variations on this guy. One where the iron is a little more obvious. The
rusty almost reads like leather. And he can have an iron shield too." `r2-1` clear iron, `r2-2` patchwork scrap, `r2-3` cauldron: `edit_image_pro_flash`
on `r1-scrap1` (5 each, first try), "cold blue-grey iron, rust only a thin line at the edges, leather only on straps, belt and boots". RULE: rust drawn
brown reads as leather. `small-r2-*` at 72 px. Page: `page2.py`, private Artifact "Crownguard: the scrap Ironclad, round 2". 49 generations in all.

## The pick, animated and in the game (same day)

Owner on `r2-2` (Patchwork scrap): "Yeah this is it. And it's ok I actually don't mind the leather look on this one. Let's rig him up for the game." 21 generations.

- Still: `still-raw.png` (PixelLab's `/v2/resize` of `r2-2` WITH a 13 px margin round it, 74 px tall; without the margin it cut his boots and blurred his face), `clean.py`.
- Views: `rotate_image` from the south-east still (2 generations for all eight). South was right first time; north had a second round shield on his
  back and no helmet, so `edit_image_pro_flash` redrew it. Side, front, back walks and the chop: `animate_image_pixminimax`, the still as both ends
  (1 generation a roll, two rolls each); the rolls used are in `raw/`.
- `build.py`: dust off, the smeared frame of the chop dropped, one set of colours -> `frames/armored-scrap/`; `game/armored.json`, then
  `node scripts/build-pixellab-hero.mjs gw_armored --manifest art/hordes/greenwood/game/armored.json --out src/render/pix/newfoes/armored.js`.
- pixrigs.js `armored`: blow 4 of 10, `per` 4.2 -> 3.4 (a longer step). enemies.js `ROOM.armored` 14: drawn further off while he fights, or his shield hides the man. Look only.
- Going back: `base` in `game/armored.json` to `frames/armored-big` with its old clips (git), `blow(6, 9)`, `per` 4.2, and drop the ROOM line.
- Page: `page3.py`, private Artifact "Crownguard: the new Ironclad in the game".
