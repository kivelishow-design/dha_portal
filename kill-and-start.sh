#!/bin/bash

echo "=========================================="
echo "Force Kill & Restart"
echo "=========================================="
echo ""

# Force kill EVERYTHING on port 5000
echo "[1] Finding and killing ALL processes on port 5000..."
sudo lsof -i :5000 -t 2>/dev/null | while read pid; do
    echo "   Killing PID: $pid"
    kill -9 $pid 2>/dev/null || sudo kill -9 $pid 2>/dev/null
done

# Also kill by name
echo "[2] Killing all node processes..."
pkill -9 -f "node" 2>/dev/null || true
pkill -9 -f "postgres" 2>/dev/null || true
sleep 3

# Verify port is free
echo "[3] Verifying port 5000 is free..."
if lsof -i :5000 > /dev/null 2>&1; then
    echo "   WARNING: Port 5000 still in use by:"
    lsof -i :5000
    echo ""
    echo "   Run this command manually:"
    echo "   sudo kill -9 \$(sudo lsof -i :5000 -t)"
    exit 1
else
    echo "   Port 5000 is now free!"
fi
echo ""

# Start backend
echo "[4] Starting backend..."
cd /home/omanwa/PortalDha.bak/dha-portal/server
PORT=5000 node server.js &
BACKEND_PID=$!
sleep 3

# Test
echo "[5] Testing backend..."
HEALTH=$(curl -s http://localhost:5000/api/health 2>&1)
if echo "$HEALTH" | grep -q "status.*ok"; then
    echo "   SUCCESS! Backend running."
    echo "   Health: $HEALTH"
    echo ""
    echo "Backend PID: $BACKEND_PID"
    echo "Test: curl http://localhost:5000/api/health"
else
    echo "   Backend response: $HEALTH"
    kill $BACKEND_PID 2>/dev/null || true
    exit 1
fi
