#!/bin/bash
# DHA Career Portal - Database Backup Script
# Creates timestamped backups of the PostgreSQL database

set -e

# Configuration
DB_NAME="zIaBQwFGFHNwgoZGcRDmPyVpOqlkaDJN"
DB_USER="sThDpWWdaingaOEJMbzxVFDGhlwSbQGlKlEKpJ"
BACKUP_DIR="/home/yoda/PortalDha/backups"
RETENTION_DAYS=30

# Create backup directory if not exists
mkdir -p "$BACKUP_DIR"

# Generate timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/dha_backup_${TIMESTAMP}.sql"

echo "=========================================="
echo "  DHA Portal - Database Backup"
echo "=========================================="
echo "Database: $DB_NAME"
echo "Backup file: $BACKUP_FILE"

# Export password for pg_dump
export PGPASSWORD="0\$gX[£49\"v^A4jyWBY^y8O5to=E+2x<'80D}u\$2G^4=0<ccRT"

# Create backup
if pg_dump -h localhost -U "$DB_USER" -F c -b -v -f "$BACKUP_FILE" "$DB_NAME" 2>/dev/null; then
    # Get file size
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    echo "Backup completed successfully!"
    echo "Size: $SIZE"
    
    # Create symlink to latest backup
    ln -sf "$BACKUP_FILE" "$BACKUP_DIR/latest_backup.sql"
    
    # Clean old backups
    echo "Cleaning backups older than $RETENTION_DAYS days..."
    find "$BACKUP_DIR" -name "dha_backup_*.sql" -type f -mtime +$RETENTION_DAYS -delete
    find "$BACKUP_DIR" -name "dha_backup_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete
    
    echo "Backup saved to: $BACKUP_FILE"
    echo "Latest backup: $BACKUP_DIR/latest_backup.sql"
else
    echo "ERROR: Backup failed!"
    exit 1
fi

echo "=========================================="
echo "  Backup Complete"
echo "=========================================="