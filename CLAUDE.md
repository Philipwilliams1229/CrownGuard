# Crownguard — notes for Claude sessions

A pixel-art tower defense (React + Canvas, Vite). `npm run dev` serves it at
http://localhost:5173; pushing `main` deploys it to
https://philipwilliams1229.github.io/CrownGuard/ (GitHub Pages, ~1 minute).

**This file is the short one (split on 2026-12-27).** It holds what every session needs. Everything else is in `notes/`, word for word.
1. Find your row in the index below and open the file it names.
2. Read that file's "Newest rules" first. Older notes stay beside newer ones, and the newest wins.
3. The files are long: `grep -n '^##' notes/<file>.md`, then read only the section you need. Can't place something, or a note points to a section that isn't there? `grep -rn "<word or section name>" notes/`.

## Read first

- **`art/STYLE-GUIDE.md`** — the art direction and every rule for new art:
  pixel style, palette, proportions, camera, tower footprints, where each
  kind of art lives, fonts, performance, and the lab pages for checking work.
- **`art/BRIDGES.md`** (2026-11-30, owner: tired of sending bridges back) — the rules every bridge
  follows in every pass: load path, shore to shore, on the road, boats under, the report checklist.
- **`CODE-RULES.md`** (2026-12-27): speed, memory, saves, launch and the tests to run. (What the speed pass changed in play, and the owner's answers to its 25 questions: `art/briefs/speed-pass-2026-12-27.md`.) Read it before touching `src/engine/`, `src/render/`,
  the campaign map or anything saved.
- `art/DESIGN-BRIEF.md` / `art/GEMINI-PROMPTS.md` — sprite sizes and prompts
  if AI-painted images are ever used.

## Index: before you touch it, read this

| You are about to work on... | Read first |
|---|---|
| Any code in `src/engine/` or `src/render/`, speed, memory, which tests to run | `CODE-RULES.md` |
| **A foe's numbers or rules:** the Greenwood's (goblin, wolf, orc, Ironclad, troll, shaman, bat, boar rider, Warchief, Slinger), the Iron army's (levy, archers, sergeant, chaplain, magister, ram, cavalier, gryphon, Bombardier), the four lieutenants, shields (blue pips), who walks with whom | `notes/foes.md` |
| ...the Hollowfen's (Risen, ghoul, wraith, wight, necromancer, Gravecaller, ghast, Bonesetter, Keening Widow) and the Rimewater's (thrall, huscarl, berserker, seer, skald, frost giant, wolf-rider, Harpooner, Tusker, Frost Owl), longship landings, frozen halls, sea monsters | `notes/foes-hollow-and-rime.md` |
| **How a foe looks or moves:** frames, sizes, casts, weapons, page links, bosses' art | `notes/foes-look.md`, then `art/briefs/pixellab-hordes.md` |
| **The foes added in December, rules and looks:** Slinger, Burrower / Harpooner (his rope), Tusker, Frost Owl / Bonesetter, Keening Widow / Bombardier, Houndmaster | `art/briefs/greenwood-new-foes.md` / `rime-new-foes.md` / `hollow-new-foes.md` / `iron-new-foes.md`, then the foes' rows above |
| **Waves, a level's difficulty or gold, sims, the headless player** | `notes/balance-and-waves.md` |
| **What a hero or soldier does:** roles, abilities, XP, valor, followers, militia, bowmen, several heroes at once | `notes/heroes-and-soldiers.md` |
| **How a hero looks**, PixelLab in a cloud session, a figure's road into the game | `notes/heroes-look.md` (rounds and what was turned down: `notes/hero-style-rounds.md`) |
| Front / back views, joints, aiming, the older sculpted figures, the gryphon's wings | `notes/figures.md` |
| **A hall's rules, numbers, price, footing, orders, traps, logs, falcons** | `notes/towers.md` |
| **A hall's or its crew's look** | `notes/halls-look.md`, then `art/briefs/newhalls-build.md` |
| Adding a whole new hall | `notes/towers.md` ("The King's Band" is the worked example), `notes/halls-look.md`, `art/STYLE-GUIDE.md` "The new halls", `notes/campaign-and-map.md` "Tower XP and the hall unlocks", `CODE-RULES.md` (`settle`, "What a kept wave holds") |
| **An effect:** hits, fire, frost, slow, novas, blasts, raising the dead, range rings, Dragonbreath | `notes/effects.md` |
| **Weather, fog, storm, blizzard, Blood Moon, time of day, night lights** | `notes/weather-and-time-of-day.md` |
| **A board:** ground, water, trees, places, the overhaul look, the land past the edge, spawn gates | `notes/boards-and-scenery.md` |
| **A bridge** | `art/BRIDGES.md` and the skill `bridge-review`; the short version is in `notes/boards-and-scenery.md` |
| **The campaign map** (also when it lags), chapters, level order, stars, flags, hall XP and unlocks, treasury gold and the crown's gifts, Free Play | `notes/campaign-and-map.md` |
| **The castle:** works, barricades, the Levy's tiers, refunds, its look | `notes/castle.md` |
| **Menus:** the War Room (works, skill trees, hero talents), title, tower menu (tray), Settings, taps, the hero's button | `notes/ui.md` |
| **The iOS app and its build, a stale page, "Play offline", saves, save files, a kept battle** | `notes/app-launch-and-saves.md`, `APP-STORE.md`, `CODE-RULES.md` "What a kept wave holds" |
| **A hot or slow phone, a crash report, frames, Lighting / Weather effects switches, WebGL** | `notes/performance-and-crashes.md`, `CODE-RULES.md` |
| **Sound or music** | `notes/sound.md` |
| **A page, preview or concept round for the owner; briefing artists; running a team** | `notes/how-we-work.md` and the skill (`concept-round`, `before-after`, `preview-publish`) |
| An idea for later, an open question, publishing to the App Store | `notes/wishlist-and-open-threads.md` |
| The story, names, a fifth zone | `art/STORY.md`, `art/ZONES-4-5.md` |

## Working with the owner

- They are not a programmer. Plain words, short sentences, no jargon. They play on an iPhone and an iPad.
- **Questions to them go in the popup** (the question tool), a few at a time, each one standing on its own, the recommended answer first (2026-12-27: "Ask me questions in popup pls").
- **`main` is the live game.** Never push it without their word for that change.
- **Looks are shown before they go live:** a private page, a before | after pair or a playable preview. Push when they say so.
- **Don't build the wishlist, parked work or open threads unasked.** Bring them up instead.
- **Don't change a figure, effect or look they approved unasked**, and don't offer again what they turned down. The notes say which: search them first.
- Ideas, options, "make it better": show choices before building. When they say overhaul, show bold ones.
- Something they didn't ask for that changes how the game plays goes to them first. New numbers are provisional until they have played them; the sims are only a floor.
- Say plainly what was not checked. "Not seen on a phone" is the usual one.
- **A page for the owner:** a private Artifact, its pictures inside the page, anything that moves shown as a playing loop, a comment box under each option (`scripts/page-comments.py`), one page a round.
- **A weak spot you know of goes to a Fable advisor first.** The page then shows the weak version and the fix side by side, labelled.
- Write their decisions into the notes the same day, dated, in their words.

## PixelLab draws the figures (2026-12-24, owner: "Yeah let's use pixel lab always lol")

Every foe's and hero's drawing and animation is PixelLab's. Hands and scripts only clean up: loose pixels, colours, anchors, joins. (They had spotted
hand-drawn hands on a Hollowfen foe.) If PixelLab will not give a pose, try again or show the owner without it; don't paint it.

(Halls and their crews too, since 2026-12-24. The recipe: `art/pixellab/PIXELLAB-GUIDE.md`. In a cloud session PixelLab needs the "CrownGuard" environment: `notes/heroes-look.md`.)

## Say a level's number (2026-12-23, owner: "when the sessions tell me in which level things are, that they include the number")

Whenever you name a level to the owner (chat, reports, pages, handovers), give its number in its area, 1 to 15: "Frostmere
(Rimewater 11)", never the name or the id (`hl4`) alone. The order lives in `LEVELS` (campaign.js); as of today:
- **Greenwood Vale:** 1 The Vale Road, 2 Thornbrook Ford, 3 Gullwick Sands, 4 Millrace, 5 Foxmere, 6 Oakmere Hollow, 7 Bramblewick, 8 The Barrowfields, 9 Wolfrun Ford, 10 Thistlecrag, 11 The Kingstones, 12 Ravenscar, 13 Blackbriar, 14 Cinderholt, 15 The Goblin Warrens.
- **The Rimewater:** 1 Frostwake Strand, 2 Ice-Fjord, 3 The Skerry Way, 4 Whalebone Bay, 5 Wolfsound, 6 The Seal Rocks, 7 Saltreach, 8 Glacier Foot, 9 Runestead, 10 Drakesfell, 11 Frostmere, 12 Bergwater, 13 Kraken Firth, 14 Skaldhold, 15 The Jarl's Fjord.
- **The Hollowfen:** 1 The Grave Road, 2 Saltgrave Strand, 3 The Sunken Causeway, 4 Bellmarsh, 5 The Stillmere, 6 The Lantern Fen, 7 Abbeymere, 8 Wightwood, 9 Drownholm, 10 The Barrowdowns, 11 The Cairnfields, 12 The Reedmaze, 13 The Lichgate, 14 The Dead Weir, 15 The Throne of Dust.
- **The Iron Marches:** 1 The King's Road, 2 The Muster, 3 Stonewatch, 4 Brinewick, 5 Kestrel Head, 6 Blackcliff, 7 Undercliff, 8 Ironmouth, 9 Gallows Cross, 10 Greyhelm Pass, 11 Crowstair, 12 Warden Moor, 13 Ironford, 14 Coldwater, 15 The Citadel Gate.

## Decided: don't undo by accident

*Names and saves*
- The appId, `server.hostname` and `iosScheme` never change, whatever the game is called one day. `app-launch-and-saves.md`
- Ids of levels, boards, halls, paths, heroes and abilities never change, even when the thing behind them does: saves use them. `campaign-and-map.md`
- Re-cutting a castle work's tiers needs a `WORKS_V` step, or old saves lose what they bought. `castle.md`

*How it looks*
- Range rings are true, flat circles, with no tile or square under the build ghost. One oval for every ring was tried and undone. `effects.md`
- No crosses or other religious signs on any figure or spell. `hero-style-rounds.md`, `effects.md`
- The five heroes and their followers are signed off. Facing left is a mirror. Views are side, front and back, with no turning poses between. `heroes-look.md`, `figures.md`
- The Gryphon Knight keeps the look he has. The Siege Ram is a magic machine with no crew. `foes-look.md`, `figures.md`
- Big foes are big and crisp: hard tones, never smooth. `foes-look.md`
- The Covert has no light and no idle people. No blue boats. Men on a deck stand behind its front fence. No storm cloud on the lightning Spires. `halls-look.md`
- Blue and gold are the good guys' colours on the map. The compass rose never leaves it. The volcano isle stays unknown for now. `campaign-and-map.md`
- No foe leaves bones on the ground. `foes-hollow-and-rime.md`
- No moon in the Blood Moon's sky. The fog has no holes round halls. A bridge deck stays dry in a storm. `weather-and-time-of-day.md`
- The castle's gate is a mirror, left and right. The road has no lane ruts. `castle.md`, `boards-and-scenery.md`
- Bridges follow `art/BRIDGES.md`: centred, mirrored, one clear opening for boats.
- In the War Room and on the hero rail gold means only "you can afford it" or "ready". The War Room opens on CASTLE. `ui.md`, `heroes-and-soldiers.md`

*How it plays*
- Every campaign wave is written by hand. Don't run `tune.mjs --write` over the Greenwood, and don't judge the campaign with `sim.mjs`. `balance-and-waves.md`
- The necromancer belongs to the Hollowfen, not the Greenwood. The Risen get up only under the full Blood Moon. The ice drake is deleted. `foes-hollow-and-rime.md`
- Only steel breaks a blue shield. Nobody mends the Siege Ram, and the castle's harpoon never holds a ram or a boss. `foes.md`, `castle.md`
- Secrets stay secret: the game never says that lightning in a puddle strikes harder, nor which halls lightning spares. `weather-and-time-of-day.md`
- Fires from different halls add up (whole, half, a quarter); marks never do. `towers.md`
- Two Covert tents at most. Halls stand by their real footing. `towers.md`
- Heroes stand on the road. `heroes-and-soldiers.md`
- The time of day changes only the look. `weather-and-time-of-day.md`
- Lighting effects and Weather effects are off by default. 60 frames a second, 30 with Power saver, no 24. `performance-and-crashes.md`
- One piece of music a battle, all of it made live. `sound.md`
- "New heroes" and "New towers" stay as switches with the old drawings behind them. "New sprites" is gone for good. `heroes-look.md`, `halls-look.md`, `figures.md`

*Parked: no work unasked*
- The Kraken. The big bosses (Rime Jarl, Hollow King, Lord Marshal: the owner wants a bosses pass of their own). The Greenwood dragon and the Raft Goblin. The Houndmaster. The Burrower, who never goes in unasked. `foes-look.md`, `foes.md`
- Farmland fields and terraces. `wishlist-and-open-threads.md`

*Code traps*
- Never `import()` through a variable path in `src/`: it works on the dev server and fails silently on the live site. `boards-and-scenery.md`
- Never import a hero's engine file into update.js: the page breaks at load though the build passes. Use `HERO_HOOKS`. `castle.md`
- Files marked GENERATED (`newheroes/`, `newfoes/`, `newunits/`, `newhalls/`) come from scripts. Never edit them by hand. `foes-look.md`, `halls-look.md`

## Working as a team (the short version; all of it: `notes/how-we-work.md`)

- **Default: split a job with several parts among agents in parallel**, each owning its own files. Shared files have one owner.
- **Lead** = the main session: splits the work, writes briefs (`art/briefs/`, reuse them), looks at every shot, commits. Doesn't draw whole figures or halls.
- **Artists** = `subagent_type: "artist"`. New drawings, and any fix that came back weak once, go to an Opus artist (`model: "opus"`). First fix passes on files they own stay with Sonnet. One piece each, a tool-call budget in the brief.
- **Advisor** = `subagent_type: "advisor"` (Fable): one hard question, or a known weak spot. Never in the daily loop.
- **Concept rounds** (skill `concept-round`): 1. the owner's reference and what they turned down; 2. a wide round, one agent per option; 3. narrowing rounds from the pick, one dial each, one agent per version; 4. check it yourself, then one page a round. All-new inventions round after round have failed; working from a reference converges fast.
- **Agents:** no git command that changes anything, no search outside the repo, no restart of the dev server, scratch files in `scratchpad/<prefix>/`, `node --check` after every scripted edit.
- The usage limit can cut agents off half way: commit a WIP that builds, then resume the same agents with `SendMessage`.

## Several sessions at once

The owner often runs several Claude sessions in this folder at the same
time. They all share ONE working tree, one git index and one dev server, so:
- **Look first.** Start with `git fetch origin` (the cloud sessions push to
  GitHub, so a folder on the owner's Mac can be weeks behind: on 2026-11-12 it
  was 121 commits; `git rev-list --count HEAD..origin/main` says how far, and
  `git show origin/main:CLAUDE.md` is then the current guide), then
  `ListAgents` and `git status`. Modified files
  you did not touch belong to another session: leave them alone.
- **Never move others' work.** No `git stash`, `git checkout -- <file>`,
  `git restore`, `git reset`, `git pull`/rebase over a dirty tree, and no
  `git add -A` / `commit -a`. Stage only your own paths: `git add <files>`.
- **Hot files** (`src/CrownguardGame.jsx`, `src/engine/update.js`,
  `src/data/towers.js`): keep edits small and re-read right before editing.
  If a peer is clearly mid-change in one, message it (`SendMessage`) first.
- **Build the tree as it is.** If someone else's half-done work breaks the
  build, don't push past it and don't hide it: message that session, or
  tell the owner.
- **Shared tools:** don't stop or restart the dev server on 5173; use your
  own browser tab and a shot-name prefix in `.shots/`. A second dev server
  (another port), or one run from a copy of the repo with a symlinked
  `node_modules`, must set its own `cacheDir`, or it rewrites the shared
  `node_modules/.vite` under the main one. For before/after comparisons
  prefer static builds (`npx vite build --outDir <scratchpad dir>`) served on
  a private port.
- **Collided anyway?** Save copies to your scratchpad before touching
  anything, message the owning session with what happened, and let it
  restore its own files.

## Project skills (`.claude/skills/`, 2026-11-30)

Repeated workflows are written down as skills; every session sees them by name and loads one when its task matches.
Use them instead of re-deriving the steps, and keep each one current when its workflow changes:
- `concept-round`: an art concept round, brief to published options page (`scripts/concept-page.mjs`).
- `before-after`: a labelled before | after pair of one change (`scripts/before-after.mjs`).
- `bridge-review`: any bridge, against `art/BRIDGES.md`.
- `board-shots`: whole boards at several suns, a storm or the Blood Moon, a sheet per board
  (`scripts/board-shots.mjs only=<realms> | chapter=<id> [suns=] [storm=1] [moon=1]`, out in `.shots/boards/`).
- `dev-server`: the shared server on 5173 checked and brought back without stopping anyone else's
  (`scripts/dev-server.sh [status|up|watch|stop]`; `PORT=5175` for one of your own; 5174 is before-after's).
- `figure-rig`: a character in the new hand-pixelled style, still to animation to the owner's sign-off (`art/CHARACTER-DESIGN.md`).
- `figure-into-game`: a signed-off new-style figure into the game behind the "New heroes" switch, shots from the drawing.
- `preview-publish`: the built game as a private playable Artifact preview with a seeded save (the known previews' slugs).
A new skill must not cover the same job as one above: point to the other instead.

## Keep the guides current

When a session changes how things are made — art rules, balance levers,
tools, file layout, or a lesson learned the hard way — update the matching
guide (`art/STYLE-GUIDE.md`, this file) in the same commit. The next session
should never have to rediscover it.

- The matching guide is now usually a file in `notes/`. Write the note there, dated, under its topic. If it replaces an older rule, keep the old note and change that file's "Newest rules" line.
- Change THIS file only for something every session needs: a standing rule, a decision that must not be undone, a level's place, a new notes file. Keep it under 25 KB.
- A notes file past about 40 KB should be split again, with its row in the index.
