#!/bin/bash

echo "=========================================="
echo "DHA Portal - Complete Startup Script"
echo "=========================================="
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

cleanup() {
    echo ""
    echo "Shutting down servers..."
    [ -n "$BACKEND_PID" ] && kill $BACKEND_PID 2>/dev/null || true
    exit 0
}
trap cleanup INT TERM

echo -e "${YELLOW}[1/6] Cleaning up old processes...${NC}"
pkill -f "node.*server.js" 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true
sleep 2
echo -e "${GREEN}   Done.${NC}"

echo -e "${YELLOW}[2/6] Installing backend dependencies...${NC}"
cd "$SCRIPT_DIR/server"
npm install 2>&1 | tail -3
echo -e "${GREEN}   Done.${NC}"

echo -e "${YELLOW}[3/6] Starting backend server on port 5000...${NC}"
cd "$SCRIPT_DIR/server"
PORT=5000 node server.js > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
sleep 4

if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}   ERROR: Backend failed to start!${NC}"
    echo "   Log output:"
    cat /tmp/backend.log
    exit 1
fi

HEALTH=$(curl -s http://localhost:5000/api/health 2>/dev/null || echo "FAIL")
if [ "$HEALTH" = "FAIL" ]; then
    echo -e "${RED}   ERROR: Backend not responding!${NC}"
    cat /tmp/backend.log
    exit 1
fi
echo -e "${GREEN}   Backend running on http://localhost:5000${NC}"

echo -e "${YELLOW}[4/6] Installing frontend dependencies...${NC}"
cd "$SCRIPT_DIR"
npm install 2>&1 | tail -3
echo -e "${GREEN}   Done.${NC}"

echo -e "${YELLOW}[5/6] Verifying proxy configuration...${NC}"
if grep -q '"proxy": "http://localhost:5000"' package.json; then
    echo -e "${GREEN}   Proxy correctly set to port 5000${NC}"
else
    echo -e "${YELLOW}   Setting proxy...${NC}"
    sed -i 's/"proxy": "[^"]*"/"proxy": "http:\/\/localhost:5000"/' package.json
fi

echo -e "${YELLOW}[6/6] Starting frontend development server...${NC}"
echo ""
echo -e "${GREEN}==========================================${NC}"
echo -e "${GREEN}ALL SYSTEMS READY!${NC}"
echo -e "${GREEN}==========================================${NC}"
echo ""
echo "Backend API: http://localhost:5000"
echo "Frontend:    http://localhost:3000"
echo ""
echo "Demo credentials:"
echo "  Email:    demotest@dha.go.ke"
echo "  Password:  DemoPass123"
echo ""
echo "Press Ctrl+C to stop all servers"
echo ""

cd "$SCRIPT_DIR"
npm start
