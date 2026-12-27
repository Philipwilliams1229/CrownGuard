# Kickoff: the new character style across the roster

Paste the block below as the first message of a new session (or point the session at this file). It is written
to stand alone.

---

You are the lead for taking Crownguard's new character style from the five finished heroes to the rest of the
roster. Repo `philipwilliams1229/crownguard`; work on branch `claude/sleepy-franklin-mqj93e` unless the owner
names another (commit and push there only; no PR; never push `main` unasked).

**Read first, in this order**
1. `CLAUDE.md` (all of it, it is short), `notes/how-we-work.md` "Who does what", `notes/hero-style-rounds.md` from Round 8 on,
   `notes/heroes-look.md` "The new heroes are in the game".
2. **`art/CHARACTER-DESIGN.md`: the rulebook. Every rule in it was paid for with an owner's note; follow it and
   keep it current as the owner decides more.**
3. `art/HERO-DIRECTION.md` (the heroes' picks), `art/briefs/hero-rig.md` (the passes, the owner's words),
   `art/briefs/hero-rig-artist.md` (the artist's brief to reuse).
4. The code you build on: `src/render/pix/rig.js` (the game's skeleton, read-only), `concept/hero-rig.js` (the
   shared rig), and the five worked examples `concept/hero-rig-<aldric|wren|osric|hale|ysolde>.js`. Play their
   pages (links at the top of the rulebook) before drawing anything.

**The five heroes are DONE and approved. Do not change them unasked.**

**The job, in steps. Stop for the owner where it says so.**

1. **Plan, then ask.** List every figure in the roster (`PIX` in `src/render/pix/pixrigs.js`, about 66 types,
   plus castle people and crews) by archetype (light / plated / robed biped, goblin-kin, heavy, rider, beast,
   flier, boss) and army. Put the order to the owner (the rulebook's section 6 proposes: the heroes' followers,
   crown soldiers, Greenwood horde, Iron, Hollow, Rime; lieutenants and bosses as their own sessions) and the
   rulebook's open questions. Wait for the answer.
2. **Shared rig first.** Move the helpers the hero sessions wrote privately into `concept/hero-rig.js` (or a
   `concept/rig-kit.js` beside it) WITHOUT changing the heroes' output: `standTall`, `liftLegs`, `calm`,
   `shoulderSway`, `fromIdle`, the turning pauldron, the end-on foot stamps, cloth over a shoulder. Prove it:
   the five heroes' files must bake pixel-identical before and after (`node scripts/hero-rig-check.mjs`, and a
   hash of every clip's frames).
3. **One pilot, end to end.** The first figure the owner picked in step 1 (suggested: the garrison knight or
   Aldric's squire, a plated biped next to Aldric): still design (2-3 options on a page, one Opus artist a
   version) -> the owner's pick -> rigged clips (idle, walk, front, back, attack) -> its own page, every clip
   playing beside the game's figure and beside a hero for size -> the owner's notes until "done" -> into the
   game by the heroes' road (build script, generated sheet, `PIX` entry, checked on the real board with shots).
   Write down how long the pilot took and what the rulebook was missing; update the rulebook.
4. **Army palettes.** Before a whole army: one page with its materials and signature colour on the shared
   ramps and its pilot figure; the owner signs it.
5. **Then in groups of 3-5 figures of one archetype**, one Opus artist a figure, in parallel, each owning one
   file; the lead reviews every clip playing and sends weak work back before the owner sees it; one page a
   group; the owner signs figures off one by one; each goes into the game when signed.

**Standing rules (the owner's)**
- Opus artists only for drawing (`subagent_type: "artist"`, `model: "opus"`); no Sonnet drawing; Fable only if
  the owner asks.
- Plain words to the owner, no jargon. The owner cares most about overall design, the attack and the walks.
- Every limb on the game's skeleton; nothing floats; `hero-rig-check` at 0 problems; judged PLAYING at 1x, 2x
  and 4x.
- Freeze what the owner last saw (`-vN` copies). Show before | after for small changes. Repeat back screen-left
  / screen-right. A signed-off figure is done.
- No religious symbols or anything cross-like. Every drawing our own.
- Keep each figure's size class and its army's colours; keep the weapon hand, muzzle and strike frame where the
  engine expects them (the engine and the sims must not change unless the owner asks).
- Artists stay inside the repo and run no git commands that change anything. Keep `notes/heroes-look.md` and
  `art/CHARACTER-DESIGN.md` current in the same commits.
