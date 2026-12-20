# Greenwood horde, first pass: the artists' brief (2026-12-20)

Read `art/briefs/pixellab-hordes.md` first (the owner's answers and the direction). This file is your task.

## The job
For each foe you are given, make TWO pictures in PixelLab, each one figure standing still, facing
**south-east** (the heroes' three-quarter side view):
- **A "ours, restyled"**: keep today's silhouette, weapon, gear and colours (the notes below), redrawn in the heroes' look.
- **B "fresh take"**: same name and role, new look, within the direction: dark fantasy, battle-worn and menacing,
  but bright saturated "medieval fair" colours (crimson, saffron, emerald, violet against dark leather and iron),
  never muddy brown or grimdark. **Never** the crown's royal blue with gold (the player's colours).
The Greenwood horde's colours: green skins, leather browns, crude iron (B may add bright cloth accents).

## The tool that works (the lead's pilot on the goblin)
`create_character_pro_flash` (6 generations a try up to 88 px, 7 at 92-96, 8 at 100-128; it draws all 8 views).
Settings that worked:
- `style_image`: `{"url": "<upload id below>", "usage_description": "Match this hero's pixel art style: outline,
  shading, palette weight and detail. Not its size or costume."}`. It must FIT INSIDE the canvas both ways.
- Description: the creature, its face, clothes, weapon "held forward in the near right fist, clearly visible"
  (else the weapon hides behind the body in the south-east view), "standing with feet under the hips", then
  "Dark fantasy with bright saturated colours, one-pixel dark navy outline, lit from the upper left."
  Do NOT write a pixel height in the description: **the canvas sets the size.** The figure fills about 80-85% of the
  canvas height (48 x 48 gave a 41 px goblin). Pick canvas height ~ target / 0.82, multiple of 4, width to fit.
- Four-legged beasts: `template_id: "dog"` for the wolf (say "standing on all four legs"); `custom` for the boar, the bat.
- `create_image_pro_from_style` was tried and REJECTED: it ignores size (fills the canvas) and comes out darker.

Style image ids (PixelLab uploads, valid to 2026-12-23):
- `upload:5483506e-ce50-452b-bef4-82f71d4422f1` Ysolde's upper body, 44 x 44 (for canvases under 64 tall)
- `upload:e95a9785-3ace-4dcf-8901-58bc31f15efb` Ysolde whole, 44 x 61 (canvases 64+ tall)
- `upload:daaa8479-d73d-4661-a953-dfcba1c16fc2` Aldric whole, 33 x 60 (armoured foes, canvases 64+ tall)
- `upload:cdbd2c6f-da8a-4f62-be15-1ed3011a3699` Aldric upper body, 33 x 44

## Getting the picture
`get_character` URLs on backblaze are BLOCKED here. Download the ZIP instead:
`curl -sS -o x.zip "https://api.pixellab.ai/mcp/characters/<id>/download"`, unzip, take
`<state>/rotations/south-east.png`. Save it as `art/hordes/greenwood/pass1/<foe>-A.png` / `-B.png` (the PixelLab
canvas as it comes, not trimmed). Keep a try you replace as `<foe>-A-try1.png` so the lead can compare.
Look at each at 4x (ImageMagick 6: `convert x.png -background "#82b256" -flatten -filter point -resize 400% y.png`)
next to `art/hordes/greenwood/pass1/goblin-A.png` and a hero, and measure its height
(`convert x.png -trim -format "%w x %h" info:`).

## Checks before you keep a picture (retry once if it fails; the second try stands, with a note)
1. Height within ~15% of the target below. 2. Faces south-east, face visible. 3. Weapon visible and in a hand.
4. Feet under the hips, both feet on the ground. 5. Reads at 1x: silhouette clear, not a blob. 6. Colours bright,
not muddy; no crown blue + gold. 7. Matches the heroes' outline and shading.

## Budget and etiquette
- At most **110 generations** for your foes, at most 3 PixelLab jobs running at once, starts at least 8 s apart.
  A "wait longer" refusal is not charged: wait and retry. `wait_for_jobs` instead of sleeping.
- About 150 tool calls. Stay inside the repo and your scratchpad. No git commands that change anything.
- Write your ids to `art/hordes/greenwood/ids-<you>.json`: `{ "<foe>-A": { "character_id": "...", "canvas": [w,h],
  "height": 41, "cost": 6, "prompt": "..." }, ... }`.
- Report: per foe, the two files, heights, generations spent, and any weak spot in plain words ("the axe is hidden",
  "too dark"), never a shrugged "looks ok".

## The foes (today's height in art px; heroes are 55-62)
- **wolf** (Dire Wolf): today ~66 long, 31 tall at the ears. Lean, long-legged, deep chest, tucked waist, grey fur
  with paler belly and muzzle, darker hackled ruff, bushy dark-tipped tail, yellow eyes, teeth showing. Four legs.
- **orc**: 51 tall to the topknot, VERY wide: heavy shoulders, short legs, head sunk in a fur collar, tusks from an
  underbite, yellow eyes under one slab of brow, dark topknot, hide kilt, a strap, a great bearded axe. The owner
  APPROVED today's orc: A must keep what reads (bulk, tusks, topknot, axe).
- **armored** (Ironclad): 51 tall. The orc's build boxed in crude riveted plate: low pot helm with two eye slots and
  yellow eyes, tusks over the rim, big lapped spiked pauldrons, riveted breastplate, tassets over a red rag, greaves;
  a daubed iron kite shield on the far arm, a heavy falchion in the near fist. Green skin shows at jaw, arms, thighs.
- **troll**: 65-70 tall, the heaviest. Small head sunk between huge sloping shoulders, a back hump, long arms with
  knuckles near the ground, pale pot belly, short bowed legs, big flat feet, mossy grey-green skin, hide rags, lank
  dark hair, drooping ear, small yellow eyes, big nose, two blunt tusks, a bone necklace, a tree-limb club.
- **boarrider** (Boar Rider): ~53 tall, ~70 long. An angry boar (heavy wedge, huge low head, small red eyes, yellowed
  tusks, black-brown bristle crest, short legs, cloven hooves) with a goblin lancer astride (leather cap, knees
  gripping, a long lance under the near arm). The rider at a goblin's size.
- **shaman** (Goblin Shaman): 45 tall with the staff. A goblin's body in a red-brown robe to the shins, gold hem and
  collar, hunched over a tall gnarled staff whose claw holds a teal-green orb; gold circlet with three feathers
  (blue, gold, red), long ears, red eyes, snaggle grin, tooth-and-bead necklace.
- **necro** (Necromancer): 59 tall. Tall, gaunt, stooped, a deep cowl of near-black violet, tattered cape and hem,
  grave-pale face with witch-lit eyes in the hood's shadow, long bony hands, a tall staff whose bone prongs hold a
  violet shard. The owner APPROVED today's necromancer: A keeps it.
- **bat** (Fell Bat): flies. ~32 across the spread wings, 28 tall, body 8-9 px, IN FLIGHT (wings spread, feet off the
  ground). Big ears, red eyes, fangs under a snub pink nose. A canvas of 40-48 square.
- **hobgoblin** (Hobgoblin Warchief): 72 tall to the totem's top (~60 to the horns). Broad and upright, a commander:
  yellow-green skin, horned iron helm rimmed in gold, long ears, red eyes, jutting jaw with fangs, fur mantle over a
  hide cuirass, gold medallion, red sash, hide-strip kilt, trophy skull at the belt; in the FAR fist a tall totem
  banner (pole, crossbar, horned skull on top, feathers, a red cloth strip) standing higher than his horns; a war
  horn at his belt.
- **rafter** (Raft Goblin): 35 tall. The bare-headed goblin (knobbly bald skull, a scrap of dark hair, long ears, red
  eyes, snaggle fang), patched brown jerkin, bandy bare legs, a long ash spear held in TWO hands, slanted up and
  forward. Today the engine paints the water and he has no raft: A shows him like that; B may stand him on a small
  lashed-log raft, poling with the spear (say so in your report).
