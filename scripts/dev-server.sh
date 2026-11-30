#!/usr/bin/env bash
# The shared dev server (Vite, port 5173), checked and brought back without stepping on anyone.
#
#   scripts/dev-server.sh            status: does it answer? which vite processes are running?
#   scripts/dev-server.sh up         start it if nothing answers (detached: it outlives this shell)
#   scripts/dev-server.sh watch      up, then keep it up: a background watchdog checks every 10 s
#   scripts/dev-server.sh stop       stop ONLY what this script started (its watchdog and its vite)
#
# PORT=5175 for a second server (5174 is before-after.mjs's) (it then gets its own Vite cache, so it never rewrites the shared
# node_modules/.vite). It never kills a server it did not start: one started by `npm run dev`, the desktop
# app's preview_start ("crownguard" in .claude/launch.json) or another session is left alone even if it hangs;
# the script says so and you ask the owner (or that session) instead.
# Logs: $TMPDIR/crownguard-vite-<port>.log (and -watch.log).
set -u
cd "$(dirname "$0")/.." || exit 1
PORT="${PORT:-5173}"
TMP="${TMPDIR:-/tmp}"; TMP="${TMP%/}"
LOG="$TMP/crownguard-vite-$PORT.log"
WLOG="$TMP/crownguard-vite-$PORT-watch.log"
MINE="vite --port $PORT --strictPort --host 127.0.0.1"   # the command line that marks a server as ours
URL="http://127.0.0.1:$PORT/"

answers() { curl -s -o /dev/null --max-time "${1:-5}" "$URL"; }
ours() { pgrep -f -- "$MINE" >/dev/null 2>&1; }

start() {
  local cache=()
  [ "$PORT" != 5173 ] && cache=(env "CG_VITE_CACHE=node_modules/.vite-$PORT")
  # detached from this shell (setsid where there is one: Linux; macOS has none, nohup is enough there)
  if command -v setsid >/dev/null; then
    setsid nohup "${cache[@]}" npx $MINE >>"$LOG" 2>&1 </dev/null &
  else
    nohup "${cache[@]}" npx $MINE >>"$LOG" 2>&1 </dev/null &
  fi
  disown 2>/dev/null || true
  for _ in $(seq 1 30); do sleep 1; answers 2 && { echo "up: $URL (log $LOG)"; return 0; }; done
  echo "started but not answering after 30 s: read $LOG"; return 1
}

up() {
  if answers; then echo "answers: $URL"; return 0; fi
  if ours; then
    # ours but hung (a dead container, a crashed transform): give it 10 s more, then replace it
    sleep 10; answers && { echo "answers: $URL"; return 0; }
    echo "our server on $PORT hangs: restarting it"; pkill -f -- "$MINE"; sleep 1
  elif lsof -i ":$PORT" -sTCP:LISTEN >/dev/null 2>&1 || ss -ltn 2>/dev/null | grep -q ":$PORT "; then
    echo "something else is listening on $PORT and not answering; not touching it."
    echo "ask the owner (or the session that started it), or use PORT=5175."; return 1
  fi
  start
}

case "${1:-status}" in
  status)
    if answers; then echo "answers: $URL"; else echo "NOT answering: $URL"; fi
    pgrep -af "vite" 2>/dev/null | grep -v pgrep || echo "(no vite process)"
    pgrep -af "dev-server.sh watch-loop [0-9]" 2>/dev/null | grep -v -e pgrep -e builtin | sed 's/^/watchdog: /' ;;
  up) up ;;
  watch)
    up || exit 1
    if pgrep -f "dev-server.sh watch-loop $PORT" >/dev/null; then echo "watchdog already running"; exit 0; fi
    PORT="$PORT" nohup "$0" watch-loop "$PORT" >>"$WLOG" 2>&1 </dev/null &
    disown 2>/dev/null || true
    echo "watchdog started (log $WLOG)" ;;
  watch-loop)
    while true; do
      if ! answers 5 && ! answers 5; then echo "$(date) not answering: up"; up; fi
      sleep 10
    done ;;
  stop)
    pkill -f "dev-server.sh watch-loop $PORT"; pkill -f -- "$MINE" && echo "stopped ours on $PORT" || echo "none of ours on $PORT" ;;
  *) sed -n '2,13p' "$0"; exit 1 ;;
esac
