# Taking the new character style across the roster: the plan (2026-12-14)

The rules are `art/CHARACTER-DESIGN.md`. This file is the WORK LIST and its status. Lead: one Opus session;
artists: Opus only, one figure (one file) each. Keep it current.

## The roster by build ("archetype") and army

Each line is one drawing (`fig-*.js` today); variants of one drawing (looks, mounts, loose animals) are done
with it. Size class per `art/CHARACTER-DESIGN.md` section 6.

| Group | Light biped | Plated biped | Robed biped | Small (goblin-kin) | Heavy | Rider / beast / flier | Giant / boss |
|---|---|---|---|---|---|---|---|
| **Heroes' followers** | Wren's archer (`bowman` = field bowman) | Aldric's squire, Osric's templar (`paladin`), Hale's watchman (`halberdier`, also the Gate Guard) | Ysolde's apprentice (the Spire's mage) | | | | |
| **Crown soldiers** | militia farmer + yeoman, Covert blade (7 looks), Errant crossbow, skiff crew (3 looks) | garrison knight, Knight Errant | | | Grand Champion (hero size) | Lancer (errant on the cavalier's horse) | |
| **Castle people** | wall bowman, builder / mason | (halberdier, above) | Court Wizard (= the mage) | | | | |
| **Tower crews** (small, half hidden: LAST) | engineer, smith, bombardier, musketeer, falconer, clerk, watchman, drummer, herald | | priest, hooded master, alchemist | | | | |
| **Greenwood horde** | | | necromancer | goblin (+ bare), shaman | orc, Ironclad, Hobgoblin Warchief | wolf, boar rider (+ loose boar), wolf rider, bat | troll, dragon |
| **Iron Kingdom** | levy, crossbowman | sergeant, unhorsed knight | Battle Chaplain, Aegis Magister | | | cavalier (+ horse, loose horse), gryphon knight (+ gryphon), Siege Ram (machine) | Lord Marshal |
| **Hollow Court** | Risen, Barrow Archer, ghoul | | Gravecaller | | Plague Ghast | wraith, Barrow Wight (fliers) | Grave Amalgam, Crypt Warden, Hollow King |
| **Rime Clans** | thrall, berserker (+ raging), skald | | Rime Seer | | huscarl | rime rider (+ wolf), ice drake | frost giant, the Rime Jarl (+ war-mammoth), sea serpent |
| **Lieutenants** (own sessions) | | | head necromancer | | troll warlord, shieldmaiden (+ bear) | gryphon marshal (+ mount) | |

About 75 drawings in all, plus the five finished heroes. Not in the list: the kraken (parked), the goblin raft
(`rafter`, not fielded).

Notes found while listing:
- Hale's crossbowmen wear the Iron army's crossbowman (they did before too). A crown crossbowman of their own
  would come with his followers, or they keep the Iron one: a question for the owner when we reach them.
- The lieutenants are placeholders today (side view only; the afoot forms borrow the unhorsed knight and the
  huscarl).
- The five heroes' move into the game (branch commit "WIP: the five new heroes into the game") is unfinished
  and unreviewed; it is another piece of work, not this list's.

## Proposed order (the owner decides)

1. **The heroes' followers** (5): they stand beside the new heroes and will look oldest. Pilot: Aldric's
   squire (a plated man next to Aldric) or the garrison knight (seen on every board).
2. **Crown soldiers and castle people** (~8).
3. **Greenwood horde** (~12), goblin pilot, then Iron (~12), Hollow (~10), Rime (~11): each army's palette page
   and pilot signed first.
4. **Lieutenants and bosses**, each its own session (big bodies test "few big pixels" hardest).
5. **Tower crews** last.

## The owner's answers (2026-12-14)
- **Order: followers first** (as proposed above).
- **Pilot: Aldric's squire.** Today the squire IS the garrison knight's body in Aldric's red, a head smaller
  (`fig-squire.js` wraps `fig-garrison.js`), so the pilot also nearly gives the garrison knight.
- **Faces on small foes: decide per figure** (each artist proposes, the owner picks on the page).
- **Idles for soldiers and followers: a middle ground** between a plain stand and the heroes' 8-frame idle:
  4 frames, a breath above the belt and a blink; one soft thing (plume, hem, hair tip) may sway a pixel.

## Status
- Step 1 (plan): answered 2026-12-14.
- Step 2 (shared rig helpers): DONE 2026-12-14, `concept/rig-kit.js`; the five heroes bake pixel-identical
  (`scripts/hero-rig-hash.mjs`, 66 clips) and `hero-rig-check` is 0 problems on all ten files.
- Step 3 (squire pilot): three still designs `concept/roster-squire-<a|b|c>.js` (each sent back once by the lead;
  `-v1.js` = before the fix), page "Crownguard: Aldric's Squire, Three Designs"
  (https://claude.ai/artifact/8tqtLBabAT4FEuiuYtu9tm; `node scripts/concept-page.mjs notes=art/briefs/squire-design-notes.json
  out=...`). **The owner picked A** (2026-12-14: "today remasterd is good. Just make sure his sword is straight"): the blade one
  clean straight line; checked beside the FINAL Aldric (`hero-rig-aldric.js`). Tried upright like Aldric (kept as
  `roster-squire-a-v4.js`), then the owner: "just leave it as before, but make the hilt slant the same as the sword":
  the LOW carry, grip and pommel on the blade's slant. Time so far: about 25 minutes of artist time per option, one fix pass each.
- Step 3b (squire animations): `concept/hero-rig-squire.js` (idle 4f, walk / front / back 8f 720 ms, attack 12f
  760 ms with the blow at 0.5 as the game's), one Opus artist, ~12 minutes, 0 problems; the lead's review passed it
  first time (attack checked frame by frame against Aldric's). Last seen = `hero-rig-squire-v1.js`. Page "Crownguard:
  Aldric's Squire, Animations" (https://claude.ai/artifact/2UqXUitM5KqHP749YNBgNR; `node scripts/concept-page.mjs
  notes=art/briefs/squire-rig-notes.json out=...`, today's game clips via `hero-style-render.mjs fig=squire
  clips=idle,walk,attack`). Awaiting the owner's notes.
- **The squire is DONE** (owner, 2026-12-14: "hes done"): `concept/hero-rig-squire.js` (= `-v2.js`), still
  `concept/roster-squire-a.js`. Into the game later, with the other followers (the owner checks them together).
- Step 5, the other four followers: "do all the rest of the sqwuires then i will check them together. start a
  subsession for each one": one session each (archer, templar, watchman, apprentice) on `art/briefs/roster-followers.md`,
  today's figure remastered then animated, no options round; the lead reviews each and builds ONE page with all four.
- The four followers (2026-12-14): archer, templar, watchman, apprentice drawn and animated by four sessions (each
  ~1 turn, 0 problems; the lead looked at every clip frame by frame). Last seen = `-v1.js` copies. Page "Crownguard:
  the Heroes' Followers" (https://claude.ai/artifact/LbFx551A3naREt1PWmeqH2; `art/briefs/followers-notes.json`; the
  attack strips copied to a shared `strike` clip name so one row shows all). Templar: cross and holy sign replaced by a
  plain slit and a round sun. Open: the apprentice's orb is storm blue (the game's is violet). Kit wishes from the
  sessions: a carry-in-front helper (templar's `withCarry`), a bow-draw helper, a floating-orb helper;
  `hero-rig-compare.py` / `hero-rig-play.py` don't know the followers' game figures or tags yet.
- **The four followers are DONE** (owner, 2026-12-14: "so so so good"): archer, templar, watchman, apprentice
  (`-v1.js` = current). The apprentice's orb colour (storm blue vs the game's violet) was not answered: storm blue stands.
  Next: all five followers into the game together, by the heroes' road.
- Owner's notes on the followers (2026-12-14): watchman shoulder + grip, squire and templar grip only ("i was just talking about the grip, not the shoulder"), apprentice lit when casting. Fixed; last seen = squire -v3, others -v2. Page "Crownguard: Followers, your notes" (https://claude.ai/artifact/Je5D96WLPCwBE4pZNoto2Q). Rules added to the rulebook.
- **All five followers DONE** (owner, 2026-12-14: "They're done"): squire -v3, archer -v1, templar / watchman / apprentice -v2 = current. Next: into the game together, by the heroes' road.
- **In the game** (2026-12-14): retinue keys ret*, see `notes/heroes-look.md` "The new heroes are in the game".
- **Next: the tower crews** (owner, 2026-12-14): a new lead session on `art/briefs/crews-handoff.md`.
