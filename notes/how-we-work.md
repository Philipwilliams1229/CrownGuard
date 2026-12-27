# How we work: who does what, concept rounds, pages, teams of agents

Split out of CLAUDE.md on 2026-12-27, word for word. The long version of the short file's "Working with the owner" and "Working as a team".

**Newest rules** (where two notes below disagree, these win)
- PixelLab draws the figures and the halls (2026-12-24). Artists draw effects, scenery and set pieces, and clean what PixelLab made.
- New drawings, and any fix that came back weak once, go to an Opus artist (2026-11-29). A Sonnet artist keeps the first fix pass on a file it owns.
- One agent per version of a concept, in parallel (2026-11-30).
- A known weak spot goes to a Fable advisor before the owner sees it, and the page shows both.
- A page for the owner: its pictures inside the page, motion as playing loops, a comment box under each option.
- Effects work with "Lighting effects" and "Weather effects" off by default: turn them on for a shot that needs them (`performance-and-crashes.md`).

**See also:** the skills in `.claude/skills/` (`concept-round`, `before-after`, `board-shots`, `preview-publish`...), `.claude/agents/artist.md` and `advisor.md`, `art/briefs/` (one brief a job; reuse them).

## Who does what: Opus leads, Sonnet builds, Fable advises (2026-11-14, owner)

The owner was burning usage fast: in the tower-buildings pass all twelve artists ran on
Fable 5.2 (up to ~140 calls each). From now on:
- **Lead = Opus 5.5** (the main session). Splits the work, writes briefs, reviews shots,
  commits, pushes, keeps the guides. Does not draw whole figures or halls itself.
- **Artists = Sonnet 5.5**: always spawn them as `subagent_type: "artist"`
  (`.claude/agents/artist.md`, `model: sonnet`), never as general-purpose agents (those
  inherit the lead's model; a session started before the profile existed can't see it yet:
  pass `model: "sonnet"` on the Agent call instead). One piece of art each, a tool-call budget in every brief.
- **Advisor = Fable 5.2**: `subagent_type: "advisor"` (`.claude/agents/advisor.md`,
  read-only), asked ONE specific hard question (a design that failed review twice, an engine
  decision), then done. Never in the daily loop, never drawing.
- Briefs live in the repo: `art/briefs/hall-artist.md` (the shared hall brief) plus
  `art/briefs/halls/<kind>.md` (each hall's specifics). Reuse and extend them instead of
  rewriting long prompts; a new kind of job gets its own shared brief there.
- Cheap looks: render scripts (`hall-render.mjs`, `concept-render.mjs`) cropped, at most two
  look-fix passes, the browser once at the end. The lead checks shots before the owner sees
  them; only finished work goes to the owner.
- Fewer leads: one Opus lead per area at a time; archive finished lead sessions.
- **Concept rounds run through the `concept-round` skill** (`.claude/skills/concept-round/SKILL.md`, 2026-11-30: the steps below in order, and `scripts/concept-page.mjs`, the shared page with playing loops). Use it whenever the owner asks for ideas, options, concepts or variations.
- **The concept loop that works** (owner, 2026-11-24, after the Dragonbreath rounds 14-17: "this work flow is so good,
  mark this down for the future. We are getting good quality results fast"): (1) get the owner's REFERENCE picture
  (`art/briefs/ref/`) and brief what to copy plus every look already turned down; (2) a WIDE round: the lead writes a
  shared cell kit (`concept/fx-r14-kit.js`), one file per option, one artist per file in parallel (the owner may name
  the models: two Opus + one Fable won with an Opus option); (3) NARROWING rounds: the owner picks one and names a small
  change; copy the pick into 2-3 files, the page's first strip is the pick as the owner saw it, each variation turns
  one clear dial, ONE AGENT PER VERSION, in parallel (owner, 2026-11-30: "standard operating procedure. 1 agent per abc version": the picked option's artist is resumed with SendMessage for one of them, fresh artists take the others, never one agent drawing several versions in turn; the picked artist takes the HARDEST variation, the fresh ones start from the picked file with its artist's last report as a handover note (the traps it found, the numbers that worked); a round that only fine-tunes one dial stays with the one artist); (4) the lead checks a
  side-by-side sheet (ffmpeg hstack of crops) before each publish, one private Artifact page per round. Offering
  all-new constructions (rounds 9-13) failed; from the reference on, each round converged in minutes.
- **More Opus in the drawing** (owner, 2026-11-29, after the Opus artist's drover's inn: "so ridiculously good ...
  we should have opus more involved in the drawing"; their answers): NEW drawings (a building, figure or set piece
  from scratch) AND any fix that has come back weak once go to Opus artists (`subagent_type: "artist"`, `model:
  "opus"`); Sonnet artists keep first fix passes on files they own. No Opus art director: the lead reviews, Fable
  diagnoses weak spots. Building into the game: the concept artists port their own panels, as in the Greenwood.
  Redrawing older art to the new standard: not now (finish the Iron Marches first).
- **Every review page has a comment box under each character / option** (owner, 2026-12-23): run
  `scripts/page-comments.py` on the finished page (its header; the page declares `comments` and `db`). Sent notes wake the
  chat that published it and stay in the page's `feedback` collection; answer there with `{ reply, done: true }`.
- **Concept pages carry their pictures INSIDE the page** (2026-11-29: the Iron round 6 page's own image files stopped
  loading in the viewer, on the owner's iPad and on the web, even fetched by script; round 5's had worked the day
  before): inline every still and loop as a `data:image/webp;base64,...` table in the page (`PICS`, set `img.src`
  from it), WebP q88 stills / q82 loops; a ~14 MB page with 35 pictures loads fine. publish_files takes up to 32 MiB
  a file. Test it served alone (no files beside it) before publishing.
- **A known weak spot goes to Fable before the owner sees it** (owner, 2026-11-29: "If you have something you know
  is 'weak', have fable take a peak before sending it to me to see if it can direct you for a fix"): before a concept
  page is published, every weak spot the lead or an artist names goes to a Fable advisor (`subagent_type: "advisor"`,
  `model: "fable"`) with the shots, asking for a concrete fix; the artist does it, and only what Fable could not fix
  goes to the owner, labelled weak. The page shows BOTH, the weak version and Fable's fix side by side (owner, same
  day: "it might be that I don't mind the 'weak'"), so the owner picks.
- **Studio rules from the views pass** (2026-11-18, the advisor's study of every owner note,
  art/briefs/views-notes-log.md): every artist follows the standing rules now in
  `.claude/agents/artist.md` (hide by drawing never deleting; one pose read from the approved
  drawing; every frame and variant, whole figure, zoom 1 too; "NOT CHECKED" / "BLOCKED", never a
  shrugged weak spot; fix the same fault everywhere; stay inside the repo). The views brief ends
  with a mandatory "Before you report" self-check. The lead's review: never ship a weak spot
  silently (fix, send back, or ask the owner); look at the board-size strip first; classify each
  owner note and turn it into a rule for all figures before the next preview; if a fault class
  returns twice, stop and get a diagnosis; preview in small batches after a pilot figure.
  scripts/views-render.mjs now shows the whole BOX and all frames by default (it used to crop at
  the waist). **The views checker is built** (2026-11-18, owner: "Yes, build them"):
  `node scripts/views-check.mjs [only=]` bakes every views figure (side / FRONT / BACK, every frame, its
  variant) recording which drawing call owns each pixel (scripts/lib/views-cases.mjs) and FAILs: islands
  (loose pieces, feet off legs), ground (floating), box (cut off at the BOX edge), legend (stamp letters
  with no legend), face (a pauldron / shield / haft over the FRONT face), spine and stack (BACK arms
  across the back or drawn over the head's depth: the old side stack). warn: a colour the side shows that
  neither view ever does (a dropped weapon). Exit 1 on any FAIL. Run on the commit before the BACK-stack
  rebuild (`CG_ROOT=<a copy of an old src>`) it fails 41 figures, every one the owner flagged; today it
  fails 4 (rafter's spear and the thrall's axe over the face, the frost giant's pauldron in one frame, the
  necromancer's hood tip loose from behind). Owner-chosen exceptions live in its `ACCEPTED` table, never
  per-figure thresholds. `node scripts/views-sheet.mjs [only=] [fails=1]` is the contact sheet
  (.shots/views-sheet/: board size first, failing frames boxed red). Artists run both before reporting.
  Not checked by machine: weapon in the fist and matching the side pose (needs tags), looks.

## Default way of working: a team of parallel agents

The owner likes seeing many pieces worked on at once, so for any job with
more than one independent part (several towers, creatures, screens, a
balance question alongside art), split it up and run background agents in
parallel instead of doing the parts one by one. This is the default.

How it went well (September 2026 overhaul — up to seven artists at once):
- **Split by file ownership.** Each agent owns specific files (e.g. one per
  group of halls in `src/render/halls/`, one for `rigs-horde.js`, one for
  `castle.js`) and edits nothing else; shared files (`buildkit.js`,
  `folk.js`, `draw.js`) get exactly one owner, and others only read them or
  make tiny, reported edits.
- **One brief for all:** point every agent at `art/STYLE-GUIDE.md` (and this
  file) instead of re-writing the rules; add only the task, the owned files,
  and a shot-name prefix.
- **In a cloud session** (no browser pane) agents look at their work with
  `node scripts/shoot.mjs` against the shared dev server (see the style
  guide, "How to look at your work"); the lead keeps it running.
- **Rules for agents:** open their OWN browser tab (tabs_create) and close
  it when done; never resize the window or touch others' tabs; never launch
  Chrome or apps from a shell; never run git commands that change anything;
  take before/after shots in `.shots/` with their prefix; do 2–3 look-fix
  passes; finish with a short report and shot paths. Give each a rough
  tool-call budget when usage is tight.
- **The lead** (the main session) keeps working meanwhile — balance, sims,
  engine fixes — then reviews each agent's shots as it reports, commits its
  files with a clear message, and publishes. Send follow-ups to a finished
  agent (SendMessage) rather than starting a fresh one; it keeps context.
- **Split new work into independent files first** (e.g. a new
  `rigs-<group>.js` hooked into `rigs.js`) so agents never collide.

How the September 26 graphics pass ran (water, bridges, road, turf, coast,
gate, scenery, Iron and Fen grounds, apron — ten artists):
- The lead split the work into files FIRST (water.js, bridge.js, road.js,
  coast.js out of scenery.js/world.js, pixel-identical), committed that, then
  gave each artist one file. Each area went build → adversarial art-director
  review → polish, as a Workflow.
- **A cloud container has 4 CPUs, so one workflow runs only 2 agents at a
  time;** run two or three workflows side by side (each owning different
  files) to get 4-6 artists.
- **The usage limit can cut agents off mid-edit** (it did twice in the
  September 29 pass; the WIP commits saved all of it). Commit a WIP snapshot
  (build passing) whenever a team finishes, and before a long wait. After an
  interruption, brief the next round against the PRE-PASS commit
  (`git diff <base> -- <file>`), not HEAD, and hand agents the old reports as
  files to read rather than pasting them into the workflow's args.
- Agents' requests for files they don't own (engine, draw.js,
  atmosphere.js, the game component) are the lead's to do between rounds.
- A page reload from a teammate's save breaks a batch of `snap`s ("Failed to
  fetch"); shoot one board per call with a retry when artists are working.
- In `shots.html`, a marcher may carry a 4th element merged into the foe
  (`['unseated', 0.5, 0, { dropAt: 7150 }]`). Crop with board coordinates
  read off a full-board snap: a lab script's own `import()` of path.js can
  be a different module instance from the page's.

What the September 29 pass added (crews, soldiers and foes, halls, type, the
title ground, the River Watch's reach, the Powder Works):
- **The game's type is Tidy HUD · Pixel Sans** (`tidy3`, the owner's pick):
  `DEFAULT_TYPE` in `src/ui/fonts.js`, whose preloads sit in index.html
  (style guide, "Type (HUD)"). Shots of the game show it unless `?type=`
  says otherwise.
- **Scratch files go in `scratchpad/<prefix>/`,** never the scratchpad's
  root: artists overwrote each other's `grid.py` there.
- **Vite ignores `.shots/`** (`server.watch.ignored`), so a lab page or
  module edited there is never re-served — the dev server keeps its first
  transformed copy. Use a new file name per version, or keep scratch labs
  outside `.shots/`.
- **`node --check` a module after every scripted edit:** one syntax error
  makes the dev server answer 500 for that file, and every page that loads
  it breaks, teammates' included.
- **Committing only your own hunks** of a file another session is also
  changing (the lead's job; agents never run git that changes anything):
  write HEAD's version plus your hunks to a scratch copy, then
  `git update-index --cacheinfo 100644,$(git hash-object -w <copy>),<path>`
  and commit. The index takes just your hunks; the working tree keeps both
  sessions' work.
