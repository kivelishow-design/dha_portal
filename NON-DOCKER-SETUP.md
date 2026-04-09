# DHA Portal - Non-Docker Setup

## Prerequisites

1. **Node.js** (v18 or higher)
2. **PostgreSQL** (v14 or higher)

## Setup Steps

### 1. Database Setup

Create the database and user:

```bash
sudo -u postgres psql

CREATE USER dha_admin WITH PASSWORD 'dha_secure_pass_2026';
CREATE DATABASE dha_portal OWNER dha_admin;
GRANT ALL PRIVILEGES ON DATABASE dha_portal TO dha_admin;
\q
```

### 2. Configure Backend

Edit `/home/yoda/PortalDha/server/.env` if needed:

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=dha_admin
DB_NAME=dha_portal
DB_PASSWORD=dha_secure_pass_2026
PORT=5000
```

### 3. Start the Application

Run from `/home/yoda/PortalDha/`:

```bash
# Full startup with all checks
./start-all.sh

# Or run separately:
# Terminal 1 - Backend
./run_backend.sh

# Terminal 2 - Frontend
./run_frontend.sh
```

### 4. Access the App

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### 5. Create Demo Account

The startup script creates a demo account. Or create one manually:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"your@email.com","password":"YourPass123","firstName":"Your","surname":"Name"}'
```

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `sudo systemctl status postgresql`
- Verify database credentials in `server/.env`

### Frontend proxy issues
- Ensure backend runs on port 5000
- Check `package.json` has `"proxy": "http://localhost:5000"`

### Port already in use
```bash
# Find process using port
lsof -i :5000
lsof -i :3000

# Kill if needed
pkill -f "node.*server.js"
pkill -f "react-scripts"
```
