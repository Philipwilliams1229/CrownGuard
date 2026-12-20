# Brief: the hordes redone with PixelLab, one chapter a session (2026-12-20)

The owner, after the five PixelLab heroes went in: "I want to use that design to start working on the hordes.
Greenwood vale first, then rimewater, then hallowfen, then iron marches ... a new session for each one. We'll start
by generating the default side facing sprite for each, and then if they do not meet my standards we'll go into the
3 tries for each so we can find the right direction. Sonnet subagents to run the stuff through PixelLab."

You are ONE chapter's session. Your chapter is named in your first message. Read this whole file, then do your
chapter's part. The sessions run ONE AT A TIME, in this order: Greenwood, Rimewater, Hollowfen, Iron Marches. The
next one starts only after the owner signs off the one before.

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

1. `CLAUDE.md`: "Several sessions at once", "Who does what", "Ysolde is PixelLab's own figure", "Every hero redone with
   PixelLab".
2. `art/pixellab/PIXELLAB-GUIDE.md`, all of it (the tools, the rules that cost a round each, the hero recipe).
3. `art/pixellab/heroes/README.md`: the owner's art direction ("a dark fantasy vibe but with brighter color
   direction ... medieval fair vibes for the colors"). The hordes follow the same direction, as foes: menacing,
   battle-worn, but in saturated colours, never muddy or grimdark-brown.
4. `art/STYLE-GUIDE.md` "The three armies' colours" (keep each chapter's colours in look A; no foe may wear the crown's blue and gold, the player's own colours) and
   `art/CHARACTER-DESIGN.md` "The size ladder".
5. The `.skills`: `concept-round` (how a round runs and its page, `scripts/concept-page.mjs`).

## The look to match

The five heroes ARE the style: `art/heroes/<hero>-pixellab/frames/` (their south-east walk / idle frames, at true
pixel size) are the style pictures. Upload one or two (Ysolde's is the one every hero was matched to; for armoured
foes add Aldric's or Hale's) with `get_upload_url` + `curl -F file=@<png> <url>` and give them as the style image on
every generation: outline, palette weight, shading, proportions. Never upload anyone else's pictures (stock examples
the owner sends are described in words).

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
- **One PixelLab account, 10 jobs at once for everyone:** each agent keeps at most 3 jobs running and starts them at
  least 8 s apart. A job refused with "wait longer" is not charged: wait and retry.
- **Pilot first:** one foe (the chapter's commonest, e.g. the goblin) through A and B, checked by you, before the rest
  start. Pick the cheapest tool that meets the standard (try `create_character_pro_flash` with one direction, and
  `create_image_pro_from_style`; report the cost of each). Note what worked in "Lessons" below.
- **Before the owner sees a weak picture:** a Fable advisor (`subagent_type: "advisor"`, `model: "fable"`) looks at it
  and says how to fix it; an agent tries the fix; the page shows both if the fix is not clearly better.
- **Budget:** check `get_balance` before you start and on every report. About 250 generations for a chapter's first
  pass; stop and ask before 400. The month's 5,000 refill on 2027-01-15 (3,403 were left when this was written).

## The page for the owner

One private Artifact per pass (the concept-round skill; pictures inlined as WebP data, see CLAUDE.md "Concept pages
carry their pictures INSIDE the page"; test it served alone). Per foe, one row: TODAY's figure (its side walk frame,
`concept-render.mjs`), A, B, and a hero standing beside them for scale: each at true size AND at 4x (nearest
neighbour). Name each picture plainly. End the page with ONE ask: "Which foes meet your standard as they are, and
which go to three tries?" (a note box per foe is welcome: `db` feedback, as the views page did). The owner reads on a
phone: plain words, no jargon.

## Files and git

- **You own:** `art/hordes/<chapter>/` (pictures, `ids.json`, notes), your shots in `.shots/hrd<chapter>_*`, scratch in
  your scratchpad. Nothing in `src/` this pass: nothing goes into the game until the owner approves a design and says
  so (that is a later phase, on the heroes' recipe).
- Commit to your own branch only, staging your own paths. Push only that branch. Never push or merge `main`.
- At the end, append what you learned to "Lessons" below (what tool, prompts and sizes worked, what failed, the
  cost), so the next chapter's session starts ahead. Keep CLAUDE.md current in the same commit (a short section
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
The Iron Kingdom's army. Colours: Iron's (oxblood and dark steel; the army got heavier on 2026-11-27). Eleven foes:
levy, crossbow (Crossbowman), sergeant (Knight-Sergeant), cavalier (mounted knight; the riderless horse
`cavalierMount` / `loosehorse` follows from its design), chaplain (Battle Chaplain), magister (Aegis Magister with
the caged-crystal staff), ram (Siege Ram: a MAGIC machine now, no crew, the ward crystal in an iron cage; wide as the
road), gryphon (Gryphon Knight, flies), unhorsed (Unhorsed Knight: the cavalier's knight on foot) and unseated
(Unseated Knight: the gryphon's knight on foot): design these two from their mounted knights' looks.

## Lessons (each chapter's session adds here)

(none yet)
