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

# Create directories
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

# Read config from .env file
echo -e "${YELLOW}[1/4] Checking PostgreSQL...${NC}"
source "$SCRIPT_DIR/server/.env" 2>/dev/null || true

# Fallback if source fails
if [ -z "$DB_PASSWORD" ]; then
    echo "Reading .env manually..."
    DB_HOST=$(grep "^DB_HOST=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_PORT=$(grep "^DB_PORT=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_NAME=$(grep "^DB_NAME=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_USER=$(grep "^DB_USER=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_PASSWORD=$(grep "^DB_PASSWORD=" "$SCRIPT_DIR/server/.env" | cut -d= -f2-)
fi

# Test database connection
if ! PGPASSWORD="$DB_PASSWORD" psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c "SELECT 1;" > /dev/null 2>&1; then
    echo -e "${RED}PostgreSQL not ready! Run ./setup-postgres.sh first${NC}"
    exit 1
fi
echo -e "${GREEN}   PostgreSQL OK${NC}"

# Kill existing processes
echo -e "${YELLOW}[2/4] Cleaning up old processes...${NC}"
pkill -f "node.*server.js" 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true
sleep 2
echo -e "${GREEN}   Done${NC}"

# Run database backup
echo -e "${YELLOW}[3/4] Running database backup...${NC}"
if [ -f "$SCRIPT_DIR/backup-db.sh" ]; then
    chmod +x "$SCRIPT_DIR/backup-db.sh"
    "$SCRIPT_DIR/backup-db.sh" > "$LOG_DIR/backup.log" 2>&1 || true
    echo -e "${GREEN}   Backup completed${NC}"
else
    echo -e "${YELLOW}   Backup script not found, skipping...${NC}"
fi

# Start Backend
echo -e "${YELLOW}[4/4] Starting Backend Server (Port 5000)...${NC}"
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
cd "$SCRIPT_DIR"
CI=true PORT=3000 npm start > "$LOG_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!

echo ""
echo -e "${GREEN}=========================================="
echo -e "  DHA Career Portal is Ready!"
echo -e "==========================================${NC}"
echo ""
echo -e "  Backend API: ${GREEN}http://localhost:5000${NC}"
echo -e "  Frontend:    ${GREEN}http://localhost:3000${NC}"
echo ""
echo "  Logs: $LOG_DIR/"
echo ""
echo -e "Press ${RED}Ctrl+C${NC} to stop all servers"

wait