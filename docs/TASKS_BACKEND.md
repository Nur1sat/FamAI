# 🔧 Backend Developer Tasks

**Developer:** Backend Developer  
**Tech Stack:** FastAPI, MongoDB, Redis, Python 3.12+  
**Branch Prefix:** `backend/`

---

## 📋 Git Workflow

### Ветки
```
main                    # Продакшн (только через PR)
develop                 # Основная ветка разработки
backend/sprint-X-*      # Ветки для спринтов
```

### Правила
1. Всегда создавать ветку от `develop`
2. После завершения спринта → PR в `develop`
3. Code Review обязателен перед merge
4. После успешного тестирования спринта → merge в `develop`

---

## 🗓️ Sprint 1: Foundation (Week 1)
> **Цель:** Базовая структура проекта и аутентификация  
> **Branch:** `backend/sprint-1-foundation`

### Задачи

- [ ] **1.1** Инициализация проекта
  ```
  backend/
  ├── Dockerfile
  ├── requirements.txt
  ├── main.py
  └── app/
      ├── __init__.py
      └── config.py
  ```

- [ ] **1.2** Настройка подключения к MongoDB
  ```python
  # app/db/mongodb.py
  - connect_db()
  - close_db()
  - get_database()
  ```

- [ ] **1.3** Настройка подключения к Redis
  ```python
  # app/db/redis.py
  - connect_redis()
  - close_redis()
  - get_redis()
  ```

- [ ] **1.4** Pydantic модели для User
  ```python
  # app/models/user.py
  - UserCreate
  - UserLogin
  - UserResponse
  - UserInDB
  ```

- [ ] **1.5** Auth Service
  ```python
  # app/services/auth_service.py
  - hash_password()
  - verify_password()
  - create_access_token()
  - create_refresh_token()
  - verify_token()
  ```

- [ ] **1.6** Auth Routes
  ```python
  # app/api/v1/auth.py
  - POST /auth/register
  - POST /auth/login
  - POST /auth/refresh
  - POST /auth/logout
  - GET /auth/me
  ```

- [ ] **1.7** Dependencies для авторизации
  ```python
  # app/api/deps.py
  - get_current_user()
  - oauth2_scheme
  ```

- [ ] **1.8** Создание индексов для users
  ```javascript
  db.users.createIndex({ "email": 1 }, { unique: true })
  db.users.createIndex({ "phone": 1 }, { unique: true })
  ```

### Критерии готовности Sprint 1
- [x] Регистрация работает
- [x] Логин возвращает JWT токены
- [x] Refresh token работает
- [x] Защищённые endpoints требуют авторизации

### Тестирование с Frontend
После merge Frontend может интегрировать:
- Страницы Login/Register
- AuthStore
- API client с токенами

---

## 🗓️ Sprint 2: Contacts CRUD (Week 2)
> **Цель:** Полный CRUD для контактов  
> **Branch:** `backend/sprint-2-contacts`  
> **Depends on:** Sprint 1

### Задачи

- [ ] **2.1** Pydantic модели для Contact
  ```python
  # app/models/contact.py
  - ContactCreate
  - ContactUpdate
  - ContactResponse
  - ContactListResponse
  - Birthday, Location, FamilyStatus, Warmth, Debt, AutoReply
  ```

- [ ] **2.2** Contact Repository
  ```python
  # app/db/repositories/contact_repo.py
  - create()
  - find_by_id()
  - find_by_user()
  - find_by_phone()
  - update()
  - delete()
  - count()
  ```

- [ ] **2.3** Contact Service
  ```python
  # app/services/contact_service.py
  - create_contact()
  - get_contact()
  - list_contacts() # с пагинацией, фильтрами, сортировкой
  - update_contact()
  - delete_contact()
  - search_contacts()
  ```

- [ ] **2.4** Contact Routes
  ```python
  # app/api/v1/contacts.py
  - GET /contacts (с query params)
  - POST /contacts
  - GET /contacts/:id
  - PUT /contacts/:id
  - DELETE /contacts/:id
  - POST /contacts/:id/pause
  - POST /contacts/:id/resume
  ```

- [ ] **2.5** Создание индексов для contacts
  ```javascript
  db.contacts.createIndex({ "user_id": 1 })
  db.contacts.createIndex({ "user_id": 1, "phone": 1 })
  db.contacts.createIndex({ "user_id": 1, "tags": 1 })
  db.contacts.createIndex({ "name": "text", "interests": "text" })
  ```

- [ ] **2.6** Pagination helper
  ```python
  # app/utils/pagination.py
  - paginate()
  - PaginationMeta
  ```

### Критерии готовности Sprint 2
- [x] CRUD контактов работает
- [x] Пагинация работает
- [x] Фильтрация по tags, warmth, search
- [x] Сортировка по name, created_at

### Тестирование с Frontend
После merge Frontend может интегрировать:
- Страница списка контактов
- Карточка контакта
- Форма создания/редактирования
- Фильтры

---

## 🗓️ Sprint 3: Chats & Messages (Week 3)
> **Цель:** Чаты и сообщения  
> **Branch:** `backend/sprint-3-chats`  
> **Depends on:** Sprint 2

### Задачи

- [ ] **3.1** Pydantic модели
  ```python
  # app/models/chat.py
  - ChatCreate, ChatResponse, ChatListResponse
  
  # app/models/message.py
  - MessageCreate, MessageResponse, MessageListResponse
  - MediaType, AIAnalysis
  ```

- [ ] **3.2** Chat Repository & Service
  ```python
  # app/services/chat_service.py
  - list_chats()
  - get_chat()
  - get_or_create_chat()
  - mark_as_read()
  - pin_chat()
  ```

- [ ] **3.3** Message Repository & Service
  ```python
  # app/services/message_service.py
  - create_message()
  - list_messages() # с пагинацией before/after
  - get_message()
  ```

- [ ] **3.4** Chat Routes
  ```python
  # app/api/v1/chats.py
  - GET /chats
  - GET /chats/:id
  - POST /chats/:id/read
  - GET /chats/:id/messages
  - POST /chats/:id/messages
  ```

- [ ] **3.5** WebSocket базовая реализация
  ```python
  # app/api/v1/websocket.py
  - WebSocketManager
  - /ws endpoint
  - Broadcast new messages
  ```

- [ ] **3.6** Создание индексов для chats/messages
  ```javascript
  db.chats.createIndex({ "user_id": 1 })
  db.chats.createIndex({ "user_id": 1, "contact_id": 1 })
  db.messages.createIndex({ "chat_id": 1, "timestamp": -1 })
  ```

### Критерии готовности Sprint 3
- [x] Список чатов работает
- [x] Сообщения загружаются с пагинацией
- [x] Отправка сообщения сохраняется в БД
- [x] WebSocket подключение работает

### Тестирование с Frontend
После merge Frontend может интегрировать:
- Chat list
- Chat window
- Message input
- Real-time updates

---

## 🗓️ Sprint 4: WhatsApp Integration (Week 4)
> **Цель:** Интеграция с Evolution API  
> **Branch:** `backend/sprint-4-whatsapp`  
> **Depends on:** Sprint 3

### Задачи

- [ ] **4.1** Evolution API Client
  ```python
  # app/integrations/whatsapp/client.py
  - EvolutionAPIClient
  - get_qr_code()
  - get_status()
  - send_message()
  - send_media()
  - disconnect()
  ```

- [ ] **4.2** Webhook Handler
  ```python
  # app/integrations/whatsapp/webhook.py
  - process_message_upsert()
  - process_connection_update()
  - process_message_ack()
  ```

- [ ] **4.3** WhatsApp Routes
  ```python
  # app/api/v1/whatsapp.py
  - GET /whatsapp/qr
  - GET /whatsapp/status
  - POST /whatsapp/disconnect
  - POST /whatsapp/webhook (public)
  ```

- [ ] **4.4** Message Sync Worker
  ```python
  # app/workers/sync_worker.py
  - sync_whatsapp_messages()
  - import_contacts_from_whatsapp()
  ```

  **Примечание (dev):** в текущей реализации исторические сообщения импортируются через API endpoint
  `POST /api/v1/whatsapp/import-history` (см. `app/services/whatsapp_history_service.py`).

- [ ] **4.5** Contact Import
  ```python
  # POST /contacts/import/whatsapp
  - Импорт контактов из WhatsApp
  ```

### Критерии готовности Sprint 4
- [x] QR код генерируется
- [x] Статус подключения отображается
- [x] Входящие сообщения приходят через webhook
- [x] Исходящие сообщения отправляются в WhatsApp

### Тестирование с Frontend
После merge Frontend может интегрировать:
- QR Scanner страница
- Connection status
- Реальные сообщения в чатах

---

## 🗓️ Sprint 5: Events & Calendar (Week 5)
> **Цель:** События и интеграция с Google Calendar  
> **Branch:** `backend/sprint-5-events`  
> **Depends on:** Sprint 2

### Задачи

- [ ] **5.1** Pydantic модели
  ```python
  # app/models/event.py
  - EventCreate, EventUpdate, EventResponse
  - EventType (birthday, meeting, reminder, custom)
  - Recurrence, Reminder
  ```

- [ ] **5.2** Event Service
  ```python
  # app/services/event_service.py
  - create_event()
  - list_events()
  - get_upcoming_events()
  - get_birthdays()
  - update_event()
  - delete_event()
  ```

- [ ] **5.3** Event Routes
  ```python
  # app/api/v1/events.py
  - GET /events
  - POST /events
  - GET /events/:id
  - PUT /events/:id
  - DELETE /events/:id
  - GET /events/upcoming
  - GET /events/birthdays
  ```

- [ ] **5.4** Google Calendar Integration (optional)
  ```python
  # app/integrations/google_calendar/client.py
  - GoogleCalendarClient
  - sync_event()
  - create_event()
  - delete_event()
  ```

- [ ] **5.5** Birthday Auto-Creation
  ```python
  # При создании контакта с birthday → автосоздание yearly event
  ```

### Критерии готовности Sprint 5
- [x] CRUD событий работает
- [x] Фильтрация по дате
- [x] Upcoming events возвращает правильно
- [x] Birthdays синхронизируются с контактами

### Тестирование с Frontend
После merge Frontend может интегрировать:
- Calendar page
- Event form
- Upcoming events widget

---

## 🗓️ Sprint 6: Tasks (Boss Mode) (Week 6)
> **Цель:** Система задач  
> **Branch:** `backend/sprint-6-tasks`  
> **Depends on:** Sprint 2

### Задачи

- [ ] **6.1** Pydantic модели
  ```python
  # app/models/task.py
  - TaskCreate, TaskUpdate, TaskResponse
  - TaskStatus, TaskPriority
  - WorkLog
  ```

- [ ] **6.2** Employee модель
  ```python
  # app/models/employee.py
  - EmployeeCreate, EmployeeResponse
  ```

- [ ] **6.3** Task Service
  ```python
  # app/services/task_service.py
  - create_task()
  - list_tasks()
  - update_task()
  - update_status()
  - add_work_log()
  - get_overdue_tasks()
  - get_tasks_by_assignee()
  ```

- [ ] **6.4** Task Routes
  ```python
  # app/api/v1/tasks.py
  - GET /tasks
  - POST /tasks
  - GET /tasks/:id
  - PUT /tasks/:id
  - DELETE /tasks/:id
  - POST /tasks/:id/status
  - POST /tasks/:id/log
  - GET /tasks/employee/:id
  - GET /tasks/overdue
  ```

- [ ] **6.5** Task Notification (via WhatsApp)
  ```python
  # При создании задачи → отправка уведомления исполнителю
  ```

### Критерии готовности Sprint 6
- [x] CRUD задач работает
- [x] Статусы меняются
- [x] Work logs добавляются
- [x] Уведомления отправляются

### Тестирование с Frontend
После merge Frontend может интегрировать:
- Task Kanban board
- Task form
- Task detail

---

## 🗓️ Sprint 7: AI Module (Week 7-8)
> **Цель:** AI функционал  
> **Branch:** `backend/sprint-7-ai`  
> **Depends on:** Sprint 3

### Задачи

- [ ] **7.1** OpenAI Client
  ```python
  # app/integrations/openai/client.py
  - OpenAIClient
  - chat_completion()
  - analyze_text()
  - generate_embedding()
  ```

- [ ] **7.2** Message Analyzer
  ```python
  # app/ai/analyzer.py
  - analyze_message() → sentiment, intent, entities
  ```

- [ ] **7.3** Style Learner
  ```python
  # app/ai/style_learner.py
  - learn_style() → analyze last 200 messages
  - get_style_profile()
  ```

- [ ] **7.4** Auto Reply Generator
  ```python
  # app/ai/auto_reply.py
  - generate_reply()
  - apply_style()
  ```

- [ ] **7.5** SOS Detector
  ```python
  # app/ai/sos_detector.py
  - check_sos_triggers()
  - TRIGGER_WORDS list
  ```

- [ ] **7.6** Fraud Detector
  ```python
  # app/ai/fraud_detector.py
  - check_fraud_patterns()
  ```

- [ ] **7.7** Gift Generator
  ```python
  # app/ai/gift_generator.py
  - suggest_gifts()
  ```

- [ ] **7.8** AI Routes
  ```python
  # app/api/v1/ai.py
  - POST /ai/chat
  - POST /ai/generate-reply
  - POST /ai/analyze-contact
  - POST /ai/suggest-gifts
  - POST /ai/find-contacts
  - POST /ai/voice-to-text
  - GET /ai/digest
  - POST /ai/plan-event
  ```

### Критерии готовности Sprint 7
- [x] AI chat работает
- [x] Reply suggestions генерируются
- [x] SOS детектор работает
- [x] Gift suggestions работают

### Тестирование с Frontend
После merge Frontend может интегрировать:
- AI Chat page
- Reply suggestions в чате
- Gift suggestions

---

## 🗓️ Sprint 8: Business Module (Week 9)
> **Цель:** Бизнес модуль  
> **Branch:** `backend/sprint-8-business`  
> **Depends on:** Sprint 2

### Задачи

- [ ] **8.1** Pydantic модели
  ```python
  # app/models/business.py
  - BusinessCreate, BusinessUpdate, BusinessResponse
  - ProductCreate, ProductResponse
  - OrderCreate, OrderResponse
  ```

- [ ] **8.2** Business Service
  ```python
  # app/services/business_service.py
  - get_business()
  - update_business()
  - list_products()
  - create_product()
  - update_product()
  - delete_product()
  - list_orders()
  - create_order()
  - update_order()
  ```

- [ ] **8.3** Business Routes
  ```python
  # app/api/v1/business.py
  - GET /business
  - PUT /business
  - GET /business/products
  - POST /business/products
  - PUT /business/products/:id
  - DELETE /business/products/:id
  - GET /business/orders
  - POST /business/orders
  - PUT /business/orders/:id
  ```

- [ ] **8.4** AI Auto-Reply для Business
  ```python
  # Специальная логика авто-ответа для бизнес-запросов
  ```

### Критерии готовности Sprint 8
- [x] Бизнес профиль работает
- [x] CRUD продуктов работает
- [x] CRUD заказов работает

---

## 🗓️ Sprint 9: Workers & Background Tasks (Week 10)
> **Цель:** Фоновые задачи  
> **Branch:** `backend/sprint-9-workers`  
> **Depends on:** Sprint 5, 6, 7

### Задачи

- [ ] **9.1** Task Scheduler Setup
  ```python
  # app/workers/scheduler.py
  - APScheduler setup
  - Job registration
  ```

- [ ] **9.2** Reminder Worker
  ```python
  # app/workers/reminder_worker.py
  - check_upcoming_events()
  - send_reminders()
  ```

- [ ] **9.3** Warmth Worker
  ```python
  # app/workers/warmth_worker.py
  - calculate_warmth_scores()
  - detect_cold_contacts()
  - send_warmth_alerts()
  ```

- [ ] **9.4** Digest Worker
  ```python
  # app/workers/digest_worker.py
  - generate_daily_digest()
  - save_digest()
  - send_notification()
  ```

- [ ] **9.5** Zvonok Integration (SOS Calls)
  ```python
  # app/integrations/zvonok/client.py
  - ZvonokClient
  - make_sos_call()
  ```

### Критерии готовности Sprint 9
- [x] Reminders отправляются вовремя
- [x] Warmth score обновляется
- [x] Daily digest генерируется
- [x] SOS звонки работают

---

## 🗓️ Sprint 10: Settings & Polish (Week 11)
> **Цель:** Настройки и финальная полировка  
> **Branch:** `backend/sprint-10-settings`

### Задачи

- [ ] **10.1** Settings Routes
  ```python
  # app/api/v1/settings.py
  - GET /settings
  - PUT /settings
  - GET /settings/features
  - PUT /settings/features
  - PUT /settings/sos
  - PUT /settings/dead-man-switch
  ```

- [ ] **10.2** Rate Limiting
  ```python
  # app/utils/rate_limit.py
  - Implement rate limiting with Redis
  ```

- [ ] **10.3** Error Handling
  ```python
  # Унифицированные error responses
  ```

- [ ] **10.4** Logging
  ```python
  # Proper logging setup
  ```

- [ ] **10.5** Tests
  ```python
  # tests/
  - test_auth.py
  - test_contacts.py
  - test_chats.py
  - test_ai.py
  ```

### Критерии готовности Sprint 10
- [x] Все настройки работают
- [x] Rate limiting работает
- [x] Ошибки обрабатываются корректно
- [x] Основные тесты проходят

---

## 📊 Summary

| Sprint | Weeks | Key Deliverables |
|--------|-------|------------------|
| 1 | Week 1 | Auth, Project Structure |
| 2 | Week 2 | Contacts CRUD |
| 3 | Week 3 | Chats, Messages, WebSocket |
| 4 | Week 4 | WhatsApp Integration |
| 5 | Week 5 | Events, Calendar |
| 6 | Week 6 | Tasks (Boss Mode) |
| 7 | Week 7-8 | AI Module |
| 8 | Week 9 | Business Module |
| 9 | Week 10 | Workers, Background Tasks |
| 10 | Week 11 | Settings, Polish, Tests |

---

## 🔄 Git Commands Reference

```bash
# Начало спринта
git checkout develop
git pull origin develop
git checkout -b backend/sprint-1-foundation

# Ежедневный коммит
git add .
git commit -m "feat: add auth service"
git push origin backend/sprint-1-foundation

# Завершение спринта
git push origin backend/sprint-1-foundation
# Создать PR в develop через GitHub/GitLab

# После code review и тестирования
# Merge через UI

# Синхронизация для следующего спринта
git checkout develop
git pull origin develop
git checkout -b backend/sprint-2-contacts
```

---

## 📝 Notes

- Всегда добавлять type hints
- Использовать Pydantic для валидации
- Логировать важные операции
- Не забывать про индексы MongoDB
- Всегда фильтровать по user_id для изоляции данных
