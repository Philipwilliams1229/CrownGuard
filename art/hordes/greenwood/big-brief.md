# Greenwood: the BIG foes redrawn bigger (2026-12-23)

The owner: "I like that some enemies are big. Like the trolls and stuff. They look weird being as small as they are rn.
Its actually cool that they are bigger than the heroes." Read `art/briefs/pixellab-hordes.md` "BIG foes are BIG" (the
size ladder and rules), its "Lessons", `art/hordes/greenwood/artist-brief.md` (PixelLab settings that worked, the ZIP
download route) and `art/hordes/greenwood/anim-brief.md` (how the clips were made, the checks, the file layout).

## The job
Redraw each foe at a BIGGER size from its APPROVED design (same design, same colours, a one-pixel dark navy line, the
heroes' look), then animate it like the first time. Never enlarge the existing picture (no scaling: fat pixels and a
2-px line look wrong beside the heroes). Heights are the BODY, top of the head to the soles, side view, a raised weapon
not counted; front and back views within 5% of the side.

| Foe | Approved picture (south-east, as the owner picked it) | Today | Target |
|---|---|---|---|
| troll | `pass1/troll-A.png` (char b60bed97, its frames in `frames/troll/`) | 60 | **92-98**, a giant by BUILD: small head sunk between huge sloping shoulders, back hump, long arms with knuckles near the knees, pot belly, short bowed legs, big flat feet, the tree-limb club |
| orc | `pass1/orc-A.png` (char cb1fcf18, `frames/orc/`) | 58 | **66-72** and clearly WIDER than a hero (heavy shoulders, short legs, head sunk in the fur collar, the great bearded axe) |
| armored (Ironclad) | `pass1/armored-A.png` (char 1650ba08, `frames/armored/`) | 58 | **66-72** and wider than a hero (the orc's build in riveted plate, pot helm with eye slots, spiked pauldrons, kite shield on the far arm, falchion in the near fist) |

The heroes are ~62 art px tall (`art/heroes/ysolde-pixellab/frames/idle/frame_000.png`). Measure with
`convert x.png -trim -format "%w x %h" info:`.

## How (suggested; you are the artist)
1. The design: `create_character_pro_flash` on a canvas that gives the target (a figure fills ~80-85% of the canvas
   height: troll ~116-120 tall, orc / Ironclad ~84), `template_id: "mannequin"`, `style_image` = the APPROVED picture
   itself uploaded with `get_upload_url` (usage: "This is the exact character to draw: same design, colours, weapon and
   proportions; drawn bigger on this canvas"), and a description written from the approved picture (look at it at 4x
   first and describe what is THERE: colours, gear, the weapon held forward in the near right fist, feet under the hips,
   "Dark fantasy with bright saturated colours, one-pixel dark navy outline, lit from the upper left"). If the design
   drifts, try once more; `edit_image_pro_flash` in reference mode is another road. The approved picks are not reopened:
   the closer to the approved picture, the better.
2. The clips, as the first time: **walk** 8 frames in south-east, south AND north in ONE call (`animate_character`,
   `mode: "skeleton-v3"`, `move {"name": "walk", "energy": 0.8}` (heavier, slower steps), `action_description`); an
   **attack** 10 frames, south-east only (the first time: troll `bash`/`chop` overhead with the club, orc `chop` with the
   axe, Ironclad `slash`/`stab` with the falchion, shield kept on the far arm). Look at the first time's clips in
   `frames/<foe>/` and match their action.
3. Eyes: the bone (raised) look finds the eyes from their pixels. Keep the eyes visible as small bright pixels (amber /
   yellow / red) in the side AND the front view; say in your report what colour and how many pixels they are.

## Files (write only these)
- `art/hordes/greenwood/frames/<foe>-big/walk/<direction>/frame_NNN.png`, `.../attack/south-east/frame_NNN.png`
  (PixelLab's canvas and names as they come), and `art/hordes/greenwood/frames/<foe>-big/manifest.json` in the same
  shape as `frames/<foe>/manifest.json` (character_id, clips with dirs, ms (keep the old ms), group, hit = the blow's
  frame index), plus `pass1/<foe>-big.png` (the new south-east still).
- Your ids and costs to `art/hordes/greenwood/ids-big-<you>.json`. Scratch work in your own scratchpad folder.
- Never touch `src/`, other foes' files, or git.

## Checks before you report (re-roll a clip once if it fails; the second stands, with a note)
Height in range (side, and front / back within 5%); same design and colours as the approved picture; weapon in the same
hand every frame; feet under the hips, no bow-legged straddle front / back; the walk loops; the attack has a wind-up, a
blow and a recovery; nothing floats or tears loose. Make a strip (`python3 art/hordes/greenwood/scripts/strip.py <out.png>
3 <dir> ...`) and LOOK at it at 3x AND 1x, beside the approved picture and Ysolde.

## Budget and etiquette
At most 2 PixelLab jobs running for you at once (several sessions share the account), starts 8 s apart, `wait_for_jobs`
instead of sleeping. At most ~150 generations each foe. About 150 tool calls. Stay inside the repo and your scratchpad.
Report: per foe the files, heights (side / front / back), generations spent, the blow frame, the eyes, and every weak spot
in plain words ("the club vanishes in frame 6"), or NOT CHECKED, never a shrugged "looks ok".
