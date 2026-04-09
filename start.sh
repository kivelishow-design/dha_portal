#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Starting DHA Portal..."
echo ""

pkill -f "node.*server.js" 2>/dev/null || true
sleep 1

echo "Starting backend..."
cd "$SCRIPT_DIR/server"
PORT=5000 node server.js &
BACKEND_PID=$!
sleep 3

cd "$SCRIPT_DIR"
echo "Starting frontend..."
npm start
