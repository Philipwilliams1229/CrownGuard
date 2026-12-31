# The Warchief's plain spear (2026-12-31)
Owner: "To differentiate him more from the war chief, let's give the warchief a plain spear without the ribbons and skull." The skull banner is the Goblin King's now.
- `still.png`: PixelLab's drawing (edit_image_pro_flash on `frames/hobgoblin-big/stills/W_se.png`, 6 generations, job c610c619).
- `banner/`: his 85 game frames as they were, with the skull banner. To go back: copy it over `frames/hobgoblin-big/` and rerun `scripts/build-greenwood-horde.sh`.
- `../../scripts/hob-spear.py` takes the spear's head and cord off `still.png` and sets them on the pole in every frame; no body, arm or cloth is redrawn. It reads `banner/`: change a frame THERE,
  rerun it. After `casts-build.py`, `hob-dark-red.py` or the horn from behind: copy the new frames into `banner/` first.
