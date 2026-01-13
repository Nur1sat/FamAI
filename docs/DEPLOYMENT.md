# FamAI Deployment Guide

## Quick Start

```bash
# 1. Clone
git clone https://github.com/your-repo/famai.git
cd famai

# 2. Setup env
cp .env.example .env
# Edit .env with your values

# 3. Run
docker-compose up -d

# 4. Create indexes
docker-compose exec backend python -m app.schemas.indexes
```

---

## Prerequisites

```
Docker 24+
Docker Compose 2.20+
Domain with DNS configured
```

---

## Directory Setup

```bash
mkdir -p famai/{backend,frontend,docs}
cd famai
```

---

## Step 1: Environment Variables

```bash
# Generate secrets
openssl rand -hex 32  # For JWT_SECRET
openssl rand -hex 32  # For EVOLUTION_API_KEY
```

---

## Step 2: Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  caddy:
    image: caddy:2-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      - frontend
      - backend
    networks:
      - famai

  frontend:
    build: ./frontend
    restart: unless-stopped
    environment:
      - NEXT_PUBLIC_API_URL=${API_URL}
      - NEXT_PUBLIC_WS_URL=${WS_URL}
    networks:
      - famai

  backend:
    build: ./backend
    restart: unless-stopped
    env_file: .env
    depends_on:
      - mongodb
      - redis
    networks:
      - famai

  mongodb:
    image: mongo:7
    restart: unless-stopped
    volumes:
      - mongodb_data:/data/db
    networks:
      - famai

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    networks:
      - famai

  evolution:
    image: atendai/evolution-api:v2.1.1
    restart: unless-stopped
    environment:
      - SERVER_URL=${EVOLUTION_SERVER_URL}
      - AUTHENTICATION_API_KEY=${EVOLUTION_API_KEY}
      - DATABASE_ENABLED=true
      - DATABASE_CONNECTION_URI=mongodb://mongodb:27017/evolution
    depends_on:
      - mongodb
      - redis
    networks:
      - famai

volumes:
  mongodb_data:
  redis_data:
  caddy_data:
  caddy_config:

networks:
  famai:
    driver: bridge
```

---

## Step 3: Caddyfile

```caddyfile
# Caddyfile
{
    email your@email.com
}

famai.example.com {
    reverse_proxy frontend:3000
}

api.famai.example.com {
    reverse_proxy backend:8000
}

wa.famai.example.com {
    reverse_proxy evolution:8080
}
```

---

## Step 4: Backend Setup

### Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app
COPY . .

# Run
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### requirements.txt

```txt
fastapi==0.115.0
uvicorn[standard]==0.32.0
motor==3.6.0
redis==5.2.0
pydantic==2.9.0
pydantic-settings==2.5.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.12
httpx==0.27.2
openai==1.54.0
websockets==13.1
apscheduler==3.10.4
python-dotenv==1.0.1
```

### main.py

```python
# backend/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.db.mongodb import connect_db, close_db
from app.db.redis import connect_redis, close_redis
from app.api.v1.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    await connect_redis()
    yield
    await close_db()
    await close_redis()

app = FastAPI(
    title="FamAI API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
```

---

## Step 5: Frontend Setup

### Dockerfile

```dockerfile
# frontend/Dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

### next.config.js

```javascript
// frontend/next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    domains: ['api.famai.example.com'],
  },
}

module.exports = nextConfig
```

### Install shadcn components

```bash
cd frontend

# Init shadcn
npx shadcn@latest init

# Install all components
npx shadcn@latest add accordion alert alert-dialog aspect-ratio avatar \
  breadcrumb button badge calendar card carousel chart checkbox collapsible \
  command context-menu table dialog drawer dropdown-menu form hover-card \
  input input-otp label menubar navigation-menu pagination popover progress \
  radio-group resizable scroll-area select separator sheet sidebar skeleton \
  slider sonner switch tabs textarea toggle toggle-group tooltip

# Additional from justd.co
npx shadcn@latest add input-group kbd spinner button-group field item empty

# React Table
npm install @tanstack/react-table @tanstack/react-virtual
```

---

## Step 6: PWA Setup

### manifest.json

```json
{
  "name": "FamAI - Personal CRM",
  "short_name": "FamAI",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0a",
  "theme_color": "#6366f1",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Install pwa-install

```bash
npm install @pwabuilder/pwa-install
```

---

## Step 7: Create Indexes

```javascript
// Run after first deployment
// docker-compose exec backend python -m app.schemas.indexes

// indexes.py content:
async def create_indexes(db):
    # Users
    await db.users.create_index("email", unique=True)
    await db.users.create_index("phone", unique=True)
    
    # Contacts
    await db.contacts.create_index([("user_id", 1)])
    await db.contacts.create_index([("user_id", 1), ("phone", 1)])
    await db.contacts.create_index([("user_id", 1), ("warmth.status", 1)])
    await db.contacts.create_index([
        ("name", "text"), 
        ("interests", "text")
    ])
    
    # Messages
    await db.messages.create_index([("chat_id", 1), ("timestamp", -1)])
    await db.messages.create_index([("user_id", 1), ("contact_id", 1)])
    await db.messages.create_index("whatsapp_message_id")
    
    # Events
    await db.events.create_index([("user_id", 1), ("date", 1)])
    
    # Tasks
    await db.tasks.create_index([("assignee_id", 1), ("status", 1)])
    await db.tasks.create_index([("user_id", 1), ("deadline", 1)])
```

---

## Step 8: Deploy

```bash
# Build and start
docker-compose up -d --build

# Check logs
docker-compose logs -f

# Check status
docker-compose ps
```

---

## Commands Reference

```bash
# Start
docker-compose up -d

# Stop
docker-compose down

# Rebuild
docker-compose up -d --build <service>

# Logs
docker-compose logs -f <service>

# Shell access
docker-compose exec backend /bin/bash
docker-compose exec frontend /bin/sh

# DB backup
docker-compose exec mongodb mongodump --out /backup
docker cp famai-mongodb-1:/backup ./backup

# DB restore
docker cp ./backup famai-mongodb-1:/backup
docker-compose exec mongodb mongorestore /backup
```

---

## Health Checks

```bash
# API health
curl https://api.famai.example.com/health

# Frontend
curl https://famai.example.com

# WhatsApp
curl https://wa.famai.example.com/status
```

---

## Troubleshooting

### MongoDB connection failed
```bash
docker-compose logs mongodb
docker-compose restart mongodb
```

### WhatsApp QR not showing
```bash
docker-compose logs evolution
docker-compose restart evolution
```

### SSL issues
```bash
docker-compose logs caddy
# Check DNS is pointing to server
```

### Out of memory
```bash
# Add limits to docker-compose.yml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 512M
```

---

## Monitoring (Optional)

```yaml
# Add to docker-compose.yml
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
    ports:
      - "9090:9090"

  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    volumes:
      - grafana_data:/var/lib/grafana
```

---

## Backup Strategy

```bash
#!/bin/bash
# backup.sh - Run daily via cron

DATE=$(date +%Y%m%d)
BACKUP_DIR="/backups/$DATE"

mkdir -p $BACKUP_DIR

# MongoDB
docker-compose exec -T mongodb mongodump --archive > $BACKUP_DIR/mongodb.archive

# Keep last 7 days
find /backups -type d -mtime +7 -exec rm -rf {} +
```

---

## Update Process

```bash
# 1. Pull changes
git pull

# 2. Rebuild
docker-compose build

# 3. Restart with zero downtime
docker-compose up -d --no-deps backend
docker-compose up -d --no-deps frontend

# 4. Run migrations if needed
docker-compose exec backend python -m app.migrations.run
```
