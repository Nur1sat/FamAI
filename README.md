# FamAI - Personal CRM with AI Assistant

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/python-3.12+-blue.svg)](https://www.python.org/downloads/)
[![Node.js](https://img.shields.io/badge/node.js-20+-green.svg)](https://nodejs.org/)

> Персональная CRM система с AI-ассистентом, интеграцией WhatsApp и поддержкой PWA.

## 🚀 Возможности

- **📇 Управление контактами** - Храните информацию о друзьях, родственниках и коллегах
- **🔥 Система "теплоты"** - Отслеживайте частоту общения и получайте напоминания
- **💬 WhatsApp интеграция** - Двусторонняя синхронизация сообщений
- **🤖 AI ассистент** - Умные ответы, анализ сообщений, обнаружение SOS-ситуаций
- **📱 PWA** - Работает как нативное приложение на любом устройстве
- **📞 Голосовые звонки** - Автоматические звонки через Zvonok API

## 🏗️ Технологии

| Компонент | Технология |
|-----------|------------|
| Backend | FastAPI (Python 3.12+) |
| Frontend | Next.js 16 (App Router) |
| Database | MongoDB 7 |
| Cache | Redis 7 |
| UI | shadcn/ui + Tailwind CSS |
| WhatsApp | Evolution API v2 |
| Voice | Zvonok API |
| AI | OpenAI GPT-4o |
| Proxy | Caddy |
| Container | Docker Compose |

## 📁 Структура проекта

```
FamAI/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/            # API routes
│   │   ├── core/           # Config, security
│   │   ├── db/             # Database repositories
│   │   ├── models/         # Pydantic models
│   │   └── services/       # Business logic
│   ├── tests/              # Backend tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/               # Next.js frontend
│   ├── src/
│   │   ├── app/           # App Router pages
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── lib/           # Utilities
│   │   └── types/         # TypeScript types
│   ├── public/            # Static files
│   └── Dockerfile
├── docs/                   # Documentation
├── docker-compose.yml      # Docker services
├── Caddyfile              # Caddy config
├── Makefile               # Common commands
└── .env.example           # Environment template
```

## 🚀 Быстрый старт

### Требования

- Docker & Docker Compose
- Git

### Установка

1. **Клонируйте репозиторий**
   ```bash
   git clone https://github.com/your-username/famai.git
   cd famai
   ```

2. **Создайте файл окружения**
   ```bash
   cp .env.example .env
   # Отредактируйте .env и заполните значения
   ```

3. **Запустите проект**
   ```bash
   make up-dev
   # или
   docker compose -f docker-compose.dev.yml up -d --build
   ```

4. **Откройте приложение**
   - Frontend: http://localhost:3000
   - API Docs: http://localhost:8000/docs

Для “production-ish” запуска с Caddy (TLS + домены) используйте `docker-compose.yml` и `runner.md`.

### Команды разработки

```bash
# Запустить все сервисы
make up

# Остановить сервисы
make down

# Просмотр логов
make logs

# Пересобрать контейнеры
make rebuild

# Запустить только backend для разработки
make dev-backend

# Запустить только frontend для разработки
make dev-frontend

# Запустить тесты
make test

# Форматирование кода
make format

# Линтинг
make lint
```

## 🔧 Разработка

### Backend (FastAPI)

```bash
cd backend

# Создать виртуальное окружение
python -m venv venv
source venv/bin/activate  # Linux/Mac
# или
.\venv\Scripts\activate  # Windows

# Установить зависимости
pip install -r requirements.txt

# Запустить dev сервер
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend (Next.js)

```bash
cd frontend

# Установить зависимости
pnpm install

# Запустить dev сервер
pnpm dev
```

## 🧪 Тестирование

```bash
# Backend тесты
cd backend
pytest -v

# Frontend тесты
cd frontend
pnpm test

# Все тесты через Make
make test
```

## 📚 Документация

- [Архитектура](docs/ARCHITECTURE.md)
- [API документация](docs/API.md)
- [UI Wireframes](docs/UI_WIREFRAMES.md)
- [Деплой](docs/DEPLOYMENT.md)
- [Локальная разработка (без Docker)](docs/LOCAL_DEV.md)
- [Переменные окружения](docs/ENV_EXAMPLE.md)

## 🤝 Contributing

Смотрите [CONTRIBUTING.md](CONTRIBUTING.md) для информации о том, как внести вклад в проект.

## 📄 Лицензия

MIT License - см. [LICENSE](LICENSE) файл для деталей.

---

Made with ❤️ for keeping relationships warm
