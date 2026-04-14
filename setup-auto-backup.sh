#!/bin/bash
# DHA Career Portal - Auto Backup Setup (Hourly)
# Sets up automatic hourly database backups using cron

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_SCRIPT="$SCRIPT_DIR/backup-db.sh"
LOG_DIR="$SCRIPT_DIR/logs"

echo "=========================================="
echo "  DHA Portal - Auto Backup Setup"
echo "=========================================="

# Make backup script executable
chmod +x "$BACKUP_SCRIPT"

# Create logs directory
mkdir -p "$LOG_DIR"

# Create backup directory
mkdir -p "$SCRIPT_DIR/backups"

# Run initial backup
echo "Running initial backup..."
"$BACKUP_SCRIPT"

# Create cron job for hourly backups
CRON_JOB="0 * * * * $BACKUP_SCRIPT >> $LOG_DIR/backup_cron.log 2>&1"

# Remove existing cron jobs for this script
crontab -l 2>/dev/null | grep -v "$BACKUP_SCRIPT" > /tmp/current_cron || true

# Add new cron job
echo "$CRON_JOB" >> /tmp/current_cron

# Install new crontab
crontab /tmp/current_cron
rm /tmp/current_cron

echo ""
echo "=========================================="
echo "  Auto Backup Configured!"
echo "=========================================="
echo ""
echo "Schedule: Hourly (every hour at minute 0)"
echo "Backup location: $SCRIPT_DIR/backups/"
echo "Log location: $LOG_DIR/backup_cron.log"
echo ""
echo "To view scheduled backups:"
echo "  crontab -l"
echo ""
echo "To remove auto backup:"
echo "  crontab -r"