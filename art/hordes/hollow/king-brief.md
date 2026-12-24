# The Hollow King, first look (2026-12-23)

The chapter's boss: two pictures, A "ours, restyled" and B "fresh take", south-east view, still. The owner picks one, then it is animated.
Read: `PICKS.md` (the army's colours), `artist-brief.md` (tool, style images, download route, checks), `art/story/3-hollowfen.md`.
**Who he is:** the murdered king, raised by the necromancers: the heroes' OWN king, once a good one, now a crowned dead thing on the
Throne of Dust. He should read as a KING first and a corpse second: majestic, sad, terrible. In the game: 4,400 health, slow, hits hard,
can't be stunned, half of magic drowns in him, and every ten seconds he tolls fifty Risen out of the ground.
**Today:** `today/hollowking.png` (rebuild bigger with `scripts/today.mjs fig=hollowking`; read `src/render/pix/fig-hollowking.js` for what he holds).
**Size:** the biggest of the army on foot: about 72-80 px tall (the Crypt Warden is 61, heroes 55-62). Canvas 96 x 96 or so.
**Colours:** the army's: BRIGHT purple (he leads: a rotted royal robe or cloak), deep green weed, verdigris / tarnished old gold on the
crown (dull, not the player's bright gold), bone, dark iron, flame teal `#00c6b3` eyes and glow. NEVER royal blue with gold (the player's).
No crosses or religious marks: the crown has plain spikes, no cross on top.
**A**: today's figure, faithfully: his crown, robe, weapon and pose, in the heroes' style. **B**: a fresh take on the same man (you choose
the idea; say it in one line), clearly different in silhouette from A and from the Barrow Wight (a bearded green ghost) and the
Gravecaller (a hooded man with a crook).
Style images: our own finished Risen, Crypt Warden or Gravecaller crop; three or four tries of each (6-7 generations each), keep the best
one, and list what is weak. At most 2 jobs at a time. Save `pass1/king-A.png`, `pass1/king-B.png` (trimmed, transparent, no resize), the
other tries as `pass1/king-try-*.png`, ids and prompts in `ids-king.json`. Check at 4x and 1x with `scripts/side.py` beside the Crypt Warden,
a Risen and a hero. Never touch `src/`, other files, or git. Report ids, cost, weak spots.
