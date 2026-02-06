# FamAI - Personal CRM with AI Assistant

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DOCKER COMPOSE NETWORK                              │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│  ┌──────────────┐    ┌──────────────────────────────────────────────────────┐   │
│  │              │    │                    CADDY                              │   │
│  │   CLIENT     │◄──►│              (Reverse Proxy)                         │   │
│  │   (PWA)      │    │         :80 :443 (SSL Auto)                          │   │
│  │              │    └──────────────┬───────────────────┬───────────────────┘   │
│  └──────────────┘                   │                   │                       │
│                                     ▼                   ▼                       │
│                    ┌────────────────────────┐  ┌────────────────────────┐       │
│                    │      FRONTEND          │  │       BACKEND          │       │
│                    │      Next.js 16        │  │       FastAPI          │       │
│                    │      :3000             │  │       :8000            │       │
│                    └───────────┬────────────┘  └───────────┬────────────┘       │
│                                │                           │                     │
│                                └───────────┬───────────────┘                     │
│                                            ▼                                     │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                           MONGODB                                        │    │
│  │                           :27017                                         │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                        EVOLUTION API v2                                  │    │
│  │                    (WhatsApp Integration)                                │    │
│  │                           :8080                                          │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                  │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │                           REDIS                                          │    │
│  │                    (Cache + Queue)                                       │    │
│  │                           :6379                                          │    │
│  └─────────────────────────────────────────────────────────────────────────┘    │
│                                                                                  │
└─────────────────────────────────────────────────────────────────────────────────┘

                    EXTERNAL SERVICES
┌─────────────────────────────────────────────────────────────────────────────────┐
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐               │
│  │   Zvonok API     │  │   OpenAI API     │  │  Google Calendar │               │
│  │   (Voice Calls)  │  │   (AI/LLM)       │  │       API        │               │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘               │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
famai/
├── docker-compose.yml
├── .env.example
├── Caddyfile
│
├── backend/                          # FastAPI Backend
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── main.py                       # Entry point
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py                 # Settings/ENV
│   │   │
│   │   ├── api/                      # API Routes
│   │   │   ├── __init__.py
│   │   │   ├── deps.py               # Dependencies
│   │   │   └── v1/
│   │   │       ├── __init__.py
│   │   │       ├── router.py         # Main router
│   │   │       ├── auth.py           # Auth endpoints
│   │   │       ├── contacts.py       # Contacts CRUD
│   │   │       ├── chats.py          # Chats endpoints
│   │   │       ├── messages.py       # Messages endpoints
│   │   │       ├── events.py         # Calendar events
│   │   │       ├── tasks.py          # Task management
│   │   │       ├── business.py       # Business module
│   │   │       ├── ai.py             # AI endpoints
│   │   │       ├── settings.py       # User settings
│   │   │       └── webhooks.py       # Webhook handlers
│   │   │
│   │   ├── models/                   # Pydantic Models
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── contact.py
│   │   │   ├── chat.py
│   │   │   ├── message.py
│   │   │   ├── event.py
│   │   │   ├── task.py
│   │   │   ├── business.py
│   │   │   └── common.py
│   │   │
│   │   ├── schemas/                  # MongoDB Schemas
│   │   │   ├── __init__.py
│   │   │   ├── indexes.py            # DB Indexes
│   │   │   └── validators.py
│   │   │
│   │   ├── services/                 # Business Logic
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── contact_service.py
│   │   │   ├── chat_service.py
│   │   │   ├── message_service.py
│   │   │   ├── event_service.py
│   │   │   ├── task_service.py
│   │   │   ├── business_service.py
│   │   │   └── notification_service.py
│   │   │
│   │   ├── integrations/             # External APIs
│   │   │   ├── __init__.py
│   │   │   ├── whatsapp/
│   │   │   │   ├── __init__.py
│   │   │   │   ├── client.py         # Evolution API client
│   │   │   │   ├── webhook.py        # Webhook processor
│   │   │   │   └── models.py
│   │   │   ├── zvonok/
│   │   │   │   ├── __init__.py
│   │   │   │   └── client.py         # Zvonok API client
│   │   │   ├── google_calendar/
│   │   │   │   ├── __init__.py
│   │   │   │   └── client.py
│   │   │   └── openai/
│   │   │       ├── __init__.py
│   │   │       └── client.py
│   │   │
│   │   ├── ai/                       # AI Module
│   │   │   ├── __init__.py
│   │   │   ├── analyzer.py           # Message analyzer
│   │   │   ├── style_learner.py      # Style learning
│   │   │   ├── auto_reply.py         # Auto-reply logic
│   │   │   ├── sos_detector.py       # SOS detection
│   │   │   ├── fraud_detector.py     # Fraud detection
│   │   │   ├── gift_generator.py     # Gift suggestions
│   │   │   ├── contact_finder.py     # Contact finder
│   │   │   ├── voice_processor.py    # Voice-to-text
│   │   │   └── digest_generator.py   # Daily digest
│   │   │
│   │   ├── db/                       # Database
│   │   │   ├── __init__.py
│   │   │   ├── mongodb.py            # MongoDB connection
│   │   │   └── redis.py              # Redis connection
│   │   │
│   │   ├── workers/                  # Background Tasks
│   │   │   ├── __init__.py
│   │   │   ├── scheduler.py          # Task scheduler
│   │   │   ├── reminder_worker.py    # Reminders
│   │   │   ├── digest_worker.py      # Daily digest
│   │   │   ├── warmth_worker.py      # Contact warmth
│   │   │   └── sync_worker.py        # WhatsApp sync
│   │   │
│   │   └── utils/                    # Utilities
│   │       ├── __init__.py
│   │       ├── pagination.py
│   │       ├── security.py
│   │       └── helpers.py
│   │
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py
│       └── ...
│
├── frontend/                         # Next.js Frontend
│   ├── Dockerfile
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   │
│   ├── public/
│   │   ├── manifest.json             # PWA Manifest
│   │   ├── sw.js                     # Service Worker
│   │   ├── icons/                    # PWA Icons
│   │   └── ...
│   │
│   ├── src/
│   │   ├── app/                      # App Router
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── globals.css
│   │   │   │
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   │
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx          # Dashboard home
│   │   │   │   │
│   │   │   │   ├── contacts/
│   │   │   │   │   ├── page.tsx      # Contact list
│   │   │   │   │   └── [id]/page.tsx # Contact detail
│   │   │   │   │
│   │   │   │   ├── chats/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   │
│   │   │   │   ├── calendar/
│   │   │   │   │   └── page.tsx
│   │   │   │   │
│   │   │   │   ├── tasks/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/page.tsx
│   │   │   │   │
│   │   │   │   ├── business/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── products/page.tsx
│   │   │   │   │   └── orders/page.tsx
│   │   │   │   │
│   │   │   │   ├── ai-chat/
│   │   │   │   │   └── page.tsx
│   │   │   │   │
│   │   │   │   └── settings/
│   │   │   │       ├── page.tsx
│   │   │   │       ├── whatsapp/page.tsx
│   │   │   │       ├── features/page.tsx
│   │   │   │       └── sos/page.tsx
│   │   │   │
│   │   │   └── api/                  # API Routes
│   │   │       └── ...
│   │   │
│   │   ├── components/
│   │   │   ├── ui/                   # shadcn components
│   │   │   │
│   │   │   ├── layout/
│   │   │   │   ├── sidebar.tsx
│   │   │   │   ├── header.tsx
│   │   │   │   ├── mobile-nav.tsx
│   │   │   │   └── theme-toggle.tsx
│   │   │   │
│   │   │   ├── contacts/
│   │   │   │   ├── contact-card.tsx
│   │   │   │   ├── contact-list.tsx
│   │   │   │   ├── contact-form.tsx
│   │   │   │   ├── warmth-indicator.tsx
│   │   │   │   └── contact-filters.tsx
│   │   │   │
│   │   │   ├── chats/
│   │   │   │   ├── chat-list.tsx
│   │   │   │   ├── chat-window.tsx
│   │   │   │   ├── message-bubble.tsx
│   │   │   │   ├── message-input.tsx
│   │   │   │   └── voice-message.tsx
│   │   │   │
│   │   │   ├── calendar/
│   │   │   │   ├── event-calendar.tsx
│   │   │   │   ├── event-card.tsx
│   │   │   │   └── event-form.tsx
│   │   │   │
│   │   │   ├── tasks/
│   │   │   │   ├── task-card.tsx
│   │   │   │   ├── task-list.tsx
│   │   │   │   ├── task-form.tsx
│   │   │   │   └── kanban-board.tsx
│   │   │   │
│   │   │   ├── business/
│   │   │   │   ├── product-card.tsx
│   │   │   │   ├── product-form.tsx
│   │   │   │   └── order-list.tsx
│   │   │   │
│   │   │   ├── ai/
│   │   │   │   ├── ai-chat.tsx
│   │   │   │   ├── ai-suggestion.tsx
│   │   │   │   └── daily-digest.tsx
│   │   │   │
│   │   │   ├── whatsapp/
│   │   │   │   ├── qr-scanner.tsx
│   │   │   │   └── connection-status.tsx
│   │   │   │
│   │   │   └── common/
│   │   │       ├── data-table.tsx
│   │   │       ├── search-input.tsx
│   │   │       ├── date-picker.tsx
│   │   │       ├── file-upload.tsx
│   │   │       └── confirm-dialog.tsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── use-contacts.ts
│   │   │   ├── use-chats.ts
│   │   │   ├── use-messages.ts
│   │   │   ├── use-events.ts
│   │   │   ├── use-tasks.ts
│   │   │   ├── use-websocket.ts
│   │   │   ├── use-media-query.ts
│   │   │   └── use-pwa-install.ts
│   │   │
│   │   ├── lib/
│   │   │   ├── api.ts                # API client
│   │   │   ├── utils.ts
│   │   │   ├── validations.ts
│   │   │   └── constants.ts
│   │   │
│   │   ├── stores/                   # Zustand stores
│   │   │   ├── auth-store.ts
│   │   │   ├── contact-store.ts
│   │   │   ├── chat-store.ts
│   │   │   ├── ui-store.ts
│   │   │   └── feature-store.ts
│   │   │
│   │   └── types/
│   │       ├── index.ts
│   │       ├── contact.ts
│   │       ├── chat.ts
│   │       ├── message.ts
│   │       ├── event.ts
│   │       ├── task.ts
│   │       └── api.ts
│   │
│   └── ...
│
└── docs/
    ├── ARCHITECTURE.md
    ├── API.md
    └── DEPLOYMENT.md
```

---

## 🗄️ MongoDB Collections & Schemas

### Collection: `users`

```json
{
  "_id": "ObjectId",
  "email": "user@example.com",
  "password_hash": "bcrypt_hash",
  "name": "Иван Иванов",
  "phone": "+77771234567",
  "avatar_url": "/uploads/avatars/user.jpg",
  "whatsapp_connected": true,
  "whatsapp_instance_id": "instance_123",
  "timezone": "Asia/Almaty",
  "settings": {
    "language": "ru",
    "theme": "dark",
    "notifications": {
      "push": true,
      "email": true,
      "sos_call": true
    },
    "auto_reply_global": true,
    "digest_time": "20:00"
  },
  "features": {
    "contacts": true,
    "chats": true,
    "calendar": true,
    "tasks": true,
    "business": false,
    "ai_assistant": true,
    "sos": true,
    "dead_man_switch": false
  },
  "sos_contacts": ["contact_id_1", "contact_id_2"],
  "sos_code_word": "Красный код",
  "dead_man_switch": {
    "enabled": false,
    "days_inactive": 30,
    "contacts": ["contact_id"],
    "message": "Если вы это читаете..."
  },
  "created_at": "2026-01-13T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Collection: `contacts`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "whatsapp_id": "77771234567@s.whatsapp.net",
  "phone": "+77771234567",
  "name": "Александр Петров",
  "avatar_url": "/uploads/contacts/alex.jpg",
  "tags": ["друг", "одногруппник", "IT"],
  "relationship_type": "friend",
  "closeness": "close",
  "birthday": {
    "day": 15,
    "month": 3,
    "year": 1995
  },
  "interests": ["рыбалка", "футбол", "программирование"],
  "social_status": "working",
  "occupation": "Developer at Google",
  "location": {
    "city": "Алматы",
    "district": "Бостандык"
  },
  "family_status": {
    "married": true,
    "has_children": true,
    "children_count": 2
  },
  "health_notes": "Аллергия на орехи",
  "communication_style": "warm",
  "taboo_topics": ["политика", "религия"],
  "warmth": {
    "score": 85,
    "status": "green",
    "last_interaction": "2026-01-12T15:30:00Z"
  },
  "debts": [
    {
      "id": "debt_1",
      "type": "owes_me",
      "amount": 5000,
      "currency": "KZT",
      "description": "За обед",
      "date": "2026-01-10T12:00:00Z"
    }
  ],
  "auto_reply": {
    "enabled": true,
    "mode": "prompter"
  },
  "is_fraud": false,
  "fraud_suspicion": false,
  "is_paused": false,
  "pause_until": null,
  "ai_learned_style": {
    "avg_message_length": 45,
    "emoji_frequency": 0.3,
    "typical_greetings": ["Привет!", "Салем"],
    "tone": "friendly"
  },
  "created_at": "2026-01-01T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Collection: `chats`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "contact_id": "ObjectId",
  "whatsapp_chat_id": "77771234567@s.whatsapp.net",
  "type": "individual",
  "name": "Александр Петров",
  "last_message": {
    "content": "Привет! Как дела?",
    "timestamp": "2026-01-13T14:30:00Z",
    "is_from_me": false
  },
  "unread_count": 2,
  "is_pinned": true,
  "is_muted": false,
  "ai_summary": "Обсуждали встречу в субботу, Саша спрашивал про работу",
  "created_at": "2026-01-01T10:00:00Z",
  "updated_at": "2026-01-13T14:30:00Z"
}
```

### Collection: `messages`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "chat_id": "ObjectId",
  "contact_id": "ObjectId",
  "whatsapp_message_id": "ABCD1234567890",
  "content": "Привет! Как дела?",
  "type": "text",
  "media": {
    "type": "voice",
    "url": "/uploads/voice/msg_123.ogg",
    "duration": 45,
    "transcription": "Привет, хотел спросить насчет встречи..."
  },
  "is_from_me": false,
  "is_read": true,
  "is_ai_generated": false,
  "ai_analysis": {
    "sentiment": "positive",
    "intent": "greeting",
    "sos_detected": false,
    "extracted_data": {
      "mentions_debt": false,
      "mentions_event": true,
      "event_date": "2026-01-15"
    }
  },
  "reply_to": null,
  "timestamp": "2026-01-13T14:30:00Z",
  "created_at": "2026-01-13T14:30:00Z"
}
```

### Collection: `events`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "contact_id": "ObjectId",
  "type": "birthday",
  "title": "День рождения Александра",
  "description": "Не забыть купить подарок",
  "date": "2026-03-15T00:00:00Z",
  "time": null,
  "is_recurring": true,
  "recurrence": {
    "frequency": "yearly",
    "interval": 1
  },
  "reminders": [
    { "days_before": 7, "sent": false },
    { "days_before": 1, "sent": false },
    { "days_before": 0, "sent": false }
  ],
  "gift_suggestions": [
    {
      "name": "Удочка премиум",
      "price_range": "15000-25000 KZT",
      "reason": "Любит рыбалку",
      "link": "https://market.example.com/rod"
    }
  ],
  "google_calendar_id": "event_abc123",
  "created_at": "2026-01-01T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Collection: `tasks`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "assignee_id": "ObjectId",
  "creator_id": "ObjectId",
  "title": "Подготовить отчет по продажам",
  "description": "Отчет в формате PDF за январь",
  "status": "in_progress",
  "priority": "high",
  "deadline": "2026-01-14T13:00:00Z",
  "result_format": "PDF",
  "source": {
    "type": "voice",
    "original_text": "Пусть Арман завтра до обеда подготовит отчет..."
  },
  "work_logs": [
    {
      "id": "log_1",
      "content": "Начал сбор данных",
      "duration_minutes": 30,
      "timestamp": "2026-01-13T10:00:00Z"
    }
  ],
  "notifications": {
    "accepted": true,
    "accepted_at": "2026-01-13T09:30:00Z",
    "reminder_sent": false
  },
  "created_at": "2026-01-13T09:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Collection: `business`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "name": "Салон красоты 'Анна'",
  "description": "Услуги красоты и ухода",
  "category": "beauty",
  "contact_info": {
    "phone": "+77771234567",
    "address": "ул. Абая 150, Алматы",
    "working_hours": {
      "mon": { "open": "09:00", "close": "20:00" },
      "tue": { "open": "09:00", "close": "20:00" },
      "wed": { "open": "09:00", "close": "20:00" },
      "thu": { "open": "09:00", "close": "20:00" },
      "fri": { "open": "09:00", "close": "20:00" },
      "sat": { "open": "10:00", "close": "18:00" },
      "sun": null
    }
  },
  "products": [
    {
      "id": "prod_1",
      "name": "Маникюр классический",
      "description": "Классический маникюр с покрытием",
      "price": 5000,
      "currency": "KZT",
      "duration_minutes": 60,
      "is_active": true
    }
  ],
  "ai_instructions": "Отвечай вежливо, предлагай записаться на свободное время",
  "created_at": "2026-01-01T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Collection: `orders`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "business_id": "ObjectId",
  "contact_id": "ObjectId",
  "product_id": "prod_1",
  "product_name": "Маникюр классический",
  "price": 5000,
  "currency": "KZT",
  "status": "confirmed",
  "scheduled_at": "2026-01-15T14:00:00Z",
  "notes": "Клиент просил мастера Анну",
  "google_calendar_id": "event_xyz789",
  "created_at": "2026-01-13T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

### Collection: `digests`

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "date": "2026-01-13",
  "summary": {
    "total_conversations": 5,
    "new_messages": 23,
    "contacts_interacted": ["contact_1", "contact_2"],
    "highlights": [
      "Договорились о встрече с Андреем в субботу",
      "Мама напомнила про запись к врачу завтра",
      "Арман сдал отчет"
    ],
    "upcoming_events": [
      {
        "date": "2026-01-14",
        "title": "Запись к врачу (мама)"
      }
    ],
    "action_items": [
      "Напомнить Саше про долг 5000",
      "Написать Кате - давно не общались"
    ]
  },
  "sent_at": "2026-01-13T20:00:00Z",
  "created_at": "2026-01-13T20:00:00Z"
}
```

### Collection: `employees` (для Boss mode)

```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId",
  "contact_id": "ObjectId",
  "role": "developer",
  "permissions": ["view_tasks", "complete_tasks"],
  "department": "IT",
  "is_active": true,
  "performance": {
    "tasks_completed": 45,
    "tasks_overdue": 2,
    "avg_completion_time_hours": 4.5
  },
  "mood_analysis": {
    "current": "normal",
    "trend": "stable",
    "last_check": "2026-01-13T18:00:00Z"
  },
  "created_at": "2026-01-01T10:00:00Z",
  "updated_at": "2026-01-13T10:00:00Z"
}
```

---

## 📊 Database Indexes

```javascript
// users
db.users.createIndex({ "email": 1 }, { unique: true })
db.users.createIndex({ "phone": 1 }, { unique: true })

// contacts
db.contacts.createIndex({ "user_id": 1 })
db.contacts.createIndex({ "user_id": 1, "phone": 1 })
db.contacts.createIndex({ "user_id": 1, "whatsapp_id": 1 })
db.contacts.createIndex({ "user_id": 1, "tags": 1 })
db.contacts.createIndex({ "user_id": 1, "warmth.status": 1 })
db.contacts.createIndex({ "user_id": 1, "birthday.month": 1, "birthday.day": 1 })
db.contacts.createIndex({ "name": "text", "interests": "text" })

// chats
db.chats.createIndex({ "user_id": 1 })
db.chats.createIndex({ "user_id": 1, "contact_id": 1 })
db.chats.createIndex({ "user_id": 1, "last_message.timestamp": -1 })
db.chats.createIndex({ "whatsapp_chat_id": 1 })

// messages
db.messages.createIndex({ "user_id": 1, "chat_id": 1 })
db.messages.createIndex({ "chat_id": 1, "timestamp": -1 })
db.messages.createIndex({ "user_id": 1, "contact_id": 1, "timestamp": -1 })
db.messages.createIndex({ "whatsapp_message_id": 1 })
db.messages.createIndex({ "content": "text" })

// events
db.events.createIndex({ "user_id": 1 })
db.events.createIndex({ "user_id": 1, "date": 1 })
db.events.createIndex({ "user_id": 1, "contact_id": 1 })
db.events.createIndex({ "user_id": 1, "type": 1 })

// tasks
db.tasks.createIndex({ "user_id": 1 })
db.tasks.createIndex({ "assignee_id": 1, "status": 1 })
db.tasks.createIndex({ "user_id": 1, "deadline": 1 })
db.tasks.createIndex({ "user_id": 1, "status": 1 })

// orders
db.orders.createIndex({ "user_id": 1, "business_id": 1 })
db.orders.createIndex({ "contact_id": 1 })
db.orders.createIndex({ "scheduled_at": 1 })
```

---

## 🔌 API Endpoints

### Auth

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
GET    /api/v1/auth/me
```

### Contacts

```
GET    /api/v1/contacts                    # List (paginated)
POST   /api/v1/contacts                    # Create
GET    /api/v1/contacts/:id                # Get one
PUT    /api/v1/contacts/:id                # Update
DELETE /api/v1/contacts/:id                # Delete
GET    /api/v1/contacts/:id/messages       # Get messages (paginated)
POST   /api/v1/contacts/:id/pause          # Pause communication
POST   /api/v1/contacts/:id/resume         # Resume communication
GET    /api/v1/contacts/warmth/cold        # Get cold contacts
POST   /api/v1/contacts/import/whatsapp    # Import from WhatsApp
```

### Chats

```
GET    /api/v1/chats                       # List (paginated)
GET    /api/v1/chats/:id                   # Get chat with messages
POST   /api/v1/chats/:id/messages          # Send message
POST   /api/v1/chats/:id/read              # Mark as read
GET    /api/v1/chats/:id/messages          # Get messages (paginated)
```

### Events

```
GET    /api/v1/events                      # List (with date range)
POST   /api/v1/events                      # Create
GET    /api/v1/events/:id                  # Get one
PUT    /api/v1/events/:id                  # Update
DELETE /api/v1/events/:id                  # Delete
GET    /api/v1/events/upcoming             # Upcoming events
GET    /api/v1/events/birthdays            # Upcoming birthdays
```

### Tasks

```
GET    /api/v1/tasks                       # List (paginated)
POST   /api/v1/tasks                       # Create
GET    /api/v1/tasks/:id                   # Get one
PUT    /api/v1/tasks/:id                   # Update
DELETE /api/v1/tasks/:id                   # Delete
POST   /api/v1/tasks/:id/status            # Update status
POST   /api/v1/tasks/:id/log               # Add work log
GET    /api/v1/tasks/employee/:id          # Tasks by employee
GET    /api/v1/tasks/overdue               # Overdue tasks
```

### Business

```
GET    /api/v1/business                    # Get business info
PUT    /api/v1/business                    # Update business
GET    /api/v1/business/products           # List products
POST   /api/v1/business/products           # Add product
PUT    /api/v1/business/products/:id       # Update product
DELETE /api/v1/business/products/:id       # Delete product
GET    /api/v1/business/orders             # List orders
POST   /api/v1/business/orders             # Create order
PUT    /api/v1/business/orders/:id         # Update order
```

### AI

```
POST   /api/v1/ai/chat                     # AI chat
POST   /api/v1/ai/generate-reply           # Generate reply
POST   /api/v1/ai/analyze-contact          # Analyze contact
POST   /api/v1/ai/suggest-gifts            # Gift suggestions
POST   /api/v1/ai/find-contacts            # Find contacts by query
POST   /api/v1/ai/voice-to-text            # Transcribe voice
GET    /api/v1/ai/digest                   # Get daily digest
POST   /api/v1/ai/plan-event               # Plan event with AI
```

### WhatsApp

```
GET    /api/v1/whatsapp/qr                 # Get QR code
GET    /api/v1/whatsapp/status             # Connection status
POST   /api/v1/whatsapp/disconnect         # Disconnect
POST   /api/v1/whatsapp/webhook            # Webhook handler
```

### Settings

```
GET    /api/v1/settings                    # Get settings
PUT    /api/v1/settings                    # Update settings
GET    /api/v1/settings/features           # Get features
PUT    /api/v1/settings/features           # Toggle features
PUT    /api/v1/settings/sos                # Update SOS settings
PUT    /api/v1/settings/dead-man-switch    # Update DMS settings
```

---

## 📡 WebSocket Events

```typescript
// Client -> Server
{
  "type": "subscribe",
  "channels": ["chats", "notifications", "tasks"]
}

// Server -> Client
{
  "type": "new_message",
  "data": {
    "chat_id": "...",
    "message": { ... }
  }
}

{
  "type": "sos_alert",
  "data": {
    "contact_id": "...",
    "message": "...",
    "timestamp": "..."
  }
}

{
  "type": "task_update",
  "data": {
    "task_id": "...",
    "status": "completed"
  }
}

{
  "type": "warmth_alert",
  "data": {
    "contact_id": "...",
    "name": "Саша",
    "days_inactive": 30,
    "suggestion": "Спроси как прошел отпуск"
  }
}
```

---

## 🐳 Docker Compose

```yaml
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
      - famai_network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      - NEXT_PUBLIC_API_URL=https://api.famai.example.com
      - NEXT_PUBLIC_WS_URL=wss://api.famai.example.com/api/v1/ws
    depends_on:
      - backend
    networks:
      - famai_network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: unless-stopped
    environment:
      - MONGODB_URL=mongodb://mongodb:27017/famai
      - REDIS_URL=redis://redis:6379
      - EVOLUTION_API_URL=http://evolution:8080
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - ZVONOK_API_KEY=${ZVONOK_API_KEY}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mongodb
      - redis
      - evolution
    networks:
      - famai_network

  mongodb:
    image: mongo:7
    restart: unless-stopped
    volumes:
      - mongodb_data:/data/db
    networks:
      - famai_network

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    volumes:
      - redis_data:/data
    networks:
      - famai_network

  evolution:
    image: atendai/evolution-api:v2.1.1
    restart: unless-stopped
    environment:
      - SERVER_URL=https://wa.famai.example.com
      - AUTHENTICATION_API_KEY=${EVOLUTION_API_KEY}
      - DATABASE_ENABLED=true
      - DATABASE_CONNECTION_URI=mongodb://mongodb:27017/evolution
    depends_on:
      - mongodb
      - redis
    networks:
      - famai_network

volumes:
  mongodb_data:
  redis_data:
  caddy_data:
  caddy_config:

networks:
  famai_network:
    driver: bridge
```

---

## ⚙️ Caddyfile

```caddyfile
{
    email admin@famai.example.com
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

## 📱 PWA Manifest

```json
{
  "name": "FamAI - Personal CRM",
  "short_name": "FamAI",
  "description": "AI-powered Personal CRM with WhatsApp Integration",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0a",
  "theme_color": "#6366f1",
  "orientation": "portrait-primary",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "maskable any"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable any"
    }
  ],
  "screenshots": [
    {
      "src": "/screenshots/dashboard.png",
      "sizes": "1280x720",
      "type": "image/png",
      "form_factor": "wide"
    },
    {
      "src": "/screenshots/mobile.png",
      "sizes": "390x844",
      "type": "image/png",
      "form_factor": "narrow"
    }
  ],
  "categories": ["productivity", "business", "social"],
  "related_applications": [],
  "prefer_related_applications": false
}
```

---

## 🎨 UI Component Map

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              MAIN LAYOUT                                     │
├────────────────┬────────────────────────────────────────────────────────────┤
│                │                                                             │
│   SIDEBAR      │                    CONTENT AREA                             │
│                │                                                             │
│  ┌──────────┐  │  ┌─────────────────────────────────────────────────────┐   │
│  │ Logo     │  │  │  HEADER                                              │   │
│  ├──────────┤  │  │  ┌─────────────┐  ┌──────┐  ┌──────┐  ┌──────────┐  │   │
│  │ Search   │  │  │  │ Breadcrumb  │  │Search│  │ Bell │  │ Avatar   │  │   │
│  ├──────────┤  │  │  └─────────────┘  └──────┘  └──────┘  └──────────┘  │   │
│  │          │  │  └─────────────────────────────────────────────────────┘   │
│  │ Nav      │  │                                                             │
│  │ Items    │  │  ┌─────────────────────────────────────────────────────┐   │
│  │          │  │  │                                                      │   │
│  │ ○ Dash   │  │  │                    PAGE CONTENT                      │   │
│  │ ○ Cont   │  │  │                                                      │   │
│  │ ○ Chats  │  │  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │   │
│  │ ○ Cal    │  │  │  │   Card     │  │   Card     │  │   Card     │     │   │
│  │ ○ Tasks  │  │  │  │            │  │            │  │            │     │   │
│  │ ○ Biz    │  │  │  └────────────┘  └────────────┘  └────────────┘     │   │
│  │ ○ AI     │  │  │                                                      │   │
│  │          │  │  │  ┌──────────────────────────────────────────────┐   │   │
│  ├──────────┤  │  │  │               DATA TABLE                      │   │   │
│  │ Settings │  │  │  │  with pagination, sorting, filtering          │   │   │
│  └──────────┘  │  │  └──────────────────────────────────────────────┘   │   │
│                │  │                                                      │   │
│                │  └─────────────────────────────────────────────────────┘   │
└────────────────┴────────────────────────────────────────────────────────────┘
```

---

## 📐 Responsive Breakpoints

```typescript
const breakpoints = {
  sm: '640px',   // Mobile landscape
  md: '768px',   // Tablet portrait
  lg: '1024px',  // Tablet landscape / small laptop
  xl: '1280px',  // Desktop
  '2xl': '1536px' // Large desktop
}

// Layout behavior:
// < 768px  : Sidebar hidden, mobile nav (Sheet)
// >= 768px : Sidebar collapsed (icons only)
// >= 1024px: Sidebar expanded
```

---

## 🔄 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           USER ACTION                                        │
│                     (Click, Type, Voice)                                     │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         NEXT.JS FRONTEND                                     │
│  ┌─────────────┐    ┌──────────────┐    ┌────────────────┐                  │
│  │ React Query │───►│ Zustand Store│───►│ UI Components  │                  │
│  │  (fetch)    │    │   (state)    │    │   (render)     │                  │
│  └─────────────┘    └──────────────┘    └────────────────┘                  │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │ HTTP / WebSocket
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FASTAPI BACKEND                                      │
│                                                                              │
│  ┌───────────┐    ┌───────────────┐    ┌────────────────┐                   │
│  │  Routes   │───►│   Services    │───►│  Repositories  │                   │
│  │  (api/)   │    │  (business)   │    │  (db access)   │                   │
│  └───────────┘    └───────┬───────┘    └────────┬───────┘                   │
│                           │                      │                           │
│                           ▼                      ▼                           │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         AI MODULE                                      │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │  │
│  │  │ Analyzer │  │ Replier  │  │ Detector │  │ Learner  │               │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘               │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                       INTEGRATIONS                                     │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐               │  │
│  │  │ WhatsApp │  │  Zvonok  │  │  OpenAI  │  │ G.Calendar│              │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘               │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASES                                          │
│  ┌────────────────────────────┐    ┌────────────────────────────┐           │
│  │         MongoDB            │    │           Redis            │           │
│  │  (persistent storage)      │    │   (cache + pub/sub)        │           │
│  └────────────────────────────┘    └────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Auth Flow

```
┌──────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
│  Client  │      │ Frontend │      │ Backend  │      │ MongoDB  │
└────┬─────┘      └────┬─────┘      └────┬─────┘      └────┬─────┘
     │                 │                 │                 │
     │ Login Form      │                 │                 │
     │────────────────►│                 │                 │
     │                 │                 │                 │
     │                 │ POST /auth/login│                 │
     │                 │────────────────►│                 │
     │                 │                 │                 │
     │                 │                 │ Find User       │
     │                 │                 │────────────────►│
     │                 │                 │                 │
     │                 │                 │◄────────────────│
     │                 │                 │                 │
     │                 │                 │ Verify Password │
     │                 │                 │ Generate JWT    │
     │                 │                 │                 │
     │                 │ { access_token, │                 │
     │                 │   refresh_token}│                 │
     │                 │◄────────────────│                 │
     │                 │                 │                 │
     │ Store in        │                 │                 │
     │ httpOnly cookie │                 │                 │
     │◄────────────────│                 │                 │
     │                 │                 │                 │
     │ Redirect to     │                 │                 │
     │ Dashboard       │                 │                 │
     │◄────────────────│                 │                 │
```

---

## 📨 WhatsApp Message Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   WhatsApp   │     │ Evolution API│     │   Backend    │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       │ Incoming Message   │                    │
       │───────────────────►│                    │
       │                    │                    │
       │                    │ Webhook POST       │
       │                    │───────────────────►│
       │                    │                    │
       │                    │                    │ ┌──────────────────────┐
       │                    │                    │ │ 1. Save to MongoDB   │
       │                    │                    │ │ 2. Check SOS triggers│
       │                    │                    │ │ 3. Check fraud       │
       │                    │                    │ │ 4. AI Analysis       │
       │                    │                    │ │ 5. Auto-reply check  │
       │                    │                    │ └──────────────────────┘
       │                    │                    │
       │                    │                    │ WebSocket to Frontend
       │                    │                    │──────────────────────►
       │                    │                    │
       │                    │ Send Reply (if auto)
       │                    │◄───────────────────│
       │                    │                    │
       │◄───────────────────│                    │
       │                    │                    │
```

---

## 🚨 SOS Detection Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         INCOMING MESSAGE                                     │
│                    "Срочно! Я в больнице!"                                  │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        SOS DETECTOR MODULE                                   │
│                                                                              │
│  Trigger Words: ["срочно", "больница", "полиция", "авария", "беда",         │
│                  "помогите", "скорая", "emergency", "sos"]                   │
│                                                                              │
│  Sentiment Analysis: NEGATIVE + HIGH URGENCY                                 │
└─────────────────────────────────┬───────────────────────────────────────────┘
                                  │
                                  ▼ SOS_DETECTED = true
                                  │
        ┌─────────────────────────┼─────────────────────────┐
        │                         │                         │
        ▼                         ▼                         ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│  PUSH NOTIF   │       │  PHONE CALL   │       │ BLOCK AUTO-   │
│  to Owner     │       │ via Zvonok    │       │ REPLY for     │
│               │       │               │       │ this chat     │
└───────────────┘       └───────────────┘       └───────────────┘
```

---

## 📦 API Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 150,
    "total_pages": 8
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid phone number format",
    "details": {
      "field": "phone",
      "value": "123",
      "constraint": "Must be in E.164 format"
    }
  }
}
```

---

## 🧪 Environment Variables

```env
# App
APP_NAME=FamAI
APP_ENV=production
APP_URL=https://famai.example.com
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRY=3600

# MongoDB
MONGODB_URL=mongodb://mongodb:27017/famai

# Redis
REDIS_URL=redis://redis:6379

# Evolution API (WhatsApp)
EVOLUTION_API_URL=http://evolution:8080
EVOLUTION_API_KEY=your-evolution-api-key

# OpenAI
OPENAI_API_KEY=sk-your-openai-key
OPENAI_MODEL=gpt-4o

# Zvonok
ZVONOK_API_KEY=your-zvonok-api-key
ZVONOK_CAMPAIGN_ID=your-campaign-id

# Google Calendar
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Frontend
NEXT_PUBLIC_API_URL=https://api.famai.example.com
NEXT_PUBLIC_WS_URL=wss://api.famai.example.com/api/v1/ws
```

---

## 🛠️ Development Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Rebuild specific service
docker-compose up -d --build backend

# Run backend tests
docker-compose exec backend pytest

# Run frontend tests
docker-compose exec frontend npm test

# Create MongoDB indexes
docker-compose exec backend python -m app.schemas.indexes

# Database backup
docker-compose exec mongodb mongodump --out /backup

# Enter backend shell
docker-compose exec backend /bin/bash
```

---

## 📊 Feature Toggle System

```json
{
  "features": {
    "contacts": {
      "id": "contacts",
      "name": "Контакты",
      "icon": "Users",
      "enabled": true,
      "sidebar": true,
      "route": "/contacts"
    },
    "chats": {
      "id": "chats", 
      "name": "Чаты",
      "icon": "MessageCircle",
      "enabled": true,
      "sidebar": true,
      "route": "/chats"
    },
    "calendar": {
      "id": "calendar",
      "name": "Календарь",
      "icon": "Calendar",
      "enabled": true,
      "sidebar": true,
      "route": "/calendar"
    },
    "tasks": {
      "id": "tasks",
      "name": "Задачи",
      "icon": "CheckSquare",
      "enabled": true,
      "sidebar": true,
      "route": "/tasks"
    },
    "business": {
      "id": "business",
      "name": "Бизнес",
      "icon": "Briefcase",
      "enabled": false,
      "sidebar": true,
      "route": "/business"
    },
    "ai_assistant": {
      "id": "ai_assistant",
      "name": "AI Ассистент",
      "icon": "Bot",
      "enabled": true,
      "sidebar": true,
      "route": "/ai-chat"
    },
    "sos": {
      "id": "sos",
      "name": "SOS",
      "icon": "AlertTriangle",
      "enabled": true,
      "sidebar": false,
      "route": "/settings/sos"
    },
    "dead_man_switch": {
      "id": "dead_man_switch",
      "name": "Dead Man's Switch",
      "icon": "Shield",
      "enabled": false,
      "sidebar": false,
      "route": "/settings/dms"
    }
  }
}
```

---

## 🎯 Module Dependencies

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                  │
│                         CORE MODULES                             │
│                                                                  │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                   │
│  │   Auth   │───►│  Users   │───►│ Settings │                   │
│  └──────────┘    └──────────┘    └──────────┘                   │
│                        │                                         │
│                        ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                     CONTACTS                              │   │
│  │         (Central Entity - connects everything)            │   │
│  └──────────────────────────────────────────────────────────┘   │
│        │              │              │              │            │
│        ▼              ▼              ▼              ▼            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐        │
│  │  Chats   │  │  Events  │  │  Tasks   │  │ Business │        │
│  │ Messages │  │ Calendar │  │  (Boss)  │  │  Orders  │        │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘        │
│        │              │              │              │            │
│        └──────────────┴──────────────┴──────────────┘            │
│                              │                                   │
│                              ▼                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                      AI MODULE                            │   │
│  │  (Analyzer, AutoReply, StyleLearner, GiftGen, etc.)       │   │
│  └──────────────────────────────────────────────────────────┘   │
│                              │                                   │
│        ┌─────────────────────┼─────────────────────┐            │
│        ▼                     ▼                     ▼            │
│  ┌──────────┐         ┌──────────┐         ┌──────────┐        │
│  │ WhatsApp │         │  Zvonok  │         │  OpenAI  │        │
│  │Evolution │         │   API    │         │   API    │        │
│  └──────────┘         └──────────┘         └──────────┘        │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📋 Checklist: Ready to Deploy

```
[ ] Docker Compose configured
[ ] Environment variables set
[ ] MongoDB indexes created
[ ] SSL certificates (auto via Caddy)
[ ] PWA manifest configured
[ ] Service worker implemented
[ ] WhatsApp instance connected
[ ] Zvonok API configured
[ ] OpenAI API key set
[ ] Google Calendar OAuth configured
[ ] Backup strategy implemented
[ ] Monitoring configured
[ ] Rate limiting enabled
[ ] CORS configured
[ ] Security headers set
```
