---
name: figure-into-game
description: Put a signed-off new-style Crownguard figure (a concept/hero-rig-<name>.js file) into the real game behind the "New heroes" switch, with its shots starting where it is drawn, checked on a real board and with the sims unchanged. Use when the owner says to wire, put in or add a finished figure (hero, follower, soldier, crew, foe) to the game. Drawing and animating the figure is figure-rig.
---

# A finished figure into the game

The road the five heroes and five followers took (`notes/heroes-look.md` "The new heroes are in the game" and "The heroes'
followers are in too"; rulebook `art/CHARACTER-DESIGN.md` "Getting a figure into the game"). Only signed-off files
go in. Keep `notes/heroes-look.md` (a foe: `notes/foes-look.md`, a crew: `notes/halls-look.md`) and the rulebook current in the
same commit. PixelLab figures take their own build scripts: `notes/foes-look.md` "The Greenwood", `notes/heroes-look.md` "Ysolde is PixelLab's own figure".

## 1. Generate its data
- Add the name to `scripts/build-hero-sheets.mjs` (`HEROES` or `FOLLOWERS`; a clip that duplicates another can be
  left out with `SKIP`), then `node scripts/build-hero-sheets.mjs`. It writes GENERATED
  `src/render/pix/newheroes/<name>.js` (palette, fx letters, every clip's frames): never edit those by hand.
- Check the figures already in were not changed: `git diff --stat src/render/pix/newheroes/` shows only the new file.

## 2. Its game entry (`src/render/pix/pixrigs.js`)
- `sheetHero("<name>2", data, { atk, hit, legacy, nofx, sky, skyClip })` into `NEW_HEROES`, swapped by
  `applyHeroStyle` with the "New heroes" switch (`prefs.newHeroes`; `?oldheroes=1` forces the old).
- Take the OLD figure's numbers so the engine's timing holds: `atk` = the game's attack clip name ("shoot", "thrust",
  "cast"), `hit` = its `hit`, `legacy` = four frames of the new attack for the old four-frame "fight" sheet (guard,
  wind-up, strike, follow-through). `nofx: [clip]` drops the drawing's own flying pixels where the engine draws the
  real thing (an arrow in flight, a bolt).
- **The old figure is shared by others?** Give the new one its OWN key (as `RETINUE_KEY`: `retSquire` ...) and point
  only the right units at it (enemies.js `retinueKey`), so the rest keep their look until their own turn. Find the
  sharers first: `grep -rn "<old key>" src/`.
- Anything the game paints OVER the old figure (the apprentice's floating orb) is skipped for the new one when the
  drawing carries it (`newHeroesOn()`).

## 3. Shots leave what is drawn (rulebook, "Every shooter's shot leaves what is DRAWN")
- Measure the release point off the concept file, not by eye: a node script importing `concept/hero-rig.js` then the
  figure's file reads `BAKED` (`sks` / `drawn`: `hdF`, `hdN`) on the frame the engine fires (`round(hit * (n - 1))`);
  art px / 2 = board units from the feet, facing right. A tip computed inside the file: import a temporary copy that
  adds `export const __tipOf = tipOf;`, then delete the copy (never edit the approved file).
- Wire it behind `sheetsOn()` (engine/muzzles.js) so the old figures and the sims keep their old numbers: arrows in
  `SHEET_BOW` / `bandKey` "sheet" (a sheet has no per-angle aim: no AIM table), Ysolde's crystal in heroes/ysolde.js
  `NEW_TIP`, the orb in `bandOrbFrom`.
- Prove it: in a lab page (`newhero-lab.html` loaded), a page script imports the LOADED modules (find their URLs in
  `performance.getEntriesByType("resource")`), draws the release frame with `drawRig(ctx, key, x, y + 9, 1, "fight",
  "<clip>.<frame>", "", 1, 0)` (a sheet figure is asked for `"<clip>.<frame>"`; a plain number is a legacy frame) and
  puts a 1-px dot at the engine's start point; save through `fetch("/__shot?name=newheroes/<tag>", { method: "POST",
  body: dataURL.slice(22) })` -> `.shots/newheroes_<tag>.png`. The dot must sit on the grip / palm / crystal.
- What flies matches the drawing's scale (a follower's orb is `small`).

## 4. Check on a real board
- A private dev server: `PORT=5177 bash scripts/dev-server.sh up` (never stop the shared 5173), then
  `newhero-lab.html?hero=<h>&act=stand|walkr|walkl|walku|walkd|attack|<ability>&lvl=15&frames=8&every=6&tag=<t>`
  (lvl 15 brings both followers) -> `.shots/newheroes_<t>.png`; `&oldheroes=1` must show the old figures back.
  That lab ends its wave at once, so a shot in flight freezes: a lab quirk, not a bug.
- Standing, walking all four ways, attacking, each ability: nothing old-style left over, nothing doubled.
- `node scripts/hero-rig-hash.mjs` (heroes unchanged), `npx vite build --outDir <scratchpad>/build` passes,
  `node scripts/sim.mjs --level gw1 --endure` identical (render only). Stop your dev server.

## 5. Ship
- Commit your paths only (`git add <files>`), `git pull --rebase` before pushing (other sessions push the branch).
  Never push `main` unasked.
- Send the owner a board picture (SendUserFile). Say what is not checked (a phone, the Settings switch by hand, other
  suns, the Blood Moon). Offer to update the playable preview (the preview-publish skill).
