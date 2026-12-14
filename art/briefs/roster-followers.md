# The heroes' followers in the new style (2026-12-14): one session a figure

The owner signed off the pilot, Aldric's squire ("hes done"), and asked for "all the rest" the same way, one session
each, to be checked TOGETHER at the end. No options round: each follower is **today's figure remastered** in the new
style (the squire's winning option A), then animated on the game's skeleton exactly as the squire was.

| Follower | Hero | Today's figure | `PIX` entry | Nearest finished hero file | Your file prefix / tag |
|---|---|---|---|---|---|
| Archer | Wren | `fig-fieldbow.js` | `bowman` (shoot) | `concept/hero-rig-wren.js` | `archer` |
| Templar | Osric | `fig-paladin.js` | `paladin` (attack) | `concept/hero-rig-osric.js` (+ Aldric's for plate) | `templar` |
| Watchman | Hale | `fig-halberdier.js` variant "guard" | `halberdier` (thrust) | `concept/hero-rig-hale.js` | `watchman` |
| Apprentice | Ysolde | `fig-mage.js` variant "1\|ysolde" | `apprentice` (cast) | `concept/hero-rig-ysolde.js` | `apprentice` |

## Read first, in order
1. `art/CHARACTER-DESIGN.md`, ALL of it (it now holds the pilot's lessons and "Nothing comes apart").
2. The squire, the worked example from design to animation: `art/briefs/squire-design.md`, `art/briefs/roster-rig-squire.md`,
   `concept/roster-squire-a.js` (still), `concept/hero-rig-squire.js` (animated). His page:
   https://claude.ai/artifact/2UqXUitM5KqHP749YNBgNR
3. `art/briefs/hero-rig-artist.md`, `concept/hero-rig.js`, `concept/rig-kit.js` (import the kit; never copy a hero's private helper).
4. Your hero's FINAL rig file (table) and today's figure in `src/render/pix/`.

## Step 1: the still, `concept/roster-<prefix>.js` (tag `<prefix>`)
Today's figure redrawn in the new style at SOLDIER size (~39-41 body, the squire's height class), three-quarter to
screen-right, his hero's colours as the signature, plainer and smaller than the hero. Idle: the followers' middle
ground, 4 frames ~1600 ms (a 1-px breath above the belt, a blink if there is a face, at most one soft thing swaying a
pixel). Decide and write down how the weapon is CARRIED and how it looks end-on (toward / away) before step 2.
`node scripts/hero-style-render.mjs mod=concept/roster-<prefix>.js tag=<prefix>`; today's for comparison:
`node scripts/hero-style-render.mjs fig=<figure> tag=<prefix>_today clips=idle,walk,<attack clip>` (add `variant=` if any).
Look at it beside the squire (`sq_a`) and your hero's final idle at 1x and 2x: same line, same darkness, one family.

## Step 2: the animation, `concept/hero-rig-<prefix>.js`
Clips: `idle` (4f, matching the still), `walk`, `front`, `back` (8f each, the game figure's walk ms), and the attack
under the game's OWN clip name and timing (archer `shoot`, templar `attack`, watchman `thrust`, apprentice `cast`):
the game figure's keys, frame count, ms and strike / release phase (`hit` in `PIX`), so the engine's timing holds. The
archer's arrow and the apprentice's orb leave from the hand where the game's do. Build from your hero's file and the kit.

## Rules that bite here
- **No religious symbols** (rule 12): the templar's helm slit and tabard today carry a gold CROSS and a "holy sign":
  replace with something plain (a slit, a sun disc, a band, a plain tabard), never a +.
- **Nothing comes apart** in any frame: look at EACH attack frame alone at 4x; answer every `hero-rig-check` "warn" line.
- Keep each figure's weapon hand / muzzle and strike frame where the engine expects them; the engine is not changed.
- Every drawing your own.

## Checks before you report
`node scripts/hero-rig-check.mjs <prefix>`: 0 problems, no unanswered warn; the play GIFs
(`/private/tmp/claude-501/s/484400080798/scratchpad/venv/bin/python scripts/hero-rig-play.py <prefix>`: this Mac's own
python3 has no Pillow) at 1x, 2x, 4x; beside today's figure and the hero.

## Ground rules (several sessions share this folder)
Work in `/Users/philiplago-williams/Desktop/CrownGuard/.claude/worktrees/sleepy-franklin`. Touch ONLY your four files:
`concept/roster-<prefix>.js`, `concept/hero-rig-<prefix>.js` and their `-vN.js` copies, plus `scratchpad/<prefix>/` and
shots in `.shots/` named with your prefix. Do NOT edit shared files (`concept/hero-rig.js`, `concept/rig-kit.js`,
scripts, briefs, CLAUDE.md, the rulebook); if one needs a change, say so in your report. **Run no git command that
changes anything** (the lead commits). Nothing in `src/` changes. You may use Opus artist subagents (`subagent_type:
"artist"`, `model: "opus"`) for the drawing if you like; no Sonnet, no Fable. Don't publish pages: the lead builds one
page with all four for the owner.

## Report (under 20 lines)
Files, clips (frames / ms, the attack's strike phase), how the weapon is carried, what you took from the hero and what
you changed, weak spots in plain words ("NOT CHECKED" where you did not look), anything the kit or rulebook was missing.
