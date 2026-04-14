#!/bin/bash
# DHA Career Portal - Database Backup Script

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_DIR="$SCRIPT_DIR/backups"

# Read config
source "$SCRIPT_DIR/server/.env" 2>/dev/null || true

if [ -z "$DB_PASSWORD" ]; then
    DB_HOST=$(grep "^DB_HOST=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_PORT=$(grep "^DB_PORT=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_NAME=$(grep "^DB_NAME=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_USER=$(grep "^DB_USER=" "$SCRIPT_DIR/server/.env" | cut -d= -f2)
    DB_PASSWORD=$(grep "^DB_PASSWORD=" "$SCRIPT_DIR/server/.env" | cut -d= -f2-)
fi

RETENTION_DAYS=30
mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/dha_backup_${TIMESTAMP}.sql"

echo "=========================================="
echo "  DHA Portal - Database Backup"
echo "=========================================="
echo "Database: $DB_NAME"

# Create backup
if PGPASSWORD="$DB_PASSWORD" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -F c -b -v -f "$BACKUP_FILE" "$DB_NAME" 2>/dev/null; then
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    echo "Backup completed! Size: $SIZE"
    ln -sf "$BACKUP_FILE" "$BACKUP_DIR/latest_backup.sql"
    find "$BACKUP_DIR" -name "dha_backup_*.sql" -type f -mtime +$RETENTION_DAYS -delete
else
    echo "ERROR: Backup failed!"
    exit 1
fi

echo "=========================================="
echo "  Backup Complete"
echo "=========================================="