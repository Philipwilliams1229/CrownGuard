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

# Round 2: lean and respectable (2026-12-31)
The owner on A, B and C: "None of those. He's too ugly and too wide. The hobgoblin warchief is almost respectable in appearance. Try again."
**All three are TURNED DOWN; don't offer them again.** What went wrong: two times as wide as the Warchief, heads a quarter of the height, bared teeth and roars, tree-trunk arms, cartoon boots.

**What makes the Warchief respectable** (`art/hordes/greenwood/frames/hobgoblin-big/stills/W_se.png`, look at it at 9x first): he stands straight and still; he is lean (body 41 px wide for 83 tall); his mouth is SHUT,
only two small tusk tips, and the helm's brow shades his eyes; his kit is fitted, matched and cared for (stitched leather, a tied sash that hangs clean, gold on the helm and at the chest); warm browns, steel, crimson, a
little gold. The new boss is that man's KING: older, taller, better dressed, calmer.

**Hard limits (measure them, print them in the report):** crown to sole 90-94 px (the ordinary troll's height; horns / crest to 106). Body with shoulder plates, weapon and cloak left out: at most **48 px wide**; waist at
most 28; head with helm (horns left out) at most 16 wide and 17 tall; one bare or sleeved arm at most 10 thick; each thigh at most 13. Legs from the hip are at least 42% of the height. Everything, weapon and cloak in: at most 84 wide.
**Face:** a strong, handsome-for-a-hobgoblin older warrior: straight nose, firm jaw, heavy calm brow, mouth closed, tusk tips 1-2 px, one steady amber eye. No grin, no roar, no teeth, no warts, no scars bigger than one thin line. A trimmed
beard or grey hair is welcome.
**Start from the Warchief's own pixels.** Lift his head, torso, sash, arms and legs as the base; lengthen by redrawing (never by scaling), then redress him. It must be a new man at a glance, but have his finish: rich clusters, 5-6 tones a
surface with warm darks, near-black outline (his own colours, not round 1's palette; his skin b8a020-ish olive gold). Iron stays the idea: this one wears fine IRON where the Warchief wears leather.
View, light, canvas (168 x 168, feet y 160), hard alpha, no PixelLab: as round 1. **One picture each, armor on** (`<x>-full.png`, painter `<x>.py`); the armor-off picture waits for a pick.

- **D, the Iron King.** The Warchief's direct better. Fitted dark-steel breastplate and small neat pauldrons edged in gold over a mail shirt; a horned half-helm whose brow band is worked as a gold crown; a long crimson cloak hanging
  straight behind him, a tied crimson sash, skull tokens at the belt. A long straight-bladed sword held low and easy in the near hand, point down and forward; the far hand resting on the belt or holding the cloak.
- **E, the High Commander.** A soldier's soldier: slim armor of small overlapping iron plates laced with crimson cord, skirted at the hip, forearm and shin guards, a high open helm with two tall slender upswept horns and a crimson horsetail,
  a crimson cape on one shoulder. A long-bladed pole weapon upright in the far hand where the Warchief carries his banner pole (one hand on it, the butt on the ground), the near hand at rest on a sheathed sword.
- **F, the Uniter.** The old chief every tribe follows. Bareheaded: swept-back iron-grey hair, a trimmed braided beard, a plain iron circlet with two short horns, a face you would trust. Half-armor of worked iron over a long dark coat;
  a wolf-fur collar; one token from each tribe worn neatly (a boar tusk clasp, troll hair braided on the pole, a bat-wing trim on the cape). He holds the tall war banner: the Warchief's horned skull standard, grander, two long crimson tails, clear of his body.

**Before you report:** the owner's two words are the test: is he UGLY? is he WIDE? Put him beside the Warchief at 1x and 4x, same ground line, and answer both honestly. Then beside Sir Aldric: they should look like two leaders who could
meet and talk. If either answer is yes, fix it before reporting. About 40 tool calls.

**What came out (round 2, 2026-12-31):** private Artifact "Crownguard: the Iron Hobgoblin, round 2" (slug 465aba76-ee16-47f8-a99b-ea3a27ccd4b5; https://claude.ai/artifact/9gtJ9ZoajTfyNtj7NXnS8L);
page `ironhob/page2.py` + `notes2.json`. 0 PixelLab generations. All three 92-94 px to the crown, body 47-48 wide, mouths shut. Weak: D shows little green, big horns; E reads as a samurai, dark middle; F is more wise than
dangerous, less armor to shed, bat-wing hem barely shows. Mostly drawn new in the Warchief's colours (only his skulls were lifted). **Awaiting the pick**, then the armor-off picture.

# Round 3: crowns, on all three bodies (2026-12-31)
The owner, before looking at round 2: "Crown variations instead of the horned helm", then "redraw first with the crowns then I'll look". So: four new heads, each with its crown, set on the bodies of D, E and F
= 12 pictures. Nothing below the neck changes (E's horsetail goes with his helm). **No horns and no helm on any of them.**
With the helm off his own head shows: olive-gold skin, long pointed hobgoblin ears (they must read at 1x: they say he is no human), grey hair, a calm older face, trimmed beard, shut mouth, two tusk tips clear of the beard, an
amber eye. Head without crown at most 16 wide (ears out), top of the skull at the same height as now (92-94 px), the crown rising 5-10 px over it. Round 2's face rules stand. Each crown must differ in SILHOUETTE at 1x, sit down
ON the hair as a ring seen a little from above (the far rim visible behind), and lay a dark line on the brow.
- **1, the forged iron crown:** his own smiths' work: a heavy dark-iron band with tall straight spikes, rivets, a thin gold edge. Hair swept back and tied.
- **2, the stolen gold crown:** a human king's crown off some sacked hall: bright gold, tall leaf points, red stones, one point bent. No crosses, no royal blue. Hair long and loose to the collar.
- **3, the crown of the tribes:** boar tusks and wolf fangs standing up from an iron band wound with crimson cord, bone-pale against grey hair in two neat braids. The tusks stand UP like points: they must not read as horns.
- **4, the war crown:** a mail hood round his face with a tall spiked gold-and-iron crown forged over it, the ears through slits: the most armored, and the piece that gets knocked off in the fight.
One artist draws the four heads once (one neck anchor) and fits them to each body: `ironhob/crowns.py` (imports d.py, e.py, f.py, changing nothing in them) writes `d1..d4.png`, `e1..e4.png`, `f1..f4.png`, 168 x 168, feet y 160.

**What came out (round 3, 2026-12-31):** private Artifact "Crownguard: the Iron Hobgoblin, crowns" (slug cc25f31d-7b2a-4683-ae34-5cc961da5705; https://claude.ai/artifact/SD8Py3dSEofQF35VXx14Qt): a mixer (body x crown on the
road) and all twelve; page `ironhob/page3.py`. 0 PixelLab generations. The heads went back once: the first ones looked bald and ape-like; now a full head of grey hair and a trimmed beard. Weak: he leans toward an old human
king (little olive skin, quiet ears); crown 4 is plain at game size; on F hair, beard and fur run together. The owner had not looked at round 2's page when they asked for crowns. **Awaiting the pick** (letter + number).

# Round 4: PixelLab stills of F1 (2026-12-31)
The owner: "I think f1 actually. Let me see some pixellab generations now. 3 different takes. No animations yet." So **F1 is the pick** (the Uniter's body, the forged iron crown) and PixelLab may draw him. Stills only.
- **1, The King:** straight from F1. **2, The Warrior:** younger, no beard, a big axe in the near fist. **3, The Uniter:** wolf's head on the shoulder, ragged bat-wing cape.
- Each prompt asks for what F1 had lost: long goblin ears, green skin, two tusks. Files `ironhob/pl/` (`1|2|3.png`, `tries/`, `ids.json`, `head.py`), page `ironhob/page4.py`.

**What came out:** private Artifact "Crownguard: the Goblin King, first PixelLab takes" (slug 4bd55e14-1b3e-4975-b3bb-7bd902feb73f; https://claude.ai/artifact/AN8JYw2AsvJGqSB7HdPwVY). Soft share 5-9 (crisp).
57 generations, about 153 left until 23 January 2027. The 144 x 144 canvas gave the right size. Heights, crown points in: 97 px (1), 91 (2), 91 (3): even them out after the pick.
Take 3's own faces came out human and two inpainted ones cartoonish, so he wears take 1's head: PixelLab's pixels, joined at the collar by `pl/head.py`.
Weak: 1 is the widest, and his hip axe shows only its haft; 2 got no more plate than the others, though the prompt asked for it, and his axe hides a foot.
**PICKED: 1, The King** (`pl/1.png`; owner, 2026-12-31: "Yeah 1 for sure"). Next, in the owner's order: abilities, then weapons, then his attack set. No animations until those are agreed.

# His abilities (2026-12-31, being decided with the owner; nothing built)
**Decided, the owner's words:** "The scatter part is cool. Idk about the armor breaking actually. He looks cool as is. Once he dies though let's have the crown roll off for dramatic effect. And no those seem really complicated abilities. Let's keep it a bit simpler."
- **No armor breaking off.** He keeps the picked look (`pl/1.png`) all fight. Also OUT as too complicated: the planted banner, one tribe a call, the hero duel, bodyguards, the shield breaker.
- **The horn:** "A horn that summons some of all of them, 25 goblins, orcs, trolls, bats wolves and boar riders. Gets more frequent as he loses health. It also gives them that speed boost for a bit of time so they can catch up with him if he's further down the track."
- **His death:** the crown rolls off; the tribes scatter (every monster still on the road runs for the woods).
- **What one blast calls** (owner, same day: "He's the boss so let's make it harder on the call ins ... it should feel like hordes of goblins. We'll have to see if that's too much lol"): 25 goblins, 10 wolves, 10 bats, 5 orcs, 5 Ironclads,
  10 boar riders, 3 trolls: 68 heads. **NO warchiefs in the horn** (owner, 2026-12-31, on hearing they would pile up: "how about just script some warchiefs into the wave with the boss instead of him summoning more"): they are written into his wave's line. The lead's starting numbers for the rest: every 25 s, 18 s under two thirds of his health, 12 s under one third; called foes run 50% faster for 10 s. To measure
  when it is built: 68 heads every 12 s.
- **His blows** (owner: "yeah 1 23 are good for me too"): 1 axe, then spear (a chop, then a stab with the banner's spearpoint that reaches past the first soldier to the one behind); 2 the kick (a soldier booted back down the road, bowling over whoever is
  behind him); 3 the axe throw (at a hero or an archer standing back; he pulls a spare from his belt).
- **Weapons:** axe in one hand, the skull banner as a spear in the other, a small horn on his belt: `pl/king-armed.png` (edit_image_pro_flash on the pick with the old axe painted out first, 36 generations over six tries; head, crown, banner and spear arm are
  the pick's own pixels). The axe is held upright and out to the side: in front of the dark coat it was a tangle every time.
- **The Warchief lost his skull banner** for a plain spear (`redo/warchief-spear/README.md`), in the game's frames.
**The armed King** (owner, 2026-12-31): "King looks great, get pixellab to handle the axe and the spear hands though so they look like the rest of him", then "Have it redraw how he holds the axe too. I don't like it splayed out."
**Animations** (owner, same day): "Basic attack and walk animations would be good for now. We can rig the rest of it come January 23rd" (when the generations refill): horn, kick, axe throw and death wait until then.
**Drawn** (same day, 49 generations, 67.8 left; art only, nothing in `src/`): stills `pick/{side,front,back}.png` (the axe hangs low at his side; the front wears the side's own crown, `front.py`), walk in three views (12 frames, 1100 ms) and the attack
(19 frames, 1900 ms: the axe lands on frame 4, the spear on frame 10) in `frames/`, built from `raw/` by `build.py`; jobs in `pl/ids-anim.json`. Page: private Artifact "Crownguard: the Goblin King, moving" (slug 64ccb021-a292-4cef-aa42-0e78ae332a35;
`anim-page.py`, then `scripts/page-comments.py sel=.opt`). A 24-frame move costs 4 generations, so the horn, kick, axe throw and death would fit in what is left (put to the owner). Not wired in: two hits in one attack clip need the engine's spear stab (reach past the first man).
**The axe, both hands, and the four moves** (owner, 2026-12-31, on that page: "Axe is deformed in all these plus the attack animation"; "If you have enough yeah go for the other animations"; "his axe and spear change hands. They should always be axe right [hand] and spear left hand ...
They switch when he walks to the left"): the fault was in the STILL (a sickle hung off the handle's end), so every clip had copied it. A rough axe of plain geometry was laid in the hole and PixelLab painted over it (`raw/side-axe.png`); `stills.py` puts that one axe and fist in all four stills.
- **He is never mirrored.** `pick/left.png` is he facing left (PixelLab's own pieces: the front's body, the side's head, coat and boots turned), and every side clip has a `-w` twin of the same length and the same blow frames. **Wiring him needs a figure with its own left-facing sheets**: the game mirrors every sheet figure today
  (Aldric, Wren and Osric had left drawings once: git history 7f63f45).
- `frames/`: `walk/{south-east,south-west,south,north}`, `attack` (axe on frame 3, spear on 11), `horn`, `kick` (4), `throw` (the axe leaves on 3; `axe.png` is what flies), `death` (the crown rolls clear), each with `-w`. `clips.json` has the times and blow frames. 12.8 generations left until 2027-01-23.
- Lessons: ask for "no longer than his forearm, the same size from beginning to end" or a prop swells; "puffed cheeks" became a green ball; say that the other hand's weapon stays "planted, always visible, never let go"; a stretched handle is mended by sliding the head back along it (`haft` in build.py).
- Weak: his right-facing attack chops with the coat blown back over a turned body, the left one more upright; the spare axe comes from under the cloak in two quick frames. Not seen on a phone. Same page, updated.

**The left-facing horn (owner, 2026-12-31: "the horn in the left view is really big compared to the right" — the "only issue with all of these"):** PixelLab's left roll drew it half as big again. `build.py` `horn()` now puts
its own right-hand horn there, turned round (frames 3-17; turned down-left on 3 and 17), under the fist; 0 generations. Nothing else on the page was turned down.


## Wired (2026-12-31; owner: "give me a private version", then, after three rounds, live: "Yeah do it")
- `scripts/build-greenwood-horde.sh` packs `art/hordes/greenwood/game/goblinking.json` and `goblinking-left.json`. The left-facing drawings are stored turned round (`"flip": true`), so the game's own mirror turns them back as drawn; `enemies.js` `TWIN` picks them.
- The horn's times, the +50% / 10 s and every damage number are the lead's; the owner chose who comes. He cannot be slowed, he can be stunned once in 12 s (a stun breaks a move off). A foe that reaches the gate costs 5 hearts like any boss; then nobody scatters.
- `faceSet`: he never turns round in the middle of a blow. A kicked man flies on his back (`kicked`, render/kingfall.js).
- **Second pass** (owner, same day: "he gets caught up on friendlies too much ... kick capable of hitting multiple knights or heroes and have it send them down the road towards the beginning, not towards the castle, so they get swarmed"; "dazed maybe every 10-15 seconds only"; "needs more damage"; "when he blows his horn it dazes friendlies for like 5 seconds so he has a chance to escape"): he strides past them, turns to where they will land and boots them all (`ROOM` draws him on their far side); whoever walks by falls on them for 4 s (`kickedDown`, up to six a man; `e.mobbing` plays their blow); riders and the Champion keep their place but reel and let go. `hornDaze`, `steady`. His health hardly moves the hearts lost (5500 to 9000: 5 or 6 of 8 won), only whether he falls before the gate; the horde does the harm.
- **Third pass** (owner, same day: "put his health back up to 65000. And it seemed like he spent a long time standing there doing nothing"): hp 9286 (x7 = 65,000). Two faults, both held by `rules-test.mjs`: the horn, kick and throw each put the axe's clock back a tick a tick, though that clock only runs while a man holds him, so after a march he owed up to 8 s of waiting at his first fight (now it stands still in a move and runs down on the march, `axeCd`); and any man come to help "engaged" him, so he stopped with nobody to strike while his holder was still walking up. Idle a fight, 8 ordinary players: 15 s -> 2 s; axe-and-spear combos nearly doubled. The owner, having played it: "Yes so much more of a challenge!!", and his health to 55,000 (hp 7858): 6 of 8 ordinary players won, as at 65,000.
- Weak: he blows, kicks and throws side-on on a road running up or down; when he stands behind a tall hall most of a move is hidden; the fled pay nothing. Not seen on a phone.
