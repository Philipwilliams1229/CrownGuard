---
name: bridge-review
description: Check, fix or review any bridge in Crownguard against the bridge rulebook (art/BRIDGES.md). Use for any task that draws, redraws, moves, briefs or reviews a bridge, a river crossing, its supports or the walkers on it, in any chapter.
---

# Bridge review

The owner, after sending bridges back round after round, made `art/BRIDGES.md` the law for every bridge.
Read it first, every time: the engine numbers a bridge must fit, the physics, the owner's decisions and the
9-question checklist. This skill is the loop that applies it. The boards the bridges stand on (which chapter is on the
overhaul, `PLANS`, `KINDS`): `notes/boards-and-scenery.md`.

## 1. Know what you are touching

- Painters (one per chapter, never a fourth unasked): Greenwood `src/render/overhaul/bridges.js` +
  `bridge-bake.js` (`KINDS` per realm), Iron `src/render/overhaul/iron/bridges.js` (`planSpans`), Hollowfen and
  Rimewater `src/render/bridge.js` (`piersOf`, `stoneFace`, the timber piles and bents).
- The span itself comes from `BRIDGES` in `src/data/terrain.js`: found where the road's centre line is wet,
  CENTRED on all the water the road crosses over its full width, plus 8 each side. Every painter lays its
  supports mirrored about the span's middle (u = 0). Changing the span changes the engine (barricade refusals,
  floods, puddles, boats under it): run a sim before and after (`node scripts/sim.mjs --level ir3 --endure
  --seed 1`, and a Hollow board such as `drownholm`).
- The owner's decisions (2026-11-30): supports mirrored, the boats' middle opening clear and the widest; ONE long
  span when the water cannot take three equal boat-wide arches; no corner footings on a stone span across the
  screen; walkers' feet kept on a deck narrower than the road (`deckPose`, draw.js `onDeck`).

## 2. Look at every bridge involved

```bash
npm run dev            # if http://localhost:5173 does not answer
node scripts/bridge-sheet.mjs only=<realm,...> stage=1
```

`.shots/bridges/<realm>_<k>.png` is each span with its banks; `<realm>_<k>_walkers.png` puts a goblin on every
lane of the deck. Without `only=` it shoots all 42 spans (slow; use it for a sweep). Look at every picture, not one
example.

## 3. Answer the checklist, span by span

`art/BRIDGES.md` section 8, nine questions: load path, shore to shore, corners, land in the water, on the path,
boats (a clear opening 18-20 wide on the river's middle, 8 headroom), walkers (feet on the deck all the way,
behind the near rail), supports (vertical, standing in water or on the abutment, mirrored), camera. A "no" is a
fault to fix or report BLOCKED with the shot; never a shrugged weak spot.

Numbers help where the eye cannot: in a lab page's `page.evaluate`, read `BRIDGES`, `inRiver`, the painter's own
plan (overhaul: `planSpan(b, kind)` gives `lo, hi, A, B, hw, z(u), bents`) and `OVH.deckLift`, and check the deck
covers the water across the road's width, the bents leave a centred 19 opening, and the lift curve matches the
drawn deck. Import modules the way `ovh-millrace.html`'s `loaded()` does: a plain `import("/src/...")` of a file
the dev server has re-served as `?t=` is a SECOND, empty copy (empty `BRIDGES`, unregistered slots) and makes
every check lie.

## 4. Fix, then prove it

- Edit the painter for that chapter; keep every other chapter's bridges unchanged unless the rule is general.
- `node --check` the file after each edit.
- Show each fixed span as a before | after with the `before-after` skill (`base=<the commit before the fix>`, or a
  lab switch such as `pose=0` for the walker fix). Stage what you fixed (`stage=K` for walkers) so the BEFORE shows
  the fault.
- Rerun `bridge-sheet.mjs` on the realms you touched and answer the checklist again.
- If the fix changes `terrain.js` (the span), run the sims before and after and report both.

## 5. Report and keep the rulebook current

Report per span: what failed, what changed, the pair, and anything NOT CHECKED (a skiff actually passing under
is not shot by these tools; say so). When the owner decides something new about bridges, add it to
`art/BRIDGES.md` (the decisions list and the table) and to `notes/boards-and-scenery.md` "Bridges follow one rulebook" in the same
commit. Artists briefed on a bridge get `art/BRIDGES.md` and this skill's checklist; the artist profile already
requires the section 8 answers in their report.
