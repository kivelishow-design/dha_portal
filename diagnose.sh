#!/bin/bash
echo "=========================================="
echo "DHA Portal Diagnostic Tool"
echo "=========================================="
echo ""

echo "[1] Checking if backend port 5000 is available..."
if lsof -i :5000 > /dev/null 2>&1; then
    echo "    PORT 5000 IS IN USE!"
    echo "    Processes using port 5000:"
    lsof -i :5000 | grep -v COMMAND
    echo ""
    echo "    To free the port, run:"
    echo "    kill -9 $(lsof -i :5000 -t)"
else
    echo "    Port 5000 is available."
fi
echo ""

echo "[2] Checking backend files..."
cd /home/omanwa/PortalDha.bak/dha-portal/server
if [ -f "server.js" ]; then
    echo "    server.js exists"
else
    echo "    ERROR: server.js missing!"
fi

if [ -d "node_modules" ]; then
    echo "    node_modules exists"
    if [ -d "node_modules/express" ]; then
        echo "    express installed"
    else
        echo "    ERROR: express not installed!"
    fi
else
    echo "    ERROR: node_modules missing! Run: npm install"
fi
echo ""

echo "[3] Checking frontend files..."
cd /home/omanwa/PortalDha.bak/dha-portal
if [ -f "package.json" ]; then
    echo "    package.json exists"
    PROXY=$(grep "proxy" package.json | head -1)
    echo "    Proxy setting: $PROXY"
else
    echo "    ERROR: package.json missing!"
fi

if [ -d "node_modules" ]; then
    echo "    node_modules exists"
else
    echo "    ERROR: node_modules missing! Run: npm install"
fi
echo ""

echo "[4] Testing backend startup..."
cd /home/omanwa/PortalDha.bak/dha-portal/server
timeout 3 node server.js > /tmp/diagnose.log 2>&1 &
sleep 3

if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "    Backend is running and responding!"
    echo "    Health check: $(curl -s http://localhost:5000/api/health)"
else
    echo "    Backend not responding or failed to start."
    echo "    Error log:"
    cat /tmp/diagnose.log
fi
echo ""

echo "[5] Testing registration endpoint..."
RESPONSE=$(curl -s -X POST http://localhost:5000/api/auth/register \
    -H "Content-Type: application/json" \
    -d '{"email":"diag@test.com","password":"Test1234","firstName":"Diag","surname":"Test"}' 2>&1)
echo "    Response: $RESPONSE"
echo ""

echo "=========================================="
echo "Diagnostic complete."
echo "=========================================="
