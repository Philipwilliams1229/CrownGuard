# Handoff: the other four heroes at 3x (start a new session with this)

Paste this file into a new session (or tell it: "read `art/briefs/hero-hd-handoff.md` and do it").

## Before anything

All of this work is on the branch **`claude/dazzling-heisenberg-3oingu`**, NOT on main. Fetch that branch and
check it out first (`git fetch origin claude/dazzling-heisenberg-3oingu && git checkout claude/dazzling-heisenberg-3oingu`),
or the files below won't exist. Commit and push there; don't push main without asking the owner.
Start the dev server (`npm run dev`, port 5173; `npm ci` first if `node_modules` is missing).

## The job

Draw **Wren, Brother Osric, Captain Hale and Ysolde** as 3x "hero portrait" figures (about 170 art px tall),
matching **Sir Aldric**, which the owner approved on 2026-11-29 (take `b1`). They are for the home screen
(`home-mock.html`, the "Honor Guard" mockup) and later the story's comic panels.

**The owner's process (their words): "have Fable take a crack at it ... Have it lead a team of Opus agents."**
Fable drew and set the style on Aldric. Now:

1. **Fable leads** (`subagent_type: "advisor"` is read-only, so spawn Fable as `subagent_type: "artist"`,
   `model: "fable"`). Fable writes the four briefs `art/briefs/hero-hd/{wren,osric,hale,ysolde}.md`, adds the four
   heroes to `hero-hd-lab.html`'s `HEROES` table (the page must cope while a hero's module doesn't exist yet),
   adds anything shared to `src/render/pix/hero-hd/kit.js`, and puts a HEIGHTS plan for the lineup in
   `art/briefs/hero-portraits-kit.md` (each hero's height against Aldric's ~170). Budget ~35 calls. After this,
   kit.js and the lab are read-only for the artists.
2. **Four Opus artists in parallel** (`subagent_type: "artist"`, `model: "opus"`), one hero each, from Fable's
   brief. Each owns ONLY `src/render/pix/hero-hd/<hero>.js` (same exports as `aldric.js`: `BOX`, `TAKES`, `draw`,
   `sculpt`, `canvas`), **2 takes each** that differ in a real choice for that hero (not only trim). Budget ~60
   calls each.
3. **Fable reviews** all four side by side for consistency with Aldric and each other (resume the same Fable agent
   with SendMessage), sends fixes back to the artist concerned (SendMessage, the same artist).
4. The lead (you) checks the PNGs, commits, pushes the branch, and sends the owner the sheets. Then the owner picks.

## What is decided

- `art/briefs/hero-portraits.md`: the owner's decisions (3x, one heroic stance each, faithful plus story touches,
  where files go) and how Aldric was approved.
- `art/briefs/hero-portraits-kit.md`: Fable's style kit. Read all of it. Rounds 2-4 record what the owner turned down.
- `src/render/pix/hero-hd/aldric.js` (`APPROVED = "b1"`) and `kit.js`: the worked example.
- **Faces.** Aldric has NO face: a closed Gothic helm ("drop the face altogether and go for a closed helmet. Will
  help differentiate between [Captain] Hale too"; references in `art/briefs/ref/aldric-helm-ref-*.png`). The other
  four DO show faces, built by the kit's round-2 face rules. Round 1's face was turned down as "Thomas the train
  engine": a bulbous area round the mouth. Faces are flat-planed, with the mouth set into the flat lower plane and
  nothing bulbous.
- **Arms.** Round 1's arm looked "broken around the shield". Every arm must read as one whole limb.
- **No chainmail** on Aldric (owner). For the others, keep their board outfits.
- **Keep every approved board choice** (CLAUDE.md, "The roster and scenery concept round"):
  - Wren wears the hunting cap and feather, no hood (two hoods were rejected).
  - Hale has no banner on the halberd.
  - Osric is look A.
  - Ysolde is look A.
  - Each hero's colours come from their board figure: `fig-archer.js` (Wren), `fig-friar.js` (Osric),
    `fig-captain.js` (Hale), `fig-storm.js` (Ysolde).
- **Story touches** (`art/STORY.md`, the hero ties):
  - **Wren:** the old king's huntsman's daughter, a loner huntress. Her father's horn or a keepsake at her belt.
  - **Osric:** the battle chaplain of the old wars. An old soldier under the habit: a scar, a battered mace,
    prayer beads.
  - **Hale:** captain of the castle gate for years, a man of the people, and Aldric's old rival. A gate-captain's
    badge or the gate's keys. Weathered, with an open face.
  - **Ysolde:** a prodigy and head of the college of magic, who exposed the necromancers. The college's robes or
    sigil, a book or a chain of office.
- **The lineup** (home mockup, left to right): Wren, Osric, ALDRIC (centre), Hale, Ysolde. One sun from the upper
  left. Three-quarter view. Think about which way each faces.

## Rules for every artist

The standing rules in `.claude/agents/artist.md` apply, plus:
- Own only your file.
- No git commands that change anything.
- Never search outside the repo.
- Open your own PNGs before reporting.
- Report weak spots plainly, and write "NOT CHECKED" for anything not looked at.

## Looking at the work

- `hero-hd-lab.html?hero=<key>`: each take at 1x and 3x, on dark and on the title vista's meadow, plus a sheet
  beside the board figure.
- `NODE_PATH=$(npm root -g) node scripts/hero-hd-shoot.cjs <hero> [suffix]` saves into `.shots/`:
  - `herohd_<hero>_sheet<suffix>.png`
  - `_heads<suffix>.png`
  - `_vsboard<suffix>.png`
  - one PNG per take
- Commit the final sheets with `git add -f` (`.shots/` is ignored).

## Not in this pass (the owner's to-do)

- A gentle idle loop.
- Head-and-shoulders bust portraits for the comic panels.
- Putting the approved figures into `home-mock.html`.
- The real title screen (`src/ui/HomeScreen.jsx`).
- Whether the battlefield Aldric gets the closed helm too. Ask the owner; it is not decided.
