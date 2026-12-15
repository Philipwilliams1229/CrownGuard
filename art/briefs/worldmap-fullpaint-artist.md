# Full paint: the shared artist brief (every artist on the world map's full paint reads this)

Read FIRST: `art/briefs/worldmap-full-paint.md` (owner's words, the KEEP list, the rules), then
`art/briefs/worldmap-style-bible.md` (the audit and recipes) and ITS LAST SECTION "REVIEW CORRECTIONS", which overrides
anything above it. Then `mapgen/kit/README.md` (the contract: seam-safe, world values only, no Math.random).

The goal: the whole continent looks like ONE artist made it, detailed but not noisy, reading well at 4, 2 AND 1 px a
unit (tiles ship at all three; the owner opens the whole map first). Polish, never redesign approved things.

## Mechanics
- Your OWN bake server on the port your brief gives: `CG_NO_HMR=1 PORT=<port> bash scripts/dev-server.sh up`; stop it
  at the end with `PORT=<port> bash scripts/dev-server.sh stop`. Never touch 5173 or 5175 (the lead's).
- Bake: `NODE_PATH=$(npm root -g) BASE=http://127.0.0.1:<port>/ node scripts/worldmap-bake.cjs px=4 shot=x0,y0,x1,y1:<prefix>_<name>`
  (ONE shot a call; map units; out in `.shots/map/`; ~20 s world build each call, the CPU is shared by 4 artists: be
  frugal). `px=2` / `px=1` for the far look; `continent=1 cz=1` for the whole map (~45 s). Convert to jpg before Reading
  (`convert a.png -quality 85 a.jpg`; `-filter point -resize 200%` to enlarge small ones).
- Seam test with your work on the seam: `... worldmap-bake.cjs px=4 seam=1 at=x,y` (and `px=2`): must be 0 px.
- `node --check <file>` after every edit (a syntax error breaks every other artist's bakes).
- Own ONLY your files. Never run git that changes anything. Scratch files in
  `/tmp/claude-0/s/367279739699/scratchpad/<prefix>/`.
- Before / after: bake your windows BEFORE you change anything, same windows after; report both paths.
- Report: what you changed (file + function), shot paths before/after, seam results, and honestly what is weak or
  NOT CHECKED. Never ship a weak spot silently.
