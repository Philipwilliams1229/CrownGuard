# WebGL renderer behind a Display switch (kickoff brief)

Owner request (2026-11-26, restated 2026-12-19): "the webgl sounds like the right move right now."
The owner's iPhone gets very hot after ~10 minutes of play. Start now; their weekly usage has reset.

## Why

The engine is cheap (`sim.mjs --perf`: 0.2-0.5 ms a tick with 270 foes). The heat is the DRAWING:
the board is repainted by the CPU with Canvas 2D at up to 60 fps, and the biggest pixel cost left is
a handful of whole-board passes (the Blood Moon's three blended layers, the time-of-day grade, the
realm's grade layer / vignette, fog and other weather). Figures, halls and scenery are already baked
canvases that are only stamped, so they are cheap; the PixelLab heroes are the same kind of stamp.
CLAUDE.md has the measurements ("A cooler phone", "Frame timings on the device") and the audio
pile-up findings. Read them first.

An iOS app (Capacitor) runs the SAME WKWebView, so the app alone changes nothing; WebGL helps the
web build and the app alike (WebGL2 is available on iOS 17+).

## The plan (agreed with the owner)

1. **Keep** the engine, the bakes, the UI and all the art untouched. Nothing under `src/engine/`,
   `src/data/`, the figure / hall / scenery painters changes.
2. **Hand only the final compositing to the GPU.** The baked canvases become textures drawn from a
   per-frame draw list. The whole-board passes (Blood Moon shade / rake, `daygrade.js`, the grade
   layer in `atmosphere.js` `gradeLayer`, fog / weather, vignette) become shaders. These are the part
   most likely to cut the heat.
3. **A Display switch** (Settings > Display, `src/data/prefs.js`): old Canvas 2D vs WebGL, so the owner
   can feel the difference on their iPhone. Default stays Canvas 2D until the owner says otherwise.
   The old renderer must keep working untouched (it is the fallback and the reference).
4. **It must look identical** to the Canvas 2D renderer. Compare side by side in a lab before the
   owner sees anything (see "Checking" below). Pixel-identical where possible; where a blend cannot
   match exactly, say so with numbers.
5. It ships in the Capacitor app unchanged. Do not touch `capacitor.config.ts`, the appId, or `ios/`.
6. Only if it still runs hot do we discuss Godot (WebGL textures and shaders carry over to it).

## Read first

- `CLAUDE.md`: "A cooler phone" (pacing, `k2` signature, crowd LOD, what is NOT done), "The phone crash
  audit" (frame timings, `perfmark.js` passes: ground / under / prep / actors / castle / fx / light /
  weather / grade), "The drawn map runs past the board" (`view.js` `VIEW`, one battle canvas over the
  whole play cell), "The Blood Moon", "The time of day", "Weather brief on the level card".
- `art/STYLE-GUIDE.md` for the look rules and performance notes.
- `src/render/draw.js` (the frame's order of passes), `src/render/perfmark.js`, `src/render/view.js`,
  `src/render/atmosphere.js`, `src/render/bloodmoon.js`, `src/render/daygrade.js`,
  `src/render/weatherfx.js`, `src/render/nightlight.js`, `src/render/sunset.js`.
- Rules that bite: figures draw at one fixed 0.5 board px an art px; never squash range rings; keep
  painters pixel-identical at noon (`DAY.on` guards); `release(cv)` hands dead canvases back (iOS memory).

## Suggested order

1. Measure first: in headless Chromium, with the frozen Bellmarsh Blood Moon fight used before
   (6 halls, 290 foes), record per-pass ms with `perfmark.js` so there is a baseline. Software
   Chromium timings are noisy and NOT a phone: use them to compare old vs new in one page only.
2. Build a thin WebGL layer: a texture cache for the baked canvases (upload once, free with `release`),
   a sprite batcher, and the draw list the existing painters can feed. Start with ONE pass end to end
   (the grade / vignette layer, then the Blood Moon) behind the switch and prove it matches.
3. Move the remaining whole-board passes one at a time, each with its own side-by-side check.
4. Then the sprite stamping itself (figures, halls, scenery, effects) if the measurements say it pays.
5. Memory: textures count against iOS limits. Budget them like `BAKE_BUDGET`; free on level change.
6. Fallback: if WebGL2 or context creation fails, or the context is lost, drop to Canvas 2D silently
   and log it to the crash recorder (`src/native/crashlog.js`).

## Checking

- Side-by-side pairs from the real game: the `before-after` skill (`scripts/before-after.mjs`), and
  `board-shots` for whole boards at several suns, a storm and the Blood Moon. `view-shot.mjs` for a
  tall (iPad) view with the margin. The cloud container has a headless Chromium (Playwright, software
  WebGL); do not run `playwright install`.
- Cover: noon and the golden hour, an eastern sun, a storm, fog, the Blood Moon, the Ember Wastes
  (`glow` path), a tall iPad-size view and a phone-size view. Hash or diff the frames; report the
  worst pixel difference per case.
- Sims must stay byte-identical (engine untouched): run `node scripts/sim.mjs --level gw1 --endure`
  before and after.
- Run `node --check` on every module you edit, and `npm run build` before reporting.

## Who does what (the owner's rules)

- **Lead: Opus.** You may spawn as many Opus agents as you need (`subagent_type: "artist"` or
  general-purpose with `model: "opus"`), split by file ownership: e.g. one on the texture / batch core,
  one per whole-board pass (Blood Moon, grade, weather, fog), one on the Display switch and fallback,
  one on the comparison tooling. One owner per shared file (`draw.js` especially); others only read it
  or make tiny, reported edits. Commit a WIP snapshot (build passing) whenever a team finishes: the
  usage limit can cut agents off mid-edit; resume them with `SendMessage` rather than starting fresh.
- **Reviewer: Fable.** When the work is done and the checks pass, spawn ONE Fable reviewer
  (`subagent_type: "advisor"`, `model: "fable"`, read-only) to check it over: correctness of the
  shaders against the Canvas 2D passes, texture / memory leaks, context-loss handling, any pass left
  unmatched, anything that could differ on iOS WebKit. Give it the diff and the comparison results,
  not your conclusions. Fix what it finds, and report what it could not fix.
- Pushing: work on a branch, not `main`. Do NOT push `main` without the owner's word, and not twice
  within 10 minutes (see CLAUDE.md "A stale page rescues itself"). For the owner to try it on their
  iPhone, use the `preview-publish` skill (a private playable Artifact preview) rather than main.

## Report back to the owner

Plain words, no jargon. Say: which passes moved to the GPU, what matched exactly and what did not
(with the worst difference), what you measured in the cloud (and that it is not a phone), how to turn
the switch on, and exactly what to try on the iPhone (play ~10 minutes, compare heat and smoothness
with the switch off and on). Keep CLAUDE.md current in the same commit (a short section under
"Open threads": what is built, the switch's name, what is not done).
