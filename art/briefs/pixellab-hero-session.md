# Brief: one hero's sub-session in the PixelLab heroes job (2026-12-15)

You are ONE hero's sub-session. The manager (session "heroes-manager", id `local_3197320c-bacf-4415-98a7-eaf22316b16b`; NOT necessarily the session that started you) runs the job; its brief is
`art/briefs/pixellab-heroes-manager.md`: read ALL of it, then do your hero's part below. The recipe as it was really
run for Ysolde is `/Users/philiplago-williams/Desktop/CrownGuard/reference/pixellab/out/PIXELLAB-GUIDE.md`, section
"A hero straight from PixelLab into the game" (read it in the Desktop folder; it is not in git).

## Read first

1. `CLAUDE.md` (the project's rules: "Several sessions at once", "Who does what").
2. The PixelLab guide above, all of it.
3. `/Users/philiplago-williams/Desktop/CrownGuard/reference/pixellab/out/heroes/README.md` and your hero's `<hero>.md`
   (identity, weapon hand, the owner's past decisions, the art direction).
4. The earlier rounds' pages in `/Users/philiplago-williams/Desktop/CrownGuard/.shots/`: `pxl_heroes_round3.html` is the
   latest (front view only, 3 versions of ours + 3 new takes per hero); its pictures and the PixelLab image ids are
   in the shared notes `/Users/philiplago-williams/Library/Application Support/Claude/side-session-notes/local_12841cc9-4434-4304-aea1-e5c2db90083e/pixellab-test.md`
   (rounds 10-12) and the test session's scratchpad `/private/tmp/claude-501/s/894720907304/scratchpad/` (READ ONLY).
5. The worked example on this branch: `art/heroes/ysolde-pixellab/manifest.json`, the headers of
   `scripts/build-pixellab-hero.mjs` and `scripts/hero-normals.mjs`, `git show --stat b232e221 c1855c21 da1da7eb`,
   `art/CHARACTER-DESIGN.md`.
6. Your hero's clip list: `src/render/pix/newheroes/<hero>.js` (the truth: keep every clip's frame count and length).

## Rules for every hero session

- **Files you own:** `art/heroes/<hero>-pixellab/`, `art/heroes/normals/<hero>/`, `src/render/pix/newheroes/<hero>.js`
  (generated), `src/engine/heroes/<hero>.js` and `src/render/heroes/<hero>.js` only if a shot or effect point must
  move, your own shots (prefix below) and scratch. Nothing else.
- **The shared files are the manager's:** `src/render/pix/sheetfig.js`, `bake.js`, `pixrigs.js`,
  `scripts/build-pixellab-hero.mjs`, `scripts/hero-normals.mjs`, `scripts/build-hero-sheets.mjs`, `newhero-lab.html`.
  Need a change there? Ask the manager with SendMessage and wait; it makes it and tells you to merge it in.
- **PixelLab** (`mcp__pixellab__*`, `search_help` is free): several hero sessions share one account (10 jobs at once
  for the whole account). Start jobs at least 8 s apart and keep no more than 3 of yours running at once. A refused
  "wait longer" job is not charged: wait and retry.
- **Git:** commit to your own branch only, staging your own paths. Never push, never merge, never touch the Desktop
  folder's checkout (`/Users/philiplago-williams/Desktop/CrownGuard`, far behind and edited live by others) or the
  test session's worktree `cg-ys`. Don't stop the shared dev server on 5173: run your own on another port with its own
  `CG_VITE_CACHE` if you need one.
- **Artists:** drift fixes by `subagent_type: "artist"` (Sonnet); a fix that came back weak once goes to an Opus
  artist (`model: "opus"`). Before the owner sees a known weak spot, a Fable advisor (`subagent_type: "advisor"`,
  `model: "fable"`) looks at it and suggests a fix; show both if the fix isn't clearly better.
- **Pages** for the owner: private Artifacts built with `scripts/concept-page.mjs` (the concept-round skill), pictures
  inlined, big and at true size side by side with today's hero, every loop with a Slow button. The owner is on their
  phone: test the page alone before publishing.
- **Reports go to the manager** (SendMessage, `to`: `local_3197320c-bacf-4415-98a7-eaf22316b16b`; it relays to the owner): at the end of each phase step, say what is done, what it cost
  (and the account's balance from `get_balance`), the page link, the weak spots in plain words, and the ONE question
  for the owner as a pick (A / B / C). The owner is new to coding: plain words, no jargon.

## Phase 1: the design, front view only (cheap)

**The owner's direction (2026-12-15, their words): "No have them start from the generations we had before. Plus
ysolde as a reference for the style of our world."** So: NO fresh wide round. Phase 1 starts from the PixelLab images
already made for this hero in the earlier rounds (round 3's fronts and the earlier looks A / B / C and the new takes:
`reference/pixellab/out/heroes/`, `.shots/pxl_heroes_*`, the image ids in the shared notes). The approved battle-mage
Ysolde (her locked front, PixelLab id `ee2a26a3-bfde-466a-a38b-54f55c93284f`, and her in-game frames in
`art/heroes/ysolde-pixellab/frames/`) is THE style reference every hero is matched to: outline, palette weight,
shading, proportions, size. Every narrowing edit gives Ysolde as the style image.

As in the manager's brief: start from the owner's pick in round 3 if there is one (the manager tells you), else show
the owner round 3's six for your hero again and ask which to start from. Narrowing rounds edit the picked image
(`edit_image_pro_flash`, ~5 a try), front view only, at the game's size (64 x 64 canvas, the figure about as tall as
today's hero, feet at the bottom). **The stance trap:** before locking, the design must stand with its feet under its
hips (else every walk goes bow-legged). Lock: turn it to 8 directions (`create_character_pro_flash` with
`source_image_id`, or `rotate_image`) and show the turning loop; the weapon stays in the same hand all round.
Budget about 60 generations; stop and ask before 100. Only after the owner approves: Phase 2.

## Phase 2: playable in the game

**When a held weapon won't move** (Ysolde's Thunderclap, 2026-12-15: hand-posed skeletons raised her free hand and
left the staff where it was): edit a KEYFRAME of the hero in the pose you want (`edit_image_pro_flash` on a frame),
then animate from the rest pose to that keyframe in PixelLab; fix any shrunken weapon with the hero's own pixels.
**Small weapon moves** (Aldric's walk): hand offsets of +-0.02 on the skeleton are lost (PixelLab redraws the weapon from the
picture), +-0.055 with the elbow swings it far too far. For a subtle bob, have an artist shift the weapon's own pixels 1 px in
step (free). **An archer holding the bow in the LEFT hand stands side-on with NEGATIVE hips / chest turn** in skeleton-v3
(Wren); positive turns the bow shoulder away.
**Front walk (toward us): keep hips and chest turn at 0** (Wren): the side walk's +-6 degree hip turn twists the feet outward
in the front view, so she looked to spin on her heels.
**Cloth that should swing** (Hale's cape): skeleton-v3 walks keep cloth stiff; PixelLab's freehand `pixminimax` walk (1 a direction)
moves it, at the cost of a softer weapon. **A weapon that changes shape** (his halberd became an axe): name its parts in the
keyframe edit (spear point, ONE blade, a hook) and compare the head with the locked front before animating.

The manager's brief, steps 1-8, and the guide's recipe: 8-direction character; every clip at today's frame count and
length; the walk is Ysolde's hand-posed walk B (feet landing under the hips) carried to front and back in one motion;
attacks and abilities from skeleton-v3 library moves, posed by hand when they go wrong; frames + `manifest.json`;
drift check; `node scripts/build-pixellab-hero.mjs <hero>`; lighting maps; re-measure every point the engine reads off
the figure; every check (build, `node scripts/sim.mjs --level gw3 --endure` identical before and after, the board at
sunrise / noon / golden hour, every direction, attack, both abilities); the review page. Budget about 120
generations; report the spend on every page.

## The heroes

### Ysolde (shots `ysf_`): Phase 2 finish ONLY

Her design is locked (variation 3: battle-mage, long loose white hair, no stole, storm-teal cape) and she is already in
the game on this branch with the narrowed walk B the owner approved (`da1da7eb`; rebuild with
`node scripts/build-pixellab-hero.mjs ysolde`). Her PixelLab character id is `ee2a26a3-bfde-466a-a38b-54f55c93284f`.
1. Weak spots: in Thunderclap the staff lifts only a little at game size (try a new skeleton-v3 move or a hand pose);
   in the attack's wind-up the staff head reads as a cup for a few frames; PixelLab's own spell flashes are still drawn
   in a few frames (the game draws its own: remove them with her own pixels).
2. Every Phase 2 check with the narrowed walk in.
3. A final review page: Ysolde on `origin/main` today beside the new one. Her apprentices stay as they are.
Budget about 40 generations; stop and ask past 60. Once the owner approves her she is the reference every other hero
is matched to (size, outline, lighting).

### Sir Aldric (shots `ald_`)

Clips: idle 8 / 1700, walk 8 / 720, front 8 / 720, back 8 / 720, attack 12 / 760, slam 14 / 1100, charge 16 / 1200.
Clean-shaven (owner). Sword in the RIGHT hand, shield on the left, in every view. The charge's lance / sword line and
the slam's point must be re-measured off the new frames. Phase 1 first.

### Wren (shots `wrn_`)

Clips: idle 8 / 1900, walk 8 / 680, front 8 / 680, back 8 / 680, attack 14 / 1000, volley 8 / 800, heart 16 / 1400.
The hunting cap and feather, NEVER a hood (owner, until 2026-12-15: then the owner asked for hoods and picked "Hood 1 no feather": a green hood up with a short cowl, no cape, laced waist; locked as PixelLab character 012582e5-82f1-4491-ba81-c4820a78d8e2, pending their approval of the turn). Her arrows leave the bow: the shot point is read from the figure
(her `AIM`, `engine/muzzles.js`): re-measure it. The volley aims at the sky. Phase 1 first.

### Captain Hale (shots `hal_`), later

Clips: idle 8 / 1800, walk 8 / 780, front 8 / 780, back 8 / 780, attack 12 / 900, sweep 14 / 1100, spin 2 / 130,
levy 14 / 1300. His moustache. The halberd hid behind his cloak in the back-left view in every PixelLab round so far.
The whirlwind `spin` shows side / front / back by where the blade is (`render/heroes/hale.js` `spinAt`): check how his
sheet supplies the front and back spin poses before you start.

### Brother Osric (shots `osr_`), later

Clips: idle 8 / 1800, walk 8 / 800, front 8 / 800, back 8 / 800, attack 12 / 860, sanctuary 14 / 1250, consecrate
16 / 1300. The mace hung like a flail on a chain in looks A and B (it is held low today). The owner was shown an
ORIGINAL and a NEW Osric: the manager asks which.
