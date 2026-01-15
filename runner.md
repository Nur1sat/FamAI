# FamAI Runner (Ubuntu Server)

This guide is the “normal, production-ish” way to run FamAI on an Ubuntu server using Docker Compose + Caddy (TLS).

## Prerequisites

- Ubuntu 22.04/24.04 LTS
- A domain with 3 DNS records (A/AAAA):
  - `famai.<your-domain>` → server IP (frontend)
  - `api.famai.<your-domain>` → server IP (backend)
  - `wa.famai.<your-domain>` → server IP (Evolution API)
- Ports open in firewall/security group:
  - `80/tcp`, `443/tcp`
- Docker Engine + Docker Compose plugin installed

## 1) Install Docker (Ubuntu)

Use the official Docker instructions, then verify:

```bash
docker --version
docker compose version
```

## 2) Clone the repo on the server

```bash
git clone <YOUR_REPO_URL> famai
cd famai
```

## 3) Configure Caddy domains

Edit `Caddyfile` and replace:
- `admin@famai.example.com` with your email
- `famai.example.com`, `api.famai.example.com`, `wa.famai.example.com` with your real domains

## 4) Create production `.env`

Copy template:

```bash
cp .env.example .env
```

Minimum required values to start cleanly:

- `APP_ENV=production`
- `APP_URL=https://famai.<your-domain>`
- `API_URL=https://api.famai.<your-domain>`
- `WS_URL=wss://api.famai.<your-domain>/api/v1/ws`
- `CORS_ORIGINS=["https://famai.<your-domain>"]`
- `JWT_SECRET=<32+ chars random>`
- `MONGODB_URL=mongodb://mongodb:27017/famai`
- `REDIS_URL=redis://redis:6379/0`

WhatsApp (optional, but recommended if you want WhatsApp features enabled):
- `EVOLUTION_API_URL=http://evolution:8080`
- `EVOLUTION_API_KEY=<random key>`
- `EVOLUTION_SERVER_URL=https://wa.famai.<your-domain>`

AI (optional):
- `OPENAI_API_KEY=<your key>` (if not set, OpenAI-required endpoints return `503` by design)

Background workers (optional):
- `ENABLE_SCHEDULER=true` (if you want reminders/digests running inside the backend process)

Generate secrets:

```bash
openssl rand -hex 32  # JWT_SECRET
openssl rand -hex 32  # EVOLUTION_API_KEY
```

## 5) Start everything

```bash
docker compose up -d --build
docker compose ps
```

First start will initialize MongoDB collections + indexes via `mongo-init.js`.

## 6) Verify health

From the server:

```bash
curl -fsS http://localhost:8000/health
```

From your laptop (after DNS + TLS is active):

```bash
curl -fsS https://api.famai.<your-domain>/health
```

Swagger:
- `https://api.famai.<your-domain>/docs`

## 7) WhatsApp pairing (if enabled)

1. Create a user in the app (register via frontend).
2. Call `GET https://api.famai.<your-domain>/api/v1/whatsapp/qr` (authorized).
3. Scan the QR in WhatsApp.

Notes:
- If `EVOLUTION_API_KEY` is missing, `GET /api/v1/whatsapp/qr` returns `503` (configured check).
- Evolution API UI/manager is exposed at `https://wa.famai.<your-domain>/manager`.

## 8) “Is it ready to deploy?”

Yes for Docker-based deployment:
- Backend + frontend build and run under `docker-compose.yml`
- MongoDB init script creates collections/indexes (including Tasks/Events/Business/Settings)
- Integration test runner exists: `backend/scripts/integration_test_docker.sh`

What still depends on your config (not bugs, but expected requirements):
- WhatsApp features need a working Evolution API + key + QR pairing
- AI features need `OPENAI_API_KEY`

## 9) Updates

```bash
git pull
docker compose up -d --build
docker compose ps
```

## 10) Troubleshooting

View logs:

```bash
docker compose logs -f --tail=200 backend
docker compose logs -f --tail=200 frontend
docker compose logs -f --tail=200 caddy
docker compose logs -f --tail=200 mongodb
docker compose logs -f --tail=200 redis
docker compose logs -f --tail=200 evolution
```

Common issues:
- TLS not issuing: DNS not pointing to the server, or ports 80/443 blocked
- Backend can’t connect to Mongo/Redis: check `MONGODB_URL`/`REDIS_URL` in `.env`
- WebSocket not working: ensure `WS_URL` uses `/api/v1/ws` and client passes `?token=<access_jwt>`

