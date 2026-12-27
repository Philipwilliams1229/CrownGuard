# A chapter's balance pass, done alone (2026-12-22)

The owner, after the Greenwood's pass: "I think your methodology is good so let's spin off some new sessions under this one to do the
same with the other areas. Test, report, offer solutions, write new waves, roster gaps, etc. do it all autonomously and I'll check over it
all for each when they're all done." One session a chapter: **rime** (the Rimewater, played 2nd), **hollow** (the Hollowfen, 3rd), **iron**
(the Iron Marches, 4th). The Greenwood is done and is your worked example. Nobody will answer questions: decide, write down why, go on.

## What the owner asked for (their words are the test)
- "play as if a person, leveling up things in your castle works as well from what you earn"; "some levels too easy, some too hard".
- "get away from ... the random waves ... more tailored to how far along the player would actually be".
- "I typically like to see real hordes. Can we find a balance? ... more health may be necessary to keep things that do AOE from carrying":
  heads lead, hide (`tough`) follows. A level should send about as many heads as its old random waves did, or more.
- How foes "leave together ... make sure they make sense": raisers late, behind chaff that dies; healers and warders inside a company
  that lives long enough to need them; shooters behind tough bodies; "see what kind of interactions you can cook up as far as ordering
  goes with specials, and maybe that can add a little layer of complexity to the difficulty".
- Agreed targets: an ordinary player wins most levels FIRST TRY with 3-4 stars; five stars takes a plan; the lieutenant's level and the
  boss level may take a few tries; no grinding old levels. The last wave of a level is its hardest; waves climb in steps with breathers.
- Free Play and the Endless March keep their waves EXACTLY (`scripts/player/hash.mjs`, old tree and new).

## Read
`notes/balance-and-waves.md` "The headless player and the price pass" (the method and what it found) and your chapter's sections; the header of
`src/data/waves-greenwood.js` (the wave language and the rules of a good wave) and its fifteen levels; `src/data/wave-lines.js`; `src/data/waves.js`
(`waveSpec`, `marchOut`: a written wave goes through nothing else, so what the old chain did for your army by rule, such as the ram's
escort, `wallFrom`, landings, the lieutenant and his guard (`lastWave` does this one), you now write or wire yourself);
your foes in `src/data/enemies.js`; your levels in `src/data/levels-<chapter>.js`; `scripts/player/*.mjs` headers; `art/BRIDGES.md` not needed.

## The tools (all take `--chapter <id>`; one run uses 4 cores: never run two at once)
- `campaign.mjs average --chapter X --players 8 --tries 4 --quiet --start S.json --end E.json --out O.json`: eight ordinary people, about 10 min. `losses.mjs O.json`: where they lost.
- `campaign.mjs strong --fast --chapter X --start ...`: the strong player, about 5 min.
- `tune.mjs --chapter X --start S.json --saves f.json [--from id] [--to id] [--horde --grown --write]`: sizes your lines by playing them. Start from lines written by hand.
- `march.mjs <level> <waves>`: does the wave march as you meant? `lint.mjs X`: slips. `bench-table.mjs` / `table.json`: what each hall form deals.
- `scripts/player/saves/after-greenwood.json` (if it is not in your checkout yet: `git fetch origin claude/gifted-newton-bfumzj && git merge --no-edit FETCH_HEAD` a few minutes later): eight ordinary saves at the end of the Greenwood. A later chapter first plays the ones between AS THEY
  STAND NOW (average, `--start` / `--end`) to get its own starting saves; keep the end saves of your chapter as `scripts/player/saves/after-<chapter>.json`.
- **The player must be able to play your chapter before you trust him.** He was built on the Greenwood. Check first, and teach him (small additions in
  `play.mjs`, `table.json`): shield pips only steel breaks, wraiths only magic / holy can hurt (a Paladin hall), rams that crush soldiers, landings, frozen
  halls, storms, the Blood Moon, and the halls learned later (`--players 2 --tries 1` on one level is a quick look). A loss that is the player's
  stupidity is not the level's difficulty: say which is which.

## Do, in this order
1. **Baseline:** both players through the chapter as it stands. Which levels are free, which are walls, which waves kill, and whether they are random ones.
2. **Read the roster and how it leaves:** which foes make each other worse, which are wasted today, which gaps the army has.
3. **Write every wave of the fifteen levels** in `src/data/waves-<chapter>.js` (`W`, `TEXT`, `WAVES`, as the Greenwood's), wire them in the level file (`waves:`, `tough:`; `push` and
   `finale` then do nothing: remove them), a character for each level, no more than one or two new foes taught a level, the owner's fixed rules kept
   (`notes/foes.md`: e.g. no ram before wave 15, at most three; bosses and lieutenants as they are; every bigger wave its magister).
4. **Tune, then edit by hand, then replay.** Look for walls (one wave taking most of the lives) and for levels nobody loses.
5. **You may change, inside your chapter:** its waves, starting gold, `tough`, and its own foes' numbers when the waves alone cannot fix it (few, small, each
   listed old -> new with the reason). **Do not change:** halls, heroes, castle works, prices, XP, other chapters, Free Play. If one of those is the real trouble, measure
   it and propose it in the report with the numbers.
6. **Roster gaps:** find what the army lacks, propose up to four foes, and take your best TWO to a full written design (rules, numbers, where he comes in, the answer to him) in
   `art/briefs/<chapter>-new-foes.md`, like `greenwood-new-foes.md`. First looks for those two through PixelLab, one take and a second each, front / side / back, **at most 26
   generations in all** (`art/briefs/pixellab-hordes.md` has the recipe and the chapter's colours; the account is low, about 200 until 2027-01-15; stop at 26 whatever the
   result). **Do NOT animate them and do NOT put them in the game:** the owner wants to decide how a new foe comes in.
7. **Check:** `npx vite build` passes; one battle of yours in headless Chromium with no page errors and a screenshot of a late wave; the Free Play hash; no engine errors, no wave that never ends.

## Rules
- Your branch is `claude/balance-<chapter>`, cut from `claude/gifted-newton-bfumzj`. Commit and push there often, and nowhere else. Never `main`, no pull request. Commit lines as the session's own rules say.
- Files you own: `waves-<chapter>.js`, `levels-<chapter>.js`, your foes' lines in `enemies.js`, `art/hordes/<chapter>/`, `art/briefs/<chapter>-new-foes.md`, `art/briefs/balance-<chapter>.md`,
  `saves/after-<chapter>.json`. Shared files (`waves.js`, `wave-lines.js`, `scripts/player/*`, the engine): small additions only, each named in your report, since three sessions merge into one.
  Do NOT edit `CLAUDE.md` or `notes/`: write the paragraph you would add at the end of `art/briefs/balance-<chapter>.md` under "FOR CLAUDE.md"; the lead merges it into `notes/balance-and-waves.md`.
- Keep measuring commands short where you can (one level at a time while editing, the full chapter for the before and the after). No subagents unless you are truly stuck.
- Say plainly what is weak or unproven. The simulated player is a floor, not the owner.

## Finish with
1. `art/briefs/balance-<chapter>.md`: the before and after table (first tries won, stars, where they lost, heads, both players), what was wrong, what each level is now in one line, every number changed old -> new,
   proposals outside your lane, weak spots, how to undo it.
2. A private Artifact page for the owner with the same in plain words (short, no jargon, the table first, the two new foes' pictures, the questions at the end). Say "created", never "published".
3. A message to the lead session (id in your first message) with the branch, the page link, the shared files you touched and the three things the owner must decide.
