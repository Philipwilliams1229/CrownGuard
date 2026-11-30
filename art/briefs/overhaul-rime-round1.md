# The overhaul in the Rimewater: concept ROUND 1 (2026-11-29, owner: "Concept")

The Greenwood overhaul is live; the Iron Marches overhaul is built on every board (merged into this branch from
`claude/cool-cannon-tz47ct`, not yet on main). Now the Rimewater, the same way: concepts first, the owner picks,
then ONE board built to play, then the rest. This round BUILDS NOTHING INTO THE GAME.

READ FIRST: `art/briefs/overhaul-rime-scouting.md` (today's state, what each chapter brings, the questions);
`art/briefs/overhaul-concepts.md` (what a good concept is: bold, still this game, Canvas 2D, shown in context);
`art/briefs/overhaul-animation.md` (the playing loops); `art/briefs/overhaul-iron-round1.md` (the last round run this
way, and the owner's picks at its end: how they react); `art/briefs/overhaul-round2.md` (the owner's Greenwood words);
`art/STYLE-GUIDE.md` (palette, the one-pixel tinted line, one sun, the rock rule); `art/story/2-rimewater.md` (the
chapter's story: the guard defend the coast's fishing towns and harbour forts against the Rime Clans' landings).

## Where the owner stands

The owner skipped the survey's questions and asked for concepts, so the options themselves must ASK them. The lead's
suggested defaults (not confirmed: an option may test the other side, and say so in its one-line idea):
- Mood: a mix by level: wild strands and skerries early, the coast's towns in the middle, the Jarl's war host at the
  end. The chapter is now the campaign's SECOND (after the Greenwood): it should read as a second triumph, bright and
  cold, not the grim far end of the map.
- Season: deep winter. Shadows on snow BLUE-VIOLET at every hour (today they go brown at golden / late: fix it in
  every option you show at low sun).
- Every lived-in place has a light; fires always lit.
- What the owner turned down before (do not offer it): "chia pet" foliage, over-detailed ground ("way too
  detailed"), too many edge kinds on one stretch ("too busy"), shingle river edges (the Greenwood; a SEA beach of
  shingle is not ruled out), conifers that change colour, rocks that look "weird and two toned" (make rocks SOLID,
  few lines on the faces). The owner's phrase for what works: bold, but calm.

## Engine truth (art only unless you say otherwise, plainly)

The road, the halls' ground, river courses and widths, bridge spans, pond ellipses and each coast's waterline come
from the realm data and the engine (`src/data/terrain.js`, the realm's `coast`, `rivers`, `ponds`; landings put their
parties ashore on the sand line; the River Watch docks at the water's edge; `SEA_CAP` keeps 11 px of open water by
the shore for its skiffs). Draw on top of that truth. If an option NEEDS a change (a new coast shape, a wider river,
a repathed river, a place that takes ground halls could use), say exactly what, in the notes and in its one line.

## The five panels (one Opus artist each)

Each: TODAY (the game as it is, same framing) then A / B / C, three different IDEAS, not three strengths. At least
one option at golden hour or sunrise. At least TWO playing loops per panel. Every option readable at board size
(shrink to 840 wide and look): the road, the halls and the foes stay the clearest things on screen. Use the Rime
faction (`selectFaction("rime")`) so the right foes march.

1. **sea** (Frostwake Strand `frostwake` with its landing; The Seal Rocks `sealrocks` or Whalebone Bay `whalebone`
   for a second coast): the cold sea and its shore, the chapter's signature (9 of 15 boards). Today: bays with hard
   straight sides that read as a cut-out rectangle, a flat grey shingle band, fast ice, floes all one shape
   (`src/render/coast.js`, `scenery-rime.js` `iceBake` / `drawBrash`, `src/render/waterlook.js`). Ideas to test, e.g.:
   a shelving shore with an ice foot and a tide line; a rocky coast with headlands, sea stacks and skerries and small
   landing beaches between them; broken pack ice with open leads. Floes, bergs, seal rocks and the longship belong
   in it. Loops: the swell against the shore / ice; a longship running up onto the beach; floes drifting.
2. **ground** (Runestead `runestead`, plus open snow on one coast board): the snow ground and the road. Today: one
   blue smear repeated over every board, the road a flat grey band with a hard even edge
   (`scenery-rime.js` `rimeTurf`, `rimeRoad`). Ideas to test, e.g.: calm drifts (the Rime's answer to the Greenwood's
   calm meadow); wind-scoured ground with rock, dead grass and frozen pools showing; HEIGHT: snow terraces / ice steps
   (the owner once said terraces "look cool on rimewater"; the land must stay flat where halls stand and the road runs,
   or say what would change). The road: trodden snow with old flagstones showing, no ruts; each option its own. Fix the
   brown low-sun shadows. Loops: spindrift blowing across the drifts; one loop of your best option under a full
   blizzard (`weather=blizzard:1`).
3. **water** (Glacier Foot `glacierfoot`: two rivers, a confluence, two bridges; Ice-Fjord `icefjord` for the
   up-the-screen crossing; Frostmere `frostmere` for ponds): rivers, bridges, ponds. Today: dark flat bands with a thin
   ice rim, flat stone-slab bridges. Start from the approved Greenwood river painter (`src/render/overhaul/water.js`,
   `field.js`, `waterlive.js`) and the Iron gorge and humpbacks (`src/render/overhaul/iron/water*.js`,
   `iron/bridges.js`): change edges, ice and stone, keep the water's language. Ideas to test, e.g.: a rock-and-ice
   gorge; a frozen river with open black leads; milky turquoise glacial meltwater. Bridges: snowy stone humpback, a
   Rime timber bridge with carved posts, anything of yours; the up-the-screen rule stands
   (`art/briefs/bridges-upscreen-rule.md`). Ponds as small iced lakes (the Greenwood's lake bodies,
   `concept/overhaul3-lakes.js`). Loops: water past ice edges; a walker crossing a bridge.
4. **places** (Whalebone Bay `whalebone` or Frostwake `frostwake` for the towns; Skaldhold `skaldhold` for the war host):
   what lives beside the road. The story: each level saves a fishing town or harbour fort; the Jarl's war host gathers
   at the end. Today: one to three small longhouses and a drying rack (`scenery-rime.js` `rmlonghouse`, `rmrack`,
   `rmboat`, `rmwhale`, `rmlongship`). A / B / C are three treatments of the SET, e.g. the crown's fishing town (stone and
   timber, slate or turf roofs, nets, boats drawn up, a harbour fort or jetty); the coast's old clan-built steadings;
   the Jarl's war host (hide tents, carved standards, longships drawn up, fires). Each set: at least a hamlet, a
   harbour piece (jetty / quay / fort), a beacon or lookout, and one more of yours (a whaling strand, a smokehouse...),
   at the halls' scale (the Iron inn, `src/render/overhaul/iron/work-inn.js`, is the standard to match), ground worn
   round them, their lights through `noteLamp`. Start from the Greenwood's places (`src/render/overhaul/decor*.js`,
   `lights.js`) and Iron's (`iron/places*.js`). Places stand OFF the road on ground no hall could use where possible.
   Loops: smoke and lamps; boats bobbing at a jetty or nets / fish racks in the wind.
5. **wild** (the edge wood and spawn of Glacier Foot `glacierfoot` and Drakesfell `drakesfell`): trees, rocks, ice and
   the spawn glacier. Today: one spruce shape planted in rows, small rocks, the icefall as identical crystal clusters in
   a line like a fence, the spawn glacier a flat pale slab (`scenery-rime.js` `rmspruce`, `rmrock`, `rmicefall`,
   `bakeRimeGate`). Start from the approved tree method (`src/render/overhaul/treeart.js`, `iron/tree-art.js`: one
   welded body, variety in how foliage fills each skeleton) and the Iron crags (`iron/crags-kit.js`, the rock rule).
   Ideas to test, e.g.: heavy snow-laden boreal forest; wind-swept tundra (sparse, bent, bare rock); glacier country
   (seracs, blue crevasses, big ice). The spawn glacier and the clan gate in it are part of this panel. Wildlife that
   runs off (hares, ptarmigan, a fox, seals by the shore): the Greenwood's `life.js`. Loops: wind and snow falling off
   boughs; wildlife.

## Files, names, tools (this is a CLOUD container: no browser pane)

- Your painter `concept/ovr1-<panel>.js`, your lab `ovr1-<panel>.html` (repo root), your notes `concept/ovr1-<panel>.md`.
  NOTHING under `src/` is edited. Import the game's modules with LITERAL paths (`import("/src/render/...")`): a
  variable import is a second copy of the module with its own caches. The Iron concept painters (`concept/ovi1-*.js`
  ... `ovi5-*.js`) and labs (`ovi1-*.html`) are worked examples of exactly this job: copy their structure.
- To draw through the overhaul's slots on a Rime board: register your painters for a set of your own with
  `register(name, impl, "<set>")` (src/render/overhaul/index.js) and put `?ovh=1&ovhset=<set>` in the lab URL;
  `?ovh=0` for TODAY. Use a set name that is yours alone (`rime_<panel>`), so two panels never collide.
- Stills: `.shots/ovr1_<panel>_<scene>_<today|A|B|C>.png`, each at most 1680 x 1120 (2x an 840 x 560 view or a crop).
  Loops: `.shots/ovr1_anim_<panel>_<name>_c<cols>r<rows>_fps<n>.png` + `_still.png`, per the animation brief.
- Look with `node scripts/shoot.mjs "/ovr1-<panel>.html?..." "" <waitMs>` (headless Chromium on the dev server at
  http://127.0.0.1:5173; don't start or stop it; if it stops answering wait 30 s and retry 3 times, then say BLOCKED).
  `ovh-millrace.html?realm=<id>&faction=rime&ovh=0&frames=4&towers=...` shoots any real board with the engine running.
  Read the PNG to look. Crop / shrink with Python PIL into `.shots/ovr1_tmp_<panel>_*` and delete them after.
- `node --check` every module after every edit. Never run git that changes anything. Never search outside the repo.
  Stay in your own files. Disk is shared: delete PNGs you no longer need.
- Budget: about 120 tool calls. At least three look-fix passes.

## Your report (short)

Each option's idea in one line; the PNG and loop paths; cost (bake / per frame / memory) and what the engine would
need; weak spots, honestly ("NOT CHECKED" where you didn't look); the option YOU would pick and why. A Fable advisor
looks at every weak spot before the owner does and may send work back to you.

## STATUS

- 2026-11-29: brief written; five Opus artists dispatched (sea, ground, water, places, wild). The blizzard's own look
  waits for round 2 (only one loop of it here, in the ground panel).
- 2026-11-29/30: the usage limit cut all five off at the start; resumed 2026-11-30, then PAUSED by the owner
  ("Ok pause here") mid-pass. WIP committed: every panel has its painter and lab (`concept/ovr1-*.js`, `ovr1-*.html`;
  only water has its `.md` notes yet) and some stills and loops in `.shots/ovr1_*` (not committed: local to this
  container). None has reported; none reviewed. To resume: SendMessage each artist (the lead's session holds their ids)
  or brief a fresh one against these files.
