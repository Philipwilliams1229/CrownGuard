# The tower crews, pilot: the Archer hall's bowman (2026-12-14)

Lead: Opus (this session). Rules: `art/CHARACTER-DESIGN.md` (ALL of it), handoff `art/briefs/crews-handoff.md`.

## The owner's answers (2026-12-14)
- **Aiming: keep the smooth tracking as it is now** ("Can we not make it like the smooth tracking like it is now? I really
  like that"). Today the engine eases each bowman's aim at 240 degrees a second and the figure is drawn at the nearest
  10-degree step, -70 (up the screen) to +70 (down), `"<look>@<deg>"` (`art/briefs/aim-contract.md`). The new figure is
  baked at the SAME 15 steps, every one from the skeleton (no bitmap turned), so it turns exactly as smoothly.
- **Colours per form: recolour + own gear.** One drawing; each form's livery is a palette swap of it; only gear that
  changes shape gets its own frames (the Master Longbowman's war bow = the `long` clips).
- **Size: soldier size** (~41 rows of body, like Wren's archer and the other followers), not today's ~49.
- **The towers: show one first.** The pilot bowman on today's Archer hall AND on a quick restyle of that one hall in the
  character look, side by side; the owner judges the pair.

## Artist 1: the bowman, `concept/hero-rig-bowman.js` (+ still `concept/roster-bowman.js`)
Today's figure: `src/render/pix/fig-bowman.js` (read its header and `lookOf`), the liveries `ARCHER_FOLK` in
`src/render/folk-archer.js` plus `WALL_LIVERY` in fig-bowman.js. Start from the follower `concept/hero-rig-archer.js`
(soldier build, Wren's bow handling, the kit) and the kit `concept/rig-kit.js`. Remaster, don't redesign: today's tower
bowman in the new style: the peaked cowl whose point trails him, a belted jerkin, the quiver on his back, a bracer on
the bow arm. He must read as his own man beside Wren's archer (hood and point, livery colours), plainer than Wren.
- **Clips** (names and timing the hall reads; frame counts and `hit` as today):
  - `idle`: the followers' middle ground, 4 frames ~1600 ms (breath, blink); the bow low, string hand at his side.
  - `stow`: 9 frames (today's ms): the arrow off the string, back in the quiver, ending on the idle pose.
  - `shoot@<deg>` for deg = -70, -60, ... 0 ... 60, 70 (15 clips): 16 frames, today's ms, `hit` 0.40 (the loose on
    frame 6): raise, draw, HOLD (frame 5 is full draw: the hall holds it while waiting), loose, the hand flies back,
    over the shoulder to the quiver, the arrow brought round and nocked. 0 = level ahead, negative = UP the screen.
    The bow and both arms turn about the bow shoulder (re-solve the arms on the skeleton at each angle; the torso may
    lean into a steep shot, up to ~8 degrees). The bow at an angle is DRAWN as a shape from the skeleton, never a turned
    bitmap. Frames before the raise and after the reload are the same at every angle.
  - `idleLong`, `stowLong`, `shootLong@<deg>`: the same with the Master Longbowman's war bow (taller bow, longer arrow,
    NOT a bigger man), 16 frames, today's shootLong ms, `hit` 0.40.
- **Looks** (palette swaps of the one drawing): export `LOOKS = { base, a, b, aa, ab, bb, wall }` (the hall's livery
  keys + the castle wall's crimson), each a map of LEGEND letters to new colours, built on the shared ramps and pulled
  to the new style's darkness (not today's colours copied raw; keep each form's read: base green hood / brown coat,
  b navy, aa wine hood / green coat, ab cream hood / blue coat, bb red with gold trim, wall crimson). The bow's own
  colours by key as today (bb red yew, b dark stave). LEGEND itself = `base`.
- **Marks for the engine** (art px from the feet, facing right): export `MARKS[clip][frame] = { hand, nock }` for every
  shoot clip (the bow-hand grip where the arrow leaves, the nock), computed from the baked skeleton, so the arrow can
  leave what is drawn at every angle.
- Fix today's weak spot: the low-ready arrow must not poke past the parapet (keep the idle and the hold compact).
- **Checks before you report:** `node scripts/hero-style-render.mjs mod=concept/hero-rig-bowman.js tag=bowman` (checks
  ok); `node scripts/hero-rig-check.mjs bowman` 0 problems, every warn looked at and answered; `python3
  scripts/hero-rig-play.py bowman` and look at the shoot at -70, -30, 0, 30, 70 frame by frame at 4x (nothing comes
  apart; the string hand on the string; elbows fold right); beside today's bowman
  (`node scripts/hero-style-render.mjs fig=bowman tag=bowman_today clips=idle,shoot,stow variant=base@0`) and beside
  Wren's archer (`tag=cr_archer`, already in `.shots/`) at 1x and 2x: one family, his own man. A palette sheet of all
  seven looks (idle frame 0, 1x and 4x) as `.shots/bowman_looks.png`.

## Artist 2: the Archer hall restyled, `concept/hall-archer-char.js`
A copy of `src/render/pix/hall-archer.js` (same `BOX`, same `build` signature, the same crew spots `lay.spots`, the deck
at the same height: THE CREW DECIDES THE BUILDING) restyled toward the character look: ONE dark navy line `#050824`
round the outside and between different materials, three flat tones a material (dark, body, light) with hard edges,
leaning dark, light only on the upper left, no stone-by-stone tone noise (the courses read as a few bold shapes), the
same parts in the same places (the deck and its rail, the banner, the windows, the torch, the door, the ivy, the
pennant). Form level 3 only (the one in the pictures). Render it:
`node scripts/hall-render.mjs mod=concept/hall-archer-char.js hall=archer styles=B forms=3 zoom=4 tag=hallchar_z4` and
`zoom=1 tag=hallchar_z1`, beside today's (`hall=archer ... tag=hallchar_today_z4`). The crew in those renders is
today's bowman; that is fine (the lead pairs it with the new bowman). Look at it at 1x beside today's: it must sit
with the new figures (`.shots/hs_cr_archer_sheet.png`) and still look like the same building.

## Ground rules (both)
Touch only your own files (above, their `-vN.js` copies, `.shots/<your prefix>*`, scratch in the session scratchpad
under your prefix). Nothing in `src/` or `scripts/` changes; if a shared file needs a change, say so. Run no git that
changes anything. No religious symbols. Every drawing your own. Report in under 20 lines: files, clips, what you took
and changed, weak spots in plain words ("NOT CHECKED" where you did not look).

## Status
- 2026-12-14: questions answered (above); artists 1 and 2 started.
- Artist 1 drew the bowman (one fix pass from the lead's review: the arrow lost on his coat on down shots, a stray string
  line, the arrow across his face on up shots, the ready bow past his shins); `-v0.js` = before that pass. Artist 2 drew
  the hall restyle (level 3 only; the banner's arrow laid diagonal: upright its barbs read as a cross).
- **In the game on this branch** (not signed off yet), behind the "New heroes" switch: `newcrews.js` (see CLAUDE.md
  "The tower crews in the new style"). Proved: the shot dot sits on the drawn bow grip at -70 / -40 / 0 / 40 / 70, both
  bows (`.shots/cr_dot.html`); with the switch off every Archer hall form is pixel-identical to before; gw1 sim identical.
- **Shown to the owner:** private Artifact "Crownguard: the tower crews, pilot (the Archer hall's bowman)"
  (https://claude.ai/artifact/D1ETNVnqwKLwPEtvhxePQm; notes `art/briefs/crews-bowman-notes.json`; hall loops from a
  scratch copy of hall-render.mjs that stands a concept rig's frames on a hall). Last seen = `concept/hero-rig-bowman-v1.js`,
  `concept/hall-archer-char-v1.js`. Asked: the bowman, and keep the towers or move toward the restyle.
- Weak, on the page: steep down shots (+60/+70) busy over the coat; on the steepest shots the bow turns less than the
  arrow. Not done: the bowman's data is 423 KB (frames 0 and 9-15 repeat at every angle: dedupe in the build script
  before shipping); the castle wall's bowmen and the title screen's take the new figure too (same crew) but were not
  looked at; no re-lighting by the level's sun.
- **Owner (2026-12-14), on the page:** "Let's do just the guys first, maybe tower later." The buildings stay as they are
  for now (the restyle concept is parked, `concept/hall-archer-char-v1.js`). The bowman: "He looks good, just make sure
  when he pulls his draw string arm to knock the bow that it doesn't go 'behind' his head. It disappears for a few frames
  and looks like it goes through his body." Sent back to the artist (the reload, frames 9-15: the arm drawn in front).
- Fixed the same day: the string arm goes behind the head only at the quiver (frames 9-10, stow 3-4), then comes round in
  front of the chest, outlined, to the nock (every aim, both bows, stow). Last seen = `concept/hero-rig-bowman-v2.js`. The
  page republished with Today | Last seen (v1) | Now. The data stores each distinct frame once (253 KB).
- **Owner (same day), second note:** "It still goes through his neck. When he pulls back to draw. Keep the arm lower I
  guess? Look at how we did wren." Diagnosis: the string hand anchored at the CHEEK (arrow at mouth height), so the
  forearm crossed his neck. Wren draws to the CHEST. Fixed (artist resumed): arrow at shoulder height, the hand ends on
  the chest under the chin, a short spring-back on the loose; steep down aims keep the shoulder back; steep up, the hand
  stays below the chin. Every aim, both bows. hero-rig-check 0; shot dot still on the grip (it moved ~1 px down with the
  bow); heroes' data identical. Last seen = `concept/hero-rig-bowman-v3.js`.
- **The crews' review page is now a draw-on page** (owner: "I added a new skill for drawing on the review pages. Can you
  use that for the next round?"): the `draw-review` skill (copied from the world-map branch; animated .webp/.gif now go
  in as they are, and a picture may take `wide: true` for a whole row). Private Artifact "Crownguard: tower crews,
  draw-on review" (https://claude.ai/artifact/T1rqq26pyjCs1PhxkeHqXh, slug d2ac5240-904d-4c9a-858e-ace97f9f7724,
  capabilities db + downloads). Round 1 = prefix `r1_`; words `art/briefs/crews-draw-r1-words.json`, map
  `art/briefs/crews-draw-r1-pics.json` (pictures re-made with `python3 scripts/crew-draw-pics.py <tag> <clip> <out>
  frames=1-8 z=4` from `hero-style-render` strips; tags `bowman` = v3, `bowmanv2`, `wrenref`). Republish to the same page
  each round with a NEW prefix. Asked again: is he signed off, and start the other crewmen?
- **Owner's drawing, round r1** (on "Now: draws to the chest", frames 6 and 7 ringed; `art/briefs/ref/crews-bowman-owner-r1.png`):
  "His arms should be covering his face in these frames. Moving in between his face and the camera." Reading: after the
  loose the string arm vanished behind his torso (6-7) and rose behind his head to the quiver (8-10). Now it must travel
  IN FRONT: over the torso, up across the front of his face, to the quiver; only the fingertips at the quiver may tuck
  behind. Supersedes the earlier "behind the head at the quiver" allowance. Sent to the artist.
- Fixed (artist resumed): a front flag `fz` in the rig's keys draws the string arm (z 6.25) and a carried arrow over the
  head on shoot frames 6-10 and stow keys 3-4; the hand flies to the mouth on the loose, crosses the face at eye height
  (7), passes in front of the hood to the quiver (8-10). Draw (0-5) and 11-15 unchanged, marks byte-identical, check 0.
  Weak: a salute-like upper arm on 6-7; at -60/-70 the hand is at the chin on 6; stow frame 5 the arm passes behind the
  head coming down. Last seen = `concept/hero-rig-bowman-v4.js`. Page round r2 (prefix `r2_`, words / map
  `art/briefs/crews-draw-r2-*.json`, tags `bowman` = v4, `bowmanv3`), republished on the same draw-on page.

## Round 3: every other crewman (2026-12-14)

The owner: "Good enough. Go for the other crew." Eleven Opus artists, one figure each, on `art/briefs/crews-artist.md`:
`concept/hero-rig-<mage|priest|smith|bomber|musketeer|mistress|stander|drummer|herald|builder|engineer>.js` + `concept/roster-<name>.js`,
all at 0 problems in hero-rig-check and "checks ok" in hero-style-render. Sent back once each: the falconer (the glove read as a
plank) and the herald (the trumpet read as a squiggle). The hooded master is DROPPED: nothing draws him since 2026-11-22.
The stander is one file for the clerk and the river watchman. Page: draw-on round `r3_` on the same Artifact (version
1797280085-9a48), words `art/briefs/crews-draw-r3-words.json`, map `crews-draw-r3-pics.json`; the today | new loops are made by
`python3 scripts/crew-pair-loop.py out=<prefix> A=<tag>:<clip> B=<tag>:<clip>` (time-synced, 4x over 1x), renders tagged `r3_<name>`.
Wiring notes from the artists (for after sign-off): the bombardier lets go ~15 art px lower (muzzles.js `shellFrom` behind
`sheetsOn()`); the musketeer's muzzle must read MARKS (no rigid pivot: musketMuzzle no longer fits); the falconer's glove mark is
lower (`mistressGlove`); the priest needs `LIGHT[clip][frame]` passed through for warden.js's `prec.light.k`; the builders' toss,
pitch and chip points move (table in the builder's report: builders.js / buildanim.js); the engineer's hands sit at chin height on
handles built for a taller man; the drummer and herald map `role[:b][:gold]` to gear clips + looks. Kit wishes: promote `reachFor`
/ `intent` (engineer), `shiftNear`, `flagsAt` to the rig kit; `hero-rig-play.py` needs the tag `rig<name>` (the brief should say so).

## Round 4: the heroes' new lines on the crews (2026-12-15)

Owner: "go ahead and update the design doc and then apply this to the tower crew". The tinted line (art/CHARACTER-DESIGN.md
rule 2) moved into `scripts/lib/tint-line.mjs`; build-hero-sheets.mjs `TINT` now covers every crew (the bowman in the game;
heroes' and followers' data byte-identical), and `hero-style-render.mjs tint=1 [look=<name>]` renders reviews with it.
Page: round `r4_` on the same Artifact (version 1797293503-78e8), words `crews-draw-r4-words.json`, map `crews-draw-r4-pics.json`,
renders tagged `t4_<name>` (looks `t4L_<name>_<look>`). The hall composites of round 3 were navy and are left out.
