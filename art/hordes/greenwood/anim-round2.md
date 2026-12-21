# Greenwood horde, animations round 2: the owner's notes (2026-12-21)

Read `anim-brief.md` first (tools, file layout, manifest, checks); this adds the owner's notes. Same rules: never touch
`src/`, git, or another artist's foe. At most 3 PixelLab jobs running for you (four artists share 10). Keep the old
clip: move it to `frames/<foe>/old-r1/<clip>/` before writing the new one, and keep the manifest's other clips.

## The owner's words, by foe
- **Goblin Raider** (new to animate): hooded = `goblin-A` (character 281de2ff-ce64-415c-9e7c-80227243e44c) -> foe
  folder `goblin`; bare-headed = round 2 "new 1" (character cc5d7f0e-f8f7-405c-a4eb-11ee662c5d7e) -> folder
  `goblin-bare`. Each: walk (SE/S/N, one group) + attack (SE).
- **Necromancer** (character 17b9de88-9fc6-49ca-b46a-657b0e8097ce): "his walk side leaves the skull at the top of his
  staff still, even as the staff under it moves. Walk towards us looks more like a walk to the side, and the non staff
  arm looks weird. Walk away needs a full redo, the right arm sticking out is weird, and again he looks like he's
  going sideways. Attack is good! Summon: I'd like him to lift the staff a bit higher, and the skull right now turns
  around at the top of it." -> redo walk (all three views; front and back must face STRAIGHT toward / away, the free
  arm hanging naturally at his side, the skull riding the staff) and raise (staff lifted higher, skull keeps facing
  the same way). Keep attack.
- **Bat** (character cb00f1be-ab0c-4658-8084-00a1f2b73a73): "fly towards us needs another try." -> redo fly SOUTH
  only (keep SE and N); purple webbing: run `scripts/bat-purple.py` on the new frames. A smooth even wingbeat.
- **Boar rider** (character 6e204090-4083-48b1-97e3-cc8f967b4b37): "run towards us looks diagonal, make him face more
  directly towards us. And away as well." -> redo run SOUTH and NORTH, boar and rider facing straight down / up the
  screen (body foreshortened, head centred), keep SE.
- **Hobgoblin Warchief** (character 6622b315-04a0-4548-bca0-35e189c49bf5, picture `pass1/hobgoblin-A-fix.png`): "can
  we give him a sword in his non staff hand? and make him attack with that as well?" -> a new picture with a sword
  (a goblin-forged blade, iron, not crown blue / gold) in the free hand, everything else unchanged
  (`edit_image_pro_flash` or `inpaint_image_pro_flash` on that hand; or draw it by script), make it a character
  (`create_character_pro_flash` with it as the first frame), then walk (SE/S/N), attack WITH THE SWORD (SE), horn (SE).
  Save the picture as `pass1/hobgoblin-sword.png`.
- **Raft goblin**: dropped for now, do nothing.

## Lessons from round 1 (Fable)
Fix by script before re-rolling: re-order or drop frames, erase painted effects (arcs, dirt), pad a canvas, recolour.
A front / back view that reads sideways is the generator's fault, not fixable by script: re-roll, and describe the
facing in the words ("facing directly toward the viewer, both shoulders level, symmetrical").
Report: clips, directions, frames, generations spent, blow frame, weak spots in plain words, check-strip paths.
