#!/usr/bin/env bash
# One-command launcher for local development.
#
#   skillder         start DB + API + client (only what's missing), seed a
#                    fresh database, open the app in the browser
#   skillder stop    shut all three down
#   skillder seed    reset the demo data
#   skillder logs    tail the background logs
#
# Processes run detached with logs in /tmp/skillder-logs, so closing the
# terminal doesn't kill the app.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOGS="/tmp/skillder-logs"
APP_URL="http://localhost:5173"
API_HEALTH="http://localhost:4000/api/health"
mkdir -p "$LOGS"
# pnpm lives outside the default PATH on this machine.
export PATH="$HOME/Library/pnpm:$PATH"

port_up() { lsof -ti "tcp:$1" >/dev/null 2>&1; }

wait_for() { # wait_for <label> <check-command...>
  local label="$1"; shift
  for _ in $(seq 1 60); do
    if "$@" >/dev/null 2>&1; then echo "  ✓ $label"; return 0; fi
    sleep 1
  done
  echo "  ✗ $label did not come up — check: skillder logs" >&2
  return 1
}

db_connected() { curl -s -m 2 "$API_HEALTH" | grep -q '"db":"connected"'; }
app_serving() { curl -s -m 2 -o /dev/null "$APP_URL"; }

case "${1:-start}" in
  stop)
    for port in 5173 4000 27017; do
      pids=$(lsof -ti "tcp:$port" 2>/dev/null || true)
      [ -n "$pids" ] && kill $pids 2>/dev/null && echo "stopped :$port"
    done
    echo "Skillder is down."
    exit 0
    ;;
  seed)
    cd "$ROOT" && pnpm seed
    exit $?
    ;;
  logs)
    tail -n 40 "$LOGS"/*.log
    exit 0
    ;;
  start) ;;
  *)
    echo "usage: skillder [start|stop|seed|logs]" >&2
    exit 1
    ;;
esac

echo "Starting Skillder…"
cd "$ROOT"

# 1. Database — in-memory MongoDB. A fresh one starts empty, so remember to seed.
FRESH_DB=0
if port_up 27017; then
  echo "  • database already running"
else
  nohup pnpm --filter @skillder/server dev:db >"$LOGS/db.log" 2>&1 &
  disown
  FRESH_DB=1
  wait_for "database (:27017)" port_up 27017 || exit 1
fi

# 2. API
if port_up 4000; then
  echo "  • API already running"
else
  nohup pnpm --filter @skillder/server dev >"$LOGS/server.log" 2>&1 &
  disown
fi
wait_for "API connected to database" db_connected || exit 1

# 3. Seed only a brand-new database — never wipe data on a routine relaunch.
if [ "$FRESH_DB" = 1 ]; then
  pnpm seed >"$LOGS/seed.log" 2>&1 && echo "  ✓ demo data seeded"
fi

# 4. Client
if port_up 5173; then
  echo "  • client already running"
else
  nohup pnpm --filter @skillder/client dev >"$LOGS/client.log" 2>&1 &
  disown
fi
wait_for "app ($APP_URL)" app_serving || exit 1

open "$APP_URL"
echo "Skillder is open. Demo login: user@skillder.app / skillder123  (stop with: skillder stop)"
