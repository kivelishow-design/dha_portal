#!/usr/bin/env bash
set -euo pipefail

PROJECT="/home/omanwa/PortalDha.bak/dha-portal"
SERVER="$PROJECT/server"
PORT="${PORT:-5000}"

echo "== Backend =="
echo "Project: $PROJECT"
echo "Server:  $SERVER"
echo "Port:    $PORT"
echo

if command -v lsof >/dev/null 2>&1; then
  echo "Checking port $PORT..."
  lsof -i ":$PORT" || true
  echo
fi

cd "$SERVER"
npm install
PORT="$PORT" node server.js
