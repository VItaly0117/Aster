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
nvm use                 # Node 22 (файл .nvmrc)
npm install             # заодно генерує Prisma Client (postinstall)
cp .env.example .env    # DATABASE_URL уже збігається з docker-compose.yml; змініть AUTH_SECRET;
                        # AUTH_URL — адреса, на якій відкриваєте сайт (без неї не працює «Вийти» по http)
npm run db:up           # локальна PostgreSQL у Docker (інші варіанти — нижче)
npm run db:deploy       # застосувати міграції
npm run db:seed         # демо-дані: 12 курсів, тести, блог, відгуки, користувачі
npm run dev             # http://localhost:3000
```

Тестові акаунти після `db:seed`:
- `admin@prometheus-clone.local` / `Admin123!`
- `student@prometheus-clone.local` / `Student123!`

## Локальна база даних

Потрібна PostgreSQL. Три способи, `DATABASE_URL` у `.env` підставляється відповідно:

1. **Docker (рекомендовано).** `npm run db:up` піднімає `postgres:16` з `docker-compose.yml`; логін, пароль і назва БД
   збігаються з `.env.example`. Зупинити: `npm run db:down`. Дані лежать у томі `pgdata`; повністю скинути: `docker compose down -v`.
2. **Без Docker: `prisma dev`.** Локальна PostgreSQL від самого Prisma: `npx prisma dev` (у фоні: `--detach --name dev`).
   Вона приймає **одне з'єднання за раз** і не підтримує prepared statements, тому в рядок підключення обов'язково додайте
   `connection_limit=1&pgbouncer=true`:
   `DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&connection_limit=1&pool_timeout=60&pgbouncer=true"`
   (порт дивіться у виводі команди).
3. **Хмара:** Neon або Supabase — вставте їхній рядок підключення (для Neon беріть прямий, не pooled).

Міграції й схема:

| Команда | Коли |
|---|---|
| `npm run db:deploy` (`prisma migrate deploy`) | застосувати наявні міграції з `prisma/migrations` — для нової БД, CI, прод |
| `npm run db:migrate` (`prisma migrate dev`) | ви змінили `prisma/schema.prisma` — створює нову міграцію; **закомітьте її** |
| `npm run db:push` | лише для швидких експериментів: міграцію не створює, тому CI (перевірка розбіжності схеми) впаде |

## Скрипти

```bash
npm run dev           # dev-сервер
npm run build         # прод-збірка
npm run lint          # ESLint
npm test              # Vitest
npm run test:e2e      # Playwright: next build + next start на окремій БД (див. «E2E-тести» нижче)
npm run db:studio     # Prisma Studio — переглянути дані в БД
npm run db:generate   # перегенерувати Prisma Client (якщо postinstall його пропустив)
```

## CI

GitHub Actions ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) на кожен push у `main` і кожен pull request:

- **checks:** `lint` → `test` → `build` → `tsc --noEmit` (tsc йде після збірки: Next.js генерує типи маршрутів під час `build`).
- **database:** на порожній PostgreSQL застосовує всі міграції, падає, якщо `schema.prisma` містить зміни без міграції
  (`prisma migrate diff --exit-code`), і запускає `db:seed`.
- **e2e:** 10 браузерних сценаріїв Playwright (Chromium) на production-збірці та окремій БД `prometheus_e2e`;
  при падінні — артефакт `playwright-report` (HTML-звіт, скриншоти, trace).

Те саме локально: `npm run lint && npm test && npm run build && npx tsc --noEmit -p tsconfig.json`.

### E2E-тести

```bash
createdb prometheus_e2e                       # або будь-яка БД, у назві якої є "e2e" чи "test"
DATABASE_URL="postgresql://.../prometheus_e2e?schema=public" npm run test:e2e
```

`e2e/global-setup.ts` сам застосовує міграції й seed і **відмовляється** працювати з БД без "e2e"/"test" у назві —
сценарії створюють користувачів і курси. Сервер стартує на порту `E2E_PORT` (за замовчуванням 3100);
якщо Chromium для Playwright ще не встановлено — `npx playwright install chromium`. Сценарії — у [docs/10-test-plan.md](docs/10-test-plan.md).

## Деплой (Vercel + Neon)

1. У Neon створіть проєкт і скопіюйте **прямий** (не pooled) рядок підключення.
2. У Vercel: Import Project з GitHub. **Build Command:** `prisma migrate deploy && next build`
   (міграції застосуються до збірки; `postinstall` сам згенерує Prisma Client).
3. Змінні середовища (Production і Preview): `DATABASE_URL` (рядок із Neon) і `AUTH_SECRET`
   (`openssl rand -base64 32`). `AUTH_URL` на Vercel не потрібен: Auth.js налаштований на `trustHost`, а протокол
   береться із заголовка `x-forwarded-proto`. Локально по http без `AUTH_URL` серверний `signOut()` не видаляє cookie сесії.
4. Демо-дані на прод-БД: `DATABASE_URL="<рядок із Neon>" npm run db:seed` з вашого комп'ютера.
   Увага: сид створює акаунти з відомими паролями з цього README — для публічного сайту змініть їх або не запускайте сид.

## Структура

```
src/app/                 — сторінки (App Router), заглушки за епіками з беклогу
  catalog/                — Епік 4: каталог курсів
  courses/[courseId]/     — Епік 5: сторінка курсу
  courses/[courseId]/lessons/[lessonId]/ — Епік 7: сторінка уроку
  dashboard/              — Епік 2: особистий кабінет
  login/, register/       — Епік 1: авторизація
  forgot-password/, reset-password/ — Епік 1: спрощене відновлення пароля (посилання на екрані/в консолі)
  api/auth/[...nextauth]/ — Auth.js (NextAuth v5), credentials-провайдер, JWT-сесія
  api/register/, api/password-reset/ — Епік 1: реєстрація, скидання пароля
  admin/, admin/users/, admin/courses/ — Епіки 13–15: адмін-панель
  certificates/[number]/  — Епік 11: перевірка сертифіката (опційно)
  blog/                   — Епік 17: блог (опційно)
src/auth.ts, src/auth.config.ts — конфігурація Auth.js (роль у JWT -> session.user.role)
src/proxy.ts             — Епік 1: доступ за ролями (/dashboard — будь-який вхід, /admin — ADMIN)
src/lib/auth-guards.ts   — requireUser()/requireAdmin() для сторінок, Server Actions і API наступних епіків
src/lib/prisma.ts        — інстанс PrismaClient
prisma/schema.prisma      — модель даних (див. docs/02-data-model.md)
prisma/seed.ts            — тестові дані для локальної розробки
```

## Команда

2 програмісти (розподіл — [`docs/07-task-backlog.md`](docs/07-task-backlog.md), розділ 3
у зведеному документі) + 4 дизайнери. Частина задач (Блог, Рейтинг і відгуки, Статистика
адміна, Категорії) виділена як самодостатня для делегування третьому учаснику.
