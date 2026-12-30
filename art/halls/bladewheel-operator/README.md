# A new operator for the Bladewheel (concepts, round 1, 2026-12-30)

Owner: "Right now it uses the same engineer as the catapult, I want a different engineer for it, and I want him to be more on the front of it. Let's see some
ideas." Then, seeing the work: "Remember we're like in a medieval setting yeah??", "Peddler is cool but he's wearing stuff that doesn't match our time period".
Private Artifact "Crownguard Bladewheel Operators" (https://claude.ai/artifact/41EizQ8V7Ch9XLzoZsGij8, slug 1853dfa8-dbf5-46df-81d7-1f6e02b0b2c7), a comment box an option. **Awaiting the pick.** Nothing in `src/`.

- **Options** (`options/<key>.png`, moves in `frames/<key>/{work,rest}`, 16 frames, 64 x 64, person AND machine in one picture): A `crank` the Wheelwright (a woman at a crank wheel),
  B `pedal` the Pedaller (treadle), C `lever` the Old Millwright, D `rope` the Rope Hauler, E `warden` the Blade Keeper (capstan bar).
- **Medieval rule:** no goggles, flying caps, spectacles, waistcoats, buttons, brass gear boxes, bicycles. Hoods, coifs, wool tunics, hose, soft shoes, wood and iron.
- **Where they stand:** the middle of person + machine at x 0, feet at y +20 art px from the hall's anchor (10 units: inside the footing, `down` 13). Today's man stands at x -46, y +10.
  On the fire towers they cover part of the furnace door; "front, a little left" (x -28, y +16) clears it.
- **How:** `create_image_pro` 64 x 64 (`sty_small.png` style, the musketeer for proportions, 16 tries for 10 generations), clothes changed with `edit_image_pro_flash`
  (pose and size kept), moves with `animate_image_pixminimax` from the still to itself. Say "stays planted / no hammer" for a post, or it turns into a mallet.
  `tools/`: `jobs1..5.py` (prompts; run in a scratch folder with `run.py`, `px.py`), `keep.py`, `scene.py` + `strips.py` (the real hall's pieces), `page.py`, `board.mjs`.
- **Weak:** A's and B's wheels drift a little at rest (hold the wheel's pixels still when wiring); B is low and his hood blends into the red brick; C's machine is small;
  D's cream is close to the stone; E reads as a guard.
- **When one is picked:** clips `man.idle` / `man.wind` in `art/halls/game/spiker/prep.py` (it copies the Catapult's man today), `crew` x / y, drop the drawn shaft and `man("set")` in
  `src/render/halls/spiker.js` `newBladewheel`, draw the man after the hall's front, then `python3 scripts/build-newhalls.py spiker`. The shots start at the hub, so no engine change.
