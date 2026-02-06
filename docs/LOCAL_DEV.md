# Local Development (No Docker)

This guide runs the backend with `uvicorn` and the frontend with `npm run dev` (no Docker).

## Prerequisites

- Python 3.12+
- Node.js 20+
- MongoDB (local service) for persistence
- Redis (optional; backend falls back to in-memory if unavailable)
- Evolution API (optional; required for WhatsApp QR + sync)

## 1) Configure environment

- Copy `FamAI/.env.example` → `FamAI/.env` and fill values.
- For local services, use:
  - `MONGODB_URL=mongodb://localhost:27017/famai`
  - `REDIS_URL=redis://localhost:6379/0`
  - `EVOLUTION_API_URL=http://localhost:8080` (or your local Evolution port)

Note: the backend auto-loads `FamAI/.env` even if you start it from `FamAI/backend/`.

## 2) Start backend (FastAPI)

```bash
cd FamAI/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Health: `http://localhost:8000/health`  
Docs: `http://localhost:8000/docs`

WebSocket endpoints:
- `ws://localhost:8000/api/v1/ws` (recommended)
- `ws://localhost:8000/ws` (compat)

## 3) Start frontend (Next.js)

```bash
cd FamAI/frontend
npm install
npm run dev
```

Open: `http://localhost:3000`

## 4) WhatsApp pairing + sync (optional)

Requires a running Evolution API instance and a valid `EVOLUTION_API_KEY`.

If Evolution is not running/reachable, the backend returns `503` from `GET /api/v1/whatsapp/qr`.

Quick connectivity check (replace values):

```bash
curl -sS -H "apikey: $EVOLUTION_API_KEY" "$EVOLUTION_API_URL/instance/fetchInstances" | head
```

1. Register/login in the UI.
2. Go to `Settings → WhatsApp` and click “Подключить WhatsApp”.
3. Scan the QR in WhatsApp.
4. Use “Синхронизировать” / “Синхронизация: контакты + все переписки”.
