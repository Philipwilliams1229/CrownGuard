# The Ironclad, scrappier (2026-12-30)

Owner: "Ironclad look out of place in the game. Can we get another generation or two in the crispy pixel style?", then "he's like too well dressed
for the goblins aesthetic". Concepts only, nothing in `src/`, awaiting the pick. Private Artifact "Crownguard: a scrappier Ironclad"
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
