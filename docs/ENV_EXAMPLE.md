# Environment Variables

## Create `.env` file in root:

```env
# ===========================================
# FamAI Environment Variables
# ===========================================

# App
APP_NAME=FamAI
APP_ENV=production
APP_URL=https://famai.example.com
API_URL=https://api.famai.example.com
WS_URL=wss://api.famai.example.com/api/v1/ws
# WebSocket endpoint is also available at `/ws` (compat).

# Security
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_ACCESS_EXPIRY=3600
JWT_REFRESH_EXPIRY=604800

# CORS
CORS_ORIGINS=["https://famai.example.com"]

# ===========================================
# Database
# ===========================================

MONGODB_URL=mongodb://mongodb:27017/famai
MONGODB_DB_NAME=famai

REDIS_URL=redis://redis:6379/0

# ===========================================
# WhatsApp (Evolution API)
# ===========================================

EVOLUTION_API_URL=http://evolution:8080
EVOLUTION_API_KEY=your-evolution-api-key
EVOLUTION_SERVER_URL=https://wa.famai.example.com

# ===========================================
# AI (OpenAI)
# ===========================================

OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4o
OPENAI_MAX_TOKENS=2000

# ===========================================
# Voice Calls (Zvonok)
# ===========================================

ZVONOK_API_KEY=your-zvonok-api-key
ZVONOK_CAMPAIGN_ID=your-campaign-id
ZVONOK_API_URL=https://zvonok.com/manager/cabapi_external/api/v1

# ===========================================
# Google Calendar (Optional)
# ===========================================

GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=https://api.famai.example.com/api/v1/auth/google/callback

# ===========================================
# Logging
# ===========================================

LOG_LEVEL=INFO
```

## Generate Secrets

```bash
# JWT Secret (32+ chars)
openssl rand -hex 32

# Evolution API Key
openssl rand -hex 32
```
