# The Gate Ballista, PixelLab (2026-12-30)

**PICKED: 3, Royal blue, and rigged up** (owner, 2026-12-31: "Rig it up. Also drop its rate of fire by like 50%"). In the game's code on the "New towers" switch; NOT on main until the owner says so.
- **In the game:** `src/render/pix/newunits/castleballista.js` (drawn never mirrored: lit from the upper left, facing left) from `cp_ballista<1|2|3>.js` (GENERATED: `sh scripts/build-castle-ballista.sh`, from `game/*.json` and `frames/`).
  Three aims (`castlemarks.js` `balPose`: past 11 degrees up or down), each with `wind` (four crank frames, a ring) and `load` (the bolt slides home, the last frame ready). The bolt leaves the nose as drawn
  (`BAL_NOSE`, muzzles.js `ballistaNose`), on screen only: sims at the same reload are identical. The old sculpt stays as the fallback.
- **Reload doubled:** 19.2 / 18 / 17.4 / 16.8 s a machine (data/castle.js). `--endure --works ballista:4`, seed default, swarm / burst: Ironford (Iron 13) 2970 / 2781 -> 3064 / 2833 castle damage, The Goblin Warrens (Greenwood 15) 2376 / 821 -> 2738 / 919.
- **How it was drawn** (`rig/`, in order): `guide.py` turns the bow about its yoke by script as a rough guide, `j1..j5.py` have PixelLab redraw it clean (three machines on one 208 x 72 sheet: 6 generations, and they stay alike);
  the painted string is lifted off (`destring.py`, `loosed.py`); `a2.py` / `a3.py` animate fired -> loaded with both ends pinned (1 generation each, right nearly at once: say the bolt comes FROM THE WINCH); `build.py` keeps the stand still.
  The bowstring is ours, a line between the bow's drawn tips, hauled back in eight steps. About 107 generations.
- Weak: the red-feathered bolt in flight is the old one, the same for all three; a target more than about 25 degrees off is shot at from the up or down pose. Not seen on a phone.

## The concept round

Owner: "Can you upgrade the visuals on the ballistae as well for the wall?" Today one sculpted machine (`src/render/pix/castle-ballista.js`) stands at every tier of the castle work.
Four designs, each in three steps (tiers 1-2, tier 3 shield-breaker, tier 4 chain harpoon), on the private Artifact "Crownguard Gate Ballista (PixelLab)"
(slug a62e721d-b038-4885-b39f-e8690eb5e1b1, comment boxes). 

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
