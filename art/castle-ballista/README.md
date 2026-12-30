# The Gate Ballista, PixelLab (concepts, 2026-12-30)

Owner: "Can you upgrade the visuals on the ballistae as well for the wall?" Today one sculpted machine (`src/render/pix/castle-ballista.js`) stands at every tier of the castle work.
Four designs, each in three steps (tiers 1-2, tier 3 shield-breaker, tier 4 chain harpoon), on the private Artifact "Crownguard Gate Ballista (PixelLab)"
(slug a62e721d-b038-4885-b39f-e8690eb5e1b1, comment boxes). AWAITING THE PICK. Nothing in `src/`.

| | tiers 1-2 | 3 | 4 |
|---|---|---|---|
| 1 Oak and steel | A_post/2 | 1_breaker/0 | 1_harpoon/0 |
| 2 The great engine | B_carriage/14 | 2_breaker/0 | 2_harpoon/0 |
| 3 Royal blue | C_royal/4 | 3_breaker/0 | 3_harpoon/0 |
| 4 The golden lion | C_royal/8 | 4_breaker/0 | 4_harpoon/0 |

- `round1/tries/`: every try. `tools/`: `jobs.py` (three batches of 16, `create_image_pro` 64 x 64, drawn facing LEFT and lit from the upper left, so the game must NOT mirror them),
  `tiers.py`, `redo.py` (the upgrades, `edit_image_pro_flash`), `run.py` (run in a scratch folder; `ST=<name>` must not be the jobs file's own name), `page.py`.
- `round1/scenes/`: the real game with (`_t`) and without (`_e`) today's ballista, from `works-lab.html` (it now loads the Forest Town too).
- **What the game needs after the pick:** five states (loosed, three of the winch, loaded), the nose swinging about +-24 degrees (`PITCHES`; the wall archers do with three drawn aims),
  the bolt's start read off the drawing (`ballistaMuzzle`, data/castle.js: look only, sims must keep theirs), the pack behind the "New towers" switch with the sculpt as fallback.
- Weak: 1's bolt hides behind the bow; 2 is turned far toward us; 4's shield-breaker is blotchy.
- Spent: about 75 generations.
