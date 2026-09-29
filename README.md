# Prometheus-клон — дипломний проєкт

Навчальний веб-застосунок для онлайн-навчання, аналогічний за структурою функціональних
можливостей платформі [Prometheus](https://prometheus.org.ua/). Створюється за
Технічним Завданням (ТЗ) для дипломної роботи. Дизайн — власний; логотип, графіка та
контент оригінального Prometheus не використовуються.

## Документація проєкту

Уся аналітика, ТЗ, модель даних і план роботи — в [`docs/`](docs):

| Файл | Зміст |
|---|---|
| [`docs/06-tz-full-text.md`](docs/06-tz-full-text.md) | Повний текст ТЗ |
| [`docs/05-tz-requirements.md`](docs/05-tz-requirements.md) | ТЗ → чек-лист вимог, статус MVP/опційно |
| [`docs/04-stack-decision.md`](docs/04-stack-decision.md) | Обраний стек і чому |
| [`docs/02-data-model.md`](docs/02-data-model.md) | Модель даних (16 таблиць) |
| [`docs/07-task-backlog.md`](docs/07-task-backlog.md) | Детальний беклог — 20 епіків |
| [`docs/00-knowledge-base.md`](docs/00-knowledge-base.md) | Аналіз оригінального сайту Prometheus (довідково) |
| [`docs/screenshots/`](docs/screenshots) | Скріншоти оригіналу для довідки дизайнерам |

## Стек

Next.js (App Router) + TypeScript + Prisma + PostgreSQL + Tailwind CSS.
Деталі та обґрунтування — [`docs/04-stack-decision.md`](docs/04-stack-decision.md).

## Швидкий старт

```bash
npm install
cp .env.example .env   # заповнити DATABASE_URL і AUTH_SECRET
npm run db:push        # застосувати схему до БД (або db:migrate для міграцій)
npm run db:seed        # тестові дані: адмін, студент, демо-курс
npm run dev            # http://localhost:3000
```

Тестові акаунти після `db:seed`:
- `admin@prometheus-clone.local` / `Admin123!`
- `student@prometheus-clone.local` / `Student123!`

## Корисні команди

```bash
npm run lint         # ESLint
npm run build         # прод-збірка
npm run db:studio     # Prisma Studio — переглянути дані в БД
```

## Структура

```
src/app/                 — сторінки (App Router), заглушки за епіками з беклогу
  catalog/                — Епік 4: каталог курсів
  courses/[courseId]/     — Епік 5: сторінка курсу
  courses/[courseId]/lessons/[lessonId]/ — Епік 7: сторінка уроку
  dashboard/              — Епік 2: особистий кабінет
  login/, register/       — Епік 1: авторизація
  admin/, admin/users/, admin/courses/ — Епіки 13–15: адмін-панель
  certificates/[number]/  — Епік 11: перевірка сертифіката (опційно)
  blog/                   — Епік 17: блог (опційно)
src/lib/prisma.ts        — інстанс PrismaClient
prisma/schema.prisma      — модель даних (див. docs/02-data-model.md)
prisma/seed.ts            — тестові дані для локальної розробки
```

## Команда

2 програмісти (розподіл — [`docs/07-task-backlog.md`](docs/07-task-backlog.md), розділ 3
у зведеному документі) + 4 дизайнери. Частина задач (Блог, Рейтинг і відгуки, Статистика
адміна, Категорії) виділена як самодостатня для делегування третьому учаснику.
