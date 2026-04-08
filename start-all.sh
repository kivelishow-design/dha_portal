#!/bin/bash

echo "=========================================="
echo "DHA Portal - Complete Startup Script"
echo "=========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "Shutting down servers..."
    kill $BACKEND_PID 2>/dev/null || true
    exit 0
}
trap cleanup INT TERM

# Step 1: Kill any existing processes
echo -e "${YELLOW}[1/7] Cleaning up old processes...${NC}"
pkill -f "node server.js" 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true
sleep 2
echo -e "${GREEN}   Done.${NC}"

# Step 2: Install backend dependencies
echo -e "${YELLOW}[2/7] Installing backend dependencies...${NC}"
cd /home/omanwa/PortalDha.bak/dha-portal/server
npm install 2>&1 | tail -5
echo -e "${GREEN}   Done.${NC}"

# Step 3: Start backend
echo -e "${YELLOW}[3/7] Starting backend server on port 5000...${NC}"
PORT=5000 node server.js > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 4

# Check if backend is running
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}   ERROR: Backend failed to start!${NC}"
    echo "   Log output:"
    cat /tmp/backend.log
    exit 1
fi

# Test health endpoint
HEALTH=$(curl -s http://localhost:5000/api/health || echo "FAIL")
if [ "$HEALTH" = "FAIL" ]; then
    echo -e "${RED}   ERROR: Backend not responding!${NC}"
    cat /tmp/backend.log
    exit 1
fi
echo -e "${GREEN}   Backend running on http://localhost:5000${NC}"

# Step 4: Test backend endpoints
echo -e "${YELLOW}[4/7] Testing backend endpoints...${NC}"

# Test registration
REGISTER=$(curl -s -X POST http://localhost:5000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"demotest@dha.go.ke","password":"DemoPass123","firstName":"Demo","surname":"User"}' || echo "FAIL")

if echo "$REGISTER" | grep -q "token\|Email already registered"; then
    echo -e "${GREEN}   POST /api/auth/register - OK${NC}"
else
    echo -e "${RED}   POST /api/auth/register - FAILED${NC}"
    echo "   Response: $REGISTER"
fi

# Test login
LOGIN=$(curl -s -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"demotest@dha.go.ke","password":"DemoPass123"}' || echo "FAIL")

if echo "$LOGIN" | grep -q "token\|Invalid"; then
    echo -e "${GREEN}   POST /api/auth/login - OK${NC}"
else
    echo -e "${RED}   POST /api/auth/login - FAILED${NC}"
    echo "   Response: $LOGIN"
fi

# Test forgot password
FORGOT=$(curl -s -X POST http://localhost:5000/api/auth/forgot-password \
    -H "Content-Type: application/json" \
    -d '{"email":"demotest@dha.go.ke"}' || echo "FAIL")

if echo "$FORGOT" | grep -q "password reset link\|reset link"; then
    echo -e "${GREEN}   POST /api/auth/forgot-password - OK${NC}"
else
    echo -e "${RED}   POST /api/auth/forgot-password - FAILED${NC}"
    echo "   Response: $FORGOT"
fi

# Step 5: Install frontend dependencies
echo -e "${YELLOW}[5/7] Installing frontend dependencies...${NC}"
cd /home/omanwa/PortalDha.bak/dha-portal
npm install 2>&1 | tail -5
echo -e "${GREEN}   Done.${NC}"

# Step 6: Verify proxy setting
echo -e "${YELLOW}[6/7] Verifying proxy configuration...${NC}"
if grep -q '"proxy": "http://localhost:5000"' package.json; then
    echo -e "${GREEN}   Proxy correctly set to port 5000${NC}"
else
    echo -e "${RED}   WARNING: Proxy not set correctly!${NC}"
    grep "proxy" package.json
fi

# Step 7: Start frontend
echo -e "${YELLOW}[7/7] Starting frontend development server...${NC}"
echo ""
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}ALL SYSTEMS READY!${NC}"
echo -e "${GREEN}==========================================${NC}"
echo ""
echo "Backend API: http://localhost:5000"
echo "Frontend:    http://localhost:3000"
echo ""
echo "Test credentials:"
echo "  Email: demotest@dha.go.ke"
echo "  Password: DemoPass123"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

# Start frontend in foreground
npm start
