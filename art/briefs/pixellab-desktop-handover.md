# Handover: put the Desktop-only PixelLab notes into git

You're a Claude session on the owner's Mac (or attached to it). Cloud sessions can now use PixelLab: the
`pixellab-cloud` server is in `.mcp.json`, and the token is saved on the cloud environment "CrownGuard" (see
CLAUDE.md, "PixelLab in a cloud session"). The one thing they still lack is the PixelLab recipe and the hero notes.
Those only exist in the Desktop folder, because `reference/` was never committed. Your job is to get them into the
repo, update the briefs that point at the Desktop, and push.

## Ground rules

- **Don't commit in `/Users/philiplago-williams/Desktop/CrownGuard` itself.** Its checkout is hundreds of commits
  behind `origin/main`, and other sessions edit it live. Only READ the files from there, and do the git work in a
  fresh worktree off `origin/main`.
- **Read every file in full before you commit it.** Leave out anything that holds a token or key (search for
  `Bearer`, `token`, `api_key`, `secret`). Also leave out pictures that aren't ours: the owner's stock reference
  images and other people's art. Text notes are what's needed. Only add PixelLab output images if a note can't be
  followed without them, and say which ones you added.
- Stage only the paths you add or edit (no `git add -A`), and never stash, reset or restore anything.

## Steps

1. Set up a worktree off main:
   ```
   cd /Users/philiplago-williams/Desktop/CrownGuard
   git fetch origin
   git worktree add ~/cg-pixellab-notes origin/main -b pixellab-notes
   ```
2. List what's there: `ls -R reference/pixellab/out` (in the Desktop folder). You want:
   - `reference/pixellab/out/PIXELLAB-GUIDE.md` (the whole recipe, including the section "A hero straight from
     PixelLab into the game")
   - `reference/pixellab/out/heroes/README.md` and each hero's `<hero>.md` (aldric, wren, osric, hale, ysolde)
   - any other `.md` notes beside them that the guide or briefs mention
3. Copy them into the worktree under **`art/pixellab/`**, keeping their layout
   (`art/pixellab/PIXELLAB-GUIDE.md`, `art/pixellab/heroes/README.md`, `art/pixellab/heroes/<hero>.md`). Inside the
   copies, turn any absolute Mac path (`/Users/...`) into a repo path. If a path points at something not in the repo
   (a `.shots/` page, for example), add "(on the owner's Mac only)" after it.
4. Point the repo at the new place. Every mention of the Desktop copies becomes `art/pixellab/...`:
   - `art/briefs/pixellab-hero-session.md`: lines 5-6, 12 and 53
   - `art/briefs/pixellab-heroes-manager.md`: lines 65, 68 and 80
   - `CLAUDE.md`: lines 636-637 ("reference/pixellab/out/PIXELLAB-GUIDE.md in the Desktop folder"). Then, in the
     "PixelLab in a cloud session" note, replace the sentence "Still on the Desktop only: ..." with: the recipe and
     hero notes are in `art/pixellab/`.
   Search the briefs again for `reference/pixellab` and `Desktop folder` afterwards: none should be left that mean
   these notes.
5. Commit with a clear message and push to main. It should be a fast-forward. If `origin/main` moved in the
   meantime, merge it in; don't force anything:
   ```
   cd ~/cg-pixellab-notes
   git add art/pixellab art/briefs/pixellab-hero-session.md art/briefs/pixellab-heroes-manager.md CLAUDE.md
   git commit -m "PixelLab recipe and hero notes into git (art/pixellab/), briefs point there"
   git push origin pixellab-notes:main
   ```
   Pushing main redeploys the site. If someone else pushed main less than 10 minutes ago, wait until 10 minutes have
   passed (CLAUDE.md, "A stale page rescues itself").
6. Clean up: `git worktree remove ~/cg-pixellab-notes` and `git branch -D pixellab-notes`. Leave the Desktop
   folder's `reference/` exactly as it was.

## Report back to the owner

Tell the owner:
- which files went in
- what you left out and why
- the commit id on main
