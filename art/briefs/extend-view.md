# Extending the drawn map past the board (2026-12-11, owner request)

Owner, on an iPad: the land past the board "looks kinda janky", "rivers start seemingly out of nowhere
in the middle of a forest instead of running from off screen", "the weather effects also don't play on
these areas". Their idea: "just extend the drawn map, but not the playable area." A Fable advisor's plan
(option C, the hybrid) is below; the lead did step 0.

## What is already done (step 0, the lead; commit 1543f21 + the shot tool)
- `src/render/view.js`: `VIEW {x0,y0,x1,y1}` in world units. The board is still 0..W x 0..H (840 x 560); on
  an iPad (1180x820) VIEW is about `{0, -91, 840, 651}` (margin above and below), on a phone on its side the
  margin is on the LEFT (x0 < 0). The right edge is always W (the board is flush against the tray). Margins
  are capped at 160. Labs and sims never set it: VIEW = the board, so every lab, hash and sim is unchanged.
  `spread(ctx, cv, a)` draws a board-sized whole-board layer over the board and stretches its edge row /
  column across the margin (exact at the seam, no rebake).
- `draw()` (draw.js) sizes its canvas to the VIEW and translates by `-VIEW.x0, -VIEW.y0`, so EVERYTHING drawn
  in world units can now draw past 0..W / 0..H and be seen. The battle canvas covers the whole play cell.
- STOPGAP still in place: the old apron (`paintApron`, a css-sized canvas BEHIND the battle canvas in
  CrownguardGame.jsx), the flat weather veil div and the weather edge canvas (`paintWeatherEdge`). The
  battle canvas's margin is transparent wherever nothing draws, so the old apron shows through. Agent 1 moves
  the apron into draw(); agent 3 replaces the edge canvas and veil; the lead deletes the old DOM layers once
  both land.
- Taps past the board do nothing (fold the tray). Play is untouched: render only. Never change the engine.

## Look at your work
`node scripts/view-shot.mjs level=<id> [view=1180x820] [wx=storm:1|bloodmoon:1:whole|blizzard:1|fog:1|eruption:1|none] [sun=golden|sunrise|morning|...] [fight=1] [clock=S] [frames=N] [gap=ms] [crop=x,y,w,h] [tag=<yourprefix>]`
-> `.shots/view_<tag>_<level>_<n>.png`. The real game, real HUD. Level ids: gw1 (greenwood), gw2 (thornbrook),
gullwick (coast), millrace, ir3 (ironford), muster, hl1 / hl2 (hollow), frostwake / whalebone (rime: check
`src/data/levels-rime.js` for ids). A phone: `view=844x390`. Judge the SEAM (the board's edge line, y ~101 and
~718 on 1180x820) at full size with `crop=`. The dev server is shared on 5173 (`scripts/dev-server.sh status`;
never stop it). `node --check` every file you save (a syntax error breaks everyone's page).

## Ownership (edit ONLY your files; draw.js and CrownguardGame.jsx are the lead's: draw.js may take a
## tiny marked call from you, re-read it right before editing, others are editing it too)
1. **Apron -> draw()** — `src/render/apron.js`, `src/render/overhaul/apron.js`, the outer-layer calls in
   draw.js. `paintApron(canvas, ...)` becomes world-space strip canvases at RES (2 px a unit) for the margin of
   the current VIEW (cached per realm / VIEW / sun / overhaul key; `release()` old ones, src/render/release.js):
   GROUND (ground, rivers via `OVH.apronRiver` / drawRiver, road, coast, crag, castle run, cast shadows) blitted
   in draw() right after the ground layer; STANDING (trees, rocks, the wood) for the top / left margin before
   the actors and the bottom margin after them (they must overlap the board's own edge trees correctly).
   Remove the apron's baked LIGHT (`dayGradeRect`, `grade`, `falloff`): agent 4 lays light over the whole view
   as frame passes; keep `falloffMask` exported if agent 4 wants it (tell the lead). Drop the DECOR re-draw of
   board trees that cross the edge only if the board's own trees now overhang the edge themselves (check).
   Done when the margin is painted by draw() at the board's grain, the seam is invisible at full size on
   greenwood / millrace / ir3 / hl2 / a rime board / gullwick at 1180x820 AND a phone, and the old apron
   canvas can be deleted (tell the lead).
2. **Water** — `src/render/overhaul/water.js`, `field.js`, `waterlive.js`, `waterlife.js`, `src/render/overhaul/iron/water*.js`,
   `src/render/water.js` (live marks only), `src/render/coast.js`. Rivers on overhaul boards stop dead at the
   board edge today: `OVH.apronRiver` builds its field from `bodies()` (the board's river), so the extended
   course is ignored. Make every river run on, seamlessly (same banks, width, flow, edge kind), to the edge of
   the VIEW on Millrace, Thornbrook (gw2), Wolfrun, Ironford (ir3) and every other river board, both sets
   (greenwood, iron), and on the old-look boards (Hollow / Rime use drawRiver: check). Keep the apron's
   interface `apronRiver(ctx, rv, rect, k)` (agent 1 keeps calling it) unless you agree another with agent 1
   through the lead. The LIVE water (flow dashes, glints, swell, surf, weirs) must animate over the margin
   too: live painters loop over the VIEW, not 0..W x 0..H. The sea on coast boards (gullwick, saltgrave)
   likewise. Never change RIVERS / terrain data (engine truth).
3. **Weather** — `src/render/weatherfx.js`, `src/render/weatherbake.js`, `src/render/rimefx.js` (weather
   bits only). Every kind plays over the whole VIEW: storm (rain sheets, drops, wash, gusts, puddles stay on
   the board), blizzard / snow, fog (the wide layer drawn straight in the frame), grave mist, eruption (ash,
   embers, glow, rock shadows), the lightning's screen flash. Then the edge canvas and the veil are no longer
   needed: make `paintWeatherEdge` / `weatherVeil` do nothing (return null / clear) and tell the lead, who
   removes the DOM layers. Lightning strikes and scorch marks stay where they land (on the board).
4. **Light and the edges of play** — `src/render/atmosphere.js` (drawGrade, gradeLayer, cloud shadows),
   `src/render/daygrade.js`, `src/render/bloodmoon.js`, `src/render/sunset.js`, `src/render/nightlight.js`,
   `src/render/enemies.js` (the fade only), draw.js's wave banner. Every whole-board pass covers the VIEW:
   use `spread()` for smooth board-sized layers, or bake / draw over the VIEW where a stretched edge would
   show (daygrade has `dayGradeRect` already, used by the apron). The apron used to darken with distance from
   the board (`falloff` in apron.js): lay ONE gentle falloff as the last pass over the margin (the board itself
   unchanged). The Blood Moon's shade and rake, the time-of-day hour colour, the realm's tint and vignette,
   cloud shadows must all run across the seam with no line. Foes that walk in from off the board (Iron camp,
   Rime gate, flier paths) are now visible in the margin: fade any actor past the board's edge out over ~25
   units (enemies.js). The wave banner ribbon (draw.js drawBanner) should span the VIEW.

## Rules
- Noon, a board-only VIEW (every lab) must stay pixel-identical: guard new paths so VIEW = board changes nothing.
- Performance: an iPad's canvas is ~1.4x the board's pixels. Bake, don't paint per frame; measure your
  passes (`perfmark.js`, or time them) before and after and report the ms.
- Stay inside the repo. No git that changes anything. Shots in `.shots/` with your tag; delete scratch PNGs.
- Report: what changed (file:function), the shots (paths) of each board at 1180x820 and one phone, the ms,
  and anything NOT CHECKED or weak, plainly.
