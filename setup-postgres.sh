#!/bin/bash
# DHA Career Portal - PostgreSQL Setup Script
# Run this ONCE to set up the database

set -e

DB_NAME="zIaBQwFGFHNwgoZGcRDmPyVpOqlkaDJN"
DB_USER="sThDpWWdaingaOEJMbzxVFDGhlwSbQGlKlEKpJ"

echo "=========================================="
echo "  DHA Portal - PostgreSQL Setup"
echo "=========================================="

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "Installing PostgreSQL..."
    apt-get update && apt-get install -y postgresql postgresql-contrib
fi

# Start PostgreSQL service
echo "Starting PostgreSQL..."
systemctl start postgresql 2>/dev/null || pg_ctlcluster 16 main start 2>/dev/null || true
sleep 2

# Create user
echo "Creating user..."
sudo -u postgres psql -c "DROP ROLE IF EXISTS \"$DB_USER\";" 2>/dev/null || true
sudo -u postgres psql -c "CREATE ROLE \"$DB_USER\" WITH LOGIN SUPERUSER;" 2>/dev/null || true

# Create database
echo "Creating database..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS \"$DB_NAME\";"
sudo -u postgres psql -c "CREATE DATABASE \"$DB_NAME\" OWNER \"$DB_USER\";"

# Create tables
echo "Creating tables..."
sudo -u postgres psql -d "$DB_NAME" << 'EOF'
CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY,
    jobid TEXT NOT NULL,
    jobtitle TEXT NOT NULL,
    jobref TEXT NOT NULL,
    formdata TEXT NOT NULL DEFAULT '{}',
    referencenumber VARCHAR(100),
    status TEXT DEFAULT 'submitted',
    submittedat TEXT DEFAULT '',
    updatedat TEXT DEFAULT '',
    idno TEXT DEFAULT ''
);
ALTER TABLE applications ADD CONSTRAINT unique_idno UNIQUE (idno);
CREATE INDEX IF NOT EXISTS idx_applications_idno ON applications(idno);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_applications_referencenumber ON applications(referencenumber);

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    firstname TEXT NOT NULL,
    surname TEXT NOT NULL,
    idno TEXT DEFAULT '',
    phone TEXT DEFAULT '',
    county TEXT DEFAULT '',
    gender TEXT DEFAULT '',
    createdat TEXT DEFAULT '',
    updatedat TEXT DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
EOF

echo ""
echo "=========================================="
echo "  PostgreSQL Setup Complete!"
echo "=========================================="
echo ""
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo "Host: localhost:5432"
echo ""
echo "Next: Run ./start.sh to start the application"