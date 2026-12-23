# All the towers and their crews, PixelLab round 1 (concepts, 2026-12-23)

Owner: "I bought the higher tier. We got 10000 now on Pixellab. Go ahead and give me all the towers and all the operators.
one in our style updated, one fresh take each. then present them to me here". Level 3 only. Private Artifact "Crownguard
Towers and Crews (PixelLab)" (https://claude.ai/artifact/6BJuK8vRhD8mnasAPVPzoe, slug 29ee29d8-ccff-4c01-9e01-3fc1aa5c60c5):
Today | A (ours, updated) | B (fresh take), pick buttons and a copy-my-picks list. **Picked (2026-12-23): see PICKS below.**
The Archer hall was already picked (`../archer-pixellab/round1/r2_B1_green.png`) and left alone.

## PICKS (owner, 2026-12-23; `picks.png` shows them together)
| Tower | Pick | Crew | Pick |
|---|---|---|---|
| Archer hall | earlier pick | green archers | earlier pick |
| Knight Garrison | A | garrison knight | B |
| Wizard Spire | A | mage | A |
| Bladewheel | A | engineer | B |
| Catapult | B | engineer | B |
| Warden Mage | B | frost mage | B |
| Trapsmith | B | trap maker | B |
| Gold Works | A | mint clerk A, alchemist | B |
| River Watch | B | watchman B, skiff crew | A |
| Falconry | B | falconer | A |
| Assassin's Covert | A | assassin | B |
| Powder Works | A | bombardier B, musketeer | B |
| Sunforge | A | nobody | |
| King's Band | B | drummer, bass drummer, fifer, band leader | A |

The exact files are tables T and M in `tools/picks.py`; crew places there too (the band spread out: bass drummer on the steps).
Weak spots left in the picks: Bladewheel A changes little from today; the frost mage's pale robes on pale ice.

## What is here
- `lineA.png` / `lineB.png`: every tower as A / as B with its crew, the heroes and the Greenwood horde.
- `tries/<name>/<i>.png`: every candidate. `tA_` / `tB_` tower A / B, `mA_` / `mB_` man A / B, `r_` = a redo.
- `resized/`: picks redrawn at today's footprint by `/v2/resize`. `today/`: today's halls (`_0` no crew, `_1` crew) and `today/crew/`.
- **Which candidate is shown** is the tables TA / TB / MA / MB in `tools/compose.py`, with each crew's place on its tower (by hand).
- `tools/`: `px.py` (a small client for our own PixelLab MCP server), `run.py <jobs.json>` (submits, waits, downloads; `LIM=` jobs
  at once, `ST=` state file), `full.py` (every prompt), `redo*.py`, `rs.py` (resize), `page.py`. Paths point at the session scratchpad.

## The recipe that worked (first try, nearly everywhere)
- `create_image_pro`, not the flash tools: 4 candidates of a tower (sides up to 128) or 16 of a man (48x64) for 10 generations.
- `style_image_url` with `style_copy` outline + detail + shading only (not the palette): towers = the approved archer tower beside
  the Iron ram; men = three of the approved green archers AT CREW SIZE, so men come out ~48-50 px tall with real faces, no resize.
- A: today's picture as a labelled `reference_images` entry ("the building to redraw: keep its shape, parts and colours").
  For men with blank faces today (clerk, watchman, drummer, fifer, major) the reference copied the blank face: leave it out, words only.
- The canvas sets the size: today's bounds + ~8%. It fills the canvas, so big shapes get cut at the edge: redo from the chosen
  candidate on a canvas ~25% bigger ("complete the cut parts, clear margin"), then `/v2/resize` to today's width. A resize can drop
  a small part (the catapult's flag): try another candidate.
- Avoided on purpose: today's bishop's mitre on the frost mage; crosses; a soot-black face on the bombardier.

## Weak spots told to the owner
Wizard B's deck ~18 px higher than today's; Gold Works B two thirds the height; Bladewheel A and Catapult A are small changes;
Covert B and its white-masked blade could read as Hollowfen; Band B crowded; skiff B's people small; Falconry A's perches thin.
Nobody mans the Sunforge.

## After the picks
THE CREW DECIDES THE BUILDING (../archer-pixellab/README.md, "Before anything goes in the game"): match deck heights to today's crew
spots, grow each hall's other forms from its pick, turn and animate the crews, then wire behind a switch.
Spent: about 900 generations. Another session was using PixelLab at the same time (8,388 of 10,000 left, resets 2027-01-23).
