---
name: board-shots
description: Shoot whole Crownguard boards (or a crop of each) on the real game at several times of day, in a storm or under the Blood Moon, with a labelled sheet per board. Use to look over a board's art in place, sweep a chapter after a scenery / ground / water / overhaul change, or check a board before showing the owner. For a before | after pair of one change use the before-after skill; for bridges use bridge-review; for figure or effect options use concept-round.
---

# Board shots

One command shoots each board the way the player sees it, from the running dev server, and lays the shots side
by side. It only reads: nothing in the repo changes, so artists may run it too. What each board should look like, and what is parked: `notes/boards-and-scenery.md`; its weather and
its sun: `notes/weather-and-time-of-day.md` (Lighting and Weather effects are off by default).

## Before you start

The dev server must answer on 5173: `scripts/dev-server.sh` tells you, `scripts/dev-server.sh up` starts it (the
dev-server skill). Playwright is in the cloud containers; on the owner's Mac it is not: open the lab page from the
script's header in the built-in browser, in your own tab.

## The command

```bash
node scripts/board-shots.mjs only=ironford,coldwater            # noon + golden for those boards
node scripts/board-shots.mjs chapter=iron suns=noon storm=1      # every Iron level at noon, plus a storm
node scripts/board-shots.mjs only=bellmarsh suns=noon moon=1     # the Hollow under the Blood Moon
node scripts/board-shots.mjs only=millrace x=300 y=200 w=200 h=140 zoom=3   # a crop (board units, 840 x 560)
```

- `only=` realm ids (the army comes from the campaign level that uses the board; `faction=` overrides it, e.g.
  for a test board such as `rimefjord`), or `chapter=greenwood|iron|hollow|rime` for that chapter's 15 levels.
- `suns=` any of sunrise, early, morning, noon, afternoon, late, golden (default `noon,golden`). Each level has
  ONE sun in play (`SUN_PLAN`, src/data/sun.js); shoot that one plus noon when judging a level.
- `storm=1` adds a full storm with a lightning stroke (wx-lab.html, two frames); `moon=1` the Blood Moon.
- `towers=` places halls (ovh-millrace's spec, e.g. `archer@0.3:3,wizard@0.6:2`); default none.
- Output in `.shots/boards/`: `<realm>_<sun>.png`, `<realm>_storm.png`, `<realm>_moon.png`, `<realm>_sheet.png`,
  and `sheet.png` (every board's sheet at half size) when there are several boards. A whole chapter takes a few
  minutes.

## Looking at them

- Read the sheet first, then the single shots at full size where something looks off; crop (`x y w h zoom`) to
  look closer rather than guess from a small picture.
- Each shot is 7 s into wave 6 with no halls: the WAVE banner has faded and a few foes walk the road for scale.
  Where they stand differs between runs, so compare two runs for art only, never for what moves.
- Name every weak spot you see, and say NOT CHECKED for what the shots cannot show (a phone's screen, motion,
  a hall at the water's edge).
- To show the owner: `SendUserFile` with the sheet (`display: "render"`). A page of options for the owner to pick
  from is the concept-round skill's job, not this one.
- Delete the PNGs you no longer need (`.shots/boards/`): the disk is shared with other sessions.
