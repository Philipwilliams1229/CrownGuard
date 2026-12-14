# Heroes facing left: true drawings, not a mirror (owner, 2026-12-14) — DROPPED

**Dropped the same day** (owner: "lets drop it acvtually. ive never noticed it lol so im sure its fine"): facing left stays a
mirror for the heroes and the whole roster. The drawings made for Aldric, Wren and Osric and the game wiring were taken
back out (they are in git history, commits 9886bf3.."WIP (paused by the owner)"). The owner: "maybe well do the five later, but im tired of micromanaging them for now". Aldric's, Wren's and Osric's finished left clips and the wiring are at commit 7f63f45 to pick up from. Don't redo this unasked. What it showed:
with the weapon truly on the far side, attacks read weaker facing left (the sword hides behind the shield).

The owner, seeing the five new heroes in the game: "big issue we didnt see cause testing pages didnt have it. the
right and left view are mirrored, so the weapons switch from left to right hands."

Today the game mirrors every side clip when a hero faces left, so Aldric's sword jumps to his other hand, his shield
to the other arm, Hale's half-cape to the other shoulder, and so on. The fix: every sideways clip gets a LEFT-facing
version of its own, with everything on the same side of the BODY as when he faces right.

Read first: `art/CHARACTER-DESIGN.md`, `art/briefs/hero-rig.md` (your hero's own section and the pass rules),
`concept/hero-rig.js` (the shared rig; read only, do not edit it).

## Your job (one hero, one artist)

You own `concept/hero-rig-<hero>.js` only (and, if your budget allows at the end, `concept/hero-rig-<hero>-cut.js`).
Edit nothing else. Run no git command that changes anything. Stay inside the repo.

1. **The truth is the hero as signed off:** his right-facing side clips and his `front` / `back` views. Work out from
   them which hand holds what and which side of the body each one-sided thing is on (weapon, shield, book, cape,
   feather, braid, quiver, bow, pouch, pauldron, anything not symmetric). Write that list at the top of your report.
2. **Add a left-facing clip for every sideways clip** in the module's `CLIPS`, under the same name plus `L`:
   `idleL`, `walkL`, `attackL`, and both abilities (`slamL`, `chargeL`, `volleyL`, ... whatever yours are called), and any
   other side clip your module exports (`stand`, `spin`...). NOT `front` / `back` (they are not mirrored in the game).
   A left clip is the finished drawing FACING LEFT (the game will draw it as is, no flip). Same frame count, same `ms`,
   same timing, same motion as the right clip, the same pose seen from his other side.
3. **What must be true in every left frame:**
   - each held thing is in the SAME hand as facing right (so, facing left, what was on the near arm is now on the far
     arm, behind the body where the body covers it, and the other arm is the near one, in front);
   - every one-sided piece of kit is on the same side of his body as facing right;
   - the depth order is right for the new near / far sides (a far-arm weapon passes BEHIND the torso; a shield on what
     is now the near arm sits in front of it; hide by drawing order, never by deleting);
   - the weapon is the same drawing, in the fist, the same length; no floating parts; feet on the ground line;
   - the light still comes from the UPPER LEFT, as in every other drawing (the tones the rig lays must be laid for the
     left-facing shape, not mirrored after; re-tone hand-pixelled stamps for the left-facing head and torso). If a stamp
     you could not re-tone is left with mirrored light, say exactly which in your report: "NOT DONE: ...".
   - no new colours; nothing cross-like; the face matches the right-facing one feature for feature.
4. **Do not change one pixel of any existing clip.** Before you start, save the existing clips' frames
   (`node -e` importing the module and writing `JSON.stringify(CLIPS)` to your scratch folder); at the end prove every
   existing clip is identical, and say so in the report.
5. How you build it is yours to choose. The likely road: the same poses on the rig, drawn with x negated and the near /
   far roles of the arms (and of whatever each carries) swapped, left-facing stamps for head and torso. Any helper goes
   in your own file. Keep the anchor fields `bake()` records correct for the new clips (`ox`, `ground`: the feet's
   centre column and the ground line; the game stands him by them).
6. **Check:** `node scripts/hero-rig-check.mjs <hero>` must print 0 problems with the new clips in. Look at every left
   clip beside its right clip, whole figure, at game size and at 4x (`python3 scripts/hero-rig-play.py <hero>` for
   sheets and GIFs; `node scripts/hero-style-render.mjs` if you need a strip). Two look-fix passes at most.
7. Scratch files in `scratchpad/left-<hero>/` (gitignored). Delete big scratch PNGs when done.

## Report (short)

- The one-sided list (what is in which hand / on which side).
- The clips added, each with frame count and box.
- Proof the old clips are unchanged; the check's result.
- Paths of one sheet per clip showing right | left side by side.
- Anything NOT DONE, NOT CHECKED or weak, in plain words. Never leave a weak spot unsaid.

Budget: about 120 tool calls.
