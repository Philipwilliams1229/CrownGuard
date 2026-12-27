# Iron Marches horde, first pass: the artists' brief (2026-12-21)

Read `art/briefs/pixellab-hordes.md` first (the owner's answers, the direction, and the Greenwood's "Lessons" at the
end: they hold every trap that cost a round). The worked example is `art/hordes/greenwood/` (`artist-brief.md`, `pass1/`).
This file is your task. The lead's pilot (the levy) is in `pass1/levy-A.png` / `levy-B.png`: look at both first.

## The job
For each foe you are given, TWO pictures, each one figure standing still, facing **south-east** (three-quarter side view):
- **A "ours, restyled"**: keep today's silhouette, weapon, gear and colours (notes below; today's figure is
  `art/hordes/iron/today/<foe>.png`, look at it at 4x first), redrawn in the heroes' PixelLab look.
- **B "fresh take"**: same name and role, a new look within the direction: dark fantasy, battle-worn and menacing,
  but bright saturated "medieval fair" colours (crimson, saffron, emerald, violet against dark leather and steel),
  never muddy brown. **Never** royal blue with gold (the player's colours). **No crosses or religious symbols** anywhere
  (the owner rejects them: use the Iron Kingdom's grey TOWER as the emblem instead).
The Iron Kingdom's colours: oxblood red, dark steel / iron, brass edging, cream / tan cloth, the grey tower emblem.
It flies NO blue flags. (Today's plate is "blued steel": draw it as dark grey steel, not blue.)

## The tool (the lead's pilot, worked first try)
`create_character_pro_flash` (6 generations a try up to 88 px canvas, 7 at 92-96, 8 at 100-128; it draws all 8 views).
- `style_image`: `{"url": "<id below>", "usage_description": "Match this hero's pixel art style: outline, shading,
  palette weight and detail. Not its size or costume."}`. It must FIT INSIDE the canvas both ways.
- Description: the figure, its face, clothes, weapon "held forward in the near right fist, clearly visible", "standing
  with feet under the hips, facing south-east", then "Dark fantasy with bright saturated colours, one-pixel dark navy
  outline, lit from the upper left. No blue, no gold." (The pilot's full prompt is in `ids-lead.json`.)
  Do NOT write a pixel height: **the canvas sets the size** (canvases come back square).
- Mounts: `template_id: "horse"` exists for the cavalier (try it; say "standing on all four legs"); the gryphon is
  `custom` (or horse, your call: report which). Machines: see the ram notes.

Style image ids (PixelLab uploads):
- `upload:daaa8479-d73d-4661-a953-dfcba1c16fc2` Aldric whole, 33 x 60 (canvases 64+; valid to 2026-12-23)
- `upload:cdbd2c6f-da8a-4f62-be15-1ed3011a3699` Aldric upper body, 33 x 44 (canvases under 64)
- `upload:804eb150-d80d-49e0-aab8-7677728f34da` our levy-A, 28 x 67 (canvases 68+; use it for A pictures of foot
  soldiers so the Iron army reads as one army; valid to 2026-12-24)
- `upload:e95a9785-3ace-4dcf-8901-58bc31f15efb` Ysolde whole, 44 x 61 (casters; canvases 64+)

## Getting the picture
`bash art/hordes/iron/scripts/get.sh <character_id> <foe>-A` downloads the ZIP (the backblaze URLs are blocked here),
saves `pass1/<foe>-A.png` and prints the figure's size. Wait for the job first (`get_character` until completed).
Keep a try you replace as `<foe>-A-try1.png`. Compare with
`python3 art/hordes/iron/scripts/side.py <scratch>.png 5 art/hordes/iron/today/<foe>.png art/hordes/iron/pass1/<foe>-A.png art/hordes/iron/pass1/<foe>-B.png art/hordes/iron/pass1/levy-A.png`
and Read the PNG. Look at 1x too (zoom 1).

## Checks before you keep a picture (retry once if it fails; the second try stands, with a note)
1. Height within ~15% of the target. 2. Faces south-east, face visible (or the visor, for a closed helm). 3. Weapon
visible and in a hand. 4. Feet under the hips, both on the ground. 5. Reads at 1x. 6. Bright, not muddy; no blue + gold;
no crosses. 7. Matches the heroes' outline and shading, and sits beside levy-A as the same army.

## Budget and etiquette
- The generation budget in your task. At most 3 PixelLab jobs running at once, starts at least 8 s apart. A "wait
  longer" refusal is not charged: wait and retry. `wait_for_jobs` instead of sleeping long.
- About 120 tool calls. Stay inside the repo and your scratchpad. No git commands that change anything.
- Write your ids to `art/hordes/iron/ids-<you>.json` like `ids-lead.json` (character_id, canvas, height, cost, style, prompt).
- Report: per foe, the two files, heights, generations spent, and every weak spot in plain words, never "looks ok".

## The foes (today's height in art px, feet to top; heroes are 55-62, the levy-A pilot body ~52 + spear)
- **crossbow** (Crossbowman), 48: oxblood hood under an iron kettle hat, quilted gambeson with a dagged skirt, wrist
  guards, belt pouch, a bolt box on the back hip, and the HEAVY steel-pronged arbalest with a stirrup ring held at the
  ready, nose up (the stand-out shape). Rank and file: a little shorter than the hero. Canvas ~56-64.
- **sergeant** (Knight-Sergeant), 55, a head taller than the levy: dark steel plate over padding, a brass-edged gorget,
  a big layered pauldron riveted on the sword arm (the stand-out shape), a barbute with a T-cut face, a dagged oxblood
  surcoat with a brass hem line, a heater shield bossed with the grey tower, a longsword carried low. Canvas 64-68.
- **chaplain** (Battle Chaplain), 47: a cream alb to the ankle under an oxblood chasuble with brass trim (NO cross:
  a brass tower or plain bands), mail sleeves, grey-bearded face under a tall iron-banded mitre over a mail coif (the
  stand-out shape), a black-iron flanged mace in the near fist, and on a chain from the far fist a little brass
  reliquary house with lit windows. He is a HEALER. Canvas ~56-64.
- **magister** (Aegis Magister), 78 with the staff (~55 body): a court battle-mage, black-iron robe to the ankles lined
  in oxblood, steel gorget and pauldron edged in brass, a tall oxblood hood with its peak swept back over a stern bearded
  face, a tall staff crowned with a pale-blue crystal in an iron CAGE under a brass cap. (The pale-blue crystal is his
  ward magic: allowed, it is not the crown's blue + gold livery.) Canvas 80.
- **cavalier** (mounted knight), ~58 tall, ~94 long with the lance: a big heavy destrier (deep barrel, arched neck, steel
  chanfron and neck lames, feathered white stockings on black legs, dark mane and tail), an oxblood caparison dagged at
  the hem, brass-edged, the grey tower on the flank; on it a knight in dark steel plate, oxblood surcoat, sallet with an
  oxblood crest, small heater shield on the far arm, a banded lance couched under the near arm with a pennon. Rider at
  a soldier's size (owner: "keep those riders down to the same size as the normal troops"). Canvas 96 (try 88 too).
- **unhorsed** (Unhorsed Knight), 53: the cavalier's knight on foot, from YOUR cavalier picture's knight: dark steel
  from sallet to sabaton, oxblood surcoat with dagged brass hem, a short torn riding cape, small dented heater shield
  on the far arm, an arming sword. Scuffed, dazed-grim. Canvas 64. Do it AFTER the cavalier so it matches.
- **gryphon** (Gryphon Knight), 64 tall with raised wings and lance, ~77 long: **A keeps the owner-approved look in
  full** (`notes/figures.md` "The gryphon's wings"): a golden-eagle head with a flat crown, gold-orange eye under a steel brow
  plate, hooked horn beak with yellow cere; steel crinet down the neck and steel peytral over a feathered brown breast;
  a tawny lion barrel and haunch, hind legs hanging with bent knees ending in dark HOOVES; eagle forelegs reaching
  forward-down with golden talons; a lion tail with a dark tuft; layered feathered eagle wings raised (pale leading
  edge, mid-brown coverts with a pale wing-bar, dark flight feathers), the near wing IN FRONT of the knight. Oxblood
  saddle cloth with the grey tower; the same Iron knight as the cavalier (sallet with oxblood crest, oxblood surcoat),
  lance carried raised. IN FLIGHT (feet off the ground). Rider at a soldier's size. Canvas 88.
- **unseated** (Unseated Knight), 54: the gryphon's knight on foot, from YOUR gryphon picture's knight: as the
  unhorsed knight but a darker cape and one tawny gryphon feather caught in the sallet. Canvas 64.
- **ram** (Siege Ram), ~200 long x ~105 tall: see the ram artist's task.
