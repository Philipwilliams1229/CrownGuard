# Brief: wire a signed-off crewman into the game (2026-12-15)

The owner signed off the whole tower crew on the draw-on page (round 9: "yeah theyre all good"): bombardier and alchemist,
musketeer, smith, clerk and watchman (stander), priest (his tall hat kept), mage (beard ladder approved), falconer, drummer,
herald, build crew, engineer (hands at the handles kept). The drawings are DONE: you change no pixel of them. Your job is to
make the game draw them, on every hall and form that uses the man, with every live thing the hall draws (orb, flash, bird,
coin, spyglass, sparks, the shot itself) starting where the new drawing puts it.

Read first: `CLAUDE.md` "The tower crews in the new style"; `art/CHARACTER-DESIGN.md` "Every shooter's shot leaves what is
DRAWN" and "getting a figure into the game"; the header of `src/render/pix/crews.js` (the halls' contract) and
`src/render/pix/newcrews.js` (the bowman: the worked example; `bowmanHand` and muzzles.js's `planShot` "bow" key are how his
arrow leaves his drawn bow hand).

## The road (already laid by the lead)
- `concept/hero-rig-<name>.js` (CREW, LOOKS, MARKS) -> `node scripts/build-hero-sheets.mjs` -> `src/render/pix/newheroes/<name>.js`
  (GENERATED, never hand-edit; every crew is already in its CREWS list; rerun it after any MARKS change; it rewrites every
  figure's file, identically for the others).
- `src/render/pix/newcrews/<name>.js`: YOUR file. Its default export is null today (= the old sculpt draws). Make it
  `{ fig: sheetFig("crew-<name>2", data, { loop: [...] }), ask(clip, f, variant, oldFig) -> { clip, f, look } | null }`
  (helpers in `newcrews/kit.js`: `scaleF`, `aimOf`). `ask` gets EXACTLY what a hall asks the old figure for: the old clip
  name, a frame index of the OLD clip (halls count the old figure's frames: scale with `scaleF`), the old variant string.
  Read every call site (`grep -rn "<FIGURE CONST>" src/render`) and every variant string a hall builds, and map them all.
  Returning null for an ask falls back to the old sculpt for that frame: allowed only for something the new figure truly
  does not have, and say so in your report.
- `crews.js` `crewRec` asks newcrews first while `newHeroesOn()`; facing left is a mirror; marks come from the data
  (`rec.marks`, read by `markOf` / `crewMark`). A hall that draws something at a mark (`markOf(rec, "tip")`) needs the
  NEW figure's MARKS to carry that key under the same name and meaning. Missing or misnamed: add / rename it in your
  concept file's MARKS (data only; the drawing must not change), measured off the skeleton, never by eye.
- Shot points in `src/engine/muzzles.js` (`arrowFrom`, `staffFrom`, `muzzleFrom`, `shellFrom`, `flaskFrom`, `gloveBirdAt`,
  `planShot` keys ...): where a shot's start is computed from the OLD figure's numbers, give the new figure's point behind
  `sheetsOn()` (as `bowmanHand` does), measured from your MARKS on the `hit` frame. The sims have no screen, so they keep
  the old numbers: never change a sim's result.

## Files
- Yours: `src/render/pix/newcrews/<name>.js`, the MARKS of `concept/hero-rig-<name>.js`, your halls' files under
  `src/render/halls/` (only if unavoidable, only lines about your man, behind `newHeroesOn()` / `sheetsOn()`).
- Shared (several artists at once): `src/engine/muzzles.js`, `src/render/castle.js`, `src/render/halls/goldworks.js`,
  `src/render/halls/archer.js`. Small hunks only, in code about YOUR man, and Read the file again right before every Edit.
- Never: `newcrews.js`, `crews.js`, `sheetfig.js`, `build-hero-sheets.mjs`, another crew's files, the engine's rules.
  Need one of these changed? Say so in your report.
- No git that changes anything. Scratch files in `scratchpad/<your prefix>/` or `.shots/<prefix>_*`.

## Checks before you report (all of them)
1. The drawing did not change: every clip's frames in `newheroes/<name>.js` (`uf`, each clip's `fi`, `w`, `h`, `ox`, `oy`)
   identical before and after your MARKS edits (save a copy first; only `marks` may differ). `node scripts/hero-rig-check.mjs <name>`: 0 problems.
2. On the real board, every hall form that uses your man (levels, paths, finals; every look; idle and firing; facing both
   ways), with the switch on: `hallshot.html`, `hallstrip.html` (a firing cycle frame by frame), `shotlab.html` (the real
   engine; `&set=` lays fields), through `node scripts/shoot.mjs` against the shared dev server on 5173 (check it answers:
   `bash scripts/dev-server.sh status`; never stop it). Look at board size AND zoomed. He stands where the old man stood,
   on the deck, not floating, not clipped by the building; the hall's live things sit on him (orb in the palm, bird on
   the glove, flash at the muzzle ...).
3. The shot leaves what is drawn: a dot at the engine's start point on the `hit` frame, through the real draw, on the
   drawn weapon (both facings; every aim for aimed shooters). Name the measured numbers.
4. Switch off (`?oldheroes=1`): every form you touched is pixel-identical to a shot you took BEFORE your first edit.
5. `node --check` every file you edited; `npx vite build --outDir scratchpad/<prefix>/vb` passes.

## Report (short)
What each hall ask maps to; marks added / renamed; muzzles.js changes with numbers; anything falling back to the old
sculpt and why; weak spots you saw (say them plainly, never "fine"); shot paths (board size first); "NOT CHECKED" for
anything you could not check. Stay inside the repo.

## Status
- 2026-12-15: all eleven wired (mage + priest, engineer, bomber + musketeer, stander + smith, falconer + drummer + herald,
  builders), each checked by the lead from the artist's shots; sims gw1 and Cinderholt identical; hero-rig-check 0 on all
  twelve crews; heroes' and followers' data unchanged. Review page round 10 (`crews-draw-r10-words.json`). Open questions for
  the owner: the falconer's bird size, moving the bombardier so his throw shows.
