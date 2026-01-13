# 🎨 Frontend Developer 2 Tasks

**Developer:** Frontend Developer 2  
**Focus:** Calendar, Tasks, Business, AI, Settings  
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
4. Координация с Frontend 1 по shared компонентам

---

## 🗓️ Sprint 1: Dashboard Widgets (Week 1-2)
> **Цель:** Виджеты для Dashboard  
> **Branch:** `frontend/sprint-1-dashboard-widgets`  
> **Backend Dependency:** Backend Sprint 2  
> **Coordinate with:** Frontend 1 (ждём layout от Sprint 2)

### Задачи

- [ ] **1.1** Stats Card Component
  ```typescript
  // src/components/dashboard/stats-card.tsx
  - Icon, Value, Label
  - Trend indicator (optional)
  - Clickable (navigate to section)
  ```

- [ ] **1.2** Stats Cards Row
  ```typescript
  // src/components/dashboard/stats-cards.tsx
  - Total Contacts
  - Unread Messages
  - Cold Contacts
  - Upcoming Events
  ```

- [ ] **1.3** Activity Feed Component
  ```typescript
  // src/components/dashboard/activity-feed.tsx
  - Recent activities list
  - Activity item component
  - Timestamp
  - Action link
  ```

- [ ] **1.4** Upcoming Events Widget
  ```typescript
  // src/components/dashboard/upcoming-events.tsx
  - Today's events
  - Tomorrow's events
  - This week events
  ```

- [ ] **1.5** Birthdays Widget
  ```typescript
  // src/components/dashboard/birthdays-widget.tsx
  - Upcoming birthdays
  - Days until
  - Avatar, Name
  - Quick action (send greeting)
  ```

- [ ] **1.6** Cold Contacts Widget
  ```typescript
  // src/components/dashboard/cold-contacts.tsx
  - Contacts needing attention
  - Days inactive
  - AI suggestion
  ```

- [ ] **1.7** Dashboard Page Integration
  ```typescript
  // Интеграция в src/app/(dashboard)/page.tsx
  // (Frontend 1 создаёт базовую страницу)
  ```

### Критерии готовности Sprint 1
- [x] Stats отображают реальные данные
- [x] Activity feed показывает последние действия
- [x] Виджеты кликабельны

---

## 🗓️ Sprint 2: Calendar UI (Week 3)
> **Цель:** Страница календаря  
> **Branch:** `frontend/sprint-2-calendar`  
> **Backend Dependency:** Backend Sprint 5

### Задачи

- [ ] **2.1** Event Types
  ```typescript
  // src/types/event.ts
  - Event
  - EventCreate
  - EventUpdate
  - EventType
  - Recurrence
  - Reminder
  ```

- [ ] **2.2** Events Hook
  ```typescript
  // src/hooks/use-events.ts
  - useEvents(startDate, endDate)
  - useEvent(id)
  - useCreateEvent()
  - useUpdateEvent()
  - useDeleteEvent()
  - useUpcomingEvents()
  - useBirthdays()
  ```

- [ ] **2.3** Event Calendar Component
  ```typescript
  // src/components/calendar/event-calendar.tsx
  - Monthly view
  - Day cells with event dots
  - Navigation (prev/next month)
  - Today highlight
  - Использовать shadcn Calendar как базу
  ```

- [ ] **2.4** Day Events Panel
  ```typescript
  // src/components/calendar/day-events.tsx
  - Events for selected day
  - Time-based list
  - Event cards
  ```

- [ ] **2.5** Event Card Component
  ```typescript
  // src/components/calendar/event-card.tsx
  - Event type icon
  - Title, Time
  - Contact avatar (if linked)
  - Actions dropdown
  ```

- [ ] **2.6** Calendar Page
  ```typescript
  // src/app/(dashboard)/calendar/page.tsx
  - Calendar + Day panel layout
  - Add event button
  - Filter by type
  ```

- [ ] **2.7** Date Picker Component
  ```typescript
  // src/components/common/date-picker.tsx
  - Reusable date picker
  - Date range picker
  ```

### Критерии готовности Sprint 2
- [x] Календарь отображается
- [x] События показываются на датах
- [x] Можно выбрать день и увидеть события
- [x] Навигация по месяцам работает

---

## 🗓️ Sprint 3: Event Forms (Week 4)
> **Цель:** Создание и редактирование событий  
> **Branch:** `frontend/sprint-3-event-forms`  
> **Backend Dependency:** Backend Sprint 5

### Задачи

- [ ] **3.1** Event Form Component
  ```typescript
  // src/components/calendar/event-form.tsx
  - Type selector
  - Title, Description
  - Date & Time pickers
  - Contact selector (multi)
  - Recurrence settings
  - Reminders config
  ```

- [ ] **3.2** Create Event Dialog
  ```typescript
  // src/components/calendar/create-event-dialog.tsx
  - Dialog с формой
  - Date pre-filled from selected day
  ```

- [ ] **3.3** Edit Event Dialog
  ```typescript
  // Редактирование существующего события
  ```

- [ ] **3.4** Contact Selector Component
  ```typescript
  // src/components/common/contact-selector.tsx
  - Search contacts
  - Multi-select
  - Avatar + Name display
  ```

- [ ] **3.5** Recurrence Selector
  ```typescript
  // src/components/calendar/recurrence-selector.tsx
  - None / Daily / Weekly / Monthly / Yearly
  - Custom options
  ```

- [ ] **3.6** Reminder Settings
  ```typescript
  // src/components/calendar/reminder-settings.tsx
  - Add reminders
  - Days before / Hours before
  ```

### Критерии готовности Sprint 3
- [x] Создание события работает
- [x] Редактирование работает
- [x] Удаление работает
- [x] Recurrence сохраняется

---

## 🗓️ Sprint 4: Tasks Kanban (Week 5)
> **Цель:** Kanban доска для задач  
> **Branch:** `frontend/sprint-4-tasks-kanban`  
> **Backend Dependency:** Backend Sprint 6

### Задачи

- [ ] **4.1** Task Types
  ```typescript
  // src/types/task.ts
  - Task
  - TaskCreate
  - TaskUpdate
  - TaskStatus
  - TaskPriority
  - WorkLog
  ```

- [ ] **4.2** Tasks Hook
  ```typescript
  // src/hooks/use-tasks.ts
  - useTasks()
  - useTask(id)
  - useCreateTask()
  - useUpdateTask()
  - useUpdateTaskStatus()
  - useAddWorkLog()
  ```

- [ ] **4.3** Kanban Board Component
  ```typescript
  // src/components/tasks/kanban-board.tsx
  - Columns: New, In Progress, Done
  - Drag & Drop (@dnd-kit или react-beautiful-dnd)
  - Column headers with count
  ```

- [ ] **4.4** Task Card Component
  ```typescript
  // src/components/tasks/task-card.tsx
  - Title
  - Assignee avatar
  - Deadline
  - Priority badge (color)
  - Progress bar
  - Draggable
  ```

- [ ] **4.5** Tasks Page
  ```typescript
  // src/app/(dashboard)/tasks/page.tsx
  - Kanban board
  - Add task button
  - Filter by assignee, priority
  - List view toggle (optional)
  ```

- [ ] **4.6** Install DnD Library
  ```bash
  npm install @dnd-kit/core @dnd-kit/sortable
  ```

### Критерии готовности Sprint 4
- [x] Kanban отображает задачи по колонкам
- [x] Drag & Drop работает
- [x] Статус обновляется при перетаскивании
- [x] Фильтрация работает

---

## 🗓️ Sprint 5: Task Detail & Forms (Week 6)
> **Цель:** Детали и формы задач  
> **Branch:** `frontend/sprint-5-task-detail`  
> **Backend Dependency:** Backend Sprint 6

### Задачи

- [ ] **5.1** Task Detail Page
  ```typescript
  // src/app/(dashboard)/tasks/[id]/page.tsx
  - Full task info
  - Status change
  - Work logs list
  - Add work log
  ```

- [ ] **5.2** Task Form Component
  ```typescript
  // src/components/tasks/task-form.tsx
  - Title, Description
  - Assignee selector
  - Deadline picker
  - Priority selector
  - Result format
  ```

- [ ] **5.3** Create Task Dialog
  ```typescript
  // src/components/tasks/create-task-dialog.tsx
  ```

- [ ] **5.4** Work Log Component
  ```typescript
  // src/components/tasks/work-log.tsx
  - Log entry display
  - Duration
  - Timestamp
  ```

- [ ] **5.5** Add Work Log Dialog
  ```typescript
  // src/components/tasks/add-work-log-dialog.tsx
  - Content textarea
  - Duration input
  ```

- [ ] **5.6** Task Status Badge
  ```typescript
  // src/components/tasks/task-status-badge.tsx
  - Color-coded status
  ```

- [ ] **5.7** Priority Badge
  ```typescript
  // src/components/tasks/priority-badge.tsx
  - Low (green), Medium (yellow), High (orange), SOS (red)
  ```

### Критерии готовности Sprint 5
- [x] Создание задачи работает
- [x] Детальная страница отображает всё
- [x] Work logs добавляются
- [x] Статус меняется

---

## 🗓️ Sprint 6: AI Chat (Week 7)
> **Цель:** AI Chat страница  
> **Branch:** `frontend/sprint-6-ai-chat`  
> **Backend Dependency:** Backend Sprint 7

### Задачи

- [ ] **6.1** AI Chat Component
  ```typescript
  // src/components/ai/ai-chat.tsx
  - Chat interface
  - Message history
  - Input with voice support (placeholder)
  ```

- [ ] **6.2** AI Message Bubble
  ```typescript
  // src/components/ai/ai-message-bubble.tsx
  - User vs AI messages
  - Markdown support
  - Contact cards in response
  ```

- [ ] **6.3** Suggested Contacts Card
  ```typescript
  // src/components/ai/suggested-contact-card.tsx
  - Contact info
  - Relevance score
  - Reason
  - Quick actions
  ```

- [ ] **6.4** AI Chat Page
  ```typescript
  // src/app/(dashboard)/ai-chat/page.tsx
  - Welcome message
  - Chat history
  - Input
  ```

- [ ] **6.5** AI Hooks
  ```typescript
  // src/hooks/use-ai.ts
  - useAIChat()
  - useGenerateReply()
  - useAnalyzeContact()
  - useSuggestGifts()
  - useFindContacts()
  - useDigest()
  ```

- [ ] **6.6** Quick Actions in AI Chat
  ```typescript
  // Быстрые действия:
  - "Найди контакты для..."
  - "Подбери подарок для..."
  - "Что нового сегодня?"
  ```

### Критерии готовности Sprint 6
- [x] AI Chat отвечает на вопросы
- [x] Показывает suggested contacts
- [x] История сохраняется в сессии

---

## 🗓️ Sprint 7: Daily Digest & Gift Suggestions (Week 8)
> **Цель:** Digest и подарки  
> **Branch:** `frontend/sprint-7-digest`  
> **Backend Dependency:** Backend Sprint 7

### Задачи

- [ ] **7.1** Daily Digest Component
  ```typescript
  // src/components/ai/daily-digest.tsx
  - Summary cards
  - Highlights list
  - Action items
  - Contacts needing attention
  ```

- [ ] **7.2** Digest Page/Modal
  ```typescript
  // Можно показывать:
  - В Dashboard widget
  - Отдельная страница
  - Modal при первом входе за день
  ```

- [ ] **7.3** Gift Suggestions Component
  ```typescript
  // src/components/ai/gift-suggestions.tsx
  - Gift cards
  - Price range
  - Reason
  - Links to stores
  ```

- [ ] **7.4** Gift Suggestions Dialog
  ```typescript
  // Вызывается из Contact detail
  - Budget range input
  - Occasion selector
  - Results
  ```

- [ ] **7.5** Contact Analysis Component
  ```typescript
  // src/components/ai/contact-analysis.tsx
  - Enrichment suggestions
  - Communication insights
  - Apply suggestions button
  ```

### Критерии готовности Sprint 7
- [x] Digest показывает сводку дня
- [x] Gift suggestions генерируются
- [x] Contact analysis работает

---

## 🗓️ Sprint 8: Business Module (Week 9)
> **Цель:** Business mode  
> **Branch:** `frontend/sprint-8-business`  
> **Backend Dependency:** Backend Sprint 8

### Задачи

- [ ] **8.1** Business Types
  ```typescript
  // src/types/business.ts
  - Business
  - Product
  - Order
  ```

- [ ] **8.2** Business Hooks
  ```typescript
  // src/hooks/use-business.ts
  - useBusiness()
  - useProducts()
  - useOrders()
  - CRUD mutations
  ```

- [ ] **8.3** Business Page
  ```typescript
  // src/app/(dashboard)/business/page.tsx
  - Business info card
  - Quick stats
  - Navigation to Products/Orders
  ```

- [ ] **8.4** Products Page
  ```typescript
  // src/app/(dashboard)/business/products/page.tsx
  - Products list/grid
  - Add product button
  - Edit/Delete
  ```

- [ ] **8.5** Product Card
  ```typescript
  // src/components/business/product-card.tsx
  - Name, Description
  - Price
  - Duration
  - Active toggle
  ```

- [ ] **8.6** Product Form
  ```typescript
  // src/components/business/product-form.tsx
  - All fields
  - Validation
  ```

- [ ] **8.7** Orders Page
  ```typescript
  // src/app/(dashboard)/business/orders/page.tsx
  - Orders table
  - Status filter
  - Date range filter
  ```

- [ ] **8.8** Order List Component
  ```typescript
  // src/components/business/order-list.tsx
  - Order rows
  - Status badge
  - Actions
  ```

### Критерии готовности Sprint 8
- [x] Business profile отображается
- [x] CRUD продуктов работает
- [x] Заказы показываются

---

## 🗓️ Sprint 9: Settings Pages (Week 10)
> **Цель:** Все страницы настроек  
> **Branch:** `frontend/sprint-9-settings`  
> **Backend Dependency:** Backend Sprint 10

### Задачи

- [ ] **9.1** Settings Layout
  ```typescript
  // src/app/(dashboard)/settings/layout.tsx
  - Settings navigation sidebar
  - Content area
  ```

- [ ] **9.2** General Settings Page
  ```typescript
  // src/app/(dashboard)/settings/page.tsx
  - Language
  - Timezone
  - Theme
  - Digest time
  ```

- [ ] **9.3** Features Toggle Page
  ```typescript
  // src/app/(dashboard)/settings/features/page.tsx
  - List of features
  - Toggle switches
  - Descriptions
  ```

- [ ] **9.4** SOS Settings Page
  ```typescript
  // src/app/(dashboard)/settings/sos/page.tsx
  - Enable/Disable SOS
  - Code word input
  - SOS contacts selector
  - Actions config
  ```

- [ ] **9.5** Dead Man's Switch Page
  ```typescript
  // src/app/(dashboard)/settings/dms/page.tsx
  - Enable/Disable
  - Days inactive
  - Contacts selector
  - Message textarea
  ```

- [ ] **9.6** Notifications Settings
  ```typescript
  // Настройки уведомлений
  - Push
  - Email
  - SOS call
  ```

### Критерии готовности Sprint 9
- [x] Все настройки сохраняются
- [x] Features toggle работает
- [x] SOS settings сохраняются
- [x] UI понятный

---

## 🗓️ Sprint 10: Testing & Polish (Week 11)
> **Цель:** Тестирование и финальная полировка  
> **Branch:** `frontend/sprint-10-polish`

### Задачи

- [ ] **10.1** Component Tests
  ```typescript
  // __tests__/
  - task-card.test.tsx
  - event-calendar.test.tsx
  - ai-chat.test.tsx
  ```

- [ ] **10.2** Loading States
  ```typescript
  // Все loading states для своих страниц
  // loading.tsx файлы
  ```

- [ ] **10.3** Error States
  ```typescript
  // error.tsx файлы
  // Retry logic
  ```

- [ ] **10.4** Empty States
  ```typescript
  // Empty states для:
  - No tasks
  - No events
  - No products
  - No orders
  ```

- [ ] **10.5** Animations
  ```typescript
  // Subtle animations
  - Page transitions
  - Card hover effects
  - Loading spinners
  ```

- [ ] **10.6** Accessibility
  ```typescript
  // A11y improvements
  - Keyboard navigation
  - Screen reader support
  - Focus management
  ```

- [ ] **10.7** Mobile Testing
  ```typescript
  // Проверка на мобильных
  - Touch interactions
  - Responsive layouts
  ```

### Критерии готовности Sprint 10
- [x] Основные тесты проходят
- [x] Loading/Error/Empty states везде
- [x] Mobile UX хороший

---

## 📊 Summary

| Sprint | Weeks | Key Deliverables |
|--------|-------|------------------|
| 1 | Week 1-2 | Dashboard Widgets |
| 2 | Week 3 | Calendar UI |
| 3 | Week 4 | Event Forms |
| 4 | Week 5 | Tasks Kanban |
| 5 | Week 6 | Task Detail & Forms |
| 6 | Week 7 | AI Chat |
| 7 | Week 8 | Digest & Gifts |
| 8 | Week 9 | Business Module |
| 9 | Week 10 | Settings Pages |
| 10 | Week 11 | Testing & Polish |

---

## 🤝 Coordination with Frontend 1

### Зависимости от Frontend 1
- **Sprint 1:** Ждём layout (Frontend 1 Sprint 2)
- **Sprint 2-3:** Используем `date-picker` который Frontend 1 может создать, или создаём сами
- **Sprint 4-5:** Используем `confirm-dialog` от Frontend 1
- **Sprint 6-7:** Используем WebSocket setup от Frontend 1

### Shared Components (создаём мы)
- `date-picker.tsx` - если Frontend 1 не создал
- `contact-selector.tsx` - используем в Events

### Что даём Frontend 1
- Dashboard widgets для интеграции
- Types для общих entity

---

## 🔄 Git Commands Reference

```bash
# Начало спринта
git checkout develop
git pull origin develop
git checkout -b frontend/sprint-1-dashboard-widgets

# Ежедневный коммит
git add .
git commit -m "feat: add stats cards component"
git push origin frontend/sprint-1-dashboard-widgets

# Завершение спринта
git push origin frontend/sprint-1-dashboard-widgets
# Создать PR в develop через GitHub/GitLab

# После code review
# Merge через UI

# Синхронизация
git checkout develop
git pull origin develop
git checkout -b frontend/sprint-2-calendar
```

---

## 📝 Code Style Notes

- Всегда использовать shadcn компоненты из `@/components/ui`
- TypeScript strict mode
- Русский текст в UI
- Mobile-first responsive design
- React Query для data fetching
- Zustand для global state
- Framer Motion для анимаций (если нужно)

---

## 🎨 Special Components to Build

### Kanban Board
```typescript
// Рекомендуемая структура
<KanbanBoard>
  <KanbanColumn status="new">
    <TaskCard />
    <TaskCard />
  </KanbanColumn>
  <KanbanColumn status="in_progress">
    <TaskCard />
  </KanbanColumn>
  <KanbanColumn status="done">
    <TaskCard />
  </KanbanColumn>
</KanbanBoard>
```

### Calendar с событиями
```typescript
// Используем shadcn Calendar + custom rendering
<Calendar
  mode="single"
  selected={date}
  onSelect={setDate}
  components={{
    Day: ({ date }) => <DayWithEvents date={date} events={events} />
  }}
/>
```

### AI Chat Interface
```typescript
// Похожа на стандартный чат, но с особенностями:
- Markdown rendering в ответах
- Inline contact cards
- Action buttons
```
