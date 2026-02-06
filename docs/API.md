# FamAI API Documentation

## Base URL
```
Production: https://api.famai.example.com/api/v1
Development: http://localhost:8000/api/v1
```

Legacy (compatibility, optional): `http://localhost:8000/api` (e.g. `/api/login`, `/api/register`).

## Authentication

### Headers
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

### JWT Token Structure
```json
{
  "sub": "user_id",
  "exp": 1704067200,
  "iat": 1704063600,
  "type": "access"
}
```

---

## Auth Endpoints

### POST /auth/register
```json
// Request
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "Иван Иванов",
  "phone": "+77771234567"
}

// Response 201
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "Иван Иванов",
    "phone": "+77771234567",
    "created_at": "2026-01-13T10:00:00Z"
  }
}
```

### POST /auth/login
```json
// Request
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

// Response 200
{
  "success": true,
  "data": {
    "access_token": "eyJ...",
    "refresh_token": "eyJ...",
    "token_type": "bearer",
    "expires_in": 3600
  }
}
```

### POST /auth/refresh
```json
// Request
{
  "refresh_token": "eyJ..."
}

// Response 200
{
  "success": true,
  "data": {
    "access_token": "eyJ...",
    "expires_in": 3600
  }
}
```

### GET /auth/me
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "name": "Иван Иванов",
    "phone": "+77771234567",
    "whatsapp_connected": true,
    "settings": { ... },
    "features": { ... }
  }
}
```

---

## Contacts

### GET /contacts
```
Query Parameters:
  - page: int (default: 1)
  - per_page: int (default: 20, max: 100)
  - sort: string (default: "name")
  - order: "asc" | "desc" (default: "asc")
  - search: string (optional)
  - tags: string[] (optional)
  - warmth: "green" | "yellow" | "red" (optional)
  - closeness: "close" | "known" | "distant" (optional)
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Александр Петров",
      "phone": "+77771234567",
      "avatar_url": "/uploads/contacts/alex.jpg",
      "tags": ["друг", "одногруппник"],
      "warmth": {
        "score": 85,
        "status": "green",
        "last_interaction": "2026-01-12T15:30:00Z"
      }
    }
  ],
  "meta": {
    "page": 1,
    "per_page": 20,
    "total": 150,
    "total_pages": 8
  }
}
```

### POST /contacts
```json
// Request
{
  "name": "Новый Контакт",
  "phone": "+77779876543",
  "tags": ["коллега"],
  "relationship_type": "colleague",
  "closeness": "known",
  "birthday": {
    "day": 15,
    "month": 6,
    "year": 1990
  },
  "interests": ["футбол", "кино"],
  "social_status": "working",
  "occupation": "Менеджер",
  "location": {
    "city": "Алматы"
  },
  "communication_style": "business",
  "auto_reply": {
    "enabled": true,
    "mode": "prompter"
  }
}

// Response 201
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439012",
    "name": "Новый Контакт",
    ...
  }
}
```

### GET /contacts/:id
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Александр Петров",
    "phone": "+77771234567",
    "whatsapp_id": "77771234567@s.whatsapp.net",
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
    "ai_learned_style": {
      "avg_message_length": 45,
      "emoji_frequency": 0.3,
      "typical_greetings": ["Привет!", "Салем"],
      "tone": "friendly"
    },
    "created_at": "2026-01-01T10:00:00Z",
    "updated_at": "2026-01-13T10:00:00Z"
  }
}
```

### PUT /contacts/:id
```json
// Request (partial update)
{
  "name": "Александр Петров (Обновлено)",
  "tags": ["друг", "одногруппник", "IT", "близкий"]
}

// Response 200
{
  "success": true,
  "data": { ... }
}
```

### DELETE /contacts/:id
```json
// Response 200
{
  "success": true,
  "data": {
    "deleted": true,
    "id": "507f1f77bcf86cd799439011"
  }
}
```

### POST /contacts/:id/pause
```json
// Request
{
  "until": "2026-01-20T00:00:00Z"  // or null for indefinite
}

// Response 200
{
  "success": true,
  "data": {
    "is_paused": true,
    "pause_until": "2026-01-20T00:00:00Z"
  }
}
```

### POST /contacts/:id/resume
```json
// Response 200
{
  "success": true,
  "data": {
    "is_paused": false,
    "pause_until": null
  }
}
```

### GET /contacts/warmth/cold
```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "name": "Саша",
      "warmth": {
        "status": "red",
        "days_inactive": 45,
        "last_interaction": "2025-11-29T10:00:00Z"
      },
      "suggestion": "Спроси как прошел его отпуск - он упоминал об этом"
    }
  ]
}
```

### POST /contacts/import/whatsapp
```json
// Response 200
{
  "success": true,
  "data": {
    "imported": 45,
    "skipped": 3,
    "contacts": [
      {
        "id": "507f1f77bcf86cd799439015",
        "name": "Из WhatsApp",
        "phone": "+77771111111"
      }
    ]
  }
}
```

---

## Chats

### GET /chats
```
Query Parameters:
  - page: int (default: 1)
  - per_page: int (default: 20)
  - search: string (optional)
  - unread_only: boolean (default: false)
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439021",
      "contact_id": "507f1f77bcf86cd799439011",
      "name": "Александр Петров",
      "avatar_url": "/uploads/contacts/alex.jpg",
      "last_message": {
        "content": "Привет! Как дела?",
        "timestamp": "2026-01-13T14:30:00Z",
        "is_from_me": false
      },
      "unread_count": 2,
      "is_pinned": true
    }
  ],
  "meta": { ... }
}
```

### GET /chats/:id
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439021",
    "contact": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Александр Петров",
      "phone": "+77771234567",
      "avatar_url": "/uploads/contacts/alex.jpg",
      "warmth": { ... },
      "auto_reply": { ... }
    },
    "messages": [
      {
        "id": "507f1f77bcf86cd799439031",
        "content": "Привет!",
        "type": "text",
        "is_from_me": true,
        "is_read": true,
        "timestamp": "2026-01-13T14:25:00Z"
      },
      {
        "id": "507f1f77bcf86cd799439032",
        "content": "Привет! Как дела?",
        "type": "text",
        "is_from_me": false,
        "is_read": false,
        "timestamp": "2026-01-13T14:30:00Z"
      }
    ],
    "has_more": true
  }
}
```

### GET /chats/:id/messages
```
Query Parameters:
  - page: int (default: 1)
  - per_page: int (default: 50)
  - before: datetime (optional) - for infinite scroll
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439031",
      "content": "Привет!",
      "type": "text",
      "media": null,
      "is_from_me": true,
      "is_read": true,
      "is_ai_generated": false,
      "timestamp": "2026-01-13T14:25:00Z"
    }
  ],
  "meta": {
    "has_more": true,
    "oldest_timestamp": "2026-01-01T10:00:00Z"
  }
}
```

### POST /chats/:id/messages
```json
// Request
{
  "content": "Привет! Как сам?",
  "type": "text"
}

// Response 201
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439033",
    "content": "Привет! Как сам?",
    "type": "text",
    "is_from_me": true,
    "timestamp": "2026-01-13T14:35:00Z",
    "status": "sent"
  }
}
```

### POST /chats/:id/read
```json
// Response 200
{
  "success": true,
  "data": {
    "marked_read": 2
  }
}
```

---

## Events

### GET /events
```
Query Parameters:
  - start_date: date (required)
  - end_date: date (required)
  - type: string (optional)
  - contact_id: string (optional)
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439041",
      "type": "birthday",
      "title": "День рождения Александра",
      "description": "Не забыть купить подарок",
      "date": "2026-03-15T00:00:00Z",
      "contact": {
        "id": "507f1f77bcf86cd799439011",
        "name": "Александр Петров",
        "avatar_url": "/uploads/contacts/alex.jpg"
      },
      "is_recurring": true
    }
  ]
}
```

### POST /events
```json
// Request
{
  "type": "meeting",
  "title": "Встреча в баре",
  "description": "Собираемся с друзьями",
  "date": "2026-01-20T19:00:00Z",
  "contact_ids": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "reminders": [
    { "days_before": 1 },
    { "hours_before": 2 }
  ],
  "sync_google_calendar": true
}

// Response 201
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439042",
    "google_calendar_id": "event_abc123",
    ...
  }
}
```

### GET /events/upcoming
```json
// Response 200
{
  "success": true,
  "data": {
    "today": [
      { "id": "...", "title": "Звонок маме", "time": "15:00" }
    ],
    "tomorrow": [
      { "id": "...", "title": "Запись к врачу", "time": "10:00" }
    ],
    "this_week": [
      { "id": "...", "title": "День рождения Саши", "date": "2026-01-18" }
    ]
  }
}
```

### GET /events/birthdays
```json
// Response 200
{
  "success": true,
  "data": [
    {
      "contact_id": "507f1f77bcf86cd799439011",
      "name": "Александр Петров",
      "avatar_url": "/uploads/contacts/alex.jpg",
      "birthday": "2026-03-15",
      "days_until": 61,
      "age_will_be": 31
    }
  ]
}
```

---

## Tasks (Boss Mode)

### GET /tasks
```
Query Parameters:
  - page, per_page, sort, order
  - status: "new" | "in_progress" | "done" | "overdue"
  - assignee_id: string
  - priority: "low" | "medium" | "high" | "sos"
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439051",
      "title": "Подготовить отчет по продажам",
      "description": "Отчет в формате PDF за январь",
      "status": "in_progress",
      "priority": "high",
      "deadline": "2026-01-14T13:00:00Z",
      "assignee": {
        "id": "507f1f77bcf86cd799439011",
        "name": "Арман",
        "avatar_url": "/uploads/contacts/arman.jpg"
      },
      "progress_percent": 60
    }
  ],
  "meta": { ... }
}
```

### POST /tasks
```json
// Request
{
  "title": "Подготовить презентацию",
  "description": "Презентация для клиента",
  "assignee_id": "507f1f77bcf86cd799439011",
  "deadline": "2026-01-15T18:00:00Z",
  "priority": "high",
  "result_format": "PPTX"
}

// Response 201
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439052",
    "notifications": {
      "sent_to_assignee": true,
      "accepted": null
    },
    ...
  }
}
```

### POST /tasks/:id/status
```json
// Request
{
  "status": "done"
}

// Response 200
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439051",
    "status": "done",
    "completed_at": "2026-01-14T12:30:00Z"
  }
}
```

### POST /tasks/:id/log
```json
// Request
{
  "content": "Завершил сбор данных",
  "duration_minutes": 45
}

// Response 201
{
  "success": true,
  "data": {
    "log_id": "log_123",
    "task_progress": 80
  }
}
```

### GET /tasks/employee/:id/summary
```json
// Response 200
{
  "success": true,
  "data": {
    "employee": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Арман"
    },
    "stats": {
      "total_tasks": 10,
      "completed": 7,
      "in_progress": 2,
      "overdue": 1
    },
    "active_tasks": [ ... ],
    "mood": "normal"
  }
}
```

---

## Business

### GET /business
```json
// Response 200
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439061",
    "name": "Салон красоты 'Анна'",
    "description": "Услуги красоты и ухода",
    "category": "beauty",
    "contact_info": {
      "phone": "+77771234567",
      "address": "ул. Абая 150, Алматы",
      "working_hours": { ... }
    },
    "products_count": 15,
    "orders_this_month": 45
  }
}
```

### GET /business/products
```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "prod_1",
      "name": "Маникюр классический",
      "description": "Классический маникюр с покрытием",
      "price": 5000,
      "currency": "KZT",
      "duration_minutes": 60,
      "is_active": true
    }
  ]
}
```

### POST /business/products
```json
// Request
{
  "name": "Педикюр",
  "description": "Классический педикюр",
  "price": 7000,
  "currency": "KZT",
  "duration_minutes": 90
}

// Response 201
{
  "success": true,
  "data": {
    "id": "prod_2",
    ...
  }
}
```

### GET /business/orders
```
Query Parameters:
  - page, per_page
  - status: "pending" | "confirmed" | "completed" | "cancelled"
  - date_from, date_to
```

```json
// Response 200
{
  "success": true,
  "data": [
    {
      "id": "507f1f77bcf86cd799439071",
      "product": {
        "id": "prod_1",
        "name": "Маникюр классический"
      },
      "contact": {
        "id": "507f1f77bcf86cd799439011",
        "name": "Клиент Мария",
        "phone": "+77779999999"
      },
      "price": 5000,
      "status": "confirmed",
      "scheduled_at": "2026-01-15T14:00:00Z"
    }
  ],
  "meta": { ... }
}
```

---

## AI

### POST /ai/chat
```json
// Request
{
  "message": "Кого сейчас можно привлечь к проекту по маркетингу для салона красоты?",
  "context": {
    "include_contacts": true,
    "include_messages": true
  }
}

// Response 200
{
  "success": true,
  "data": {
    "response": "На основе анализа ваших контактов, рекомендую обратиться к:\n\n1. **Алия** - она работает маркетологом и упоминала интерес к бьюти-сфере\n2. **Данияр** - имеет опыт в SMM, недавно спрашивал о новых проектах",
    "suggested_contacts": [
      {
        "id": "507f1f77bcf86cd799439011",
        "name": "Алия",
        "relevance_score": 0.95,
        "reason": "Маркетолог, интересуется бьюти"
      },
      {
        "id": "507f1f77bcf86cd799439012",
        "name": "Данияр",
        "relevance_score": 0.87,
        "reason": "SMM специалист, ищет проекты"
      }
    ]
  }
}
```

### POST /ai/generate-reply
```json
// Request
{
  "contact_id": "507f1f77bcf86cd799439011",
  "incoming_message": "Привет! Как дела? Что делаешь?",
  "mode": "prompter"
}

// Response 200
{
  "success": true,
  "data": {
    "suggestion": "Привет! Все отлично, работаю сейчас. А ты как?",
    "confidence": 0.85,
    "style_match": 0.92,
    "alternatives": [
      "Салем! Норм, на работе. Что нового?",
      "Привет! Да всё хорошо, занят немного. У тебя как?"
    ]
  }
}
```

### POST /ai/analyze-contact
```json
// Request
{
  "contact_id": "507f1f77bcf86cd799439011"
}

// Response 200
{
  "success": true,
  "data": {
    "enrichment_suggestions": [
      {
        "field": "interests",
        "value": "рыбалка",
        "confidence": 0.92,
        "source": "Упоминал в чате 5 раз"
      },
      {
        "field": "occupation",
        "value": "Developer",
        "confidence": 0.88,
        "source": "Говорил о работе программистом"
      }
    ],
    "communication_insights": {
      "best_time_to_contact": "evening",
      "avg_response_time": "15 minutes",
      "preferred_message_length": "short"
    }
  }
}
```

### POST /ai/suggest-gifts
```json
// Request
{
  "contact_id": "507f1f77bcf86cd799439011",
  "budget_min": 10000,
  "budget_max": 30000,
  "occasion": "birthday"
}

// Response 200
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "name": "Удочка премиум",
        "price_range": "15000-25000 KZT",
        "reason": "Любит рыбалку - упоминал 5 раз",
        "confidence": 0.95,
        "links": [
          { "store": "Kaspi", "url": "https://..." }
        ]
      },
      {
        "name": "Футбольный мяч Nike",
        "price_range": "12000-18000 KZT",
        "reason": "Интересуется футболом",
        "confidence": 0.85
      }
    ]
  }
}
```

### POST /ai/voice-to-text
```json
// Request (multipart/form-data)
{
  "audio": <file>,
  "contact_id": "507f1f77bcf86cd799439011"
}

// Response 200
{
  "success": true,
  "data": {
    "transcription": "Привет, хотел спросить насчет встречи в субботу. Давай в три часа встретимся в том кафе где обычно. Я приеду на машине, могу тебя забрать.",
    "summary": "Предлагает встречу в субботу в 15:00, готов забрать на машине",
    "duration_seconds": 45,
    "detected_entities": {
      "datetime": "суббота 15:00",
      "location": "кафе",
      "action_items": ["Подтвердить встречу"]
    }
  }
}
```

### GET /ai/digest
```json
// Response 200
{
  "success": true,
  "data": {
    "date": "2026-01-13",
    "summary": {
      "total_conversations": 5,
      "new_messages": 23,
      "highlights": [
        "Договорились о встрече с Андреем в субботу",
        "Мама напомнила про запись к врачу завтра",
        "Арман сдал отчет"
      ],
      "upcoming_events": [
        {
          "date": "2026-01-14",
          "title": "Запись к врачу (мама)",
          "time": "10:00"
        }
      ],
      "action_items": [
        "Напомнить Саше про долг 5000 KZT",
        "Написать Кате - давно не общались (32 дня)"
      ],
      "contacts_needing_attention": [
        {
          "id": "507f1f77bcf86cd799439011",
          "name": "Катя",
          "reason": "Не общались 32 дня",
          "suggested_message": "Привет! Как ты? Давно не общались"
        }
      ]
    }
  }
}
```

### POST /ai/plan-event
```json
// Request
{
  "contact_ids": ["id1", "id2", "id3", "id4", "id5"],
  "event_type": "meetup",
  "preferences": {
    "date_range": {
      "from": "2026-01-20",
      "to": "2026-01-25"
    },
    "time_preference": "evening"
  }
}

// Response 200
{
  "success": true,
  "data": {
    "suggestion": {
      "date": "2026-01-22",
      "time": "19:00",
      "reason": "Все свободны, середина недели"
    },
    "venue_suggestions": [
      {
        "name": "Bar XYZ",
        "reason": "3 из 5 упоминали это место",
        "considerations": [
          "У Данияра аллергия - есть веганское меню",
          "Марат не пьёт - есть безалкогольные коктейли"
        ]
      }
    ],
    "conflicts": [
      {
        "contact": "Алия",
        "issue": "Недоступна 21-22 января (командировка)"
      }
    ]
  }
}
```

---

## WhatsApp

### GET /whatsapp/qr
```json
// Response 200
{
  "success": true,
  "data": {
    "qr_code": "data:image/png;base64,...",
    "expires_at": "2026-01-13T10:05:00Z"
  }
}
```

### POST /whatsapp/import-contacts
Импортирует контакты из WhatsApp (через Evolution API) в базу FamAI.

```json
// Response 200
{
  "message": "Import completed",
  "status": "ok",
  "imported": 45,
  "updated": 120,
  "skipped": 0
}
```

### POST /whatsapp/import-history
Импортирует историю сообщений (прошлые переписки) из базы Evolution в базу FamAI.

```json
// Request (optional)
{
  "days": 365,
  "max_chats": 0,
  "max_messages_per_chat": 0
}

// Response 200
{
  "message": "History import completed",
  "status": "ok",
  "imported_messages": 1234,
  "skipped_messages": 10,
  "touched_chats": 87
}
```

### POST /whatsapp/sync-now
Запускает синхронизацию WhatsApp (контакты + история переписок) в фоне.

```json
// Request (optional)
{
  "days": null,
  "max_chats": 0,
  "max_messages_per_chat": 0
}

// Response 200
{
  "status": "scheduled"
}
```

---

## Messages

### GET /messages/:id/media
Возвращает медиа-сообщение (image/audio/video/document) как `data:` URL (base64), получая медиа через Evolution API.

```json
// Response 200
{
  "data_url": "data:image/jpeg;base64,...",
  "mime_type": "image/jpeg"
}
```

### GET /whatsapp/status
```json
// Response 200
{
  "success": true,
  "data": {
    "connected": true,
    "phone_number": "+77771234567",
    "device_name": "iPhone 15",
    "connected_at": "2026-01-10T08:00:00Z",
    "last_sync": "2026-01-13T14:30:00Z"
  }
}
```

### POST /whatsapp/disconnect
```json
// Response 200
{
  "success": true,
  "data": {
    "disconnected": true
  }
}
```

### POST /whatsapp/webhook (Evolution API callback)
```json
// Incoming webhook payload
{
  "event": "messages.upsert",
  "instance": "instance_123",
  "data": {
    "key": {
      "remoteJid": "77771234567@s.whatsapp.net",
      "fromMe": false,
      "id": "ABCD1234567890"
    },
    "message": {
      "conversation": "Привет!"
    },
    "messageTimestamp": 1704110400
  }
}
```

---

## Settings

### GET /settings
```json
// Response 200
{
  "success": true,
  "data": {
    "language": "ru",
    "theme": "dark",
    "timezone": "Asia/Almaty",
    "notifications": {
      "push": true,
      "email": true,
      "sos_call": true
    },
    "auto_reply_global": true,
    "digest_time": "20:00"
  }
}
```

### PUT /settings
```json
// Request
{
  "theme": "light",
  "digest_time": "21:00"
}

// Response 200
{
  "success": true,
  "data": { ... }
}
```

### GET /settings/features
```json
// Response 200
{
  "success": true,
  "data": {
    "contacts": { "enabled": true, "sidebar": true },
    "chats": { "enabled": true, "sidebar": true },
    "calendar": { "enabled": true, "sidebar": true },
    "tasks": { "enabled": true, "sidebar": true },
    "business": { "enabled": false, "sidebar": true },
    "ai_assistant": { "enabled": true, "sidebar": true },
    "sos": { "enabled": true, "sidebar": false },
    "dead_man_switch": { "enabled": false, "sidebar": false }
  }
}
```

### PUT /settings/features
```json
// Request
{
  "business": { "enabled": true },
  "dead_man_switch": { "enabled": true }
}

// Response 200
{
  "success": true,
  "data": { ... }
}
```

### PUT /settings/sos
```json
// Request
{
  "enabled": true,
  "code_word": "Красный код",
  "contacts": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"],
  "actions": {
    "send_location": true,
    "call_owner": true,
    "notify_contacts": true
  }
}

// Response 200
{
  "success": true,
  "data": { ... }
}
```

### PUT /settings/dead-man-switch
```json
// Request
{
  "enabled": true,
  "days_inactive": 30,
  "contacts": ["507f1f77bcf86cd799439011"],
  "message": "Если вы это читаете, значит со мной что-то случилось..."
}

// Response 200
{
  "success": true,
  "data": { ... }
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request data |
| `UNAUTHORIZED` | 401 | Invalid or missing token |
| `FORBIDDEN` | 403 | Access denied |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `WHATSAPP_DISCONNECTED` | 503 | WhatsApp not connected |

```json
// Error response example
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid phone number format",
    "details": {
      "field": "phone",
      "value": "123456",
      "constraint": "Must be in E.164 format (+77771234567)"
    }
  }
}
```

---

## Rate Limits

| Endpoint | Limit |
|----------|-------|
| `/auth/*` | 10 req/min |
| `/ai/*` | 30 req/min |
| `/whatsapp/*` | 60 req/min |
| Other endpoints | 120 req/min |

```http
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 115
X-RateLimit-Reset: 1704110460
```
