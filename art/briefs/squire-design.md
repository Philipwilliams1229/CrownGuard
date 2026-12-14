# The roster pilot: Aldric's squire, still designs (2026-12-14)

The owner picked the heroes' followers to go first and Aldric's squire as the pilot (`art/briefs/roster-plan.md`).
This round is the STILL design only: a standing idle, 4 frames. No walk, no attack yet (those come on the shared
rig once a design is picked).

## Read first
1. `art/CHARACTER-DESIGN.md`, ALL of it. It is the rulebook; every rule is an owner's note. Sections 1, 2 and 6
   (the size ladder) decide this job.
2. `art/HERO-DIRECTION.md` (the look, the palette).
3. The hero this squire stands beside is the FINAL Aldric, `concept/hero-rig-aldric.js` `CLIPS.idle` (gold trim on pad and
   shield; owner 2026-12-14: the round-10 `concept/hero-new-aldric.js` is out of date for size and look). The format to copy (`LEGEND`, `CLIPS.idle`
   as literal letter grids). Render it to see him: `node scripts/hero-style-render.mjs mod=concept/hero-new-aldric.js tag=sq_ref_aldric`.
4. Today's squire in the game: `src/render/pix/fig-squire.js` (the garrison knight's body, `fig-garrison.js` variant
   "squire", in Aldric's red, a head smaller). See it: `node scripts/hero-style-render.mjs fig=squire tag=sq_today`.
   Also the garrison knight: `fig=garrison tag=sq_garrison`.

## What the squire is
Aldric's sworn squire: joins the hero at levels 10 and 15 and fights beside him as a knight (blocks foes, sword
blows). Today it is also the Levy's top-tier knight. Plated biped, a SOLDIER on the size ladder: the body about
39-40 art px tall (not the hero's 49), five heads, same 1-px navy line `#050824`, same three-tone ramps (steel,
red, gold, leather from the rulebook), one sun upper left, three-quarter to screen-right like Aldric. Aldric's
colours: steel, his RED as the signature (two or three places), a few gold pixels. He must read as Aldric's man
and as LESS than Aldric: smaller, plainer, less gold, a younger or humbler kit. Keep a sword (the engine's blow
comes from a sword hand) and some kind of shield or none, your choice per option.

## The options (one artist each, your file only)
- **A, today remastered:** today's squire as it is (the garrison knight's plate in Aldric's red), redrawn in the
  new style at soldier size. Closest to the game. File `concept/roster-squire-a.js`, tag `sq_a`.
- **B, open-faced squire:** a young man in a simpler helm with the face showing (a kettle hat or open bascinet),
  mail and a short red surcoat over it, Aldric's colours on a small shield. Face per the rulebook's "Heads and
  faces". File `concept/roster-squire-b.js`, tag `sq_b`.
- **C, the knight-to-be:** half-plate (breastplate, one pauldron), a closed sallet with a short red plume like a
  smaller echo of Aldric's, a red tabard, no shield or a buckler. File `concept/roster-squire-c.js`, tag `sq_c`.

## The clip
`CLIPS.idle`: 4 frames, about 1600 ms. The owner's "middle ground" idle: a 1-px breath of everything above the
belt, a blink if there is a face, and at most ONE soft thing swaying a pixel (plume tip, surcoat hem). Nothing
else moves. Feet on the last row.

## Check before you report
- `node scripts/hero-style-render.mjs mod=concept/roster-squire-<x>.js tag=sq_<x>` prints "checks ok" and the
  figure's height (want ~39-40 body + headgear).
- Look at `.shots/hs_sq_<x>_sheet.png` at 1x and 2x first. Side by side with Aldric (`hs_sq_ref_aldric_sheet.png`):
  same line weight, same darkness, clearly shorter, clearly his man. "If it looks like it came from another game,
  it is wrong."
- The rulebook's drawing rules 1-13: one garment no inner line, neighbours apart in value, hands 2-3 px blocks
  holding what they hold, plain block feet, no cross-like marks (check the shield and tabard at 1x).
- Your own drawing: no tracing.

## Report
Under 15 lines: file, tag, height x width, what you chose, the weak spots in plain words ("NOT CHECKED" for
anything you did not look at). Concepts only: nothing in `src/` changes. Stay inside the repo. No git commands
that change anything. Scratch files in `scratchpad/sq_<x>/` (the repo's), shots only in `.shots/` with your tag.
