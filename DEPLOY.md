# DHA Portal — Deployment Guide

## Prerequisites (install on the server)
- Docker: https://docs.docker.com/engine/install/ubuntu/
- Docker Compose: https://docs.docker.com/compose/install/
- Git

---

## STEP 1 — Install Docker (run once on the server)

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin git
sudo systemctl enable docker
sudo systemctl start docker
sudo usermod -aG docker $USER
newgrp docker
```

Verify:
```bash
docker --version
docker compose version
```

---

## STEP 2 — Clone the Repository

```bash
git clone https://github.com/OmanwaKinanga/PortalDha.git
cd PortalDha
```

---

## STEP 3 — Create the .env file

```bash
cp .env.example .env
nano .env
```

Fill in:
```
DB_PASSWORD=YourStrongPassword123
JWT_SECRET=some-very-long-random-secret-string-here
CORS_ORIGIN=http://YOUR_SERVER_IP_OR_DOMAIN
FRONTEND_URL=http://YOUR_SERVER_IP_OR_DOMAIN
```

Save and exit (Ctrl+X, Y, Enter).

---

## STEP 4 — Build and Start Everything

```bash
docker compose up -d --build
```

This will:
- Build the React frontend
- Build the Node.js backend
- Start PostgreSQL and run init.sql automatically
- Start all 3 containers

Check they are running:
```bash
docker compose ps
```

---

## STEP 5 — Verify It Works

```bash
# Check backend health
curl http://localhost:5000/api/health

# Check jobs endpoint
curl http://localhost:5000/api/jobs

# Frontend should be at:
http://YOUR_SERVER_IP
```

---

## STEP 6 — Open Firewall Ports (if on cloud)

### AWS EC2:
- Go to Security Groups → Inbound Rules
- Add: Port 80 (HTTP), Port 443 (HTTPS), Port 5000 (optional)

### Google Cloud / Azure:
- Go to Firewall Rules → Add rule for port 80

### DigitalOcean / VPS:
```bash
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 22
sudo ufw enable
```

---

## Useful Commands

```bash
# View logs
docker compose logs -f

# View backend logs only
docker compose logs -f backend

# Stop everything
docker compose down

# Restart
docker compose restart

# Rebuild after code changes
docker compose up -d --build

# Access database shell
docker compose exec db psql -U postgres -d dha_portal
```

---

## Cloud Platform Options (cheapest first)

| Platform | Cost | Notes |
|----------|------|-------|
| **DigitalOcean Droplet** | $6/mo | Easiest, recommended |
| **AWS EC2 t3.micro** | Free tier / ~$8/mo | |
| **Google Cloud e2-micro** | Free tier | Always free for 1 VM |
| **Azure B1s** | Free 12 months | |
| **Railway.app** | Free tier | No Docker needed, push to deploy |

---

## Quick Deploy to Railway (no Docker needed)

1. Go to https://railway.app
2. Sign in with GitHub
3. Click "New Project" → "Deploy from GitHub repo"
4. Select `OmanwaKinanga/PortalDha`
5. Add environment variables from `.env`
6. Done — Railway gives you a public URL

---

## After Deployment

1. Test the full flow: register, apply, track
2. Change your DB password in `.env` and run `docker compose up -d`
3. Set up a domain name (optional) and SSL via Certbot
