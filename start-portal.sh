#!/bin/bash
# Quick Deploy Script for DHA Recruitment Portal
# Run this to start both backend and frontend

echo "=========================================="
echo "  DHA Portal - Quick Deploy"
echo "=========================================="

# Change to server directory and start backend
cd /home/omanwa/PortalDha/server
echo "Starting Backend..."
nohup node server.js > /tmp/dha-backend.log 2>&1 &
BACKEND_PID=$!
sleep 2

# Check backend health
if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo "✓ Backend running on port 5000"
else
    echo "✗ Backend failed to start"
    cat /tmp/dha-backend.log
    exit 1
fi

# Start frontend
cd /home/omanwa/PortalDha
echo "Starting Frontend..."
nohup npm start > /tmp/dha-frontend.log 2>&1 &
FRONTEND_PID=$!
sleep 5

# Check frontend
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "✓ Frontend running on port 3000"
else
    echo "✗ Frontend failed to start"
    cat /tmp/dha-frontend.log
    exit 1
fi

echo ""
echo "=========================================="
echo "  DHA Portal is LIVE!"
echo "=========================================="
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:5000"
echo "  Admin:    http://localhost:3000/admin"
echo "=========================================="
echo ""
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo ""
echo "To stop: pkill -f 'node server.js' && pkill -f 'react-scripts'"
