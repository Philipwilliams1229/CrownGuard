# Brief: the managing session for the PixelLab heroes (2026-12-15)

The owner, after Ysolde went into the game as PixelLab drew her: "Honestly no issue anymore! I'm super impressed.
This is a huge step up for the game." Then: "I'd like to start working on the rest of the heroes ... a new managing
session that opens a sub session for each hero. Start with picking the front facing view to get the design down without
using too many generations, then going through the motions that we just did to get them all rigged into the game.
Things like the larger view and portrait can be worked out later. In game playable first."

You are the MANAGER. You do not draw. You open one sub-session per hero (five: Ysolde too), keep them from colliding, check their work,
put each hero's pages in front of the owner, and fold the approved heroes together on one branch. The owner is new to
coding: plain words, no jargon, every question one they can answer with a pick.

## The five heroes

The owner (same day): "Open one for ysolde too." So there are FIVE sub-sessions.

**Ysolde** is the worked example and is nearly done: the PixelLab test session (session id
`local_37504579-0a65-4bf4-af9e-008ccab84f26`, "PixelLab test: grounded dragon reference") put her in on the branch
`ysolde-battlemage` and is swapping in the narrowed walk B the owner approved ("feet brought in is perfect"). Her
sub-session needs NO Phase 1 (her design is locked: variation 3, the battle-mage with long loose white hair, no stole, a
storm-teal cape). It starts once the test session has finished (ask it, or check the branch for the narrowed walk with
its lighting maps), takes her over from that branch, and finishes her Phase 2:
- the weak spots on her review page: in Thunderclap the staff lifts only a little at game size; in the attack's
  wind-up the staff head reads as a cup for a few frames; PixelLab's own spell flashes are still drawn in a few frames
  (the game draws its own);
- every Phase 2 check below with the narrowed walk in;
- a final review page for the owner. Her followers (apprentices) stay as they are.
Her sub-session runs alongside the first pair (it is small). Once the owner approves her, she is the reference every
other hero is matched to (size, outline, lighting).

The other four, each with today's game clips (frames, length): keep every clip's frame count and length, so the
engine's timing is untouched.

| Hero | Clips today | Watch out for |
|---|---|---|
| Sir Aldric | idle 8 / 1700, walk 8 / 720, front 8 / 720, back 8 / 720, attack 12 / 760, slam 14 / 1100, charge 16 / 1200 | clean-shaven (owner); sword in the RIGHT hand, shield on the left in every view |
| Wren | idle 8 / 1900, walk 8 / 680, front 8 / 680, back 8 / 680, attack 14 / 1000, volley 8 / 800, heart 16 / 1400 | the hunting cap and feather, NEVER a hood (owner); her arrows leave the bow: the shot point is read from the figure (her `AIM`, `engine/muzzles.js`), so re-measure it; the volley aims at the sky |
| Captain Hale | idle 8 / 1800, walk 8 / 780, front 8 / 780, back 8 / 780, attack 12 / 900, sweep 14 / 1100, spin 2 / 130, levy 14 / 1300 | his moustache; the halberd hid behind his cloak in the back-left view in every PixelLab round so far; the whirlwind `spin` shows side / front / back by where the blade is (render/heroes/hale.js `spinAt`): check how his sheet supplies the front and back spin poses before you start |
| Brother Osric | idle 8 / 1800, walk 8 / 800, front 8 / 800, back 8 / 800, attack 12 / 860, sanctuary 14 / 1250, consecrate 16 / 1300 | the mace hung like a flail on a chain in looks A and B (it is held low today); the owner was shown an ORIGINAL and a NEW Osric: ask which |

Read the clip list again from `src/render/pix/newheroes/<hero>.js` on your branch before you brief: it is the truth.
Their followers (Aldric's squires, Wren's archers, Hale's watchmen, Osric's templars, Ysolde's apprentices) are NOT in
this pass unless the owner says so. Large cutscene figures and portraits: LATER (owner).

## Where you work

- **Never in `/Users/philiplago-williams/Desktop/CrownGuard` itself.** That folder's `main` is ~540 commits behind
  GitHub and other sessions edit it live.
- Ysolde's work is on the branch `ysolde-battlemage` (two commits on top of `origin/main`; worktree
  `/private/tmp/claude-501/s/894720907304/scratchpad/cg-ys`, which belongs to the PixelLab test session: never edit it).
  If the owner has pushed Ysolde to `main` by the time you start, branch from `origin/main`; otherwise make your own
  worktree from `ysolde-battlemage` on a new branch `heroes-pixellab`. Every hero sub-session gets its OWN worktree
  branched from yours (`hero-<name>`), and you merge each one back when the owner approves it.
- Nothing is pushed to GitHub until the owner says so, in words, for that push.
- The shared files are YOURS ALONE: `src/render/pix/sheetfig.js`, `src/render/pix/bake.js`, `src/render/pix/pixrigs.js`,
  `scripts/build-pixellab-hero.mjs`, `scripts/hero-normals.mjs`, `scripts/build-hero-sheets.mjs`, `newhero-lab.html`.
  A sub-session that needs a change there asks you (SendMessage) and you make it on your branch, then tell every
  running sub-session to merge it in. Each sub-session owns only `art/heroes/<hero>-pixellab/`,
  `art/heroes/normals/<hero>/`, `src/render/pix/newheroes/<hero>.js` (generated), its hero's `src/engine/heroes/<hero>.js`
  and `src/render/heroes/<hero>.js` if a shot or effect point must move, and its own shots and scratch.

## Read first (and point every sub-session at the same)

1. `CLAUDE.md` on your branch (the project's rules; "Several sessions at once"), `notes/heroes-look.md`, `notes/how-we-work.md` "Who does what".
2. `art/pixellab/PIXELLAB-GUIDE.md`: PixelLab's
   tools, costs and the rules that each cost a round to learn. The PixelLab test session was asked to add the whole hero
   pipeline to it; if it has, that section is the recipe.
3. `art/pixellab/heroes/README.md` and `<hero>.md` (each hero's design doc: identity, weapon hand, the owner's
   past decisions) and the earlier rounds' pages under `.shots/`, on the owner's Mac only (`pxl_heroes_round3.html` is the latest: front view
   only, 3 versions of ours + 3 new takes per hero).
4. The worked example, on `ysolde-battlemage`: `art/heroes/ysolde-pixellab/manifest.json`, the headers of
   `scripts/build-pixellab-hero.mjs` and `scripts/hero-normals.mjs`, the diff of the two commits
   (`git show --stat b232e221 c1855c21`), `art/CHARACTER-DESIGN.md`.

## Phase 1, per hero: the design, front view only (cheap)

**The owner's direction (2026-12-15, their words): "No have them start from the generations we had before. Plus
ysolde as a reference for the style of our world."** So: NO fresh wide round. Phase 1 starts from the PixelLab images
already made for this hero in the earlier rounds (round 3's fronts and the earlier looks A / B / C and the new takes:
`art/pixellab/heroes/`, `.shots/pxl_heroes_*` (on the owner's Mac only), the image ids in the shared notes). The approved battle-mage
Ysolde (her locked front, PixelLab id `ee2a26a3-bfde-466a-a38b-54f55c93284f`, and her in-game frames in
`art/heroes/ysolde-pixellab/frames/`) is THE style reference every hero is matched to: outline, palette weight,
shading, proportions, size. Every narrowing edit gives Ysolde as the style image.

Goal: the owner approves ONE front-facing design before any animation is made.
1. Start from round 3 (`pxl_heroes_round3.html`). If the owner has already named a pick ("Aldric new 2"), go straight
   to step 3.
2. Narrowing rounds, FRONT VIEW ONLY, at the game's size (64 x 64 canvas, the figure ~56 px tall, feet at the bottom):
   the pick plus 2-3 variations, each turning ONE dial the owner named (Ysolde's round was: no stole / long loose hair /
   both with a teal cape). Edit the picked image (`edit_image_pro_flash`, ~5 a try) rather than generating from scratch.
   One page per round, big and at true size side by side with today's hero.
3. **The stance trap (cost Ysolde a whole extra round):** PixelLab builds the skeleton from the reference's stance. If
   the approved picture stands with the feet wide apart, every animation walks bow-legged ("like a cowboy"). Before
   locking, make sure the design stands with its feet under its hips; if not, ask for a feet-together version of the
   SAME design and show it.
4. Lock it: turn it through 8 directions (`rotate_image` given the front, ~1 a frame) and show the turning loop; the
   weapon must stay in the same hand all the way round. The owner approves; only then Phase 2.

Budget: about 60 generations a hero for Phase 1. Stop and ask before going past 100.

## Phase 2, per hero: playable in the game (what was done for Ysolde)

1. Make the PixelLab character from the locked design (8 directions). The side view the game uses is PixelLab's
   THREE-QUARTER view (south-east): the owner picked it for Ysolde because the straight profile hid her face behind
   her staff. Show both if it is close.
2. Animate every clip in the table, same frame count and length as today. The walk is Ysolde's **walk B**: posed by
   hand on the skeleton (a foot lands, the body sinks onto it, the other leg passes straight under the body, the body
   rises), with each foot landing UNDER THE HIP, never out at the shoulder; then carried to the front and back views by
   adding those directions to the same animation (one motion, each view drawn from its own picture). Copy Ysolde's poses
   as the starting point. Attacks and abilities: try PixelLab's own first; when it goes wrong (Ysolde's attack thrust
   backward, Thunderclap twice without the staff raised), pose the skeleton by hand. About 3 generations a try.
3. Download into `art/heroes/<hero>-pixellab/frames/<clip>/frame_000.png ...` and write its `manifest.json` (the walks
   `"anchor": "cycle"`, so the feet are averaged over the step and the figure is not lined up on a lifted foot or the
   weapon's foot).
4. Drift check by an artist: fix ONLY what PixelLab got wrong between frames (a doubled head, the weapon leaving the
   hand for a frame, a flicker, a stray pixel), using the figure's own pixels. Never redraw a pose. Sonnet artist
   (`subagent_type: "artist"`); if a fix comes back weak once, an Opus artist.
5. `node scripts/build-pixellab-hero.mjs <hero>`, then the lighting maps (`scripts/hero-normals.mjs` steps 2-5 in its
   header; PixelLab `create_normal_map`, 0.1 a call), so each level's sun, spell light, fire and the moon light the hero.
6. Re-measure every point the engine or effects read off the figure: shot and muzzle points, a staff or blade tip,
   where a spell leaves, the charge's lance line. The shot must leave what is drawn.
7. Checks, all of them: the game builds; `node scripts/sim.mjs --level gw3 --endure` identical before and after (art
   must never change the rules); the hero on a real board at sunrise, noon and golden hour, walking every direction,
   attacking, both abilities (`board-shots` skill, or the before-after skill); weapon in the fist in every frame; feet
   on the ground; nothing loose.
8. A review page (private Artifact, the concept-round skill's page): today's hero beside the new one, every clip playing
   at game speed with a **Slow** button, the frames laid out under each, weak spots labelled in plain words. Fable
   (`subagent_type: "advisor"`, `model: "fable"`) looks at any weak spot first and suggests a fix; show both if the fix
   is not clearly better.

Budget: about 120 generations a hero for Phase 2. Report the spend on every page.

## How to run the sub-sessions

- One sub-session per hero (`start_session`, `context: "fresh"`, own worktree from your branch, Opus). Its brief: this
  file, its hero's row, its owned files, and "report to the manager, never push, never merge".
- **Two at a time.** PixelLab runs at most 10 jobs at once for the whole account and refuses jobs started closer than
  ~6-8 s apart; four sessions firing at once fail each other. Suggested order: Aldric and Wren first (Aldric is the
  most-seen hero), then Hale and Osric. Phase 1 of the next pair can start while the first pair is in Phase 2.
- Each sub-session's reports come to you. Check its page and shots yourself before the owner sees them. Relay the
  owner's picks to the right session in their own words.
- When the owner approves a hero: merge `hero-<name>` into your branch, rebuild, rerun the checks with every new hero
  together, and say so. When all five are in (or when the owner asks), ask the owner whether to push.
- Usage: this is a big job for the owner's Claude usage. Keep the drawing in PixelLab, the artists to drift fixes, and
  your own looks to the board-size strips first.

## Standing rules from the owner

- Nothing goes into the live game unseen; nothing is pushed without their word.
- Never upload other people's pictures (the owner's stock examples) to PixelLab: describe them in words.
- Aldric clean-shaven; Wren's cap and feather, no hood; Hale's moustache.
- Every question to the owner is one decision with clear options (pick A / B / C).
- Keep `notes/heroes-look.md` current: when the first of these heroes lands, add a section saying the heroes are PixelLab figures
  now, how to redo one (this recipe), and where the files live.

## Report to the owner, each time

What is done and what it cost (generations left of the month's 5,000, which refill around 2027-01-15), the page link,
the weak spots, and the one question that is theirs.
