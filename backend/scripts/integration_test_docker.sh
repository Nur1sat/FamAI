#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
BACKEND_DIR="${ROOT_DIR}/backend"

PORT="${PORT:-18000}"
BASE_URL="http://127.0.0.1:${PORT}"

echo "Starting Docker services (mongodb/redis/evolution)..."
docker compose -f "${ROOT_DIR}/docker-compose.dev.yml" up -d mongodb redis evolution >/dev/null

export FAMAI_BASE_URL="${BASE_URL}"
export MONGODB_URL="${MONGODB_URL:-mongodb://localhost:27017/famai}"
export REDIS_URL="${REDIS_URL:-redis://localhost:6379/0}"

# If you have a local nginx on IPv4 8080, Evolution might still be reachable on IPv6 loopback.
export EVOLUTION_API_URL="${EVOLUTION_API_URL:-http://[::1]:8080}"

echo "Starting backend on ${BASE_URL}..."
cd "${BACKEND_DIR}"
./venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port "${PORT}" --log-level warning > /tmp/famai_uvicorn_integration.log 2>&1 &
PID=$!
trap 'kill ${PID} >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 40); do
  if /usr/bin/curl -fsS "${BASE_URL}/health" >/dev/null; then
    break
  fi
  sleep 1
done

./venv/bin/python scripts/test_all_endpoints.py

echo "Done."

