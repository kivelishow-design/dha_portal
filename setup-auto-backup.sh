#!/bin/bash
# DHA Career Portal - Auto Backup Setup
# Sets up automatic periodic database backups using cron

set -e

BACKUP_SCRIPT="/home/yoda/PortalDha/backup-db.sh"
BACKUP_DIR="/home/yoda/PortalDha/backups"

echo "=========================================="
echo "  DHA Portal - Auto Backup Setup"
echo "=========================================="

# Make backup script executable
chmod +x "$BACKUP_SCRIPT"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Run initial backup
echo "Running initial backup..."
"$BACKUP_SCRIPT"

# Create cron job for daily backups at 2 AM
CRON_JOB="0 2 * * * $BACKUP_SCRIPT >> /home/yoda/PortalDha/logs/backup.log 2>&1"

# Remove existing cron jobs for this script
crontab -l 2>/dev/null | grep -v "$BACKUP_SCRIPT" > /tmp/current_cron

# Add new cron job
echo "$CRON_JOB" >> /tmp/current_cron

# Install new crontab
crontab /tmp/current_cron
rm /tmp/current_cron

echo ""
echo "Auto backup configured successfully!"
echo "Schedule: Daily at 2:00 AM"
echo "Backup location: $BACKUP_DIR"
echo ""
echo "To view scheduled backups:"
echo "  crontab -l"
echo ""
echo "To backup manually:"
echo "  ./backup-db.sh"