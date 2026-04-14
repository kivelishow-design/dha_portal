#!/bin/bash
# DHA Career Portal - Database Backup Script
# Creates timestamped backups of the PostgreSQL database

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_DIR="$SCRIPT_DIR/backups"

# Read config
DB_HOST=$(grep DB_HOST "$SCRIPT_DIR/server/.env" | cut -d= -f2)
DB_PORT=$(grep DB_PORT "$SCRIPT_DIR/server/.env" | cut -d= -f2)
DB_NAME=$(grep DB_NAME "$SCRIPT_DIR/server/.env" | cut -d= -f2)
DB_USER=$(grep DB_USER "$SCRIPT_DIR/server/.env" | cut -d= -f2)
DB_PASS_LINE=$(grep DB_PASSWORD "$SCRIPT_DIR/server/.env")
DB_PASSWORD=$(echo "$DB_PASS_LINE" | cut -d= -f2- | sed "s/^'//; s/'$//")

RETENTION_DAYS=30

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Generate timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/dha_backup_${TIMESTAMP}.sql"

echo "=========================================="
echo "  DHA Portal - Database Backup"
echo "=========================================="
echo "Database: $DB_NAME"
echo "Backup file: $BACKUP_FILE"

# Create backup
if PGPASSWORD="$DB_PASSWORD" pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -F c -b -v -f "$BACKUP_FILE" "$DB_NAME" 2>/dev/null; then
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    echo "Backup completed successfully!"
    echo "Size: $SIZE"
    
    # Create symlink to latest backup
    ln -sf "$BACKUP_FILE" "$BACKUP_DIR/latest_backup.sql"
    
    # Clean old backups
    echo "Cleaning backups older than $RETENTION_DAYS days..."
    find "$BACKUP_DIR" -name "dha_backup_*.sql" -type f -mtime +$RETENTION_DAYS -delete
    
    echo "Backup saved to: $BACKUP_FILE"
else
    echo "ERROR: Backup failed!"
    exit 1
fi

echo "=========================================="
echo "  Backup Complete"
echo "=========================================="