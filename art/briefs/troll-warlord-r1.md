# The Troll Warlord redone with PixelLab, round 1 (2026-12-30)

The owner: "Ok some boss work. I'd like to get some options for the troll boss at lvl 8 in the greenwood" (The Barrowfields, Greenwood 8).
Concepts only, one still each (south-east, the game's side view); nothing in `src/`. Files `art/hordes/greenwood/warlord/`.

**In play** (`trollwarlord`, src/data/enemies.js): leads the last wave with trolls; on foot, so knights can hold him; ground slam (soldiers near
him down 2.2 s, he walks on past), hurls a boulder at a hall (stunned 3.5 s), war-cry calls two trolls every 22 s, mends as he walks, nothing slows him.
The figure in the game is a stand-in from 2026-12-12 (`fig-trollwarlord.js`): the owner's pick then was "b", goblin-forged plate, with
"attention to detail on the horns on his helmet" and "his legs were coming out of his skirt".

**Every option keeps:** plainly the approved big troll's kin (small head sunk between huge shoulders, long arms, pot belly, short legs) but
bigger (body ~110-118 art px; troll 92, Aldric 60) and an individual; legs come out UNDER the kilt; crisp, 3-4 hard tones a surface; bright
dark-fantasy colours; no royal blue and gold, no crosses; the weapon clear of the body; a boulder or slam weapon that explains his moves.

- **A, goblin-forged** (the owner's 2026-12-12 pick, restyled): riveted iron the goblins beat out for him, great horned helm, chained spiked boulder.
- **B, the barrow king:** he broke open the barrows of this very field: a crown of barrow-gold, torc, green bronze, a standing stone lashed to a haft.
- **C, the dragon's champion:** the dragon's war-leader: a dragon-skull helm, a mantle of shed crimson scales, a maul that still glows.
- **D, the boulder-bearer:** an old mossy hill troll with a basket of boulders on his back and a goblin horn-blower riding his shoulder.

Tool: `create_image_pro` 160 x 144 (4 candidates for 15 generations), style = the approved troll and Warchief, outline + detail + shading only.

## What came out (2026-12-30)
Private Artifact "Crownguard: the Troll Warlord, options" (slug c15f6fd7-0461-40ea-a185-868b5640b13b; https://claude.ai/artifact/QsxGTXfADNrTK4wsA4Z5ZU).
Shown: A `A.png` (tries/A1), B `B.png` (B1), C `C.png` (Cr2), D `D.png` (D0, the lead's recommendation); every candidate in `tries/`. 75 generations.
**Awaiting the owner's pick.** Page: `page.py` (header), then `scripts/page-comments.py`, republish with the slug.
- The page's numbers: A2 = A2, A3 = A3, A4 = A0; B2 = B2, B3 = B3, B4 = B0; C2 = Cr3, C3 = Cr0; D2 = D1, D3 = D2, D4 = D3.
- They fill 128-141 px with horns and basket (planned 110-118): asked on the page. A2, A3's ball and some tries' feet touch the canvas edge.
- Soft colour steps (scripts/crisp-measure.py's rule; approved big foes 13-17%): A 28, B 24, C 39, D 23. Sharpen the pick with the crisp recipe before animating.
- `create_image_pro` at 160 x 144 crops a wide figure: use 168 x 168 or more and say "clear empty margin on all four sides". No facing control:
  the front and back views come from the pick later.
