# ===========================================
# FamAI Makefile
# ===========================================

.PHONY: help up down logs rebuild clean dev-backend dev-frontend test lint format install

# Default target
help:
	@echo "FamAI - Available commands:"
	@echo ""
	@echo "  make up            - Start all Docker services"
	@echo "  make down          - Stop all Docker services"
	@echo "  make logs          - View logs from all services"
	@echo "  make rebuild       - Rebuild and restart containers"
	@echo "  make clean         - Remove all containers and volumes"
	@echo ""
	@echo "  make dev-backend   - Run backend in development mode"
	@echo "  make dev-frontend  - Run frontend in development mode"
	@echo "  make dev           - Run both in development mode"
	@echo ""
	@echo "  make install       - Install all dependencies"
	@echo "  make test          - Run all tests"
	@echo "  make lint          - Run linters"
	@echo "  make format        - Format code"
	@echo ""

# ===========================================
# Docker commands
# ===========================================

up:
	docker compose up -d

down:
	docker compose down

logs:
	docker compose logs -f

logs-backend:
	docker compose logs -f backend

logs-frontend:
	docker compose logs -f frontend

rebuild:
	docker compose down
	docker compose build --no-cache
	docker compose up -d

clean:
	docker compose down -v --remove-orphans
	docker system prune -f

# ===========================================
# Development commands
# ===========================================

dev-backend:
	cd backend && python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000

dev-frontend:
	cd frontend && pnpm dev

dev:
	@echo "Run 'make dev-backend' and 'make dev-frontend' in separate terminals"

# ===========================================
# Installation
# ===========================================

install:
	cd backend && pip install -r requirements.txt
	cd frontend && pnpm install

install-backend:
	cd backend && pip install -r requirements.txt

install-frontend:
	cd frontend && pnpm install

# ===========================================
# Testing
# ===========================================

test:
	cd backend && pytest -v
	cd frontend && pnpm test

test-backend:
	cd backend && pytest -v

test-frontend:
	cd frontend && pnpm test

test-cov:
	cd backend && pytest --cov=app --cov-report=html

# ===========================================
# Code quality
# ===========================================

lint:
	cd backend && ruff check .
	cd frontend && pnpm lint

lint-backend:
	cd backend && ruff check .

lint-frontend:
	cd frontend && pnpm lint

format:
	cd backend && ruff format .
	cd frontend && pnpm format

format-backend:
	cd backend && ruff format .

format-frontend:
	cd frontend && pnpm format

# ===========================================
# Database
# ===========================================

db-shell:
	docker compose exec mongodb mongosh famai

redis-cli:
	docker compose exec redis redis-cli

# ===========================================
# Utilities
# ===========================================

shell-backend:
	docker compose exec backend /bin/bash

shell-frontend:
	docker compose exec frontend /bin/sh

# Generate secrets
gen-secret:
	@openssl rand -hex 32
