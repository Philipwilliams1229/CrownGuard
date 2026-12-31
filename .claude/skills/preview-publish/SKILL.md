---
name: preview-publish
description: Build the whole Crownguard game from the current branch and publish (or republish) it as a private playable Artifact preview, with a seeded save so the campaign map has progress. Use when the owner wants to play a change before it reaches main, asks to update a preview, or a big branch change should be tried on a device.
---

# A playable preview of the game

The owner plays branch work in a private Artifact before it goes to `main` (the Blood Moon, the new heroes). The
preview is the BUILT game; its saves are its own (they don't touch the real game's).

## Known previews (republish these, don't make a second)
| Preview | Slug |
|---|---|
| "Crownguard Preview: the new heroes" | `874044dc-b5fc-4a93-8cf7-d82d93b87329` |
| "Crownguard Preview: Blood Moon" | `3644f913-b27d-449b-a2b9-86db42d05039` |
| "Crownguard Preview: the Greenwood horde" | `a281633d-03ed-4582-ae45-2169f6542488` |
| "Crownguard Preview: the intro level" (until 2026-12-31 "the Forest Town", before that "the balance pass, all four chapters") | `301594df-2f69-4869-b479-43e0f06749e1` (the map tiles are in it: a republish in patch mode need only send the changed `assets/`, `index.html`, `version.json`) |
| "Crownguard Preview: the Goblin King" (branch `claude/eager-albattani-wqe8nx`; the seed screen starts at his wave, `king`, a battle kept by `scripts/player/keep.mjs`, or at the level's first, `warrens`) | `3cbbb341-6598-46c3-acb6-2ccfb38d97fc` |
The four-chapter preview also starts at Frostmere (`rimelate`, previewSeed.js), for the Tusker and the Harpooner.
Add a row here (same commit) for every new preview.

## 1. Build
```bash
P=<your scratchpad>/preview && rm -rf "$P" && VITE_PREVIEW_SEED=1 npx vite build --outDir "$P"
```
`VITE_PREVIEW_SEED=1` loads `src/native/previewSeed.js`: whenever the save file in use is empty it asks which chapter to
begin at and writes a simulated player's save on arriving there (`preview-saves.json`, taken from
`scripts/player/saves/after-<chapter>.json`). The real build never carries it. Run the build from the branch the owner
wants to see (a worktree's own folder), never after switching someone else's checkout.

## 2. Publish
- **Send:** `index.html`, `version.json`, the three icons (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`),
  everything in `assets/` and `map/` (the campaign map's tiles, ~190 files: copy the build to `.shots/p` for short paths), the `.woff2` fonts. **Leave out:** `manifest.webmanifest`, `vp.webmanifest`, `vp.html`,
  `privacy.html`, the fonts' `-LICENSE.txt` files. List them with `find "$P" -type f | sort`: the hashed names change
  every build.
- New preview: `publish_files` with no slug, a `title` ("Crownguard Preview: <what>"), `icon` "game", then add it to
  the table above.
- Republish: `list_files` and `get_artifact` first (the live `version` is `base_version`; `read` "owner" needs no
  `shared_live`), then `publish_files` with `slug`, `base_version`, `mode: "replace"` (drops the old build's hashed
  files) and a short `label`. Every `files` entry is `{ as: "<served path>", path: "<absolute path>" }`.

## 3. Check
- The change is in the bundle: grep the built `assets/boot-*.js` for a name the change added (a new key, a
  constant). `own_file_count` in the publish answer matches the files sent.
- If the browser can reach claude.ai, open the preview and play to the change; otherwise say plainly that the page
  was not opened. Give the owner the `url` and how to reach the change (which level, which hero level, which
  setting). A home-screen copy on a phone may hold the old build: a reload fixes it.
