---
name: figure-rig
description: Draw and animate a Crownguard character in the new hand-pixelled style (heroes, followers, soldiers, tower crews, foes, bosses) on the game's own skeleton, check it, show it to the owner on a page, and work through the owner's notes until it is signed off. Use for any new or redrawn figure, a group of figures done together, or owner notes on a figure. To put a signed-off figure into the game use figure-into-game; for wide A/B/C options of an effect or hall use concept-round.
---

# A figure in the new style, from still to signed off

**Since 2026-12-24 PixelLab draws the figures** (`notes/heroes-look.md`, `notes/foes-look.md`, `art/pixellab/PIXELLAB-GUIDE.md`): read those
first, and use this skill only for figures already in the hand-pixelled style (the heroes' followers) or when the owner asks for it.
The rulebook is `art/CHARACTER-DESIGN.md`: read ALL of it first; this skill is the order of work and the tools.
Worked examples: the five heroes (`concept/hero-rig-<aldric|wren|osric|hale|ysolde>.js`) and the five followers
(`concept/hero-rig-<squire|archer|templar|watchman|apprentice>.js`, stills `concept/roster-<name>.js`). The briefs that
produced them: `art/briefs/hero-rig-artist.md`, `art/briefs/roster-followers.md` (reuse its shape for a new group).

## Who draws
- Opus artists only (`subagent_type: "artist"`, `model: "opus"`), ONE figure (one file) each. No Sonnet; Fable only
  when the owner asks. The lead reviews, never draws whole figures.
- Several figures: one artist or session per figure, ALL at once, on ONE shared brief, then checked together on ONE
  page (owner, followers: "start a subsession for each one ... i will check them together").
- Each brief names the files the artist owns (`concept/roster-<p>.js`, `concept/hero-rig-<p>.js`, their `-vN.js`
  copies, `scratchpad/<p>/`, `.shots/` with its prefix), says "run no git command that changes anything", "nothing in
  `src/` changes", "never search outside the repo", and asks for a report under 20 lines with weak spots in plain
  words ("NOT CHECKED" where it did not look).

## The order of work
1. **Start from the nearest finished figure**, never from scratch: a soldier, crewman or man-sized foe from the
   follower nearest it, a big figure from the hero nearest it. Import `concept/rig-kit.js` (standTall, liftLegs,
   shoulderSway, makeCalm, fromIdle, pauldron, endOnFoot); never copy a hero's private helper.
2. **The still** (`concept/roster-<p>.js`): today's figure redrawn at its size class (rulebook section 6). An
   options round (3 designs) only for a pilot or when the owner asks; a figure the owner already likes is REMASTERED.
   Decide how the weapon is carried and how it looks end-on before rigging.
   `node scripts/hero-style-render.mjs mod=concept/roster-<p>.js tag=<p>`; today's figure:
   `node scripts/hero-style-render.mjs fig=<figure> tag=<p>_today clips=idle,walk,<attack clip> [variant=]`.
3. **The animation** (`concept/hero-rig-<p>.js`): idle (4 frames for soldiers, 8 for heroes), walk, front, back (8f,
   the game figure's walk ms), and the attack under the game's OWN clip name, frame count, ms and `hit`, so the
   engine's timing holds. A shooter's arrow / orb / bolt leaves where the drawing lets it go on the hit frame.
4. **Checks, all of them, before anyone sees it:**
   - `node scripts/hero-rig-check.mjs <p>`: 0 problems; answer every "may come apart" warning by LOOKING at that frame.
   - Every attack frame alone at 4x (the wind-up is where pieces come apart).
   - Playing, at 1x, 2x, 4x: render the rig file first (`node scripts/hero-style-render.mjs mod=concept/hero-rig-<p>.js
     tag=rig<p>`), then `<venv>/bin/python scripts/hero-rig-play.py <p>` (GIFs and onion sheets; this Mac's python3 has no Pillow:
     `python3 -m venv <scratchpad>/venv && <scratchpad>/venv/bin/pip install pillow`).
   - Beside today's figure and beside the FINAL file of its nearest hero / follower (`CLIPS.idle` of the rig file).
   - Changed the kit or `concept/hero-rig.js`? `node scripts/hero-rig-hash.mjs` must show every hero clip unchanged.
5. **Freeze** what the owner will see: copy each file to `-vN.js` before the page goes up.
6. **The page**: `node scripts/concept-page.mjs notes=art/briefs/<group>-notes.json out=<scratchpad>/<group>/index.html`
   (strips are `.shots/hs_<tag>_<clip>.png` + `_meta.json`, written by `hero-style-render.mjs`; `groups` for a tab
   per figure; today's figure after each new one). Heroes had `scripts/hero-rig-page.mjs`. Publish it as a private
   Artifact with publish_files, pictures inside the page. Weak spots labelled in plain words.

## The owner's notes
- Repeat back any unclear word before drawing ("should" was "shoulder"); screen-left / screen-right too.
- Fix only the part a note names ("i was just talking about the grip, not the shoulder"), but CHECK the same fault on
  every figure in the group and fix it where it is wrong.
- Turn every note into a rule in `art/CHARACTER-DESIGN.md` (with the owner's words) in the same commit.
- Show changes as before | after (the frozen `-vN` against now), one page; a change under ~3 px needs the pair.
- Signed off = done: never touch it again unasked. Record the current version in `art/briefs/roster-plan.md`.

## Rules that bite every time
No religious or cross-like symbols (check at 1x). Every drawing our own. Nothing floats or comes apart in any
frame. Standing knees straight. Feet under the hips end-on. A long weapon's grip depth by view (rulebook, "How a
hand holds a long weapon"). The carrying shoulder at rest. A caster's light painted on the caster.
