---
name: dev-server
description: Check, start or bring back Crownguard's shared dev server (Vite on port 5173) without stopping anyone else's. Use when a lab page, shot script (board-shots, before-after, bridge-review, shoot.mjs) or the game itself does not load, after a container restart, before starting artists who need the browser, or when you need a second server on another port.
---

# The dev server

Every lab page and shot script reads the game from one dev server, `http://127.0.0.1:5173`, shared by every
session and artist in this folder. A dead server makes every shot fail ("Failed to fetch", timeouts, a blank
page). Restarting it the wrong way kills other sessions' work, so use the script, never a bare `pkill vite`.
(Working beside other sessions: `CLAUDE.md` "Several sessions at once"; tests that need a fresh server: `CODE-RULES.md`.)

## The script

```bash
scripts/dev-server.sh          # status: does it answer, which vite processes run, is a watchdog on
scripts/dev-server.sh up       # start it if nothing answers (detached, outlives your shell)
scripts/dev-server.sh watch    # up, then a watchdog brings it back within ~20 s whenever it dies
scripts/dev-server.sh stop     # stop ONLY what this script started
```

- Run `status` first. If it answers, do nothing.
- In a cloud container use `watch`: the container restarts now and then and takes the server with it (and the
  watchdog: run `watch` again after a restart). The lead runs it once; artists only run `status` / `up`.
- On the owner's Mac (the desktop app), prefer the built-in browser's `preview_start` with "crownguard"
  (`.claude/launch.json`); the script works there too (no `setsid` needed).
- It never touches a server it did not start. If 5173 is held by something that does not answer (another
  session's `npm run dev`, the app's preview), it says so and stops: ask the owner or that session, or use
  another port.
- Logs: `$TMPDIR/crownguard-vite-<port>.log` (`/tmp` in the cloud). A module that answers 500 is usually a syntax
  error in a file someone just saved: `node --check` it, don't restart the server.

## Other ports

- 5173: the shared server. 5174: `scripts/before-after.mjs`'s BEFORE server (it starts and stops its own).
- A server of your own: `PORT=5175 scripts/dev-server.sh up` (`stop` it after). It gets its own Vite cache
  (`CG_VITE_CACHE`), so it never rewrites the shared `node_modules/.vite`.
- Static pages (a concept page, a review page) are served with `python3 -m http.server <port>` from their own
  folder (concept-round skill), on a port of 8000 or above; stop it when done.
