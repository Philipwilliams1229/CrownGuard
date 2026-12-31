# The Iron Hobgoblin: a baseline for the Greenwood's new boss (2026-12-31)

The Goblin Warrens (Greenwood 15) gets a new boss in the dragon's place. The owner, in order: "No dragons"; "No PL generations until we have
a baseline"; "more in the line of the hobgoblin warchief"; picked idea 2, "let's mock it up"; "3 different looks"; size: "just taller than the
hobgoblin warchief but not as tall as the troll warlord. Maybe normal troll height".

**The idea:** the one the Warchiefs answer to. Iron plate fixed to his own body, a horned helm, a huge weapon. In the fight his armor breaks off in
stages: slow and nearly unhurtable at first, bare, fast and furious at the end. (He is also the first suspect in the king's murder: art/STORY.md.)

**This round:** three hand-made MOCK-UPS to agree on a design. **0 PixelLab generations and no PixelLab tool of any kind.** Not game art; if a look is
picked PixelLab draws the real one from it. Nothing in `src/`. A strong, readable design beats polish, but it must not look like a doodle.

## Each artist delivers (files `art/hordes/greenwood/ironhob/`, you own only your letter's files)
- `<x>.py`: your painter (Python, numpy + PIL). Run from the repo root it writes both pictures.
- `<x>-full.png`: whole, all his armor on. `<x>-bare.png`: the SAME man in the same pose with most of the armor gone (last stage): what is under it,
  the straps or rivets it left, the face now seen. Same canvas, so the two can be flipped between.
- 168 x 168, transparent, hard alpha (0 or 255), 1 art pixel = 1 pixel, feet on y = 160, about centred.

## What every look keeps
- **Size:** crown of the head / helm to sole 90-94 px, the ordinary troll's height; horns or a crest may rise to 104 at most (Aldric 60, Warchief ~83 to his
  helm, troll 92, Troll Warlord 120: `lineup-today.png`). Upright and broad, a hobgoblin's build: head about a sixth of him, heavy shoulders, real legs
  with knees, boots. Never the troll's hunch and dangling arms.
- **View:** the game's side view: three-quarter, facing screen RIGHT and a little toward us, as every figure in the line-up.
- **Kin of the Warchief** (`frames/hobgoblin-big/stills/W_se.png`): olive-green skin, tusks, amber eye, horns, crimson cloth.
- **The finish:** PixelLab's crisp big foes (`warlord/pick/side.png` is the standard, and `frames/armored-scrap/still/south-east.png` for iron; both under
  `art/hordes/greenwood/`): one dark outline (#131325), 3-4 HARD tones a surface in big clusters, small bright glints on plate edges, no dithering, no soft
  gradients, no lone pixels. Light from the upper left. Use the ramps below (add at most one more).
- Weapon plainly IN the fist (fingers over the haft), clear of the body, whole on the canvas. Legs come out under the skirt.
- Medieval, bright dark-fantasy. No royal blue and gold, no crosses or cross-like seams, no gore. Not the Troll Warlord's props (chains, stolen
  helmets, iron ball), nor a copy of any film's or game's own character.

Palette: outline 131325 · steel 2a2d38 444956 636a78 8a919d b6bcc4 e2e6e8 · skin 2b3420 434d31 656e39 8b943e b0b653 · crimson 4a0f1c 7d1626 aa1e28 d31f24 ·
leather 2f1c1c 49312b 76513a 9f693b · bone 7a6248 b89a6c e6d2b0 f8f5e0 · rust 5a2a1c 8f4524 c06a34 · eye ebe21b f09a30

**You may start from pixels we already own** (the approved stills above, `warlord/pick/`, `frames/orc-big/stills`, Aldric's frames): lift a face, a fist, a boot,
a cloth fold, a plate, recolour and rework it at the right scale. That is the quickest way to the right finish. Never enlarge a part (blocky pixels), and the figure
must read as a new man, not the Warchief in a hat. What failed when we drew by hand before (art/halls/wizard-handmade/README.md): the FACE. Hand-pixel the
head and spend the most time there. `art/halls/wizard-handmade/kit.py` has a small painter (masks, tones, polygons, stamps) you may import or copy from.

## The three
- **A, the Walking Fortress.** Shut up in iron from head to foot: a great closed helm with two sweeping bull horns and only a burning amber slit for eyes, huge layered
  round shoulders, a barrel breastplate, plated thighs and shins, a torn crimson skirt. Two-handed great axe, its head grounded before him. Reads: a wall that walks.
  Bare: the helm gone and the scarred, grinning face seen for the first time; padded leather and straps, bull neck, bare arms.
- **B, the Bolted Brute.** Rough slabs of rusting iron riveted straight onto his skin, lopsided, green showing between: an iron jaw, a plate bolted over one eye, horns
  growing out of his own head (one broken and capped with iron), one giant shoulder slab, a studded iron belt, a bare muscled arm. One enormous notched cleaver nearly as
  long as he is. Reads: dangerous and a little mad. Bare: slabs gone, pale round scars and rivet studs where they sat, the jaw off and a roaring mouth.
- **C, the Iron General.** The disciplined one, a drilled army's commander. Straight-backed, dark blackened steel in neat overlapping bands, an open horned helm with a
  crimson crest and the hard proud face plain to see, a wolf pelt over the shoulders, a long crimson tabard with a horned-skull badge, a cloak. One gauntlet on the
  pommel of a long broad sword planted point down before him. Reads: he gives orders and is obeyed. Bare: helm, cloak and bands gone, long black topknot, scarred chest,
  tabard torn, the same pose.

## How to work, and before you report
Look with a nearest-neighbour zoom beside `warlord/pick/side.png` and the Warchief (scratch pictures in the scratchpad dir the lead names, not the repo). About 45 tool calls,
at most 6 look-and-fix passes. Silhouette first (fill it black: is it a horned armored man with a weapon?), then big planes, then the head, then details. Check: size, both
pictures the same canvas and feet line, hard alpha, `python3 scripts/crisp-measure.py x=<dir holding only your png>` 8-25, the picture at 1x on green (7a9850). Report paths, the
design in two sentences, and every weak spot plainly.

## What came out (2026-12-31)
Private Artifact "Crownguard: the Iron Hobgoblin, three looks" (slug 0a76c169-1ae9-44ba-93b8-e20fe4de5456; https://claude.ai/artifact/2HwiD3nVV7KQLZghNCemY9). 0 PixelLab generations.
Each look with armor on and smashed off, on a real Goblin Warrens (Greenwood 15) road and at 3x. Page: `ironhob/page.py` + `notes.json`, then `scripts/page-comments.py`.
B was sent back once (his shoulder slab read as an animal's head, his boots as slippers). Weak: A's arm hides his chest; B's middle is busy; C is squat, his pelt hides the bands.
All three heads are larger than asked (nearer a quarter than a sixth). B's cleaver needs ~120 px of canvas height and width.
Offered with it: each of the united tribes gave him a piece of armor (troll hide, boar tusk, wolf pelt, bat wing, goblin iron), and when a piece breaks that tribe loses heart. Not decided.
**Awaiting the pick.** Then the baseline, and only on the owner's word the PixelLab still.
