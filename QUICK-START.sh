#!/bin/bash

echo "=========================================="
echo "DHA Portal - QUICK START (Port 5001)"
echo "=========================================="
echo ""

# Kill any existing servers
pkill -f "node server.js" 2>/dev/null || true
sleep 2

# Start backend on port 5001
echo "[1/3] Starting backend on port 5001..."
cd /home/omanwa/PortalDha.bak/dha-portal/server
PORT=5001 node server.js > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 3

# Test backend
HEALTH=$(curl -s http://localhost:5001/api/health 2>&1)
if echo "$HEALTH" | grep -q "status.*ok"; then
    echo "   Backend OK: http://localhost:5001"
    echo "   Health: $HEALTH"
else
    echo "   Backend failed!"
    cat /tmp/backend.log
    exit 1
fi
echo ""

# Test registration
echo "[2/3] Testing registration..."
REG=$(curl -s -X POST http://localhost:5001/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"quick@test.com","password":"Quick1234","firstName":"Quick","surname":"Test"}')
echo "   Response: $REG"
echo ""

# Test login
echo "[3/3] Testing login..."
LOGIN=$(curl -s -X POST http://localhost:5001/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"quick@test.com","password":"Quick1234"}')
echo "   Response: $LOGIN"
echo ""

echo "=========================================="
echo "Backend is ready!"
echo "=========================================="
echo ""
echo "Backend:  http://localhost:5001"
echo "Frontend: http://localhost:3000 (run 'npm start' to start)"
echo ""
echo "Test user: quick@test.com / Quick1234"
echo ""
echo "Backend PID: $BACKEND_PID"
echo ""
echo "To stop: kill $BACKEND_PID"
