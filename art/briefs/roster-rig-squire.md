# The roster pilot, step 2: Aldric's squire on the game's skeleton (2026-12-14)

The owner picked the squire's design: `concept/roster-squire-a.js` ("today remasterd is good", the sword one straight
line, carried LOW at the hip, the hilt on the blade's slant: owner, after trying upright: "just leave it as before, but make the hilt slant the same as the sword"). Now he MOVES: idle, walk, toward us, away from us, attack. This is the pilot for
the whole roster: write down what was hard and what the rulebook was missing.

## Read first
1. `art/CHARACTER-DESIGN.md`, all of it (section 3 is this job).
2. `art/briefs/hero-rig-artist.md` (the hero artists' brief: the one rule, the file shape, checks, the later passes'
   lessons). Everything in it holds here except where this file says otherwise.
3. `concept/hero-rig.js` (the shared rig) and `concept/rig-kit.js` (the shared helpers: USE them; never copy a hero's
   private version).
4. **The worked example to build from: `concept/hero-rig-aldric.js`** (a plated man carrying a sword upright, the
   squire's master) and its page https://claude.ai/artifact/Dm6qs4RFW63379xU75JX3w. Start your file as a copy of its
   structure and re-tune it to the squire's smaller build. `concept/hero-rig-hale.js` has the open face and the
   tabard-like cloth.
5. The game's figure you take the poses from: `src/render/pix/fig-squire.js` = `fig-garrison.js` variant "squire"
   (its `CLIPS.idle / walk / attack` pose functions, bones `scaled(HUMAN, 0.95, ...)`, its `-views.js` for toward /
   away). Keep its walk ms, its attack's frame count and ms, and its strike at phase `hit` 0.5 (pixrigs.js `PIX.squire`):
   the engine lands the blow there.

## What you make: `concept/hero-rig-squire.js`
(Named like the heroes' so every tool finds it: `hero-rig-check`, `hero-rig-play.py`, `hero-rig-hash`, `hero-rig-page`.)
`LEGEND` (the design's), `BONES`, `FX`, `PROBLEMS`, `CLIPS`:
- **idle**: the owner's middle-ground idle for followers: 4 frames, ~1600 ms: a 1-px breath above the belt, a blink,
  the plume tip swaying a pixel. The design's own idle IS the target: match it.
- **walk** (side, facing RIGHT), **front** (toward us), **back** (away): the game figure's walk, 8 frames. The sword
  is carried LOW and relaxed while walking (the whole sword one straight line, hilt included). Toward / away: `KIT.liftLegs` (with
  `KIT.HALE_LEGS` or your own numbers for a plated man), `KIT.makeCalm`, the end-on feet (`KIT.endOnFoot("sabaton")`
  or his own boots), a FACE-ON head drawn for toward-us, a back-of-head + tabard for away.
- **attack** (side): the game figure's keys, blended in from the idle (`KIT.fromIdle`), the swing showing in the trunk
  and head, feet planted, the blade ONE straight drawing from the fist every frame.
Size: the design's (body ~41, ~45 with the plume). He is a soldier: smaller than Aldric. Keep the design's tones.

## Checks before you report (all of them)
- `node scripts/hero-rig-check.mjs squire`: 0 problems.
- (Python tools: this Mac has no Pillow in its own python3; use `/private/tmp/claude-501/s/484400080798/scratchpad/venv/bin/python` in place of `python3`.)
- `python3 scripts/hero-rig-play.py squire`: look at the GIFs PLAYING at 1x, 2x, 4x: feet plant and pass, one bob a
  step, the sword stays in the fist, nothing pops or floats.
- `python3 scripts/hero-rig-compare.py squire` (game figure over yours, same zoom) and beside the final Aldric.
- Idle beside the still design (`node scripts/hero-style-render.mjs mod=concept/roster-squire-a.js tag=sq_a`): same
  figure, no drift.
- No cross-like shape in any frame (the sword's guard during the swing especially).

## Report (under 15 lines)
File, clips (frames / ms), what you took from Aldric and what you changed, weak spots in plain words ("NOT CHECKED"
for anything not looked at), and A NOTE FOR THE RULEBOOK: what was missing or slow, so the next figure goes faster.
Concepts only: nothing in `src/`. Stay inside the repo. No git commands that change anything. Scratch in
`scratchpad/sq_rig/`, shots in `.shots/` with prefix `sqr_`.
