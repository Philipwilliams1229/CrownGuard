# Handoff: the towers and the people manning them, in the new character style (2026-12-14)

For a new lead session (Opus). The owner is starting it to take the new character style from the heroes and
their followers to the **tower crews** (the people on the halls) and, with them, a look at **the towers**.
Write to the owner in plain words, no jargon.

## Start here

1. **Branch.** The new heroes and followers are NOT on `main` yet. They are on `claude/sleepy-franklin-mqj93e`
   (last commit at handoff: "Ysolde's bolt and Chain Storm leave her new crystal ..."). Start your branch from
   it: `git fetch origin && git switch -c <your-branch> origin/claude/sleepy-franklin-mqj93e`. Never push `main`
   unasked. Another session may push to that branch: `git pull --rebase` before pushing.
2. **Read, in this order:**
   - `art/CHARACTER-DESIGN.md`: THE rulebook for every figure (look, motion, checks, working with the owner,
     getting a figure into the game, "Every shooter's shot leaves what is DRAWN"). Everything below assumes it.
   - `CLAUDE.md`, "The new heroes are in the game" and "The heroes' followers are in too": the road a figure
     takes from a concept file into the game.
   - `art/STYLE-GUIDE.md`, "Tower crews" (~line 1415: the crews' contract today, their looks, their known weak
     spots) and "The new halls" (~line 1707: the buildings, "The crew decides the building").
   - `art/briefs/roster-plan.md`: the roster work list (tower crews are a row of it); `art/briefs/roster-followers.md`:
     the brief the four follower sessions worked from (reuse its shape).
3. **Look at the finished work** with the owner's eyes: the followers' page https://claude.ai/artifact/LbFx551A3naREt1PWmeqH2
   and, on a real board, `newhero-lab.html?hero=wren&act=attack&lvl=15` (start a private dev server:
   `PORT=5177 bash scripts/dev-server.sh up`; never stop the shared one on 5173).

## The owner's standing rules (unchanged)
- **Opus artists only** for drawing (`subagent_type: "artist"`, `model: "opus"`); one figure (one file) per
  artist; Fable only if the owner asks. Artists stay inside the repo and run no git that changes anything.
- **One session (or artist) a figure, all at once, checked together on ONE page** (what worked for the followers).
- Every limb on the game's skeleton (`concept/hero-rig.js` + the kit `concept/rig-kit.js`); nothing floats or
  comes apart in any frame; `node scripts/hero-rig-check.mjs <name>` reports 0 problems.
- Freeze what the owner saw as `-vN` copies; show before | after for changes; signed-off figures are done.
- No religious or cross-like symbols. Every drawing our own.
- Keep each figure's size class, colours, weapon hand / muzzle / strike frame and timing where the engine
  expects them. The rules and sims don't change unless asked.
- Keep `art/CHARACTER-DESIGN.md`, `CLAUDE.md` and this brief current in the same commits.

## The crews today

Every person on a hall is a SCULPTED figure (`src/render/pix/fig-<name>.js`, the pixel sculptor), drawn through
`src/render/pix/crews.js` (`crew`, `drawCrewPix`, `shotFrame`, `markOf`: its header is the contract). The new
style is HAND-PIXELLED SHEETS (`concept/hero-rig-<name>.js` -> `scripts/build-hero-sheets.mjs` ->
`src/render/pix/newheroes/<name>.js` -> `sheetfig.js`). Thirteen figures:

| Figure (file) | Where it stands | Clips (frames, `hit`) | Looks (`variant`) | Live things the hall draws at its marks |
|---|---|---|---|---|
| bowman (`fig-bowman.js`) | Archer hall (all forms), the castle wall's bowmen (`"wall\|long"`) | idle 8, stow 9, shoot 16 (0.40), shootLong 16 (0.40) | livery keys `base a b aa ...`, `\|long`; AIMS `@deg` | arrow from the bow (engine) |
| engineer (`fig-engineer.js`) | Catapult, Bladewheel, the Ballista's siege bow | a clip family per machine: winch / winchLoose / winchRap / winchLoad, lever / leverUp, heave, reset, wheel, bar, bow (+ idles) | `engineer@deg` on the siege bow | fists solved onto each machine's handle; the stone he loads |
| mage (`fig-mage.js`) | Wizard Spire, the castle's Court Wizards | idle, walk, cast 14 (0.54), hold, level, breath | `"<level>\|<livery>"` | the orb at `tip` |
| priest (`fig-priest.js`) | Warden Mage | idle, bless 10, held | | the aura's light |
| smith (`fig-smith.js`) | Trapsmith | idle, hammer 12 (0.50) | | sparks |
| bomber (`fig-bomber.js`) | Powder Works' bombardier; Gold Works' alchemist (`"alch"`) | idle, throw 14 (0.54) | `alch` | fuse spark, flask |
| musketeer (`fig-musketeer.js`) | Powder Works | idle, shot 16 (0.13) | the gun: `plain \| sharp \| grape`; AIMS | flash at `muzzle` |
| hooded (`fig-hooded.js`) | Assassin's Covert | idle, turn, vanish | `c \| g` | |
| mistress (`fig-mistress.js`) | Falconry | idle, cast 14 (0.62), call | `mews \| court \| royal` | the bird on the `glove` |
| stander (`fig-stander.js`) | Gold Works' clerk, River Watch's watchman | idle, flip, write, pay 14 (0.42), watch, glance, glass | `clerk`, `watch`, `watch\|a`, `watch\|b` | the coin, the spyglass |
| drummer (`fig-drummer.js`) | King's Band | play 12, idle 4 | drum, bass, kettle, major | notes on the beat |
| herald (`fig-herald.js`) | King's Band | play 8, idle 6 | fife, trumpet, horn | |
| builder (`fig-builder.js`) | the build crew raising every hall | stand, run (4 kinds), hammer, hand, pick, jump, land, cheer, climb | | the block he carries |

Not crews but close (ask the owner if they belong to this session): the Gate Guard's halberdiers (the old
`halberdier` rig; the new watchman is the same man and could be its base), the title screen's crowd.
Knight Halls, the Sunforge and the River Watch's skiffs have no figure standing on the hall.

## What is different from the followers (decide these first)

1. **Aiming.** The bowman, the musketeer and the siege bow's engineer TURN to their mark (`"<variant>@<deg>"`,
   10-degree steps, +-70; `art/briefs/aim-contract.md`). A sheet is drawn level. Options for the owner: a few
   drawn aim angles (e.g. up / level / down, picked by the nearest), or level only (as Wren and her archers now
   are). Show both on one page before building.
2. **Looks.** Most crews wear the hall FORM's livery. Sheets carry a palette (`data.pal`), so a look can be a
   palette swap of ONE drawing (cheap); a look that changes the gear (a longer bow, a level's staff, the
   musketeer's three guns) needs its own frames.
3. **Marks.** Halls draw their live things at named points the sculpts return (`tip`, `muzzle`, `glove`, the
   fuse, the coin). Sheets have none: `build-hero-sheets.mjs` must export each frame's marks from the concept
   file's skeleton, and `sheetfig.js` hand them to `crews.js` in the shape `markOf` reads.
4. **The road into the game.** `crews.js` bakes sculpts (`bakeFrame`); it needs a sheet path (a `crewRec` that
   takes a sheet figure), with left-facing as a mirror, behind the same "New heroes" switch so the old crews
   come back with it off. Check old-crew drawing stays byte-identical with the switch off.
5. **The crew decides the building.** Each man's feet, the machines' handles and pivots are fixed by the halls
   and the engine (`engine/muzzles.js`: `archerLayout`, `arrowFrom`, `staffFrom`, `muzzleFrom`, `shellFrom`,
   `flaskFrom`, `gloveBirdAt`, ...). Never move a crew spot to suit a drawing; draw the man to stand there.
6. **Shot points.** Follow the design guide's rule: each shot leaves what is drawn on the `hit` frame, measured
   off the concept file, wired behind `sheetsOn()` so the sims stay identical, proved with a dot through the
   real `drawRig` / `drawCrewPix`.
7. **Size.** Crews stand about 46-48 art px to the crown today (`scaled(HUMAN, 1.2)`, casters 1.3) and fit their
   decks and parapets at that size. Measure beside the new followers (soldier class) and keep what fits the
   halls; ask the owner if they should match the followers.
8. **Light.** Sculpts are re-lit by the level's sun (and mirrored for an eastern sun); sheets are flat, lit from
   the upper left, mirrored only by facing. Under the Blood Moon and at night the halls' torches light the crews.
   The design guide lists this as open: say on the page what the crews lose.

## The towers themselves

The halls (buildings) are the owner's pick "B, worked" (`src/render/pix/hall-<kind>.js`, `hall-kit.js`: thin
tinted line, stone by stone, weathering), not the new character look (one dark navy line, three flat tones).
**Ask the owner first** whether the buildings should move toward the character style or stay as they are with
new people on them. Suggested way to answer it: redraw ONE crew (the Archer hall's bowman) and show him on today's
Archer hall at board size and 4x, beside a quick restyle of that one hall; let the owner judge the pair.

## Suggested plan (the owner decides)
1. Questions above (aiming, looks, size, towers) put to the owner in plain words, with pictures where possible.
2. **Pilot: the Archer hall's bowman** (most seen; carries the aim question; start from Wren's follower archer,
   `concept/hero-rig-archer.js`). Still, then animations, then into the game on one hall; signed off.
3. The shared work the pilot needs, once: sheet path in `crews.js`, marks in the build script, palette looks.
4. The rest in parallel, one Opus artist a figure, checked together: casters (mage, priest), workers (engineer,
   smith, builder), gunners (bomber / alchemist, musketeer), the rest (hooded, mistress, stander, drummer, herald).
   The engineer is the hardest (a clip family per machine, fists on handles): give him his own session.
5. Into the game hall by hall; each hall checked on a board (`hallshot.html`, `hallstrip.html`, `shotlab.html`),
   the shot dot on every shooter, `node scripts/sim.mjs --level gw1 --endure` identical.

## Known weak spots of today's crews (fix as each is redrawn)
The priest's raised hand reads as gripping the staff high; the mage's wind-up lifts the staff's foot off the walk;
the bowman's low-ready arrow pokes past the parapet; the engineer and smith are brown on brown machines; the
musketeer's ramrod barely shows and the Sharpshooters' rest stands in front of the bombardier; the hooded master is
dark on a dark tent; the falconer's perched bird hides her gauntlet (style guide, "Tower crews").

## Tools
- Render a concept figure: `node scripts/hero-style-render.mjs mod=<file> tag=<tag> [clips=idle,walk,attack]`.
- Check: `node scripts/hero-rig-check.mjs <name>` (0 problems; look at every "may come apart" warning at 4x).
- Heroes unchanged: `node scripts/hero-rig-hash.mjs` before and after any kit change.
- Pages: `scripts/concept-page.mjs` (the `concept-round` skill), pictures inside the page.
- Into the game: `node scripts/build-hero-sheets.mjs`; `src/render/pix/pixrigs.js` (`sheetHero`, `NEW_HEROES`).
- Pillow on this Mac: make a venv in your scratchpad (`python3 -m venv ... && pip install pillow`); the system
  python has none.

## Status
- 2026-12-14: the lead (branch `claude/great-shannon-l6hmhg`, from `claude/sleepy-franklin-mqj93e`) put the four
  questions to the owner. Answers and the pilot: `art/briefs/crews-bowman.md` (smooth aim kept, palette looks, soldier
  size, one hall restyled to judge first).
- 2026-12-14: the bowman pilot drawn, wired behind the switch and shown (see crews-bowman.md Status); awaiting the owner.
