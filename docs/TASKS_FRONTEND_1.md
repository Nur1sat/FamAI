# 🎨 Frontend Developer 1 Tasks

**Developer:** Frontend Developer 1  
**Focus:** Core UI, Layout, Contacts, Chats  
**Tech Stack:** Next.js 16, React, TypeScript, shadcn/ui, Tailwind  
**Branch Prefix:** `frontend/`

---

## 📋 Git Workflow

### Ветки
```
main                    # Продакшн (только через PR)
develop                 # Основная ветка разработки
frontend/sprint-X-*     # Ветки для спринтов
```

### Правила
1. Всегда создавать ветку от `develop`
2. После завершения спринта → PR в `develop`
3. Code Review обязателен перед merge
4. Координация с Frontend 2 по shared компонентам

---

## 🗓️ Sprint 1: Project Setup & Auth (Week 1)
> **Цель:** Базовая структура и аутентификация  
> **Branch:** `frontend/sprint-1-setup`  
> **Backend Dependency:** Backend Sprint 1

### Задачи

- [ ] **1.1** Настройка проекта
  ```bash
  # Проверить/обновить существующую структуру
  - next.config.ts
  - tailwind.config.js
  - tsconfig.json
  ```

- [ ] **1.2** Структура папок
  ```
  src/
  ├── app/
  │   ├── (auth)/
  │   │   ├── login/page.tsx
  │   │   └── register/page.tsx
  │   └── (dashboard)/
  │       └── layout.tsx
  ├── components/
  │   ├── ui/              # уже установлены
  │   ├── layout/
  │   └── common/
  ├── lib/
  │   ├── api.ts
  │   ├── utils.ts
  │   └── constants.ts
  ├── stores/
  ├── hooks/
  └── types/
  ```

- [ ] **1.3** API Client
  ```typescript
  // src/lib/api.ts
  - createApiClient()
  - interceptors для auth tokens
  - error handling
  - refresh token logic
  ```

- [ ] **1.4** Auth Store (Zustand)
  ```typescript
  // src/stores/auth-store.ts
  interface AuthStore {
    user: User | null
    token: string | null
    isLoading: boolean
    login: (email, password) => Promise<void>
    register: (data) => Promise<void>
    logout: () => void
    refreshToken: () => Promise<void>
  }
  ```

- [ ] **1.5** Types
  ```typescript
  // src/types/index.ts
  // src/types/api.ts
  - ApiResponse<T>
  - PaginatedResponse<T>
  - ApiError
  
  // src/types/user.ts
  - User
  - LoginRequest
  - RegisterRequest
  ```

- [ ] **1.6** Login Page
  ```typescript
  // src/app/(auth)/login/page.tsx
  - Форма логина с валидацией
  - Использовать shadcn Form, Input, Button
  - Редирект на /dashboard после успеха
  ```

- [ ] **1.7** Register Page
  ```typescript
  // src/app/(auth)/register/page.tsx
  - Форма регистрации
  - Валидация полей
  - Редирект на /login после успеха
  ```

- [ ] **1.8** Auth proxy (защита роутов)
  ```typescript
  // src/lib/proxy.ts или middleware logic
  - Проверка авторизации
  - Редирект неавторизованных на /login
  ```

### Критерии готовности Sprint 1
- [x] Логин работает с реальным API
- [x] Регистрация работает
- [x] Токен сохраняется
- [x] Защищённые роуты работают

---

## 🗓️ Sprint 2: Layout & Navigation (Week 2)
> **Цель:** Основной layout приложения  
> **Branch:** `frontend/sprint-2-layout`  
> **Backend Dependency:** Backend Sprint 1

### Задачи

- [ ] **2.1** Dashboard Layout
  ```typescript
  // src/app/(dashboard)/layout.tsx
  - Sidebar + Content area
  - Responsive (mobile/desktop)
  ```

- [ ] **2.2** Sidebar Component
  ```typescript
  // src/components/layout/sidebar.tsx
  - Использовать shadcn Sidebar
  - Navigation items
  - Collapsible на tablet
  - Feature toggle support
  ```

- [ ] **2.3** Header Component
  ```typescript
  // src/components/layout/header.tsx
  - Breadcrumb
  - Search input
  - Notifications bell
  - User avatar dropdown
  - Theme toggle
  ```

- [ ] **2.4** Mobile Navigation
  ```typescript
  // src/components/layout/mobile-nav.tsx
  - Bottom navigation bar
  - Sheet menu для дополнительных пунктов
  ```

- [ ] **2.5** Theme Provider
  ```typescript
  // src/components/theme-provider.tsx
  - Dark/Light mode
  - System preference
  ```

- [ ] **2.6** UI Store
  ```typescript
  // src/stores/ui-store.ts
  - sidebarOpen
  - theme
  - mobileNavOpen
  ```

- [ ] **2.7** Feature Store
  ```typescript
  // src/stores/feature-store.ts
  - enabledFeatures
  - toggleFeature()
  - isFeatureEnabled()
  ```

- [ ] **2.8** Dashboard Home Page
  ```typescript
  // src/app/(dashboard)/page.tsx
  - Stats cards (контакты, непрочитанные, события)
  - Placeholder widgets
  ```

### Критерии готовности Sprint 2
- [x] Sidebar показывает navigation
- [x] Header работает
- [x] Mobile nav работает на телефоне
- [x] Dark/Light mode переключается
- [x] Dashboard page отображается

---

## 🗓️ Sprint 3: Contacts List (Week 3)
> **Цель:** Страница списка контактов  
> **Branch:** `frontend/sprint-3-contacts-list`  
> **Backend Dependency:** Backend Sprint 2

### Задачи

- [ ] **3.1** Contact Types
  ```typescript
  // src/types/contact.ts
  - Contact
  - ContactCreate
  - ContactUpdate
  - Warmth
  - Birthday
  - etc.
  ```

- [ ] **3.2** Contacts Hook
  ```typescript
  // src/hooks/use-contacts.ts
  - useContacts() → React Query
  - useContact(id)
  - useCreateContact()
  - useUpdateContact()
  - useDeleteContact()
  ```

- [ ] **3.3** Contact Store
  ```typescript
  // src/stores/contact-store.ts
  - selectedContactId
  - filters
  - setFilters()
  ```

- [ ] **3.4** Contact Card Component
  ```typescript
  // src/components/contacts/contact-card.tsx
  - Avatar, Name, Phone
  - Tags badges
  - Warmth indicator (green/yellow/red dot)
  - Actions dropdown
  ```

- [ ] **3.5** Warmth Indicator
  ```typescript
  // src/components/contacts/warmth-indicator.tsx
  - Color-coded circle
  - Tooltip с днями без общения
  ```

- [ ] **3.6** Contact Filters
  ```typescript
  // src/components/contacts/contact-filters.tsx
  - Search input
  - Tags multi-select
  - Warmth filter
  - Closeness filter
  - Sort options
  ```

- [ ] **3.7** Contacts Page
  ```typescript
  // src/app/(dashboard)/contacts/page.tsx
  - Filters panel
  - Grid/List view toggle
  - Contact cards grid
  - Pagination
  - Loading/Empty states
  ```

- [ ] **3.8** Data Table (опционально)
  ```typescript
  // src/components/common/data-table.tsx
  - Использовать @tanstack/react-table
  - Sorting, Filtering
  - Pagination
  ```

### Критерии готовности Sprint 3
- [x] Список контактов загружается из API
- [x] Фильтрация работает
- [x] Поиск работает
- [x] Пагинация работает
- [x] Loading/Empty states отображаются

---

## 🗓️ Sprint 4: Contact Detail & Form (Week 4)
> **Цель:** Детальная страница и формы  
> **Branch:** `frontend/sprint-4-contact-detail`  
> **Backend Dependency:** Backend Sprint 2

### Задачи

- [ ] **4.1** Contact Detail Page
  ```typescript
  // src/app/(dashboard)/contacts/[id]/page.tsx
  - Full contact info display
  - Все поля из схемы Contact
  - Actions: Edit, Delete, Pause, Chat
  ```

- [ ] **4.2** Contact Form Component
  ```typescript
  // src/components/contacts/contact-form.tsx
  - Использовать shadcn Form + react-hook-form
  - Все поля: name, phone, tags, birthday, etc.
  - Валидация (особенно phone в E.164)
  ```

- [ ] **4.3** Create Contact Dialog
  ```typescript
  // src/components/contacts/create-contact-dialog.tsx
  - Dialog/Sheet с формой
  - Создание нового контакта
  ```

- [ ] **4.4** Edit Contact Page/Dialog
  ```typescript
  // Редактирование существующего
  - Pre-filled form
  - Update mutation
  ```

- [ ] **4.5** Delete Confirmation
  ```typescript
  // src/components/common/confirm-dialog.tsx
  - Reusable confirmation dialog
  - "Are you sure?" pattern
  ```

- [ ] **4.6** Tag Input Component
  ```typescript
  // src/components/common/tag-input.tsx
  - Multi-value input
  - Add/Remove tags
  - Suggestions
  ```

- [ ] **4.7** Debts Section
  ```typescript
  // Отображение и добавление долгов
  - List of debts
  - Add debt dialog
  ```

### Критерии готовности Sprint 4
- [x] Детальная страница показывает всю инфу
- [x] Создание контакта работает
- [x] Редактирование работает
- [x] Удаление работает
- [x] Форма валидирует данные

---

## 🗓️ Sprint 5: Chat List (Week 5)
> **Цель:** Список чатов  
> **Branch:** `frontend/sprint-5-chat-list`  
> **Backend Dependency:** Backend Sprint 3

### Задачи

- [ ] **5.1** Chat Types
  ```typescript
  // src/types/chat.ts
  - Chat
  - ChatListItem
  
  // src/types/message.ts
  - Message
  - MessageType
  - MediaType
  ```

- [ ] **5.2** Chats Hook
  ```typescript
  // src/hooks/use-chats.ts
  - useChats()
  - useChat(id)
  ```

- [ ] **5.3** Messages Hook
  ```typescript
  // src/hooks/use-messages.ts
  - useMessages(chatId)
  - useSendMessage()
  ```

- [ ] **5.4** Chat Store
  ```typescript
  // src/stores/chat-store.ts
  - selectedChatId
  - unreadCount
  ```

- [ ] **5.5** Chat List Component
  ```typescript
  // src/components/chats/chat-list.tsx
  - List of chats
  - Last message preview
  - Unread badge
  - Pinned chats on top
  ```

- [ ] **5.6** Chat List Item
  ```typescript
  // src/components/chats/chat-list-item.tsx
  - Avatar
  - Contact name
  - Last message snippet
  - Timestamp
  - Unread count badge
  ```

- [ ] **5.7** Chats Page
  ```typescript
  // src/app/(dashboard)/chats/page.tsx
  - Search chats
  - Filter unread only
  - Chat list
  - Empty state
  ```

### Критерии готовности Sprint 5
- [x] Список чатов загружается
- [x] Показывает last message
- [x] Unread count отображается
- [x] Поиск работает

---

## 🗓️ Sprint 6: Chat Window (Week 6)
> **Цель:** Окно чата с сообщениями  
> **Branch:** `frontend/sprint-6-chat-window`  
> **Backend Dependency:** Backend Sprint 3

### Задачи

- [ ] **6.1** Chat Window Component
  ```typescript
  // src/components/chats/chat-window.tsx
  - Header с контактом
  - Messages area (scroll)
  - Input area
  ```

- [ ] **6.2** Message Bubble
  ```typescript
  // src/components/chats/message-bubble.tsx
  - Incoming vs Outgoing styles
  - Timestamp
  - Read status (✓✓)
  - AI generated badge
  ```

- [ ] **6.3** Message Input
  ```typescript
  // src/components/chats/message-input.tsx
  - Text input
  - Send button
  - Voice record button (placeholder)
  - Attachment button (placeholder)
  ```

- [ ] **6.4** Voice Message Component
  ```typescript
  // src/components/chats/voice-message.tsx
  - Audio player
  - Duration
  - Transcription (если есть)
  ```

- [ ] **6.5** Chat Page with Messages
  ```typescript
  // src/app/(dashboard)/chats/[id]/page.tsx
  - Load chat and messages
  - Infinite scroll для старых сообщений
  - Auto-scroll to bottom
  ```

- [ ] **6.6** Virtualized Message List
  ```typescript
  // Для производительности
  - @tanstack/react-virtual
  ```

- [ ] **6.7** Message Date Separator
  ```typescript
  // "January 13, 2026" между сообщениями разных дней
  ```

### Критерии готовности Sprint 6
- [x] Сообщения загружаются
- [x] Отправка сообщения работает
- [x] UI красивый и responsive
- [x] Infinite scroll работает

---

## 🗓️ Sprint 7: WebSocket & Real-time (Week 7)
> **Цель:** Real-time updates  
> **Branch:** `frontend/sprint-7-websocket`  
> **Backend Dependency:** Backend Sprint 3-4

### Задачи

- [ ] **7.1** WebSocket Hook
  ```typescript
  // src/hooks/use-websocket.ts
  - Connection management
  - Auto-reconnect
  - Message handlers
  ```

- [ ] **7.2** WebSocket Provider
  ```typescript
  // src/components/providers/websocket-provider.tsx
  - Global WebSocket connection
  - Subscribe to channels
  ```

- [ ] **7.3** Real-time Message Updates
  ```typescript
  // При получении нового сообщения:
  - Update chat list
  - Update messages in open chat
  - Show notification
  ```

- [ ] **7.4** Notifications
  ```typescript
  // Push notifications / toasts
  - useNotifications()
  - Toast on new message
  ```

- [ ] **7.5** Online Status
  ```typescript
  // Показ онлайн статуса в чате
  ```

### Критерии готовности Sprint 7
- [x] WebSocket подключается
- [x] Новые сообщения приходят в реальном времени
- [x] Chat list обновляется
- [x] Reconnect работает

---

## 🗓️ Sprint 8: WhatsApp Integration UI (Week 8)
> **Цель:** UI для подключения WhatsApp  
> **Branch:** `frontend/sprint-8-whatsapp`  
> **Backend Dependency:** Backend Sprint 4

### Задачи

- [ ] **8.1** QR Scanner Page
  ```typescript
  // src/app/(dashboard)/settings/whatsapp/page.tsx
  - QR Code display
  - Instructions
  - Refresh button
  - Countdown timer
  ```

- [ ] **8.2** Connection Status Component
  ```typescript
  // src/components/whatsapp/connection-status.tsx
  - Connected/Disconnected state
  - Device info
  - Last sync time
  - Disconnect button
  ```

- [ ] **8.3** WhatsApp Status in Header
  ```typescript
  // Индикатор статуса подключения в header
  ```

- [ ] **8.4** Import Contacts Button
  ```typescript
  // Кнопка импорта контактов из WhatsApp
  - Progress indicator
  - Results dialog
  ```

### Критерии готовности Sprint 8
- [x] QR код отображается
- [x] После сканирования статус меняется на Connected
- [x] Можно отключиться
- [x] Импорт контактов работает

---

## 🗓️ Sprint 9: AI Reply Suggestions (Week 9)
> **Цель:** AI подсказки в чате  
> **Branch:** `frontend/sprint-9-ai-suggestions`  
> **Backend Dependency:** Backend Sprint 7

### Задачи

- [ ] **9.1** AI Suggestion Component
  ```typescript
  // src/components/ai/ai-suggestion.tsx
  - Suggested reply display
  - Send / Edit / Skip buttons
  - Alternative suggestions dropdown
  ```

- [ ] **9.2** Integration in Chat Window
  ```typescript
  // Показ AI suggestion при получении сообщения
  // Если auto_reply enabled для контакта
  ```

- [ ] **9.3** Auto-reply Toggle in Chat
  ```typescript
  // Переключатель auto-reply в header чата
  ```

- [ ] **9.4** AI Summary for Voice Messages
  ```typescript
  // Отображение AI summary под голосовым сообщением
  ```

### Критерии готовности Sprint 9
- [x] AI suggestions появляются
- [x] Можно отправить/редактировать/пропустить
- [x] Toggle работает

---

## 🗓️ Sprint 10: Polish & PWA (Week 10-11)
> **Цель:** Финальная полировка  
> **Branch:** `frontend/sprint-10-polish`

### Задачи

- [ ] **10.1** PWA Setup
  ```typescript
  // public/manifest.json
  // public/sw.js
  // PWA icons
  ```

- [ ] **10.2** Install Prompt
  ```typescript
  // src/components/pwa/install-prompt.tsx
  - @pwabuilder/pwa-install integration
  ```

- [ ] **10.3** Offline Support
  ```typescript
  // Service worker caching
  // Offline fallback page
  ```

- [ ] **10.4** Loading States
  ```typescript
  // Все loading states
  // Skeleton components
  ```

- [ ] **10.5** Error Boundaries
  ```typescript
  // Error handling UI
  // Retry buttons
  ```

- [ ] **10.6** Responsive Testing
  ```typescript
  // Проверка на всех размерах экрана
  // Mobile, Tablet, Desktop
  ```

- [ ] **10.7** Performance Optimization
  ```typescript
  // Code splitting
  // Image optimization
  // Bundle analysis
  ```

### Критерии готовности Sprint 10
- [x] PWA устанавливается
- [x] Работает offline (базово)
- [x] Все loading states красивые
- [x] Responsive на всех устройствах

---

## 📊 Summary

| Sprint | Weeks | Key Deliverables |
|--------|-------|------------------|
| 1 | Week 1 | Auth, API Client, Stores |
| 2 | Week 2 | Layout, Sidebar, Navigation |
| 3 | Week 3 | Contacts List |
| 4 | Week 4 | Contact Detail, Forms |
| 5 | Week 5 | Chat List |
| 6 | Week 6 | Chat Window, Messages |
| 7 | Week 7 | WebSocket, Real-time |
| 8 | Week 8 | WhatsApp UI |
| 9 | Week 9 | AI Suggestions |
| 10 | Week 10-11 | PWA, Polish |

---

## 🤝 Coordination with Frontend 2

### Shared Components (координировать)
- `data-table.tsx` - Frontend 1 создаёт, Frontend 2 использует
- `search-input.tsx` - Frontend 1 создаёт
- `date-picker.tsx` - Frontend 2 создаёт, Frontend 1 использует
- `confirm-dialog.tsx` - Frontend 1 создаёт

### Shared Stores
- `auth-store.ts` - Frontend 1
- `ui-store.ts` - Frontend 1
- `feature-store.ts` - Frontend 1

### Shared Types
- `api.ts` - Frontend 1
- `user.ts` - Frontend 1
- Остальные типы - по зонам ответственности

---

## 🔄 Git Commands Reference

```bash
# Начало спринта
git checkout develop
git pull origin develop
git checkout -b frontend/sprint-1-setup

# Ежедневный коммит
git add .
git commit -m "feat: add login page"
git push origin frontend/sprint-1-setup

# Завершение спринта
git push origin frontend/sprint-1-setup
# Создать PR в develop через GitHub/GitLab

# После code review и тестирования
# Merge через UI

# Синхронизация
git checkout develop
git pull origin develop
git checkout -b frontend/sprint-2-layout
```

---

## 📝 Code Style Notes

- Всегда использовать shadcn компоненты из `@/components/ui`
- TypeScript strict mode
- Русский текст в UI
- Mobile-first responsive design
- React Query для data fetching
- Zustand для global state
