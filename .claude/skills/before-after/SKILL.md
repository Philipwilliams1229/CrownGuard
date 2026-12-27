---
name: before-after
description: Show a visual change as a labelled before | after pair, rendered by the real game. Use whenever you change how something looks (art, effects, bridges, scenery, UI on the board) and need to check it or show the owner, or when the owner asks for a before and after.
---

# Before | after shots

The owner judges every visual change from side-by-side pictures ("Before and after appreciated"). Make them
with `scripts/before-after.mjs`, never by swapping files in the working tree (other sessions share it) and
never from memory. (How the owner likes to be shown things: `notes/how-we-work.md`.)

## The tool

```bash
node scripts/before-after.mjs page="<lab page + query>" base=<git ref> tag=<name> [labels="Before,After"]
node scripts/before-after.mjs page="<lab page + query>" before="<the same page with a switch off>" tag=<name>
```

- `page` is the AFTER, served by the running dev server (`npm run dev`, port 5173; start it if it does not
  answer).
- `base=<ref>` (usually the commit before your change, e.g. `HEAD` before you commit, or `<sha>^`): the BEFORE is
  the same page from that ref's code. The script unpacks the ref read-only with `git archive` into a temp folder
  (nothing in the repo changes, so artists may use it), links `node_modules`, runs a second dev server on 5174 with
  its own Vite cache, shoots, and stops it. `keep=1` leaves it running for the next call with the same ref.
- `before="<page>"`: the BEFORE is another page on the same server, for a lab switch that turns the change off
  (e.g. `ovh-millrace.html?...&pose=0` against `&pose=1`).
- It shoots the LAST `<canvas>` on the page (`sel=` for another element, `full=1` for the whole page), after
  `document.title === "DONE"` (the labs' signal; `wait=<ms>` for a page without one).
- Output: `.shots/ba/<tag>_before.png`, `_after.png`, `_pair.png` (the pair, labelled, pixel-crisp).
- Needs Playwright: cloud containers have it, the owner's Mac does not (there, open both pages in the built-in
  browser, each in its own tab).

## The lab to point it at

`ovh-millrace.html` renders any board on the real engine and appends the crop as a canvas when done:
`realm=<id>&faction=<greenwood|iron|hollow|rime>&sun=noon&towers=&behind=0&x=&y=&w=&h=&zoom=3` (board units; `w`
/ `h` around 100-200). `secs=` runs the game first (`secs=6`+ lets the "WAVE N" banner fade; `secs=30&wave=8`
puts walkers on the road), `frames=3&dt=150` lets lazy bakes (overhaul trees) finish, `stage=K` puts a goblin on
each lane of bridge K, `towers=archer@0.3:3,...` places halls, `blood=1` / `weather=storm:1` set the sky.
Other labs (`sun-lab.html`, `shotlab.html`, `hallshot.html`, `fx-*`): check that they append a canvas and set
`document.title = "DONE"`, or pass `sel=` / `wait=`.

## Good pairs

- Crop tight on the change, but keep enough around it to judge it in place (a bridge: the span plus 30 units of
  bank). Show it at board size too when the owner will see it in play (zoom 1-2), not only zoomed in.
- Same state both sides: a battle is NOT the same on every load (foes' lanes and timing vary), so anything that
  moves can differ between the two halves, and a random frame may not show the case you fixed. Stage it
  (`stage=`, `towers=`) or use a static scene (`secs=0.1`) so the fault is visible in the BEFORE and the rest
  matches.
- One pair per case you changed (every span, every hall form), stacked into one sheet for the owner
  (ImageMagick `convert a.png b.png -append`, or several `_pair.png` in one message).
- Look at the pair yourself before sending it: say what changed, and say plainly if the BEFORE does not show the
  fault.
- Send it with `SendUserFile` (`display: "render"`) from inside the project folder (`.shots/ba/`).
