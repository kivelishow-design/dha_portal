# DHA Portal — Deployment Guide

## Prerequisites (install on the server)
- Docker: https://docs.docker.com/engine/install/ubuntu/
- Docker Compose: https://docs.docker.com/compose/install/
- Git

---

## STEP 1 — Install Docker on Ubuntu (run once on the server)

```bash
# Update packages
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y ca-certificates curl gnupg git

# Add Docker's official GPG key
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Add Docker repo
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Enable and start Docker
sudo systemctl enable docker
sudo systemctl start docker

# Allow current user to run Docker without sudo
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

## STEP 6 — Open Firewall Ports on Ubuntu

```bash
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 5000/tcp
sudo ufw --force enable
sudo ufw status
```

### If on a cloud provider, also open ports in their dashboard:
- **AWS EC2** → Security Groups → Inbound Rules → Add port 80, 443
- **Google Cloud** → VPC Network → Firewall → Add rule for port 80
- **Azure** → Network Security Group → Inbound rules → Add port 80
- **DigitalOcean** → Networking → Firewalls → Add rule for port 80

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
