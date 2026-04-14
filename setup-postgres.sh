#!/bin/bash
# DHA Career Portal - PostgreSQL Setup Script
# This script installs and configures PostgreSQL for the DHA Career Portal

set -e

DB_NAME="zIaBQwFGFHNwgoZGcRDmPyVpOqlkaDJN"
DB_USER="sThDpWWdaingaOEJMbzxVFDGhlwSbQGlKlEKpJ"
# Password contains special characters - using environment variable instead
DB_PASS_FILE="/tmp/dha_pg_pass"

echo "=========================================="
echo "DHA Career Portal - PostgreSQL Setup"
echo "=========================================="

# Write password to temp file (to handle special characters)
cat > "$DB_PASS_FILE" << 'PASSEND'
0$gX[£49"v^A4jyWBY^y8O5to=E+2x<'80D}u$2G^4=0<ccRT
PASSEND

DB_PASS=$(cat "$DB_PASS_FILE")

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "Installing PostgreSQL..."
    apt-get update && apt-get install -y postgresql postgresql-contrib
fi

# Start PostgreSQL service
echo "Starting PostgreSQL service..."
systemctl start postgresql 2>/dev/null || pg_ctlcluster 16 main start 2>/dev/null || true

# Wait for PostgreSQL to be ready
sleep 2

# Create user with password
echo "Creating database user..."
sudo -u postgres psql -c "DROP ROLE IF EXISTS \"$DB_USER\";" 2>/dev/null || true
sudo -u postgres psql -c "CREATE ROLE \"$DB_USER\" WITH LOGIN PASSWORD '$DB_PASS';" 2>/dev/null || true

# Create database
echo "Creating database..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS \"$DB_NAME\";"
sudo -u postgres psql -c "CREATE DATABASE \"$DB_NAME\" OWNER \"$DB_USER\";"

# Grant privileges
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE \"$DB_NAME\" TO \"$DB_USER\";"

# Create tables
echo "Creating database tables..."
sudo -u postgres psql -d "$DB_NAME" << 'EOF'
-- Applications table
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

-- Unique constraint: Same ID can apply for DIFFERENT jobs, but NOT same job twice
ALTER TABLE applications ADD CONSTRAINT unique_idno_jobid UNIQUE (idno, jobid);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_applications_idno ON applications(idno);
CREATE INDEX IF NOT EXISTS idx_applications_jobid ON applications(jobid);
CREATE INDEX IF NOT EXISTS idx_applications_referencenumber ON applications(referencenumber);

-- Users table (kept for compatibility)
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

# Clean up
rm -f "$DB_PASS_FILE"

echo ""
echo "=========================================="
echo "PostgreSQL Setup Complete!"
echo "=========================================="
echo ""
echo "Database Details:"
echo "  Name: $DB_NAME"
echo "  User: $DB_USER"
echo "  Host: localhost"
echo "  Port: 5432"
echo ""
echo "Update server/.env with:"
echo "  DB_HOST=localhost"
echo "  DB_PORT=5432"
echo "  DB_NAME=$DB_NAME"
echo "  DB_USER=$DB_USER"
echo "  DB_PASSWORD=<use password from above>"
echo ""