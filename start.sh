#!/bin/bash
# DHA Career Portal - Start Application
# This script starts both the backend and frontend servers

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG_DIR="$SCRIPT_DIR/logs"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo "=========================================="
echo "  DHA Career Portal - Starting"
echo "=========================================="

# Create logs directory
mkdir -p "$LOG_DIR"

# Function to cleanup on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}Shutting down servers...${NC}"
    [ -n "$BACKEND_PID" ] && kill $BACKEND_PID 2>/dev/null || true
    [ -n "$FRONTEND_PID" ] && kill $FRONTEND_PID 2>/dev/null || true
    exit 0
}
trap cleanup INT TERM

# Check PostgreSQL
echo -e "${YELLOW}[1/5] Checking PostgreSQL...${NC}"
if ! PGPASSWORD='0$gX[£49"v^A4jyWBY^y8O5to=E+2x<'\'80D}'u$2G^4=0<ccRT' psql -h localhost -U sThDpWWdaingaOEJMbzxVFDGhlwSbQGlKlEKpJ -d zIaBQwFGFHNwgoZGcRDmPyVpOqlkaDJN -c "SELECT 1;" > /dev/null 2>&1; then
    echo -e "${RED}PostgreSQL not running or database not found!${NC}"
    echo "Run ./setup-postgres.sh first"
    exit 1
fi
echo -e "${GREEN}   PostgreSQL OK${NC}"

# Kill existing processes
echo -e "${YELLOW}[2/5] Cleaning up old processes...${NC}"
pkill -f "node.*server.js" 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true
sleep 2
echo -e "${GREEN}   Done${NC}"

# Auto backup on startup (optional)
echo -e "${YELLOW}[3/5] Running database backup...${NC}"
if [ -f "$SCRIPT_DIR/backup-db.sh" ]; then
    chmod +x "$SCRIPT_DIR/backup-db.sh"
    "$SCRIPT_DIR/backup-db.sh" > "$LOG_DIR/backup.log" 2>&1 || true
    echo -e "${GREEN}   Backup completed${NC}"
else
    echo -e "${YELLOW}   Backup script not found, skipping...${NC}"
fi

# Start Backend
echo -e "${YELLOW}[4/5] Starting Backend Server (Port 5000)...${NC}"
cd "$SCRIPT_DIR/server"
node server.js > "$LOG_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
sleep 3

if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}   Backend running on http://localhost:5000${NC}"
else
    echo -e "${RED}   Backend failed to start! Check $LOG_DIR/backend.log${NC}"
    exit 1
fi

# Start Frontend
echo -e "${YELLOW}[5/5] Starting Frontend (Port 3000)...${NC}"
cd "$SCRIPT_DIR"
CI=true PORT=3000 npm start > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!

echo -e "${GREEN}   Frontend starting...${NC}"

# Wait for frontend
echo ""
echo -e "${GREEN}=========================================="
echo -e "  DHA Career Portal is Ready!"
echo -e "==========================================${NC}"
echo ""
echo -e "  Backend API: ${GREEN}http://localhost:5000${NC}"
echo -e "  Frontend:    ${GREEN}http://localhost:3000${NC}"
echo ""
echo "  Logs: $LOG_DIR/"
echo "  - backend.log"
echo "  - frontend.log"
echo "  - backup.log"
echo ""
echo -e "Press ${RED}Ctrl+C${NC} to stop all servers"

# Wait
wait