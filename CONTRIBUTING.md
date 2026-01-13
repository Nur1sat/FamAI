# Вклад в FamAI

Спасибо за интерес к проекту! Этот документ описывает процесс внесения изменений.

## 🚀 Начало работы

1. **Fork репозитория** на GitHub
2. **Клонируйте** ваш fork:
   ```bash
   git clone https://github.com/YOUR-USERNAME/famai.git
   cd famai
   ```
3. **Добавьте upstream**:
   ```bash
   git remote add upstream https://github.com/ORIGINAL-OWNER/famai.git
   ```
4. **Установите зависимости**:
   ```bash
   make install
   ```

## 📝 Процесс работы

### 1. Создайте ветку

```bash
git checkout -b feature/your-feature-name
# или
git checkout -b fix/your-bug-fix
```

Используйте префиксы:
- `feature/` - новая функциональность
- `fix/` - исправление бага
- `refactor/` - рефакторинг кода
- `docs/` - документация
- `test/` - тесты

### 2. Внесите изменения

- Следуйте [Code Style](#code-style)
- Пишите тесты для новой функциональности
- Обновляйте документацию при необходимости

### 3. Проверьте код

```bash
# Форматирование
make format

# Линтинг
make lint

# Тесты
make test
```

### 4. Создайте коммит

Следуйте [Conventional Commits](https://www.conventionalcommits.org/):

```bash
git commit -m "feat: add contact warmth indicator"
git commit -m "fix: pagination not working on mobile"
git commit -m "docs: update API documentation"
```

Типы коммитов:
- `feat` - новая функциональность
- `fix` - исправление бага
- `docs` - документация
- `style` - форматирование (не влияет на код)
- `refactor` - рефакторинг
- `test` - тесты
- `chore` - обслуживание

### 5. Отправьте изменения

```bash
git push origin feature/your-feature-name
```

### 6. Создайте Pull Request

- Заполните шаблон PR
- Опишите что изменено и почему
- Добавьте скриншоты для UI изменений
- Свяжите с Issue если есть

## 📐 Code Style

### Python (Backend)

- Используйте type hints везде
- Следуйте PEP 8
- Максимум 500 строк на файл
- Используйте Ruff для линтинга

```python
# Хорошо
async def get_contact(contact_id: str, user_id: str) -> Contact | None:
    pass

# Плохо
async def get_contact(contact_id, user_id):
    pass
```

### TypeScript (Frontend)

- Строгая типизация (никаких `any`)
- Используйте интерфейсы для props
- Компоненты - функциональные

```typescript
// Хорошо
interface ContactCardProps {
  contact: Contact
  onEdit: (id: string) => void
}

export function ContactCard({ contact, onEdit }: ContactCardProps) {
  return (...)
}

// Плохо
export function ContactCard(props: any) {
  return (...)
}
```

### Общие правила

- Английский для кода, русский для UI текстов
- Описательные имена переменных
- Не используйте magic numbers
- DRY, KISS, SOLID принципы

## 🧪 Тестирование

### Backend

```python
# tests/test_contacts.py
@pytest.mark.asyncio
async def test_create_contact(client: AsyncClient, auth_headers):
    response = await client.post(
        "/api/v1/contacts",
        json={"name": "Test", "phone": "+77771234567"},
        headers=auth_headers
    )
    assert response.status_code == 201
```

### Frontend

```typescript
// __tests__/contact-card.test.tsx
import { render, screen } from '@testing-library/react'

test('renders contact name', () => {
  render(<ContactCard contact={mockContact} />)
  expect(screen.getByText('John Doe')).toBeInTheDocument()
})
```

## 📋 Чеклист перед PR

- [ ] Код отформатирован (`make format`)
- [ ] Линтер проходит (`make lint`)
- [ ] Тесты проходят (`make test`)
- [ ] Добавлены тесты для новой функциональности
- [ ] Документация обновлена
- [ ] Коммиты следуют Conventional Commits
- [ ] PR описание заполнено

## 🐛 Сообщения об ошибках

При создании Issue:

1. Опишите ожидаемое поведение
2. Опишите фактическое поведение
3. Шаги для воспроизведения
4. Окружение (OS, браузер, версии)
5. Скриншоты/логи если возможно

## 💡 Предложения

Для новых идей создайте Issue с тегом `enhancement` и опишите:

- Какую проблему решает
- Предлагаемое решение
- Альтернативы которые рассматривали

## 📬 Контакты

- GitHub Issues - для багов и предложений
- GitHub Discussions - для вопросов и обсуждений

---

Спасибо за ваш вклад! 🙏
