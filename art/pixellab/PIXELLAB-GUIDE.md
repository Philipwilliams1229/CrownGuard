# PixelLab for Crownguard: a working guide (draft, 2026-12-15)

The owner has the $25/month plan (Tier 2, "Pixel Artisan") until about 2027-01-15:
**5,000 generations a month, up to 10 jobs at once.** Use it; a normal map costs 0.1.
Nothing PixelLab makes goes into the game unchecked: it is a reference and a starting point, the lead
reviews every picture, and the owner picks, exactly as in a concept round.

## What it is good at (tested)

| Job | Tool | Cost | Verdict |
|---|---|---|---|
| Sun light on hand-pixelled figures | `create_normal_map` (kind character, mode lite) | 0.1 a call, up to 32 frames | **Very good.** Every hand pixel kept; lights per hour. |
| World-map landmarks in the map's own style (towns, harbours, clan holds, abbeys) | `create_image_pro_from_style` | 10 a call, 4 options at 128 px, 16 at 64 px | **Good.** Copies palette, tilt, roofs. Scale drifts ~2-3x big; often brings its own ground square. |
| A clean cut-out prop that can then move (a windmill whose sails turn) | `create_object_pro_flash` (n_directions 1) then `animate_object` | 5-6, then the animation | **Good.** Cleaner cut-out than the style tool; the animation holds the building still. |
| Removing a picture's own ground | `remove_background` (complex) | 1 | Works on most. |
| A two-terrain ground tileset in our style | `create_topdown_tileset` mode pro + `style_image_url` | 15 (32 px tiles) | Usable look; our boards paint ground in code, so of little use there. |
| **Turning a figure so the weapon keeps its hand** (left-facing and in-between views drawn turned, not mirrored) | `rotate_image` with `direction_images` = our east / south / north frames | 1 a 64x64 frame | **Very good as reference.** Hale's 8-frame walk turned frame by frame: the halberd stays in his right hand in SW, W and NW. Frames wobble a little: redraw from it, don't ship it. |
| **Painting a new piece straight into the real map or a board** | `inpaint_image_pro_flash`, 128 px source + 384 px `context_image` + `bounding_box` (128,128) | 6 a try | **The best map tool.** 4 of 6 usable first try at the map's own scale; everything outside the mask kept byte for byte. Misses: a lighter square of ground round the Iron tower; an invented strip of coast on open sea. |
| Hero portraits from our sprites (War Room cards, pickers) | `create_portrait_character` character_to_portrait, 128 | 15 | **Very good.** All five read as their figures. |
| Change a figure from a sentence ("in winter") | `edit_image_pro_flash` | 5 at 64 px | Good: kept pose and colours. |
| A short move from a sentence | `animate_image_pixminimax` (12 frames, 64 px) | 2 | Stiff; a "how should it move" sketch only. |
| Effect sketches around our own figure | `vfx_workbench` (`start --sprite upload:...`, `add_part`, `set_part`, `export`) | **free** | Good for direction sketches in a concept round. |
| Music / sound | `create_music` (2 takes), `create_sound_effect` | 10 / ~0.6 a second | Recordings, not our live synth; the owner's ears decide. The sound maker had a ~10 min outage in testing (not charged). |
| Character turnarounds, rough move drafts, creatures drawn side-first | `create_character_pro_flash`, `animate_character` | 5-20 | Concept reference only (see shared notes, rounds 1-5). |

## Rules that cost a round each to learn

1. **A style picture is everything.** Always give one cut from OUR art at its true pixel size (never
   scaled): a 64-128 px crop of the world map tiles (`public/map/noon/4/` in the map worktree, on the owner's Mac only) or a
   board shot from the real game (2x shots are at art pixel size). The result copies its scale, so a
   crop where houses are 8 px gives 8 px houses.
2. **Animations go as GIFs, built with `-dispose background` BEFORE the frames**
   (`magick -dispose background -delay 10 f*.png -loop 0 out.gif`), then check with
   `magick out.gif -coalesce`. Otherwise every frame keeps the earlier ones underneath.
3. **Pack many frames into one normal-map call** (up to 32), each padded at the TOP-LEFT to one size,
   so the map lines up with the game's frame at offset 0 (`scratchpad/hero-pack.mjs` did this, on the owner's Mac only).
4. **Space job starts ~6-8 s apart.** Ten fired at once: half failed with "wait longer between
   generations" (failed jobs are not charged).
5. **Downloads:** `https://api.pixellab.ai/mcp/images/<job>/download?index=N`. If it 404s, call
   `get_image(job_id)` once, then it serves. Objects: `get_object` lists the PNG URLs.
6. The shell is **zsh**: `set -- $x` does not split words. Use a function with arguments.

7. **Uploads:** `get_upload_url` gives a one-time URL; `curl -F file=@x.png <url>` returns `upload:<id>`, usable as any image input.
8. **Inpaint in context:** cut a 128 px square to change and the 384 px square around it (same centre), mask the middle ~80 px. Say "painted to match the world map around it".

## Where it fits the sessions

- **World map painting:** paint landmarks straight INTO the map's own tiles with in-context inpaint (6 a try), then a painter keeps the good ones. Otherwise landmark set pieces (towns, ports, holds, ruins, the named places) drawn as
  options in the map's style, then a painter redraws or stamps the picked one at the map's scale.
  Moving bits (mill sails, a waterwheel, banners) via `animate_object`. Ground, fields, roads and coasts
  stay procedural: PixelLab cannot keep to the approved layout.
- **Board scenery (overhauls):** option sheets for a new prop or place before an Opus artist sculpts it,
  instead of three artists drawing A/B/C from nothing.
- **Figures:** front / back / side views turned with `rotate_image` given our drawn views, as the reference an artist redraws from (fixes the weapon changing hands). Normal maps for every hand-pixelled sheet figure, so the sun lights them.
- **Concept rounds:** a cheap first wide round (16 options for 10 generations at 64 px) before artists.
- **UI / menus:** hero portraits for the War Room and pickers.

Spent by 2026-12-15 evening: 274.5 of 5,000 (heroes' normal maps 1.5; map / board tests ~129; turning 14; paint-ins 36; portraits 75; music, edit, animations 19). Pages: `.shots/pxl_heroes_sunlit.html`, `.shots/pxl_map_board_test.html`, `.shots/pxl_explore.html` (on the owner's Mac only).

## A hero straight from PixelLab into the game (Ysolde, 2026-12-15; the recipe for the other heroes)

The owner's rule: **PixelLab's pixels go in as approved.** No hand redraw (a redraw turned it into "a recoloured
version of what we had"). Size is kept exactly (Ysolde is 62 px tall, the others 55). An artist fixes only
one-frame drift, from the hero's own pixels. Worked in a private copy on the owner's Mac, branch `ysolde-battlemage`
(since merged into main with the other four heroes).

1. **Design pick.** `create_character_pro_flash` options (5-20 each), small variations on the picked one
   (`edit_image_pro_flash`), owner picks. Never upload the owner's own example pictures.
2. **The 8-direction character.** `create_character` from the picked design (64x64, 8 directions, view
   "low top-down"): the result is the character id every animation hangs off (Ysolde
   `ee2a26a3-bfde-466a-a38b-54f55c93284f`). **Check its stance first (the wide-stance trap):** the skeleton's
   rest pose is measured from this picture, so feet planted shoulder-wide here make every walk bow-legged
   ("a cowboy that's been riding too long") in front / back. Either ask for "standing, feet together" in the
   design, or pull the feet in in every walk pose (step 3; it fixed Ysolde).
3. **Animations, one per clip the game needs** (`animate_character`):
   - idle: `mode` pixminimax, `template_action` "idle breathing" (8 frames, 1 gen).
   - **walk: a hand-posed skeleton-v3 motion** (`mode` skeleton-v3, `poses` for frames 1-8, 3 gens a
     direction). PixelLab's template walk keeps the feet apart and the head level: it floats and kicks. The
     approved one: contact (lead foot +0.07 forward, trail -0.05, pelvis -0.016), down (pelvis -0.022, trail
     lifted 0.025), passing (both under her, swing foot lifted 0.04, pelvis +0.006), up (-0.004), mirrored for
     frames 5-8, hips +-6, chest -+3, AND each foot pulled in sideways (right -0.025, left +0.045 for her) so
     it lands under the hip. **All directions share one motion:** start with one direction (or all three in one
     call: `directions` ["south-east","south","north"]), then add more with the same `animation_group_id`;
     each view is drawn from the character's own picture from that side.
   - attack and spells: **skeleton-v3 library moves** (`move` {"name": "stab", "energy": 1.2}, raise_weapon,
     cast_down; frames can be split between two moves). v3 written descriptions failed (crystal behind her,
     staff never raised, effects drawn though asked not to). 12-14 frames.
   - Game views: side = **south-east** (the owner's pick B; east hid her face behind the staff), FRONT =
     south, BACK = north. The game mirrors the side for walking left.
   - Download everything: `https://api.pixellab.ai/mcp/characters/<id>/download` (ZIP:
     `Idle/animations/<name>/<dir>/frame_NNN.png`).
4. **Into the repo.** Frames to `art/heroes/<hero>-pixellab/frames/<clip>/`, and a
   `art/heroes/<hero>-pixellab/manifest.json`: `clips: {name: {dir, ms, ox?, oy?, fx?, anchor?}}` (Ysolde:
   idle 2000, walk / front / back 760 with `"anchor": "cycle"`, attack 900, storm 1200, thunder 1300 ms).
   `"anchor": "cycle"` averages the feet over the whole cycle (one walk frame may have a foot in the air).
5. **Drift check** (an artist, `subagent_type` artist): every frame at 4x and 1x; fix only one-frame faults
   (a doubled part, the staff out of the hand or changing shape, a colour flicker, a smeared face) by copying
   the hero's own pixels from the neighbouring frame; leg poses never touched; each pass is its own re-runnable
   script from a backup (`scratchpad/ysfix/edit*.mjs`, on the owner's Mac only).
6. **Lighting maps** (so the sun and spell light fall on the sheet): `node scripts/hero-normals.mjs export
   <hero> <dir>` writes one GIF per clip; upload each (`get_upload_url`, `curl -F file=@clip.gif`);
   `create_normal_map` (kind character, lite, 0.1 a call, ~8 s apart); save strip PNGs to
   `art/heroes/normals/<hero>/<clip>.png`; `node scripts/hero-normals.mjs check <hero>` (0.0% uncovered).
   A clip whose frames change size needs a new map (the build says "normal map is stale (size)").
7. **Build the game data:** `node scripts/build-pixellab-hero.mjs <hero>` writes
   `src/render/pix/newheroes/<hero>.js` (every pixel and colour kept; alpha < 128 empty; clips cropped; normals
   embedded; prints "lit:" per clip). `build-hero-sheets.mjs` skips a hero that has a PixelLab manifest.
8. **Wire the game hooks** (per hero): the shot / spell point measured off the new frames (Ysolde:
   `NEW_TIP` in `src/engine/heroes/ysolde.js`), the blow's moment and the four legacy frames in
   `src/render/pix/pixrigs.js` `sheetHero(...)` (`hit`, `legacy`, `nofx`), the spell timing windows in
   `src/render/heroes/<hero>.js`.
9. **Check:** `newhero-lab.html?hero=<h>&act=walkr|walkd|walku|...&sun=<pos>` on the board (attack, spells,
   three walks, a low sun), `npx vite build`, `node scripts/sim.mjs --level gw1 --endure` (identical).
10. **Review page** for the owner: `scratchpad/lead-ys/strips.mjs dirs <tag> <json>` (on the owner's Mac only) (pads every frame to 96x96 so
   options show at one scale), then `node scripts/concept-page.mjs notes=<notes.json> out=<page>`, publish privately.

Engine changes made once for all sheet heroes (in the branch): `sheetfig.js` relights a sheet from its normal maps
by the level's sun and adds spell / fire / moon rims (`relight`, `rimLayer`, `rimFrom`); a hero without normals draws
exactly as before. `bake.js` passes a sheet's flip and rim through. The sheet alphabet takes up to ~1,900 colours.

Ysolde's spend: ~120 generations in all (design rounds, 8-direction turn, 7 clips with retries, three walk tries +
the narrowed walk, normal maps 0.1 each).

## Map ground, water and scenery (2026-12-27)

PixelLab cannot follow a board's layout, so it paints one sample ground and our script lays it: `art/maps/README.md` (method, prompts, costs, lessons).
