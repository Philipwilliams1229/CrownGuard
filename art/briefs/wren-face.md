# Wren's side face round (owner, 2026-12-14: "go with the long braid. sick. Can we do a similar style round for her face in the side views? i like it from the front but the side needs work. 3 new, 1 remastered.")

Read first: `art/HERO-DIRECTION.md` (the look; "Faces: eyes are more than dots" and the draft face rules: a 2-px navy lash
over 2 px of eye, a light glint + green iris, a muted rose mouth, never a mirrored face, only big marks read at 1x),
`art/briefs/hero-rig.md` ("Wren's own session" at the end), then `concept/hero-rig-wren-v14.js` (Wren as approved, with
the braid) and `concept/hero-rig.js`. Her FRONT face (`front` clip, the walk toward us) is what the owner likes: match its
quality, its skin tones (s / S / k), its green eyes and rose mouth.

## What is wrong today (the lead's read of the side head, `HEAD` / `HEAD_BLINK` in the file)
The face's front edge is one straight vertical navy line (forehead, nose, mouth and chin in one flat column, so no
profile reads), the chin and jaw are a square block, the two eyes sit side by side as if seen from the front while the
head is turned, and the cheek is one flat tone: it reads as a mask stuck on the side of the head.

## Your job
1. `cp concept/hero-rig-wren-v14.js concept/hero-rig-wren-face-<x>.js`; work ONLY in that file; change ONLY the side head
   (the face, and the hair / hat pixels right round it if the new face needs them): every side clip uses it (walk, idle
   with its blink, attack, volley, heart). Hat (shape, height, feather), braid, body and every motion stay as they are
   (pixel diff against v14: only head pixels may differ; front and back clips identical).
2. The head keeps its size and its place on the neck (the stamp's anchor), the hat sits as it does, the braid still
   leaves from the nape. Keep the blink frame (HEAD_BLINK) consistent with the open face.
3. Light from the upper left: she faces screen-right, so the lit side of the face is the far (right) cheek's top only
   where the drawing calls for it; keep it simple: 3 skin tones, flat, hard edges.
4. Check: `node scripts/hero-rig-check.mjs wren-face-<x>` -> 0 problems; render `node scripts/hero-style-render.mjs
   mod=concept/hero-rig-wren-face-<x>.js tag=rigwrenface<x>`; look at the side heads at 8-10x AND whole figures at 1x and
   3x beside `rigwrenv14` (render v14 with that tag), and at her front face for the match. Fix what you see before
   reporting. Stay inside the repo; no git commands that change anything; nothing in `src/`.

## Report (short, plain words)
What the face is, how it reads at 1x / 3x / zoomed, the checker result, honest weak spots.

## Round 2 (owner on A2: "ah now the chin is too short. Find a middle ground. And the nose is still long, you just brought up the cheek to match. Give me 3 interpretations of these directions")
History: `face-a.js` (chin too long, mouth not visible, nose too long), `face-a2.js` (chin a row shorter: now TOO short;
2-px rose mouth: keep; nose "smaller" only because the cheek line was raised next to it: the nose itself is still long).
Each version starts from `concept/hero-rig-wren-face-a2.js`, file `concept/hero-rig-wren-face-a3-<n>.js`, tag `rigwrenfacea3<n>`.
- CHIN: a middle ground between A's and A2's (look at both at 14x; a whole row is the step, so the middle comes from shape:
  where the chin's point sits, how soon the jaw turns back, the underside's slope).
- NOSE: truly shorter: the distance from the eye line down to the tip is less (the tip higher, nearer the eyes), the bump
  small; do NOT just move the cheek or face edge to hide it. Measure it: rows from the lash to the nose tip, A2 vs yours.
- MOUTH: keep 2 px of rose, visible, under the nose.
- Everything else as A2; check `node scripts/hero-rig-check.mjs wren-face-a3-<n>` 0 problems; look at the head at 14x
  beside face-a, face-a2 and her FRONT face, and at 1x / 3x. Report: rows lash-to-nose-tip and chin length, A / A2 / yours.
