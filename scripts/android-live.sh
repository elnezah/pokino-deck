#!/usr/bin/env bash
# Live reload on a device/emulator: ng serve + cap run pointed at it via adb reverse.
# (Capacitor 9's CLI has no -l/--live-reload; the Ionic CLI used to do this.)
set -euo pipefail
PORT="${PORT:-4200}"
cd "$(dirname "$0")/.."
npx ng serve --host 0.0.0.0 --port "$PORT" &
SERVE=$!
trap 'kill $SERVE 2>/dev/null || true' EXIT INT TERM
until curl -sf "http://localhost:$PORT" >/dev/null 2>&1; do
  kill -0 $SERVE 2>/dev/null || { echo "ng serve failed" >&2; exit 1; }
  sleep 1
done
npx cap run android --url "http://localhost:$PORT" --forwardPorts "$PORT:$PORT"
echo "Live reload running. Ctrl+C to stop the dev server."
wait $SERVE
