# The Archer hall redrawn with PixelLab (concepts)

2026-12-21, owner: "Start the Archer hall concept round with PixelLab", then "give me new archers as well up top.
Look to wrens buddies for some inspo, but I do want them different" (Wren's followers are still the hand-drawn
rig figures, never redone in PixelLab: "just go for something that's inspired in their style but unique").

## Round 1 (level 3 only)
- Style sheet `round1/style.png`: the Iron siege ram (pass4/ram-f1) over Aldric, Wren and Hale idle frame 0.
- Towers, 152x200, `create_image_pro_flash` / `edit_image_pro_flash` (6 generations each):
  - A `r1_A.png`: today's level-3 tower (`today3.png`, rendered crew-less by `render.mjs`, a copy of
    scripts/hall-render.mjs with `bg=key`) restyled with `method: reference`. Same shape; a small change.
  - B `r1_B.png`: a fresh round fieldstone tower with a timber gallery. About 1.3x today's size.
  - C `r1_C.png`: a square stone keep with a timber hoarding and crenellated deck. About 1.3x, taller.
- Archers: `create_image_pro_from_style` at 64 px with Wren and Hale as style (16 candidates for 10):
  `round1/red/` garrison bowmen (kettle hat, quartered red / cream gambeson), `round1/green/` woodland
  bowmen (broad-brimmed feathered hat, green tunic, leather shoulder cape). Hero-sized (~59 px).
- Crew size: REST `POST https://api.pixellab.ai/v2/resize` (1 generation, synchronous; body: description,
  reference_image {type: base64, base64, format: png}, reference_image_size, target_size) redrew six of them
  64 -> 52 canvas, ~48 px tall, clean (`round1/small/`). Today's crew stand ~47.
- `combo_<tower>_<red|green>.png`: three archers composited on each deck, the deck's front rail laid back
  over their feet (hand-placed deck lines in page.py's sibling script, not the engine's archerLayout).
- Page: private Artifact "Crownguard Archer Hall Concepts (PixelLab)" (slug 12403847-deb0-42b5-a136-216b2ea69a37).
  About 50 generations; ~250 left in the cycle (resets 2027-01-15).

## The pick (2026-12-21): B with the green archers
Owner: "I like b with the green archers for sure", and asked whether the base was too wide. It was: B was drawn ~1.3x
too big all over (base 85 art px against today's 66, the deck ~126 up against ~98 in the 152x200 canvas). `/v2/resize`
152x200 -> 116x152 (1 generation) gives `round1/r2_B1.png`: base 66, deck height within ~2 px of today's. It reads
stockier than today's (flared foot, chunky gallery); a slimmer redraw is the next option if the owner wants it.
`round1/r2_B1_green.png` = it with green archers 0, 3, 12 (crew size). Shown at the top of the same page. **Approved by the owner** ("b with the small base is good"): grow the other eight forms from `round1/r2_B1.png` (edit / inpaint), no slimmer redraw.

## Before anything goes in the game
THE CREW DECIDES THE BUILDING: engine/towers.js archerLayout() sets the walk height and the archers' feet,
and every arrow starts there. A pick must be redrawn to today's size or the layout moved (and every shot
point re-measured); then the other eight forms grown from it (edit / inpaint, not from scratch), the
footprint re-measured (scripts/hall-footprints.mjs), night lights marked, normal maps for the sun, and the
archers animated (shoot clip timed to the attack clock).
