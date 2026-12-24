# Rimewater horde, first pass: the artists' brief (2026-12-21)

Read `art/briefs/pixellab-hordes.md` first (the sharing rule at the top, the owner's answers, the Greenwood's
Lessons). The Greenwood's own brief, `art/hordes/greenwood/artist-brief.md`, is the worked example; this file is your task.

## The job
For each foe you are given, make TWO pictures in PixelLab, each one figure standing still, facing **south-east**
(the heroes' three-quarter side view):
- **A "ours, restyled"**: keep today's silhouette, weapon, gear and colours (the notes below and today's picture in
  `art/hordes/rime/today/<foe>.png`), redrawn in the heroes' look.
- **B "fresh take"**: same name and role, new look: dark fantasy, battle-worn and menacing, bright saturated
  "medieval fair" colours against dark fur, leather and iron, never muddy brown or grimdark. **Never** the crown's
  royal blue with gold (the player's colours). One clear idea per foe; busy concepts read badly.
The Rime Clans' colours (today): sea-teal wool, ochre / mustard trim and shield paint, shaggy white fur, dark iron,
flax and copper beards, frost-blue eyes and ice. B may bring its own bright accents (crimson, saffron, emerald).

## The tool (the lead's pilot on the thrall)
`create_character_pro_flash` (6 generations a try up to 88 px, 7 at 92-96, 8 at 100-128; it draws all 8 views).
- `style_image`: `{"url": "<upload id below>", "usage_description": "Match this hero's pixel art style: outline,
  shading, palette weight and detail. Not its size or costume."}`. It must FIT INSIDE the canvas both ways.
- Description: the creature, face, clothes, weapon "held forward in the near right fist, clearly visible",
  "standing with feet under the hips", then "Dark fantasy with bright saturated colours, one-pixel dark navy
  outline, lit from the upper left." **Never write a pixel height**: the canvas sets the size. Pilot: the thrall
  filled 97% of a 60 canvas (58 px, too tall: taller than Aldric's 55) and 88% of a 52 canvas (46 px). So pick
  canvas ~ target / 0.92, multiple of 4, and remember no rank-and-file man may stand taller than 55. Canvases come
  back square.
- In south-east a shield on the far arm shows edge-on and dark; say "turned toward the viewer so its painted face
  shows" if the paint matters (it did not fully work on the thrall).
- Four-legged: `template_id: "dog"` for the wolf ("standing on all four legs"); `custom` for the ice drake (in flight).

Style image ids (PixelLab uploads, valid to 2026-12-23):
- `upload:5483506e-ce50-452b-bef4-82f71d4422f1` Ysolde's upper body, 44 x 44 (canvases under 64 tall)
- `upload:e95a9785-3ace-4dcf-8901-58bc31f15efb` Ysolde whole, 44 x 61 (canvases 64+ tall; robed / caster foes)
- `upload:daaa8479-d73d-4661-a953-dfcba1c16fc2` Aldric whole, 33 x 60 (armoured foes, canvases 60+ tall)
- `upload:cdbd2c6f-da8a-4f62-be15-1ed3011a3699` Aldric upper body, 33 x 44
- Heavies and beasts drift toward a hero's proportions: if the giant shrinks into a man, use OUR OWN finished pass
  picture as the style image instead (upload it with `get_upload_url` + `curl -F file=@x.png <url>`) and lead the
  prompt with the silhouette ("very broad, wider than tall, small head sunk between huge shoulders").

## Getting the picture
Download the ZIP (backblaze URLs are blocked): `curl -sS -o x.zip "https://api.pixellab.ai/mcp/characters/<id>/download"`,
unzip in your scratchpad, take `*/rotations/south-east.png`. Save it as `art/hordes/rime/pass1/<foe>-A.png` / `-B.png`
(the canvas as it comes). Keep a replaced try as `<foe>-A-try1.png`. Wait with `wait_for_jobs` (it also lists other
sessions' jobs: watch only your own ids), then `get_character` until completed.
Look at each at 1x AND 4x (`convert x.png -background "#82b256" -flatten -filter point -resize 400% y.png`) next to
today's picture and `art/hordes/rime/pass1/thrall-A.png`, and measure (`convert x.png -trim -format "%w x %h" info:`).

## Checks before you keep a picture (retry once if it fails; the second try stands, with a note)
1. Height within ~15% of the target. 2. Faces south-east, face visible. 3. Weapon visible and in a hand.
4. Feet under the hips, on the ground (not the drake). 5. Reads at 1x: silhouette clear. 6. Bright, not muddy; no
crown blue + gold. 7. Matches the heroes' outline and shading (compare with thrall-A).

## Budget and etiquette (the account is shared by four sessions)
- **At most 1 PixelLab job running at a time for you** (the lead's session may have 2 in all; another artist runs
  beside you), starts at least 8 s apart. A "wait longer" / "too many" refusal is not charged: wait and retry.
- Generation budget given in your task. About 100 tool calls. Stay inside the repo and your scratchpad. No git
  commands that change anything.
- Write your ids to `art/hordes/rime/ids-<you>.json`: `{ "<foe>-A": { "character_id": "...", "canvas": [w,h],
  "height": 41, "cost": 6, "prompt": "...", "note": "..." }, ... }`.
- Report: per foe, the files, heights, generations spent, and any weak spot in plain words ("the axe is hidden",
  "too dark"), never a shrugged "looks ok".

## The foes (today's height in art px; heroes 55-62, thrall-A is the pilot)
- **huscarl** (the clans' heavy): 51 today, give ~56 (bigger than a thrall). Ring mail to the knee under a white fur
  mantle, horned spangenhelm with nasal and a mail curtain, copper forked beard, a GREAT round shield quartered ochre
  and sea-teal hauled up to the chin on the far arm, a long Dane axe in the near fist. Canvas ~64. Aldric whole.
- **rimeseer** (Rime Seer, frost singer, tower-freezer): 54. A tall thin woman in a long smoke-grey robe hemmed in
  white fur, a deep fur-rimmed hood crowned with bone antlers, pale braids, frost-blue eyes, a rune on the chin, bone
  rune-stones at the belt, a staff of frozen whalebone crowned with ice held in the near fist. Canvas ~64. Ysolde whole.
- **berserker**: 57 with antlers. Bare-chested, woad-striped (blue paint stripes on the skin: allowed, not the crown's
  blue-and-gold), a bear-skull helm crowned with antlers, a huge shaggy brown bear mantle with the forepaws hanging,
  a wild forked red beard, a long-hafted axe in EACH fist. Broad, hunched. Canvas ~64. (Today also a raging sheet:
  flushed skin, white-hot eyes; not needed in this pass.)
- **skald** (war-poet): 48. A sea-teal cloak with an ochre border, a great fur collar, a long forked beard hung with
  brass rings, an ochre woven brow band with a tall black raven plume, a frame drum (pale hide painted with a teal
  raven) on the far arm and a bone-knobbed beater in the near fist, a bone war-horn at the back hip. Canvas ~56.
- **rimerider** (Wolf-Rider): 55 with the horns, ~68 long. A great white frost wolf (snow coat, slate-blue ruff and
  saddle, ice-blue eyes, a teal saddle cloth trimmed in ochre) with a thrall-like raider astride (horned helm, white
  fur mantle, flax beard, round shield slung on his back, a Dane axe). The rider at a man's size. Canvas ~80, custom
  (or dog). **Also the loose wolf** (`rimewolf-A` / `-B`): the SAME wolf with no rider, made from the rider picture's
  look (dog template, "standing on all four legs"); ~30 tall today.
- **frostgiant**: 64 today, very broad (~90 wide with the club). Blue-grey skin, a shaggy frost-white mane and long
  forked beard, a heavy brow over cold pale eyes, a dingy white fur mantle with rime, hide kilt hemmed in fur, iron
  wrist cuffs, big bare feet bound in fur, dragging the ice-crusted jawbone of a whale as a club in the near fist.
  Canvas ~80-96. Must stay a GIANT: wider than tall, small head between huge shoulders.
- **icedrake** (Ice Drake, flies): ~77 across the wings today, body small. Pale blue scales, white belly, icicle crest
  and spines, a long tail ending in a blade of ice, finger-boned wings of deeper glacier blue, cold white eyes. IN
  FLIGHT, wings spread, no ground. Canvas ~80-96, `template_id: "custom"`.
