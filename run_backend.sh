#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER="$SCRIPT_DIR/server"
PORT="${PORT:-5000}"

echo "== DHA Portal Backend =="
echo "Server:  $SERVER"
echo "Port:    $PORT"
echo

cd "$SERVER"
npm install
PORT="$PORT" node server.js
