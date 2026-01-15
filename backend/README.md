# FamAI Backend

FastAPI backend для FamAI - Personal CRM with AI Assistant.

## 🛠️ Технологии

- **FastAPI** - Асинхронный web framework
- **MongoDB** - База данных (через Motor)
- **Redis** - Кэширование и очереди
- **Pydantic** - Валидация данных
- **OpenAI** - AI функции

## 📁 Структура

```
backend/
├── app/
│   ├── api/
│   │   └── v1/          # API endpoints
│   ├── core/
│   │   └── config.py    # Настройки приложения
│   ├── db/
│   │   ├── mongodb.py   # MongoDB connection
│   │   └── repositories/ # Data access layer
│   ├── models/          # Pydantic models
│   └── services/        # Business logic
├── tests/               # Pytest tests
├── main.py              # FastAPI app
├── requirements.txt     # Python dependencies
└── Dockerfile           # Docker build
```

## 🚀 Запуск

### Development (локально)

```bash
# Создать виртуальное окружение
python -m venv venv
source venv/bin/activate  # Linux/Mac
.\venv\Scripts\activate   # Windows

# Установить зависимости
pip install -r requirements.txt

# Запустить dev сервер
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### С Docker

```bash
# Из корня проекта
docker compose up -d backend
```

## 📚 API Документация

После запуска:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## ✅ Sprint 6: Tasks (Boss Mode)

Основные endpoints:
- `GET /api/v1/tasks`
- `POST /api/v1/tasks`
- `GET /api/v1/tasks/{id}`
- `PUT /api/v1/tasks/{id}`
- `DELETE /api/v1/tasks/{id}`
- `POST /api/v1/tasks/{id}/status`
- `POST /api/v1/tasks/{id}/log`
- `GET /api/v1/tasks/employee/{id}`
- `GET /api/v1/tasks/overdue`

Уведомления исполнителю отправляются через Evolution API WhatsApp (нужно настроить `EVOLUTION_API_URL`/`EVOLUTION_API_KEY` и подключить инстанс).

## 🧪 Тестирование

```bash
# Запуск тестов
pytest -v

# С покрытием
pytest --cov=app --cov-report=html
```

## 🔧 Линтинг

```bash
# Проверка
ruff check .

# Форматирование
ruff format .
```

## 📝 Переменные окружения

Смотри `.env.example` в корне проекта.
