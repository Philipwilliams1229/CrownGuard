# Brief: the hordes redone with PixelLab, one chapter a session (2026-12-20)

The owner, after the five PixelLab heroes went in: "I want to use that design to start working on the hordes.
Greenwood vale first, then rimewater, then hallowfen, then iron marches ... a new session for each one. We'll start
by generating the default side facing sprite for each, and then if they do not meet my standards we'll go into the
3 tries for each so we can find the right direction. Sonnet subagents to run the stuff through PixelLab."

You are ONE chapter's session. Your chapter is named in your first message. Read this whole file, then do your
chapter's part. Order (owner): Greenwood first, then (2026-12-21) "start a session for the iron marches next", then
the same day "Go ahead and start the other two areas as well": **Iron Marches, Rimewater and Hollowfen run AT THE SAME
TIME**, each in its own session, while the Greenwood session may still be putting its horde into the game.

**Sharing one PixelLab account (10 jobs at once for everyone, 1,445 generations left on 2026-12-21 until the
2027-01-15 refill):** each chapter session keeps **at most 2 PixelLab jobs running at once in total** (all its agents
together, not 2 each), started at least 8 s apart; a job refused for "too many" or "wait longer" is not charged: wait
and retry. **Budget per chapter: about 200 generations for the first pass; stop and ask the owner before 300.** Read
`get_balance` before and after each step and count your own spend from your ids files (the balance moves with the
other sessions). If the account falls under 300, stop starting jobs and tell the owner.

**Each session's branch is its own:** `claude/hordes-<chapter>` (the Greenwood ran on `claude/adoring-cray-3l5lf3`).
Create it from the commit you started on, commit there, push only it. Never push to another chapter's branch.

**After the first pass, follow the Greenwood's road** (read its Lessons below and `art/hordes/greenwood/`, which is the
worked example: `PICKS.md`, `anim-brief.md`, `anim-round2.md`, `frames/<foe>/manifest.json`, the page builders
`page.py` / `anim-page.py`, the fix scripts in `scripts/fix-*.py`): the owner's picks; fixes (inpaint a part, merge
two designs with the reference edit, recolour by script); then animations (walk in three views sharing one motion,
attack, casts / specials), checked and shown on a page that plays every loop; round after round on the owner's notes.
Putting a chapter INTO THE GAME happens only on the owner's word, and the Greenwood session builds that road first:
reuse what it made, and ask the owner before changing a shared file (`src/render/pix/*`, the build scripts).

## The owner's answers (2026-12-20)

- **One chapter at a time** (above).
- **The side view is the heroes' three-quarter view: PixelLab's `south-east`** (the owner picked it for Ysolde and
  every hero: faces stay visible; the game mirrors it for walking left). Not a straight `east` profile.
- **Scope: rank and file and specials only.** NOT the chapter bosses (dragon, Lord Marshal, Hollow King, Rime Jarl),
  NOT the lieutenants (being redesigned in another session), NOT the sea monsters or ships (sea serpent, kraken,
  kraken arm, longship). Your chapter's list is below.
- **First pass = one of EACH design approach per foe** (two pictures a foe):
  - **A "ours, restyled":** the foe keeps today's silhouette, weapon, gear and its army's colours, redrawn in the
    heroes' PixelLab look.
  - **B "fresh take":** the same name and role in play, but PixelLab is free to reinvent the look within the
    direction below.
  Then the owner says which foes meet their standard. A foe that does not goes into **three tries** (A / B / C,
  narrowing toward what the owner says), as in the concept rounds.

## Read first

1. `CLAUDE.md` "Several sessions at once"; `notes/foes-look.md`; `notes/heroes-look.md` ("Ysolde is PixelLab's own figure", "Every hero redone with
   PixelLab"); `notes/how-we-work.md` "Who does what".
2. `art/pixellab/PIXELLAB-GUIDE.md`, all of it (the tools, the rules that cost a round each, the hero recipe).
3. `art/pixellab/heroes/README.md`: the owner's art direction ("a dark fantasy vibe but with brighter color
   direction ... medieval fair vibes for the colors"). The hordes follow the same direction, as foes: menacing,
   battle-worn, but in saturated colours, never muddy or grimdark-brown.
4. `art/STYLE-GUIDE.md` "The three armies' colours" (keep each chapter's colours in look A; no foe may wear the crown's blue and gold, the player's own colours) and
   `art/CHARACTER-DESIGN.md` "The size ladder".
5. The `.skills`: `concept-round` (how a round runs and its page, `scripts/concept-page.mjs`).

**Big figures must stay crisp** (owner, 2026-12-23, turning down the first big frost giant: "too smooth, lost his
pixellated look"): a form drawn bigger comes back from PixelLab as soft fades. Ask for 3-4 hard tones a surface and named
small detail (scars, rivets, separate fur locks), and compare it with Aldric at the same zoom before showing it.
- **What brought the giant back** (owner: "yes thats the way!!! looks great."; 6 generations, first try): `edit_image_pro_flash`,
  method "text", on the big figure itself: "Redraw this same <foe>, same pose, same size, same outline and same colours, as crisp
  old-school 16-bit pixel art. Remove all smooth airbrushed gradients. Every surface uses only three or four flat hard-edged tones
  in chunky pixel clusters. <each material with its own small detail>. Small sharp detail everywhere, no blur, no soft shading."
  Name the detail material by material (fur and beard in jagged locks with dark gaps, hard-edged muscle with scars, stitched
  leather panels, riveted steel, cracked bone). Put the crisp wording in the FIRST prompt of any new big foe.
- **What failed:** cutting colours by script (mud, no detail); reference mode with a small approved picture (2-px blocks);
  reference mode with another foe (took its colours).
- **Check** at 3x beside an approved man-sized foe. Turned views and animation frames can go soft again: look at south, north and
  every frame, and at the far leg (the giant's far foot had no ankle; rebuilt by script from his near leg, a little darker).
- Example (branch `claude/hordes-rime`): `art/hordes/rime/big/frostgiant-pick.png` (smooth), `frostgiant-7.png` (crisp).

**The ice drake is OUT of the game** (owner, 2026-12-23: "ice drake is being removed form the game"): don't draw, animate or offer it. The
Frost Owl has its place on the balance branch (`claude/gifted-newton-bfumzj`); merged to main 2026-12-24, so the drake is gone.

**One finish for every foe** (owner, 2026-12-23/24: "I wonder if the enemies above got too high def, as they got sized up"; of the huscarl:
"make it 'crispier' like the other big foes? Looks like he's part of a different game next to aldric"; the berserkers too, "I really love
these animations though so try to keep them intact"). Measure on a side-walk frame: the share of colour steps that are SOFT (under 14 of
brightness apart). Aldric and the thrall 16%, orc 9, troll 12, crypt warden 16, frost giant 19: aim for 12-20. Being done: huscarl (was 28),
berserkers (32 / 37), re-shaded frame by frame, never re-animated. The Rime Seer (9) is approved as she is. A low number is not enough: fewer tones that lie
close together still read soft (the ghast's first pass): it needs CONTRAST too, light, mid and shadow clearly apart, judged beside Aldric and the old frame. Then the Tusker ("Animations are great just make him crispier"): it is the rule for every
big foe now. Measure with `scripts/crisp-measure.py game=<game json>` (every clip). Over ~22 on a big foe reads soft beside Aldric. Being done
before the owner reaches them: ghast, amalgam, gravecaller, Keening Widow (40). Soft but already APPROVED, so nothing changes until the owner
says so: riderless boar 39, boar rider 31, dire wolf 28, Ironclad 28, siege ram 28, cavalier's horse 26, gryphon's side view 29.
**How:** `scripts/crisp-frames.py game=<game json> out=<dir>` (its header has the dials), then hand-fix faces and small bright marks. The approved
frames themselves, never re-animated or redrawn: silhouette identical frame for frame, 3-4 hard-edged tones a material in
clean clusters, tones staying on the same patch from frame to frame (no shimmer), the outline kept.

**Casts on the march** (owner, 2026-12-23, of the Goblin Shaman: "keep him walking while he does his chant ... a stopped version for
when he does it while engaged with a foe, and a walking one for when hes on the move ... all the rosters"). In a foe's game json:
`<cast>` / `<cast>_front` / `<cast>_back` standing, `<cast>Walk` / `<cast>Walk_front` / `<cast>Walk_back` striding, the same length and
peak; an archer the same with `shoot` (`shoots: true` in pixrigs.js). src/render/enemies.js `castPose` picks: the walking clip while his
gait grows, the standing one while a soldier holds him (it takes the place of his blows for the cast), and a missing clip falls back
to what there is. A cast's `walkOut` { side, front, back } (pixrigs.js) is the walk frame (of 8) his legs end on, so the walk goes on
from there. An archer marching on into your men shoots as he walks (`e.markAt`, a render-only stamp in update.js; sims identical).
Look: `march-cast-lab.html?foes=chaplain,magister&realm=ironford&faction=iron&tag=x` (up, across, down, HELD; `&shoot=1` for archers).

**The one review sheet** (owner, 2026-12-23: "one ginormous sheet with everything on it"): every foe of every army, every
animation, a comment box each, a button per army: private Artifact "Crownguard: every army, every animation"
(https://claude.ai/artifact/UDDcLzvhxcCpy8QQX658DG, slug dc5b709b-9b49-4862-a52c-d99121e1adb3, kept by the main hordes session,
which gets its comments and passes them on). It reads each chapter's branch: `scripts/horde-sheet.py` (header) rebuilds it. A
chapter session pushes its art and tells the main session, instead of making the owner another page.

## The look to match

The five heroes ARE the style: `art/heroes/<hero>-pixellab/frames/` (their south-east walk / idle frames, at true
pixel size) are the style pictures. Upload one or two (Ysolde's is the one every hero was matched to; for armoured
foes add Aldric's or Hale's) with `get_upload_url` + `curl -F file=@<png> <url>` and give them as the style image on
every generation: outline, palette weight, shading, proportions. Never upload anyone else's pictures (stock examples
the owner sends are described in words).

**BIG foes are BIG (owner, 2026-12-23; this wins over "Size: today's" below).** "I like that some enemies are big. Like
the trolls and stuff. They look weird being as small as they are rn. Its actually cool that they are bigger than the
heroes." Measured that day: heroes ~62 art px, troll 60, frost giant 69, Grave Amalgam 47. The ladder, height of the
BODY (top of the head to the soles, a raised weapon, horns or a banner not counted), side view; front and back within 5%:

| Class | Art px tall | Who |
|---|---|---|
| Small | as they are (35-48) | goblins, shaman, bat, wolves, ghoul, Risen, bone archer, wraith |
| Man-sized | at or under the heroes (50-62) | levy, crossbow, sergeant, chaplain, magister, thrall, seer, skald, gravecaller, necromancer, wight |
| Brutes | 66-72 and clearly wider than a hero | orc, Ironclad, huscarl, berserker; plague ghast 56-60 but bloated wide |
| Giants | ~1.5x a hero or more | troll 92-98, Crypt Warden 80-86, Grave Amalgam 84-92 and wide, frost giant 104-110; Hobgoblin Warchief ~80-84 (nearly there) |
| A boss who is a MAN (Lord Marshal) | 1.5 x Aldric (owner, 2026-12-23: "he is a dude. Make him like 1.5 the size of aldric") | ~90 to the top of the crown |
| Other bosses | the biggest thing in their chapter | dragon and war-mammoth at least today's (~125); the Hollow King ~90 or ~115: ask the owner |
| Mounted | owner, 2026-12-23, off a size test | cavalier 1.25x (~75 tall; its riderless and loose horses to match); gryphon, boar rider, wolf-rider and the siege ram (~95) unchanged |

- **REDRAW at the bigger size, never enlarge the picture** (owner's standing rule: "Redraw them taller"): fat pixels and a
  2-px line beside the heroes look wrong. Give PixelLab the APPROVED design as the reference on a bigger canvas; same
  design, same colours, one-pixel line. The approved picks are not reopened.
- Giants are big by BUILD: small head, huge shoulders and hands, short legs. A tall thin man is not a giant.
- Slower, heavier steps: re-measure `per` (the stride) so the feet don't slide, and re-check attack anchors and casts.
- **Look only.** Never touch `size`, reach, hp or speed in enemies.js; the sims stay identical. Check on a real board: the
  health bar and shield pips clear the head (`headroom`, enemies.js), status effects fit, he stays on the road and
  reads beside a hero, a knight holding him and a crowd of small foes, and a giant doesn't hide the men fighting him.
- Every page shows the foe beside a hero and a goblin-sized or man-sized foe at one scale.

**Size: today's.** Each foe stands as tall on the board as today's figure does (measure it:
`node scripts/concept-render.mjs fig=<name> clips=walk ext=1`, art px; a hero is 55, Ysolde 62). A small goblin stays
small, a troll stays big: the heroes must still read as bigger than the rank and file. Pick the PixelLab canvas that
fits the foe (64 x 64 for most; bigger for trolls, riders, giants) and say the target height in every prompt.
Feet at the bottom, **standing with the feet under the hips** (the wide-stance trap in the guide makes every later
walk bow-legged), facing south-east, holding its weapon the way today's does.

## How to run it

- **You are the lead (Opus).** You split the foes, write each Sonnet agent a short task, check every picture before
  the owner sees it, build the page, and talk to the owner.
- **Sonnet agents run PixelLab** (`subagent_type: "artist"`; they have the `mcp__pixellab-cloud__*` tools;
  `search_help` is free). Two or three agents, a few foes each. Give each: this file, its foes, the uploaded style
  image ids, the target sizes, a generation budget and a tool-call budget, and "save every picture to
  `art/hordes/<chapter>/pass1/<foe>-<A|B>.png` plus its PixelLab job / image id in `art/hordes/<chapter>/ids.json`".
- **One PixelLab account, 10 jobs at once for everyone:** see the sharing rule at the top (at most 2 jobs running for
  your whole session, 8 s apart).
- **Pilot first:** one foe (the chapter's commonest, e.g. the goblin) through A and B, checked by you, before the rest
  start. Pick the cheapest tool that meets the standard (try `create_character_pro_flash` with one direction, and
  `create_image_pro_from_style`; report the cost of each). Note what worked in "Lessons" below.
- **Before the owner sees a weak picture:** a Fable advisor (`subagent_type: "advisor"`, `model: "fable"`) looks at it
  and says how to fix it; an agent tries the fix; the page shows both if the fix is not clearly better.
- **Budget:** see the sharing rule at the top (about 200 for the first pass, ask before 300).

## The page for the owner

One private Artifact per pass (the concept-round skill; pictures inlined as WebP data, see `notes/how-we-work.md` "Concept pages
carry their pictures INSIDE the page"; test it served alone). Per foe, one row: TODAY's figure (its side walk frame,
`concept-render.mjs`), A, B, and a hero standing beside them for scale: each at true size AND at 4x (nearest
neighbour). Name each picture plainly. End the page with ONE ask: "Which foes meet your standard as they are, and
which go to three tries?" (a note box per foe is welcome: `db` feedback, as the views page did). The owner reads on a
phone: plain words, no jargon.

**A comment box under every character** (owner, 2026-12-23: "a way to comment directly under each character section"):
build the page as before, one part (`<section>`, `.opt`, `.card`...) a character or option, each with its own `<h2>` /
`<h3>`; then `python3 scripts/page-comments.py in= out= sel= pick= skip=` (its header says how) and publish what it writes.
The page must declare `{"comments": {}, "db": {}}` first (`declare_capabilities`; a new page: publish it plain, declare,
then publish the version with the boxes). A sent comment wakes the chat that published the page (`wake: armed`; another
chat's page: `watch`), and is kept in the page's db collection `feedback`. Read them with `db_list`, and answer ON THE
PAGE: `db_write` a merge of `{ reply, done: true }` on that document. Keep headings the same on a republish, so notes stay
under their character. Before each owner-facing turn, `db_list` the open pages for notes you missed.

**Every foe carries a description of what it does in the game** (owner, 2026-12-21, via the Iron session: "when you
bring them back, can you include a description of what each enemy does in the game? I want to make sure they match up
design and description"). On EVERY review page (first pass, tries, animations), beside each foe: a few plain lines on
its role and how it fights, and any special rule (shield pips, heals, raises the dead, falls off and walks on, flies,
splits, summons, stands off and shoots...), taken from the game's own data (`src/data/enemies.js`, and the
notes on that foe in `notes/foes.md` or `notes/foes-hollow-and-rime.md`), never guessed. The owner checks the design against it.

## Files and git

- **You own:** `art/hordes/<chapter>/` (pictures, `ids.json`, notes), your shots in `.shots/hrd<chapter>_*`, scratch in
  your scratchpad. Nothing in `src/` this pass: nothing goes into the game until the owner approves a design and says
  so (that is a later phase, on the heroes' recipe).
- Commit to your own branch only, staging your own paths. Push only that branch. Never push or merge `main`.
- At the end, append what you learned to "Lessons" below (what tool, prompts and sizes worked, what failed, the
  cost), so the next chapter's session starts ahead. Keep `notes/foes-look.md` current in the same commit (a short section
  "The hordes redone with PixelLab" pointing here, added by the first session, updated by each).

## The chapters

### 1. The Greenwood (shots `hrdgw_`, files `art/hordes/greenwood/`)
The goblin horde. Colours: style guide "The three armies' colours" (Greenwood). Eleven foes:
goblin (Goblin Raider; today there are two looks, hooded `fig-hooded.js` and bare `fig-goblin.js`: show both as TODAY,
design one goblin), wolf (Dire Wolf, four-legged), orc, armored (Ironclad, `fig-ironclad.js`), troll, shaman (Goblin
Shaman), necro (Necromancer), bat (Fell Bat, flies: show it in flight), boarrider (Boar Rider: goblin lancer on a
boar, `fig-boar.js`), hobgoblin (Hobgoblin Warchief, `fig-warchief.js`, the totem stick and horn), rafter (Raft
Goblin, paddling a raft, `fig-rafter.js`). The owner already approved TODAY's goblin, orc and necromancer: look A
must keep what they liked.

### 2. The Rimewater (shots `hrdrm_`, files `art/hordes/rime/`)
The Rime Clans, raiders of a frigid sea country. Colours: the style guide has no Rime entry; take them from today's Rime figures (`fig-thrall.js`, `fig-berserker.js` ...), and add a Rime line to "The three armies' colours" once the owner picks. Nine foes: thrall, huscarl (great round shield),
rimeseer (Rime Seer, frost singer), berserker (bare-chested; today also a raging sheet), rimerider (Wolf-Rider on a
frost wolf), skald (horn, war-poet), frostgiant (tree club, big), icedrake (Ice Drake, flies), plus the rime wolf left
when its rider falls (`deathSkin: "rimewolf"`: design it with the rider).

### 3. The Hollowfen (shots `hrdhl_`, files `art/hordes/hollow/`)
The Hollow Court, the restless dead of the fen. Colours: Hollow's. Nine foes: skeleton (Risen), ghoul (on all
fours), bonearcher (Barrow Archer), wraith (flies, drowned soul), wight (Barrow Wight, heavier wraith with a tarnished
crown), ghast (Plague Ghast, swollen), crypt (Crypt Warden, sarcophagus lid as a shield), gravecaller (robed, a
bell), amalgam (Grave Amalgam, many dead stitched into one, big).

### 4. The Iron Marches (shots `hrdir_`, files `art/hordes/iron/`)
The Iron Kingdom's army. Colours: Iron's (oxblood and dark steel; the army got heavier on 2026-11-27; it flies NO blue flags). Ten foes, eleven with the
loose horse:
levy, crossbow (Crossbowman), sergeant (Knight-Sergeant), cavalier (mounted knight; the riderless horse
`cavalierMount` / `loosehorse` follows from its design), chaplain (Battle Chaplain), magister (Aegis Magister with
the caged-crystal staff), ram (Siege Ram: a MAGIC machine now, no crew, the ward crystal in an iron cage; wide as the
road), gryphon (Gryphon Knight, flies), unhorsed (Unhorsed Knight: the cavalier's knight on foot) and unseated
(Unseated Knight: the gryphon's knight on foot): design these two from their mounted knights' looks.
Notes for the Iron session:
- **The gryphon's look was approved by the owner on 2026-11-30** after five rounds (`notes/figures.md` "The gryphon's wings": layered
  eagle wing, golden-eagle head, legs held in flight with talons in front and hooves behind, the knight sitting where he
  is). Look A keeps all of it. The cavalier and gryphon stay at a soldier-rider's size (owner: "keep those riders down to
  the same size as the normal troops").
- **The ram is a machine, not a creature**, ~102 x 61 board px today: try PixelLab's object tools
  (`create_object_pro_flash`, then `animate_object` for the roll and the glowing crystal) if the character tool won't
  hold its shape, and report which worked. Its wheels: four a side, sitting ON the axles (`notes/figures.md` "Its wheels").
- Mounts: look for a horse template in `animate_character` (`search_help` is free) the way the wolf used the dog's.

## Lessons (each chapter's session adds here)

### The Greenwood, first pass (2026-12-20)
Status: 11 foes x A/B in `art/hordes/greenwood/pass1/` (ids and prompts in `ids.json`, today's figures in `today/`, the
artists' brief `artist-brief.md`, page builder `page.py` + `notes.json`). Private Artifact "Crownguard: the Greenwood
horde redone in the heroes' style (first look)" (slug 371c4e8e-3266-4175-bc5c-6fc96972b2a4). Awaiting the owner's
picks. Cost: 211 generations (pilot 34, two Sonnet artists 60 + 103, the advisor's fix pass 22; 3,192 left).
- **Tool: `create_character_pro_flash`**, 6 a try (it always draws 8 views; there is no one-direction option; take
  `south-east` from the ZIP). It matched the heroes' look well on the FIRST try for 18 of 22 pictures.
  `create_image_pro_from_style` (10 for 16 candidates at 64) was rejected: it ignores the asked size (every goblin
  ~58 px, filling the canvas) and came out darker and muddier.
- **Downloads:** the rotation URLs on backblaze.pixellab.ai are BLOCKED from a cloud session; use
  `https://api.pixellab.ai/mcp/characters/<id>/download` (ZIP, `<state>/rotations/south-east.png`).
- **Size: the canvas sets it, loosely.** Never write a pixel height in the prompt. The figure fills ~70-91% of the
  canvas height depending on the creature (goblin 48 -> 41, orc/ironclad 64 -> 56-60, necro 72 -> 65, hobgoblin 88 ->
  80, troll 84 -> 68-76 but 96 -> 54!). Canvases come back SQUARE whatever you ask (80x48 -> 80x80). Most pictures
  ended 10-20% taller than today's, the wolf 30% (a three-quarter wolf is short and tall). Accept it for a design pass;
  for a build, measure each foe's fill and set canvas = target / fill.
- **The style image must fit inside the canvas:** crop a hero (Ysolde's upper body 44x44 for small canvases).
- **Prompt rules that worked:** the weapon "held forward in the near right fist, clearly visible" (else it hides
  behind the body in south-east); "standing with feet under the hips"; end with "Dark fantasy with bright saturated
  colours, one-pixel dark navy outline, lit from the upper left". Busy B concepts (a skull helm) read badly; one clear
  idea per foe reads.
- **Goblin-kin and heavies drift toward the hero's proportions** when the style image is a hero: the shaman lost his
  big goblin head and the troll shrank into a dwarf. The advisor's fix worked first try: use one of OUR OWN finished
  pass pictures as the style image (goblin-A for the shaman, orc-A for the troll) and lead the prompt with the
  silhouette ("very big head, a third of his height"; "wider than tall, gorilla build, hump higher than the head").
- **Small recolours: do them with a script, not `edit_image_pro_flash`** (5 a try): the edit either changed nothing or
  damaged other parts (hobgoblin horn, skin). A colour PixelLab drew wrong on the shape it meant (a horn in skin tone)
  cannot be fixed by recolouring; regenerate.
- **Watch for blue + gold** (the player's colours) in helmets and trim: PixelLab adds it from the hero style image.
- Two Sonnet artists, 5 foes each, finished in ~5-7 minutes each with 3 jobs running apiece. They checked at 4x only:
  the lead's 1x and side-by-side look found the weak ones.
- **The owner's picks (same day):** A "ours, restyled" for almost all; three fixes (art/hordes/greenwood/PICKS.md).
  What worked for fixes, 25 generations in all: a pink-to-purple recolour by a free script (`scripts/bat-purple.py`);
  `edit_image_pro_flash` in REFERENCE mode (the picture to keep as the source, the other picture as the reference) merged
  A's robe with B's staff, face and hands on the first try (5 a try); `inpaint_image_pro_flash` on a rectangle round the
  rider changed only him and left the boar byte-identical (5 a try). So: fix a part with inpaint, merge two designs with
  the reference edit, recolour with a script. The account is shared: other sessions spent ~100 generations meanwhile, so
  read `get_balance` before and after and count your own from the ids files.
- **Animations (same day; `art/hordes/greenwood/anim-brief.md`, frames in `art/hordes/greenwood/frames/<foe>/` with a
  `manifest.json` each, page builder `anim-page.py` + `anim-notes.json`):** ten foes animated by three Sonnet artists in
  ~7 minutes, ~140 generations, + a free fix pass. What worked: skeleton-v3 with a library `move` (`walk`, `stab`,
  `chop`, `slash`, `arms_overhead`; `action_description` is still required) and ALL THREE views (south-east, south,
  north) in one call so they share the motion (3 a direction); template `walking-8-frames` for a slow walk (plain
  `walking` gives 6 frames); dog template for the wolf (`run`, `bite`); pixminimax (1 a direction) for custom characters
  (bat, boar rider) and moves the skeleton has no move for (the war horn, a staff raised): those come on a bigger canvas
  than the rotation. A picture that was EDITED becomes a character with `create_character_pro_flash` +
  `first_frame_url` (rotations only, 1-2 generations); a recolour pick (bat, warchief helm) is animated on the original
  and the same recolour script run on every frame. Failures: `stab` crouched and turned away in its second half
  (twice), a fast `bash` at energy 1.2 smears, a skeleton `raise_weapon` held the staff flat, pixminimax paints slash
  arcs and dirt the game should draw itself, a big swing can leave PixelLab's canvas. The Fable advisor fixed all six
  weak clips with NO re-rolls: reorder frames in the manifest (`"frames": [...]`, originals untouched), drop bad frames,
  pad the canvas and patch a cut club from a neighbouring frame, delete painted effects by distance / connected pieces
  (scripts in `scripts/fix-*.py`, originals in `frames/<foe>/orig/`). Ask for the fix by script first.


### Greenwood animations, round 2 (2026-12-21)
- **A character's own front / back rotations can be three-quarter views** (the necromancer, the boar rider): anything
  animated from them reads diagonal, and re-rolling does not help. Redraw a straight-on still with `edit_image_pro_flash`
  ("facing directly toward the viewer, both shoulders level, symmetrical") and animate it with pixminimax and
  `custom_start_frame_url` (the edit's api download URL); give it as the END frame too to hold the arms and props still.
- **`create_character_pro_flash` with `first_frame_url` takes the picture as the SOUTH view**: a south-east picture shifts
  every rotation by 45 degrees. Make the character from a front view, or take its south-east turn as the new side view.
- **A prop drawn over the face breaks every clip** (the necromancer's skull staff): the owner had it removed. Watch for
  heads hidden behind weapons in the base picture before animating.
- **Small items: draw them by script.** Inpaint gave a grey blob for a sword in a fist twice; 106 pixels by script read.
- Skeleton-v3 walk: holding a hand at its rest spot relative to the pelvis keeps a carried staff rigid.
- Cost this round: about 175 generations of ours (goblins 24, bat and boar 33, necromancer 82, warchief 36).
- **A four-legged run: write the skeleton-v3 poses by hand** (the wolf, round 2): per-foot phase offsets (e.g. back-left 0,
  back-right 0.125, front-left 0.45, front-right 0.575, each foot down 42% of the cycle), a small pelvis bob, the body tilting
  ±5 degrees with the head countering. The library `run` move gives only ~3 poses and pops the body 6 px; the dog template's
  `running-8-frames` goes airborne and bunches the legs. 36 generations for three views.
- **A simple garment from behind can be drawn by script** in the side view's own sampled colours (the warchief's kilt): an
  inpaint kept adding detail the owner didn't want.

### Putting a horde into the game (Greenwood, 2026-12-21)
- One game manifest per foe (`art/hordes/<chapter>/game/<foe>.json`, `base` = its frames folder) and one shell script that builds them all with `build-pixellab-hero.mjs --manifest --out`; the script takes a play `order` per clip (repeats and skips), so the page's frame picks carry over exactly.
- Anchor front / back views by `"anchor": "mass"`: the lowest pixel seen from the front is often a club, tail or lance, not the feet (the troll stood on his club's tip).
- A still snap (`shots.html` snap) never shows the right view on up / down stretches (no heading yet), for old figures too: check views with `death-lab.html`, which marches each foe on the real engine first.
- `hit` = the blow's index in the PLAYED order / (n - 1); casts get `once: true` and a lead / hold that put the clip's peak frame on the engine's moment.
### The Hollowfen, first pass (2026-12-21)
Status: 9 foes x A/B in `art/hordes/hollow/pass1/` (ids and prompts in `ids-*.json`, today's figures in `today/` made by
`scripts/today.mjs`, artists' brief `artist-brief.md`, the advisor's fixes `fix-plan.md` + `scripts/fix-*.py`, page
builder `page.py` + `notes.json`). Private Artifact "Crownguard: the Hollowfen horde redone in the heroes' style (first
look)" (slug 121e59e1-7e51-42b7-a8f3-c6f3b5829da3). Awaiting the owner's picks. Cost: 156 generations (pilot 12, two
Sonnet artists 66 + 48, the lead's ghast redo 6, the advisor's fix round 24; six fixes free by script).
- `create_character_pro_flash` again; 13 of 18 pictures were fine on the first try. A 48 canvas gave a 40 px Risen.
- **Our own finished picture as the style image is the fix that works**, again: the Risen as style pulled the Ghast
  upright and grey twice; Ghast B as style gave a stooped green A at once. Amalgam B as style turned a tall hulk into
  the wide heap; wraith-A as style made a wight that reads as its kin; ghoul-B as style made the ghoul crawl.
- **Hero style images darken and mute the dead**: say the colours outright, and expect gold trim to creep in (crypt,
  wight); a script recolour to verdigris fixes it for free (`fix-wight.py`, `fix-crypt-style.py`).
- **A shield on the far arm is edge-on in south-east**: say "held upright IN FRONT of his body, its face turned toward
  the viewer". A weapon "raised high above his head, clearly visible against the sky" never hides.
- **Canvas size for armour**: 60 and 64 canvases both filled ~97-100% for the Crypt Warden; a 52 canvas gave 49 px.
- **Four-legged in three-quarter view stays tall** (ghoul 31 vs today's 21, even with "belly almost dragging"); say so.
- **Eyes in a dark hood vanish at 1x**: two 2 x 1 marks drawn by script read (wraith, wight).
- Watch for a foe that reads as a boss: the B wight came out a crowned dead king, too close to the Hollow King.
- Sonnet artists: one PixelLab job each kept the session at 2; ~13-17 minutes for four foes A/B. Keep sleeps under
  115 s (longer ones go to the background).

### The Hollowfen, round 2 (2026-12-21)
The owner's picks and the army's colours are in `art/hordes/hollow/PICKS.md` (purple from the Risen's loincloth,
flame teal from its eyes for every glow, the fixed archer's deep green for garments; also in the style guide's
"three armies' colours"). Round 2 brief `art/hordes/hollow/round2.md`, page builder `page.py notes=notes-r2.json`;
private Artifact "Crownguard: the Hollowfen horde, your picks and round 2" (slug c34fa054-635d-4fec-9778-22da3bcecca2).
Cost 41 generations (three wraith tries 12 each, the crypt hammer swap 5); every recolour free by script.
- **The reference edit swapped a weapon in one go**: `edit_image_pro_flash`, the tall Crypt Warden as the source and the
  fresh-take B as the reference, "replace the shield with the hammer from the reference": everything else kept, 5
  generations. But it also painted away small details (his moss), so a recolour of those afterwards had nothing to bite on.
- **Wraith prompts: lead with the part that keeps failing.** "ONE long thin arm reaching far forward ... clearly
  separate from the body" first, then the hood "lighter, with a dark socket and flame teal eyes #00c6b3", then
  "rusted dark iron chain links": the third try got all three. Without those words the hood came out near black
  (eyes lost) and the chain a brown or gold strap. Every first try of the three failed one of these; the second passed.
- **A colour picked by the owner can be laid on by script** (purple faded, glows to flame teal, rags to purple):
  `scripts/fix-*.py`, each re-runnable from the original, for the animation frames later.

### The Hollowfen, animations (2026-12-21)
Nine foes animated (walk / run / hover in three views, attack, the archer's shoot, the gravecaller's toll), brief
`art/hordes/hollow/anim-brief.md`, frames `art/hordes/hollow/frames/<foe>/` with manifests and `orig/`, page
`anim-page.py notes=anim-notes.json` (it now prints each foe's "what it does" line). Private Artifact "Crownguard: the
Hollowfen horde, animations" (slug 3d4bdd03-fae2-4eef-9fb4-f45e061a2bc2). Cost about 112 generations (two artists, 75
and 37); the shared account fell to 306 and no job was started after that.
- **A recoloured final animates as its original, then a colour map** (`scripts/colormap.py <orig rotation> <final> <frames>`:
  each colour of the original paired with the final's colour at the same pixel, nearest colour for the rest). Weak
  where the original recolour went by POSITION (the archer's bow stayed dark): a colour map can't tell a bow from a cloak.
- **An edited final's side view: pixminimax from the final picture** (`custom_start_frame_url`); front / back: the
  character's own south / north brought to the final first (the same reference edit for the crypt's hammer, 5 each;
  a script for recolours). Giving the final as the END frame too froze a walk (almost no motion): leave it off for walks,
  keep it for a hover loop.
- A part grafted by hand (the wraith's 3b claw) lives only in the view it was grafted into; say so on the page.
- PixelLab painted slash arcs, an arrow in flight, teal weed and dust into attacks again: delete them by script.
- `animate_character` with three directions queues three jobs at once; count that against the 2-job rule. A character's
  ZIP can't be downloaded while any of its animations is still generating.
### The Rimewater, first pass (2026-12-21)
Status: 9 foes + the loose wolf x A/B, plus Fable's fixes, in `art/hordes/rime/pass1/` (ids and prompts in `ids-lead.json`,
`ids-men.json`, `ids-beasts.json`, `ids-fix.json`; today's figures in `today/`; brief `artist-brief.md`; page `page.py` +
`notes.json`). Private Artifact "Crownguard: the Rime Clans redone in the heroes' style (first look)" (slug
da82501e-8c46-406d-9d89-14f4fbecfe33). Awaiting the owner's picks. Cost: about 198 generations (pilot 24, two Sonnet
artists 67 + ~66, the fix pass ~41); the account fell 1438 -> ~930 meanwhile with four sessions spending.
- **Fill ratio varies with the canvas, not just the creature:** the thrall filled 97% of a 60 canvas (58 px, taller than
  Aldric) and 88% of a 52 one (46 px). For men keep canvas ~ target / 0.92 and check nobody rank-and-file passes 55.
- **A far-arm shield in south-east is always edge-on** ("turned toward the viewer so its painted face shows" did not
  work on the thrall or the huscarls). Accept it; the rim colours read.
- **A staff held "forward" lands over the face** on robed casters (both seers): write "held upright at arm's length out
  to her near side, clear of her body and face, its crown beside her head", and "hood pushed back so her whole face shows".
- **The dog template on a small canvas (48-52) draws a puppy / husky:** square and upright. Canvas 64 + our own Greenwood
  wolf-A (trimmed) as the style image + a silhouette-first prompt without "great / shaggy / fluffy" gave a long lean wolf
  (A). The same recipe with a charcoal coat still came out upright (B): coat colour seems to pull it toward a husky.
  `view: "side"` on the dog made it MORE upright.
- **Riders come out big:** 69-73 px on an 80 canvas against today's 55; the wolves under them are as tall as a thrall.
  Labelled on the page; a mount round should use a smaller canvas.
- Free fixes that worked: delete whole rows to shorten a figure (huscarl B 59 -> 55, invisible at 1x), recolour a
  misdrawn blade to wood and draw a small axe head by script, erase a painted breath by connected pieces. A face redrawn
  with `inpaint_image_pro_flash` on a rectangle (5) left everything else byte-identical, as in the Greenwood.
- Sonnet artists checked at 4x only and missed the seer's face fault; the Fable advisor caught it on a 4-8x look beside
  today's, plus the trailing skald arm and the loincloth-like axe on thrall B. Keep the advisor step.
### The Rimewater, round 2 (2026-12-21)
The owner's picks and notes: `art/hordes/rime/PICKS.md` (the army: the thrall's teal and gold cloth, STEEL for weapons,
armour and shield rims). Page: private Artifact "Crownguard: the Rime Clans, round 2" (slug
8b04939d-470c-44ca-99ca-230a13994455; `python3 art/hordes/rime/page.py out=... notes=art/hordes/rime/notes2.json`).
Cost 51 generations (rider 15, drakes 21 + 15); ~249 for the chapter so far.
- **A rider on the wolf you want, by script:** paste the picked rider's pixels onto the picked loose wolf (padded to the
  rider's canvas), then inpaint only a small box round the seat for the near leg (5 a try, 3 tries). The riderless wolf
  is then the SAME wolf by construction. A white fur boot on a white wolf vanished: Fable's free script
  (`scripts/fix-rider-seat.py`) recolours the lower leg to dark boot leather, touching only pixels that differ from the wolf.
- **Fliers made with `create_character_pro_flash` hang upright** (chest to us, tail straight down) in every rotation, and
  east folds the wings. Fix that worked first try on all three: `edit_image_pro_flash` in REFERENCE mode with OUR flier's
  level pose as the SOURCE (today's drake padded to the canvas) and the new design as the REFERENCE, prompt "redraw
  completely in the design of the reference ... keep THIS picture's pose exactly" (5 a design). Wings then rise in a V
  above the back rather than out to the sides.
- A script-drawn prop the owner can't place reads as a fault ("a bit of steel on his far foot" was the drawn axe head):
  label any by-script addition on the page.
### The Rimewater, round 3 (2026-12-21)
Page: private Artifact "Crownguard: the Rime Clans, round 3" (slug cefa7fb3-4c92-4926-af3d-50f93cae8f45;
`python3 art/hordes/rime/page.py out=... notes=art/hordes/rime/notes3.json`). Cost 35 generations; ~284 for the chapter.
- **A mount side-on, the owner's way:** the reference edit with the Greenwood boar rider's RUN frame
  (`greenwood/frames/boarrider/run/south-east/frame_000.png`, the owner's "most up to date" boar, not the pass-1 still)
  as the SOURCE pose and our rider picture as the REFERENCE design gave a long, low, side-on wolf with the head in
  profile at the right (3 tries, 5 each). The riderless wolf: one inpaint over the rider's box, so it is the same wolf.
- **Too tall: cut rows through straight lower legs** (Fable, free): deleting 5 rows in the wolf's legs and belly from
  BOTH rider and loose wolf (`scripts/cut_rider.py`) took 70 -> 65 with no visible kink; the axe was not the cause.
- **A face that reads "anime":** inpaint only the head box asking for a slit eye under a heavy brow, a long wedge snout,
  "no big round eyes" (5 a try, try 3 kept); a crossing far horn removed by script (`scripts/fix_drake_horn.py`).
- A teal helm by script on a copper-bearded figure: restrict the recolour to a box above the eyes and diff-check.
### The Rimewater, round 4 (2026-12-21)
Page: private Artifact "Crownguard: the Rime Clans, round 4" (slug 7446c9ae-5917-461c-863a-8447457723a5;
`notes4.json`). Cost 30 generations; ~314 for the chapter (past the 300 mark, with the owner's rounds).
- **Swapping one part between two tries of the same pose: a pixel transplant, free** (`scripts/headswap-r4.py`): the
  owner liked try 2's wolf face on try 3's body; both came from the same source pose, so the head pasted with a small
  offset and blended into the ruff. Same script on the loose wolf keeps the pair identical.
- **A side-view flier whose face READS at 1x** (after three rounds of unreadable faces): `create_image_pro_flash`
  (5) gives a level, right-facing flier directly (unlike the character tool); then enlarge the head ~1.5x by script and
  use that paste as the SOURCE of a reference edit (5) with the design as the REFERENCE, which redraws it clean with
  the big head. Ask for a dark head against pale wings and one bright eye in a dark socket. They come out ~95 px
  across: aim the canvas smaller (~80) when the size matters.
### Rimewater animations (2026-12-21)
- **A mount and its riderless twin stay identical** if you animate the riderless one and lay the rider on by script,
  tracking the saddle frame by frame (`rime/scripts/rider_paste.py`). The rider can't drift or tear loose.
- **pixminimax loops from a standing picture always jump** (walk to gallop, the beast growing or shrinking). Take a
  running frame from that first try and use it as BOTH start and end frame of a second run: a clean loop for 1 gen.
- **An approved picture that was edited by script** (rows cut, a recolour) has no character: animate the original
  character and replay the edit on every frame as a COLOUR MAP or by connected components, never a fixed box (it
  misses moving limbs). Row cuts can't be replayed, so the animated figure stands at the original's height: say so.
- **A thin pole recoloured by script:** test thinness (a run of 3 px or less across), not position, or the cape's rim
  goes too. **Leather cuffs to steel:** connected components of the leather ramp; the biggest is the belt and kilt.
- **A library move that leaves a staff upright** (`cast`) won't thrust it however it is described; the free fix is
  rotating the cut-out staff layer by script, but it carries sleeve pixels and reads as a dark bar enlarged. The
  clean route is Ysolde's keyframe trick (~5 more gens).
- **Snarling heads come back darker** in a skeleton attack; remap the head box to frame 0's ramp by luminance rank.
- Six foot foes cost ~88 gens (skeleton-v3, walking-8-frames template more reliable than a custom walk), the rider and
  wolf 28. Fable's review fixed everything else for 0 gens by script and manifest `frames` lists.

### Rimewater, big foes (2026-12-23)
- **Size is a lottery with create_character_pro_flash:** the same prompt filled 0.57-1.0 of the canvas; a BIGGER canvas
  did not give a bigger figure (the fill fell as the canvas grew). Expect several rolls (giant 6 tries, 54 gens).
- **A hunched pose comes out small:** ten berserker rolls, pose-first prompt (Fable's recipe) and canvases 96-116: every
  stooped one landed 56-64 px, every one in the 66-72 band stood upright. Show the owner the options rather than chase it.
- **Re-make with headroom from the SOUTH view only:** a padded south view as `first_frame_url` (2 gens) keeps the figure;
  a south-east picture given the same way is taken as south, so every rotation turns 45 degrees.
- The approved picture as the style image carried the script fixes (steel cuffs, teal helm, wood haft) by itself: no
  recolour was needed on the big redraws.

### Rimewater, the big foes animated and wired (2026-12-23)
- A stooped man keeps his stoop when the skeleton poses are written by hand; a heavy walk came better from pixminimax than from
  skeleton-v3 (stiff). `set_canvas_size` pads a character's canvas free (no paid rehost).
- A foe with a cast needs it in THREE views (`<clip>_front`, `<clip>_back` in its game json), or it snaps side-on up and down
  the road. These take that view's walk anchor (`art/hordes/rime/scripts/anchor.py`).
- A cast the engine keeps no clock for can keep its own: `pace: <ms>` on the cast (picture only).
- One man in two states (berserker / berserkerRage) shares his attack clip AND its anchor: copy it, don't re-measure off the run.
- **A caster casts WALKING on the march, standing only when held** (owner, 2026-12-23): `<clip>Walk`, `_front`, `_back` in the game
  json. Free by script when cast and walk share a view's drawing (`art/hordes/rime/scripts/cast-walk.py`): the walk's rows below the
  belt / hem, the cast above, held things (staff, drum, beater) whole from the cast. 17 frames = two walk cycles, so the first and
  last are the same contact frame and the peak keeps its fraction.
- **PixelLab can dim a whole back view** (the huscarl: cream #f6e7d0 came back #b8aca3, a flat sheet). Compare the mean colour of each
  material, side against back, before showing a foe; fix with a ramp map, and give a big empty cloak 3 folds that follow its edges.


### Greenwood finishing pass (2026-12-23)
- A riderless mount for a death crumble needs no animation: one still a view (the crumble draws walk frame 0 in the view
  it died in). Inpaint the rider out of the rider's own frames (`inpaint_image_pro_flash`, 6 generations a view, a rect
  over the rider plus a thick line over the lance); a lance end outside the mask comes back as a stick: erase thin
  runs separated from the body by script.
- PixelLab heads are tiny and their eyes are often one dull amber or dark pixel, which `boneify`'s red test misses: give
  the figure a PIX `eyes` hint (`amber` / `dark`, rigs.js) and check all three views; the back view never gets eyes.
- Measure height against the HEROES in the same switch state (rigFrame walk 0, `?oldheroes=1` for the old): the whole
  new set grew ~10% together, so a foe ~10% taller than its old sculpt is in proportion.

### Crisp stills into moving clips (Greenwood troll and orc, 2026-12-23)

- The crisp `edit_image_pro_flash` pass works per VIEW (side, south, north), 5-6 generations each, two seeds a view at most.
  Name the tones ("exactly four flat tones, pale lit tone on the upper left of each muscle"); "no speckles, no noise" stops
  the pale confetti the first wording gave the troll.
- Then put every view and frame on ONE set of hard ramps by script (`art/hordes/greenwood/scripts/crisp_pal.py`: colour class
  first, then nearest brightness): it keeps the views the same green and stops frames going soft again.
- Animate with `pixminimax`, `custom_start_frame` AND `end_frame` = the crisp still: 1 generation a clip, stays crisp, loops.
  skeleton-v3 can't take a custom still.
- Prompts that worked: toward us "one foot is always on the ground, he never jumps" (else he hops); from behind "the weapon
  stays hidden in front of his body"; side "his near fist grips the handle the whole time" (else it changes hands); an
  overhead blow "sideways past his hip and up over his near shoulder" (else the weapon crosses his face). Dust and streaks
  come anyway: drop the smear frame, remove loose pieces by script.
- Look at where the EYE sits before painting it: find the dark brow line and paint under it, never off one matched patch.

### Redrawing a foe bigger (Greenwood, 2026-12-23)
- PixelLab copies the STYLE IMAGE's figure size more than the canvas: the approved picture as style image gave 59-65 px on
  any canvas (80-96). What worked for the brutes: the first good try (approved design, ~60 px) trimmed and used as the
  style image on a slightly bigger canvas (88 gave 70-75). For the troll the canvas alone worked but jumped about
  (120: 81, 128: 86, 140: 74, 148: 92): try two sizes and keep the closest.
- A weapon that hangs below the feet (the troll's club, the Ironclad's blade from the front) breaks the lowest-pixel anchor:
  give that view a fixed `oy` read off the feet, and walk + attack on one canvas share one `ox`/`oy`.
- A taller attack box set the figure's box ground line for every clip, so walk frames rode high in `pixSprite` (health
  bar, icons, death crumble): fixed in rigs.js for all sheet figures.

**Casts on the move (the Greenwood, 2026-12-23).** Try the cheap way first: the walk's rows from the hem down under the standing cast's rows
(the shaman; hide the walk's own staff, keep one hem). A long cast comes from KEY POSES: one still of the rest pose and one of the peak
(rest -> peak 4 frames taking a step, peak -> peak 8 frames marching a stride, peak -> rest 4 frames taking a step), joined so the steps
alternate left / right. A single prompt for the whole thing left the horn floating with no hand on it. Two prompt traps: "no sparks" PAINTS
sparks (leave the word out), and check from behind that the weapon stays in the same hand as in the other views (the first back horn
swapped the sword over). Lay every clip's frame 0 on the walk's frame 0 and give it the walk's anchor, so nobody jumps.
**Bosses picked (owner, 2026-12-24, on the sheet):** the Hollow King = B's body with A's flaming sword, at the smaller size, 90 px, 1.5x Aldric
("Yeah b body with sword from A. I like this size here"). The Rime Jarl = A, the man at most 1.5x Aldric, the mammoth stays big, crisp ("Let's see
how that looks"). Both: stills first, animated only after the owner has seen them. The Keening Widow and the Warchief always stop to cast.
**Parked (owner, 2026-12-24):** the Lord Marshal: "Mfer looks like he's dancing when walking. He needs a full redo I think. But leave it for later." The game keeps its current Marshal when the Iron army goes live.
**Merging Iron and Hollow (2026-12-24):** both branches draw a big fighter further off his man in `src/render/enemies.js`. Keep the
Hollow's `ROOM` / `fightRoom` table whole (it has the gryphon's row too) and drop Iron's `lanceRoom`, `LANCE_BACK`, `LANCE_DOWN`; then
look at the 1.2x gryphon against the war-eagle once more, and at the crypt warden's slam. The two have never been seen together.
**The Rime Jarl (owner, 2026-12-24: "animate him. Give him some special attacks too. Be creative!"):** Jarl A small, `art/hordes/rime/jarl/A-small.png`.
Four specials, pictures first, rules after the owner has seen them: Icequake (rear and slam; the engine's `slam`), Whiteout (the trunk's
blizzard; his frost song), Horn of the Clans (`callLanding`), Rimecleaver (the thrown axe; the engine's `hurl`).
**The Hollow King (owner, 2026-12-24: "Pick this one"):** `art/hordes/hollow/king/pick/king-3.png` with its front and back. Specials, pictures first: Rise,
My Court (his summons), Grave Tide (a rolling wave of fire), Soul Tithe (a drain), The Crown Falls (he collapses and re-forms; his death too).
**A back view is not the front's limbs on the back's body** (owner, the Grave Amalgam): arms and feet reach AWAY, so hands sit higher on screen than the elbow,
seen from behind, no nails or spread fingers toward us. **Change a grip by turning the hand only** (owner, the Crypt Warden): never redraw the forearm.
**The Thrall's slower swing** (owner, 2026-12-24): 1300 ms, `atkRate` 850 -> 1100, `atk` 12 -> 15.5 (same harm a second). `--chapter rime --endure` seeds 1/2 flat
in all, but the Jarl's Fjord +17% / +16%: re-check that level when the Rimewater merges.
**The Gryphon Knight stays as he was in the game** (owner, 2026-12-24: "The 'in the game today' model looks so much better"): the 1.2x crisp repaint is
turned down; the 1.2x notes under "Merging Iron and Hollow" no longer apply (no `lanceRoom`). Don't repaint a detailed animal bigger.
**Siege Bombardier: number 1 picked** (owner, 2026-12-24): `art/hordes/iron/pass5/bombardier-1.png` on the balance branch, which animates him. **The Houndmaster is parked** (owner, same day: "Idk if I'm gonna use it"): don't draw or build him unasked.

**PixelLab draws the bodies, we only clean** (owner, 2026-12-24, on the Amalgam's hand-drawn fists from behind: "Homie are
you doing these or is pixel lab", then "Yeah let's use pixel lab always lol"; every session has the rule): arms, hands, faces and capes in motion come from PixelLab (a redrawn or inpainted still, an edited
key pose, then its own animation between them); hand work is for loose pixels, colours, anchors and joins. Say on the sheet when a part is ours.

### The Hollowfen, round 2: bigger and mended (2026-12-23)
Five Opus artists, about 280 generations. Brief `art/hordes/hollow/anim-round2.md`.
- **Redrawing bigger:** use the approved picture, enlarged, only as the LAYOUT, and have PixelLab redraw it at true pixel size with the approved
  one as the reference: same creature, new detail. Text alone drifted (the Crypt Warden took three designs and came out stockier).
- **A hover:** let PixelLab move only the cloth; hold the head and hands from the still by script and add the bob. 1 generation, no flicker.
- **A wrong back view:** redraw the still (`edit_image_pro_flash`), then `animate_with_skeleton_v3` with joints computed from the side gait.
- Put the finished stills back into the character's rotations (`save_to_asset`) before animating, so every clip starts from the right design.
- Weapons smear in heavy swings: stamp the clean weapon back on by script, turned to fit.
- Look for accidental crosses in EVERY view (a belt bone, a four-pointed gem).
- Test on a board BOTH walking and fighting: a render branch put between an `if` and its `else` made every marcher attack.

**"Ok go ahead and get everything into the game! Except the bosses. I'm gonna do another boss focused sheet later."** (owner, 2026-12-24): the five
Iron redraws (Magister C, Crossbowman A, Levy B, Sergeant t2, Unseated t3), the big Grave Amalgam (knuckle walk `north5-low`; `north5` kept) and the new
foes with the balance branch. Out: the Jarl, the Hollow King, the Lord Marshal (saved for the boss sheet), the parked Houndmaster, raft goblin and dragon,
and the Burrower (the owner decides how he arrives).

**The new foes and the balance update went live 2026-12-24** (owner: "And yes push the balance update as well"). The Frost Giant keeps his far leg as it is (owner, same day: "Yeah your frost giant is good"): PixelLab's leg in `art/hordes/rime/leg/` stays unused.
