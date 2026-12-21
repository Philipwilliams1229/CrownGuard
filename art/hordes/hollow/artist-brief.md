# Hollowfen horde, first pass: the artists' brief (2026-12-21)

Read `art/briefs/pixellab-hordes.md` first (the sharing rule at the top, the owner's answers, the Greenwood's Lessons).
`art/hordes/greenwood/artist-brief.md` is the Greenwood's version of this file: its tool notes hold. This file is your task.

## The job
For each foe you are given, make TWO pictures in PixelLab, each one figure standing still (a flier hovering), facing
**south-east** (the heroes' three-quarter side view):
- **A "ours, restyled"**: keep today's silhouette, weapon, gear and colours (notes below), redrawn in the heroes' look.
- **B "fresh take"**: same name and role in play, a new look within the direction: dark fantasy, menacing, battle-worn,
  but bright saturated colours, never muddy brown or grimdark. **Never** royal blue with gold (the player's colours).
The Hollow Court's colours (style guide): bone `#e0d8c4`, rotten purple-black and drowned green-grey cloth,
verdigris bronze, witch-fire teal `#7ce0b8`. B may push brighter accents (violet, crimson, sickly green, teal fire).
**No crosses or religious marks** on anything (today's crypt lid and amalgam carry one: drop it; carve a skull or
runes instead).

## The tool (the lead's pilot on the Risen)
`create_character_pro_flash` (6 generations a try up to 88 px, 7 at 92-96, 8 at 100-128; it draws all 8 views).
- `style_image`: `{"url": "<upload id>", "usage_description": "Match this hero's pixel art style: outline, shading,
  palette weight and detail. Not its size or costume."}`. It must FIT INSIDE the canvas both ways.
- Description: the creature, face, clothes, weapon "held forward in the near right fist, clearly visible", "standing
  with feet under the hips", ending "Dark fantasy with bright saturated colours, one-pixel dark navy outline, lit
  from the upper left." No pixel height in the prompt: **the canvas sets the size** (figure ~80-90% of canvas height).
- Four legs (the ghoul): `template_id: "dog"` ("on all fours, long arms as forelegs") or `custom`. Fliers (wraith,
  wight) and the heap (amalgam): `template_id: "custom"`.
- One clear idea per B; the silhouette first in the prompt.

Style images (PixelLab uploads, valid to 2026-12-23):
- `upload:5483506e-ce50-452b-bef4-82f71d4422f1` Ysolde upper body, 44 x 44 (canvases under 64)
- `upload:e95a9785-3ace-4dcf-8901-58bc31f15efb` Ysolde whole, 44 x 61 (canvases 64+ tall)
- `upload:daaa8479-d73d-4661-a953-dfcba1c16fc2` Aldric whole, 33 x 60 (armoured foes, 64+)
- `upload:6e3d4463-1b09-4fd6-99f7-6646781361a5` our own finished Risen (skeleton-A), 21 x 40: the style picture for bony kin (Barrow Archer) and to keep the dead looking like the dead (heroes pull foes toward their proportions).

## Getting the picture
Backblaze URLs are BLOCKED here. `curl -sS -o x.zip "https://api.pixellab.ai/mcp/characters/<id>/download"`, unzip
into your scratchpad, take `<state>/rotations/south-east.png`, save it as `art/hordes/hollow/pass1/<foe>-A.png` /
`-B.png` (canvas as it comes). A replaced try stays as `<foe>-A-try1.png`. Look at 4x beside
`art/hordes/hollow/pass1/skeleton-A.png`, today's figure (`art/hordes/hollow/today/<foe>.png`) and a hero
(`art/heroes/aldric-pixellab/frames/idle/frame_000.png`); measure height (`convert x.png -trim -format "%w x %h" info:`).
Sheet helper: `python3 art/hordes/hollow/scripts/side.py out.png a.png b.png ...` (4x on grass, feet aligned).

## Checks before you keep a picture (retry once if it fails; the second try stands, with a note)
1. Height within ~15% of the target. 2. Faces south-east, face visible. 3. Weapon visible and in a hand.
4. Feet under the hips, on the ground (fliers: clearly hovering). 5. Reads at 1x. 6. Bright, not muddy; no blue+gold,
no crosses. 7. Matches the heroes' outline and shading. Look at the picture YOURSELF at 1x and 4x before keeping it.

## Budget and etiquette (the account is shared by four sessions)
- **At most 1 PixelLab job running at a time for you** (the other artist has the other slot), starts at least 8 s
  apart. "Too many" / "wait longer" refusals are not charged: `wait_for_jobs`, then retry. Your generation budget is
  in your task. About 100 tool calls. Stay inside the repo and your scratchpad. No git commands that change anything.
- Write your ids to `art/hordes/hollow/ids-<you>.json`: `{ "<foe>-A": { "character_id": "...", "canvas": [w,h],
  "height": 41, "cost": 6, "prompt": "..." }, ... }`.
- Report: per foe, the two files, heights, generations spent, and every weak spot in plain words.
