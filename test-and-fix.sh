#!/bin/bash
set -e

echo "=========================================="
echo "DHA Portal - Full System Test & Fix"
echo "=========================================="
echo ""

# Kill any existing node processes
echo "[1/6] Cleaning up old processes..."
pkill -f "node server.js" 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true
sleep 2
echo "   Done."
echo ""

# Check backend dependencies
echo "[2/6] Checking backend dependencies..."
cd /home/omanwa/PortalDha.bak/dha-portal/server
if [ ! -d "node_modules" ] || [ ! -d "node_modules/express" ]; then
    echo "   Installing backend dependencies..."
    npm install
else
    echo "   Backend dependencies OK."
fi
echo ""

# Start backend
echo "[3/6] Starting backend server..."
PORT=5000 node server.js &
SERVER_PID=$!
sleep 3

# Test backend
echo "[4/6] Testing backend endpoints..."
HEALTH=$(curl -s http://localhost:5000/api/health || echo "FAIL")
if [ "$HEALTH" = "FAIL" ]; then
    echo "   ERROR: Backend not responding!"
    kill $SERVER_PID 2>/dev/null || true
    exit 1
fi
echo "   Health check: OK"

# Test registration
REGISTER=$(curl -s -X POST http://localhost:5000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"testuser123@test.com","password":"TestPass123","firstName":"Test","surname":"User"}' || echo "FAIL")

if echo "$REGISTER" | grep -q "token"; then
    echo "   Registration: OK"
elif echo "$REGISTER" | grep -q "Email already registered"; then
    echo "   Registration: OK (user already exists)"
else
    echo "   Registration: FAILED - Response: $REGISTER"
fi

# Test login  
LOGIN=$(curl -s -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"testuser123@test.com","password":"TestPass123"}' || echo "FAIL")

if echo "$LOGIN" | grep -q "token"; then
    echo "   Login: OK"
else
    echo "   Login: FAILED - Response: $LOGIN"
fi
echo ""

# Check frontend dependencies
echo "[5/6] Checking frontend dependencies..."
cd /home/omanwa/PortalDha.bak/dha-portal
if [ ! -d "node_modules" ] || [ ! -d "node_modules/react-scripts" ]; then
    echo "   Installing frontend dependencies..."
    npm install
else
    echo "   Frontend dependencies OK."
fi
echo ""

# Verify proxy setting
echo "[6/6] Verifying frontend proxy..."
if grep -q '"proxy": "http://localhost:5000"' package.json; then
    echo "   Proxy setting: OK (port 5000)"
else
    echo "   WARNING: Proxy not set to port 5000!"
    echo "   Current proxy setting:"
    grep "proxy" package.json
fi
echo ""

echo "=========================================="
echo "Summary:"
echo "=========================================="
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "To start the frontend, run:"
echo "  cd /home/omanwa/PortalDha.bak/dha-portal && npm start"
echo ""
echo "Backend is already running (PID: $SERVER_PID)"
echo ""
echo "If you still see 'Login failed', check:"
echo "1. Browser console for exact error (F12 -> Console)"
echo "2. Network tab to see if requests hit backend"
echo ""

# Keep server running in foreground
wait $SERVER_PID
